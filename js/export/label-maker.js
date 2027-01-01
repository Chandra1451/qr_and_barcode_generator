/**
 * Physical Label Maker & Thermal Roll Compositor
 * Universal QR, Barcode & Code Generator Suite
 * 
 * Generates composite product labels (Title, Price, Barcode/QR, SKU, Footnote)
 * at 300 DPI for thermal label printers, and lays them out on multi-label sheets.
 */

import { loadJsPdf } from '../core/dynamic-loader.js?v=3.82';
import { AVERY_TEMPLATES, calculateLabelPositions } from './pdf-exporter.js?v=3.82';
import { pngBlobWithDpi } from '../core/print-size.js?v=3.82';

export const LABEL_PRESETS = {
  'retail-225-125': {
    id: 'retail-225-125',
    name: 'Retail Price & Apparel (2.25" × 1.25")',
    category: 'thermal',
    widthIn: 2.25,
    heightIn: 1.25,
    widthMm: 57.15,
    heightMm: 31.75,
    description: 'Common retail price tag size',
    defaultLayout: 'vertical-stack',
    averyTemplateId: 'avery-5160'
  },
  'asset-200-100': {
    id: 'asset-200-100',
    name: 'Compact Asset / Jewelry (2.0" × 1.0")',
    category: 'thermal',
    widthIn: 2.0,
    heightIn: 1.0,
    widthMm: 50.8,
    heightMm: 25.4,
    description: 'Compact asset barcode & jewelry price tag',
    defaultLayout: 'side-by-side',
    averyTemplateId: 'avery-5160'
  },
  'bin-300-200': {
    id: 'bin-300-200',
    name: 'Warehouse Shelf & Bin (3.0" × 2.0")',
    category: 'thermal',
    widthIn: 3.0,
    heightIn: 2.0,
    widthMm: 76.2,
    heightMm: 50.8,
    description: 'Warehouse rack, bin location & inventory shelf tag',
    defaultLayout: 'warehouse-bin',
    averyTemplateId: 'avery-5163'
  },
  'shipping-400-600': {
    id: 'shipping-400-600',
    name: 'Logistics & Shipping Box (4.0" × 6.0")',
    category: 'thermal',
    widthIn: 4.0,
    heightIn: 6.0,
    widthMm: 101.6,
    heightMm: 152.4,
    description: 'Standard carrier & carton outer shipping label',
    defaultLayout: 'vertical-stack',
    averyTemplateId: null // bigger than the labels on any sheet here
  },
  'avery-5160': {
    id: 'avery-5160',
    name: 'Avery® 5160 / 8160 Compatible (2.625" × 1.0")',
    category: 'sheet',
    widthIn: 2.625,
    heightIn: 1.0,
    widthMm: 66.675,
    heightMm: 25.4,
    description: '30 labels per Letter sheet (Desktop laser / inkjet)',
    defaultLayout: 'side-by-side',
    averyTemplateId: 'avery-5160'
  },
  'avery-5163': {
    id: 'avery-5163',
    name: 'Avery® 5163 / 8163 Compatible (4.0" × 2.0")',
    category: 'sheet',
    widthIn: 4.0,
    heightIn: 2.0,
    widthMm: 101.6,
    heightMm: 50.8,
    description: '10 labels per Letter sheet (Desktop laser / inkjet)',
    defaultLayout: 'vertical-stack',
    averyTemplateId: 'avery-5163'
  },
  'avery-l7160': {
    id: 'avery-l7160',
    name: 'Avery® L7160 Compatible (63.5mm × 38.1mm)',
    category: 'sheet',
    widthIn: 2.5,
    heightIn: 1.5,
    widthMm: 63.5,
    heightMm: 38.1,
    description: '21 labels per A4 sheet (European standard)',
    defaultLayout: 'vertical-stack',
    averyTemplateId: 'avery-l7160'
  },
  'amazon-fnsku-5160': {
    id: 'amazon-fnsku-5160',
    name: 'Amazon FBA / FNSKU (1.0" × 2.625" • Avery 5160 / Thermal)',
    category: 'fba',
    widthIn: 2.625,
    heightIn: 1.0,
    widthMm: 66.675,
    heightMm: 25.4,
    description: 'Amazon FBA unit label: Code 128 FNSKU, product name, condition, with Amazon\'s 0.25" / 0.125" white space',
    defaultLayout: 'amazon-fba',
    averyTemplateId: 'avery-5160'
  },
  // Amazon's A4 FNSKU sheets (Seller Central's list, UCM-SELL-01 R2). Sizes as Amazon gives them; sheet
  // layouts in pdf-exporter.js. Named by size only: brands' sheets can differ slightly, so users test-print.
  'amazon-fnsku-a4-21': {
    id: 'amazon-fnsku-a4-21',
    name: 'Amazon FBA / FNSKU (A4, 21 per sheet • 63.5mm × 38.1mm)',
    category: 'fba',
    widthIn: 63.5/25.4,
    heightIn: 38.1/25.4,
    widthMm: 63.5,
    heightMm: 38.1,
    description: 'Amazon FBA unit label on an A4 sheet, 21 per sheet, with Amazon\'s 0.25" / 0.125" white space',
    defaultLayout: 'amazon-fba',
    averyTemplateId: 'avery-l7160'
  },
  'amazon-fnsku-a4-24': {
    id: 'amazon-fnsku-a4-24',
    name: 'Amazon FBA / FNSKU (A4, 24 per sheet • 63.5mm × 33.9mm)',
    category: 'fba',
    widthIn: 63.5/25.4,
    heightIn: 33.9/25.4,
    widthMm: 63.5,
    heightMm: 33.9,
    description: 'Amazon FBA unit label on an A4 sheet, 24 per sheet, with Amazon\'s 0.25" / 0.125" white space',
    defaultLayout: 'amazon-fba',
    averyTemplateId: 'a4-24-63x34'
  },
  'amazon-fnsku-a4-27': {
    id: 'amazon-fnsku-a4-27',
    name: 'Amazon FBA / FNSKU (A4, 27 per sheet • 63.5mm × 29.6mm)',
    category: 'fba',
    widthIn: 63.5/25.4,
    heightIn: 29.6/25.4,
    widthMm: 63.5,
    heightMm: 29.6,
    description: 'Amazon FBA unit label on an A4 sheet, 27 per sheet, with Amazon\'s 0.25" / 0.125" white space',
    defaultLayout: 'amazon-fba',
    averyTemplateId: 'a4-27-63x30'
  },
  'amazon-fnsku-a4-40': {
    id: 'amazon-fnsku-a4-40',
    name: 'Amazon FBA / FNSKU (A4, 40 per sheet • 52.5mm × 29.7mm, no margins)',
    category: 'fba',
    widthIn: 52.5/25.4,
    heightIn: 29.7/25.4,
    widthMm: 52.5,
    heightMm: 29.7,
    description: 'Amazon FBA unit label on an A4 sheet, 40 per sheet (no sheet margins), with Amazon\'s 0.25" / 0.125" white space',
    defaultLayout: 'amazon-fba',
    averyTemplateId: 'a4-40-52x30'
  },
  'amazon-fnsku-a4-44': {
    id: 'amazon-fnsku-a4-44',
    name: 'Amazon FBA / FNSKU (A4, 44 per sheet • 48.5mm × 25.4mm)',
    category: 'fba',
    widthIn: 48.5/25.4,
    heightIn: 25.4/25.4,
    widthMm: 48.5,
    heightMm: 25.4,
    description: 'Amazon FBA unit label on an A4 sheet, 44 per sheet, with Amazon\'s 0.25" / 0.125" white space',
    defaultLayout: 'amazon-fba',
    averyTemplateId: 'a4-44-48x25'
  }
};

