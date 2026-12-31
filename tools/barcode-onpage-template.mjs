// Shared on-page barcode tool (UCM-ONPAGE-02): one markup builder and one script for every tool page that has it.
// Each entry is keyed by the page slug. `prefix` keeps element ids unique and stable (EAN-13 keeps its "ean-" ids).
// Wording sources: the generators' own input rules; ISBN agency sentence: projects/universalcodemaker/80_growth/sources/isbn-onpage.md.
// The price menu's choices and rules: js/core/isbn-price.js.
// The pages load js/bundles/barcode-onpage.js, built from js/barcode-onpage.js by tools/build-bundles.mjs (UCM-LOAD-02).
import { PRICE_CHOICES } from '../js/core/isbn-price.js';

export const BARCODE_ONPAGE_VERSION = '1.47';

// Print note for the number formats (group 1). Text formats (group 3) give their own `printNote`.
const NUMBER_PRINT_NOTE = 'Black bars on white. Bar height: 22.85 mm. SVG keeps physical dimensions; PNG includes print-resolution metadata. Preview is scaled to fit. Test a printed sample before a production run.';

export const BARCODE_ONPAGE = {
  'ean-13-barcode-generator': {
    generator: 'ean-13', prefix: 'ean', name: 'EAN-13', fullLength: 13,
    title: 'Make your EAN-13 barcode',
    label: 'Product number',
    help: 'Enter all 13 digits, or the first 12 digits of an unfinished GTIN-13 to calculate the last digit.',
    placeholder: 'Your assigned product number',
    inputmode: 'numeric',
    note: 'Already have a complete 12-digit UPC-A? Use the <a href="./upc-a-barcode-generator.html">UPC-A generator</a>.',
    startHint: 'Enter a product number to begin.',
  },
  'upc-a-barcode-generator': {
    generator: 'upc-a', prefix: 'upc', name: 'UPC-A', fullLength: 12,
    title: 'Make your UPC-A barcode',
    label: 'Product number',
    help: 'Enter all 12 digits, or the first 11 to calculate the last digit.',
    placeholder: 'Your assigned UPC number',
    inputmode: 'numeric',
    note: 'Already have a 13-digit number? Use the <a href="./ean-13-barcode-generator.html">EAN-13 generator</a>.',
    startHint: 'Enter a product number to begin.',
  },
  'isbn-book-barcode-generator': {
    generator: 'isbn', prefix: 'isbn', name: 'ISBN', fullLength: 13,
    title: 'Make your ISBN barcode',
    label: 'ISBN',
    help: 'Enter a 13-digit ISBN starting with 978 or 979. Keep the hyphens your ISBN agency gave you.',
    placeholder: 'e.g. 978-0-306-40615-7',
    inputmode: 'text',
    note: 'Publishers get ISBNs from the national ISBN agency of their country.',
    startHint: 'Enter an ISBN to begin.',
    priceMenu: true,
    printNote: `${NUMBER_PRINT_NOTE} On a dark cover, leave the barcode in its white box: many scanners cannot read white bars on black.`,
  },
  // Group 3 (text formats): several lines allowed, no check digit, "What's inside this code" shown.
  // Margins are the generators' own quiet-zone values; examples stay generic (no ID documents, messaging.md).
  'pdf417-barcode-generator': {
    generator: 'pdf417', prefix: 'pdf417', name: 'PDF417', kind: 'text',
    title: 'Make your PDF417 barcode',
    label: 'Text to encode',
    help: 'Type or paste text; several lines are fine.',
    placeholder: 'e.g. ORDER:10482\nBATCH:2026-10\nZONE:A3',
    note: '',
    startHint: 'Enter some text to begin.',
    printNote: 'Black on white. SVG keeps physical dimensions. Leave a blank margin of at least 2 modules on every side. Scan a printed sample before a production run.',
  },
  'data-matrix-generator': {
    generator: 'data-matrix', prefix: 'dm', name: 'Data Matrix', kind: 'text',
    title: 'Make your Data Matrix code',
    label: 'Text to encode',
    help: 'Type or paste text or a link.',
    placeholder: 'e.g. https://example.com/item/1029384',
    note: '',
    startHint: 'Enter some text to begin.',
    printNote: 'Black on white. SVG keeps physical dimensions. Leave a blank margin of at least 1 module on every side. Scan a printed sample before a production run.',
  },
  // One line of text, no check digit to type; the text prints under the bars.
  'code-128-barcode-generator': {
    generator: 'code-128', prefix: 'c128', name: 'Code 128', kind: 'line',
    title: 'Make your Code 128 barcode',
    label: 'Text or number',
    help: 'Letters, numbers, spaces and common punctuation. The check character is added for you.',
    placeholder: 'e.g. SHELF-A12',
    inputmode: 'text',
    wrongCharacters: 'Use English letters, numbers, spaces and common punctuation. Accented letters, curly quotes and emoji don\'t work in this barcode.',
    note: '',
    startHint: 'Enter some text to begin.',
  },
  // `height`: bar height in mm where the shared 22.85 mm is wrong. GS1 asks for 31.75 mm on cartons (GS1 UK, ITF-14 page sources).
  'itf-14-barcode-generator': {
    generator: 'itf-14', prefix: 'itf14', name: 'ITF-14', fullLength: 14, height: 31.75,
    title: 'Make your ITF-14 barcode',
    label: 'Carton number',
    help: 'Enter all 14 digits, or the first 13 to calculate the last digit.',
    placeholder: 'Your assigned GTIN-14',
    inputmode: 'numeric',
    note: 'For a single product sold in shops, use the <a href="./ean-13-barcode-generator.html">EAN-13</a> or <a href="./upc-a-barcode-generator.html">UPC-A generator</a>.',
    startHint: 'Enter a carton number to begin.',
    printNote: 'Black bars on white, in a full frame. Bar height: 31.75 mm. Narrowest bar: 0.495 mm, for labels and high-quality print. To print straight onto corrugated board, enlarge the SVG to at least 128%. PNG includes print-resolution metadata. Scan a proof on the real board or label before a production run.',
  },
  'code-39-barcode-generator': {
    generator: 'code-39', prefix: 'c39', name: 'Code 39', kind: 'line', capitals: true,
    title: 'Make your Code 39 barcode',
    label: 'Text or number',
    help: 'Capital letters, numbers, spaces and - . $ / + %. The start and stop characters are added for you.',
    placeholder: 'e.g. ASSET-100294',
    inputmode: 'text',
    wrongCharacters: 'Use capital letters A to Z, numbers, spaces and - . $ / + %. Code 39 has no lowercase letters.',
    note: 'Need a Mod-43 check digit? Turn it on in the <a href="../index.html?symbology=code-39">full studio</a>.',
    startHint: 'Enter some text to begin.',
  },
  'aztec-code-generator': {
    generator: 'aztec', prefix: 'aztec', name: 'Aztec Code', kind: 'text',
    title: 'Make your Aztec Code',
    label: 'Text to encode',
    help: 'Type or paste text or a link; several lines are fine.',
    placeholder: 'e.g. TICKET 0042\nROW C, SEAT 7',
    example: 'TICKET 0042, ROW C, SEAT 7',
    note: '',
    startHint: 'Enter some text to begin.',
    printNote: 'Black on white. SVG keeps physical dimensions. The picture has a white margin, but the code can be read without one. Scan a printed sample before a production run.',
  },
  // Four boxes instead of one (js/core/gs1-fields.js). Sources: projects/universalcodemaker/80_growth/sources/gs1-data-matrix.md.
  'gs1-data-matrix-generator': {
    generator: 'gs1-data-matrix', prefix: 'gs1dm', name: 'GS1 Data Matrix', kind: 'gs1',
    title: 'Make your GS1 Data Matrix code',
    label: 'GTIN (product number)',
    help: 'The number under the product\'s barcode: 8, 12, 13 or 14 digits.',
    placeholder: 'e.g. 9506000134352',
    inputmode: 'numeric',
    note: 'The other boxes are optional. Your customer or regulator decides which ones a pack needs.',
    startHint: 'Enter a GTIN to begin.',
    printNote: 'Black on white. At 100%, each small square prints 0.495 mm wide. SVG keeps physical dimensions; PNG includes print-resolution metadata. Leave a blank margin of at least 1 module on every side. Have a printed sample checked before a production run.',
  },
};

