// Fixed ECC 200 sizes (rows × columns, in modules; ISO/IEC 16022). The longer DMRE rectangles are a separate
// standard (ISO/IEC 21471) that ordinary readers may not know, so they are left out (UCM-DM-03).
const SQUARES = [10, 12, 14, 16, 18, 20, 22, 24, 26, 32, 36, 40, 44, 48, 52, 64, 72, 80, 88, 96, 104, 120, 132, 144];
const RECTANGLES = [[8, 18], [8, 32], [12, 26], [12, 36], [16, 36], [16, 48]];
const AUTO_RECTANGLE = 'rectangle';

/** True when the chosen size draws a code wider than it is tall. */
export function isRectangularDataMatrix(symbolSize) {
  return symbolSize === AUTO_RECTANGLE || RECTANGLES.some(([r, c]) => symbolSize === `${r}x${c}`);
}

/** Plain Data Matrix and GS1 Data Matrix: one symbol, so the same sizes, options and drawing. */
export const isDataMatrix = (generatorId) => generatorId === 'data-matrix' || generatorId === 'gs1-data-matrix';

export const dataMatrixControls = [
  {
    // Auto lets bwip-js pick the smallest square that fits; the rectangles are only drawn when chosen.
    id: "symbolSize",
    type: "select",
    label: "Squares (rows × columns)",
    options: [
      { label: "Auto (smallest that fits)", value: "auto" },
      ...SQUARES.map((n) => ({ label: `${n} × ${n}`, value: `${n}x${n}` })),
      { label: "Rectangle, smallest that fits", value: AUTO_RECTANGLE },
      ...RECTANGLES.map(([r, c]) => ({ label: `${r} × ${c} rectangle`, value: `${r}x${c}` }))
    ],
    default: "auto"
  },
  {
    id: "scale",
    type: "slider",
    label: "Size",
    min: 2,
    max: 8,
    default: 4
  },
  {
    id: "padding",
    type: "slider",
    label: "Space around the code",
    min: 0,
    max: 40,
    // 5 modules: the same margin the earlier half-module padding drew at 10 (UCM-DM-02).
    default: 5,
    unit: "x" // modules; js/core/engine.js converts to bwip-js units (2 per module for this format)
  }
];

/** Draws either kind; `bcid` is bwip-js's name for it. */
export async function drawDataMatrix(bcid, targets, payload, options, engineUtils) {
  if (targets.canvas) targets.canvas.style.display = 'block';
  if (targets.container) targets.container.style.display = 'none';

  const rectangle = isRectangularDataMatrix(options.symbolSize);
  const size = /^(\d+)x(\d+)$/.exec(String(options.symbolSize || ''));
  try {
    return await engineUtils.renderBwip(targets.canvas, {
      bcid,
      text: payload,
      scale: options.scale || 4,
      paddingwidth: options.padding !== undefined ? options.padding : 5,
      paddingheight: options.padding !== undefined ? options.padding : 5,
      ...(rectangle ? { format: 'rectangle' } : {}),
      ...(size ? { rows: Number(size[1]), columns: Number(size[2]) } : {})
    });
  } catch (err) {
    // bwip-js reports a symbol that is too small for the data as "datamatrixNoValidSymbol".
    const tooSmall = /NoValidSymbol/i.test(String(err?.cause?.message || err?.cause));
    if (size && tooSmall) {
      throw new Error(`Too much data for size ${size[1]} × ${size[2]}. Choose a bigger size, or Auto.`);
    }
    if (rectangle && tooSmall) {
      throw new Error('Too much data for a rectangle. The largest holds up to 98 digits or 72 letters. Choose Auto or a square size.');
    }
    throw err;
  }
}

/**
 * Data Matrix (ECC 200) Generator Plugin
 * Universal QR, Barcode & Code Generator Suite
 * 
 * Powered by bwip-js (bcid: datamatrix). Widely used in electronics, healthcare & aerospace.
 */

export default {
  id: "data-matrix",
  name: "Data Matrix (ECC 200)",
  category: "2d",
  specStandards: "ISO/IEC 16022",
  quietZone: "1 module on every side",
  description: "2D code, square or rectangular, that fits a lot of data into a small area. Used for marking small parts and products.",

  schema: {
    inputType: "textarea",
    placeholder: "e.g. [)>*06*12S98765*1PABC-123*Q50*1T12345",
    regex: /\S/, // any non-blank text; line breaks allowed
    errorMessage: "Data Matrix payload cannot be empty.",
    defaultPayload: "https://example.com/item/1029384",
    autoChecksum: false
  },

  controls: dataMatrixControls,

  render: (targets, payload, options, engineUtils) => drawDataMatrix('datamatrix', targets, payload, options, engineUtils)
};
