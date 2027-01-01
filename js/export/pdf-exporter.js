/**
 * Avery Printable Label Sheet & Document PDF Exporter
 * Universal QR, Barcode & Code Generator Suite
 * 
 * Compiles multi-label Avery sticker sheets (5160, 5163, L7160) and single signs
 * directly in client-side browser memory using jsPDF.
 */

import { loadJsPdf } from '../core/dynamic-loader.js?v=3.82';
import { engine } from '../core/engine.js?v=3.82';

export const AVERY_TEMPLATES = {
  'avery-5160': {
    id: 'avery-5160',
    name: 'Avery 5160 / 8160 (Address Labels)',
    description: '30 labels per sheet (3 cols × 10 rows, 2.625" × 1.0")',
    format: 'letter',
    unit: 'mm',
    pageWidth: 215.9,
    pageHeight: 279.4,
    cols: 3,
    rows: 10,
    perSheet: 30,
    labelWidth: 66.675,
    labelHeight: 25.4,
    marginTop: 12.7,
    marginLeft: 4.76,
    gutterH: 3.175,
    gutterV: 0
  },
  'avery-5163': {
    id: 'avery-5163',
    name: 'Avery 5163 / 8163 (Shipping Labels)',
    description: '10 labels per sheet (2 cols × 5 rows, 4.0" × 2.0")',
    format: 'letter',
    unit: 'mm',
    pageWidth: 215.9,
    pageHeight: 279.4,
    cols: 2,
    rows: 5,
    perSheet: 10,
    labelWidth: 101.6,
    labelHeight: 50.8,
    marginTop: 12.7,
    marginLeft: 4.0,
    gutterH: 4.76,
    gutterV: 0
  },
  'avery-l7160': {
    id: 'avery-l7160',
    name: 'Avery L7160 / J8160 (A4 European Standard)',
    description: '21 labels per sheet (3 cols × 7 rows, 63.5mm × 38.1mm)',
    format: 'a4',
    unit: 'mm',
    pageWidth: 210,
    pageHeight: 297,
    cols: 3,
    rows: 7,
    perSheet: 21,
    labelWidth: 63.5,
    labelHeight: 38.1,
    marginTop: 15.1,
    marginLeft: 7.2,
    gutterH: 2.5,
    gutterV: 0
  },
  // A4 sheets for Amazon's A4 FNSKU sizes (UCM-SELL-01 R2). Makers' figures, read 2026-12-11:
  // 24-up Label Planet LP24/63, 27-up LP27/63, 40-up HERMA 8698 (Word template; edge to edge, no margins),
  // 44-up AALabels D044 (PDF template, measured). Source note: 80_growth/sources/a4-label-sheet-layouts.md.
  'a4-24-63x34': {
    id: 'a4-24-63x34',
    name: 'A4 sheet, 24 per sheet (63.5mm × 33.9mm)',
    description: '24 labels per sheet (3 cols × 8 rows, 63.5mm × 33.9mm)',
    format: 'a4',
    unit: 'mm',
    pageWidth: 210,
    pageHeight: 297,
    cols: 3,
    rows: 8,
    perSheet: 24,
    labelWidth: 63.5,
    labelHeight: 33.9,
    marginTop: 12.9,
    marginLeft: 7.25,
    gutterH: 2.5,
    gutterV: 0
  },
  'a4-27-63x30': {
    id: 'a4-27-63x30',
    name: 'A4 sheet, 27 per sheet (63.5mm × 29.6mm)',
    description: '27 labels per sheet (3 cols × 9 rows, 63.5mm × 29.6mm)',
    format: 'a4',
    unit: 'mm',
    pageWidth: 210,
    pageHeight: 297,
    cols: 3,
    rows: 9,
    perSheet: 27,
    labelWidth: 63.5,
    labelHeight: 29.6,
    marginTop: 15.3,
    marginLeft: 7.25,
    gutterH: 2.5,
    gutterV: 0
  },
  'a4-40-52x30': {
    id: 'a4-40-52x30',
    name: 'A4 sheet, 40 per sheet (52.5mm × 29.7mm, no margins)',
    description: '40 labels per sheet (4 cols × 10 rows, 52.5mm × 29.7mm), edge to edge',
    format: 'a4',
    unit: 'mm',
    pageWidth: 210,
    pageHeight: 297,
    cols: 4,
    rows: 10,
    perSheet: 40,
    labelWidth: 52.5,
    labelHeight: 29.7,
    marginTop: 0,
    marginLeft: 0,
    gutterH: 0,
    gutterV: 0
  },
  'a4-44-48x25': {
    id: 'a4-44-48x25',
    name: 'A4 sheet, 44 per sheet (48.5mm × 25.4mm)',
    description: '44 labels per sheet (4 cols × 11 rows, 48.5mm × 25.4mm)',
    format: 'a4',
    unit: 'mm',
    pageWidth: 210,
    pageHeight: 297,
    cols: 4,
    rows: 11,
    perSheet: 44,
    labelWidth: 48.5,
    labelHeight: 25.4,
    marginTop: 8.8,
    marginLeft: 3.5,
    gutterH: 3.0,
    gutterV: 0
  },
  'single-center': {
    id: 'single-center',
    name: 'Single Centered Display Sign (A4 / Letter)',
    description: '1 large prominent code centered with title and caption',
    format: 'a4',
    unit: 'mm',
    pageWidth: 210,
    pageHeight: 297,
    cols: 1,
    rows: 1,
    perSheet: 1,
    labelWidth: 160,
    labelHeight: 160,
    marginTop: 45,
    marginLeft: 25,
    gutterH: 0,
    gutterV: 0
  }
};

