// Site menu (UCM-NAV-01): opens the category panel as a modal <dialog>. Without JavaScript, or in a browser without
// <dialog>, the Menu button stays a plain link to the footer directory (#site-directory).

// Menu search (UCM-NAV-03): other words people use for a page. The names in the menu are always searched too.
export const ALSO = {
  'index.html': 'home make create generator website link url',
  'barcode-scanner.html': 'read decode camera photo reader check',
  'pages/check-digit-calculator.html': 'gtin checksum last digit',
  'pages/ean-13-barcode-generator.html': 'gtin 13 digit retail europe product number',
  'pages/upc-a-barcode-generator.html': 'gtin 12 digit retail usa canada product number',
  'pages/isbn-book-barcode-generator.html': 'publisher publishing cover price kdp',
  'pages/itf-14-barcode-generator.html': 'gtin 14 digit box case shipping outer',
  'pages/amazon-fba-fnsku-barcode-generator.html': 'seller',
  'pages/shopify-barcode-generator.html': 'shop store price tag',
  'pages/code-128-barcode-generator.html': 'shipping warehouse inventory text letters',
  'pages/code-39-barcode-generator.html': 'asset inventory tag letters',
  'pages/data-matrix-generator.html': '2d ecc 200 small parts square',
  'pages/gs1-data-matrix-generator.html': '2d gtin expiry batch lot serial medicine pharmacy medical',
  'pages/aztec-code-generator.html': '2d ticket',
  'pages/pdf417-barcode-generator.html': '2d stacked ticket',
  'pages/wifi-qr-code-generator.html': 'wireless network password internet guest',
  'pages/upi-qr-code-generator.html': 'india pay money gpay phonepe paytm',
  'pages/vcard-qr-code-generator.html': 'business card phone number',
  'pages/whatsapp-qr-code-generator.html': 'chat message',
  'pages/google-reviews-qr-code-generator.html': 'rating feedback stars',
  'pages/google-maps-location-qr-code-generator.html': 'address directions place',
  'pages/email-qr-code-generator.html': 'mail mailto',
  'pages/sms-qr-code-generator.html': 'text message phone',
  'pages/phone-call-qr-code-generator.html': 'telephone number dial',
  'pages/calendar-event-qr-code-generator.html': 'date invite wedding meeting',
  'pages/crypto-qr-code-generator.html': 'bitcoin ethereum solana wallet pay',
  'pages/plain-text-qr-code-generator.html': 'note words',
  'pages/avery-5160-barcode-generator.html': 'sticker print pdf l7160',
  'pages/bulk-barcode-generator-excel.html': 'batch many csv excel spreadsheet',
  'pages/barcode-printing-supplies.html': 'printer thermal labels stickers buy',
  'pages/guides.html': 'help questions articles',
  'pages/barcode-size-guide.html': 'print width height dimensions mm inches quiet zone margin small scale',
  'pages/qr-code-size-for-print.html': 'print width dimensions mm cm inches minimum quiet zone margin distance poster business card',
  'pages/barcode-not-scanning.html': 'not scanning unreadable fails problem fix blurry printed too small scanner check test',
  'pages/how-to-get-a-barcode-for-your-product.html': 'buy gs1 register number licence license',
  'pages/do-i-need-a-barcode-to-sell-on-amazon.html': 'seller gtin exemption',
  'pages/barcode-for-products-in-india.html': 'gs1 register buy 890',
  'pages/upc-vs-ean-13-barcode.html': 'difference compare usa europe',
  'pages/static-vs-dynamic-qr-codes.html': 'expire edit change',
  'symbology-docs.html': 'types which compare docs symbology',
  'changes.html': 'new updates news',
  'contact.html': 'help email support',
};

const words = (text) => text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Does a link match what was typed? Every typed word starts a word of the link. "wifi" and "ean13" work without the dash. */
export function navMatches(typed, { label, group = '', also = '' }) {
  const text = `${label} ${group} ${also}`;
  const hay = [...words(text), ...text.split(/\s+/).map((w) => words(w).join(''))];
  const joined = words(label).join('');
  const starts = (w) => hay.some((h) => h.startsWith(w));
  const typedWords = words(typed);
  return typedWords.every(starts) || joined.startsWith(typedWords.join(''));
}

const button = document.getElementById('site-nav-btn');
const dialog = document.getElementById('site-nav');

