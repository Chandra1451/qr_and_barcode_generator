/**
 * UCM-CTRL-01: type a slider's value, step it with minus and plus, and paste colour codes.
 * The rule behind every test: a typed or stepped value gives the same picture as the slider or picker.
 */
import { test, expect } from '../support/fixtures.mjs';
import { sameImage } from '../support/studio.mjs';

const openStyling = async (page) => {
  const picker = page.locator('#ctrl-cornerRadius');
  if (!(await picker.isVisible())) await page.locator('#styling-accordion .accordion-toggle').first().click();
  await expect(picker).toBeVisible();
};

test.describe('EXACT · slider values', () => {
  test('EXACT-01 a typed padding draws the same code as the slider', async ({ studio, page }) => {
    await studio.open('?symbology=ean-13');
    const start = await studio.fingerprint();
    await studio.setControl('padding', 25);
    const bySlider = await studio.waitForChange(start, { what: 'slider to 25' });
    await studio.setControl('padding', 10);
    const back = await studio.waitForChange(bySlider, { what: 'slider back to 10' });
    const box = page.locator('#val-padding');
    await box.fill('25');
    await box.press('Enter');
    const typed = await studio.waitForChange(back, { what: 'typed 25' });
    expect(sameImage(typed, bySlider)).toBe(true);
    await expect(box).toHaveValue('25x');
    await expect(page.locator('#ctrl-padding')).toHaveValue('25');
  });

  test('EXACT-02 out-of-range, empty, wrong and cancelled values', async ({ studio, page }) => {
    await studio.open('?symbology=ean-13');
    const box = page.locator('#val-padding');
    for (const [typed, shown] of [['999', '40x'], ['-5', '0x'], ['12 x', '12x'], ['abc', '12x'], ['', '12x']]) {
      await box.fill(typed);
      await box.blur();
      await expect(box, `typed "${typed}"`).toHaveValue(shown);
    }
    await box.fill('30');
    await box.press('Escape');
    await expect(box).toHaveValue('12x');
    await expect(page.locator('#ctrl-padding')).toHaveValue('12');
  });

  test('EXACT-03 minus and plus move one step and stop at the ends', async ({ studio, page }) => {
    await studio.open('?symbology=ean-13');
    const minus = page.locator('[data-step-for="scale"][data-dir="-1"]');
    const plus = page.locator('[data-step-for="scale"][data-dir="1"]');
    await expect(page.locator('#ctrl-scale')).toHaveValue('3');
    await plus.click();
    await plus.click();
    await expect(page.locator('#val-scale')).toHaveValue('5');
    await expect(plus).toHaveAttribute('aria-disabled', 'true');
    await plus.dispatchEvent('click');
    await expect(page.locator('#ctrl-scale')).toHaveValue('5');
    await minus.click();
    await expect(page.locator('#ctrl-scale')).toHaveValue('4');
    await expect(plus).toHaveAttribute('aria-disabled', 'false');
  });

  test('EXACT-04 bar height: buttons move 1 mm, typing keeps 0.05 mm, the GS1 warning follows', async ({ studio, page }) => {
    await studio.open('?symbology=ean-13');
    const box = page.locator('#val-height');
    await page.locator('[data-step-for="height"][data-dir="1"]').click();
    await expect(box).toHaveValue('23.85mm');
    await box.fill('30,15');
    await box.press('Enter');
    await expect(box).toHaveValue('30.15mm');
    await box.fill('21');
    await box.press('Enter');
    await expect(page.locator('#warn-height')).toBeVisible();
    await box.press('ArrowUp');
    await box.press('ArrowUp');
    await expect(box).toHaveValue('23mm');
    await expect(page.locator('#warn-height')).toBeHidden();
  });

  test('EXACT-05 PDF417 columns: a typed number leaves Auto, "auto" returns to it', async ({ studio, page }) => {
    await studio.open('?symbology=pdf417');
    const box = page.locator('#val-columns');
    await expect(box).toHaveValue(/^Auto · \d+$/);
    const { max } = await studio.sliderRange('columns');
    await box.fill(String(max));
    await box.press('Enter');
    await expect(box).toHaveValue(String(max));
    await expect(page.locator('[data-auto-for="columns"]')).toBeVisible();
    await box.fill('auto');
    await box.press('Enter');
    await expect(box).toHaveValue(/^Auto · \d+$/);
  });

  test('EXACT-06 QR sliders: padding, gradient angle and corner radius keep the typed number', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    await openStyling(page);
    await studio.setControl('gradientEnabled', true);
    for (const [id, typed, shown] of [['qrPadding', '17', '17px'], ['gradientRotation', '133', '133°'], ['cornerRadius', '15', '15px']]) {
      await page.locator(`#val-${id}`).fill(typed);
      await page.locator(`#val-${id}`).press('Enter');
      await expect(page.locator(`#val-${id}`)).toHaveValue(shown);
      await expect(page.locator(`#ctrl-${id}`)).toHaveValue(typed);
    }
    await page.locator('.corner-preset-btn[data-radius="0"]').click();
    await expect(page.locator('[data-step-for="cornerRadius"][data-dir="-1"]')).toHaveAttribute('aria-disabled', 'true');
  });
});

