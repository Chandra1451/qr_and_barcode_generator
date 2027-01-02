/**
 * GS1 text for a GS1 Data Matrix (UCM-GS1DM-01): "(01)09506000134352(17)271231(10)ABC123". The brackets mark the
 * parts for people and for bwip-js; they are not in the code. Rules and sources:
 * projects/universalcodemaker/80_growth/sources/gs1-data-matrix.md (GS1 Application Identifiers, ref.gs1.org/ai).
 *
 * bwip-js checks every part against GS1's own list when it draws. This file checks what the library lets through
 * or explains badly. Messages never repeat what was typed: the studio puts them in HTML.
 */
import { calculateMod10, validateMod10 } from './checksums.js?v=3.83';

const GTIN_LENGTHS = [8, 12, 13, 14];
const MAX_TEXT = 20; // batch and serial: up to 20 characters
// The characters GS1 allows in a batch or serial number, without the brackets: they mark the parts here.
const ALLOWED = /^[!"%&'*+,\-./0-9:;<=>?A-Z_a-z]+$/;
// (AI)value, repeated. A bracket inside a value would split it in the wrong place, and the library drops a
// bracket at the very end without a word, so neither is taken.
const PARTS = /^(?:\(\d{2,4}\)[^()]+)+$/;

const wrongDigit = (digits) => `The last digit of the GTIN should be ${calculateMod10(digits.slice(0, -1))}, not ${digits.slice(-1)}. Check the number.`;

function textProblem(name, value) {
  if (value.length > MAX_TEXT) return `The ${name} can be up to ${MAX_TEXT} characters. This one has ${value.length}.`;
  if (/[()]/.test(value)) return `The ${name} can't have brackets here, because brackets separate the parts of the code.`;
  if (/\s/.test(value)) return `The ${name} can't have spaces. GS1 codes don't allow them.`;
  if (!ALLOWED.test(value)) return `The ${name} has a character GS1 codes don't allow. Use letters A to Z, digits and simple signs such as - . / _`;
  return '';
}

/**
 * Builds the text from the four boxes. `expiry` is YYYY-MM-DD, as a date box gives it.
 * @returns {{ text: string, padded: boolean } | { error: string, field: 'gtin'|'expiry'|'batch'|'serial' }}
 */
export function buildGs1Text({ gtin = '', expiry = '', batch = '', serial = '' }, thisYear = new Date().getFullYear()) {
  const digits = gtin.replace(/[\s-]/g, '');
  if (!digits) return { field: 'gtin', error: 'Enter the GTIN, the product number under the barcode.' };
  if (!/^\d+$/.test(digits)) return { field: 'gtin', error: 'A GTIN has digits only.' };
  if (!GTIN_LENGTHS.includes(digits.length)) return { field: 'gtin', error: `A GTIN has 8, 12, 13 or 14 digits. This one has ${digits.length}.` };
  if (!validateMod10(digits)) return { field: 'gtin', error: wrongDigit(digits) };
  let text = `(01)${digits.padStart(14, '0')}`;

  if (expiry) {
    const [, year, month, day] = /^(\d{4})-(\d\d)-(\d\d)$/.exec(expiry) || [];
    // The code holds two digits of the year; GS1 reads them as 49 years back to 50 years ahead.
    if (Number(year) < thisYear - 49 || Number(year) > thisYear + 50) return { field: 'expiry', error: 'Check the year of the expiry date.' };
    if (!year || new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).toISOString().slice(0, 10) !== expiry) return { field: 'expiry', error: 'That expiry date does not exist.' };
    text += `(17)${year.slice(2)}${month}${day}`;
  }
  for (const [field, name, ai, value] of [['batch', 'batch number', '10', batch.trim()], ['serial', 'serial number', '21', serial.trim()]]) {
    if (!value) continue;
    const error = textProblem(name, value);
    if (error) return { field, error };
    text += `(${ai})${value}`;
  }
  return { text, padded: digits.length < 14 };
}

/** What is wrong with typed text, or null. Only the shape and the GTIN: the library checks the rest as it draws. */
export function gs1TextProblem(text) {
  if (!text.startsWith('(')) return 'Start with a GS1 number in brackets, for example (01) and then the 14-digit GTIN.';
  if (!PARTS.test(text)) return 'Write each part as a GS1 number in brackets, then its value, for example (10)ABC123. Values can\'t have brackets in them.';
  const gtin = /\(01\)([^(]*)/.exec(text)?.[1];
  if (gtin !== undefined && !/^\d{14}$/.test(gtin)) return 'After (01), the GTIN needs 14 digits. Put zeros in front of a shorter one.';
  if (gtin !== undefined && !validateMod10(gtin)) return wrongDigit(gtin);
  return null;
}

const DRAW_PROBLEMS = [
  [/GS1badChecksum/, (part) => `The check digit after ${part} is wrong.`],
  [/GS1valueTooShort/, (part) => `The value after ${part} is too short.`],
  [/GS1valueTooLong/, (part) => `The value after ${part} is too long.`],
  [/GS1bad(Month|Day)/, (part) => `The date after ${part} does not exist. Dates are written YYMMDD, for example 271231.`],
  [/GS1unknownAI/, (part) => `${part} is not a GS1 number this tool knows.`],
  [/GS1missingAIs/, (part) => `${part} can't be used without another part. Most need the GTIN, (01), in the same code.`],
  [/GS1badCSET\d+character/, (part) => `The value after ${part} has a character GS1 codes don't allow, such as a space.`],
  [/GS1repeatedDifferingAIs/, () => 'The same GS1 number is in the text twice with different values.'],
  [/GS1exclusiveAIs/, (part) => `${part} can't be in the same code as one of the other parts.`],
  [/GS1/, (part) => `The value after ${part} does not follow the GS1 rules.`],
];

/** bwip-js's GS1 error ("bwipp.GS1badMonth#123: AI 17: …") in plain words, or null when it is about something else. */
export function gs1DrawProblem(err) {
  const message = String(err?.message || err);
  const ai = /AIs? \(?(\d{2,4})\b/.exec(message)?.[1];
  const found = DRAW_PROBLEMS.find(([pattern]) => pattern.test(message));
  return found ? found[1](ai ? `(${ai})` : 'one of the brackets') : null;
}
