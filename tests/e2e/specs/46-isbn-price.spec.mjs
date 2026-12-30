// UCM-ISBN-02 (2026-12-30): the ISBN price menu, and the colour of the numbers under barcodes. Desktop and phone.
// Price rules: BISG Barcoding Guidelines (updated Aug 2025); projects/universalcodemaker/80_growth/sources/isbn-guide.md.
import { test, expect } from '../support/fixtures.mjs';
import { isbnPriceCode } from '../../../js/core/isbn-price.js';
import { decodeFirst } from '../support/decode.mjs';
import { readBarcodes } from 'zxing-wasm/reader';
import { PNG } from 'pngjs';
import fs from 'node:fs/promises';

const ISBN_PAGE = '/pages/isbn-book-barcode-generator.html';
const ISBN = '978-0-306-40615-7';

const CODES = [
  ['usd', '19.99', '51999'], ['usd', '$19.99', '51999'], ['usd', 'US$ 19.99', '51999'], ['usd', '19,99', '51999'],
  ['usd', '19', '51900'], ['usd', '19.9', '51990'], ['usd', '4.35', '50435'], ['usd', '0.01', '50001'], ['usd', '99.98', '59998'],
  ['usd', '100', '10000'], ['usd', '125.00', '12500'], ['usd', '499.99', '49999'],
  ['cad', '24.95', '62495'], ['cad', 'CA$24.95', '62495'], ['cad', '99.99', '69999'],
  ['90000', '', '90000'], ['90000', '19.99', '90000'], ['', '19.99', ''], ['usd', '', ''],
];
const REFUSED = [
  ['usd', '99.99', /US\$99\.99 has no code/], ['usd', '500', /above US\$499\.99/], ['cad', '100', /above CA\$99\.99/],
  ['usd', '0', /above zero/], ['usd', '0.00', /above zero/], ['usd', '51999', /looks like a finished price code/],
  ['usd', '1,999', /as a number/], ['usd', '19.999', /as a number/], ['usd', 'free', /as a number/], ['usd', '-5', /as a number/], ['usd', '€5', /as a number/],
];

test('PRICE-01 each price gives the code in the US book industry guidelines', () => {
  for (const [choice, typed, code] of CODES) {
    const result = isbnPriceCode(choice, typed);
    expect(result.code, `${choice} ${typed}`).toBe(code);
    expect(result.error, `${choice} ${typed}`).toBe('');
  }
  // Every US price there is a code for, against a second way of writing the rule.
  for (let cents = 1; cents <= 49999; cents++) {
    const typed = `${Math.trunc(cents / 100)}.${String(cents % 100).padStart(2, '0')}`;
    const wanted = cents === 9999 ? '' : String(cents < 9999 ? 50000 + cents : cents);
    if (isbnPriceCode('usd', typed).code !== wanted) throw new Error(`US$${typed} should be "${wanted}"`);
  }
});

test('PRICE-02 a price without a code is refused with a reason', () => {
  for (const [choice, typed, reason] of REFUSED) {
    const result = isbnPriceCode(choice, typed);
    expect(result.code, `${choice} ${typed}`).toBe('');
    expect(result.error, `${choice} ${typed}`).toMatch(reason);
  }
});

/**
 * Reads the ISBN and the price barcode together. ZXing only looks for the price barcode within 10.5 modules of
 * the main one; ours stands 12 modules away, the widest gap GS1 allows. So 4 modules of white are cut out first.
 */
async function readWithPrice(bytes) {
  await decodeFirst(bytes); // also loads the reader from node_modules
  const png = PNG.sync.read(bytes);
  const y = Math.round(png.height * 0.6); // through both sets of bars
  const dark = (x) => png.data[(y * png.width + x) * 4] < 128;
  let gap = { start: 0, length: 0 };
  let last = -1;
  for (let x = 0; x < png.width; x++) {
    if (!dark(x)) continue;
    if (last >= 0 && x - last - 1 > gap.length) gap = { start: last + 1, length: x - last - 1 };
    last = x;
  }
  const cut = Math.floor(gap.length / 3);
  const out = new PNG({ width: png.width - cut, height: png.height });
  PNG.bitblt(png, out, 0, 0, gap.start, png.height, 0, 0);
  PNG.bitblt(png, out, gap.start + cut, 0, png.width - gap.start - cut, png.height, gap.start, 0);
  const [read] = await readBarcodes(new Blob([PNG.sync.write(out)]), { formats: ['EAN-13'], eanAddOnSymbol: 'Require', tryHarder: true });
  return read?.text.replace(/\D/g, '');
}

