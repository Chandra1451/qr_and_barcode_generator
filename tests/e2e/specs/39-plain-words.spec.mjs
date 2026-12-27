/**
 * UCM-UX-01 release C: plain words in the studio. The old labels must not come back with a new format or control,
 * and a control must have the same name on screen and for a screen reader.
 */
import { test, expect } from '../support/fixtures.mjs';

const OLD = /select code symbology|symbology parameters|payload data|scale \/ resolution|human-readable text|quiet zone padding|quartile|dot geometry|pattern colou?r|eye (frame|pupil|geometry)|gradient (start|end|angle)|brand palettes|corner radius|toggle bg|checkerboard$|scan line|anti-aliased|encoding error|\bcolors?\b|\bcenter(ed)?\b/i;
const FORMATS = ['qr-code', 'data-matrix', 'aztec', 'pdf417', 'ean-13', 'upc-a', 'isbn', 'code-128', 'code-39', 'itf-14'];

test.describe('WORDS · plain labels', () => {
  test('WORDS-01 no old label is left in the studio, on screen or for a screen reader, in any format', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    for (const id of FORMATS) {
      await studio.selectGenerator(id);
      const words = await page.locator('main').evaluateAll((boxes) => boxes.flatMap((box) => [
        box.textContent,
        ...[...box.querySelectorAll('[aria-label], [title], [placeholder]')].flatMap((el) => ['aria-label', 'title', 'placeholder'].map((a) => el.getAttribute(a) || '')),
      ]));
      expect(words.length, id).toBeGreaterThan(20);
      expect(words.map((w) => w.match(OLD)?.[0]).filter(Boolean), id).toEqual([]);
    }
  });

  test('WORDS-02 QR controls are found by their new names', async ({ studio, page }) => {
    await studio.open('?symbology=qr-code');
    if (!(await page.locator('#ctrl-dotsType').isVisible())) await page.locator('#styling-accordion .accordion-toggle').first().click();
    for (const [name, id] of [['Dot shape', 'dotsType'], ['Damage protection (error correction)', 'errorCorrectionLevel'], ['Outer shape', 'cornerType'], ['Inner shape', 'cornerDotType'], ['Outer colour', 'cornerColor'], ['Inner colour', 'cornerDotColor'], ['Code colour', 'dotsColor'], ['Space around the code', 'qrPadding']]) {
      await expect(page.locator('#qr-styling-panel').getByLabel(name, { exact: true }), name).toHaveId(`ctrl-${id}`);
    }
  });
});
