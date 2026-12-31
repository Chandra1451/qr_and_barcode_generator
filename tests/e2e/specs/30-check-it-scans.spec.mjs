// UCM-IDEAS-02 Release B (2026-12-11): "Check it scans" reads the code back where it was made (studio and
// the tool pages that make codes on the page) and says whether the reader got what was entered.
// Plan: projects/universalcodemaker/30_design/ideas-batch-2-plan-2026-12-11.md
import { test, expect } from '../support/fixtures.mjs';
import { expectedScanText } from '../support/catalog.mjs';

const NOTE = 'Checked by the reader in your browser. Printers and phone cameras differ, so scan a test print too.';
const MATCH = 'It matches what you entered.';
const DIFFERENT = 'This is different from what you entered.';
const UNREADABLE = 'Could not read it. Try more contrast between code and background, a larger size, or fewer effects.';
const READ_TIMEOUT = 20_000;

const studioCheck = (page) => ({ button: page.locator('#btn-check-scan'), output: page.locator('#scan-check-output') });

test('CHECK-01 studio: EAN-13 entered without its last digit reads back with the check digit and matches', async ({ page, studio }) => {
  await studio.open('?symbology=ean-13');
  await studio.setPayload('400638133393');
  await studio.waitForStableRender();
  const { button, output } = studioCheck(page);
  await expect(output).toBeHidden();
  await button.click();
  await expect(output).toContainText(`Read back: 4006381333931. ${MATCH}`, { timeout: READ_TIMEOUT });
  await expect(output).toContainText(NOTE);
  await expect(output).toHaveAttribute('data-kind', 'ok');
  await expect(output).toHaveAttribute('role', 'status');
  await expect(button).toBeEnabled();
});

test('CHECK-02 studio: each barcode type and the QR code read back and match', async ({ page, studio }) => {
  test.setTimeout(120_000);
  const cases = [
    ['code-128', 'SKU-2026-12'],
    ['code-39', 'BOX-42'],
    ['upc-a', '03600029145'],
    ['itf-14', '1540014128876'],
    ['isbn', '978-0-306-40615-7'],
    ['data-matrix', 'LOT 7781'],
    ['gs1-data-matrix', '(01)09506000134352(17)271231(10)ABC123(21)SN0001'],
    ['pdf417', 'Check it scans'],
    ['aztec', 'TICKET 0042']
  ];
  await studio.open('?symbology=code-128');
  const { button, output } = studioCheck(page);
  for (const [id, payload] of cases) {
    await studio.selectGenerator(id);
    await studio.setPayload(payload);
    await studio.waitForStableRender();
    await button.click();
    await expect(output, id).toContainText(MATCH, { timeout: READ_TIMEOUT });
    await expect(output, id).toContainText(`Read back: ${expectedScanText(id, payload)}.`);
  }
  // QR code (studio default: web address wizard).
  await studio.selectGenerator('qr-code');
  await studio.waitForStableRender();
  await button.click();
  await expect(output).toContainText(MATCH, { timeout: READ_TIMEOUT });
});

test('CHECK-03 studio: the result goes away when the code changes, and an unreadable preview says so', async ({ page, studio }) => {
  await studio.open('?symbology=code-128');
  await studio.setPayload('ABC-123');
  await studio.waitForStableRender();
  const { button, output } = studioCheck(page);
  await button.click();
  await expect(output).toContainText(MATCH, { timeout: READ_TIMEOUT });
  await studio.setPayload('ABC-124');
  await studio.waitForStableRender();
  await expect(output).toBeHidden();
  // No input: nothing to check, so the button is off.
  await studio.setPayload('');
  await expect(button).toBeDisabled();
  await studio.setPayload('ABC-124');
  await studio.waitForStableRender();
  await expect(button).toBeEnabled();
  // Blank the drawn preview (as if effects had wiped the code out): nothing to read.
  await page.locator('#preview-canvas').evaluate((c) => {
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
  });
  await button.click();
  await expect(output).toContainText(UNREADABLE, { timeout: READ_TIMEOUT });
  await expect(output).toContainText(NOTE);
  await expect(output).toHaveAttribute('data-kind', 'error');
});

