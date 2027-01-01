// The Guides page (UCM-GUIDES-01): one line for each guide, saying which question it answers. Text approved by the
// owner 2027-01-01. The code types come from js/core/guide-links.js, so a new guide there shows up here by itself.
import { GUIDES, QR_GUIDES } from '../../js/core/guide-links.js';
import { NAV_GROUPS } from '../site-nav.mjs';

const menuNames = new Map(NAV_GROUPS.flatMap((g) => g.links).map((l) => [l.href, l.label]));
const codeLinks = (guides) => `
        <ul style="display: grid; grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));">${Object.values(guides).map(([, href]) => `
          <li><a href="../${href}">${menuNames.get(href.split('#')[0])}</a></li>`).join('')}
        </ul>`;
const list = (items) => `
        <ul>${items.map(([href, name, text]) => `
          <li><a href="${href}">${name}</a>: ${text}</li>`).join('')}
        </ul>`;

export default {
  slug: 'guides',
  index: true,
  name: 'All guides',
  badge: 'Guides',
  queryParam: 'symbology=ean-13',
  metaTitle: 'Barcode and QR Code Guides: Numbers, Sizes and Printing',
  metaDescription: 'Plain guides to getting a product barcode, choosing a format, printing at the right size and using QR codes, with help for each code type.',
  datePublished: '2027-01-01',
  h1: 'Barcode and QR code guides',
  lead: 'Find the question closest to yours. Where a guide uses outside rules or prices, it links to where they came from.',
  sections: [
    { id: 'getting-a-barcode', h2: 'Getting a barcode', html: list([
      ['./how-to-get-a-barcode-for-your-product.html', 'How to get a barcode for your product', 'where the number comes from, what it costs and how to turn it into a barcode'],
      ['./do-i-need-a-barcode-to-sell-on-amazon.html', 'Do I need a barcode to sell on Amazon?', "when you need a product number, and when you need Amazon's own label"],
      ['./barcode-for-products-in-india.html', 'Barcodes for products in India', 'documents, fees and the refund for small manufacturers'],
      ['./upc-vs-ean-13-barcode.html', 'UPC or EAN-13?', 'which one to use, and how they differ'],
      ['./check-digit-calculator.html', 'Check digit calculator', 'work out or check the last digit of a product number'],
    ]) },
    { id: 'printing', h2: 'Printing', html: list([
      ['./barcode-size-guide.html', 'Barcode size guide', 'how big to print it, and where to put it'],
      ['./qr-code-size-for-print.html', 'QR code size guide', 'how big to print it for the length of your link and the scanning distance'],
      ['./barcode-not-scanning.html', "Why won't my printed barcode scan?", 'what to check, easiest first, before you print it again'],
      ['./barcode-printing-supplies.html', 'What to print and scan barcodes with', 'label sheets, label printers and scanners'],
      ['./avery-5160-barcode-generator.html', 'Avery 5160 label sheets', '30 labels on a US Letter page'],
      ['./bulk-barcode-generator-excel.html', 'Many barcodes at once', 'paste a list from Excel and download up to 200'],
    ]) },
    { id: 'how-codes-work', h2: 'How codes work', html: list([
      ['../symbology-docs.html', 'Barcode formats explained', "what each format holds and where it's used"],
      ['./static-vs-dynamic-qr-codes.html', 'Static and dynamic QR codes', 'which kind can stop working, and whether you can change a printed code'],
    ]) },
    { id: 'code-types', h2: 'Help for one code type', html: `
        <p>Most of these pages let you make the code at the top, with a guide below.</p>
        <p><strong>Barcodes</strong></p>${codeLinks(GUIDES)}
        <p><strong>QR codes</strong></p>${codeLinks(QR_GUIDES)}` },
  ],
};
