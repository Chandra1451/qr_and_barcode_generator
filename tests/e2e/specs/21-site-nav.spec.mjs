// Site menu (UCM-NAV-01, 2026-11-23): the header Menu button opens a category panel on every page.
import { test, expect } from '../support/fixtures.mjs';
import AxeBuilder from '@axe-core/playwright';

const btn = (page) => page.locator('#site-nav-btn');
const panel = (page) => page.locator('#site-nav');
const isOpen = (page) => page.evaluate(() => document.getElementById('site-nav').open);

for (const url of ['/index.html', '/pages/upi-qr-code-generator.html', '/about.html']) {
  test(`NAV-02 ${url}: opens from the button, closes by ✕, Esc and outside click, and hands focus back`, async ({ page }) => {
    await page.goto(url);
    await expect(btn(page)).toHaveAttribute('aria-expanded', 'false');
    await btn(page).click();
    await expect(panel(page)).toBeVisible();
    await expect(btn(page)).toHaveAttribute('aria-expanded', 'true');
    expect(page.url(), 'opening must not jump to the footer').not.toContain('#site-directory');

    await page.locator('#site-nav .site-nav-close').click();
    expect(await isOpen(page)).toBe(false);
    await expect(btn(page)).toBeFocused();
    await expect(btn(page)).toHaveAttribute('aria-expanded', 'false');

    await page.keyboard.press(' ');
    expect(await isOpen(page), 'Space on the focused button opens it').toBe(true);
    await page.keyboard.press('Escape');
    expect(await isOpen(page)).toBe(false);
    await expect(btn(page)).toBeFocused();

    await btn(page).click();
    const box = await panel(page).boundingBox();
    // On phones the panel is full width (no outside area); ✕ and Esc above cover closing there.
    if (box.x > 40) {
      await page.mouse.click(box.x - 20, 200);
      expect(await isOpen(page), 'a click outside the panel closes it').toBe(false);
    } else {
      expect(box.width, 'phone panel covers the screen width').toBeGreaterThanOrEqual(page.viewportSize().width - 1);
    }
  });
}

test('NAV-03 groups: all open on a wide screen; on a phone closed except the group holding the current page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/pages/upi-qr-code-generator.html');
  await btn(page).click();
  const states = () => page.locator('#site-nav details').evaluateAll((ds) => ds.map((d) => [d.querySelector('summary').textContent.trim(), d.open]));
  expect((await states()).every(([, open]) => open)).toBe(true);
  await page.keyboard.press('Escape');

  await page.setViewportSize({ width: 390, height: 844 });
  await btn(page).click();
  const phone = await states();
  expect(phone.filter(([, open]) => open).map(([t]) => t)).toEqual([expect.stringContaining('QR codes')]);
  await expect(page.locator('#site-nav a[aria-current="page"]')).toHaveText('UPI payments');
});

test('NAV-04 a menu link takes you to that page', async ({ page }) => {
  await page.goto('/about.html');
  await btn(page).click();
  const link = page.locator('#site-nav a', { hasText: 'Check digit calculator' });
  await link.click();
  await page.waitForURL(/\/pages\/check-digit-calculator\.html$/);
  await expect(page.locator('h1')).toHaveText('GTIN Check Digit Calculator and Checker');
});

test('NAV-05 without JavaScript the Menu button jumps to the footer directory', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(`${test.info().project.use.baseURL}/pages/ean-13-barcode-generator.html`);
  await page.locator('#site-nav-btn').click();
  await expect(page).toHaveURL(/#site-directory$/);
  await expect(page.locator('#site-directory')).toBeInViewport();
  await ctx.close();
});

for (const theme of ['light', 'dark']) {
  test(`NAV-06 ${theme}: the open menu has no serious accessibility or contrast problems`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('ucm_theme', t), theme);
    await page.goto('/pages/ean-13-barcode-generator.html');
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await btn(page).click();
    await expect(panel(page)).toBeVisible();
    const results = await new AxeBuilder({ page }).include('#site-nav').withTags(['wcag2a', 'wcag2aa']).analyze();
    const serious = results.violations
      .filter((v) => ['serious', 'critical'].includes(v.impact))
      .map((v) => `${v.id}: ${v.help} — ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    expect(serious).toEqual([]);
  });
}

test('NAV-07 studio: opening and closing the menu leaves the studio working', async ({ page, studio }) => {
  await studio.open('?symbology=ean-13');
  const before = await studio.waitForStableRender();
  await btn(page).click();
  await page.keyboard.press('Escape');
  await studio.setPayload('4006381333931');
  await studio.waitForChange(before, { what: 'payload after closing the menu' });
  await studio.expectNoRenderError();
  expect(await studio.decodePreview()).toBe('4006381333931');
});

// UCM-IMP-02 (2026-11-29): on phones the header is one row; theme, accent and the studio link live in the menu.
const PHONE = { width: 390, height: 800 };

for (const url of ['/index.html', '/pages/ean-13-barcode-generator.html', '/contact.html']) {
  test(`NAV-08 ${url}: on a phone the header is one row with a 44 px Menu button`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(url);
    const header = await page.locator('header.v2-header').boundingBox();
    expect(header.height, 'phone header height (two rows were 107-114 px)').toBeLessThanOrEqual(76);
    const menu = await btn(page).boundingBox();
    expect(menu.height).toBeGreaterThanOrEqual(44);
    expect(menu.width).toBeGreaterThanOrEqual(44);
    await expect(page.locator('#theme-toggle-btn')).toBeHidden();
  });
}

test('NAV-09 phone menu: Dark and an accent apply at once, show as chosen, and are remembered after reload', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/pages/upi-qr-code-generator.html');
  await btn(page).click();
  for (const sel of ['[data-site-theme="light"]', '[data-site-theme="dark"]', '[data-site-accent="cobalt"]']) {
    const box = await panel(page).locator(sel).boundingBox();
    // Rounded to 0.01 px: while the menu slides in, a 44 px button can measure 43.999992 (GitHub, 2026-12-28).
    expect(Math.round(box.width * 100) / 100, sel).toBeGreaterThanOrEqual(44);
    expect(Math.round(box.height * 100) / 100, sel).toBeGreaterThanOrEqual(44);
  }
  await panel(page).locator('[data-site-theme="dark"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(panel(page).locator('[data-site-theme="dark"]')).toHaveAttribute('aria-pressed', 'true');
  await panel(page).locator('[data-site-accent="cobalt"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'cobalt');
  await expect(panel(page).locator('[data-site-accent="cobalt"]')).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'cobalt');
  await btn(page).click();
  await expect(panel(page).locator('[data-site-theme="dark"]')).toHaveAttribute('aria-pressed', 'true');
  await panel(page).locator('[data-site-theme="light"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('NAV-10 phone menu: "Open the studio" goes to the studio from a tool page, and stays on the studio page', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/pages/ean-13-barcode-generator.html');
  await btn(page).click();
  await panel(page).locator('.site-nav-studio').click();
  await page.waitForURL(/index\.html#studio$/);
  await page.goto('/index.html');
  await btn(page).click();
  await panel(page).locator('.site-nav-studio').click();
  expect(await isOpen(page)).toBe(false);
  await expect(page.locator('#studio')).toBeInViewport({ ratio: 0.1 });
});

test('NAV-11 desktop: header controls unchanged; the phone-only menu section is hidden', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/about.html');
  await expect(page.locator('#theme-toggle-btn')).toBeVisible();
  await expect(page.locator('.v2-header .accent-dot').first()).toBeVisible();
  await btn(page).click();
  await expect(panel(page).locator('.site-nav-phone')).toBeHidden();
});
