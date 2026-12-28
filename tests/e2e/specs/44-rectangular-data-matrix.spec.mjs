// RECTANGULAR DATA MATRIX (UCM-DM-03). A code squashed into a square still scans (checked 2026-12-28), so every
// output here is measured as well as scanned: modules across and down, or width against height.

import zlib from 'node:zlib';
import JSZip from 'jszip';
import { PNG } from 'pngjs';
import { test, expect } from '../support/fixtures.mjs';
import { decodeFirst } from '../support/decode.mjs';
import { readPng, pdfImages, svgSize } from '../support/images.mjs';

const SIZES = [[8, 18], [8, 32], [12, 26], [12, 36], [16, 36], [16, 48]];
const TEXT = 'SN1042';
const link = (r, c, text = TEXT) => `?symbology=data-matrix&size=${r}x${c}&data=${text}`;

/** Modules across and down. The solid bottom and left edges give the box; the top and right edges alternate. */
function modules(png) {
  const dark = (x, y) => {
    const i = (y * png.width + x) * 4;
    return png.data[i + 3] > 128 && png.data[i] + png.data[i + 1] + png.data[i + 2] < 384;
  };
  let [x0, y0, x1, y1] = [png.width, png.height, -1, -1];
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      if (dark(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    }
  }
  const runs = (from, to, at) => {
    let count = 1;
    for (let i = from + 1; i <= to; i++) if (at(i) !== at(i - 1)) count++;
    return count;
  };
  return {
    across: runs(x0, x1, (x) => dark(x, y0 + 1)),
    down: runs(y0, y1, (y) => dark(x1 - 1, y)),
    ratio: (x1 - x0 + 1) / (y1 - y0 + 1),
  };
}

async function expectRectangle(bytes, rows, columns, text = TEXT) {
  const m = modules(readPng(bytes));
  expect([m.down, m.across], 'rows and columns drawn').toEqual([rows, columns]);
  expect(m.ratio, 'modules are square').toBeCloseTo(columns / rows, 1);
  expect(await decodeFirst(bytes), 'scans back').toBe(text);
}

/** Width divided by height of every picture placed in a PDF. */
function placedRatios(buf) {
  const src = buf.toString('latin1');
  const out = [];
  for (const m of src.matchAll(/stream\r?\n/g)) {
    const start = m.index + m[0].length;
    let text;
    try { text = zlib.inflateSync(buf.subarray(start, src.indexOf('endstream', start))).toString('latin1'); } catch { continue; }
    for (const p of text.matchAll(/([\d.]+) 0 0 ([\d.]+) [\d.]+ [\d.]+ cm\s*\/I\d+ Do/g)) out.push(Number(p[1]) / Number(p[2]));
  }
  return out;
}

async function sheetPdf(studio, page, template) {
  await page.locator('#btn-open-pdf-modal').click();
  await page.locator('#pdf-template-select').selectOption(template);
  return (await studio.download(page.locator('#btn-generate-pdf'))).buffer;
}

async function batch(page, values, format) {
  await page.locator('#btn-open-batch-modal').click();
  await page.locator('#tab-batch-csv').click();
  await page.locator('#batch-csv-input').fill(values.join('\n'));
  await page.locator('#batch-format-select').selectOption(format);
}

for (const [r, c] of SIZES) {
  test(`RECT-01 ${r} × ${c}: a size link opens the studio with that size, drawn in full, and the PNG scans`, async ({ studio, page }) => {
    await studio.open(link(r, c));
    await expect(studio.control('symbolSize')).toHaveValue(`${r}x${c}`);
    await studio.expectNoRenderError();
    await expectRectangle(await studio.previewPng(), r, c);
    await expectRectangle((await studio.download(page.locator('#btn-download-png'))).buffer, r, c);
  });
}

test('RECT-02 SVG and EPS keep the shape of a 16 × 48 code', async ({ studio, page }) => {
  await studio.open(link(16, 48));
  await studio.setControl('padding', 0);
  await studio.waitForStableRender();
  const svg = svgSize((await studio.download(page.locator('#btn-download-svg'))).buffer.toString('utf8'));
  expect(svg.width / svg.height).toBeCloseTo(3, 2);
  const eps = (await studio.download(page.locator('#btn-download-eps'))).buffer.toString('latin1');
  const [, w, h] = eps.match(/%%HiResBoundingBox: 0 0 ([\d.]+) ([\d.]+)/);
  expect(Number(w) / Number(h)).toBeCloseTo(3, 2);
});

for (const template of ['avery-5160', 'avery-l7160', 'single-center']) {
  test(`RECT-03 ${template} PDF keeps the shape of a rectangle, and of squares, QR and Aztec`, async ({ studio, page }) => {
    await studio.open(link(16, 48));
    const pdf = await sheetPdf(studio, page, template);
    // 48 × 16 modules plus the default 5 modules of space on every side.
    const ratios = placedRatios(pdf);
    expect(ratios.length).toBeGreaterThan(0);
    for (const ratio of ratios) expect(ratio).toBeCloseTo(58 / 26, 2);

    for (const id of ['data-matrix', 'aztec', 'qr-code']) {
      await studio.open(`?symbology=${id}`);
      const square = placedRatios(await sheetPdf(studio, page, template));
      expect(square.length, id).toBeGreaterThan(0);
      for (const ratio of square) expect(ratio, id).toBeCloseTo(1, 3);
    }
  });
}

