// BARCODE & QR SCANNER (barcode-scanner.html)
//
// The scanner must read what the studio makes, and it must stay private and safe:
// nothing is uploaded, the reader never comes from a third-party CDN, decoded text is
// never treated as HTML, only http(s) links can be opened, and the hand-off to the
// studio never puts the decoded text in a URL.

import { test, expect } from '../support/fixtures.mjs';
import { PNG } from 'pngjs';
import { BARCODE_GENERATORS, expectedScanText, normaliseScan } from '../support/catalog.mjs';

const SCANNER = '/barcode-scanner.html';

// Chromium's built-in fake camera (a moving test pattern) for SCAN-31; harmless elsewhere.
test.use({ launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] } });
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

async function scanPng(page, png, name = 'code.png') {
  await page.goto(SCANNER);
  await expect(page.locator('#scanner-app'), 'scanner script started (if not, see console-and-network-problems)').toHaveAttribute('data-ready', 'true');
  await page.setInputFiles('#scan-file', { name, mimeType: 'image/png', buffer: png });
  await expect(page.locator('#scan-status')).toHaveAttribute('data-kind', /ok|error/, { timeout: DECODE_TIMEOUT });
}

const resultTexts = (page) => page.locator('.scan-result-text').allTextContents();

test.describe('SCAN · reads what the studio makes', () => {
  for (const g of BARCODE_GENERATORS) {
    test(`SCAN-01 ${g.id}: a studio PNG is read back to its payload`, async ({ studio, page }) => {
      await studio.open(`?symbology=${g.id}`);
      const png = await studio.previewPng();
      await scanPng(page, png);
      const texts = (await resultTexts(page)).map((t) => normaliseScan(g.id, t));
      expect(texts).toContain(normaliseScan(g.id, expectedScanText(g.id, g.defaultPayload)));
      // The format name is shown in words (not a library identifier such as "EAN13"), and the
      // hand-off opens the same generator (catches format-name changes in zxing-wasm upgrades).
      await expect(page.locator('.scan-result .scan-chip').first()).not.toHaveText(/^(QRCode|QRCodeModel2|DataMatrix|AztecCode|Code128|Code39|Code39Std|EAN13|UPCA|ISBN|ITF|ITF14)$/);
      await page.getByRole('button', { name: 'Create a copy in Studio' }).first().click();
      await page.waitForURL(/index\.html\?from=scanner$/);
      await expect.poll(async () => (await studio.appState())?.generatorId, { message: 'studio generator after hand-off' }).toBe(g.id);
    });
  }

  test('SCAN-02 qr-code: multi-line UTF-8 text is read back exactly', async ({ studio, page }) => {
    const text = 'Line one\nZweite Zeile – ünïcödé ✓\n第三行';
    await scanPng(page, await qrPng(studio, page, text));
    expect(await resultTexts(page)).toContain(text);
  });

  test('SCAN-03 an image without a code says so', async ({ page }) => {
    const white = new PNG({ width: 64, height: 64 });
    white.data.fill(255);
    const blank = PNG.sync.write(white);
    await scanPng(page, blank, 'blank.png');
    await expect(page.locator('#scan-status')).toHaveAttribute('data-kind', 'error');
    await expect(page.locator('#scan-status')).toContainText('No QR code or barcode found');
    await expect(page.locator('.scan-result')).toHaveCount(0);
  });

  test('SCAN-04 a non-image file is refused without decoding', async ({ page }) => {
    await page.goto(SCANNER);
    await page.setInputFiles('#scan-file', { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
    await expect(page.locator('#scan-status')).toContainText('not an image');
  });
});

test.describe('SCAN · privacy', () => {
  test('SCAN-10 the reader loads only from this site and nothing about the scan is sent anywhere', async ({ studio, page, netLog, baseURL }) => {
    const secret = 'PRIVATE-SCAN-TEST-7f3a91';
    const png = await qrPng(studio, page, secret);
    netLog.length = 0;
    await scanPng(page, png);
    expect(await resultTexts(page)).toContain(secret);

    const origin = new URL(baseURL).origin;
    const readerRequests = netLog.filter((r) => /zxing/i.test(r.url));
    expect(readerRequests.length, 'the reader should have been loaded').toBeGreaterThan(0);
    for (const r of readerRequests) expect(new URL(r.url).origin, `reader file from another host: ${r.url}`).toBe(origin);

    const leaks = netLog.filter((r) => r.url.includes(secret) || r.postData.includes(secret) || (r.method !== 'GET' && new URL(r.url).origin === origin));
    expect(leaks, 'decoded text must never leave the browser').toEqual([]);
    const thirdParty = netLog.filter((r) => !r.url.startsWith(origin) && !/^data:|^blob:/.test(r.url)
      && !/googlesyndication|doubleclick|adservice\.google|googletagmanager|google-analytics|cloudflareinsights|fonts\.g/.test(r.url));
    expect(thirdParty.map((r) => r.url), 'unexpected third-party requests').toEqual([]);
  });

  test('SCAN-13 a UPI QR shows its UPI ID, name, amount and note as plain text', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code&wizard=upi');
    const before = await studio.fingerprint();
    const field = (id) => page.locator(`#wizard-form-container .wizard-input[data-field="${id}"]`);
    await field('vpa').fill('shop@upi');
    await field('payeeName').fill('Corner <b>Store</b>');
    await field('amount').fill('150');
    await field('note').fill('Table 4');
    await studio.waitForChange(before, { what: 'UPI fields' });
    await studio.waitForStableRender();
    const png = await studio.previewPng();
    await scanPng(page, png);
    await expect(page.locator('.scan-upi dt')).toHaveText(['UPI ID', 'Payee name', 'Amount', 'Note']);
    await expect(page.locator('.scan-upi dd')).toHaveText(['shop@upi', 'Corner <b>Store</b>', '150 INR', 'Table 4']);
    // Decoded text is untrusted: markup in it must stay text.
    await expect(page.locator('.scan-upi b')).toHaveCount(0);
  });

  test('SCAN-11 "Create a copy in Studio" keeps the text out of the URL and loads it into the studio', async ({ studio, page, netLog }) => {
    const secret = 'HANDOFF-TEST-4c2d';
    await scanPng(page, await qrPng(studio, page, secret));
    netLog.length = 0;
    await page.getByRole('button', { name: 'Create a copy in Studio' }).click();
    await page.waitForURL(/index\.html\?from=scanner$/);
    await expect(page.locator('.wizard-input[data-field="text"]')).toHaveValue(secret);
    expect(netLog.filter((r) => r.url.includes(secret)), 'the decoded text appeared in a request URL').toEqual([]);
    expect(await page.evaluate(() => sessionStorage.getItem('ucm_scan_handoff')), 'hand-off must be deleted after use').toBeNull();
  });

  test('SCAN-12 barcode hand-off selects the matching generator', async ({ studio, page }) => {
    await studio.open('?symbology=code-128');
    await studio.page.locator('#payload-input').fill('SCAN-HANDOFF-128');
    await studio.waitForStableRender();
    await scanPng(page, await studio.previewPng());
    await page.getByRole('button', { name: 'Create a copy in Studio' }).click();
    await page.waitForURL(/from=scanner/);
    await expect(page.locator('#symbology-select')).toHaveValue('code-128');
    await expect(page.locator('#payload-input')).toHaveValue('SCAN-HANDOFF-128');
  });
});

test.describe('SCAN · untrusted content is handled safely', () => {
  test('SCAN-20 HTML inside a code is shown as text and never runs', async ({ studio, page }) => {
    const evil = '<img src=x onerror="window.__scanXss=1"><script>window.__scanXss=2</script>';
    await scanPng(page, await qrPng(studio, page, evil));
    expect(await resultTexts(page)).toContain(evil);
    await expect(page.locator('#scan-results img, #scan-results script')).toHaveCount(0);
    expect(await page.evaluate(() => window.__scanXss)).toBeUndefined();
  });

  test('SCAN-21 an https link gets a safe Open button and a phishing warning', async ({ studio, page }) => {
    await scanPng(page, await qrPng(studio, page, 'https://example.com/menu?table=4'));
    const open = page.getByRole('link', { name: 'Open example.com' });
    await expect(open).toHaveAttribute('href', 'https://example.com/menu?table=4');
    await expect(open).toHaveAttribute('target', '_blank');
    await expect(open).toHaveAttribute('rel', /noopener/);
    await expect(open).toHaveAttribute('rel', /noreferrer/);
    await expect(page.locator('.scan-result-warning')).toContainText('example.com');
  });

  for (const bad of ['javascript:alert(1)', 'data:text/html,<b>x</b>', 'file:///etc/passwd']) {
    test(`SCAN-22 "${bad.split(':')[0]}:" content is never turned into a link`, async ({ studio, page }) => {
      await scanPng(page, await qrPng(studio, page, bad));
      expect(await resultTexts(page)).toContain(bad);
      await expect(page.locator('#scan-results a')).toHaveCount(0);
    });
  }
});

test.describe('SCAN · page', () => {
  test('SCAN-30 camera button is offered, and the upload control is keyboard reachable', async ({ page }) => {
    await page.goto(SCANNER);
    await expect(page.locator('#scan-camera-btn')).toBeVisible();
    await expect(page.locator('#scan-camera-box')).toBeHidden();
    await page.locator('#scan-file').focus();
    await expect(page.locator('#scan-file')).toBeFocused();
  });
});

test.describe('SCAN · camera (browser fake camera)', () => {
  test.use({ permissions: ['camera'] });

  test('SCAN-31 the camera starts on request and Stop really releases it', async ({ page }) => {
    await page.goto(SCANNER);
    await page.locator('#scan-camera-btn').click();
    await expect(page.locator('#scan-camera-box')).toBeVisible();
    await expect(page.locator('#scan-status')).toContainText('Point the camera');
    await expect.poll(() => page.evaluate(() => {
      const v = document.querySelector('#scan-video');
      return v.srcObject?.getVideoTracks()[0]?.readyState ?? 'none';
    })).toBe('live');
    // Only video is requested, never the microphone.
    expect(await page.evaluate(() => document.querySelector('#scan-video').srcObject.getAudioTracks().length)).toBe(0);

    const track = await page.evaluateHandle(() => document.querySelector('#scan-video').srcObject.getVideoTracks()[0]);
    await page.locator('#scan-camera-stop').click();
    await expect(page.locator('#scan-camera-box')).toBeHidden();
    expect(await track.evaluate((t) => t.readyState)).toBe('ended');
  });
});

// UCM-SCAN-01: the scanner on phones.
test.describe('SCAN · phones (UCM-SCAN-01)', () => {
  test('SCAN-50 on a small phone the camera button comes first and sits inside the first screen; wording fits the device', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto(SCANNER);
    const cam = await page.locator('#scan-camera-btn').boundingBox();
    const drop = await page.locator('#scan-drop').boundingBox();
    expect(cam.y + cam.height, 'camera button bottom inside the 664 px first screen').toBeLessThanOrEqual(664);
    expect(cam.y, 'camera above the upload box').toBeLessThan(drop.y);
    const touch = await page.evaluate(() => matchMedia('(hover: none) and (pointer: coarse)').matches);
    const fine = page.locator('.scan-drop-title .scan-text-fine');
    const phone = page.locator('.scan-drop-title .scan-text-touch');
    await expect(touch ? phone : fine).toBeVisible();
    await expect(touch ? fine : phone).toBeHidden();
  });

  test('SCAN-51 the aiming-frame maths and the check digit line helpers', async ({ page }) => {
    await page.goto(SCANNER);
    const out = await page.evaluate(async () => {
      const src = document.querySelector('script[src*="js/reader/scanner.js"]').getAttribute('src');
      const m = await import(new URL(src, document.baseURI).href);
      return {
        // 1280x720 shown in 640x360 (no crop): frame = 10%..90% x 25%..75% of the picture.
        same: m.aimRegion(1280, 720, 640, 360),
        // Portrait 720x1280 shown in a 380x400 box (object-fit: cover crops top and bottom).
        portrait: m.aimRegion(720, 1280, 380, 400),
        ean: m.correctCheckDigit('EAN13', '4006381333931'),
        eanBad: m.correctCheckDigit('EAN13', '4006381333932'),
        upc: m.correctCheckDigit('UPCA', '036000291452'),
        itf: m.correctCheckDigit('ITF14', '10012345000017'),
        upce: m.correctCheckDigit('UPCE', '01234565'),
        qr: m.correctCheckDigit('QRCode', '4006381333931')
      };
    });
    expect(out.same).toEqual({ sx: 128, sy: 180, sw: 1024, sh: 360 });
    // scale = max(380/720, 400/1280) = 0.5278; shown frame is 720 wide, 758 tall, centred vertically.
    expect(out.portrait.sx).toBe(72);
    expect(out.portrait.sw).toBe(576);
    expect(out.portrait.sh).toBe(379);
    expect(out.portrait.sy).toBe(451); // (0.25 × 400 + 137.8) / 0.5278 = 450.5
    expect(out.ean).toBe('1');
    expect(out.eanBad).toBeNull();
    expect(out.upc).toBe('2');
    expect(out.itf).toBe('7');
    expect(out.upce, 'UPC-E check digit is not plain Mod-10 over the 8 digits').toBeNull();
    expect(out.qr).toBeNull();
  });
});

