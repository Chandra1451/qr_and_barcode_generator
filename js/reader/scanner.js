/**
 * Barcode & QR Scanner (barcode-scanner.html)
 * Universal QR, Barcode & Code Generator Suite
 *
 * Reads QR codes and barcodes from an uploaded/pasted/dropped image or the device camera,
 * entirely in the visitor's browser. Nothing is uploaded: the browser decodes the image,
 * and only raw pixels (ImageData) are handed to the self-hosted zxing-wasm reader.
 *
 * Security notes:
 *  - Decoded text is untrusted. It is only ever written with textContent, never innerHTML.
 *  - Only http(s) links get an "Open" button, shown with their real hostname and opened
 *    with rel="noopener noreferrer". javascript:, data:, file: etc. are never linkable.
 *  - Large images are downscaled before decoding so a huge file can't freeze the tab.
 *  - "Create in Studio" passes the text through sessionStorage (same tab, same origin),
 *    never in the URL, so it can't end up in server logs or analytics page URLs.
 */

import { validateMod10 } from '../core/checksums.js?v=3.81';
import { READER_OPTIONS, normaliseFormat, isDecoderReady, loadDecoder, decodeImageData, toImageData } from './decoder.js?v=3.81';
import { priceFromCode } from '../core/isbn-price.js?v=3.81';
import { createScanList, createRepeatFilter, MAX_ROWS } from './scan-list.js?v=3.81';
import { gs1Parts, itf14Check, matchesExpected, createFeedback } from './scan-tools.js?v=3.81';

export { normaliseFormat };

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_SIDE = 2400; // px; larger images are scaled down before decoding
const MAX_PIXELS = 100e6; // a small file can still unpack into a huge bitmap ("decompression bomb")
const CAMERA_MAX_SIDE = 1280;
const CAMERA_INTERVAL_MS = 250;
const CAMERA_FAST_INTERVAL_MS = 100; // used when the last frame decoded quickly (fast phones)
// After a read, the picture holds still with a green frame this long before the result shows,
// so people can see that it worked (phone test 2026-12-11: an instant close looked like a crash).
const CAMERA_HIT_HOLD_MS = 800;
// Scan several: the frame turns green this long for each added code while the camera keeps running.
const CAMERA_SEVERAL_FLASH_MS = 300;
const CAMERA_FULL_FRAME_EVERY = 4; // every 4th frame reads the whole picture; the others read the aiming frame
// The aiming frame drawn over the video (.scan-aim in css/v2-scanner.css), as fractions of the visible video.
export const AIM_BOX = { left: 0.1, top: 0.25, width: 0.8, height: 0.5 };
// Formats whose last digit is a GS1 Mod-10 check digit over the whole number (UPC-E is left out: its check
// digit is calculated on the expanded UPC-A number).
const GS1_MOD10_FORMATS = new Set(['EAN13', 'EAN8', 'UPCA', 'ISBN', 'ITF14']);
export const HANDOFF_KEY = 'ucm_scan_handoff';

const FORMAT_NAMES = {
  QRCode: 'QR Code', QRCodeModel1: 'QR Code (Model 1)', QRCodeModel2: 'QR Code',
  MicroQRCode: 'Micro QR Code', RMQRCode: 'rMQR Code',
  DataMatrix: 'Data Matrix', Aztec: 'Aztec Code', AztecCode: 'Aztec Code', AztecRune: 'Aztec Rune',
  PDF417: 'PDF417', CompactPDF417: 'Compact PDF417', MicroPDF417: 'MicroPDF417', MaxiCode: 'MaxiCode',
  Code128: 'Code 128', Code39: 'Code 39', Code39Std: 'Code 39', Code39Ext: 'Code 39 (Full ASCII)',
  Code32: 'Code 32', PZN: 'PZN', Code93: 'Code 93', Codabar: 'Codabar',
  EAN13: 'EAN-13', EAN8: 'EAN-8', UPCA: 'UPC-A', UPCE: 'UPC-E', ISBN: 'ISBN (EAN-13)',
  ITF: 'ITF (Interleaved 2 of 5)', ITF14: 'ITF-14',
  DataBar: 'GS1 DataBar', DataBarOmni: 'GS1 DataBar', DataBarStk: 'GS1 DataBar Stacked',
  DataBarStkOmni: 'GS1 DataBar Stacked', DataBarLtd: 'GS1 DataBar Limited',
  DataBarExp: 'GS1 DataBar Expanded', DataBarExpStk: 'GS1 DataBar Expanded Stacked',
  Telepen: 'Telepen', DXFilmEdge: 'DX Film Edge'
};

/**
 * Fields of a UPI payment request (upi://pay?pa=…&pn=…&am=…&cu=…&tn=…) as [label, value] pairs,
 * or [] for anything else. Values are decoded text; callers must render them with textContent.
 */