if (button && dialog && typeof dialog.showModal === 'function') {
  button.setAttribute('role', 'button');
  const wide = window.matchMedia('(min-width: 769px)');

  // Phones (UCM-IMP-02): theme and accent live in the menu. These buttons press the existing header controls,
  // so saving and applying the choice stays in one place (js/v2-nav.js, js/v2-studio.js).
  const root = document.documentElement;
  const syncDisplay = () => {
    const theme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const accent = root.getAttribute('data-accent') || 'crimson';
    for (const b of dialog.querySelectorAll('[data-site-theme]')) b.setAttribute('aria-pressed', String(b.dataset.siteTheme === theme));
    for (const b of dialog.querySelectorAll('[data-site-accent]')) b.setAttribute('aria-pressed', String(b.dataset.siteAccent === accent));
  };
  for (const b of dialog.querySelectorAll('[data-site-theme]')) {
    b.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      if (b.dataset.siteTheme !== current) document.getElementById('theme-toggle-btn')?.click();
      syncDisplay();
    });
  }
  for (const b of dialog.querySelectorAll('[data-site-accent]')) {
    b.addEventListener('click', () => {
      document.querySelector(`.v2-header .accent-dot[data-accent="${b.dataset.siteAccent}"]`)?.click();
      syncDisplay();
    });
  }
  // "Open the studio" on the studio page itself only closes the menu and moves to the studio.
  dialog.querySelector('.site-nav-studio')?.addEventListener('click', (event) => {
    if (document.getElementById('studio')) { event.preventDefault(); dialog.close(); document.getElementById('studio').scrollIntoView(); }
  });

  const find = dialog.querySelector('#site-nav-find');
  const found = dialog.querySelector('#site-nav-found');
  const openGroups = () => {
    // Desktop: every group open. Phone: groups closed, except the one holding the current page.
    for (const group of dialog.querySelectorAll('details')) {
      group.open = wide.matches || Boolean(group.querySelector('[aria-current="page"]'));
    }
  };
  const items = [...dialog.querySelectorAll('.site-nav-start li, .site-nav-group li')].map((li) => {
    const a = li.querySelector('a');
    const path = new URL(a.href).pathname.slice(1);
    const page = Object.keys(ALSO).find((p) => p === path || path.endsWith(`/${p}`)) || (path === '' ? 'index.html' : '');
    return { li, a, label: a.textContent, group: li.closest('details')?.querySelector('summary').firstChild.textContent, also: ALSO[page] };
  });
  /** Show only the links that match; with nothing typed, the whole menu. Nothing typed here leaves the browser. */
  const search = () => {
    const typed = find.value.trim();
    const on = words(typed).length > 0;
    dialog.classList.toggle('site-nav-searching', on);
    let count = 0;
    for (const item of items) {
      item.li.hidden = on && !navMatches(typed, item);
      if (!item.li.hidden) count += 1;
    }
    for (const group of dialog.querySelectorAll('.site-nav-group')) {
      group.hidden = !group.querySelector('li:not([hidden])');
      if (on) group.open = true;
    }
    if (!on) openGroups();
    found.textContent = !on ? '' : count ? `${count} ${count === 1 ? 'match' : 'matches'}` : 'Nothing found. Try another word, such as book, label or Wi-Fi.';
  };
  find?.addEventListener('input', search);
  find?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && words(find.value).length) items.find((item) => !item.li.hidden)?.a.click();
    // The first Esc empties the box, the next one closes the menu.
    if (event.key === 'Escape' && find.value) { event.preventDefault(); find.value = ''; search(); }
  });

  const open = (event) => {
    event.preventDefault();
    syncDisplay();
    if (find) { find.value = ''; search(); }
    openGroups();
    dialog.showModal();
    button.setAttribute('aria-expanded', 'true');
  };

  button.addEventListener('click', open);
  // The button is a link (for the no-JavaScript fallback), so Space must open it like a button too.
  button.addEventListener('keydown', (event) => { if (event.key === ' ') open(event); });

  dialog.addEventListener('close', () => {
    button.setAttribute('aria-expanded', 'false');
    button.focus();
  });
  dialog.querySelector('.site-nav-close')?.addEventListener('click', () => dialog.close());
  // A click on the dimmed area outside the panel lands on the <dialog> element itself.
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
}
