// STUDIO START (UCM-FIX-02): "Download PNG sometimes does nothing until I reload" (owner, iPhone, 2026-12-27).
// The buttons are in the page before the script that runs them. These tests delay or refuse that script.

import fs from 'node:fs';
import { test, expect } from '../support/fixtures.mjs';

const SCRIPT = /\/js\/bundles\/studio\.js/;
const png = (page) => page.locator('#btn-download-png');
const panel = (page) => page.locator('#preview-loading');
const reload = (page) => page.locator('#btn-studio-reload');

/** Click Download PNG and check that a real PNG was saved. */
async function savesPng(page) {
  await expect(png(page)).toBeEnabled({ timeout: 20_000 });
  const [download] = await Promise.all([page.waitForEvent('download'), png(page).click()]);
  expect(fs.readFileSync(await download.path()).subarray(1, 4).toString()).toBe('PNG');
}

test('START-01 a late script: the buttons say they are getting ready, then the download works', async ({ page }) => {
  let release;
  const gate = new Promise((r) => { release = r; });
  await page.route(SCRIPT, async (route) => { await gate; await route.continue(); });
  await page.goto('/index.html', { waitUntil: 'commit' });
  for (const id of ['png', 'svg']) {
    await expect(page.locator(`#btn-download-${id}`)).toBeDisabled();
    await expect(page.locator(`#btn-download-${id} .btn-wait`)).toHaveCSS('visibility', 'visible');
  }
  for (const id of ['btn-copy-clipboard', 'btn-open-pdf-modal', 'btn-open-label-modal']) await expect(page.locator(`#${id}`)).toBeDisabled();
  await expect(panel(page)).toContainText('Getting the code studio ready');
  await expect(reload(page)).toBeHidden();
  release();
  await expect(png(page)).toBeEnabled({ timeout: 20_000 });
  await expect(page.locator('#btn-download-png .btn-wait')).toHaveCSS('visibility', 'hidden');
  await expect(panel(page)).toBeHidden();
  await savesPng(page);
});

test('START-02 a normal load: every button is on, nothing is left over from the wait', async ({ page }) => {
  await page.goto('/index.html');
  await savesPng(page);
  await expect(panel(page)).toBeHidden();
  await expect(page.locator('[data-waiting]')).toHaveCount(0);
  await expect(page.locator('#btn-download-eps')).toHaveAttribute('title', /^EPS vector file/);
});

test.describe('the script is refused', () => {
  test.use({ allowConsoleErrors: [/studio\.js|Failed to load resource|429/] });

  test('START-03 refused once: the page tries again by itself and the download works', async ({ page }) => {
    const asked = [];
    await page.route(SCRIPT, (route) => {
      asked.push(route.request().url());
      return asked.length === 1 ? route.fulfill({ status: 429, body: '' }) : route.continue();
    });
    await page.goto('/index.html');
    await savesPng(page);
    expect(asked).toHaveLength(2);
    expect(asked[1]).toMatch(/\?v=[\d.]+&retry=1$/);
    await expect(panel(page)).toBeHidden();
  });

  test('START-04 refused every time: a plain message and a Reload button that works', async ({ page }) => {
    let refuse = true;
    let asked = 0;
    await page.route(SCRIPT, (route) => { asked += 1; return refuse ? route.fulfill({ status: 429, body: '' }) : route.continue(); });
    await page.goto('/index.html');
    await expect(panel(page)).toContainText("The code studio didn't load", { timeout: 15_000 });
    expect(asked).toBe(3);
    await expect(png(page)).toBeDisabled();
    await expect(page.locator('#btn-download-png .btn-wait')).toHaveCSS('visibility', 'hidden');
    await expect(page.locator('#preview-status')).toContainText("didn't load");
    refuse = false;
    await reload(page).click();
    await savesPng(page);
  });
});

test.describe('saved files', () => {
test.use({ allowConsoleErrors: [/^Failed to load resource(: net::ERR_FILE_NOT_FOUND)?$/] }); // the last check reads a file that is gone on purpose

test('START-05 a saved file can still be read half a minute after the tap', async ({ page }) => {
  await page.clock.install();
  await page.addInitScript(() => {
    const make = URL.createObjectURL.bind(URL);
    window.saved = [];
    URL.createObjectURL = (blob) => { const url = make(blob); window.saved.push({ url, type: blob.type }); return url; };
  });
  await page.goto('/index.html');
  await expect(png(page)).toBeEnabled({ timeout: 20_000 });
  await page.evaluate(() => { window.saved.length = 0; });
  await Promise.all([page.waitForEvent('download'), png(page).click()]);
  const readable = () => page.evaluate(async () => {
    const file = window.saved.filter((s) => s.type === 'image/png').pop();
    return fetch(file.url).then((r) => r.blob()).then((b) => b.size > 0, () => false);
  });
  await page.clock.fastForward(30_000);
  expect(await readable()).toBe(true);
  await page.clock.fastForward(40_000);
  expect(await readable(), 'and it is cleaned up in the end').toBe(false);
});
});
