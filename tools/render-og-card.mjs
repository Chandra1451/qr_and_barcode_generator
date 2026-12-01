// Render tools/og-card.html to assets/og-preview.png (1200x630). Usage (repo root): node tools/render-og-card.mjs
// Uses the Playwright copy installed for the tests (tests/e2e/node_modules). After a change, raise the
// og-preview.png ?v= on every page (tools/generate-seo-pages.js and the root pages); STATIC-OG-01 checks it.
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(root, 'tests/e2e/package.json'));
const { chromium } = require('@playwright/test');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.join(root, 'tools/og-card.html')).href);
await page.evaluate(() => document.fonts.ready);
const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family));
if (!fonts.some((f) => f.includes('Space Grotesk')) || !fonts.some((f) => f.includes('Nunito'))) throw new Error(`fonts not loaded: ${fonts.join(', ')}`);
await page.screenshot({ path: path.join(root, 'assets/og-preview.png'), clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
console.log('assets/og-preview.png written (1200x630)');
