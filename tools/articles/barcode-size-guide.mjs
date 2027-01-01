// Guide: printed barcode sizes (UCM-GUIDES-01). Text approved by the owner 2027-01-01.
// Facts: projects/universalcodemaker/80_growth/sources/barcode-size-guide.md
// The image sizes are what our page tools download; 54-guides-page.spec.mjs measures them.
const GS1 = 'https://ref.gs1.org/standards/genspecs/';
const CHECKED = '2027-01-01';
const page = (slug, text) => `<a href="./${slug}.html">${text}</a>`;
const ext = (href, text) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;
const KDP = 'https://kdp.amazon.com/en_US/help/topic/G5HDYGP4BXLX4RUW';

/** Keeps a number and its unit on one line in a narrow table. */
const keep = (text) => text.replace(/ (?=mm|in\)|× )/g, '&nbsp;');

/** A table whose first column names the row. `label` is what screen readers call it. */
const table = (label, head, rows) => `
        <div class="article-table-wrap" role="region" aria-label="${label}" tabindex="0"><table class="article-table">
          <thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
          <tbody>
${rows.map(([first, ...rest]) => `            <tr><th scope="row">${first}</th>${rest.map((c) => `<td>${keep(c)}</td>`).join('')}</tr>`).join('\n')}
          </tbody>
        </table></div>`;

