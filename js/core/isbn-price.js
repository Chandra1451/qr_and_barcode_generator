/**
 * The small price barcode beside an ISBN (UCM-ISBN-02): turns a cover price into its 5-digit code.
 *
 * Rules: BISG Barcoding Guidelines for the US Book Industry (updated Aug 2025) and BookNet Canada (8 Sep 2025).
 *   US$0.01 to 99.98     5 and the price in cents: 50001 to 59998 (59999 used to mean "over $99.98", so $99.99 has no code)
 *   US$100.00 to 499.99  the price in cents, no currency digit: 10000 to 49999
 *   CA$0.01 to 99.99     6 and the price in cents
 *   no price             90000
 * No other currency is offered: the old codes 0 to 4 are now read as US prices from $100.
 * Sources: projects/universalcodemaker/80_growth/sources/isbn-guide.md
 */

export const NO_PRICE_CODE = '90000';

export const PRICE_CHOICES = [
  { value: '', label: 'No price barcode' },
  { value: 'usd', label: 'US dollars' },
  { value: 'cad', label: 'Canadian dollars' },
  { value: NO_PRICE_CODE, label: 'Price barcode that says "no price"' },
];

const CURRENCIES = {
  usd: { sign: 'US$', prefix: /^(?:US\s*\$|USD|\$)\s*/i, digit: '5', max: 9998 },
  cad: { sign: 'CA$', prefix: /^(?:CA?\s*\$|CAD|\$)\s*/i, digit: '6', max: 9999 },
};
const OR_NO_PRICE = 'Choose the "no price" barcode instead.';
const inMoney = (cents) => `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}`;
const problem = (error) => ({ code: '', note: '', error });

/** Does this choice need a price typed? */
export const needsPrice = (choice) => Object.hasOwn(CURRENCIES, choice);

/**
 * @param {string} choice - a PRICE_CHOICES value
 * @param {string} typed - the price as typed
 * @returns {{ code: string, note: string, error: string }} code is '' while there is none to print
 */
export function isbnPriceCode(choice, typed = '') {
  if (choice === NO_PRICE_CODE) return { code: NO_PRICE_CODE, note: '90000 tells shops that the barcode holds no price.', error: '' };
  if (!needsPrice(choice)) return { code: '', note: '', error: '' };

  const { sign, prefix, digit, max } = CURRENCIES[choice];
  const text = String(typed).trim().replace(prefix, '');
  if (!text) return { code: '', note: 'Type the price printed on the cover, for example 19.99.', error: '' };
  const parts = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(text);
  if (!parts) return problem('Type the price as a number, for example 19.99.');
  const cents = Number(parts[1]) * 100 + Number((parts[2] || '').padEnd(2, '0')); // whole cents, so nothing is rounded

  if (cents === 0) return problem('Type a price above zero, or choose the "no price" barcode.');
  if (cents <= max) {
    const note = `${sign}${inMoney(cents)}: ${digit} stands for ${choice === 'usd' ? 'US' : 'Canadian'} dollars, then the price without the dot.`;
    return { code: digit + String(cents).padStart(4, '0'), note: choice === 'cad' ? `${note} Few Canadian shops use this code, so ask yours first.` : note, error: '' };
  }
  if (!parts[2] && /^[569]\d{4}$/.test(parts[1])) return problem('That looks like a finished price code. Type the price itself, for example 19.99.');
  if (choice === 'cad') return problem(`Prices above CA$99.99 have no code. ${OR_NO_PRICE}`);
  if (cents === 9999) return problem(`US$99.99 has no code: the highest below $100 is $99.98. ${OR_NO_PRICE}`);
  if (cents > 49999) return problem(`Prices above US$499.99 have no code. ${OR_NO_PRICE}`);
  return { code: String(cents), note: `US$${inMoney(cents)}: from $100 the code is the price without the dot, with no 5 in front.`, error: '' };
}

/** What a scanned price code says: "US$12.99", "no price", or '' when it follows none of the rules above. */
export function priceFromCode(code) {
  if (code === NO_PRICE_CODE) return 'no price';
  const value = Number(code.slice(1));
  if (/^[1-4]\d{4}$/.test(code)) return `US$${inMoney(Number(code))}`;
  if (/^5\d{4}$/.test(code) && value > 0 && value <= CURRENCIES.usd.max) return `US$${inMoney(value)}`;
  if (/^6\d{4}$/.test(code) && value > 0) return `CA$${inMoney(value)}`;
  return '';
}

/**
 * Connects the menu, the price box and the locked code box. The page tool and the studio draw their own
 * markup with the same four parts.
 * @param {object} parts - { choice, price, priceRow, code, codeRow, note } elements, and gapRow where the gap can be set
 * @param {() => string} typedCode - a price code typed after the ISBN itself; it is the one that gets printed
 * @param {() => void} onChange - called after a visitor changes the menu or the price
 * @returns {{ read: () => { code: string, error: string, missing: boolean }, refresh: () => void }}
 */
export function mountIsbnPrice({ choice, price, priceRow, code, codeRow, note, gapRow }, typedCode, onChange) {
  const read = () => {
    const typed = typedCode();
    if (typed) return { code: typed, error: '', missing: false, note: `The code ${typed} typed after the ISBN is used. Remove it there to choose a price here.` };
    const result = isbnPriceCode(choice.value, price.value);
    return { ...result, missing: needsPrice(choice.value) && !result.code && !result.error };
  };
  const refresh = () => {
    const result = read();
    priceRow.hidden = !needsPrice(choice.value);
    codeRow.hidden = !result.code && !needsPrice(choice.value);
    if (gapRow) gapRow.hidden = !result.code;
    code.value = result.code;
    note.textContent = result.error || result.note;
    note.hidden = !note.textContent;
    note.classList.toggle('isbn-price-error', Boolean(result.error));
    if (result.error) price.setAttribute('aria-invalid', 'true');
    else price.removeAttribute('aria-invalid');
  };
  const changed = () => {
    refresh();
    onChange();
  };
  choice.addEventListener('change', changed);
  price.addEventListener('input', changed);
  refresh();
  return { read, refresh };
}
