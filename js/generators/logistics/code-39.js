/**
 * Code 39 Industrial & Asset Barcode Generator Plugin
 * Universal QR, Barcode & Code Generator Suite
 * 
 * Powered by bwip-js (bcid: code39). Standard 1D symbology for IT asset tracking,
 * and inventory management.
 */

export default {
  id: "code-39",
  name: "Code 39 (Asset & Inventory)",
  category: "logistics",
  specStandards: "ISO/IEC 16388",
  quietZone: "10x narrow bar, each side",
  description: "Linear barcode for uppercase letters, digits and a few symbols (- . $ / + % and space). Common on asset tags and older inventory systems.",

  schema: {
    inputType: "text",
    placeholder: "e.g. ASSET-998812",
    regex: /^[0-9A-Z\-\.\ \$\/\+\%]+$/,
    errorMessage: "Code 39 supports uppercase A–Z, digits 0–9, and symbols (- . $ / + % space).",
    defaultPayload: "ASSET-100294",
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
      id: "includecheck",
      type: "toggle",
      label: "Include Mod-43 Check Digit",
      default: false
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
      bcid: "code39",
      text: payload.toUpperCase(),
      scale: options.scale || 3,
      height: options.height || 35,
      includetext: options.includetext !== false,
      textsize: (13 * (options.textheight || 3.1)) / 3.1, // 13 points print 3.1 mm high
      textyoffset: Math.min(0, (3.1 - (options.textheight || 3.1)) / 2), // larger text moves down, clear of the bars
      includecheck: Boolean(options.includecheck),
      includecheckintext: Boolean(options.includecheck),
      textxalign: "center",
      guardwhitespace: true,
      paddingwidth: options.padding !== undefined ? options.padding : 10,
      paddingheight: options.padding !== undefined ? options.padding : 10
    });
  }
};
