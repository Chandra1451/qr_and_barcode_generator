/**
 * GS1 Data Matrix (UCM-GS1DM-01): a Data Matrix that starts with GS1's marker and holds named parts, such as a GTIN,
 * an expiry date and a batch number. bwip-js (bcid: gs1datamatrix) adds the marker and the separators.
 */
import { CodeDrawError } from '../../core/engine.js?v=3.77';
import { gs1DrawProblem, gs1TextProblem } from '../../core/gs1-text.js?v=3.77';
import { dataMatrixControls, drawDataMatrix } from './data-matrix.js?v=3.77';

export default {
  id: "gs1-data-matrix",
  name: "GS1 Data Matrix",
  category: "2d",
  specStandards: "GS1 General Specifications (Data Matrix: ISO/IEC 16022)",
  quietZone: "1 module on every side",
  // One small square prints 0.495 mm wide, GS1's target size for shop and pharmacy tills (js/core/print-size.js).
  // Half of it here, because bwip-js draws a square 2 units wide.
  moduleMm: 0.495 / 2,
  description: "Data Matrix with a GTIN, expiry date, batch or serial number that GS1 scanners can tell apart.",

  schema: {
    inputType: "text",
    placeholder: "e.g. (01)09506000134352(17)271231(10)ABC123",
    regex: /\S/,
    errorMessage: "GS1 Data Matrix payload cannot be empty.",
    defaultPayload: "(01)09506000134352(17)271231(10)ABC123",
    autoChecksum: false,
    validate: gs1TextProblem
  },

  // Batch window (js/v2-studio.js).
  batch: {
    list: ['(01)09506000134352(21)0001', '(01)09506000134352(21)0002', '(01)09506000134352(21)0003'],
    prefix: '(01)09506000134352(21)',
    hint: 'The 14 digits after (01) are a sample product number (GTIN), so put yours there. The number that counts up becomes the serial number, (21).'
  },

  controls: dataMatrixControls,

  async render(targets, payload, options, engineUtils) {
    try {
      return await drawDataMatrix('gs1datamatrix', targets, payload, options, engineUtils);
    } catch (err) {
      const problem = gs1DrawProblem(err?.cause);
      throw problem ? new CodeDrawError(problem, { cause: err.cause }) : err;
    }
  }
};