/**
 * Calculates (x, y) bounding boxes for all labels on a sheet
 */
export function calculateLabelPositions(templateId, quantity = 30) {
  const tpl = AVERY_TEMPLATES[templateId] || AVERY_TEMPLATES['avery-5160'];
  const positions = [];
  const maxLabels = Math.min(quantity, tpl.perSheet);

  for (let i = 0; i < maxLabels; i++) {
    const col = i % tpl.cols;
    const row = Math.floor(i / tpl.cols);

    const x = tpl.marginLeft + col * (tpl.labelWidth + tpl.gutterH);
    const y = tpl.marginTop + row * (tpl.labelHeight + tpl.gutterV);

    positions.push({
      index: i,
      col,
      row,
      x,
      y,
      width: tpl.labelWidth,
      height: tpl.labelHeight
    });
  }

  return { template: tpl, positions };
}

/**
 * Renders an in-memory barcode image data URL for embedding in PDF
 */
async function getCodeImageDataUrl(generator, payload, options, logoDataUrl = '') {
  if (generator.id === 'qr-code') {
    // Same settings, quiet zone and corners as the preview, at 2x for print (shared builder in engine.js).
    const blob = await engine.renderStyledQr(options, { data: payload, image: logoDataUrl, scale: 2 });
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  }

  return (await drawBarcode(generator, payload, options)).toDataURL('image/png');
}

/**
 * Draws a barcode for print: same generator render path as the preview (format, checksum, colours,
 * padding), at 2x the preview scale for sharpness.
 */
async function drawBarcode(generator, payload, options) {
  const canvas = document.createElement('canvas');
  const printScale = (Number(options.scale) || 3) * 2;
  await engine.render(generator, payload, { ...options, scale: printScale }, { canvas });
  return canvas;
}

/** Loads a PNG data URL onto a canvas. */
async function canvasFromDataUrl(dataUrl) {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  canvas.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0);
  return canvas;
}