const pageParts = (page) => ({
  isbn: page.getByLabel('ISBN', { exact: true }),
  choice: page.getByLabel('Price barcode (optional)'),
  price: page.getByLabel('Price on the cover'),
  code: page.getByLabel('Price code (filled in for you)'),
  note: page.locator('#isbn-price-note'),
  status: page.locator('#isbn-status'),
  generate: page.getByRole('button', { name: 'Generate barcode', exact: true }),
  svg: page.getByRole('button', { name: 'Download SVG' }),
});

test('PRICE-03 isbn page: the typed price is in the downloaded barcode, and the code box is locked', async ({ page }) => {
  await page.goto(ISBN_PAGE);
  const t = pageParts(page);
  await expect(t.price).toBeHidden();
  await expect(t.code).toBeHidden();
  await t.isbn.fill(ISBN);
  await t.choice.selectOption({ label: 'US dollars' });
  await t.price.fill('19.99');
  await expect(t.code).toHaveValue('51999');
  await expect(t.code).toHaveAttribute('readonly', '');
  await t.generate.click();
  await expect(t.status).toContainText(`${ISBN} 51999 — check digit valid. Ready to download.`);

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'PNG 2×', exact: true }).click();
  const png = await fs.readFile(await (await download).path());
  expect(await readWithPrice(png), 'the scanned ISBN and price').toBe('978030640615751999');

  await t.price.fill('24.95'); // an old barcode must not stay downloadable
  await expect(t.svg).toBeDisabled();
});

test('PRICE-04 isbn page: a missing or impossible price stops the barcode', async ({ page }) => {
  await page.goto(ISBN_PAGE);
  const t = pageParts(page);
  await t.isbn.fill(ISBN);
  await t.choice.selectOption('usd');
  await t.generate.click();
  await expect(t.status).toContainText('Type the price on the cover');
  await expect(t.price).toBeFocused();
  await t.price.fill('99.99');
  await expect(t.price).toHaveAttribute('aria-invalid', 'true');
  await t.generate.click();
  await expect(t.status).toContainText('US$99.99 has no code');
  await expect(t.svg).toBeDisabled();
  await t.choice.selectOption('90000');
  await expect(t.price).toBeHidden();
  await t.generate.click();
  await expect(t.status).toContainText(`${ISBN} 90000 — check digit valid`);
});

test('PRICE-05 isbn page: a code typed after the ISBN still works and is the one shown', async ({ page }) => {
  await page.goto(ISBN_PAGE);
  const t = pageParts(page);
  await t.choice.selectOption('usd');
  await t.price.fill('24.95');
  await t.isbn.fill(`${ISBN} 51999`);
  await expect(t.code).toHaveValue('51999');
  await expect(t.note).toContainText('typed after the ISBN is used');
  await t.generate.click();
  await expect(t.status).toContainText(`${ISBN} 51999 — check digit valid`);
  await t.isbn.fill(ISBN);
  await expect(t.code).toHaveValue('52495');
});

test('PRICE-06 studio: the menu sets the price, and an impossible one is not dropped silently', async ({ studio, page }) => {
  await studio.open('?symbology=isbn');
  const plain = await studio.waitForStableRender();
  await studio.setControl('addon', 'usd');
  await page.locator('#isbn-price').fill('125');
  await expect(page.locator('#isbn-price-code')).toHaveValue('12500');
  await studio.waitForChange(plain, { what: 'price barcode' });
  expect((await studio.appState()).options.addon).toBe('12500');
  await page.locator('#isbn-price').fill('500');
  await expect(studio.errorBox).toBeVisible();
  await expect(studio.errorText).toContainText('above US$499.99');
  // A code typed after the ISBN wins, and is gone again once it is removed.
  await studio.setPayload(`${ISBN} 51999`);
  await expect(page.locator('#isbn-price-code')).toHaveValue('51999');
  await expect(studio.errorBox).toBeHidden();
  await studio.setPayload(ISBN);
  await expect(studio.errorText).toContainText('above US$499.99');
  await studio.setControl('addon', '');
  await expect(studio.errorBox).toBeHidden();
  await expect(page.locator('#isbn-price')).toBeHidden();
});

