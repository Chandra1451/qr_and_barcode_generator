/**
 * Smart QR Code Payload Input Wizards & Formatters
 * Universal QR, Barcode & Code Generator Suite
 * 
 * Compiles user-friendly form inputs into industry-standard QR payload strings:
 * - URL, Wi-Fi (WPA/WPA2/WEP/Open), vCard 3.0, Email (mailto), SMS (smsto),
 *   Phone (tel), Crypto (BTC/ETH/SOL), Calendar Event (iCal), Geolocation, Plain Text.
 */

/**
 * Escapes special characters for Wi-Fi strings (; , : " \) — ZXing Wi-Fi QR spec
 */
function escapeField(str = '') {
  return str.replace(/([\\;,:"])/g, '\\$1');
}

/**
 * Escapes vCard 3.0 (RFC 2426) and iCalendar (RFC 5545, 3.3.11) text values: backslash, comma, semicolon and newlines.
 * Colons must NOT be escaped (phones would show a literal "\:").
 */
function escapeText(str = '') {
  return String(str).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n');
}

/**
 * tel:, smsto: and wa.me keep digits only, so letters or an extension would silently become a different number.
 * Returns a plain message, or '' when only the number itself was typed. The studio and the pages share it.
 */
export function phoneProblem(value) {
  const v = String(value || '').trim();
  // Contacts apps paste long dashes and invisible marks around a number; those are fine.
  if (/[^\d\s+().\/\-\u2010-\u2015\u200b-\u200f\u202a-\u202e\u2060-\u2069]/.test(v)) return 'Use digits only. Letters and extensions can\'t go into this code.';
  return /\d.*\+/.test(v) ? 'Enter one phone number, with the + only at the start.' : '';
}

/**
 * Converts a decimal ETH amount ("0.05") to wei ("50000000000000000") for EIP-681,
 * using integer maths (no floating-point rounding). Returns '' for invalid input.
 */
function ethToWei(amount) {
  const m = String(amount).trim().match(/^(\d*)(?:\.(\d*))?$/);
  if (!m || (!m[1] && !m[2])) return '';
  const whole = BigInt(m[1] || '0');
  const frac = BigInt(((m[2] || '').slice(0, 18)).padEnd(18, '0'));
  return (whole * 10n ** 18n + frac).toString();
}

export function getDefaultEventDateTimes(now = new Date()) {
  const start = new Date(now);
  start.setDate(start.getDate() + 7);
  start.setHours(9, 0, 0, 0);

  const end = new Date(start);
  end.setHours(17, 0, 0, 0);

  const toLocalInputValue = (date) => {
    const pad = (value) => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  };

  return {
    start: toLocalInputValue(start),
    end: toLocalInputValue(end)
  };
}

const DEFAULT_EVENT_DATE_TIMES = getDefaultEventDateTimes();
const ONE_HOUR = 60 * 60 * 1000;

/** The event's start and end as dates, and which of the two had to be filled in because the field is empty. */
function eventTimes(data) {
  const read = (value) => {
    const date = new Date(value || NaN);
    return isNaN(date.getTime()) ? null : date;
  };
  const typedStart = read(data.startDate);
  const typedEnd = read(data.endDate);
  const start = typedStart || new Date(DEFAULT_EVENT_DATE_TIMES.start);
  return { start, end: typedEnd || new Date(start.getTime() + ONE_HOUR), noStart: !typedStart, noEnd: !typedEnd };
}

export const QR_WIZARDS = {
  url: {
    id: 'url',
    name: 'Website URL',
    icon: '🌐',
    description: 'Direct link to any website, portfolio, or landing page.',
    fields: [
      {
        id: 'url',
        label: 'Website URL',
        type: 'url',
        placeholder: 'https://example.com',
        default: 'https://universalcodemaker.com',
        required: true
      }
    ],
    compile(data) {
      let url = (data.url || '').trim();
      if (url && !/^https?:\/\//i.test(url)) {
        url = 'https://' + url;
      }
      return url || 'https://example.com';
    }
  },

  wifi: {
    id: 'wifi',
    name: 'Wi-Fi Network',
    icon: '📶',
    description: 'Instant zero-password scan-to-connect for iOS and Android devices.',
    fields: [
      {
        id: 'ssid',
        label: 'Network Name (SSID)',
        type: 'text',
        placeholder: 'e.g. Office_Guest_5G',
        default: 'CoffeeShop_Wi-Fi',
        required: true
      },
      {
        id: 'password',
        label: 'Wi-Fi Password',
        type: 'text',
        placeholder: 'Enter network password',
        default: 'SecretPassword123'
      },
      {
        id: 'encryption',
        label: 'Security / Encryption',
        type: 'select',
        options: [
          { label: 'WPA / WPA2 / WPA3 (Default)', value: 'WPA' },
          { label: 'WEP (Legacy)', value: 'WEP' },
          { label: 'None / Open Network', value: 'nopass' }
        ],
        default: 'WPA'
      },
      {
        id: 'hidden',
        label: 'Hidden Network',
        type: 'checkbox',
        default: false
      }
    ],
    compile(data) {
      const ssid = escapeField(data.ssid || 'Wi-Fi');
      const type = data.encryption || 'WPA';
      const pass = type === 'nopass' ? '' : escapeField(data.password || '');
      const hidden = data.hidden ? 'true' : 'false';
      return `WIFI:S:${ssid};T:${type};P:${pass};H:${hidden};;`;
    }
  },

  vcard: {
    id: 'vcard',
    name: 'vCard Contact',
    icon: '👤',
    description: 'Digital business card that adds contacts directly to address books.',
    fields: [
      { id: 'firstName', label: 'First Name', type: 'text', placeholder: 'Jane', default: 'Jane' },
      { id: 'lastName', label: 'Last Name', type: 'text', placeholder: 'Doe', default: 'Doe' },
      { id: 'organization', label: 'Company / Organization', type: 'text', placeholder: 'Acme Corp', default: 'Acme Inc' },
      { id: 'title', label: 'Job Title', type: 'text', placeholder: 'Product Director', default: 'Director of Design' },
      { id: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+1 (555) 019-2834', default: '+1-555-019-2834' },
      { id: 'email', label: 'Email Address', type: 'email', placeholder: 'jane@example.com', default: 'jane.doe@example.com' },
      { id: 'website', label: 'Website', type: 'url', placeholder: 'https://example.com', default: 'https://example.com' },
      { id: 'address', label: 'Street Address & City', type: 'text', placeholder: '123 Market St, San Francisco, CA', default: '12 Example Street, Example City' }
    ],
    compile(data) {
      const fn = `${data.firstName || ''} ${data.lastName || ''}`.trim() || 'Contact';
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${escapeText(data.lastName || '')};${escapeText(data.firstName || '')};;;`,
        `FN:${escapeText(fn)}`
      ];

      if (data.organization) lines.push(`ORG:${escapeText(data.organization)}`);
      if (data.title) lines.push(`TITLE:${escapeText(data.title)}`);
      if (data.phone) lines.push(`TEL;TYPE=WORK,VOICE:${data.phone}`);
      if (data.email) lines.push(`EMAIL;TYPE=PREF,INTERNET:${data.email}`);
      if (data.website) lines.push(`URL:${data.website}`);
      if (data.address) lines.push(`ADR;TYPE=WORK:;;${escapeText(data.address)};;;;`);

      lines.push('END:VCARD');
      return lines.join('\n');
    }
  },

  email: {
    id: 'email',
    name: 'Email (mailto)',
    icon: '✉️',
    description: 'Pre-addressed email draft with subject line and body text.',
    fields: [
      { id: 'email', label: 'Recipient Email', type: 'email', placeholder: 'support@example.com', default: 'hello@example.com', required: true },
      { id: 'subject', label: 'Subject Line', type: 'text', placeholder: 'Project Inquiry', default: 'Inquiry from QR Code' },
      { id: 'body', label: 'Message Body', type: 'textarea', placeholder: 'Write message...', default: 'Hello,\n\nI scanned your QR code and would like to learn more.' }
    ],
    compile(data) {
      const to = (data.email || '').trim();
      const params = [];
      if (data.subject) params.push(`subject=${encodeURIComponent(data.subject)}`);
      if (data.body) params.push(`body=${encodeURIComponent(data.body)}`);
      return `mailto:${to}${params.length ? '?' + params.join('&') : ''}`;
    }
  },

  sms: {
    id: 'sms',
    name: 'SMS Message',
    icon: '💬',
    description: 'Pre-filled text message to a specific mobile number.',
    fields: [
      { id: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+1 555 019 2834', default: '+15550192834', required: true },
      { id: 'message', label: 'Text Message', type: 'textarea', placeholder: 'Pre-filled message...', default: 'YES RSVP' }
    ],
    check: (data) => phoneProblem(data.phone),
    compile(data) {
      const phone = (data.phone || '').replace(/[^0-9+]/g, '');
      const msg = data.message || '';
      return `smsto:${phone}:${msg}`;
    }
  },

  phone: {
    id: 'phone',
    name: 'Phone Call',
    icon: '📞',
    description: 'One-tap direct dial telephone number.',
    fields: [
      { id: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+1 800 555 0199', default: '+18005550199', required: true }
    ],
    check: (data) => phoneProblem(data.phone),
    compile(data) {
      const phone = (data.phone || '').replace(/[^0-9+]/g, '');
      return `tel:${phone}`;
    }
  },

  crypto: {
    id: 'crypto',
    name: 'Crypto Payment',
    icon: '🪙',
    description: 'Scan-to-pay wallet address for Bitcoin, Ethereum and Solana.',
    fields: [
      {
        id: 'currency',
        label: 'Cryptocurrency',
        type: 'select',
        options: [
          { label: 'Bitcoin (BTC)', value: 'bitcoin' },
          { label: 'Ethereum (ETH)', value: 'ethereum' },
          { label: 'Solana (SOL)', value: 'solana' }
          // USDT removed 2026-10-11: it produced a non-standard `usdt:` link that wallets may not recognise.
        ],
        default: 'bitcoin'
      },
      { id: 'address', label: 'Wallet Address', type: 'text', placeholder: 'Enter public wallet address...', default: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', required: true },
      { id: 'amount', label: 'Requested Amount (Optional)', type: 'number', placeholder: 'e.g. 0.05', default: '' }
    ],
    compile(data) {
      const curr = data.currency || 'bitcoin';
      const addr = (data.address || '').trim();
      const amt = data.amount ? String(data.amount).trim() : '';

      if (curr === 'ethereum') {
        // EIP-681: value is an integer amount in wei (0.05 ETH = 50000000000000000)
        const wei = amt ? ethToWei(amt) : '';
        return `ethereum:${addr}${wei ? `?value=${wei}` : ''}`;
      }
      if (curr === 'solana') {
        return `solana:${addr}${amt ? `?amount=${amt}` : ''}`;
      }
      return `bitcoin:${addr}${amt ? `?amount=${amt}` : ''}`; // BIP-21
    }
  },

  event: {
    id: 'event',
    name: 'Calendar Event',
    icon: '📅',
    description: 'Add an event with date, time, and location to phone calendars.',
    fields: [
      { id: 'title', label: 'Event Title', type: 'text', placeholder: 'Annual Tech Conference', default: 'Global AI & Web Summit 2026', required: true },
      { id: 'location', label: 'Event Location', type: 'text', placeholder: 'Convention Center, Room 101', default: 'Moscone Center, San Francisco' },
      { id: 'startDate', label: 'Start Date & Time', type: 'datetime-local', default: DEFAULT_EVENT_DATE_TIMES.start },
      { id: 'endDate', label: 'End Date & Time', type: 'datetime-local', default: DEFAULT_EVENT_DATE_TIMES.end },
      { id: 'description', label: 'Notes / Description', type: 'textarea', placeholder: 'Details about the event...', default: 'Keynote sessions and workshops.' }
    ],
    // Advice under the form. Unlike check, it never stops the code or a download (owner rule, 2027-01-02).
    advise(data) {
      const { start, end, noStart, noEnd } = eventTimes(data);
      const notes = [];
      if (noStart) notes.push('No start is set, so the code uses a week from today at 9 am.');
      if (noEnd) notes.push('No end is set, so the code uses one hour after the start.');
      if (end < start) notes.push('The end is before the start. Check your dates.');
      return notes.join(' ');
    },
    compile(data) {
      // datetime-local gives the creator's local time; convert it to real UTC so the
      // trailing Z is true and the event shows at the right time in every time zone.
      const formatDT = (date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); // 20261015T130000Z
      const { start, end } = eventTimes(data);

      return [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'BEGIN:VEVENT',
        `SUMMARY:${escapeText(data.title || 'Event')}`,
        data.location ? `LOCATION:${escapeText(data.location)}` : '',
        `DTSTART:${formatDT(start)}`,
        `DTEND:${formatDT(end)}`,
        data.description ? `DESCRIPTION:${escapeText(data.description)}` : '',
        'END:VEVENT',
        'END:VCALENDAR'
      ].filter(Boolean).join('\n');
    }
  },

  location: {
    id: 'location',
    name: 'Geolocation & Maps',
    icon: '📍',
    description: 'Opens the place in Google Maps (the app if installed, otherwise the browser).',
    fields: [
      { id: 'query', label: 'Place Name or Address', type: 'text', placeholder: 'e.g. Eiffel Tower, Paris', default: 'Eiffel Tower, Paris' },
      { id: 'latitude', label: 'Latitude (optional, overrides the place)', type: 'text', placeholder: '48.858370', default: '' },
      { id: 'longitude', label: 'Longitude (optional, overrides the place)', type: 'text', placeholder: '2.294481', default: '' }
    ],
    // Google's documented, key-free Maps URL (developers.google.com/maps/documentation/urls).
    // Coordinates win when both are valid; otherwise the place name or address is searched.
    // (The old maps.google.com/?q=lat,lng(label) form is undocumented, and Maps URLs have no label for coordinates.)
    compile(data) {
      const base = 'https://www.google.com/maps/search/?api=1&query=';
      const lat = String(data.latitude || '').trim();
      const lng = String(data.longitude || '').trim();
      const isNum = (v) => /^-?\d{1,3}(\.\d+)?$/.test(v);
      if (isNum(lat) && isNum(lng) && Math.abs(Number(lat)) <= 90 && Math.abs(Number(lng)) <= 180) {
        return `${base}${lat}%2C${lng}`;
      }
      const place = String(data.query || '').trim();
      return place ? `${base}${encodeURIComponent(place)}` : 'https://www.google.com/maps';
    }
  },

  text: {
    id: 'text',
    name: 'Plain Text',
    icon: '📝',
    description: 'Raw unformatted text, notes, serial numbers, or code snippets.',
    fields: [
      { id: 'text', label: 'Text Content', type: 'textarea', placeholder: 'Type or paste any text here...', default: 'Pump 4. Close the valve before cleaning.', required: true }
    ],
    compile(data) {
      return data.text || '';
    }
  },

  google_review: {
    id: 'google_review',
    name: 'Google Review',
    icon: '⭐',
    description: 'Opens your Google review box so customers can leave a review.',
    fields: [
      {
        id: 'reviewUrl',
        label: 'Google Review Link or Place ID',
        type: 'text',
        placeholder: 'https://g.page/r/.../review or Place ID (ChIJ...)',
        default: 'https://g.page/r/CbG9Z_test_review/review',
        required: true
      }
    ],
    compile(data) {
      let input = (data.reviewUrl || '').trim();
      if (!input) return 'https://search.google.com';
      if (/^https?:\/\//i.test(input)) {
        return input;
      }
      if (/^ChIJ/i.test(input)) {
        return `https://search.google.com/local/writereview?placeid=${input}`;
      }
      return `https://${input}`;
    }
  },

  whatsapp: {
    id: 'whatsapp',
    name: 'WhatsApp',
    icon: '💬',
    description: 'Instant click-to-chat QR code with pre-filled greeting message for orders & support.',
    fields: [
      {
        id: 'phone',
        label: 'Phone Number (with Country Code)',
        type: 'tel',
        placeholder: 'e.g. 15551234567 or 919876543210 (digits only)',
        default: '15551234567',
        required: true
      },
      {
        id: 'message',
        label: 'Pre-filled Greeting Message (Optional)',
        type: 'textarea',
        placeholder: 'e.g. Hello! I would like more information on your services.',
        default: 'Hello! I scanned your QR code.'
      }
    ],
    check: (data) => phoneProblem(data.phone),
    compile(data) {
      const cleanPhone = (data.phone || '').replace(/[^0-9]/g, '');
      const msg = (data.message || '').trim();
      if (!cleanPhone) return 'https://wa.me/';
      return msg 
        ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/${cleanPhone}`;
    }
  },

  upi: {
    id: 'upi',
    name: 'UPI Pay',
    icon: '₹',
    description: 'Scan-to-pay QR code for Google Pay, PhonePe, Paytm & BHIM with preset amount.',
    fields: [
      {
        id: 'vpa',
        label: 'Merchant / Payee UPI ID (VPA)',
        type: 'text',
        placeholder: 'e.g. merchant@okhdfcbank or yourname@upi',
        default: 'store@upi',
        required: true
      },
      {
        id: 'payeeName',
        label: 'Payee / Business Name',
        type: 'text',
        placeholder: 'e.g. Corner Grocery & Bakery',
        default: 'Merchant Store'
      },
      {
        id: 'amount',
        label: 'Preset Amount (Optional, INR ₹)',
        type: 'text',
        placeholder: 'e.g. 150.00 (leave blank for any amount)',
        default: ''
      },
      {
        id: 'note',
        label: 'Payment Note / Reference',
        type: 'text',
        placeholder: 'e.g. Table 4 Order',
        default: 'Universal Code Maker Payment'
      }
    ],
    compile(data) {
      const vpa = (data.vpa || '').trim();
      if (!vpa) return 'upi://pay';
      const name = encodeURIComponent((data.payeeName || '').trim());
      const amount = (data.amount || '').trim().replace(/[^0-9.]/g, '');
      const note = encodeURIComponent((data.note || '').trim());
      let uri = `upi://pay?pa=${encodeURIComponent(vpa)}&pn=${name || 'Merchant'}&cu=INR`;
      if (amount) uri += `&am=${amount}`;
      if (note) uri += `&tn=${note}`;
      return uri;
    }
  }
};

/**
 * Returns array of all wizard definitions
 */
export function getAllWizards() {
  return Object.values(QR_WIZARDS);
}

/**
 * Retrieves a wizard by id
 */
export function getWizard(id) {
  return QR_WIZARDS[id] || QR_WIZARDS.url;
}