/**
 * Stand-in camera for SCAN-52/53: a canvas stream showing the given PNG in the middle of a 1280x720 picture.
 * caps = what the camera claims to support (torch, zoom); cams = how many cameras the device lists.
 */
async function canvasCamera(page, png, { caps = {}, cams = 1, hold = false } = {}) {
  await page.addInitScript(({ b64, caps, cams, hold }) => {
    const applied = [];
    window.__applied = applied;
    // hold: show an empty picture until the test sets window.__showCode, so it can use the buttons first.
    window.__showCode = !hold;
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.src = 'data:image/png;base64,' + b64;
      await img.decode();
      const draw = () => {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, 1280, 720);
        if (!window.__showCode) return;
        const s = Math.min(420 / img.width, 300 / img.height);
        ctx.drawImage(img, 640 - (img.width * s) / 2, 360 - (img.height * s) / 2, img.width * s, img.height * s);
      };
      draw();
      const stream = canvas.captureStream(15);
      setInterval(draw, 60); // a canvas stream only sends frames when it is drawn
      const track = stream.getVideoTracks()[0];
      track.getCapabilities = () => ({ ...caps });
      track.getSettings = () => ({ deviceId: 'cam-0', zoom: caps.zoom ? caps.zoom.min : undefined });
      track.applyConstraints = async (c) => { applied.push(JSON.stringify(c)); };
      return stream;
    };
    navigator.mediaDevices.enumerateDevices = async () =>
      Array.from({ length: cams }, (_, i) => ({ kind: 'videoinput', deviceId: 'cam-' + i, label: '', groupId: '' }));
  }, { b64: png.toString('base64'), caps, cams, hold });
}