export const LABEL_LAYOUTS = {
  'vertical-stack': {
    id: 'vertical-stack',
    name: 'Vertical Stack',
    subtitle: 'Retail standard: Title, Price, Barcode, SKU',
    iconSvg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="7" y1="7" x2="17" y2="7"/><line x1="7" y1="11" x2="13" y2="11"/><rect x="6" y="14" width="12" height="4"/></svg>`
  },
  'side-by-side': {
    id: 'side-by-side',
    name: 'Side-by-Side',
    subtitle: 'Ideal for 2D QR, Data Matrix & compact tags',
    iconSvg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><rect x="5" y="6" width="6" height="12"/><line x1="14" y1="8" x2="19" y2="8"/><line x1="14" y1="12" x2="19" y2="12"/><line x1="14" y1="16" x2="17" y2="16"/></svg>`
  },
  'warehouse-bin': {
    id: 'warehouse-bin',
    name: 'Warehouse Bin Tag',
    subtitle: 'Location header banner, large barcode & metadata',
    iconSvg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><rect x="3" y="3" width="18" height="6" fill="currentColor" fill-opacity="0.25"/><rect x="6" y="11" width="12" height="5"/><line x1="6" y1="19" x2="18" y2="19"/></svg>`
  },
  'minimal-price': {
    id: 'minimal-price',
    name: 'Minimalist Price',
    subtitle: 'Prominent price callout with centered barcode',
    iconSvg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="7" y1="7" x2="13" y2="7"/><rect x="6" y="11" width="12" height="6"/><line x1="8" y1="19" x2="16" y2="19"/></svg>`
  },
  'amazon-fba': {
    id: 'amazon-fba',
    name: 'Amazon FBA / FNSKU',
    subtitle: 'Amazon\'s label contents: product name, Code 128 FNSKU, condition',
    iconSvg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="6" y1="6" x2="18" y2="6"/><rect x="5" y="9" width="14" height="8"/><line x1="6" y1="20" x2="12" y2="20"/></svg>`
  }
};

/** Wraps text into lines no wider than maxWidth, at spaces only: one long word can still be wider. */
function wrapText(ctx, text, maxWidth) {
  const lines = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && ctx.measureText(joined).width <= maxWidth) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  return lines;
}

/** Wraps text, and splits words that are wider than a line (web addresses, long SKUs), filling each line first. */
function wrapAnywhere(ctx, text, maxWidth) {
  const fits = (line) => ctx.measureText(line).width <= maxWidth;
  const lines = [''];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = lines[lines.length - 1];
    const joined = last ? `${last} ${word}` : word;
    if (fits(joined)) { lines[lines.length - 1] = joined; continue; }
    if (fits(word)) { lines.push(word); continue; }
    let part = last ? `${last} ` : '';
    lines.pop();
    for (const char of word) {
      if (part && !fits(part + char)) { lines.push(part.trimEnd()); part = ''; }
      part += char;
    }
    lines.push(part);
  }
  return lines;
}

/**
 * Fits text into a width (UCM-LABEL-03): a smaller size first (down to `min` of it), then more lines, then splitting
 * long words, and last a cut that ends in "…". Leaves ctx.font set to the size chosen.
 * @param {number[]} lineCounts line counts to try, in order
 * @returns {{ lines: string[], cut: boolean }}
 */
function fitText(ctx, text, { font, size, maxWidth, lineCounts = [1], min = 0.8 }) {
  const clean = String(text || '').trim();
  const smallest = Math.round(size * min);
  for (const count of lineCounts) {
    for (let px = size; px >= smallest; px--) {
      ctx.font = font(px);
      const lines = wrapText(ctx, clean, maxWidth);
      if (lines.length <= count && lines.every((line) => ctx.measureText(line).width <= maxWidth)) return { lines, cut: false };
    }
  }
  const most = lineCounts[lineCounts.length - 1];
  const lines = wrapAnywhere(ctx, clean, maxWidth);
  if (lines.length <= most) return { lines, cut: false };
  const kept = lines.slice(0, most);
  let last = Array.from(kept[most - 1]);
  while (last.length && ctx.measureText(`${last.join('').trimEnd()}…`).width > maxWidth) last = last.slice(0, -1);
  kept[most - 1] = `${last.join('').trimEnd()}…`;
  return { lines: kept, cut: true };
}

/**
 * Draws an image with aspect ratio preservation. `clear` is the blank label around the box, in pixels: the white border
 * of a QR code may use it, so the code itself stays close to the size of the box (UCM-QR-MARGIN-01).
 */
function drawImageAspect(ctx, img, boxX, boxY, boxW, boxH, align = 'center', clear = 0) {
  if (!img) return;
  const [targetX, targetY, targetW, targetH] = [boxX - clear, boxY - clear, boxW + 2 * clear, boxH + 2 * clear];
  const imgW = img.naturalWidth || img.videoWidth || img.width || 1;
  const imgH = img.naturalHeight || img.videoHeight || img.height || 1;
  const aspect = imgW / imgH;

  let drawW = targetW;
  let drawH = drawW / aspect;

  if (drawH > targetH) {
    drawH = targetH;
    drawW = drawH * aspect;
  }

  let drawX = targetX;
  if (align === 'center') {
    drawX = targetX + (targetW - drawW) / 2;
  } else if (align === 'right') {
    drawX = targetX + (targetW - drawW);
  }
  const drawY = targetY + (targetH - drawH) / 2;

  // Nearest-neighbour scaling keeps bar/module edges sharp (smoothing blurred them into grey).
  const smoothing = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.imageSmoothingEnabled = smoothing;
}

/**
 * Renders a composite physical product label onto the provided HTML5 canvas.
 * @returns {{ shortened: string[] }} the fields (title, price, sku, footnote) that were cut with "…" to fit
 */
export function renderLabelToCanvas(canvas, {
  presetId = 'retail-225-125',
  layoutId = 'vertical-stack',
  title = 'Organic Dark Roast Coffee',
  currency = '$',
  price = '14.99',
  isPriceBold = true,
  sku = 'SKU: DRK-16OZ',
  footnote = 'Store #104 • Best Before 12/26',
  showCutline = false,
  showCodeText = true,
  codeImage = null,
  codeText = '',
  isSquare2D = false,
  isQr = false
} = {}) {
  const preset = LABEL_PRESETS[presetId] || LABEL_PRESETS['retail-225-125'];
  const layout = LABEL_LAYOUTS[layoutId] || LABEL_LAYOUTS['vertical-stack'];

  // Base canvas resolution: 300 DPI equivalent for crisp thermal printing
  const DPI = 300;
  const canvasW = Math.round(preset.widthIn * DPI);
  const canvasH = Math.round(preset.heightIn * DPI);

  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');

  // Background fill
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Optical padding
  const padX = Math.round(canvasW * 0.05);
  const padY = Math.round(canvasH * 0.06);
  const innerW = canvasW - (padX * 2);
  const innerH = canvasH - (padY * 2);

  // Optional cutline / border guide
  if (showCutline) {
    ctx.save();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(6, 6, canvasW - 12, canvasH - 12);
    ctx.restore();
  }

  // Format Price String
  let formattedPrice = '';
  if (price && price.trim().length > 0) {
    const symbol = currency === 'none' ? '' : (currency || '$');
    formattedPrice = `${symbol}${price.trim()}`;
  }

  ctx.fillStyle = '#0f172a';
  ctx.textBaseline = 'top';

  const GROTESK = '"Space Grotesk", -apple-system, sans-serif';
  const titleFace = (px) => `bold ${px}px ${GROTESK}`;
  const semiFace = (px) => `600 ${px}px ${GROTESK}`;
  const priceFace = (px) => `${isPriceBold ? 800 : 600} ${px}px ${GROTESK}`;
  const monoFace = (px) => `700 ${px}px "JetBrains Mono", monospace`;
  const noteFace = (px) => `500 ${px}px "Nunito", -apple-system, sans-serif`;
  const shortened = new Set();
  const fit = (field, text, how) => {
    const { lines, cut } = fitText(ctx, text, how);
    if (cut) shortened.add(field);
    return lines;
  };
  // Text may take a second line only if the code keeps at least 45% of the label's height.
  const linesFor = (codeH, lineH) => (codeH - lineH >= innerH * 0.45 ? [1, 2] : [1]);

  if (layout.id === 'vertical-stack') {
    // -------------------------------------------------------------
    // Layout 1: Vertical Stack (Retail Standard)
    // -------------------------------------------------------------
    let currentY = padY;

    // Header row: title on the left, price on the right (at most half the width)
    let priceWidth = 0;
    let priceText = '';
    let priceFont = '';
    if (formattedPrice) {
      priceText = fit('price', formattedPrice, { font: priceFace, size: isPriceBold ? 32 : 28, maxWidth: innerW / 2, min: 0.6 })[0];
      priceFont = ctx.font;
      priceWidth = ctx.measureText(priceText).width + 16;
    }
    const titleLines = fit('title', title, { font: titleFace, size: 22, maxWidth: innerW - priceWidth, lineCounts: [2] });
    const titleLineH = 26;
    titleLines.forEach((line, idx) => ctx.fillText(line, padX, currentY + (idx * titleLineH)));
    if (priceText) {
      ctx.font = priceFont;
      ctx.textAlign = 'right';
      ctx.fillText(priceText, padX + innerW, currentY);
      ctx.textAlign = 'left';
    }

    const headerHeight = Math.max(titleLines.length * titleLineH, formattedPrice ? 36 : 24);
    currentY += headerHeight + 8;

    // Footer: SKU and footnote. A second line only where the code keeps enough height.
    const hasSku = Boolean(sku && sku.trim());
    const hasFootnote = Boolean(footnote && footnote.trim());
    let availableCodeH = (padY + innerH) - currentY - 8 - (hasSku ? 22 : 0) - (hasFootnote ? 18 : 0);
    let skuLines = [];
    let skuFont = '';
    if (hasSku) {
      skuLines = fit('sku', sku, { font: monoFace, size: 18, maxWidth: innerW, lineCounts: linesFor(availableCodeH, 22) });
      skuFont = ctx.font;
      availableCodeH -= (skuLines.length - 1) * 22;
    }
    let noteLines = [];
    let noteFont = '';
    if (hasFootnote) {
      noteLines = fit('footnote', footnote, { font: noteFace, size: 14, maxWidth: innerW, lineCounts: linesFor(availableCodeH, 18) });
      noteFont = ctx.font;
      availableCodeH -= (noteLines.length - 1) * 18;
    }

    // Draw Barcode / QR Graphic
    if (codeImage && availableCodeH > 30) {
      drawImageAspect(ctx, codeImage, padX, currentY, innerW, availableCodeH, 'center', isQr ? 8 : 0);
    }

    // Draw Footer Text
    let footerY = padY + innerH - (skuLines.length * 22) - (noteLines.length * 18);
    ctx.textAlign = 'center';
    ctx.font = skuFont || ctx.font;
    for (const line of skuLines) {
      ctx.fillText(line, padX + (innerW / 2), footerY);
      footerY += 22;
    }
    ctx.font = noteFont || ctx.font;
    ctx.fillStyle = '#64748b';
    for (const line of noteLines) {
      ctx.fillText(line, padX + (innerW / 2), footerY);
      footerY += 18;
    }
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'left';

  } else if (layout.id === 'side-by-side') {
    // -------------------------------------------------------------
    // Layout 2: Side-by-Side (Split) - Ideal for QR & compact tags
    // -------------------------------------------------------------
    const splitRatio = isSquare2D ? 0.44 : 0.48;
    const leftW = Math.round(innerW * splitRatio);
    const rightX = padX + leftW + 16;
    const rightW = innerW - leftW - 16;

    // Draw Barcode/QR on Left Side
    if (codeImage) {
      drawImageAspect(ctx, codeImage, padX, padY, leftW, innerH, 'center', isQr ? Math.min(padX, padY, 16) : 0);
    }

    // Draw Metadata on Right Side
    let rightY = padY + 4;

    // Title
    if (title && title.trim()) {
      for (const line of fit('title', title, { font: titleFace, size: 22, maxWidth: rightW, lineCounts: [2] })) {
        ctx.fillText(line, rightX, rightY);
        rightY += 26;
      }
      rightY += 6;
    }

    // Price
    if (formattedPrice) {
      ctx.fillText(fit('price', formattedPrice, { font: priceFace, size: isPriceBold ? 36 : 30, maxWidth: rightW, min: 0.6 })[0], rightX, rightY);
      rightY += 40;
    }

    // SKU
    if (sku && sku.trim()) {
      for (const line of fit('sku', sku, { font: monoFace, size: 17, maxWidth: rightW, lineCounts: [1, 2] })) {
        ctx.fillText(line, rightX, rightY);
        rightY += 24;
      }
    }

    // Footnote
    if (footnote && footnote.trim()) {
      ctx.fillStyle = '#64748b';
      for (const line of fit('footnote', footnote, { font: noteFace, size: 13, maxWidth: rightW, lineCounts: [2] })) {
        ctx.fillText(line, rightX, rightY);
        rightY += 18;
      }
      ctx.fillStyle = '#0f172a';
    }

  } else if (layout.id === 'warehouse-bin') {
    // -------------------------------------------------------------
    // Layout 3: Warehouse Bin & Shelf Tag
    // -------------------------------------------------------------
    let currentY = padY;

    // Top Location Header Banner
    const bannerH = 44;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(padX, currentY, innerW, bannerH);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    const hasFootnote = Boolean(footnote && footnote.trim());
    const headerText = hasFootnote ? footnote : (sku || 'AISLE 01 • BIN A-01');
    const banner = fit(hasFootnote ? 'footnote' : 'sku', headerText, { font: monoFace, size: 24, maxWidth: innerW - 16, min: 0.6 });
    ctx.fillText(banner[0], padX + (innerW / 2), currentY + (bannerH - parseInt(/(\d+)px/.exec(ctx.font)[1], 10)) / 2);
    ctx.fillStyle = '#0f172a';

    currentY += bannerH + 12;

    // Bottom lines: title and SKU. A second line only where the code keeps enough height.
    let availableCodeH = (padY + innerH) - currentY - 6 - (title ? 26 : 0) - (sku ? 22 : 0);
    let titleLines = [];
    let titleFont = '';
    if (title) {
      titleLines = fit('title', title, { font: titleFace, size: 20, maxWidth: innerW, lineCounts: linesFor(availableCodeH, 26) });
      titleFont = ctx.font;
      availableCodeH -= (titleLines.length - 1) * 26;
    }
    let skuLines = [];
    let skuFont = '';
    if (sku) {
      skuLines = fit('sku', sku, { font: monoFace, size: 18, maxWidth: innerW, lineCounts: linesFor(availableCodeH, 22) });
      skuFont = ctx.font;
      availableCodeH -= (skuLines.length - 1) * 22;
    }

    // Large Center Barcode
    if (codeImage && availableCodeH > 40) {
      drawImageAspect(ctx, codeImage, padX, currentY, innerW, availableCodeH, 'center', isQr ? 6 : 0);
    }

    // Bottom Description & Details
    let metaY = padY + innerH - (titleLines.length * 26) - (skuLines.length * 22);
    ctx.font = titleFont || ctx.font;
    for (const line of titleLines) {
      ctx.fillText(line, padX + (innerW / 2), metaY);
      metaY += 26;
    }
    ctx.font = skuFont || ctx.font;
    for (const line of skuLines) {
      ctx.fillText(line, padX + (innerW / 2), metaY);
      metaY += 22;
    }
    ctx.textAlign = 'left';

  } else if (layout.id === 'minimal-price') {
    // -------------------------------------------------------------
    // Layout 4: Minimalist Price Callout
    // -------------------------------------------------------------
    let currentY = padY;

    // Prominent top price, or the title when there is no price
    ctx.textAlign = 'center';
    if (formattedPrice) {
      ctx.fillText(fit('price', formattedPrice, { font: (px) => `800 ${px}px ${GROTESK}`, size: 46, maxWidth: innerW, min: 0.6 })[0], padX + (innerW / 2), currentY);
      currentY += 54;
    } else if (title) {
      const titleRoom = (padY + innerH) - currentY - 34 - 34;
      for (const line of fit('title', title, { font: titleFace, size: 26, maxWidth: innerW, lineCounts: linesFor(titleRoom, 34) })) {
        ctx.fillText(line, padX + (innerW / 2), currentY);
        currentY += 34;
      }
    }

    // Small bottom line: SKU, or the title or footnote when there is no SKU
    const [bottomField, bottomText] = [['sku', sku], ['title', title], ['footnote', footnote]].find(([, text]) => text && text.trim()) || [];
    let availableCodeH = (padY + innerH) - currentY - 34;
    let bottomLines = [];
    if (bottomText) {
      bottomLines = fit(bottomField, bottomText, { font: (px) => `600 ${px}px "JetBrains Mono", monospace`, size: 16, maxWidth: innerW, lineCounts: linesFor(availableCodeH, 20) });
      availableCodeH -= (bottomLines.length - 1) * 20;
    }
    ctx.fillStyle = '#475569';
    bottomLines.forEach((line, i) => ctx.fillText(line, padX + (innerW / 2), padY + innerH - ((bottomLines.length - i) * 20)));
    ctx.fillStyle = '#0f172a';

    if (codeImage && availableCodeH > 35) {
      drawImageAspect(ctx, codeImage, padX, currentY, innerW, availableCodeH, 'center', isQr ? 8 : 0);
    }
    ctx.textAlign = 'left';
  } else if (layout.id === 'amazon-fba') {
    // -------------------------------------------------------------
    // Layout 5: Amazon FBA / FNSKU Fulfillment Standard
    // -------------------------------------------------------------
    // Amazon's label rules (US and India help, checked 2026-10-12): white space of 0.25" on the sides
    // and 0.125" on the top and bottom around the barcode and text. Wider than the other layouts' padding.
    const fbaX = Math.max(padX, Math.ceil(0.25 * DPI));
    const fbaY = Math.max(padY, Math.ceil(0.125 * DPI));
    const fbaW = canvasW - (fbaX * 2);
    const fbaH = canvasH - (fbaY * 2);
    let currentY = fbaY;

    // 1. Product name, at most 2 lines (our choice, to leave room for the barcode)
    // An empty name stays blank, with room to write it in: placeholder words could end up on a printed label.
    // The page warns that Amazon asks for the name (v2-studio.js; owner's choice 2026-12-27: warn, don't stop).
    const titleLines = title.trim() ? fit('title', title, { font: semiFace, size: 20, maxWidth: fbaW, lineCounts: [2] }) : [''];
    for (const line of titleLines) {
      ctx.fillText(line, fbaX, currentY);
      currentY += 24;
    }
    currentY += 4;

    // Bottom info height: FNSKU text + Condition line
    const bottomH = 44;
    const availableCodeH = (fbaY + fbaH) - currentY - bottomH - 4;

    // 2. Center Code 128 / Barcode
    if (codeImage && availableCodeH > 30) {
      drawImageAspect(ctx, codeImage, fbaX, currentY, fbaW, availableCodeH, 'center', isQr ? 4 : 0);
    }

    // 3. FNSKU text & Condition Note (e.g. "New")
    let botY = fbaY + fbaH - bottomH;
    // The value the barcode encodes (from the studio), so text and bars always match.
    const fnskuText = codeText || sku || '';
    ctx.textAlign = 'center';
    ctx.fillText(fit('sku', fnskuText, { font: monoFace, size: 18, maxWidth: fbaW, min: 0.6 })[0] || '', fbaX + (fbaW / 2), botY);
    botY += 22;

    const condText = footnote || 'New';
    ctx.fillStyle = '#475569';
    ctx.fillText(fit('footnote', condText, { font: semiFace, size: 15, maxWidth: fbaW })[0] || '', fbaX + (fbaW / 2), botY);
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'left';
  }
  return { shortened: [...shortened] };
}

/**
 * Triggers a 300 DPI PNG download of the rendered label
 */
export function exportLabelPng(canvas, filename = 'product-label.png') {
  canvas.toBlob(async (rawBlob) => {
    if (!rawBlob) return;
    // The label canvas is drawn at 300 px per inch of label; tag it so it prints at label size.
    const blob = await pngBlobWithDpi(rawBlob, 300);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }, 'image/png');
}

/**
 * Exports a single vector PDF matching exact physical roll dimensions
 */
export async function exportSingleLabelPdf({
  canvas,
  presetId = 'retail-225-125',
  filename = ''
}) {
  const jsPDF = await loadJsPdf();
  const preset = LABEL_PRESETS[presetId] || LABEL_PRESETS['retail-225-125'];
  const isLandscape = preset.widthMm >= preset.heightMm;

  const doc = new jsPDF({
    compress: true, // lossless Flate: a 30-label sheet is ~6 KB instead of ~2 MB
    orientation: isLandscape ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [preset.widthMm, preset.heightMm]
  });

  const imgData = canvas.toDataURL('image/png');
  doc.addImage(imgData, 'PNG', 0, 0, preset.widthMm, preset.heightMm);

  const outName = filename || `label-${preset.id}-${Date.now()}.pdf`;
  doc.save(outName);
  return { success: true, filename: outName };
}

/** Where a label goes inside one sheet label: centred, its own shape, never bigger than its real size (UCM-LABEL-03). */
function placeLabel(pos, preset) {
  const scale = Math.min(1, pos.width / preset.widthMm, pos.height / preset.heightMm);
  const width = preset.widthMm * scale;
  const height = preset.heightMm * scale;
  return { x: pos.x + (pos.width - width) / 2, y: pos.y + (pos.height - height) / 2, width, height, scale };
}

/**
 * Draws the first page of the label sheet PDF on a canvas: same template and positions as exportLabelSheetPdf.
 * The grey label edges are only in this preview.
 * @returns {{ template: object, scale: number, fills: boolean }} scale: printed size of the label (1 = real size)
 */
export function renderLabelSheetPreview(sheetCanvas, labelCanvas, presetId) {
  const PX_PER_MM = 4;
  const preset = LABEL_PRESETS[presetId];
  const { template, positions } = calculateLabelPositions(preset.averyTemplateId, Infinity);
  sheetCanvas.width = Math.round(template.pageWidth * PX_PER_MM);
  sheetCanvas.height = Math.round(template.pageHeight * PX_PER_MM);
  const ctx = sheetCanvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, sheetCanvas.width, sheetCanvas.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.strokeStyle = '#c3c9d4';
  ctx.lineWidth = 1;
  for (const p of positions) {
    const at = placeLabel(p, preset);
    ctx.drawImage(labelCanvas, ...[at.x, at.y, at.width, at.height].map((mm) => mm * PX_PER_MM));
    ctx.strokeRect(...[p.x, p.y, p.width, p.height].map((mm) => mm * PX_PER_MM));
  }
  const { scale, width, height } = placeLabel(positions[0], preset);
  return { template, scale, fills: template.labelWidth - width < 1 && template.labelHeight - height < 1 };
}

/**
 * Replicates the composite label across a multi-up Avery sheet
 */
export async function exportLabelSheetPdf({
  canvas,
  presetId,
  filename = ''
}) {
  const preset = LABEL_PRESETS[presetId];
  const templateId = preset.averyTemplateId;
  const jsPDF = await loadJsPdf();
  const tpl = AVERY_TEMPLATES[templateId];

  const doc = new jsPDF({
    compress: true, // lossless Flate: a 30-label sheet is ~6 KB instead of ~2 MB
    orientation: 'portrait',
    unit: tpl.unit,
    format: tpl.format
  });

  const { positions } = calculateLabelPositions(templateId, tpl.perSheet);
  const imgData = canvas.toDataURL('image/png');

  positions.forEach((pos) => {
    const at = placeLabel(pos, preset);
    doc.addImage(imgData, 'PNG', at.x, at.y, at.width, at.height);
  });

  const outName = filename || `sheet-${templateId}-${Date.now()}.pdf`;
  doc.save(outName);
  return { success: true, count: positions.length, filename: outName };
}

/**
 * Prepares DOM and triggers browser thermal print with exact @page dimensions
 */
export function printThermalRoll({ canvas, presetId = 'retail-225-125' }) {
  const preset = LABEL_PRESETS[presetId] || LABEL_PRESETS['retail-225-125'];

  // Update dynamic @page CSS
  let styleEl = document.getElementById('label-dynamic-print-style');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'label-dynamic-print-style';
    document.head.appendChild(styleEl);
  }

  styleEl.textContent = `
    @media print {
      @page {
        size: ${preset.widthIn}in ${preset.heightIn}in;
        margin: 0;
      }
      body * {
        visibility: hidden !important;
      }
      #label-print-target, #label-print-target * {
        visibility: visible !important;
      }
      #label-print-target {
        position: fixed !important;
        left: 0 !important;
        top: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      #label-print-target img {
        width: 100% !important;
        height: 100% !important;
        object-fit: contain !important;
      }
    }
  `;

  // Inject rendered label into print target
  let printTarget = document.getElementById('label-print-target');
  if (!printTarget) {
    printTarget = document.createElement('div');
    printTarget.id = 'label-print-target';
    document.body.appendChild(printTarget);
  }

  const dataUrl = canvas.toDataURL('image/png');
  printTarget.innerHTML = `<img src="${dataUrl}" alt="Print Label Preview">`;

  // Trigger browser print dialog
  setTimeout(() => {
    window.print();
  }, 100);
}
