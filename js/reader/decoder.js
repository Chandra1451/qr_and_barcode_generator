/**
 * Shared QR code and barcode reader (zxing-wasm 3.1.4, self-hosted). Used by the scanner page and by
 * "Check it scans" in the studio and the tool pages (UCM-IDEAS-02 Release B). Moved out of
 * js/reader/scanner.js unchanged, except that the reader files are found from this module's own
 * address, so pages in /pages/ load them from the same place as the scanner.
 *
 * Nothing is uploaded: images are drawn into a canvas in the browser and only raw pixels (ImageData)
 * are handed to the reader. Decoded text is untrusted: callers must render it with textContent.
 */

const VENDOR_URL = new URL('../vendor/zxing-wasm-3.1.4/', import.meta.url);

export const READER_OPTIONS = Object.freeze({
  formats: [],
  tryHarder: true,
  tryRotate: true,
  tryInvert: true,
  tryDownscale: true,
  eanAddOnSymbol: 'Read', // the small price barcode beside an ISBN
  maxNumberOfSymbols: 8
});

// zxing-wasm 3.x reports canonical names (EAN13, UPCA, ITF14, ISBN, Code39Std, AztecCode,
// QRCodeModel2...); 2.x reported labels (EAN-13, UPC-A, ITF). Map old names onto new ones
// so callers only deal with one set.
const LEGACY_FORMAT_NAMES = {
  'EAN-13': 'EAN13', 'EAN-8': 'EAN8', 'UPC-A': 'UPCA', 'UPC-E': 'UPCE',
  rMQRCode: 'RMQRCode', DataBarExpanded: 'DataBarExp', DataBarLimited: 'DataBarLtd'
};
export const normaliseFormat = (format) => LEGACY_FORMAT_NAMES[format] || format;

let decoderPromise = null;
let decoderReady = false;

/** True once the reader has loaded (later reads start at once). */
export const isDecoderReady = () => decoderReady;

/** Load the reader once (about 0.4 MB, measured 2026-10-11); a failed load can be retried. */
export function loadDecoder() {
  if (decoderPromise) return decoderPromise;
  decoderPromise = new Promise((resolve, reject) => {
    if (window.ZXingWASM) return resolve(window.ZXingWASM);
    const script = document.createElement('script');
    script.src = new URL('zxing-reader.iife.js', VENDOR_URL).href;
    script.async = true;
    script.onload = () => (window.ZXingWASM ? resolve(window.ZXingWASM) : reject(new Error('Reader did not initialise')));
    script.onerror = () => reject(new Error('Could not load the reader'));
    document.head.appendChild(script);
  }).then(async (zx) => {
    // Load the .wasm from this site, never from the library's default CDN.
    const wasmUrl = new URL('zxing_reader.wasm', VENDOR_URL).href;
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
 * The reader joins a small add-on barcode (2 or 5 digits) to the main number: "978030640615751299". Keep the main
 * number as the text and the add-on apart, so check digits and comparisons still work.
 */
function withoutAddOn(r) {
  const format = normaliseFormat(r.format);
  const main = { EAN13: 13, ISBN: 13, UPCA: 12, EAN8: 8, UPCE: 8 }[format];
  const extra = main && /^\d+$/.test(r.text) ? r.text.length - main : 0;
  if (extra !== 2 && extra !== 5) return r;
  return { ...r, isValid: r.isValid, format: r.format, text: r.text.slice(0, main), addOn: r.text.slice(main) };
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

/** Read every code in the pixels; invalid reads and duplicates are dropped. */
export async function decodeImageData(imageData, options = READER_OPTIONS) {
  const zx = await loadDecoder();
  const results = (await zx.readBarcodes(imageData, options)).map(withoutAddOn).map(asUpcA)
    .sort((a, b) => Boolean(b.addOn) - Boolean(a.addOn)); // the same barcode can come back with and without its add-on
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
export function toImageData(source, width, height, maxSide, scaleUp = 1, crop = null) {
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
