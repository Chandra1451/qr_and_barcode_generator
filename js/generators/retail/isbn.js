/**
 * ISBN-13 Bookland Barcode Generator Plugin
 * Universal QR, Barcode & Code Generator Suite
 * 
 * Powered by bwip-js (bcid: isbn). International Standard Book Number barcode
 * compliant with ISO 2108, Amazon KDP, and IngramSpark publishing specifications.
 */

import { bwipHeightMm } from '../../core/print-size.js?v=3.83';
import { calculateMod10 } from '../../core/checksums.js?v=3.83';

/**
 * Splits what was typed into the ISBN and its optional price add-on, by counting digits: "978 0 306 40615"
 * also ends in five digits after a space. 12 digits means the last one was left off.
 * Returns null when the count fits no ISBN.
 */
function readIsbn(val) {
  const text = String(val).trim();
  const count = text.replace(/\D/g, '').length;
  const addon = count >= 17 ? /\s+([0-9]{5})$/.exec(text) : null;
  const typed = addon ? text.slice(0, addon.index) : text;
  const digits = typed.replace(/\D/g, '');
  if (digits.length !== 12 && digits.length !== 13) return null;
  const check = String(calculateMod10(digits.slice(0, 12)));
  return {
    typed,
    digits,
    check,
    addon: addon ? addon[1] : '',
    // bwip-js "isbn" (the "ISBN ..." line) takes only full hyphenation, with or without the last digit.
    hyphenated: (/^97[89](?:-[0-9]+){3}$/.test(typed) && digits.length === 12)
      || (/^97[89](?:-[0-9]+){3}-[0-9]$/.test(typed) && digits.length === 13)
  };
}

