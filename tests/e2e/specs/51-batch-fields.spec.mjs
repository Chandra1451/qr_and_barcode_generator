// UCM-BATCH-03 (2026-12-30): the batch window asks for what the chosen code type needs. Codes that hold only digits
// (ITF-14, EAN-13, UPC-A) take the visitor's starting digits and fill in the rest; ISBN and GS1 Data Matrix start on
// the list tab; text codes keep prefix, zero padding and suffix.
import JSZip from 'jszip';
import { PNG } from 'pngjs';
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../support/fixtures.mjs';
import { decodeFirst } from '../support/decode.mjs';
import { GENERATORS, normaliseScan } from '../support/catalog.mjs';

const DIGITS = [
  { id: 'itf-14', lead: '1001234', first: '10012340000012', last: '10012340000036' },
  { id: 'ean-13', lead: '5901234', first: '5901234000017', last: '5901234000031' },
  { id: 'upc-a', lead: '012345', first: '012345000010', last: '012345000034' },
];

async function openBatch(studio, page, id) {
  await studio.open(`?symbology=${id}`);
  await page.locator('#btn-open-batch-modal').click();
  await expect(page.locator('#batch-modal')).toHaveClass(/open/);
}

async function readZip(buffer, id) {
  const zip = await JSZip.loadAsync(buffer);
  const names = Object.keys(zip.files).filter((n) => !zip.files[n].dir).sort();
  const texts = [];
  for (const n of names) texts.push(normaliseScan(id, await decodeFirst(await zip.file(n).async('nodebuffer'))));
  return { names, texts };
}

for (const c of DIGITS) {
  test(`BATCH-01 ${c.id}: starting digits make a full series with the right last digit`, async ({ studio, page }) => {
    await openBatch(studio, page, c.id);
    for (const id of ['#batch-prefix', '#batch-pad', '#batch-suffix']) await expect(page.locator(id)).toBeHidden();
    await page.getByLabel('Your starting digits').fill(c.lead);
    await page.locator('#batch-count').fill('3');
    await expect(page.locator('#batch-seq-preview')).toHaveText(`${c.first} ... ${c.last} (3 codes)`);
    const { buffer } = await studio.download(page.locator('#btn-generate-batch'));
    const { names, texts } = await readZip(buffer, c.id);
    expect(texts).toHaveLength(3);
    expect(texts[0]).toBe(normaliseScan(c.id, c.first));
    expect(texts[2]).toBe(normaliseScan(c.id, c.last));
    expect(names[0]).toContain(c.first);
  });
}

test('BATCH-02 starting digits that cannot work get a plain reason, and nothing is made', async ({ studio, page }) => {
  await openBatch(studio, page, 'itf-14');
  const box = page.locator('#batch-message-box');
  const cases = [
    ['', '1', 'Type your starting digits'],
    ['SKU-', '1', 'can only be numbers'],
    ['1001234567890', '1', 'at most 12 starting digits'],
    ['100123456789', '5', 'only go up to 9'],
  ];
  for (const [lead, start, reason] of cases) {
    await page.locator('#batch-lead').fill(lead);
    await page.locator('#batch-start').fill(start);
    await expect(page.locator('#batch-seq-preview')).toContainText(reason);
    await page.locator('#btn-generate-batch').click();
    await expect(box).toContainText('Nothing was made.');
    await expect(box).toContainText(reason);
  }
  await expect(page.locator('#batch-modal')).toHaveClass(/open/);
});

test('BATCH-03 a start number of 0 and a zero padding of 0 are used as typed', async ({ studio, page }) => {
  await openBatch(studio, page, 'code-128');
  await page.locator('#batch-start').fill('0');
  await page.locator('#batch-pad').fill('0');
  await page.locator('#batch-count').fill('3');
  await expect(page.locator('#batch-seq-preview')).toHaveText('SKU-0 ... SKU-2 (3 codes)');
  const { buffer } = await studio.download(page.locator('#btn-generate-batch'));
  expect((await readZip(buffer, 'code-128')).texts).toEqual(['SKU-0', 'SKU-1', 'SKU-2']);
});

test('BATCH-04 every code type: the example in the list box is accepted as it stands', async ({ studio, page }) => {
  test.setTimeout(180_000);
  for (const g of GENERATORS) {
    await openBatch(studio, page, g.id);
    await page.locator('#tab-batch-csv').click();
    const list = page.locator('#batch-csv-input');
    const example = await list.getAttribute('placeholder');
    await list.fill(example);
    const { buffer } = await studio.download(page.locator('#btn-generate-batch'));
    expect((await readZip(buffer, g.id)).names, g.id).toHaveLength(example.split('\n').length);
  }
});