/** Compresses bytes with the browser's own zlib, the format a PDF calls FlateDecode. */
async function deflate(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/**
 * Packs rows of samples for a PDF image. Each row is stored as its difference from the row above
 * (PNG filter 2, "Up"): bars repeat from row to row, so this keeps the file small.
 */
function packRows(samples, rowBytes, height) {
  const out = new Uint8Array((rowBytes + 1) * height);
  let o = 0;
  let i = 0;
  for (let y = 0; y < height; y++) {
    out[o++] = 2;
    const end = i + rowBytes;
    if (y === 0) while (i < end) out[o++] = samples[i++];
    else for (; i < end; i++) out[o++] = samples[i] - samples[i - rowBytes];
  }
  return deflate(out);
}

/** Pictures made by preparePdfPicture(), found again by the bytes handed to jsPDF. */
const preparedPictures = new WeakMap();

/**
 * Teaches jsPDF the prepared pictures through its plugin hook: addImage(data, 'UCMPICTURE', ...) calls
 * processUCMPICTURE. Must run before the document is made, because each document copies the hooks it knows.
 */
function addPictureHook(jsPDF) {
  jsPDF.API.processUCMPICTURE ||= function (bytes, index, alias) {
    const pic = preparedPictures.get(bytes);
    const toText = this.__addimage__.arrayBufferToBinaryString;
    return {
      alias,
      index,
      data: toText(bytes),
      width: pic.width,
      height: pic.height,
      colorSpace: pic.colors === 1 ? 'DeviceGray' : 'DeviceRGB',
      bitsPerComponent: 8,
      filter: 'FlateDecode',
      predictor: 15,
      decodeParameters: `/Predictor 15 /Colors ${pic.colors} /BitsPerComponent 8 /Columns ${pic.width}`,
      ...(pic.alpha ? { sMask: toText(pic.alpha) } : {})
    };
  };
}

/**
 * Turns a drawn code into a picture jsPDF can copy straight into the PDF, pixel for pixel.
 * Given a PNG, jsPDF unpacks and compresses it again in JavaScript, which was most of the wait
 * for a sheet of different codes (UCM-LABEL-01).
 */
async function preparePdfPicture(canvas) {
  const { width, height } = canvas;
  const px = canvas.getContext('2d').getImageData(0, 0, width, height).data;

  let grey = true;
  let opaque = true;
  for (let i = 0; i < px.length && (grey || opaque); i += 4) {
    if (px[i] !== px[i + 1] || px[i] !== px[i + 2]) grey = false;
    if (px[i + 3] !== 255) opaque = false;
  }

  const colors = grey ? 1 : 3;
  const samples = new Uint8Array(width * height * colors);
  const alpha = opaque ? null : new Uint8Array(width * height);
  for (let i = 0, o = 0, a = 0; i < px.length; i += 4) {
    samples[o++] = px[i];
    if (!grey) {
      samples[o++] = px[i + 1];
      samples[o++] = px[i + 2];
    }
    if (alpha) alpha[a++] = px[i + 3];
  }

  const data = await packRows(samples, width * colors, height);
  preparedPictures.set(data, { width, height, colors, alpha: alpha && await packRows(alpha, width, height) });
  return { data, format: 'UCMPICTURE', aspect: width / height };
}

/**
 * Draws one code centred in an Avery cell (2 mm inner padding), with an optional one-line
 * caption underneath. Shared by the repeated sheet and the one-code-per-label sheet.
 * `alias` names a picture so jsPDF stores it once however often it is drawn. The white border of a QR code may use the
 * inner padding too, so the code itself stays close to the size it had (UCM-QR-MARGIN-01).
 */
function placeCodeInCell(doc, pos, image, aspect, caption = '', format = 'PNG', alias = undefined, isQr = false) {
  const pad = 2.0;
  const clear = isQr ? (caption ? 1 : 1.5) : 0;
  const captionH = caption ? 3.4 : 0; // 7 pt text + a little air
  const cellW = pos.width - (pad * 2);
  const cellH = pos.height - (pad * 2) - captionH;

  const drawW = Math.min(cellW + 2 * clear, (cellH + 2 * clear) * aspect);
  const drawH = drawW / aspect;
  const drawX = pos.x + pad + ((cellW - drawW) / 2);
  const drawY = pos.y + pad + ((cellH - drawH) / 2);
  doc.addImage(image, format, drawX, drawY, drawW, drawH, alias);

  if (caption) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    let text = caption;
    while (text.length > 1 && doc.getTextWidth(text) > cellW) text = `${text.slice(0, -2)}…`;
    doc.text(text, pos.x + pos.width / 2, pos.y + pos.height - pad - 0.6, { align: 'center' });
  }
}

