// "Show size": measuring lines with the printed size (UCM-SIZE-01, js/core/size-marks.js).
import { readFileSync } from 'node:fs';
import { test, expect } from '../support/fixtures.mjs';

const labels = (root) => root.locator('.size-marks text');
const mm = (text) => Number(/([\d.]+) mm/.exec(text)[1]);
/** The listed sizes: { Bars: [31.4, 22.9], … } in mm. */
const listed = (page) => page.locator('.size-list dl > div').evaluateAll((rows) => Object.fromEntries(rows.map((r) => [
  r.querySelector('dt').textContent, r.querySelector('dd').textContent.match(/([\d.]+) × ([\d.]+) mm/).slice(1).map(Number)])));
const openColours = async (page) => {
  if (!(await page.locator('#ctrl-barcodeColor').isVisible())) await page.locator('#styling-accordion .accordion-toggle').first().click();
};

/** What the downloaded SVG file measures, in mm: the file, the rows of ink from top to bottom, and everything dark. */
async function inFile(page) {
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#btn-download-svg').click()]);
  const svg = readFileSync(await download.path(), 'utf8');
  return page.evaluate(async (source) => {
    const file = ['width', 'height'].map((n) => Number(new RegExp(`${n}="([\\d.]+)mm`).exec(source)[1]));
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(source)}`;
    await image.decode();
    const c = document.createElement('canvas');
    [c.width, c.height] = file.map((v) => Math.round(v * 20));
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(image, 0, 0, c.width, c.height);
    const { data } = ctx.getImageData(0, 0, c.width, c.height);
    const rows = [];
    let [left, right, start] = [c.width, 0, -1];
    for (let y = 0; y <= c.height; y++) {
      let ink = false;
      for (let x = 0; y < c.height && x < c.width; x++) {
        if (data[(y * c.width + x) * 4] >= 128) continue;
        ink = true;
        left = Math.min(left, x);
        right = Math.max(right, x + 1);
      }
      if (ink && start < 0) start = y;
      if (!ink && start >= 0) { rows.push([start / 20, y / 20]); start = -1; }
    }
    return { file, rows, all: [(right - left) / 20, rows.at(-1)[1] - rows[0][0]] };
  }, svg);
}
const near = (a, b, by, what) => a.forEach((v, i) => expect(Math.abs(v - b[i]), `${what}: shown ${a}, file ${b}`).toBeLessThanOrEqual(by));

for (const [id, bars] of [
  ['ean-13', [31.35, 22.85]], // 95 modules of 0.33 mm (GS1 100% size)
  ['upc-a', [31.35, 22.85]],
  ['isbn', [31.35, 22.85]],
  ['itf-14'], ['code-128'], ['code-39'], ['data-matrix'], ['gs1-data-matrix'], ['aztec'], ['pdf417'],
]) {
  test(`SIZE-01 ${id}: the sizes shown are the sizes in the downloaded file`, async ({ studio, page }) => {
    await studio.open(`?symbology=${id}`);
    await studio.waitForStableRender();
    const stage = page.locator('#preview-stage');
    await expect(labels(stage)).toHaveCount(0);
    await expect(page.locator('.size-list')).toBeHidden();
    await page.locator('#btn-toggle-size').click();
    await expect(labels(stage)).toHaveCount(4);
    const sizes = await listed(page);
    const [first, last] = [Object.values(sizes)[0], sizes['Whole image']];
    expect((await labels(stage).allTextContents()).map(mm)).toEqual([...first, ...last]);
    if (bars) near(sizes.Bars, bars, 0.06, 'bars');
    const real = await inFile(page);
    near(last, real.file, 0.4, 'whole image');
    near(Object.values(sizes).at(-2), real.all, 0.4, 'everything printed');
  });
}

test('SIZE-02 without the numbers there is no size for them', async ({ studio, page }) => {
  await studio.open('?symbology=ean-13');
  await page.locator('#btn-toggle-size').click();
  await expect(page.locator('.size-list dt')).toHaveText(['Bars', 'With the numbers', 'Whole image']);
  await studio.setControl('includetext', false);
  await expect(page.locator('.size-list dt')).toHaveText(['Bars', 'Whole image']);
});

for (const [id, normal, big] of [['code-128', 3.1, 5.5], ['code-39', 3.1, 5.5], ['itf-14', 4.3, 8]]) {
  test(`TEXTSIZE-01 ${id}: the text prints at the size that was set, clear of the bars and inside the image`, async ({ studio, page }) => {
    await studio.open(`?symbology=${id}`);
    await studio.waitForStableRender();
    await expect(studio.control('textheight')).toHaveValue(String(normal));
    for (const size of [normal, 2, big]) {
      if (size !== normal) {
        const before = await studio.fingerprint();
        await studio.setControl('textheight', size);
        await studio.waitForChange(before, { what: `text ${size} mm` });
      }
      const { file, rows } = await inFile(page);
      expect(rows, 'bars, then text').toHaveLength(2);
      const [bars, text] = rows;
      expect(Math.abs(text[1] - text[0] - size), `asked ${size} mm, got ${text[1] - text[0]}`).toBeLessThanOrEqual(0.35);
      // GS1 General Specifications 26.0, 5.3.2.2: at least 1.02 mm under the ITF-14 frame.
      expect(text[0] - bars[1]).toBeGreaterThanOrEqual(id === 'itf-14' ? 1.02 : 0.1);
      expect(file[1] - text[1]).toBeGreaterThan(2);
      expect(await studio.decodePreview()).not.toBeNull();
    }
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
  expect((await stage.boundingBox()).height).toBe(before.height);
  await studio.setControl('height', 30);
  await expect(labels(stage).nth(1)).toHaveText('30.0 mm');
  await page.locator('#payload-input').fill('12');
  await expect(page.locator('.size-marks')).toBeHidden();
  await expect(page.locator('.size-list')).toBeHidden();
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
  await expect(page.locator('.size-list')).toBeVisible();
  const expected = await listed(page);
  // One pixel of the drawing is 0.11 mm; the soft edge of a digit can add one.
  const unchanged = async () => {
    const now = await listed(page);
    expect(Object.keys(now)).toEqual(Object.keys(expected));
    for (const name of Object.keys(expected)) near(now[name], expected[name], name === 'With the numbers' ? 0.25 : 0.001, name);
  };
  await studio.setControl('barcodeColor', '#ffffff');
  await studio.setControl('barcodeBgColor', '#0f1117');
  await studio.waitForStableRender();
  await unchanged();
  await studio.setControl('barcodeColor', '#b91c1c');
  await studio.setControl('barcodeTransparentBg', true);
  await studio.waitForStableRender();
  await unchanged();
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
        words: [...document.querySelectorAll('.size-marks text')].map((t) => { const r = of(t); return [r.left, r.right, r.top, r.bottom]; }),
        list: ((l) => l.scrollWidth - l.clientWidth)(document.querySelector('.size-list')),
      };
    });
    const [left, right, top, bottom] = boxes.stage;
    for (const [y, height, end, cut] of boxes.buttons) {
      expect(Math.abs(y - boxes.buttons[0][0]), `${width} px: one row`).toBeLessThanOrEqual(2); // a hovered button sits 1 px higher
      expect(height).toBeGreaterThanOrEqual(43.9);
      expect(end, `${width} px: button inside the margin`).toBeLessThanOrEqual(right - 11);
      expect(cut, `${width} px: button words cut off`).toBeLessThanOrEqual(0);
    }
    for (const [a, b, y, z] of boxes.words) {
      expect(a, `${width} px`).toBeGreaterThanOrEqual(left);
      expect(b, `${width} px`).toBeLessThanOrEqual(right);
      expect(y, `${width} px`).toBeGreaterThanOrEqual(top);
      expect(z, `${width} px`).toBeLessThanOrEqual(bottom);
    }
    expect(boxes.list, `${width} px: list cut off`).toBeLessThanOrEqual(0);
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
  await expect(text.first()).toHaveText('49.8 mm');
  await expect(text.nth(1)).toHaveText('22.9 mm');
});
