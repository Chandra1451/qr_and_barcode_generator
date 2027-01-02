/**
 * ITF-14 Shipping Container Barcode Generator Plugin
 * Universal QR, Barcode & Code Generator Suite
 * 
 * Powered by bwip-js (bcid: itf14). Heavy-duty packaging code with bearer bars.
 */

import { bwipHeightMm } from '../../core/print-size.js?v=3.83';
import { computeItf14 } from '../../core/checksums.js?v=3.83';

export default {
  id: "itf-14",
  name: "ITF-14 (Shipping Outer Case)",
  category: "logistics",
  specStandards: "GS1 General Specifications (ITF: ISO/IEC 16390)",
  quietZone: "10x narrow bar, inside the bearer bars",
  moduleMm: 0.495, // GS1 minimum and recommended X-dimension for ITF-14 (js/core/print-size.js)
  description: "14-digit barcode (GTIN-14) with a frame of bearer bars, for outer cartons and cases.",

  schema: {
    inputType: "text",
    placeholder: "e.g. 1001234567890 (13 or 14 digits)",
    regex: /^[0-9]{13,14}$/,
    errorMessage: "ITF-14 requires exactly 13 digits (check digit will be computed) or 14 valid digits.",
    defaultPayload: "1001234567890",
    autoChecksum: true,
    computeChecksum: (val) => computeItf14(val),
    // A full-length code must carry the correct GS1 check digit; never encode a wrong one.
    validate: (val) => {
      if (val.length !== 14) return null;
      const correct = computeItf14(val.slice(0, 13));
      return correct === val ? null : `Wrong check digit: the 14th digit should be ${correct.slice(-1)}, not ${val.slice(-1)}.`;
    }
  },

  // Batch window (js/v2-studio.js).
  batch: { digits: 13, hint: "A packaging digit from 1 to 8, then the number GS1 gave your company." },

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
      min: 25,
      max: 80,
      default: 40,
      unit: "mm",
      warnBelow: { value: 31.75, text: "Below GS1's minimum bar height for ITF-14 in general distribution (31.75 mm)." }
    },
    {
      id: "textheight",
      type: "slider",
      label: "Text size",
      min: 2, // GS1's advice for the text next to a barcode: at least 2 mm high (General Specifications 26.0, 4.14)
      max: 8,
      step: 0.1,
      default: 4.3,
      unit: "mm"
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
    if (payload.length === 13) {
      finalPayload = computeItf14(payload);
    }

    return engineUtils.renderBwip(targets.canvas, {
      bcid: "itf14",
      text: finalPayload,
      scale: options.scale || 3,
      height: bwipHeightMm(options.height || 40, this.moduleMm), // bars print this many mm tall
      includetext: options.includetext !== false,
      textsize: (13 * (options.textheight || 4.3)) / 4.3, // 13 points print 4.3 mm high
      textxalign: "center",
      textyoffset: -5, // GS1 5.3.2.2: at least 1.02 mm between the frame and the number
      guardwhitespace: true,
      paddingwidth: options.padding !== undefined ? options.padding : 10,
      paddingheight: options.padding !== undefined ? options.padding : 10
    });
  }
};
