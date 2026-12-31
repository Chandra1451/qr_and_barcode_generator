// UCM-ERR-01 (2026-12-26): a message says what is wrong with the text. It never shows a drawing library's own
// error, and never blames the connection for text that does not fit. Desktop and phone.
import { test, expect } from '../support/fixtures.mjs';
import { decodeFirst } from '../support/decode.mjs';
import fs from 'node:fs/promises';

const TOO_LONG = 'That is too much text for one code. Shorten it, or split it into several codes.';
const LIBRARY_TEXT = /bwip|#\d{3,}|rendering error|SVG generation error|code length overflow|Render failed/i;
const ISBN_PAGE = '/pages/isbn-book-barcode-generator.html';
const ISBN_LINE_NOTE = 'type the ISBN with the hyphens';

const pageTool = (page, prefix, label) => ({
  status: page.locator(`#${prefix}-status`),
  generate: async (value) => {
    await page.getByLabel(label, { exact: true }).fill(value);
    await page.getByRole('button', { name: 'Generate barcode', exact: true }).click();
  },
});

// [typed, number in the status line, "ISBN …" line can be printed]
const ISBN_WITHOUT_LAST_DIGIT = [
  ['978030640615', '9780306406157', false],
  ['978 0 306 40615', '978 0 306 40615 7', false],
  ['978-0-306-40615', '978-0-306-40615-7', true],
  ['978030640615 51999', '9780306406157 51999', false],
];
for (const [typed, printed, line] of ISBN_WITHOUT_LAST_DIGIT) {
  test(`ERR-01 isbn page: "${typed}" gets its last digit calculated, and the code scans`, async ({ page }) => {
    await page.goto(ISBN_PAGE);
    const tool = pageTool(page, 'isbn', 'ISBN');
    await tool.generate(typed);
    await expect(tool.status).toContainText(`${printed} — last digit calculated. Ready to download.`);
    if (line) await expect(tool.status).not.toContainText(ISBN_LINE_NOTE);
    else await expect(tool.status).toContainText(ISBN_LINE_NOTE);
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'PNG 2×', exact: true }).click();
    const read = await decodeFirst(await fs.readFile(await (await download).path()));
    expect(String(read).replace(/\D/g, '').slice(0, 13)).toBe('9780306406157');
    await page.getByRole('button', { name: 'Check it scans', exact: true }).click();
    await expect(page.locator('#isbn-check-result')).toContainText('It matches what you entered.', { timeout: 20_000 });
  });
}

for (const typed of ['978 0 306 40615 7', '978-0306406157', '978-0-306-40615-7 51999']) {
  test(`ERR-02 isbn page: a complete ISBN typed as "${typed}" works`, async ({ page }) => {
    await page.goto(ISBN_PAGE);
    const tool = pageTool(page, 'isbn', 'ISBN');
    await tool.generate(typed);
    await expect(tool.status).toContainText(`${typed} — check digit valid. Ready to download.`);
  });
}

test('ERR-03 isbn page: a wrong number of digits asks for a 13-digit ISBN', async ({ page }) => {
  await page.goto(ISBN_PAGE);
  const tool = pageTool(page, 'isbn', 'ISBN');
  for (const typed of ['97803064061', '978-1-1-1-1', '97803064061571']) {
    await tool.generate(typed);
    await expect(tool.status, typed).toContainText('Enter a valid 13-digit ISBN');
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeDisabled();
  }
});

// Each length makes the library report a different error, so all of them are needed.
const LONG_ON_PAGES = [
  ['data-matrix', 'dm', '/pages/data-matrix-generator.html', [2400, 3000, 5400]],
  ['pdf417', 'pdf417', '/pages/pdf417-barcode-generator.html', [1900, 3000]],
  ['code-128', 'c128', '/pages/code-128-barcode-generator.html', [3000]],
  ['code-39', 'c39', '/pages/code-39-barcode-generator.html', [3000]],
  ['aztec', 'aztec', '/pages/aztec-code-generator.html', [4000]],
];
for (const [id, prefix, url, lengths] of LONG_ON_PAGES) {
  test(`ERR-04 ${id} page: text that does not fit is called too long at every length`, async ({ page }) => {
    await page.goto(url);
    const box = page.locator(`#${prefix}-number`);
    for (const length of lengths) {
      await box.fill('A'.repeat(length));
      await page.getByRole('button', { name: 'Generate barcode', exact: true }).click();
      await expect(page.locator(`#${prefix}-status`), `${length} letters`).toHaveText(TOO_LONG, { timeout: 20_000 });
      await expect(box).toHaveAttribute('aria-invalid', 'true');
    }
  });
}

