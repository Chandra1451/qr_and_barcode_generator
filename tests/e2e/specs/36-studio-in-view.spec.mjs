/**
 * UCM-UX-01 release A: the code and its download buttons stay within reach, QR colour sets,
 * and the "Site last updated" date in every footer.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '../support/fixtures.mjs';
import { sameImage } from '../support/studio.mjs';

const SITE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const box = (page, sel) => page.locator(sel).evaluate((e) => {
  const r = e.getBoundingClientRect();
  return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height };
});
const openStyling = async (page) => {
  if (!(await page.locator('#ctrl-cornerRadius').isVisible())) await page.locator('#styling-accordion .accordion-toggle').first().click();
  await expect(page.locator('#ctrl-cornerRadius')).toBeVisible();
};

test.describe('VIEW · laptop', () => {
  for (const [width, height] of [[1093, 520], [1280, 585], [1366, 650], [1536, 730], [1536, 864], [1920, 960]]) {
    test(`VIEW-01 whole code and both downloads are on screen at ${width}x${height}`, async ({ studio, page }) => {
      await page.setViewportSize({ width, height });
      for (const id of ['qr-code', 'ean-13', 'pdf417']) {
        await studio.open(`?symbology=${id}`);
        await page.locator('.workbench-grid').evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY));
        await page.waitForTimeout(150);
        const code = await box(page, id === 'qr-code' ? '#qr-styled-container canvas' : '#preview-canvas');
        const row = await box(page, '.inspector-card > .action-row-main');
        const header = await box(page, 'header');
        expect(code.top, `${id}: code under the header`).toBeGreaterThanOrEqual(header.bottom - 1);
        expect(code.bottom, `${id}: buttons cover the code`).toBeLessThanOrEqual(row.top + 1);
        expect(row.bottom, `${id}: buttons below the screen`).toBeLessThanOrEqual(height);
        expect(code.height, `${id}: code too small to see`).toBeGreaterThan(id === 'pdf417' ? 30 : 60);
      }
    });
  }

  test('VIEW-02 the small preview never shows on two columns', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    await page.locator('#ctrl-cornerRadius').scrollIntoViewIfNeeded();
    await expect(page.locator('#mini-preview-btn')).toBeHidden();
  });
});

test.describe('LOOK · colour sets', () => {
  test('LOOK-01 each QR colour set gives the same picture as picking its colours', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    await openStyling(page);
    for (const chip of await page.locator('.qr-preset-chip').all()) {
      const { code, back } = await chip.evaluate((e) => ({ code: e.dataset.code, back: e.dataset.back }));
      await chip.click();
      await expect(chip).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.qr-preset-chip.active')).toHaveCount(1);
      for (const id of ['dotsColor', 'cornerColor', 'cornerDotColor']) await expect(studio.control(id)).toHaveValue(code);
      await expect(studio.control('backgroundColor')).toHaveValue(back);
      await page.waitForTimeout(400);
      const bySet = await studio.fingerprint();
      await studio.setControl('dotsColor', '#0000ff');
      const other = await studio.waitForChange(bySet, { what: 'another colour' });
      await expect(page.locator('.qr-preset-chip.active')).toHaveCount(0);
      await studio.setControl('dotsColor', code);
      const byPicker = await studio.waitForChange(other, { what: 'the same colour by hand' });
      expect(sameImage(byPicker, bySet)).toBe(true);
    }
  });

  test('LOOK-02 a QR colour set turns off gradient and transparent background', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    await openStyling(page);
    await studio.setControl('gradientEnabled', true);
    await studio.setControl('transparentBg', true);
    await expect(page.locator('#preview-stage')).toHaveClass(/checkerboard-active/);
    await page.locator('.qr-preset-chip').nth(1).click();
    await expect(studio.control('gradientEnabled')).not.toBeChecked();
    await expect(studio.control('transparentBg')).not.toBeChecked();
    await expect(page.locator('#preview-stage')).not.toHaveClass(/checkerboard-active/);
  });

  test('LOOK-03 a barcode set loses its mark when another colour is chosen', async ({ studio, page }) => {
    await studio.open('?symbology=ean-13');
    await openStyling(page);
    await page.locator('.barcode-preset-chip').nth(1).click();
    await expect(page.locator('.barcode-preset-chip.active')).toHaveCount(1);
    await studio.setControl('barcodeColor', '#123456');
    await expect(page.locator('.barcode-preset-chip.active')).toHaveCount(0);
  });
});

test('UPDATED-01 every footer shows the date of the newest What changed entry', async ({ page }) => {
  const read = (f) => fs.readFileSync(path.join(SITE_ROOT, f), 'utf8');
  const newest = /<h2><time datetime="[\d-]+">([^<]+)<\/time>/.exec(read('changes.html'))[1];
  const files = [...fs.readdirSync(SITE_ROOT).filter((f) => f.endsWith('.html')),
    ...fs.readdirSync(path.join(SITE_ROOT, 'pages')).filter((f) => f.endsWith('.html')).map((f) => `pages/${f}`)];
  const wrong = files.filter((f) => {
    const s = read(f);
    return s.includes('Free, Client-Side Code Generator.')
      && [...s.matchAll(/class="footer-updated" href="[^"]*">Site last updated ([^<]+)</g)].map((m) => m[1]).join() !== newest;
  });
  expect(wrong).toEqual([]);
  await page.goto('/pages/wifi-qr-code-generator.html');
  await page.locator('.footer-updated').click();
  await expect(page).toHaveURL(/changes\.html$/);
});