test('RECT-04 bulk label sheet and bulk ZIP keep the shape for every value', async ({ studio, page }) => {
  const values = ['SN1042', 'SN1043', 'SN1044'];
  await studio.open(link(8, 32));
  await batch(page, values, 'avery-pdf');
  const pdf = (await studio.download(page.locator('#btn-generate-batch'))).buffer;
  const ratios = placedRatios(pdf);
  expect(ratios).toHaveLength(3);
  for (const ratio of ratios) expect(ratio).toBeCloseTo(42 / 18, 2);
  const images = pdfImages(pdf);
  for (const [i, value] of values.entries()) await expectRectangle(PNG.sync.write(images[i]), 8, 32, value);

  await batch(page, values, 'png');
  const zip = await JSZip.loadAsync((await studio.download(page.locator('#btn-generate-batch'))).buffer);
  const files = Object.values(zip.files).filter((f) => /\.png$/.test(f.name)).sort((a, b) => a.name.localeCompare(b.name));
  expect(files).toHaveLength(3);
  for (const [i, value] of values.entries()) await expectRectangle(await files[i].async('nodebuffer'), 8, 32, value);
});

test('RECT-05 a bulk value too long for the chosen size: a plain message, and nothing is made', async ({ studio, page }) => {
  await studio.open(link(8, 18));
  await batch(page, ['SN1042', 'A-MUCH-LONGER-VALUE'], 'png');
  let downloaded = false;
  page.on('download', () => { downloaded = true; });
  await page.locator('#btn-generate-batch').click();
  await expect(page.locator('#toast-container')).toContainText('Too much data for size 8 × 18. Choose a bigger size, or Auto.');
  expect(downloaded).toBe(false);
});

test('RECT-06 label maker: a rectangle opens in Vertical Stack, keeps its shape and scans; a square still opens Side-by-Side', async ({ studio, page }) => {
  await page.addInitScript(() => {
    window.codeDraws = [];
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (img, ...a) {
      if (this.canvas.id === 'label-preview-canvas' && a.length === 4) window.codeDraws.push({ id: img.id, ratio: a[2] / a[3] });
      return draw.call(this, img, ...a);
    };
  });
  const active = page.locator('#label-maker-modal .label-layout-btn.active');
  const lastDraw = () => page.evaluate(() => window.codeDraws.at(-1));

  await studio.open(link(16, 48));
  await page.locator('#btn-open-label-modal').click();
  await expect(active).toHaveAttribute('data-layout', 'vertical-stack');
  expect((await lastDraw()).id).toBe('preview-canvas');
  expect((await lastDraw()).ratio).toBeCloseTo(58 / 26, 2);
  expect(await decodeFirst((await studio.download(page.locator('#btn-export-label-png'))).buffer)).toBe(TEXT);

  await studio.open('?symbology=data-matrix');
  await page.locator('#btn-open-label-modal').click();
  await expect(active).toHaveAttribute('data-layout', 'side-by-side');
  expect((await lastDraw()).ratio).toBeCloseTo(1, 3);
});

test('RECT-07 text too long for a size, or for every rectangle, gets a plain message; Auto goes back to a square', async ({ studio, page }) => {
  await studio.open('?symbology=data-matrix');
  await studio.setControl('symbolSize', '8x18');
  await expect(studio.errorText).toHaveText('Too much data for size 8 × 18. Choose a bigger size, or Auto.');
  await studio.setControl('symbolSize', 'rectangle'); // the starting text needs 16 × 36
  await studio.waitForStableRender();
  await studio.expectNoRenderError();
  const m = modules(readPng(await studio.previewPng()));
  expect([m.down, m.across]).toEqual([16, 36]);
  await studio.setPayload('1'.repeat(120));
  await expect(studio.errorText).toHaveText('Too much data for a rectangle. The largest holds up to 98 digits or 72 letters. Choose Auto or a square size.');
  await studio.setControl('symbolSize', 'auto');
  await studio.waitForStableRender();
  await studio.expectNoRenderError();
  const [w, h] = await page.locator('#preview-canvas').evaluate((el) => [el.width, el.height]);
  expect(w).toBe(h);
});

test('RECT-08 size links: only listed sizes are used, and only for Data Matrix', async ({ studio }) => {
  await studio.open('?symbology=datamatrix&size=16X48');
  await expect(studio.control('symbolSize')).toHaveValue('16x48');
  for (const bad of ['16x50', '48x16', '<b>']) {
    await studio.open(`?symbology=data-matrix&size=${encodeURIComponent(bad)}`);
    await expect(studio.control('symbolSize')).toHaveValue('auto');
    await studio.expectNoRenderError();
  }
  await studio.open('?symbology=aztec&size=16x48');
  await studio.expectNoRenderError();
});

test('RECT-09 the Data Matrix page links every rectangle to the studio', async ({ page }) => {
  await page.goto('/pages/data-matrix-generator.html');
  const links = page.locator('.faq-item a[href*="size="]');
  await expect(links).toHaveText(SIZES.map(([r, c]) => `${r} × ${c}`));
  await expect(page.locator('main')).not.toContainText(/aren't offered|square symbols only|Symbol Size/);
  await page.getByText('Can I make a rectangular Data Matrix?').click(); // opens the answer
  await links.last().click();
  await expect(page.locator('#ctrl-symbolSize')).toHaveValue('16x48');
});