test('BATCH-05 changing the code type changes the fields; a pasted list is kept', async ({ studio, page }) => {
  await openBatch(studio, page, 'isbn');
  const seqTab = page.locator('#tab-batch-seq');
  const list = page.locator('#batch-csv-panel');
  await expect(seqTab).toBeHidden();
  await expect(list).toBeVisible();
  const pick = async (id) => {
    await page.locator('#btn-close-batch-modal').click();
    await page.locator('#symbology-select').selectOption(id);
    await page.locator('#btn-open-batch-modal').click();
  };
  await pick('itf-14');
  await expect(page.locator('#batch-lead')).toBeVisible();
  await expect(list).toBeHidden();
  await pick('gs1-data-matrix');
  await expect(list).toBeVisible();
  await expect(seqTab).toBeVisible();
  await pick('code-39');
  await expect(page.locator('#batch-prefix')).toBeVisible();
  await expect(page.locator('#batch-lead')).toBeHidden();
  await page.locator('#tab-batch-csv').click();
  await page.locator('#batch-csv-input').fill('A-1\nA-2');
  await pick('code-128');
  await expect(list).toBeVisible();
  await expect(page.locator('#batch-csv-input')).toHaveValue('A-1\nA-2');
});

test('BATCH-07 the window says the studio settings are used, and an ISBN line can carry its own price', async ({ studio, page }) => {
  await openBatch(studio, page, 'isbn');
  await expect(page.locator('#batch-type-line')).toContainText('Every code uses the colours and other settings you chose in the studio.');
  const sizes = [];
  for (const line of ['978-0-306-40615-7', '978-0-306-40615-7 51999']) {
    await page.locator('#btn-open-batch-modal').evaluate((b) => b.click());
    await page.locator('#batch-csv-input').fill(line);
    const { buffer } = await studio.download(page.locator('#btn-generate-batch'));
    const zip = await JSZip.loadAsync(buffer);
    const png = PNG.sync.read(await Object.values(zip.files).find((f) => !f.dir).async('nodebuffer'));
    sizes.push(png.width);
  }
  expect(sizes[1], 'the price barcode makes the image wider').toBeGreaterThan(sizes[0] * 1.2);
});

test('BATCH-08 GS1 Data Matrix: the numbers tab starts with a GS1 prefix, and a wrong one gets a reason', async ({ studio, page }) => {
  await openBatch(studio, page, 'gs1-data-matrix');
  await page.locator('#tab-batch-seq').click();
  const prefix = page.locator('#batch-prefix');
  const preview = page.locator('#batch-seq-preview');
  await expect(prefix).toHaveValue('(01)09506000134352(21)');
  await expect(page.locator('#batch-lead-hint')).toContainText('put yours there');
  await page.locator('#batch-count').fill('3');
  await expect(preview).toHaveText('(01)09506000134352(21)001 ... (01)09506000134352(21)003 (3 codes)');
  const { buffer } = await studio.download(page.locator('#btn-generate-batch'));
  expect((await readZip(buffer, 'gs1-data-matrix')).texts).toEqual(['001', '002', '003'].map((n) => normaliseScan('gs1-data-matrix', `(01)09506000134352(21)${n}`)));

  await page.locator('#btn-open-batch-modal').click();
  for (const [text, reason] of [['SKU-', 'Start with a GS1 number in brackets'], ['(01)123(21)', 'the GTIN needs 14 digits']]) {
    await prefix.fill(text);
    await expect(preview).toContainText(reason);
    await page.locator('#btn-generate-batch').click();
    await expect(page.locator('#batch-message-box')).toContainText('Nothing was made.');
  }
});

test('BATCH-09 the prefix follows the code type, and text codes keep the one typed', async ({ studio, page }) => {
  await openBatch(studio, page, 'code-128');
  const prefix = page.locator('#batch-prefix');
  const pick = async (id) => {
    await page.locator('#btn-close-batch-modal').click();
    await page.locator('#symbology-select').selectOption(id);
    await page.locator('#btn-open-batch-modal').click();
  };
  await expect(prefix).toHaveValue('SKU-');
  await expect(page.locator('#batch-lead-hint')).toBeHidden();
  await prefix.fill('INV-');
  await pick('code-39');
  await expect(prefix).toHaveValue('INV-');
  await pick('itf-14');
  await pick('code-128');
  await expect(prefix).toHaveValue('INV-');
  await pick('gs1-data-matrix');
  await expect(prefix).toHaveValue('(01)09506000134352(21)');
  await pick('code-128');
  await expect(prefix).toHaveValue('SKU-');
  await expect(page.locator('#batch-lead-hint')).toBeHidden();
});

for (const theme of ['light', 'dark']) {
  test(`BATCH-06 ${theme}: the digit fields fit narrow screens and have no serious accessibility problems`, async ({ studio, page }) => {
    await page.addInitScript((t) => localStorage.setItem('ucm_theme', t), theme);
    await page.setViewportSize({ width: 320, height: 720 });
    await openBatch(studio, page, 'itf-14');
    await page.locator('#batch-lead').fill('1001234');
    const over = await page.locator('#batch-modal').evaluate((m) => [...m.querySelectorAll('input, p, code, label, button')]
      .filter((e) => e.offsetParent && e.getBoundingClientRect().right > window.innerWidth + 1).map((e) => e.id || e.className));
    expect(over).toEqual([]);
    const { violations } = await new AxeBuilder({ page }).include('#batch-modal').analyze();
    expect(violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id)).toEqual([]);
  });
}
