// UCM-BATCH-02 (2026-12-16): the bulk list reads CSV files and spreadsheet columns. The user opens a file
// (read in the browser, never sent), the column names are recognised, a column is picked (SKU or the
// barcode column by default), and the ZIP / Avery sheet holds exactly one code per filled cell.
// Plan: projects/universalcodemaker/30_design/batch-02-csv-column-plan-2026-12-16.md
// Fixtures: tests/fixtures/csv/ (made up, no real shop data).
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../support/fixtures.mjs';
import { decodeFirst } from '../support/decode.mjs';
import { pdfInfo } from '../support/images.mjs';
import { SITE_ROOT, normaliseScan } from '../support/catalog.mjs';

const FIXTURES = path.join(SITE_ROOT, 'tests/fixtures/csv');
const fixtureFile = (name) => path.join(FIXTURES, name);
const SHOP_SKUS = ['MUG-001-BLU', 'MUG-001-RED', 'TOTE-02', 'TOTE-02-BLK'];
const SHOP_BARCODES = ['0012345678905', '0012345678912', '0012345678929', '0020000000015'];

async function openCsvTab(page) {
  await page.locator('#btn-open-batch-modal').click();
  await page.locator('#tab-batch-csv').click();
  await expect(page.locator('#batch-csv-panel')).toBeVisible();
}

/** Opens a file through the "Open CSV file" button (the real file chooser). */
async function openFile(page, files) {
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator('#btn-batch-csv-open').click(),
  ]);
  await chooser.setFiles(files);
}

/** Every code in the downloaded ZIP, decoded from the PNG files (not the preview), in file-name order. */
async function decodeZip(buffer, generatorId) {
  const zip = await JSZip.loadAsync(buffer);
  const names = Object.keys(zip.files).filter((n) => !zip.files[n].dir).sort();
  const texts = [];
  for (const n of names) {
    const text = await decodeFirst(await zip.files[n].async('nodebuffer'));
    texts.push(text === null ? null : normaliseScan(generatorId, text));
  }
  return { names, texts };
}

test('CSV-01 open a current Shopify-style export: SKU column picked for Code 128, ZIP codes scan to the SKUs', async ({ studio, page }) => {
  await studio.open('?symbology=code-128');
  await openCsvTab(page);
  await openFile(page, fixtureFile('shopify-current.csv'));
  await expect(page.locator('#batch-csv-header')).toBeChecked();
  await expect(page.locator('#batch-csv-column-group')).toBeVisible();
  await expect(page.locator('#batch-csv-column option')).toHaveText(['Title', 'URL handle', 'Description', 'Vendor', 'Tags', 'SKU', 'Barcodes', 'Option1 value', 'Price']);
  await expect(page.locator('#batch-csv-column option:checked')).toHaveText('SKU');
  await expect(page.locator('#val-batch-csv-count')).toHaveText('4 items');
  await expect(page.locator('#batch-csv-summary')).toHaveText('4 codes from column SKU. 1 row skipped: the SKU cell was empty.');

  await page.locator('#batch-format-select').selectOption('png');
  const file = await studio.download(page.locator('#btn-generate-batch'));
  const { names, texts } = await decodeZip(file.buffer, 'code-128');
  expect(names).toEqual(['001_MUG-001-BLU.png', '002_MUG-001-RED.png', '003_TOTE-02.png', '004_TOTE-02-BLK.png']);
  expect(texts, 'each file scans to its SKU').toEqual(SHOP_SKUS);
});

test('CSV-02 EAN-13 picks the Barcodes column; a cell with two barcodes gives its first, and the counts say so', async ({ studio, page }) => {
  await studio.open('?symbology=ean-13');
  await openCsvTab(page);
  await openFile(page, fixtureFile('shopify-current.csv'));
  await expect(page.locator('#batch-csv-column option:checked')).toHaveText('Barcodes');
  await expect(page.locator('#batch-csv-summary')).toHaveText('4 codes from column Barcodes. 1 row skipped: the Barcodes cell was empty. 1 cell had more than one barcode; the first was used.');
  await page.locator('#batch-format-select').selectOption('png');
  const file = await studio.download(page.locator('#btn-generate-batch'));
  const { texts } = await decodeZip(file.buffer, 'ean-13');
  expect(texts, 'leading zeros kept, first barcode of the shared cell used').toEqual(SHOP_BARCODES);
});