/** GS1 Data Matrix: the optional parts, and the text to print beside the code. */
const gs1FieldsHtml = (p) => `
            <div class="bc-more-fields">
              <div><label for="${p}-expiry">Expiry date</label><input id="${p}-expiry" type="date" autocomplete="off" aria-describedby="${p}-status"></div>
              <div><label for="${p}-batch">Batch or lot number</label><input id="${p}-batch" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="${p}-status" placeholder="e.g. ABC123"></div>
              <div><label for="${p}-serial">Serial number</label><input id="${p}-serial" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="${p}-status" placeholder="e.g. SN0001"></div>
            </div>`;
const gs1PrintHtml = (p) => `
            <div class="bc-gs1-print" id="${p}-gs1-print" hidden><p>Print this text beside the code. It is not in the picture.</p><code id="${p}-gs1-text"></code><button type="button" id="${p}-gs1-copy">Copy this text</button></div>`;

/** Optional price: a menu, the price, and the finished code in a box that cannot be edited. */
const priceMenuHtml = (p) => `
            <div class="bc-price">
              <label for="${p}-price-choice">Price barcode (optional)</label>
              <select id="${p}-price-choice" autocomplete="off">${PRICE_CHOICES.map((c) => `<option value="${c.value}">${c.label}</option>`).join('')}</select>
              <div class="bc-price-fields">
                <div id="${p}-price-row" hidden><label for="${p}-price">Price on the cover</label><input id="${p}-price" type="text" inputmode="decimal" autocomplete="off" aria-describedby="${p}-price-note" placeholder="e.g. 19.99"></div>
                <div id="${p}-price-code-row" hidden><label for="${p}-price-code">Price code (filled in for you)</label><input id="${p}-price-code" type="text" readonly></div>
              </div>
              <p id="${p}-price-note" role="status" hidden></p>
            </div>`;

