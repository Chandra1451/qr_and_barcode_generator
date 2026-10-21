// LAYOUT — nothing slides under the sticky top bar (owner report 2026-10-12; breakdown in
// projects/universalcodemaker/30_design/sticky-header-overlap.md). Every page at desktop, tablet and phone widths.

import { test, expect } from '../support/fixtures.mjs';
import { ALL_PAGES } from '../support/catalog.mjs';

const WIDTHS = [{ width: 1366, height: 900 }, { width: 1024, height: 800 }, { width: 375, height: 812 }];

/** Measures, in the page: the sticky top bar's height, other sticky boxes, and where in-page link targets land. */
async function measure(page) {
  return page.evaluate(async () => {
    const frame = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    await document.fonts.ready;
    const header = [...document.querySelectorAll('.v2-header, .app-header, header')]
      .find((h) => ['sticky', 'fixed'].includes(getComputedStyle(h).position));
    const headerH = header ? header.getBoundingClientRect().height : 0;

    const sticky = [];
    window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2);
    await frame();
    for (const el of document.querySelectorAll('body *')) {
      if (el === header || header?.contains(el) || getComputedStyle(el).position !== 'sticky') continue;
      if (el.offsetParent === null) continue;
      sticky.push({ el: `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}`, top: parseFloat(getComputedStyle(el).top) });
    }

    const anchors = [];
    const ids = [...new Set([...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)).filter(Boolean))];
    for (const id of ids) {
      const t = document.getElementById(id);
      if (!t || t.offsetParent === null) continue;
      t.scrollIntoView({ block: 'start', behavior: 'instant' });
      await frame();
      const atBottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      if (!atBottom) anchors.push({ id, top: Math.round(t.getBoundingClientRect().top) });
    }
    window.scrollTo(0, 0);
    return { headerH: Math.round(headerH), sticky, anchors };
  });
}

// Short screens, e.g. 1366×768 and 1536×864 laptops at 125% zoom (browser bars taken off), and 1366×900.
const SHORT = [{ width: 1093, height: 520 }, { width: 1229, height: 600 }, { width: 1366, height: 900 }];

// LAYOUT-FIT-01: a pinned box never runs off the bottom of the screen (owner report 2026-10-12: docs sidebar
// cut off at 125% zoom; the studio panel hid its download buttons). Long boxes scroll inside instead.
for (const p of ALL_PAGES) {
  test(`LAYOUT-FIT-01 ${p}: pinned boxes fit the screen on short laptops`, async ({ page }) => {
    await page.goto(`/${p}`);
    for (const size of SHORT) {
      await page.setViewportSize(size);
      await page.waitForTimeout(150);
      const boxes = await page.evaluate(async () => {
        await document.fonts.ready;
        const header = document.querySelector('.v2-header');
        const out = [];
        for (const el of document.querySelectorAll('body *')) {
          if (el === header || header?.contains(el) || el.offsetParent === null) continue;
          const cs = getComputedStyle(el);
          if (cs.position !== 'sticky') continue;
          out.push({ el: `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}`, bottomWhenPinned: Math.round(parseFloat(cs.top) + el.offsetHeight), screen: innerHeight });
        }
        return out;
      });
      for (const b of boxes) {
        expect(b.bottomWhenPinned, `${size.width}×${size.height}: ${b.el} runs ${b.bottomWhenPinned - b.screen}px off the bottom of the screen when pinned`).toBeLessThanOrEqual(b.screen + 1);
      }
    }
  });
}

