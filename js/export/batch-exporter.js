/**
 * Client-Side Batch Code Generator & ZIP Exporter
 * Universal QR, Barcode & Code Generator Suite
 * 
 * Generates sequences or imported CSV/text lists of barcodes/QRs
 * directly in browser memory and bundles them into a ZIP download.
 * Zero server communication, zero data leakage.
 */

import { engine } from '../core/engine.js?v=3.76';
import { loadJsZip } from '../core/dynamic-loader.js?v=3.76';
import { downloadBlob, applySvgCornerRadius } from './image-exporter.js?v=3.76';
import { pngDpiFor, pngDataUrlWithDpi, svgWithPrintSize } from '../core/print-size.js?v=3.76';
import { parseDelimited, pickColumn } from './csv-reader.js?v=3.76';

/**
 * Generates an array of sequenced alphanumeric string payloads
 * @param {object} params
 * @param {string} [params.prefix='']
 * @param {number} [params.start=1]
 * @param {number} [params.count=10]
 * @param {number} [params.padLength=3] - e.g. 3 -> '001', '002'
 * @param {string} [params.suffix='']
 * @returns {string[]}
 */
export function generateSequenceList({
  prefix = '',
  start = 1,
  count = 10,
  padLength = 3,
  suffix = ''
} = {}) {
  const first = parseInt(start, 10);
  const safeStart = Number.isNaN(first) ? 1 : Math.max(0, first);
  const safeCount = Math.min(200, Math.max(1, parseInt(count, 10) || 10));
  const safePad = Math.max(0, Math.min(10, parseInt(padLength, 10) || 0));

  const items = [];
  for (let i = 0; i < safeCount; i++) {
    const num = safeStart + i;
    const numStr = safePad > 0 ? String(num).padStart(safePad, '0') : String(num);
    items.push(`${prefix}${numStr}${suffix}`);
  }
  return items;
}

/**
 * Codes that hold only digits (ITF-14, EAN-13, UPC-A): the visitor's own starting digits, a running number that
 * fills the rest, and the check digit worked out by the code type.
 * @param {object} generator - with `batch.digits`, the length before the check digit
 * @param {{lead: string, start?: number, count?: number}} params
 * @returns {{values: string[], error: string}} error is a sentence for the visitor, and then there are no values
 */
export function generateDigitSequence(generator, { lead, start = 1, count = 10 }) {
  const { digits } = generator.batch;
  const stop = (error) => ({ values: [], error });
  const own = String(lead || '').replace(/[\s-]/g, '');
  if (!own) return stop('Type your starting digits to see the codes.');
  if (!/^[0-9]+$/.test(own)) return stop('Starting digits can only be numbers.');
  const room = digits - own.length;
  if (room < 1) return stop(`Use at most ${digits - 1} starting digits, so there is room for the number that counts up.`);
  const highest = 10 ** room - 1;
  if (start + count - 1 > highest) {
    return stop(`With ${own.length} starting digits, the numbers can only go up to ${highest}. Use a lower start number, fewer codes or fewer starting digits.`);
  }
  const values = Array.from({ length: count }, (_, i) => generator.schema.computeChecksum(own + String(start + i).padStart(room, '0')));
  return { values, error: '' };
}

/** Most values one batch (ZIP or Avery sheet) takes, for browser stability (~7 sheets of Avery 5160). */
export const BATCH_LIMIT = 200;

/**
 * Parses pasted lines, CSV or tab-separated columns (js/export/csv-reader.js) into the values of one
 * column with their source line numbers, so errors can point at the line the user typed.
 * Blank lines and empty cells are skipped (empty cells are counted). Column 1 unless another is chosen;
 * with `hasHeader` the first row holds column names and is not a value.
 * @param {string} rawText
 * @param {number} [limit]
 * @param {{ hasHeader?: boolean, column?: number }} [choice]
 * @returns {{ entries: { value: string, line: number }[], leftOut: number, emptyCells: number, multiCells: number, error: null|{ line: number } }}
 */
export function parseCsvOrLinesDetailed(rawText, limit = BATCH_LIMIT, { hasHeader = false, column = 0 } = {}) {
  const { rows, error } = parseDelimited(rawText);
  if (error) return { entries: [], leftOut: 0, emptyCells: 0, multiCells: 0, error };
  return { ...pickColumn(rows, { column, hasHeader, limit }), error: null };
}

/**
 * Checks every value with the format's own rules (pattern and check digit) before anything is made.
 * @param {object} generator
 * @param {{ value: string, line: number }[]} entries
 * @returns {{ line: number, value: string, error: string }[]} the invalid ones (empty = all valid)
 */