export default {
  slug: 'barcode-size-guide',
  name: 'Barcode size guide',
  badge: 'Printing guide',
  queryParam: 'symbology=ean-13',
  metaTitle: 'Barcode Size Guide: UPC, EAN-13 and ITF-14 in mm and Inches',
  metaDescription: 'How big to print a barcode: smallest, normal and largest sizes for UPC-A, EAN-13, ISBN and ITF-14, in mm and inches, with margins, label sizes and placement.',
  datePublished: '2027-01-01',
  dateModified: '2027-01-01',
  h1: 'What size should I print a barcode?',
  lead: 'For a product sold in a shop, print a UPC-A or EAN-13 barcode 37.29 mm (1.468 in) wide, including the blank margins at the sides, with bars 22.85 mm (0.900 in) tall. If space is tight, you can go down to 80% of that. Cartons, books and stock labels have their own sizes, further down this page.',
  sources: [
    { name: 'GS1 General Specifications, release 26.0 (January 2026): sizes, margins, label printers and placement', url: GS1, checked: CHECKED },
    { name: 'GS1 Sweden size guide', url: 'https://gs1.se/en/guides/how-to-guides/size-guide/', checked: CHECKED },
    { name: 'Amazon KDP: barcode rules for book covers', url: KDP, checked: CHECKED },
    { name: 'BISG: barcoding guidelines for the US book industry', url: 'https://www.bisg.org/barcoding-guidelines-for-the-us-book-industry', checked: '2026-12-01' },
    { name: 'Microsoft: SVG images in Microsoft 365', url: 'https://support.microsoft.com/en-us/office/edit-svg-images-in-microsoft-365-69f29d39-194a-4072-8c35-dbe5e7ea528c', checked: CHECKED },
    { name: 'Microsoft: changing the size of a picture', url: 'https://support.microsoft.com/en-us/office/change-the-size-of-a-picture-shape-text-box-or-wordart-98929cf6-8eab-4d20-87e9-95f2d33c1dde', checked: CHECKED },
  ],
  // Four columns of sizes fit a phone without sideways scrolling.
  styles: '@media (max-width: 600px) { .article-table th, .article-table td { padding: 0.5rem 0.35rem; font-size: 0.8rem; } .article-table th { font-size: 0.7rem; letter-spacing: 0; text-transform: none; } }',
  relatedSlugs: ['ean-13-barcode-generator', 'upc-a-barcode-generator', 'isbn-book-barcode-generator', 'itf-14-barcode-generator', 'code-128-barcode-generator', 'barcode-printing-supplies'],
  ctas: [
    { href: './ean-13-barcode-generator.html', label: 'Make an EAN-13 barcode' },
    { href: './upc-a-barcode-generator.html', label: 'Make a UPC-A barcode' },
  ],
  sections: [
    { id: 'shop-sizes', h2: 'UPC-A and EAN-13 sizes', html: `
        <p>UPC-A and EAN-13 are the same size. These are the sizes for products scanned at a shop till.</p>${table('UPC-A and EAN-13 sizes', ['Size', 'Width with margins', 'Bars only, first to last', 'Bar height'], [
    ['80%, the smallest', '29.83 mm (1.174 in)', '25.08 mm', '18.28 mm (0.720 in)'],
    ['90%', '33.56 mm (1.321 in)', '28.22 mm', '20.57 mm (0.810 in)'],
    ['100%, the normal size', '37.29 mm (1.468 in)', '31.35 mm', '22.85 mm (0.900 in)'],
    ['120%', '44.75 mm (1.762 in)', '37.62 mm', '27.42 mm (1.080 in)'],
    ['150%', '55.94 mm (2.202 in)', '47.03 mm', '34.28 mm (1.350 in)'],
    ['200%, the largest', '74.58 mm (2.936 in)', '62.70 mm', '45.70 mm (1.799 in)'],
  ])}
        <p>The height is for the bars, without the digits below them. At 100%, the barcode with its digits is 25.93 mm tall.</p>
        <p>GS1, the organisation behind these barcodes, now sets the size by the width of the narrowest bar: 0.264 mm at the smallest, 0.330 mm normally and 0.660 mm at the largest. Many printers still say 80%, 100% and 200%, so we show both.</p>` },
    { id: 'our-files', h2: 'If you use a barcode from this site', html: `
        <p>Our files have a little extra white around the barcode, so the image is wider than the barcode itself. Use these widths when you place the whole image:</p>${table('Size of our whole image', ['Barcode size', 'EAN-13 image', 'UPC-A image'], [
    ['80%', '35.46 × 26.22 mm', '34.94 × 26.14 mm'],
    ['100%', '44.33 × 32.78 mm', '43.67 × 32.67 mm'],
    ['120%', '53.20 × 39.34 mm', '52.40 × 39.20 mm'],
    ['150%', '66.50 × 49.17 mm', '65.50 × 49.01 mm'],
    ['200%', '88.66 × 65.56 mm', '87.34 × 65.34 mm'],
  ])}
        <p>Don't shrink the whole image to 29.83 mm. That makes the narrowest bars about 0.22 mm wide, which is below the 0.264 mm minimum.</p>
        <p>These image sizes are for files made on our ${page('ean-13-barcode-generator', 'EAN-13')} and ${page('upc-a-barcode-generator', 'UPC-A')} pages with the settings you first see there. If you changed the margin or bar height in the studio, check the bars with a ruler instead.</p>` },
    { id: 'print-steps', h2: 'From the download to paper', html: `
        <ol>
          <li><strong>Choose the file.</strong> SVG stays sharp at any size. Word, Excel and PowerPoint in Microsoft 365 can insert SVG files on a computer. If your program can't, use PNG 2×, or PNG 4× if you plan to enlarge it. If a designer or print shop is doing the work, ask whether they want SVG or EPS.</li>
          <li><strong>Set the width yourself.</strong> Programs don't all open an image at the same size, so type the width from the table above. In Word, select the picture, open Picture Format and use the Width box.</li>
          <li><strong>Keep the shape.</strong> Leave the width and height locked together. If you drag a side handle, the barcode stretches.</li>
          <li><strong>Print at Actual size, or 100%.</strong> "Fit to page" can change the size of everything on the sheet.</li>
          <li><strong>Measure the print.</strong> With a ruler, measure from the first bar to the last. At 100% that is about 31 mm.</li>
          <li><strong>Scan the finished item.</strong> Use the real label or pack, because paper, ink and curves all make a difference.</li>
        </ol>` },
    { id: 'margin', h2: 'The blank margin', html: `
        <p>Scanners need blank space on both sides to see where the barcode starts and ends. This space is called the quiet zone. At 100% size:</p>${table('Blank margins at 100% size', ['Barcode', 'Left', 'Right'], [
    ['EAN-13 and ISBN', '3.63 mm', '2.31 mm'],
    ['UPC-A', '2.97 mm', '2.97 mm'],
  ])}
        <p>The margins grow and shrink with the barcode. Keep text, pictures, folds and cut lines out of them. Our downloads already include the margins, so don't crop the white away.</p>` },
    { id: 'small-packs', h2: 'Small packs', html: `
        <p>Make the whole barcode smaller, down to 80%, before you think about cutting the bars shorter. Short bars only scan when the pack is turned the right way, and GS1 says to avoid them unless a full-size barcode can't be printed at all. Taller bars are fine, as GS1 sets no maximum height.</p>` },
    { id: 'books', h2: 'Books and ISBN', html: `
        <p>An ISBN barcode is an EAN-13, so it uses the same sizes. The US book industry's guidelines also allow 80% to 200%. If you add a price code, the barcode gets wider, so leave room on its right.</p>
        <p>Amazon KDP has its own rules for covers. It suggests 2 × 1.2 in (50.8 × 30.5 mm), and the minimum is 1.4 × 0.8 in (35.6 × 20.3 mm). The barcode should be pure black, and at least 300 PPI if it's an image such as a PNG. If you leave it off, KDP adds one free. Check ${ext(KDP, "KDP's page")} before you upload, because its rules can change.</p>
        <p>Make one on the ${page('isbn-book-barcode-generator', 'ISBN barcode page')}.</p>` },
    { id: 'cartons', h2: 'Cartons and ITF-14', html: `
        <p>ITF-14 is for cartons that don't go through a shop till.</p>${table('ITF-14 sizes', ["Where it's printed", 'Narrowest bar', 'Width with margins, without the frame', 'Our whole image'], [
    ['On a label', '0.495 mm', '74.25 mm (2.92 in)', '90.75 × 50.99 mm'],
    ['Straight onto cardboard', '0.635 mm or more', '95.25 mm (3.75 in)', '116.42 × 65.41 mm'],
  ])}
        <p>The bars should be at least 31.75 mm (1.25 in) tall at any size. Our ${page('itf-14-barcode-generator', 'ITF-14 file')} starts at the smallest normal bar width, so you can enlarge it, but don't shrink it.</p>
        <p>If a carton carries an EAN-13 or UPC-A instead and is scanned in a warehouse, print it at 150% or larger.</p>` },
    { id: 'code-128', h2: 'Code 128 for stock and asset labels', html: `
        <p>Code 128 has no fixed width, because each character makes it longer. With 0.25 mm bars, "SHELF-A12" is about 34 mm wide, plus a margin of at least 6.35 mm (0.25 in) on each side. If it doesn't fit your label, shorten the text before you shrink the bars. You can try your own text on the ${page('code-128-barcode-generator', 'Code 128 page')}.</p>
        <p>These sizes are for labels you use yourself. For Amazon stock labels, follow ${page('amazon-fba-fnsku-barcode-generator', "Amazon's label sizes")}.</p>` },
    { id: 'labels', h2: 'Label size and label printers', html: `
        <p>Choose a label that holds the barcode, its digits and its margins. At 100%, a UPC-A or EAN-13 needs 37.29 × 25.93 mm. A label 1 inch (25.4 mm) tall is just too short for that.</p>
        <p>A label printer makes each bar from whole dots, so only some sizes come out cleanly:</p>${table('Sizes label printers can print cleanly', ['Printer', 'Dots in the narrowest bar', 'UPC-A or EAN-13 size', 'Width with margins'], [
    ['203 dpi', '3', 'about 114%', '42.4 mm'],
    ['203 dpi', '4', 'about 152%', '56.5 mm'],
    ['300 dpi', '4', 'about 101%', '37.7 mm'],
    ['300 dpi', '5', 'about 126%', '47.1 mm'],
  ])}
        <p>If your label software can draw the barcode itself, set the bar width in dots there. That is more exact than resizing an image.</p>
        <p>You may also see 76% offered. GS1 accepts it only from printers that make labels on demand, such as thermal and laser printers, and asks you to keep as much space as an 80% barcode needs.</p>` },
    { id: 'placement', h2: 'Where to put it on a pack', html: `
        <ul>
          <li><strong>Shop products:</strong> keep the barcode between 8 mm and 100 mm from the nearest edge. Avoid seams, folds and corners.</li>
          <li><strong>Bottles:</strong> don't put it on the neck.</li>
          <li><strong>Cans and round packs:</strong> if the pack is less than 50 mm across, turn the barcode sideways, so the bars look like the rungs of a ladder. A 100% barcode with upright bars needs a pack about 60 mm across or more.</li>
          <li><strong>Cartons:</strong> keep the bottom of the barcode 32 mm above the base of the carton, and at least 19 mm from the side edges.</li>
        </ul>` },
    { id: 'qr-codes', h2: 'QR codes', html: `
        <p>We haven't found an official minimum size for a QR code that people scan with a phone. It depends on how much the code holds and how far away they stand. One common rule of thumb is to make it a tenth of the scanning distance, so 10 cm wide for someone 1 metre away. Print one at the real size and try it with a phone from that distance.</p>` },
  ],
  faqs: [
    { q: 'What is the smallest barcode I can print?', a: "For a shop product with a UPC-A or EAN-13, it's 29.83 mm wide with margins and 18.28 mm bars. A Data Matrix or a QR code can hold a number in less space, but ask the shop first whether its tills can read it." },
    { q: 'Does a shop barcode have to be exactly 100%?', a: 'No. Anything from 80% to 200% is allowed. Bigger barcodes are easier to scan, so stay near 100% or above if you have the room.' },
    { q: 'Can I resize a barcode after I download it?', a: 'Yes, if you keep its shape and stay within the sizes above. SVG and EPS stay sharp. A PNG can blur if you enlarge it too much.' },
    { q: 'Will the right size guarantee that it scans?', a: 'No. Colours, print quality and the surface matter too. Use black bars on white if you can, and test a finished sample before you print a full run.' },
  ],
};
