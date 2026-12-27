/**
 * Extra help for people who scan for work (UCM-SCAN-02): GS1 codes split into named parts, check digits in
 * words, comparing with an expected code, and sound or vibration on a scan.
 *
 * Scanned text is untrusted: everything here returns plain text that callers render with textContent.
 * Nothing is uploaded. Only the two on/off choices are kept on the device (FEEDBACK_KEY); the expected code is not.
 */

import { calculateMod10, validateMod10 } from '../core/checksums.js?v=3.57';
import { normaliseFormat } from './decoder.js?v=3.57';

/* ------------------------------------------------------------------ GS1 */

// Names in plain words for GS1 Application Identifiers. Source: GS1 Barcode Syntax Dictionary (gs1/gs1-syntax-dictionary
// on GitHub, read 2026-12-27). Identifiers not listed here are shown with their number only.
const GS1_NAMES = {
  '00': 'Shipping unit number (SSCC)', '01': 'Product number (GTIN)', '02': 'Product number of the contents (GTIN)',
  10: 'Batch or lot', 11: 'Production date', 12: 'Due date', 13: 'Packaging date', 15: 'Best before', 16: 'Sell by',
  17: 'Expiry date', 20: 'Product variant', 21: 'Serial number', 22: 'Consumer product variant',
  240: 'Additional product number', 241: 'Customer part number', 250: 'Secondary serial number',
  30: 'Number of items', 37: 'Number of units inside', 400: 'Order number', 402: 'Shipment number (GSIN)', 403: 'Routing code',
  410: 'Ship to (location number)', 414: 'Location number', 420: 'Ship to postcode', 422: 'Country of origin (country number)'
};
const GS1_DATES = new Set(['11', '12', '13', '15', '16', '17']);
// Identifiers whose whole value ends in a GS1 Mod-10 check digit (same source), with the full length.
const GS1_CHECKED = { '00': 18, '01': 14, '02': 14, '03': 14, 402: 17, 410: 13, 411: 13, 412: 13, 413: 13, 414: 13, 415: 13, 416: 13, 417: 13, 8017: 18, 8018: 18 };

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** YYMMDD in words ("31 December 2027"), or '' when it is not a real date. Day 00 means no day was given. */
export function gs1Date(value, thisYear = new Date().getFullYear()) {
  const m = /^(\d\d)(\d\d)(\d\d)$/.exec(value);
  if (!m) return '';
  const [yy, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (month < 1 || month > 12) return '';
  // GS1's rule for the century: the year is within 49 years back and 50 years ahead of this one.
  let year = Math.floor(thisYear / 100) * 100 + yy;
  if (year - thisYear > 50) year -= 100;
  else if (year - thisYear < -49) year += 100;
  if (day > new Date(year, month, 0).getDate()) return '';
  return `${day ? `${day} ` : ''}${MONTHS[month - 1]} ${year}`;
}

/** The value of a GS1 part in words where that helps, else ''. */
function gs1Meaning(ai, value) {
  if (GS1_DATES.has(ai)) return gs1Date(value);
  const weight = /^3([12])0([0-5])$/.exec(ai);
  if (weight && /^\d{6}$/.test(value)) {
    return `${(Number(value) / 10 ** Number(weight[2])).toFixed(Number(weight[2]))} ${weight[1] === '1' ? 'kg' : 'lb'}`;
  }
  return '';
}

/**
 * The parts of a GS1 code as [{ ai, name, value, meaning, check }], or [] for anything else. The reader marks GS1
 * codes (contentType) and writes them as (01)…(17)…. A value that itself has brackets could be split in the wrong
 * place, so such a code is left whole. check: null, or the result of checkDigit() for numbers that have one.
 */
export function gs1Parts(result) {
  if (result?.contentType !== 'GS1') return [];
  const raw = result.bytes ? String.fromCharCode(...result.bytes) : '';
  if (!raw || /[()]/.test(raw)) return [];
  const parts = [...result.text.matchAll(/\((\d{2,4})\)([^(]*)/g)];
  if (!parts.length || parts.map((p) => p[0]).join('') !== result.text) return [];
  return parts.map(([, ai, value]) => ({
    ai,
    name: GS1_NAMES[ai] || (/^310[0-5]$/.test(ai) ? 'Net weight' : /^320[0-5]$/.test(ai) ? 'Net weight' : 'Other GS1 data'),
    value,
    meaning: gs1Meaning(ai, value),
    check: GS1_CHECKED[ai] ? checkDigit(value, GS1_CHECKED[ai]) : null
  }));
}

/* ------------------------------------------------------------------ check digits */

/** { ok, found, expected } for a number of the given length, or null when it is not such a number. */
export function checkDigit(number, length) {
  if (!/^\d+$/.test(number) || number.length !== length) return null;
  return { ok: validateMod10(number), found: number.slice(-1), expected: String(calculateMod10(number.slice(0, -1))) };
}

/**
 * The check digit of an ITF barcode with 14 digits. The reader accepts these whatever the last digit is; it refuses
 * EAN and UPC barcodes whose check digit is wrong, so those never get this far.
 */
export function itf14Check(format, text) {
  const f = normaliseFormat(format);
  return f === 'ITF' || f === 'ITF14' ? checkDigit(String(text).trim(), 14) : null;
}

/* ------------------------------------------------------------------ compare */

/** The 12-digit UPC-A number behind an 8-digit UPC-E number, or ''. */
export function expandUpcE(digits) {
  const m = /^([01])(\d{5})(\d)(\d)$/.exec(digits);
  if (!m) return '';
  const [, system, d, last, check] = m;
  const n = Number(last);
  const body = n <= 2 ? `${d.slice(0, 2)}${last}0000${d.slice(2)}`
    : n === 3 ? `${d.slice(0, 3)}00000${d.slice(3)}`
      : n === 4 ? `${d.slice(0, 4)}00000${d.slice(4)}`
        : `${d}0000${last}`;
  return system + body + check;
}

/** Does a scan hold the expected code? Exact apart from spaces at the ends and different ways to write the same number. */
export function matchesExpected(result, expected) {
  const want = String(expected).trim();
  const got = String(result.text).trim();
  if (!want) return false;
  // The one-line box drops line breaks, so a scan with several lines is compared without them too.
  if (want === got || want === got.replace(/[\r\n]/g, '')) return true;
  const format = normaliseFormat(result.format);
  // A UPC-A number is the same product number as the 13-digit form with a 0 in front.
  if (format === 'UPCA' && want === `0${got}`) return true;
  if (format === 'UPCE') {
    const full = got.replace(/^0(?=\d{12}$)/, '');
    return want === full || (/^\d{8}$/.test(want) && (want === got || expandUpcE(want) === full));
  }
  // GS1 codes may be typed without brackets.
  if (result.contentType === 'GS1' && result.bytes) {
    return want === String.fromCharCode(...result.bytes).replaceAll('\u001d', '');
  }
  return false;
}

/* ------------------------------------------------------------------ sound and vibration */

export const FEEDBACK_KEY = 'ucm_scan_feedback';

/**
 * Two on/off buttons, both off until the visitor turns them on. dom: { sound, vibration }.
 * Returns { ready(), hit(kind) }; kind is 'ok', or 'mismatch' for a scan that differs from the expected code.
 */
export function createFeedback(dom) {
  const on = { sound: false, vibration: false };
  try {
    const saved = JSON.parse(localStorage.getItem(FEEDBACK_KEY) || '{}');
    for (const k of Object.keys(on)) on[k] = saved?.[k] === true;
  } catch { /* storage blocked or damaged: both stay off */ }

  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  // Laptops accept vibrate() but have nothing to vibrate, and iPhone browsers don't have it.
  const can = {
    sound: Boolean(AudioCtor),
    vibration: typeof navigator.vibrate === 'function' && Boolean(window.matchMedia?.('(pointer: coarse)').matches)
  };
  let audio = null;

  // Browsers only allow sound after a press, so this runs from the buttons and from "Use camera".
  const ready = () => {
    if (!on.sound || !can.sound) return;
    try {
      audio ||= new AudioCtor();
      if (audio.state !== 'running') audio.resume().catch(() => {});
    } catch { audio = null; }
  };
  const tone = (frequency, start, length) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const t = audio.currentTime + start;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + length);
  };
  const beep = (kind) => {
    if (!on.sound || !audio) return;
    try {
      if (kind === 'mismatch') { tone(220, 0, 0.18); tone(220, 0.24, 0.18); } else tone(1200, 0, 0.12);
    } catch { /* a scan never fails because of its sound */ }
  };
  const buzz = (kind) => {
    if (!on.vibration || !can.vibration) return;
    try { navigator.vibrate(kind === 'mismatch' ? [120, 80, 120] : 60); } catch { /* not supported */ }
  };

  const names = { sound: 'Sound', vibration: 'Vibration' };
  const show = (k) => {
    dom[k].textContent = `${names[k]}: ${on[k] ? 'on' : 'off'}`;
    dom[k].classList.toggle('is-on', on[k]);
  };
  for (const k of Object.keys(on)) {
    if (!dom[k]) continue;
    dom[k].hidden = !can[k];
    show(k);
    dom[k].addEventListener('click', () => {
      on[k] = !on[k];
      show(k);
      try { localStorage.setItem(FEEDBACK_KEY, JSON.stringify(on)); } catch { /* works until the page closes */ }
      // Turning one on plays it once, so people know what to expect.
      if (k === 'sound') { ready(); beep('ok'); } else buzz('ok');
    });
  }
  return { ready, hit(kind = 'ok') { beep(kind); buzz(kind); } };
}
