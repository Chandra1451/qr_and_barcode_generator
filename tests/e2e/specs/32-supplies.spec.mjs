// UCM-AFF-01 release 1 (2026-12-16): printing supplies guide page and the "Printing these?" box on barcode pages.
// Owner rules tested here: every Amazon link carries our tag and rel="sponsored", says it opens the US store,
// sits next to a disclosure, and QR pages have no Amazon links.
// Plan: projects/universalcodemaker/30_design/fix-01-and-affiliate-plan-2026-12-13.md (part 2)
import { test, expect } from '../support/fixtures.mjs';
import { ALL_PAGES } from '../support/catalog.mjs';
import { PAGE_SUPPLIES, GUIDE_SECTIONS, AMAZON_TAG, STORE, DISCLOSURE } from '../../../js/core/supplies-data.js';

const GUIDE = '/pages/barcode-printing-supplies.html';
// Links into an Amazon store (not Seller Central help pages or our own Amazon guide).
const STORE_LINKS = 'a[href^="https://www.amazon."], a[href^="https://amazon."]';
const amazonLinks = (page) => page.locator(STORE_LINKS);

async function checkAmazonLinks(page, where) {
  const links = await amazonLinks(page).evaluateAll((els) => els.map((a) => ({ href: a.href, rel: a.rel, target: a.target })));
  for (const l of links) {
    const u = new URL(l.href);
    expect(u.hostname, `${where}: ${l.href}`).toBe(STORE.host);
    expect(u.pathname, `${where}: search links only`).toBe('/s');
    expect(u.searchParams.get('tag'), `${where}: tag on ${l.href}`).toBe(AMAZON_TAG);
    expect(u.searchParams.get('k'), `${where}: search words`).toBeTruthy();
    for (const r of ['sponsored', 'noopener', 'noreferrer']) expect(l.rel.split(/\s+/), `${where}: rel on ${l.href}`).toContain(r);
    expect(l.target, where).toBe('_blank');
  }
  return links.length;
}

test('SUP-01 each barcode page shows the supplies box after Before you print, with tagged US-store links and the disclosure', async ({ page }) => {
  for (const [slug, pick] of Object.entries(PAGE_SUPPLIES)) {
    await page.goto(`/pages/${slug}.html`);
    const box = page.locator('aside.supplies-box');
    await expect(box, slug).toHaveCount(1);
    await expect(box.locator('h2'), slug).toHaveText('Printing these?');
    await expect(box, slug).toContainText(`Search on ${STORE.name}:`);
    await expect(box.locator('.supplies-disclosure'), slug).toHaveText(DISCLOSURE);
    await expect(box.locator(STORE_LINKS), slug).toHaveCount(pick.items.length);
    await expect(box.locator('a', { hasText: 'What to print and scan barcodes with' }), slug)
      .toHaveAttribute('href', `./barcode-printing-supplies.html#${GUIDE_SECTIONS[pick.section]}`);
    // Next to the print step: straight after the "Before you print" section, never inside a tool.
    const order = await page.evaluate(() => {
      const b = document.querySelector('aside.supplies-box');
      const prev = b.previousElementSibling;
      return { afterPrint: !!prev && prev.classList.contains('page-before-print'), inForm: !!b.closest('form, .bc-onpage, .qrp-onpage, .cd-tool') };
    });
    expect(order, slug).toEqual({ afterPrint: true, inForm: false });
    // Every Amazon link on the page is in the box (the old bottom line is gone).
    expect(await checkAmazonLinks(page, slug), slug).toBe(pick.items.length);
  }
});

test('SUP-02 QR pages have no Amazon links and no supplies box (owner decision 2026-11-16)', async ({ page }) => {
  const qrPages = ALL_PAGES.filter((p) => p.startsWith('pages/') && p.includes('qr'));
  expect(qrPages.length).toBeGreaterThan(10);
  for (const p of qrPages) {
    await page.goto(`/${p}`);
    await expect(amazonLinks(page), p).toHaveCount(0);
    await expect(page.locator('.supplies-box'), p).toHaveCount(0);
  }
});

test('SUP-03 every page with Amazon links names the US store and says we earn from qualifying purchases', async ({ request }) => {
  let pagesWithLinks = 0;
  for (const p of ALL_PAGES) {
    const html = await (await request.get(`/${p}`)).text();
    const links = [...html.matchAll(/<a\b[^>]*href="(https?:\/\/(?:www\.)?amazon\.[a-z.]+\/[^"]*)"[^>]*>/gi)];
    if (!links.length) continue;
    pagesWithLinks++;
    expect(html, `${p}: store named`).toContain(`Search on ${STORE.name}:`);
    expect(html, `${p}: disclosure`).toContain('earns from qualifying purchases');
    for (const [tag] of links) expect(tag, `${p}: rel sponsored`).toMatch(/rel="[^"]*\bsponsored\b/);
  }
  // 13 barcode pages, the guide and the home page.
  expect(pagesWithLinks).toBe(Object.keys(PAGE_SUPPLIES).length + 2);
});

test('SUP-04 the guide page: disclosure first, three sections with presets and searches, sources, and a footer link on every page', async ({ page, request }) => {
  await page.goto(GUIDE);
  await expect(page.locator('h1')).toHaveText('What to print and scan barcodes with');
  const ids = await page.locator('section.article-section').evaluateAll((s) => s.map((e) => e.id));
  expect(ids.slice(0, 4)).toEqual(['about-these-links', ...Object.values(GUIDE_SECTIONS)]);
  await expect(page.locator('#about-these-links')).toContainText('earns from qualifying purchases');
  await expect(page.locator('#about-these-links')).toContainText('Prices, delivery and stock are for the US store');
  for (const id of Object.values(GUIDE_SECTIONS)) {
    await expect(page.locator(`#${id} .supplies-links`), id).toContainText(`Search on ${STORE.name}:`);
  }
  await expect(page.locator('#label-sheets a', { hasText: 'label maker' })).toHaveAttribute('href', '../index.html?label=open&preset=avery-5160');
  await expect(page.locator('#thermal-labels a', { hasText: 'label maker' })).toHaveAttribute('href', '../index.html?label=open&preset=retail-225-125');
  expect(await checkAmazonLinks(page, 'guide')).toBe(8);
  for (const host of ['www.avery.com', 'sellercentral.amazon.com', 'www.zebra.com', 'www.datalogic.com']) {
    await expect(page.locator(`a[href*="${host}"]`).first(), host).toBeAttached();
  }
  for (const p of ALL_PAGES) {
    const html = await (await request.get(`/${p}`)).text();
    expect(html, `${p}: footer link`).toMatch(/<a href="(?:\.\.\/|\/)?pages\/barcode-printing-supplies\.html">Printing supplies<\/a>/);
  }
});

test('SUP-05 the supplies box does not cover any control', async ({ page }) => {
  for (const slug of ['ean-13-barcode-generator', 'amazon-fba-fnsku-barcode-generator', 'data-matrix-generator']) {
    await page.goto(`/pages/${slug}.html`);
    const overlaps = await page.evaluate(() => {
      const r = document.querySelector('aside.supplies-box').getBoundingClientRect();
      const hit = (b) => !(b.right <= r.left || b.left >= r.right || b.bottom <= r.top || b.top >= r.bottom);
      return [...document.querySelectorAll('button, input, select, textarea')]
        .filter((el) => !el.closest('aside.supplies-box') && el.getBoundingClientRect().width > 0 && hit(el.getBoundingClientRect()))
        .map((el) => el.id || el.className || el.tagName);
    });
    expect(overlaps, slug).toEqual([]);
  }
});
