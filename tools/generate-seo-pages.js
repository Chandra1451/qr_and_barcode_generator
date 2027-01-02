/**
 * Programmatic SEO Landing Page Generator
 * Universal QR, Barcode & Code Generator Suite
 * 
 * Generates 18+ high-intent, keyword-targeted landing pages with:
 * - Direct deep-links to pre-configured generator in index.html
 * - Full WebApplication, FAQPage, and BreadcrumbList JSON-LD schemas
 * - Comprehensive technical specifications and industry guidelines
 * - Accessible FAQ accordions
 * - Generates root sitemap.xml
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { barcodeOnpageHtml, barcodeOnpageCssLink, BARCODE_ONPAGE } from './barcode-onpage-template.mjs';
import { qrOnpageHtml, qrOnpageCssLink, QR_ONPAGE } from './qr-onpage-template.mjs';
import { upiOnpageHtml } from './upi-onpage-template.mjs';
import { checkDigitOnpageHtml } from './check-digit-onpage-template.mjs';
import { upcEanConverterHtml, upcEanConverterCssLink } from './upc-ean-converter-template.mjs';
import checkDigitArticle from './articles/check-digit-calculator.mjs';
import staticDynamicArticle from './articles/static-vs-dynamic-qr-codes.mjs';
import { siteNavHeadHtml, siteNavButtonHtml, siteNavDialogHtml, footerGuidesColumnHtml } from './site-nav.mjs';
import { syncRootPagesSiteNav } from './sync-site-nav.mjs';
import { PAGE_SUPPLIES, GUIDE_SECTIONS, STORE, DISCLOSURE, SUPPLIES, supplyLinkHtml, joinAnd } from '../js/core/supplies-data.js';
const SUPPLY_STORE_NAME = STORE.name;
const supplyLinksFor = (ids) => joinAnd(ids.map(supplyLinkHtml));
import { syncChangesPage, syncFooterDate } from './sync-changes.mjs';
import { footerUpdatedHtml } from './changes-data.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SITE_URL = 'https://universalcodemaker.com';
// Cache-busting version for shared CSS (served with a 1-year immutable cache).
// Keep in sync with the ?v= used on the root pages; bump whenever the CSS changes.
const ASSET_VERSION = '3.13';
const PAGES_DIR = path.join(__dirname, '..', 'pages');

// GS1 fees shown in the guides. Change a price only here, with its new check date in the guides' text.
// Sources and check dates: projects/universalcodemaker/80_growth/sources/.
const GS1_FEES = {
  usSingle: '$30', // GS1 US, one GTIN, no yearly fee
  usPrefix: '$250', // GS1 US, company prefix for 10 products
  usPrefixYear: '$50', // GS1 US, yearly renewal of that prefix
  indiaFirstYear: '₹50,200', // GS1 India, 100 barcodes, first year
  indiaRefundCap: '₹50,650', // MSME scheme, most that is refunded
};

/** The GS1 US and GS1 UK rows of the fee tables in two guides. */
const GS1_FEE_ROWS_US_UK = `              <tr>
                <th scope="row"><strong><a href="https://www.gs1us.org/upcs-barcodes-prefixes/get-a-barcode" target="_blank" rel="noopener noreferrer">GS1 US</a>: Single GTIN-12</strong></th>
                <td>USD ${GS1_FEES.usSingle}</td>
                <td><strong>$0 (No renewal fee)</strong></td>
                <td>A few products sold in the US or on Amazon</td>
              </tr>
              <tr>
                <th scope="row"><strong><a href="https://www.gs1us.org/upcs-barcodes-prefixes/get-a-barcode" target="_blank" rel="noopener noreferrer">GS1 US</a>: Company Prefix (10 items)</strong></th>
                <td>USD ${GS1_FEES.usPrefix}</td>
                <td>USD ${GS1_FEES.usPrefixYear} / year</td>
                <td>Growing businesses planning larger catalogues under their own brand prefix</td>
              </tr>
              <tr>
                <th scope="row"><strong><a href="https://www.gs1uk.org/" target="_blank" rel="noopener noreferrer">GS1 UK</a>: Membership</strong></th>
                <td>£50 + VAT (10 barcodes)</td>
                <td>£50 + VAT / year</td>
                <td>UK sellers with turnover up to £99,999; 100 barcodes £100 and 1,000 barcodes £130 a year + VAT (GS1 UK, checked 23 Nov 2026)</td>
              </tr>`;

if (!fs.existsSync(PAGES_DIR)) {
  fs.mkdirSync(PAGES_DIR, { recursive: true });
}


// Scoped content for the approved EAN/UPC identifier pages. Other page chrome stays byte-identical.
function hasEanWorkflow(slug) {
  return ['ean-13-barcode-generator', 'how-to-get-a-barcode-for-your-product', 'upc-vs-ean-13-barcode'].includes(slug);
}

function identifierNoticeHtml(showGuideLink = true) {
  return `<aside class="identifier-notice" aria-label="Product identifier notice"><strong>Product identifier notice</strong><p>Use the number assigned to your product. Universal Code Maker creates the barcode image; obtain the identifier from the appropriate issuer and check your retailer's requirements.${showGuideLink ? ' <a href="./how-to-get-a-barcode-for-your-product.html">How to get a barcode for your product</a> explains the steps.' : ''}</p></aside>`;
}

function eanWorkflowStyles(slug) {
  if (!hasEanWorkflow(slug)) return '';
  return `<style>
    .identifier-notice,.ean-workflow,.ean-diagram { background:var(--surface); color:var(--text-primary); border:2px solid var(--border); border-radius:var(--radius-sm); padding:clamp(1rem,3vw,1.75rem); margin:1.5rem 0; text-align:left; min-width:0; }
    .identifier-notice p { margin:.5rem 0 0; color:var(--text-secondary); line-height:1.65; }
    .ean-workflow h2 { font-size:clamp(1.3rem,3vw,1.65rem); margin:0 0 1rem; }
    .ean-workflow h3 { font-size:1.1rem; margin:1.5rem 0 .75rem; }
    .benefit-card-header h3 { font-family:var(--font-heading); font-size:1.05rem; font-weight:700; margin:0; color:var(--text-primary); }
    .ean-workflow p,.ean-workflow li { color:var(--text-secondary); line-height:1.7; }
    .ean-workflow ol { padding-left:1.4rem; }
    .ean-workflow li+li { margin-top:.75rem; }
    .ean-workflow a,.identifier-notice a,.ean-diagram a { color:var(--accent); text-decoration:underline; text-underline-offset:.15em; }
    .ean-data-table { border-collapse:collapse; width:100%; margin:1rem 0; font-size:1rem; }
    .ean-data-table th,.ean-data-table td { text-align:left; vertical-align:top; border-bottom:1px solid var(--border); padding:.8rem; overflow-wrap:anywhere; line-height:1.6; }
    .ean-data-table th { color:var(--text-primary); }
    .ean-data-table td { color:var(--text-secondary); }
    .ean-data-table code { overflow-wrap:anywhere; }
    .ean-diagram { margin:1.25rem 0; }
    .ean-diagram-art { display:block; width:100%; max-width:560px; height:auto; margin:auto; color:var(--text-primary); }
    .ean-diagram-legend { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.75rem 1.25rem; margin:1rem 0; padding:0; list-style:none; font-size:1rem; line-height:1.6; }
    .ean-diagram figcaption { font-size:1rem; line-height:1.65; color:var(--text-secondary); }
    .ean-diagram .diagram-source { margin-top:.7rem; }
    @media(max-width:600px) {
      .ean-diagram-legend { grid-template-columns:1fr; }
      .ean-data-table th,.ean-data-table td { padding:.65rem .35rem; }
      .ean-data-table th:first-child,.ean-data-table td:first-child { width:36%; }
    }${slug === 'upc-vs-ean-13-barcode' ? '\n    .ean-diagram-art.diagram-wide { max-width:820px; }\n    .ean-callout { background:var(--surface-alt); border-left:4px solid var(--optic-blue); padding:1rem 1.25rem; border-radius:0 var(--radius-sm) var(--radius-sm) 0; margin:1rem 0; }' : ''}
  </style>`;
}

function eanDiagramHtml(id) {
  return `<figure class="ean-diagram">
    <svg class="ean-diagram-art" viewBox="0 0 500 290" role="img" aria-labelledby="${id}-title ${id}-desc">
      <title id="${id}-title">EAN-13 quiet zones, bar height and check digit</title>
      <desc id="${id}-desc">Schematic only. Numbered areas correspond to the readable legend below. The bars are illustrative, not a scannable barcode.</desc>
      <defs><pattern id="${id}-bars" width="28" height="150" patternUnits="userSpaceOnUse"><rect width="4" height="150" fill="currentColor"/><rect x="8" width="8" height="150" fill="currentColor"/><rect x="20" width="4" height="150" fill="currentColor"/></pattern></defs>
      <rect x="24" y="46" width="44" height="150" fill="var(--accent)" opacity=".18"/>
      <rect x="68" y="46" width="380" height="150" fill="url(#${id}-bars)"/>
      <rect x="448" y="46" width="28" height="150" fill="var(--accent)" opacity=".18"/>
      <path d="M488 46h8m-4 0v150m-4 0h8" fill="none" stroke="currentColor" stroke-width="2"/>
      <g fill="currentColor" font-family="monospace" font-size="40" text-anchor="middle"><text x="46" y="34">1</text><text x="462" y="34">2</text><text x="486" y="236">3</text></g>
      <text x="66" y="236" font-family="monospace" font-size="32" fill="currentColor">5 901234 12345</text>
      <rect x="421" y="205" width="32" height="38" rx="3" fill="var(--accent)" opacity=".18"/><text x="427" y="236" font-family="monospace" font-size="32" fill="currentColor">7</text>
      <text x="435" y="280" font-family="monospace" font-size="36" text-anchor="middle" fill="currentColor">4</text>
    </svg>
    <ol class="ean-diagram-legend">
      <li><strong>1. Left quiet zone:</strong> at least 11 times the narrowest bar width (X), or 3.63 mm at X = 0.330 mm.</li>
      <li><strong>2. Right quiet zone:</strong> at least 7X, or 2.31 mm at X = 0.330 mm.</li>
      <li><strong>3. Full bar height:</strong> the nominal consumer-item height is 22.85 mm at X = 0.330 mm. Keep the bars at their intended height.</li>
      <li><strong>4. Check digit:</strong> the last digit is calculated from the preceding digits. In this demonstration it is 7.</li>
    </ol>
    <figcaption>Schematic illustration, not a scan sample. X is the width of the narrowest bar. Extra file padding can make an export larger than the symbol and its minimum margins. UPC-A has different quiet-zone requirements.<p class="diagram-source">Dimensions: <a href="https://gs1.se/en/guides/how-to-guides/size-guide/" target="_blank" rel="noopener noreferrer">GS1 Sweden size guide</a>.</p></figcaption>
  </figure>`;
}

// UCM-EAN-QP-01 (owner-approved wording 2026-12-01). Facts: projects/universalcodemaker/80_growth/sources/ean13-quality-pass.md
function ean13DigitsHtml() {
  return `    <section class="doc-section" id="what-the-13-digits-mean" aria-labelledby="ean-digits-title">
      <h2 id="ean-digits-title">What the 13 digits mean</h2>
      <p>An EAN-13 barcode carries a 13-digit number, the GTIN-13. GS1 splits it into three parts:</p>
      <ul>
        <li><strong>Company number (GS1 Company Prefix):</strong> issued to your company by a GS1 organisation, such as GS1 US or GS1 India. Its first digits show which GS1 organisation issued it, not where the product was made: GS1 says the prefix "makes the ID number unique worldwide but does not identify the origin of the item".</li>
        <li><strong>Item number:</strong> the part your company gives each product. Company prefixes come in different lengths, so the item part is longer or shorter to match.</li>
        <li><strong>Check digit:</strong> the 13th digit, calculated from the first 12. Scanners use it to confirm the number was read correctly. Type 12 digits in the tool above and it works this one out for you.</li>
      </ul>
      <p class="facts-checked">Source: <a href="https://ref.gs1.org/standards/genspecs/" target="_blank" rel="noopener noreferrer">GS1 General Specifications</a>, Release 26.0 (January 2026), pages 36, 81-82 and 570.</p>
    </section>`;
}

function eanPackagingHtml() {
  return `<section class="ean-workflow" aria-labelledby="ean-input-title">
    <h2 id="ean-input-title">Check what the tool will encode</h2>
    <p>Enter the first 12 data digits of a GTIN-13 to calculate digit 13, or enter all 13 digits to check the last digit. A complete 12-digit GTIN-12 belongs in the <a href="./upc-a-barcode-generator.html">UPC-A generator</a>. Need help deciding between the two? Read our side-by-side technical comparison: <a href="./upc-vs-ean-13-barcode.html">UPC vs EAN-13: Which Barcode Do You Need?</a>, or follow our complete seller walkthrough: <a href="./how-to-get-a-barcode-for-your-product.html">How to Get a Barcode for Your Product</a>.</p>
    <p>These are demonstration values, not identifiers issued to you for retail use.</p>
    <table class="ean-data-table"><thead><tr><th scope="col">Input</th><th scope="col">Expected result</th></tr></thead><tbody>
      <tr><th scope="row"><code>590123412345</code></th><td>The tool calculates the last digit and encodes <code>5901234123457</code>.</td></tr>
      <tr><th scope="row"><code>5901234123457</code></th><td>The complete number passes the check-digit check.</td></tr>
      <tr><th scope="row"><code>5901234123458</code></th><td>The last digit should be <strong>7</strong>, not 8. Compare with the source number before exporting.</td></tr>
    </tbody></table>
    <h2>From product number to printed packaging</h2>
    <ol>
      <li><strong>Enter your number.</strong> Use the <a href="#ean-onpage">EAN-13 generator on this page</a> with the complete number or unfinished data portion as explained above. The human-readable digits are included.</li>
      <li><strong>Choose the file.</strong> Use SVG for vector packaging artwork. Choose 2x or 4x PNG when your document workflow needs a higher-resolution raster image. EPS is also available for barcodes.</li>
      <li><strong>Place the barcode.</strong> Keep its proportions, full bar height and blank margins. Check final physical dimensions in your artwork; the preview's screen size is not its print size.</li>
      <li><strong>Check the file.</strong> Decode an exported PNG with a compatible reader, such as the <a href="../barcode-scanner.html">site's scanner</a>, and compare every digit with your source product record.</li>
      <li><strong>Print one proof.</strong> Use the intended stock and final print size. Check the decoded number before a full run. Arrange a barcode-quality verification report separately if your retailer requests one.</li>
    </ol>
    ${eanDiagramHtml('ean-tool')}
    <h3>Consumer-item size and export settings</h3>
    <p>For EAN-13 on consumer items at retail checkout, GS1's recommended X-dimension is 0.330 mm, with bars 22.85 mm high. The consumer-item range is X 0.264–0.660 mm, with corresponding heights 18.28–45.70 mm. Keep the required margins; the file can contain extra surrounding space.</p>
    <p>Use dark bars on a light background. Preserve proportions when resizing vector artwork. PNG print resolution depends on export settings and the physical size at which you place it; the 1x option is not always 300 DPI. See <a href="https://www.gs1uk.org/knowledge-hub/barcodes/what-colour-should-a-barcode-be" target="_blank" rel="noopener noreferrer">GS1 UK's colour guidance</a>.</p>
    <h3>Printing problems to check</h3>
    <table class="ean-data-table"><thead><tr><th scope="col">Problem</th><th scope="col">Practical next check</th></tr></thead><tbody>
      <tr><th scope="row">Wrong check digit</th><td>Compare with the source record; check that a full UPC-A was not entered as EAN data.</td></tr>
      <tr><th scope="row">Artwork touches the bars</th><td>Restore the quiet zones and move nearby text or borders away.</td></tr>
      <tr><th scope="row">Enlarged PNG looks blurred</th><td>Re-export at a higher raster setting or use SVG, preserving the intended physical size.</td></tr>
      <tr><th scope="row">File decodes; print does not</th><td>Check final size, contrast, material, glare and printer scaling on the actual proof.</td></tr>
      <tr><th scope="row">Avery labels drift down the sheet</th><td>Print at Actual size / 100% and compare a plain-paper proof with the sheet. Follow the <a href="./avery-5160-barcode-generator.html">Avery 5160 workflow</a>, including its barcode-height limits.</td></tr>
    </tbody></table>
    <p>Need a different value on every label? Use the <a href="./bulk-barcode-generator-excel.html">batch generator</a> with a pasted list and an Avery PDF export.</p>
  </section>`;
}

