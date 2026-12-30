// GS1 DATA MATRIX (UCM-GS1DM-01). A plain Data Matrix with the same text typed in it scans to the same text, so every
// output here is also checked for the GS1 marker (the reader's contentType). Sample numbers are GS1's own.

import fs from 'node:fs/promises';
import JSZip from 'jszip';
import { PNG } from 'pngjs';
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../support/fixtures.mjs';
import { decodeImage } from '../support/decode.mjs';
import { pdfImages, pngDpi, readPng, svgSize } from '../support/images.mjs';

const PAGE = '/pages/gs1-data-matrix-generator.html';
const FULL = '(01)09506000134352(17)271231(10)ABC123(21)SN0001';
const STUDIO = '?symbology=gs1-data-matrix';
const READ_TIMEOUT = 20_000;

async function expectGs1(bytes, text, label) {
  const [code] = await decodeImage(bytes);
  expect(code, label).toEqual({ text, format: 'DataMatrix', contentType: 'GS1' });
}

/** An SVG file drawn to PNG bytes, 4 pixels per drawing unit. */
async function svgToPng(page, svg) {
  const url = await page.evaluate(async (text) => {
    const image = new Image();
    image.src = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 480;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, 0, 0, 480, 480);
    return canvas.toDataURL();
  }, svg);
  return Buffer.from(url.split(',')[1], 'base64');
}

const box = (page, label) => page.getByLabel(label, { exact: true });
const status = (page) => page.locator('#gs1dm-status');
const generate = (page) => page.getByRole('button', { name: 'Generate barcode', exact: true }).click();
async function fill(page, { gtin = '', expiry = '', batch = '', serial = '' }) {
  await box(page, 'GTIN (product number)').fill(gtin);
  await box(page, 'Expiry date').fill(expiry);
  await box(page, 'Batch or lot number').fill(batch);
  await box(page, 'Serial number').fill(serial);
}

test('GS1DM-01 page: four boxes make one GS1 code; PNG and SVG hold it at 0.495 mm a square; the text to print can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(PAGE);
  await expect(page.locator('#gs1dm-gs1-print')).toBeHidden();
  await fill(page, { gtin: '9506000134352', expiry: '2027-12-31', batch: 'ABC123', serial: 'SN0001' });
  await generate(page);
  await expect(status(page)).toHaveText('Zeros were put in front of the GTIN to make 14 digits. Ready to download.');
  await expect(page.locator('#gs1dm-gs1-text')).toHaveText(FULL);
  await page.getByRole('button', { name: 'Copy this text' }).click();
  await expect(page.locator('#gs1dm-gs1-copy')).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(FULL);

  for (const [name, scale] of [['PNG 2×', 6], ['PNG 4×', 12]]) {
    const dl = page.waitForEvent('download');
    await page.getByRole('button', { name, exact: true }).click();
    const bytes = await fs.readFile(await (await dl).path());
    await expectGs1(bytes, FULL, name);
    // 22 × 22 squares and a margin of 10 on each side, 2 drawing units each.
    expect(readPng(bytes).width).toBe(42 * 2 * scale);
    expect((readPng(bytes).width / pngDpi(bytes).x) * 25.4).toBeCloseTo(42 * 0.495, 1);
  }
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download SVG', exact: true }).click();
  const svg = (await fs.readFile(await (await dl).path())).toString();
  expect(svg).toContain('width="20.79mm" height="20.79mm"');
  await expectGs1(await svgToPng(page, svg), FULL, 'SVG');
});

