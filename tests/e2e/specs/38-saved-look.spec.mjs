/**
 * UCM-UX-01 release B: "Use my last look" and "Start again".
 * The rules: a saved look is offered, never applied by itself; it holds style settings only; nothing typed is lost.
 */
import { test, expect } from '../support/fixtures.mjs';
import { sameImage } from '../support/studio.mjs';

const KEY = 'ucm_last_look';
const useBtn = (page) => page.locator('#btn-use-last-look');
const startBtn = (page) => page.locator('#btn-start-again');
const undoBtn = (page) => page.locator('#btn-undo-look');
const openStyling = async (page) => {
  if (!(await page.locator('#ctrl-cornerRadius').isVisible())) await page.locator('#styling-accordion .accordion-toggle').first().click();
  await expect(page.locator('#ctrl-cornerRadius')).toBeVisible();
};
const stored = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
const settled = async (studio, page) => {
  await page.waitForTimeout(300);
  return studio.waitForStableRender();
};

test.describe('KEEP · use my last look', () => {
  test('KEEP-01 first visit: nothing to offer, and nothing is stored until the look changes', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    await expect(useBtn(page)).toBeHidden();
    await expect(startBtn(page)).toBeVisible();
    await page.waitForTimeout(900);
    expect(await stored(page)).toBeNull();
  });

  test('KEEP-02 a QR look comes back by button, not by itself, and draws the same code', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    const plain = await settled(studio, page);
    await openStyling(page);
    await studio.setControl('dotsType', 'square');
    await studio.setControl('dotsColor', '#14532d');
    await studio.setControl('gradientEnabled', true);
    await studio.setControl('gradientColor2', '#991b1b');
    await studio.setControl('cornerRadius', 20);
    const styled = await settled(studio, page);
    await expect.poll(async () => (await stored(page))?.qr?.cornerRadius).toBe('20');

    await studio.open('?symbology=qr-code');
    expect(sameImage(await settled(studio, page), plain), 'the old look must not be applied by itself').toBe(true);
    await expect(useBtn(page)).toBeVisible();
    await useBtn(page).click();
    expect(sameImage(await settled(studio, page), styled)).toBe(true);
    await expect(useBtn(page)).toBeHidden();
    await expect(page.locator('#look-note')).toContainText('Your last look is back.');
    await undoBtn(page).click();
    expect(sameImage(await settled(studio, page), plain)).toBe(true);
  });

  test('KEEP-03 QR codes and barcodes each keep their own look', async ({ studio, page }) => {
    await studio.open('?symbology=ean-13');
    await studio.setControl('barcodeColor', '#003366');
    await expect.poll(async () => (await stored(page))?.barcode?.barcodeColor).toBe('#003366');
    await studio.open('?symbology=qr-code');
    await expect(useBtn(page)).toBeHidden();
    await studio.selectGenerator('code-128');
    await expect(useBtn(page)).toBeVisible();
    await useBtn(page).click();
    await expect(studio.control('barcodeColor')).toHaveValue('#003366');
  });

  test('KEEP-04 changing one setting first does not lose the earlier look', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    await studio.setControl('dotsColor', '#14532d');
    await expect.poll(async () => (await stored(page))?.qr?.dotsColor).toBe('#14532d');
    await studio.open('?symbology=qr-code');
    await studio.setControl('backgroundColor', '#fef2f2');
    await expect.poll(async () => (await stored(page))?.qr?.backgroundColor).toBe('#fef2f2');
    await useBtn(page).click();
    await expect(studio.control('dotsColor')).toHaveValue('#14532d');
    await expect(studio.control('backgroundColor')).toHaveValue('#ffffff');
  });

  test('KEEP-05 only style settings are stored: no text, no logo, no Wi-Fi password', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code&wizard=wifi');
    await page.locator('#wizard-form-container input, #qr-wizard-section input[type="text"], #qr-wizard-section input[type="password"]').first().fill('SECRET-NETWORK');
    await openStyling(page);
    await page.locator('.preset-icon-chip').nth(1).click();
    await studio.setControl('dotsColor', '#14532d');
    await expect.poll(async () => Object.keys((await stored(page)) || {})).toEqual(['version', 'qr']);
    expect(Object.keys((await stored(page)).qr).sort()).toEqual(['backgroundColor', 'cornerColor', 'cornerDotColor', 'cornerDotType', 'cornerRadius',
      'cornerType', 'dotsColor', 'dotsType', 'gradientColor1', 'gradientColor2', 'gradientEnabled', 'gradientRotation', 'qrPadding', 'transparentBg']);
    const all = await page.evaluate(() => JSON.stringify({ ...localStorage }));
    expect(all).not.toContain('SECRET-NETWORK');
    expect(all).not.toContain('data:image');
  });

  test('KEEP-06 damaged or altered storage is ignored', async ({ studio, page }) => {
    const bad = ['not json', '[]', '{"qr":5}', '{"qr":{"dotsColor":"red\\"><img src=x>","dotsType":"nope","cornerRadius":"9999","transparentBg":"yes"}}'];
    for (const value of bad) {
      await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, value]);
      await studio.open('?symbology=qr-code');
      await expect(useBtn(page), value).toBeHidden();
    }
  });
});