// Matrix of programmatic pages
const SEO_PAGES = [
  // 1D Retail & Logistics
  {
    slug: 'ean-13-barcode-generator',
    name: 'EAN-13 Barcode Generator',
    shortName: 'EAN-13',
    queryParam: 'symbology=ean-13',
    category: 'Retail & POS',
    metaTitle: 'EAN-13 Barcode Generator: Make a 13-Digit Product Barcode',
    metaDescription: 'Make an EAN-13 barcode from your 13-digit product number (GTIN-13). See what the 13 digits mean, calculate or check the last digit, and export SVG, EPS or PNG.',
    h1: 'Free EAN-13 Barcode Generator',
    lead: 'Make an EAN-13 barcode image from your existing product number. Enter 12 digits to calculate the check digit, or all 13 digits to check it. Download SVG, EPS or PNG for your artwork and labels.',
    technicalSpec: {
      standard: 'ISO/IEC 15420 / GS1 General Specifications',
      characterSet: 'Numeric digits only (0–9)',
      payloadLength: '12 data digits + 1 Mod-10 check digit (total 13 digits)',
      size: 'Consumer-item retail checkout: bar width (X-dimension) 0.264–0.660 mm, target 0.330 mm: 37.29 mm wide incl. quiet zones, bars 22.85 mm high',
      quietZones: 'Left: 3.63mm (11X), Right: 2.31mm (7X)'
    },
    useCases: [
      'Consumer-product packaging for a retailer that accepts EAN-13',
      'Labels for a product with an assigned GTIN-13',
      'Packaging artwork that needs a vector barcode graphic',
      'Reprinting a product barcode while preserving the assigned number'
    ],
    relatedSlugs: ['check-digit-calculator', 
      'upc-vs-ean-13-barcode',
      'how-to-get-a-barcode-for-your-product',
      'upc-a-barcode-generator',
      'itf-14-barcode-generator',
      'isbn-book-barcode-generator',
      'shopify-barcode-generator'
    ],
    faqs: [
      {
        q: 'How is the 13th check digit of an EAN-13 barcode calculated?',
        a: 'The 13th digit is a GS1 Modulo-10 checksum calculated by multiplying odd-positioned digits by 1 and even-positioned digits by 3, summing them, and determining the remainder needed to round up to the nearest multiple of 10. Our generator calculates this automatically.'
      },
      {
        q: 'Do I need to buy official EAN-13 numbers from GS1?',
        a: 'Retailers and marketplaces may require a licensed GS1 GTIN. To license numbers directly from GS1 and register your brand in the official database, see our guide: <a href="./how-to-get-a-barcode-for-your-product.html">How to Get a Barcode for Your Product</a>. For closed-loop inventory that does not need a retail GTIN, use an internal identifier in a format such as Code 128.'
      },
      {
        q: 'Should I use EAN-13 or UPC-A for retail checkout?',
        a: 'If your product is sold primarily in the United States or Canada, retailers often expect a 12-digit UPC-A. For products sold outside North America or exported internationally, use a 13-digit EAN-13. Point-of-sale scanners worldwide decode both formats. See our full comparison: <a href="./upc-vs-ean-13-barcode.html">UPC vs EAN-13: Which Barcode Do You Need?</a>.'
      },
      {
        q: 'Can I download an EAN-13 barcode in vector SVG for packaging design?',
        a: 'Yes. Our generator produces infinitely scalable vector SVG files that can be imported directly into Adobe Illustrator, CorelDRAW, or InDesign for prepress commercial packaging.'
      }
    ]
  },
  {
    slug: 'upc-a-barcode-generator',
    name: 'UPC-A Barcode Generator',
    shortName: 'UPC-A',
    queryParam: 'symbology=upc-a',
    category: 'Retail & POS',
    metaTitle: 'Free UPC-A Barcode Generator (Universal Product Code)',
    metaDescription: 'Free UPC barcode generator for 12-digit product numbers. Type 11 digits and the check digit is added for you. Download SVG, PNG or EPS, or print label sheets.',
    h1: 'Free UPC-A Barcode Generator',
    lead: "Make a UPC-A (Universal Product Code) barcode, the 12-digit code on products sold in the US and Canada. The number is also called a GTIN-12. Type the first 11 digits and the check digit is added for you, or type all 12 and the generator checks it. You still need the number itself from GS1.",
    technicalSpec: {
      digits: "12 (GTIN-12): type 11 for an automatic check digit, or 12 to have it checked",
      standard: "ISO/IEC 15420 and the GS1 General Specifications",
      printSize: "37.29 mm wide including margins, bars 22.85 mm high (0.330 mm narrow bar)",
      quietZone: "9 narrow-bar widths on each side",
      downloads: "SVG, PNG and EPS downloads, plus Avery 5160, 5163 and L7160 label sheets",
      privacy: "Built in your browser; the generator does not upload your product numbers"
    },
    useCases: [
      "Product packaging for shops in the US and Canada",
      "Amazon and other marketplace listings that ask for a UPC",
      "Shelf and price labels in a small shop",
      "Replacing a damaged label with the same number"
    ],
    relatedSlugs: ['check-digit-calculator', 
      'upc-vs-ean-13-barcode',
      'how-to-get-a-barcode-for-your-product',
      'ean-13-barcode-generator',
      'itf-14-barcode-generator',
      'shopify-barcode-generator',
      'amazon-fba-fnsku-barcode-generator'
    ],
    faqs: [
      {
        q: 'What is the difference between UPC-A and EAN-13?',
        a: 'UPC-A is a 12-digit standard primarily used for retail products in the United States and Canada, while EAN-13 is a 13-digit standard used across Europe and the rest of the world. Mechanically, any UPC-A code can be converted into an EAN-13 by prepending a single leading zero (0), which produces an identical Modulo-10 check digit. Most modern point-of-sale scanners read both. For a complete comparison, read our guide: <a href="./upc-vs-ean-13-barcode.html">UPC vs EAN-13: Which Barcode Do You Need?</a>.'
      },
      {
        q: 'How does the generator calculate and verify the 12th Modulo-10 check digit?',
        a: 'When you enter the first 11 data digits, the generator calculates the final 12th digit in real time using the official GS1 Modulo-10 algorithm: odd-position digits (1st, 3rd, 5th, etc.) are multiplied by 3, even-position digits are multiplied by 1, all products are summed, and the check digit is the number required to round up to the nearest multiple of 10. If you enter all 12 digits, the studio verifies the check digit and alerts you if there is a mismatch.'
      },
      {
        q: 'Do I need a UPC-A barcode to list and sell products on Amazon?',
        a: 'Yes, for most physical products listed on Amazon North America (US, Canada, Mexico), Amazon requires a valid GS1 GTIN-12 (UPC-A) or GTIN-13 (EAN-13). Amazon says sellers must use the correct product identifier and that false product identification, including UPC codes, is prohibited; Amazon.in also says it checks UPCs against the GS1 database. If you manufacture private label products or handmade goods without barcodes, you can request a GTIN exemption directly in Amazon Seller Central. See our complete walkthrough: <a href="./do-i-need-a-barcode-to-sell-on-amazon.html">Amazon Barcode Requirements</a>.'
      },
      {
        q: 'Can I print UPC-A barcodes on Avery adhesive label sheets?',
        a: 'Yes. Universal Code Maker includes a built-in Avery label maker. You can print PDF sheets for Avery 5160 (30 labels per Letter sheet, 1" × 2-5/8"), Avery 5163 (10 per sheet, 2" × 4") or Avery L7160 (21 per A4 sheet). Print at Actual size and test one sheet on plain paper first.'
      },
      {
        q: 'Why is truncating or shortening UPC-A bars discouraged on retail packaging?',
        a: 'GS1 advises against cutting the bars shorter than the nominal 22.85 mm (0.900 in). Checkout scanners read the code from several angles, and short bars leave fewer angles that cross the whole pattern, so the cashier may end up typing the number.'
      },
      {
        q: 'Are my product numbers, SKUs, or inventory details stored on Universal Code Maker servers?',
        a: 'No. The barcode is drawn by JavaScript in your browser, and the generator does not upload your GTIN-12 numbers, product titles or label designs.'
      }
    ]
  },
  {
    slug: 'code-128-barcode-generator',
    name: 'Code 128 Barcode Generator',
    shortName: 'Code 128',
    queryParam: 'symbology=code-128',
    category: 'Logistics & Shipping',
    metaTitle: 'Free Code 128 Barcode Generator Online: SVG, PNG, EPS',
    metaDescription: 'Generate Code 128 barcodes online for SKUs, shipping and warehouse labels. Letters, numbers and symbols; the check character is added for you. SVG, PNG, EPS.',
    h1: 'Free Code 128 Barcode Generator',
    lead: "Make a Code 128 barcode, often just called a 128 barcode, for SKUs, bin locations, shipping and warehouse labels. It takes letters, numbers and punctuation, packs long numbers compactly, and adds its check character for you.",
    technicalSpec: {
      standard: "ISO/IEC 15417",
      characters: "English letters, digits, spaces and common punctuation",
      subsets: "A, B and C chosen automatically; long runs of digits are packed two per symbol",
      checkCharacter: "Mod-103, added automatically",
      notSupported: "GS1-128 (the generator does not add the FNC1 character it needs)",
      quietZone: "At least 10 narrow-bar widths on each side",
      downloads: "SVG, PNG and EPS downloads, plus Avery 5160, 5163 and L7160 label sheets",
      privacy: "Built in your browser; the generator does not upload your SKUs or tracking numbers"
    },
    useCases: [
      "Internal SKU and product labels",
      "Warehouse bin and shelf locations",
      "Asset tags for equipment",
      "Amazon FNSKU labels (Amazon uses Code 128 for them)"
    ],
    faqs: [
      {
        q: "Can I turn text into a barcode?",
        a: "Yes. Type your text and Code 128 turns it into bars. A scanner gives back the same text. You can use English letters, numbers, spaces and common punctuation, but not accented letters, emoji or other alphabets. Keep it short, because every character makes the barcode wider. With 0.25 mm bars, \"SHELF-A12\" is about 34 mm wide and \"Batch 42, packed 3 March\" is about 75 mm, plus the margins. For longer text, use a Data Matrix or QR code."
      },
      {
        q: "Can I put a link in a barcode?",
        a: "You can, but a QR code is usually the better choice. With 0.25 mm bars, even https://example.com makes a Code 128 barcode about 61 mm wide, and most web addresses are longer. A barcode scanner will often just type the address out instead of opening it. If people will scan it with a phone, <a href=\"../index.html?symbology=qr-code\">make a QR code from your link</a>."
      },
      {
        q: "Can I make Code 128 barcodes in bulk?",
        a: "Yes. In the <a href=\"./bulk-barcode-generator-excel.html\">bulk barcode generator</a>, paste a column from Excel or open a CSV file to make up to 200 at a time, or make a numbered series of up to 100. Download the barcodes as a ZIP of images or as label sheets."
      },
      {
        q: "Is this the same as GS1-128?",
        a: "No. GS1-128 is Code 128 with a special FNC1 character and GS1 data fields, used on retail supply-chain cartons and pallets. This generator makes plain Code 128 and does not add FNC1, so don't use it where a customer asks for GS1-128."
      },
      {
        q: "Do I need to choose subset A, B or C?",
        a: "No. The generator picks the subsets for you and switches between them inside one barcode, which keeps it as short as possible."
      },
      {
        q: "Can I use lowercase letters and spaces?",
        a: "Yes. Code 128 covers all ASCII characters. Keep values short anyway; every character makes the barcode wider."
      },
      {
        q: "How small can I print it?",
        a: "It depends on your printer and scanner. Keep the quiet zone clear on both sides, print a proof at the final size and scan it with the scanner you will actually use."
      }
    ],
    relatedSlugs: [
      'amazon-fba-fnsku-barcode-generator',
      'itf-14-barcode-generator',
      'data-matrix-generator',
      'code-39-barcode-generator',
      'avery-5160-barcode-generator',
      'bulk-barcode-generator-excel'
    ]
  },
  {
    slug: 'itf-14-barcode-generator',
    name: 'ITF-14 Barcode Generator',
    shortName: 'ITF-14',
    queryParam: 'symbology=itf-14',
    category: 'Logistics & Shipping',
    metaTitle: 'Free ITF-14 Barcode Generator: Shipping Carton GTIN-14',
    metaDescription: 'Free ITF-14 barcode generator for shipping cartons. Type 13 digits and the check digit is added; bearer bars included. Download SVG, PNG or EPS.',
    h1: 'Free ITF-14 Shipping Carton Barcode Generator',
    lead: "Make an ITF-14 barcode for outer shipping cartons and cases. Type 13 digits and the check digit is added, or type 14 to have it checked. The frame around the bars (the bearer bars) is drawn for you.",
    technicalSpec: {
      digits: "14 (GTIN-14): type 13 for an automatic check digit, or 14 to have it checked",
      standard: "ISO/IEC 16390 and the GS1 General Specifications",
      bearerBars: "Drawn around the symbol to protect it when printed on cardboard",
      defaultNarrowBar: "0.495 mm",
      quietZone: "10 narrow-bar widths, inside the bearer bars",
      downloads: "SVG, PNG and EPS downloads, plus Avery 5160, 5163 and L7160 label sheets",
      privacy: "Built in your browser; the generator does not upload your carton numbers"
    },
    useCases: [
      "Outer cartons that hold several retail units",
      "Cases and inner packs received at a warehouse",
      "Carton labels for retailer or distributor deliveries"
    ],
    faqs: [
      {
        q: "Can ITF-14 be scanned at a shop checkout?",
        a: "It isn't meant for checkout. ITF-14 identifies the carton. Anything sold to shoppers one by one needs its own UPC-A or EAN-13."
      },
      {
        q: "How do I get a 14-digit carton number?",
        a: "Under GS1 rules, a carton number is usually built from the product's GTIN: an indicator digit (1 to 8) chosen by the brand owner, then the first 12 digits of the GTIN-13 without its check digit, then a new check digit. Type the first 13 digits here and the check digit is added."
      },
      {
        q: "What are the thick bars around the code for?",
        a: "They are bearer bars. They spread printing pressure on corrugated board and help stop a scanner reading only part of the code."
      }
    ],
    relatedSlugs: ['check-digit-calculator', 
      'code-128-barcode-generator',
      'ean-13-barcode-generator',
      'upc-a-barcode-generator',
      'amazon-fba-fnsku-barcode-generator',
      'how-to-get-a-barcode-for-your-product',
      'bulk-barcode-generator-excel'
    ]
  },
  // 2D Matrix Codes
  {
    slug: 'data-matrix-generator',
    name: 'Data Matrix Barcode Generator',
    shortName: 'Data Matrix',
    queryParam: 'symbology=data-matrix',
    category: '2D Matrix',
    metaTitle: 'Free Data Matrix ECC 200 Generator: Parts Marking & SVG',
    metaDescription: 'Free Data Matrix (ECC 200) generator for parts, labels and internal tracking. Size fits your data, or pick a square or rectangular size. SVG, PNG or EPS.',
    h1: 'Free Data Matrix (ECC 200) 2D Barcode Generator',
    lead: "Make a Data Matrix code, the small 2D code used on parts, electronics and labels where space is tight. Type your text or number: the smallest size that fits is picked for you, or choose a fixed size if your label or specification calls for one.",
    technicalSpec: {
      standard: "ISO/IEC 16022, ECC 200",
      size: "Automatic (smallest square that fits), a fixed square from 10 × 10 to 144 × 144 modules, or one of six rectangles from 8 × 18 to 16 × 48",
      errorCorrection: "Built in (Reed-Solomon); not adjustable here",
      gs1Version: 'Has its own page: <a href="./gs1-data-matrix-generator.html">GS1 Data Matrix</a>, for a GTIN, expiry date, batch and serial number',
      quietZone: "At least 1 module on every side",
      privacy: "Built in your browser; the generator does not upload what you encode"
    },
    useCases: [
      "Serial numbers on small parts and circuit boards",
      "Lab sample and inventory labels",
      "Internal tracking where a linear barcode won't fit"
    ],
    faqs: [
      {
        q: "Can I make a fixed size, such as 26 × 26?",
        a: "Yes, in the full studio. Under Squares (rows × columns), choose a square from 10 × 10 to 144 × 144 or one of six rectangles. If your data doesn't fit, the studio tells you; pick a larger size or Auto."
      },
      {
        q: "Can I use this for GS1 DataMatrix on medicines?",
        a: "Not this page. It makes plain Data Matrix codes. The <a href=\"./gs1-data-matrix-generator.html\">GS1 Data Matrix generator</a> adds the GS1 marker and the product number, expiry date, batch and serial number. Have the printed code checked against the rules for your product before you use it on packaging."
      },
      {
        q: "Can a damaged code still be read?",
        a: "Often, yes. ECC 200 uses Reed-Solomon error correction, so a scratched or partly covered code can still be read. How much damage it tolerates depends on the symbol size."
      },
      {
        q: "Will a phone camera read it?",
        a: "Many phone scanner apps and most 2D barcode scanners read Data Matrix, but the iPhone and Android camera apps may not. Test with the device your users have."
      }
    ],
    relatedSlugs: ['gs1-data-matrix-generator', 'pdf417-barcode-generator', 'aztec-code-generator', 'code-128-barcode-generator']
  },
  {
    slug: 'gs1-data-matrix-generator',
    name: 'GS1 Data Matrix Generator',
    shortName: 'GS1 Data Matrix',
    queryParam: 'symbology=gs1-data-matrix',
    category: '2D Matrix',
    metaTitle: 'GS1 Data Matrix Generator: GTIN, Expiry, Batch, Serial',
    metaDescription: 'Free GS1 Data Matrix generator. Type the GTIN, expiry date, batch and serial number. Checks the number and date, then downloads SVG or PNG.',
    h1: 'GS1 Data Matrix Generator',
    lead: "Make the small square code that carries a product's GTIN together with its expiry date, batch and serial number. Fill in the boxes you need. The tool checks the GTIN and the date, and gives you the text to print beside the code.",
    technicalSpec: {
      standard: "GS1 General Specifications; the symbol is ISO/IEC 16022, ECC 200",
      holds: "GTIN (01), expiry date (17), batch or lot (10) and serial number (21). The studio takes other GS1 numbers too",
      printedSize: "0.495 mm for each small square, so the example code is 9.9 mm wide without its margin",
      quietZone: "At least 1 module on every side",
      notSupported: "GS1-128, GS1 QR codes and GS1 Digital Link",
      privacy: "Built in your browser; the generator does not upload what you type"
    },
    useCases: [
      "Medicine packs that carry a GTIN, expiry date, batch and serial number",
      "Medical devices that need the production details in the code",
      "Food and other goods where the batch and date have to be scanned"
    ],
    faqs: [
      {
        q: "What is the difference between Data Matrix and GS1 Data Matrix?",
        a: "They look alike. A GS1 Data Matrix starts with a hidden marker that tells the scanner the content follows GS1 rules, and each part has a number in front of it that says what it is: 01 for the GTIN, 17 for the expiry date. In a plain <a href=\"./data-matrix-generator.html\">Data Matrix</a> you can put any text. A system that expects GS1 data may refuse the plain kind, even if the text looks the same."
      },
      {
        q: "Do I need a GTIN first?",
        a: "Yes. The GTIN is the number under the barcode your product already has. This site draws the code and does not give out numbers. New ones come from the GS1 office in your country: see <a href=\"./how-to-get-a-barcode-for-your-product.html\">how to get a barcode for your product</a>."
      },
      {
        q: "Are the brackets part of the code?",
        a: "No. In (01) or (17) the brackets only help people read the printed text. The scanner gets the numbers without them."
      },
      {
        q: "My GTIN has 12 or 13 digits. Is that right?",
        a: "Yes. The code always holds 14 digits, so the tool puts zeros in front of a shorter GTIN. The product number stays the same."
      }
    ],
    relatedSlugs: ['data-matrix-generator', 'itf-14-barcode-generator', 'how-to-get-a-barcode-for-your-product', 'check-digit-calculator']
  },
  {
    slug: 'aztec-code-generator',
    name: 'Aztec Code Generator',
    shortName: 'Aztec Code',
    queryParam: 'symbology=aztec',
    category: '2D Matrix',
    metaTitle: 'Free Aztec Code Generator: Airline & Transit 2D SVG',
    metaDescription: 'Free Aztec Code generator. Square 2D code with a bullseye centre that needs no blank margin. Type your text; the size is picked for you. SVG or PNG.',
    h1: 'Free Aztec Code 2D Barcode Generator',
    lead: "Make an Aztec Code, the square 2D code with a bullseye in the middle that is often seen on transport tickets. It needs no blank margin around it. Type the text to encode and the size is chosen for you.",
    technicalSpec: {
      standard: "ISO/IEC 24778",
      finder: "Bullseye in the centre, so the code can be read without a margin",
      quietZone: "None required (one module helps some scanners)",
      size: "Chosen automatically from the amount of data",
      errorCorrection: "Built in; not adjustable here",
      privacy: "Built in your browser; the generator does not upload what you encode"
    },
    useCases: [
      "Event and transport tickets for your own system",
      "Labels where there is no room for a margin",
      "Screens and phone displays that scanners read"
    ],
    faqs: [
      {
        q: "Can I make an airline boarding pass or rail ticket with it?",
        a: "Only the barcode image. Airline and rail barcodes contain data in formats set by the carrier, and they are issued by the carrier's own systems. This generator encodes exactly the text you type."
      },
      {
        q: "Why doesn't it need a white border?",
        a: "Scanners find an Aztec Code from its centre bullseye rather than its edges, so it can be printed right up to other artwork. A thin margin still helps some scanners."
      },
      {
        q: "Will phones read it?",
        a: "Most 2D scanner apps do, but phone camera apps vary. Test with the devices that will scan it."
      }
    ],
    relatedSlugs: [
      'pdf417-barcode-generator',
      'data-matrix-generator',
      'code-128-barcode-generator',
      'code-39-barcode-generator',
      'bulk-barcode-generator-excel',
      'avery-5160-barcode-generator'
    ]
  },
  {
    slug: 'pdf417-barcode-generator',
    name: 'PDF417 Barcode Generator',
    shortName: 'PDF417',
    queryParam: 'symbology=pdf417',
    category: '2D Stacked',
    metaTitle: 'Free PDF417 Barcode Generator: SVG, PNG & EPS',
    metaDescription: 'Free PDF417 barcode generator with no sign-up and nothing to install. Type your text, check what the code holds, then download SVG, PNG or EPS.',
    h1: 'Free PDF417 Stacked 2D Barcode Generator',
    lead: "Make a PDF417 barcode, the stacked 2D barcode used on shipping papers, labels and documents. It encodes exactly the text you enter, and you can set how many data columns it uses to make it wider or taller.",
    technicalSpec: {
      standard: "ISO/IEC 15438",
      layout: "Stacked rows; data columns adjustable from 1 to 30",
      errorCorrection: "Built in; not adjustable here",
      quietZone: "At least 2 modules on every side",
      scope: "Encodes the text you type; it does not create ID documents",
      privacy: "Built in your browser; the generator does not upload what you encode"
    },
    useCases: [
      "Shipping papers and delivery notes",
      "Inventory and document labels with several fields",
      "Badges for your own organisation's access system"
    ],
    faqs: [
      {
        q: "What do the data columns change?",
        a: "The shape. More columns make the barcode wider and shorter; fewer make it narrower and taller. The data stays the same."
      },
      {
        q: "Can I make driving licence or ID card barcodes?",
        a: "No. ID barcodes follow formats controlled by the issuing authority, and this tool is not for making identity documents. It encodes exactly the text you type."
      },
      {
        q: "Will phones read it?",
        a: "Many 2D scanner apps do, but phone camera apps vary. Test with the scanner that will read it."
      },
      {
        q: "Do I need to download or install anything?",
        a: "No. It runs in your web browser, with no sign-up. When the barcode is ready, download it as SVG, PNG or EPS."
      },
      {
        q: "Does the barcode expire?",
        a: "No. Your text is stored in the barcode itself, so nothing on our side can switch it off."
      }
    ],
    relatedSlugs: ['data-matrix-generator', 'aztec-code-generator', 'code-128-barcode-generator']
  },
  // Smart QR Wizards
  {
    slug: 'wifi-qr-code-generator',
    name: 'Wi-Fi QR Code Generator',
    shortName: 'Wi-Fi QR',
    queryParam: 'wizard=wifi',
    category: 'Smart QR',
    metaTitle: 'Free Wi-Fi QR Code Generator: Auto-Connect Password QR',
    metaDescription: 'Free Wi-Fi QR code generator. Guests scan to join without typing the password. Supports WPA3, WPA2, WEP and hidden networks, and runs in your browser.',
    h1: 'Free Wi-Fi Auto-Connect QR Code Generator',
    lead: "Make a QR code that joins a Wi-Fi network when scanned. Guests point their phone camera at it and tap to connect, so nobody has to spell out the password. It suits home, café and office guest networks that use one shared password.",
    technicalSpec: {
      contents: "WIFI:S:network;T:security;P:password;H:hidden;; (the usual Wi-Fi QR format)",
      security: "WPA/WPA2/WPA3 (one setting), WEP, or an open network",
      hiddenNetworks: "Supported; tick Hidden Network so the phone looks for it",
      notFor: "Networks that ask each person for a username (WPA2/WPA3-Enterprise)",
      privacy: "Built in your browser; the generator does not upload network names or passwords"
    },
    useCases: [
      "A table card in a café, restaurant or waiting room",
      "The guest room or the fridge door at home",
      "Welcome folders in holiday rentals",
      "Meeting rooms and reception desks on a guest network",
      "Events and pop-up shops with temporary Wi-Fi"
    ],
    faqs: [
      {
        q: "Do guests need an app to scan it?",
        a: "Usually not. The camera app on recent iPhones and Android phones recognises Wi-Fi QR codes and offers to join the network. Some older phones need a QR scanner app."
      },
      {
        q: "Is it safe to put my Wi-Fi password in a QR code?",
        a: "Anyone who scans the code can read the password, just as if it were written on the card. For a code on public display, use a guest network rather than your main one."
      },
      {
        q: "My router uses WPA3. Will the code work?",
        a: "Choose the WPA/WPA2/WPA3 setting. Phones join WPA2 and mixed WPA2/WPA3 networks this way; a few WPA3-only setups may not accept it. Test the code with a couple of phones before printing."
      },
      {
        q: "My phone reads the code but doesn't connect. What can I try?",
        a: "On some Android phones, a scanner app can read the code but can't join the network for you. Open the phone's Wi-Fi settings and use the QR scanner there, or type the password by hand. If typing it fails too, check the network name and password."
      },
      {
        q: "Does the generator keep my password?",
        a: "No. The code is built in your browser, and the generator does not upload your network name or password."
      }
    ],
    relatedSlugs: [
      'google-reviews-qr-code-generator',
      'google-maps-location-qr-code-generator',
      'upi-qr-code-generator',
      'vcard-qr-code-generator',
      'whatsapp-qr-code-generator',
      'plain-text-qr-code-generator'
    ]
  },
  {
    slug: 'vcard-qr-code-generator',
    name: 'vCard QR Code Generator',
    shortName: 'vCard QR',
    queryParam: 'wizard=vcard',
    category: 'Smart QR',
    metaTitle: 'Free vCard QR Code Generator: Digital Business Card VCF',
    metaDescription: 'Free vCard QR code generator. People scan your business card code and save your name, phone, email and website to their contacts without typing.',
    h1: 'Free vCard Digital Business Card QR Code Generator',
    lead: "Make a QR code for your business card or visiting card that saves your contact details to someone's phone. They scan it, tap Add to Contacts, and your name, number and email are saved without any typing.",
    technicalSpec: {
      format: "vCard 3.0 (RFC 2426), stored as text inside the code",
      fields: "First and last name, company, job title, one phone number, email, website, address",
      opensIn: "The phone's contacts app, which asks before saving",
      photos: "Not included; a photo is far too large for a QR code",
      privacy: "Built in your browser; the generator does not upload your contact details"
    },
    useCases: [
      "The back of a printed business card",
      "Conference badges and name tags",
      "Email signatures and the last slide of a talk",
      "Shop counters and service vans, so customers save your number",
      "Property and recruitment flyers"
    ],
    faqs: [
      {
        q: "What does the other person see when they scan it?",
        a: "Their camera shows a contact preview. Tapping it opens the contacts app with your details filled in, and they decide whether to save it."
      },
      {
        q: "Can I add two phone numbers?",
        a: "Not at the moment. There is one phone field, saved as a work number, so use the number you most want people to call."
      },
      {
        q: "Does the generator keep my details?",
        a: "No. The card is built in your browser, and the generator does not upload your contact details."
      }
    ],
    relatedSlugs: [
      'wifi-qr-code-generator',
      'google-reviews-qr-code-generator',
      'google-maps-location-qr-code-generator', 'calendar-event-qr-code-generator',
      'upi-qr-code-generator',
      'whatsapp-qr-code-generator',
      'plain-text-qr-code-generator'
    ]
  },
  {
    slug: 'crypto-qr-code-generator',
    name: 'Crypto QR Code Generator',
    shortName: 'Crypto QR',
    queryParam: 'wizard=crypto',
    category: 'Smart QR',
    metaTitle: 'Free Crypto QR Code Generator: Bitcoin, Ethereum & Solana',
    metaDescription: 'Free crypto QR code generator for Bitcoin, Ethereum and Solana wallet addresses, with an optional amount. Uses standard payment links. Download SVG or PNG.',
    h1: 'Free Crypto Payment & Wallet QR Code Generator',
    lead: "Make a QR code for your Bitcoin, Ethereum or Solana wallet address, with an optional amount. Wallet apps that read the standard payment links fill in the address for the payer. You only ever need your public address.",
    technicalSpec: {
      bitcoin: "bitcoin:address?amount=… (BIP-21)",
      ethereum: "ethereum:address?value=… (EIP-681; the amount is converted to wei)",
      solana: "solana:address?amount=… (Solana Pay transfer link)",
      amount: "Optional; leave it blank to let the payer choose",
      privacy: "Built in your browser. Only a public address is needed; never enter a private key or recovery phrase"
    },
    useCases: [
      "A donation or tip jar on a stream, blog or event poster",
      "Payment details on a freelance invoice",
      "A counter sign for a shop that accepts crypto",
      "Labelling your own receiving address on paper"
    ],
    faqs: [
      {
        q: "Do you ever need my private key or recovery phrase?",
        a: "No. You only enter a public wallet address and, if you like, an amount. The code is built in your browser and the generator does not upload it. Never type a private key or recovery phrase into any QR generator, this one included."
      },
      {
        q: "Will every wallet read the amount?",
        a: "Not always. Wallets differ in how much of these payment links they support; some read only the address. Ask the payer to check the address and amount on their screen before sending."
      },
      {
        q: "Can I use it for tokens such as USDT?",
        a: "Not at the moment. The generator makes plain BTC, ETH and SOL payment links. Token payments need extra fields that we don't build yet."
      },
      {
        q: "How do I check the code before printing?",
        a: "Scan it with your own wallet app and compare the first and last characters of the address with your wallet's receive screen."
      }
    ],
    relatedSlugs: [
      'upi-qr-code-generator',
      'wifi-qr-code-generator',
      'google-reviews-qr-code-generator',
      'plain-text-qr-code-generator',
      'vcard-qr-code-generator',
      'bulk-barcode-generator-excel'
    ]
  },
  {
    slug: 'email-qr-code-generator',
    name: 'Email QR Code Generator',
    shortName: 'Email QR',
    queryParam: 'wizard=email',
    category: 'Smart QR',
    metaTitle: 'Free Email QR Code Generator: Pre-Filled mailto & Subject',
    metaDescription: 'Free email QR code generator. One scan opens a new email with the address, subject and message already filled in. Download SVG or PNG.',
    h1: 'Free Pre-Filled Email (mailto) QR Code Generator',
    lead: "Make a QR code that opens a new email with the address, subject and message already filled in. The person who scans it reviews the draft in their own mail app and taps Send.",
    technicalSpec: {
      link: "mailto:address?subject=…&body=… (RFC 6068)",
      fields: "Recipient, subject and message",
      sending: "Nothing is sent until the person taps Send in their own mail app",
      privacy: "Built in your browser; the generator does not upload the address or message"
    },
    useCases: [
      "Warranty registration and support requests on product labels",
      "RSVPs for events and club sign-ups",
      "Feedback cards in shops and hotels",
      "Job ads and recruitment posters",
      "Reporting a fault from equipment or a meeting room"
    ],
    faqs: [
      {
        q: "Does the code send an email by itself?",
        a: "No. It opens a draft. The person sees the recipient, subject and message, can edit them, and decides whether to send."
      },
      {
        q: "Can I add CC or BCC addresses?",
        a: "Not at the moment. The generator fills in one recipient, the subject and the message."
      },
      {
        q: "What if the phone has no mail app set up?",
        a: "Then the phone may show nothing useful when the code is scanned. If your audience mostly uses webmail, consider a Website URL code that links to a contact form instead."
      },
      {
        q: "Does the generator keep my address or message?",
        a: "No. The code is built in your browser, and the generator does not upload them."
      }
    ],
    relatedSlugs: [
      'sms-qr-code-generator',
      'phone-call-qr-code-generator',
      'whatsapp-qr-code-generator',
      'vcard-qr-code-generator', 'calendar-event-qr-code-generator',
      'wifi-qr-code-generator',
      'plain-text-qr-code-generator'
    ]
  },
  {
    slug: 'sms-qr-code-generator',
    name: 'SMS Text QR Code Generator',
    shortName: 'SMS QR',
    queryParam: 'wizard=sms',
    category: 'Smart QR',
    metaTitle: 'Free SMS QR Code Generator: Pre-Filled Text Message & SVG',
    metaDescription: 'Free SMS QR code generator. One scan opens a text message to your number with the words already filled in. Good for opt-ins, RSVPs and quick replies.',
    h1: 'Free Pre-Filled SMS Text Message QR Code Generator',
    lead: "Make a QR code that opens a text message to your number with the words already written. The person who scans it checks the message and taps Send, which is handy for keyword opt-ins, RSVPs and quick replies.",
    technicalSpec: {
      contents: "SMSTO:number:message (a format phone cameras commonly recognise)",
      number: "Digits and a leading + are kept; spaces and brackets are removed",
      sending: "Nothing is sent until the person taps Send; normal text charges apply to them",
      privacy: "Built in your browser; the generator does not upload the number or message"
    },
    useCases: [
      "Keyword sign-ups such as JOIN on posters and receipts",
      "RSVP cards for events",
      "Curbside pickup signs (text us when you arrive)",
      "Requests for a call back from a service van or yard sign"
    ],
    faqs: [
      {
        q: "Does the code send a text by itself?",
        a: "No. It opens the messaging app with your number and message filled in. The person can edit it and decides whether to send it."
      },
      {
        q: "How should I write the phone number?",
        a: "Include the country code with a +, for example +44 7700 900123. Spaces and brackets are removed for you. Without the country code the text may not reach you from abroad."
      },
      {
        q: "Does it work on iPhone and Android?",
        a: "The SMSTO format is widely recognised, but camera apps differ. Scan the printed code on both an iPhone and an Android phone before printing a batch."
      },
      {
        q: "Does the generator keep the number or message?",
        a: "No. The code is built in your browser, and the generator does not upload them."
      }
    ],
    relatedSlugs: [
      'email-qr-code-generator',
      'phone-call-qr-code-generator',
      'whatsapp-qr-code-generator',
      'vcard-qr-code-generator',
      'wifi-qr-code-generator',
      'plain-text-qr-code-generator'
    ]
  },
  {
    slug: 'phone-call-qr-code-generator',
    name: 'Phone Call QR Code Generator',
    shortName: 'Phone QR',
    queryParam: 'wizard=phone',
    category: 'Smart QR',
    metaTitle: 'Free Phone Call QR Code Generator: 1-Tap tel: Dialing & SVG',
    metaDescription: 'Free phone call QR code generator. One scan shows your number ready to dial, with no typing. Good for vans, signs, menus and storefronts.',
    h1: 'Free Click-to-Call Phone Dialer QR Code Generator',
    lead: "Make a QR code that puts your phone number on the caller's screen, ready to dial. The phone always asks before calling, so it is a quick way to get calls from vans, signs, menus and shop doors.",
    technicalSpec: {
      link: "tel:+number (RFC 3966)",
      number: "Digits and a leading + are kept; spaces, dashes and brackets are removed",
      dialing: "The phone shows the number and asks before calling",
      privacy: "Built in your browser; the generator does not upload the phone number"
    },
    useCases: [
      "Service vans and trade vehicles",
      "For-sale and to-let signs",
      "Takeaway menus and shop doors",
      "Out-of-hours and help numbers on equipment"
    ],
    faqs: [
      {
        q: "Will scanning the code start a call straight away?",
        a: "No. The phone shows the number and asks the person to confirm before it dials."
      },
      {
        q: "How should I write the number?",
        a: "Use the international format with a +, for example +1 800 555 0199. Without the country code, people calling from another country may not get through."
      },
      {
        q: "Can I add an extension?",
        a: "Not at the moment. Enter the main number on its own, because the digits of an extension would be read as part of the phone number. Point the code at a direct line if you have one."
      },
      {
        q: "How big should I print it?",
        a: "A common rule of thumb is to make the code at least a tenth of the scanning distance: about 3 cm for a menu read at arm's length, about 10 cm for a sign read from a metre away. Test-scan at the real distance."
      }
    ],
    relatedSlugs: [
      'sms-qr-code-generator',
      'email-qr-code-generator',
      'whatsapp-qr-code-generator',
      'vcard-qr-code-generator',
      'wifi-qr-code-generator',
      'plain-text-qr-code-generator'
    ]
  },
  {
    slug: 'calendar-event-qr-code-generator',
    name: 'Calendar Event QR Code Generator',
    shortName: 'Event QR',
    queryParam: 'wizard=event',
    category: 'Smart QR',
    metaTitle: 'Free Calendar Event QR Code Generator (iCal & Outlook)',
    metaDescription: 'Free calendar event QR code generator. Add the title, place, start and end time and notes; guests scan to add the event to their phone calendar.',
    h1: 'Free iCal Calendar Event QR Code Generator',
    lead: "Make a QR code that adds your event to a phone calendar. Enter the title, place, start and end time and a short note. Guests scan it and save the event, already set to the right time in their own time zone.",
    technicalSpec: {
      format: "iCalendar VEVENT text (RFC 5545) inside the code",
      fields: "Title, location, start, end and notes",
      times: "Converted to UTC, so phones show the event in the reader's own time zone",
      allDayEvents: "Not supported yet; use a start and end time",
      privacy: "Built in your browser; the generator does not upload the event details"
    },
    useCases: [
      "Wedding invitations and save-the-date cards",
      "Posters for talks, classes and open days",
      "Conference programmes and badges",
      "Appointment reminder cards"
    ],
    faqs: [
      {
        q: "Will the time be right for guests in other time zones?",
        a: "Yes. The time you enter is taken as your local time and stored in UTC, so each phone shows it in its own time zone. Check the start time after scanning the preview."
      },
      {
        q: "Which phones can add the event?",
        a: "Many phone cameras recognise calendar QR codes and offer to add the event, but support varies by phone and app. Test with an iPhone and an Android phone before printing, and print the date and time next to the code as well."
      },
      {
        q: "Can I make an all-day event?",
        a: "Not yet. Every event has a start and an end time. For a whole day, use the opening and closing times."
      },
      {
        q: "What if the date changes?",
        a: "The details are inside the code, so a new date needs a new code. A Website URL code pointing to an event page is easier to keep current."
      }
    ],
    relatedSlugs: [
      'google-maps-location-qr-code-generator',
      'whatsapp-qr-code-generator',
      'vcard-qr-code-generator',
      'wifi-qr-code-generator',
      'upi-qr-code-generator',
      'google-reviews-qr-code-generator'
    ]
  },
  {
    slug: 'google-maps-location-qr-code-generator',
    name: 'Google Maps Location QR Code Generator',
    shortName: 'Maps QR',
    queryParam: 'wizard=location',
    category: 'Smart QR',
    metaTitle: 'Free Google Maps Location QR Code Generator (GPS & Address)',
    metaDescription: 'Make a free QR code that opens a place in Google Maps from an address, a place name or GPS coordinates. Static code, no sign-up. Download SVG or PNG.',
    h1: 'Free Google Maps Location QR Code Generator',
    lead: 'Make a location or address QR code that opens a place in Google Maps: your shop, a wedding venue, the gate of a car park. Type an address or a place name, or use GPS coordinates for a spot that has no address. People scan it, see the pin and tap Directions.',
    technicalSpec: {
      link: 'https://www.google.com/maps/search/?api=1&query=... (Google\'s documented Maps URL; no API key)',
      whatYouEnter: 'A place name, an address, or latitude and longitude. If both are filled in, the coordinates are used',
      opensIn: 'The Google Maps app if it is installed, otherwise Google Maps in the phone\'s browser',
      codeType: 'Static QR code (ISO/IEC 18004). No redirect through us, no account',
      privacy: 'Built in your browser; the generator does not upload the address or coordinates'
    },
    useCases: [
      'A "find us" code on shop windows, flyers and business cards',
      'Wedding and party invitations, so guests reach the right venue',
      'Open-house signs and property brochures',
      'Check-in cards at hotels and holiday rentals',
      'Car park entrances, trailheads and event gates that have no street address'
    ],
    faqs: [
      {
        q: 'Can I use latitude and longitude instead of an address?',
        a: 'Yes. Fill in both boxes with decimal numbers, latitude first (for example 37.7749 and -122.4194). This is the best option for places with no street address, such as a field used for a festival or the side gate of a venue.'
      },
      {
        q: 'Does the code start turn-by-turn navigation?',
        a: 'Not straight away. It opens Google Maps with a pin on the place. From there the person taps Directions, and Google Maps routes them from wherever they are.'
      },
      {
        q: 'How do I find the coordinates of a spot?',
        a: 'On a computer, right-click the spot in Google Maps; the coordinates are the first line of the menu, and clicking them copies them. On a phone, touch and hold the spot until a pin drops, and the coordinates appear at the top of the screen or in the place details.'
      },
      {
        q: 'Will the code expire?',
        a: 'The code itself does not expire. The Maps link is stored inside it, with no redirect through us and no subscription to lapse. It keeps working for as long as Google supports this link format, which it documents for public use.'
      }
    ],
    relatedSlugs: [
      'google-reviews-qr-code-generator',
      'upi-qr-code-generator',
      'wifi-qr-code-generator',
      'vcard-qr-code-generator',
      'whatsapp-qr-code-generator',
      'calendar-event-qr-code-generator'
    ]
  },
  {
    slug: 'plain-text-qr-code-generator',
    name: 'Plain Text QR Code Generator',
    shortName: 'Text QR',
    queryParam: 'wizard=text',
    category: 'Smart QR',
    metaTitle: 'Free Plain Text QR Code Generator: Raw Notes & Multi-Line',
    metaDescription: 'Free plain text QR code generator for notes, instructions and serial numbers. The text is inside the code, so phones show it without a website.',
    h1: 'Free Plain Text Multi-Line QR Code Generator',
    lead: "Put plain text, multi-line notes or serial numbers into a QR code. Phones show the text when scanned, with no website in between.",
    technicalSpec: {
      contents: "Your text, exactly as typed, including line breaks",
      capacity: "Up to 2,953 bytes in the largest QR size at error correction level L; short text gives a smaller, easier code",
      reading: "Shown on the phone without opening a website",
      privacy: "Built in your browser; the generator does not upload your text"
    },
    useCases: [
      "Short instructions on equipment and machines",
      "Serial and asset numbers on labels",
      "Puzzles, quizzes and scavenger hunts",
      "Public keys and wallet deposit addresses (never private keys or recovery phrases)"
    ],
    faqs: [
      {
        q: "Is the text private?",
        a: "The text is encoded in your browser and the generator does not upload it. But a QR code is not encrypted: anyone who scans it can read the text. Do not put passwords, private keys or recovery phrases in a plain text QR code."
      },
      {
        q: "How much text fits?",
        a: "The QR standard allows up to 2,953 bytes in the largest size, but a code that full is hard to scan. A few lines is a good limit for anything printed smaller than a postcard."
      },
      {
        q: "Will line breaks show?",
        a: "Yes, they are kept in the code. How they look depends on the scanning app."
      }
    ],
    relatedSlugs: [
      'wifi-qr-code-generator',
      'vcard-qr-code-generator',
      'crypto-qr-code-generator',
      'google-reviews-qr-code-generator',
      'code-128-barcode-generator',
      'bulk-barcode-generator-excel'
    ]
  },
  {
    slug: 'amazon-fba-fnsku-barcode-generator',
    name: 'Amazon FBA / FNSKU Barcode Generator',
    shortName: 'Amazon FBA / FNSKU',
    queryParam: 'symbology=code-128&preset=amazon-fnsku-5160&label=1',
    category: 'Retail & POS',
    metaTitle: 'Free Amazon FBA FNSKU Barcode Generator: Avery 5160 SVG',
    metaDescription: 'Free Amazon FNSKU label generator. Make Code 128 FNSKU labels with product name and condition on Avery 5160 sheets or thermal labels. Download a PDF.',
    h1: 'Free Amazon FBA FNSKU Barcode & Label Generator',
    lead: "Make Amazon FBA unit labels from your FNSKU: a Code 128 barcode with the product name and condition, sized for Avery 5160 sheets or 1 × 2-5/8 inch thermal labels. Seller Central can print these labels too; this is a free alternative when you need more control.",
    technicalSpec: {
      barcode: "Code 128 of your FNSKU (from Seller Central)",
      labelContents: "Product name, FNSKU barcode and condition",
      labelSize: "1 × 2-5/8 in (Avery 5160 sheet, 30 per page, or thermal)",
      whiteSpace: "0.25 in at the sides and 0.125 in top and bottom, as Amazon's label instructions describe",
      printing: "Laser or thermal printer; Amazon advises against inkjet",
      privacy: "Built in your browser; the generator does not upload your FNSKUs or product names"
    },
    useCases: [
      "Labelling units before sending them to an Amazon warehouse",
      "Relabelling returned or damaged-label stock",
      "Small batches where printing from Seller Central is awkward"
    ],
    faqs: [
      {
        q: "What is the difference between an FNSKU and a UPC?",
        a: "A UPC is the product's GS1 number and identifies the product anywhere. An FNSKU is Amazon's own code that ties a unit to your seller account inside Amazon's warehouses. Amazon shows the FNSKU for each listing in Seller Central."
      },
      {
        q: "Do I need to cover the original barcode?",
        a: "Amazon asks for only one scannable barcode on the outside of each unit, so cover any existing barcode with the FNSKU label. Check Amazon's current labelling rules for your marketplace."
      },
      {
        q: "Can I print on an inkjet printer?",
        a: "Amazon's label guidance asks sellers not to use inkjet printers for these labels, because the ink can smudge. Use a laser or thermal printer."
      },
      {
        q: "Does the generator keep my FNSKUs?",
        a: "No. FNSKU labels are built in your browser, and the generator does not upload your FNSKUs, product titles or SKU lists."
      }
    ],
    relatedSlugs: [
      'do-i-need-a-barcode-to-sell-on-amazon',
      'avery-5160-barcode-generator',
      'code-128-barcode-generator',
      'upc-a-barcode-generator',
      'how-to-get-a-barcode-for-your-product',
      'bulk-barcode-generator-excel'
    ]
  },
  {
    slug: 'google-reviews-qr-code-generator',
    name: 'Google Reviews QR Code Generator',
    shortName: 'Google Review QR',
    queryParam: 'symbology=qr-code&wizard=google_review',
    category: 'Smart QR',
    metaTitle: 'Free Google Review QR Code Generator: Open the Review Box',
    metaDescription: 'Make a free QR code that opens your Google review form in one scan. Paste your Place ID or review link, then download SVG or a high-resolution PNG.',
    h1: 'Free Google Reviews QR Code Generator',
    lead: "Make a QR code that opens your Google review box in one scan, so customers can leave a review without searching for your business first.",
    technicalSpec: {
      input: "Your Google review link, or a Place ID that starts with ChIJ",
      placeIdLink: "search.google.com/local/writereview?placeid=… (built for you from a Place ID)",
      opensIn: "Google Maps or the browser; posting a review needs a Google account",
      privacy: "Built in your browser; the generator does not upload your link or Place ID"
    },
    useCases: [
      "Counter and table cards in cafés and restaurants",
      "Receipts and thank-you cards",
      "Follow-up cards from tradespeople and salons",
      "Hotel and holiday-rental welcome sheets"
    ],
    faqs: [
      {
        q: "Where do I find my review link?",
        a: "In your Google Business Profile, look for the option to ask for reviews and copy the link it gives you. Paste it into the generator as it is."
      },
      {
        q: "What is a Place ID, and do I need one?",
        a: "It is Google's ID for your listing and starts with ChIJ. You only need it if you don't have a review link. Paste it and the generator builds the review link."
      },
      {
        q: "Does the app or the browser open?",
        a: "If the Google Maps app is installed, the link usually opens there, where the customer is often already signed in. Otherwise it opens in the phone's web browser. Either way, posting a review needs a Google account."
      },
      {
        q: "Can I ask only happy customers for a review?",
        a: "No. Google's review policy doesn't allow businesses to discourage negative reviews or to ask only satisfied customers. Offer the code to everyone, and don't offer rewards for reviews."
      }
    ],
    relatedSlugs: [
      'google-maps-location-qr-code-generator',
      'wifi-qr-code-generator',
      'whatsapp-qr-code-generator',
      'vcard-qr-code-generator',
      'upi-qr-code-generator',
      'calendar-event-qr-code-generator'
    ]
  },
  {
    slug: 'whatsapp-qr-code-generator',
    name: 'WhatsApp QR Code Generator',
    shortName: 'WhatsApp QR',
    queryParam: 'symbology=qr-code&wizard=whatsapp',
    category: 'Smart QR',
    metaTitle: 'Free WhatsApp QR Code Generator: Direct Chat & wa.me Link',
    metaDescription: 'Free WhatsApp QR code generator. One scan opens a chat with your number and an optional greeting already typed, without saving your number first.',
    h1: 'Free WhatsApp Direct Chat QR Code Generator',
    lead: "Make a QR code that opens a WhatsApp chat with your number, with an optional greeting already typed. Customers don't need to save your number first.",
    technicalSpec: {
      link: "https://wa.me/number?text=… (WhatsApp's click-to-chat link)",
      number: "Full international number, digits only; anything else is removed",
      message: "Optional; the person can edit it before sending",
      privacy: "Built in your browser; the generator does not upload the number or message"
    },
    useCases: [
      "Order and booking signs for small shops and home businesses",
      "Support stickers on products",
      "Event and tour group check-ins",
      "Flyers and business cards"
    ],
    faqs: [
      {
        q: "How do I write the number?",
        a: "Use the full international number without the + or leading zeros, for example 919876543210 for an Indian mobile or 15551234567 for a US one. The generator removes spaces and symbols."
      },
      {
        q: "Does the message send automatically?",
        a: "No. The chat opens with the greeting in the text box, and the person decides whether to send it."
      },
      {
        q: "What happens on a computer or a phone without WhatsApp?",
        a: "The wa.me link opens a WhatsApp page in the browser, which offers WhatsApp Web or the app download."
      },
      {
        q: "Does the generator keep my number?",
        a: "No. The code is built in your browser, and the generator does not upload the number or message."
      }
    ],
    relatedSlugs: [
      'upi-qr-code-generator',
      'wifi-qr-code-generator',
      'vcard-qr-code-generator',
      'google-maps-location-qr-code-generator',
      'google-reviews-qr-code-generator',
      'plain-text-qr-code-generator'
    ]
  },
  {
    slug: 'upi-qr-code-generator',
    name: 'UPI QR Code Generator',
    shortName: 'UPI Payment QR',
    queryParam: 'symbology=qr-code&wizard=upi',
    category: 'Smart QR',
    metaTitle: 'Free UPI QR Code Generator: PhonePe, GPay, Paytm & Amount',
    metaDescription: 'Free UPI QR code generator for your UPI ID. Add a fixed amount, a note or your shop logo. Customers pay with Google Pay, PhonePe, Paytm, BHIM or their bank app.',
    h1: 'Free UPI Scan-to-Pay QR Code Generator',
    lead: "Make a UPI payment QR code for your UPI ID. Add a fixed amount for a bill, leave it open for a shop counter, put a note such as an invoice number, or add your logo. Customers scan it with Google Pay, PhonePe, Paytm, BHIM or their bank's UPI app, check the details and pay.",
    technicalSpec: {
      link: "upi://pay?pa=UPI ID&pn=name&cu=INR&am=amount&tn=note",
      fields: "UPI ID (VPA), payee name, optional amount in rupees, optional note",
      worksWith: "A UPI ID from any bank or UPI app, including a mobile-number UPI ID",
      logo: "Optional; the code switches to the highest error correction so it still scans",
      payments: "Built in your browser; Universal Code Maker never handles the payment"
    },
    useCases: [
      "A counter stand for a shop, kirana store or food stall",
      "Bills and invoices with a fixed amount and the invoice number as the note",
      "Donations for a temple, NGO, society or fundraiser",
      "Table cards in cafés and restaurants",
      "Freelancers and tutors collecting fees"
    ],
    faqs: [
      {
        q: "Which apps can pay with this code?",
        a: "It uses the standard upi://pay link, which UPI apps such as Google Pay, PhonePe, Paytm and BHIM are built to read, as do banks' own UPI apps. Test it with the apps your customers use before printing."
      },
      {
        q: "How do I make a UPI QR code with a fixed amount?",
        a: "Enter the amount in rupees. The payer sees it filled in and only has to confirm. Leave it blank for a shop counter, where every bill is different."
      },
      {
        q: "Can I make a UPI QR code for my shop or business?",
        a: "Yes. Enter your business UPI ID and shop name, leave the amount blank, and print the code on a counter card or sticker. Print your UPI ID in text beside it too, for anyone who prefers to type it."
      },
      {
        q: "Can I use it for donations?",
        a: "Yes. Leave the amount blank so people can give what they like, and put something like Donation or the cause in the note so you can recognise the payments later."
      },
      {
        q: "Does it work with my bank account or my mobile number?",
        a: "It works with any UPI ID. Your bank or UPI app shows your UPI ID; some apps give you one based on your mobile number. Enter that ID exactly as the app shows it. The code doesn't hold your account number."
      },
      {
        q: "Can I add my logo?",
        a: "Yes. Upload your logo in the studio and it goes in the centre of the code. The studio switches to the highest error correction so the code still scans. Keep the logo small and test the printed code."
      },
      {
        q: "What happens if I leave the payee name blank?",
        a: "The code uses Merchant as the name. Use your shop or account name instead, so payers can check they are paying the right person."
      },
      {
        q: "Can I get a UPI payment link instead of a QR code?",
        a: "Yes. Under the form in the studio, open What's inside this code and press Copy text. You get the upi://pay link with your UPI ID, name, amount and note. It opens only on phones with a UPI app, so it suits WhatsApp or SMS messages and payment buttons on a mobile website; on a computer it does nothing."
      },
      {
        q: "Can I turn an existing UPI QR code into a link?",
        a: "Yes. Open our <a href=\"../barcode-scanner.html\">barcode scanner</a> and upload a photo of the code. It shows the upi://pay link inside, including the UPI ID, name and amount, and you can copy it."
      },
      {
        q: "Are there fees?",
        a: "Universal Code Maker charges nothing and never handles the money. The code points to your UPI ID, so payments reach your bank account through UPI. Any charges are set by your bank or payment app, not by us."
      },
      {
        q: "How do I know a customer has paid?",
        a: "Check your own UPI app or bank notification. Don't rely on a screenshot from the customer."
      }
    ],
    relatedSlugs: [
      'barcode-for-products-in-india', 'crypto-qr-code-generator',
      'google-reviews-qr-code-generator',
      'google-maps-location-qr-code-generator',
      'wifi-qr-code-generator',
      'vcard-qr-code-generator',
      'whatsapp-qr-code-generator',
      'plain-text-qr-code-generator'
    ]
  }
,
  {
    slug: 'avery-5160-barcode-generator',
    name: 'Avery 5160 Barcode & QR Code Label Generator',
    shortName: 'Avery 5160',
    queryParam: 'label=open&preset=avery-5160',
    category: 'Retail & POS',
    metaTitle: 'Free Avery 5160 Barcode Generator: 30-Up Label Sheet PDF',
    metaDescription: 'Free barcode and QR code labels on Avery 5160 sheets: 30 labels per US Letter page. Same code on every label, or a different code per label. PDF download.',
    h1: 'Free Avery 5160 Barcode & Label Sheet Generator',
    lead: "Print barcodes and QR codes on Avery 5160 label sheets: 30 labels of 1 × 2-5/8 inches on a US Letter page. Fill the sheet with the same code, or use the batch tool to put a different code on each label.",
    technicalSpec: {
      sheet: "US Letter, 3 columns × 10 rows (30 labels)",
      labelSize: "1 × 2-5/8 in (25.4 × 66.7 mm)",
      alsoSupported: "Avery 5163 (10 per Letter sheet) and Avery L7160 (21 per A4 sheet)",
      modes: "Same code on every label, or a list of up to 200 different codes",
      output: "PDF built in your browser",
      privacy: "Built in your browser; the generator does not upload your codes or labels"
    },
    useCases: [
      "Product and price labels for a small shop",
      "Asset tags and inventory labels",
      "Amazon FNSKU labels",
      "Address or event labels with a QR code"
    ],
    faqs: [
      {
        q: "Can each label have a different barcode?",
        a: "Yes. In the batch tool, paste a list of values or generate a numbered sequence and choose the Avery 5160 sheet. Each value goes on its own label, in order."
      },
      {
        q: "My labels don't line up. What should I check?",
        a: "Print at Actual size or 100%. Fit to page shrinks the layout so labels drift down the sheet. Print one page on plain paper and hold it against a label sheet before using labels."
      },
      {
        q: "Which other Avery sheets work?",
        a: "The tool has layouts for Avery 5160 (and 8160, the same layout), 5163 and L7160. Other products work only if they use exactly the same layout."
      }
    ],
    relatedSlugs: [
      'bulk-barcode-generator-excel',
      'amazon-fba-fnsku-barcode-generator',
      'code-128-barcode-generator',
      'code-39-barcode-generator',
      'upc-a-barcode-generator',
      'how-to-get-a-barcode-for-your-product'
    ]
  },
  {
    slug: 'isbn-book-barcode-generator',
    name: 'ISBN Book Barcode Generator',
    shortName: 'ISBN-13 Bookland',
    queryParam: 'symbology=isbn',
    category: 'Retail & POS',
    metaTitle: 'Free ISBN Book Barcode Generator: Bookland EAN-13 & SVG',
    metaDescription: 'ISBN to barcode, free, for book covers. Enter your 13-digit ISBN and an optional 5-digit price add-on. Download SVG, PNG or EPS for the cover.',
    h1: 'Free ISBN-13 Bookland Barcode Generator',
    lead: "Turn your 13-digit ISBN into a barcode for the back cover of your book, with an optional 5-digit price add-on. The ISBN itself comes from your national ISBN agency; this tool draws the barcode.",
    technicalSpec: {
      input: "A 13-digit ISBN starting 978 or 979, with or without hyphens",
      symbol: "EAN-13 (Bookland), the barcode used for ISBNs",
      priceAddOn: "Optional 5-digit add-on (EAN-5)",
      printSize: "Based on a 0.330 mm narrow bar, as for EAN-13",
      downloads: "SVG, PNG and EPS",
      privacy: "Built in your browser; the generator does not upload your ISBN"
    },
    useCases: [
      "Back covers of self-published books",
      "Replacement barcodes when a cover is redesigned",
      "Small presses printing their own covers"
    ],
    faqs: [
      {
        q: "How do I get a barcode for my book?",
        a: "First get an ISBN from the ISBN agency for your country (in the US that is Bowker). Then enter the 13-digit ISBN here, add a price add-on if your market uses one, and download the file for your cover designer."
      },
      {
        q: "What is the 5-digit add-on?",
        a: "An optional second barcode to the right of the main one. For US prices below $100 the first digit is 5, for dollars, and the rest is the price, so 51995 means $19.95. 90000 means no price is encoded. Choose the currency and type the price above, and the tool fills in the five digits."
      },
      {
        q: "My printer or publishing platform makes a barcode for me. Do I need this?",
        a: "Some print-on-demand services add a barcode to the cover automatically. Check their cover guidelines; if they do, you don't need a separate one."
      },
      {
        q: "Can I use a 10-digit ISBN?",
        a: "Not directly. The barcode uses the 13-digit form. Older 10-digit ISBNs have a 978 equivalent; your ISBN agency's records show it."
      }
    ],
    relatedSlugs: ['check-digit-calculator', 'how-to-get-a-barcode-for-your-product', 'ean-13-barcode-generator', 'upc-vs-ean-13-barcode']
  },
  {
    slug: 'code-39-barcode-generator',
    name: 'Code 39 Barcode Generator',
    shortName: 'Code 39 Asset',
    queryParam: 'symbology=code-39',
    category: 'Logistics & 1D',
    metaTitle: 'Free Code 39 Barcode Generator: Asset Tags & Mod-43 SVG',
    metaDescription: 'Free Code 39 barcode generator for asset tags and inventory labels. Uppercase letters, digits and a few symbols, optional Mod-43 check digit. SVG, PNG, EPS.',
    h1: 'Free Code 39 Asset & Industrial Barcode Generator',
    lead: "Make a Code 39 barcode for asset tags, inventory and older systems that expect it. It takes uppercase letters, digits and a few symbols. The studio can add an optional Mod-43 check digit.",
    technicalSpec: {
      standard: "ISO/IEC 16388",
      characters: "0–9, A–Z (uppercase), space and - . $ / + %",
      startStop: "The * start and stop characters are added for you",
      checkDigit: "Optional Mod-43, in the studio (tick Include Mod-43 Check Digit)",
      quietZone: "At least 10 narrow-bar widths on each side",
      downloads: "SVG, PNG and EPS downloads, plus Avery 5160, 5163 and L7160 label sheets",
      privacy: "Built in your browser; the generator does not upload your asset numbers"
    },
    useCases: [
      "IT and equipment asset tags",
      "Inventory labels for systems that already use Code 39",
      "Library and file labels"
    ],
    faqs: [
      {
        q: "Code 39 or Code 128?",
        a: "Use Code 39 when your system or scanner setup expects it. For anything new, Code 128 is shorter for the same data and takes lowercase letters."
      },
      {
        q: "Should I add the Mod-43 check digit?",
        a: "Only if the system reading the code expects it. If it doesn't, the extra character can end up in the scanned value."
      },
      {
        q: "Why can't I use lowercase letters?",
        a: "Standard Code 39 only has 43 characters: digits, uppercase letters, space and six symbols."
      }
    ],
    relatedSlugs: [
      'code-128-barcode-generator',
      'avery-5160-barcode-generator',
      'bulk-barcode-generator-excel',
      'data-matrix-generator',
      'itf-14-barcode-generator',
      'amazon-fba-fnsku-barcode-generator'
    ]
  },
  {
    slug: 'bulk-barcode-generator-excel',
    name: 'Bulk Barcode Generator from Excel',
    shortName: 'Bulk Excel / CSV',
    queryParam: 'batch=open',
    // UCM-IDEAS-02 idea 4: the studio starts on QR Code, so one plain "open batch" button made QR codes
    // without saying so. Two buttons pick the type before the batch window opens.
    ctas: [
      { label: 'Make QR codes in bulk', query: 'symbology=qr-code&batch=open&batchmode=list' },
      { label: 'Make barcodes in bulk', query: 'symbology=code-128&batch=open' }
    ],
    ctaNote: 'QR codes: paste web addresses or text, one per line. Barcodes: paste numbers or SKUs, or make a numbered series. You can change the code type in the studio, for example to <a href="./data-matrix-generator.html">Data Matrix</a> or <a href="./pdf417-barcode-generator.html">PDF417</a>.',
    category: 'Logistics & 1D',
    metaTitle: 'Free Bulk Barcode & QR Code Generator: Excel and CSV',
    metaDescription: 'Free bulk barcode and QR code generator. Paste a column from Excel or a CSV, or make a numbered series, and download up to 200 codes as a ZIP or label sheets.',
    h1: 'Free Bulk Barcode & QR Code Generator',
    lead: "Make up to 200 barcodes or QR codes at once. Paste a column from Excel or Google Sheets, open a CSV file and choose the column to use, or generate a numbered series. Download them as a ZIP of image files or as Avery label sheets.",
    technicalSpec: {
      input: "Pasted lines, a column you choose from a CSV file or pasted spreadsheet columns, or a numbered series",
      series: "Up to 100 codes: prefix, start number, zero-padding and suffix (e.g. SKU-001 to SKU-100). For ITF-14, EAN-13 and UPC-A: your starting digits, and the rest is filled in",
      limit: "200 values per batch",
      outputs: "ZIP of SVG or PNG files, or Avery 5160, 5163 or L7160 PDF sheets",
      fileNames: "Numbered in order, e.g. 001_SKU-A101.svg",
      checks: "Invalid values (for example a wrong check digit) stop the batch and are listed by line",
      privacy: "Processed in your browser; the generator does not upload your list or your CSV file"
    },
    useCases: [
      "Labels for a whole product range",
      "Numbered asset tags and serial labels",
      '<a href="../index.html?symbology=qr-code&amp;batch=open&amp;batchmode=list">QR codes for a list of web addresses</a>',
      "A sheet of different FNSKU or SKU labels"
    ],
    faqs: [
      {
        q: "How do I get my data in from Excel?",
        a: "Select the column of values in Excel or Google Sheets, copy it, and paste it into the batch box, one value per line. You can also save the sheet as a CSV file and open it with Open CSV file, or paste several columns at once. Then choose the column under Use column. Empty cells are skipped, and the box tells you how many."
      },
      {
        q: "Can I use my Shopify product export?",
        a: "Yes. Open the export with Open CSV file. The first row is read as column names, and the SKU column is chosen for Code 128 and QR codes, or the Barcodes column for EAN-13, UPC-A, ISBN and ITF-14. You can choose another column. If a Barcodes cell lists more than one barcode, the first is used and the box says how many cells that affected. Your file is read in your browser and isn't uploaded."
      },
      {
        q: "What happens if one value is invalid?",
        a: "The batch stops and lists the line numbers with problems, such as a UPC with a wrong check digit, so you can fix them before printing."
      },
      {
        q: "Why the 200 limit?",
        a: "Everything is drawn in your browser, and very large batches can make it slow or unstable. Split longer lists into several batches."
      }
    ],
    relatedSlugs: [
      'avery-5160-barcode-generator',
      'code-128-barcode-generator',
      'code-39-barcode-generator',
      'shopify-barcode-generator',
      'amazon-fba-fnsku-barcode-generator',
      'how-to-get-a-barcode-for-your-product'
    ]
  },
  {
    slug: 'shopify-barcode-generator',
    name: 'Shopify Product Barcode Generator',
    shortName: 'Shopify Barcode',
    queryParam: 'symbology=upc-a&preset=retail-225-125',
    category: 'Retail & POS',
    metaTitle: 'Free Shopify Barcode Generator: Product SKUs & POS Tags',
    metaDescription: 'Free barcode labels for Shopify products. Make UPC-A, EAN-13 or Code 128 barcodes from your product list and print price tags or Avery sheets.',
    h1: 'Free Shopify Product Barcode & SKU Generator',
    lead: "Make barcode labels for your Shopify products: UPC-A or EAN-13 for products with GS1 numbers, Code 128 for your own SKUs. Print 2.25 × 1.25 inch thermal price tags or Avery sheets, and scan them with Shopify POS.",
    technicalSpec: {
      formats: "UPC-A or EAN-13 (GS1 numbers), Code 128 (your own SKUs)",
      labels: "2.25 × 1.25 in thermal price tag, or Avery 5160, 5163 and L7160 sheets",
      bulk: "Open your Shopify product export and choose the column, up to 200 values per batch",
      shopifyField: "Shopify's Barcode field on each variant holds the number",
      privacy: "Built in your browser; the generator does not upload your product list"
    },
    useCases: [
      "Price tags for products in a physical shop",
      "Variant labels for sizes and colours",
      "Labels for stock counts with Shopify POS"
    ],
    faqs: [
      {
        q: "Do I need GS1 barcodes for Shopify?",
        a: "It depends on where you sell. If you only sell on your online store or in-person using Shopify POS, you usually do not need GS1 barcodes; Code 128 labels made from your own SKUs work fine with a scanner. If you list products on Amazon or Walmart, they ask for a GTIN (a UPC or EAN number from GS1) for most products, and both let you request an exemption in some cases. Google Shopping asks for the GTIN only if your product already has one. Check each channel's current requirements before you print."
      },
      {
        q: "How do I make labels for my whole catalogue?",
        a: "Export your products from Shopify admin as a CSV and open the file in the batch tool with Open CSV file. Choose the barcode type; the SKU or Barcodes column is picked for you, and you can choose another. Then choose a label sheet and download the PDF."
      },
      {
        q: "Where does the number go in Shopify?",
        a: "In each product variant, in the Barcode field. Shopify POS scans that number to find the variant."
      }
    ],
    relatedSlugs: [
      'bulk-barcode-generator-excel',
      'avery-5160-barcode-generator',
      'upc-a-barcode-generator',
      'code-128-barcode-generator',
      'ean-13-barcode-generator',
      'how-to-get-a-barcode-for-your-product'
    ]
  }
];

