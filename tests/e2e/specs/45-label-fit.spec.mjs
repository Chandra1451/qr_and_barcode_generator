// LABEL FIT (UCM-LABEL-03): labels keep their shape on multi-label sheets, and long text stays inside the label.
// The owner saw squished QR codes on the page with many labels and text past the edge on single labels (2026-12-28).

import zlib from 'node:zlib';
import { test, expect } from '../support/fixtures.mjs';
import { decodeFirst } from '../support/decode.mjs';

const LONG = {
  link: { title: 'Scan to Visit Website', price: '14.99', sku: 'SKU: https://example.com/product/organic-dark-roast', footnote: 'Store #104' },
  words: { title: 'Organic Dark Roast Coffee Beans from the Hills, 1 kg Family Pack', price: '14.99', sku: 'SKU: WAREHOUSE-COFFEE-DARK-ROAST-1KG-2026', footnote: 'Store #104, best before December 2026, keep dry and cool' },
  oneWord: { title: 'https://example.com/products/organic-dark-roast-coffee-beans-1kg', price: '', sku: 'SKU: 123', footnote: '' },
  huge: { title: 'W'.repeat(300), price: '123456789012345678901234567890', sku: 'M'.repeat(200), footnote: 'long note '.repeat(40) },
};

/** Position and size in mm of every picture placed in a PDF. */
function placed(buf) {
  const src = buf.toString('latin1');
  const out = [];
  for (const m of src.matchAll(/stream\r?\n/g)) {
    const start = m.index + m[0].length;
    let text;
    try { text = zlib.inflateSync(buf.subarray(start, src.indexOf('endstream', start))).toString('latin1'); } catch { continue; }
    for (const p of text.matchAll(/([\d.]+) 0 0 ([\d.]+) ([\d.]+) ([\d.]+) cm\s*\/I\d+ Do/g)) {
      const [w, h, x, y] = p.slice(1).map((v) => (Number(v) * 25.4) / 72);
      out.push({ w, h, x, y });
    }
  }
  return out;
}

const openLabel = async (page, symbology, preset) => {
  await page.goto(`/index.html?symbology=${symbology}&label=open&preset=${preset}`);
  await expect(page.locator('#label-maker-modal')).toHaveClass(/open/);
  await expect(page.locator('#btn-download-png')).toBeEnabled({ timeout: 20_000 });
  await page.locator('#label-preset-select').selectOption(preset);
};

// Label size in mm, labels on the page, size it is printed at, and the page height and first label place of its sheet.
const SHEETS = [
  ['retail-225-125', 57.15, 31.75, 30, 0.8, { page: 279.4, x: 4.76, y: 12.7, w: 66.675, h: 25.4 }],
  ['asset-200-100', 50.8, 25.4, 30, 1, { page: 279.4, x: 4.76, y: 12.7, w: 66.675, h: 25.4 }],
  ['bin-300-200', 76.2, 50.8, 10, 1, { page: 279.4, x: 4, y: 12.7, w: 101.6, h: 50.8 }],
  ['avery-5160', 66.675, 25.4, 30, 1, { page: 279.4, x: 4.76, y: 12.7, w: 66.675, h: 25.4 }],
  ['amazon-fnsku-a4-24', 63.5, 33.9, 24, 1, { page: 297, x: 7.25, y: 12.9, w: 63.5, h: 33.9 }],
];
for (const [preset, w, h, count, scale, cell] of SHEETS) {
  test(`FIT-01 ${preset}: every label on the sheet PDF keeps its shape, centred in its place`, async ({ studio, page }) => {
    await openLabel(page, preset.startsWith('amazon') ? 'code-128' : 'qr-code', preset);
    const labels = placed((await studio.download(page.locator('#btn-export-label-sheet'))).buffer);
    expect(labels).toHaveLength(count);
    for (const label of labels) {
      expect(label.w).toBeCloseTo(w * scale, 1);
      expect(label.h).toBeCloseTo(h * scale, 1);
    }
    const first = labels[0];
    expect(first.x + first.w / 2, 'centred across').toBeCloseTo(cell.x + cell.w / 2, 1);
    expect(cell.page - first.y - first.h / 2, 'centred down').toBeCloseTo(cell.y + cell.h / 2, 1);
  });
}

