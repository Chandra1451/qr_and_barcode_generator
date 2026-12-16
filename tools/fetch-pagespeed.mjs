#!/usr/bin/env node
// PageSpeed Insights baseline for UniversalCodeMaker (local reporting tool, not deployed).
// Calls Google's public PageSpeed Insights API (Lighthouse lab test of the live page, ads included) for a sample of
// page types, on mobile and desktop, several runs each, and records the median. No credentials are required. If
// UCM_PAGESPEED_API_KEY is set it is sent only to the Google API and never printed or written to the report.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://universalcodemaker.com';
const DEFAULT_PAGES = ['/', '/pages/ean-13-barcode-generator.html', '/pages/how-to-get-a-barcode-for-your-product.html',
  '/pages/check-digit-calculator.html', '/barcode-scanner.html', '/about.html'];
const API = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';
const METRICS = [
  ['fcp_ms', 'first-contentful-paint'], ['lcp_ms', 'largest-contentful-paint'], ['tbt_ms', 'total-blocking-time'],
  ['cls', 'cumulative-layout-shift'], ['si_ms', 'speed-index'],
];

function usage() {
  return `Usage: node tools/fetch-pagespeed.mjs [options]
  --page PATH         Page path to test (repeat; default: ${DEFAULT_PAGES.length} sample page types)
  --runs N            Runs per page and strategy (default 3; the median is reported)
  --strategy S        mobile, desktop or both (default both)
  --output-dir PATH   Parent export folder (default: pagespeed reports)
  --help              Show this help`;
}

function parseArgs(argv) {
  const opts = { pages: [], runs: 3, strategies: ['mobile', 'desktop'], outputDir: path.join(ROOT, 'pagespeed reports') };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const v = argv[i + 1];
    if (a === '--help') { console.log(usage()); process.exit(0); }
    else if (a === '--page' && v) { opts.pages.push(v); i += 1; }
    else if (a === '--runs' && v) { opts.runs = Math.max(1, Math.min(5, Number(v) || 3)); i += 1; }
    else if (a === '--strategy' && v) { opts.strategies = v === 'both' ? ['mobile', 'desktop'] : [v]; i += 1; }
    else if (a === '--output-dir' && v) { opts.outputDir = path.resolve(v); i += 1; }
    else { console.error(`Unknown or incomplete option: ${a}\n${usage()}`); process.exit(2); }
  }
  if (!opts.pages.length) opts.pages = DEFAULT_PAGES;
  if (opts.strategies.some((s) => !['mobile', 'desktop'].includes(s))) { console.error('strategy must be mobile, desktop or both'); process.exit(2); }
  return opts;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runOnce(url, strategy) {
  const q = new URLSearchParams({ url, strategy });
  for (const c of ['performance', 'accessibility', 'best-practices', 'seo']) q.append('category', c);
  const key = process.env.UCM_PAGESPEED_API_KEY;
  if (key) q.set('key', key);
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    let res;
    try {
      res = await fetch(`${API}?${q}`, { signal: AbortSignal.timeout(120000) });
    } catch (e) {
      if (attempt === 3) return { error: `network error (${e.name})` };
      await sleep(5000 * attempt);
      continue;
    }
    if (res.status === 429 || res.status >= 500) {
      if (attempt === 3) return { error: `HTTP ${res.status}` };
      await sleep(15000 * attempt);
      continue;
    }
    if (!res.ok) return { error: `HTTP ${res.status}` };
    const data = await res.json();
    const lh = data.lighthouseResult;
    if (!lh) return { error: 'no Lighthouse result' };
    const row = {};
    for (const [k, c] of [['performance', 'performance'], ['accessibility', 'accessibility'], ['best_practices', 'best-practices'], ['seo', 'seo']]) {
      row[k] = lh.categories?.[c]?.score == null ? '' : Math.round(lh.categories[c].score * 100);
    }
    for (const [k, id] of METRICS) {
      const v = lh.audits?.[id]?.numericValue;
      row[k] = v == null ? '' : (k === 'cls' ? Number(v.toFixed(3)) : Math.round(v));
    }
    row.lcp_element = (lh.audits?.['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet
      || lh.audits?.['largest-contentful-paint-element']?.details?.items?.[0]?.node?.snippet || '').slice(0, 120);
    row.field_data = data.loadingExperience?.overall_category || 'none';
    row.top_opportunities = Object.values(lh.audits || {})
      .filter((a) => a.details?.type === 'opportunity' && (a.details.overallSavingsMs || 0) > 0)
      .sort((a, b) => b.details.overallSavingsMs - a.details.overallSavingsMs)
      .slice(0, 3).map((a) => `${a.title} (${Math.round(a.details.overallSavingsMs)} ms)`).join('; ');
    return row;
  }
  return { error: 'failed' };
}

