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

import { validateMod10 } from '../core/checksums.js?v=3.39';

const VENDOR_DIR = 'js/vendor/zxing-wasm-3.1.4/';
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_SIDE = 2400; // px; larger images are scaled down before decoding
const MAX_PIXELS = 100e6; // a small file can still unpack into a huge bitmap ("decompression bomb")
const CAMERA_MAX_SIDE = 1280;
const CAMERA_INTERVAL_MS = 250;
const CAMERA_FAST_INTERVAL_MS = 100; // used when the last frame decoded quickly (fast phones)
// After a read, the picture holds still with a green frame this long before the result shows,
// so people can see that it worked (phone test 2026-12-11: an instant close looked like a crash).
const CAMERA_HIT_HOLD_MS = 800;
const CAMERA_FULL_FRAME_EVERY = 4; // every 4th frame reads the whole picture; the others read the aiming frame
// The aiming frame drawn over the video (.scan-aim in css/v2-scanner.css), as fractions of the visible video.
export const AIM_BOX = { left: 0.1, top: 0.25, width: 0.8, height: 0.5 };
// Formats whose last digit is a GS1 Mod-10 check digit over the whole number (UPC-E is left out: its check
// digit is calculated on the expanded UPC-A number).
const GS1_MOD10_FORMATS = new Set(['EAN13', 'EAN8', 'UPCA', 'ISBN', 'ITF14']);
export const HANDOFF_KEY = 'ucm_scan_handoff';

const READER_OPTIONS = {
  formats: [],
  tryHarder: true,
  tryRotate: true,
  tryInvert: true,
  tryDownscale: true,
  maxNumberOfSymbols: 8
};

// zxing-wasm 3.x reports canonical names (EAN13, UPCA, ITF14, ISBN, Code39Std, AztecCode,
// QRCodeModel2...); 2.x reported labels (EAN-13, UPC-A, ITF). Map old names onto new ones
// so the rest of this file only deals with one set.
const LEGACY_FORMAT_NAMES = {
  'EAN-13': 'EAN13', 'EAN-8': 'EAN8', 'UPC-A': 'UPCA', 'UPC-E': 'UPCE',
  rMQRCode: 'RMQRCode', DataBarExpanded: 'DataBarExp', DataBarLimited: 'DataBarLtd'
};
export const normaliseFormat = (format) => LEGACY_FORMAT_NAMES[format] || format;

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

