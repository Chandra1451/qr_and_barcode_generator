// SCANNER FOR WORK (UCM-SCAN-02, 2026-12-27): sound and vibration buttons that start off, check digits in words,
// GS1 codes split into parts, and comparing scans with an expected code.
// Plan: projects/universalcodemaker/30_design/phone-findings-plan-2026-12-27.md (release 2)

import { test, expect } from '../support/fixtures.mjs';

const SCANNER = '/barcode-scanner.html';
const DECODE_TIMEOUT = 20_000;

/** Draws barcodes with the site's own library: [[type, text], ...] -> data URLs. */
async function draw(page, codes) {
  await page.addScriptTag({ url: '/js/vendor/bwip-js-min.js' });
  return page.evaluate((list) => list.map(([bcid, text]) => {
    const c = document.createElement('canvas');
    window.bwipjs.toCanvas(c, { bcid, text, scale: 3, paddingwidth: 12, paddingheight: 12, backgroundcolor: 'FFFFFF' });
    return c.toDataURL();
  }), codes);
}

/** Opens the scanner; counts beeps and vibrations instead of making them. */
async function open(page) {
  await page.addInitScript(() => {
    window.beeps = [];
    window.buzzes = [];
    const start = window.OscillatorNode?.prototype.start;
    if (start) OscillatorNode.prototype.start = function (...a) { window.beeps.push(this.frequency.value); return start.apply(this, a); };
    navigator.vibrate = (p) => { window.buzzes.push(p); return true; };
  });
  await page.goto(SCANNER);
  await expect(page.locator('#scanner-app')).toHaveAttribute('data-ready', 'true');
}

async function scanFile(page, url) {
  await page.setInputFiles('#scan-file', { name: 'code.png', mimeType: 'image/png', buffer: Buffer.from(url.split(',')[1], 'base64') });
  await expect(page.locator('#scan-status')).toHaveAttribute('data-kind', 'ok', { timeout: DECODE_TIMEOUT });
  await expect(page.locator('.scan-result')).toHaveCount(1);
}

/** A stand-in camera that shows one of the pictures; window.showing picks it (-1 shows nothing). */
async function fakeCamera(page, urls) {
  await page.evaluate((list) => {
    window.showing = -1;
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      const images = await Promise.all(list.map(async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; }));
      const paint = () => {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, 1280, 720);
        const img = images[window.showing];
        if (!img) return;
        const s = Math.min(900 / img.width, 300 / img.height);
        ctx.drawImage(img, 640 - (img.width * s) / 2, 360 - (img.height * s) / 2, img.width * s, img.height * s);
      };
      paint();
      setInterval(paint, 60);
      return canvas.captureStream(15);
    };
  }, urls);
}

test.describe('TOOLS · GS1 and check digits', () => {
  test('TOOLS-01 a GS1-128 code is split into named parts, with the date in words', async ({ page }) => {
    await open(page);
    const [url] = await draw(page, [['gs1-128', '(01)09506000134352(17)271231(10)ABC123(3103)001750']]);
    await scanFile(page, url);
    const parts = page.locator('.scan-gs1');
    await expect(parts.locator('dt')).toHaveText(['Product number (GTIN) (01)', 'Expiry date (17)', 'Batch or lot (10)', 'Net weight (3103)']);
    await expect(parts.locator('dd').nth(0)).toContainText('09506000134352');
    await expect(parts.locator('dd').nth(0)).toContainText('Check digit is correct');
    await expect(parts.locator('dd').nth(1)).toContainText('31 December 2027');
    await expect(parts.locator('dd').nth(1)).toContainText('271231');
    await expect(parts.locator('dd').nth(2)).toHaveText('ABC123');
    await expect(parts.locator('dd').nth(3)).toContainText('1.750 kg');
  });

  test('TOOLS-02 a 14-digit ITF barcode says when its last digit is wrong, and when it is right', async ({ page }) => {
    await open(page);
    const [bad, good, plain] = await draw(page, [['interleaved2of5', '10012345000018'], ['interleaved2of5', '10012345000017'], ['code128', '(01)NOT-GS1']]);
    await scanFile(page, bad);
    await expect(page.locator('.scan-result-check')).toContainText('the last digit should be 7, not 8');
    await scanFile(page, good);
    await expect(page.locator('.scan-result-check')).toContainText('Check digit 7 is correct');
    await scanFile(page, plain);
    await expect(page.locator('.scan-result-text')).toHaveText('(01)NOT-GS1');
    await expect(page.locator('.scan-gs1'), 'ordinary text is not taken for GS1').toHaveCount(0);
  });

  test('TOOLS-03 dates, GS1 check digits and number forms', async ({ page }) => {
    await open(page);
    const out = await page.evaluate(async () => {
      const src = document.querySelector('script[src*="js/reader/scanner.js"]').src;
      const code = await (await fetch(src)).text();
      const m = await import(new URL(code.match(/\.\/scan-tools\.js\?v=[\d.]+/)[0], src).href);
      const bytes = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));
      const gs1 = (text, raw) => ({ contentType: 'GS1', format: 'Code128', text, bytes: bytes(raw) });
      return {
        dates: [m.gs1Date('271200', 2026), m.gs1Date('770101', 2026), m.gs1Date('760101', 2026), m.gs1Date('271301', 2026), m.gs1Date('270230', 2026)],
        wrong: m.gs1Parts(gs1('(01)09506000134353', '0109506000134353'))[0].check,
        brackets: m.gs1Parts(gs1('(10)A(21)B', '10A(21)B')).length,
        upce: [m.expandUpcE('01234565'), m.expandUpcE('04252614')],
        match: [
          m.matchesExpected({ format: 'UPCA', text: '036000291452' }, '0036000291452'),
          m.matchesExpected({ format: 'UPCE', text: '0012345000065' }, '01234565'),
          m.matchesExpected(gs1('(10)A(21)B', '10A\u001d21B'), '10A21B'),
          m.matchesExpected({ format: 'QRCode', text: 'one\ntwo' }, ' onetwo '),
          m.matchesExpected({ format: 'Code128', text: 'abc' }, 'ABC'),
          m.matchesExpected({ format: 'Code128', text: '0123' }, '123')
        ]
      };
    });
    expect(out.dates).toEqual(['December 2027', '1 January 1977', '1 January 2076', '', '']);
    expect(out.wrong).toEqual({ ok: false, found: '3', expected: '2' });
    expect(out.brackets, 'a value with brackets is left whole').toBe(0);
    expect(out.upce).toEqual(['012345000065', '042100005264']);
    expect(out.match).toEqual([true, true, true, true, false, false]);
  });
});