/**
 * Avery sheet(s) with a different code on each label, one per value, in order.
 * Values must already be checked (see findInvalidBatchItems in batch-exporter.js).
 * Captions use the PDF's built-in font, which only has Latin characters, so a value with
 * other characters gets no caption (counted in doc.captionsSkipped) rather than garbled text.
 * @returns {Promise<object>} the jsPDF document (filename, count, captionsSkipped)
 */
export async function generatePdfSheetFromList({
  generator,
  items,
  options = {},
  logoDataUrl = '',
  templateId = 'avery-5160',
  showCaption = false,
  onProgress = null,
  download = true
}) {
  if (!generator) throw new Error('A valid generator is required.');
  if (!items || !items.length) throw new Error('No values to print.');
  const tpl = AVERY_TEMPLATES[templateId];
  if (!tpl || !tpl.perSheet || tpl.perSheet < 2) throw new Error('Choose an Avery label sheet template.');

  const jsPDF = await loadJsPdf();
  const canPrepare = typeof CompressionStream === 'function'; // older browsers: jsPDF reads the PNG itself
  if (canPrepare) addPictureHook(jsPDF);
  const doc = new jsPDF({ compress: true, orientation: 'portrait', unit: tpl.unit, format: tpl.format });
  const { positions } = calculateLabelPositions(templateId, tpl.perSheet);
  const isSquare = ['qr-code', 'aztec'].includes(generator.id); // Data Matrix can be a rectangle (UCM-DM-03)
  const latinOnly = /^[\x20-\x7E\xA0-\xFF]*$/;
  const pictures = new Map(); // a value listed twice is stored once
  let captionsSkipped = 0;

  for (let i = 0; i < items.length; i++) {
    if (i > 0 && i % tpl.perSheet === 0) doc.addPage();
    let picture = pictures.get(items[i]);
    if (!picture) {
      const dataUrl = canPrepare && generator.id !== 'qr-code' ? '' : await getCodeImageDataUrl(generator, items[i], options, logoDataUrl);
      if (canPrepare) {
        const canvas = dataUrl ? await canvasFromDataUrl(dataUrl) : await drawBarcode(generator, items[i], options);
        picture = { ...await preparePdfPicture(canvas), alias: `code-${pictures.size}` };
      } else {
        picture = { data: dataUrl, format: 'PNG', aspect: await imageAspect(dataUrl) };
      }
      pictures.set(items[i], picture);
    }
    const aspect = isSquare ? 1 : picture.aspect;
    let caption = '';
    if (showCaption) {
      if (latinOnly.test(items[i])) caption = items[i];
      else captionsSkipped++;
    }
    placeCodeInCell(doc, positions[i % tpl.perSheet], picture.data, aspect, caption, picture.format, picture.alias, generator.id === 'qr-code');
    if (onProgress) onProgress({ current: i + 1, total: items.length, percent: Math.round(((i + 1) / items.length) * 100) });
    if (i % 4 === 0) await new Promise((r) => setTimeout(r, 0)); // keep the page responsive
  }

  const filename = `${templateId}-${generator.id}-${items.length}-codes-${Date.now()}.pdf`;
  if (download) doc.save(filename);
  doc.filename = filename;
  doc.count = items.length;
  doc.captionsSkipped = captionsSkipped;
  return doc;
}

/** Width/height ratio of an image data URL. */
function imageAspect(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.width && img.height ? img.width / img.height : 3);
    img.onerror = () => resolve(3);
    img.src = dataUrl;
  });
}