test('ERR-05 whatsapp page: a message too long for a QR code says so', async ({ page }) => {
  await page.goto('/pages/whatsapp-qr-code-generator.html');
  await page.getByRole('button', { name: 'Try an example', exact: true }).click();
  const status = page.locator('#wa-status');
  await expect(status).toContainText('Ready to download.');
  await page.getByLabel('Message (optional)').fill('a'.repeat(3000));
  await page.getByRole('button', { name: 'Make QR code', exact: true }).click();
  await expect(status).toHaveText(TOO_LONG);
});

const LONG_ON_HOMEPAGE = [['data-matrix', 3000], ['aztec', 4000], ['pdf417', 3000], ['code-128', 3000], ['code-39', 3000]];
for (const [id, length] of LONG_ON_HOMEPAGE) {
  test(`ERR-06 homepage ${id}: text that does not fit gives the plain message, not "Valid"; short text recovers`, async ({ studio }) => {
    await studio.open(`?symbology=${id}`);
    await studio.setPayload('A'.repeat(length));
    await expect(studio.errorText).toHaveText(TOO_LONG, { timeout: 20_000 });
    await expect(studio.validationStatus.locator('.status-valid')).toHaveCount(0);
    await expect(studio.validationStatus.locator('.status-invalid')).toBeVisible();
    await expect(studio.page.locator('#preview-status')).not.toContainText(LIBRARY_TEXT);
    await studio.setPayload('SHORT');
    await expect(studio.errorBox).toBeHidden();
    await expect(studio.validationStatus.locator('.status-valid')).toBeVisible();
  });
}

test('ERR-07 homepage QR code: text that does not fit gives the plain message', async ({ studio, page }) => {
  await studio.open('?symbology=qr-code');
  await studio.selectWizard('text');
  await page.locator('#wizard-form-container .wizard-input[data-field="text"]').fill('a'.repeat(3000));
  await expect(studio.errorBox).toBeVisible();
  await expect(studio.errorText).toHaveText(TOO_LONG);
  // The format check line is not shown for QR codes, so only its text is checked.
  await expect(studio.validationStatus.locator('.status-valid')).toHaveCount(0);
});

test('ERR-08 homepage isbn: 12 digits without hyphens make the barcode', async ({ studio }) => {
  await studio.open('?symbology=isbn');
  await studio.setPayload('978030640615');
  await studio.waitForStableRender();
  await studio.expectNoRenderError();
  await expect(studio.validationStatus.locator('.status-valid')).toBeVisible();
});

test('ERR-09 a fixed Data Matrix size: "a bigger size" only when that can help', async ({ studio }) => {
  await studio.open('?symbology=data-matrix');
  await studio.setControl('symbolSize', '26x26');
  await studio.setPayload('A'.repeat(200));
  await expect(studio.errorText).toHaveText('Too much data for size 26 × 26. Choose a bigger size, or Auto.');
  await studio.setPayload('A'.repeat(3000));
  await expect(studio.errorText).toHaveText(TOO_LONG);
});

for (const id of ['phone', 'sms', 'whatsapp']) {
  test(`ERR-10 homepage ${id} QR: letters or an extension give a message and no download, a plain number recovers`, async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    await studio.selectWizard(id);
    await studio.fillWizard({ phone: '+1 800 555 0142 ext 12' });
    await expect(studio.errorText).toHaveText("Use digits only. Letters and extensions can't go into this code.");
    await expect(studio.validationStatus.locator('.status-valid')).toHaveCount(0);
    await expect(page.locator('#btn-check-scan')).toBeDisabled();
    let downloads = 0;
    page.on('download', () => { downloads += 1; });
    await page.locator('#btn-download-png').click();
    await expect(page.locator('body')).toContainText('PNG export failed: Use digits only.');
    expect(downloads).toBe(0);
    await studio.fillWizard({ phone: '(+1) 800 555-0142' });
    await expect(studio.errorBox).toBeHidden();
    await studio.waitForStableRender();
    expect(await studio.decodePreview()).toContain('18005550142');
  });
}
