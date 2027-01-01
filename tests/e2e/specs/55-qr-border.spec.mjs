// UCM-QR-MARGIN-01 (2027-01-02): every QR code starts with a white border 4 of its own squares wide, people can choose
// another width in the studio, and the advice beside the downloads follows that choice without stopping anyone.
import fs from 'node:fs/promises';
import { PNG } from 'pngjs';
import { test, expect } from '../support/fixtures.mjs';

const LINKS = { 21: 'https://a.co', 25: 'https://example.com', 33: 'https://example.com/pages/printing-guides.html', 41: `https://example.com/${'a'.repeat(70)}` };
const QR_PAGES = ['google-maps-location', 'wifi', 'whatsapp', 'vcard', 'email', 'sms', 'phone-call', 'plain-text', 'google-reviews', 'crypto'];

/** Blank border and size of one square, in pixels. The top row of a code starts with a dark line 7 squares long. */
function measure(buffer) {
  const img = PNG.sync.read(buffer);
  const dark = (x, y) => { const i = (y * img.width + x) * 4; return img.data[i + 3] > 128 && img.data[i] + img.data[i + 1] + img.data[i + 2] < 380; };
  const box = { left: img.width, right: 0, top: img.height, bottom: 0 };
  for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (dark(x, y)) {
    box.left = Math.min(box.left, x); box.right = Math.max(box.right, x); box.top = Math.min(box.top, y); box.bottom = Math.max(box.bottom, y);
  }
  // Down the left edge: the corner mark is 7 squares tall, then a blank square.
  let end = box.top + Math.round((box.bottom - box.top) / 12);
  const column = box.left + 2;
  while (dark(column, end)) end++;
  const code = box.right - box.left + 1;
  const count = Math.round(code / ((end - box.top) / 7));
  const square = code / count;
  return { count, square, code, width: img.width, borders: [box.left, img.width - 1 - box.right, box.top, img.height - 1 - box.bottom].map((px) => px / square) };
}
const expectBorder = (m, squares, what) => m.borders.forEach((b) => expect(Math.abs(b - squares), `${what}: border is ${b.toFixed(2)} squares`).toBeLessThan(0.1));
const fileOf = async (page, button) => {
  const download = page.waitForEvent('download');
  await button.click();
  return fs.readFile(await (await download).path());
};
/** An SVG drawn on white, as PNG bytes. */
const draw = async (page, svg) => Buffer.from(await page.evaluate(async (text) => {
  const image = new Image();
  image.src = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
  await image.decode();
  const canvas = Object.assign(document.createElement('canvas'), { width: image.naturalWidth * 2, height: image.naturalHeight * 2 });
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL().split(',')[1];
}, svg.toString()), 'base64');
const openStyling = async (page) => { // starts closed on a phone
  if (!(await page.locator('#ctrl-cornerRadius').isVisible())) await page.locator('#styling-accordion .accordion-toggle').first().click();
  await expect(page.locator('#ctrl-cornerRadius')).toBeVisible();
};
const squareStyle = async (studio) => { await openStyling(studio.page); for (const id of ['dotsType', 'cornerType', 'cornerDotType']) await studio.setControl(id, 'square'); };

for (const [count, url] of Object.entries(LINKS)) {
  test(`BORDER-01 studio, ${count} squares: PNG and SVG have a border of 4 squares on every side`, async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    await studio.fillWizard({ url });
    await squareStyle(studio);
    await studio.waitForStableRender();
    const png = measure(await fileOf(page, page.locator('#btn-download-png')));
    expect(png.count).toBe(Number(count));
    expectBorder(png, 4, 'PNG');
    expectBorder(measure(await draw(page, await fileOf(page, page.locator('#btn-download-svg')))), 4, 'SVG');
  });
}

for (const name of QR_PAGES) {
  test(`BORDER-02 ${name} page: PNG and SVG have a border of 4 squares, and the note leads to the studio`, async ({ page }) => {
    await page.goto(`/pages/${name}-qr-code-generator.html`);
    await page.getByRole('button', { name: 'Try an example', exact: true }).click();
    const svg = page.getByRole('button', { name: 'SVG', exact: true });
    await expect(svg).toBeEnabled();
    expectBorder(measure(await fileOf(page, page.getByRole('button', { name: 'Download PNG', exact: true }))), 4, 'PNG');
    await expect(svg).toBeEnabled();
    expectBorder(measure(await draw(page, await fileOf(page, svg))), 4, 'SVG');
    const note = page.locator('.qrp-note', { hasText: 'white border' });
    await expect(note).toContainText('Keep it clear when you print');
    await expect(note.getByRole('link')).toHaveAttribute('href', /index\.html\?symbology=qr-code&wizard=/);
  });
}

test('BORDER-03 UPI page: the picture has a border of 4 squares', async ({ page }) => {
  await page.goto('/pages/upi-qr-code-generator.html');
  await page.locator('#upi-vpa').fill('shop@okbank');
  await page.locator('#upi-name').fill('Test Shop');
  await expect(page.locator('#upi-download')).toBeEnabled();
  expectBorder(measure(await fileOf(page, page.locator('#upi-download'))), 4, 'UPI');
});

test('BORDER-04 people can choose any border from 0 to 10; the advice follows and nothing is blocked', async ({ studio, page }) => {
  await studio.open('?symbology=qr-code');
  await studio.fillWizard({ url: LINKS[25] });
  await squareStyle(studio);
  const note = page.locator('#qr-border-note');
  const warning = page.locator('#warn-qrPadding');
  await expect(note).toContainText('White border: 4 squares');
  await expect(warning).toHaveClass(/control-warning/);
  for (const [squares, words, advised] of [[0, 'White border: none. We recommend 4', true], [1, 'White border: 1 square. We recommend 4', true], [10, 'White border: 10 squares. QR codes need at least 4', false], [4, 'White border: 4 squares. QR codes need at least 4', false]]) {
    await studio.setControl('qrPadding', squares);
    await studio.waitForStableRender();
    await expect(note).toContainText(words);
    expect(await warning.evaluate((el) => !el.hidden), `advice at ${squares}`).toBe(advised);
    await expect(page.locator('#btn-download-png')).toBeEnabled();
    expectBorder(measure(await fileOf(page, page.locator('#btn-download-png'))), squares, `${squares} chosen`);
  }
  await studio.selectGenerator('code-128');
  await expect(note).toBeHidden();
});

for (const [pixels, squares] of [['10', '4'], ['0', '0'], ['30', '3'], ['40', '4']]) {
  test(`BORDER-05 a look saved with the old ${pixels} px border comes back as ${squares} squares`, async ({ studio, page }) => {
    await page.addInitScript((px) => { if (!sessionStorage.seeded) { sessionStorage.seeded = '1'; localStorage.setItem('ucm_last_look', JSON.stringify({ qr: { dotsColor: '#991b1b', qrPadding: px } })); } }, pixels);
    await studio.open('?symbology=qr-code');
    await page.locator('#btn-use-last-look').click({ force: true });
    await expect(studio.control('qrPadding')).toHaveValue(squares);
    await expect(studio.control('dotsColor')).toHaveValue('#991b1b');
  });
}
