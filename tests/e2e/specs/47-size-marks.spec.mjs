// "Show size": measuring lines with the printed size (UCM-SIZE-01, js/core/size-marks.js).
import { readFileSync } from 'node:fs';
import { test, expect } from '../support/fixtures.mjs';

const labels = (root) => root.locator('.size-marks text');
const mm = (text) => Number(/([\d.]+) mm/.exec(text)[1]);
const openColours = async (page) => {
  if (!(await page.locator('#ctrl-barcodeColor').isVisible())) await page.locator('#styling-accordion .accordion-toggle').first().click();
};

/** First to last dark column, in mm, of the SVG file someone downloads. */
async function widthInFile(page, button) {
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator(button).click()]);
  const svg = readFileSync(await download.path(), 'utf8');
  return page.evaluate(async (source) => {
    const wide = Number(/width="([\d.]+)mm/.exec(source)[1]);
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(source)}`;
    await image.decode();
    const c = document.createElement('canvas');
    c.width = Math.round(wide * 20);
    c.height = Math.round((c.width * image.naturalHeight) / image.naturalWidth);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(image, 0, 0, c.width, c.height);
    const row = ctx.getImageData(0, Math.round(c.height * 0.45), c.width, 1).data;
    const dark = [];
    for (let x = 0; x < c.width; x++) if (row[x * 4] < 128) dark.push(x);
    return (dark.at(-1) - dark[0] + 1) / 20;
  }, svg);
}

for (const [id, wide, tall] of [
  ['ean-13', 31.35, 22.85], // 95 modules of 0.33 mm (GS1 100% size)
  ['upc-a', 31.35, 22.85],
  ['isbn', 31.35, 22.85],
  ['itf-14', null, null],
  ['code-128', null, null],
  ['code-39', null, null],
]) {
  test(`SIZE-01 ${id}: the size shown is the size in the downloaded file`, async ({ studio, page }) => {
    await studio.open(`?symbology=${id}`);
    await studio.waitForStableRender();
    const stage = page.locator('#preview-stage');
    await expect(labels(stage)).toHaveCount(0);
    await page.locator('#btn-toggle-size').click();
    await expect(labels(stage)).toHaveCount(3);
    const [across, down] = await labels(stage).allTextContents();
    if (wide) expect(Math.abs(mm(across) - wide)).toBeLessThanOrEqual(0.06);
    if (tall) expect(Math.abs(mm(down) - tall)).toBeLessThanOrEqual(0.06);
    expect(Math.abs(mm(across) - (await widthInFile(page, '#btn-download-svg')))).toBeLessThanOrEqual(0.15);
  });
}

for (const id of ['data-matrix', 'aztec', 'pdf417']) {
  test(`SIZE-02 ${id}: the lines sit around the whole code`, async ({ studio, page }) => {
    await studio.open(`?symbology=${id}`);
    await studio.waitForStableRender();
    await page.locator('#btn-toggle-size').click();
    const [across, down] = await labels(page.locator('#preview-stage')).allTextContents();
    const canvas = await page.locator('#preview-canvas').evaluate((c) => c.height / c.width);
    if (id !== 'pdf417') expect(mm(across)).toBeCloseTo(mm(down), 0);
    else expect(mm(down) / mm(across)).toBeLessThan(1);
    expect(canvas).toBeGreaterThan(0);
    expect(Math.abs(mm(across) - (await widthInFile(page, '#btn-download-svg')))).toBeLessThanOrEqual(1.5);
  });
}

test('SIZE-03 the switch, a new bar height, wrong input and QR codes', async ({ studio, page }) => {
  await studio.open('?symbology=ean-13');
  await studio.waitForStableRender();
  const stage = page.locator('#preview-stage');
  const button = page.locator('#btn-toggle-size');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  const before = await stage.boundingBox();
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  expect((await stage.boundingBox()).height).toBe(before.height); // nothing below moves
  await studio.setControl('height', 30);
  await expect(labels(stage).nth(1)).toHaveText('30.0 mm');
  await page.locator('#payload-input').fill('12');
  await expect(page.locator('.size-marks')).toBeHidden();
  await page.locator('#payload-input').fill('5901234123457');
  await expect(page.locator('.size-marks')).toBeVisible();
  await button.click();
  await expect(labels(stage)).toHaveCount(0);
  await studio.open('?symbology=qr-code');
  await studio.waitForStableRender();
  await expect(button).toBeHidden();
});

test('SIZE-04 any colours give the same size', async ({ studio, page }) => {
  await studio.open('?symbology=ean-13');
  await openColours(page);
  await page.locator('#btn-toggle-size').click();
  const text = labels(page.locator('#preview-stage'));
  await expect(text.first()).toBeVisible();
  const expected = await text.allTextContents();
  await studio.setControl('barcodeColor', '#ffffff');
  await studio.setControl('barcodeBgColor', '#0f1117');
  await studio.waitForStableRender();
  await expect(text).toHaveText(expected);
  await studio.setControl('barcodeColor', '#b91c1c');
  await studio.setControl('barcodeTransparentBg', true);
  await studio.waitForStableRender();
  await expect(text).toHaveText(expected);
});

test('SIZE-05 lines and buttons stay inside the panel on narrow phones', async ({ studio, page }) => {
  for (const width of [320, 360, 390, 412]) {
    await page.setViewportSize({ width, height: 800 });
    await studio.open('?symbology=ean-13');
    await studio.waitForStableRender();
    await page.locator('#btn-toggle-size').click();
    const boxes = await page.evaluate(() => {
      const of = (e) => e.getBoundingClientRect();
      const stage = of(document.querySelector('#preview-stage'));
      return {
        stage: [stage.left, stage.right, stage.top, stage.bottom],
        buttons: ['laser', 'bg', 'size'].map((n) => { const b = document.querySelector(`#btn-toggle-${n}`); const r = of(b); return [r.top, r.height, r.right, b.scrollWidth - b.clientWidth]; }),
        words: [...document.querySelectorAll('.size-marks text')].map((t) => { const r = of(t); return [r.left, r.right, r.top]; }),
        note: of(document.querySelector('.size-marks-note')).top,
        code: of(document.querySelector('#preview-canvas')).bottom,
      };
    });
    const [left, right, top] = boxes.stage;
    for (const [y, height, end, cut] of boxes.buttons) {
      expect(Math.abs(y - boxes.buttons[0][0]), `${width} px: one row`).toBeLessThanOrEqual(2); // a hovered button sits 1 px higher
      expect(height).toBeGreaterThanOrEqual(43.9);
      expect(end, `${width} px: button inside the margin`).toBeLessThanOrEqual(right - 11);
      expect(cut, `${width} px: button words cut off`).toBeLessThanOrEqual(0);
    }
    for (const [a, b, y] of boxes.words) {
      expect(a, `${width} px`).toBeGreaterThanOrEqual(left);
      expect(b, `${width} px`).toBeLessThanOrEqual(right);
      expect(y, `${width} px`).toBeGreaterThanOrEqual(top);
    }
    expect(boxes.note, `${width} px: note under the code`).toBeGreaterThanOrEqual(boxes.code);
  }
});

test('SIZE-06 the ISBN page shows the size with its price barcode', async ({ page }) => {
  await page.goto('/pages/isbn-book-barcode-generator.html');
  const button = page.locator('#isbn-size');
  await expect(button).toBeDisabled();
  await page.locator('#isbn-number').fill('978-0-306-40615-7');
  await page.locator('#isbn-generate').click();
  await button.click();
  const text = labels(page.locator('#isbn-preview'));
  expect(Math.abs(mm(await text.first().textContent()) - 31.35)).toBeLessThanOrEqual(0.06);
  await page.locator('#isbn-price-choice').selectOption({ index: 1 });
  await page.locator('#isbn-price').fill('19.99');
  await expect(text).toHaveCount(0);
  await page.locator('#isbn-generate').click();
  await expect(text.first()).toHaveText('50.8 mm (2.00 in)');
  await expect(text.nth(1)).toHaveText('22.9 mm');
});