test.describe('SCAN · camera reads through the aiming frame (UCM-SCAN-01)', () => {
  test('SCAN-52 a QR code shown to the camera is read; "Scan another" starts the camera again', async ({ studio, page }) => {
    const png = await qrPng(studio, page, 'CAMERA-SCAN-52');
    await canvasCamera(page, png);
    await page.goto(SCANNER);
    await page.locator('#scan-camera-btn').click();
    await expect(page.locator('.scan-aim')).toBeVisible();
    await expect(page.locator('.scan-aim-hint')).toContainText('inside the frame');
    // A read first holds the picture still with a green frame, so it is clear something happened.
    await expect(page.locator('#scanner-app')).toHaveClass(/is-camera-hit/, { timeout: DECODE_TIMEOUT });
    await expect(page.locator('#scan-status')).toHaveText('Code found.');
    await expect(page.locator('#scan-camera-box')).toBeVisible();
    expect(await page.evaluate(() => document.querySelector('#scan-video').paused), 'picture held still').toBe(true);
    await expect(page.locator('.scan-result-text')).toHaveCount(1);
    expect(await resultTexts(page)).toContain('CAMERA-SCAN-52');
    await expect(page.locator('#scanner-app')).not.toHaveClass(/is-camera-(hit|on)/);
    await expect(page.locator('#scan-camera-box')).toBeHidden();
    await expect(page.locator('.scan-result-check'), 'no check digit line for a QR code').toHaveCount(0);
    // No light, zoom or switch on a camera that does not offer them.
    await page.locator('#scan-again').click();
    await expect(page.locator('#scan-camera-box')).toBeVisible();
    await expect(page.locator('#scan-torch')).toBeHidden();
    await expect(page.locator('#scan-zoom-in')).toBeHidden();
    await expect(page.locator('#scan-switch')).toBeHidden();
    await expect(page.locator('#scan-status')).toHaveAttribute('data-kind', 'ok', { timeout: DECODE_TIMEOUT });
  });

  test('SCAN-53 an EAN-13 read says its check digit is correct; light, zoom and switch appear when the camera offers them', async ({ studio, page }) => {
    await studio.open('?symbology=ean-13');
    const before = await studio.fingerprint();
    await studio.setPayload('400638133393');
    await studio.waitForChange(before, { what: 'the EAN-13 preview' });
    await studio.waitForStableRender();
    const png = await studio.previewPng();
    await canvasCamera(page, png, { caps: { torch: true, zoom: { min: 1, max: 5, step: 0.1 } }, cams: 2, hold: true });
    await page.goto(SCANNER);
    await page.locator('#scan-camera-btn').click();
    await expect(page.locator('#scan-torch')).toBeVisible();
    // Phones that name the side get the button, everything else the camera list (UCM-SCAN-04).
    await expect(page.locator('#scan-camera-pick')).toBeVisible();
    await expect(page.locator('#scan-zoom-out')).toBeDisabled();
    await page.locator('#scan-zoom-in').click();
    await expect(page.locator('#scan-zoom-out')).toBeEnabled();
    await page.locator('#scan-torch').click();
    await expect(page.locator('#scan-torch')).toHaveAttribute('aria-pressed', 'true');
    const applied = await page.evaluate(() => window.__applied.join(' '));
    expect(applied).toContain('"zoom":1.5');
    expect(applied).toContain('"torch":true');
    await page.evaluate(() => { window.__showCode = true; });
    await expect(page.locator('.scan-result-text')).toHaveCount(1, { timeout: DECODE_TIMEOUT });
    expect(await resultTexts(page)).toContain('4006381333931');
    await expect(page.locator('.scan-result-check')).toContainText('Check digit 1 is correct');
    await expect(page.locator('.scan-result-check a')).toHaveAttribute('href', 'pages/check-digit-calculator.html');
  });

  test('SCAN-54 on a small phone the running camera view is on screen without scrolling; the upload box returns on Stop', async ({ studio, page }) => {
    const png = await qrPng(studio, page, 'CAMERA-SCAN-54');
    await canvasCamera(page, png, { hold: true });
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto(SCANNER);
    await page.locator('#scan-camera-btn').click();
    await expect(page.locator('#scan-video')).toBeVisible();
    await expect(page.locator('#scan-drop'), 'upload box steps aside while the camera runs').toBeHidden();
    await expect.poll(async () => {
      const v = await page.locator('.scan-viewfinder').boundingBox();
      const header = await page.locator('.v2-header').boundingBox();
      return v && v.y >= header.y + header.height - 1 && v.y + v.height <= 664;
    }, { message: 'whole camera view below the header and inside the screen' }).toBe(true);
    await page.locator('#scan-camera-stop').click();
    await expect(page.locator('#scan-drop')).toBeVisible();
    await expect(page.locator('#scan-camera-btn')).toBeVisible();
  });
});

