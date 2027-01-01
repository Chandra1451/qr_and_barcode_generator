// Guide: a printed barcode that won't scan (UCM-GUIDES-01). Text approved by the owner 2027-01-02.
// Facts: projects/universalcodemaker/80_growth/sources/barcode-scanning-guide.md
// 54-guides-page.spec.mjs checks its sizes and what it says our own Scanner still reads.
import { GS1, page, table, PHONE_TABLES } from './guide-parts.mjs';

const CHECKED = '2027-01-02';

export default {
  slug: 'barcode-not-scanning',
  name: "Barcode won't scan",
  badge: 'Printing guide',
  queryParam: 'symbology=ean-13',
  metaTitle: 'Barcode Not Scanning After Printing? What to Check',
  metaDescription: "Printed a barcode that won't scan? Check the blank margin, colours, size, print quality and scanner, easiest first, and find out what to fix before you reprint.",
  datePublished: '2027-01-02',
  dateModified: '2027-01-02',
  h1: "Why won't my printed barcode scan?",
  lead: 'Start with a quick test. Scan the barcode on something you bought in a shop, then scan yours with the same scanner. If neither works, the problem is probably the scanner. If only yours fails, go through the checks below, easiest first.',
  sources: [
    { name: 'GS1: what to check for a good quality barcode', url: 'https://support.gs1.org/support/solutions/articles/43000734141-what-should-i-check-to-ensure-good-quality-barcodes', checked: '2027-01-01' },
    { name: 'GS1 2D barcode playbook (June 2026): scanner light, colours and surfaces', url: 'https://ref.gs1.org/sme-guidance/2d-barcode-creation-and-printing-playbook/', checked: CHECKED },
    { name: 'GS1 General Specifications, release 26.0 (January 2026): sizes, short bars and materials', url: GS1, checked: CHECKED },
    { name: 'GS1 Australia: creating and printing barcodes', url: 'https://www.gs1au.org/resources/how-to-guides/creating-and-printing-barcodes', checked: CHECKED },
    { name: 'GS1: what a barcode holds', url: 'https://asset.gs1.org/standards/get-barcodes', checked: CHECKED },
    { name: 'Zebra: print quality problems on a label printer', url: 'https://docs.zebra.com/us/en/printers/industrial/zt411-zt421-ug/c-zt4x1-troubleshoot/c-zt4x1-troubleshooting/r-zt4x1-printing-or-print-quality-issues.html', checked: '2027-01-01' },
    { name: 'Zebra: code types switched on and off in the DS4678 scanner', url: 'https://docs.zebra.com/us/en/scanners/general/ds4-series/ds4678-prg/r-mp72-symbology-parameter-defaults.html', checked: CHECKED },
    { name: 'Keyence: problems reading codes', url: 'https://www.keyence.com/ss/products/auto_id/codereader/code_verification/faq-read-error.jsp', checked: CHECKED },
    { name: 'TEC-IT: printing barcodes that scan', url: 'https://www.tec-it.com/en/support/faq/barcode/printing-decoding/Default.aspx', checked: '2027-01-01' },
    { name: 'DENSO WAVE: QR codes that are hard to read', url: 'https://www.qrcode.com/en/howto/trouble.html', checked: CHECKED },
  ],
  // The first column holds sentences, so no capitals.
  styles: `${PHONE_TABLES} .article-table tbody th { text-transform: none; letter-spacing: 0; font-family: inherit; font-size: inherit; }`,
  relatedSlugs: ['barcode-size-guide', 'qr-code-size-for-print', 'barcode-printing-supplies', 'upc-a-barcode-generator', 'itf-14-barcode-generator', 'code-39-barcode-generator'],
  ctas: [
    { href: './ean-13-barcode-generator.html', label: 'Make a new EAN-13 barcode' },
    { href: '../barcode-scanner.html', label: 'Check the number in a barcode' },
  ],
  sections: [
    { id: 'quick-checks', h2: 'Quick checks', html: `
        <p>Is it a code for a parcel, a ticket or an app? Ask whoever sent it for a new one. This page is for barcodes you print yourself.</p>${table('What you see and what to try first', ['What you see', 'What to try first'], [
    ['Text, a border or a cut edge close to the bars', 'Leave more blank space on both sides'],
    ['Red, orange, yellow or pale bars', 'Print black bars on white'],
    ['White bars on a dark background', 'Swap them, so the bars are dark'],
    ['A small barcode, or a page printed with "Fit to page"', 'Print at 100% and measure it'],
    ['It only scans when you turn it a certain way', 'Use taller bars'],
    ['Blurred, thick or broken bars', 'Print again from an SVG, and check the printer'],
    ['It scans from flat paper but not on the pack', 'Move it to a flat, dull surface'],
    ["One scanner reads it and another doesn't", 'Check which code types the scanner reads'],
    ['It beeps, but no product comes up', "Check the number, then the shop's system"],
  ])}` },
    { id: 'margin', h2: 'Look at the blank space on both sides', html: `
        <p>A scanner needs blank space to see where the barcode starts and ends. Text, a picture, a border, a fold or the edge of the label can spoil it, even when the bars look perfect.</p>
        <p>Don't crop the white off the image you downloaded. The ${page('barcode-size-guide', 'barcode size guide')} lists the margin each barcode needs.</p>` },
    { id: 'colours', h2: 'Check the colours', html: `
        <p>Black bars on a white background are the safest choice. Dark blue bars on white are fine too.</p>
        <p>Most shop scanners use red light. Red, orange and yellow reflect that light, so bars in those colours can disappear for the scanner, even though you can see them clearly. Pale bars are also a problem.</p>
        <p>Don't print light bars on a dark background. If your pack is dark, print the barcode on a white box that also covers the blank space at the sides.</p>` },
    { id: 'size', h2: 'Measure it', html: `
        <p>On a UPC-A or EAN-13 barcode, measure from the first bar to the last. It should be about 31 mm at normal size, and no less than about 25 mm for a product sold in a shop.</p>
        <p>If it came out smaller than you planned, look at the print settings. "Fit to page" can shrink everything on the sheet. Choose Actual size or 100% instead.</p>
        <p>The ${page('barcode-size-guide', 'barcode size guide')} has the sizes for books, cartons and stock labels.</p>` },
    { id: 'height', h2: "Check that the bars haven't been cut short", html: `
        <p>Shop scanners read UPC and EAN barcodes from many directions, but only if the bars are tall enough. Short bars may scan only when the pack is turned the right way.</p>
        <p>If space is tight, make the whole barcode smaller within the limits instead of cutting the height.</p>` },
    { id: 'print-quality', h2: 'Look closely at the print', html: `
        <p>Use your phone's camera to zoom in. The bars should have straight, clean edges, with clear white gaps between them.</p>
        <ul>
          <li><strong>Blurred or jagged bars:</strong> a small image was probably enlarged. Download the SVG, or a larger PNG, and place it again. Don't use a screenshot.</li>
          <li><strong>Stretched:</strong> put the barcode in again and keep its width and height locked together.</li>
          <li><strong>Bars too thick, with the gaps filling in:</strong> on a label printer, lower the darkness setting. Printing more slowly can help too. On a laser printer, choose the highest print quality.</li>
          <li><strong>Faded bars:</strong> turn off toner saving, or replace the ink, toner or ribbon. On a label printer, raise the darkness a little.</li>
          <li><strong>A thin white line in the same place on every label:</strong> clean the printhead. If the line stays, the printhead may need replacing.</li>
        </ul>
        <p>Label printers build each bar from whole dots, so some sizes never print cleanly. The barcode size guide lists the <a href="./barcode-size-guide.html#labels">sizes that suit 203 and 300 dpi printers</a>.</p>` },
    { id: 'surface', h2: 'Look at the surface', html: `
        <p>Try the barcode on plain white paper. If it scans there but not on the pack, the surface or the position is the problem.</p>
        <ul>
          <li><strong>Shiny or metallic:</strong> the scanner's light bounces off it. Use a matt label.</li>
          <li><strong>See-through:</strong> what's inside can show through the gaps. Print a solid white area behind the barcode.</li>
          <li><strong>Brown cardboard:</strong> the contrast is lower than on white. A white label is safer.</li>
          <li><strong>Curved, creased or across a seam:</strong> move it to the flattest part. On a narrow bottle or can, turn the barcode sideways, so the bars look like the rungs of a ladder.</li>
          <li><strong>Under tape or plastic wrap:</strong> glare and wrinkles can hide the bars. Keep the barcode uncovered.</li>
        </ul>` },
    { id: 'scanner-type', h2: 'Check that the scanner can read this type of code', html: `
        <p>A laser scanner reads ordinary barcodes, but not QR codes or Data Matrix. It can't read a barcode on a phone screen either. You need a 2D scanner, also called an imager, for those. Our ${page('barcode-printing-supplies', 'printing and scanning guide')} explains the difference.</p>
        <p>Some scanners arrive with certain code types switched off. One Zebra model, the DS4678, lists Code 39 and ITF as off in its manual. If your scanner reads shop products but not your stock labels or cartons, look in its manual for how to switch that type on.</p>` },
    { id: 'wrong-product', h2: "It scans, but the product doesn't come up", html: `
        <p>Then the print is fine. An ordinary shop barcode holds only a number. The name and price are in the shop's own system.</p>
        <p>Compare the number the scanner shows with the one you meant to use. If it's right, ask the shop to add that number to its system. If it's wrong, make the barcode again with the right number, on our ${page('upc-a-barcode-generator', 'UPC-A')}, ${page('ean-13-barcode-generator', 'EAN-13')}, ${page('itf-14-barcode-generator', 'ITF-14')}, ${page('code-128-barcode-generator', 'Code 128')} or ${page('code-39-barcode-generator', 'Code 39')} page.</p>` },
    { id: 'qr-codes', h2: "If it's a QR code", html: `
        <p>Keep a blank margin as wide as 4 of its small squares on all sides. Make it bigger if it holds a long link, and keep it dark on a light background. A red QR code may work with a phone but fail on a shop scanner.</p>
        <p>If the code scans but opens the wrong page, the print isn't the problem. Check the link inside it. The ${page('qr-code-size-for-print', 'QR code size guide')} has sizes for cards, posters and labels.</p>` },
    { id: 'our-scanner', h2: 'What our Scanner page can tell you', html: `
        <p>You can check the number inside your barcode with our <a href="../barcode-scanner.html">Scanner</a>, from a photo or your camera. It can't tell you whether a shop till will read it. In our own test it still read an EAN-13 with red bars, pale grey bars and very short bars, which can fail on a shop scanner.</p>
        <p>For a large print run, ask your printer or your local GS1 office for a barcode quality check, called verification.</p>` },
    { id: 'before-you-print', h2: 'Before you print the rest', html: `
        <ol>
          <li>Print one copy at the final size, on the real label or pack.</li>
          <li>Scan it several times, turning it between scans.</li>
          <li>Try a second scanner if you can, ideally the kind the shop or warehouse uses.</li>
          <li>Check that the number on the screen matches yours.</li>
        </ol>` },
  ],
  faqs: [
    { q: 'Why does my barcode scan on my phone but not in the shop?', a: 'A phone uses a camera, and many shop scanners use red light. Colours that look clear to a phone can vanish for them. Print black bars on white and check the size.' },
    { q: 'Can I fix a barcode without reprinting the whole pack?', a: 'Often, yes. Print a good copy on a white, matt label and stick it over the old one, so that only one barcode shows. Ask the shop or warehouse first if it has label rules.' },
    { q: 'Can a barcode be too big?', a: 'Yes. A UPC-A or EAN-13 for a shop should be no more than twice the normal size, about 75 mm wide with its margins.' },
    { q: 'Does the number under the bars have to be there?', a: "The scanner reads only the bars. Keep the number anyway, because staff can type it in if the barcode won't scan." },
  ],
};
