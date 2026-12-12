// UCM-IDEAS-02 Release C (2026-12-11): "Scan several" keeps the camera running and lists each new code,
// with Copy all, Download CSV (formula-safe) and Clear. The list is kept in memory only.
// Plan: projects/universalcodemaker/30_design/ideas-batch-2-plan-2026-12-11.md
import fs from 'node:fs';
import { test, expect } from '../support/fixtures.mjs';

const SCANNER = '/barcode-scanner.html';
const DECODE_TIMEOUT = 20_000;

/** Render a QR code with the Plain Text wizard and return the preview as PNG bytes. */
async function qrPng(studio, page, text) {
  await studio.open('?symbology=qr-code&wizard=text');
  const before = await studio.fingerprint();
  await page.locator('.wizard-input[data-field="text"]').fill(text);
  await studio.waitForChange(before, { what: 'the QR preview' });
  await studio.waitForStableRender();
  return studio.previewPng();
}

/**
 * Stand-in camera showing one of several PNGs: the test sets window.__code to an index, or -1 for an
 * empty white picture (starts empty).
 */
async function switchingCamera(page, pngs) {
  await page.addInitScript((list) => {
    window.__code = -1;
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      const imgs = await Promise.all(list.map(async (b64) => {
        const img = new Image();
        img.src = 'data:image/png;base64,' + b64;
        await img.decode();
        return img;
      }));
      const draw = () => {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, 1280, 720);
        const img = imgs[window.__code];
        if (!img) return;
        const s = Math.min(420 / img.width, 300 / img.height);
        ctx.drawImage(img, 640 - (img.width * s) / 2, 360 - (img.height * s) / 2, img.width * s, img.height * s);
      };
      draw();
      const stream = canvas.captureStream(15);
      setInterval(draw, 60);
      const track = stream.getVideoTracks()[0];
      track.getCapabilities = () => ({});
      track.getSettings = () => ({ deviceId: 'cam-0' });
      track.applyConstraints = async () => {};
      return stream;
    };
    navigator.mediaDevices.enumerateDevices = async () => [{ kind: 'videoinput', deviceId: 'cam-0', label: '', groupId: '' }];
  }, pngs.map((p) => p.toString('base64')));
}

const show = (page, i) => page.evaluate((n) => { window.__code = n; }, i);

/**
 * Blank the stand-in camera and wait until the video element really shows the empty picture. The
 * canvas redraws every 60 ms and the stream runs at 15 fps, so the old code can stay on screen for a
 * frame or two; a step that depends on the mode (Scan several on or off) must not start before then.
 */
async function showBlank(page) {
  await show(page, -1);
  await expect.poll(() => page.evaluate(() => {
    const v = document.getElementById('scan-video');
    if (!v || !v.videoWidth) return false;
    const c = document.createElement('canvas');
    c.width = 42;
    c.height = 30;
    const x = c.getContext('2d');
    // The code is drawn inside a 420 x 300 box at the centre of a 1280 x 720 picture.
    const sx = v.videoWidth / 1280;
    const sy = v.videoHeight / 720;
    x.drawImage(v, 430 * sx, 210 * sy, 420 * sx, 300 * sy, 0, 0, 42, 30);
    return x.getImageData(0, 0, 42, 30).data.every((d, i) => i % 4 === 3 || d > 240);
  }), { message: 'the camera picture still shows the previous code' }).toBe(true);
}
const rowTexts = (page) => page.locator('#scan-list-items .scan-list-text').allTextContents();

async function startSeveral(page) {
  await page.goto(SCANNER);
  await expect(page.locator('#scan-list')).toBeHidden();
  await page.locator('#scan-camera-btn').click();
  await expect(page.locator('#scan-camera-box')).toBeVisible();
  const toggle = page.locator('#scan-several');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#scan-list')).toBeVisible();
  await expect(page.locator('#scan-list-count')).toHaveText('0 scanned');
  await expect(page.locator('#scan-list-csv')).toBeDisabled();
  await expect(page.locator('.scan-list-note')).toHaveText('The list is kept only while this page is open.');
}

