// STATIC CHECKS — no browser. Fast guards against the classic drift bugs:
// inconsistent generator controls, 0-treated-as-default, broken deep links,
// mixed asset versions, dead internal links and sitemap drift.

import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import JSZip from 'jszip';
import { execFileSync } from 'node:child_process';
import {
  GENERATORS, BARCODE_GENERATORS, WIZARDS, SYMBOLOGY_ALIASES, ALL_PAGES, LANDING_PAGES, ROOT_PAGES,
  SITE_ROOT, E2E_ROOT, readSiteFile, labelPresetIds,
} from '../support/catalog.mjs';

const allowlist = JSON.parse(fs.readFileSync(path.join(E2E_ROOT, 'consistency-allowlist.json'), 'utf8'));
const allowed = (key) => allowlist.allowed.some((a) => a.key === key);

test('BUILD-01 served asset stamp matches this checkout or the expected release', async ({ request }) => {
  const response = await request.get(`/index.html?build-stamp-check=${Date.now()}`);
  expect(response.ok(), `index returned ${response.status()}`).toBe(true);
  const servedMatch = (await response.text()).match(/js\/bundles\/studio\.js\?v=([\w.-]+)/);
  const checkoutMatch = readSiteFile('index.html').match(/js\/bundles\/studio\.js\?v=([\w.-]+)/);
  const expected = process.env.UCM_EXPECTED_ASSET_VERSION || checkoutMatch?.[1];
  expect(servedMatch?.[1], 'served index is missing the studio asset stamp').toBeTruthy();
  expect(servedMatch?.[1], 'the server is serving a different checkout/release').toBe(expected);
});

test('TRACE-01 every feature has draft acceptance checks that point to existing test IDs', () => {
  const matrix = JSON.parse(fs.readFileSync(path.join(SITE_ROOT, 'tests', 'traceability.json'), 'utf8'));
  const expectedFeatures = [
    'avery-sheet-per-label', 'barcode-formats', 'barcode-styling', 'batch', 'deep-links',
    'export', 'guard-bars', 'history', 'label-maker', 'print-size', 'qr-styling', 'qr-types', 'scanner',
  ];
  expect(matrix.features.map((feature) => feature.feature).sort()).toEqual(expectedFeatures.sort());

  const testSources = fs.readdirSync(path.join(E2E_ROOT, 'specs'))
    .filter((name) => name.endsWith('.mjs'))
    .map((name) => fs.readFileSync(path.join(E2E_ROOT, 'specs', name), 'utf8'))
    .join('\n');
  const missingTestIds = [];
  for (const feature of matrix.features) {
    expect(feature.spec).toBe(`20_features/${feature.feature}.md`);
    expect(feature.approval).toContain('draft');
    expect(feature.acceptanceChecks.length, `${feature.feature} has no acceptance checks`).toBeGreaterThan(0);
    for (const check of feature.acceptanceChecks) {
      expect(check.given, `${check.id} has no Given condition`).toBeTruthy();
      expect(check.when, `${check.id} has no When action`).toBeTruthy();
      expect(check.then, `${check.id} has no Then outcome`).toBeTruthy();
      expect(check.testIds.length, `${check.id} has no test IDs`).toBeGreaterThan(0);
      for (const id of check.testIds) {
        const escaped = id.replace(/[.*+?^\\${}()|[\\]\\\\]/g, '\\\\$&');
        if (!new RegExp(`\\b${escaped}\\b`).test(testSources)) missingTestIds.push(`${check.id}: ${id}`);
      }
    }
  }
  expect(missingTestIds, 'acceptance checks point to missing test IDs').toEqual([]);
});

// UCM-IMP-01 (2026-11-29): each format names its own standard (sources:
// projects/universalcodemaker/80_growth/sources/format-standards.md); no "GS1" label on non-GS1 formats.
test.describe('STATIC-FACTS · formats and site metadata state checked facts', () => {
  const STANDARDS = {
    'qr-code': 'ISO/IEC 18004', 'data-matrix': 'ISO/IEC 16022', 'gs1-data-matrix': 'GS1 General Specifications (Data Matrix: ISO/IEC 16022)', aztec: 'ISO/IEC 24778', pdf417: 'ISO/IEC 15438',
    'code-128': 'ISO/IEC 15417', 'code-39': 'ISO/IEC 16388', 'itf-14': 'GS1 General Specifications (ITF: ISO/IEC 16390)',
    'ean-13': 'GS1 General Specifications', 'upc-a': 'GS1 General Specifications', isbn: 'ISBN: ISO 2108; drawn as EAN-13 (GS1)',
  };
  test('STATIC-FACTS-01 every format names its own checked standard', () => {
    expect(Object.fromEntries(GENERATORS.map((g) => [g.id, g.specStandards]))).toEqual(STANDARDS);
  });

  test('STATIC-FACTS-02 no unchecked format claims, grades or banned counts in site copy', () => {
    const banned = [/GS1 Standard</, /Grade [ABD]\b/, /50\+/, /world standard/i, /military logistics/i, /car registration/i, /Precision Optical/, /Obsidian Laser/, /ubiquitous/i, /high velocity/i, /Comprehensive technical documentation/i, /MIL-STD-129/];
    // Generator files live in js/generators/<category>/<id>.js.
    const files = ['index.html', 'site.webmanifest', 'llms.txt', 'llms-full.txt', 'js/v2-studio.js',
      ...GENERATORS.map((g) => `js/generators/${g.category}/${g.id}.js`)];
    const hits = [];
    for (const f of files) {
      const text = readSiteFile(f);
      for (const re of banned) if (re.test(text)) hits.push(`${f}: ${re}`);
    }
    expect(hits).toEqual([]);
  });
});

test.describe('STATIC-REG · generator registry schema', () => {
  test('STATIC-REG-01 generator ids are unique and categories are known', () => {
    const ids = GENERATORS.map((g) => g.id);
    expect(new Set(ids).size, `duplicate ids in ${ids}`).toBe(ids.length);
    for (const g of GENERATORS) expect(['2d', 'retail', 'logistics', 'postal']).toContain(g.category);
  });

  for (const g of GENERATORS) {
    test(`STATIC-REG-02 ${g.id}: default payload passes its own validation`, () => {
      expect(g.defaultPayload, 'defaultPayload missing').toBeTruthy();
      if (g.regex) expect(g.regex.test(g.defaultPayload), `default "${g.defaultPayload}" fails ${g.regex}`).toBe(true);
    });

    test(`STATIC-REG-03 ${g.id}: every control is well-formed`, () => {
      const seen = new Set();
      for (const c of g.controls) {
        expect(c.id, 'control id').toBeTruthy();
        expect(seen.has(c.id), `duplicate control ${c.id}`).toBe(false);
        seen.add(c.id);
        expect(c.label, `${c.id} label`).toBeTruthy();
        if (c.type === 'slider') {
          expect(Number.isFinite(c.min) && Number.isFinite(c.max), `${c.id} min/max`).toBe(true);
          expect(c.min).toBeLessThan(c.max);
          expect(c.default, `${c.id} default within range`).toBeGreaterThanOrEqual(c.min);
          expect(c.default, `${c.id} default within range`).toBeLessThanOrEqual(c.max);
        }
        if (c.type === 'select') {
          expect(c.options?.length, `${c.id} options`).toBeGreaterThan(0);
          expect(c.options.map((o) => o.value), `${c.id} default is an option`).toContain(c.default);
        }
      }
    });
  }
});