export function barcodeOnpageHtml(slug) {
  const c = BARCODE_ONPAGE[slug];
  if (!c) return '';
  const p = c.prefix;
  const isText = c.kind === 'text';
  const isGs1 = c.kind === 'gs1';
  const describedBy = [`${p}-help`, c.note ? `${p}-format-help` : '', `${p}-status`].filter(Boolean).join(' ');
  const field = isText
    ? `<textarea id="${p}-number" rows="4" autocomplete="off" spellcheck="false" aria-describedby="${describedBy}" placeholder="${c.placeholder}"></textarea>`
    : `<input id="${p}-number" type="text" inputmode="${c.inputmode}" autocomplete="off"${c.kind === 'line' ? ` autocapitalize="${c.capitals ? 'characters' : 'none'}"` : ''} spellcheck="false" aria-describedby="${describedBy}" placeholder="${c.placeholder}">`;
  return `<section id="${p}-onpage" class="bc-onpage" data-bc-onpage data-generator="${c.generator}" data-prefix="${p}" data-name="${c.name}" data-kind="${c.kind || 'number'}" data-full-length="${c.fullLength || 0}" data-start-hint="${c.startHint}"${c.height ? ` data-height="${c.height}"` : ''}${c.example ? ` data-example="${c.example}"` : ''}${c.wrongCharacters ? ` data-wrong-characters="${c.wrongCharacters}"` : ''} aria-labelledby="${p}-tool-title">
        <div class="bc-onpage-heading"><h2 id="${p}-tool-title">${c.title}</h2><span>SVG &amp; PNG downloads</span></div>
        <div class="bc-onpage-grid">
          <form id="${p}-form" novalidate>
            <label for="${p}-number">${c.label}</label>
            <p id="${p}-help">${c.help}</p>
            ${field}${c.note ? `\n            <p id="${p}-format-help">${c.note}</p>` : ''}${c.priceMenu ? priceMenuHtml(p) : ''}${isGs1 ? gs1FieldsHtml(p) : ''}
            <div class="bc-actions"><button id="${p}-generate" class="bc-generate" type="submit" disabled>Generate barcode</button><button id="${p}-example" type="button" disabled>Try an example</button></div>
          </form>
          <div class="bc-result">
            <div id="${p}-preview" class="bc-preview" aria-label="Barcode preview"><p>Your barcode will appear here.</p></div>
            <button type="button" id="${p}-size" class="bc-size" aria-pressed="false" disabled>Show printed size</button>
            <p id="${p}-status" class="bc-status" role="status" aria-live="polite" aria-atomic="true">${c.startHint}</p>${isText ? `\n            <details class="bc-inside" id="${p}-inside-box" hidden><summary>What's inside this code</summary><code id="${p}-inside"></code></details>` : ''}${isGs1 ? gs1PrintHtml(p) : ''}
            <div class="bc-downloads" aria-label="Barcode downloads"><button type="button" data-bc-export="svg" disabled>Download SVG</button><button type="button" data-bc-export="png2" disabled>PNG 2×</button><button type="button" data-bc-export="png4" disabled>PNG 4×</button></div>
            <div class="bc-check"><button type="button" id="${p}-check" disabled>Check it scans</button><p id="${p}-check-result" class="scan-check-output" role="status" aria-live="polite" hidden></p></div>
            <p class="bc-print-help">${c.printNote || NUMBER_PRINT_NOTE}</p>
          </div>
        </div>
        <p id="${p}-startup">This tool needs JavaScript. If it does not start, enable JavaScript and reload, or <a href="../index.html?symbology=${c.generator}">open the full studio</a>. The printing guide is below.</p>
      </section>
      <script type="module" src="../js/bundles/barcode-onpage.js?v=${BARCODE_ONPAGE_VERSION}"></script>`;
}

export function barcodeOnpageCssLink(slug) {
  return BARCODE_ONPAGE[slug] ? `\n  <link rel="stylesheet" href="../css/barcode-onpage.css?v=${BARCODE_ONPAGE_VERSION}">` : '';
}
