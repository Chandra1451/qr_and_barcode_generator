// Barcode maker on the Code 128 page (UCM-C128-TOOL-01): one line of text, no check digit to type.
// The barcode must hold exactly the typed text, downloads must read back the same, and wrong characters get a plain message.
import { test, expect } from '../support/fixtures.mjs';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
import { decodeFirst } from '../support/decode.mjs';

const TEXT = 'Batch 42, packed 3 March';
const box = (page) => page.getByLabel('Text or number', { exact: true });
const status = (page) => page.locator('#c128-status');
const generate = async (page, value) => {
  await box(page).fill(value);
  await page.getByRole('button', { name: 'Generate barcode', exact: true }).click();
};

test.beforeEach(async ({ page }) => { await page.goto('/pages/code-128-barcode-generator.html'); });

test('C128-01 the barcode holds exactly the typed text; PNG and SVG downloads read back the same', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Download SVG' })).toBeDisabled();
  await generate(page, TEXT);
  await expect(status(page)).toHaveText('Ready to download.');
  await expect(page.locator('#c128-preview canvas')).toHaveAttribute('aria-label', `Code 128 barcode: ${TEXT}`);
  for (const name of ['PNG 2×', 'PNG 4×']) {
    const dl = page.waitForEvent('download');
    await page.getByRole('button', { name, exact: true }).click();
    expect(await decodeFirst(await fs.readFile(await (await dl).path())), name).toBe(TEXT);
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
  expect(await decodeFirst(Buffer.from(png, 'base64')), 'SVG').toBe(TEXT);
});

test('C128-02 blank text and characters the barcode cannot hold give plain messages and no download', async ({ page }) => {
  await generate(page, '   ');
  await expect(status(page)).toHaveText('Enter the text to encode.');
  for (const wrong of ['Café 12', '“quoted”', 'Box 🙂', 'полка 7']) {
    await generate(page, wrong);
    await expect(status(page), wrong).toHaveText("Use English letters, numbers, spaces and common punctuation. Accented letters, curly quotes and emoji don't work in this barcode.");
    await expect(box(page)).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeDisabled();
  }
  await generate(page, 'SHELF-A12');
  await expect(status(page)).toHaveText('Ready to download.');
});

test('C128-03 the example is marked as a demonstration, and editing clears the old barcode', async ({ page }) => {
  await page.getByRole('button', { name: 'Try an example', exact: true }).click();
  await expect(status(page)).toHaveText('Demonstration only. Ready to download.');
  await box(page).fill('BIN-7');
  await expect(status(page)).toHaveText('Text changed. Generate to check it and update the preview.');
  await expect(page.locator('#c128-preview canvas')).toHaveCount(0);
});

test('C128-04 readable at 360 px, no sideways scroll, no accessibility problems', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await generate(page, TEXT);
  await expect(status(page)).toHaveText('Ready to download.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const results = await new AxeBuilder({ page }).include('#c128-onpage').analyze();
  expect(results.violations).toEqual([]);
});