test.describe('EXACT · colour codes', () => {
  test('EXACT-07 every way of writing a colour sets the picker', async ({ studio, page }) => {
    await studio.open('?symbology=code-128');
    await openStyling(page);
    const box = page.locator('#val-barcodeColor');
    for (const [typed, hex] of [
      ['#1E3A8A', '#1e3a8a'], ['991b1b', '#991b1b'], ['#13a', '#1133aa'], ['rgb(30, 58, 138)', '#1e3a8a'],
      ['20, 83, 45', '#14532d'], ['hsl(0, 100%, 25%)', '#800000'], ['navy', '#000080'],
    ]) {
      await box.fill(typed);
      await box.press('Enter');
      await expect(page.locator('#ctrl-barcodeColor'), typed).toHaveValue(hex);
      await expect(box, typed).toHaveValue(hex);
    }
  });

  test('EXACT-08 a wrong or see-through code keeps the last colour and says so', async ({ studio, page }) => {
    await studio.open('?symbology=code-128');
    await openStyling(page);
    const box = page.locator('#val-barcodeColor');
    for (const wrong of ['#12', 'blurple', 'rgba(0, 0, 0, 0.5)', 'transparent', 'currentColor', 'var(--x)']) {
      await box.fill(wrong);
      await box.blur();
      await expect(page.locator('#err-val-barcodeColor'), wrong).toBeVisible();
      await expect(page.locator('#ctrl-barcodeColor')).toHaveValue('#0f1117');
    }
    await box.fill('#003366');
    await expect(page.locator('#err-val-barcodeColor')).toBeHidden();
    await expect(page.locator('#ctrl-barcodeColor')).toHaveValue('#003366');
  });

  test('EXACT-09 all eight pickers and their boxes follow each other, and the code changes', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    await openStyling(page);
    await studio.setControl('gradientEnabled', true);
    let before = await studio.waitForStableRender();
    for (const id of ['backgroundColor', 'gradientColor1', 'gradientColor2', 'cornerColor', 'cornerDotColor', 'dotsColor']) {
      const color = id === 'backgroundColor' ? '#fef3c7' : '#7f1d1d';
      await page.locator(`#val-${id}`).fill(color);
      await expect(page.locator(`#ctrl-${id}`)).toHaveValue(color);
      // With the gradient on, the solid pattern colour is not drawn.
      if (id !== 'dotsColor') before = await studio.waitForChange(before, { what: `${id} box` });
      await page.locator(`#val-${id}`).blur();
      await studio.setControl(id, '#123456');
      await expect(page.locator(`#val-${id}`)).toHaveValue('#123456');
      before = await studio.waitForStableRender();
    }
    await studio.open('?symbology=code-128');
    await openStyling(page);
    await page.locator('.barcode-preset-chip[data-bar="#003366"]').click();
    await expect(page.locator('#val-barcodeColor')).toHaveValue('#003366');
    await expect(page.locator('#val-barcodeBgColor')).toHaveValue('#f0f7ff');
  });
});