const median = (xs) => {
  const v = xs.filter((x) => x !== '' && x != null).map(Number).sort((a, b) => a - b);
  if (!v.length) return '';
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : Number(((v[m - 1] + v[m]) / 2).toFixed(3));
};
const csvCell = (x) => `"${String(x ?? '').replace(/"/g, '""')}"`;
const toCsv = (rows, cols) => [cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n';

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '_').slice(0, 15);
  const dir = path.join(opts.outputDir, `${stamp}_pagespeed-api`);
  await mkdir(dir, { recursive: true });
  const runs = [];
  for (const page of opts.pages) {
    for (const strategy of opts.strategies) {
      for (let run = 1; run <= opts.runs; run += 1) {
        const r = await runOnce(SITE + page, strategy);
        runs.push({ page, strategy, run, ...r });
        process.stdout.write(`${page} ${strategy} run ${run}: ${r.error ? `error ${r.error}` : `performance ${r.performance}, LCP ${r.lcp_ms} ms, CLS ${r.cls}`}\n`);
        await sleep(2000);
      }
    }
  }
  const cols = ['performance', 'accessibility', 'best_practices', 'seo', 'fcp_ms', 'lcp_ms', 'tbt_ms', 'cls', 'si_ms'];
  const summary = [];
  for (const page of opts.pages) {
    for (const strategy of opts.strategies) {
      const ok = runs.filter((r) => r.page === page && r.strategy === strategy && !r.error);
      const row = { page, strategy, runs_ok: ok.length };
      for (const c of cols) row[c] = median(ok.map((r) => r[c]));
      row.field_data = ok[0]?.field_data || '';
      row.lcp_element = ok[0]?.lcp_element || '';
      row.top_opportunities = ok[0]?.top_opportunities || '';
      summary.push(row);
    }
  }
  await writeFile(path.join(dir, 'runs.csv'), toCsv(runs, ['page', 'strategy', 'run', 'error', ...cols, 'field_data', 'lcp_element', 'top_opportunities']));
  await writeFile(path.join(dir, 'summary.csv'), toCsv(summary, ['page', 'strategy', 'runs_ok', ...cols, 'field_data', 'lcp_element', 'top_opportunities']));
  await writeFile(path.join(dir, 'manifest.json'), JSON.stringify({
    tool: 'fetch-pagespeed.mjs', source: API, site: SITE, created: new Date().toISOString(),
    pages: opts.pages, strategies: opts.strategies, runs_per_page: opts.runs, api_key_used: Boolean(process.env.UCM_PAGESPEED_API_KEY),
    note: 'Lighthouse lab results via PageSpeed Insights; medians in summary.csv. Field data needs enough real Chrome traffic.',
  }, null, 2));
  console.log(`PageSpeed export complete: ${dir}`);
  for (const s of summary) console.log(`${s.page} [${s.strategy}] perf ${s.performance} | LCP ${s.lcp_ms} ms | TBT ${s.tbt_ms} ms | CLS ${s.cls} | a11y ${s.accessibility} | SEO ${s.seo} | field ${s.field_data} | runs ${s.runs_ok}`);
}

main().catch((e) => { console.error(`PageSpeed export failed: ${e.message}`); process.exit(1); });