test('GS1DM-02 page: wrong input gets a plain message at the right box, and no code', async ({ page }) => {
  await page.goto(PAGE);
  const good = { gtin: '09506000134352' };
  const cases = [
    [{}, 'GTIN (product number)', 'Enter the GTIN'],
    [{ gtin: '9506000134353' }, 'GTIN (product number)', 'The last digit of the GTIN should be 2, not 3.'],
    [{ gtin: '12345' }, 'GTIN (product number)', 'A GTIN has 8, 12, 13 or 14 digits. This one has 5.'],
    [{ gtin: '95060001343X2' }, 'GTIN (product number)', 'A GTIN has digits only.'],
    [{ ...good, expiry: '1901-01-01' }, 'Expiry date', 'Check the year'],
    [{ ...good, batch: 'A(1)' }, 'Batch or lot number', "can't have brackets here"],
    [{ ...good, batch: 'A 1' }, 'Batch or lot number', "can't have spaces"],
    [{ ...good, serial: 'é1' }, 'Serial number', "a character GS1 codes don't allow"],
    [{ ...good, serial: 'X'.repeat(21) }, 'Serial number', 'can be up to 20 characters. This one has 21.'],
  ];
  for (const [values, label, message] of cases) {
    await fill(page, values);
    await generate(page);
    await expect(status(page)).toContainText(message);
    await expect(box(page, label)).toHaveAttribute('aria-invalid', 'true');
    await expect(box(page, label)).toBeFocused();
    await expect(page.locator('#gs1dm-preview canvas')).toHaveCount(0);
    await expect(page.locator('#gs1dm-gs1-print')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeDisabled();
  }
  await fill(page, good);
  await generate(page);
  await expect(status(page)).toHaveText('Ready to download.');
  await expect(box(page, 'Serial number')).not.toHaveAttribute('aria-invalid');
  // Any changed box takes the old code away, so a download never differs from what is typed.
  await box(page, 'Batch or lot number').fill('B2');
  await expect(page.locator('#gs1dm-preview canvas')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Download SVG' })).toBeDisabled();
});

test('GS1DM-03 page: an unfinished date is not left out silently', async ({ page }) => {
  await page.goto(PAGE);
  await fill(page, { gtin: '9506000134352' });
  await box(page, 'Expiry date').focus();
  await page.keyboard.type('12');
  await generate(page);
  await expect(status(page)).toContainText('Finish the expiry date, or clear it.');
  await expect(page.locator('#gs1dm-preview canvas')).toHaveCount(0);
});

test('GS1DM-04 page: the example is marked, reads back as GS1, fits 360 px and has no accessibility problems', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Try an example', exact: true }).click();
  await expect(status(page)).toContainText('Demonstration only.');
  await expect(status(page)).toContainText('Ready to download.');
  await page.getByRole('button', { name: 'Check it scans' }).click();
  await expect(page.locator('#gs1dm-check-result')).toContainText('It matches what you entered.', { timeout: READ_TIMEOUT });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).include('#gs1dm-onpage').analyze()).violations).toEqual([]);
});

test('GS1DM-05 "Check it scans" does not pass a plain Data Matrix that shows the same text', async ({ page }) => {
  await page.goto(PAGE);
  await page.addScriptTag({ url: '/js/vendor/bwip-js-min.js' });
  const read = await page.evaluate(async (text) => {
    const { checkScan } = await import('/js/reader/scan-check.js');
    const out = {};
    for (const bcid of ['datamatrix', 'gs1datamatrix']) {
      const canvas = document.createElement('canvas');
      window.bwipjs.toCanvas(canvas, { bcid, text, scale: 3, paddingwidth: 8, paddingheight: 8, backgroundcolor: 'FFFFFF' });
      out[bcid] = await checkScan(canvas, 'gs1-data-matrix', text);
    }
    return out;
  }, FULL);
  expect(read).toEqual({ datamatrix: { status: 'different', text: FULL }, gs1datamatrix: { status: 'match', text: FULL } });
});