export function findInvalidBatchItems(generator, entries) {
  const invalid = [];
  for (const { value, line } of entries) {
    const { valid, error } = engine.validate(generator, value);
    if (!valid) invalid.push({ line, value, error });
  }
  return invalid;
}

/**
 * Sanitizes a payload to create a safe, clean filename inside ZIP
 * @param {string} payload
 * @param {number} index
 * @param {string} ext
 * @returns {string}
 */
export function sanitizeZipFilename(payload, index, ext) {
  const indexPrefix = String(index + 1).padStart(3, '0');
  const safePayload = payload
    .replace(/^https?:\/\//i, '')
    .replace(/[^a-zA-Z0-9_\-\.]/g, '_')
    .slice(0, 30);
  return `${indexPrefix}_${safePayload}.${ext}`;
}

/**
 * Generates an in-memory ZIP containing all rendered code files
 * @param {object} params
 * @param {object} params.generator - Selected generator plugin
 * @param {string[]} params.items - Array of payload strings to encode
 * @param {'png'|'svg'} [params.format='png']
 * @param {number} [params.scaleFactor=2]
 * @param {object} [params.options={}]
 * @param {string} [params.logoDataUrl='']
 * @param {function} [params.onProgress] - Callback ({ current, total, percent, currentItem })
 * @returns {Promise<{ success: boolean, count: number, zipBlob: Blob, filename: string }>}
 */
export async function generateBatchZip({
  generator,
  items,
  format = 'png',
  scaleFactor = 2,
  options = {},
  logoDataUrl = '',
  onProgress = null
}) {
  if (!generator) throw new Error('A valid generator is required for batch export.');
  if (!items || !items.length) throw new Error('No items provided for batch generation.');

  const JSZip = await loadJsZip();
  const zip = new JSZip();
  const total = items.length;

  const offscreenCanvas = format === 'png' && generator.id !== 'qr-code'
    ? document.createElement('canvas')
    : null;

  for (let i = 0; i < total; i++) {
    const item = items[i];
    const filename = sanitizeZipFilename(item, i, format);

    if (format === 'svg') {
      if (generator.id === 'qr-code') {
        // Same settings, quiet zone and corners as the preview (shared builder in engine.js).
        const svgText = await engine.renderStyledQr(options, { data: item, image: logoDataUrl, scale: scaleFactor, format: 'svg' });
        zip.file(filename, svgText);
      } else {
        // Same generator render path as the preview (format, checksum, colours, padding).
        let svgString = await engine.renderSVG(generator, item, { ...options, scale: (Number(options.scale) || 3) * scaleFactor, cornerRadius: (Number(options.cornerRadius) || 0) * scaleFactor });
        if (Number(options.cornerRadius) > 0) svgString = applySvgCornerRadius(svgString, Number(options.cornerRadius) * scaleFactor);
        zip.file(filename, svgWithPrintSize(svgString, generator, (Number(options.scale) || 3) * scaleFactor));
      }
    } else {
      // PNG Format
      if (generator.id === 'qr-code') {
        const pngBlob = await engine.renderStyledQr(options, { data: item, image: logoDataUrl, scale: scaleFactor });
        zip.file(filename, pngBlob);
      } else {
        // Same generator render path as the preview (format, checksum, colours, padding, corners).
        await engine.render(generator, item, { ...options, scale: (Number(options.scale) || 3) * scaleFactor, cornerRadius: (Number(options.cornerRadius) || 0) * scaleFactor }, { canvas: offscreenCanvas });
        const dataUrl = pngDataUrlWithDpi(offscreenCanvas.toDataURL('image/png'), pngDpiFor(generator, (Number(options.scale) || 3) * scaleFactor));
        const base64Data = dataUrl.split(',')[1];
        zip.file(filename, base64Data, { base64: true });
      }
    }

    if (onProgress) {
      const current = i + 1;
      const percent = Math.round((current / total) * 100);
      onProgress({ current, total, percent, currentItem: item });
    }

    // Yield periodically to maintain UI responsiveness
    if (i % 2 === 0) {
      await new Promise(resolve => setTimeout(resolve, 8));
    }
  }

  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 }
  });

  const zipFilename = `batch-${generator.id}-${total}-codes-${Date.now()}.zip`;
  downloadBlob(zipBlob, zipFilename);

  return {
    success: true,
    count: total,
    zipBlob,
    filename: zipFilename
  };
}