test('CSV-03 older export names and a column picked by hand: the ZIP follows the choice', async ({ studio, page }) => {
  await studio.open('?symbology=code-128');
  await openCsvTab(page);
  await openFile(page, fixtureFile('shopify-older.csv'));
  await expect(page.locator('#batch-csv-column option:checked')).toHaveText('Variant SKU');
  await expect(page.locator('#batch-csv-summary')).toHaveText('3 codes from column Variant SKU.');
  await page.locator('#batch-csv-column').selectOption({ label: 'Handle' });
  await expect(page.locator('#batch-csv-summary')).toHaveText('3 codes from column Handle.');
  // Typing in the box below the first row keeps the hand-picked column.
  await page.locator('#batch-csv-input').press('End');
  await page.locator('#batch-csv-input').evaluate((el) => { el.value += 'sample-belt,Belt,,,BELT-1,,9.00\n'; el.dispatchEvent(new Event('input')); });
  await expect(page.locator('#batch-csv-column option:checked')).toHaveText('Handle');
  await page.locator('#batch-format-select').selectOption('svg');
  const file = await studio.download(page.locator('#btn-generate-batch'));
  const zip = await JSZip.loadAsync(file.buffer);
  const names = Object.keys(zip.files).sort();
  expect(names).toEqual(['001_sample-cap.svg', '002_sample-cap.svg', '003_sample-scarf.svg', '004_sample-belt.svg']);
});

test('CSV-04 columns pasted from a spreadsheet (tabs): header ticked, column chosen, unticking makes the first row a value', async ({ studio, page }) => {
  await studio.open('?symbology=code-128');
  await openCsvTab(page);
  const tsv = fs.readFileSync(fixtureFile('tab-paste.tsv'), 'utf8');
  await page.locator('#batch-csv-input').fill(tsv);
  await expect(page.locator('#batch-csv-header')).toBeChecked();
  await expect(page.locator('#batch-csv-column option:checked')).toHaveText('SKU');
  await expect(page.locator('#val-batch-csv-count')).toHaveText('3 items');
  await page.locator('#batch-csv-header').uncheck();
  await expect(page.locator('#batch-csv-column option')).toHaveText(['Column 1', 'Column 2', 'Column 3']);
  await expect(page.locator('#batch-csv-column option:checked')).toHaveText('Column 1');
  await expect(page.locator('#val-batch-csv-count')).toHaveText('4 items');
  await expect(page.locator('#batch-csv-summary')).toHaveText('4 codes from column 1.');
});

test('CSV-05 a plain one-value-per-line list works as before: no column list, no counts line', async ({ studio, page }) => {
  await studio.open('?symbology=code-128');
  await openCsvTab(page);
  await page.locator('#batch-csv-input').fill('A1\n\n  B2  \nC3');
  await expect(page.locator('#val-batch-csv-count')).toHaveText('3 items');
  await expect(page.locator('#batch-csv-column-group')).toBeHidden();
  await expect(page.locator('#batch-csv-summary')).toBeHidden();
  await expect(page.locator('#batch-csv-header')).not.toBeChecked();
  await page.locator('#batch-format-select').selectOption('png');
  const file = await studio.download(page.locator('#btn-generate-batch'));
  expect((await decodeZip(file.buffer, 'code-128')).texts).toEqual(['A1', 'B2', 'C3']);
});

test('CSV-06 Avery PDF from an opened file: one label per filled SKU cell', async ({ studio, page }) => {
  await studio.open('?symbology=code-128');
  await openCsvTab(page);
  await openFile(page, fixtureFile('shopify-current.csv'));
  await page.locator('#batch-format-select').selectOption('avery-pdf');
  await page.locator('#batch-avery-template').selectOption('avery-5163');
  const file = await studio.download(page.locator('#btn-generate-batch'));
  await expect.poll(async () => (await studio.toastTexts()).join(' ')).toMatch(/Avery PDF: 4 labels on 1 sheet\./);
  const info = pdfInfo(file.buffer);
  expect(info.isPdf && info.hasEof).toBe(true);
  expect(info.pageCount).toBe(1);
  expect(info.imageCount, 'four label images, not one per CSV row').toBe(4);
});