const NUMBER_FORMATS = ['ean-13', 'upc-a', 'isbn', 'code-128', 'code-39', 'itf-14'];
// On phones the colour settings start folded away.
const openColours = async (page, picker = 'barcodeColor') => {
  if (!(await page.locator(`#ctrl-${picker}`).isVisible())) await page.locator('#styling-accordion .accordion-toggle').first().click();
  await expect(page.locator(`#ctrl-${picker}`)).toBeVisible();
};
const svgColours = async (studio, page) => {
  const svg = (await studio.download(page.locator('#btn-download-svg'))).buffer.toString();
  return [...new Set(svg.match(/#[0-9a-f]{6}/gi).map((c) => c.toLowerCase()))].sort();
};

for (const id of NUMBER_FORMATS) {
  test(`NUMCOL-01 ${id}: the numbers and frame follow the bars, or take their own colour`, async ({ studio, page }) => {
    await studio.open(`?symbology=${id}`);
    await openColours(page);
    await studio.setControl('barcodeColor', '#ffffff');
    await studio.setControl('barcodeBgColor', '#14532d');
    await studio.waitForStableRender();
    expect(await svgColours(studio, page)).toEqual(['#14532d', '#ffffff']);
    await expect(page.locator('#barcode-text-color-row')).toBeHidden();
    await studio.setControl('barcodeTextMatch', false);
    await expect(studio.control('barcodeTextColor'), 'starts from the bar colour').toHaveValue('#ffffff');
    await studio.setControl('barcodeTextColor', '#fde047');
    await studio.waitForStableRender();
    expect(await svgColours(studio, page)).toEqual(['#14532d', '#fde047', '#ffffff']);
    await expect(page.locator('#warn-barcodeTextColor')).toBeHidden();
    await studio.setControl('barcodeTextColor', '#111111');
    await expect(page.locator('#warn-barcodeTextColor')).toBeVisible();
  });
}

test('NUMCOL-02 a ready-made colour set colours the numbers too, and 2D codes have no number colour', async ({ studio, page }) => {
  await studio.open('?symbology=ean-13');
  await openColours(page);
  await studio.setControl('barcodeTextMatch', false);
  await studio.setControl('barcodeTextColor', '#b91c1c');
  await expect(page.locator('#barcode-text-color-row')).toBeVisible();
  await page.locator('.barcode-preset-chip[data-bg="#0f1117"]').click();
  await expect(studio.control('barcodeTextMatch')).toBeChecked();
  await expect(page.locator('#barcode-text-color-row')).toBeHidden();
  await studio.waitForStableRender();
  expect(await svgColours(studio, page)).toEqual(['#0f1117', '#ffffff']);
  await studio.selectGenerator('data-matrix');
  await expect(page.locator('#barcode-text-settings')).toBeHidden();
});

for (const [id, code, back, clear, box] of [
  ['ean-13', 'barcodeColor', 'barcodeBgColor', 'barcodeTransparentBg', '#barcode-styling-panel'],
  ['qr-code', 'dotsColor', 'backgroundColor', 'transparentBg', '#qr-styling-panel'],
]) {
  test(`DARKBG-01 ${id}: a light code on a dark background gets a warning with a way back to black on white`, async ({ studio, page }) => {
    await studio.open(`?symbology=${id}`);
    await openColours(page, code);
    const note = page.locator(`${box} .dark-bg-note`);
    await expect(note).toBeHidden();
    await studio.setControl(code, '#ffffff');
    await studio.setControl(back, '#0f1117');
    await expect(note).toBeVisible();
    await expect(note).toContainText('use a black code in a white box');
    await note.getByRole('button', { name: 'Use black on white' }).click();
    await expect(note).toBeHidden();
    await expect(studio.control(code)).toHaveValue('#0f1117');
    await expect(studio.control(back)).toHaveValue('#ffffff');
    await expect(studio.control(code)).toBeFocused();
    // A white code without a background is meant for something dark too; a dark one is fine.
    await studio.setControl(clear, true);
    await studio.waitForStableRender();
    await expect(note).toBeHidden();
    await studio.setControl(code, '#ffffff');
    await expect(note).toBeVisible();
    await note.getByRole('button', { name: 'Use black on white' }).click();
    await expect(studio.control(clear)).not.toBeChecked();
    await expect(note).toBeHidden();
  });
}

test('NUMCOL-03 "Use my last look" brings the number colour back', async ({ studio, page }) => {
  await studio.open('?symbology=ean-13');
  await openColours(page);
  await studio.setControl('barcodeTextMatch', false);
  await studio.setControl('barcodeTextColor', '#b91c1c');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('ucm_last_look'))?.barcode?.barcodeTextColor)).toBe('#b91c1c');
  await studio.open('?symbology=ean-13');
  await openColours(page);
  await expect(studio.control('barcodeTextMatch')).toBeChecked();
  await page.locator('#btn-use-last-look').click();
  await expect(studio.control('barcodeTextMatch')).not.toBeChecked();
  await expect(studio.control('barcodeTextColor')).toHaveValue('#b91c1c');
  await expect(page.locator('#barcode-text-color-row')).toBeVisible();
});
