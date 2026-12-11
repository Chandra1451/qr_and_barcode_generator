// UPC-A ↔ EAN-13 converter (UCM-UPCEAN-01). A UPC-A becomes an EAN-13 by adding a leading 0; the check digit stays
// the same because a 0 adds nothing to the GS1 sum (GS1 General Specifications 7.9.1). Nothing typed is sent or saved.
import { calculateMod10 } from './core/checksums.js?v=3.41';

const form = document.getElementById('uec-form');
const input = document.getElementById('uec-number');
const button = document.getElementById('uec-convert');
const status = document.getElementById('uec-status');
const result = document.getElementById('uec-result');
const upcOut = document.getElementById('uec-upc');
const eanOut = document.getElementById('uec-ean');

/** Returns { upc, ean, message } or { error }. */
function convert(raw) {
  const digits = raw.replace(/[\s-]/g, '');
  if (!/^\d+$/.test(digits)) return { error: 'Use digits only (spaces and hyphens are fine).' };
  const wrongCheck = (full) => {
    const body = full.slice(0, -1);
    const check = String(calculateMod10(body));
    return check === full.at(-1) ? '' : `Wrong check digit: the last digit should be ${check}, not ${full.at(-1)}.`;
  };
  if (digits.length === 11) {
    const upc = digits + calculateMod10(digits);
    return { upc, ean: `0${upc}`, message: `Check digit ${upc.at(-1)} calculated. UPC-A ${upc} is EAN-13 0${upc}. Same number and check digit; only the leading 0 differs.` };
  }
  if (digits.length === 12) {
    const bad = wrongCheck(digits);
    if (bad) return { error: bad };
    return { upc: digits, ean: `0${digits}`, message: `UPC-A ${digits} is EAN-13 0${digits}. Same number and check digit; only the leading 0 differs.` };
  }
  if (digits.length === 13) {
    const bad = wrongCheck(digits);
    if (bad) return { error: bad };
    if (digits[0] !== '0') return { ean: digits, message: 'This EAN-13 does not start with 0, so it has no UPC-A form. Use it as an EAN-13.' };
    const upc = digits.slice(1);
    return { upc, ean: digits, message: `EAN-13 ${digits} is UPC-A ${upc}. Same number and check digit; only the leading 0 differs.` };
  }
  return { error: 'Enter 11 or 12 digits for a UPC-A, or 13 digits for an EAN-13.' };
}

function reset() {
  result.hidden = true;
  input.removeAttribute('aria-invalid');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  reset();
  const out = convert(input.value.trim());
  if (out.error) {
    input.setAttribute('aria-invalid', 'true');
    status.textContent = out.error;
    return;
  }
  upcOut.textContent = out.upc || '—';
  eanOut.textContent = out.ean;
  upcOut.closest('div').querySelector('button').hidden = !out.upc;
  result.hidden = false;
  status.textContent = out.message;
});
input.addEventListener('input', () => { reset(); status.textContent = input.value ? 'Select Convert to see both forms.' : 'Enter a number to convert it.'; });
result.addEventListener('click', async (event) => {
  const target = event.target.closest('[data-uec-copy]');
  if (!target) return;
  const text = document.getElementById(target.dataset.uecCopy).textContent;
  try {
    await navigator.clipboard.writeText(text);
    target.textContent = 'Copied';
    setTimeout(() => { target.textContent = 'Copy'; }, 1500);
  } catch {
    status.textContent = `Copy was blocked by the browser. Select the number and copy it: ${text}`;
  }
});
button.disabled = false;
document.getElementById('uec-startup').hidden = true;
