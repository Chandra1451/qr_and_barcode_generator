// Shared on-page barcode tool (UCM-ONPAGE-02): one markup builder and one script for every tool page that has it.
// Each entry is keyed by the page slug. `prefix` keeps element ids unique and stable (EAN-13 keeps its "ean-" ids).
// Wording sources: the generators' own input rules; ISBN agency sentence: projects/universalcodemaker/80_growth/sources/isbn-onpage.md.
export const BARCODE_ONPAGE_VERSION = '1.0';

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
    help: 'Enter a 13-digit ISBN starting with 978 or 979. Hyphens are fine. To add a 5-digit price add-on, type it after a space.',
    placeholder: 'e.g. 978-0-306-40615-7',
    inputmode: 'text',
    note: 'Publishers get ISBNs from the national ISBN agency of their country.',
    startHint: 'Enter an ISBN to begin.',
  },
};

export function barcodeOnpageHtml(slug) {
  const c = BARCODE_ONPAGE[slug];
  if (!c) return '';
  const p = c.prefix;
  return `<section id="${p}-onpage" class="bc-onpage" data-bc-onpage data-generator="${c.generator}" data-prefix="${p}" data-name="${c.name}" data-full-length="${c.fullLength}" data-start-hint="${c.startHint}" aria-labelledby="${p}-tool-title">
        <div class="bc-onpage-heading"><h2 id="${p}-tool-title">${c.title}</h2><span>SVG &amp; PNG downloads</span></div>
        <div class="bc-onpage-grid">
          <form id="${p}-form" novalidate>
            <label for="${p}-number">${c.label}</label>
            <p id="${p}-help">${c.help}</p>
            <input id="${p}-number" type="text" inputmode="${c.inputmode}" autocomplete="off" spellcheck="false" aria-describedby="${p}-help ${p}-format-help ${p}-status" placeholder="${c.placeholder}">
            <p id="${p}-format-help">${c.note}</p>
            <div class="bc-actions"><button id="${p}-generate" class="bc-generate" type="submit" disabled>Generate barcode</button><button id="${p}-example" type="button" disabled>Try an example</button></div>
          </form>
          <div class="bc-result">
            <div id="${p}-preview" class="bc-preview" aria-label="Barcode preview"><p>Your barcode will appear here.</p></div>
            <p id="${p}-status" class="bc-status" role="status" aria-live="polite" aria-atomic="true">${c.startHint}</p>
            <div class="bc-downloads" aria-label="Barcode downloads"><button type="button" data-bc-export="svg" disabled>Download SVG</button><button type="button" data-bc-export="png2" disabled>PNG 2×</button><button type="button" data-bc-export="png4" disabled>PNG 4×</button></div>
            <p class="bc-print-help">Black bars on white. Bar height: 22.85 mm. SVG keeps physical dimensions; PNG includes print-resolution metadata. Preview is scaled to fit. Test a printed sample before a production run.</p>
          </div>
        </div>
        <p id="${p}-startup">This tool needs JavaScript. If it does not start, enable JavaScript and reload, or <a href="../index.html?symbology=${c.generator}">open the full studio</a>. The printing guide is below.</p>
      </section>
      <script type="module" src="../js/barcode-onpage.js?v=${BARCODE_ONPAGE_VERSION}"></script>`;
}

export function barcodeOnpageCssLink(slug) {
  return BARCODE_ONPAGE[slug] ? `\n  <link rel="stylesheet" href="../css/barcode-onpage.css?v=${BARCODE_ONPAGE_VERSION}">` : '';
}
