/**
 * The guide for each code type (UCM-GUIDE-LINK-01): the studio shows "Read the ISBN guide" under the code picker, and
 * "Read the Wi-Fi QR guide" under the QR types. Paths are from the site root. Pages with a tool at the top open at the
 * guide below it. A plain website QR code has no page of its own, so it gets no link.
 */
export const GUIDES = {
  'ean-13': ['EAN-13', 'pages/ean-13-barcode-generator.html#what-the-13-digits-mean'],
  'upc-a': ['UPC-A', 'pages/upc-a-barcode-generator.html#guide-title'],
  isbn: ['ISBN', 'pages/isbn-book-barcode-generator.html#guide-title'],
  'itf-14': ['ITF-14', 'pages/itf-14-barcode-generator.html#guide-title'],
  'code-128': ['Code 128', 'pages/code-128-barcode-generator.html#guide-title'],
  'code-39': ['Code 39', 'pages/code-39-barcode-generator.html#fit-title'],
  'data-matrix': ['Data Matrix', 'pages/data-matrix-generator.html#guide-title'],
  'gs1-data-matrix': ['GS1 Data Matrix', 'pages/gs1-data-matrix-generator.html#guide-title'],
  aztec: ['Aztec', 'pages/aztec-code-generator.html#fit-title'],
  pdf417: ['PDF417', 'pages/pdf417-barcode-generator.html#guide-title'],
};

/** By QR type (js/wizards/qr-wizards.js). */
export const QR_GUIDES = {
  wifi: ['Wi-Fi QR', 'pages/wifi-qr-code-generator.html#guide-title'],
  vcard: ['vCard QR', 'pages/vcard-qr-code-generator.html#guide-title'],
  email: ['email QR', 'pages/email-qr-code-generator.html#fit-title'],
  sms: ['SMS QR', 'pages/sms-qr-code-generator.html#fit-title'],
  phone: ['phone call QR', 'pages/phone-call-qr-code-generator.html#fit-title'],
  crypto: ['crypto QR', 'pages/crypto-qr-code-generator.html#fit-title'],
  event: ['calendar QR', 'pages/calendar-event-qr-code-generator.html'],
  location: ['Google Maps QR', 'pages/google-maps-location-qr-code-generator.html#guide-title'],
  text: ['plain text QR', 'pages/plain-text-qr-code-generator.html#fit-title'],
  google_review: ['Google reviews QR', 'pages/google-reviews-qr-code-generator.html#fit-title'],
  whatsapp: ['WhatsApp QR', 'pages/whatsapp-qr-code-generator.html#guide'],
  upi: ['UPI QR', 'pages/upi-qr-code-generator.html#guide-title'],
};

/** Point `link` at a guide, or hide it when there is none. */
export function showGuide(link, guide) {
  if (!link) return;
  link.hidden = !guide;
  if (!guide) return;
  link.querySelector('.guide-name').textContent = `Read the ${guide[0]} guide`;
  link.href = guide[1];
}
