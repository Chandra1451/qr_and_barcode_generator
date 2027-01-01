/**
 * UCM-UX-01 release A, phones only: the small preview that stays on screen while the options are open.
 */
import { test, expect } from '../support/fixtures.mjs';

const box = (page, sel) => page.locator(sel).evaluate((e) => {
  const r = e.getBoundingClientRect();
  return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height };
});
const openStyling = async (page) => {
  if (!(await page.locator('#ctrl-cornerRadius').isVisible())) await page.locator('#styling-accordion .accordion-toggle').first().click();
  await expect(page.locator('#ctrl-cornerRadius')).toBeVisible();
};

test.describe('VIEW · phone', () => {
  const toColours = async (page) => {
    await openStyling(page);
    await page.locator('#ctrl-cornerRadius').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  };

  test('VIEW-10 the small preview stays under the header and moves nothing', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    await openStyling(page);
    await expect(page.locator('#mini-preview-btn')).toBeHidden();
    await toColours(page);
    await expect(page.locator('#mini-preview-btn')).toBeVisible();
    const bar = await box(page, '#mini-preview-btn');
    const header = await box(page, 'header');
    expect(bar.top, 'no gap between header and small preview').toBeLessThanOrEqual(header.bottom);
    expect(bar.top).toBeGreaterThanOrEqual(header.bottom - 4);
    const moved = await page.evaluate(() => {
      const bar = document.getElementById('mini-preview');
      const measure = () => [document.documentElement.scrollHeight, document.querySelector('#ctrl-cornerRadius').getBoundingClientRect().top];
      const shown = measure();
      const parent = bar.parentNode;
      const next = bar.nextSibling;
      bar.remove();
      const without = measure();
      parent.insertBefore(bar, next);
      return { shown, without };
    });
    expect(moved.shown).toEqual(moved.without);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });

  test('VIEW-11 the small preview shows the new colour', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    await toColours(page);
    await expect(page.locator('#mini-preview-btn')).toBeVisible();
    const redPixels = () => page.locator('#mini-preview-canvas').evaluate((c) => {
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 120 && d[i + 1] < 70 && d[i + 2] < 70) n++;
      return n;
    });
    expect(await redPixels()).toBe(0);
    await page.locator('.qr-preset-chip[data-code="#991b1b"]').click();
    await toColours(page); // the click may scroll back up to the full preview, where the bar hides
    await expect(page.locator('#mini-preview-btn')).toBeVisible();
    await expect.poll(redPixels).toBeGreaterThan(100);
  });

  test('VIEW-12 a code that cannot be drawn is marked in the small preview', async ({ studio, page }) => {
    await studio.open('?symbology=ean-13');
    await studio.setPayload('12');
    await expect(page.locator('#preview-stage')).toHaveClass(/preview-stale/);
    await toColours(page);
    await expect(page.locator('#mini-preview')).toHaveClass(/mini-preview-stale/);
    await expect(page.locator('#mini-preview-text')).toHaveText('Check what you typed');
    await studio.setPayload('4006381333931');
    await expect(page.locator('#mini-preview')).not.toHaveClass(/mini-preview-stale/);
  });

  test('VIEW-13 pressing the small preview goes back to the full one', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    await toColours(page);
    await page.locator('#mini-preview-btn').click();
    await expect(page.locator('#preview-stage')).toBeInViewport({ ratio: 0.9 });
    await expect(page.locator('#mini-preview-btn')).toBeHidden();
  });

  test('VIEW-14 QR type buttons and colour sets are 44 px high', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    await openStyling(page);
    for (const sel of ['.wiz-tab-btn', '.qr-preset-chip']) {
      const heights = await page.locator(sel).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
      expect(Math.min(...heights), sel).toBeGreaterThanOrEqual(44);
    }
  });

  for (const width of [320, 360, 390, 412, 430, 480, 520, 600]) {
    test(`VIEW-15 both download buttons are whole inside the panel at ${width} px`, async ({ studio, page }) => {
      await page.setViewportSize({ width, height: 760 });
      await studio.open('?symbology=qr-code');
      const panel = await box(page, '.inspector-card');
      for (const id of ['#btn-download-png', '#btn-download-svg']) {
        const b = await page.locator(id).evaluate((e) => ({ right: e.getBoundingClientRect().right, left: e.getBoundingClientRect().left, cut: e.scrollWidth - e.clientWidth }));
        expect(b.left, id).toBeGreaterThanOrEqual(panel.left);
        expect(b.right, id).toBeLessThanOrEqual(panel.right - 8);
        expect(b.cut, `${id}: words cut off`).toBeLessThanOrEqual(0);
      }
    });
  }

  test('VIEW-16 the two buttons above the preview fit on one row and are 44 px high', async ({ studio, page }) => {
    for (const width of [320, 340, 360, 412]) {
      await page.setViewportSize({ width, height: 760 });
      await studio.open('?symbology=qr-code');
      // All three at one moment: measured one by one, a page still settling can move between them.
      const [laser, bg, panel] = await page.evaluate(() => ['#btn-toggle-laser', '#btn-toggle-bg', '.inspector-card'].map((sel) => document.querySelector(sel).getBoundingClientRect().toJSON()));
      expect(Math.abs(laser.top - bg.top), `${width} px: same row`).toBeLessThanOrEqual(1);
      expect(Math.min(laser.height, bg.height)).toBeGreaterThanOrEqual(44);
      expect(bg.right, `${width} px: inside the toolbar's margin`).toBeLessThanOrEqual(panel.right - 12);
    }
  });
});
