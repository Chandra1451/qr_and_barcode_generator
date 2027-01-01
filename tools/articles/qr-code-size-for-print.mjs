// Guide: printed QR code sizes (UCM-GUIDES-01). Text approved by the owner 2027-01-02.
// Facts: projects/universalcodemaker/80_growth/sources/qr-code-size-guide.md
// 54-guides-page.spec.mjs works the tables out again and counts the squares of real codes.
import { GS1, page, table, PHONE_TABLES } from './guide-parts.mjs';

const CHECKED = '2027-01-01';
const DENSO = 'https://www.qrcode.com/en';

export default {
  slug: 'qr-code-size-for-print',
  name: 'QR code size guide',
  badge: 'Printing guide',
  queryParam: 'symbology=qr-code',
  metaTitle: 'QR Code Size for Print: Minimum Size in mm, cm and Inches',
  metaDescription: 'How big to print a QR code on a business card, flyer, poster or label: widths by link length and scanning distance, the blank margin, and how to test it.',
  datePublished: '2027-01-02',
  dateModified: '2027-01-02',
  h1: 'What size should a QR code be for print?',
  lead: 'For something people hold in their hand, such as a business card, flyer or package, start at 2 cm (0.8 in) wide. Make it bigger if the link is long or people will scan from further away. Leave blank space around it, and test a printed copy before you print the rest.',
  sources: [
    { name: 'DENSO WAVE: QR code versions, squares and how much they hold', url: `${DENSO}/about/version.html`, checked: CHECKED },
    { name: 'DENSO WAVE: the blank margin', url: `${DENSO}/howto/code.html`, checked: CHECKED },
    { name: 'DENSO WAVE: square size and printer dots', url: `${DENSO}/howto/cell.html`, checked: CHECKED },
    { name: 'GS1 General Specifications, release 26.0 (January 2026): QR codes on retail products', url: GS1, checked: CHECKED },
  ],
  styles: PHONE_TABLES,
  relatedSlugs: ['vcard-qr-code-generator', 'wifi-qr-code-generator', 'google-reviews-qr-code-generator', 'barcode-size-guide', 'static-vs-dynamic-qr-codes', 'barcode-printing-supplies'],
  ctas: [
    { href: '../index.html?symbology=qr-code', label: 'Make a QR code' },
    { href: '../barcode-scanner.html', label: 'Scan a QR code to test it' },
  ],
  sections: [
    { id: 'no-official-minimum', h2: 'Is there a minimum size?', html: `
        <p>There is no official minimum size for a QR code that people scan with a phone. What matters is the size of the small squares inside it, how far away the phone is, and how well it prints.</p>` },
    { id: 'link-length', h2: 'Shorter links can be printed smaller', html: `
        <p>The more a QR code holds, the more squares it needs. At the same printed width, each square gets smaller and harder for a camera to see. The smallest QR code has 21 squares on each side, and each step up adds 4.</p>${table('QR code width by link length', ['Link length, up to', 'Squares on each side', 'Smallest width', 'Better width'], [
    ['14 characters', '21', '8.3 mm', '10.4 mm'],
    ['26 characters', '25', '9.9 mm', '12.4 mm'],
    ['42 characters', '29', '11.5 mm', '14.4 mm'],
    ['62 characters', '33', '13.1 mm', '16.3 mm'],
    ['84 characters', '37', '14.7 mm', '18.3 mm'],
    ['106 characters', '41', '16.2 mm', '20.3 mm'],
  ])}
        <p>The widths are for the code alone, without the blank space around it. They use the smallest (0.396 mm) and target (0.495 mm) square sizes that GS1 sets for QR codes on retail products. GS1's rules don't cover flyers or business cards, but the sizes are a useful guide when space is tight. The link lengths are for our normal setting, error correction M.</p>
        <p>If your code has to be small, shorten the link first. Removing tracking text from the end of a link often helps.</p>` },
    { id: 'distance', h2: 'How far away will people scan it?', html: `
        <p>A common rule of thumb is to divide the scanning distance by 10. It isn't part of any QR code standard, and phones differ, so use it as a starting point.</p>${table('QR code width by scanning distance', ['Where it goes', 'Scanning distance', 'Starting width'], [
    ['Business card or package', '20 cm', '2 cm'],
    ['Menu or table sign', '30 cm', '3 cm'],
    ['Poster on a wall', '1 m', '10 cm'],
    ['Shop window', '2 m', '20 cm'],
    ['Large sign', '5 m', '50 cm'],
  ])}
        <p>For a long link, go wider than the table says.</p>` },
    { id: 'margin', h2: 'Leave blank space around the code', html: `
        <p>A QR code needs a blank margin as wide as 4 of its small squares, on all four sides. Keep text, pictures, borders and the edge of the paper out of it.</p>
        <p>As an easy rule, leave a fifth of the code's width on each side. For a 2 cm code, that is 4 mm. This is enough for every size in the link length table above.</p>
        <p>Our downloads include a narrow white border that is usually less than 4 squares. Place the code on a plain white area, or raise "Space around the code" in the studio, so the full margin is there.</p>` },
    { id: 'files', h2: 'Which file to use', html: `
        <ul>
          <li><strong>SVG</strong> stays sharp at any size. Use it for posters and signs, and when you send the code to a print shop.</li>
          <li><strong>PNG</strong> at the normal size prints at about 5 cm wide at 300 dots per inch. The 4× PNG prints at about 10 cm. Use SVG for anything bigger.</li>
        </ul>
        <p>When you resize the code, keep it square. Don't stretch it to fill a space.</p>` },
    { id: 'label-printers', h2: 'Printing on a label printer', html: `
        <p>Label printers build each square from whole dots. DENSO WAVE, the company that invented the QR code, recommends at least 4 dots for each square.</p>${table('Smallest QR codes for label printers', ['Printer', 'Smallest square', 'Code with 25 squares', 'Code with 33 squares'], [
    ['200 dpi', '0.5 mm', '12.5 mm', '16.5 mm'],
    ['300 dpi', '0.33 mm', '8.3 mm', '10.9 mm'],
  ])}
        <p>The 300 dpi sizes are what the printer can manage. For phones, use the larger widths from the link length table.</p>` },
    { id: 'test', h2: 'Test it before you print the rest', html: `
        <ol>
          <li>Print one copy at the final size, on the same paper or label.</li>
          <li>Measure the code with a ruler. Some print settings shrink the page to fit.</li>
          <li>Scan it with more than one phone, from where people will stand or sit.</li>
          <li>Check that it opens the right page.</li>
        </ol>
        <p>If it doesn't scan, make it bigger, shorten the link, or add more blank space around it.</p>
        <p>Printing a UPC, EAN-13 or carton barcode instead? See the ${page('barcode-size-guide', 'barcode size guide')}.</p>` },
  ],
  faqs: [
    { q: 'Can a QR code be 1 cm wide?', a: 'It can work with a very short link and good printing, scanned up close. At 1 cm, a code with 21 squares has squares of about 0.48 mm. With 33 squares they are only about 0.3 mm, which is smaller than GS1 allows on retail products.' },
    { q: 'What size is best for a business card?', a: 'Start at 2 cm wide, plus 4 mm of blank space on each side. A contact code holds much more text than a link, so it needs more squares. Make it bigger, or use a link to your contact page.' },
    { q: 'Does a logo or colour change the size I need?', a: 'A logo covers part of the code, so print it larger and test it. Keep the code dark on a light background.' },
    { q: 'Is there a maximum size?', a: "Not for a code people scan with a phone. The whole code and its margin must fit in the camera's view from where people stand." },
  ],
};
