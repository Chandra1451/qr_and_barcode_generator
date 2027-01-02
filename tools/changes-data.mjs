// "What changed" page entries (UCM-HS-01): user-visible changes, newest first, in plain language.
// Add an entry at each release that visitors would notice, and list corrections too. Source: 70_delivery/releases.md.
// Links are root-relative (changes.html sits at the site root).
export const CHANGES = [
  { date: '2027-01-02', items: [
    'QR codes now come with the full white border they need, 4 of their own small squares wide. Before, it was narrower. At the same picture width, the code inside is a little smaller than before, so check the size if you replace an older picture. In the studio, "Space around the code" now counts in squares.',
    'The <a href="pages/calendar-event-qr-code-generator.html">calendar event code</a>: notes with more than one line now stay whole. Before, a second line could get lost or break the event, so scan any older event code that has one. If the end is before the start, you now get a message. If you leave the end empty, the event lasts one hour.',
  ] },
  { date: '2027-01-01', items: [
    'The <a href="pages/vcard-qr-code-generator.html">vCard page</a> now has its own QR maker for business cards, with PNG and SVG downloads. A name with a comma in it, such as "Lee, Jr.", is now written the way the vCard standard asks.',
    'The <a href="pages/email-qr-code-generator.html">email</a>, <a href="pages/sms-qr-code-generator.html">SMS</a>, <a href="pages/phone-call-qr-code-generator.html">phone call</a> and <a href="pages/plain-text-qr-code-generator.html">plain text</a> pages have their own QR makers too.',
    'So do the <a href="pages/google-reviews-qr-code-generator.html">Google reviews</a> and <a href="pages/crypto-qr-code-generator.html">crypto</a> pages. A phone number with letters or an extension now gets a message in every phone, SMS and WhatsApp code, instead of turning into a different number.',
  ] },
  { date: '2026-12-31', items: [
    'The <a href="pages/itf-14-barcode-generator.html">ITF-14</a>, <a href="pages/code-39-barcode-generator.html">Code 39</a> and <a href="pages/aztec-code-generator.html">Aztec</a> pages now have their own barcode maker too, with SVG and PNG downloads.',
    'Code 39: "Check it scans" called some correct barcodes different, when the text had / $ % or + right before a letter. That is fixed.',
    'The <a href="pages/code-128-barcode-generator.html">Code 128 page</a> now has its own barcode maker, with SVG and PNG downloads. It also answers how to turn text or a link into a barcode. The page said our tool takes all 128 ASCII characters; it takes the ones you can type and print, so we corrected that.',
    'The <a href="index.html#how-it-works">homepage questions</a> now cover turning a link into a QR code, and QR codes with a transparent background.',
    'Studio: the link to each guide now looks like a small booklet and says that it opens in a new tab.',
    'Making many codes at once: for GS1 Data Matrix, the numbers tab now starts with a working GS1 example. Before, it started with "SKU-", which this code can\'t hold.',
  ] },
  { date: '2026-12-30', items: [
    'Making many codes at once: ITF-14, EAN-13 and UPC-A now ask for your starting digits, fill in the running number and work out the last digit. Before, every code type started with "SKU-", which these can\'t hold.',
    'Menu: a search box finds a tool or guide by name or by a related word, such as "book" for ISBN.',
    'Studio: a button under the code type opens the guide for that code in a new tab.',
    'New: <a href="pages/gs1-data-matrix-generator.html">GS1 Data Matrix</a>, for packs that need the GTIN, expiry date, batch and serial number in one code. The <a href="index.html?symbology=gs1-data-matrix">studio</a> takes other GS1 numbers too, and can make a list of codes at once.',
    'Scanner: "Create a copy in Studio" now keeps a GS1 Data Matrix as GS1. Before, the copy was a plain code without the GS1 marker. The button is no longer shown for GS1 codes the studio can\'t make, such as GS1-128.',
    'Studio: a row of basic colours under every colour picker, dark ones for the code and light ones for the background. For barcodes, the ready-made Dark red set is now Dark teal, because checkout scanners use red light and can\'t see red bars.',
    'ISBN with a price: the scanner now reads the small price barcode and shows the price. The gap between the two barcodes prints at 9 bar widths instead of 12, and you can set it from 7 to 12 in the <a href="index.html?symbology=isbn">studio</a>.',
    'Barcodes: "Show size" above the <a href="index.html?symbology=ean-13">studio</a> preview draws measuring lines and lists the printed size of the bars, the bars with their numbers and the whole image, in mm and inches. Use it to check a printout with a ruler. The barcode pages have it too, under the preview.',
    'Code 128, Code 39 and ITF-14: you can set how big the text under the bars prints. The number under an ITF-14 frame now sits a little lower, because the GS1 rules ask for a gap of at least 1.02 mm. It was about 0.5 mm.',
    'ISBN barcodes: choose US or Canadian dollars and type the price on the cover. The <a href="pages/isbn-book-barcode-generator.html">ISBN page</a> and the studio work out the 5-digit price code for you.',
    'Barcodes: the numbers now take the colour of the bars. Before, they stayed black and could not be seen on a black background. In the studio you can also give the numbers their own colour.',
    'The studio warns you next to the colour settings when a light code sits on a dark background, and can switch it to black on white. The <a href="pages/how-to-get-a-barcode-for-your-product.html">product barcode guide</a> says what to do on dark packaging.',
    'The <a href="pages/data-matrix-generator.html#size-chart">Data Matrix page</a> has a size chart: how much each square size holds, and how wide it prints.',
    'New short sections: <a href="pages/crypto-qr-code-generator.html#solana-qr-code">making a Solana QR code</a>, <a href="pages/isbn-book-barcode-generator.html#isbn-barcode-with-price">an ISBN barcode with a price</a> and <a href="pages/shopify-barcode-generator.html#price-tags">price tags for Shopify products</a>. The <a href="pages/barcode-for-products-in-india.html#amazon-in">India guide</a> says more clearly which number Amazon India asks for.',
  ] },
  { date: '2026-12-29', items: [
    'New guide: <a href="pages/static-vs-dynamic-qr-codes.html">static and dynamic QR codes</a>. It covers whether codes expire, whether you can change a printed one, and how to tell which kind you have.',
    'The <a href="index.html#how-it-works">homepage questions</a> now cover customizing a QR code, and why many scanners can\'t read white-on-black codes.',
  ] },
  { date: '2026-12-28', items: [
    'Data Matrix: six rectangular sizes, from 8 × 18 to 16 × 48, in the <a href="index.html?symbology=data-matrix">studio</a>. The <a href="pages/data-matrix-generator.html">Data Matrix page</a> says how much each one holds.',
    'Label maker: labels keep their shape on multi-label sheets. Before, the label sizes for rolls came out stretched. Long text now gets smaller or takes a second line instead of running off the label, and you are told if it had to be cut short.',
    'Scanner: "Switch camera" changes between the back and front camera on phones, and says so if the other one cannot be opened. On computers with two or more cameras you can pick one by name.',
    'Scan several counts a code held in view once, even if the page freezes for a moment.',
  ] },
  { date: '2026-12-27', items: [
    'Scanner: compare each scan with a code you expect, see GS1 codes split into parts such as batch and expiry date, and turn on a sound or vibration for each scan. Both start switched off.',
    'Label maker: "Preview sheet" shows the first page of the label sheet before you download it. An Amazon label without a product name now gets a warning, and the line stays blank.',
    'Download buttons wait until the code is ready. If part of the studio does not load, it tries again by itself, then offers to reload the page. Before, the buttons could do nothing on a slow connection.',
    'Simpler words in the studio. For example, "Dot Geometry Style" is now "Dot shape" and "Quiet Zone Padding" is now "Space around the code". The settings themselves work as before.',
    'The studio can bring back the colours and style you used last time, with the "Use my last look" button. "Start again" returns everything to the starting look and keeps what you typed. The <a href="privacy-policy.html">privacy policy</a> says what is remembered on your device.',
    'On phones, a small preview stays on screen while you change colours and settings in the <a href="index.html">studio</a>. On laptops, the download buttons are always in view.',
    'Ready-made colour sets for QR codes: black, navy, dark green and dark red.',
    'Studio sliders have minus and plus buttons, and you can type the exact value. Colours can be pasted as a code, such as #1e3a8a or rgb(30, 58, 138).',
    'A PDF sheet of 35 labels, each with its own code, is ready in about 2 seconds on our test laptop. It took 9 seconds for barcodes and 18 for QR codes.',
    'Fix: an <a href="pages/isbn-book-barcode-generator.html">ISBN</a> typed without its last digit, or with spaces, now makes a barcode. It used to show a wrong error message.',
    'Fix: text that is too long for a code now gets a plain message. Before, some tools showed a technical error or told you to check your connection.',
  ] },
  { date: '2026-12-26', items: ['The homepage loads with 13 requests instead of 38.'] },
  { date: '2026-12-23', items: ['Five barcode pages load with 15 requests instead of 34, after a visitor was refused some files on the Data Matrix page.'] },
  { date: '2026-12-16', items: [
    'The <a href="pages/bulk-barcode-generator-excel.html">bulk tool</a> can open a CSV file, such as a Shopify product export, and lets you choose which column to use. Empty cells are skipped and counted.',
    'New guide: <a href="pages/barcode-printing-supplies.html">What to print and scan barcodes with</a>, on label sheets, thermal label sizes and scanners, with Amazon\'s FNSKU label rules. Barcode pages now have a short Printing these? box after Before you print, in place of the line at the bottom; its Amazon links say they go to the US store.',
    'More links between related pages: the <a href="pages/code-128-barcode-generator.html">Code 128</a> page now says when Data Matrix or PDF417 fits better, the <a href="pages/bulk-barcode-generator-excel.html">bulk page</a> names them as batch options, the product barcode guides link to the matching sections of the <a href="symbology-docs.html">format reference</a>, and the vCard, email and UPI pages point to the calendar and crypto QR pages.',
    'Page headings are now in a cleaner order for screen readers: footer and contact page headings and two headings in the <a href="pages/do-i-need-a-barcode-to-sell-on-amazon.html">Amazon guide</a> changed level. Nothing looks different.',
  ] },
  { date: '2026-12-13', items: [
    'Seven more pages now show when their sources were last checked, after we read the ISO standard pages and WhatsApp\'s click-to-chat help in a browser: <a href="pages/code-128-barcode-generator.html">Code 128</a>, <a href="pages/data-matrix-generator.html">Data Matrix</a>, <a href="pages/aztec-code-generator.html">Aztec</a>, <a href="pages/pdf417-barcode-generator.html">PDF417</a>, <a href="pages/wifi-qr-code-generator.html">Wi-Fi QR</a>, <a href="pages/plain-text-qr-code-generator.html">plain text QR</a> and <a href="pages/whatsapp-qr-code-generator.html">WhatsApp QR</a>.',
    'Checked the further-reading links on 19 tool pages against what each page says. Twelve more pages now show when their sources were last checked: <a href="pages/ean-13-barcode-generator.html">EAN-13</a>, <a href="pages/vcard-qr-code-generator.html">vCard</a>, <a href="pages/crypto-qr-code-generator.html">crypto</a>, <a href="pages/email-qr-code-generator.html">email</a>, <a href="pages/sms-qr-code-generator.html">SMS</a>, <a href="pages/phone-call-qr-code-generator.html">phone call</a>, <a href="pages/calendar-event-qr-code-generator.html">calendar event</a>, <a href="pages/google-maps-location-qr-code-generator.html">Google Maps</a>, <a href="pages/google-reviews-qr-code-generator.html">Google reviews</a>, <a href="pages/avery-5160-barcode-generator.html">Avery 5160</a>, <a href="pages/code-39-barcode-generator.html">Code 39</a> and <a href="pages/bulk-barcode-generator-excel.html">bulk</a>.',
    'Corrections to link descriptions: Bitcoin BIP 21 is now marked as replaced by BIP 321; the mailto and CSV specifications are no longer called formal standards; the Code 39 page no longer says AIM wrote the original Code 39 specification, which AIM\'s own pages do not say. Two links that had moved now point to their new addresses.',
    'Removed two links whose descriptions did not match the page: the Wi-Fi Alliance home page on the <a href="pages/wifi-qr-code-generator.html">Wi-Fi QR page</a> and the GS1 home page on the bulk page.',
  ] },
  { date: '2026-12-12', items: [
    'The <a href="pages/upc-a-barcode-generator.html">UPC-A</a> and <a href="pages/itf-14-barcode-generator.html">ITF-14</a> pages now show when their sources were last checked. The ITF-14 page no longer links to a GS1 page that has been removed; GS1 UK\'s ITF-14 size guide and the ISO standard are still listed.',
    'Removed two more links to GS1 pages that no longer exist, from the <a href="pages/code-128-barcode-generator.html">Code 128</a> and <a href="pages/data-matrix-generator.html">Data Matrix</a> pages.',
  ] },
  { date: '2026-12-11', items: [
    'Fix on the <a href="barcode-scanner.html">scanner</a>: switching "Scan several" on or off could show a code the camera read just before the switch. A picture read in one mode is now never handled in the other.',
    'The <a href="pages/isbn-book-barcode-generator.html">ISBN page</a> now shows when its sources were last checked. Its links to the International ISBN Agency and to Bowker (the U.S. ISBN Agency) describe them in their own words. On the <a href="pages/itf-14-barcode-generator.html">ITF-14 page</a>, the Wikipedia link now goes straight to the "Interleaved 2 of 5" article, which covers ITF-14.',
    'The label maker has five more <a href="pages/amazon-fba-fnsku-barcode-generator.html">Amazon FNSKU</a> layouts, for A4 sheets of 21, 24, 27, 40 and 44 labels, the A4 sizes Seller Central prints. The 40-per-sheet layout has no margins, so print a test sheet first. The sheet button is now called "Label Sheet (PDF)".',
    'The label maker no longer names thermal printer brands we have not tested, and its "Zero margin clipping" line is replaced by advice to print a test sheet first.',
    'The <a href="pages/amazon-fba-fnsku-barcode-generator.html">Amazon FNSKU page</a> has a step-by-step guide: the label sizes Amazon allows (1 × 2 in to 2 × 3 in), the sheets Seller Central prints, white space, printer type and scaling, and how box and pallet labels differ. Sources include Amazon\'s India, UK and shipping-label help pages.',
    'The <a href="pages/upc-vs-ean-13-barcode.html">UPC vs EAN-13 guide</a> now notes that Walmart Fulfillment Services does not accept EAN on item labels, with links to Walmart\'s pages.',
    'Corrections on the <a href="pages/shopify-barcode-generator.html">Shopify page</a>: it said Google Shopping generally asks for GS1-issued numbers. Google asks for a GTIN only when your product already has one. Amazon and Walmart do ask for GTINs for most products, with exemptions in some cases. Sources for Shopify\'s CSV export and Walmart\'s rules are now listed. The page also notes that on the 2.25 × 1.25 inch price tag the barcode is a little under the 1 inch height Shopify suggests, so test-scan a printed tag or use taller labels.',
    'Corrections on the <a href="pages/upi-qr-code-generator.html">UPI QR page</a>: one source link had stopped working and one pointed to the Reserve Bank of India home page rather than a guideline. Both are replaced by NPCI\'s current UPI page. The "at least about 4 cm" size advice had no source and is now "print it large enough and test it with your phone".',
    'The Shopify, UPI QR and <a href="pages/amazon-fba-fnsku-barcode-generator.html">Amazon FNSKU</a> pages now show when their sources were last checked.',
    'The <a href="barcode-scanner.html">scanner</a> on phones: "Use camera" comes first, a frame shows where to hold the code, and when a code is read the picture holds still with a green frame before the result. Light, zoom and camera-switch buttons appear when your camera offers them, and "Scan another" starts the camera again.',
    'Scanned EAN-13, EAN-8, UPC-A, ISBN and ITF-14 codes now say that their check digit is correct, with a link to the <a href="pages/check-digit-calculator.html">check digit calculator</a>.',
    'Correction: since 11 October, UPC-A barcodes had a ">" mark printed over the check digit (the last digit, right of the bars). The mark is gone; the bars themselves were not affected.',
    'The <a href="pages/bulk-barcode-generator-excel.html">bulk page</a> now asks first: "Make QR codes in bulk" or "Make barcodes in bulk". The batch window says which code type it will make.',
    'The <a href="pages/avery-5160-barcode-generator.html">Avery 5160 page</a> shows a real QR label made with the label maker, and a button that opens a QR label sheet.',
    'The <a href="pages/data-matrix-generator.html">Data Matrix page</a> explains how a Data Matrix code differs from a QR code.',
    '"Check it scans": in the studio and on the tool pages that make codes, one button reads your code back in your browser and says whether it matches what you entered. It does not replace a test print: printers and phone cameras differ.',
    'The <a href="barcode-scanner.html">scanner</a> can scan several codes in a row: turn on "Scan several" in the camera view and each new code is added to a list, which you can copy or download as a CSV file. The list is kept only while the page is open.',
  ] },
  { date: '2026-11-29', items: [
    'Corrections: the studio now names the right standard for each format (Code 39, ITF-14, Data Matrix, Aztec and PDF417 showed Code 128\'s), and format cards no longer label Code 39 and Code 128 as GS1 formats.',
    'Format descriptions now say what each format holds, without claims we could not check.',
    'The contrast readout shows the colour-contrast ratio (high, medium or low) instead of a "Grade", which looked like a print-quality test.',
    'Plainer names across the site: Dark and Light theme buttons, Red, Blue, Amber and Green accents, Scan line, Label maker.',
    'A calmer look: code-style lettering only for values you type and numbers, lighter shadows, and corner marks around the code preview.',
    'Popular presets: clearer names, an icon for each kind and a marked selection. "Bulk Excel" now opens the bulk tool and "Avery 5160 sheet" opens the label-sheet maker.',
    'On phones the header is one row; the Light/Dark switch, accent colours and "Open the studio" are in the menu, with larger buttons.',
    'The <a href="pages/upc-a-barcode-generator.html">UPC-A</a> and <a href="pages/isbn-book-barcode-generator.html">ISBN</a> pages now make the barcode right on the page, with SVG and PNG downloads, like the EAN-13 page.',
    'The <a href="pages/google-maps-location-qr-code-generator.html">Google Maps</a>, <a href="pages/wifi-qr-code-generator.html">Wi-Fi</a> and <a href="pages/whatsapp-qr-code-generator.html">WhatsApp</a> QR pages now make the code on the page and show exactly what is inside it.',
    'The <a href="pages/pdf417-barcode-generator.html">PDF417</a> and <a href="pages/data-matrix-generator.html">Data Matrix</a> pages now make the code on the page from your text, with SVG and PNG downloads.',
    'The <a href="pages/upc-vs-ean-13-barcode.html">UPC vs EAN-13 guide</a> has a converter: enter a UPC-A or EAN-13 and see both forms.',
    'The studio now starts near the top of the homepage. On phones the code preview comes right after what you type, before the styling options.',
    'Download PNG and Download SVG are now two equal buttons. On phones and tablets the styling options start folded; one tap opens them.',
    'Updated the site mark, browser favicons, app icons and link-preview card across all pages.',
    'On iPhones and iPads, tapping a button no longer highlights its text, and the header has the same blurred background as on other browsers.',
    'Dark theme: the area around the code preview and the scrollbars are now dark, so only the code itself is bright. The code keeps the colours you chose.',
    'Pages open straight in your chosen theme, without a brief white or dark flash while loading.',
    'The name is now written Universal Code Maker. The address stays universalcodemaker.com.',
    'Small fixes: the Recents list keeps its clear button on the same line; the first sample code points to this site with black corner eyes; the Scan line button is quieter; the formats page starts in plain words.',
    'Calmer pages: text pages no longer sit in heavy boxes, the studio has fewer decorative icons, colour presets have plain names (Black, Navy, Dark green, Dark red, White on black), and a new gradient starts from black to navy.',
    'A new link-preview image (the picture shown when someone shares a link to this site) with the name Universal Code Maker.',
    'Tool pages are shorter and plainer: no repeated "Why use" boxes; each page has "Is this the right format?" and one "Before you print" section with its cautions and official sources.',
    'The <a href="pages/pdf417-barcode-generator.html">PDF417 page</a> has a short guide: how to make, print and test a PDF417 label, with sources.',
    'The <a href="pages/isbn-book-barcode-generator.html">ISBN page</a> has a guide (one ISBN per format, size, position, colours, the price add-on), the ISBN line above the barcode is now about 9 point at full size, and the tool says when hyphens are needed to print that line.',
    'The <a href="pages/data-matrix-generator.html">Data Matrix page</a> has a short guide: how big it prints, margins, scanners and keeping a series the same size.',
    'The <a href="pages/code-128-barcode-generator.html">Code 128 page</a> has a guide for label printers: bar widths in whole printer dots, quiet zone, height and length.',
    'The <a href="pages/itf-14-barcode-generator.html">ITF-14 page</a> has a guide for cartons: bar width for corrugated board, bar height and bearer bars, with GS1 sources.',
    'The <a href="pages/ean-13-barcode-generator.html#what-the-13-digits-mean">EAN-13 page</a> now explains what the 13 digits mean, from GS1\'s own standard.',
  ] },
  { date: '2026-11-28', items: [
    'The <a href="pages/data-matrix-generator.html">Data Matrix page</a> now explains fixed sizes; the <a href="pages/pdf417-barcode-generator.html">PDF417 page</a> lists EPS downloads.',
    'The About page now explains how we check things and what we won\'t do. This page started.',
    'The studio now says when it is still loading a code engine. If one doesn\'t load, it says so and offers Try again instead of waiting with no message.',
  ] },
  { date: '2026-11-23', items: [
    'New <a href="pages/check-digit-calculator.html">check digit calculator</a> for EAN-13, UPC-A, GTIN-14 and ISBN-13, for one number or a list.',
    'New guide: <a href="pages/barcode-for-products-in-india.html">how to get a barcode for products in India</a>.',
    'A menu on every page with all tools and guides.',
    'Every guide now lists its sources and shows when its facts were last checked.',
    'Data Matrix: choose a fixed symbol size. The quiet-zone setting for Data Matrix and Aztec now counts whole modules.',
    'Corrections: Amazon\'s barcode rules re-read and wording fixed in the Amazon, product and UPC vs EAN-13 guides; GS1 fees re-checked; an example number with one digit too many fixed; the barcode formats page checked against the code.',
    'The page-not-found screen now works at any address.',
  ] },
  { date: '2026-11-22', items: [
    'A simpler <a href="pages/upi-qr-code-generator.html">UPI QR tool</a> for shops, with a printable counter poster (English and Hindi).',
    '"What\'s inside this code" shows the exact text inside every QR code you make.',
    'The scanner shows UPI payment details in plain words.',
    'A homepage card for shops in India.',
  ] },
  { date: '2026-11-20', items: ['Homepage and scanner wording checked against what the tools actually do.'] },
  { date: '2026-11-16', items: ['Page text rewritten in plain language; claims we couldn\'t back up were removed.'] },
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const longDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

export function changesListHtml() {
  return CHANGES.map((e) => `
      <section class="doc-section changes-entry">
        <h2><time datetime="${e.date}">${longDate(e.date)}</time></h2>
        <ul>${e.items.map((i) => `
          <li>${i}</li>`).join('')}
        </ul>
      </section>`).join('');
}

/** The footer date on every page: the newest entry above, so it moves only when visitors get a change. */
export function footerUpdatedHtml(changesHref) {
  return ` <a class="footer-updated" href="${changesHref}">Site last updated ${longDate(CHANGES[0].date)}</a>`;
}