test('GS1DM-06 studio: PNG, SVG, rectangle, label sheet, label and bulk files all hold a GS1 code at the right size', async ({ studio, page }) => {
  test.setTimeout(120_000);
  await studio.open(`${STUDIO}&data=${encodeURIComponent(FULL)}`);
  await studio.expectNoRenderError();
  await expectGs1((await studio.download(page.locator('#btn-download-png'))).buffer, FULL, 'PNG');
  const svg = (await studio.download(page.locator('#btn-download-svg'))).buffer.toString('utf8');
  // 22 squares and a margin of 5 on each side.
  expect(svgSize(svg).width / svgSize(svg).height).toBe(1);
  expect(svg).toContain('width="15.84mm" height="15.84mm"');
  await expectGs1(await svgToPng(page, svg), FULL, 'SVG');
  const eps = (await studio.download(page.locator('#btn-download-eps'))).buffer.toString('latin1');
  expect((Number(eps.match(/%%HiResBoundingBox: 0 0 ([\d.]+)/)[1]) * 25.4) / 72).toBeCloseTo(15.84, 1);

  await page.locator('#btn-open-pdf-modal').click();
  await page.locator('#pdf-template-select').selectOption('avery-5160');
  const sheet = pdfImages((await studio.download(page.locator('#btn-generate-pdf'))).buffer);
  await expectGs1(PNG.sync.write(sheet[0]), FULL, 'label sheet');

  await page.locator('#btn-open-label-modal').click();
  await expect(page.locator('#label-maker-modal .label-layout-btn.active')).toHaveAttribute('data-layout', 'side-by-side');
  await expectGs1((await studio.download(page.locator('#btn-export-label-png'))).buffer, FULL, 'label');

  await studio.open(`${STUDIO}&size=16x48&data=${encodeURIComponent(FULL)}`);
  await expect(studio.control('symbolSize')).toHaveValue('16x48');
  await expectGs1(await studio.previewPng(), FULL, 'rectangle');
  expect(await page.locator('#preview-canvas').evaluate((el) => el.width / el.height)).toBeCloseTo(58 / 26, 2);

  await studio.open(STUDIO);
  const values = ['SN1', 'SN2', 'SN3'].map((sn) => `(01)09506000134352(17)271231(10)ABC123(21)${sn}`);
  await page.locator('#btn-open-batch-modal').click();
  await page.locator('#tab-batch-csv').click();
  await page.locator('#batch-csv-input').fill(values.join('\n'));
  await page.locator('#batch-format-select').selectOption('png');
  const zip = await JSZip.loadAsync((await studio.download(page.locator('#btn-generate-batch'))).buffer);
  const files = Object.values(zip.files).filter((f) => /\.png$/.test(f.name)).sort((a, b) => a.name.localeCompare(b.name));
  expect(files).toHaveLength(3);
  for (const [i, value] of values.entries()) await expectGs1(await files[i].async('nodebuffer'), value, `bulk ${i + 1}`);
});

test('GS1DM-07 studio: wrong text gets a plain message that names the part', async ({ studio }) => {
  await studio.open(STUDIO);
  for (const [text, message] of [
    ['hello', 'Start with a GS1 number in brackets'],
    ['(01)09506000134352(10)ABC(', "Values can't have brackets in them."],
    ['(01)9506000134352', 'the GTIN needs 14 digits'],
    ['(01)09506000134353', 'should be 2, not 3'],
    ['(01)09506000134352(17)270230', 'The date after (17) does not exist.'],
    ['(17)271231', "(17) can't be used without another part."],
    ['(01)09506000134352(05)1', '(05) is not a GS1 number this tool knows.'],
    ['(00)123456789012345678', 'The check digit after (00) is wrong.'],
  ]) {
    await studio.setPayload(text);
    await expect(studio.errorText, text).toContainText(message);
  }
  await studio.setPayload('(01)09506000134352(11)260101(3103)001750');
  await studio.waitForStableRender();
  await studio.expectNoRenderError();
  await expectGs1(await studio.previewPng(), '(01)09506000134352(11)260101(3103)001750', 'other GS1 numbers');
});

test('GS1DM-08 scanner: a copy of a GS1 Data Matrix stays GS1; codes the studio cannot make as GS1 get no copy button', async ({ studio, page }) => {
  const draw = async (bcid, text) => {
    await page.goto('/barcode-scanner.html');
    await expect(page.locator('#scanner-app')).toHaveAttribute('data-ready', 'true');
    await page.addScriptTag({ url: '/js/vendor/bwip-js-min.js' });
    const url = await page.evaluate(([type, value]) => {
      const c = document.createElement('canvas');
      window.bwipjs.toCanvas(c, { bcid: type, text: value, scale: 3, paddingwidth: 12, paddingheight: 12, backgroundcolor: 'FFFFFF' });
      return c.toDataURL();
    }, [bcid, text]);
    await page.setInputFiles('#scan-file', { name: 'code.png', mimeType: 'image/png', buffer: Buffer.from(url.split(',')[1], 'base64') });
    await expect(page.locator('.scan-result')).toHaveCount(1, { timeout: READ_TIMEOUT });
  };
  const copy = page.getByRole('button', { name: 'Create a copy in Studio' });
  for (const bcid of ['gs1-128', 'gs1qrcode']) {
    await draw(bcid, '(01)09506000134352(10)ABC123');
    await expect(copy, bcid).toHaveCount(0);
  }
  await draw('datamatrix', 'LOT 7781');
  await expect(copy).toHaveCount(1);
  await draw('gs1datamatrix', FULL);
  await copy.click();
  await page.waitForURL(/index\.html/);
  await expect(page.locator('#payload-input')).toHaveValue(FULL);
  await studio.waitForStableRender();
  await expectGs1(await studio.previewPng(), FULL, 'copy');
});