const ENRICHMENTS = {
  "ean-13-barcode-generator": {
    "benefits": [
      {
        "title": "EAN-13 for Product Identifiers",
        "desc": "Turn a GTIN-13 into a barcode graphic for product labels and packaging artwork."
      },
      {
        "title": "Calculate or Check the Last Digit",
        "desc": "Enter 12 data digits to calculate the final digit, or enter all 13 to check it."
      },
      {
        "title": "Vector and Raster Downloads",
        "desc": "Export SVG or EPS for artwork, or PNG for documents and labels."
      }
    ],
    "decisionGuide": [
      {
        "q": "Selling packaged retail goods outside the US?",
        "a": "EAN-13 is the standard checkout barcode for consumer products in supermarkets and retail chains in most countries outside the US and Canada."
      },
      {
        "q": "Selling on Amazon or Google Shopping globally?",
        "a": "Use the product's GTIN-13 for its barcode image. For listing identifiers, exemptions and FBA labels, see the Amazon seller guide linked below."
      },
      {
        "q": "Need barcodes for internal warehouse or asset tracking?",
        "a": "Use an internal identifier in a format such as Code 128 when the code stays inside your own system. Confirm the format and data rules with the warehouse, retailer or platform that will receive it."
      }
    ],
    "legalCaution": {
      "title": "Identifier options and printing checks",
      "points": [
        "GS1 licensing options vary by country; GS1 US offers individual GTINs as well as company prefixes. See the product-barcode guide for obtaining and assigning numbers.",
        "Always keep the quiet zones clear (3.63 mm on the left, 2.31 mm on the right at the target size). Text or artwork inside them, or shortened (truncated) bars, make the barcode harder to scan; GS1 advises against both.",
        "Never print in colour combinations that look low-contrast under red light (e.g., red bars on white, or black bars on green). Checkout scanners use red light, so bars must be dark and the background light. Retailers that test print quality grade it under ISO/IEC 15416."
      ]
    },
    "authorityLinks": [
      {
        "name": "GS1 UK: Check Digits",
        "desc": "How the last digit is calculated and what it checks.",
        "url": "https://www.gs1uk.org/knowledge-hub/standards/what-is-a-check-digit",
        "checked": "2026-12-12"
      },
      {
        "name": "GS1 Sweden: Consumer-Item Sizes",
        "desc": "Application-specific dimensions, bar heights and quiet zones.",
        "url": "https://gs1.se/en/guides/how-to-guides/size-guide/",
        "checked": "2026-12-12"
      },
      {
        "name": "ISO/IEC 15420 International Standard",
        "desc": "The EAN/UPC bar code symbology specification (edition 3, 2025).",
        "url": "https://www.iso.org/standard/84892.html",
        "checked": "2026-12-12"
      }
    ]
  },
  "upc-a-barcode-generator": {
    "benefits": [
      {
        "title": "Check digit done for you",
        "desc": "Type 11 digits and the 12th is calculated with the GS1 Mod-10 rule; type 12 and a wrong last digit is flagged."
      },
      {
        "title": "Print-size aware",
        "desc": "The default bar height follows the GS1 nominal size, and the height control warns when you go below GS1's minimum."
      },
      {
        "title": "Files for print shops",
        "desc": "SVG and EPS keep the bar widths exact at any size; PNG suits documents and labels."
      }
    ],
    "decisionGuide": [
      {
        "q": "Selling in the US or Canada?",
        "a": "UPC-A is the usual choice. Get the number from GS1 US or GS1 Canada first."
      },
      {
        "q": "Selling mainly outside North America?",
        "a": "Use EAN-13. Checkout scanners worldwide read both, but EAN-13 is the norm elsewhere."
      },
      {
        "q": "Labelling an outer shipping carton?",
        "a": "Use ITF-14 rather than UPC-A."
      }
    ],
    "legalCaution": {
      "title": "Rules to know",
      "points": [
        "Making the barcode image doesn't give you the number. Retail UPCs are licensed through GS1, and marketplaces check the number against GS1's records.",
        "Each product variant, such as a size or colour, needs its own number."
      ]
    },
    "authorityLinks": [
      {
        "name": "Wikipedia: Universal Product Code (UPC)",
        "desc": "History, 12-digit encoding structure, and parity check details.",
        "url": "https://en.wikipedia.org/wiki/Universal_Product_Code",
        "checked": "2026-12-11"
      },
      {
        "name": "GS1 US Official Barcode Portal",
        "desc": "Official guide for obtaining genuine US retail barcode prefixes.",
        "url": "https://www.gs1us.org/upcs-barcodes-prefixes/get-a-barcode",
        "checked": "2026-11-23"
      },
      {
        "name": "ISO/IEC 15420 International Standard",
        "desc": "The EAN/UPC bar code symbology specification (edition 3, 2025).",
        "url": "https://www.iso.org/standard/84892.html",
        "checked": "2026-12-12"
      }
    ]
  },
  "code-128-barcode-generator": {
    "benefits": [
      {
        "title": "Letters and numbers",
        "desc": "SKUs like ABC-1042 work as they are, without converting them to digits."
      },
      {
        "title": "Compact for long numbers",
        "desc": "Runs of digits are packed two per symbol, so long numbers stay short."
      },
      {
        "title": "Read by almost any scanner",
        "desc": "Code 128 is one of the most widely supported linear barcodes in warehouses and shops."
      }
    ],
    "decisionGuide": [
      {
        "q": "Internal SKUs, bins or asset tags?",
        "a": "Code 128 is a good default."
      },
      {
        "q": "Products sold in shops?",
        "a": "Checkout systems expect UPC-A or EAN-13 with a GS1 number, not Code 128."
      },
      {
        "q": "A retailer asked for GS1-128 on cartons?",
        "a": "This generator can't make GS1-128. Use a tool that supports FNC1 and GS1 application identifiers."
      },
      {
        "q": "Long value, or no room for a wide barcode?",
        "a": "<a href=\"./data-matrix-generator.html\">Data Matrix</a> fits a serial number into a few millimetres, where a linear barcode won't fit. <a href=\"./pdf417-barcode-generator.html\">PDF417</a> holds several fields in one code."
      }
    ],
    "legalCaution": {
      "title": "Before you print",
      "points": [
        "Leave a clear margin on both sides of the bars; labels cut too close are a common cause of failed scans.",
        "Scan a printed proof with the scanner you will actually use."
      ]
    },
    "authorityLinks": [
      {
        "name": "Wikipedia: Code 128 Barcode",
        "desc": "Complete encoding table, subset A/B/C definitions, and Modulo 103 checksum calculation.",
        "url": "https://en.wikipedia.org/wiki/Code_128",
        "checked": "2026-12-12"
      },
      {
        "name": "ISO/IEC 15417 Standard",
        "desc": "International standard for Code 128 symbology format.",
        "url": "https://www.iso.org/standard/43896.html",
        "checked": "2026-12-13"
      },
      {
        "name": "Precision ID: Code 128 FAQ and General Specifications",
        "desc": "Quiet zone, bar height, smallest bar width and how long a Code 128 barcode is.",
        "url": "https://www.precisionid.com/code-128-faq/",
        "checked": "2026-12-12"
      },
      {
        "name": "TEC-IT: Barcode printing and decoding issues",
        "desc": "Matching bar widths to printer dots, and other print settings that cause failed scans.",
        "url": "https://www.tec-it.com/en/support/faq/barcode/printing-decoding/Default.aspx",
        "checked": "2026-12-12"
      }
    ]
  },
  "itf-14-barcode-generator": {
    "benefits": [
      {
        "title": "Check digit done for you",
        "desc": "Type 13 digits and the 14th is calculated; a wrong 14th digit is flagged."
      },
      {
        "title": "Bearer bars included",
        "desc": "The frame that protects the code on cardboard is drawn automatically."
      },
      {
        "title": "Vector files for box artwork",
        "desc": "SVG and EPS keep exact bar widths for printed cartons."
      }
    ],
    "decisionGuide": [
      {
        "q": "A carton of identical retail units?",
        "a": "ITF-14 is the usual choice."
      },
      {
        "q": "A single product sold in shops?",
        "a": "Use UPC-A or EAN-13 instead."
      },
      {
        "q": "Need batch numbers or dates in the code?",
        "a": "That needs GS1-128, which this generator can't make."
      }
    ],
    "legalCaution": {
      "title": "Rules to know",
      "points": [
        "The 14-digit number comes from your GS1 company prefix; generating the image doesn't license it.",
        "Corrugated board absorbs ink, so print a proof on the real board and scan it."
      ]
    },
    "authorityLinks": [
      {
        "name": "Wikipedia: Interleaved 2 of 5 (covers ITF-14)",
        "desc": "How ITF-14 uses Interleaved 2 of 5 on cartons, and what the bearer bar is for.",
        "url": "https://en.wikipedia.org/wiki/Interleaved_2_of_5",
        "checked": "2026-12-11"
      },
      {
        "name": "ISO/IEC 16390 Standard",
        "desc": "International standard for Interleaved 2 of 5 barcode specifications.",
        "url": "https://www.iso.org/standard/43898.html",
        "checked": "2026-11-29"
      },
      {
        "name": "GS1 UK: How big should an ITF-14 barcode be?",
        "desc": "Bar widths from 0.495 mm to 1.016 mm, the 31.75 mm bar height and bearer bars (reviewed November 2024).",
        "url": "https://gs1uk.org/knowledge-hub/barcodes/how-big-should-an-itf-14-barcode-be",
        "checked": "2026-12-01"
      },
      {
        "name": "GS1 Sweden: Use ITF-14",
        "desc": "Bearer bars, quiet zones and printing ITF-14 on corrugated boxes.",
        "url": "https://gs1.se/en/standards-and-services/use-itf-14/",
        "checked": "2026-12-01"
      }
    ]
  },
  "data-matrix-generator": {
    "benefits": [
      {
        "title": "Very small",
        "desc": "Fits a serial number into a few millimetres, where a linear barcode won't fit."
      },
      {
        "title": "Reads when damaged",
        "desc": "Built-in error correction copes with some scratches and wear."
      },
      {
        "title": "Size picked for you",
        "desc": "The symbol grows only as much as your data needs."
      }
    ],
    "decisionGuide": [
      {
        "q": "Tiny parts or labels?",
        "a": "Data Matrix is a good fit."
      },
      {
        "q": "Regulated medicine or GS1 healthcare packaging?",
        "a": "You need a GS1 Data Matrix, which has <a href=\"./gs1-data-matrix-generator.html\">its own page</a>."
      },
      {
        "q": "People will scan it with phone cameras?",
        "a": "A QR code is the safer choice."
      }
    ],
    "legalCaution": {
      "title": "Before you print",
      "points": [
        "Test the printed code with the scanners that will read it in daily use.",
        "Keep at least one module of clear space around the code."
      ]
    },
    "authorityLinks": [
      {
        "name": "Wikipedia: Data Matrix",
        "desc": "Details on ECC 200 error correction, symbol sizes, and encoding modes.",
        "url": "https://en.wikipedia.org/wiki/Data_Matrix",
        "checked": "2026-12-12"
      },
      {
        "name": "ISO/IEC 16022 Standard",
        "desc": "International standard for Data Matrix 2D barcode symbology.",
        "url": "https://www.iso.org/standard/80926.html",
        "checked": "2026-12-13"
      },
      {
        "name": "KEYENCE: What is a DataMatrix code?",
        "desc": "Symbol sizes, capacity, error correction and how readers find the code.",
        "url": "https://www.keyence.com/ss/products/auto_id/codereader/basic_2d/datamatrix.jsp",
        "checked": "2026-12-12"
      }
    ]
  },
  // UCM-GS1DM-01. Facts and sources: projects/universalcodemaker/80_growth/sources/gs1-data-matrix.md
  "gs1-data-matrix-generator": {
    "decisionGuide": [
      {
        "q": "Not sure which boxes to fill in?",
        "a": "Ask whoever will scan the pack: the medicines regulator, the hospital or the retailer. The rules differ by country and product, and this page does not know yours."
      },
      {
        "q": "Only a serial number for your own parts?",
        "a": "A plain <a href=\"./data-matrix-generator.html\">Data Matrix</a> is simpler and needs no GTIN."
      },
      {
        "q": "Outer cartons?",
        "a": "Many use <a href=\"./itf-14-barcode-generator.html\">ITF-14</a>, which holds the GTIN alone. If yours need the batch or date as well, ask the receiver which code they scan. This site can't make GS1-128."
      }
    ],
    "legalCaution": {
      "title": "When it goes on a pack",
      "points": [
        "Have a printed sample checked by a barcode verification service, such as the one your GS1 office may offer, or with your own verifier. A phone reading it is not enough for regulated products.",
        "Compare the date and batch with the pack itself. The tool can tell that a date exists, not that it is the right one.",
        "This site is not connected to GS1, and it does not approve packaging."
      ]
    },
    "authorityLinks": [
      {
        "name": "GS1: Application Identifiers",
        "desc": "The official list of the numbers in brackets, with the format of each part.",
        "url": "https://ref.gs1.org/ai/",
        "checked": "2026-12-30"
      },
      {
        "name": "GS1 DataMatrix Guideline",
        "desc": "How the code is built, how large to print it and the text beside it.",
        "url": "https://ref.gs1.org/guidelines/datamatrix/",
        "checked": "2026-12-30"
      },
      {
        "name": "GS1 UK: Change of date format for regulated healthcare products",
        "desc": "Why the expiry date needs a real day since 1 January 2025.",
        "url": "https://www.gs1uk.org/insights/news/change-of-date-format-for-regulated-healthcare-products",
        "checked": "2026-12-30"
      }
    ]
  },
  "aztec-code-generator": {
    "benefits": [
      {
        "title": "No margin needed",
        "desc": "Fits in tight spaces because it is found from the centre, not the edges."
      },
      {
        "title": "Compact",
        "desc": "Holds a lot of data in a small square."
      },
      {
        "title": "Size picked for you",
        "desc": "The symbol grows only as much as your data needs."
      }
    ],
    "decisionGuide": [
      {
        "q": "Your own tickets or passes?",
        "a": "Aztec is a good fit, especially on screens."
      },
      {
        "q": "General public scanning with phones?",
        "a": "A QR code is more widely recognised by camera apps."
      }
    ],
    "legalCaution": {
      "title": "Before you use it",
      "points": [
        "Only encode tickets or passes for a system you run or are allowed to issue for.",
        "Test the code on the scanners that will read it."
      ]
    },
    "authorityLinks": [
      {
        "name": "Wikipedia: Aztec Code",
        "desc": "Overview of the bullseye finder, error correction and use on transport tickets.",
        "url": "https://en.wikipedia.org/wiki/Aztec_Code",
        "checked": "2026-12-12"
      },
      {
        "name": "ISO/IEC 24778 Standard",
        "desc": "The ISO standard for Aztec Code.",
        "url": "https://www.iso.org/standard/82441.html",
        "checked": "2026-12-13"
      }
    ]
  },
  "pdf417-barcode-generator": {
    "benefits": [
      {
        "title": "Fits long labels",
        "desc": "The wide, stacked shape suits labels and forms that have more width than height."
      },
      {
        "title": "Adjustable shape",
        "desc": "Change the number of data columns to fit the space."
      },
      {
        "title": "Holds a lot of text",
        "desc": "Several fields fit in one code."
      }
    ],
    "decisionGuide": [
      {
        "q": "Long, flat label or form area?",
        "a": "PDF417 fits well."
      },
      {
        "q": "Small square space?",
        "a": "Data Matrix or QR is more compact."
      }
    ],
    "legalCaution": {
      "title": "Rules to know",
      "points": [
        "Do not use this tool to make or copy identity documents or official credentials.",
        "Test the printed code with the scanner that will read it."
      ]
    },
    "authorityLinks": [
      {
        "name": "Wikipedia: PDF417",
        "desc": "How PDF417 is built: codewords, rows and error correction.",
        "url": "https://en.wikipedia.org/wiki/PDF417",
        "checked": "2026-12-12"
      },
      {
        "name": "ISO/IEC 15438 Standard",
        "desc": "International standard specification for PDF417 stacked linear symbology.",
        "url": "https://www.iso.org/standard/65502.html",
        "checked": "2026-12-13"
      },
      {
        "name": "Microscan (Omron): Fundamentals of PDF417 Symbology",
        "desc": "Technical note (2015) on capacity, rows and columns, error correction levels and the scanners that read PDF417.",
        "url": "https://assets.omron.com/m/4d2d6895740e4ffb/original/Fundamentals-of-PDF417-Symbology.pdf",
        "checked": "2026-12-12"
      }
    ]
  },
  "wifi-qr-code-generator": {
    "benefits": [
      {
        "title": "No password to spell out",
        "desc": "Guests scan and join. Nobody has to read out a long password full of capitals and symbols."
      },
      {
        "title": "Uses the phone's own camera",
        "desc": "Recent iPhones and Android phones read Wi-Fi codes without an extra app."
      },
      {
        "title": "Nothing to keep paying for",
        "desc": "The network details are inside the code, so there is no account or subscription behind it."
      }
    ],
    "decisionGuide": [
      {
        "q": "A café, shop or rental with one guest password?",
        "a": "This is what Wi-Fi QR codes are for. Put it on table cards or the welcome sheet."
      },
      {
        "q": "An office network where everyone logs in?",
        "a": "A Wi-Fi QR code can't hold a username. Set up a guest network with a shared password and make the code for that."
      },
      {
        "q": "You change the guest password often?",
        "a": "Every change needs a new code. Put the code in a frame you can swap rather than printing it on menus."
      }
    ],
    "legalCaution": {
      "title": "Before you print",
      "points": [
        "Only share a network you are allowed to share, such as your own or a guest network your employer approves.",
        "If your router offers a guest network, use it, so visitors are kept apart from your own computers and printers."
      ]
    },
    "authorityLinks": [
      {
        "name": "Wikipedia: QR Code",
        "desc": "Overview of QR code history, error correction and phone scanning.",
        "url": "https://en.wikipedia.org/wiki/QR_code",
        "checked": "2026-12-12"
      },
      {
        "name": "ISO/IEC 18004 Standard",
        "desc": "International standard for the QR Code symbology (2024 edition).",
        "url": "https://www.iso.org/standard/83389.html",
        "checked": "2026-12-13"
      }
    ]
  },
  "vcard-qr-code-generator": {
    "benefits": [
      {
        "title": "No typing for the other person",
        "desc": "Your details land in their contacts app in one scan, spelled the way you spell them."
      },
      {
        "title": "Works without internet",
        "desc": "The contact is inside the code, so saving it does not need a website or a signal."
      },
      {
        "title": "Opens in the contacts app",
        "desc": "iPhone and Android cameras recognise vCard codes and offer to add the contact."
      }
    ],
    "decisionGuide": [
      {
        "q": "Printed business cards?",
        "a": "Yes. Put the code on the back with a white margin around it, at least 2.5 cm wide."
      },
      {
        "q": "Your details change often?",
        "a": "A vCard code can't be changed after printing. A Website URL code that points to your own contact page can stay the same while you update the page."
      },
      {
        "q": "Want to share a photo or portfolio?",
        "a": "Add your website or LinkedIn address to the card. Photos don't fit in a QR code."
      }
    ],
    "legalCaution": {
      "title": "Before you print",
      "points": [
        "Only include details you are happy for anyone holding the card to save.",
        "Scan the printed proof at its final size on an iPhone and an Android phone."
      ]
    },
    "authorityLinks": [
      {
        "name": "Wikipedia: vCard Standard",
        "desc": "vCard syntax, with a table of fields across versions 2.1, 3.0 and 4.0.",
        "url": "https://en.wikipedia.org/wiki/VCard",
        "checked": "2026-12-12"
      },
      {
        "name": "IETF RFC 2426 (vCard 3.0)",
        "desc": "The vCard version this generator writes.",
        "url": "https://datatracker.ietf.org/doc/html/rfc2426",
        "checked": "2026-12-12"
      }
    ]
  },
  "crypto-qr-code-generator": {
    "benefits": [
      {
        "title": "No long address to copy",
        "desc": "Payers scan instead of copying a long address by hand, where one wrong character sends money to the wrong place."
      },
      {
        "title": "Standard payment links",
        "desc": "Uses the BIP-21, EIP-681 and Solana Pay formats that wallet apps are built to read."
      },
      {
        "title": "Public address only",
        "desc": "The code holds nothing that could move your funds."
      }
    ],
    "decisionGuide": [
      {
        "q": "Accepting tips or donations?",
        "a": "Leave the amount blank so people can choose."
      },
      {
        "q": "Billing a fixed amount?",
        "a": "Add the amount, then check it on the payer's screen before they confirm. Crypto payments can't be reversed."
      }
    ],
    "legalCaution": {
      "title": "Before you share it",
      "points": [
        "Check the address on your wallet's receive screen. A wrong character can't be fixed after a payment is sent.",
        "Tax and reporting rules for crypto payments depend on where you live; check them before taking payments for a business."
      ]
    },
    "authorityLinks": [
      {
        "name": "Bitcoin BIP 21: payment URI scheme",
        "desc": "The original bitcoin: payment link format (2012). It is now marked closed and replaced by BIP 321.",
        "url": "https://github.com/bitcoin/bips/blob/master/bip-0021.mediawiki",
        "checked": "2026-12-12"
      },
      {
        "name": "Ethereum EIP-681 Standard",
        "desc": "Ethereum standard for URL format for transaction requests.",
        "url": "https://eips.ethereum.org/EIPS/eip-681",
        "checked": "2026-12-12"
      },
      {
        "name": "Solana Pay Specification",
        "desc": "How Solana Pay transfer request links are written, for SOL and SPL token transfers.",
        "url": "https://github.com/solana-foundation/pay/blob/main/typescript/packages/solana-pay/spec/SPEC.md",
        "checked": "2026-12-12"
      }
    ]
  },
  "email-qr-code-generator": {
    "benefits": [
      {
        "title": "The right subject every time",
        "desc": "A pre-filled subject such as a product model or event name makes incoming mail easy to sort."
      },
      {
        "title": "Sent from their own mail app",
        "desc": "A mailto link opens the scanner's own email app. The message goes from their account, not through this site."
      },
      {
        "title": "No typing the address",
        "desc": "Nobody mistypes your email address from a poster."
      }
    ],
    "decisionGuide": [
      {
        "q": "Support or warranty requests?",
        "a": "Put the model number in the subject so you know which product the message is about."
      },
      {
        "q": "Need a name, order number or photo from people?",
        "a": "A web form collects that more reliably. Use a Website URL code that points to the form."
      }
    ],
    "legalCaution": {
      "title": "Before you print",
      "points": [
        "Use an address someone actually reads, and check it by scanning the printed proof.",
        "Keep the message short. Long text makes the code denser and harder to scan when printed small."
      ]
    },
    "authorityLinks": [
      {
        "name": "IETF RFC 6068 (mailto URI Scheme)",
        "desc": "The IETF specification for mailto: links (Proposed Standard, 2010).",
        "url": "https://datatracker.ietf.org/doc/html/rfc6068",
        "checked": "2026-12-12"
      },
      {
        "name": "Wikipedia: Mailto",
        "desc": "How mailto: links are written, with subject, cc and body examples.",
        "url": "https://en.wikipedia.org/wiki/Mailto",
        "checked": "2026-12-12"
      }
    ]
  },
  "sms-qr-code-generator": {
    "benefits": [
      {
        "title": "No number to type",
        "desc": "People don't have to copy your number off a poster or receipt."
      },
      {
        "title": "Works without data",
        "desc": "Texts go over the mobile network, which helps at venues where mobile data is weak."
      },
      {
        "title": "Your exact wording",
        "desc": "A pre-filled keyword arrives the same way every time, so it is easy to sort or automate."
      }
    ],
    "decisionGuide": [
      {
        "q": "Running a text sign-up list?",
        "a": "Pre-fill the keyword, and follow the consent rules for marketing texts where you operate."
      },
      {
        "q": "Your audience mostly uses WhatsApp?",
        "a": "A WhatsApp QR code opens a chat there instead."
      }
    ],
    "legalCaution": {
      "title": "Rules to check",
      "points": [
        "Marketing texts usually need the person's consent and a clear way to opt out. Check the rules where you operate before you send replies.",
        "Don't ask people to text personal or payment details."
      ]
    },
    "authorityLinks": [
      {
        "name": "IETF RFC 5724 (SMS URI Standard)",
        "desc": "Official RFC standard specification for SMS URI schemes.",
        "url": "https://datatracker.ietf.org/doc/html/rfc5724",
        "checked": "2026-12-12"
      }
    ]
  },
  "phone-call-qr-code-generator": {
    "benefits": [
      {
        "title": "No misdialled numbers",
        "desc": "The number comes from the code, so a digit can't be misread from a fast-moving van."
      },
      {
        "title": "Works without data",
        "desc": "The call goes over the normal phone network once the number is on screen."
      },
      {
        "title": "Always asks first",
        "desc": "Phones confirm before dialing, so nobody calls by accident."
      }
    ],
    "decisionGuide": [
      {
        "q": "Vans, signs and storefronts?",
        "a": "Print it large enough for the distance, and also show the number in plain text."
      },
      {
        "q": "Want people to save your number for later?",
        "a": "A vCard QR code saves your name, number and email to their contacts instead."
      }
    ],
    "legalCaution": {
      "title": "Before you print",
      "points": [
        "Call the number from the printed code once, from a phone on another network.",
        "Show the number in plain text too, for people who can't scan."
      ]
    },
    "authorityLinks": [
      {
        "name": "IETF RFC 3966 (tel: URI Scheme)",
        "desc": "Official RFC specifying the telephone subscriber URI format.",
        "url": "https://datatracker.ietf.org/doc/html/rfc3966",
        "checked": "2026-12-12"
      }
    ]
  },
  "calendar-event-qr-code-generator": {
    "benefits": [
      {
        "title": "No copying dates by hand",
        "desc": "Guests save the title, place and time in one scan instead of typing them into a calendar."
      },
      {
        "title": "Time zones handled",
        "desc": "The time is stored in UTC, so guests travelling in from elsewhere see it at the right hour."
      },
      {
        "title": "No account needed",
        "desc": "The event is inside the code, not on a server, so there is nothing to sign up for."
      }
    ],
    "decisionGuide": [
      {
        "q": "A fixed date on printed invitations?",
        "a": "Good fit. Print the date and time next to the code too."
      },
      {
        "q": "Details still likely to change?",
        "a": "Link to an event web page with a Website URL code instead, and update the page."
      }
    ],
    "legalCaution": {
      "title": "Before you print",
      "points": [
        "Scan the printed proof and check the date, time and place in the calendar app.",
        "Keep the notes short. Long text makes the code dense and harder to scan on small cards."
      ]
    },
    "authorityLinks": [
      {
        "name": "IETF RFC 5545 (iCalendar Standard)",
        "desc": "Official RFC standard specification for electronic calendaring and scheduling.",
        "url": "https://datatracker.ietf.org/doc/html/rfc5545",
        "checked": "2026-12-12"
      },
      {
        "name": "Wikipedia: iCalendar",
        "desc": "How an iCalendar file is laid out, and which calendar apps support it.",
        "url": "https://en.wikipedia.org/wiki/ICalendar",
        "checked": "2026-12-12"
      }
    ]
  },
  "google-maps-location-qr-code-generator": {
    "benefits": [
      {
        "title": "Opens straight in Google Maps",
        "desc": "One scan opens the place in the Google Maps app (or the browser), where visitors tap Directions to get there."
      },
      {
        "title": "Works without an address",
        "desc": "Coordinates can pin a car park, a trailhead or an event gate that has no street address."
      },
      {
        "title": "No address to retype",
        "desc": "Visitors don't type anything, so there is less room for typos or a similarly named street in another town."
      }
    ],
    "decisionGuide": [
      {
        "q": "A shop, restaurant or office with a normal address?",
        "a": "Type the business name and town. Then scan the preview and check it opens your place, not one with a similar name."
      },
      {
        "q": "No address, or an entrance that is hard to find?",
        "a": "Use coordinates for the exact gate or door rather than the middle of the site."
      },
      {
        "q": "Want people to see your reviews and opening hours?",
        "a": "Copy the share link of your Google Maps listing and turn it into a Website URL QR code instead. See the questions below."
      }
    ],
    "legalCaution": {
      "title": "Before you print a batch",
      "points": [
        "Scan the printed code on an iPhone and an Android phone, and check it opens the right place.",
        "Point coordinates at the public entrance, not a private loading dock or the middle of a large building."
      ]
    },
    "authorityLinks": [
      {
        "name": "Google Maps URL Scheme Documentation",
        "desc": "Official developer documentation for universal cross-platform map links.",
        "url": "https://developers.google.com/maps/documentation/urls/get-started",
        "checked": "2026-12-12"
      }
    ]
  },
  "plain-text-qr-code-generator": {
    "benefits": [
      {
        "title": "Just text, no app needed",
        "desc": "The scanner shows the text itself; no website or special app is involved."
      },
      {
        "title": "Readable offline",
        "desc": "The text is inside the code, so a phone can read it without a network connection."
      },
      {
        "title": "Room for a short note",
        "desc": "Up to 2,953 bytes of ordinary text in the largest QR size at error correction level L. Shorter text gives a smaller code that is easier to scan."
      }
    ],
    "decisionGuide": [
      {
        "q": "Machine serial numbers or short instructions?",
        "a": "Good fit. Keep the text short so the code stays easy to scan on small labels."
      },
      {
        "q": "Public keys or wallet addresses?",
        "a": "Fine to share as text. Never encode private keys or recovery phrases: anyone who scans the code can read them."
      }
    ],
    "legalCaution": {
      "title": "Before you print",
      "points": [
        "Anyone with a phone can read a plain text code. Leave out anything you wouldn't print in plain words.",
        "For long text, choose error correction level L or M so the code doesn't become too dense."
      ]
    },
    "authorityLinks": [
      {
        "name": "Wikipedia: QR Code",
        "desc": "QR code versions 1 to 40, error correction levels and the capacity of the largest code.",
        "url": "https://en.wikipedia.org/wiki/QR_code",
        "checked": "2026-12-12"
      },
      {
        "name": "ISO/IEC 18004 Standard",
        "desc": "Official ISO standard for QR Code symbology.",
        "url": "https://www.iso.org/standard/83389.html",
        "checked": "2026-12-13"
      }
    ]
  },
  "amazon-fba-fnsku-barcode-generator": {
    "benefits": [
      {
        "title": "Amazon's label contents",
        "desc": "Product name, FNSKU barcode and condition on each label."
      },
      {
        "title": "Sheet or thermal",
        "desc": "Print 30 per page on Avery 5160 or one at a time on 1 × 2-5/8 inch thermal labels."
      },
      {
        "title": "Different FNSKU per label",
        "desc": "The batch tool fills a sheet with a list of different FNSKUs."
      }
    ],
    "decisionGuide": [
      {
        "q": "Your products already have their own GS1 barcodes?",
        "a": "Amazon's rules on which units need an FNSKU label have changed over time. Check the barcode type shown for each listing in Seller Central before you print."
      },
      {
        "q": "Labelling a few units at a time?",
        "a": "A thermal printer with 1 × 2-5/8 inch labels avoids wasting half-used sheets."
      }
    ],
    "legalCaution": {
      "title": "Amazon rules to check",
      "points": [
        "Amazon's labelling rules change. Check the current Seller Central help pages for your marketplace before sending stock.",
        "Print a test sheet at Actual size and check that the labels line up before printing a full run."
      ]
    },
    "authorityLinks": [
      {
        "name": "Amazon (US): Use Amazon barcodes for FBA",
        "desc": "Label size, contents, placement, printer and label paper rules.",
        "url": "https://sellercentral.amazon.com/help/hub/reference/external/G200141490",
        "checked": "2026-12-11"
      },
      {
        "name": "Amazon (US): FBA barcode choice and labeling FAQ",
        "desc": "The 31 March 2026 change: brand owners and resellers.",
        "url": "https://sellercentral.amazon.com/help/hub/reference/external/GEFKUGES6NSE7CBP",
        "checked": "2026-11-23"
      },
      {
        "name": "Amazon (India): FBA product barcode requirements",
        "desc": "Labelling rules for Amazon.in fulfilment centres.",
        "url": "https://sellercentral.amazon.in/help/hub/reference/external/G201100910",
        "checked": "2026-11-23"
      },
      {
        "name": "Amazon (India): Use Amazon barcodes for FBA",
        "desc": "Printer and label paper rules, including 300 dpi and 24 months.",
        "url": "https://sellercentral.amazon.in/help/hub/reference/external/G200141490",
        "checked": "2026-12-11"
      },
      {
        "name": "Amazon (UK): Use Amazon barcodes for FBA",
        "desc": "The same label rules with sizes in millimetres.",
        "url": "https://sellercentral.amazon.co.uk/help/hub/reference/external/G200141490",
        "checked": "2026-12-11"
      },
      {
        "name": "Amazon (US): Shipping label requirements",
        "desc": "Box ID and pallet label sizes and placement.",
        "url": "https://sellercentral.amazon.com/help/hub/reference/external/G200178470",
        "checked": "2026-12-11"
      }
    ]
  },
  "google-reviews-qr-code-generator": {
    "benefits": [
      {
        "title": "Straight to the review box",
        "desc": "Customers don't have to search for your business and then find the review button."
      },
      {
        "title": "Works from a link or a Place ID",
        "desc": "Paste the review link from your Business Profile, or a Place ID if that is what you have."
      },
      {
        "title": "Print once",
        "desc": "The link is inside the code, so the card keeps working without a subscription."
      }
    ],
    "decisionGuide": [
      {
        "q": "A shop, café or service with a Google Business Profile?",
        "a": "Good fit. Put the card where people wait, such as the counter or the table."
      },
      {
        "q": "Just want people to find you on the map?",
        "a": "A Google Maps location QR code opens your place without the review box."
      }
    ],
    "legalCaution": {
      "title": "Review rules",
      "points": [
        "Ask all customers, not only happy ones, and don't offer discounts or gifts for reviews. Google's policies forbid both, and consumer-protection rules in some countries restrict them too.",
        "Scan the printed card and check it opens your own listing."
      ]
    },
    "authorityLinks": [
      {
        "name": "Google Business Profile Help: Tips to get more reviews",
        "desc": "Google's advice on asking customers for reviews, including with a link or QR code, and its ban on incentives.",
        "url": "https://support.google.com/business/answer/3474122",
        "checked": "2026-12-12"
      },
      {
        "name": "Google: Maps user-contributed content policy",
        "desc": "Google's rules for reviews, including no review gating and no incentives.",
        "url": "https://support.google.com/contributionpolicy/answer/7400114",
        "checked": "2026-12-12"
      }
    ]
  },
  "whatsapp-qr-code-generator": {
    "benefits": [
      {
        "title": "No saving the number first",
        "desc": "The chat opens straight away, without adding you to contacts."
      },
      {
        "title": "A greeting that tells you why",
        "desc": "A pre-filled line such as I'd like to book a table shows you where the customer found the code."
      },
      {
        "title": "Works with WhatsApp Business",
        "desc": "The same link format opens chats with WhatsApp Business numbers."
      }
    ],
    "decisionGuide": [
      {
        "q": "Taking orders or bookings by chat?",
        "a": "Good fit. Pre-fill a greeting that names the product or table."
      },
      {
        "q": "Customers without WhatsApp?",
        "a": "Add an SMS or Phone Call QR code next to it."
      }
    ],
    "legalCaution": {
      "title": "Before you print",
      "points": [
        "Business use of WhatsApp is covered by WhatsApp's own business policies; check them if you send marketing messages.",
        "Scan the printed code and send yourself a test message."
      ]
    },
    "authorityLinks": [
      {
        "name": "WhatsApp Official: How to Use Click to Chat",
        "desc": "Official documentation for the wa.me protocol and URL-encoded messaging parameters.",
        "url": "https://faq.whatsapp.com/5913398998672934",
        "checked": "2026-12-13"
      },
      {
        "name": "WhatsApp Business Messaging Policy",
        "desc": "WhatsApp's rules for businesses that message people, including getting their opt-in first.",
        "url": "https://whatsappbusiness.com/policy/",
        "checked": "2026-12-12"
      }
    ]
  },
  "upi-qr-code-generator": {
    "benefits": [
      {
        "title": "Works with the usual UPI apps",
        "desc": "One code for customers on Google Pay, PhonePe, Paytm, BHIM and bank apps."
      },
      {
        "title": "Fixed amount or open",
        "desc": "Add the amount for a bill or invoice, or leave it open for a shop counter or donations."
      },
      {
        "title": "Your name and logo",
        "desc": "Show your shop name to payers and add your logo in the centre of the code."
      }
    ],
    "decisionGuide": [
      {
        "q": "A shop counter or stall?",
        "a": "Leave the amount blank and add your shop name. Print your UPI ID in text next to the code."
      },
      {
        "q": "A single bill or invoice?",
        "a": "Set the amount and put the invoice number in the note."
      },
      {
        "q": "Collecting donations?",
        "a": "Leave the amount blank and write the cause in the note."
      }
    ],
    "legalCaution": {
      "title": "Before you print",
      "points": [
        "Check your UPI ID letter by letter. Money sent to a wrong ID is hard to get back.",
        "Scan the printed code with two or three UPI apps and check the name and amount they show.",
        "Your bank or payment app may have its own rules for business collections. Check them if you take a lot of payments."
      ]
    },
    "authorityLinks": [
      {
        "name": "NPCI: UPI",
        "desc": "NPCI's page about UPI, the payment system these codes use.",
        "url": "https://www.npci.org.in/product/upi",
        "checked": "2026-12-11"
      }
    ]
  },
  "avery-5160-barcode-generator": {
    "benefits": [
      {
        "title": "Same or different codes",
        "desc": "Fill all 30 labels with one code, or put a list of different codes on the sheet."
      },
      {
        "title": "Any code type",
        "desc": "Barcodes and QR codes from the studio both work on the sheet."
      },
      {
        "title": "Plain PDF",
        "desc": "Print from any PDF viewer; no label software needed."
      }
    ],
    "decisionGuide": [
      {
        "q": "Printing at home or in an office?",
        "a": "Avery 5160 on a laser printer is a simple start."
      },
      {
        "q": "Printing labels every day?",
        "a": "A thermal label printer may be cheaper per label and avoids half-used sheets."
      }
    ],
    "legalCaution": {
      "title": "Before you print",
      "points": [
        "Always print a plain-paper test page at Actual size first.",
        "Amazon advises against inkjet printers for FNSKU labels; use a laser printer for those."
      ]
    },
    "authorityLinks": [
      {
        "name": "Avery 5160 Template",
        "desc": "Avery's official template page for 1\" × 2-5/8\" address labels (30 per sheet).",
        "url": "https://www.avery.com/templates/5160",
        "checked": "2026-12-12"
      }
    ]
  },
  "isbn-book-barcode-generator": {
    "benefits": [
      {
        "title": "Made from your ISBN",
        "desc": "Paste it with or without hyphens; the barcode uses the 13 digits."
      },
      {
        "title": "Price add-on built in",
        "desc": "Add the 5-digit price code next to the main barcode when your market uses one."
      },
      {
        "title": "Files for cover designers",
        "desc": "SVG and EPS stay sharp at any size in cover artwork."
      }
    ],
    "decisionGuide": [
      {
        "q": "Selling through US bookshops?",
        "a": "Add the 5-digit price add-on, or 90000 if you don't want a price printed."
      },
      {
        "q": "Only selling online or through a print-on-demand service?",
        "a": "Check whether the service adds the barcode for you before making one."
      }
    ],
    "legalCaution": {
      "title": "Rules to know",
      "points": [
        "Use an ISBN issued to you by your national ISBN agency. A generated barcode doesn't create a valid ISBN.",
        "Follow your printer's cover guidelines for the barcode's position and size."
      ]
    },
    "authorityLinks": [
      {
        "name": "International ISBN Agency",
        "desc": "The registration authority for ISBN worldwide, working through about 150 national and regional agencies.",
        "url": "https://www.isbn-international.org/",
        "checked": "2026-12-11"
      },
      {
        "name": "Bowker: U.S. ISBN Agency",
        "desc": "The only official source of ISBNs in the US and its territories. It also sells book barcodes.",
        "url": "https://www.myidentifiers.com/",
        "checked": "2026-12-11"
      },
      {
        "name": "ISBN Users' Manual, 7th edition (International ISBN Agency, 2017)",
        "desc": "When a new ISBN is needed (§6.1), why an ISBN is never reused (§7.8), and the ISBN line above the bar code.",
        "url": "https://www.isbn-international.org/node/29",
        "checked": "2026-12-11"
      },
      {
        "name": "BISG: Barcoding Guidelines for the U.S. Book Industry",
        "desc": "Barcode position, size, colours, the ISBN line and the price add-on (updated August 2025).",
        "url": "https://www.bisg.org/barcoding-guidelines-for-the-us-book-industry",
        "checked": "2026-12-01"
      }
    ]
  },
  "code-39-barcode-generator": {
    "benefits": [
      {
        "title": "Simple and widely read",
        "desc": "An old, simple format that most handheld scanners read."
      },
      {
        "title": "Optional check digit",
        "desc": "Add Mod-43 when your system expects it."
      },
      {
        "title": "Label sheets",
        "desc": "Print asset tags on Avery 5160, 5163 or L7160 sheets."
      }
    ],
    "decisionGuide": [
      {
        "q": "An existing system already uses Code 39?",
        "a": "Stay with it so scans match what's in your records."
      },
      {
        "q": "Starting fresh?",
        "a": "Code 128 makes shorter barcodes for the same data."
      }
    ],
    "legalCaution": {
      "title": "Before you print",
      "points": [
        "Check whether your system expects the Mod-43 check digit before printing a batch.",
        "Code 39 gets wide quickly; keep values short for small tags.",
        "Avoid / $ % or + right before a letter. A scanner set to Full ASCII reads the pair as another character, so 42/A comes out as 42!."
      ]
    },
    "authorityLinks": [
      {
        "name": "AIM Standards",
        "desc": "AIM's Technical Symbology Committee wrote barcode standards that were later submitted to ISO.",
        "url": "https://www.aimglobal.org/aim-standards/",
        "checked": "2026-12-12"
      }
    ]
  },
  "bulk-barcode-generator-excel": {
    "benefits": [
      {
        "title": "Straight from a spreadsheet",
        "desc": "Copy a column, paste it, and get one code per line."
      },
      {
        "title": "Checked before printing",
        "desc": "Invalid values are listed by line before any sheet is made."
      },
      {
        "title": "Files in order",
        "desc": "ZIP files are numbered so they stay in the same order as your list."
      }
    ],
    "decisionGuide": [
      {
        "q": "Printing labels?",
        "a": "Choose an Avery sheet so each value gets its own label."
      },
      {
        "q": "Sending files to a designer or printer?",
        "a": "Choose the ZIP of SVG files."
      }
    ],
    "legalCaution": {
      "title": "Before you print",
      "points": [
        "Retail barcodes in your list still need GS1-licensed numbers.",
        "Print one test sheet at Actual size before printing the whole batch."
      ]
    },
    "authorityLinks": [
      {
        "name": "RFC 4180: Common Format and MIME Type for CSV Files",
        "desc": "The usual reference for CSV file layout. It is an informational RFC, not a formal standard.",
        "url": "https://www.rfc-editor.org/rfc/rfc4180.txt",
        "checked": "2026-12-12"
      }
    ]
  },
  "shopify-barcode-generator": {
    "benefits": [
      {
        "title": "Your own SKUs work",
        "desc": "Code 128 labels from your SKUs need no GS1 numbers for in-store use."
      },
      {
        "title": "Whole catalogue at once",
        "desc": "Open your product export and choose the column, up to 200 values per batch."
      },
      {
        "title": "Price-tag size",
        "desc": "A 2.25 × 1.25 inch thermal layout is built in."
      }
    ],
    "decisionGuide": [
      {
        "q": "Selling only in your own shop and online store?",
        "a": "Code 128 from your SKUs is usually enough."
      },
      {
        "q": "Also selling on Amazon or Walmart?",
        "a": "Get GS1 numbers and use UPC-A or EAN-13."
      }
    ],
    "legalCaution": {
      "title": "Rules to know",
      "points": [
        "Retailers check UPCs in the GS1 database; don't print UPCs you haven't licensed.",
        "Shopify suggests a barcode at least 1.5 inches wide and 1 inch tall. On a 2.25 × 1.25 inch tag the barcode comes out a little under 1 inch tall, so test-scan a printed tag first. For a full-size barcode, use 2-inch-tall labels such as Avery 5163.",
        "Test-scan a printed label with your Shopify POS scanner before labelling stock."
      ]
    },
    "authorityLinks": [
      {
        "name": "Shopify Help Center: Barcodes",
        "desc": "Adding a barcode to products and variants, and finding them by scanning in Shopify POS.",
        "url": "https://help.shopify.com/en/manual/products/details/barcodes",
        "checked": "2026-12-11"
      },
      {
        "name": "Shopify Help Center: Exporting products",
        "desc": "Exporting your products to a CSV file.",
        "url": "https://help.shopify.com/en/manual/products/import-export/export-products",
        "checked": "2026-12-11"
      },
      {
        "name": "Walmart Marketplace Learn: Troubleshoot product ID errors",
        "desc": "Every item needs a product ID; license a GTIN from GS1 or request a GTIN exemption.",
        "url": "https://marketplacelearn.walmart.com/guides/Item%20setup/Troubleshooting/Troubleshoot-product-ID-errors",
        "checked": "2026-12-11"
      },
      {
        "name": "Google Merchant Center: About unique product identifiers",
        "desc": "When Google asks for a GTIN, and when a product needs none.",
        "url": "https://support.google.com/merchants/answer/160161",
        "checked": "2026-12-11"
      }
    ]
  },
};