test.describe('STATIC-CONS · controls are consistent across generators', () => {
  // Reference = the most common definition of that control; outliers get flagged
  // unless allow-listed.
  const reference = (id) => {
    const defs = BARCODE_GENERATORS.map((g) => g.controls.find((c) => c.id === id)).filter(Boolean);
    const key = (c) => JSON.stringify([c.label, c.min, c.max, c.default, c.unit]);
    const counts = new Map();
    defs.forEach((c) => counts.set(key(c), (counts.get(key(c)) || 0) + 1));
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
    return top ? defs.find((c) => key(c) === top[0]) : undefined;
  };

  for (const controlId of ['padding', 'scale', 'height', 'includetext']) {
    test(`STATIC-CONS-01 "${controlId}" has the same label, range and default everywhere`, () => {
      const ref = reference(controlId);
      test.skip(!ref, `no generator defines ${controlId}`);
      const problems = [];
      for (const g of BARCODE_GENERATORS) {
        const c = g.controls.find((x) => x.id === controlId);
        if (!c) continue;
        for (const prop of ['label', 'min', 'max', 'default', 'unit']) {
          const key = `${g.id}.${controlId}.${prop}`;
          if (c[prop] !== ref[prop] && !allowed(key)) problems.push(`${key} = ${JSON.stringify(c[prop])} (reference ${JSON.stringify(ref[prop])})`);
        }
      }
      expect(problems, 'Differences must be fixed or listed with a reason in consistency-allowlist.json').toEqual([]);
    });
  }

  test('STATIC-CONS-02 every barcode generator offers quiet-zone padding and scale', () => {
    const missing = [];
    for (const g of BARCODE_GENERATORS) {
      for (const id of ['padding', 'scale']) {
        if (!g.controls.some((c) => c.id === id) && !allowed(`${g.id}.${id}.missing`)) missing.push(`${g.id} has no "${id}"`);
      }
    }
    expect(missing).toEqual([]);
  });

  test('STATIC-CONS-03 every 1D generator offers height and human-readable text controls', () => {
    const missing = [];
    for (const g of BARCODE_GENERATORS.filter((x) => x.category !== '2d')) {
      for (const id of ['height', 'includetext']) {
        if (!g.controls.some((c) => c.id === id) && !allowed(`${g.id}.${id}.missing`)) missing.push(`${g.id} has no "${id}"`);
      }
    }
    expect(missing).toEqual([]);
  });

  test('STATIC-CONS-04 no plugin turns a legitimate 0 into the default (`options.x || default`)', () => {
    // A slider whose minimum is 0 must never be read with `||`, because 0 is falsy.
    // Example bug: `paddingwidth: options.padding || 10` makes "padding 0" draw 10.
    const offenders = [];
    for (const g of GENERATORS) {
      const file = fs.readdirSync(path.join(SITE_ROOT, 'js/generators'), { recursive: true })
        .map((f) => path.join(SITE_ROOT, 'js/generators', String(f)))
        .find((f) => f.endsWith('.js') && fs.readFileSync(f, 'utf8').includes(`id: "${g.id}"`));
      if (!file) continue;
      const src = fs.readFileSync(file, 'utf8');
      for (const c of g.controls.filter((x) => x.type === 'slider' && x.min <= 0)) {
        const re = new RegExp(`options\\.${c.id}\\s*\\|\\|`, 'g');
        if (re.test(src)) offenders.push(`${path.relative(SITE_ROOT, file)}: options.${c.id} || … (slider min is ${c.min})`);
      }
    }
    expect(offenders).toEqual([]);
  });
});

test.describe('STATIC-WIZ · QR wizards', () => {
  test('STATIC-WIZ-01 wizard tabs are text only: no icon map and no emoji fallback (UCM-REVIEW-03 batch B)', () => {
    // Owner approved text-only QR type tabs on 2026-11-30 (earlier rule: a vector icon per tab).
    const src = readSiteFile('js/v2-studio.js').replace(/\r\n/g, '\n');
    expect(src, 'wizardSvgMap is gone').not.toMatch(/const wizardSvgMap = \{/);
    expect(src, 'the tab renders only the wizard name').toContain('data-wizard="${wiz.id}">\n        <span>${wiz.name}</span>');
    expect(src, 'no emoji fallback in the tab').not.toMatch(/<span>\$\{wiz\.icon\}<\/span>/);
  });

  for (const w of WIZARDS) {
    test(`STATIC-WIZ-02 ${w.id}: default values compile to a non-empty payload`, () => {
      const values = Object.fromEntries(w.fields.map((f) => [f.id, f.type === 'checkbox' ? Boolean(f.default) : f.default ?? '']));
      const out = w.compile(values);
      expect(typeof out).toBe('string');
      expect(out.length).toBeGreaterThan(0);
    });
  }
});

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------

const htmlOf = Object.fromEntries(ALL_PAGES.map((p) => [p, readSiteFile(p)]));

test.describe('STATIC-CLAIM - public copy stays within verified product claims', () => {
  test('STATIC-CLAIM-01 published and canonical copy avoids unsafe targeting and absolute promises', () => {
    const sources = {
      ...htmlOf,
      'llms.txt': readSiteFile('llms.txt'),
      'llms-full.txt': readSiteFile('llms-full.txt'),
      'tools/generate-seo-pages.js': readSiteFile('tools/generate-seo-pages.js'),
      'js/generators/2d/pdf417.js': readSiteFile('js/generators/2d/pdf417.js'),
    };
    const forbidden = [
      ['identity-document targeting', /AAMVA|driver licen[cs]e/i],
      // Titles are what searchers see; ID wording there targets identity documents (UCM-QUAL-04, 2026-11-19).
      ['identity-document title', /<title>[^<]*(?:\bID\b|identity|licen[cs]e|badge)[^<]*<\/title>|metaTitle: '[^']*(?:\bID\b|identity|licen[cs]e|badge)/i],
      ['permanence promise', /100%\s+free(?:\s+forever)?|free forever|permanent\s+free|functions\s+permanently|never\s+expire/i],
      ['scan-success guarantee', /without read failures/i],
      ['legal-requirement claim', /legally required/i],
      ['ownership guarantee', /you own full rights/i],
      ['tracking absolute', /zero(?:\s|-)+(?:server\s+)?tracking/i],
      ['privacy absolute', /100%\s+(?:client-side|in-browser|locally|local|private|inside)|complete client-side privacy|total privacy/i],
      // WebAssembly is used only by the scanner (zxing-wasm); generators are plain JavaScript (found 2026-11-16).
      ['false WebAssembly generation claim', /(?:generat|render|execut)\w*[^.<\n]{0,80}WebAssembly|WebAssembly\/JS execution/i],
      ['secret-in-QR advice', /recovery (?:phrase|backup) (?:phrase )?backups?|recovery backup phrases|seed phrase backups?/i],
      ['review-gating wording', /5-star (?:review|link|qr)/i],
      // Upload/storage absolutes (UCM-QUAL-03, 2026-11-19): recent codes are kept in local storage and the site runs analytics.
      ['upload absolute', /never leave your device|nothing is uploaded|zero (?:server|image|uploads?)\b|compliant optical/i],
      ['compatibility absolute', /100%\s+compatible|fully compatible/i],
      ['rights absolute', /100%\s+royalty-free/i],
      ['server-log absolute', /no server logs/i],
      ['payment-funds absolute', /100%\s+of\s+(?:customer\s+)?funds/i],
      ['standards mandate claim', /mandated standard/i],
      ['unsafe internal EAN prefix advice', /free internal alternative|prefixes?(?:\s|<[^>]+>)*200\s*[\u2013-]\s*299/i],
      ['edge-scanning absolute', /scans right up to[^.\n<]{0,80}edges?/i],
      ['strict-conformance claim', /strictly (?:adhere|follow)/i],
      // Freshness promises (UCM-KW-03, 2026-11-23): pages show a facts-checked date from their sources instead.
      // A standard's edition year (e.g. ISO/IEC 18004 "2024 edition") is a citation, not a promise, so it is allowed.
      ['freshness wording', /latest standards?|up[- ]to[- ]date with|updated for 20\d\d/i],
    ];
    const problems = [];
    for (const [file, content] of Object.entries(sources)) {
      for (const [label, pattern] of forbidden) {
        if (pattern.test(content)) problems.push(`${file}: ${label} (${pattern})`);
      }
    }
    expect(problems).toEqual([]);
  });

  // Source rule (2026-11-23, kit 14 #69): a guide created or edited from this date lists its primary sources
  // as Article citation, and every outside link in its body is one of them. This proves sources were declared,
  // not that each sentence is true; the source notes in the project docs cover that.
  test('STATIC-CLAIM-02 guides edited since 2026-11-23 cite their sources and link only to cited sources', () => {
    const problems = [];
    let checked = 0;
    for (const page of LANDING_PAGES) {
      const html = htmlOf[page];
      const article = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
        .map((m) => JSON.parse(m[1]))
        .find((node) => node['@type'] === 'Article');
      if (!article || (article.dateModified || article.datePublished) < '2026-11-23') continue;
      checked += 1;
      const cited = new Set((article.citation || []).map((c) => c.url));
      if (cited.size === 0) problems.push(`${page}: no citation`);
      const body = html.match(/<article class="article-body">([\s\S]*?)<\/article>/)?.[1] ?? '';
      // Affiliate links (rel="sponsored") are not sources; 32-supplies.spec.mjs checks them (UCM-AFF-01).
      for (const [tag, href] of body.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"[^>]*>/g)) {
        if (/\brel="[^"]*\bsponsored\b/.test(tag)) continue;
        if (!href.startsWith('https://universalcodemaker.com') && !cited.has(href)) problems.push(`${page}: ${href} is linked but not cited`);
      }
    }
    expect(checked, 'at least one guide falls under the source rule').toBeGreaterThan(0);
    expect(problems).toEqual([]);
  });

  // UCM-KW-03: a guide with sources shows "Facts last checked" = the oldest date in its visible sources list, the
  // list matches its citation, and a year in its title is the year of that date.
  test('STATIC-CLAIM-03 facts-checked dates come from the sources list, and title years match them', () => {
    const problems = [];
    let dated = 0;
    for (const page of LANDING_PAGES) {
      const html = htmlOf[page];
      const article = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
        .map((m) => JSON.parse(m[1]))
        .find((node) => node['@type'] === 'Article');
      if (!article?.citation?.length) continue;
      dated += 1;
      const shown = /class="facts-checked">Facts last checked: <time datetime="(\d{4}-\d{2}-\d{2})">/.exec(html)?.[1];
      const list = html.match(/<ul class="sources-list">([\s\S]*?)<\/ul>/)?.[1] ?? '';
      const listed = [...list.matchAll(/<a href="([^"]+)"[^>]*>[^<]*<\/a>, checked <time datetime="(\d{4}-\d{2}-\d{2})">/g)];
      if (!shown) { problems.push(`${page}: no facts-checked date`); continue; }
      const oldest = listed.map((m) => m[2]).sort()[0];
      if (shown !== oldest) problems.push(`${page}: shows ${shown}, oldest source checked ${oldest}`);
      const listUrls = listed.map((m) => m[1]).sort();
      const citeUrls = article.citation.map((c) => c.url).sort();
      if (JSON.stringify(listUrls) !== JSON.stringify(citeUrls)) problems.push(`${page}: sources list ${listUrls} differs from citation ${citeUrls}`);
      const titleYear = /<title>[^<]*\((20\d\d)\)[^<]*<\/title>/.exec(html)?.[1];
      if (titleYear && !shown.startsWith(titleYear)) problems.push(`${page}: title year ${titleYear}, facts last checked ${shown}`);
    }
    expect(dated, 'at least one guide shows a facts-checked date').toBeGreaterThan(0);
    expect(problems).toEqual([]);
  });
});

