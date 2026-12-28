// LABEL MAKER (UCM-LABEL-02, the owner's hand-test notes of 2026-12-27): a missing Amazon product name gets a warning
// and prints blank, the sheet can be seen before the download, and Recents says why private codes are not in it.

import { test, expect } from '../support/fixtures.mjs';

const FBA = '/index.html?symbology=code-128&payload=X00TEST123&label=open&preset=amazon-fnsku-a4-24';
const warning = (page) => page.locator('#label-name-warning');

async function openLabels(page, url = FBA) {
  // Records every text drawn on a canvas.
  await page.addInitScript(() => {
    window.drawn = [];
    const fill = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text, ...rest) { window.drawn.push(String(text)); return fill.call(this, text, ...rest); };
  });
  await page.goto(url);
  await expect(page.locator('#label-maker-modal')).toHaveClass(/open/);
  await expect(page.locator('#btn-download-png')).toBeEnabled({ timeout: 20_000 });
}

test('NAME-01 Amazon label without a product name: a warning, a blank line, and the download still works', async ({ page }) => {
  await openLabels(page);
  await expect(page.locator('#label-field-title')).toHaveValue('');
  await expect(warning(page)).toBeVisible();
  await expect(warning(page)).toContainText('leave it blank to print without it');
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#btn-export-label-png').click()]);
  expect(download.suggestedFilename()).toMatch(/\.png$/);
  await expect(page.locator('#toast-container')).toContainText('The product name is blank.');
  expect(await page.evaluate(() => window.drawn.filter((t) => /product name/i.test(t)))).toEqual([]);

  await page.locator('#label-field-title').fill('Steel bottle 1 L');
  await expect(warning(page)).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.drawn.includes('Steel bottle 1 L'))).toBe(true);
});

test('NAME-02 the other layouts do not ask for a product name', async ({ page }) => {
  await openLabels(page, '/index.html?symbology=code-128&label=open&preset=retail-225-125');
  await page.locator('#label-field-title').fill('');
  await expect(warning(page)).toBeHidden();
});

/** For each label place on the previewed sheet: does it hold dark pixels? Also the page's shape. */
const readSheet = (page, cols, rows, t) => page.evaluate(([cols, rows, t]) => {
  const c = document.getElementById('label-sheet-canvas');
  const mm = c.width / t.page[0];
  const ctx = c.getContext('2d');
  let filled = 0;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const d = ctx.getImageData((t.left + k * t.w + t.w * 0.25) * mm, (t.top + r * t.h + t.h * 0.3) * mm, t.w * 0.5 * mm, t.h * 0.3 * mm).data;
    let dark = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i] < 90) dark++;
    if (dark > 50) filled++;
  }
  return { filled, shape: c.height / c.width };
}, [cols, rows, t]);

test('SHEET-01 "Preview sheet" shows the first page at the chosen size, follows changes, and goes back', async ({ page }) => {
  await openLabels(page);
  const button = page.locator('#btn-preview-sheet');
  const sheet = page.locator('#label-sheet-canvas');
  await expect(sheet).toBeHidden();
  await button.click();
  await expect(sheet).toBeVisible();
  await expect(page.locator('#label-preview-canvas')).toBeHidden();
  await expect(page.locator('#label-sheet-note')).toContainText('First page: 24 labels on A4.');
  await expect(page.locator('#label-sheet-note')).not.toContainText('no sheet of its own');
  // Every one of the 24 places holds a label (3 across, 8 down).
  await expect.poll(async () => (await readSheet(page, 3, 8, { page: [210, 297], left: 7.2, top: 12.9, w: 66, h: 33.9 })).filled).toBe(24);
  expect((await readSheet(page, 3, 8, { page: [210, 297], left: 7.2, top: 12.9, w: 66, h: 33.9 })).shape).toBeCloseTo(297 / 210, 2);

  const picture = () => sheet.evaluate((c) => c.toDataURL());
  const before = await picture();
  await page.locator('#label-field-title').fill('Steel bottle 1 L');
  await expect.poll(picture).not.toBe(before);

  await page.locator('#label-preset-select').selectOption('avery-5163');
  await expect(page.locator('#label-sheet-note')).toContainText('First page: 10 labels on US Letter.');
  await page.locator('#label-preset-select').selectOption('retail-225-125');
  await expect(page.locator('#label-sheet-note')).toContainText('centred on Avery 5160 / 8160 (Address Labels) and printed at 80% of its size');

  await button.click();
  await expect(sheet).toBeHidden();
  await expect(page.locator('#label-preview-canvas')).toBeVisible();
  await expect(button).toHaveText('Preview sheet');
});

// Safari's engine lost the press on "Show one label" right after typing a name: the redraw replaced the button's text.
test('SHEET-03 changing the label leaves the preview button alone', async ({ page }) => {
  await openLabels(page);
  const button = page.locator('#btn-preview-sheet');
  await button.click();
  await button.evaluate((b) => { window.wasText = b.querySelector('span').firstChild; });
  await page.locator('#label-field-title').fill('Steel bottle 1 L');
  await page.locator('#label-field-title').blur();
  await expect.poll(() => page.evaluate(() => window.drawn.includes('Steel bottle 1 L'))).toBe(true);
  expect(await button.evaluate((b) => b.querySelector('span').firstChild === window.wasText)).toBe(true);
});

test('SHEET-02 the preview fits a small phone and the single label is what gets downloaded', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await openLabels(page);
  await page.locator('#btn-preview-sheet').click();
  const fits = await page.locator('#label-sheet-canvas').evaluate((c) => {
    const a = c.getBoundingClientRect(), b = c.closest('.tactile-modal-card').getBoundingClientRect();
    return a.left >= b.left && a.right <= b.right && a.width > 150;
  });
  expect(fits).toBe(true);
  // A label is 750 x 400 px at 300 DPI; the page preview must not replace it.
  const size = await page.locator('#label-preview-canvas').evaluate((c) => c.width / c.height);
  expect(size).toBeCloseTo(63.5 / 33.9, 1);
});

test('RECENTS-01 a Wi-Fi code says why it is not in Recents; web addresses and barcodes do not', async ({ page, studio }) => {
  await studio.open('?symbology=qr-code');
  const note = page.locator('#recents-note');
  await expect(note).toBeHidden();
  await studio.open('?symbology=qr-code&wizard=wifi');
  await expect(note).toBeVisible();
  await expect(note).toContainText("kept in Recents");
  await studio.selectGenerator('code-128');
  await expect(note).toBeHidden();
});
