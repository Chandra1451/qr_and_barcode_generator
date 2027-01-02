/**
 * "Check it scans" (UCM-IDEAS-02 Release B): read a code back where it was made and say whether the
 * reader got the same text. Used by the studio and the on-page tools. The preview is read as drawn
 * (no extra margin), in the browser; nothing is uploaded.
 *
 * Wording follows 10_brief/verified-brand-and-claims.md: one reader in one browser, never a promise
 * that every phone, printer or scanner will read the code.
 */
import { calculateMod10 } from '../core/checksums.js?v=3.83';
import { READER_OPTIONS, isDecoderReady, decodeImageData, toImageData } from './decoder.js?v=3.83';

const MAX_SIDE = 2400;
const SHOWN_CHARS = 120;

export const MESSAGES = Object.freeze({
  loading: 'Loading the reader…',
  reading: 'Reading it back…',
  match: 'It matches what you entered.',
  different: 'This is different from what you entered.',
  unreadable: 'Could not read it. Try more contrast between code and background, a larger size, or fewer effects.',
  failed: 'The reader could not load. Check your connection and try again.',
  note: 'Checked by the reader in your browser. Printers and phone cameras differ, so scan a test print too.'
});

/** The text a correct read should give for what was entered (check digits added, ISBN hyphens removed). */
export function expectedScanText(generatorId, payload) {
  const digits = String(payload).replace(/\D/g, '');
  const withCheck = (n) => (digits.length === n ? digits + calculateMod10(digits) : digits);
  switch (generatorId) {
    case 'ean-13': return withCheck(12);
    case 'upc-a': return withCheck(11);
    case 'itf-14': return withCheck(13);
    // ISBN-13 is printed as EAN-13; an optional 5-digit add-on is a separate symbol.
    // 12 (or 17 with the add-on) means the last digit was left off and calculated.
    case 'isbn': return digits.length === 12 || digits.length === 17
      ? digits.slice(0, 12) + calculateMod10(digits.slice(0, 12))
      : digits.slice(0, 13);
    case 'code-39': return String(payload).toUpperCase(); // the studio draws Code 39 in capitals
    default: return String(payload);
  }
}

/** Remove formatting differences between what was entered and what the reader reports. */
export function normaliseRead(generatorId, text) {
  if (['ean-13', 'upc-a', 'itf-14', 'isbn'].includes(generatorId)) {
    let d = String(text).replace(/\D/g, '');
    if (generatorId === 'upc-a' && d.length === 13 && d.startsWith('0')) d = d.slice(1);
    return d;
  }
  return String(text).replace(/\r\n/g, '\n');
}

/** Code 39 may carry an optional check character after the data; any other difference is a mismatch. */
function readMatches(generatorId, read, expected) {
  if (read === expected) return true;
  return generatorId === 'code-39' && read.length === expected.length + 1 && read.startsWith(expected);
}

/**
 * Read the source (canvas or loaded <img>) and compare with what was entered.
 * Returns { status: 'match' | 'different' | 'unreadable', text }.
 */
export async function checkScan(source, generatorId, payload) {
  const width = source.naturalWidth || source.width;
  const height = source.naturalHeight || source.height;
  // Read Code 39 as it is drawn. By default the reader takes "/A" as Full ASCII shorthand for "!", so "42/A" looked wrong.
  const readerOptions = generatorId === 'code-39' ? { ...READER_OPTIONS, formats: ['Code39Std'] } : READER_OPTIONS;
  const results = await decodeImageData(toImageData(source, width, height, MAX_SIDE), readerOptions);
  if (!results.length) return { status: 'unreadable', text: '' };
  const expected = normaliseRead(generatorId, expectedScanText(generatorId, payload));
  // A plain Data Matrix with the same brackets typed in it reads as the same text, but is not a GS1 code.
  const isGs1 = generatorId === 'gs1-data-matrix';
  const same = results.find((r) => (!isGs1 || r.contentType === 'GS1') && readMatches(generatorId, normaliseRead(generatorId, r.text), expected));
  return same ? { status: 'match', text: same.text } : { status: 'different', text: results[0].text };
}

const shown = (text) => (text.length > SHOWN_CHARS ? `${text.slice(0, SHOWN_CHARS)}…` : text);

/**
 * Wire a "Check it scans" button. getSubject() returns { source, generatorId, payload } for the code
 * now shown, or null when there is none. Returns reset(), to call whenever the code changes.
 * The caller decides when the button is enabled; while a check runs it is disabled here, and a
 * reset during a check gives it back enabled (the caller may then disable it again).
 */
export function mountScanCheck({ button, output, getSubject }) {
  let run = 0;
  let busy = false;
  const show = (main, kind) => {
    const line = document.createElement('span');
    line.className = 'scan-check-main';
    line.textContent = main;
    const note = document.createElement('span');
    note.className = 'scan-check-note';
    note.textContent = MESSAGES.note;
    output.replaceChildren(line, note);
    output.dataset.kind = kind;
    output.hidden = false;
  };
  const reset = () => {
    run++;
    output.hidden = true;
    output.replaceChildren();
    delete output.dataset.kind;
    if (busy) {
      busy = false;
      button.disabled = false;
    }
  };
  button.addEventListener('click', async () => {
    const subject = getSubject();
    if (!subject) return;
    const current = ++run;
    busy = true;
    button.disabled = true;
    output.hidden = false;
    output.dataset.kind = 'busy';
    output.textContent = isDecoderReady() ? MESSAGES.reading : MESSAGES.loading;
    try {
      const { status, text } = await checkScan(subject.source, subject.generatorId, subject.payload);
      if (current !== run) return;
      if (status === 'unreadable') show(MESSAGES.unreadable, 'error');
      else show(`Read back: ${shown(text).replace(/[.\u2026]?$/, (end) => end || '.')} ${status === 'match' ? MESSAGES.match : MESSAGES.different}`, status === 'match' ? 'ok' : 'error');
    } catch {
      if (current !== run) return;
      output.textContent = MESSAGES.failed;
      output.dataset.kind = 'error';
    } finally {
      if (current === run) {
        busy = false;
        button.disabled = false;
      }
    }
  });
  reset();
  return reset;
}