export function upiDetails(text) {
  const t = String(text || '').trim();
  if (!/^upi:\/\/pay\?/i.test(t)) return [];
  let params;
  try {
    params = new URLSearchParams(t.slice(t.indexOf('?') + 1));
  } catch {
    return [];
  }
  const out = [];
  const add = (label, key) => {
    const v = params.get(key);
    if (v && v.trim()) out.push([label, v.trim()]);
  };
  add('UPI ID', 'pa');
  add('Payee name', 'pn');
  const amount = params.get('am');
  if (amount && amount.trim()) out.push(['Amount', `${amount.trim()} ${(params.get('cu') || 'INR').trim()}`]);
  add('Note', 'tn');
  return out;
}

/** Friendly name for a decoded format (old or new zxing-wasm name). */
export const formatLabel = (format) => FORMAT_NAMES[normaliseFormat(format)] || format;

/**
 * Which Studio generator can recreate a decoded code (null = none). `contentType` is the reader's: a GS1 code
 * needs the GS1 marker, which the Studio only makes for Data Matrix (UCM-GS1DM-01).
 */
export function studioGeneratorFor(format, text, contentType) {
  const name = normaliseFormat(format);
  if (contentType === 'GS1') {
    if (name === 'DataMatrix') return 'gs1-data-matrix';
    if (/QR|Code128|Aztec/.test(name)) return null;
  }
  switch (name) {
    case 'QRCode':
    case 'QRCodeModel1':
    case 'QRCodeModel2':
    case 'MicroQRCode':
    case 'RMQRCode':
      return 'qr-code';
    case 'DataMatrix': return 'data-matrix';
    case 'Aztec':
    case 'AztecCode':
      return 'aztec';
    case 'PDF417':
    case 'CompactPDF417':
      return 'pdf417';
    case 'Code128': return 'code-128';
    case 'Code39':
    case 'Code39Std':
      return 'code-39';
    case 'EAN13':
    case 'ISBN':
      return /^97[89]\d{10}$/.test(text) ? 'isbn' : 'ean-13';
    case 'UPCA': return 'upc-a';
    case 'ITF':
    case 'ITF14':
      return /^\d{14}$/.test(text) ? 'itf-14' : null;
    default: return null;
  }
}

