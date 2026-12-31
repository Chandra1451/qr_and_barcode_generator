// UCM-GUIDE-LINK-01 and UCM-NAV-03 (2026-12-30): a guide button for each code type, and a search box in the menu.
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../support/fixtures.mjs';

const VERSION = async (page) => (await page.locator('script[src*="core/site-nav.js"]').getAttribute('src'));
const openMenu = async (page) => { await page.locator('#site-nav-btn').click(); await expect(page.locator('#site-nav')).toBeVisible(); };
const shown = (page) => page.locator('#site-nav li a').evaluateAll((links) => links.filter((a) => a.checkVisibility()).map((a) => a.textContent));

test('GUIDE-01 every code type has a guide button to a real place on its own page, except a plain website QR code', async ({ studio, page }) => {
  await studio.open('?symbology=ean-13');
  const codes = await page.locator('#symbology-select option').evaluateAll((o) => o.map((x) => x.value));
  const types = await page.evaluate(() => [...document.querySelectorAll('#qr-wizard-nav [data-wizard]')].map((b) => b.dataset.wizard));
  expect(codes.length).toBe(11);
  expect(types.length).toBe(13);
  const goes = [];
  for (const id of codes.filter((c) => c !== 'qr-code')) {
    await page.locator('#symbology-select').selectOption(id);
    const link = page.locator('#code-guide');
    await expect(link, id).toBeVisible();
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAccessibleName(/^Read the .+ guide Opens in a new tab$/);
    goes.push([id, await link.locator('.guide-name').textContent(), await link.getAttribute('href')]);
  }
  await page.locator('#symbology-select').selectOption('qr-code');
  await expect(page.locator('#code-guide')).toBeHidden();
  await expect(page.locator('#qr-guide'), 'website link').toBeHidden();
  for (const type of types.filter((t) => t !== 'url')) {
    await page.locator(`#qr-wizard-nav [data-wizard="${type}"]`).click();
    const link = page.locator('#qr-guide');
    await expect(link, type).toBeVisible();
    goes.push([type, await link.locator('.guide-name').textContent(), await link.getAttribute('href')]);
  }
  await page.locator('#qr-wizard-nav [data-wizard="url"]').click();
  await expect(page.locator('#qr-guide')).toBeHidden();
  expect(new Set(goes.map((g) => g[2])).size, 'each has its own page').toBe(goes.length);
  expect(goes.find((g) => g[0] === 'isbn')[1]).toBe('Read the ISBN guide');
  expect(goes.find((g) => g[0] === 'wifi')[1]).toBe('Read the Wi-Fi QR guide');
  for (const [id, , href] of goes) {
    const [file, hash] = href.split('#');
    const html = await (await page.request.get(`/${file}`)).text();
    expect(html, `${id}: ${file}`).toContain('<h1');
    if (hash) expect(html, `${id}: #${hash}`).toContain(`id="${hash}"`);
    // A page that starts with a tool must open at the guide below it.
    expect(Boolean(hash), `${id}: opens at the guide`).toBe(/data-(bc|qr|upi)-onpage/.test(html) || html.includes('id="upi-onpage"'));
  }
});

test('GUIDE-02 the guide opens in a new tab at the guide, and the studio keeps the code', async ({ studio, page }) => {
  await studio.open('?symbology=isbn');
  await studio.setPayload('9780306406157');
  const [guide] = await Promise.all([page.waitForEvent('popup'), page.locator('#code-guide').click()]);
  await guide.waitForLoadState();
  await expect(guide.locator('#guide-title')).toBeInViewport();
  const [title, header] = await Promise.all([guide.locator('#guide-title').boundingBox(), guide.locator('header.v2-header').boundingBox()]);
  expect(title.y, 'not under the fixed header').toBeGreaterThanOrEqual(header.y + header.height);
  await expect(page.locator('#payload-input')).toHaveValue('9780306406157');
});