test('FIT-02 a 4 × 6 inch label has no sheet: the sheet buttons are off, with the reason, and come back', async ({ page }) => {
  await openLabel(page, 'qr-code', 'retail-225-125');
  const preview = page.locator('#btn-preview-sheet');
  const sheet = page.locator('#btn-export-label-sheet');
  const note = page.locator('#label-sheet-note');
  await preview.click();
  await expect(page.locator('#label-sheet-canvas')).toBeVisible();
  await page.locator('#label-preset-select').selectOption('shipping-400-600');
  await expect(preview).toBeDisabled();
  await expect(sheet).toBeDisabled();
  await expect(note).toHaveText('This label is too big for our label sheets. Use "Single PDF", or choose one of the sheet sizes.');
  await expect(page.locator('#label-preview-canvas')).toBeVisible();
  await expect(page.locator('#btn-export-label-pdf')).toBeEnabled();
  await page.locator('#label-preset-select').selectOption('avery-5163');
  await expect(sheet).toBeEnabled();
  await expect(preview).toBeEnabled();
  await expect(note).not.toContainText('no sheet of its own');
});

for (const [name, fields] of Object.entries(LONG)) {
  test(`FIT-03 long text (${name}) stays inside every label size and layout, and a cut is reported`, async ({ page }) => {
    await page.goto('/index.html');
    const results = await page.evaluate(async (texts) => {
      const maker = await import('/js/export/label-maker.js');
      await document.fonts.ready;
      const proto = CanvasRenderingContext2D.prototype;
      const { fillText, drawImage } = proto;
      let drawn = [];
      let code = null;
      proto.fillText = function (text, x, y) {
        const w = this.measureText(text).width;
        const left = this.textAlign === 'center' ? x - w / 2 : this.textAlign === 'right' ? x - w : x;
        drawn.push({ text, left, right: left + w, top: y, bottom: y + parseInt(this.font.match(/(\d+)px/)[1], 10) });
        return fillText.apply(this, arguments);
      };
      proto.drawImage = function (img, x, y, w, h) { code = { x, y, w, h }; return drawImage.apply(this, arguments); };
      const image = document.createElement('canvas');
      image.width = image.height = 200;
      const out = [];
      for (const preset of Object.values(maker.LABEL_PRESETS)) {
        for (const layoutId of preset.category === 'fba' ? ['amazon-fba'] : ['vertical-stack', 'side-by-side', 'warehouse-bin', 'minimal-price']) {
          drawn = [];
          code = null;
          const canvas = document.createElement('canvas');
          const result = maker.renderLabelToCanvas(canvas, { presetId: preset.id, layoutId, ...texts, codeText: texts.sku, codeImage: image, isSquare2D: true });
          out.push({ id: `${preset.id} ${layoutId}`, drawn, code, width: canvas.width, height: canvas.height, shortened: result?.shortened });
        }
      }
      Object.assign(proto, { fillText, drawImage });
      return out;
    }, fields);
    expect(results.length).toBeGreaterThan(30);
    for (const r of results) {
      const outside = r.drawn.filter((d) => d.left < 0 || d.right > r.width || d.top < 0 || d.bottom > r.height);
      expect(outside, `${r.id}: text outside the label`).toEqual([]);
      const overlaps = r.drawn.filter((d) => d.left < r.code.x + r.code.w - 1 && d.right > r.code.x + 1 && d.top < r.code.y + r.code.h - 1 && d.bottom > r.code.y + 1);
      expect(overlaps, `${r.id}: text over the code`).toEqual([]);
      expect(r.code.h / Math.min(r.width, r.height), `${r.id}: the code is still a fair size`).toBeGreaterThan(0.3);
      expect(r.shortened.length > 0, `${r.id}: a cut is reported exactly when "…" is drawn`).toBe(r.drawn.some((d) => d.text.endsWith('…')));
    }
  });
}

test('FIT-04 text that is cut gets a warning naming the field, also after a download; short text does not', async ({ studio, page }) => {
  await openLabel(page, 'code-128', 'retail-225-125');
  const value = await page.locator('#payload-input').inputValue();
  const warning = page.locator('#label-fit-warning');
  await page.locator('#label-field-title').fill('Steel bottle');
  await page.locator('#label-field-sku').fill('SKU: 1042');
  await expect(warning).toBeHidden();
  await page.locator('#label-field-sku').fill('X'.repeat(200));
  await expect(warning).toHaveText('Too long for this label, so it ends in "…": SKU / Item Identifier. Shorten the text or choose a bigger label.');
  const png = await studio.download(page.locator('#btn-export-label-png'));
  await expect(page.locator('#toast-container')).toContainText('Some text was too long and is cut short.');
  expect(await decodeFirst(png.buffer), 'the code still scans').toBe(value);
  await page.locator('#label-field-sku').fill('SKU: 1042');
  await expect(warning).toBeHidden();
});
