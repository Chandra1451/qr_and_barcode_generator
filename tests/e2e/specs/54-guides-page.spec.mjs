// UCM-GUIDES-01 (2027-01-01): the barcode size guide and the Guides page.
// The guide's numbers are worked out again from GS1's bar widths, and our image sizes are measured on real downloads.
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
import { test, expect } from '../support/fixtures.mjs';
import { GUIDES, QR_GUIDES } from '../../../js/core/guide-links.js';

const SIZE = '/pages/barcode-size-guide.html';
const QR_SIZE = '/pages/qr-code-size-for-print.html';
const NOT_SCANNING = '/pages/barcode-not-scanning.html';
const rows = (page, id) => page.locator(`#${id} tbody tr`).evaluateAll((trs) => trs.map((tr) => [...tr.cells].map((c) => c.textContent)));
const numbers = (text) => text.match(/\d+(?:\.\d+)?/g).map(Number);
const near = (shown, exact, what, by = 0.011) => expect(Math.abs(shown - exact), `${what}: shows ${shown}, should be ${exact.toFixed(3)}`).toBeLessThanOrEqual(by);

test('SIZE-01 the shop, margin, carton and label printer tables match the bar widths GS1 gives', async ({ page }) => {
  await page.goto(SIZE);
  const shop = await rows(page, 'shop-sizes');
  expect(shop.map((r) => parseInt(r[0], 10))).toEqual([80, 90, 100, 120, 150, 200]);
  for (const [size, width, bars, height] of shop) {
    const x = 0.33 * parseInt(size, 10) / 100;
    const [mm, inches] = numbers(width);
    near(mm, 113 * x, `${size} width`); near(inches, mm / 25.4, `${size} width in inches`, 0.0011);
    near(numbers(bars)[0], 95 * x, `${size} bars`);
    near(numbers(height)[0], 22.85 * x / 0.33, `${size} height`); near(numbers(height)[1], numbers(height)[0] / 25.4, `${size} height in inches`, 0.0011);
  }
  const [ean, upc] = await rows(page, 'margin');
  near(numbers(ean[1])[0], 11 * 0.33, 'EAN-13 left'); near(numbers(ean[2])[0], 7 * 0.33, 'EAN-13 right');
  near(numbers(upc[1])[0], 9 * 0.33, 'UPC-A left'); near(numbers(upc[2])[0], 9 * 0.33, 'UPC-A right');
  for (const [, bar, width] of await rows(page, 'cartons')) near(numbers(width)[0], 150 * numbers(bar)[0], `ITF-14 at ${bar}`);
  for (const [printer, dots, size, width] of await rows(page, 'labels')) {
    const x = Number(dots) / (printer.startsWith('203') ? 8 : 12);
    near(numbers(size)[0], x / 0.33 * 100, `${printer}, ${dots} dots`, 0.51); near(numbers(width)[0], 113 * x, `${printer}, ${dots} dots`, 0.051);
  }
});

test('SIZE-02 the sizes given for our own images are the sizes our pages download', async ({ page }) => {
  const measured = {};
  for (const [name, url, field, value] of [
    ['ean', '/pages/ean-13-barcode-generator.html', '#ean-number', '590123412345'],
    ['upc', '/pages/upc-a-barcode-generator.html', '#upc-number', '03600029145'],
    ['itf', '/pages/itf-14-barcode-generator.html', '#itf14-number', '1540014128876'],
  ]) {
    await page.goto(url);
    await page.locator(field).fill(value);
    await page.getByRole('button', { name: 'Generate barcode', exact: true }).click();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download SVG', exact: true }).click();
    const svg = (await fs.readFile(await (await download).path())).toString();
    measured[name] = ['width', 'height'].map((side) => Number(svg.match(new RegExp(`${side}="([\\d.]+)mm"`))[1]));
  }
  expect(Object.values(measured).flat().filter((mm) => mm > 0), 'a width and height for each').toHaveLength(6);
  await page.goto(SIZE);
  for (const [size, ean, upc] of await rows(page, 'our-files')) {
    const scale = parseInt(size, 10) / 100;
    for (const [shown, real] of [[ean, measured.ean], [upc, measured.upc]]) {
      numbers(shown).forEach((n, i) => near(n, real[i] * scale, `${size}, ${shown}`, 0.02));
    }
  }
  for (const [, bar, , image] of await rows(page, 'cartons')) {
    numbers(image).forEach((n, i) => near(n, measured.itf[i] * numbers(bar)[0] / 0.495, `ITF-14 image ${image}`, 0.02));
  }
});

test('SIZE-03 the Guides page lists every code type, every guide in the menu and the size guide, and every link opens', async ({ page }) => {
  await page.goto('/pages/guides.html');
  await expect(page.locator('#faq'), 'a list has no questions of its own').toHaveCount(0);
  const links = await page.locator('.article-body a').evaluateAll((as) => as.map((a) => ({ name: a.textContent.trim(), to: a.pathname.slice(1) + a.hash })));
  const targets = links.map((l) => l.to);
  for (const [, href] of [...Object.values(GUIDES), ...Object.values(QR_GUIDES)]) expect(targets).toContain(href);
  const menu = await page.locator('#site-nav details', { has: page.locator('summary', { hasText: /^\s*Guides/ }) }).locator('a').evaluateAll((as) => as.map((a) => a.pathname.slice(1)));
  expect(menu.slice(0, 4)).toEqual(['pages/guides.html', 'pages/barcode-size-guide.html', 'pages/qr-code-size-for-print.html', 'pages/barcode-not-scanning.html']);
  for (const href of menu.slice(1)) expect(targets, 'menu guide on the Guides page').toContain(href);
  for (const { name, to } of links) {
    expect(name, to).not.toMatch(/^$|undefined/);
    const [file, hash] = to.split('#');
    const response = await page.request.get(`/${file}`);
    expect(response.status(), to).toBe(200);
    if (hash) expect(await response.text(), to).toContain(`id="${hash}"`);
  }
});