/**
 * Generates and downloads a print-ready PDF label sheet
 */
export async function generatePdfLabelSheet({
  generator,
  payload,
  options = {},
  logoDataUrl = '',
  templateId,
  templateKey,
  quantity = 30,
  sheetTitle = 'Barcodes & QR Labels',
  showCaption = true,
  canvasOrDataUrl = null,
  caption = '',
  download = true
}) {
  const jsPDF = await loadJsPdf();
  const effectiveTemplateId = templateId || templateKey || 'avery-5160';
  const tpl = AVERY_TEMPLATES[effectiveTemplateId] || AVERY_TEMPLATES['avery-5160'];
  const doc = new jsPDF({
    compress: true, // lossless Flate: a 30-label sheet is ~6 KB instead of ~2 MB
    orientation: 'portrait',
    unit: tpl.unit,
    format: tpl.format
  });

  // Extract or render code image
  let imgDataUrl = '';
  if (canvasOrDataUrl) {
    if (typeof canvasOrDataUrl === 'string') {
      imgDataUrl = canvasOrDataUrl;
    } else if (canvasOrDataUrl.toDataURL) {
      imgDataUrl = canvasOrDataUrl.toDataURL('image/png');
    }
  }

  const effectiveGen = generator || { id: 'code128', name: 'Code 128' };
  const effectivePayload = payload || caption || 'SAMPLE';

  if (!imgDataUrl) {
    imgDataUrl = await getCodeImageDataUrl(effectiveGen, effectivePayload, options, logoDataUrl);
  }

  const genId = effectiveGen.id || 'code128';
  const isQrOrSquare2D = ['qr-code', 'aztec'].includes(genId); // Data Matrix can be a rectangle (UCM-DM-03)
  // Draw with the image's real proportions (fixed 3:1 / 2.5:1 ratios used to stretch codes).
  const aspect = isQrOrSquare2D ? 1 : await imageAspect(imgDataUrl);

  if (effectiveTemplateId === 'single-center') {
    // Single Large Center Sign
    if (sheetTitle) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text(sheetTitle, tpl.pageWidth / 2, 32, { align: 'center' });
    }

    const isQr = genId === 'qr-code'; // larger picture, same size of code: the rest is its white border
    const imgSize = isQr ? 148 : (isQrOrSquare2D ? 120 : Math.min(150, 120 * aspect));
    const imgHeight = imgSize / aspect;
    const imgX = (tpl.pageWidth - imgSize) / 2;
    const imgY = isQr ? 42 : 55;

    doc.addImage(imgDataUrl, 'PNG', imgX, imgY, imgSize, imgHeight);

    if (showCaption) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(14);
      doc.text(effectivePayload, tpl.pageWidth / 2, imgY + imgHeight + 15, { align: 'center', maxWidth: 170 });
    }

    const filename = `sign-${genId}-${Date.now()}.pdf`;
    if (download) {
      doc.save(filename);
    }
    doc.filename = filename;
    doc.count = 1;
    return doc;
  }

  // Multi-label Avery Sheet(s): fill as many pages as the quantity needs
  // (it used to stop silently after one sheet).
  const total = Math.max(1, Math.min(300, Math.floor(Number(quantity) || tpl.perSheet)));
  const { positions: sheetPositions } = calculateLabelPositions(effectiveTemplateId, tpl.perSheet);

  for (let i = 0; i < total; i++) {
    if (i > 0 && i % tpl.perSheet === 0) doc.addPage();
    placeCodeInCell(doc, sheetPositions[i % tpl.perSheet], imgDataUrl, aspect, '', 'PNG', undefined, genId === 'qr-code');
  }

  const filename = `${effectiveTemplateId}-${genId}-${Date.now()}.pdf`;
  if (download) {
    doc.save(filename);
  }
  doc.filename = filename;
  doc.count = total;
  return doc;
}