test.describe('TOOLS · compare', () => {
  test('TOOLS-10 "Compare others with this" checks the next scans; HTML in the expected code stays text', async ({ page }) => {
    await open(page);
    const [a, b] = await draw(page, [['code128', 'PART-100'], ['code128', 'PART-200']]);
    await scanFile(page, a);
    await expect(page.locator('.scan-match')).toBeHidden();
    await page.getByRole('button', { name: 'Compare others with this' }).click();
    await expect(page.locator('#scan-expected')).toHaveValue('PART-100');
    await expect(page.locator('.scan-match')).toHaveText('Matches the expected code');
    await scanFile(page, b);
    await expect(page.locator('.scan-match')).toHaveText('Does not match. Expected: PART-100');
    await page.locator('#scan-expected').fill('<img src=x onerror=alert(1)>');
    await expect(page.locator('.scan-match')).toContainText('Expected: <img src=x');
    await expect(page.locator('.scan-match img')).toHaveCount(0);
    await page.locator('#scan-expected-clear').click();
    await expect(page.locator('.scan-match')).toBeHidden();
    const stored = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
    expect(stored, 'the expected code is not kept').not.toContain('PART-100');
  });

  test('TOOLS-11 Scan several: each row and the CSV say match or no match', async ({ page }) => {
    await open(page);
    const urls = await draw(page, [['code128', 'PART-100'], ['code128', 'PART-200']]);
    await fakeCamera(page, urls);
    await page.locator('#scan-compare summary').click();
    await page.locator('#scan-expected').fill('PART-100');
    await page.locator('#scan-camera-btn').click();
    await page.locator('#scan-several').click();
    await page.evaluate(() => { window.showing = 0; });
    await expect(page.locator('#scan-status')).toHaveText('Code added (1 scanned). It matches the expected code.', { timeout: DECODE_TIMEOUT });
    await page.evaluate(() => { window.showing = 1; });
    await expect(page.locator('#scan-status')).toHaveText('Code added (2 scanned). It does not match the expected code.', { timeout: DECODE_TIMEOUT });
    await expect(page.locator('.scan-list-match')).toHaveText(['No match', 'Match']);
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#scan-list-csv').click()]);
    const chunks = [];
    for await (const c of await download.createReadStream()) chunks.push(c);
    const lines = Buffer.concat(chunks).toString('utf8').trim().split('\r\n');
    expect(lines[0]).toContain('"match"');
    expect(lines[1]).toMatch(/"PART-100".*"yes"$/);
    expect(lines[2]).toMatch(/"PART-200".*"no"$/);
  });
});

test.describe('TOOLS · sound and vibration', () => {
  test('TOOLS-20 both start off and a scan is silent; turned on, a scan beeps; the choice is remembered', async ({ page }) => {
    await open(page);
    const urls = await draw(page, [['code128', 'PART-100'], ['code128', 'PART-200']]);
    await fakeCamera(page, urls);
    const sound = page.locator('#scan-sound');
    await page.locator('#scan-camera-btn').click();
    await expect(sound).toHaveText('Sound: off');
    await page.locator('#scan-several').click();
    await page.evaluate(() => { window.showing = 0; });
    await expect(page.locator('#scan-list-count')).toHaveText('1 scanned', { timeout: DECODE_TIMEOUT });
    expect(await page.evaluate(() => [window.beeps, window.buzzes])).toEqual([[], []]);

    await sound.click();
    await expect(sound).toHaveText('Sound: on');
    expect(await page.evaluate(() => window.beeps.length), 'one beep to show what it is').toBe(1);
    await page.evaluate(() => { window.showing = 1; });
    await expect(page.locator('#scan-list-count')).toHaveText('2 scanned', { timeout: DECODE_TIMEOUT });
    await expect.poll(() => page.evaluate(() => window.beeps.length)).toBe(2);

    await page.reload();
    await page.locator('#scan-camera-btn').waitFor();
    await expect(sound).toHaveText('Sound: on');
    expect(await page.evaluate(() => localStorage.getItem('ucm_scan_feedback'))).toBe('{"sound":true,"vibration":false}');
  });

  test('TOOLS-21 Vibration shows only on devices that can vibrate', async ({ page }) => {
    await open(page);
    const touch = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
    const button = page.locator('#scan-vibration');
    expect(await button.evaluate((b) => b.hidden)).toBe(!touch);
    await fakeCamera(page, []);
    await page.locator('#scan-camera-btn').click();
    await expect(page.locator('#scan-camera-box')).toBeVisible();
    // Phones turn it on and feel it once; laptops never see the button.
    const shown = await button.isVisible();
    expect(shown).toBe(touch);
    await button.evaluate((b) => { if (!b.hidden) b.click(); });
    expect(await page.evaluate(() => window.buzzes)).toEqual(touch ? [60] : []);
  });
});
