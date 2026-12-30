// The small price barcode: the scanner reads it (UCM-ADDON-01) and the studio sets its gap. Basic colours under
// every colour picker (UCM-COLOUR-01).

import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../support/fixtures.mjs';
import { priceFromCode } from '../../../js/core/isbn-price.js';

const ISBN = '978-0-306-40615-7';
const DIGITS = '9780306406157';
const withPrice = `?symbology=isbn&data=${encodeURIComponent(`${ISBN} 51999`)}`;

/** Read PNG bytes with the site's own reader. */
const readWithSite = (page, png) => page.evaluate(async (src) => {
  const { decodeImageData, toImageData } = await import('/js/reader/decoder.js');
  const image = new Image();
  image.src = src;
  await image.decode();
  const found = await decodeImageData(toImageData(image, image.width, image.height, 2400));
  return found.map((r) => [r.text, r.addOn]);
}, `data:image/png;base64,${png.toString('base64')}`);

/** Draw with the library itself and read it back. */
const drawAndRead = async (page, bcid, text) => {
  await page.goto('/barcode-scanner.html');
  await page.addScriptTag({ url: '/js/vendor/bwip-js-min.js' });
  const url = await page.evaluate(([type, value]) => {
    const c = document.createElement('canvas');
    window.bwipjs.toCanvas(c, { bcid: type, text: value, scale: 3, includetext: true, addongap: 9, permitaddon: true, paddingwidth: 12, paddingheight: 12, backgroundcolor: 'FFFFFF' });
    return c.toDataURL();
  }, [bcid, text]);
  return readWithSite(page, Buffer.from(url.split(',')[1], 'base64'));
};

const openColours = async (page) => {
  if (!(await page.locator('#ctrl-barcodeColor, #ctrl-dotsColor').filter({ visible: true }).count())) {
    await page.locator('#styling-accordion .accordion-toggle').first().click();
  }
};

test('ADDON-01 the gap slider shows only with a price barcode, starts at 9 and warns above 10', async ({ studio, page }) => {
  await studio.open('?symbology=isbn');
  const slider = studio.control('addongap');
  await expect(slider).toBeHidden();
  await studio.setControl('addon', '90000');
  await expect(slider).toBeVisible();
  await expect(slider).toHaveValue('9');
  const warning = page.locator('#warn-addongap');
  await studio.setControl('addongap', 10);
  await expect(warning).toBeHidden();
  await studio.setControl('addongap', 11);
  await expect(warning).toContainText('miss the price barcode');
  await studio.setControl('addon', '');
  await expect(slider).toBeHidden();
});

test('ADDON-02 the site reads the price barcode at every gap up to 10', async ({ studio, page }) => {
  await studio.open(withPrice);
  let previous = await studio.waitForStableRender();
  for (const gap of [7, 8, 9, 10]) {
    await studio.setControl('addongap', gap);
    previous = gap === 9 ? await studio.waitForStableRender() : await studio.waitForChange(previous, { what: `gap ${gap}` });
    expect(await readWithSite(page, (await studio.download(page.locator('#btn-download-png'))).buffer), `gap ${gap}`).toEqual([[DIGITS, '51999']]);
  }
});

test('ADDON-03 the scanner page shows the price, and a copy in the studio keeps it', async ({ studio, page }) => {
  await studio.open(withPrice);
  const png = (await studio.download(page.locator('#btn-download-png'))).buffer;
  await page.goto('/barcode-scanner.html');
  await expect(page.locator('#scanner-app')).toHaveAttribute('data-ready', 'true');
  await page.setInputFiles('#scan-file', { name: 'isbn.png', mimeType: 'image/png', buffer: png });
  const result = page.locator('.scan-result');
  await expect(result).toHaveCount(1, { timeout: 20_000 });
  await expect(result.locator('.scan-result-text')).toHaveText(DIGITS);
  await expect(result).toContainText('Check digit 7 is correct');
  await expect(result.locator('.scan-addon')).toHaveText('Price barcode: 51999 (US$19.99)');
  await page.getByRole('button', { name: 'Create a copy in Studio' }).click();
  await page.waitForURL(/index\.html/);
  await expect(page.locator('#payload-input')).toHaveValue(`${DIGITS} 51999`);
  await expect(page.locator('#isbn-price-code')).toHaveValue('51999');
});