test('CSV-07 broken files: unclosed quote names its line and makes nothing; wrong type and over 5 MB are refused', async ({ studio, page }) => {
  await studio.open('?symbology=code-128');
  await openCsvTab(page);
  await openFile(page, fixtureFile('broken-unclosed.csv'));
  await expect(page.locator('#batch-csv-summary')).toHaveText(/quote that starts on line 3 is never closed/);
  await expect(page.locator('#batch-csv-summary')).toHaveClass(/is-error/);
  await expect(page.locator('#val-batch-csv-count')).toHaveText('0 items');
  let downloaded = false;
  page.once('download', () => { downloaded = true; });
  await page.locator('#btn-generate-batch').click();
  await expect(page.locator('#batch-message-box')).toHaveText(/Nothing was made\. The quote that starts on line 3/);
  await page.waitForTimeout(500);
  expect(downloaded, 'nothing is downloaded').toBe(false);

  // 5 MB + 1 byte, made here (not committed): refused before it is read; the box keeps its text.
  const before = await page.locator('#batch-csv-input').inputValue();
  await openFile(page, { name: 'big.csv', mimeType: 'text/csv', buffer: Buffer.alloc(5 * 1024 * 1024 + 1, 'a') });
  await expect(page.locator('#batch-message-box')).toHaveText(/larger than 5 MB/);
  await expect(page.locator('#batch-csv-input')).toHaveValue(before);
  // Exactly 5 MB is read.
  await openFile(page, { name: 'edge.csv', mimeType: 'text/csv', buffer: Buffer.concat([Buffer.from('SKU\nE-1\n'), Buffer.alloc(5 * 1024 * 1024 - 8, ' ')]) });
  await expect(page.locator('#val-batch-csv-count')).toHaveText('1 items');
  await expect(page.locator('#batch-message-box')).toBeHidden();
  // A workbook is not read.
  await openFile(page, { name: 'products.xlsx', mimeType: 'application/octet-stream', buffer: Buffer.from('PK') });
  await expect(page.locator('#batch-message-box')).toHaveText('Choose a .csv, .tsv or .txt file.');
});

test('CSV-08 opening and reading a file sends no request at all', async ({ studio, page, netLog }) => {
  await studio.open('?symbology=code-128');
  await openCsvTab(page);
  await page.waitForLoadState('networkidle');
  const mark = netLog.length;
  await openFile(page, fixtureFile('shopify-current.csv'));
  await expect(page.locator('#batch-csv-summary')).toHaveText(/^4 codes from column SKU\./);
  await page.locator('#batch-csv-column').selectOption({ label: 'Barcodes' });
  await expect(page.locator('#batch-csv-summary')).toHaveText(/^4 codes from column Barcodes\./);
  await page.waitForTimeout(1000);
  expect(netLog.slice(mark).map((r) => `${r.method} ${r.url}`), 'requests while the file was opened and read').toEqual([]);
});

test('CSV-09 the new controls fit at 320 and 375 px in both themes, with readable text', async ({ studio, page }) => {
  for (const theme of ['light', 'dark']) {
    for (const width of [320, 375]) {
      await page.setViewportSize({ width, height: 800 });
      await page.addInitScript((t) => localStorage.setItem('ucm_theme', t), theme);
      await studio.open('?symbology=code-128');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await openCsvTab(page);
      await openFile(page, fixtureFile('shopify-current.csv'));
      await expect(page.locator('#batch-csv-summary')).toBeVisible();
      const where = `${theme} ${width}px`;
      const boxes = await page.evaluate(() => {
        const r = (sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return { left: b.left, right: b.right, w: b.width, h: b.height }; };
        return {
          vw: document.documentElement.clientWidth,
          scroll: document.documentElement.scrollWidth,
          panel: r('#batch-csv-panel'),
          items: ['#btn-batch-csv-open', 'label[for="batch-csv-header"]', '#batch-csv-column', '#batch-csv-summary'].map((s) => ({ s, ...r(s) })),
        };
      });
      expect(boxes.scroll, `${where}: no sideways scroll`).toBeLessThanOrEqual(boxes.vw);
      for (const it of boxes.items) {
        expect(it.w * it.h, `${where}: ${it.s} has a size`).toBeGreaterThan(0);
        expect(it.left, `${where}: ${it.s} inside the panel (left)`).toBeGreaterThanOrEqual(boxes.panel.left - 1);
        expect(it.right, `${where}: ${it.s} inside the panel (right)`).toBeLessThanOrEqual(boxes.panel.right + 1);
      }
      const btn = boxes.items[0];
      expect(btn.h, `${where}: button tall enough to tap`).toBeGreaterThanOrEqual(24);
      const axe = await new AxeBuilder({ page }).include('#batch-csv-panel').withRules(['color-contrast', 'label', 'select-name', 'button-name']).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`), `${where}: contrast and labels`).toEqual([]);
      // The error look of the counts line is readable too.
      await page.locator('#batch-csv-input').fill('SKU,Title\nA-1,"open');
      await expect(page.locator('#batch-csv-summary')).toHaveClass(/is-error/);
      const axeErr = await new AxeBuilder({ page }).include('#batch-csv-summary').withRules(['color-contrast']).analyze();
      expect(axeErr.violations.map((v) => v.id), `${where}: error line contrast`).toEqual([]);
    }
  }
});