test.describe('KEEP · start again', () => {
  test('KEEP-10 QR: look, logo and error correction return to the start, the text stays, and Undo brings all back', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    const input = page.locator('#qr-wizard-section input').first();
    await input.fill('https://example.com/kept');
    const plain = await settled(studio, page);
    await openStyling(page);
    await studio.setControl('dotsColor', '#991b1b');
    await studio.setControl('qrPadding', 8);
    await page.locator('.preset-icon-chip').nth(1).click();
    const styled = await settled(studio, page);
    await expect(studio.control('errorCorrectionLevel')).toHaveValue('H');

    await startBtn(page).click();
    expect(sameImage(await settled(studio, page), plain)).toBe(true);
    await expect(input).toHaveValue('https://example.com/kept');
    await expect(studio.control('errorCorrectionLevel')).toHaveValue('M');
    await expect(studio.control('errorCorrectionLevel')).toBeEnabled();
    await expect(page.locator('#val-dotsColor')).toHaveValue('#0f1117');

    await undoBtn(page).click();
    expect(sameImage(await settled(studio, page), styled)).toBe(true);
    await expect(studio.control('errorCorrectionLevel')).toHaveValue('H');
    await expect(page.locator('#look-note')).toBeHidden();
  });

  test('KEEP-11 barcode: sizes return to the start too, and the number stays', async ({ studio, page }) => {
    await studio.open('?symbology=ean-13');
    await studio.setPayload('4006381333931');
    const plain = await settled(studio, page);
    await studio.setControl('scale', 5);
    await studio.setControl('padding', 25);
    await studio.setControl('barcodeColor', '#14532d');
    const styled = await settled(studio, page);
    await startBtn(page).click();
    expect(sameImage(await settled(studio, page), plain)).toBe(true);
    await expect(page.locator('#val-padding')).toHaveValue('10x');
    await expect(page.locator('#payload-input')).toHaveValue('4006381333931');
    await undoBtn(page).click();
    expect(sameImage(await settled(studio, page), styled)).toBe(true);
  });

  test('KEEP-12 after Start again the look just left can be brought back, also on the next visit', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    await studio.setControl('dotsColor', '#14532d');
    await expect.poll(async () => (await stored(page))?.qr?.dotsColor).toBe('#14532d');
    await startBtn(page).click();
    await expect(useBtn(page)).toBeVisible();
    await page.waitForTimeout(900);
    expect((await stored(page)).qr.dotsColor, 'the starting look must not replace the saved one').toBe('#14532d');
    await studio.open('?symbology=qr-code');
    await useBtn(page).click();
    await expect(studio.control('dotsColor')).toHaveValue('#14532d');
  });
});