test('ADDON-04 other numbers keep their own digits, with or without a small barcode', async ({ page }) => {
  for (const [bcid, text, expected] of [
    ['ean13', '9771234567003 05', ['9771234567003', '05']],
    ['ean13', '4006381333931', ['4006381333931', undefined]],
    ['upca', '012345678905 24', ['012345678905', '24']],
    ['upca', '012345678905', ['012345678905', undefined]],
    ['ean8', '96385074 51999', ['96385074', '51999']],
    ['ean8', '96385074', ['96385074', undefined]],
  ]) expect(await drawAndRead(page, bcid, text), text).toEqual([expected]);
});

test('ADDON-05 price codes in words follow the book trade rules', () => {
  expect(['51999', '50001', '59998', '12500', '49999', '61999', '90000'].map(priceFromCode))
    .toEqual(['US$19.99', 'US$0.01', 'US$99.98', 'US$125.00', 'US$499.99', 'CA$19.99', 'no price']);
  expect(['59999', '50000', '60000', '00500', '70000', '99999'].map(priceFromCode)).toEqual(['', '', '', '', '', '']);
});

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

for (const [id, code, back] of [['ean-13', 'barcodeColor', 'barcodeBgColor'], ['qr-code', 'dotsColor', 'backgroundColor']]) {
  test(`COLOUR-01 ${id}: one press on a basic colour sets the picker, its box and the code`, async ({ studio, page }) => {
    await studio.open(`?symbology=${id}`);
    await openColours(page);
    const before = await studio.waitForStableRender();
    const group = (picker) => page.locator('.form-group').filter({ has: page.locator(`#ctrl-${picker}`) }).last().locator('.basic-colours');
    await expect(group(code).getByRole('button')).toHaveCount(6);
    const navy = group(code).getByRole('button', { name: 'Navy', exact: true });
    await expect(group(code).getByRole('button', { name: 'Black' })).toHaveAttribute('aria-pressed', 'true');
    await navy.click();
    await studio.waitForChange(before, { what: 'navy code' });
    await expect(page.locator(`#ctrl-${code}`)).toHaveValue('#003366');
    await expect(page.locator(`#val-${code}`)).toHaveValue('#003366');
    await expect(navy).toHaveAttribute('aria-pressed', 'true');
    await expect(group(code).getByRole('button', { name: 'Black' })).toHaveAttribute('aria-pressed', 'false');
    const navyCode = await studio.waitForStableRender();
    await group(back).getByRole('button', { name: 'Pale yellow' }).click();
    await studio.waitForChange(navyCode, { what: 'pale yellow background' });
    await expect(page.locator(`#ctrl-${back}`)).toHaveValue('#fefce8');
    const svg = (await studio.download(page.locator('#btn-download-svg'))).buffer.toString().toLowerCase();
    expect(svg).toContain('#003366');
    expect(svg).toContain('#fefce8');
    // Another colour from the picker itself: no basic colour stays marked.
    await studio.setControl(code, '#123456');
    await expect(group(code).locator('[aria-pressed="true"]')).toHaveCount(0);
  });
}

test('COLOUR-02 every colour picker has basic colours, each pair scans well, and nothing breaks at 360 px', async ({ studio, page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await studio.open('?symbology=ean-13');
  await openColours(page);
  const pickers = await page.locator('.color-picker-row input[type="color"]').count();
  expect(pickers).toBeGreaterThanOrEqual(9);
  await expect(page.locator('.basic-colours')).toHaveCount(pickers);
  const colours = (picker) => page.locator('.form-group').filter({ has: page.locator(`#ctrl-${picker}`) }).last().locator('.basic-colour').evaluateAll((b) => b.map((x) => x.dataset.colour));
  for (const dark of await colours('barcodeColor')) {
    for (const light of await colours('barcodeBgColor')) expect((luminance(light) + 0.05) / (luminance(dark) + 0.05), `${dark} on ${light}`).toBeGreaterThan(7);
    // Checkout scanners use red light: dark colours must have little red in them, light ones a lot.
    expect(parseInt(dark.slice(1, 3), 16), `${dark} under red light`).toBeLessThan(0x33);
  }
  const bars = await page.locator('.barcode-preset-chip:not([data-bar="#ffffff"])').evaluateAll((b) => b.map((x) => x.dataset.bar));
  for (const bar of bars) expect(parseInt(bar.slice(1, 3), 16), `${bar} under red light`).toBeLessThan(0x33);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).include('#barcode-styling-panel').analyze()).violations).toEqual([]);
});
