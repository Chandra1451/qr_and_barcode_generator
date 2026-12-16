// UCM-IDEAS-02 Release A (2026-12-11): bulk page picks QR codes or barcodes before the batch window opens,
// the batch window names the code type, the Avery 5160 page shows a real QR label and opens a QR label
// sheet, and the Data Matrix page answers "Is a Data Matrix code the same as a QR code?".
// Plan: projects/universalcodemaker/30_design/ideas-batch-2-plan-2026-12-11.md
import { test, expect } from '../support/fixtures.mjs';

const BULK = '/pages/bulk-barcode-generator-excel.html';
const AVERY = '/pages/avery-5160-barcode-generator.html';
const DM = '/pages/data-matrix-generator.html';
const QR_BATCH = '../index.html?symbology=qr-code&batch=open&batchmode=list';
const BARCODE_BATCH = '../index.html?symbology=code-128&batch=open';

test('IDEA-A-01 bulk page: two equal buttons pick QR codes or barcodes, with a note and a QR use-case link', async ({ page }) => {
  await page.goto(BULK);
  const qr = page.locator('.cta-pair a', { hasText: 'Make QR codes in bulk' });
  const bc = page.locator('.cta-pair a', { hasText: 'Make barcodes in bulk' });
  await expect(qr).toHaveAttribute('href', QR_BATCH);
  await expect(bc).toHaveAttribute('href', BARCODE_BATCH);
  await expect(page.locator('.cta-note')).toContainText('You can change the code type in the studio, for example to Data Matrix or PDF417.');
  // UCM-FIX-01: the note links the two 2D formats that also work in batches.
  await expect(page.locator('.cta-note a', { hasText: 'Data Matrix' })).toHaveAttribute('href', './data-matrix-generator.html');
  await expect(page.locator('.cta-note a', { hasText: 'PDF417' })).toHaveAttribute('href', './pdf417-barcode-generator.html');
  await expect(page.locator('.use-case-item a', { hasText: 'QR codes for a list of web addresses' })).toHaveAttribute('href', QR_BATCH);
  // Both buttons on screen and the same size (side by side on desktop, stacked on phones).
  const [a, b] = await page.evaluate(() => [...document.querySelectorAll('.cta-pair a')].map((el) => {
    const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), right: r.right };
  }));
  expect(Math.abs(a.w - b.w), 'equal widths').toBeLessThanOrEqual(1);
  const vw = await page.evaluate(() => document.documentElement.clientWidth);
  expect(Math.max(a.right, b.right), 'inside the page width').toBeLessThanOrEqual(vw);
});

test('IDEA-A-02 "Make QR codes in bulk" opens the batch window on the paste tab, says QR Code and shows web-address examples', async ({ page }) => {
  await page.goto(BULK);
  await page.locator('.cta-pair a', { hasText: 'Make QR codes in bulk' }).click();
  await page.waitForURL(/index\.html\?symbology=qr-code&batch=open&batchmode=list$/);
  await expect(page.locator('#batch-modal')).toHaveClass(/open/);
  await expect(page.locator('#batch-type-name')).toHaveText('QR Code');
  await expect(page.locator('#tab-batch-csv')).toHaveClass(/active/);
  await expect(page.locator('#batch-csv-panel')).toBeVisible();
  await expect(page.locator('#batch-seq-panel')).toBeHidden();
  await expect(page.locator('#batch-csv-input')).toHaveAttribute('placeholder', /^https:\/\/example\.com\/menu\n/);
});

test('IDEA-A-03 "Make barcodes in bulk" opens with Code 128 named and SKU examples; another type picked in the studio is named next time', async ({ page }) => {
  await page.goto(BULK);
  await page.locator('.cta-pair a', { hasText: 'Make barcodes in bulk' }).click();
  await page.waitForURL(/index\.html\?symbology=code-128&batch=open$/);
  await expect(page.locator('#batch-modal')).toHaveClass(/open/);
  await expect(page.locator('#batch-type-name')).toHaveText(/^Code 128/);
  await expect(page.locator('#tab-batch-seq')).toHaveClass(/active/);
  await expect(page.locator('#batch-csv-input')).toHaveAttribute('placeholder', /^SKU-1001\n/);
  // Close, switch to QR Code in the studio, reopen: the line follows the studio.
  await page.locator('#btn-close-batch-modal').click();
  await page.selectOption('#symbology-select', 'qr-code');
  await expect(page.locator('#batch-type-name')).toHaveText('QR Code');
});

test('IDEA-A-04 Avery page: a real QR label picture and a button that opens the label maker with QR Code on Avery 5160', async ({ page }) => {
  await page.goto(AVERY);
  const img = page.locator('.guide-example img');
  await img.scrollIntoViewIfNeeded();
  await expect(img).toHaveAttribute('alt', /QR code/);
  await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth), { message: 'example picture loaded' }).toBeGreaterThan(0);
  const cta = page.locator('.guide-cta', { hasText: 'Open a QR label sheet' });
  await expect(cta).toHaveAttribute('href', '../index.html?symbology=qr-code&label=open&preset=avery-5160');
  await cta.click();
  await page.waitForURL(/index\.html\?symbology=qr-code&label=open&preset=avery-5160$/);
  await expect(page.locator('#label-preview-canvas')).toBeVisible();
  await expect(page.locator('#symbology-select')).toHaveValue('qr-code');
});

test('IDEA-A-05 the Avery example label really reads as this site\'s address', async ({ page, request }) => {
  const png = (await request.get('/assets/examples/avery-5160-qr-label.png')).body();
  await page.goto('/barcode-scanner.html');
  await expect(page.locator('#scanner-app')).toHaveAttribute('data-ready', 'true');
  await page.setInputFiles('#scan-file', { name: 'label.png', mimeType: 'image/png', buffer: await png });
  await expect(page.locator('.scan-result-text').first()).toHaveText('https://universalcodemaker.com', { timeout: 20_000 });
});

test('IDEA-A-06 Data Matrix page answers "Is a Data Matrix code the same as a QR code?" on the page and in its FAQ data', async ({ page }) => {
  const Q = 'Is a Data Matrix code the same as a QR code?';
  await page.goto(DM);
  await expect(page.getByText(Q, { exact: true }).first()).toBeVisible();
  const faq = await page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')]
    .flatMap((s) => { try { const d = JSON.parse(s.textContent); return [].concat(d['@graph'] || d); } catch { return []; } })
    .filter((d) => d['@type'] === 'FAQPage')
    .flatMap((d) => d.mainEntity.map((q) => ({ q: q.name, a: q.acceptedAnswer?.text || '' }))));
  const entry = faq.find((f) => f.q === Q);
  expect(entry, 'question in the FAQ structured data').toBeTruthy();
  expect(entry.a).toContain('ISO/IEC 16022');
  expect(entry.a).toContain('ISO/IEC 18004');
});