/**
 * Practical guide sections per landing page: how-to steps, printing/size advice, common
 * mistakes and extra FAQs. Optional; pages without an entry simply skip these sections.
 * HTML is allowed in the strings (links, <strong>); keep claims true to what the studio does.
 */
const GUIDES = {
  // UCM-IMP-05 phase 2, page 5 (owner "yes" 2026-12-01). Facts and sources: projects/universalcodemaker/80_growth/sources/itf-14-guide.md
  "itf-14-barcode-generator": {
    "title": "How to make, print and test an ITF-14 carton barcode",
    "howTo": [
      "Use the GTIN-14 assigned to this carton from your GS1 company prefix (see the questions below).",
      "In the tool above, type 13 digits to have the 14th calculated, or all 14 to have it checked. Then choose <strong>Generate barcode</strong>.",
      "Download <strong>SVG</strong> for carton artwork (bar widths stay exact) or <strong>PNG</strong> for documents. For <strong>EPS</strong>, <strong>label sheets</strong> or a different bar height, open the full studio from this page.",
      "Print a proof on the real board or label and scan it before the production run."
    ],
    "print": [
      "<strong>Bar width:</strong> the tool uses 0.495 mm, the smallest GS1 allows, which suits labels and high-quality print. For printing directly on corrugated board, enlarge the barcode so the narrowest bar is at least 0.635 mm (about 128%); GS1's range goes up to 1.016 mm. Larger barcodes have more tolerance.",
      "<strong>Height:</strong> the bars should be 31.75 mm tall, not counting the bearer bars. The tool above uses that height; the studio starts at 40 mm.",
      "<strong>Bearer bars:</strong> the tool draws a full frame about 2 mm thick at its default size. GS1 UK asks for at least 1 mm, and with on-demand printers top and bottom bars are enough; GS1 Sweden asks for 4.8 mm. Follow your customer's labelling rules.",
      "<strong>Quiet zone:</strong> the tool keeps 10 narrow-bar widths of space inside the frame on both sides; do not let artwork cut into it.",
      "<strong>Scaling:</strong> enlarge the SVG or EPS with width and height locked together."
    ],
    "mistakes": [
      "<strong>Using ITF-14 on a product sold at a checkout.</strong> ITF-14 is for cartons that do not pass a checkout; the items inside need EAN-13 or UPC-A.",
      "<strong>Printing the 0.495 mm size straight onto corrugated board.</strong> Enlarge it to at least 0.635 mm bars.",
      "<strong>Shortening the bars</strong> to fit a panel, or cropping the bearer frame.",
      "<strong>Making up a 14-digit number.</strong> It must come from your GS1 company prefix."
    ],
    "moreFaqs": [
      {
        "q": "What bar width should I use?",
        "a": "Between 0.495 mm and 1.016 mm. Below 0.635 mm only on labels or high-quality print; for direct print on corrugated board use 0.635 mm or more. This tool starts at 0.495 mm, so enlarge the SVG or EPS for corrugated board."
      },
      {
        "q": "How thick should the bearer bars be?",
        "a": "GS1 UK asks for at least 1 mm; GS1 Sweden asks for 4.8 mm. The tool draws about 2 mm at its default size, and enlarging the barcode makes them thicker. If your customer has labelling rules, follow them."
      }
    ]
  },
  // UCM-IMP-05 phase 2, page 4 (owner "yes" 2026-12-01). Facts and sources: projects/universalcodemaker/80_growth/sources/code-128-guide.md
  "code-128-barcode-generator": {
    "title": "How to make, print and test a Code 128 label",
    "howTo": [
      "Type the SKU, location or number in the tool above, exactly as your system stores it. Letters, digits, spaces and punctuation all work; the check character is added for you.",
      "Choose <strong>Generate barcode</strong>, then download <strong>SVG</strong> for label software or <strong>PNG</strong> for documents.",
      "For <strong>EPS</strong>, <strong>Avery label sheets</strong> or a different bar height, open the full studio from this page; Code 128 is selected.",
      "Print one label on the real printer and stock, and scan it with the scanner that will read it, before printing the rest."
    ],
    "print": [
      "<strong>Label printers:</strong> set the narrow bar to whole printer dots. On a 203 dpi printer that is 2 dots (0.250 mm); on a 300 dpi printer, 3 dots (0.254 mm). The SVG uses 0.353 mm bars, about 2.8 dots at 203 dpi, so set the module width in your label software rather than stretching the image.",
      "<strong>Quiet zone:</strong> keep clear space on each side of at least 10 bar widths or 0.25 inch, whichever is greater.",
      "<strong>Height:</strong> at least 15% of the barcode's length or 0.25 inch, whichever is greater. The tool above uses 22.85 mm; in the studio you can set it.",
      "<strong>Length:</strong> each character adds 11 bar widths, so long values make long barcodes; at 0.25 mm bars a 10-character SKU is about 36 mm plus the quiet zones.",
      "<strong>Laser and inkjet printers:</strong> turn off toner saving and print at the printer's highest resolution."
    ],
    "mistakes": [
      "<strong>Stretching the image to fit the label width.</strong> Change the module width in the label software, or shorten the value.",
      "<strong>Cutting the quiet zone</strong> with a label edge or a nearby line of text.",
      "<strong>Scaling a PNG</strong> instead of using SVG or EPS; bars blur and widths drift.",
      "<strong>Expecting GS1-128.</strong> This tool makes plain Code 128; GS1-128 needs FNC1 and Application Identifiers (see the questions below)."
    ],
    "moreFaqs": [
      {
        "q": "How long will my barcode be?",
        "a": "Each character takes 11 bar widths, plus 35 for the start, check and stop characters. At 0.25 mm bars, 10 characters come to about 36 mm, plus the quiet zones (at least 0.25 inch each side). Long runs of digits are packed two per character, so number-only values are shorter."
      },
      {
        "q": "What size should the bars be on my label printer?",
        "a": "A whole number of printer dots: 2 dots (0.250 mm) on 203 dpi, 3 dots (0.254 mm) on 300 dpi. The smallest commonly quoted bar width for Code 128 is 7.5 mil (0.19 mm); check your scanner's manual."
      }
    ]
  },
  // UCM-IMP-05 phase 2, page 3 (owner "yes" 2026-12-01). Facts and sources: projects/universalcodemaker/80_growth/sources/data-matrix-guide.md
  "data-matrix-generator": {
    "title": "How to make, print and test a Data Matrix code",
    "howTo": [
      "Type your text in the tool above, for example a serial or part number. Shorter text makes a smaller code.",
      "Check <strong>What's inside this code</strong>: it shows exactly what a scanner will read.",
      "Download <strong>SVG</strong> for labels and print files, or <strong>PNG</strong> (2× or 4×) for documents. The full studio also exports EPS and lets you fix the size under <strong>Squares (rows × columns)</strong> so every label in a series has the same size.",
      "Print one label and scan it with the camera-based scanner that will read it before printing the rest."
    ],
    "print": [
      "<strong>How big it prints:</strong> the size is the number of modules times the module size. This page's SVG uses 0.71 mm modules, so a short serial number (14 × 14 modules) is about 1 cm square, plus the margin. At 0.25 mm modules a 10 × 10 code is 2.5 mm square.",
      "<strong>Scaling:</strong> resize the SVG with width and height locked together. Check the smallest module your scanner reads in its manual before making it tiny.",
      "<strong>Margin:</strong> keep at least 1 module of clear space on every side; the tool on this page adds 10.",
      "<strong>Scanners:</strong> Data Matrix is found with image processing, so it needs a camera-based (2D) scanner.",
      "<strong>Contrast:</strong> dark modules on a light background; test the printed label, not the screen."
    ],
    "mistakes": [
      "<strong>Using it for GS1 DataMatrix on medicines or regulated products.</strong> This page makes plain Data Matrix. Use the <a href=\"./gs1-data-matrix-generator.html\">GS1 Data Matrix generator</a> for those.",
      "<strong>Cutting off the margin</strong> when placing the code on a label or part.",
      "<strong>Printing too small for the scanner</strong> after scaling down.",
      "<strong>Letting Auto pick different sizes across a series</strong> when labels must match: choose a fixed size in the studio."
    ],
    "moreFaqs": [
      {
        "q": "What is a DMC code?",
        "a": "DMC is short for Data Matrix code. ECC 200 is the version in use today, and it is the one this page makes. It makes plain Data Matrix codes. Medicines and other regulated packaging usually need a <a href=\"./gs1-data-matrix-generator.html\">GS1 Data Matrix</a>."
      },
      {
        "q": "How much text fits in a Data Matrix?",
        "a": "Up to 3,116 digits, 2,335 letters and digits, or 1,556 bytes in the largest square symbol (144 × 144 modules). Labels usually hold far less, and less data gives a smaller code."
      },
      {
        "q": "Can I make a rectangular Data Matrix?",
        "a": "Yes, in the full studio. The six sizes are <a href=\"../index.html?symbology=data-matrix&amp;size=8x18&amp;data=SN1042\">8 × 18</a> (up to 10 digits or 6 letters), <a href=\"../index.html?symbology=data-matrix&amp;size=8x32&amp;data=SN1042\">8 × 32</a> (20 or 13), <a href=\"../index.html?symbology=data-matrix&amp;size=12x26&amp;data=SN1042\">12 × 26</a> (32 or 22), <a href=\"../index.html?symbology=data-matrix&amp;size=12x36&amp;data=SN1042\">12 × 36</a> (44 or 31), <a href=\"../index.html?symbology=data-matrix&amp;size=16x36&amp;data=SN1042\">16 × 36</a> (64 or 46) and <a href=\"../index.html?symbology=data-matrix&amp;size=16x48&amp;data=SN1042\">16 × 48</a> (98 or 72). Mixed text and symbols fit less. Each link opens the studio with that size and a sample serial number. The tool on this page makes squares."
      },
      {
        "q": "Is a Data Matrix code the same as a QR code?",
        "a": "No. Both are 2D codes made of small squares, but they are different formats with their own standards: Data Matrix is ISO/IEC 16022 and QR Code is ISO/IEC 18004. You can tell them apart by their edges and corners: a QR code has a square position pattern in three of its corners, while a Data Matrix code has an L-shaped frame and dotted lines around its edges. If people will scan your code with a phone, test it with the phones they use. The <a href=\"../barcode-scanner.html\">scanner on this site</a> reads both."
      }
    ]
  },
  // UCM-GS1DM-01. Facts and sources: projects/universalcodemaker/80_growth/sources/gs1-data-matrix.md
  "gs1-data-matrix-generator": {
    "title": "How to make, print and test a GS1 Data Matrix",
    "howTo": [
      "Type the GTIN from the product's barcode. If a digit is wrong, the tool usually notices, because the last digit is worked out from the others.",
      "Add the expiry date, batch and serial number if the pack needs them. Capital and small letters count as different, so type the batch exactly as it is printed on the pack.",
      "Press <strong>Generate barcode</strong>, then <strong>Check it scans</strong>. The check also makes sure the code is marked as GS1.",
      "Download <strong>SVG</strong> for the pack design and copy the text to print beside the code. Label sheets, EPS and a list of many codes are in the full studio.",
      "Print one pack or label at full size and have it checked before the rest."
    ],
    "print": [
      "<strong>Size:</strong> each small square prints 0.495 mm wide. GS1 asks for 0.396 to 0.990 mm on medicines scanned at a pharmacy till. Packs scanned only in hospitals can go smaller, down to 0.254 mm.",
      "<strong>Warehouses:</strong> packs that are also scanned in general distribution need squares of 0.750 mm or more. Scale the SVG to 152%, with width and height locked together.",
      "<strong>Margin:</strong> keep at least 1 module of clear space on every side. The picture from this page has 10.",
      "<strong>Text beside the code:</strong> GS1 recommends printing what the code holds next to it. It is not part of the picture, so you can place it where the pack has room.",
      "<strong>Colours:</strong> dark squares on a light, plain background."
    ],
    "mistakes": [
      "<strong>Making a plain Data Matrix with brackets typed in.</strong> It scans on a phone and shows the same text, but it lacks the GS1 marker.",
      "<strong>Leaving the day out of the expiry date.</strong> Since 1 January 2025, GS1 no longer allows day 00 for regulated healthcare products. This page always asks for a full date.",
      "<strong>One serial number on every pack.</strong> A serial number belongs to a single pack. Make a list in the studio instead.",
      "<strong>Shrinking the code to fit</strong> without checking the size of the small squares."
    ],
    "moreFaqs": [
      {
        "q": "Can I make many codes at once, each with its own serial number?",
        "a": "Yes, in the <a href=\"../index.html?symbology=gs1-data-matrix\">full studio</a>. Put one code on each line, with the numbers in brackets, for example (01)09506000134352(17)271231(10)ABC123(21)SN0001. You get a ZIP of images or a sheet of labels."
      },
      {
        "q": "Can I use other GS1 numbers, such as a production date?",
        "a": "Yes, in the studio. Type them in brackets the same way: (11) is the production date and (15) is the best before date. GS1's list, linked below, has the rest."
      },
      {
        "q": "Which characters can a batch or serial number have?",
        "a": "Up to 20: letters A to Z, digits and common signs such as - . / and _. Spaces and accented letters are not allowed. GS1 does allow brackets, but this tool refuses them because it uses brackets to tell the parts apart."
      },
      {
        "q": "How do I read a GS1 Data Matrix?",
        "a": "Open the <a href=\"../barcode-scanner.html\">scanner on this site</a> with a photo or your camera. It lists the product number, expiry date, batch and serial number separately."
      }
    ]
  },
  // UCM-IMP-05 phase 2, page 2 (owner "yes" 2026-12-01, option 1). Facts and sources: projects/universalcodemaker/80_growth/sources/isbn-guide.md
  "isbn-book-barcode-generator": {
    "title": "ISBN to barcode: how to make, print and test it",
    "howTo": [
      "Get the ISBN for this exact edition and format from your national ISBN agency. A hardback, a paperback and an e-book each need their own ISBN.",
      "Type it above <strong>with the hyphens your agency gave you</strong>, so the tool can print the \"ISBN …\" line above the barcode. The tool checks the last digit and stops if it is wrong.",
      "If your shops want a price barcode, choose the currency and type the price on the cover. The tool fills in the 5-digit code, for example <strong>51999</strong> for US$19.99 or <strong>90000</strong> for no price.",
      "Download <strong>SVG</strong> for the cover designer (the full studio also exports EPS); PNG is for documents.",
      "Print a proof of the cover and scan the barcode with a phone app or scanner before the print run."
    ],
    "print": [
      "<strong>Size:</strong> the tool makes the barcode at 100%. The US book industry guidelines (BISG) allow 80% to 200%; offset printing rarely needs more than 100%.",
      "<strong>Full bar height:</strong> do not shorten the bars to fit; BISG says truncation should be avoided. The tool warns if the bars are shorter than full height.",
      "<strong>Position:</strong> bottom of the back cover. The International ISBN Agency recommends the lower right; BISG asks for the bottom of the symbol to sit 1/4 inch above the edge.",
      "<strong>Colours:</strong> dark bars on a light background, never the reverse. Black or dark blue bars on white work; avoid blue or black backgrounds. On a dark cover, put the barcode in a white box. No border around the barcode.",
      "<strong>ISBN line:</strong> the tool prints \"ISBN 978-…\" with hyphens above the barcode, about 9 point at 100%, as the ISBN manual and BISG ask."
    ],
    "mistakes": [
      "<strong>One ISBN for every format.</strong> Each format or edition needs its own ISBN, and a used ISBN can never be reused for another book.",
      "<strong>Shrinking the barcode to fit a tight design,</strong> below 80% or with shortened bars.",
      "<strong>A barcode in a box or on a coloured panel</strong> that makes the background dark or blue.",
      "<strong>A price add-on that no longer matches the cover price.</strong> Use 90000 if you do not want a price in the barcode, after checking with your retailers."
    ],
    "moreFaqs": [
      {
        "q": "Does a reprint need a new ISBN?",
        "a": "Not if nothing changes: an unchanged reprint in the same format keeps its ISBN. A new edition or a new format needs a new one (ISBN Users' Manual, §6.1)."
      },
      {
        "q": "Do I have to include the price add-on?",
        "a": "In the US, BISG now lets publishers leave it out after agreeing with their trading partners; some retailers still require it. 90000 means \"no price\". Check with your distributor."
      }
    ]
  },
  // UCM-IMP-05 phase 2, page 1 (owner "yes" 2026-12-01). Facts and sources: projects/universalcodemaker/80_growth/sources/pdf417-guide.md
  "pdf417-barcode-generator": {
    "howTo": [
      "Type your text in the tool above, one item per line (for example an order number, a batch and a storage zone). Shorter text makes a smaller code.",
      "Check <strong>What's inside this code</strong>: it shows exactly what a scanner will read.",
      "To change the shape, open the full studio and set <strong>Data Columns</strong>: more columns for a wide, short label, fewer for a narrow, tall one. The data stays the same; only the shape changes.",
      "Download <strong>SVG</strong> for label software and print files, or <strong>PNG</strong> (2× or 4×) for documents. The full studio also exports EPS.",
      "Print one label and scan it with the scanner your system uses before printing the rest."
    ],
    "print": [
      "<strong>Row height:</strong> each row is drawn 3 modules tall, the minimum the PDF417 standard allows. Resize the image with width and height locked together; squashing it makes the rows too short.",
      "<strong>Margin:</strong> keep at least 2 modules of clear space on every side. This tool adds 10 modules by default.",
      "<strong>Module width:</strong> check the smallest module your scanner can read in its manual. Microscan's examples use 10 mil (0.254 mm).",
      "<strong>Scanners:</strong> PDF417 is read by 2D imagers, raster laser scanners and some linear scanners. Test with the one that will read it.",
      "<strong>Print at 100%:</strong> \"fit to page\" in a print dialog can shrink the code below what your scanner reads."
    ],
    "mistakes": [
      "<strong>Stretching the image to fill a box.</strong> Change the shape with Data Columns in the studio instead.",
      "<strong>Cutting off the margin</strong> when placing the code on a label.",
      "<strong>Putting too much on one label.</strong> A PDF417 can hold up to about 1,850 text characters, but long text makes a large, dense code. Keep only what the reader needs.",
      "<strong>Not testing the printed label</strong> with the actual scanner before a batch run."
    ],
    "moreFaqs": [
      {
        "q": "How much text fits in a PDF417?",
        "a": "Up to about 1,850 text characters or 2,710 digits in the largest symbol (up to 90 rows and 30 data columns). A label usually holds far less, and less text gives a smaller code that is easier to print and read."
      },
      {
        "q": "Which error correction level does it use?",
        "a": "The tool picks it for you: level 2 for short text, rising to level 5 for long text, and higher when the symbol has spare room. PDF417 has levels 0 to 8; higher levels let a scanner recover more damaged parts but make the code larger."
      }
    ]
  },
  "upi-qr-code-generator": {
    "title": "How UPI QR codes work, and how to use them safely",
    "howTo": [
      "Find your <strong>UPI ID</strong> in your UPI app, usually under your profile. It looks like <em>name@bank</em>.",
      "Type it into the tool above with your <strong>shop name</strong>. Leave the amount empty for a counter code; fill it only for one fixed bill.",
      "Scan the QR with your own phone. Your UPI app should show your shop name. Check it before printing.",
      "Ask a friend to pay you <strong>₹1</strong> and check that it reaches your bank account.",
      "Download the poster, print it, and put it where customers stand to pay."
    ],
    "print": [
      "<strong>Size:</strong> A5 suits a counter stand and A4 suits a wall. Print it large enough to scan easily from where customers stand, and test it with your phone before putting it up.",
      "<strong>Paper:</strong> black on white. A matte laminate or a plastic sleeve protects it; a glossy cover can reflect light and make scanning harder.",
      "<strong>Placement:</strong> at the counter, around chest height, where a customer's phone can reach it easily. Replace it if it fades or tears.",
      "<strong>UPI ID in text:</strong> keep it under the code, as the poster does, for customers who prefer to type it."
    ],
    "mistakes": [
      "<strong>A wrong letter in the UPI ID.</strong> Money sent to a wrong ID is hard to get back, so always test with a ₹1 payment.",
      "<strong>Leaving an old code up after changing your bank or UPI ID.</strong> The code always points to the ID inside it. Print a new one.",
      "<strong>A fixed amount on a counter code.</strong> Every customer would be asked for the same amount. Leave the amount empty.",
      "<strong>Trusting a payment screenshot.</strong> Check your own UPI app or bank message before handing over goods."
    ],
    "moreFaqs": [
      {
        "q": "Do I need my UPI PIN to receive money?",
        "a": "No. UPI asks for your PIN only to approve money leaving your account. You never need to enter your PIN, or scan a code, to receive money. If someone asks you to do that to receive a payment, it is a scam."
      },
      {
        "q": "How is this different from the QR my UPI app gives me?",
        "a": "Both work. Many UPI apps can show a QR for your account. This page lets you choose the shop name shown to customers, add a fixed amount when you need one, and print a poster in the size you want."
      },
      {
        "q": "Can customers pay from any bank?",
        "a": "Yes, if their bank supports UPI and they use a UPI app. The money goes to the bank account linked to your UPI ID."
      }
    ]
  },
  "google-maps-location-qr-code-generator": {
    "howTo": [
      "Type your <strong>place name or address</strong>, for example <em>\"Blue Door Café, 12 High Street, Leeds\"</em>. Search for it in Google Maps first and copy the wording that finds the right result.",
      "For a spot with no address (an event entrance, a car park, a trailhead), fill in <strong>latitude and longitude</strong> instead. In Google Maps, long-press the exact spot (right-click on a computer) and copy the numbers shown.",
      "Coordinates are used if both are filled in; otherwise the place name or address is searched.",
      "Choose <strong>Make QR code</strong>, scan the preview with your phone and check that Google Maps opens the right place.",
      "Download <strong>SVG</strong> or <strong>PNG</strong> for flyers, signs and business cards."
    ],
    "print": [
      "<strong>Size:</strong> at least <strong>2 cm (0.8 in)</strong> wide for flyers and cards read up close; for a door or window sign read from 1–2 metres away, about 10–20 cm (4–8 in). This follows a common rule of thumb, not part of the QR standard: make the code at least a tenth of the scanning distance. Test-scan at the real distance before printing.",
      "<strong>Add a line of text</strong> such as <em>\"Scan for directions\"</em> and the address, so people know what the code does and can still find you without scanning.",
      "<strong>Keep the white border</strong> around the code, and print dark on light."
    ],
    "mistakes": [
      "<strong>A vague place name</strong> that matches several places (\"Main Street Café\"). Add the street and town, or use coordinates.",
      "<strong>Coordinates in the wrong order.</strong> Latitude comes first (north–south, −90 to 90), then longitude (east–west, −180 to 180).",
      "<strong>Pinning the middle of a big site</strong> instead of the visitor entrance.",
      "<strong>Not test-scanning on both iPhone and Android</strong> before printing."
    ],
    "moreFaqs": [
      {
        "q": "Does the QR code open Google Maps or Apple Maps?",
        "a": "Google Maps. If the Google Maps app is installed it opens there; otherwise the place opens in the phone's web browser on Google Maps. It does not open Apple Maps or Waze."
      },
      {
        "q": "I already have a Google Maps share link. Can I use that?",
        "a": "Yes. In Google Maps, tap Share and copy the link, then make a Website link QR code with it. That opens the exact place you shared, including its name and reviews."
      },
      {
        "q": "Will the QR code still work if my business moves?",
        "a": "It keeps pointing to the old place, because the location is stored in the code itself. Make and print a new code after a move."
      }
    ]
  },
  "amazon-fba-fnsku-barcode-generator": {
    // UCM-SELL-01 R1 (2026-12-11): Amazon label sizes, from 80_growth/sources/product-and-amazon-guides.md
    // ("FNSKU page practical guide" section; Seller Central pages read in a browser 2026-12-11).
    "title": "How to make, print and check FNSKU labels",
    "howTo": [
      "Copy the <strong>FNSKU</strong> shown for your listing in Seller Central.",
      "Open the generator with the button above. It opens Code 128 with the <strong>Amazon FBA / FNSKU</strong> label preset. Paste the FNSKU as the code.",
      "In the label maker, type the product name in <strong>Product / Item Title</strong> and check the condition in <strong>Location / Footnote</strong>. It starts as New; change it for used or refurbished stock.",
      "For label sheets, pick yours in the size list (30 per US Letter sheet, or A4 with 21, 24, 27, 40 or 44 per sheet) and choose <strong>Label Sheet (PDF)</strong>. For a thermal printer choose <strong>Print Thermal Roll</strong>; for one label, <strong>Single PDF</strong> or <strong>300 DPI PNG</strong>. Every label on a sheet gets the same FNSKU, so make one sheet per product.",
      "Print at <strong>Actual size / 100%</strong>, scan one printed label, then label your units."
    ],
    "print": [
      "<strong>Label size:</strong> Amazon allows labels between 1 × 2 in and 2 × 3 in (it gives 1 × 3 in and 2 × 2 in as examples). This preset is 1 × 2-5/8 in, the 30-per-sheet size.",
      "<strong>Sheets Seller Central prints:</strong> 30 per US Letter sheet (1 × 2-5/8 in), and on A4 21 per sheet (63.5 × 38.1 mm), 24 (63.5 × 33.9 mm, among other sizes), 27 (63.5 × 29.6 mm), 40 (52.5 × 29.7 mm) and 44 (48.5 × 25.4 mm). The label maker has the 30-per-sheet Letter layout and the A4 layouts for 21, 24 (63.5 × 33.9 mm), 27, 40 and 44 per sheet.",
      "<strong>White space:</strong> Amazon asks for 0.25 in at the sides and 0.125 in at the top and bottom, around the barcode and around the label's text. The preset keeps this space.",
      "<strong>Printer:</strong> laser or thermal, not inkjet. Amazon's India and UK pages add two points: print at 300 dpi or more, and labels must stay readable and scannable for 24 months.",
      "<strong>Scale:</strong> set printer scaling to None or 100%.",
      "<strong>Test sheet first:</strong> label sheets of the same size differ slightly between brands. Print one page on plain paper and hold it against your label sheet before you print on labels. The A4 40-per-sheet layout has no margins, and many printers can't print right to the paper edge, so check the outer labels on that test page.",
      "<strong>Box and pallet labels are different:</strong> Amazon makes the box ID labels for each shipment in Seller Central: 3⅓ × 4 in, or 4 × 6 in if you choose thermal paper (Amazon US). Each pallet needs four pallet labels, one at the top centre of each side. This tool doesn't make them."
    ],
    "mistakes": [
      "<strong>A label on a curve or corner</strong> of the package, or closer than 0.25 in to the packaging edge.",
      "<strong>Smudged print, or a label on a reflective surface.</strong> Amazon lists barcodes that cannot be scanned as a common problem.",
      "<strong>The wrong label on a unit.</strong> Amazon counts a barcode that doesn't match the product as a mislabelled unit.",
      "<strong>Printer scaling left on \"Fit to page\"</strong>. Amazon asks for scaling set to None or 100%, so the labels print at their real size."
    ],
    "moreFaqs": [
      {
        "q": "What size are Amazon FNSKU labels?",
        "a": "Amazon allows labels from 1 × 2 in to 2 × 3 in. The common sheet is 30 per US Letter page, 1 × 2-5/8 in each, which is what this tool makes. On A4, Seller Central also prints 21, 24, 27, 40 and 44 labels per sheet."
      },
      {
        "q": "What size is an Amazon box label?",
        "a": "Amazon makes the box ID labels for each shipment: 3⅓ × 4 in, or 4 × 6 in if you print on thermal paper (Amazon US help). They are separate from the FNSKU labels on each unit, and this tool doesn't make them."
      }
    ]
  },
  "avery-5160-barcode-generator": {
    "title": "How to print QR codes and barcodes on Avery 5160 labels",
    // UCM-IDEAS-02 idea 5: a real label from our own label maker (tools: made 2026-12-11 with the studio's
    // default QR, which reads as https://universalcodemaker.com) and a button that opens it with QR Code.
    "example": {
      "src": "../assets/examples/avery-5160-qr-label.png",
      "width": 394,
      "height": 150,
      "alt": "An Avery 5160 label with a QR code on the left and the words Scan to see our menu, Table 12 on the right",
      "caption": "One label made with the label maker, Split layout. The QR code on it opens this site.",
      "ctaLabel": "Open a QR label sheet",
      "ctaQuery": "symbology=qr-code&label=open&preset=avery-5160"
    },
    "howTo": [
      "Make your code in the studio: any of the 11 formats, including <strong>QR codes</strong> for links, Wi-Fi, contact cards or Google reviews. For QR codes, keep the content short (a short link rather than a long one) so the dots stay big enough for a small label.",
      "Open the <strong>Physical Label Maker</strong> and choose <strong>Avery® 5160 — 30 Labels / Sheet</strong>. The button above opens it with this preset.",
      "Pick the <strong>Split</strong> layout to put a QR code on the left and your title, price or SKU on the right. Barcodes work in the other layouts too.",
      "Click <strong>Label Sheet (PDF)</strong>. Every label on the sheet gets the same design. To print only the code, without text, use <strong>Print Avery PDF Label Sheet</strong> in the studio instead (1 to 300 labels).",
      "Print one page on plain paper at <strong>Actual size / 100%</strong>, hold it against a label sheet to check the alignment, then print on the labels and scan one with your phone."
    ],
    "print": [
      "<strong>QR size:</strong> on a 1-inch-tall 5160 label, the Split layout prints the QR code about <strong>22 mm (0.88 in)</strong> square, including the white border it needs. By the common rule of thumb (code at least a tenth of the scanning distance; not part of the QR standard) that suits a phone held up to about 20 cm (8 in) away. It's too small for posters or signs; test-scan a printed label.",
      "<strong>No logo on tiny QR codes:</strong> a centre logo switches the code to the highest error correction, which makes the pattern denser. Leave it out on labels this small.",
      "<strong>Retail barcodes:</strong> a 1-inch label is shorter than an EAN-13 or UPC-A at GS1's target size (bars 22.85 mm plus the digits). Use a smaller size within GS1's range, or a taller label such as Avery 5163.",
      "<strong>Printer:</strong> 5160 labels are made for laser printers and 8160 for inkjet printers. Both are the same size and use the same template.",
      "<strong>Scale:</strong> print at Actual size (100%). \"Fit to page\" shrinks the page, and the labels drift out of line further down the sheet."
    ],
    "mistakes": [
      "<strong>Printing with \"Fit to page\" or \"Shrink to printable area\"</strong> switched on.",
      "<strong>Long QR content on a small label</strong>, such as a long tracking link or Wi-Fi password. The dots get too small to scan reliably; use a shorter link.",
      "<strong>Inkjet labels in a laser printer, or the other way round.</strong> Toner may not fuse to inkjet stock, and inkjet ink can smear on laser labels.",
      "<strong>Printing a full pack before test-scanning</strong> one printed label."
    ],
    "moreFaqs": [
      {
        "q": "Can I put a QR code on Avery 5160 labels?",
        "a": "Yes. Make the QR code in the studio, open the label maker with the Avery 5160 preset and choose the Split layout. The QR code prints about 22 mm (0.88 in) square with your text beside it, on all 30 labels of the sheet."
      },
      {
        "q": "Which QR code types work on small labels?",
        "a": "Short ones scan best at this size: a website or Google review link, a phone number, or a short text. Wi-Fi codes with long passwords and full contact cards hold more data, so their dots get smaller; test-scan a printed label before printing a whole pack."
      }
    ]
  },
  "upc-a-barcode-generator": {
    "howTo": [
      "Get your 12-digit product number (GTIN-12) from <strong>GS1 US</strong> (or GS1 Canada). Depending on how many products you have, you can license a company prefix or, in the US, buy single GTINs. Our guide <a href=\"./how-to-get-a-barcode-for-your-product.html\">How to get a barcode for your product</a> walks through it.",
      "Open the studio with <strong>UPC-A</strong> selected (the button above does this) and type the first <strong>11 digits</strong>. The 12th check digit is calculated for you. If you enter all 12, the studio checks the last one. Got a 13-digit number instead? That's an EAN-13: see <a href=\"./upc-vs-ean-13-barcode.html\">UPC vs EAN-13</a>.",
      "Keep the human-readable digits under the bars switched on, as retail packaging needs them.",
      "Scan the preview with the built-in <a href=\"../barcode-scanner.html\">barcode scanner</a> or a phone to confirm it reads back the right 12 digits.",
      "Download <strong>SVG</strong> for packaging artwork, or print label sheets with the Avery label maker."
    ],
    "print": [
      "<strong>Size:</strong> GS1 sets the size by the width of the narrowest bar (the X-dimension). At the target of <strong>0.330 mm</strong>, a UPC-A is <strong>37.29 mm (1.468 in) wide</strong> including its margins, with bars <strong>22.85 mm (0.900 in) high</strong>. You can scale it between 0.264 mm and 0.660 mm (often called 80% to 200%); don't go below the minimum for retail checkout.",
      "<strong>Margins:</strong> keep a blank quiet zone of 9 bar-widths on each side (about 3 mm at 100%). Don't let text, borders or artwork touch the bars.",
      "<strong>Height:</strong> don't cut the bars shorter to save space. GS1 US advises against this (\"truncating\") because it makes the barcode harder to scan at the checkout.",
      "<strong>Colours:</strong> black or dark blue bars on white work best. Red bars don't scan, because red-light checkout scanners see red as white.",
      "<strong>Resize the SVG, not a small PNG.</strong> Stretching a low-resolution image makes the bar widths uneven."
    ],
    "mistakes": [
      "<strong>Buying cheap UPCs from resellers</strong> for products sold on Amazon or in US retail chains. GS1 US says retailers check UPCs in the GS1 database and a number associated with another company risks rejection; Amazon.in says it removes listings whose UPCs don't match GS1.",
      "<strong>Using one UPC for several variants.</strong> Each size, colour, flavour or pack count needs its own number.",
      "<strong>Putting UPC-A on outer shipping cartons.</strong> Cartons use ITF-14 or GS1-128 instead.",
      "<strong>Not test-scanning a printed proof</strong> before a full print run."
    ],
    "moreFaqs": [
      {
        "q": "How do I get a UPC code for my product?",
        "a": "Get the number from GS1 US (or GS1 Canada), the organisations that run the UPC system. They license company prefixes, and GS1 US also sells single GTINs, with no yearly renewal fee, for sellers with only a few products. Once you have the number, making the barcode image here is free."
      },
      {
        "q": "Do I need a different UPC for each size or colour?",
        "a": "Yes. Every product variant that is sold separately, such as each size, colour, flavour or pack count, needs its own number, so stores and marketplaces can tell them apart."
      },
      {
        "q": "Is a GTIN-12 the same as a UPC?",
        "a": "The GTIN-12 is the 12-digit number. UPC-A is the barcode that carries it. People often say \"UPC\" for both. Systems that expect 13 digits store the number with a leading zero, and systems that expect 14 digits add two leading zeros. It is still the same product number."
      },
      {
        "q": "Can I make a UPC-E barcode here?",
        "a": "Not yet. This generator makes full-size UPC-A. UPC-E is a shortened 8-digit form for very small packs, and only some UPC-A numbers can be compressed into it."
      }
    ]
  },
  "wifi-qr-code-generator": {
    "howTo": [
      "Open the studio with the <strong>Wi-Fi</strong> QR type selected (the button above does this).",
      "Type the <strong>network name (SSID)</strong> exactly as your phone shows it. Names are case-sensitive, and spaces count.",
      "Choose the <strong>security type</strong>: <em>WPA / WPA2 / WPA3</em> for almost every home and business router, <em>WEP</em> only for very old routers, or <em>None</em> for an open network.",
      "Enter the <strong>password</strong>, and tick <strong>Hidden Network</strong> if your router doesn't broadcast its name.",
      "Scan the preview with your phone camera (or the built-in <a href=\"../barcode-scanner.html\">barcode scanner</a>) and join the network once, before you print anything.",
      "Download <strong>SVG</strong> for print shops and signs, or <strong>PNG</strong> at 2× or 4× for documents, then print."
    ],
    "print": [
      "<strong>Size:</strong> print the code at least <strong>2.5 cm (1 in)</strong> wide for a table card read up close. A common rule of thumb (not part of the QR standard) is a scanning distance of up to about 10× the code's width, so a 3 cm code suits roughly 30 cm. Test-scan at the real distance.",
      "<strong>Margin:</strong> keep the white border (quiet zone) around the code. Cropping it off is the most common reason a printed code won't scan.",
      "<strong>Contrast:</strong> dark code on a light background. Light-on-dark (inverted) codes fail on some Android phones.",
      "<strong>Surface:</strong> matte paper or a matte laminate. Glossy lamination causes glare under ceiling lights.",
      "Add a short line of text such as <em>\"Scan to join our Wi-Fi\"</em> and the network name, so guests know what the code is for and can still type it if needed."
    ],
    "mistakes": [
      "<strong>Changing the password later.</strong> The password is inside the code, so the old code stops working. Make and print a new one whenever you change it.",
      "<strong>A typo in the network name</strong>, or the wrong capitalisation. The phone looks for exactly what's in the code.",
      "<strong>Company networks that ask for a username and password</strong> (WPA2/WPA3-Enterprise). Standard Wi-Fi QR codes are made for a single shared password, so use a guest network instead.",
      "<strong>Printing before testing.</strong> Scan the final file on at least one iPhone and one Android phone first."
    ],
    "moreFaqs": [
      {
        "q": "What happens to the QR code if I change my Wi-Fi password?",
        "a": "It stops working, because the password is stored inside the code itself (there's no server in between). Create a new code with the new password and replace the printed one."
      },
      {
        "q": "Does a Wi-Fi QR code work for 5 GHz and 6 GHz networks?",
        "a": "Yes. The code contains the network name, security type and password, not a frequency band. The phone joins that network the same way it would if you typed the details."
      },
      {
        "q": "Can I test the code before printing it?",
        "a": "Yes. Point your phone camera at the preview on screen, or upload the downloaded image to our free in-browser barcode scanner, which shows exactly what the code contains."
      }
    ]
  },
  "vcard-qr-code-generator": {
    "howTo": [
      "In the tool above, enter your name and a phone number or email. Company, job title, website and address are in the box you can open below them. Leave out anything you don't want on the card.",
      "Write the phone number in <strong>international format</strong> with the country code, for example <em>+1 555 019 2834</em> or <em>+44 20 7946 0000</em>.",
      "Scan the preview with your phone and check that <strong>Add to Contacts</strong> shows every field correctly.",
      "Download <strong>SVG</strong> for business cards and print design, or <strong>PNG</strong> for email signatures and slides. For colours or a logo, open the full studio from this page."
    ],
    "print": [
      "<strong>Business cards:</strong> a standard card is 85 × 55 mm (3.5 × 2 in). Print the code at least <strong>2.5 cm (1 in)</strong> wide, with a clear white margin around it.",
      "<strong>Fewer fields scan faster.</strong> A vCard is plain text inside the code, so every extra field makes the pattern denser. Name, phone, email and website are usually enough.",
      "<strong>Contrast:</strong> keep the code dark on a light background, even if your card design is dark. Put the code on a white panel.",
      "<strong>Logo:</strong> if you add a logo in the centre, the studio switches to the highest error correction level automatically. Keep the logo small and test the final print."
    ],
    "mistakes": [
      "<strong>Phone numbers without the country code.</strong> They may dial the wrong number, or none, when scanned abroad.",
      "<strong>Testing on screen only.</strong> Always scan the printed proof at its final size, especially on small cards.",
      "<strong>Expecting to edit it later.</strong> The contact details are stored in the code itself, so a new job title or phone number needs a new code.",
      "<strong>Adding a photo.</strong> Photos are far too large for a QR code. Share them through your website or LinkedIn link instead."
    ],
    "moreFaqs": [
      {
        "q": "Will a vCard QR code work on both iPhone and Android?",
        "a": "Yes. The iPhone Camera app and Android camera or Google Lens recognise vCard codes and offer to add the contact. We write vCard 3.0, which both read."
      },
      {
        "q": "Can I change the details after printing?",
        "a": "No. The details are stored inside the code, so there is no server or subscription behind it, and also no way to edit it. If something changes, generate a new code."
      },
      {
        "q": "Can I put my photo or logo in the contact card?",
        "a": "A photo can't fit inside a QR code. You can place a small logo in the centre of the code itself as decoration; it isn't added to the saved contact."
      }
    ]
  },
  "ean-13-barcode-generator": {
    "moreFaqs": [
      {
        "q": "What size should I print an EAN-13 barcode?",
        "a": "At GS1's target size (narrowest bar 0.330 mm) it is 37.29 mm wide including the margins, with bars 22.85 mm high. The smallest allowed for retail checkout (0.264 mm bars) is 29.83 mm wide with 18.28 mm bars; the largest is twice the target. Always keep the margins and the full bar height."
      },
      {
        "q": "Can a US store scan an EAN-13 barcode?",
        "a": "Yes. Scanners in the US and Canada read EAN-13 as well as UPC-A, and a UPC-A number is simply an EAN-13 with a leading zero. Some US retailers still ask suppliers for UPC-A, so check your retailer's requirements."
      },
      {
        "q": "Can I use EAN-13 barcodes for my own stock or inventory without GS1?",
        "a": "For stock-room bins and company assets, Code 128 can carry your own SKU or asset number. Choose a format your inventory software and scanners accept."
      }
    ]
  }
};

