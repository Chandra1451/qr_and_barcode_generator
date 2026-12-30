// Printing supplies links (UCM-AFF-01): the one list of Amazon search links, which pages show which,
// and the store they open. Used by tools/generate-seo-pages.js (guide page and tool-page boxes).
// Facts behind each choice: projects/universalcodemaker/80_growth/sources/printing-supplies.md.
// Owner rules: search links only; Amazon US store for now, and every link says so; QR pages get none.

export const AMAZON_TAG = 'universal0d96-20';

/** The store every link opens. When an Amazon.in tag exists, add a second store here, each labelled. */
export const STORE = { host: 'www.amazon.com', name: 'Amazon.com (US store)' };

/** id -> link text and Amazon search words. Search words are checked by hand in a browser (see the source note). */
export const SUPPLIES = {
  'avery-5160': { text: 'Avery 5160 labels (1 × 2⅝ in, 30 per sheet)', search: 'avery 5160 labels' },
  'avery-5163': { text: 'Avery 5163 labels (4 × 2 in)', search: 'avery 5163 labels' },
  'laser-printer': { text: 'laser printers', search: 'monochrome laser printer' },
  'thermal-printer': { text: 'thermal label printers', search: 'thermal label printer' },
  'thermal-2x1': { text: '2 × 1 in thermal labels', search: '2 x 1 direct thermal labels' },
  'thermal-225x125': { text: '2.25 × 1.25 in thermal labels', search: '2.25 x 1.25 direct thermal labels' },
  'thermal-4x6': { text: '4 × 6 in thermal labels', search: '4x6 direct thermal labels' },
  'scanner-2d': { text: '2D barcode scanners', search: '2d barcode scanner' },
};

/** Guide section ids (anchors on the guide page). */
export const GUIDE_SECTIONS = { sheets: 'label-sheets', thermal: 'thermal-labels', scanners: 'scanners' };

/** Tool page slug -> which guide section fits it and which supplies to show (1 to 3). QR pages are absent on purpose. */
export const PAGE_SUPPLIES = {
  'avery-5160-barcode-generator': { section: 'sheets', items: ['avery-5160', 'avery-5163', 'laser-printer'] },
  'amazon-fba-fnsku-barcode-generator': { section: 'sheets', items: ['avery-5160', 'thermal-2x1', 'thermal-printer'] },
  'ean-13-barcode-generator': { section: 'sheets', items: ['avery-5160', 'thermal-225x125', 'thermal-printer'] },
  'upc-a-barcode-generator': { section: 'sheets', items: ['avery-5160', 'thermal-225x125', 'thermal-printer'] },
  'isbn-book-barcode-generator': { section: 'sheets', items: ['avery-5160', 'thermal-225x125'] },
  'bulk-barcode-generator-excel': { section: 'sheets', items: ['avery-5160', 'thermal-printer', 'thermal-4x6'] },
  'shopify-barcode-generator': { section: 'thermal', items: ['thermal-225x125', 'thermal-printer'] },
  'itf-14-barcode-generator': { section: 'thermal', items: ['thermal-4x6', 'thermal-printer'] },
  'code-128-barcode-generator': { section: 'thermal', items: ['thermal-2x1', 'thermal-printer', 'avery-5160'] },
  'code-39-barcode-generator': { section: 'thermal', items: ['thermal-2x1', 'thermal-printer', 'avery-5160'] },
  'data-matrix-generator': { section: 'scanners', items: ['scanner-2d', 'thermal-2x1'] },
  'gs1-data-matrix-generator': { section: 'scanners', items: ['scanner-2d', 'thermal-2x1'] },
  'pdf417-barcode-generator': { section: 'scanners', items: ['scanner-2d', 'thermal-4x6'] },
  'aztec-code-generator': { section: 'scanners', items: ['scanner-2d'] },
};

/** Amazon search URL for one supply id. */
export function supplyUrl(id) {
  const s = SUPPLIES[id];
  if (!s) throw new Error(`unknown supply id: ${id}`);
  return `https://${STORE.host}/s?k=${encodeURIComponent(s.search).replace(/%20/g, '+')}&tag=${AMAZON_TAG}`;
}

/** One link, with the attributes every affiliate link must carry. */
export function supplyLinkHtml(id) {
  return `<a href="${supplyUrl(id)}" target="_blank" rel="noopener noreferrer sponsored">${SUPPLIES[id].text}</a>`;
}

/** "a, b and c" */
export function joinAnd(parts) {
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts.join('');
}

/** The disclosure line shown wherever these links appear. */
// It follows a "Search on <store name>:" line, so it does not repeat the store name.
export const DISCLOSURE = 'Affiliate links: Universal Code Maker is an Amazon Associate and earns from qualifying purchases. Prices, delivery and stock are for the US store.';