test('SIZE-05 the QR tables match the square counts of real codes and the square sizes GS1 and DENSO WAVE give', async ({ page }) => {
  await page.goto(QR_SIZE);
  const links = await rows(page, 'link-length');
  expect(links).toHaveLength(6);
  for (const [length, squares, small, better] of links) {
    near(numbers(small)[0], Number(squares) * 0.396, `${squares} squares, smallest`, 0.051);
    near(numbers(better)[0], Number(squares) * 0.495, `${squares} squares, better`, 0.051);
    near(4 / Number(squares) <= 0.2 ? 1 : 0, 1, `a fifth of the width covers 4 of ${squares} squares`);
    expect(numbers(length)).toHaveLength(1);
  }
  for (const [where, distance, width] of await rows(page, 'distance')) {
    const cm = (text) => numbers(text)[0] * (text.endsWith('cm') ? 1 : 100);
    near(cm(width), cm(distance) / 10, where);
  }
  for (const [printer, square, small, large] of await rows(page, 'label-printers')) {
    const x = printer.startsWith('200') ? 0.5 : 0.33;
    near(numbers(square)[0], x, printer); near(numbers(small)[0], 25 * x, `${printer}, 25 squares`, 0.051); near(numbers(large)[0], 33 * x, `${printer}, 33 squares`, 0.051);
  }
  // The longest link in each row fits that many squares in our own maker, and one more character does not.
  await page.addScriptTag({ url: '/js/vendor/qr-code-styling.js' });
  const counts = await page.evaluate((lengths) => lengths.map((n) => [n, n + 1].map((size) => new window.QRCodeStyling({ data: 'https://a.co/'.padEnd(size, 'a'), qrOptions: { errorCorrectionLevel: 'M' } })._qr.getModuleCount())), links.map((r) => numbers(r[0])[0]));
  counts.forEach(([fits, over], i) => { expect(fits, links[i][0]).toBe(Number(links[i][1])); expect(over, `${links[i][0]}, one more`).toBe(fits + 4); });
});

test('SIZE-06 the scanning guide gives the same sizes as the size guide, and its links into other guides land on a real part', async ({ page }) => {
  await page.goto(NOT_SCANNING);
  const [normal, smallest] = numbers(await page.locator('#size p').first().textContent()).filter((n) => n !== 13);
  near(normal, 95 * 0.33, 'first bar to last, normal', 0.5); near(smallest, 95 * 0.264, 'first bar to last, smallest', 0.5);
  near(numbers(await page.locator('#faq').getByText('no more than twice').textContent()).at(-1), 113 * 0.66, 'largest with margins', 0.5);
  const parts = await page.locator('.article-body a[href*="#"]').evaluateAll((as) => as.map((a) => a.pathname + a.hash).filter((to) => !to.startsWith(location.pathname)));
  expect(parts).toContain(`${SIZE}#labels`);
  for (const to of parts) expect(await (await page.request.get(to.split('#')[0])).text(), to).toContain(`id="${to.split('#')[1]}"`);
});

/** An EAN-13 picture drawn bar by bar, so its colour and bar height can be chosen. */
const eanPicture = (page, number, colour, height) => page.evaluate(([digits, fill, tall]) => {
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const R = L.map((code) => code.replace(/./g, (b) => 1 - b));
  const G = R.map((code) => [...code].reverse().join(''));
  const order = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'][digits[0]];
  const half = (from, pick) => [...digits.slice(from, from + 6)].map(pick).join('');
  const bits = `101${half(1, (d, i) => (order[i] === 'L' ? L : G)[d])}01010${half(7, (d) => R[d])}101`;
  const canvas = Object.assign(document.createElement('canvas'), { width: 4 * 119, height: tall + 80 });
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = fill;
  [...bits].forEach((bit, i) => { if (bit === '1') ctx.fillRect(4 * (12 + i), 40, 4, tall); });
  return canvas.toDataURL('image/png').split(',')[1];
}, [number, colour, height]);

for (const [what, colour, height] of [['red bars', '#ff0000', 276], ['pale grey bars', '#bbbbbb', 276], ['very short bars', '#000000', 55]]) {
  test(`SIZE-07 our Scanner still reads ${what}, as the scanning guide says`, async ({ page }) => {
    await page.goto(NOT_SCANNING);
    await expect(page.locator('#our-scanner')).toContainText(what);
    const picture = await eanPicture(page, '5901234123457', colour, height);
    await page.goto('/barcode-scanner.html');
    await expect(page.locator('#scanner-app')).toHaveAttribute('data-ready', 'true');
    await page.setInputFiles('#scan-file', { name: 'code.png', mimeType: 'image/png', buffer: Buffer.from(picture, 'base64') });
    await expect(page.locator('.scan-result-text').first()).toHaveText('5901234123457', { timeout: 20000 });
  });
}

for (const url of [SIZE, QR_SIZE, NOT_SCANNING, '/pages/guides.html']) {
  for (const theme of ['light', 'dark']) {
    test(`SIZE-04 ${url} ${theme}: no serious accessibility problems and nothing runs off the screen`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('ucm_theme', t), theme);
      await page.goto(url);
      const { violations } = await new AxeBuilder({ page }).include('main').analyze();
      expect(violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      expect(await page.locator('.article-table-wrap').evaluateAll((ws) => ws.filter((w) => w.scrollWidth > w.clientWidth).map((w) => w.getAttribute('aria-label'))), 'tables wider than the page').toEqual([]);
    });
  }
}