// Long-form guide pages (pages/<slug>.html). They answer the questions people search before they
// need a tool, then link into the matching generators. Same chrome as the landing pages.
const ARTICLES = [
  checkDigitArticle,
  staticDynamicArticle,
  {
    "slug": "barcode-for-products-in-india",
    "name": "How to Get a Barcode for Products in India",
    "badge": "Seller Guide",
    "queryParam": "symbology=ean-13",
    "metaTitle": "How to Get a Barcode for Products in India: GS1 India Guide",
    "metaDescription": "How to get GS1 barcodes for products in India: documents, fees, the MSME refund for micro-manufacturers, Amazon.in rules, and how to make the barcode.",
    "dateModified": "2026-12-30",
    "h1": "How to Get a Barcode for Products in India",
    "lead": "To sell packaged products through shops and online marketplaces in India, you usually need a barcode number from GS1 India, the only body that issues numbers starting with 890. This guide covers the documents, what it costs, the MSME refund, Amazon.in, and how to make the barcode once you have your number.",
    "datePublished": "2026-11-23",
    "sources": [
      { "name": "GS1 India", "url": "https://www.gs1india.org/", "checked": "2026-11-23" },
      { "name": "GS1 India: Register for barcodes", "url": "https://www.gs1india.org/register-for-barcodes", "checked": "2026-11-23" },
      { "name": "GS1 India: MSME barcode reimbursement", "url": "https://www.gs1india.org/msme", "checked": "2026-11-23" },
      { "name": "Amazon.in Seller Central: FBA product barcode requirements", "url": "https://sellercentral.amazon.in/help/hub/reference/external/G201100910", "checked": "2026-11-23" },
      { "name": "Amazon.in Seller Central: Requirements for product UPCs and GTINs", "url": "https://sellercentral.amazon.in/help/hub/reference/external/G200317470", "checked": "2026-11-23" }
    ],
    "relatedSlugs": [
      "how-to-get-a-barcode-for-your-product",
      "do-i-need-a-barcode-to-sell-on-amazon",
      "ean-13-barcode-generator",
      "upi-qr-code-generator",
      "amazon-fba-fnsku-barcode-generator",
      "avery-5160-barcode-generator"
    ],
    "ctas": [
      {
        "href": "../index.html?symbology=ean-13",
        "label": "Make an EAN-13 barcode in the studio"
      },
      {
        "href": "./upi-qr-code-generator.html#upi-onpage",
        "label": "Make a UPI QR for your shop"
      }
    ],
    "sections": [
      {
        "id": "short-answer",
        "h2": "The short answer",
        "html": "\n        <ol>\n          <li><strong>Register with GS1 India.</strong> It is the only authorised body in India for barcodes starting with 890. You need your PAN, a GST certificate (or partnership deed) and a cancelled cheque.</li>\n          <li><strong>Pay for a plan.</strong> The fee depends on your turnover, how many numbers you need (100, 1,000, 10,000 or 1,00,000) and for how long. Micro-manufacturers registered with MSME can claim up to 80% of the fees back for the first 3 years.</li>\n          <li><strong>Give each product its own number</strong>: every size, flavour and pack count gets a different one.</li>\n          <li><strong>Make the barcode image</strong> as an EAN-13 from your number. That part is free here.</li>\n        </ol>"
      },
      {
        "id": "who-issues",
        "h2": "Who gives barcode numbers in India",
        "html": "\n        <p>Barcode numbers for retail products come from GS1, a non-profit organisation with offices in many countries. In India that is <a href=\"https://www.gs1india.org/\" target=\"_blank\" rel=\"noopener noreferrer\">GS1 India</a>, and it says it is the only authorised body in India to provide barcodes starting with 890.</p>\n        <p>The number is what you pay for. The barcode image (the black and white bars) is just a way of printing that number, and any accurate barcode generator, including this one, can draw it for free.</p>"
      },
      {
        "id": "register",
        "h2": "How to register with GS1 India",
        "html": "\n        <p>GS1 India's <a href=\"https://www.gs1india.org/register-for-barcodes\" target=\"_blank\" rel=\"noopener noreferrer\">registration page</a> lists three steps:</p>\n        <ol>\n          <li><strong>Get your documents ready:</strong> the company's PAN card (or the proprietor's PAN for a proprietorship), a GST registration certificate (a partnership deed also works for partnerships), and a cancelled cheque of the company.</li>\n          <li><strong>Check the fee</strong> with GS1 India's calculator: choose your annual turnover band, the number of barcodes and the number of years.</li>\n          <li><strong>Fill in the registration form</strong> and pay online, by NEFT, or by demand draft or pay order.</li>\n        </ol>\n        <p>The registration page also notes that each company or brand applies separately. Registration includes access to GS1 India's DataKart platform, where you allocate your numbers and manage product data.</p>"
      },
      {
        "id": "cost",
        "h2": "What it costs",
        "html": "\n        <p>The fee has four parts: a one-time registration fee, a subscription fee for the period you choose, an interest-free security deposit that is refunded, and taxes. GS1 India says the subscription depends on your turnover, the number of barcodes and the subscription period. Its current fee table took effect on 1 October 2026.</p>\n        <p><strong>Example (checked 12 October 2026):</strong> 100 barcodes for one year, turnover up to ₹5 crore, came to " + GS1_FEES.indiaFirstYear + ": ₹27,000 registration + ₹13,000 subscription + 18% GST + ₹3,000 security deposit. Longer terms and larger plans cost more. Use <a href=\"https://www.gs1india.org/register-for-barcodes\" target=\"_blank\" rel=\"noopener noreferrer\">GS1 India’s calculator</a> for your own figure.</p>\n        <p>Choose the plan size carefully: you pick 100, 1,000, 10,000 or 1,00,000 numbers, and GS1 India says that number can't be changed later; for more numbers you register again. Renew the subscription before it expires to keep using your numbers.</p>"
      },
      {
        "id": "msme",
        "h2": "MSME refund for micro-manufacturers",
        "html": "\n        <p>Under a Ministry of MSME scheme described on <a href=\"https://www.gs1india.org/msme\" target=\"_blank\" rel=\"noopener noreferrer\">GS1 India’s MSME page</a>, micro-manufacturing enterprises registered with MSME can get <strong>80%</strong> of the one-time registration fee and the annual recurring fees reimbursed for the first 3 years. The refund is capped at " + GS1_FEES.indiaRefundCap + " and applies to the 100 and 1,000 barcode plans.</p>\n        <p>You register with GS1 India and pay its fees first. Then you apply to your nearest MSME Development Institute (MSME-DI) with its application form, your GS1 India allotment letter, the invoice and the receipt. The MSME-DI decides each claim, so check the MSME page for the current steps before you count on it.</p>"
      },
      {
        "id": "free",
        "h2": "Can I get a barcode for free?",
        "html": "\n        <p>The image, yes: making the barcode from your number costs nothing here. The number itself, no: retail barcode numbers in India come from GS1 India for a fee.</p>\n        <p>Be careful with sellers offering cheap numbers. GS1's records show the company each number is licensed to, so a resold number usually points to someone else's company, not yours.</p>\n        <p>If the code is only for your own stock room, bins or assets, you don't need a GS1 number: use your own codes in <a href=\"./code-128-barcode-generator.html\">Code 128</a>.</p>"
      },
      {
        "id": "amazon-in",
        "h2": "Barcodes and UPC codes for Amazon India",
        "html": "\n        <p>Amazon India (Amazon.in) asks for a product ID, such as an EAN or UPC, when you add a product that nobody sells there yet. Amazon.in says it checks UPCs against the GS1 database, so get your number from GS1 and not from a reseller.</p>\n        <ul>\n          <li><strong>Listing:</strong> if another seller already sells the product on Amazon.in, you can add your offer without a product ID.</li>\n          <li><strong>FBA stock:</strong> Amazon.in labels units with FNSKUs by default, so put an FNSKU label on each unit you send to its warehouses (books in the stickerless programme are the exception). You can make them with our <a href=\"./amazon-fba-fnsku-barcode-generator.html\">FNSKU label generator</a>.</li>\n          <li><strong>Shipping yourself:</strong> Amazon.in asks for FNSKU labels on units you send to its fulfilment centres; a new listing still needs its product ID either way.</li>\n        </ul>\n        <p>Details and sources: <a href=\"./do-i-need-a-barcode-to-sell-on-amazon.html\">Do I need a barcode to sell on Amazon?</a> and <a href=\"https://sellercentral.amazon.in/help/hub/reference/external/G201100910\" target=\"_blank\" rel=\"noopener noreferrer\">Amazon.in’s FBA barcode requirements</a> and <a href=\"https://sellercentral.amazon.in/help/hub/reference/external/G200317470\" target=\"_blank\" rel=\"noopener noreferrer\">product ID requirements</a>.</p>"
      },
      {
        "id": "make",
        "h2": "Make the barcode once you have your number",
        "html": "\n        <p>GS1 India numbers are 13 digits, printed as an <strong>EAN-13</strong> barcode. Enter your number in our <a href=\"./ean-13-barcode-generator.html\">EAN-13 generator</a>: it checks the last digit and gives you SVG, EPS or PNG files. For sheets of labels, use the <a href=\"./avery-5160-barcode-generator.html\">Avery 5160 page</a>.</p>\n        <ul>\n          <li>Print it at a size within the GS1 range and keep the blank margins either side. The <a href=\"./how-to-get-a-barcode-for-your-product.html\">product barcode guide</a> gives the standard size.</li>\n          <li>Scan a printed sample with our <a href=\"../barcode-scanner.html\">barcode scanner</a> and check every digit before printing packaging.</li>\n          <li>Taking UPI payments at a shop counter? Our <a href=\"./upi-qr-code-generator.html#upi-onpage\">UPI QR maker</a> makes a printable counter poster.</li>\n        </ul>"
      }
    ],
    "faqs": [
      {
        "q": "My product is food. Is the barcode process different?",
        "a": "The GS1 India registration is the same. Food packaging labels have their own rules, set by Indian food and packaging regulators rather than by the barcode, so check those separately."
      },
      {
        "q": "How many barcode numbers do I need?",
        "a": "One for each product you sell separately: every size, flavour, colour and pack count needs its own number. Count your products and variants, allow for new ones, then pick the plan size, because it can’t be changed later."
      },
      {
        "q": "Can I use a barcode number bought from a reseller?",
        "a": "It is risky. GS1's records show the company each number is licensed to, and numbers bought from resellers are usually registered to someone else, so they won't match your brand."
      },
      {
        "q": "Do I need a GS1 barcode for products I only sell in my own shop?",
        "a": "Not necessarily. For your own shelves and stock, your own codes in Code 128 work with a scanner. You need GS1 numbers when other retailers or marketplaces ask for them."
      },
      {
        "q": "Do I have to renew?",
        "a": "Yes. The subscription covers the period you choose, and you renew it to keep using your numbers. GS1 India’s website has a Subscription Renewal page."
      }
    ]
  },
  {
    slug: 'how-to-get-a-barcode-for-your-product',
    name: 'How to Get a Barcode for Your Product',
    badge: 'Seller Guide',
    queryParam: 'symbology=ean-13',
    metaTitle: 'How to Get a Barcode for Your Product (GTIN Guide)',
    metaDescription: 'Step-by-step guide to getting product barcodes: official GS1 pricing (' + GS1_FEES.usSingle + ' single GTIN), EAN-13 vs UPC-A, check digit calculation, and free vector generation.',
    h1: 'How to Get a Barcode for Your Product',
    lead: 'For a retail product, first obtain or confirm the product identifier your retailer requires. Then make the barcode image that carries it. This guide explains the difference between a GTIN and its barcode, how to choose the matching generator, and what to check before printing.',
    datePublished: '2026-10-07',
    dateModified: '2026-12-30',
    sources: [
      { name: 'GS1 General Specifications Standard, Release 26.0 (5.2, 5.12.2.2, 7.9.1, symbol table)', url: 'https://ref.gs1.org/standards/genspecs/', checked: '2026-11-23' },
      { name: 'GS1 GTIN Management Standard, Release 1.1', url: 'https://ref.gs1.org/standards/gtin-management/', checked: '2026-11-23' },
      { name: 'GS1 Sweden: Guidelines for size', url: 'https://gs1.se/en/guides/how-to-guides/size-guide/', checked: '2026-11-23' },
      { name: 'GS1: Solution provider 2D readiness (Ambition 2027)', url: 'https://ref.gs1.org/sme-guidance/solution-provider-2d-readiness/', checked: '2026-11-23' },
      { name: 'GS1 US: Get a barcode (fees)', url: 'https://www.gs1us.org/upcs-barcodes-prefixes/get-a-barcode', checked: '2026-12-01' },
      { name: 'GS1 US: What is a Company Prefix?', url: 'https://www.gs1us.org/upcs-barcodes-prefixes/what-is-a-prefix', checked: '2026-11-23' },
      { name: 'GS1 US: What is a GTIN?', url: 'https://www.gs1us.org/upcs-barcodes-prefixes/what-is-a-gtin', checked: '2026-11-23' },
      { name: 'GS1 Canada: The 2005 Sunrise Date for North American Companies (March 2003)', url: 'https://www.gs1ca.org/files/edu_sunrise2005executivesummary_v1_en.pdf', checked: '2026-11-23' },
      { name: 'GS1 UK fees (owner check of the GS1 UK fee page)', url: 'https://www.gs1uk.org/', checked: '2026-11-23' },
      { name: 'GS1 India: Register for barcodes', url: 'https://www.gs1india.org/register-for-barcodes', checked: '2026-11-23' },
      { name: 'Amazon: Listing requirements, Product IDs (GTINs)', url: 'https://sellercentral.amazon.com/help/hub/reference/external/G200317470', checked: '2026-11-23' },
      { name: 'Amazon: Use Amazon barcodes for FBA', url: 'https://sellercentral.amazon.com/help/hub/reference/external/G200141490', checked: '2026-11-23' },
      { name: 'Amazon: Guidelines for UPC and GTIN', url: 'https://sellercentral.amazon.com/help/hub/reference/external/G5JQC6VY6BVYWDPT', checked: '2026-11-23' },
      { name: 'Amazon.in: Requirements for product UPCs and GTINs', url: 'https://sellercentral.amazon.in/help/hub/reference/external/G200317470', checked: '2026-11-23' },
    ],
    relatedSlugs: ['check-digit-calculator', 
      'barcode-for-products-in-india',
      'upc-vs-ean-13-barcode',
      'ean-13-barcode-generator',
      'upc-a-barcode-generator',
      'do-i-need-a-barcode-to-sell-on-amazon',
      'shopify-barcode-generator',
      'itf-14-barcode-generator'
    ],
    ctas: [
      { href: '../index.html?symbology=ean-13', label: 'Make an EAN-13 barcode' },
      { href: '../index.html?symbology=upc-a', label: 'Make a UPC-A barcode' }
    ],
    sections: [
      {
        id: 'short-answer',
        h2: 'The short answer',
        html: `
        <ol>
          <li><strong>Check the receiving retailer or marketplace's requirements.</strong> Confirm the identifier type, who assigns it and whether an exception applies.</li>
          <li><strong>Obtain or confirm the assigned number.</strong> For GS1 identifiers, use the organisation serving your country and check its current licensing options.</li>
          <li><strong>Match the number to its carrier.</strong> Use EAN-13 for a GTIN-13 and UPC-A for a GTIN-12. Check how your recipient expects any padded database representation to be supplied.</li>
          <li><strong>Make the image, then check the file and printed proof.</strong> Compare the decoded number with the source record before printing in volume.</li>
        </ol>
        <p>For stock-room bins or company assets, see <a href="#internal-use">internal identifiers</a>.</p>

        <figure class="ean-diagram">
          <svg class="ean-diagram-art diagram-wide" viewBox="0 0 1000 240" role="img" aria-labelledby="product-pipeline-title product-pipeline-desc">
            <title id="product-pipeline-title">Product barcode creation pipeline: from GS1 GTIN to printed packaging</title>
            <desc id="product-pipeline-desc">4-step visual flow: 1. License official GTIN from GS1; 2. Assign unique variant GTIN per SKU; 3. Generate vector barcode in Universal Code Maker; 4. Test scan and proof print before mass production.</desc>
            <defs>
              <marker id="pipe-arrow" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto-start-reverse">
                <path d="M1 1L5 3L1 5" fill="none" stroke="var(--optic-blue)" stroke-width="1.2"/>
              </marker>
            </defs>

            <!-- Card 1: License GTIN -->
            <g transform="translate(10, 15)">
              <rect width="220" height="210" rx="8" fill="var(--surface-alt)" stroke="var(--border-subtle)"/>
              <rect x="16" y="16" width="60" height="20" rx="4" fill="var(--optic-blue-tint)"/>
              <text x="46" y="30" font-family="var(--font-mono, monospace)" font-size="11" font-weight="700" fill="var(--optic-blue)" text-anchor="middle">STEP 1</text>
              <text x="16" y="60" font-family="var(--font-heading, sans-serif)" font-size="16" font-weight="700" fill="var(--text-primary)">License GTIN</text>
              <text x="16" y="80" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-secondary)">Official GS1 Registry</text>
              <path d="M16 95h188" stroke="var(--border-subtle)" stroke-width="1"/>
              <text x="16" y="118" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-primary)">• 12 digits (UPC-A) for US</text>
              <text x="16" y="138" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-primary)">• 13 digits (EAN) worldwide</text>
              <text x="16" y="158" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-primary)">• Listed in GS1 records</text>
              <text x="16" y="190" font-family="var(--font-mono, monospace)" font-size="11" fill="var(--optic-blue)">${GS1_FEES.usSingle} Single / ${GS1_FEES.usPrefix} Prefix</text>
            </g>

            <!-- Arrow 1 -> 2 -->
            <path d="M242 120h16" stroke="var(--optic-blue)" stroke-width="2" marker-end="url(#pipe-arrow)"/>

            <!-- Card 2: Assign Variant -->
            <g transform="translate(268, 15)">
              <rect width="220" height="210" rx="8" fill="var(--surface-alt)" stroke="var(--border-subtle)"/>
              <rect x="16" y="16" width="60" height="20" rx="4" fill="var(--optic-blue-tint)"/>
              <text x="46" y="30" font-family="var(--font-mono, monospace)" font-size="11" font-weight="700" fill="var(--optic-blue)" text-anchor="middle">STEP 2</text>
              <text x="16" y="60" font-family="var(--font-heading, sans-serif)" font-size="16" font-weight="700" fill="var(--text-primary)">Assign by Variant</text>
              <text x="16" y="80" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-secondary)">One per Distinct SKU</text>
              <path d="M16 95h188" stroke="var(--border-subtle)" stroke-width="1"/>
              <text x="16" y="118" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-primary)">• Different size = new GTIN</text>
              <text x="16" y="138" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-primary)">• Multipack = new GTIN</text>
              <text x="16" y="158" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-primary)">• Never reuse old numbers</text>
              <text x="16" y="190" font-family="var(--font-mono, monospace)" font-size="11" fill="var(--text-secondary)">Track in master inventory</text>
            </g>

            <!-- Arrow 2 -> 3 -->
            <path d="M500 120h16" stroke="var(--optic-blue)" stroke-width="2" marker-end="url(#pipe-arrow)"/>

            <!-- Card 3: Generate Vector -->
            <g transform="translate(526, 15)">
              <rect width="220" height="210" rx="8" fill="var(--surface-alt)" stroke="var(--border-subtle)"/>
              <rect x="16" y="16" width="60" height="20" rx="4" fill="var(--optic-blue-tint)"/>
              <text x="46" y="30" font-family="var(--font-mono, monospace)" font-size="11" font-weight="700" fill="var(--optic-blue)" text-anchor="middle">STEP 3</text>
              <text x="16" y="60" font-family="var(--font-heading, sans-serif)" font-size="16" font-weight="700" fill="var(--text-primary)">Generate Vector</text>
              <text x="16" y="80" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-secondary)">Universal Code Maker</text>
              <path d="M16 95h188" stroke="var(--border-subtle)" stroke-width="1"/>
              <text x="16" y="118" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-primary)">• Automatic check digit</text>
              <text x="16" y="138" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-primary)">• SVG / EPS vector files</text>
              <text x="16" y="158" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-primary)">• Enforce quiet zones</text>
              <text x="16" y="190" font-family="var(--font-mono, monospace)" font-size="11" fill="var(--sensor-green)">Free Local Generation</text>
            </g>

            <!-- Arrow 3 -> 4 -->
            <path d="M758 120h16" stroke="var(--optic-blue)" stroke-width="2" marker-end="url(#pipe-arrow)"/>

            <!-- Card 4: Proof & Print -->
            <g transform="translate(784, 15)">
              <rect width="206" height="210" rx="8" fill="var(--surface-alt)" stroke="var(--border-subtle)"/>
              <rect x="16" y="16" width="60" height="20" rx="4" fill="var(--optic-blue-tint)"/>
              <text x="46" y="30" font-family="var(--font-mono, monospace)" font-size="11" font-weight="700" fill="var(--optic-blue)" text-anchor="middle">STEP 4</text>
              <text x="16" y="60" font-family="var(--font-heading, sans-serif)" font-size="16" font-weight="700" fill="var(--text-primary)">Proof &amp; Verify</text>
              <text x="16" y="80" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-secondary)">Pre-Production Check</text>
              <path d="M16 95h174" stroke="var(--border-subtle)" stroke-width="1"/>
              <text x="16" y="118" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-primary)">• 100% size: 37.29 mm</text>
              <text x="16" y="138" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-primary)">• Test read with scanner</text>
              <text x="16" y="158" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-primary)">• Check contrast &amp; margins</text>
              <text x="16" y="190" font-family="var(--font-mono, monospace)" font-size="11" fill="var(--text-secondary)">Barcode Scanner Tool</text>
            </g>
          </svg>
          <ol class="ean-diagram-legend">
            <li><strong>1. License GTIN:</strong> Obtain your product number directly from GS1 to ensure the number is registered to your company in GS1 records.</li>
            <li><strong>2. Assign by Variant:</strong> Assign a distinct GTIN to every sellable consumer variant (e.g. 250 ml vs 500 ml, red vs blue).</li>
            <li><strong>3. Generate Vector Barcode:</strong> Enter your digits in Universal Code Maker to compute the check digit and export sharp vector files (SVG/EPS) for packaging artwork.</li>
            <li><strong>4. Proof &amp; Verify:</strong> Test-scan a sample print using our <a href="../barcode-scanner.html">Barcode Scanner</a> before commissioning volume print runs.</li>
          </ol>
          <figcaption>Schematic workflow overview. Dimensions and standards source: <a href="https://ref.gs1.org/standards/genspecs/" target="_blank" rel="noopener noreferrer">GS1 General Specifications</a>.</figcaption>
        </figure>`
      },
      {
        id: 'gtin-ean-upc',
        h2: 'GTIN, EAN-13 and UPC-A: what\'s the difference?',
        html: `
        <p><strong>GTIN</strong> (Global Trade Item Number) is the product number. <strong>EAN-13</strong> and <strong>UPC-A</strong> are the barcodes that carry it at the checkout.</p>
        <div class="article-table-wrap" tabindex="0">
          <table class="article-table">
            <thead><tr><th scope="col">Number</th><th scope="col">Digits</th><th scope="col">Barcode format</th><th scope="col">Where it's used</th></tr></thead>
            <tbody>
              <tr><td>GTIN-13</td><td>13</td><td><a href="./ean-13-barcode-generator.html">EAN-13</a></td><td>Retail almost everywhere outside the US and Canada</td></tr>
              <tr><td>GTIN-12</td><td>12</td><td><a href="./upc-a-barcode-generator.html">UPC-A</a></td><td>Retail in the US and Canada</td></tr>
              <tr><td>GTIN-14</td><td>14</td><td><a href="./itf-14-barcode-generator.html">ITF-14</a></td><td>Outer cartons and cases, not consumer packs</td></tr>
              <tr><td>ISBN-13</td><td>13</td><td><a href="./isbn-book-barcode-generator.html">EAN-13 (Bookland)</a></td><td>Books, from your national ISBN agency, not GS1</td></tr>
            </tbody>
          </table>
        </div>
        <p>Put a 0 in front of a 12-digit UPC-A number and you have the same product's 13-digit number. Since GS1\'s "Sunrise 2005", US and Canadian companies have been expected to scan EAN-13 as well as UPC-A at the checkout, and GS1 US says all GTIN types are intended for global use. Check which format your buyer\'s systems expect. For full visual diagrams and quiet zone specs, see our <a href="./upc-vs-ean-13-barcode.html">UPC vs EAN-13: which barcode do you need?</a> comparison guide.</p>`
      },
      {
        id: 'do-you-need-gs1',
        h2: 'Step 1: Decide whether you need a GS1 number',
        html: `
        <p>Start with the organisation that will receive or scan the code. Retailers and marketplaces may require GS1 identifiers, but the rules depend on the recipient, category and market. Check before buying numbers or printing packaging. For an existing product, confirm its assigned identifier before obtaining another one.</p>
        <p><strong>Selling on Amazon involves two jobs.</strong> The listing uses a product identifier such as a GTIN, unless an applicable exemption is approved. For FBA stock, check which barcode must be on each unit: an accepted manufacturer barcode or an Amazon barcode (FNSKU), according to the current rules for your marketplace and seller/product status. An FNSKU comes from Seller Central and is separate from the retail GTIN.</p>
        <p>See <a href="./do-i-need-a-barcode-to-sell-on-amazon.html">Do I need a barcode to sell on Amazon?</a> for the US/India decision guide, and check current Seller Central instructions before preparing stock. Amazon explains <a href="https://sellercentral.amazon.com/help/hub/reference/external/G200317470" target="_blank" rel="noopener noreferrer">listing identifiers</a> and <a href="https://sellercentral.amazon.com/help/hub/reference/external/G200141490" target="_blank" rel="noopener noreferrer">FBA labelling</a> separately.</p>
        <p id="internal-use">For identifiers used only inside your own inventory system, such as stock-room bins or company assets, <a href="./code-128-barcode-generator.html">Code 128</a> can carry your own SKU or asset number. Choose a format your software and scanners accept. Keep internal identifiers separate from retail GTINs and check requirements when a trading partner receives the labels.</p>`
      },
      {
        id: 'get-numbers',
        h2: 'Step 2: Get your numbers from GS1',
        html: `
        <p>Universal Code Maker generates barcode graphic files (SVG, EPS, PNG) from numbers you provide for free. However, if your product is sold through commercial retail stores, distributors, or major online marketplaces, the <strong>product identifier itself must be licensed from GS1</strong> so it is registered to your company in GS1 records.</p>

        <div class="article-table-wrap" tabindex="0">
          <table class="article-table">
            <thead>
              <tr>
                <th scope="col">Licensing office / option</th>
                <th scope="col">Initial cost</th>
                <th scope="col">Annual renewal</th>
                <th scope="col">Best suited for</th>
              </tr>
            </thead>
            <tbody>
${GS1_FEE_ROWS_US_UK}
              <tr>
                <th scope="row"><strong><a href="https://www.gs1india.org/register-for-barcodes" target="_blank" rel="noopener noreferrer">GS1 India</a>: 100 Barcode Block</strong></th>
                <td>${GS1_FEES.indiaFirstYear} for the first year (100 barcodes, turnover up to ₹5 crore; checked 12 Oct 2026)</td>
                <td>Yearly subscription renewal</td>
                <td>Indian brand owners. MSME-registered micro-manufacturing enterprises can get up to 80% of the fees for the first 3 years refunded (capped at ${GS1_FEES.indiaRefundCap}; 100 and 1,000 barcode plans)</td>
              </tr>
              <tr>
                <th scope="row"><strong>National GS1 offices</strong></th>
                <td>Varies by country</td>
                <td>Country-dependent</td>
                <td>Direct registration in local currency (e.g. GS1 Canada, GS1 Australia, GS1 Germany)</td>
              </tr>
              <tr>
                <th scope="row"><strong>Third-Party Resellers (brokers)</strong></th>
                <td>Varies</td>
                <td>$0</td>
                <td><strong>High risk:</strong> Numbers were previously licensed to older companies. GS1 database will not show your brand name. Amazon.in says it checks UPCs against the GS1 database and removes listings with invalid UPCs.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="ean-callout" style="margin-top: 1.25rem;">
          <strong>Why cheap reseller barcodes fail on Amazon and retail:</strong>
          <p style="margin: 0.5rem 0 0;">GS1 US says retailers check UPCs in the GS1 database and see the company each number belongs to; a number "associated with another company" risks rejection (<a href="https://www.gs1us.org/upcs-barcodes-prefixes/what-is-a-prefix" target="_blank" rel="noopener noreferrer">GS1 US: What is a Company Prefix?</a>). Amazon.in says it checks UPCs against the GS1 database and removes listings with invalid UPCs (<a href="https://sellercentral.amazon.in/help/hub/reference/external/G200317470" target="_blank" rel="noopener noreferrer">Amazon.in: Requirements for product UPCs and GTINs</a>). Amazon.com says sellers must use the correct product identifier and that false product identification, including UPC codes, is prohibited (<a href="https://sellercentral.amazon.com/help/hub/reference/external/G5JQC6VY6BVYWDPT" target="_blank" rel="noopener noreferrer">Amazon: Guidelines for UPC and GTIN</a>).</p>
        </div>`
      },
      {
        id: 'assign',
        h2: 'Step 3: Give every product variant its own number',
        html: `
        <ul>
          <li>Each item sold separately needs its own GTIN: 250 ml and 500 ml are two numbers; red and blue are two numbers; a single bar and a 6-pack are two numbers.</li>
          <li>Keep a simple spreadsheet: number, product name, size or variant, and the date you assigned it.</li>
          <li>Do not reuse a GTIN for a different product. Follow the <a href="https://ref.gs1.org/standards/gtin-management/" target="_blank" rel="noopener noreferrer">GS1 GTIN Management Standard</a> when assigning numbers or changing products and packs.</li>
        </ul>`
      },
      {
        id: 'check-digit',
        h2: 'Step 4: The check digit (done for you)',
        html: `
        <p>The last digit of every EAN-13 and UPC-A is a <strong>check digit</strong>. It helps detect some entry or reading errors. Our generator calculates it when you type 12 digits (EAN-13) or 11 digits (UPC-A), and checks it if you type the full number. Example only: these digits are not an identifier issued to you. Here is how the calculation works, using <code>590123412345</code>:</p>
        <ol>
          <li>Starting from the <strong>rightmost</strong> digit, multiply the digits alternately by 3 and 1: 5×3, 4×1, 3×3, 2×1, 1×3, 4×1, 3×3, 2×1, 1×3, 0×1, 9×3, 5×1.</li>
          <li>Add the results: 15 + 4 + 9 + 2 + 3 + 4 + 9 + 2 + 3 + 0 + 27 + 5 = <strong>83</strong>.</li>
          <li>The check digit is what you add to reach the next multiple of 10: 90 − 83 = <strong>7</strong>.</li>
        </ol>
        <p>This is the method in the <a href="https://ref.gs1.org/standards/genspecs/" target="_blank" rel="noopener noreferrer">GS1 General Specifications</a> (section 7.9.1); our <a href="./check-digit-calculator.html">check digit calculator</a> does it for one number or a list. If your product record already includes the last digit, use the complete number and compare the result with that record.</p><p>So the full EAN-13 is <code>5901234123457</code>. The same rule works for UPC-A: <code>03600029145</code> gets check digit <strong>2</strong>.</p><p>The <a href="../symbology-docs.html#sec-ean13">format reference</a> has a section on each barcode type, including EAN-13 and UPC-A.</p>`
      },
      {
        id: 'make',
        h2: 'Step 5: Make the barcode',
        html: `
        <p>Once you have your GS1-assigned number, select the matching generator below to create print-ready vector artwork or label sheets:</p>

        <div class="content-grid" style="margin: 1.5rem 0 2rem;">
          <div class="info-card" style="border-top: 4px solid var(--accent);">
            <h3 class="info-card-title">Make a UPC-A barcode</h3>
            <p>For products sold in the United States or Canada. Enter 11 data digits to calculate the 12th check digit, or all 12 digits to verify.</p>
            <ul style="font-size: 0.9rem; color: var(--text-secondary); margin: 0.75rem 0 1.25rem 1.2rem;">
              <li>12 digits (GTIN-12)</li>
              <li>Vector SVG &amp; EPS for packaging</li>
              <li>Avery label sheet layouts</li>
            </ul>
            <a href="./upc-a-barcode-generator.html" class="cta-launch-btn" style="text-decoration: none; display: inline-flex; justify-content: center;">
              Open UPC-A Generator
            </a>
          </div>

          <div class="info-card" style="border-top: 4px solid var(--optic-blue);">
            <h3 class="info-card-title">Make an EAN-13 barcode</h3>
            <p>For products sold internationally, outside North America, or on global Amazon stores. Generate directly on the page or open in the studio.</p>
            <ul style="font-size: 0.9rem; color: var(--text-secondary); margin: 0.75rem 0 1.25rem 1.2rem;">
              <li>13 digits (GTIN-13)</li>
              <li>On-page generator &amp; preview</li>
              <li>Quiet-zone &amp; packaging guide</li>
            </ul>
            <a href="./ean-13-barcode-generator.html" class="cta-launch-btn" style="text-decoration: none; display: inline-flex; justify-content: center;">
              Open EAN-13 Generator
            </a>
          </div>

          <div class="info-card" style="border-top: 4px solid var(--sensor-green);">
            <h3 class="info-card-title">UPC vs EAN-13 Comparison</h3>
            <p>Need help choosing between the two? See our side-by-side technical comparison, quiet zone schematics, and zero-prefix database conversion guide.</p>
            <ul style="font-size: 0.9rem; color: var(--text-secondary); margin: 0.75rem 0 1.25rem 1.2rem;">
              <li>Side-by-side specs &amp; quiet zones</li>
              <li>Modulo-10 leading zero proof</li>
              <li>Retail checkout compatibility</li>
            </ul>
            <a href="./upc-vs-ean-13-barcode.html" class="cta-launch-btn" style="text-decoration: none; display: inline-flex; justify-content: center;">
              Read Comparison Guide
            </a>
          </div>

          <div class="info-card" style="border-top: 4px solid #f59e0b;">
            <h3 class="info-card-title">Make Carton Barcodes (ITF-14)</h3>
            <p>For corrugated outer shipping cartons and wholesale master cases. Encodes a 14-digit GTIN-14 with thick bearer bars.</p>
            <ul style="font-size: 0.9rem; color: var(--text-secondary); margin: 0.75rem 0 1.25rem 1.2rem;">
              <li>14 digits (GTIN-14)</li>
              <li>Outer master case packaging</li>
              <li>Bearer bars for rough printing</li>
            </ul>
            <a href="./itf-14-barcode-generator.html" class="cta-launch-btn" style="text-decoration: none; display: inline-flex; justify-content: center;">
              Open ITF-14 Generator
            </a>
          </div>
        </div>

        <p>The generator processes product-number fields in your browser rather than uploading them to Universal Code Maker's server. See the <a href="../privacy-policy.html">Privacy Policy</a> for site measurement, advertising and hosting details.</p>`
      },
      {
        id: 'size',
        h2: 'Step 6: Print consumer-item EAN/UPC at the right size',
        html: `
        <div class="article-table-wrap" tabindex="0">
          <table class="article-table">
            <thead><tr><th scope="col">Measurement</th><th scope="col">EAN-13</th><th scope="col">UPC-A</th></tr></thead>
            <tbody>
              <tr><td>Target size (narrowest bar 0.330 mm)</td><td colspan="2">37.29 mm (1.468 in) wide including margins, bars 22.85 mm (0.900 in) high</td></tr>
              <tr><td>Smallest for retail checkout (bar 0.264 mm, "80%")</td><td colspan="2">29.83 mm wide, bars 18.28 mm high</td></tr>
              <tr><td>Largest (bar 0.660 mm, "200%")</td><td colspan="2">74.58 mm wide, bars 45.70 mm high</td></tr>
              <tr><td>Blank margin (quiet zone)</td><td>11 bar-widths left, 7 right</td><td>9 bar-widths each side</td></tr>
            </tbody>
          </table>
        </div>
        ${eanDiagramHtml('product-guide')}
        <p>The X-dimension range, heights and quiet zones come from the <a href="https://gs1.se/en/guides/how-to-guides/size-guide/" target="_blank" rel="noopener noreferrer">GS1 Sweden size guide</a> and the <a href="https://ref.gs1.org/standards/genspecs/" target="_blank" rel="noopener noreferrer">GS1 General Specifications</a> (37.29 mm at X = 0.330 mm, section 5.12.2.2); the 80% and 200% widths are 113 modules × X. Extra export padding can increase the full-file dimensions; preserve it and check the actual symbol at its final size.</p>
        <ul>
          <li><strong>Don't shorten the bars</strong> to fit a small pack. Use a smaller size within the allowed range instead.</li>
          <li><strong>Dark bars on a light background.</strong> GS1 specifies EAN/UPC symbols as dark bars and light spaces (<a href="https://ref.gs1.org/standards/genspecs/" target="_blank" rel="noopener noreferrer">General Specifications</a> section 5.2); black on white gives the most contrast. Check any other colour pair with a printed proof.</li>
          <li><strong>Dark packaging:</strong> print a white box and put the black barcode inside it, with the blank margins from the table.</li>
        </ul>`
      },
      {
        id: 'test',
        h2: 'Step 7: Test before you print in volume',
        html: `
        <ol><li><strong>Compare the decoded number.</strong> Open an exported PNG in a compatible reader, such as <a href="../barcode-scanner.html">our scanner</a>, and compare every digit with the assigned number.</li><li><strong>Check a printed proof.</strong> Use the final size, stock and equipment for the intended workflow where available. Retest after changing size, colour, material or placement.</li><li><strong>Check verification requirements.</strong> If your retailer requests a barcode-quality report, arrange its verification process in addition to the scan test.</li></ol>
        `
      },
      {
        id: 'sunrise-2027',
        h2: 'What about 2D barcodes? (GS1 Sunrise 2027)',
        html: `
        <p>GS1's 2027 ambition concerns retailer readiness to read both existing and newer barcode carriers. Follow your trading partners' current packaging instructions when adding a 2D code. This site's ordinary QR and Data Matrix generators do not by themselves establish a retail GS1 workflow. See <a href="https://ref.gs1.org/sme-guidance/solution-provider-2d-readiness/" target="_blank" rel="noopener noreferrer">GS1's 2D readiness guidance</a>.</p>
        `
      }
    ],
    faqs: [
      {
        q: 'Can I buy a single barcode number instead of an expensive company prefix?',
        a: 'Yes. If you only need a few numbers, GS1 US sells single GTINs for ' + GS1_FEES.usSingle + ' each with no annual renewal fee. Other GS1 offices, such as GS1 UK and GS1 India, set their own fees; check their websites. Avoid cheap third-party brokers, as unverified reseller barcodes risk rejection on Amazon and retail stores.'
      },
      {
        q: 'Why do cheap reseller barcodes get rejected by Amazon and major retailers?',
        a: 'GS1 US says retailers check UPCs in the GS1 database, where a recycled number shows the company it is licensed to rather than your brand, and a number associated with another company risks rejection. Amazon.in says it checks UPCs against the GS1 database and removes listings with invalid UPCs.'
      },
      {
        q: 'Do I need a barcode to sell on Shopify or Etsy?',
        a: 'Shopify does not require a barcode to create a product. Sales channels you connect to it, such as Google Shopping, may ask for GTINs. Etsy does not ask for a barcode on most listings.'
      },
      {
        q: 'What is the difference between a SKU and a barcode (GTIN)?',
        a: 'A SKU (Stock Keeping Unit) is an internal inventory code created by you for internal warehouse management. A GTIN (such as a UPC or EAN) is a globally unique identifier issued by GS1 that allows retailers, distributors, and checkout scanners worldwide to recognize your product.'
      },
      {
        q: 'Should I use EAN-13 or UPC-A?',
        a: 'Use whichever format your number was issued in: EAN-13 for a 13-digit number (standard outside North America and accepted on Amazon), or UPC-A for a 12-digit number (standard in the US and Canada). Scanners worldwide read both formats.'
      },
      {
        q: 'Can I just make up my own barcode numbers?',
        a: 'For internal stockrooms, asset tags, or closed-loop warehouse tracking, you can create internal codes using Code 128. However, for products sold through commercial retail stores, distributors, or major online marketplaces, you must use an official GS1-assigned GTIN.'
      },
      {
        q: 'Do I need a new barcode if I change the packaging?',
        a: 'Usually not for a minor redesign. GS1\x27s GTIN Management Standard sets which changes need a new number, for example a different quantity, size or variant. Check it before you reprint.'
      },
      {
        q: 'Can I print a white barcode on a black background?',
        a: 'Better not. Many scanners cannot read light bars on a dark background, and the GS1 rules for EAN and UPC barcodes ask for dark bars with light spaces. If your packaging is dark, print a white box and put a black barcode inside it, with its blank margins. A phone app that reads the inverted version does not prove that a shop scanner will.'
      }
    ]
  },
  // Guide A (owner decision D2, 2026-10-12). Facts and sources: projects/universalcodemaker/50_content/seller-guides.md.
  {
    slug: 'do-i-need-a-barcode-to-sell-on-amazon',
    name: 'Do I Need a Barcode to Sell on Amazon?',
    badge: 'Seller Guide',
    queryParam: 'symbology=upc-a',
    metaTitle: 'Amazon Barcode Requirements (2026): UPC, GTIN & FNSKU Guide',
    metaDescription: 'Complete 2026 Amazon barcode requirements: when you need a GS1 GTIN/UPC to list vs FNSKU labels for FBA, exact label sizes, exemptions, and official costs.',
    dateModified: '2026-12-30',
    sources: [
      { name: 'Amazon: Listing requirements, Product IDs (GTINs)', url: 'https://sellercentral.amazon.com/help/hub/reference/external/G200317470', checked: '2026-11-23' },
      { name: 'Amazon: Guidelines for UPC and GTIN', url: 'https://sellercentral.amazon.com/help/hub/reference/external/G5JQC6VY6BVYWDPT', checked: '2026-11-23' },
      { name: 'Amazon: Product ID (GTIN) requirements by category', url: 'https://sellercentral.amazon.com/help/hub/reference/external/G200317520', checked: '2026-11-23' },
      { name: 'Amazon: List products that do not have a product ID (GTIN exemption)', url: 'https://sellercentral.amazon.com/help/hub/reference/external/G200426310', checked: '2026-11-23' },
      { name: 'Amazon: Use Amazon barcodes for FBA', url: 'https://sellercentral.amazon.com/help/hub/reference/external/G200141490', checked: '2026-11-23' },
      { name: 'Amazon: FBA Barcode Choice and Labeling FAQ', url: 'https://sellercentral.amazon.com/help/hub/reference/external/GEFKUGES6NSE7CBP', checked: '2026-11-23' },
      { name: 'Amazon.in: FBA product barcode requirements', url: 'https://sellercentral.amazon.in/help/hub/reference/external/G201100910', checked: '2026-11-23' },
      { name: 'Amazon.in: Requirements for product UPCs and GTINs', url: 'https://sellercentral.amazon.in/help/hub/reference/external/G200317470', checked: '2026-11-23' },
      { name: 'GS1 US: Get a barcode (fees)', url: 'https://www.gs1us.org/upcs-barcodes-prefixes/get-a-barcode', checked: '2026-12-01' },
      { name: 'GS1 US: What is a Company Prefix?', url: 'https://www.gs1us.org/upcs-barcodes-prefixes/what-is-a-prefix', checked: '2026-11-23' },
      { name: 'GS1 India: Register for barcodes', url: 'https://www.gs1india.org/register-for-barcodes', checked: '2026-11-23' },
      { name: 'GS1 India: MSME barcode reimbursement', url: 'https://www.gs1india.org/msme', checked: '2026-11-23' },
    ],
    h1: 'Do I Need a Barcode to Sell on Amazon?',
    lead: 'Usually yes, and often two different ones: a product number (UPC or EAN) to create the listing, and an Amazon label (FNSKU) on every unit if Amazon stores and ships your stock. This guide covers what Amazon US and Amazon.in ask for in 2026, and what each costs.',
    datePublished: '2026-10-12',
    relatedSlugs: [
      'barcode-for-products-in-india',
      'how-to-get-a-barcode-for-your-product',
      'upc-vs-ean-13-barcode',
      'upc-a-barcode-generator',
      'ean-13-barcode-generator',
      'amazon-fba-fnsku-barcode-generator',
      'code-128-barcode-generator'
    ],
    ctas: [
      { href: '../index.html?symbology=upc-a', label: 'Make a UPC-A barcode' },
      { href: '../index.html?symbology=code-128&preset=amazon-fnsku-5160&label=1', label: 'Make FNSKU labels' }
    ],
    sections: [
      {
        id: 'short-answer',
        h2: 'The short answer',
        html: `
        <ol>
          <li><strong>To list a new product</strong>, most Amazon categories need a product number (a GTIN: UPC, EAN, JAN or ISBN). Amazon.in says it checks UPCs against the GS1 database, and GS1 US says retailers do the same, so get yours from GS1. No barcode at all? Many private-label, handmade and generic products can get a <a href="#gtin-exemption">GTIN exemption</a> instead.</li>
          <li><strong>To ship to Amazon's warehouses (FBA)</strong>, every unit needs a barcode Amazon can track. Since 31 March 2026 in the US, only brand owners registered as brand representatives can use the product's own UPC; everyone else puts an Amazon <strong>FNSKU</strong> label on each unit. On Amazon.in, FNSKU labels are the default.</li>
          <li><strong>If you ship orders yourself</strong>, you don't need FNSKU labels: they are only for stock sent to Amazon's fulfilment centres.</li>
          <li><strong>Making the barcode image is free.</strong> What costs money is the GS1 number: ${GS1_FEES.usSingle} for a single number from GS1 US, from ${GS1_FEES.indiaFirstYear} for the first year from GS1 India (<a href="#costs">costs</a>).</li>
        </ol>
        <div class="article-callout"><p>Amazon's rules change. Every Amazon and GS1 page this guide relies on is listed under Sources at the end, with the date it was read. Main pages: <a href="https://sellercentral.amazon.com/help/hub/reference/external/G200317470" target="_blank" rel="noopener noreferrer">Amazon product ID policy</a>, <a href="https://sellercentral.amazon.com/help/hub/reference/external/G200141490" target="_blank" rel="noopener noreferrer">Amazon barcodes for FBA</a>, <a href="https://sellercentral.amazon.com/help/hub/reference/external/GEFKUGES6NSE7CBP" target="_blank" rel="noopener noreferrer">FBA barcode FAQ</a>, <a href="https://sellercentral.amazon.in/help/hub/reference/external/G201100910" target="_blank" rel="noopener noreferrer">Amazon.in barcode requirements</a>.</p></div>
        <div class="seller-guide-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin: 1.5rem 0;">
          <a href="./amazon-fba-fnsku-barcode-generator.html" class="scanner-tool-card" style="display: block; padding: 1rem; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; text-decoration: none; color: inherit; transition: border-color 0.2s;">
            <strong style="color: var(--text-primary); display: block; margin-bottom: 0.25rem;">Amazon FBA Label Generator &rarr;</strong>
            <span style="font-size: 0.85rem; color: var(--text-secondary);">Generate ready-to-print FNSKU Code 128 stickers for Avery 5160 30-up sheets and thermal rolls.</span>
          </a>
          <a href="./how-to-get-a-barcode-for-your-product.html" class="scanner-tool-card" style="display: block; padding: 1rem; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; text-decoration: none; color: inherit; transition: border-color 0.2s;">
            <strong style="color: var(--text-primary); display: block; margin-bottom: 0.25rem;">Product Barcode Guide &rarr;</strong>
            <span style="font-size: 0.85rem; color: var(--text-secondary);">Complete retail barcode licensing walkthrough, national GS1 fee tables, and packaging specs.</span>
          </a>
          <a href="./upc-a-barcode-generator.html" class="scanner-tool-card" style="display: block; padding: 1rem; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; text-decoration: none; color: inherit; transition: border-color 0.2s;">
            <strong style="color: var(--text-primary); display: block; margin-bottom: 0.25rem;">UPC-A Generator &rarr;</strong>
            <span style="font-size: 0.85rem; color: var(--text-secondary);">Generate 12-digit standard retail barcodes for US &amp; Canadian product listings in vector SVG.</span>
          </a>
          <a href="./upc-vs-ean-13-barcode.html" class="scanner-tool-card" style="display: block; padding: 1rem; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; text-decoration: none; color: inherit; transition: border-color 0.2s;">
            <strong style="color: var(--text-primary); display: block; margin-bottom: 0.25rem;">UPC vs EAN-13 Guide &rarr;</strong>
            <span style="font-size: 0.85rem; color: var(--text-secondary);">Compare 12-digit US and 13-digit global retail codes, check digits, and quiet zones.</span>
          </a>
        </div>`
      },
      {
        id: 'two-barcodes',
        h2: 'Two different barcodes',
        html: `
        <div class="article-table-wrap" tabindex="0">
          <table class="article-table">
            <thead><tr><th></th><th>Product number (GTIN)</th><th>Amazon barcode (FNSKU)</th></tr></thead>
            <tbody>
              <tr><th scope="row">What it identifies</th><td>The product, everywhere it's sold</td><td>Your units in Amazon's warehouses</td></tr>
              <tr><th scope="row">Where it comes from</th><td>GS1 (for books: your ISBN agency)</td><td>Your Seller Central account</td></tr>
              <tr><th scope="row">Barcode</th><td><a href="./upc-a-barcode-generator.html">UPC-A</a> or <a href="./ean-13-barcode-generator.html">EAN-13</a>, printed on the pack</td><td><a href="./amazon-fba-fnsku-barcode-generator.html">Code 128</a> on a sticker; starts with an X</td></tr>
              <tr><th scope="row">Needed for</th><td>Creating a new listing (most categories)</td><td>Sending stock to FBA (see below)</td></tr>
            </tbody>
          </table>
        </div>
        <p>The GTIN works on Amazon, in shops and on other marketplaces. The FNSKU only means something inside Amazon.</p>`
      },
      {
        id: 'product-id',
        h2: 'Step 1: the product number you need to list',
        html: `
        <ul>
          <li><strong>Amazon US</strong>: "For most categories, you are required to provide a unique product identifier, known as a GTIN (Global Trade Item Number), to create new listings." Amazon.com's guidelines add that sellers must use the correct product identifier and that "the use of false product identification information, including UPC codes, is prohibited."</li>
          <li><strong>Get numbers from GS1</strong>, not from resellers. GS1 US explains that a UPC looked up in the GS1 database shows the company it is registered to, and a number "associated with another company" risks rejection. Amazon.in recommends obtaining UPCs "directly from GS1 (and not from other third-parties selling UPC licences)".</li>
          <li><strong>Category rules differ.</strong> In most US categories, major brands need a UPC and private-label brands can ask for an exemption; books need an ISBN, EAN or JAN; bundles in electronics, office products and video games need their own UPC.</li>
          <li><strong>Amazon.in</strong>: a product ID is needed to add a product that isn't already sold on Amazon; if another seller already sells it, you can add your offer without one. Amazon.in says it verifies UPCs by checking the GS1 database, removes invalid UPC listings, and offers a GTIN exemption for products without a barcode.</li>
        </ul>
        <p>How to get GS1 numbers, give each variant its own number and print them at the right size: <a href="./how-to-get-a-barcode-for-your-product.html">How to get a barcode for your product</a>.</p>`
      },
      {
        id: 'gtin-exemption',
        h2: 'No barcode? The GTIN exemption',
        html: `
        <p>If your product has never had a barcode, you can apply in Seller Central to list it without one. Amazon US accepts applications for:</p>
        <ul>
          <li>private-label or handmade products,</li>
          <li>products you make, brand or publish without barcodes,</li>
          <li>parts without a product number (for example car parts or phone accessories),</li>
          <li>bundles, and generic unbranded products.</li>
        </ul>
        <p>You can't get one if the product already has a GS1 barcode or GTIN, is already in Amazon's catalogue, or belongs to a brand that requires a UPC. Expect to send real photos of all sides of the product and packaging, with the brand name permanently on the product (printed, embossed, sewn-in or another permanent marking).</p>
        <div class="gtin-exemption-steps" style="background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 1.25rem; margin: 1.25rem 0;">
          <h3 style="margin-top: 0; color: var(--text-primary); font-size: 1.05rem;">Applying for a GTIN exemption</h3>
          <ol style="margin-bottom: 0; padding-left: 1.25rem;">
            <li>In Seller Central, start adding the product and choose the option to apply for a GTIN exemption. Amazon's help pages show the current screens.</li>
            <li>Have your exact brand name ready (or "Generic" for unbranded products), and the product category.</li>
            <li>Upload real photos of all sides of the product and packaging, showing that there is no barcode and that the brand name is on the product.</li>
            <li>Wait for Amazon's decision before listing. An approved exemption usually covers that brand within that category.</li>
          </ol>
        </div>
        <p><strong>Exempt products still need FNSKU labels</strong> for FBA: only products with a valid GTIN can skip them.</p>`
      },
      {
        id: 'fba-labels',
        h2: 'Step 2: FBA labels (FNSKU)',
        html: `
        <p>Every unit you send to an Amazon fulfilment centre needs a scannable barcode. Which one depends on who you are and where you sell.</p>
        <div class="article-table-wrap" tabindex="0">
          <table class="article-table">
            <thead><tr><th>You are…</th><th>Amazon US (since 31 March 2026)</th><th>Amazon.in</th></tr></thead>
            <tbody>
              <tr><td>Brand owner, brand representative in Brand Registry, product has one scannable UPC/EAN/ISBN</td><td>Manufacturer barcode allowed, no sticker</td><td>FNSKU label on each unit</td></tr>
              <tr><td>Reseller (including authorised resellers)</td><td>FNSKU label on each unit, even with a UPC</td><td>FNSKU label on each unit</td></tr>
              <tr><td>Product has no barcode, or a GTIN exemption</td><td>FNSKU label on each unit</td><td>FNSKU label on each unit</td></tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li><strong>Why it changed</strong>: Amazon US stopped "commingling", where one seller's order could be filled with another seller's identical unit. Labels keep each seller's stock separate.</li>
          <li><strong>Amazon.in</strong> labels units with FNSKUs by default and allows stickerless, shared stock for books only.</li>
          <li><strong>Missing labels count as defects</strong>: if a unit that needs an Amazon barcode arrives without one, Amazon marks it as defective and applies a sticker itself, and label problems can lead to unplanned prep service fees.</li>
          <li><strong>Label rules</strong>: 1" × 2" to 2" × 3", black on white, removable adhesive; white space of 0.25" on the sides and 0.125" at the top and bottom; FNSKU, product name and condition on the label; thermal or laser printer, never inkjet; cover every other barcode on the unit. Details and a free label maker: <a href="./amazon-fba-fnsku-barcode-generator.html">Amazon FBA FNSKU label generator</a>.</li>
        </ul>
        <div class="fba-label-specs" style="background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 1.25rem; margin: 1.25rem 0;">
          <h3 style="margin-top: 0; color: var(--text-primary); font-size: 1.05rem;">Amazon FBA Label Dimensions &amp; Print Specifications</h3>
          <ul style="margin-bottom: 0; padding-left: 1.25rem;">
            <li><strong>Standard Label Size:</strong> 1" &times; 2⅝" (25.4 mm &times; 66.7 mm) for example on 30-up Avery 5160 sheets or thermal rolls. Supported range is 1" &times; 2" up to 2" &times; 3".</li>
            <li><strong>Quiet Zones (Margins):</strong> Minimum 0.25" (6.35 mm) blank margin on left and right sides; minimum 0.125" (3.175 mm) top and bottom. Never truncate quiet zones.</li>
            <li><strong>Required Information:</strong> FNSKU barcode in <a href="../symbology-docs.html#sec-code128">Code 128</a> (starts with "X"), human-readable FNSKU string, product name and item condition (e.g., "New" or "Used").</li>
            <li><strong>Printer:</strong> a thermal or laser printer. Amazon says not to use inkjet printers for its labels.</li>
            <li><strong>Placement:</strong> Cover any existing manufacturer barcodes (UPC/EAN/ISBN) completely. Place on a flat, smooth surface; do not fold over edges, curves, or package seals.</li>
          </ul>
        </div>
        <p>Need to print Amazon labels now? Use our free <a href="./amazon-fba-fnsku-barcode-generator.html">Amazon FBA FNSKU Label Generator</a> to format single thermal stickers or 30-up Avery 5160 PDF sheets directly in your browser.</p>`
      },
      {
        id: 'who-ships',
        h2: 'Who ships your orders changes what you need',
        html: `
        <p>Amazon's FBA labelling rules cover units you send to its fulfilment centres: "Every item that you send to an Amazon fulfillment center needs a barcode for tracking" (Amazon US), and on Amazon.in each unit sent for fulfilment "should contain FNSKU label". If you store and ship orders yourself (Fulfilled by Merchant in the US, Easy Ship or Self-Ship in India), your units don't go through a fulfilment centre.</p>
        <p>Whichever you choose, a new listing still needs its product number (Step 1). You can choose a different option for each product.</p>`
      },
      {
        id: 'costs',
        h2: 'What the numbers cost',
        html: `
        <div class="article-table-wrap" tabindex="0">
          <table class="article-table">
            <thead><tr><th>GS1 office</th><th>Smallest option</th><th>First year</th><th>After that</th></tr></thead>
            <tbody>
              <tr><td>GS1 US</td><td>1 GTIN</td><td>${GS1_FEES.usSingle}</td><td>No annual fee</td></tr>
              <tr><td>GS1 US</td><td>Company prefix, 10 products</td><td>${GS1_FEES.usPrefix}</td><td>${GS1_FEES.usPrefixYear} a year</td></tr>
              <tr><td>GS1 India</td><td>100 barcodes, turnover up to ₹5 crore</td><td>${GS1_FEES.indiaFirstYear} (₹27,000 registration + ₹13,000 subscription + 18% GST + ₹3,000 security deposit)</td><td>Renew the subscription to keep using the numbers (GS1 India's fee table)</td></tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li>GS1 US prices: <a href="https://www.gs1us.org/upcs-barcodes-prefixes/get-a-barcode" target="_blank" rel="noopener noreferrer">GS1 US: Get a barcode</a> (checked 23 November 2026). GS1 India prices: <a href="https://www.gs1india.org/register-for-barcodes" target="_blank" rel="noopener noreferrer">GS1 India registration</a> (fee table effective 1 October 2026; the ${GS1_FEES.indiaFirstYear} example was checked on 12 October 2026; longer terms and larger capacities cost more).</li>
          <li>In India, barcodes starting with 890 come only from GS1 India, and each company or brand applies separately. You choose 100, 1,000, 10,000 or 1,00,000 numbers, and can't change that later.</li>
          <li>Indian micro-manufacturing enterprises can get up to 80% of the GS1 fees for the first 3 years refunded (up to ${GS1_FEES.indiaRefundCap}) under the Ministry of MSME's barcode scheme, for the 100 and 1,000 barcode plans.</li>
          <li>FNSKUs don't come from GS1: you print them from your Seller Central account.</li>
        </ul>`
      },
      {
        id: 'what-changed',
        h2: 'What changed in 2026',
        html: `
        <ul>
          <li><strong>31 March</strong>: Amazon US ended commingling. Resellers must label every FBA unit; brand representatives can use the manufacturer barcode.</li>
          <li><strong>1 October</strong>: GS1 India's new fee table took effect.</li>
        </ul>`
      }
    ],
    faqs: [
      {
        q: 'Can I buy cheap UPC codes online for Amazon?',
        a: 'It is risky. Amazon.in says it checks UPCs against the GS1 database and removes invalid UPC listings, and GS1 US warns that a number associated with another company risks rejection. Amazon.in recommends getting UPCs directly from GS1. GS1 India says only it can issue barcodes starting with 890.'
      },
      {
        q: 'Do I need my own barcode to resell another brand\'s product on Amazon?',
        a: 'On Amazon.in, no: a product ID is only needed to add a product that isn\'t already sold on Amazon. For FBA, resellers need an FNSKU label on each unit: in the US since 31 March 2026 even if the product has a UPC, and on Amazon.in by default.'
      },
      {
        q: 'Can I use the same UPC on Amazon and in shops?',
        a: 'Yes. A GTIN identifies the product itself, so it works on Amazon, in stores and on other marketplaces. The FNSKU is Amazon-only.'
      },
      {
        q: 'Can I print FNSKU labels on an inkjet printer?',
        a: 'No. Amazon says not to use inkjet printers for its barcodes, because inkjet labels smear more easily. Use a thermal printer or a laser printer with label sheets such as Avery 5160.'
      },
      {
        q: 'Do I need a barcode to sell on Amazon India?',
        a: 'To add a product that isn\'t already on Amazon.in, yes, or a GTIN exemption. To sell something already listed, no. For FBA, each unit needs an FNSKU label unless it\'s a book in the stickerless programme. More in our India guide: <a href="./barcode-for-products-in-india.html#amazon-in">Barcodes and UPC codes for Amazon India</a>.'
      },
      {
        q: 'What is the exact barcode label size required for Amazon FBA?',
        a: 'Amazon FBA requires barcode labels to measure between 1" × 2" and 2" × 3". The most popular standard format is 1" × 2⅝" (Avery 5160 30-up sheets or direct thermal roll equivalent). Labels must feature at least 0.25" (6.35 mm) side quiet zones and 0.125" (3.175 mm) top and bottom margins, printed with a thermal or laser printer; Amazon says not to use inkjet printers.'
      },
      {
        q: 'How do I buy a legitimate GTIN barcode to list products on Amazon?',
        a: 'Obtain your product identifiers directly from your national GS1 organization (such as GS1 US, GS1 UK, or GS1 India). For small catalogs, GS1 US provides single GTINs for ' + GS1_FEES.usSingle + ' with no annual renewal fees, or company prefixes starting at ' + GS1_FEES.usPrefix + ' for 10 products. Amazon.in says it checks UPCs against the GS1 database and removes invalid UPC listings, and GS1 US says a number associated with another company risks rejection.'
      },
      {
        q: 'What is the difference between an Amazon FNSKU and a manufacturer UPC barcode?',
        a: 'A UPC (or EAN) is a global product number that identifies the product item across all retail stores and marketplaces. An FNSKU (Fulfillment Network Stock Keeping Unit) is an Amazon-internal barcode (Code 128 starting with "X") that identifies a specific seller\'s inventory in Amazon warehouses. When preparing units for FBA, the FNSKU label must be placed over the manufacturer\'s UPC barcode.'
      }
    ]
  },
  // Guide "UPC vs EAN-13" (owner choice 2026-10-14, refreshed 2026-11-11). Facts and sources: projects/universalcodemaker/50_content/guide-upc-vs-ean.md.
  {
    slug: 'upc-vs-ean-13-barcode',
    name: 'UPC vs EAN-13: Which Barcode Do You Need?',
    badge: 'Seller Guide',
    queryParam: 'symbology=ean-13',
    metaTitle: 'UPC vs EAN-13: Which Barcode Do You Need?',
    metaDescription: 'UPC-A has 12 digits for US/Canada retail; EAN-13 has 13 digits worldwide. See side-by-side diagrams, quiet zones, official GS1 pricing, and how to convert them.',
    h1: 'UPC vs EAN-13: Which Barcode Do You Need?',
    lead: 'UPC-A (12 digits) and EAN-13 (13 digits) are the primary barcodes used at retail checkout around the world. They share the same physical size, bar geometry and scanner compatibility. The difference lies in where your product number originates, how quiet zones are arranged, and where you sell.',
    datePublished: '2026-10-14',
    dateModified: '2026-12-11',
    sources: [
      { name: 'GS1 General Specifications Standard, Release 26.0 (5.2.3.4, 5.12.2.2, 7.9.1)', url: 'https://ref.gs1.org/standards/genspecs/', checked: '2026-11-23' },
      { name: 'GS1 US: What is a GTIN?', url: 'https://www.gs1us.org/upcs-barcodes-prefixes/what-is-a-gtin', checked: '2026-11-23' },
      { name: 'GS1 Canada: The 2005 Sunrise Date for North American Companies (March 2003)', url: 'https://www.gs1ca.org/files/edu_sunrise2005executivesummary_v1_en.pdf', checked: '2026-11-23' },
      { name: 'GS1 US: Get a barcode (fees)', url: 'https://www.gs1us.org/upcs-barcodes-prefixes/get-a-barcode', checked: '2026-12-01' },
      { name: 'GS1 UK fees (owner check of the GS1 UK fee page)', url: 'https://www.gs1uk.org/', checked: '2026-11-23' },
      { name: 'Amazon: Listing requirements, Product IDs (GTINs)', url: 'https://sellercentral.amazon.com/help/hub/reference/external/G200317470', checked: '2026-11-23' },
      { name: 'Amazon: Guidelines for UPC and GTIN', url: 'https://sellercentral.amazon.com/help/hub/reference/external/G5JQC6VY6BVYWDPT', checked: '2026-11-23' },
      { name: 'Amazon.in: Requirements for product UPCs and GTINs', url: 'https://sellercentral.amazon.in/help/hub/reference/external/G200317470', checked: '2026-11-23' },
      { name: 'GS1 US: What is a Company Prefix?', url: 'https://www.gs1us.org/upcs-barcodes-prefixes/what-is-a-prefix', checked: '2026-11-23' },
      { name: 'Walmart Marketplace: Product Identifiers', url: 'https://marketplacelearn.walmart.com/guides/Item%20setup/Item%20setup/Choose-a-product-identifier', checked: '2026-12-11' },
      { name: 'Walmart Marketplace: WFS shipping plans, Print labels', url: 'https://marketplacelearn.walmart.com/guides/WFS-inbound-orders-Labels', checked: '2026-12-11' },
    ],
    relatedSlugs: [
      'how-to-get-a-barcode-for-your-product',
      'ean-13-barcode-generator',
      'upc-a-barcode-generator',
      'do-i-need-a-barcode-to-sell-on-amazon',
      'itf-14-barcode-generator',
      'shopify-barcode-generator'
    ],
    ctas: [
      { href: '../index.html?symbology=ean-13', label: 'Make an EAN-13 barcode' },
      { href: '../index.html?symbology=upc-a', label: 'Make a UPC-A barcode' }
    ],
    sections: [
      {
        id: 'short-answer',
        h2: 'The short answer',
        html: `
        <p>What the 13 digits of an EAN-13 mean: see <a href="ean-13-barcode-generator.html#what-the-13-digits-mean">the EAN-13 generator</a>. The format reference has a section on each: <a href="../symbology-docs.html#sec-upca">UPC-A</a> and <a href="../symbology-docs.html#sec-ean13">EAN-13</a>.</p>
        <div class="ean-callout" style="margin-bottom: 1.5rem;">
          <strong>Quick rule of thumb:</strong>
          <ul style="margin: 0.5rem 0 0 1.25rem;">
            <li><strong>Selling primarily in the US or Canada?</strong> Use a 12-digit <strong>UPC-A</strong>.</li>
            <li><strong>Selling outside North America, or exporting globally?</strong> Use a 13-digit <strong>EAN-13</strong>.</li>
            <li><strong>Selling on Amazon?</strong> Amazon accepts both UPC and EAN product identifiers. Use whichever format your GS1 record issued.</li>
          </ul>
        </div>
        <ul>
          <li><strong>Both scan at checkout worldwide.</strong> Since 1 January 2005 (GS1\'s "Sunrise 2005"), US and Canadian companies have been expected to scan and process EAN-13 as well as 12-digit UPC symbols at the checkout.</li>
          <li><strong>Use the format your number was issued in.</strong> If your GS1 certificate assigns a 12-digit number (GTIN-12), encode it in UPC-A. If it assigns a 13-digit number (GTIN-13), encode it in EAN-13. Do not invent digits or buy separate numbers for different countries.</li>
          <li><strong>International sellers exporting to North America:</strong> If your domestic product carries a valid GS1-issued EAN-13, most US retailers and marketplaces accept it without relabelling. Confirm with your distributor or buyer whether they require a 12-digit UPC-A for legacy inventory systems. Walmart's fulfilment service is one place that does not accept EAN on item labels (<a href="#ean-in-the-us">see below</a>).</li>
        </ul>`
      },
      {
        id: 'side-by-side',
        h2: 'Side by side: technical specifications',
        html: `
        <div class="article-table-wrap" tabindex="0">
          <table class="article-table">
            <thead>
              <tr>
                <th scope="col">Feature</th>
                <th scope="col">UPC-A</th>
                <th scope="col">EAN-13</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Identifier length</th>
                <td>12 digits (GTIN-12)</td>
                <td>13 digits (GTIN-13)</td>
              </tr>
              <tr>
                <th scope="row">Primary geographic region</th>
                <td>United States and Canada</td>
                <td>Worldwide (Europe, UK, Asia, Latin America, Australia)</td>
              </tr>
              <tr>
                <th scope="row">Number composition</th>
                <td>Company prefix + Item reference (11 digits) + Check digit</td>
                <td>GS1 prefix (country) + Company + Item reference (12 digits) + Check digit</td>
              </tr>
              <tr>
                <th scope="row">Printed digit placement</th>
                <td>First digit left of bars, check digit right of bars; 10 digits centred below</td>
                <td>First digit floating outside left quiet zone; remaining 12 digits split below</td>
              </tr>
              <tr>
                <th scope="row">Minimum quiet zones (margins)</th>
                <td><strong>9X left, 9X right</strong> (symmetric: 2.97 mm each side at 100%)</td>
                <td><strong>11X left (3.63 mm), 7X right (2.31 mm)</strong> (asymmetric)</td>
              </tr>
              <tr>
                <th scope="row">Target physical size (100%)</th>
                <td colspan="2">Identical: <strong>37.29 mm wide</strong> (including quiet zones) &times; <strong>22.85 mm high</strong> at X = 0.330 mm</td>
              </tr>
              <tr>
                <th scope="row">Allowed checkout scale</th>
                <td colspan="2">80% to 200% (X-dimension 0.264 mm to 0.660 mm, height 18.28 mm to 45.70 mm)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <figure class="ean-diagram">
          <svg class="ean-diagram-art diagram-wide" viewBox="0 0 1000 520" role="img" aria-labelledby="upc-ean-diag-title upc-ean-diag-desc">
            <title id="upc-ean-diag-title">UPC-A vs EAN-13 structural comparison diagram</title>
            <desc id="upc-ean-diag-desc">Schematic showing UPC-A with 12 digits and 9X symmetric quiet zones versus EAN-13 with 13 digits and 11X left / 7X right quiet zones, plus the leading zero database conversion.</desc>
            <defs>
              <pattern id="diag-upc-bars" width="24" height="140" patternUnits="userSpaceOnUse">
                <rect width="3" height="140" fill="var(--text-primary)"/>
                <rect x="6" width="6" height="140" fill="var(--text-primary)"/>
                <rect x="16" width="3" height="140" fill="var(--text-primary)"/>
              </pattern>
              <pattern id="diag-ean-bars" width="24" height="140" patternUnits="userSpaceOnUse">
                <rect width="4" height="140" fill="var(--text-primary)"/>
                <rect x="7" width="5" height="140" fill="var(--text-primary)"/>
                <rect x="15" width="4" height="140" fill="var(--text-primary)"/>
              </pattern>
              <marker id="diag-arrow" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto-start-reverse">
                <path d="M1 1L5 3L1 5" fill="none" stroke="var(--optic-blue)" stroke-width="1.2"/>
              </marker>
            </defs>

            <!-- Main Comparison Card -->
            <rect x="10" y="10" width="980" height="500" rx="8" fill="var(--surface)" stroke="var(--border-subtle)"/>

            <!-- Header -->
            <g font-family="var(--font-heading, sans-serif)" fill="var(--text-primary)">
              <text x="36" y="48" font-size="22" font-weight="700">UPC-A vs. EAN-13: Structure &amp; Margins</text>
              <text x="36" y="74" font-size="14" fill="var(--text-secondary)">Retail checkout standard · Same physical symbol size (37.29 mm × 22.85 mm at X = 0.330 mm) · Schematic only</text>
            </g>

            <!-- LEFT: UPC-A -->
            <g transform="translate(36, 95)">
              <rect width="440" height="270" rx="6" fill="var(--surface-alt)" stroke="var(--border-subtle)"/>
              <text x="20" y="32" font-family="var(--font-heading, sans-serif)" font-size="17" font-weight="700" fill="var(--text-primary)">UPC-A (GTIN-12)</text>
              <text x="20" y="52" font-family="var(--font-body, sans-serif)" font-size="13" fill="var(--text-secondary)">Standard in US &amp; Canada · 12 digits</text>

              <rect x="60" y="72" width="36" height="120" fill="var(--optic-blue-tint)"/>
              <rect x="96" y="72" width="248" height="120" fill="url(#diag-upc-bars)"/>
              <rect x="344" y="72" width="36" height="120" fill="var(--optic-blue-tint)"/>

              <g stroke="var(--optic-blue)" stroke-width="1.2" fill="none">
                <path d="M60 66v-8m36 8v-8M60 62h36"/>
                <path d="M344 66v-8m36 8v-8M344 62h36"/>
              </g>
              <text x="78" y="54" font-family="var(--font-mono, monospace)" font-size="11" font-weight="700" fill="var(--optic-blue)" text-anchor="middle">9X</text>
              <text x="362" y="54" font-family="var(--font-mono, monospace)" font-size="11" font-weight="700" fill="var(--optic-blue)" text-anchor="middle">9X</text>

              <g font-family="var(--font-mono, monospace)" font-size="18" fill="var(--text-primary)">
                <text x="42" y="200" fill="var(--text-secondary)">0</text>
                <text x="110" y="208" letter-spacing="3">36000 29145</text>
                <rect x="384" y="184" width="22" height="26" rx="3" fill="var(--optic-blue-tint)"/>
                <text x="389" y="202" font-weight="700" fill="var(--optic-blue)">2</text>
              </g>
              <text x="20" y="248" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-secondary)">Symmetric quiet zones: 9X left, 9X right (2.97 mm at 100%)</text>
            </g>

            <!-- RIGHT: EAN-13 -->
            <g transform="translate(504, 95)">
              <rect width="440" height="270" rx="6" fill="var(--surface-alt)" stroke="var(--border-subtle)"/>
              <text x="20" y="32" font-family="var(--font-heading, sans-serif)" font-size="17" font-weight="700" fill="var(--text-primary)">EAN-13 (GTIN-13)</text>
              <text x="20" y="52" font-family="var(--font-body, sans-serif)" font-size="13" fill="var(--text-secondary)">Standard Worldwide &amp; Amazon · 13 digits</text>

              <rect x="52" y="72" width="44" height="120" fill="var(--optic-blue-tint)"/>
              <rect x="96" y="72" width="248" height="120" fill="url(#diag-ean-bars)"/>
              <rect x="344" y="72" width="28" height="120" fill="var(--optic-blue-tint)"/>

              <g stroke="var(--optic-blue)" stroke-width="1.2" fill="none">
                <path d="M52 66v-8m44 8v-8M52 62h44"/>
                <path d="M344 66v-8m28 8v-8M344 62h28"/>
              </g>
              <text x="74" y="54" font-family="var(--font-mono, monospace)" font-size="11" font-weight="700" fill="var(--optic-blue)" text-anchor="middle">11X</text>
              <text x="358" y="54" font-family="var(--font-mono, monospace)" font-size="11" font-weight="700" fill="var(--optic-blue)" text-anchor="middle">7X</text>

              <g font-family="var(--font-mono, monospace)" font-size="18" fill="var(--text-primary)">
                <text x="34" y="208" font-weight="700" fill="var(--optic-blue)">5</text>
                <text x="106" y="208" letter-spacing="3">901234 12345</text>
                <rect x="376" y="190" width="22" height="26" rx="3" fill="var(--optic-blue-tint)"/>
                <text x="381" y="208" font-weight="700" fill="var(--optic-blue)">7</text>
              </g>
              <text x="20" y="248" font-family="var(--font-body, sans-serif)" font-size="12" fill="var(--text-secondary)">Asymmetric quiet zones: 11X left (3.63 mm), 7X right (2.31 mm)</text>
            </g>

            <!-- BOTTOM: The Database Zero-Prefix Conversion Banner -->
            <g transform="translate(36, 385)">
              <rect width="908" height="96" rx="6" fill="var(--surface-alt)" stroke="var(--border-subtle)"/>
              <text x="24" y="32" font-family="var(--font-heading, sans-serif)" font-size="15" font-weight="700" fill="var(--text-primary)">How Retail Databases Connect Them: The Leading Zero (0)</text>
              <g font-family="var(--font-mono, monospace)" font-size="15" fill="var(--text-primary)">
                <text x="24" y="64">UPC-A: <tspan font-weight="700">036000291452</tspan> (12 digits)</text>
                <path d="M305 59h35" stroke="var(--optic-blue)" stroke-width="2" marker-end="url(#diag-arrow)"/>
                <text x="355" y="64">GTIN-13: <tspan fill="var(--optic-blue)" font-weight="700">0</tspan><tspan font-weight="700">036000291452</tspan> (13 digits)</text>
              </g>
              <text x="640" y="64" font-family="var(--font-body, sans-serif)" font-size="13" fill="var(--text-secondary)">Check digit (2) remains unchanged.</text>
            </g>
          </svg>
          <ol class="ean-diagram-legend">
            <li><strong>1. UPC-A Quiet Zones:</strong> Requires at least 9 times the narrowest bar width (9X) on both sides (2.97 mm at nominal 0.330 mm).</li>
            <li><strong>2. EAN-13 Quiet Zones:</strong> Asymmetric layout requiring 11X on the left (3.63 mm) and 7X on the right (2.31 mm) to protect the floating prefix digit.</li>
            <li><strong>3. Identical Symbol Footprint:</strong> Both barcodes share the exact same total width (37.29 mm) and bar height (22.85 mm) at nominal 100% scale.</li>
            <li><strong>4. Leading Zero Conversion:</strong> Retail inventory databases convert a 12-digit UPC-A into a 13-digit GTIN-13 by prepending a 0. The check digit is unchanged.</li>
          </ol>
          <figcaption>Schematic illustration, not a scan sample. Dimensions source: <a href="https://ref.gs1.org/standards/genspecs/" target="_blank" rel="noopener noreferrer">GS1 General Specifications</a>, Release 26.0, sections 5.2.3.4 (quiet zones) and 5.12.2.2 (nominal size).</figcaption>
        </figure>`
      },
      {
        id: 'ean-in-the-us',
        h2: 'Can I use EAN-13 in the US, or UPC-A outside it?',
        html: `
        <p>Yes. GS1 US and GS1 Canada set <strong>1 January 2005</strong> ("Sunrise 2005") as the date by which all US and Canadian companies should be able to scan and process EAN-13 and EAN-8 symbols as well as 12-digit UPCs at the checkout (<a href="https://www.gs1ca.org/files/edu_sunrise2005executivesummary_v1_en.pdf" target="_blank" rel="noopener noreferrer">GS1 Canada, Sunrise 2005 summary</a>).</p>
        <ul>
          <li>GS1 US says that under the Sunrise 2005 initiative "retailers and trading partners updated their systems to be capable of scanning and processing both UPC and EAN barcodes" (<a href="https://www.gs1us.org/upcs-barcodes-prefixes/what-is-a-gtin" target="_blank" rel="noopener noreferrer">GS1 US: What is a GTIN?</a>).</li>
          <li>GS1 US also notes that all GTIN types are intended for global use.</li>
          <li>Amazon accepts UPC, EAN, JAN and ISBN product numbers per <a href="https://sellercentral.amazon.com/help/hub/reference/external/G200317470" target="_blank" rel="noopener noreferrer">Amazon GTIN requirements</a> (see also our guide: <a href="./do-i-need-a-barcode-to-sell-on-amazon.html">Do I need a barcode to sell on Amazon?</a>).</li>
          <li><strong>Walmart is different for stock it stores.</strong> A Walmart listing accepts a 13-digit EAN (<a href="https://marketplacelearn.walmart.com/guides/Item%20setup/Item%20setup/Choose-a-product-identifier" target="_blank" rel="noopener noreferrer">Walmart: Product Identifiers</a>). But items you send to Walmart Fulfillment Services (WFS) need "a readable and scannable label with GTIN (14 digits) or UPC (12 digits)" on each unit, and Walmart's WFS guide says "EAN, vendor SKU number and FNSKU number are not acceptable barcodes" there (<a href="https://marketplacelearn.walmart.com/guides/WFS-inbound-orders-Labels" target="_blank" rel="noopener noreferrer">Walmart: WFS shipping plans, Print labels</a>). If you plan to use WFS with an EAN-13 product, check the item-label options in Seller Center before you send stock.</li>
        </ul>
        <p>If you're supplying a particular retailer, check with your buyer which number format their systems expect.</p>`
      },
      {
        id: 'converting',
        h2: 'Converting between UPC-A and EAN-13',
        tool: 'upc-ean', // converter box after this section's text (UCM-UPCEAN-01)
        html: `
        <p>Because point-of-sale systems operate internationally, modern retail databases store product identifiers in standardized 13-digit (GTIN-13) or 14-digit (GTIN-14) data fields. Here is how numbers convert mathematically:</p>

        <ul>
          <li><strong>UPC-A to EAN-13 (Add a leading 0):</strong> To represent a 12-digit UPC-A in a 13-digit EAN system, place a single <code>0</code> at the beginning. The check digit does not change.
            <br><em>Example:</em> UPC-A <code>036000291452</code> becomes EAN-13 <code>0036000291452</code>.
            <br><small>Why? In the GS1 check digit method (<a href="https://ref.gs1.org/standards/genspecs/" target="_blank" rel="noopener noreferrer">General Specifications</a> section 7.9.1), a 0 adds nothing to the weighted sum, whatever it is multiplied by. The final check digit remains identical.</small>
          </li>
          <li><strong>EAN-13 to UPC-A (Only if starting with 0):</strong> An EAN-13 can only be converted to a UPC-A if its first digit is <code>0</code>. If an EAN-13 begins with any other digit (such as <code>590...</code> or <code>890...</code>), it represents an international GS1 prefix and <strong>cannot</strong> be shortened to a 12-digit UPC. Do not truncate the first digit to force a foreign EAN into a UPC barcode.</li>
          <li><strong>14-Digit Database Padding (GTIN-14):</strong> In warehouse logistics and EDI systems, both codes are padded with leading zeros to fill 14 characters:
            <br>UPC-A: <code>00036000291452</code>
            <br>EAN-13: <code>05901234123457</code>
          </li>
        </ul>
        <p>Universal Code Maker lets you create and verify both formats: enter 11 data digits in the <a href="./upc-a-barcode-generator.html">UPC-A generator</a> to calculate the 12th check digit, or 12 data digits in the <a href="./ean-13-barcode-generator.html">EAN-13 generator</a> for the 13th.</p>`
      },
      {
        id: 'barcode-costs',
        h2: 'Where to get barcodes and what they cost',
        html: `
        <p>Universal Code Maker generates barcode graphic files (SVG, EPS, PNG) from numbers you provide for free. However, if your product is sold in retail stores or online marketplaces, the <strong>product identifier itself must be licensed from GS1</strong> so it is registered to your company in the GS1 records.</p>

        <div class="article-table-wrap" tabindex="0">
          <table class="article-table">
            <thead>
              <tr>
                <th scope="col">Licensing option</th>
                <th scope="col">Initial cost</th>
                <th scope="col">Annual renewal</th>
                <th scope="col">Best suited for</th>
              </tr>
            </thead>
            <tbody>
${GS1_FEE_ROWS_US_UK}
              <tr>
                <th scope="row"><strong>National GS1 offices</strong></th>
                <td>Varies by country</td>
                <td>Country-dependent</td>
                <td>Local national currency pricing (e.g. GS1 India, GS1 Australia, GS1 Germany)</td>
              </tr>
              <tr>
                <th scope="row"><strong>Third-Party Resellers (brokers)</strong></th>
                <td>Varies</td>
                <td>$0</td>
                <td><strong>High risk:</strong> Numbers were previously licensed to older companies. GS1 database will not show your brand name. Amazon.in says it checks UPCs against the GS1 database and removes listings with invalid UPCs.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="ean-callout">
          <strong>Why cheap reseller barcodes fail on Amazon and retail:</strong>
          <p style="margin: 0.5rem 0 0;">GS1 US says retailers check UPCs in the GS1 database and see the company each number belongs to; a number "associated with another company" risks rejection (<a href="https://www.gs1us.org/upcs-barcodes-prefixes/what-is-a-prefix" target="_blank" rel="noopener noreferrer">GS1 US: What is a Company Prefix?</a>). Amazon.in says it checks UPCs against the GS1 database and removes listings with invalid UPCs (<a href="https://sellercentral.amazon.in/help/hub/reference/external/G200317470" target="_blank" rel="noopener noreferrer">Amazon.in: Requirements for product UPCs and GTINs</a>). Amazon.com says sellers must use the correct product identifier and that false product identification, including UPC codes, is prohibited (<a href="https://sellercentral.amazon.com/help/hub/reference/external/G5JQC6VY6BVYWDPT" target="_blank" rel="noopener noreferrer">Amazon: Guidelines for UPC and GTIN</a>).</p>
        </div>
        <p style="margin-top: 1rem;">Need step-by-step guidance on licensing your company prefix from GS1, assigning unique variant numbers per SKU, and testing printed proofs before manufacturing? Read our complete seller walkthrough: <a href="./how-to-get-a-barcode-for-your-product.html">How to Get a Barcode for Your Product (GTIN Guide)</a>.</p>`
      },
      {
        id: 'choose-generator',
        h2: 'Choose your generator',
        html: `
        <p>Once you have your GS1-assigned number, select the generator below to create print-ready vector artwork or label sheets:</p>
        <div class="content-grid" style="margin: 1.5rem 0 2rem;">
          <div class="info-card" style="border-top: 4px solid var(--accent);">
            <h3 class="info-card-title">Make a UPC-A barcode</h3>
            <p>For products sold in the United States or Canada. Enter 11 data digits to calculate the 12th check digit, or all 12 digits to verify.</p>
            <ul style="font-size: 0.9rem; color: var(--text-secondary); margin: 0.75rem 0 1.25rem 1.2rem;">
              <li>12 digits (GTIN-12)</li>
              <li>Vector SVG &amp; EPS for packaging</li>
              <li>Avery label sheet layouts</li>
            </ul>
            <a href="./upc-a-barcode-generator.html" class="cta-launch-btn" style="text-decoration: none; display: inline-flex; justify-content: center;">
              Open UPC-A Generator
            </a>
          </div>

          <div class="info-card" style="border-top: 4px solid var(--optic-blue);">
            <h3 class="info-card-title">Make an EAN-13 barcode</h3>
            <p>For products sold internationally, outside North America, or on global Amazon stores. Generate directly on the page or open in the studio.</p>
            <ul style="font-size: 0.9rem; color: var(--text-secondary); margin: 0.75rem 0 1.25rem 1.2rem;">
              <li>13 digits (GTIN-13)</li>
              <li>On-page generator &amp; preview</li>
              <li>Quiet-zone &amp; packaging guide</li>
            </ul>
            <a href="./ean-13-barcode-generator.html" class="cta-launch-btn" style="text-decoration: none; display: inline-flex; justify-content: center;">
              Open EAN-13 Generator
            </a>
          </div>

          <div class="info-card" style="border-top: 4px solid var(--sensor-green);">
            <h3 class="info-card-title">How to get a barcode for your product</h3>
            <p>Step-by-step walkthrough: licensing your GTIN, assigning variant numbers per SKU, and testing proofs before printing.</p>
            <ul style="font-size: 0.9rem; color: var(--text-secondary); margin: 0.75rem 0 1.25rem 1.2rem;">
              <li>4-step packaging pipeline</li>
              <li>Official national fee comparison</li>
              <li>Amazon &amp; retailer verification rules</li>
            </ul>
            <a href="./how-to-get-a-barcode-for-your-product.html" class="cta-launch-btn" style="text-decoration: none; display: inline-flex; justify-content: center;">
              Read Product Barcode Guide
            </a>
          </div>
        </div>`
      },
      {
        id: 'related-codes',
        h2: 'Smaller and related barcodes',
        html: `
        <ul>
          <li><strong>EAN-8 and UPC-E</strong>: short versions for very small packs (8 digits). Universal Code Maker does not generate these.</li>
          <li><strong>ISBN</strong>: books use an EAN-13 whose number starts with 978 or 979, from your national ISBN agency rather than GS1. <a href="./isbn-book-barcode-generator.html">ISBN barcode generator</a>.</li>
          <li><strong>ITF-14</strong>: outer cartons and cases use a 14-digit number in an ITF-14 barcode, not EAN-13 or UPC-A. <a href="./itf-14-barcode-generator.html">ITF-14 generator</a>.</li>
        </ul>`
      },
      {
        id: 'mistakes',
        h2: 'Common mistakes to avoid',
        html: `
        <ul>
          <li><strong>Buying recycled barcodes from brokers.</strong> GS1 US warns that numbers associated with another company risk rejection, and Amazon.in says it removes listings whose UPCs don't match GS1's database.</li>
          <li><strong>Buying separate UPC and EAN numbers for the same item.</strong> Unnecessary expense: scanners worldwide read both; an EAN-13 scans in the US, and a UPC-A scans in Europe.</li>
          <li><strong>Truncating the first digit of an EAN-13.</strong> Only EAN-13s starting with 0 have a UPC-A counterpart. International prefixes 1–9 cannot be shortened.</li>
          <li><strong>Encroaching on quiet zones.</strong> UPC-A needs 9X margins each side; EAN-13 needs 11X on the left. Placing artwork, text or box edges too close causes register read errors.</li>
          <li><strong>Confusing SKU with UPC or EAN.</strong> A SKU is your internal warehouse inventory code. A GTIN is the universal retail identifier recognized across the supply chain.</li>
        </ul>`
      }
    ],
    faqs: [
      {
        q: 'Is a UPC the same as an EAN?',
        a: 'They are part of the same GS1 barcode family. A UPC-A carries a 12-digit number (GTIN-12) primarily used in North America, while an EAN-13 carries a 13-digit number (GTIN-13) used worldwide. Adding a leading 0 to a UPC-A converts it into a valid 13-digit GTIN without changing the check digit.'
      },
      {
        q: 'Can I use an EAN-13 barcode in the United States?',
        a: 'Yes. Since 1 January 2005 (GS1\'s Sunrise 2005), US and Canadian companies have been expected to scan and process EAN-13 symbols as well as 12-digit UPCs. If supplying a US retailer, confirm whether their inventory system accepts GTIN-13 or requires GTIN-12.'
      },
      {
        q: 'What is the cheapest way to get a legitimate UPC or EAN barcode?',
        a: 'If you only need a few numbers, GS1 US sells single GTINs for ' + GS1_FEES.usSingle + ' with no annual renewal fee. Other GS1 offices, such as GS1 UK and GS1 India, set their own fees; check their websites. Avoid cheap third-party brokers, as unverified reseller barcodes risk rejection on Amazon and retail stores. For a complete breakdown of licensing options, see our guide: <a href="./how-to-get-a-barcode-for-your-product.html">How to get a barcode for your product</a>.'
      },
      {
        q: 'How do I convert a UPC-A to an EAN-13?',
        a: 'Add a 0 in front of the 12 digits. The check digit does not change, because a 0 adds nothing to the weighted sum in the GS1 check digit method. For example, UPC-A 036000291452 becomes EAN-13 0036000291452.'
      },
      {
        q: 'Are UPC-A and EAN-13 barcodes the same physical size?',
        a: 'Yes. At the nominal 100% scale, both barcodes share the identical overall width of 37.29 mm (including blank margins) and bar height of 22.85 mm at X = 0.330 mm, per GS1 General Specifications.'
      },
      {
        q: 'Do I need both a UPC and an EAN for my product?',
        a: 'No. One universal GS1 product identifier functions globally. Scanners in Europe can read UPC-A barcodes, and modern scanners in the US can read EAN-13 barcodes. Marketplaces such as Amazon accept both formats.'
      }
    ]
  },
  {
    slug: 'barcode-printing-supplies',
    name: 'What to print and scan barcodes with',
    h1: 'What to print and scan barcodes with',
    badge: 'Printing Guide',
    queryParam: 'symbology=ean-13',
    metaTitle: 'What to Print and Scan Barcodes With',
    metaDescription: 'Label sheets, thermal label sizes and scanners for printing barcodes, with Amazon\'s FNSKU label rules and which scanners can read QR codes.',
    lead: 'Which label sheets and thermal sizes fit the presets in our label maker, what Amazon asks for on FNSKU and box labels, and which scanners read which codes. Each section links the matching preset and an Amazon search.',
    datePublished: '2026-12-16',
    dateModified: '2026-12-16',
    sources: [
      { name: 'Avery: Template 5160 (Address Labels 1" x 2-5/8", 30 per sheet)', url: 'https://www.avery.com/templates/5160', checked: '2026-12-12' },
      { name: 'Amazon Seller Central (US): Use Amazon barcodes for FBA (label size, printers, print quality)', url: 'https://sellercentral.amazon.com/help/hub/reference/external/G200141490', checked: '2026-12-11' },
      { name: 'Amazon Seller Central (US): Shipping label requirements (box labels)', url: 'https://sellercentral.amazon.com/help/hub/reference/external/G200178470', checked: '2026-12-11' },
      { name: 'Zebra Technologies: What Is a 2D Barcode?', url: 'https://www.zebra.com/us/en/resource-library/faq/what-is-a-2d-barcode.html', checked: '2026-12-13' },
      { name: 'Datalogic: How to choose between laser scanner, linear or area imager solutions', url: 'https://www.datalogic.com/eng/media-center/e-books/how-to-choose-between-laser-scanner-linear-or-area-imager-solutions-datalogic-ebd-14.html', checked: '2026-12-13' },
    ],
    relatedSlugs: [
      'avery-5160-barcode-generator',
      'amazon-fba-fnsku-barcode-generator',
      'bulk-barcode-generator-excel',
      'itf-14-barcode-generator',
      'data-matrix-generator',
      'do-i-need-a-barcode-to-sell-on-amazon'
    ],
    ctas: [
      { href: '../index.html?label=open&preset=avery-5160', label: 'Open the label maker' },
      { href: '../barcode-scanner.html', label: 'Check a printed code' }
    ],
    sections: [
      {
        id: 'about-these-links',
        h2: 'About the links on this page',
        html: `
        <p>The Amazon links here are searches, not product picks: we have not tested these products, and you choose what to buy. They are affiliate links to ${SUPPLY_STORE_NAME}: Universal Code Maker is an Amazon Associate and earns from qualifying purchases. Prices, delivery and stock are for the US store. Outside the US, search your own Amazon store for the same item.</p>`
      },
      {
        id: 'label-sheets',
        h2: 'Label sheets for office printers',
        html: `
        <p><strong>US Letter.</strong> Avery 5160 labels are 1 × 2⅝ in, 30 per sheet. The <a href="../index.html?label=open&amp;preset=avery-5160">label maker</a> has an Avery 5160 preset, an <a href="./amazon-fba-fnsku-barcode-generator.html">Amazon FNSKU</a> preset on the same sheet with Amazon's white space, and Avery 5163 (4 × 2 in).</p>
        <p><strong>A4.</strong> Amazon Seller Central prints FNSKU labels on A4 sheets of 21, 24, 27, 40 and 44 labels. The label maker has a preset for each: 63.5 × 38.1 mm (21), 63.5 × 33.9 mm (24), 63.5 × 29.6 mm (27), 52.5 × 29.7 mm (40) and 48.5 × 25.4 mm (44). The 40-per-sheet labels have no margins: they run to the edge of the paper.</p>
        <p>Print one test page on plain paper at Actual size first, and check it against a label sheet before printing on labels. For Amazon FNSKU labels, Amazon asks for a laser or thermal printer, not inkjet.</p>
        <p class="supplies-links">Search on ${SUPPLY_STORE_NAME}: ${supplyLinksFor(['avery-5160', 'avery-5163', 'laser-printer'])}.</p>`
      },
      {
        id: 'thermal-labels',
        h2: 'Thermal label printers and rolls',
        html: `
        <p>Amazon's rules for FNSKU labels: each label between 1 × 2 in and 2 × 3 in, printed at 300 dpi or more, and readable and scannable for 24 months. Seller Central is set up for thermal printers; laser printers also work, inkjet printers don't.</p>
        <p>The <a href="../index.html?label=open&amp;preset=retail-225-125">label maker</a> has thermal sizes of 2 × 1 in, 2.25 × 1.25 in, 3 × 2 in and 4 × 6 in. The 2 × 1 in and 2.25 × 1.25 in sizes are inside Amazon's FNSKU range.</p>
        <p>Carton labels: Amazon's FBA box ID label is 3⅓ × 4 in, and with a thermal printer you can choose 4 × 6 in in the box label print options. For your own carton barcodes, see the <a href="./itf-14-barcode-generator.html">ITF-14 generator</a>.</p>
        <p class="supplies-links">Search on ${SUPPLY_STORE_NAME}: ${supplyLinksFor(['thermal-printer', 'thermal-2x1', 'thermal-225x125', 'thermal-4x6'])}.</p>`
      },
      {
        id: 'scanners',
        h2: 'Barcode scanners',
        html: `
        <p>A 2D scanner (also called an imager) reads ordinary barcodes and 2D codes such as QR codes and <a href="./data-matrix-generator.html">Data Matrix</a>. A laser scanner reads only ordinary (1D) barcodes and can't read a code on a phone screen. If you print Data Matrix or QR codes, or customers show codes on their phones, choose a 2D scanner.</p>
        <p>No scanner yet? Our <a href="../barcode-scanner.html">scanner page</a> reads codes from an image or your camera, in the browser, so you can check a test print.</p>
        <p class="supplies-links">Search on ${SUPPLY_STORE_NAME}: ${supplyLinksFor(['scanner-2d'])}.</p>`
      }
    ],
    faqs: [
      {
        q: 'Can I print Amazon FNSKU labels on an inkjet printer?',
        a: 'Amazon says no: use a thermal or laser printer. It also asks for 300 dpi or more, and labels that stay readable and scannable for 24 months.'
      },
      {
        q: 'Which scanner can read QR codes?',
        a: 'A 2D scanner, also called an imager. It reads ordinary barcodes too. Laser scanners read only ordinary 1D barcodes.'
      },
      {
        q: 'Why do the links go to the US Amazon store?',
        a: 'Our Amazon affiliate account is with the US store for now. Prices, delivery and stock are for the US; outside the US, search your own Amazon store for the same item.'
      }
    ]
  }
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2026-11-23" -> "23 November 2026" (fixed English format, independent of the build machine's locale). */
function longDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** The date every fact on a guide was last confirmed: the oldest `checked` date in its sources (UCM-KW-03). */
function factsCheckedDate(article) {
  if (!Array.isArray(article.sources) || article.sources.length === 0) return null;
  return article.sources.map((src) => src.checked).sort()[0];
}

function sourcesListHtml(sources) {
  return `<ul class="sources-list">${sources.map((src) => `
          <li><a href="${src.url}" target="_blank" rel="noopener noreferrer">${src.name}</a>, checked <time datetime="${src.checked}">${longDate(src.checked)}</time></li>`).join('')}
        </ul>`;
}

function generateArticleHtml(article) {
  const pageUrl = `${SITE_URL}/pages/${article.slug}.html`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": article.h1,
    "description": article.metaDescription,
    "url": pageUrl,
    "mainEntityOfPage": pageUrl,
    "datePublished": article.datePublished,
    ...(article.dateModified ? { "dateModified": article.dateModified } : {}),
    ...(article.sources ? { "citation": article.sources.map(src => ({ "@type": "CreativeWork", "name": src.name, "url": src.url })) } : {}),
    "author": { "@type": "Organization", "name": "Universal Code Maker", "url": `${SITE_URL}/` },
    "publisher": { "@type": "Organization", "name": "Universal Code Maker", "url": `${SITE_URL}/` },
    "image": `${SITE_URL}/assets/og-preview.png?v=4`
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": article.faqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": { "@type": "Answer", "text": f.a }
    }))
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE_URL}/` },
      { "@type": "ListItem", "position": 2, "name": article.name, "item": pageUrl }
    ]
  };

  const ctasHtml = article.ctas.map(c => `
        <a href="${c.href}" class="cta-launch-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
          ${c.label}
        </a>`).join('');

  // Facts-checked date (UCM-KW-03): the oldest `checked` date among the page's sources, never typed by hand.
  const factsChecked = factsCheckedDate(article);
  const allSections = factsChecked
    ? [...article.sections, { id: 'sources', h2: 'Sources', html: sourcesListHtml(article.sources) }]
    : article.sections;

  const tocHtml = allSections.map(s => `
          <li><a href="#${s.id}">${s.h2}</a></li>`).join('');

  const sectionsHtml = allSections.map(s => `
    <section class="article-section" id="${s.id}" aria-labelledby="${s.id}-title">
      <h2 id="${s.id}-title">${s.h2}</h2>
      ${s.html.trim()}${s.tool === 'upc-ean' ? upcEanConverterHtml() : ''}
    </section>`).join('\n');

  const faqItemsHtml = article.faqs.map((f, i) => `
    <details class="faq-item" ${i === 0 ? 'open' : ''}>
      <summary class="faq-question">
        <span>${f.q}</span>
        <span class="faq-icon">▼</span>
      </summary>
      <div class="faq-answer">
        <p>${f.a}</p>
      </div>
    </details>
  `).join('');

  return `${headTopHtml(article, pageUrl)}