/** Which Studio generator can recreate a decoded code (null = none). */
export function studioGeneratorFor(format, text) {
  switch (normaliseFormat(format)) {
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

let decoderPromise = null;
let decoderReady = false;

// Shown only if a scan starts before the idle-time warm-up has finished.
// Measured 2026-10-11: ~12.7 KB script + ~413 KB WebAssembly as transferred (compressed).
const LOADING_READER = 'Loading the reader (about 0.4 MB, first scan only)…';

function loadDecoder() {
  if (decoderPromise) return decoderPromise;
  decoderPromise = new Promise((resolve, reject) => {
    if (window.ZXingWASM) return resolve(window.ZXingWASM);
    const script = document.createElement('script');
    script.src = VENDOR_DIR + 'zxing-reader.iife.js';
    script.async = true;
    script.onload = () => (window.ZXingWASM ? resolve(window.ZXingWASM) : reject(new Error('Reader did not initialise')));
    script.onerror = () => reject(new Error('Could not load the reader'));
    document.head.appendChild(script);
  }).then(async (zx) => {
    // Load the .wasm from this site, never from the library's default CDN.
    const wasmUrl = new URL(VENDOR_DIR + 'zxing_reader.wasm', document.baseURI).href;
    await zx.prepareZXingModule({
      overrides: { locateFile: (path, prefix) => (path.endsWith('.wasm') ? wasmUrl : prefix + path) },
      fireImmediately: true
    });
    decoderReady = true;
    return zx;
  }).catch((err) => {
    decoderPromise = null; // allow a retry
    throw err;
  });
  return decoderPromise;
}

/**
 * zxing-wasm 3.x reports a UPC-A symbol as EAN-13 with a leading zero ("0012345678905");
 * 2.x reported UPC-A ("012345678905"). The bars are identical (a UPC-A is an EAN-13 whose
 * first digit is 0), so report it as UPC-A, as shoppers and the studio know it.
 */
function asUpcA(r) {
  if (normaliseFormat(r.format) === 'EAN13' && /^0\d{12}$/.test(r.text)) {
    return { ...r, isValid: r.isValid, format: 'UPCA', text: r.text.slice(1) };
  }
  return r;
}

async function decodeImageData(imageData, options = READER_OPTIONS) {
  const zx = await loadDecoder();
  const results = (await zx.readBarcodes(imageData, options)).map(asUpcA);
  // Same symbol can be reported twice (e.g. rotated pass); keep one of each.
  const seen = new Set();
  return results.filter((r) => {
    if (!r.isValid) return false;
    const key = r.format + '\u0000' + r.text;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Draw an image source (or the crop part of it) into a canvas no larger than maxSide and return its pixels.
 * crop = { sx, sy, sw, sh } in source pixels; width/height are then the crop size.
 */
function toImageData(source, width, height, maxSide, scaleUp = 1, crop = null) {
  let scale = Math.min(1, maxSide / Math.max(width, height)) * scaleUp;
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  // White backing so transparent PNG/SVG codes (dark modules on nothing) still read.
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = scaleUp <= 1;
  if (crop) ctx.drawImage(source, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, w, h);
  else ctx.drawImage(source, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h);
}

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
      status: root.querySelector('#scan-status'),
      results: root.querySelector('#scan-results'),
      preview: root.querySelector('#scan-preview')
    };
    this.stream = null;
    this.cameraTimer = null;
    this.previewUrl = null;
    this.frameNo = 0;
    this.hitTimer = null;
    this.deviceId = null; // the camera in use, so "Scan another" reopens the same one
    this.torchOn = false;
    this.zoom = null; // { min, max, inc, value } when the camera supports zoom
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

    // Never leave the camera running in the background.
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.stopCamera(); });
    window.addEventListener('pagehide', () => this.stopCamera());

    // Warm the decoder once the page is idle so the first scan feels instant.
    const warm = () => loadDecoder().catch(() => {});
    if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 4000 });
    else setTimeout(warm, 1500);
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
    if (!decoderReady) {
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

  async startCamera(deviceId = this.deviceId) {
    if (this.stream) return;
    this.clearResults();
    this.showPreview(null);
    this.setStatus('Asking for camera permission…', 'busy');
    const size = { width: { ideal: 1280 }, height: { ideal: 720 } };
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: deviceId ? { deviceId: { exact: deviceId }, ...size } : { facingMode: { ideal: 'environment' }, ...size }
      });
    } catch (err) {
      this.stream = null;
      const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
      if (deviceId && !denied) {
        // The remembered camera is gone (unplugged, or a different device); fall back to the back camera.
        this.deviceId = null;
        return this.startCamera(null);
      }
      this.setStatus(denied
        ? 'Camera access was blocked. Allow the camera in your browser settings, or upload a photo instead.'
        : 'No camera could be started on this device. You can upload a photo instead.', 'error');
      return;
    }
    const { video, cameraBox, cameraBtn } = this.dom;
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
    const pointCamera = () => this.setStatus('Point the camera at a QR code or barcode…', 'busy');
    if (decoderReady) {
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
  }

  /** Light, zoom and camera switch appear only when this camera and browser support them: no dead buttons. */
  async setupCameraControls() {
    const { torch, zoomOut, zoomIn, switchCam } = this.dom;
    const stream = this.stream;
    const track = stream?.getVideoTracks()[0];
    if (!track) return;
    const settings = typeof track.getSettings === 'function' ? track.getSettings() : {};
    if (settings.deviceId) this.deviceId = settings.deviceId;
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

    // Camera names are only listed after permission is given, so ask now.
    try {
      const cams = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
      if (this.stream === stream) switchCam.hidden = cams.length < 2;
    } catch {
      switchCam.hidden = true;
    }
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

  async switchCamera() {
    let cams = [];
    try {
      cams = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
    } catch { /* keep the current camera */ }
    if (cams.length < 2) return;
    const i = cams.findIndex((d) => d.deviceId === this.deviceId);
    const next = cams[(i + 1) % cams.length].deviceId;
    this.stopCamera();
    this.deviceId = next;
    await this.startCamera(next);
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
        const results = await decodeImageData(data, { ...READER_OPTIONS, maxNumberOfSymbols: 4 });
        if (!this.stream) return;
        if (results.length) {
          this.showHit(results);
          return;
        }
        if (performance.now() - started < 80) delay = CAMERA_FAST_INTERVAL_MS;
      } catch (err) {
        console.error('[Scanner]', err);
      }
    }
    if (this.stream) this.scheduleFrame(delay);
  }

  /** A code was read: hold the picture still with a green frame, then show the result. */
  showHit(results) {
    clearTimeout(this.cameraTimer);
    this.cameraTimer = null;
    this.dom.video.pause();
    this.root.classList.add('is-camera-hit');
    this.setStatus(results.length === 1 ? 'Code found.' : `${results.length} codes found.`, 'ok');
    try { navigator.vibrate?.(60); } catch { /* not supported */ }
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
    this.root.classList.remove('is-camera-on', 'is-camera-hit');
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    const { video, cameraBox, cameraBtn, torch, zoomOut, zoomIn, switchCam } = this.dom;
    video.srcObject = null;
    cameraBox.hidden = true;
    cameraBtn.hidden = false;
    torch.hidden = true;
    zoomOut.hidden = true;
    zoomIn.hidden = true;
    switchCam.hidden = true;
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

    // EAN, UPC-A, ISBN, ITF-14: say that the last digit checks out, and where to check other numbers.
    const check = correctCheckDigit(result.format, text);
    if (check !== null) {
      const p = el('p', 'scan-result-check', `Check digit ${check} is correct (GS1 method). `);
      const link = el('a', '', 'Check another number');
      link.href = 'pages/check-digit-calculator.html';
      p.appendChild(link);
      card.appendChild(p);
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

    const url = safeHttpUrl(text);
    if (url) {
      const open = el('a', 'btn btn-ink btn-sm', `Open ${url.hostname}`);
      open.href = url.href;
      open.target = '_blank';
      open.rel = 'noopener noreferrer nofollow';
      actions.appendChild(open);
    }

    const genId = studioGeneratorFor(result.format, text);
    if (genId) {
      const edit = el('button', 'btn btn-laser btn-sm', 'Create a copy in Studio');
      edit.type = 'button';
      edit.addEventListener('click', () => {
        try {
          sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({ generatorId: genId, text, at: Date.now() }));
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