test('SCAN-32 nothing but the inputs shows before a scan (no empty preview or camera box)', async ({ page }) => {
  await page.goto(SCANNER);
  await expect(page.locator('#scan-preview')).toBeHidden();
  await expect(page.locator('#scan-camera-box')).toBeHidden();
  await expect(page.locator('.scan-result')).toHaveCount(0);
});

test.describe('SCAN · first-scan loading message', () => {
  // The reader (~0.4 MB) is pre-loaded when the page is idle; a scan that starts earlier
  // must say what it is waiting for. The reader script is held back until the test releases it:
  // a fixed delay raced the (fake) camera, which can take ~9 s to start under parallel load.
  async function holdReader(page) {
    let release;
    const gate = new Promise((r) => { release = r; });
    await page.route(/zxing-reader\.iife\.js/, async (route) => {
      await gate;
      await route.continue();
    });
    return release;
  }
  async function recordStatuses(page) {
    await page.evaluate(() => {
      window.__statuses = [];
      const el = document.getElementById('scan-status');
      new MutationObserver(() => window.__statuses.push(el.textContent.trim())).observe(el, { childList: true, characterData: true, subtree: true });
    });
  }

  test('SCAN-40 a scan before the reader has loaded says "Loading the reader…", then reads the code; the next scan does not', async ({ studio, page }) => {
    const png = await qrPng(studio, page, 'FIRST-SCAN-40');
    const releaseReader = await holdReader(page);
    // The held reader may be requested before the load event, so don't wait for "load".
    await page.goto(SCANNER, { waitUntil: 'domcontentloaded' });
    await recordStatuses(page);
    await page.setInputFiles('#scan-file', { name: 'a.png', mimeType: 'image/png', buffer: png });
    await expect(page.locator('#scan-status')).toContainText('Loading the reader (about 0.4 MB, first scan only)');
    releaseReader();
    await expect(page.locator('#scan-status')).toHaveAttribute('data-kind', 'ok', { timeout: DECODE_TIMEOUT });
    expect(await resultTexts(page)).toContain('FIRST-SCAN-40');
    const first = await page.evaluate(() => window.__statuses.slice());
    expect(first.indexOf('Reading the image…'), 'reads only after loading').toBeGreaterThan(first.findIndex((s) => s.startsWith('Loading the reader')));

    await page.evaluate(() => { window.__statuses = []; });
    await page.setInputFiles('#scan-file', { name: 'b.png', mimeType: 'image/png', buffer: png });
    await expect(page.locator('#scan-status')).toHaveAttribute('data-kind', 'ok', { timeout: DECODE_TIMEOUT });
    expect((await page.evaluate(() => window.__statuses)).some((s) => s.startsWith('Loading the reader')), 'second scan').toBe(false);
  });

  test('SCAN-41 the camera says "Loading the reader…" until the reader is ready, then asks to point the camera', async ({ page }) => {
    const releaseReader = await holdReader(page);
    // The held reader may be requested before the load event, so don't wait for "load".
    await page.goto(SCANNER, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: /use camera/i }).click();
    await expect(page.locator('#scan-status')).toContainText('Loading the reader', { timeout: DECODE_TIMEOUT });
    releaseReader();
    await expect(page.locator('#scan-status')).toContainText('Point the camera', { timeout: DECODE_TIMEOUT });
    await page.getByRole('button', { name: /stop/i }).click();
  });
});
