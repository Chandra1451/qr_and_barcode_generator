// UPC-A ↔ EAN-13 converter in the UPC vs EAN-13 guide (UCM-UPCEAN-01, 2026-11-29). Desktop and phone.
// Rule under test: a leading 0 turns a UPC-A into the same number as an EAN-13; the check digit does not change.
import { test, expect } from '../support/fixtures.mjs';
import AxeBuilder from '@axe-core/playwright';

const url = '/pages/upc-vs-ean-13-barcode.html';
const box = (page) => page.getByLabel('UPC-A or EAN-13 number', { exact: true });
const convert = async (page, value) => {
  await box(page).fill(value);
  await page.getByRole('button', { name: 'Convert', exact: true }).click();
};
const status = (page) => page.locator('#uec-status');

test('UEC-01 12-digit UPC-A becomes the EAN-13 with a leading 0; same check digit', async ({ page }) => {
  await page.goto(url);
  await convert(page, '036000291452');
  await expect(status(page)).toHaveText('UPC-A 036000291452 is EAN-13 0036000291452. Same number and check digit; only the leading 0 differs.');
  await expect(page.locator('#uec-upc')).toHaveText('036000291452');
  await expect(page.locator('#uec-ean')).toHaveText('0036000291452');
});

test('UEC-02 11 digits: the UPC-A check digit is calculated first', async ({ page }) => {
  await page.goto(url);
  await convert(page, '03600029145');
  await expect(status(page)).toContainText('Check digit 2 calculated.');
  await expect(page.locator('#uec-ean')).toHaveText('0036000291452');
});

test('UEC-03 EAN-13 starting with 0 becomes the UPC-A; other EAN-13s have no UPC-A form', async ({ page }) => {
  await page.goto(url);
  await convert(page, '0036000291452');
  await expect(page.locator('#uec-upc')).toHaveText('036000291452');
  await convert(page, '5901234123457');
  await expect(status(page)).toHaveText('This EAN-13 does not start with 0, so it has no UPC-A form. Use it as an EAN-13.');
  await expect(page.locator('#uec-upc')).toHaveText('—');
  await expect(page.locator('[data-uec-copy="uec-upc"]')).toBeHidden();
});

test('UEC-04 wrong check digits and wrong lengths are refused with a plain message', async ({ page }) => {
  await page.goto(url);
  await convert(page, '036000291453');
  await expect(status(page)).toHaveText('Wrong check digit: the last digit should be 2, not 3.');
  await expect(box(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#uec-result')).toBeHidden();
  await convert(page, '12345');
  await expect(status(page)).toHaveText('Enter 11 or 12 digits for a UPC-A, or 13 digits for an EAN-13.');
  await convert(page, '0360-0029-145a');
  await expect(status(page)).toHaveText('Use digits only (spaces and hyphens are fine).');
});

test('UEC-05 Copy puts the number on the clipboard; nothing typed is sent or saved', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const requests = [];
  page.on('request', (r) => requests.push(`${r.url()} ${r.postData() || ''}`));
  await page.goto(url);
  await convert(page, '036000291452');
  await page.locator('[data-uec-copy="uec-ean"]').click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('0036000291452');
  expect(requests.filter((r) => r.includes('036000291452'))).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain('036000291452');
});

test('UEC-06 readable at 360 px, no sideways scroll, no serious accessibility problems', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(url);
  await convert(page, '036000291452');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const results = await new AxeBuilder({ page }).include('#upc-ean-converter').analyze();
  expect(results.violations).toEqual([]);
});
