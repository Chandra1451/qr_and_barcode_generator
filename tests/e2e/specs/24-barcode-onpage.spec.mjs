// Shared on-page barcode tool (UCM-ONPAGE-02, 2026-11-29) on the UPC-A and ISBN pages. The EAN-13 page uses the
// same tool and keeps its own spec (18-ean-onpage). Desktop and phone.
import { test, expect } from '../support/fixtures.mjs';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
import { decodeFirst } from '../support/decode.mjs';
import { normaliseScan } from '../support/catalog.mjs';

const TOOLS = [
  { id: 'upc-a', prefix: 'upc', url: '/pages/upc-a-barcode-generator.html', label: 'Product number', full: '012345678905', short: '01234567890', bad: '012345678904', badMessage: /UPC-A|check digit|digits/i },
  { id: 'isbn', prefix: 'isbn', url: '/pages/isbn-book-barcode-generator.html', label: 'ISBN', full: '978-0-306-40615-7', digits: '9780306406157', bad: '9780306406158', badMessage: /Wrong ISBN check digit/ },
];

for (const t of TOOLS) {
  const input = (page) => page.getByLabel(t.label, { exact: true });
  const status = (page) => page.locator(`#${t.prefix}-status`);
  const generate = async (page, value) => {
    await input(page).fill(value);
    await page.getByRole('button', { name: 'Generate barcode', exact: true }).click();
  };

  test(`ONPAGE-01 ${t.id}: a valid number is drawn, reads back the same, and downloads as SVG and PNG`, async ({ page }) => {
    await page.goto(t.url);
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeDisabled();
    await generate(page, t.full);
    await expect(status(page)).toContainText('check digit valid');
    await expect(page.locator(`#${t.prefix}-preview canvas`)).toBeVisible();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'PNG 2×', exact: true }).click();
    const png = await fs.readFile(await (await download).path());
    const expected = t.digits || t.full;
    expect(normaliseScan(t.id, await decodeFirst(png))).toBe(normaliseScan(t.id, expected));
    const svgDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download SVG', exact: true }).click();
    const svg = (await fs.readFile(await (await svgDownload).path())).toString();
    expect(svg).toMatch(/width="[\d.]+mm"/);
  });

  test(`ONPAGE-02 ${t.id}: a wrong number gives a plain error and no download; editing clears the old barcode`, async ({ page }) => {
    await page.goto(t.url);
    await generate(page, t.full);
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeEnabled();
    await generate(page, t.bad);
    await expect(input(page)).toHaveAttribute('aria-invalid', 'true');
    await expect(status(page)).toContainText(t.badMessage);
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeDisabled();
    await expect(page.locator(`#${t.prefix}-preview canvas`)).toHaveCount(0);
  });

  test(`ONPAGE-03 ${t.id}: the example is marked as a demonstration`, async ({ page }) => {
    await page.goto(t.url);
    await page.getByRole('button', { name: 'Try an example', exact: true }).click();
    await expect(status(page)).toContainText('Demonstration only.');
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeEnabled();
  });

  test(`ONPAGE-04 ${t.id}: readable at 360 px with no sideways scroll and no serious accessibility problems`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(t.url);
    await generate(page, t.full);
    await expect(status(page)).toContainText('Ready to download');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const results = await new AxeBuilder({ page }).include(`#${t.prefix}-onpage`).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('ONPAGE-05 upc-a: 11 digits get the check digit calculated', async ({ page }) => {
  await page.goto('/pages/upc-a-barcode-generator.html');
  await page.getByLabel('Product number', { exact: true }).fill('01234567890');
  await page.getByRole('button', { name: 'Generate barcode', exact: true }).click();
  await expect(page.locator('#upc-status')).toContainText('012345678905 — last digit calculated');
});

test('ONPAGE-06 isbn: a 5-digit price add-on after a space is accepted and drawn', async ({ page }) => {
  await page.goto('/pages/isbn-book-barcode-generator.html');
  await page.getByLabel('ISBN', { exact: true }).fill('978-0-306-40615-7 51999');
  await page.getByRole('button', { name: 'Generate barcode', exact: true }).click();
  await expect(page.locator('#isbn-status')).toContainText('Ready to download');
  await expect(page.locator('#isbn-preview canvas')).toBeVisible();
});

test('ONPAGE-07 every page with the tool loads the shared script once; the old EAN-only files are gone', async ({ page, request }) => {
  for (const url of ['/pages/ean-13-barcode-generator.html', '/pages/upc-a-barcode-generator.html', '/pages/isbn-book-barcode-generator.html']) {
    await page.goto(url);
    await expect(page.locator('script[src*="barcode-onpage.js"]')).toHaveCount(1);
    await expect(page.locator('script[src*="ean-onpage.js"]')).toHaveCount(0);
  }
  expect((await request.get('/js/ean-onpage.js')).status()).toBe(404);
});

// UCM-IMP-05 phase 2 (owner option 1, 2026-12-01): without hyphens the "ISBN …" line cannot be printed, so the tool says so.
test('ONPAGE-07 isbn: digits without hyphens get a note about the ISBN line; the hyphenated form does not', async ({ page }) => {
  await page.goto('/pages/isbn-book-barcode-generator.html');
  const isbn = page.getByLabel('ISBN', { exact: true });
  const generate = page.getByRole('button', { name: 'Generate barcode', exact: true });
  const status = page.locator('#isbn-status');
  await isbn.fill('9780306406157');
  await generate.click();
  await expect(status).toContainText('Ready to download');
  await expect(status).toContainText('type the ISBN with the hyphens your ISBN agency gave you');
  await isbn.fill('978-0-306-40615-7');
  await generate.click();
  await expect(status).toContainText('Ready to download');
  await expect(status).not.toContainText('hyphens');
});