// UCM-NAV-01: every public page has the same site menu (from tools/site-nav.mjs), its assets, the footer
// directory it falls back to without JavaScript, and marks the current page when the page is in the menu.
test('STATIC-NAV-01 every page has one identical site menu, its assets and the footer fallback', () => {
  const problems = [];
  const toRoot = (page, href) => (href.startsWith('/') ? href.slice(1) : path.posix.normalize(path.posix.join(path.posix.dirname(page), href)));
  let reference = null;
  for (const page of ALL_PAGES) {
    const html = htmlOf[page];
    const count = (re) => (html.match(re) || []).length;
    if (count(/id="site-nav-btn"/g) !== 1) problems.push(`${page}: menu button x${count(/id="site-nav-btn"/g)}`);
    if (count(/<dialog id="site-nav"/g) !== 1) problems.push(`${page}: menu panel x${count(/<dialog id="site-nav"/g)}`);
    if (count(/site-nav\.css\?v=/g) !== 1 || count(/site-nav\.js\?v=/g) !== 1) problems.push(`${page}: menu css/js not loaded exactly once`);
    if (!/id="site-directory"/.test(html)) problems.push(`${page}: no #site-directory fallback`);
    const panel = html.match(/<dialog id="site-nav"[\s\S]*?<\/dialog>/)?.[0] ?? '';
    const links = [...panel.matchAll(/<a href="([^"]+)"/g)].map((m) => toRoot(page, m[1]));
    const key = JSON.stringify(links);
    reference ??= key;
    if (key !== reference) problems.push(`${page}: menu links differ from ${ALL_PAGES[0]}`);
    const current = [...panel.matchAll(/<a href="([^"]+)" aria-current="page"/g)].map((m) => toRoot(page, m[1]));
    const inMenu = links.includes(page);
    if (inMenu && JSON.stringify(current) !== JSON.stringify([page])) problems.push(`${page}: current page not marked (${current})`);
    if (!inMenu && current.length) problems.push(`${page}: marks ${current} as current`);
  }
  expect(JSON.parse(reference).length, 'menu link count').toBeGreaterThan(30);
  expect(problems).toEqual([]);
});

// UCM-HS-01: the What changed page lists dated entries, newest first, each with at least one item.
test('STATIC-CHANGES-01 the What changed page is dated and newest first', () => {
  const html = readSiteFile('changes.html');
  const dates = [...html.matchAll(/<section class="doc-section changes-entry">\s*<h2><time datetime="(\d{4}-\d{2}-\d{2})">/g)].map((m) => m[1]);
  expect(dates.length, 'entries').toBeGreaterThan(0);
  expect(dates, 'newest first, no duplicates').toEqual([...new Set(dates)].sort().reverse());
  const sections = html.match(/<section class="doc-section changes-entry">[\s\S]*?<\/section>/g) || [];
  expect(sections.every((s) => /<li>/.test(s)), 'every entry has an item').toBe(true);
});

