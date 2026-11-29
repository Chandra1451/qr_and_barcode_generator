// Homepage order and the phone preview (UCM-IMP-03, 2026-11-29).
// Before: desktop studio at 873 px; phone studio at 1,387 px and code preview at 4,264 px (about 5 screens).
import { test, expect } from '../support/fixtures.mjs';

const top = (page, sel) => page.locator(sel).first().evaluate((e) => Math.round(e.getBoundingClientRect().top + scrollY));

test('HOME-01 desktop 1366×768: the studio starts within the first screen', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/index.html');
  expect(await top(page, '#studio')).toBeLessThan(768);
});

test('HOME-02 one column (phone): what you type, then the preview, then the options; preview within about 2 screens', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 915 });
  await page.goto('/index.html');
  const data = await top(page, '.control-deck');
  const preview = await top(page, '.inspector-card');
  const options = await top(page, '.options-deck');
  expect(data).toBeLessThan(preview);
  expect(preview).toBeLessThan(options);
  expect(await top(page, '#studio'), 'studio start').toBeLessThan(915 * 1.25);
  expect(preview, 'preview start').toBeLessThan(915 * 2.2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // The preview must not pin on one column: pinned, it covered the Options card (found 2026-11-29).
  expect(await page.locator('.inspector-card').evaluate((e) => getComputedStyle(e).position)).not.toBe('sticky');
});

test('HOME-03 desktop: the preview stays beside both cards (two columns)', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/index.html');
  const box = async (sel) => page.locator(sel).boundingBox();
  const data = await box('.control-deck');
  const options = await box('.options-deck');
  const preview = await box('.inspector-card');
  expect(preview.x).toBeGreaterThan(data.x + data.width - 1);
  expect(options.x).toBeCloseTo(data.x, 0);
  expect(options.y).toBeGreaterThan(data.y + data.height - 1);
});

test('HOME-04 nothing was lost: the GS1 line keeps both links; the GS1 box, India box and statements are below the studio', async ({ page }) => {
  await page.goto('/index.html');
  const line = page.locator('.v2-gs1-line');
  await expect(line.locator('a[href="pages/how-to-get-a-barcode-for-your-product.html"]')).toHaveCount(1);
  await expect(line.locator('a[href="symbology-docs.html#gs1-licensing"]')).toHaveCount(1);
  const studio = await top(page, '#studio');
  for (const sel of ['.v2-commercial-note', '.v2-india-note', '.v2-spec-sheet']) {
    await expect(page.locator(sel), sel).toHaveCount(1);
    expect(await top(page, sel), `${sel} below the studio`).toBeGreaterThan(studio);
  }
  await expect(page.locator('.v2-spec-sheet li')).toHaveCount(6);
});

// UCM-IMP-04 (2026-11-29): styling folded on one column, open on desktop; PNG and SVG as equal main buttons.
test('HOME-05 styling options: folded on one column and opened with one tap; open on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 915 });
  await page.goto('/index.html');
  const box = page.locator('#styling-accordion');
  const toggle = box.locator('.accordion-toggle');
  await expect(box).not.toHaveClass(/\bopen\b/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(box).toHaveClass(/\bopen\b/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/index.html');
  await expect(page.locator('#styling-accordion')).toHaveClass(/\bopen\b/);
  await expect(page.locator('#styling-accordion .accordion-toggle')).toHaveAttribute('aria-expanded', 'true');
});

for (const width of [412, 1366]) {
  test(`HOME-06 ${width}px: Download PNG and Download SVG are equal, side by side, PNG first`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/index.html');
    // Both boxes in one frame: on the live site the page shifts about 8 px while it loads, and
    // two separate boundingBox() calls caught the buttons on either side of that shift (2026-11-29).
    const [png, svg] = await page.evaluate(() => ['#btn-download-png', '#btn-download-svg'].map((s) => {
      const r = document.querySelector(s).getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    }));
    await expect(page.locator('#btn-download-png')).toContainText('Download PNG');
    await expect(page.locator('#btn-download-svg')).toContainText('Download SVG');
    expect(Math.abs(png.width - svg.width)).toBeLessThan(2);
    expect(Math.abs(png.height - svg.height)).toBeLessThan(2);
    expect(Math.abs(png.y - svg.y)).toBeLessThan(2);
    expect(png.x).toBeLessThan(svg.x);
    expect(png.height).toBeGreaterThanOrEqual(44);
  });
}

// UCM-DARK-01 (2026-11-29): in the dark theme only the code is bright; the stage and scrollbars are dark.
test('HOME-07 dark theme: dark preview stage and scrollbars; light theme keeps the white stage', async ({ page }) => {
  await page.goto('/index.html');
  const stage = () => page.locator('#preview-stage').evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(await stage()).toBe('rgb(255, 255, 255)');
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  expect(await stage()).toBe('rgb(26, 30, 41)');
  expect(await page.locator('.inspector-card').evaluate((e) => getComputedStyle(e).scrollbarColor)).toBe('rgb(58, 66, 86) rgb(18, 21, 29)');
});

// UCM-REVIEW-03 (2026-11-29): the script showed Recents with display:block, so the clear button wrapped onto its own line.
for (const width of [412, 1366]) {
  test(`HOME-08 ${width}px: the Recents clear button sits on the same row as the recent codes`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/index.html');
    await expect(page.locator('#recent-history-container')).toBeVisible();
    const [chip, clear] = await page.evaluate(() => ['#recent-chips-list > *', '#btn-clear-history'].map((s) => {
      const r = document.querySelector(s).getBoundingClientRect();
      return { top: r.top, bottom: r.bottom };
    }));
    expect(clear.top).toBeLessThan(chip.bottom);
  });
}