test('NAV-20 the menu search finds pages by name and by related words', async ({ page }) => {
  await page.goto('/about.html');
  await openMenu(page);
  const box = page.locator('#site-nav-find');
  const all = await page.locator('#site-nav li').count();
  for (const [typed, first] of [
    ['book', 'ISBN (books)'], ['wifi', 'Wi-Fi'], ['WI-FI password', 'Wi-Fi'], ['ean13', 'EAN-13'], ['datamatrix', 'Data Matrix'],
    ['medicine', 'GS1 Data Matrix'], ['excel', 'Bulk barcodes from a list'], ['expire', 'Static and dynamic QR codes'], ['  paytm ', 'UPI payments'],
  ]) {
    await box.fill(typed);
    expect((await shown(page))[0], typed).toBe(first);
  }
  await box.fill('amazon');
  expect(await shown(page)).toEqual(['Amazon FBA (FNSKU labels)', 'Barcodes for selling on Amazon']);
  await expect(page.locator('#site-nav-found')).toHaveText('2 matches');
  await box.fill('zzqx');
  expect(await shown(page)).toEqual([]);
  await expect(page.locator('#site-nav-found')).toContainText('Nothing found');
  await box.fill('');
  await expect(page.locator('#site-nav-found')).toBeEmpty();
  expect(await page.locator('#site-nav li:not([hidden])').count()).toBe(all);
});

test('NAV-21 Enter opens the first match; Esc empties the box first and then closes; a reopened menu is whole again', async ({ page }) => {
  await page.goto('/pages/ean-13-barcode-generator.html');
  await openMenu(page);
  const box = page.locator('#site-nav-find');
  await box.fill('shopify');
  await box.press('Escape');
  await expect(box).toHaveValue('');
  await expect(page.locator('#site-nav')).toBeVisible();
  await box.press('Escape');
  await expect(page.locator('#site-nav')).toBeHidden();
  await openMenu(page);
  await box.fill('shopify');
  await page.locator('.site-nav-close').click();
  await openMenu(page);
  await expect(box).toHaveValue('');
  expect(await page.locator('#site-nav li[hidden]').count()).toBe(0);
  await box.press('Enter');
  await expect(page.locator('#site-nav'), 'Enter in an empty box does nothing').toBeVisible();
  await box.fill('isbn');
  await box.press('Enter');
  await page.waitForURL(/isbn-book-barcode-generator\.html$/);
});

test('NAV-22 related words are given for real menu pages only, and nothing typed is sent', async ({ page }) => {
  await page.goto('/index.html');
  const unknown = await page.evaluate(async (src) => {
    const { ALSO } = await import(new URL(src, location.href).href);
    const links = [...document.querySelectorAll('#site-nav li a')].map((a) => a.getAttribute('href'));
    return Object.keys(ALSO).filter((k) => !links.includes(k));
  }, await VERSION(page));
  expect(unknown).toEqual([]);
  await openMenu(page);
  const sent = [];
  page.on('request', (r) => { if (/qzword/.test(r.url() + (r.postData() || ''))) sent.push(r.url()); });
  await page.locator('#site-nav-find').pressSequentially('qzword');
  await page.waitForTimeout(500);
  expect(sent).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain('qzword');
});

for (const theme of ['light', 'dark']) {
  test(`NAV-23 ${theme}: search and guide button fit narrow screens and have no serious accessibility problems`, async ({ studio, page }) => {
    await page.addInitScript((t) => localStorage.setItem('ucm_theme', t), theme);
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 800 });
      await studio.open('?symbology=gs1-data-matrix');
      const fits = await page.locator('#code-guide').evaluate((a) => { const r = a.getBoundingClientRect(); return [r.left >= 0 && r.right <= innerWidth, r.height]; });
      expect(fits[0], `${width} px`).toBe(true);
      expect(fits[1], 'easy to tap').toBeGreaterThanOrEqual(40);
      await openMenu(page);
      await page.locator('#site-nav-find').fill('amazon');
      expect(await shown(page), 'closed groups open for a match').toHaveLength(2);
      expect(await page.locator('.site-nav-inner').evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
    }
    const menu = await new AxeBuilder({ page }).include('#site-nav').withTags(['wcag2a', 'wcag2aa']).analyze();
    await page.locator('.site-nav-close').click();
    const link = await new AxeBuilder({ page }).include('#code-guide').withTags(['wcag2a', 'wcag2aa']).analyze();
    const serious = [...menu.violations, ...link.violations].filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id}: ${v.nodes[0].target}`);
    expect(serious).toEqual([]);
  });
}
