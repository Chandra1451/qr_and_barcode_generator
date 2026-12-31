/**
 * UPC-A Retail Barcode Generator Plugin
 * Universal QR, Barcode & Code Generator Suite
 * 
 * Powered by bwip-js (bcid: upca). Standard retail barcode in North America (USA & Canada).
 */

import { bwipHeightMm } from '../../core/print-size.js?v=3.76';
import { computeUpcA } from '../../core/checksums.js?v=3.76';

export default {
  id: "upc-a",
  name: "UPC-A (North American Retail)",
  category: "retail",
  specStandards: "GS1 General Specifications",
  quietZone: "9x left, 9x right",
  moduleMm: 0.33, // GS1 recommended X-dimension (100% size) (js/core/print-size.js)
  description: "12-digit retail barcode used mainly in the United States and Canada.",

  schema: {
    inputType: "text",
    placeholder: "e.g. 01234567890 (11 or 12 digits)",
    regex: /^[0-9]{11,12}$/,
    errorMessage: "UPC-A requires exactly 11 digits (check digit will be computed) or 12 valid digits.",
    defaultPayload: "01234567890",
    autoChecksum: true,
    computeChecksum: (val) => computeUpcA(val),
    // A full-length code must carry the correct GS1 check digit; never encode a wrong one.
    validate: (val) => {
      if (val.length !== 12) return null;
      const correct = computeUpcA(val.slice(0, 11));
      return correct === val ? null : `Wrong check digit: the 12th digit should be ${correct.slice(-1)}, not ${val.slice(-1)}.`;
    }
  },

  // Batch window (js/v2-studio.js).
  batch: { digits: 11, hint: "The company number GS1 gave you for UPC barcodes." },

  controls: [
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
      max: 70,
      step: 0.05,
      default: 22.85, // GS1 nominal bar height at 100% size (General Specifications R26.0, 5.2.3.2)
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

    let finalPayload = payload;
    if (payload.length === 11) {
      finalPayload = computeUpcA(payload);
    }

    return engineUtils.renderBwip(targets.canvas, {
      bcid: "upca",
      text: finalPayload,
      scale: options.scale || 3,
      height: bwipHeightMm(options.height || 22.85, this.moduleMm), // bars print this many mm tall
      includetext: options.includetext !== false,
      // No ">" quiet-zone marker: UPC-A prints its check digit outside the right guard, exactly where
      // bwip-js draws the marker, so the two overlapped (owner phone test 2026-12-11).
      guardwhitespace: false,
      barcolor: options.barcolor,
      backgroundcolor: options.backgroundcolor,
      transparentBg: options.transparentBg,
      paddingwidth: options.padding !== undefined ? options.padding : 10,
      paddingheight: options.padding !== undefined ? options.padding : 10
    });
  }
};
