/**
 * The boxes on the GS1 Data Matrix page (UCM-GS1DM-01): GTIN, expiry date, batch and serial number become one GS1
 * text, and the text to print beside the code is shown with a copy button. Rules: ./gs1-text.js.
 */
import { buildGs1Text } from './gs1-text.js?v=3.75';

// GS1's own sample number, never a real product. The date is a sample too.
const EXAMPLE = { gtin: '9506000134352', expiry: '2027-12-31', batch: 'ABC123', serial: '' };

/**
 * @param {object} parts - the four boxes, plus `print` (the block), `printText` and `copy`
 * @param {() => void} onChange - called when any box but the GTIN is edited (the page watches that one itself)
 */
export function mountGs1Fields({ gtin, expiry, batch, serial, print, printText, copy }, onChange) {
  const fields = { gtin, expiry, batch, serial };
  const boxes = Object.values(fields);
  const copyLabel = copy.textContent;
  let shown = '';
  let timer = 0;

  for (const box of [expiry, batch, serial]) box.addEventListener('input', onChange);
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shown);
      copy.textContent = 'Copied';
    } catch {
      getSelection().selectAllChildren(printText); // no clipboard access: leave it selected
      copy.textContent = 'Selected: press Ctrl+C';
    }
    clearTimeout(timer);
    timer = setTimeout(() => { copy.textContent = copyLabel; }, 2000);
  });

  return {
    boxes,
    /** { text, padded }, or { error } with the box at fault marked and focused. */
    read() {
      for (const box of boxes) box.removeAttribute('aria-invalid');
      const values = Object.fromEntries(Object.entries(fields).map(([name, box]) => [name, box.value]));
      let result = buildGs1Text(values);
      // A date box gives '' both when it is empty and when the date in it is unfinished or impossible.
      if (expiry.validity.badInput && result.field !== 'gtin') {
        result = { field: 'expiry', error: 'Finish the expiry date, or clear it. It needs a real day, month and year.' };
      }
      if (result.error) {
        fields[result.field].setAttribute('aria-invalid', 'true');
        fields[result.field].focus();
      }
      return result;
    },
    show(text) {
      shown = text;
      // One element per part, so a long line breaks between parts and not inside a number.
      printText.replaceChildren(...text.match(/\([^(]+/g).map((part) => {
        const span = document.createElement('span');
        span.textContent = part;
        return span;
      }));
      print.hidden = false;
    },
    clear() {
      for (const box of boxes) box.removeAttribute('aria-invalid');
      shown = '';
      print.hidden = true;
      copy.textContent = copyLabel;
    },
    example() {
      for (const [name, value] of Object.entries(EXAMPLE)) fields[name].value = value;
    },
  };
}
