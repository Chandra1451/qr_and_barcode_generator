// Shared on-page QR tool (UCM-ONPAGE-02 group 2): markup for the Maps, Wi-Fi, WhatsApp, vCard, email, SMS, phone, plain text, Google reviews and crypto QR pages.
// Fields mirror the QR types in js/wizards/qr-wizards.js (same ids); labels here are the plain on-page wording.
// The script (js/qr-onpage.js) turns the fields into the code's text with the studio's own compile().
export const QR_ONPAGE_VERSION = '1.51';

/** Advice by the downloads; the choice itself is in the studio (UCM-QR-MARGIN-01). */
export const QR_BORDER_NOTE = 'The white border is part of the code. Keep it clear when you print, so phones can find the code.';

export const QR_ONPAGE = {
  'google-maps-location-qr-code-generator': {
    wizard: 'location', prefix: 'maps', name: 'Google Maps',
    title: 'Make your Google Maps QR code',
    help: 'Enter a place or address, or both coordinates. Coordinates are used when both are filled in.',
    fields: [
      { id: 'query', label: 'Place name or address', type: 'text', placeholder: 'e.g. Eiffel Tower, Paris' },
      { id: 'latitude', label: 'Latitude (optional)', type: 'text', placeholder: 'e.g. 48.858370', inputmode: 'decimal' },
      { id: 'longitude', label: 'Longitude (optional)', type: 'text', placeholder: 'e.g. 2.294481', inputmode: 'decimal' },
    ],
    note: 'The code opens the place in Google Maps.',
  },
  'wifi-qr-code-generator': {
    wizard: 'wifi', prefix: 'wifi', name: 'Wi-Fi',
    title: 'Make your Wi-Fi QR code',
    help: 'Enter the network name and password exactly as they are set on your router.',
    fields: [
      { id: 'ssid', label: 'Network name (SSID)', type: 'text', placeholder: 'e.g. Shop_Guest' },
      { id: 'password', label: 'Password', type: 'text', placeholder: 'Network password' },
      { id: 'encryption', label: 'Security', type: 'select', options: [
        { label: 'WPA / WPA2 / WPA3', value: 'WPA' }, { label: 'WEP (older routers)', value: 'WEP' }, { label: 'None (open network)', value: 'nopass' },
      ] },
      { id: 'hidden', label: 'Hidden network', type: 'checkbox' },
    ],
    note: 'The password is put into the code, so anyone who scans it can read it. What you type stays in your browser.',
  },
  'whatsapp-qr-code-generator': {
    wizard: 'whatsapp', prefix: 'wa', name: 'WhatsApp',
    title: 'Make your WhatsApp QR code',
    help: 'Use digits only, with the country code first (for example 919876543210 for a number in India).',
    fields: [
      { id: 'phone', label: 'Phone number with country code', type: 'text', placeholder: 'e.g. 919876543210', inputmode: 'tel' },
      { id: 'message', label: 'Message (optional)', type: 'textarea', placeholder: 'e.g. Hello, I would like to order…' },
    ],
    note: 'The code opens a WhatsApp chat with this number; the message is filled in, not sent.',
  },
  // Fields marked `more` go in a box that starts closed, so the form stays short.
  'vcard-qr-code-generator': {
    wizard: 'vcard', prefix: 'vcard', name: 'vCard',
    title: 'Make your vCard QR code',
    help: 'Enter a name and at least one way to reach you. Leave out anything you don\'t want to share.',
    fields: [
      { id: 'firstName', label: 'First name', type: 'text', placeholder: 'e.g. Jane' },
      { id: 'lastName', label: 'Last name', type: 'text', placeholder: 'e.g. Doe' },
      { id: 'phone', label: 'Phone number with country code', type: 'text', placeholder: 'e.g. +1 555 019 2834', inputmode: 'tel' },
      { id: 'email', label: 'Email', type: 'text', placeholder: 'e.g. jane@example.com', inputmode: 'email' },
      { id: 'organization', label: 'Company', type: 'text', placeholder: 'e.g. Acme Inc', more: true },
      { id: 'title', label: 'Job title', type: 'text', placeholder: 'e.g. Designer', more: true },
      { id: 'website', label: 'Website', type: 'text', placeholder: 'e.g. https://example.com', inputmode: 'url', more: true },
      { id: 'address', label: 'Address', type: 'text', placeholder: 'e.g. 12 Example Street, Example City', more: true },
    ],
    moreLabel: 'Add company, job title, website or address',
    note: 'Anyone who scans the code can save these details. What you type stays in your browser.',
  },
  'email-qr-code-generator': {
    wizard: 'email', prefix: 'email', name: 'Email',
    title: 'Make your email QR code',
    help: 'Enter the address people should write to. A subject makes the messages easier to sort.',
    fields: [
      { id: 'email', label: 'Send to', type: 'text', placeholder: 'e.g. support@example.com', inputmode: 'email' },
      { id: 'subject', label: 'Subject (optional)', type: 'text', placeholder: 'e.g. Warranty for model X200' },
      { id: 'body', label: 'Message (optional)', type: 'textarea', placeholder: 'e.g. My order number is' },
    ],
    note: 'The code opens a draft; nothing is sent until the person taps Send. What you type stays in your browser.',
  },
  'sms-qr-code-generator': {
    wizard: 'sms', prefix: 'sms', name: 'SMS',
    title: 'Make your SMS QR code',
    help: 'Enter the number that should get the text, with the country code first.',
    fields: [
      { id: 'phone', label: 'Phone number with country code', type: 'text', placeholder: 'e.g. +44 7700 900123', inputmode: 'tel' },
      { id: 'message', label: 'Message (optional)', type: 'textarea', placeholder: 'e.g. JOIN' },
    ],
    note: 'The code opens a text message; nothing is sent until the person taps Send. What you type stays in your browser.',
  },
  'phone-call-qr-code-generator': {
    wizard: 'phone', prefix: 'phone', name: 'Phone call',
    title: 'Make your phone call QR code',
    help: 'Enter the number people should call, with the country code first.',
    fields: [
      { id: 'phone', label: 'Phone number with country code', type: 'text', placeholder: 'e.g. +1 800 555 0199', inputmode: 'tel' },
    ],
    note: 'The phone shows the number and asks before calling. What you type stays in your browser.',
  },
  'plain-text-qr-code-generator': {
    wizard: 'text', prefix: 'text', name: 'Plain text',
    title: 'Make your plain text QR code',
    help: 'Type or paste the text. Line breaks are kept. Short text gives a code that is easier to scan.',
    fields: [
      { id: 'text', label: 'Your text', type: 'textarea', placeholder: 'e.g. Pump 4. Close the valve before cleaning.' },
    ],
    note: 'Anyone who scans the code can read the text, so leave out passwords. What you type stays in your browser.',
  },
  'google-reviews-qr-code-generator': {
    wizard: 'google_review', prefix: 'review', name: 'Google review',
    title: 'Make your Google review QR code',
    help: 'Paste the review link from your Google Business Profile, or your Place ID.',
    fields: [
      { id: 'reviewUrl', label: 'Google review link or Place ID', type: 'text', placeholder: 'e.g. https://g.page/r/…/review' },
    ],
    note: 'Check that the code opens your own listing. What you type stays in your browser.',
  },
  'crypto-qr-code-generator': {
    wizard: 'crypto', prefix: 'crypto', name: 'Crypto',
    title: 'Make your crypto QR code',
    help: 'Paste your public address from your wallet\'s receive screen. Never enter a private key or recovery phrase.',
    fields: [
      { id: 'currency', label: 'Coin', type: 'select', options: [
        { label: 'Bitcoin (BTC)', value: 'bitcoin' }, { label: 'Ethereum (ETH)', value: 'ethereum' }, { label: 'Solana (SOL)', value: 'solana' },
      ] },
      { id: 'address', label: 'Public wallet address', type: 'text', placeholder: 'Paste your public address' },
      { id: 'amount', label: 'Amount (optional)', type: 'text', placeholder: 'e.g. 0.05', inputmode: 'decimal' },
    ],
    note: 'Compare the whole address under What\'s inside this code with your wallet. Payments can\'t be reversed. What you type stays in your browser.',
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function fieldHtml(p, f) {
  const id = `${p}-${f.id}`;
  if (f.type === 'checkbox') {
    return `<label class="qrp-check" for="${id}"><input id="${id}" type="checkbox" data-field="${f.id}"> ${esc(f.label)}</label>`;
  }
  if (f.type === 'select') {
    return `<label for="${id}">${esc(f.label)}</label>
            <select id="${id}" data-field="${f.id}">${f.options.map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('')}</select>`;
  }
  const common = `id="${id}" data-field="${f.id}" autocomplete="off" spellcheck="false" placeholder="${esc(f.placeholder || '')}"`;
  return f.type === 'textarea'
    ? `<label for="${id}">${esc(f.label)}</label>
            <textarea ${common} rows="3"></textarea>`
    : `<label for="${id}">${esc(f.label)}</label>
            <input ${common} type="text"${f.inputmode ? ` inputmode="${f.inputmode}"` : ''}>`;
}

export function qrOnpageHtml(slug) {
  const c = QR_ONPAGE[slug];
  if (!c) return '';
  const p = c.prefix;
  const more = c.fields.filter((f) => f.more);
  const moreHtml = more.length
    ? `\n            <details class="qrp-more" id="${p}-more"><summary>${esc(c.moreLabel)}</summary>\n            ${more.map((f) => fieldHtml(p, f)).join('\n            ')}\n            </details>`
    : '';
  return `<section id="${p}-onpage" class="qrp-onpage" data-qr-onpage data-wizard="${c.wizard}" data-prefix="${p}" data-name="${esc(c.name)}" aria-labelledby="${p}-tool-title">
        <div class="qrp-heading"><h2 id="${p}-tool-title">${esc(c.title)}</h2><span>PNG &amp; SVG downloads</span></div>
        <div class="qrp-grid">
          <form id="${p}-form" novalidate>
            <p id="${p}-help">${esc(c.help)}</p>
            ${c.fields.filter((f) => !f.more).map((f) => fieldHtml(p, f)).join('\n            ')}${moreHtml}
            <div class="qrp-actions"><button id="${p}-generate" class="qrp-generate" type="submit" disabled>Make QR code</button><button id="${p}-example" type="button" disabled>Try an example</button></div>
          </form>
          <div class="qrp-result">
            <div id="${p}-preview" class="qrp-preview" aria-label="QR code preview"><p>Your QR code will appear here.</p></div>
            <p id="${p}-status" class="qrp-status" role="status" aria-live="polite" aria-atomic="true">Fill in the form to begin.</p>
            <details class="qrp-inside" id="${p}-inside-box" hidden><summary>What's inside this code</summary><code id="${p}-inside"></code></details>
            <div class="qrp-downloads" aria-label="QR code downloads"><button type="button" data-qr-export="png2" disabled>Download PNG</button><button type="button" data-qr-export="png4" disabled>PNG 4×</button><button type="button" data-qr-export="svg" disabled>SVG</button></div>
            <div class="qrp-check"><button type="button" id="${p}-check" disabled>Check it scans</button><p id="${p}-check-result" class="scan-check-output" role="status" aria-live="polite" hidden></p></div>
            <p class="qrp-note">${esc(c.note)} Scan it with your phone before printing.</p>
            <p class="qrp-note">${QR_BORDER_NOTE} Want a different border, colours or a logo? <a href="../index.html?symbology=qr-code&amp;wizard=${c.wizard}">Open the full studio</a>.</p>
          </div>
        </div>
        <p id="${p}-startup">This tool needs JavaScript. If it does not start, enable JavaScript and reload, or <a href="../index.html?symbology=qr-code&amp;wizard=${c.wizard}">open the full studio</a>.</p>
      </section>
      <script type="module" src="../js/qr-onpage.js?v=${QR_ONPAGE_VERSION}"></script>`;
}

export function qrOnpageCssLink(slug) {
  return QR_ONPAGE[slug] ? `\n  <link rel="stylesheet" href="../css/qr-onpage.css?v=${QR_ONPAGE_VERSION}">` : '';
}