// UCM-404-01: the server answers any missing address with 404.html (.htaccess ErrorDocument), also inside
// /pages/, so its internal links, styles and scripts must not depend on the address it is shown at.
test('STATIC-404-01 the 404 page uses root-absolute internal paths', () => {
  const relative = [...readSiteFile('404.html').matchAll(/\b(?:href|src)="([^"]*)"/g)]
    .map((m) => m[1])
    .filter((v) => v && !/^(\/|#|[a-z][a-z0-9+.-]*:)/i.test(v));
  expect(relative).toEqual([]);
});

test.describe('STATIC-PAGE · page structure', () => {
  for (const p of ALL_PAGES) {
    test(`STATIC-PAGE-01 ${p}: one <h1>, a <title>, meta description, lang`, () => {
      const html = htmlOf[p];
      expect((html.match(/<h1[\s>]/g) || []).length, 'exactly one <h1>').toBe(1);
      expect(html).toMatch(/<title>[^<]{10,}<\/title>/);
      expect(html).toMatch(/<html[^>]*\slang="[a-z-]+"/i);
      if (p !== '404.html') expect(html).toMatch(/<meta\s+name="description"\s+content="[^"]{50,}"/i);
    });

    // Search results cut longer titles (Google ~60 characters; Bing flags > 70) and descriptions (> 160).
    // Lengths in characters as shown, after decoding &amp; etc. (2026-10-14, 50_content/titles-and-descriptions.md).
    test(`STATIC-PAGE-05 ${p}: title ≤ 60 and description 70–160 characters`, () => {
      const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
      const title = decode(htmlOf[p].match(/<title>([^<]*)<\/title>/)[1].trim());
      expect(title.length, `title is ${title.length} characters: "${title}"`).toBeLessThanOrEqual(60);
      if (p === '404.html') return;
      const desc = decode(htmlOf[p].match(/<meta\s+name="description"\s+content="([^"]*)"/i)[1]);
      expect(desc.length, `description is ${desc.length} characters`).toBeGreaterThanOrEqual(70);
      expect(desc.length, `description is ${desc.length} characters`).toBeLessThanOrEqual(160);
    });

    if (p !== '404.html') {
      test(`STATIC-PAGE-02 ${p}: canonical URL matches the file`, () => {
        const m = htmlOf[p].match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
        expect(m, 'canonical link').toBeTruthy();
        const expectedPath = p === 'index.html' ? '/' : `/${p}`;
        expect(new URL(m[1]).pathname).toBe(expectedPath);
      });
    }
  }

  test('STATIC-PAGE-03 every page loads the same version of each shared asset', () => {
    // CSS is cached for a year; a page left on an old ?v= shows stale styling.
    const versions = {};
    for (const p of ALL_PAGES) {
      for (const m of htmlOf[p].matchAll(/(?:href|src)="[^"]*?([\w-]+\.(?:css|js))\?v=([\w.]+)"/g)) {
        (versions[m[1]] ||= {})[m[2]] ||= [];
        versions[m[1]][m[2]].push(p);
      }
    }
    const mixed = Object.entries(versions)
      .filter(([file, vs]) => Object.keys(vs).length > 1 && !allowed(`asset-version.${file}`))
      .map(([file, vs]) => `${file}: ${Object.entries(vs).map(([v, ps]) => `v=${v} on ${ps.length} page(s) e.g. ${ps[0]}`).join(' | ')}`);
    expect(mixed).toEqual([]);
  });

  test('STATIC-PAGE-04 shared CSS/JS is always referenced with a ?v= cache-buster', () => {
    const missing = [];
    for (const p of ALL_PAGES) {
      for (const m of htmlOf[p].matchAll(/(?:href|src)="((?!https?:)[^"]*\/(?:v2-[\w-]+|main|theme|components)\.(?:css|js))"/g)) {
        missing.push(`${p}: ${m[1]}`);
      }
    }
    expect(missing).toEqual([]);
  });
});

test.describe('STATIC-LINK · links, deep links, sitemap', () => {
  test('STATIC-LINK-01 every internal href/src points to an existing file', () => {
    const broken = [];
    for (const p of ALL_PAGES) {
      const dir = path.dirname(path.join(SITE_ROOT, p));
      for (const m of htmlOf[p].matchAll(/(?:href|src)="([^"#?]+)(?:[?#][^"]*)?"/g)) {
        const ref = m[1];
        if (/^(https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(ref) || ref === '') continue;
        const target = ref.startsWith('/') ? path.join(SITE_ROOT, ref) : path.join(dir, ref);
        const resolved = target.endsWith(path.sep) || ref.endsWith('/') ? path.join(target, 'index.html') : target;
        if (!fs.existsSync(resolved)) broken.push(`${p} → ${ref}`);
      }
    }
    expect([...new Set(broken)]).toEqual([]);
  });

  test('STATIC-LINK-02 same-page #anchors exist', () => {
    const broken = [];
    for (const p of ALL_PAGES) {
      const ids = new Set([...htmlOf[p].matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
      for (const m of htmlOf[p].matchAll(/href="#([^"]+)"/g)) if (!ids.has(m[1])) broken.push(`${p} → #${m[1]}`);
    }
    expect(broken).toEqual([]);
  });

  test('STATIC-LINK-03 studio deep links use real generator, wizard and preset ids', () => {
    const generatorIds = new Set(GENERATORS.map((g) => g.id));
    const wizardIds = new Set(WIZARDS.map((w) => w.id));
    const presets = new Set(labelPresetIds());
    const problems = [];
    for (const p of ALL_PAGES) {
      for (const m of htmlOf[p].matchAll(/href="[^"]*index\.html\?([^"]+)"/g)) {
        const params = new URLSearchParams(m[1].replace(/&amp;/g, '&'));
        const sym = params.get('symbology') || params.get('format');
        if (sym && !generatorIds.has(SYMBOLOGY_ALIASES[sym.toLowerCase()] || sym)) problems.push(`${p}: unknown symbology "${sym}"`);
        const wiz = params.get('wizard');
        // The studio silently falls back to the URL wizard for unknown ids, so catch typos here.
        if (wiz && !wizardIds.has(wiz)) problems.push(`${p}: unknown wizard "${wiz}" (would silently open the URL wizard)`);
        if (wiz && sym && (SYMBOLOGY_ALIASES[sym] || sym) !== 'qr-code') problems.push(`${p}: wizard "${wiz}" with non-QR symbology "${sym}" is ignored`);
        const preset = params.get('preset');
        if (preset && !presets.has(preset)) problems.push(`${p}: unknown label preset "${preset}"`);
        const data = params.get('data') || params.get('payload');
        if (data && (!sym || (SYMBOLOGY_ALIASES[sym] || sym) === 'qr-code')) problems.push(`${p}: ?data= is ignored for QR codes`);
      }
    }
    expect(problems).toEqual([]);
  });

  test('STATIC-LINK-03b quick-launch data-symbology / data-wizard attributes use real ids', () => {
    const generatorIds = new Set(GENERATORS.map((g) => g.id));
    const wizardIds = new Set(WIZARDS.map((w) => w.id));
    const problems = [];
    for (const p of ALL_PAGES) {
      for (const m of htmlOf[p].matchAll(/data-symbology="([^"]+)"/g)) if (!generatorIds.has(m[1])) problems.push(`${p}: data-symbology="${m[1]}"`);
      for (const m of htmlOf[p].matchAll(/data-wizard="([^"]+)"/g)) if (!wizardIds.has(m[1])) problems.push(`${p}: data-wizard="${m[1]}" (would silently open the URL wizard)`);
    }
    expect(problems).toEqual([]);
  });

  test('STATIC-LINK-04 every landing page links to the studio', () => {
    const missing = LANDING_PAGES.filter((p) => !/href="\.\.\/index\.html(\?[^"]*)?"/.test(htmlOf[p]));
    expect(missing).toEqual([]);
  });

  test('STATIC-LINK-05 sitemap lists exactly the indexable pages, and every URL exists', () => {
    const xml = readSiteFile('sitemap.xml');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    const missingFiles = locs.filter((l) => {
      const rel = l === '/' ? 'index.html' : l.replace(/^\//, '') + (l.endsWith('/') ? 'index.html' : '');
      return !fs.existsSync(path.join(SITE_ROOT, rel));
    });
    expect(missingFiles, 'sitemap URLs without a file').toEqual([]);

    const indexable = ALL_PAGES.filter((p) => p !== '404.html' && !/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(htmlOf[p]));
    const notListed = indexable.filter((p) => !locs.includes(p === 'index.html' ? '/' : `/${p}`));
    expect(notListed, 'indexable pages missing from sitemap.xml').toEqual([]);
  });

  test('STATIC-LINK-06 external links that open a new tab use rel="noopener"', () => {
    const bad = [];
    for (const p of ALL_PAGES) {
      for (const m of htmlOf[p].matchAll(/<a\s[^>]*target="_blank"[^>]*>/g)) {
        if (!/rel="[^"]*noopener/.test(m[0])) bad.push(`${p}: ${m[0].slice(0, 120)}`);
      }
    }
    expect(bad).toEqual([]);
  });

  test('STATIC-LINK-07 no placeholder links (href="#" or empty)', () => {
    const bad = [];
    for (const p of ALL_PAGES) {
      for (const m of htmlOf[p].matchAll(/<a\s[^>]*href="(#?)"[^>]*>/g)) bad.push(`${p}: ${m[0].slice(0, 100)}`);
    }
    expect(bad).toEqual([]);
  });
});

test.describe('STATIC-INDEXNOW · release notifications are constrained and deployable', () => {
  const scriptPath = path.join(SITE_ROOT, 'tools', 'submit-indexnow.mjs');
  const script = fs.readFileSync(scriptPath, 'utf8');
  const key = script.match(/const INDEXNOW_KEY = "([a-f0-9]{32})";/)?.[1];

  test('STATIC-INDEXNOW-01 key file name and contents match the submission tool', () => {
    expect(key, '32-character hexadecimal IndexNow key in the tool').toBeTruthy();
    const keyFile = path.join(SITE_ROOT, `${key}.txt`);
    expect(fs.existsSync(keyFile), 'root key file exists').toBe(true);
    expect(fs.readFileSync(keyFile, 'utf8').trim(), 'key file contains only the matching key').toBe(key);
  });

  test('STATIC-INDEXNOW-02 dry run accepts sitemap URLs and rejects unsafe or unlisted URLs', () => {
    const run = (...args) => execFileSync(process.execPath, [scriptPath, ...args], {
      cwd: SITE_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const dryRun = JSON.parse(run('--url', 'https://universalcodemaker.com/'));
    expect(dryRun.mode).toBe('dry-run');
    expect(dryRun.urlList).toEqual(['https://universalcodemaker.com/']);
    expect(() => run('--url', 'http://universalcodemaker.com/')).toThrow();
    expect(() => run('--url', 'https://example.com/')).toThrow();
    expect(() => run('--url', 'https://universalcodemaker.com/not-in-sitemap.html')).toThrow();
  });

  test('STATIC-INDEXNOW-03 manual deployment package includes the public key file', () => {
    const packager = readSiteFile('tools/build-hostinger-package.js');
    expect(packager).toContain(`'${key}.txt'`);
  });

  test('STATIC-PKG-01 the manual upload tool finishes, with every public page and without development files (UCM-PKG-01)', async ({}, testInfo) => {
    const file = testInfo.outputPath('package.zip');
    execFileSync(process.execPath, [path.join(SITE_ROOT, 'tools/build-hostinger-package.js'), file], { cwd: SITE_ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
    const names = Object.values((await JSZip.loadAsync(fs.readFileSync(file))).files).filter((f) => !f.dir).map((f) => f.name);
    for (const page of ALL_PAGES) expect(names, page).toContain(page);
    for (const needed of ['.htaccess', 'js/bundles/.htaccess', 'js/bundles/studio.js', 'js/bundles/barcode-onpage.js', 'LICENSE']) expect(names, needed).toContain(needed);
    expect(names.filter((n) => /^(tools|tests|node_modules)\/|^(package|stryker)/.test(n))).toEqual([]);
  });

  test('STATIC-HIDE-01 development settings in the main folder are hidden on the live site (UCM-HIDE-01)', () => {
    expect(readSiteFile('.htaccess')).toContain('RewriteRule ^(package(-lock)?\\.json|stryker\\.config\\.mjs)$ - [R=404,L]');
    const hidden = /^(package(-lock)?\.json|stryker\.config\.mjs)$/;
    const known = /\.(html|txt|xml|webmanifest|ico|md)$|^LICENSE$|^\./;
    const others = fs.readdirSync(SITE_ROOT, { withFileTypes: true }).filter((f) => f.isFile() && !hidden.test(f.name) && !known.test(f.name)).map((f) => f.name);
    expect(others, 'a new file in the main folder: hide it in .htaccess, or add it here if visitors need it').toEqual([]);
  });
});

test.describe('STATIC-CACHE · returning visitors get matching code', () => {
  // .htaccess caches JS for a day under the same URL. If code changes without a new URL,
  // returning visitors run old scripts against new HTML ("some settings don't work").

  const gitCmd = (args) => execFileSync('git', args, { cwd: SITE_ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  const inGit = (() => { try { gitCmd(['rev-parse', '--is-inside-work-tree']); return true; } catch { return false; } })();

  // Scripts that pages load with their OWN ?v= (classic scripts such as js/v2-nav.js, js/core/header-offset.js,
  // js/core/consent-analytics.js, js/reader/scanner.js), as { 'js/…': Set of versions seen }. The studio script and
  // everything it imports share the studio's ?v= (STATIC-CACHE-01/03); these are bumped by hand (STATIC-CACHE-04).
  const ownVersioned = {};
  for (const p of ALL_PAGES) {
    for (const mm of htmlOf[p].matchAll(/src="(?:\.\.\/|\/)?(js\/[^"?]+\.js)\?v=([^"]+)"/g)) {
      if (mm[1] === 'js/bundles/studio.js' || mm[1].startsWith('js/vendor/')) continue;
      (ownVersioned[mm[1]] ??= new Set()).add(mm[2]);
    }
  }

  test('STATIC-CACHE-01 every JS change since the last studio version bump came with a new ?v=', () => {
    test.skip(!inGit, 'not a git checkout');
    const m = readSiteFile('index.html').match(/src="js\/bundles\/studio\.js\?v=([^"]+)"/);
    expect(m, 'studio script tag with ?v= not found').toBeTruthy();
    const commits = gitCmd(['log', '--format=%H', '-S', `bundles/studio.js?v=${m[1]}`, '--', 'index.html']).split('\n').filter(Boolean);
    // Version not in any commit yet = it was bumped in the working tree alongside the JS change.
    test.skip(!commits.length, `v=${m[1]} is a new, uncommitted bump — commit it together with the JS changes`);
    const bump = commits[commits.length - 1];
    // Deleted files are left out (--diff-filter=d): a file that no longer exists cannot be served stale.
    const changedSince = gitCmd(['diff', '--name-only', '--diff-filter=d', bump, '--', 'js'])
      .split('\n').filter((f) => f && !f.startsWith('js/vendor/') && !ownVersioned[f]);
    expect(changedSince, `JS changed after bundles/studio.js?v=${m[1]} was introduced (${bump.slice(0, 7)}) but the version was not bumped (run: node tools/bump-js-version.mjs, then node tools/build-bundles.mjs)`).toEqual([]);
  });

  // Found 2026-10-13: js/core/header-offset.js (own ?v=1.0) made STATIC-CACHE-01 fail, although it can't go stale
  // under the studio's number; and nothing checked that a hand-versioned script gets a new ?v= when it changes.
  test('STATIC-CACHE-04 each script with its own ?v= is the same on every page and got a new ?v= when it changed', () => {
    expect(Object.keys(ownVersioned).length, 'no separately versioned scripts found').toBeGreaterThan(0);
    const mixed = Object.entries(ownVersioned).filter(([, v]) => v.size > 1).map(([f, v]) => `${f}: ${[...v].join(', ')}`);
    expect(mixed, 'pages load different ?v= of the same script').toEqual([]);
    test.skip(!inGit, 'not a git checkout');
    const stale = [];
    for (const [file, versions] of Object.entries(ownVersioned)) {
      const tag = `${path.basename(file)}?v=${[...versions][0]}`;
      const commits = gitCmd(['log', '--format=%H', '-S', tag, '--', '*.html']).split('\n').filter(Boolean);
      if (!commits.length) continue; // new, uncommitted ?v= = bumped in the working tree together with the change
      const introduced = commits[commits.length - 1];
      if (gitCmd(['diff', '--name-only', introduced, '--', file])) stale.push(`${file} changed after ${tag} was introduced (${introduced.slice(0, 7)}): raise its ?v= on every page and in tools/generate-seo-pages.js`);
    }
    expect(stale).toEqual([]);
  });

  test('STATIC-CACHE-03 every relative import uses the same ?v= as the studio script', () => {
    const version = readSiteFile('index.html').match(/src="js\/bundles\/studio\.js\?v=([^"]+)"/)?.[1];
    const wrong = [];
    for (const f of fs.readdirSync(path.join(SITE_ROOT, 'js'), { recursive: true }).map(String).filter((x) => x.endsWith('.js') && !x.includes('vendor') && !x.includes('_template'))) {
      const src = fs.readFileSync(path.join(SITE_ROOT, 'js', f), 'utf8');
      for (const mm of src.matchAll(/(?:from\s*|import\s*\(\s*)['"](\.{1,2}\/[^'"]+\.js)(?:\?v=([\w.-]+))?['"]/g)) {
        if (mm[2] !== version) wrong.push(`js/${f.replace(/\\/g, '/')} → ${mm[1]}${mm[2] ? '?v=' + mm[2] : ''}`);
      }
    }
    expect(wrong, `imports must all be ?v=${version} (run: node tools/bump-js-version.mjs ${version})`).toEqual([]);
  });

  test('STATIC-CACHE-02 imported modules cannot go stale independently', () => {
    // Either every relative import carries a version, or JS must be revalidated on each visit.
    const htaccess = readSiteFile('.htaccess');
    const jsBlock = htaccess.match(/<FilesMatch "\\\.\(js\|mjs\)\$">([\s\S]*?)<\/FilesMatch>/);
    const revalidates = !!jsBlock && /no-cache|must-revalidate|max-age=0/.test(jsBlock[1]);
    const unversioned = [];
    for (const f of fs.readdirSync(path.join(SITE_ROOT, 'js'), { recursive: true }).map(String).filter((x) => x.endsWith('.js') && !x.includes('vendor'))) {
      const src = fs.readFileSync(path.join(SITE_ROOT, 'js', f), 'utf8');
      for (const mm of src.matchAll(/from\s*['"](\.[^'"?]+)['"]/g)) unversioned.push(`js/${f.replace(/\\/g, '/')} → ${mm[1]}`);
    }
    expect(revalidates || unversioned.length === 0,
      `JS is cached without revalidation and ${unversioned.length} imports have no ?v=, e.g. ${unversioned.slice(0, 3).join('; ')}`).toBe(true);
  });

  // UCM-FIX-02: browsers may keep these files, so a changed file under the same address would stay old for visitors.
  // After replacing a library: new version in js/core/dynamic-loader.js and THIRD_PARTY_NOTICES.txt, new hash here.
  test('STATIC-CACHE-05 library copies are asked for with their version, and match it', () => {
    const LIBRARIES = {
      'bwip-js-min.js?v=4.11.4': '7b0d2d1ca2f1cfcbb20383acc9f22991bd0c0aca6fd5b80828d37922cb0c1cd6',
      'jspdf.umd.min.js?v=4.2.1': 'e6551fcdc32f09d6853b2c5126d18d01d9447e0da618a41a11ebeee0f6c20d54',
      'jszip.min.js?v=3.10.1': 'acc7e41455a80765b5fd9c7ee1b8078a6d160bbbca455aeae854de65c947d59e',
      'qr-code-styling.js?v=1.9.2': '429de523c7563fc0647e618f5a8ea567d5a16412a13ef5d6a082b4502f5a54f9',
    };
    const loader = readSiteFile('js/core/dynamic-loader.js');
    const asked = [...loader.matchAll(/\$\{prefix\}js\/vendor\/([\w.-]+\.js[^`'"]*)[`'"]/g)].map((m) => m[1]).sort();
    expect(asked).toEqual(Object.keys(LIBRARIES).sort());
    for (const [address, hash] of Object.entries(LIBRARIES)) {
      const text = readSiteFile(`js/vendor/${address.split('?')[0]}`).replace(/\r\n/g, '\n');
      expect(crypto.createHash('sha256').update(text, 'utf8').digest('hex'), `${address} changed: give it a new version`).toBe(hash);
      expect(loader, `${address}: the CDN copies use the same version`).toContain(`@${address.split('?v=')[1]}/`);
    }
  });

  test('STATIC-CACHE-06 only the combined scripts and the library copies may be kept by browsers', () => {
    const rule = (f) => readSiteFile(f).match(/<FilesMatch "\\\.(?:\(js\|mjs\)|js)\$">\s*Header set Cache-Control "([^"]+)"/)?.[1];
    expect(rule('.htaccess')).toBe('no-cache');
    expect(rule('js/bundles/.htaccess')).toBe('public, max-age=86400');
    expect(rule('js/vendor/.htaccess')).toBe('public, max-age=31536000, immutable');
    const others = fs.readdirSync(path.join(SITE_ROOT, 'js'), { recursive: true }).map((f) => String(f).replace(/\\/g, '/')).filter((f) => f.endsWith('.htaccess')).sort();
    expect(others).toEqual(['bundles/.htaccess', 'vendor/.htaccess']);
  });

  test('STATIC-LOAD-01 CDN fallbacks are pinned to the same versions as the self-hosted copies', () => {
    const src = readSiteFile('js/core/dynamic-loader.js');
    const unpinned = [...src.matchAll(/https:\/\/[^'"]+@latest[^'"]*/g)].map((x) => x[0]);
    expect(unpinned, '"@latest" can load a different major version with a different API').toEqual([]);
  });
});

// UCM-LOAD-02 (2026-12-23): the five barcode pages load one combined file instead of 20, because the host can refuse
// some requests when a page asks for many files at once. The 20 source files stay the ones that are edited.
// 2026-12-26: the homepage does the same with js/bundles/studio.js (26 source files).
test.describe('STATIC-BUNDLE · combined scripts match their sources', () => {
  const ENTRY = 'js/barcode-onpage.js';
  const BUNDLE = 'js/bundles/barcode-onpage.js';
  const STUDIO_ENTRY = 'js/v2-studio.js';
  const STUDIO_BUNDLE = 'js/bundles/studio.js';
  const scriptsOf = (p) => [...htmlOf[p].matchAll(/<script\b[^>]*\bsrc="(?:\.\.\/|\/)?(js\/[^"?]+)/g)].map((m) => m[1]);
  const lf = (file) => readSiteFile(file).replace(/\r\n/g, '\n');
  const sha256 = (text) => crypto.createHash('sha256').update(text, 'utf8').digest('hex');
  /** The entry file and everything it imports, directly or through another file. */
  const sourcesOf = (file, seen = new Set()) => {
    if (seen.has(file)) return seen;
    seen.add(file);
    for (const m of lf(file).matchAll(/^\s*(?:import|export)\b[^;'"]*?['"](\.{1,2}\/[^'"?]+\.js)/gm)) {
      sourcesOf(path.posix.join(path.posix.dirname(file), m[1]), seen);
    }
    return seen;
  };

  for (const [title, entry, bundle, afterBuild] of [
    ['STATIC-BUNDLE-01 the combined file was built from the current source files and not edited by hand', ENTRY, BUNDLE, ', then raise BARCODE_ONPAGE_VERSION'],
    ['STATIC-BUNDLE-03 the homepage combined file was built from the current source files and not edited by hand', STUDIO_ENTRY, STUDIO_BUNDLE, ''],
  ]) test(title, () => {
    const text = lf(bundle);
    const stamp = text.match(/^\/\/ COMBINED FILE[^\n]*\n\/\/ entry (\S+)\n((?:\/\/ source \S+ [0-9a-f]{64}\n)+)\/\/ code ([0-9a-f]{64})\n/);
    expect(stamp, `${bundle} has no stamp (run: node tools/build-bundles.mjs)`).toBeTruthy();
    expect(stamp[1]).toBe(entry);
    const listed = [...stamp[2].matchAll(/^\/\/ source (\S+) (\S+)$/gm)].map((m) => ({ file: m[1], hash: m[2] }));
    expect(listed.map((s) => s.file), 'the stamp lists exactly the files the entry script uses').toEqual([...sourcesOf(entry)].sort());
    const changed = listed.filter((s) => sha256(lf(s.file)) !== s.hash).map((s) => s.file);
    expect(changed, `source files changed after ${bundle} was built (run: node tools/build-bundles.mjs${afterBuild})`).toEqual([]);
    const code = text.slice(stamp[0].length);
    expect(sha256(code), 'the combined code was edited by hand; edit the source files and build again').toBe(stamp[3]);
    expect(code.match(/^\s*(?:import|export)\b.*$/m), 'the combined file must not load other modules').toBeNull();
  });

  test('STATIC-BUNDLE-04 the homepage loads its combined file once and none of its source files; no other page loads it', () => {
    const sources = [...sourcesOf(STUDIO_ENTRY)];
    const scripts = scriptsOf('index.html');
    expect(scripts.filter((s) => s === STUDIO_BUNDLE), 'the homepage loads the combined file once').toHaveLength(1);
    expect(scripts.filter((s) => sources.includes(s)), 'the homepage also loads source files').toEqual([]);
    expect(ALL_PAGES.filter((p) => p !== 'index.html' && scriptsOf(p).includes(STUDIO_BUNDLE))).toEqual([]);
  });

  test('STATIC-BUNDLE-02 the ten barcode pages load the combined file once and none of its source files', () => {
    const sources = [...sourcesOf(ENTRY)];
    const pages = ALL_PAGES.filter((p) => htmlOf[p].includes('data-bc-onpage '));
    expect(pages.map((p) => path.posix.basename(p, '.html')).sort()).toEqual([
      'aztec-code-generator', 'code-128-barcode-generator', 'code-39-barcode-generator', 'data-matrix-generator', 'ean-13-barcode-generator', 'gs1-data-matrix-generator', 'isbn-book-barcode-generator', 'itf-14-barcode-generator', 'pdf417-barcode-generator', 'upc-a-barcode-generator',
    ]);
    for (const p of pages) {
      const scripts = scriptsOf(p);
      expect(scripts.filter((s) => s === BUNDLE), `${p} loads the combined file once`).toHaveLength(1);
      expect(scripts.filter((s) => sources.includes(s)), `${p} also loads source files`).toEqual([]);
    }
  });
});

test('STATIC-ROOT-01 root pages list is complete', () => {
  // Guards the catalogue itself: a new root page must be added to ROOT_PAGES in support/catalog.mjs.
  const rootHtml = fs.readdirSync(SITE_ROOT).filter((f) => f.endsWith('.html'));
  expect(rootHtml.sort()).toEqual([...ROOT_PAGES].sort());
});

test.describe('STATIC-CONSENT · Analytics waits for consent on every page', () => {
  for (const p of ALL_PAGES) {
    test(`STATIC-CONSENT-01 ${p}: consent loader, AdSense tag and settings link; no direct Analytics`, () => {
      const html = readSiteFile(p);
      expect(html, 'shared consent loader in <head>').toMatch(/<head>[\s\S]*<script src="\/js\/core\/consent-analytics\.js\?v=[\w.]+" defer><\/script>[\s\S]*<\/head>/);
      // Error and supporting screens are explicitly outside the proposed ad inventory.
      // changes.html (What changed, UCM-HS-01, 2026-11-28) is a utility page like About: no ads.
      const excludedFromAds = ['404.html', 'about.html', 'changes.html', 'contact.html', 'terms.html', 'privacy-policy.html'].includes(p);
      expect(/adsbygoogle|pagead2\.googlesyndication\.com/.test(html), 'reviewed ad-inventory eligibility').toBe(!excludedFromAds);
      expect(html, 'hidden "Privacy and cookie settings" link').toMatch(/<li class="js-consent-settings" hidden><a href="[./]*privacy-policy\.html#consent">Privacy and cookie settings<\/a><\/li>/);
      expect(html, 'Analytics must not be configured or loaded outside the consent loader').not.toMatch(/gtag\('config'|googletagmanager\.com\/gtag\/js/);
      expect(html, '"zero-knowledge" is not true while Analytics runs').not.toMatch(/zero[- ]knowledge/i);
    });
  }

  test('STATIC-CONSENT-02 the loader only loads Analytics on GRANTED or NOT_APPLICABLE', () => {
    const js = readSiteFile('js/core/consent-analytics.js');
    expect(js).toContain('CONSENT_MODE_DATA_READY');
    expect(js).toMatch(/status !== Status\.GRANTED && status !== Status\.NOT_APPLICABLE\) return;/);
  });
});

test('STATIC-REDIRECT-01 retired /v2/ and /classic/ URLs keep their permanent redirects', () => {
  const htaccess = readSiteFile('.htaccess');
  expect(htaccess).toContain('RewriteRule ^v2(/.*)?$ / [R=301,L]');
  expect(htaccess).toContain('RewriteRule ^classic(/.*)?$ / [R=301,L]');
  expect(fs.existsSync(path.join(SITE_ROOT, 'v2')), 'v2/ folder was removed 2026-10-11').toBe(false);
});

test('STATIC-REDIRECT-02 http, www and the Hostinger preview address all redirect to https://universalcodemaker.com in one hop', () => {
  const htaccess = readSiteFile('.htaccess');
  const block = htaccess.match(/RewriteCond %\{HTTPS\} off \[OR\]\s*\n\s*RewriteCond %\{HTTP_HOST\} \^www\\\.universalcodemaker\\\.com\$ \[NC,OR\]\s*\n\s*RewriteCond %\{HTTP_HOST\} \\\.hostingersite\\\.com\$ \[NC\]\s*\n\s*RewriteRule \^\(\.\*\)\$ https:\/\/universalcodemaker\.com\/\$1 \[L,R=301\]/);
  expect(block, 'canonical-host rule with the three conditions (https off, www, *.hostingersite.com) not found').toBeTruthy();
});

// UCM-LOAD-02 D3 (2026-12-23): these short addresses gave a 404. The real rules run only on Hostinger; the test server copies them.
test('STATIC-REDIRECT-03 short addresses of the info pages go to the .html page in one step', async ({ request }) => {
  expect(readSiteFile('.htaccess')).toContain('RewriteRule ^(contact|about|terms|privacy-policy)/?$ /$1.html [R=301,L]');
  for (const name of ['contact', 'about', 'terms', 'privacy-policy']) {
    for (const address of [`/${name}`, `/${name}/`]) {
      const response = await request.get(address, { maxRedirects: 0 });
      expect(response.status(), address).toBe(301);
      expect(new URL(response.headers().location, 'https://universalcodemaker.com').pathname, address).toBe(`/${name}.html`);
    }
    expect((await request.get(`/${name}.html`, { maxRedirects: 0 })).status(), `/${name}.html opens directly`).toBe(200);
  }
  for (const address of ['/contact-us', '/about/team', '/no-such-page']) {
    expect((await request.get(address, { maxRedirects: 0 })).status(), address).toBe(404);
  }
});

test('STATIC-CONSENT-03 the shared loader adds the Cloudflare Web Analytics beacon (cookie-free visit counts)', () => {
  const js = readSiteFile('js/core/consent-analytics.js');
  expect(js).toContain("cf.src = 'https://static.cloudflareinsights.com/beacon.min.js';");
  expect(js).toContain(`cf.setAttribute('data-cf-beacon', '{"token": "802562c8d21a4b6490f5b19388694bc4"}');`);
  // Not gated on consent: it must not sit inside the CONSENT_MODE_DATA_READY callback.
  expect(js.indexOf('cloudflareinsights')).toBeGreaterThan(js.indexOf('function openConsentSettings'));
});

test('STATIC-UNIT-01 barcode quiet-zone padding is labelled in modules (x), QR in preview pixels', () => {
  // bwip-js padding is in points. Linear and PDF417 modules are 1 point (EXP-SIZE), so 10 = 10 modules; Data Matrix
  // and Aztec modules are 2 points and the engine doubles their padding (EXP-SIZE-07, UCM-DM-02).
  for (const g of GENERATORS) {
    const pad = g.controls.find((c) => c.id === 'padding');
    if (!pad) continue;
    expect(pad.unit, `${g.id} padding unit`).toBe(g.id === 'qr-code' ? 'px' : 'x');
  }
});

test('STATIC-THEME-01 every page applies the saved theme and accent before its first stylesheet (no flash, UCM-DARK-02)', () => {
  for (const p of ALL_PAGES) {
    const html = readSiteFile(p);
    const script = html.indexOf("d.setAttribute('data-theme',localStorage.getItem('ucm_theme')||'light')");
    const css = html.indexOf('rel="stylesheet"');
    expect(script, `${p}: early theme script`).toBeGreaterThan(-1);
    expect(html.indexOf("d.setAttribute('data-accent',localStorage.getItem('ucm_accent')||'crimson')"), `${p}: early accent`).toBeGreaterThan(-1);
    expect(css === -1 || script < css, `${p}: script before the first stylesheet`).toBe(true);
    expect(html, `${p}: light default without JavaScript`).toContain('<html lang="en" data-theme="light">');
  }
});

test('STATIC-NAME-01 the site is named "Universal Code Maker"; the joined form is only the alternate name (UCM-NAME-01)', () => {
  for (const p of ALL_PAGES) {
    const html = readSiteFile(p);
    const joined = (html.match(/UniversalCodeMaker(?!\.com)/g) || []).length;
    const alternate = (html.match(/"alternateName": "UniversalCodeMaker"/g) || []).length;
    expect(joined, `${p}: joined name outside alternateName`).toBe(alternate);
    for (const tag of [/<title>([^<]*)</, /property="og:title" content="([^"]*)"/, /property="og:site_name" content="([^"]*)"/]) {
      const m = html.match(tag);
      if (m) expect(m[1], `${p}: ${tag.source.slice(0, 20)}`).not.toContain('UniversalCodeMaker');
    }
  }
  const home = readSiteFile('index.html');
  expect(home).toContain('"@type": "WebSite"');
  expect(home).toMatch(/"@type": "WebSite",[\s\S]{0,200}"name": "Universal Code Maker",\s*"alternateName": "UniversalCodeMaker"/);
  const manifest = JSON.parse(readSiteFile('site.webmanifest'));
  expect(manifest.short_name).toBe('Universal Code Maker');
});

test('STATIC-REV3B-01 calmer studio and prose pages: flat sections, no heading icons, plain preset names, ink-to-navy gradient (UCM-REVIEW-03 batch B)', () => {
  const pagesCss = readSiteFile('css/v2-pages.css').replace(/\r\n/g, '\n');
  const section = pagesCss.match(/\n\.doc-section \{([^}]*)\}/);
  expect(section, '.doc-section rule').toBeTruthy();
  expect(section[1]).toContain('box-shadow: none;');
  expect(section[1]).toContain('background: none;');
  const home = readSiteFile('index.html');
  expect(home, 'panel headings without icons').not.toMatch(/class="tactile-title"[^>]*>\s*<svg/);
  const presets = [...home.matchAll(/class="barcode-preset-chip"[\s\S]*?<span>([^<]+)<\/span>/g)].map((m) => m[1]);
  expect(presets).toEqual(['Black', 'Navy', 'Dark green', 'Dark teal', 'White on black']);
  const studio = readSiteFile('js/v2-studio.js');
  expect(studio).toContain("gradientColor1: '#0f1117'");
  expect(studio).toContain("gradientColor2: '#1e3a8a'");
});

test('STATIC-OG-01 every page links the current link-preview card, which is 1200x630 and built from tools/og-card.html (UCM-NAME-01)', () => {
  for (const p of ALL_PAGES) {
    const html = readSiteFile(p);
    if (!html.includes('og:image')) continue; // the 404 page has no link preview
    expect(html, `${p}: og:image`).toContain('og-preview.png?v=4');
    expect(html, `${p}: no older card version`).not.toMatch(/og-preview\.png\?v=[123]\b/);
  }
  const png = fs.readFileSync(path.join(SITE_ROOT, 'assets/og-preview.png'));
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  const card = readSiteFile('tools/og-card.html');
  expect(card).toContain('Universal Code Maker');
  expect(card, 'no interpunct lists on the card').not.toContain('·');
});

test('STATIC-B5-01 tool pages use the lighter template: no "Why use" block, generic decision sentence or supply chips; one "Before you print" section (UCM-IMP-05)', () => {
  // Tool pages have the specs card; the guide pages (India, check digit, Amazon, how-to, UPC vs EAN-13) do not.
  const tools = ALL_PAGES.filter((p) => p.startsWith('pages/') && readSiteFile(p).includes('<section class="content-grid" id="guide">'));
  expect(tools.length, 'tool pages found').toBeGreaterThanOrEqual(24);
  for (const p of tools) {
    const full = readSiteFile(p);
    // Page body only: the inline <style> in each tool page still carries unused rules (a separate clean-up).
    const html = full.slice(full.indexOf('<main'), full.indexOf('</main>'));
    expect(html, `${p}: Why use block`).not.toMatch(/>\s*Why use /);
    expect(html, `${p}: generic decision sentence`).not.toContain('The right format depends on where the product is sold');
    expect(html, `${p}: supply chips`).not.toContain('hardware-pill');
    expect((html.match(/class="doc-section page-before-print"/g) || []).length, `${p}: Before you print`).toBe(1);
    expect(html, `${p}: heading repeated as a subheading`).not.toMatch(/>Before you print<\/h2>\s*<h3>Before you /);
  }
});

test('STATIC-PDF417-01 the PDF417 page has its guide, seven FAQs (the seventh: does it expire, UCM-KW-05) in page and structured data, and the Microscan source (UCM-IMP-05 phase 2)', () => {
  const html = readSiteFile('pages/pdf417-barcode-generator.html');
  expect(html).toContain('class="guide-card"');
  for (const h of ['Step by step', 'Printing &amp; size', 'Common mistakes']) expect(html, h).toContain(`<h3>${h}</h3>`);
  expect((html.match(/class="faq-item"/g) || []).length).toBe(7);
  expect((html.match(/"@type": "Question"/g) || []).length).toBe(7);
  expect(html).toContain('Fundamentals-of-PDF417-Symbology.pdf');
});

test('STATIC-ISBN-01 ISBN line about 9 point at 100%, ISBN guide with six FAQs and its sources (UCM-IMP-05 phase 2, page 2)', () => {
  expect(readSiteFile('js/generators/retail/isbn.js')).toContain('isbntextsize: 9.7');
  const html = readSiteFile('pages/isbn-book-barcode-generator.html');
  expect(html).toContain('class="guide-card"');
  expect((html.match(/class="faq-item"/g) || []).length).toBe(6);
  expect((html.match(/"@type": "Question"/g) || []).length).toBe(6);
  expect(html).toContain('https://www.isbn-international.org/node/29');
  expect(html).toContain('https://www.bisg.org/barcoding-guidelines-for-the-us-book-industry');
});

test('STATIC-DM-01 the Data Matrix page has its guide, eight FAQs in page and structured data (Data Matrix vs QR, UCM-IDEAS-02; DMC code, UCM-KW-05), and the KEYENCE source (UCM-IMP-05 phase 2, page 3)', () => {
  const html = readSiteFile('pages/data-matrix-generator.html');
  expect(html).toContain('class="guide-card"');
  expect((html.match(/class="faq-item"/g) || []).length).toBe(8);
  expect((html.match(/"@type": "Question"/g) || []).length).toBe(8);
  expect(html).toContain('codereader/basic_2d/datamatrix.jsp');
});

test('STATIC-C128-01 the Code 128 page has its guide, nine FAQs in page and structured data, and the two printing sources (UCM-IMP-05 phase 2, page 4)', () => {
  const html = readSiteFile('pages/code-128-barcode-generator.html');
  expect(html).toContain('class="guide-card"');
  expect((html.match(/class="faq-item"/g) || []).length).toBe(9);
  expect((html.match(/"@type": "Question"/g) || []).length).toBe(9);
  expect(html, 'the tool takes printable characters only').not.toContain('All 128 ASCII characters');
  expect(html).toContain('https://www.precisionid.com/code-128-faq/');
  expect(html).toContain('tec-it.com/en/support/faq/barcode/printing-decoding');
});

test('STATIC-ITF14-01 the ITF-14 page has its guide, five FAQs in page and structured data, and the two GS1 sources (UCM-IMP-05 phase 2, page 5)', () => {
  const html = readSiteFile('pages/itf-14-barcode-generator.html');
  expect(html).toContain('class="guide-card"');
  expect((html.match(/class="faq-item"/g) || []).length).toBe(5);
  expect((html.match(/"@type": "Question"/g) || []).length).toBe(5);
  expect(html).toContain('gs1uk.org/knowledge-hub/barcodes/how-big-should-an-itf-14-barcode-be');
  expect(html).toContain('gs1.se/en/standards-and-services/use-itf-14/');
});

test('STATIC-CSS-01 generated pages link the shared tool-pages.css right after site-nav.css and carry no copy of it inline (UCM-CSS-01)', () => {
  const generated = ALL_PAGES.filter((p) => p.startsWith('pages/'));
  expect(generated.length).toBeGreaterThanOrEqual(30);
  for (const p of generated) {
    const html = readSiteFile(p);
    const nav = html.indexOf('css/site-nav.css?v=');
    const shared = html.indexOf('css/tool-pages.css?v=');
    expect(nav, `${p}: site-nav.css linked`).toBeGreaterThan(-1);
    expect(shared, `${p}: tool-pages.css linked after site-nav.css (the inline block's old place)`).toBeGreaterThan(nav);
    const inline = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
    expect(inline, `${p}: shared rules still inline`).not.toMatch(/\.spec-row\s*\{|\.faq-item\s*\{|\.related-card\s*\{/);
  }
});

test('STATIC-WORD-01 keyword wording: check digit "checker", bulk "QR code", Code 128 plain title, UPC-A "Universal Product Code" (UCM-WORD-01)', () => {
  const pages = {
    'pages/check-digit-calculator.html': ['GTIN Check Digit Calculator &amp; Checker: EAN-13, UPC-A', 'GTIN Check Digit Calculator and Checker'],
    'pages/bulk-barcode-generator-excel.html': ['Free Bulk Barcode &amp; QR Code Generator: Excel and CSV', 'Free Bulk Barcode &amp; QR Code Generator'],
    'pages/code-128-barcode-generator.html': ['Free Code 128 Barcode Generator Online: SVG, PNG, EPS', 'Free Code 128 Barcode Generator'],
    'pages/upc-a-barcode-generator.html': ['Free UPC-A Barcode Generator (Universal Product Code)', 'Free UPC-A Barcode Generator'],
  };
  for (const [page, [title, h1]] of Object.entries(pages)) {
    const html = readSiteFile(page).replace(/&(?!amp;|#|[a-z]+;)/g, '&amp;');
    expect(html, `${page} title`).toContain(`<title>${title}</title>`);
    expect(html, `${page} H1`).toContain(`<h1 class="hero-title">${h1}</h1>`);
  }
  expect(readSiteFile('pages/upc-a-barcode-generator.html')).toContain('Make a UPC-A (Universal Product Code) barcode');
  expect(readSiteFile('pages/code-128-barcode-generator.html')).not.toContain('High-Density Shipping');
});

test('STATIC-WORD-02 static vs dynamic guide and keyword wording: homepage questions match their structured data, ISBN to barcode, GTIN calculator', () => {
  const guide = readSiteFile('pages/static-vs-dynamic-qr-codes.html');
  expect(guide, 'the guide says we do not make dynamic codes').toContain("We don't make dynamic codes.");
  expect(guide).toContain('<title>Static vs Dynamic QR Codes: Do QR Codes Expire?</title>');

  const home = readSiteFile('index.html');
  const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const shown = new Map([...home.matchAll(/<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g)].map((m) => [plain(m[1]), plain(m[2])]));
  const faq = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap((m) => JSON.parse(m[1])['@graph'] || [JSON.parse(m[1])]).find((n) => n['@type'] === 'FAQPage');
  const data = new Map(faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]));
  for (const q of ['How do I turn a link (URL) into a QR code?', 'Can I make a QR code with a transparent background?', 'Do the QR codes expire?', 'Are the QR codes customizable?', 'Can I make an inverted (white on black) QR code?']) {
    expect(shown.get(q), `${q} on the page`).toBeTruthy();
    expect(data.get(q), `${q} in structured data`).toBe(shown.get(q));
  }
  expect(shown.get('Can I make an inverted (white on black) QR code?')).toContain("many scanners can't read");
  expect(home).toContain('href="pages/static-vs-dynamic-qr-codes.html">static vs dynamic QR codes</a>');

  expect(readSiteFile('pages/isbn-book-barcode-generator.html')).toContain('ISBN to barcode: how to make, print and test it');
  expect(readSiteFile('pages/check-digit-calculator.html')).toContain('This GTIN calculator works out the last digit');
});

test('STATIC-WORD-03 the Data Matrix size chart matches what the site draws, and the new keyword sections are on their pages (UCM-KW-05)', () => {
  const page = readSiteFile('pages/data-matrix-generator.html');
  const rows = [...page.matchAll(/<tr><td>(\d+) × (\d+)<\/td><td>(\d+)(?: digits)? or (\d+)(?: capital letters)?<\/td><td>([\d.]+) mm<\/td><td>([\d.]+) mm<\/td><\/tr>/g)]
    .map((m) => m.slice(1).map(Number));
  expect(rows.map((r) => r[0])).toEqual([10, 12, 14, 16, 18, 20, 22, 24, 26]);

  const lib = { exports: {} };
  new Function('module', 'exports', readSiteFile('js/vendor/bwip-js-min.js'))(lib, lib.exports);
  const modules = (text) => lib.exports.raw({ bcid: 'datamatrix', text })[0].pixx;
  for (const [across, down, digits, letters, quarter, half] of rows) {
    expect(down).toBe(across);
    expect(modules('1'.repeat(digits)), `${digits} digits`).toBe(across);
    expect(modules('1'.repeat(digits + 1)), `${digits + 1} digits need more room`).toBeGreaterThan(across);
    expect(modules('A'.repeat(letters)), `${letters} letters`).toBe(across);
    expect(modules('A'.repeat(letters + 1)), `${letters + 1} letters need more room`).toBeGreaterThan(across);
    expect([quarter, half], `printed width of ${across} modules`).toEqual([across * 0.25, across * 0.5]);
  }

  for (const [file, id, title] of [
    ['data-matrix-generator', 'size-chart', 'Data Matrix size chart'],
    ['crypto-qr-code-generator', 'solana-qr-code', 'Make a Solana QR code'],
    ['isbn-book-barcode-generator', 'isbn-barcode-with-price', 'ISBN barcode with price'],
    ['shopify-barcode-generator', 'price-tags', 'Print price tags for Shopify products'],
  ]) expect(readSiteFile(`pages/${file}.html`).replace(/\r\n/g, '\n'), file).toContain(`id="${id}" aria-labelledby="${id}-title">\n      <h2 id="${id}-title">${title}</h2>`);
  expect(page, 'the page sends GS1 work to the GS1 page').toContain('It makes plain Data Matrix codes. Medicines and other regulated packaging usually need a <a href="./gs1-data-matrix-generator.html">GS1 Data Matrix</a>.');
  expect(page).not.toMatch(/can't make|does not add/);
  expect(readSiteFile('pages/barcode-for-products-in-india.html')).toContain('<h2 id="amazon-in-title">Barcodes and UPC codes for Amazon India</h2>');
});

test('STATIC-EANQP-01 the EAN-13 page answers what the 13 digits mean (GS1-sourced) and the UPC vs EAN-13 guide links to it, not repeating it (UCM-EAN-QP-01)', () => {
  const ean = readSiteFile('pages/ean-13-barcode-generator.html');
  expect(ean).toContain('<title>EAN-13 Barcode Generator: Make a 13-Digit Product Barcode</title>');
  expect(ean).toContain('id="what-the-13-digits-mean"');
  expect(ean).toContain('does not identify the origin of the item');
  const guide = readSiteFile('pages/upc-vs-ean-13-barcode.html');
  expect(guide).toContain('ean-13-barcode-generator.html#what-the-13-digits-mean');
  expect(guide).not.toContain('does not identify the origin of the item');
  for (const p of ALL_PAGES.filter((x) => x.startsWith('pages/'))) {
    expect(readSiteFile(p), `${p}: Title Case template headings`).not.toMatch(/>Frequently Asked Questions<|Related Guides &amp; Barcode Tools|Identifier Options &/);
  }
});