test('LAYOUT-FLOW-01 homepage keeps input, preview and advanced controls in task order', async ({ page }) => {
  for (const width of [320, 375, 390, 412]) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/index.html');
    await expect(page.locator('#preview-visible-status')).toHaveAttribute('data-state', 'ready');

    const layout = await page.evaluate(() => {
      const top = (selector) => Math.round(document.querySelector(selector).getBoundingClientRect().top + scrollY);
      const facts = document.querySelector('.v2-spec-disclosure');
      const styling = document.querySelector('#styling-accordion');
      return {
        input: top('.control-deck'),
        preview: top('.inspector-card'),
        advanced: top('.advanced-deck'),
        studio: top('#studio'),
        overflow: document.documentElement.scrollWidth - innerWidth,
        factsOpen: facts.open,
        factCount: facts.querySelectorAll('.v2-spec-cell').length,
        stylingOpen: styling.classList.contains('open'),
        stylingExpanded: styling.querySelector('.accordion-toggle').getAttribute('aria-expanded'),
        advancedParent: document.querySelector('#advanced-controls-subtree').parentElement.id,
      };
    });

    expect(layout.input, `${width}px: required inputs should come first`).toBeLessThan(layout.preview);
    expect(layout.preview, `${width}px: preview should come before advanced controls`).toBeLessThan(layout.advanced);
    expect(layout.studio, `${width}px: studio starts too far below the task introduction`).toBeLessThanOrEqual(700);
    expect(layout.overflow, `${width}px: page has horizontal overflow`).toBeLessThanOrEqual(1);
    expect(layout.factsOpen).toBe(false);
    expect(layout.factCount).toBe(6);
    expect(layout.stylingOpen).toBe(false);
    expect(layout.stylingExpanded).toBe('false');
    expect(layout.advancedParent).toBe('advanced-controls-mount');
  }

  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/index.html');
  await expect(page.locator('.v2-spec-disclosure')).toHaveAttribute('open', '');
  await expect(page.locator('#styling-accordion')).toHaveClass(/open/);
  await expect(page.locator('#styling-accordion .accordion-toggle')).toHaveAttribute('aria-expanded', 'true');
});

test('LAYOUT-CONTROLS-01 homepage studio uses square task controls but keeps circular indicators', async ({ page }) => {
  await page.goto('/index.html');

  const geometry = await page.evaluate(() => {
    const controls = [...document.querySelectorAll([
      '.v2-hero .btn',
      '.v2-hero .v2-quick-btn',
      '.v2-workbench button',
      '.v2-workbench select',
      '.v2-workbench textarea',
      '.v2-workbench input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])',
      '.v2-workbench .color-input-box',
    ].join(','))]
      .filter((el) => getComputedStyle(el).display !== 'none')
      .map((el) => ({ selector: `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}`, radius: getComputedStyle(el).borderTopLeftRadius }));

    return {
      controls,
      accentRadius: getComputedStyle(document.querySelector('.accent-dot')).borderTopLeftRadius,
      toggleRadius: getComputedStyle(document.querySelector('.tactile-toggle-slider')).borderTopLeftRadius,
    };
  });

  expect(geometry.controls.length).toBeGreaterThan(10);
  for (const control of geometry.controls) expect(control.radius, `${control.selector} should be square`).toBe('0px');
  expect(geometry.accentRadius).not.toBe('0px');
  expect(geometry.toggleRadius).not.toBe('0px');

  await page.setViewportSize({ width: 375, height: 812 });
  await page.reload();
  const phoneRadii = await page.locator('.v2-hero .btn, .v2-hero .v2-quick-btn, .v2-workbench button, .v2-workbench select, .v2-workbench textarea, .v2-workbench input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]), .v2-workbench .color-input-box')
    .evaluateAll((elements) => elements
      .filter((el) => getComputedStyle(el).display !== 'none')
      .map((el) => getComputedStyle(el).borderTopLeftRadius));
  for (const radius of phoneRadii) expect(radius, 'phone task controls should be square').toBe('0px');
});

for (const p of ALL_PAGES) {
  test(`LAYOUT-STICKY-01 / LAYOUT-ANCHOR-01 ${p}: sticky boxes and link targets stay below the top bar`, async ({ page }) => {
    await page.goto(`/${p}`);
    for (const size of WIDTHS) {
      await page.setViewportSize(size);
      await page.waitForTimeout(150);
      const m = await measure(page);
      for (const s of m.sticky) {
        expect(s.top, `${size.width}px: ${s.el} sticks at ${s.top}px, under the ${m.headerH}px top bar`).toBeGreaterThanOrEqual(m.headerH - 1);
      }
      for (const a of m.anchors) {
        expect(a.top, `${size.width}px: #${a.id} lands at ${a.top}px, under the ${m.headerH}px top bar`).toBeGreaterThanOrEqual(m.headerH - 1);
      }
    }
  });
}
