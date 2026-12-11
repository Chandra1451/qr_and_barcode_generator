// UPC-A ↔ EAN-13 converter (UCM-UPCEAN-01), placed in the "Converting between UPC-A and EAN-13" section of the
// UPC vs EAN-13 guide. Fact: a leading 0 keeps the check digit (GS1 General Specifications 7.9.1;
// projects/universalcodemaker/80_growth/sources/upc-vs-ean-13-barcode.md). No barcode is drawn; links go to the generators.
export const UPC_EAN_CONVERTER_VERSION = '1.11';

export function upcEanConverterHtml() {
  return `
      <section id="upc-ean-converter" class="uec" aria-labelledby="uec-title">
        <h3 id="uec-title">Convert UPC-A and EAN-13</h3>
        <form id="uec-form" novalidate>
          <label for="uec-number">UPC-A or EAN-13 number</label>
          <p id="uec-help">Enter a 12-digit UPC-A (or the first 11 digits), or a 13-digit EAN-13.</p>
          <div class="uec-row">
            <input id="uec-number" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" aria-describedby="uec-help uec-status" placeholder="e.g. 036000291452">
            <button id="uec-convert" type="submit" disabled>Convert</button>
          </div>
        </form>
        <p id="uec-status" class="uec-status" role="status" aria-live="polite" aria-atomic="true">Enter a number to convert it.</p>
        <dl id="uec-result" class="uec-result" hidden>
          <div><dt>UPC-A</dt><dd><code id="uec-upc"></code> <button type="button" data-uec-copy="uec-upc">Copy</button></dd></div>
          <div><dt>EAN-13</dt><dd><code id="uec-ean"></code> <button type="button" data-uec-copy="uec-ean">Copy</button></dd></div>
        </dl>
        <p class="uec-links">Make the barcode: <a href="./upc-a-barcode-generator.html">UPC-A generator</a> or <a href="./ean-13-barcode-generator.html">EAN-13 generator</a>.</p>
        <p id="uec-startup">This converter needs JavaScript. The rules above work by hand too.</p>
      </section>
      <script type="module" src="../js/upc-ean-converter.js?v=${UPC_EAN_CONVERTER_VERSION}"></script>`;
}

export const upcEanConverterCssLink = () => `\n  <link rel="stylesheet" href="../css/upc-ean-converter.css?v=${UPC_EAN_CONVERTER_VERSION}">`;