${PAGE_STYLES}${factsChecked ? FACTS_CHECKED_STYLES : ''}${article.onpageTool === 'check-digit' ? '\n  <link rel="stylesheet" href="../css/check-digit-onpage.css?v=1.0">' : ''}${article.sections.some((s) => s.tool === 'upc-ean') ? upcEanConverterCssLink() : ''}

  <!-- Structured Data JSON-LD Schemas -->
  <script type="application/ld+json">
    ${JSON.stringify(articleJsonLd, null, 2)}
  </script>
  <script type="application/ld+json">
    ${JSON.stringify(faqJsonLd, null, 2)}
  </script>
  <script type="application/ld+json">
    ${JSON.stringify(breadcrumbJsonLd, null, 2)}
  </script>
</head>
<body>

${siteHeaderHtml(article.queryParam, `pages/${article.slug}.html`)}

  <main class="seo-page-container">

    <section class="hero-banner">
      <div class="hero-badge">
        <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="12" cy="12" r="10"/></svg>
        ${article.badge}
      </div>
      <h1 class="hero-title">${article.h1}</h1>
      <p class="hero-lead">${article.lead}</p>${factsChecked ? `
      <p class="facts-checked">Facts last checked: <time datetime="${factsChecked}">${longDate(factsChecked)}</time> (<a href="#sources">sources</a>)</p>` : ''}
      <div class="article-ctas">${ctasHtml}
      </div>${hasEanWorkflow(article.slug) ? identifierNoticeHtml(false) : ''}
    </section>
