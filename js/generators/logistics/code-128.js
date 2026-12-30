/**
 * Code 128 Logistics & Asset Barcode Generator Plugin
 * Universal QR, Barcode & Code Generator Suite
 * 
 * Powered by bwip-js (bcid: code128). High-density barcode encoding standard ASCII.
 */

export default {
  id: "code-128",
  name: "Code 128 (Logistics & Inventory)",
  category: "logistics",
  specStandards: "ISO/IEC 15417",
  quietZone: "10x narrow bar, each side",
  description: "Linear barcode for letters, digits and symbols (all 128 ASCII characters). Common on shipping and inventory labels.",

  schema: {
    inputType: "text",
    placeholder: "e.g. SHIP-TRACK-889912",
    regex: /^[\x20-\x7E]+$/,
    errorMessage: "Code 128 supports printable ASCII characters.",
    defaultPayload: "LOGISTICS-2026-X99",
    autoChecksum: false
  },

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
      min: 15,
      max: 80,
      default: 35,
      unit: "mm"
    },
    {
      id: "textheight",
      type: "slider",
      label: "Text size",
      min: 2, // GS1's advice for the text next to a barcode: at least 2 mm high (General Specifications 26.0, 4.14)
      max: 5.5,
      step: 0.1,
      default: 3.1,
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

    return engineUtils.renderBwip(targets.canvas, {
      bcid: "code128",
      text: payload,
      scale: options.scale || 3,
      height: options.height || 35,
      includetext: options.includetext !== false,
      textsize: (13 * (options.textheight || 3.1)) / 3.1, // 13 points print 3.1 mm high
      textyoffset: Math.min(0, (3.1 - (options.textheight || 3.1)) / 2), // larger text moves down, clear of the bars
      textxalign: "center",
      guardwhitespace: true,
      paddingwidth: options.padding !== undefined ? options.padding : 10,
      paddingheight: options.padding !== undefined ? options.padding : 10
    });
  }
};
