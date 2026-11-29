// Shared on-page barcode tool, text formats (UCM-ONPAGE-02 group 3, 2026-11-29): PDF417 and Data Matrix pages.
// The code must hold exactly the typed text (line breaks included), downloads must read back the same,
// and blank or oversized text must give a plain message. Desktop and phone.
import { test, expect } from '../support/fixtures.mjs';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
import { decodeFirst } from '../support/decode.mjs';

const TOOLS = [
  { id: 'pdf417', prefix: 'pdf417', url: '/pages/pdf417-barcode-generator.html', text: 'ORDER:20931\nBATCH:2026-11\nZONE:B7' },
  { id: 'data-matrix', prefix: 'dm', url: '/pages/data-matrix-generator.html', text: 'https://example.com/parts/A-7731?lot=42' },
];

for (const t of TOOLS) {
  const box = (page) => page.getByLabel('Text to encode', { exact: true });
  const status = (page) => page.locator(`#${t.prefix}-status`);
  const generate = async (page, value) => {
    await box(page).fill(value);
    await page.getByRole('button', { name: 'Generate barcode', exact: true }).click();
  };

  test(`TXT-01 ${t.id}: the code holds exactly the typed text; PNG and SVG downloads read back the same`, async ({ page }) => {
    await page.goto(t.url);
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeDisabled();
    await generate(page, t.text);
    await expect(status(page)).toHaveText('Ready to download.');
    await expect(page.locator(`#${t.prefix}-inside`)).toHaveText(t.text);
    for (const name of ['PNG 2×', 'PNG 4×']) {
      const dl = page.waitForEvent('download');
      await page.getByRole('button', { name, exact: true }).click();
      expect(await decodeFirst(await fs.readFile(await (await dl).path())), name).toBe(t.text);
    }
    const svgDl = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download SVG', exact: true }).click();
    const svg = (await fs.readFile(await (await svgDl).path())).toString();
    expect(svg).toMatch(/width="[\d.]+mm"/);
    const png = await page.evaluate(async (text) => {
      const image = new Image();
      image.src = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth * 4; canvas.height = image.naturalHeight * 4;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL().split(',')[1];
    }, svg);
    expect(await decodeFirst(Buffer.from(png, 'base64')), 'SVG').toBe(t.text);
  });

  test(`TXT-02 ${t.id}: blank text and too much text give plain messages and no download`, async ({ page }) => {
    await page.goto(t.url);
    await generate(page, '   ');
    await expect(status(page)).toHaveText('Enter the text to encode.');
    await expect(box(page)).toHaveAttribute('aria-invalid', 'true');
    await generate(page, 'too much text for one code '.repeat(200));
    await expect(status(page)).toHaveText('That is too much text for one code. Shorten it, or split it into several codes.', { timeout: 20_000 });
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeDisabled();
    await expect(page.locator(`#${t.prefix}-inside-box`)).toBeHidden();
    // Recovers once the text is short again.
    await generate(page, t.text);
    await expect(status(page)).toHaveText('Ready to download.');
  });

  test(`TXT-03 ${t.id}: the example is marked as a demonstration`, async ({ page }) => {
    await page.goto(t.url);
    await page.getByRole('button', { name: 'Try an example', exact: true }).click();
    await expect(status(page)).toHaveText('Demonstration only. Ready to download.');
    await generate(page, t.text);
    await expect(status(page)).toHaveText('Ready to download.');
  });

  test(`TXT-04 ${t.id}: readable at 360 px, no sideways scroll, no serious accessibility problems`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(t.url);
    await generate(page, t.text);
    await expect(status(page)).toHaveText('Ready to download.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const results = await new AxeBuilder({ page }).include(`#${t.prefix}-onpage`).analyze();
    expect(results.violations).toEqual([]);
  });
}