test.describe('SEV · Scan several (UCM-IDEAS-02 Release C)', () => {
  test.use({ permissions: ['camera', 'clipboard-read', 'clipboard-write'] });

  test('SEV-01 two codes in turn are each listed once; the camera keeps running; a code after another code is listed again', async ({ studio, page }) => {
    test.setTimeout(90_000);
    const a = await qrPng(studio, page, 'SEVERAL-A');
    const b = await qrPng(studio, page, 'SEVERAL-B');
    await switchingCamera(page, [a, b]);
    await startSeveral(page);
    await expect(page.locator('#scan-status')).toContainText('Scan several is on', { timeout: DECODE_TIMEOUT });

    await show(page, 0);
    await expect(page.locator('#scan-list-count')).toHaveText('1 scanned', { timeout: DECODE_TIMEOUT });
    await expect(page.locator('#scan-status')).toHaveText('Code added (1 scanned).');
    await expect(page.locator('#scan-camera-box')).toBeVisible();
    expect(await page.evaluate(() => document.querySelector('#scan-video').paused), 'camera keeps running').toBe(false);
    await expect(page.locator('.scan-result'), 'no single-scan result card').toHaveCount(0);
    // The same code held in view is not added again.
    await page.waitForTimeout(1500);
    await expect(page.locator('#scan-list-count')).toHaveText('1 scanned');

    await show(page, 1);
    await expect(page.locator('#scan-list-count')).toHaveText('2 scanned', { timeout: DECODE_TIMEOUT });
    await show(page, 0);
    await expect(page.locator('#scan-list-count')).toHaveText('3 scanned', { timeout: DECODE_TIMEOUT });
    expect(await rowTexts(page), 'newest first').toEqual(['SEVERAL-A', 'SEVERAL-B', 'SEVERAL-A']);
    await expect(page.locator('#scan-list-items .scan-list-format').first()).toHaveText('QR Code');
  });

  test('SEV-02 the same code is listed again after 2 seconds out of view', async ({ studio, page }) => {
    test.setTimeout(60_000);
    const a = await qrPng(studio, page, 'SEVERAL-AGAIN');
    await switchingCamera(page, [a]);
    await startSeveral(page);
    await show(page, 0);
    await expect(page.locator('#scan-list-count')).toHaveText('1 scanned', { timeout: DECODE_TIMEOUT });
    await showBlank(page);
    await page.waitForTimeout(2600);
    await expect(page.locator('#scan-list-count')).toHaveText('1 scanned');
    await show(page, 0);
    await expect(page.locator('#scan-list-count')).toHaveText('2 scanned', { timeout: DECODE_TIMEOUT });
  });

  test('SEV-03 Copy all, Download CSV (formula guard) and Clear', async ({ studio, page }) => {
    test.setTimeout(90_000);
    const plain = await qrPng(studio, page, 'LOT "7" 42');
    const formula = await qrPng(studio, page, '=HYPERLINK("http://example.com")');
    await switchingCamera(page, [plain, formula]);
    await startSeveral(page);
    await show(page, 0);
    await expect(page.locator('#scan-list-count')).toHaveText('1 scanned', { timeout: DECODE_TIMEOUT });
    await show(page, 1);
    await expect(page.locator('#scan-list-count')).toHaveText('2 scanned', { timeout: DECODE_TIMEOUT });
    await page.locator('#scan-camera-stop').click();
    await expect(page.locator('#scan-list'), 'list stays after the camera stops').toBeVisible();

    await page.locator('#scan-list-copy').click();
    await expect(page.locator('#scan-list-copy')).toHaveText('Copied');
    // One code per line (the Windows clipboard turns \n into \r\n).
    expect((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n')).toBe('LOT "7" 42\n=HYPERLINK("http://example.com")');

    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#scan-list-csv').click()]);
    expect(download.suggestedFilename()).toMatch(/^scanned-codes-\d{12}\.csv$/);
    const csv = fs.readFileSync(await download.path(), 'utf8');
    const lines = csv.replace(/^\ufeff/, '').split('\r\n');
    expect(lines[0]).toBe('"text","format","time"');
    expect(lines[1]).toMatch(/^"LOT ""7"" 42","QR Code","\d{4}-\d\d-\d\d \d\d:\d\d:\d\d"$/);
    expect(lines[2], 'formula starts with an apostrophe').toMatch(/^"'=HYPERLINK\(""http:\/\/example\.com""\)","QR Code",/);
    expect(lines[3]).toBe('');

    await page.locator('#scan-list-clear').click();
    await expect(page.locator('#scan-list-clear')).toHaveText('Tap again to clear');
    await expect(page.locator('#scan-list-count')).toHaveText('2 scanned');
    await page.locator('#scan-list-clear').click();
    await expect(page.locator('#scan-list-count')).toHaveText('0 scanned');
    await expect(page.locator('#scan-list-items li')).toHaveCount(0);
    await expect(page.locator('#scan-list-csv')).toBeDisabled();
  });

  test('SEV-04 switching Scan several off returns to single scans; the list stays', async ({ studio, page }) => {
    test.setTimeout(90_000);
    const a = await qrPng(studio, page, 'SEVERAL-ONE');
    const b = await qrPng(studio, page, 'SINGLE-AFTER');
    await switchingCamera(page, [a, b]);
    await startSeveral(page);
    await show(page, 0);
    await expect(page.locator('#scan-list-count')).toHaveText('1 scanned', { timeout: DECODE_TIMEOUT });
    await showBlank(page);
    await page.locator('#scan-several').click();
    await expect(page.locator('#scan-several')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#scan-status')).toContainText('Point the camera');
    await show(page, 1);
    await expect(page.locator('#scan-status')).toHaveText('Code found.', { timeout: DECODE_TIMEOUT });
    await expect(page.locator('.scan-result-text')).toHaveText('SINGLE-AFTER', { timeout: DECODE_TIMEOUT });
    await expect(page.locator('#scan-camera-box')).toBeHidden();
    await expect(page.locator('#scan-list')).toBeVisible();
    expect(await rowTexts(page)).toEqual(['SEVERAL-ONE']);
  });

  test('SEV-05 the list stops at 500 codes; every formula start character is guarded', async ({ page }) => {
    await page.goto(SCANNER);
    const out = await page.evaluate(async () => {
      const m = await import('/js/reader/scan-list.js?v=3.42');
      const el = (tag) => document.createElement(tag);
      const dom = { box: el('section'), count: el('h2'), items: el('ol'), copy: el('button'), csv: el('button'), clear: el('button') };
      const list = m.createScanList(dom, (f) => f);
      const codes = Array.from({ length: 501 }, (_, i) => ({ text: `C${i}`, format: 'QRCode' }));
      const added = list.add(codes);
      return {
        max: m.MAX_ROWS, added, size: list.size(), full: list.full(), count: dom.count.textContent,
        cells: ['=1', '+1', '-1', '@x', '\tx', '\rx', 'a=1', ''].map(m.csvCell)
      };
    });
    expect(out.max).toBe(500);
    expect(out.added).toBe(500);
    expect(out.size).toBe(500);
    expect(out.full).toBe(true);
    expect(out.count).toBe('500 scanned');
    expect(out.cells).toEqual(['"\'=1"', '"\'+1"', '"\'-1"', '"\'@x"', '"\'\tx"', '"\'\rx"', '"a=1"', '""']);
  });

  test('SEV-06 the scanner page explains Scan several, with two FAQs in the page and in the FAQ data (UCM-KW-04)', async ({ page }) => {
    await page.goto(SCANNER);
    await expect(page.locator('h2', { hasText: 'Scan several codes and save them as a list' })).toHaveCount(1);
    await expect(page.locator('h3', { hasText: 'Can I scan several barcodes at once?' })).toHaveCount(1);
    await expect(page.locator('h3', { hasText: 'Can I scan barcodes into Excel?' })).toHaveCount(1);
    const names = await page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')]
      .map((s) => JSON.parse(s.textContent)).filter((d) => d['@type'] === 'FAQPage')
      .flatMap((d) => d.mainEntity.map((q) => q.name)));
    expect(names).toContain('Can I scan several barcodes at once?');
    expect(names).toContain('Can I scan barcodes into Excel?');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /several in a row with a CSV download/);
  });
});