${article.onpageTool === 'check-digit' ? `
    ${checkDigitOnpageHtml()}
` : ''}
    <div class="article-layout">
      <nav class="article-toc" aria-label="On this page">
        <h2>On this page</h2>
        <ol>${tocHtml}
          <li><a href="#faq">Frequently asked questions</a></li>
        </ol>
      </nav>

      <article class="article-body">
${sectionsHtml}
      </article>
    </div>

    <section class="faq-section" id="faq">
      <h2 style="font-size: 1.4rem; font-weight: 700; margin-bottom: 1.25rem; color: var(--text-primary);">Frequently asked questions</h2>
      <div class="faq-accordion">
        ${faqItemsHtml}
      </div>
    </section>

    <!-- Related guides and barcode tools -->
    <section style="margin-bottom: 3rem;">
      <h2 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 1rem; color: var(--text-primary); display: flex; align-items: center; gap: 0.5rem;">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--scanner-laser)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
        Related guides and barcode tools
      </h2>
      <div class="related-grid">
        ${((article.relatedSlugs && article.relatedSlugs.length > 0)
          ? article.relatedSlugs.map(s => [...SEO_PAGES, ...ARTICLES].find(x => x.slug === s)).filter(Boolean)
          : SEO_PAGES.filter(p => p.slug !== article.slug).slice(0, 6)
        ).map(p => `
          <a href="./${p.slug}.html" class="related-card">
            <span class="related-tag">${p.category || p.badge || 'Seller Guide'}</span>
            <span class="related-title">
              <span>${p.name}</span>
              <span class="related-arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></span>
            </span>
          </a>
        `).join('')}
      </div>
    </section>

  </main>