export default {
  id: "isbn",
  name: "ISBN-13 (Book Publishing)",
  category: "retail",
  specStandards: "ISBN: ISO 2108; drawn as EAN-13 (GS1)",
  quietZone: "11x left, 7x right",
  moduleMm: 0.33, // GS1 recommended X-dimension (100% size; ISBN is an EAN-13) (js/core/print-size.js)
  description: "Book number (978 or 979) drawn as an EAN-13 barcode, with an optional 5-digit price add-on.",

  schema: {
    inputType: "text",
    placeholder: "e.g. 978-0-306-40615-7 or 9780306406157",
    regex: /^(?:97[89][-\s]?[0-9]{1,5}[-\s]?[0-9]{1,7}[-\s]?[0-9]{1,6}[-\s]?[0-9]|97[89][0-9]{10})(?:\s+[0-9]{5})?$/,
    errorMessage: "Enter a valid 13-digit ISBN starting with 978 or 979 (hyphens allowed, optional 5-digit price addon).",
    defaultPayload: "978-0-306-40615-7",
    autoChecksum: true,
    // Reject a wrong length or a wrong ISBN-13 check digit instead of encoding it.
    validate(val) {
      const isbn = readIsbn(val);
      if (!isbn) return this.errorMessage;
      const last = isbn.digits[12];
      return !last || last === isbn.check ? null : `Wrong ISBN check digit: the last digit should be ${isbn.check}, not ${last}.`;
    },
    /** The ISBN as printed: with the calculated last digit when it was left off. */
    completeNumber(val) {
      const isbn = readIsbn(val);
      if (!isbn || isbn.digits.length === 13) return val;
      const separators = isbn.typed.match(/[-\s]/g) || [];
      return `${isbn.typed}${separators.length === 3 ? separators[2] : ''}${isbn.check}${isbn.addon ? ` ${isbn.addon}` : ''}`;
    },
    /** The 5-digit price code typed after the ISBN, or ''. */
    typedAddon: (val) => readIsbn(val)?.addon || '',
    /** Whether the "ISBN ..." line can be printed above the bars (it needs the agency's hyphens). */
    hasIsbnLine: (val) => Boolean(readIsbn(val)?.hyphenated)
  },

  // Batch window (js/v2-studio.js).
  batch: { list: ['978-3-16-148410-0', '978-0-306-40615-7'], listOnly: true },

  controls: [
    {
      id: "addon",
      type: "isbn-price", // menu, price box and locked code box: js/core/isbn-price.js
      label: "Price barcode",
      default: ""
    },
    {
      // GS1 General Specifications: the add-on stays out of the 7-module margin and no more than 12 modules away.
      id: "addongap", // shown only while there is a price barcode (js/core/isbn-price.js)
      type: "slider",
      label: "Gap to the price barcode",
      min: 7,
      max: 12,
      default: 9,
      unit: "x",
      warnAbove: { value: 10, text: "Some scanners, including the one on this site, miss the price barcode when the gap is wider than 10." }
    },
    {
      id: "includetext",
      type: "toggle",
      label: "Show the text under the bars",
      default: true
    },
    {
      id: "height",
      type: "slider",
      label: "Bar Height",
      min: 20,
      max: 60,
      step: 0.05,
      default: 22.85, // GS1 nominal bar height at 100% size (ISBN is an EAN-13)
      unit: "mm",
      warnBelow: { value: 22.85, text: "Below GS1's minimum bar height (22.85 mm at 100% size). GS1 allows shorter (truncated) bars only when a full-height barcode cannot fit; they lose omnidirectional scanning at the checkout." }
    },
    {
      id: "scale",
      type: "slider",
      label: "Size",
      min: 1,
      max: 5,
      default: 3
    },
    {
      id: "padding",
      type: "slider",
      label: "Space around the code",
      min: 0,
      max: 40,
      default: 10,
      unit: "x" // modules (bar widths): bwip-js padding is in points = modules
    }
  ],

  async render(targets, payload, options, engineUtils) {
    if (targets.canvas) targets.canvas.style.display = 'block';
    if (targets.container) targets.container.style.display = 'none';

    // Format text with optional price addon if provided in controls
    const isbn = readIsbn(payload);
    if (!isbn) throw new Error(this.schema.errorMessage);
    if (!isbn.addon && options.addonError) throw new Error(options.addonError); // never drop a price without saying so
    const fromControl = /^[0-9]{5}$/.test((options.addon || '').trim()) ? options.addon.trim() : '';
    const addon = isbn.addon || fromControl;

    // bwip-js "isbn" needs the fully hyphenated form. Any other ISBN-13 is the same
    // EAN-13 symbol, so render it as ean13 (the "ISBN ..." header line is omitted).
    const unHyphenated = !isbn.hyphenated;
    const number = unHyphenated ? isbn.digits.slice(0, 12) + isbn.check : isbn.typed;
    const cleanText = addon ? `${number} ${addon}` : number;

    return engineUtils.renderBwip(targets.canvas, {
      bcid: unHyphenated ? "ean13" : "isbn",
      text: cleanText, // "ISBN [addon]" — both bcids take the add-on after a space
      scale: options.scale || 3,
      height: bwipHeightMm(options.height || 22.85, this.moduleMm), // bars print this many mm tall
      includetext: options.includetext !== false,
      ...(addon ? { addongap: options.addongap || 9 } : {}),
      // "ISBN 978-…" line above the barcode: 9 point or larger (BISG Barcoding Guidelines, updated Aug 2025).
      // bwip-js sizes text in points of a 1-point module; our module is 0.330 mm (0.935 pt), so the default
      // 8.5 printed at about 7.9 pt. 9.7 gives about 9.07 pt at 100% (owner option 1, 2026-12-01).
      ...(unHyphenated ? {} : { isbntextsize: 9.7 }),
      guardwhitespace: options.includetext !== false, // ">" quiet-zone marker only alongside the digits
      paddingwidth: options.padding !== undefined ? options.padding : 10,
      paddingheight: options.padding !== undefined ? options.padding : 10
    });
  }
};