/** On-page barcode tool: Example → wait until ready → Check it scans. */
async function onPageCheck(page, path) {
  await page.goto(path);
  const section = page.locator('[data-bc-onpage], [data-qr-onpage]').first();
  const check = section.locator('button[id$="-check"]');
  const result = section.locator('[id$="-check-result"]');
  await expect(check).toBeDisabled();
  await section.locator('button[id$="-example"]').click();
  await expect(check).toBeEnabled({ timeout: READ_TIMEOUT });
  return { section, check, result };
}

for (const [label, path] of [
  ['EAN-13', '/pages/ean-13-barcode-generator.html'],
  ['UPC-A', '/pages/upc-a-barcode-generator.html'],
  ['ISBN', '/pages/isbn-book-barcode-generator.html'],
  ['Code 128', '/pages/code-128-barcode-generator.html'],
  ['ITF-14', '/pages/itf-14-barcode-generator.html'],
  ['Code 39', '/pages/code-39-barcode-generator.html'],
  ['Aztec', '/pages/aztec-code-generator.html'],
  ['Data Matrix', '/pages/data-matrix-generator.html'],
  ['PDF417', '/pages/pdf417-barcode-generator.html'],
  ['Wi-Fi QR', '/pages/wifi-qr-code-generator.html'],
  ['WhatsApp QR', '/pages/whatsapp-qr-code-generator.html'],
  ['vCard QR', '/pages/vcard-qr-code-generator.html'],
  ['Email QR', '/pages/email-qr-code-generator.html'],
  ['SMS QR', '/pages/sms-qr-code-generator.html'],
  ['Phone call QR', '/pages/phone-call-qr-code-generator.html'],
  ['Plain text QR', '/pages/plain-text-qr-code-generator.html'],
  ['Google review QR', '/pages/google-reviews-qr-code-generator.html'],
  ['Crypto QR', '/pages/crypto-qr-code-generator.html'],
  ['Google Maps QR', '/pages/google-maps-location-qr-code-generator.html']
]) {
  test(`CHECK-04 tool page ${label}: the example reads back and matches (reader loads from /pages/)`, async ({ page, netLog }) => {
    const { check, result } = await onPageCheck(page, path);
    await check.click();
    await expect(result).toContainText(MATCH, { timeout: READ_TIMEOUT });
    await expect(result).toContainText(NOTE);
    const wasm = netLog.filter((r) => /zxing_reader\.wasm/.test(r.url));
    expect(wasm.length, 'reader loaded once').toBeGreaterThan(0);
    expect(wasm.every((r) => new URL(r.url).pathname.startsWith('/js/vendor/zxing-wasm-3.1.4/')), 'reader from this site').toBe(true);
  });
}

test('CHECK-05 tool page: a different code in the preview is reported as different; editing hides the result', async ({ page }) => {
  const { section, check, result } = await onPageCheck(page, '/pages/ean-13-barcode-generator.html');
  const preview = section.locator('[id$="-preview"]');
  // Keep a picture of the example code, then make another number and paint the old picture over it.
  const oldPicture = await preview.locator('canvas').evaluate((c) => c.toDataURL());
  const input = section.locator('[id$="-number"]');
  await input.fill('501234567890');
  await section.locator('button[id$="-generate"]').click();
  await expect(check).toBeEnabled({ timeout: READ_TIMEOUT });
  await preview.locator('canvas').evaluate(async (c, src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0);
  }, oldPicture);
  await check.click();
  await expect(result).toContainText(DIFFERENT, { timeout: READ_TIMEOUT });
  await expect(result).toHaveAttribute('data-kind', 'error');
  await input.fill('5012345678900');
  await expect(result).toBeHidden();
  await expect(check).toBeDisabled();
});