${SITE_FOOTER_HTML}
</body>
</html>`;
}

// Shared page chrome: the same <head> start, styles, header and footer for landing pages and guide pages.
// `meta` needs metaTitle and metaDescription; `pageUrl` is the canonical URL.
function headTopHtml(meta, pageUrl) {
  const page = meta;
  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <!-- Google Analytics: loads only after consent (js/core/consent-analytics.js) -->
  <script src="/js/core/consent-analytics.js?v=1.1" defer></script>
  <!-- Google AdSense -->
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3988564922048072" crossorigin="anonymous"></script>


  <meta charset="UTF-8">
  <script>/* Saved theme before the page is drawn: no light or dark flash (UCM-DARK-02). Same defaults as js/v2-nav.js. */try{var d=document.documentElement;d.setAttribute('data-theme',localStorage.getItem('ucm_theme')||'light');d.setAttribute('data-accent',localStorage.getItem('ucm_accent')||'crimson')}catch(e){}</script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${page.metaTitle}</title>
  <meta name="description" content="${page.metaDescription}">
  <link rel="canonical" href="${pageUrl}">
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">

  <meta name="theme-color" content="#ff2a4b">

  <!-- Favicons & App Icons (Google Search & Multi-Platform Compliant) -->
  <link rel="icon" type="image/svg+xml" href="../assets/favicon.svg?v=2">
  <link rel="icon" type="image/png" sizes="192x192" href="../assets/icon-192.png?v=2">
  <link rel="alternate icon" type="image/png" sizes="32x32" href="../assets/favicon-32x32.png?v=2">
  <link rel="shortcut icon" href="../favicon.ico?v=2">
  <link rel="apple-touch-icon" sizes="180x180" href="../assets/apple-touch-icon.png?v=2">
  <link rel="manifest" href="../site.webmanifest">

  <!-- Open Graph & Social -->
  <meta property="og:title" content="${page.metaTitle}">
  <meta property="og:description" content="${page.metaDescription}">
  <meta property="og:url" content="${pageUrl}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="${SITE_URL}/assets/og-preview.png?v=4">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${page.metaTitle}">
  <meta name="twitter:description" content="${page.metaDescription}">
  <meta name="twitter:image" content="${SITE_URL}/assets/og-preview.png?v=4">

  <!-- Self-hosted fonts (declared in ../css/v2-theme.css); preload visible above the fold -->
  <link rel="preload" href="../assets/fonts/space-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="../assets/fonts/nunito-latin.woff2" as="font" type="font/woff2" crossorigin>

  <link rel="stylesheet" href="../css/v2-theme.css?v=${ASSET_VERSION}">
  <link rel="stylesheet" href="../css/v2-pages.css?v=${ASSET_VERSION}">${barcodeOnpageCssLink(page.slug)}${qrOnpageCssLink(page.slug)}${page.slug === 'upi-qr-code-generator' ? '\n  <link rel="stylesheet" href="../css/upi-onpage.css?v=1.0">' : ''}${eanWorkflowStyles(page.slug)}

  <script>
    (function () {
      const savedTheme = localStorage.getItem('ucm_theme') || 'light';
      document.documentElement.setAttribute('data-theme', savedTheme);
      const savedAccent = localStorage.getItem('ucm_accent') || 'crimson';
      document.documentElement.setAttribute('data-accent', savedAccent);
    })();
  </script>
  ${siteNavHeadHtml('../')}
`;
}

// UCM-CSS-01 (2026-12-01): the shared styles live in css/tool-pages.css, linked where the inline block was.
const TOOL_PAGES_CSS_VERSION = '1.1';
const PAGE_STYLES = `  <link rel="stylesheet" href="../css/tool-pages.css?v=${TOOL_PAGES_CSS_VERSION}">`;

// Only on guides that show a facts-checked date, so other pages stay byte-for-byte unchanged (UCM-KW-03).
const FACTS_CHECKED_STYLES = `
  <style>
    .facts-checked { margin: .75rem auto 1rem; font-size: .92rem; color: var(--text-secondary); }
    .facts-checked a { color: var(--accent-text); }
    .sources-list { padding-left: 1.2rem; line-height: 1.7; }
    .sources-list li { margin-bottom: .35rem; }
  </style>`;

// `queryParam` sets which format/QR type the "Launch Studio" button opens.
// Two equal hero buttons and a one-line note, for pages where the visitor picks the code type first
// (UCM-IDEAS-02 idea 4, bulk page). Pages without `ctas` keep the single button.
function heroCtaPairHtml(page) {
  const esc = (q) => q.replace(/&/g, '&amp;');
  const buttons = page.ctas.map((c) => `<a href="../index.html?${esc(c.query)}" class="cta-launch-btn">${c.label}</a>`).join('\n        ');
  return `<div class="cta-pair">
        ${buttons}
      </div>${page.ctaNote ? `\n      <p class="cta-note">${page.ctaNote}</p>` : ''}`;
}

function siteHeaderHtml(queryParam, currentPath) {
  const page = { queryParam };
  return `  <!-- Site Header -->
  <header class="v2-header">
    <div class="wrap">
      <div class="v2-header-container">
        <a href="../index.html" class="v2-brand">
          <div class="v2-brand-badge" style="background: var(--surface);">
            <img src="../assets/logo-icon.png?v=2" alt="" width="34" height="34" style="display: block; object-fit: contain;">
          </div>
          <div>
            <div class="v2-brand-title">
              Universal Code Maker
            </div>
            <span class="v2-brand-tagline">QR codes and barcodes, made in your browser</span>
          </div>
        </a>

        <div class="v2-nav-links">
          <a href="../index.html?${page.queryParam}" class="btn btn-laser btn-sm" style="text-decoration: none;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            Launch Studio
          </a>
          <a href="../about.html" class="v2-nav-link">About</a>
          <a href="../symbology-docs.html" class="v2-nav-link">Docs</a>
          <a href="../barcode-scanner.html" class="v2-nav-link">Scanner</a>
          <div class="v2-accent-picker" title="Accent colour" aria-label="Accent colour">
            <button type="button" class="accent-dot active" data-accent="crimson" title="Red" aria-label="Red accent"></button>
            <button type="button" class="accent-dot" data-accent="cobalt" title="Blue" aria-label="Blue accent"></button>
            <button type="button" class="accent-dot" data-accent="amber" title="Amber" aria-label="Amber accent"></button>
            <button type="button" class="accent-dot" data-accent="emerald" title="Green" aria-label="Green accent"></button>
          </div>
          <button type="button" class="theme-toggle-btn" id="theme-toggle-btn" aria-label="Switch to dark theme">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            <span>Dark</span>
          </button>
        </div>
        ${siteNavButtonHtml()}
      </div>
    </div>
  </header>
  ${siteNavDialogHtml('../', currentPath)}`;
}

const SITE_FOOTER_HTML = `  <!-- Site Footer -->
  <footer class="v2-footer">
    <div class="wrap">
      <!-- Same footer as the studio and root pages (keep in sync with index.html) -->
      <div class="footer-top">
        <div class="footer-brand">
          <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem;">
            <div class="v2-brand-badge" style="width: 38px; height: 38px; background: var(--surface);">
              <img src="../assets/logo-icon.png?v=2" alt="" width="30" height="30" style="display: block; object-fit: contain;">
            </div>
            <div class="v2-brand-title">
              Universal Code Maker
            </div>
          </div>
          <p style="font-size: 0.88rem; color: var(--text-secondary); line-height: 1.5;">
            Browser-based QR &amp; barcode tools with local payload generation, practical export options, and print-testing guidance.
          </p>
        </div>

        <div class="footer-links-group">
          <div class="footer-links-col">
            <h2 class="footer-heading">Quick Links</h2>
            <ul>
              <li><a href="../index.html">Studio</a></li>
              <li><a href="../index.html#symbologies">Symbologies Directory</a></li>
              <li><a href="../barcode-scanner.html">Barcode &amp; QR Scanner</a></li>
            <li><a href="../pages/barcode-printing-supplies.html">Printing supplies</a></li>
            </ul>
          </div>
          <div class="footer-links-col">
            <h2 class="footer-heading">Standards &amp; Docs</h2>
            <ul>
              <li><a href="../symbology-docs.html">Symbology Documentation</a></li>
              <li><a href="../about.html">About &amp; Mission</a></li>
              <li><a href="../privacy-policy.html">Your codes stay in your browser</a></li>
            </ul>
          </div>
          <div class="footer-links-col">
            <h2 class="footer-heading">Ecosystem</h2>
            <ul>
              <li><a href="https://primordialparadigm.com" target="_blank" rel="noopener">Primordial Paradigm ↗</a></li>
              <li><a href="../contact.html">Report Feedback</a></li>
            </ul>
          </div>
        </div>
      </div>

      <!-- 5-Column Programmatic SEO & Symbology Directory Matrix -->
      <div class="v2-footer-matrix" id="site-directory">
        <div class="v2-dir-col">
          <h2 class="footer-heading" style="display: flex; align-items: center; gap: 0.45rem;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--scanner-laser)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            Retail &amp; Publishing
          </h2>
          <ul>
            <li><a href="./ean-13-barcode-generator.html">EAN-13 Barcode Generator</a></li>
            <li><a href="./upc-a-barcode-generator.html">UPC-A Barcode Generator</a></li>
            <li><a href="./isbn-book-barcode-generator.html">ISBN Bookland Barcode</a></li>
            <li><a href="./shopify-barcode-generator.html">Shopify Product Barcode</a></li>
            <li><a href="./amazon-fba-fnsku-barcode-generator.html">Amazon FBA / FNSKU Barcode</a></li>
          </ul>
        </div>

        <div class="v2-dir-col">
          <h2 class="footer-heading" style="display: flex; align-items: center; gap: 0.45rem;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
            Logistics, Sheets &amp; Bulk
          </h2>
          <ul>
            <li><a href="./avery-5160-barcode-generator.html">Avery 5160 Label Generator</a></li>
            <li><a href="./bulk-barcode-generator-excel.html">Bulk Excel Barcode Generator</a></li>
            <li><a href="./code-128-barcode-generator.html">Code 128 Shipping Barcode</a></li>
            <li><a href="./code-39-barcode-generator.html">Code 39 Asset Barcode</a></li>
            <li><a href="./itf-14-barcode-generator.html">ITF-14 Carton Barcode</a></li>
          </ul>
        </div>

        <div class="v2-dir-col">
          <h2 class="footer-heading" style="display: flex; align-items: center; gap: 0.45rem;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--optic-blue)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
            2D Industrial &amp; Density
          </h2>
          <ul>
            <li><a href="./data-matrix-generator.html">Data Matrix 2D Generator</a></li>
            <li><a href="./gs1-data-matrix-generator.html">GS1 Data Matrix Generator</a></li>
            <li><a href="./aztec-code-generator.html">Aztec Code Generator</a></li>
            <li><a href="./pdf417-barcode-generator.html">PDF417 Barcode Generator</a></li>
            <li><a href="../symbology-docs.html">Barcode &amp; QR Symbology Guides</a></li>
          </ul>
        </div>

        <div class="v2-dir-col">
          <h2 class="footer-heading" style="display: flex; align-items: center; gap: 0.45rem;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--sensor-green)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            Smart QR Generators
          </h2>
          <ul>
            <li><a href="./google-reviews-qr-code-generator.html">Google Review QR</a></li>
            <li><a href="./upi-qr-code-generator.html">UPI Scan-to-Pay QR</a></li>
            <li><a href="./wifi-qr-code-generator.html">Wi-Fi Network QR Code</a></li>
            <li><a href="./vcard-qr-code-generator.html">vCard Digital Contact QR</a></li>
            <li><a href="./google-maps-location-qr-code-generator.html">Google Maps Location QR</a></li>
            <li><a href="./crypto-qr-code-generator.html">Crypto Wallet QR Code</a></li>
            <li><a href="./calendar-event-qr-code-generator.html">Calendar Event (iCal) QR</a></li>
          </ul>
        </div>

        <div class="v2-dir-col">
          <h2 class="footer-heading" style="display: flex; align-items: center; gap: 0.45rem;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            Messaging &amp; Text QR
          </h2>
          <ul>
            <li><a href="./whatsapp-qr-code-generator.html">WhatsApp Direct Chat QR</a></li>
            <li><a href="./email-qr-code-generator.html">Email Message QR Code</a></li>
            <li><a href="./sms-qr-code-generator.html">SMS Direct Message QR</a></li>
            <li><a href="./phone-call-qr-code-generator.html">Phone Call Dialer QR</a></li>
            <li><a href="./plain-text-qr-code-generator.html">Plain Text QR Code</a></li>
          </ul>
        </div>
        ${footerGuidesColumnHtml('../')}
      </div>

      <div class="footer-bottom">
        <p>&copy; 2026 UniversalCodeMaker.com. Free, Client-Side Code Generator.${footerUpdatedHtml('../changes.html')}</p>
        <ul class="v2-footer-legal-links">
          <li><a href="../terms.html">Terms of Service</a></li>
          <li><a href="../privacy-policy.html">Privacy Policy</a></li>
          <li class="js-consent-settings" hidden><a href="../privacy-policy.html#consent">Privacy and cookie settings</a></li>
          <li><a href="../symbology-docs.html">Symbology Docs</a></li>
          <li><a href="../about.html">About Us</a></li>
          <li><a href="../contact.html">Contact Us</a></li>
        </ul>
        <div class="v2-trademark-notice">
          QR Code is a registered trademark of DENSO WAVE INCORPORATED. Avery&reg; and Avery template numbers are registered trademarks of Avery Products Corporation / CCL Industries Inc. GS1, EAN, and UPC are registered trademarks of GS1 AISBL. Amazon is a trademark of Amazon.com, Inc. or its affiliates. Google and Google Reviews are trademarks of Google LLC. WhatsApp is a registered trademark of Meta Platforms, Inc. UPI is a registered trademark of NPCI. All product and company names are trademarks&trade; or registered&reg; trademarks of their respective holders; use does not imply any affiliation or endorsement.
        </div>
      </div>
    </div>
  </footer>

  <!-- Navigation & Theme Sync Script -->
  <script src="../js/v2-nav.js?v=2.5"></script>
  <script src="../js/core/header-offset.js?v=1.0"></script>
`;

// Batch 5 (UCM-IMP-05, owner "yes" 2026-12-01): the "Why use X" block is gone. Benefits that the specs card
// does not already say are kept here, by title, and shown under "Good to know" in the specs card; the rest
// repeated a spec row and are dropped (checked page by page on 2026-12-01). A title that does not match the
// page's benefits stops the build, so nothing disappears silently.
// Caution titles that only repeat the "Before you print" heading are not shown; specific ones are.
const GENERIC_CAUTION_TITLES = ['Before you print', 'Before you use it', 'Before you share it', 'Before you print a batch', 'Rules to know', 'Rules to check'];

const KEEP_BENEFITS = {
  'amazon-fba-fnsku-barcode-generator': ['Different FNSKU per label'],
  'avery-5160-barcode-generator': ['Any code type', 'Plain PDF'],
  'calendar-event-qr-code-generator': ['No copying dates by hand', 'No account needed'],
  'code-128-barcode-generator': ['Read by almost any scanner'],
  'code-39-barcode-generator': ['Simple and widely read'],
  'crypto-qr-code-generator': ['No long address to copy', 'Public address only'],
  'data-matrix-generator': ['Very small', 'Reads when damaged'],
  'email-qr-code-generator': ['The right subject every time', 'Sent from their own mail app', 'No typing the address'],
  'google-maps-location-qr-code-generator': ['Works without an address', 'No address to retype'],
  'google-reviews-qr-code-generator': ['Straight to the review box', 'Print once'],
  'pdf417-barcode-generator': ['Fits long labels', 'Holds a lot of text'],
  'phone-call-qr-code-generator': ['No misdialled numbers', 'Works without data'],
  'plain-text-qr-code-generator': ['Readable offline'],
  'shopify-barcode-generator': ['Your own SKUs work'],
  'sms-qr-code-generator': ['No number to type', 'Works without data', 'Your exact wording'],
  'upc-a-barcode-generator': ['Print-size aware'],
  'upi-qr-code-generator': ['Works with the usual UPI apps', 'Fixed amount or open'],
  'vcard-qr-code-generator': ['No typing for the other person', 'Works without internet'],
  'whatsapp-qr-code-generator': ['No saving the number first', 'A greeting that tells you why', 'Works with WhatsApp Business'],
  'wifi-qr-code-generator': ['No password to spell out', "Uses the phone's own camera", 'Nothing to keep paying for'],
};

// Extra sections on tool pages, after the how-to guide (UCM-KW-05, 2026-12-30): searches the page already answers,
// in the words people use. Size limits: ISO/IEC 16022 square sizes; STATIC-WORD-03 checks them against bwip-js.
const DATA_MATRIX_SIZES = [[10, 6, 3], [12, 10, 6], [14, 16, 10], [16, 24, 16], [18, 36, 25], [20, 44, 31], [22, 60, 43], [24, 72, 52], [26, 88, 64]];
const PAGE_SECTIONS = {
  'data-matrix-generator': {
    id: 'size-chart', title: 'Data Matrix size chart',
    html: `
      <p>A Data Matrix code grows with the text you put in it. To work out the printed size, multiply the number of modules (the small squares) by the size of one module. A 16 × 16 code with 0.25 mm modules is 4 mm wide, plus a blank margin of at least one module on each side.</p>
      <div class="article-table-wrap" style="margin-bottom: 0.9rem;" tabindex="0" role="region" aria-label="Data Matrix size chart">
        <table class="article-table">
          <thead><tr><th scope="col">Size in modules</th><th scope="col">Holds up to</th><th scope="col">Width at 0.25 mm modules</th><th scope="col">Width at 0.5 mm modules</th></tr></thead>
          <tbody>
${DATA_MATRIX_SIZES.map(([n, digits, letters], i) => `            <tr><td>${n} × ${n}</td><td>${i === 0 ? `${digits} digits or ${letters} capital letters` : `${digits} or ${letters}`}</td><td>${n * 0.25} mm</td><td>${n * 0.5} mm</td></tr>`).join('\n')}
          </tbody>
        </table>
      </div>
      <p>Mixed text and symbols can need a larger size. Your scanner's manual gives the smallest module it can read.</p>`
  },
  'crypto-qr-code-generator': {
    id: 'solana-qr-code', title: 'Make a Solana QR code',
    html: `
      <p>Choose Solana in the crypto tool and paste your public wallet address. Add an amount in SOL if you want to ask for a fixed sum, or leave it blank and let the payer decide.</p>
      <p>The code holds a Solana Pay link. Wallet apps that support those links fill in the address, and usually the amount, for the payer. It works for SOL only, not for tokens such as USDC.</p>
      <p>Before you print it, scan it with your own wallet and compare the address with the one on your receive screen.</p>`
  },
  'isbn-book-barcode-generator': {
    id: 'isbn-barcode-with-price', title: 'ISBN barcode with price',
    html: `
      <p>Type the ISBN, choose US or Canadian dollars under <strong>Price barcode</strong>, and type the price on the cover. The tool works out the five digits and draws the small price barcode to the right of the main one. The gap between them prints at 9 bar widths. GS1 allows 7 to 12, and the studio has a slider for it.</p>
      <p>US$19.99 becomes 51999: 5 for US dollars, then the price without the dot. From $100 to $499.99 there is no 5 in front, so $125.00 is 12500. The US book industry has no code for exactly $99.99 or for prices above $499.99.</p>
      <p>Choose the "no price" barcode, 90000, if you don't want a price in it. Other currencies are not in the menu because US shops read their old codes as dollar prices.</p>`
  },
  'calendar-event-qr-code-generator': {
    id: 'how-this-tool-works', title: 'How this tool works',
    html: `
      <h3>What you type in</h3>
      <p>Press "Open the Event QR generator". The form starts with an example event, so replace it with your own title, place, start, end and notes. Place and notes can be left empty.</p>
      <h3>How the code is made</h3>
      <p>Your browser writes these details as text that calendar apps understand (called iCalendar) and draws that text as a QR code. Your details are not uploaded. They sit inside the code itself, so if the event changes, you make a new code.</p>
      <p>Type the times as they read on your own device's clock. For example, if you are in India and the event is at 6 pm in London in January, type 11:30 pm. Guests' phones can then show the right local time.</p>
      <h3>What you get</h3>
      <p>A QR code to download as PNG for documents and posters, or as SVG for a print shop. When guests scan it, many phones offer to add the event. Check with an iPhone and an Android phone before you print.</p>`
  },
  'shopify-barcode-generator': {
    id: 'price-tags', title: 'Print price tags for Shopify products',
    html: `
      <p>Use the <a href="../index.html?symbology=upc-a&amp;preset=retail-225-125">label maker in the studio</a> as a Shopify tag generator for one product at a time. Type the product name, the price and its barcode number or SKU, and print them together on a 2.25 × 1.25 inch tag.</p>
      <p>For a lot of products, export them from Shopify as a CSV and open the file in the <a href="./bulk-barcode-generator-excel.html">bulk tool</a>. It prints barcode labels on Avery sheets. Those labels show the barcode but not the price.</p>`
  }
};

function pageSectionHtml(slug) {
  const section = PAGE_SECTIONS[slug];
  return section ? `
    <section class="doc-section" id="${section.id}" aria-labelledby="${section.id}-title">
      <h2 id="${section.id}-title">${section.title}</h2>${section.html}
    </section>
` : '';
}

function generatePageHtml(page) {
  const pageUrl = `${SITE_URL}/pages/${page.slug}.html`;
  const enrichment = ENRICHMENTS[page.slug] || {};
  const benefits = enrichment.benefits || [];
  const decisionGuide = enrichment.decisionGuide || [];
  const legalCaution = enrichment.legalCaution || null;
  const authorityLinks = enrichment.authorityLinks || [];
  const guide = GUIDES[page.slug] || null;
  const faqs = [...page.faqs, ...((guide && guide.moreFaqs) || [])];

  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": `${page.name} - Universal Code Maker`,
    "url": pageUrl,
    "description": page.metaDescription,
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "browserRequirements": "Requires JavaScript. Works in all modern browsers.",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a
      }
    }))
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": `${SITE_URL}/`
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": page.name,
        "item": pageUrl
      }
    ]
  };

  const faqItemsHtml = faqs.map((f, i) => `
    <details class="faq-item" ${i === 0 ? 'open' : ''}>
      <summary class="faq-question">
        <span>${f.q}</span>
        <span class="faq-icon">▼</span>
      </summary>
      <div class="faq-answer">
        <p>${f.a}</p>
      </div>
    </details>
  `).join('');

  const specsListHtml = page.technicalSpec ? Object.entries(page.technicalSpec).map(([k, v]) => `
    <div class="spec-row">
      <dt class="spec-key">${k.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</dt>
      <dd class="spec-val">${v}</dd>
    </div>
  `).join('') : '';

  const useCasesHtml = page.useCases ? page.useCases.map(u => `
    <li class="use-case-item">
      <span class="use-case-check"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>
      <span>${u}</span>
    </li>
  `).join('') : '';

  const allItems = [...SEO_PAGES, ...ARTICLES];
  const relatedItems = (page.relatedSlugs && page.relatedSlugs.length > 0)
    ? page.relatedSlugs.map(s => allItems.find(x => x.slug === s)).filter(Boolean)
    : SEO_PAGES.filter(p => p.slug !== page.slug).slice(0, 6);

  const relatedPagesHtml = relatedItems.map(p => `
    <a href="./${p.slug}.html" class="related-card">
      <span class="related-tag">${p.category || p.badge || 'Seller Guide'}</span>
      <span class="related-title">
        <span>${p.name}</span>
        <span class="related-arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></span>
      </span>
    </a>
  `).join('');

  const keepBenefits = KEEP_BENEFITS[page.slug] || [];
  const missingBenefits = keepBenefits.filter(title => !benefits.some(b => b.title === title));
  if (missingBenefits.length) throw new Error(`${page.slug}: KEEP_BENEFITS titles not found: ${missingBenefits.join(', ')}`);
  const goodToKnow = benefits.filter(b => keepBenefits.includes(b.title));
  const goodToKnowHtml = goodToKnow.length ? `
        <h3 class="good-to-know-title">Good to know</h3>
        <ul class="good-to-know">
          ${goodToKnow.map(b => `<li><strong>${b.title}.</strong> ${b.desc}</li>`).join('\n          ')}
        </ul>` : '';

  // Plain lists (batch 5): no icons, no cards.
  const decisionGuideHtml = decisionGuide.map(d => `
        <h3>${d.q}</h3>
        <p>${d.a}</p>`).join('');

  const cautionPointsHtml = legalCaution ? legalCaution.points.map(p => `
          <li>${p}</li>`).join('') : '';

  const authorityLinksHtml = authorityLinks.map(a => `
          <li><a href="${a.url}" target="_blank" rel="noopener noreferrer">${a.name}</a>: ${a.desc}</li>`).join('');
  // UCM-RECHECK-01: show a checked date only when every source link has one, and show the
  // oldest, so the line never claims more than the least recently checked source supports.
  const sourcesCheckedIso = authorityLinks.length > 0 && authorityLinks.every(a => /^\d{4}-\d{2}-\d{2}$/.test(a.checked || ''))
    ? authorityLinks.map(a => a.checked).sort()[0] : '';
  const sourcesCheckedHtml = sourcesCheckedIso ? `
      <p class="sources-checked">Sources last checked: <time datetime="${sourcesCheckedIso}">${longDate(sourcesCheckedIso)}</time>.</p>` : '';

  // Printing supplies box (UCM-AFF-01): links and choices come from js/core/supplies-data.js; QR pages have none.
  const supplyPick = PAGE_SUPPLIES[page.slug];
  const suppliesHtml = supplyPick ? `
    <aside class="supplies-box" aria-labelledby="supplies-title">
      <h2 id="supplies-title">Printing these?</h2>
      <p>Label sizes, printers and scanners, with the facts behind them: <a href="./barcode-printing-supplies.html#${GUIDE_SECTIONS[supplyPick.section]}">What to print and scan barcodes with</a>.</p>
      <p>Search on ${STORE.name}: ${joinAnd(supplyPick.items.map(supplyLinkHtml))}.</p>
      <p class="supplies-disclosure">${DISCLOSURE}</p>
    </aside>` : '';

  return `${headTopHtml(page, pageUrl)}
${PAGE_STYLES}

  <!-- Structured Data JSON-LD Schemas -->
  <script type="application/ld+json">
    ${JSON.stringify(webAppJsonLd, null, 2)}
  </script>
  <script type="application/ld+json">
    ${JSON.stringify(faqJsonLd, null, 2)}
  </script>
  <script type="application/ld+json">
    ${JSON.stringify(breadcrumbJsonLd, null, 2)}
  </script>
</head>
<body>

${siteHeaderHtml(page.queryParam, `pages/${page.slug}.html`)}

  <main class="seo-page-container">

    <!-- Hero Section -->
    <section class="hero-banner">
      <div class="hero-badge">
        <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="12" cy="12" r="10"/></svg>
        ${page.category}
      </div>
      <h1 class="hero-title">${page.h1}</h1>
      <p class="hero-lead">${page.lead}</p>${BARCODE_ONPAGE[page.slug] ? '\n      ' + barcodeOnpageHtml(page.slug) : ''}${QR_ONPAGE[page.slug] ? '\n      ' + qrOnpageHtml(page.slug) : ''}${page.slug === 'upi-qr-code-generator' ? '\n      ' + upiOnpageHtml() : ''}
      
      ${page.ctas ? heroCtaPairHtml(page) : `<a href="../index.html?${page.queryParam}" class="${BARCODE_ONPAGE[page.slug] ? 'bc-full-studio' : 'cta-launch-btn'}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="5 3 19 12 5 21 5 3"></polygon>
        </svg>
        ${page.slug === 'ean-13-barcode-generator' ? 'Launch studio for full customization' : page.slug === 'upi-qr-code-generator' ? 'Open the full studio (colours, logo)' : `Open the ${page.shortName} generator`}
      </a>`}${hasEanWorkflow(page.slug) ? identifierNoticeHtml() : ''}
    </section>${page.slug === 'ean-13-barcode-generator' ? '\n' + ean13DigitsHtml() + '\n' + eanPackagingHtml() : ''}

    <!-- Technical Specs & Use Cases Grid -->
    <section class="content-grid" id="guide">
      <div class="info-card">
        <h2 class="info-card-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--scanner-laser)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M1 14h6"/><path d="M9 8h6"/><path d="M17 16h6"/></svg>
          Specs at a glance
        </h2>
        <dl class="spec-table">
          ${specsListHtml}
        </dl>${goodToKnowHtml}
      </div>

      <div class="info-card">
        <h2 class="info-card-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--optic-blue)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/></svg>
          Where it gets used
        </h2>
        <ul class="use-cases-list">
          ${useCasesHtml}
        </ul>
      </div>
    </section>

    ${guide && page.slug !== 'ean-13-barcode-generator' ? `<!-- Practical guide: how to make it, print it, and what to avoid -->
    <section class="guide-card" aria-labelledby="guide-title">
      <h2 id="guide-title" class="guide-title">${guide.title || `How to make, print and test a ${page.shortName} code`}</h2>
      <div class="guide-grid">
        <div class="guide-block guide-steps">
          <h3>Step by step</h3>
          <ol>
            ${guide.howTo.map(step => `<li>${step}</li>`).join('\n            ')}
          </ol>
          <a href="../index.html?${page.queryParam}" class="guide-cta">Open the ${page.shortName} generator &rarr;</a>${guide.example ? `
          <figure class="guide-example">
            <img src="${guide.example.src}" width="${guide.example.width}" height="${guide.example.height}" alt="${guide.example.alt}" loading="lazy" decoding="async">
            <figcaption>${guide.example.caption}</figcaption>
          </figure>
          <a href="../index.html?${guide.example.ctaQuery.replace(/&/g, '&amp;')}" class="guide-cta">${guide.example.ctaLabel} &rarr;</a>` : ''}
        </div>
        <div class="guide-block">
          <h3>Printing &amp; size</h3>
          <ul>
            ${guide.print.map(tip => `<li>${tip}</li>`).join('\n            ')}
          </ul>
        </div>
        <div class="guide-block guide-mistakes">
          <h3>Common mistakes</h3>
          <ul>
            ${guide.mistakes.map(m => `<li>${m}</li>`).join('\n            ')}
          </ul>
        </div>
      </div>
    </section>
    ` : ''}
${pageSectionHtml(page.slug)}    <!-- Is this the right format? (batch 5: the page's own questions only, plain section) -->
    ${decisionGuide.length > 0 ? `
    <section class="doc-section page-fit" aria-labelledby="fit-title">
      <h2 id="fit-title">Is this the right format?</h2>${decisionGuideHtml}
    </section>
    ` : ''}

    <!-- Before you print: cautions, standards and official pages, printing supplies (batch 5: one plain section) -->
    ${legalCaution || authorityLinks.length > 0 ? `
    <section class="doc-section page-before-print" aria-labelledby="before-print-title">
      <h2 id="before-print-title">Before you print</h2>${legalCaution ? `${GENERIC_CAUTION_TITLES.includes(legalCaution.title) ? '' : `
      <h3>${legalCaution.title}</h3>`}
      <ul>${cautionPointsHtml}
      </ul>` : ''}${authorityLinks.length > 0 ? `
      <h3>Sources</h3>
      <ul>${authorityLinksHtml}
      </ul>${sourcesCheckedHtml}` : ''}
    </section>
    ` : ''}${suppliesHtml}

    <!-- Interactive FAQ Section -->
    <section class="faq-section">
      <h2 style="font-size: 1.4rem; font-weight: 700; margin-bottom: 1.25rem; color: var(--text-primary); display: flex; align-items: center; gap: 0.5rem;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--optic-blue)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        Common questions
      </h2>
      <div class="faq-accordion">
        ${faqItemsHtml}
      </div>
    </section>

    <!-- Related Tools Cross-Links -->
    <section style="margin-bottom: 3rem;">
      <h2 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 1rem; color: var(--text-primary); display: flex; align-items: center; gap: 0.5rem;">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--scanner-laser)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
        Related tools
      </h2>
      <div class="related-grid">
        ${relatedPagesHtml}
      </div>
    </section>

  </main>

${SITE_FOOTER_HTML}
</body>
</html>`;
}

// Helper to avoid unnecessary file rewrites and line-ending churn on unchanged pages
function writeIfChanged(filePath, content) {
  if (fs.existsSync(filePath)) {
    const existing = fs.readFileSync(filePath, 'utf8');
    if (existing.replace(/\r\n/g, '\n') === content.replace(/\r\n/g, '\n')) {
      return false;
    }
  }
  fs.writeFileSync(filePath, content, 'utf8');
  return true;
}

// Generate pages
console.log('Generating Programmatic SEO pages...');
let generatedCount = 0;

SEO_PAGES.forEach(page => {
  const filePath = path.join(PAGES_DIR, `${page.slug}.html`);
  const html = generatePageHtml(page);
  if (writeIfChanged(filePath, html)) {
    generatedCount++;
    console.log(`Generated: pages/${page.slug}.html`);
  }
});

// Source rule (2026-11-23): a guide created or edited on or after this date must list the primary sources
// its facts come from, each with the date it was last read. Notes with quotes live in the project docs
// (80_growth/sources/<slug>.md). Older guides get sources when they are next edited.
const SOURCES_REQUIRED_FROM = '2026-11-23';
const sourceProblems = [];
for (const article of ARTICLES) {
  if ((article.dateModified || article.datePublished) < SOURCES_REQUIRED_FROM) continue;
  if (!Array.isArray(article.sources) || article.sources.length === 0) {
    sourceProblems.push(`${article.slug}: no sources`);
    continue;
  }
  for (const src of article.sources) {
    if (!src.name || !String(src.url || '').startsWith('https://')) sourceProblems.push(`${article.slug}: source needs a name and an https url`);
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(src.checked || '')) sourceProblems.push(`${article.slug}: ${src.url} needs a checked date (YYYY-MM-DD)`);
  }
}
// A year in a guide's title, like "(2026)", must be the year its facts were last checked (UCM-KW-03), or for
// guides without sources yet, the year of its last content change. An old year can't sit there looking current.
for (const article of ARTICLES) {
  for (const title of [article.metaTitle, article.h1]) {
    const year = /\((20\d\d)\)/.exec(title || '')?.[1];
    if (!year) continue;
    const basis = factsCheckedDate(article) || article.dateModified || article.datePublished;
    if (!basis.startsWith(year)) sourceProblems.push(`${article.slug}: title year ${year} but facts last checked ${basis}`);
  }
}
if (sourceProblems.length) {
  console.error(['Guide source or date problems:', ...sourceProblems].join('\n'));
  process.exit(1);
}

ARTICLES.forEach(article => {
  const filePath = path.join(PAGES_DIR, `${article.slug}.html`);
  if (writeIfChanged(filePath, generateArticleHtml(article))) {
    generatedCount++;
    console.log(`Generated: pages/${article.slug}.html (guide)`);
  }
});

// Site menu on the hand-written root pages (UCM-NAV-01), from the same list as the generated pages.
const navSynced = syncRootPagesSiteNav(path.join(__dirname, '..'));
// "What changed" entries from tools/changes-data.mjs (UCM-HS-01).
if (syncChangesPage(path.join(__dirname, '..'))) console.log('What changed page updated');
const datesSynced = syncFooterDate(path.join(__dirname, '..'));
if (datesSynced) console.log(`Footer date updated on ${datesSynced} root page(s)`);
if (navSynced) console.log(`Site menu updated on ${navSynced} root page(s)`);

// Generate sitemap.xml
console.log('Generating sitemap.xml...');
const sitemapPath = path.join(__dirname, '..', 'sitemap.xml');
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

// <lastmod> = the date the page's content really last changed: today if it has uncommitted
// content edits, otherwise the newest commit that changed its content. Changes that only bump
// a cache-busting ?v=, a script's address or the footer's "Site last updated" date don't count (visitors see the same page). Stamping
// every URL with today's date on each run teaches Google to ignore our lastmod values.
const SITE_ROOT = path.join(__dirname, '..');
const GIT_OPTS = { cwd: SITE_ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 };

function isContentChange(diff) {
  const changed = (sign) => diff.split('\n')
    .filter(l => l.startsWith(sign) && !l.startsWith(sign.repeat(3)))
    .map(l => l.slice(1).replace(/\?v=[0-9.]+/g, '?v=').replace(/(<script\b[^>]*\bsrc=")[^"]*"/g, '$1"')
      .replace(/ <a class="footer-updated"[^>]*>[^<]*<\/a>/, '').trim())
    .sort()
    .join('\n');
  return changed('-') !== changed('+');
}

function lastmodOf(relPath) {
  try {
    if (isContentChange(execSync(`git diff HEAD -- "${relPath}"`, GIT_OPTS))) return today;
    const isTracked = execSync(`git ls-files -- "${relPath}"`, GIT_OPTS).trim();
    if (!isTracked) return today;
    const commits = execSync(`git log --format="%H %cs" -- "${relPath}"`, GIT_OPTS).trim().split('\n').filter(Boolean);
    for (const line of commits) {
      const [hash, date] = line.split(' ');
      if (isContentChange(execSync(`git show --format= ${hash} -- "${relPath}"`, GIT_OPTS))) return date;
    }
    return today;
  } catch (e) {
    return today;
  }
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${lastmodOf('index.html')}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${SITE_URL}/symbology-docs.html</loc>
    <lastmod>${lastmodOf('symbology-docs.html')}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${SITE_URL}/barcode-scanner.html</loc>
    <lastmod>${lastmodOf('barcode-scanner.html')}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${SITE_URL}/about.html</loc>
    <lastmod>${lastmodOf('about.html')}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>${SITE_URL}/changes.html</loc>
    <lastmod>${lastmodOf('changes.html')}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${SITE_URL}/contact.html</loc>
    <lastmod>${lastmodOf('contact.html')}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>${SITE_URL}/terms.html</loc>
    <lastmod>${lastmodOf('terms.html')}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>${SITE_URL}/privacy-policy.html</loc>
    <lastmod>${lastmodOf('privacy-policy.html')}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
${SEO_PAGES.map(p => `  <url>
    <loc>${SITE_URL}/pages/${p.slug}.html</loc>
    <lastmod>${lastmodOf(`pages/${p.slug}.html`)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join('\n')}
${ARTICLES.map(a => `  <url>
    <loc>${SITE_URL}/pages/${a.slug}.html</loc>
    <lastmod>${lastmodOf(`pages/${a.slug}.html`)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`).join('\n')}
</urlset>
`;

if (writeIfChanged(sitemapPath, sitemapXml)) {
  console.log(`Saved sitemap.xml with ${(sitemapXml.match(/<loc>/g) || []).length} URLs.`);
} else {
  console.log(`sitemap.xml unchanged.`);
}

console.log(`All ${generatedCount} pages (landing pages + guides) generated successfully!`);
