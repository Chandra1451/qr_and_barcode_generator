// Barcode maker on the ITF-14, Code 39 and Aztec pages (UCM-TOOLS3-01).
// Each code must hold exactly what was typed, downloads must read back the same, and wrong input gets a plain message.
import { test, expect } from '../support/fixtures.mjs';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
import { decodeFirst } from '../support/decode.mjs';

const LOWERCASE = 'Use capital letters A to Z, numbers, spaces and - . $ / + %. Code 39 has no lowercase letters.';
const TOOLS = [
  { id: 'ITF-14', p: 'itf14', url: '/pages/itf-14-barcode-generator.html', typed: '1540014128876', holds: '15400141288763',
    ready: '15400141288763 — last digit calculated. Ready to download.', example: /^Demonstration only\. .*Ready to download\.$/,
    wrong: [['15400141288764', 'Wrong check digit: the 14th digit should be 3, not 4.'], ['12345', /requires exactly 13 digits/]] },
  { id: 'Code 39', p: 'c39', url: '/pages/code-39-barcode-generator.html', typed: 'BOX 42-A.7', holds: 'BOX 42-A.7',
    ready: 'Ready to download.', example: 'Demonstration only. Ready to download.',
    wrong: [['   ', 'Enter the text to encode.'], ['box 42', LOWERCASE], ['ÉTAGE 3', LOWERCASE]] },
  { id: 'Aztec', p: 'aztec', url: '/pages/aztec-code-generator.html', typed: 'TICKET 0042\nROW C, SEAT 7', holds: 'TICKET 0042\nROW C, SEAT 7',
    ready: 'Ready to download.', example: 'Demonstration only. Ready to download.',
    wrong: [['   ', 'Enter the text to encode.']] },
];

for (const t of TOOLS) {
  test.describe(`${t.id} page`, () => {
    const status = (page) => page.locator(`#${t.p}-status`);
    const generate = async (page, value) => {
      await page.locator(`#${t.p}-number`).fill(value);
      await page.getByRole('button', { name: 'Generate barcode', exact: true }).click();
    };
    test.beforeEach(async ({ page }) => { await page.goto(t.url); });

    test(`TOOLS3-01 ${t.id}: the code holds what was typed; PNG and SVG downloads read back the same`, async ({ page }) => {
      await expect(page.getByRole('button', { name: 'Download SVG' })).toBeDisabled();
      await generate(page, t.typed);
      await expect(status(page)).toHaveText(t.ready);
      for (const name of ['PNG 2×', 'PNG 4×']) {
        const dl = page.waitForEvent('download');
        await page.getByRole('button', { name, exact: true }).click();
        expect(await decodeFirst(await fs.readFile(await (await dl).path())), name).toBe(t.holds);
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
      expect(await decodeFirst(Buffer.from(png, 'base64')), 'SVG').toBe(t.holds);
    });

    test(`TOOLS3-02 ${t.id}: wrong input gets a plain message and no download, then it recovers`, async ({ page }) => {
      for (const [value, message] of t.wrong) {
        await generate(page, value);
        await expect(status(page), value).toHaveText(message);
        await expect(page.locator(`#${t.p}-number`)).toHaveAttribute('aria-invalid', 'true');
        await expect(page.getByRole('button', { name: 'Download SVG' })).toBeDisabled();
      }
      await generate(page, t.typed);
      await expect(status(page)).toHaveText(t.ready);
    });

    test(`TOOLS3-03 ${t.id}: the example is marked as a demonstration, and editing clears the old code`, async ({ page }) => {
      await page.getByRole('button', { name: 'Try an example', exact: true }).click();
      await expect(status(page)).toHaveText(t.example);
      expect(await page.locator(`#${t.p}-number`).inputValue(), 'no boarding pass example').not.toMatch(/BOARDING/i);
      await page.locator(`#${t.p}-number`).fill('7');
      await expect(page.locator(`#${t.p}-preview canvas`)).toHaveCount(0);
    });

    test(`TOOLS3-04 ${t.id}: readable at 360 px, no sideways scroll, no accessibility problems`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await generate(page, t.typed);
      await expect(status(page)).toHaveText(t.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const results = await new AxeBuilder({ page }).include(`#${t.p}-onpage`).analyze();
      expect(results.violations).toEqual([]);
    });
  });
}

// The reader takes "/A" as Full ASCII shorthand for "!" unless told not to, so the check called a right barcode different.
test('TOOLS3-06 Code 39: "Check it scans" agrees with text that has / $ % or + before a letter', async ({ page }) => {
  await page.goto('/pages/code-39-barcode-generator.html');
  for (const text of ['42/A-7', 'A$B', '5%C', 'X+Y']) {
    await page.locator('#c39-number').fill(text);
    await page.getByRole('button', { name: 'Generate barcode', exact: true }).click();
    await expect(page.locator('#c39-status')).toHaveText('Ready to download.');
    await page.getByRole('button', { name: 'Check it scans', exact: true }).click();
    await expect(page.locator('#c39-check-result'), text).toContainText('It matches what you entered.', { timeout: 20_000 });
  }
});

test('TOOLS3-05 ITF-14 page: the bars print 31.75 mm high, as the page says', async ({ page }) => {
  await page.goto('/pages/itf-14-barcode-generator.html');
  await page.locator('#itf14-number').fill('1540014128876');
  await page.getByRole('button', { name: 'Generate barcode', exact: true }).click();
  await expect(page.locator('#itf14-status')).toContainText('Ready to download.');
  await page.locator('#itf14-size').click();
  await expect(page.locator('#itf14-onpage')).toContainText('31.75');
});