/** A short, human description of what the text is (e.g. "Website link"). */
export function describeContent(text) {
  const t = text.trim();
  if (/^https?:\/\//i.test(t)) return 'Website link';
  if (/^WIFI:/i.test(t)) return 'Wi-Fi network';
  if (/^BEGIN:VCARD/i.test(t)) return 'Contact card (vCard)';
  if (/^MECARD:/i.test(t)) return 'Contact card (MeCard)';
  if (/^BEGIN:VCALENDAR|^BEGIN:VEVENT/i.test(t)) return 'Calendar event';
  if (/^mailto:/i.test(t)) return 'Email';
  if (/^tel:/i.test(t)) return 'Phone number';
  if (/^(smsto|sms):/i.test(t)) return 'Text message (SMS)';
  if (/^geo:/i.test(t)) return 'Map location';
  if (/^upi:\/\//i.test(t)) return 'UPI payment request';
  if (/^(bitcoin|ethereum|litecoin|solana):/i.test(t)) return 'Crypto payment request';
  if (/^\d+$/.test(t)) return 'Number';
  return 'Text';
}

/**
 * The check digit of a decoded GS1 number (EAN-13, EAN-8, UPC-A, ISBN, ITF-14) if it is correct, else null.
 * Uses the same GS1 Mod-10 routine as the check digit calculator page.
 */
export function correctCheckDigit(format, text) {
  if (!GS1_MOD10_FORMATS.has(normaliseFormat(format))) return null;
  const t = String(text || '').trim();
  if (!/^(\d{8}|\d{12,14})$/.test(t)) return null;
  return validateMod10(t) ? t.slice(-1) : null;
}

/**
 * Which part of the camera frame is inside the aiming frame, in video pixels. The video is shown with
 * object-fit: cover, so the element shows only the middle of the frame; map the aiming frame through that.
 */
export function aimRegion(videoWidth, videoHeight, shownWidth, shownHeight, box = AIM_BOX) {
  const scale = Math.max(shownWidth / videoWidth, shownHeight / videoHeight);
  const offsetX = (videoWidth * scale - shownWidth) / 2;
  const offsetY = (videoHeight * scale - shownHeight) / 2;
  const sx = Math.max(0, (box.left * shownWidth + offsetX) / scale);
  const sy = Math.max(0, (box.top * shownHeight + offsetY) / scale);
  const sw = Math.min(videoWidth - sx, (box.width * shownWidth) / scale);
  const sh = Math.min(videoHeight - sy, (box.height * shownHeight) / scale);
  return { sx: Math.round(sx), sy: Math.round(sy), sw: Math.round(sw), sh: Math.round(sh) };
}

/** Returns a URL object only for plain http(s) links; everything else is not linkable. */
export function safeHttpUrl(text) {
  const t = text.trim();
  if (!/^https?:\/\//i.test(t) || /\s/.test(t)) return null;
  try {
    const url = new URL(t);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ decoder */

const LOADING_READER = 'Loading the reader (about 0.4 MB, first scan only)…';

async function fileToDrawable(file) {
  if (typeof createImageBitmap === 'function' && file.type !== 'image/svg+xml') {
    try {
      const bmp = await createImageBitmap(file);
      return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() };
    } catch { /* fall back to <img> below */ }
  }
  // <img> decoding: an SVG loaded this way can't run scripts or fetch anything.
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const width = img.naturalWidth || 1024;
    const height = img.naturalHeight || 1024;
    return { source: img, width, height, close: () => {} };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ------------------------------------------------------------------ UI */

class ScannerPage {
  constructor(root) {
    this.root = root;
    this.dom = {
      drop: root.querySelector('#scan-drop'),
      file: root.querySelector('#scan-file'),
      cameraBtn: root.querySelector('#scan-camera-btn'),
      cameraStop: root.querySelector('#scan-camera-stop'),
      cameraBox: root.querySelector('#scan-camera-box'),
      video: root.querySelector('#scan-video'),
      torch: root.querySelector('#scan-torch'),
      zoomOut: root.querySelector('#scan-zoom-out'),
      zoomIn: root.querySelector('#scan-zoom-in'),
      switchCam: root.querySelector('#scan-switch'),
      cameraPick: root.querySelector('#scan-camera-pick'),
      cameraList: root.querySelector('#scan-camera-list'),
      status: root.querySelector('#scan-status'),
      results: root.querySelector('#scan-results'),
      preview: root.querySelector('#scan-preview'),
      several: root.querySelector('#scan-several'),
      compare: root.querySelector('#scan-compare'),
      expected: root.querySelector('#scan-expected'),
      expectedClear: root.querySelector('#scan-expected-clear')
    };
    this.stream = null;
    this.cameraTimer = null;
    this.previewUrl = null;
    this.frameNo = 0;
    this.hitTimer = null;
    // The camera in use, so "Scan another" reopens the same one. Phones say which way a camera faces and are
    // asked by direction: the browser then picks its normal back camera, not one single lens. Others go by id.
    this.facing = 'environment';
    this.deviceId = null;
    this.opening = false;
    this.redrawTimer = null;
    this.torchOn = false;
    this.zoom = null; // { min, max, inc, value } when the camera supports zoom
    // Scan several (UCM-IDEAS-02 Release C): off by default; codes go to a list kept in memory only.
    this.several = false;
    // Raised on each Scan several switch, so a frame read in one mode isn't handled in the other.
    this.modeChanges = 0;
    this.flashTimer = null;
    this.repeat = createRepeatFilter();
    // UCM-SCAN-02: sound and vibration (off until chosen) and comparing with an expected code (never stored).
    this.feedback = createFeedback({ sound: root.querySelector('#scan-sound'), vibration: root.querySelector('#scan-vibration') });
    this.list = createScanList({
      box: root.querySelector('#scan-list'),
      count: root.querySelector('#scan-list-count'),
      items: root.querySelector('#scan-list-items'),
      copy: root.querySelector('#scan-list-copy'),
      csv: root.querySelector('#scan-list-csv'),
      clear: root.querySelector('#scan-list-clear')
    }, formatLabel);
    this.bind();
    // Tests wait for this before choosing a file, so a script that never started is reported as such.
    root.dataset.ready = 'true';
  }

  bind() {
    const { drop, file, cameraBtn, cameraStop } = this.dom;

    file.addEventListener('change', () => {
      if (file.files && file.files[0]) this.scanFile(file.files[0]);
      file.value = '';
    });

    ['dragenter', 'dragover'].forEach((type) => drop.addEventListener(type, (e) => {
      e.preventDefault();
      drop.classList.add('is-dragover');
    }));
    ['dragleave', 'drop'].forEach((type) => drop.addEventListener(type, () => drop.classList.remove('is-dragover')));
    drop.addEventListener('drop', (e) => {
      e.preventDefault();
      const f = [...(e.dataTransfer?.files || [])].find((x) => x.type.startsWith('image/'));
      if (f) this.scanFile(f);
      else this.setStatus('Please drop an image file (PNG, JPG, WebP, GIF, BMP or SVG).', 'error');
    });

    document.addEventListener('paste', (e) => {
      const item = [...(e.clipboardData?.items || [])].find((i) => i.kind === 'file' && i.type.startsWith('image/'));
      if (!item) return;
      e.preventDefault();
      this.scanFile(item.getAsFile());
    });

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' || !window.isSecureContext) {
      cameraBtn.disabled = true;
      cameraBtn.title = 'Camera scanning needs a browser with camera support over HTTPS.';
    }
    cameraBtn.addEventListener('click', () => this.startCamera());
    cameraStop.addEventListener('click', () => this.stopCamera());
    this.dom.torch.addEventListener('click', () => this.toggleTorch());
    this.dom.zoomOut.addEventListener('click', () => this.stepZoom(-1));
    this.dom.zoomIn.addEventListener('click', () => this.stepZoom(1));
    this.dom.switchCam.addEventListener('click', () => this.switchCamera());
    this.dom.cameraList.addEventListener('change', () => this.chooseCamera(this.dom.cameraList.value));
    navigator.mediaDevices.addEventListener?.('devicechange', () => { if (this.stream) this.offerCameras(); });
    this.dom.several.addEventListener('click', () => this.toggleSeveral());
    this.dom.expected.addEventListener('input', () => this.expectedChanged());
    this.dom.expectedClear.addEventListener('click', () => { this.setExpected(''); this.dom.expected.focus(); });

    // Never leave the camera running in the background.
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.stopCamera(); });
    window.addEventListener('pagehide', () => this.stopCamera());

    // Warm the decoder once the page is idle so the first scan feels instant.
    const warm = () => loadDecoder().catch(() => {});
    if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 4000 });
    else setTimeout(warm, 1500);
  }

  /** The expected code, or '' when nothing is compared. */
  expected() {
    return this.dom.expected.value.trim();
  }

  setExpected(text) {
    this.dom.expected.value = text;
    this.expectedChanged();
  }

  expectedChanged() {
    this.dom.expectedClear.disabled = !this.dom.expected.value;
    // Results already on the page are compared again; codes already in the list keep the answer they got.
    this.dom.results.querySelectorAll('.scan-result').forEach((card) => card.showMatch?.());
  }

  /** true or false against the expected code, or null when nothing is compared. */
  match(result) {
    const expected = this.expected();
    return expected ? matchesExpected(result, expected) : null;
  }

  setStatus(message, kind = 'info') {
    this.dom.status.textContent = message;
    this.dom.status.dataset.kind = kind;
  }

  showPreview(file) {
    if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
    this.previewUrl = null;
    const { preview } = this.dom;
    if (!file) {
      preview.hidden = true;
      preview.removeAttribute('src');
      return;
    }
    this.previewUrl = URL.createObjectURL(file);
    preview.src = this.previewUrl;
    preview.hidden = false;
  }

  async scanFile(file) {
    this.stopCamera();
    if (!file || !file.type.startsWith('image/')) {
      this.setStatus('That file is not an image. Choose a PNG, JPG, WebP, GIF, BMP or SVG.', 'error');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      this.setStatus('That image is larger than 25 MB. Please use a smaller photo or screenshot.', 'error');
      return;
    }
    this.showPreview(file);
    this.clearResults();
    if (!isDecoderReady()) {
      this.setStatus(LOADING_READER, 'busy');
      try {
        await loadDecoder();
      } catch {
        this.setStatus('The reader could not start. Check your connection and reload the page.', 'error');
        return;
      }
    }
    this.setStatus('Reading the image…', 'busy');

    let drawable;
    try {
      drawable = await fileToDrawable(file);
    } catch {
      this.setStatus('This image could not be opened. Try a PNG or JPG screenshot.', 'error');
      return;
    }
    if (drawable.width * drawable.height > MAX_PIXELS) {
      drawable.close();
      this.setStatus('That image is too large to scan (over 100 megapixels). Please use a smaller photo or screenshot.', 'error');
      return;
    }
    try {
      let results = await decodeImageData(toImageData(drawable.source, drawable.width, drawable.height, MAX_SIDE));
      // Small or tightly-cropped codes read better when enlarged.
      if (!results.length && Math.max(drawable.width, drawable.height) < 800) {
        results = await decodeImageData(toImageData(drawable.source, drawable.width, drawable.height, MAX_SIDE, 2));
      }
      this.showResults(results);
    } catch (err) {
      console.error('[Scanner]', err);
      this.setStatus('The reader could not start. Check your connection and reload the page.', 'error');
    } finally {
      drawable.close();
    }
  }

  /** Opens the camera named by this.deviceId, or else the one facing this.facing. */
  async openCamera() {
    const size = { width: { ideal: 1280 }, height: { ideal: 720 } };
    const which = this.deviceId ? { deviceId: { exact: this.deviceId } } : { facingMode: { ideal: this.facing } };
    const open = () => navigator.mediaDevices.getUserMedia({ audio: false, video: { ...which, ...size } });
    try {
      return await open();
    } catch (err) {
      if (err?.name !== 'NotReadableError') throw err;
      // Some phones need a moment to let go of the camera that was just closed.
      await new Promise((r) => setTimeout(r, 300));
      return open();
    }
  }

  /** Returns true when the camera is running. quiet: leave the message about a failure to the caller. */
  async startCamera({ quiet = false } = {}) {
    if (this.stream || this.opening) return false;
    this.opening = true;
    this.feedback.ready();
    this.clearResults();
    this.showPreview(null);
    this.setStatus('Asking for camera permission…', 'busy');
    try {
      this.stream = await this.openCamera();
    } catch (err) {
      this.opening = false;
      this.stream = null;
      const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
      if (quiet) return false;
      if ((this.deviceId || this.facing !== 'environment') && !denied) {
        // The remembered camera is gone (unplugged, or a different device); fall back to the back camera.
        this.deviceId = null;
        this.facing = 'environment';
        return this.startCamera();
      }
      this.setStatus(denied
        ? 'Camera access was blocked. Allow the camera in your browser settings, or upload a photo instead.'
        : 'No camera could be started on this device. You can upload a photo instead.', 'error');
      return false;
    }
    this.opening = false;
    const { cameraBox, cameraBtn } = this.dom;
    const video = this.freshVideo();
    video.srcObject = this.stream;
    cameraBox.hidden = false;
    cameraBtn.hidden = true;
    this.root.classList.add('is-camera-on');
    try { await video.play(); } catch { /* autoplay of muted inline video is allowed; ignore */ }
    // On phones the camera box sits below the fold; bring the whole of it into view.
    const box = cameraBox.getBoundingClientRect();
    if (box.top < 0 || box.bottom > window.innerHeight) {
      const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      cameraBox.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    }
    this.repeat.reset();
    if (this.several) this.list.show();
    const pointCamera = () => this.setStatus(this.several
      ? 'Scan several is on. Point the camera at each code in turn.'
      : 'Point the camera at a QR code or barcode…', 'busy');
    if (isDecoderReady()) {
      pointCamera();
    } else {
      this.setStatus(LOADING_READER, 'busy');
      loadDecoder()
        .then(() => { if (this.stream) pointCamera(); })
        .catch(() => this.setStatus('The reader could not start. Check your connection and reload the page.', 'error'));
    }
    this.frameNo = 0;
    this.setupCameraControls();
    this.scheduleFrame();
    clearTimeout(this.redrawTimer);
    this.redrawTimer = setTimeout(() => this.redrawVideo(), 500);
    return true;
  }

  /**
   * A new video element for every start. In Chrome and Firefox on an iPhone the first start was always right, but
   * one that used the same element again could show a small picture in a black box (owner's test, 2026-12-28).
   */
  freshVideo() {
    const video = this.dom.video.cloneNode(false);
    video.muted = true; // the copied attribute alone does not mute it in every browser
    video.addEventListener('resize', () => this.redrawVideo());
    this.dom.video.replaceWith(video);
    this.dom.video = video;
    return video;
  }

  /**
   * An iPhone can start the camera sideways and then turn it upright without resizing the picture, which left it
   * small in the middle of a black box (owner's screenshot, 2026-12-27). Laying the video out again resizes it.
   */
  redrawVideo() {
    const { video } = this.dom;
    if (!this.stream || this.hitTimer) return;
    video.style.display = 'none';
    void video.offsetHeight;
    video.style.display = '';
    if (video.paused) video.play().catch(() => {});
  }

  /** Light, zoom and camera switch appear only when this camera and browser support them: no dead buttons. */
  async setupCameraControls() {
    const { torch, zoomOut, zoomIn } = this.dom;
    const track = this.stream?.getVideoTracks()[0];
    if (!track) return;
    const settings = typeof track.getSettings === 'function' ? track.getSettings() : {};
    // A laptop can also say its camera faces the user, so only touch devices are asked by direction.
    const touch = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
    if (touch && (settings.facingMode === 'environment' || settings.facingMode === 'user')) {
      this.facing = settings.facingMode;
      this.deviceId = null;
    } else if (settings.deviceId) {
      this.deviceId = settings.deviceId;
    }
    const caps = typeof track.getCapabilities === 'function' ? (track.getCapabilities() || {}) : {};

    this.torchOn = false;
    torch.hidden = !caps.torch;
    torch.setAttribute('aria-pressed', 'false');
    torch.textContent = 'Light on';

    const z = caps.zoom;
    if (z && typeof z.min === 'number' && typeof z.max === 'number' && z.max > z.min) {
      this.zoom = { min: z.min, max: z.max, inc: Math.max(z.step || 0.1, (z.max - z.min) / 8), value: settings.zoom ?? z.min };
      zoomOut.hidden = false;
      zoomIn.hidden = false;
      this.updateZoomButtons();
    } else {
      this.zoom = null;
      zoomOut.hidden = true;
      zoomIn.hidden = true;
    }

    // Keep refocusing as the phone moves closer, where the camera allows it. Failing is harmless.
    if (Array.isArray(caps.focusMode) && caps.focusMode.includes('continuous')) {
      track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
    }

    await this.offerCameras();
  }

  /** With two or more cameras: phones get "Switch camera", computers a list of names. Names need permission first. */
  async offerCameras() {
    const { switchCam, cameraPick, cameraList } = this.dom;
    const stream = this.stream;
    let cams = [];
    try {
      cams = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
    } catch { /* no list: neither control shows */ }
    if (this.stream !== stream) return;
    const several = cams.length > 1;
    switchCam.hidden = !several || Boolean(this.deviceId);
    cameraPick.hidden = !several || !this.deviceId;
    cameraList.replaceChildren(...cams.map((d, i) => {
      // Chrome adds the USB number to the name, as in "USB Camera (046d:0825)".
      const name = d.label.replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)$/i, '').trim();
      return new Option(name || `Camera ${i + 1}`, d.deviceId);
    }));
    cameraList.value = this.deviceId ?? '';
  }

  async toggleTorch() {
    const track = this.stream?.getVideoTracks()[0];
    if (!track) return;
    const want = !this.torchOn;
    try {
      await track.applyConstraints({ advanced: [{ torch: want }] });
      this.torchOn = want;
      this.dom.torch.setAttribute('aria-pressed', String(want));
      this.dom.torch.textContent = want ? 'Light off' : 'Light on';
    } catch {
      this.dom.torch.hidden = true; // the camera refused after all
    }
  }

  updateZoomButtons() {
    if (!this.zoom) return;
    const { min, max, value } = this.zoom;
    this.dom.zoomOut.disabled = value <= min + 1e-6;
    this.dom.zoomIn.disabled = value >= max - 1e-6;
  }

  async stepZoom(direction) {
    const track = this.stream?.getVideoTracks()[0];
    if (!track || !this.zoom) return;
    const { min, max, inc, value } = this.zoom;
    const next = Math.min(max, Math.max(min, Math.round((value + direction * inc) * 100) / 100));
    try {
      await track.applyConstraints({ advanced: [{ zoom: next }] });
      this.zoom.value = next;
      this.updateZoomButtons();
    } catch {
      this.dom.zoomOut.hidden = true;
      this.dom.zoomIn.hidden = true;
    }
  }

  /** Phones: back or front. */
  switchCamera() {
    return this.changeCamera({ facing: this.facing === 'user' ? 'environment' : 'user', deviceId: null });
  }

  /** Computers: the camera picked from the list. */
  async chooseCamera(deviceId) {
    await this.changeCamera({ facing: this.facing, deviceId });
    if (!this.dom.cameraPick.hidden) this.dom.cameraList.focus(); // the view was closed and opened again
  }

  /** Opens another camera. If it does not open, goes back to the one in use and says so. */
  async changeCamera(next) {
    if (!this.stream || this.opening) return;
    const before = { facing: this.facing, deviceId: this.deviceId };
    this.stopCamera();
    Object.assign(this, next);
    if (await this.startCamera({ quiet: true })) {
      await this.offerCameras();
      const now = this.stream?.getVideoTracks()[0]?.getSettings?.() || {};
      if (next.deviceId || !now.facingMode || now.facingMode === next.facing) return;
      // Asked for the other side and got the same camera again.
    } else {
      Object.assign(this, before);
      if (!await this.startCamera()) return;
      await this.offerCameras();
    }
    this.setStatus('The other camera could not be opened, so this one is still in use.', 'error');
  }

  scheduleFrame(delay = CAMERA_INTERVAL_MS) {
    this.cameraTimer = setTimeout(() => this.scanFrame(), delay);
  }

  async scanFrame() {
    const { video } = this.dom;
    if (!this.stream) return;
    let delay = CAMERA_INTERVAL_MS;
    if (video.readyState >= 2 && video.videoWidth) {
      try {
        const started = performance.now();
        const vw = video.videoWidth;
        const vh = video.videoHeight;
        // Mostly read the aiming frame at full detail; every few frames read the whole picture too,
        // for codes held outside the frame.
        const full = this.frameNo % CAMERA_FULL_FRAME_EVERY === CAMERA_FULL_FRAME_EVERY - 1;
        this.frameNo += 1;
        let data;
        if (full || !video.clientWidth || !video.clientHeight) {
          data = toImageData(video, vw, vh, CAMERA_MAX_SIDE);
        } else {
          const crop = aimRegion(vw, vh, video.clientWidth, video.clientHeight);
          data = toImageData(video, crop.sw, crop.sh, CAMERA_MAX_SIDE, 1, crop);
        }
        const mode = this.modeChanges;
        const results = await decodeImageData(data, { ...READER_OPTIONS, maxNumberOfSymbols: 4 });
        if (!this.stream) return;
        // Scan several was switched while this frame was being read: drop it; the next frame uses the new mode.
        if (mode === this.modeChanges) {
          if (this.several) {
            this.addSeveral(results); // also when empty: that is how a code is known to have left the picture
          } else if (results.length) {
            this.showHit(results);
            return;
          }
        }
        if (performance.now() - started < 80) delay = CAMERA_FAST_INTERVAL_MS;
      } catch (err) {
        console.error('[Scanner]', err);
      }
    }
    if (this.stream) this.scheduleFrame(delay);
  }

  toggleSeveral() {
    this.several = !this.several;
    this.modeChanges += 1;
    this.dom.several.setAttribute('aria-pressed', String(this.several));
    this.repeat.reset();
    if (this.several) {
      this.clearResults();
      this.list.show();
      if (this.stream) this.setStatus('Scan several is on. Point the camera at each code in turn.', 'busy');
    } else {
      this.list.hideIfEmpty();
      if (this.stream) this.setStatus('Point the camera at a QR code or barcode…', 'busy');
    }
  }

  /** Scan several: add new codes to the list, flash the frame green and keep the camera running. */
  addSeveral(results) {
    const fresh = this.repeat.fresh(results, performance.now());
    if (!fresh.length) return;
    if (this.list.full()) {
      this.setStatus(`The list is full (${MAX_ROWS} codes). Download or clear it to scan more.`, 'error');
      return;
    }
    const checked = fresh.map((r) => ({ ...r, format: r.format, text: r.text, match: this.match(r) }));
    const added = this.list.add(checked);
    const wrong = checked.slice(0, added).filter((r) => r.match === false).length;
    this.root.classList.add('is-camera-hit');
    clearTimeout(this.flashTimer);
    this.flashTimer = setTimeout(() => {
      this.flashTimer = null;
      this.root.classList.remove('is-camera-hit');
    }, CAMERA_SEVERAL_FLASH_MS);
    this.feedback.hit(wrong ? 'mismatch' : 'ok');
    const total = this.list.size();
    const verdict = !this.expected() ? '' : wrong ? (added === 1 ? ' It does not match the expected code.' : ` ${wrong} did not match the expected code.`)
      : (added === 1 ? ' It matches the expected code.' : ' They match the expected code.');
    this.setStatus(`${added === 1 ? 'Code added' : `${added} codes added`} (${total} scanned).${verdict}`, wrong ? 'error' : 'ok');
  }

  /** A code was read: hold the picture still with a green frame, then show the result. */
  showHit(results) {
    clearTimeout(this.cameraTimer);
    this.cameraTimer = null;
    this.dom.video.pause();
    this.root.classList.add('is-camera-hit');
    this.setStatus(results.length === 1 ? 'Code found.' : `${results.length} codes found.`, 'ok');
    this.feedback.hit(results.some((r) => this.match(r) === false) ? 'mismatch' : 'ok');
    this.hitTimer = setTimeout(() => {
      this.hitTimer = null;
      this.stopCamera();
      this.showResults(results, { fromCamera: true });
    }, CAMERA_HIT_HOLD_MS);
  }

  stopCamera() {
    clearTimeout(this.cameraTimer);
    this.cameraTimer = null;
    clearTimeout(this.hitTimer);
    this.hitTimer = null;
    clearTimeout(this.flashTimer);
    this.flashTimer = null;
    clearTimeout(this.redrawTimer);
    this.redrawTimer = null;
    this.root.classList.remove('is-camera-on', 'is-camera-hit');
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    const { video, cameraBox, cameraBtn, torch, zoomOut, zoomIn, switchCam, cameraPick } = this.dom;
    video.srcObject = null;
    cameraBox.hidden = true;
    cameraBtn.hidden = false;
    torch.hidden = true;
    zoomOut.hidden = true;
    zoomIn.hidden = true;
    switchCam.hidden = true;
    cameraPick.hidden = true;
    this.torchOn = false;
    this.zoom = null;
  }

  clearResults() {
    this.dom.results.replaceChildren();
  }

  showResults(results, { fromCamera = false } = {}) {
    this.clearResults();
    if (!results.length) {
      this.setStatus('No QR code or barcode found. Try a sharper, well-lit photo with the whole code in view.', 'error');
      return;
    }
    this.setStatus(results.length === 1 ? 'Found 1 code.' : `Found ${results.length} codes.`, 'ok');
    results.forEach((r, i) => this.dom.results.appendChild(this.renderResult(r, i)));
    if (fromCamera) {
      const again = document.createElement('button');
      again.type = 'button';
      again.className = 'btn btn-laser scan-again';
      again.id = 'scan-again';
      again.textContent = 'Scan another';
      again.addEventListener('click', () => this.startCamera());
      this.dom.results.appendChild(again);
    }
    // On phones the result lands below the fold; bring it into view.
    const box = this.dom.status.getBoundingClientRect();
    if (box.top < 0 || box.bottom > window.innerHeight) {
      this.dom.status.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  renderResult(result, index) {
    const el = (tag, cls, text) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text !== undefined) n.textContent = text;
      return n;
    };
    const text = result.text;
    const card = el('article', 'scan-result');
    card.setAttribute('aria-label', `Result ${index + 1}`);

    const head = el('div', 'scan-result-head');
    head.appendChild(el('span', 'scan-chip', formatLabel(result.format)));
    head.appendChild(el('span', 'scan-chip scan-chip-muted', describeContent(text)));
    card.appendChild(head);

    const body = el('pre', 'scan-result-text', text);
    body.tabIndex = 0;
    card.appendChild(body);

    // Compared with the expected code: the answer comes first, in words.
    const matchLine = el('p', 'scan-match');
    card.insertBefore(matchLine, body);
    card.showMatch = () => {
      const match = this.match(result);
      matchLine.hidden = match === null;
      matchLine.dataset.match = String(match);
      matchLine.textContent = match === null ? '' : match ? 'Matches the expected code' : `Does not match. Expected: ${this.expected()}`;
    };
    card.showMatch();

    // EAN, UPC-A, ISBN, ITF-14: say that the last digit checks out, and where to check other numbers.
    const check = correctCheckDigit(result.format, text);
    if (check !== null) {
      const p = el('p', 'scan-result-check', `Check digit ${check} is correct (GS1 method). `);
      const link = el('a', '', 'Check another number');
      link.href = 'pages/check-digit-calculator.html';
      p.appendChild(link);
      card.appendChild(p);
    }

    // The small barcode beside an ISBN, magazine or book barcode.
    if (result.addOn) {
      const price = /^97[89]/.test(text) && result.addOn.length === 5 ? priceFromCode(result.addOn) : '';
      card.appendChild(el('p', 'scan-result-check scan-addon', price
        ? `Price barcode: ${result.addOn} (${price})`
        : `Small barcode beside it: ${result.addOn}`));
    }

    // A 14-digit ITF barcode reads whatever its last digit is, so say when that digit is wrong.
    const itf = check === null ? itf14Check(result.format, text) : null;
    if (itf) {
      const p = el('p', `scan-result-check${itf.ok ? '' : ' is-wrong'}`, itf.ok
        ? `Check digit ${itf.found} is correct (GS1 method). `
        : `Check digit is wrong: as an ITF-14 number, the last digit should be ${itf.expected}, not ${itf.found}. `);
      const link = el('a', '', 'Check another number');
      link.href = 'pages/check-digit-calculator.html';
      p.appendChild(link);
      card.appendChild(p);
    }

    // GS1 codes: each part with its name, dates and weights in words, and check digits.
    const parts = gs1Parts(result);
    if (parts.length) {
      const dl = el('dl', 'scan-gs1');
      dl.setAttribute('aria-label', 'What this GS1 code contains');
      for (const part of parts) {
        dl.appendChild(el('dt', '', `${part.name} (${part.ai})`));
        const dd = el('dd', '', part.meaning || part.value);
        if (part.meaning) dd.appendChild(el('span', 'scan-gs1-raw', part.value));
        if (part.check) {
          dd.appendChild(el('span', `scan-gs1-check${part.check.ok ? '' : ' is-wrong'}`, part.check.ok
            ? 'Check digit is correct' : `Check digit is wrong: should be ${part.check.expected}, not ${part.check.found}`));
        }
        dl.appendChild(dd);
      }
      card.appendChild(dl);
    }

    // UPI payment requests: show the fields in words. Plain text only; nothing becomes a link.
    const upi = upiDetails(text);
    if (upi.length) {
      const dl = el('dl', 'scan-upi');
      dl.setAttribute('aria-label', 'UPI payment details');
      for (const [label, value] of upi) {
        dl.appendChild(el('dt', '', label));
        dl.appendChild(el('dd', '', value));
      }
      card.appendChild(dl);
    }

    const actions = el('div', 'scan-result-actions');

    const copyBtn = el('button', 'btn btn-ink btn-sm', 'Copy text');
    copyBtn.type = 'button';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = 'Copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(body);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        copyBtn.textContent = 'Selected: press Ctrl+C';
      }
      setTimeout(() => { copyBtn.textContent = 'Copy text'; }, 2000);
    });
    actions.appendChild(copyBtn);

    const useBtn = el('button', 'btn btn-ink btn-sm', 'Compare others with this');
    useBtn.type = 'button';
    useBtn.addEventListener('click', () => {
      this.dom.compare.open = true;
      this.setExpected(text);
    });
    actions.appendChild(useBtn);

    const url = safeHttpUrl(text);
    if (url) {
      const open = el('a', 'btn btn-ink btn-sm', `Open ${url.hostname}`);
      open.href = url.href;
      open.target = '_blank';
      open.rel = 'noopener noreferrer nofollow';
      actions.appendChild(open);
    }

    const genId = studioGeneratorFor(result.format, text, result.contentType);
    if (genId) {
      const edit = el('button', 'btn btn-laser btn-sm', 'Create a copy in Studio');
      edit.type = 'button';
      edit.addEventListener('click', () => {
        try {
          sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({ generatorId: genId, text: genId === 'isbn' && result.addOn?.length === 5 ? `${text} ${result.addOn}` : text, at: Date.now() }));
        } catch {
          this.setStatus('Your browser blocked storage, so the text can’t be passed to the Studio. Copy it instead.', 'error');
          return;
        }
        window.location.href = 'index.html?from=scanner';
      });
      actions.appendChild(edit);
    }
    card.appendChild(actions);

    if (url) {
      const warn = el('p', 'scan-result-warning');
      warn.textContent = `This code links to ${url.hostname}. Only open it if you trust where the code came from: fake QR codes are a common phishing trick.`;
      card.appendChild(warn);
    }
    return card;
  }
}

const root = document.getElementById('scanner-app');
if (root) new ScannerPage(root);
