/**
 * Smart QR Code Content Wizards Unit Tests
 * Universal QR, Barcode & Code Generator Suite
 * 
 * Verifies all 10 QR wizards compile correct industry-standard payloads,
 * handle character escaping, and apply parameter encodings.
 */

import { QR_WIZARDS, getAllWizards, getDefaultEventDateTimes, getWizard } from '../../js/wizards/qr-wizards.js';

export async function runWizardTests(assert) {
  // Test 1: Registry check
  const allWizards = getAllWizards();
  assert.equal(allWizards.length, 13, 'Registry contains exactly 13 Smart QR wizards');
  assert.isTrue(allWizards.every(w => w.id && w.name && w.icon && typeof w.compile === 'function'), 'All wizards conform to wizard interface');

  // Test 2: URL Wizard
  const urlWz = getWizard('url');
  assert.equal(urlWz.compile({ url: 'https://mysite.org' }), 'https://mysite.org', 'Preserves https URL');
  assert.equal(urlWz.compile({ url: 'http://insecure.site' }), 'http://insecure.site', 'Preserves http URL');
  assert.equal(urlWz.compile({ url: 'google.com' }), 'https://google.com', 'Prepends https:// to bare domains');
  assert.equal(urlWz.compile({ url: '' }), 'https://example.com', 'Provides default URL on empty string');

  // Test 3: Wi-Fi Wizard (WPA, WEP, Open, Hidden, Escaping)
  const wifiWz = getWizard('wifi');
  assert.equal(
    wifiWz.compile({ ssid: 'HomeNet', password: 'SecretPassword', encryption: 'WPA', hidden: false }),
    'WIFI:S:HomeNet;T:WPA;P:SecretPassword;H:false;;',
    'Compiles standard WPA Wi-Fi payload'
  );
  assert.equal(
    wifiWz.compile({ ssid: 'Cafe;Guest:5G', password: 'P@ss;w"o,rd\\', encryption: 'WPA', hidden: true }),
    'WIFI:S:Cafe\\;Guest\\:5G;T:WPA;P:P@ss\\;w\\"o\\,rd\\\\;H:true;;',
    'Escapes special delimiter characters (; , : " \\) in Wi-Fi SSID and password'
  );
  assert.equal(
    wifiWz.compile({ ssid: 'AirportOpen', password: 'ignored', encryption: 'nopass', hidden: false }),
    'WIFI:S:AirportOpen;T:nopass;P:;H:false;;',
    'Leaves password empty for open/nopass Wi-Fi networks'
  );

  // Test 4: vCard 3.0 Wizard
  const vcardWz = getWizard('vcard');
  const vcardPayload = vcardWz.compile({
    firstName: 'Jane',
    lastName: 'Doe',
    organization: 'Acme Corp',
    title: 'Chief Engineer',
    phone: '+1-555-0199',
    email: 'jane@acme.com',
    website: 'https://acme.com',
    address: '100 Market St, San Francisco'
  });
  assert.isTrue(vcardPayload.startsWith('BEGIN:VCARD\nVERSION:3.0'), 'vCard begins with standard 3.0 header');
  assert.isTrue(vcardPayload.includes('N:Doe;Jane;;;'), 'vCard contains structured N field');
  assert.isTrue(vcardPayload.includes('FN:Jane Doe'), 'vCard contains formatted FN field');
  assert.isTrue(vcardPayload.includes('ORG:Acme Corp'), 'vCard contains ORG field');
  assert.isTrue(vcardPayload.includes('TITLE:Chief Engineer'), 'vCard contains TITLE field');
  assert.isTrue(vcardPayload.includes('TEL;TYPE=WORK,VOICE:+1-555-0199'), 'vCard contains TEL field');
  assert.isTrue(vcardPayload.includes('EMAIL;TYPE=PREF,INTERNET:jane@acme.com'), 'vCard contains EMAIL field');
  assert.isTrue(vcardPayload.includes('URL:https://acme.com'), 'vCard contains URL field');
  assert.isTrue(vcardPayload.endsWith('END:VCARD'), 'vCard terminates with END:VCARD');

  // Test 5: Email (mailto) Wizard
  const emailWz = getWizard('email');
  assert.equal(
    emailWz.compile({ email: 'info@domain.com', subject: '', body: '' }),
    'mailto:info@domain.com',
    'Compiles simple mailto address'
  );
  assert.equal(
    emailWz.compile({ email: 'info@domain.com', subject: 'Project Inquiry', body: 'Hello there!' }),
    'mailto:info@domain.com?subject=Project%20Inquiry&body=Hello%20there!',
    'Encodes subject and body parameters in mailto URL'
  );

  // Test 6: SMS Wizard
  const smsWz = getWizard('sms');
  assert.equal(
    smsWz.compile({ phone: '+1 (555) 234-5678', message: 'Hello from QR' }),
    'smsto:+15552345678:Hello from QR',
    'Sanitizes phone digits and compiles smsto payload'
  );

  // Test 7: Phone (tel) Wizard
  const phoneWz = getWizard('phone');
  assert.equal(
    phoneWz.compile({ phone: '+1-800-555-0199' }),
    'tel:+18005550199',
    'Compiles standard tel URI'
  );

  for (const id of ['phone', 'sms', 'whatsapp']) {
    const { check } = getWizard(id);
    for (const ok of ['', '+1-800-555-0199', '(+44) 7700 900 123', '\u202a+44 7700\u2011900123\u202c', '030/901820']) assert.equal(check({ phone: ok }), '', `${id} accepts ${ok}`);
    for (const wrong of ['1800FLOWERS', '+1 800 555 0199 x12', '555#12', '+1 800 555 0199, +1 800 555 0100', '+1800 +1900']) assert.isTrue(check({ phone: wrong }).length > 0, `${id} refuses ${wrong}`);
  }

  // Test 8: Crypto Payment Wizard
  const cryptoWz = getWizard('crypto');
  assert.equal(
    cryptoWz.compile({ currency: 'bitcoin', address: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', amount: '0.05' }),
    'bitcoin:1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa?amount=0.05',
    'Compiles Bitcoin URI with amount'
  );
  assert.equal(
    cryptoWz.compile({ currency: 'bitcoin', address: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', amount: '' }),
    'bitcoin:1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
    'Compiles Bitcoin URI without amount'
  );
  assert.equal(
    cryptoWz.compile({ currency: 'ethereum', address: '0x00000000219ab540356cbb839cbe05303d7705fa', amount: '1.5' }),
    // EIP-681: value is in wei (1.5 ETH = 1.5e18 wei); "value=1.5" would request 1.5 wei.
    'ethereum:0x00000000219ab540356cbb839cbe05303d7705fa?value=1500000000000000000',
    'Compiles Ethereum URI with value parameter in wei (EIP-681)'
  );
  assert.equal(
    cryptoWz.compile({ currency: 'solana', address: 'SolanaWalletAddress123', amount: '10' }),
    'solana:SolanaWalletAddress123?amount=10',
    'Compiles Solana URI with amount parameter'
  );
  // Every coin offered must produce its own standard scheme (USDT's non-standard `usdt:` was removed 2026-10-11).
  const STANDARD_CRYPTO_SCHEMES = { bitcoin: 'bitcoin:', ethereum: 'ethereum:', solana: 'solana:' };
  const offeredCoins = cryptoWz.fields.find((f) => f.id === 'currency').options.map((o) => o.value);
  assert.equal(offeredCoins.slice().sort().join(','), Object.keys(STANDARD_CRYPTO_SCHEMES).sort().join(','), 'Crypto wizard offers only coins with a standard link scheme');
  for (const coin of offeredCoins) {
    assert.isTrue(
      cryptoWz.compile({ currency: coin, address: 'ADDR123', amount: '' }).startsWith(STANDARD_CRYPTO_SCHEMES[coin]),
      `${coin} compiles to ${STANDARD_CRYPTO_SCHEMES[coin]}`
    );
  }

  // Test 9: Calendar Event Wizard
  const eventWz = getWizard('event');
  const eventDefaults = getDefaultEventDateTimes(new Date(2026, 9, 19, 18, 30));
  assert.equal(eventDefaults.start, '2026-10-26T09:00', 'Default event starts seven local-calendar days later at 09:00');
  assert.equal(eventDefaults.end, '2026-10-26T17:00', 'Default event ends on the same day at 17:00');
  const yearBoundaryDefaults = getDefaultEventDateTimes(new Date(2026, 11, 29, 12, 0));
  assert.equal(yearBoundaryDefaults.start, '2027-01-05T09:00', 'Default event handles month and year rollover');
  assert.isTrue(
    new Date(eventWz.fields.find((field) => field.id === 'startDate').default).getTime() > Date.now(),
    'Rendered event default is in the future'
  );
  const eventPayload = eventWz.compile({
    title: 'Launch Day',
    location: 'Headquarters',
    startDate: '2026-10-15T09:00',
    endDate: '2026-10-15T18:00',
    description: 'All-hands launch celebration'
  });
  assert.isTrue(eventPayload.includes('BEGIN:VCALENDAR'), 'Contains BEGIN:VCALENDAR');
  assert.isTrue(eventPayload.includes('BEGIN:VEVENT'), 'Contains BEGIN:VEVENT');
  assert.isTrue(eventPayload.includes('SUMMARY:Launch Day'), 'Contains event SUMMARY');
  assert.isTrue(eventPayload.includes('LOCATION:Headquarters'), 'Contains event LOCATION');
  // The form gives local time; the payload must hold the same instant in real UTC ("Z").
  const toUtcStamp = (local) => new Date(local).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  assert.isTrue(eventPayload.includes(`DTSTART:${toUtcStamp('2026-10-15T09:00')}`), 'Start time converted from local time to UTC');
  assert.isTrue(eventPayload.includes(`DTEND:${toUtcStamp('2026-10-15T18:00')}`), 'End time converted from local time to UTC');
  assert.isTrue(eventPayload.includes('END:VEVENT'), 'Contains END:VEVENT');

  // UCM-EVENT-01: line breaks, commas, semicolons and backslashes as RFC 5545 (3.3.11) asks; colons stay as typed
  const escaped = eventWz.compile({
    title: 'Talk, part 2', location: 'Room 1; Floor 2', startDate: '2027-02-01T18:00', endDate: '2027-02-01T19:00',
    description: 'Doors: 5 pm\r\nBring a pen, paper\nC:\\maps'
  });
  assert.isTrue(escaped.includes('\nSUMMARY:Talk\\, part 2\n'), 'Event title: comma escaped');
  assert.isTrue(escaped.includes('\nLOCATION:Room 1\\; Floor 2\n'), 'Event place: semicolon escaped');
  assert.isTrue(escaped.includes('\nDESCRIPTION:Doors: 5 pm\\nBring a pen\\, paper\\nC:\\\\maps\n'), 'Event notes: line breaks stay inside one DESCRIPTION line');

  // UCM-EVENT-01: an empty end is one hour after the start; advice never stops the code
  const noEnd = { title: 'Late', startDate: '2030-05-01T18:00', endDate: '' };
  assert.isTrue(eventWz.compile(noEnd).includes(`DTEND:${toUtcStamp('2030-05-01T19:00')}`), 'Empty end: one hour after the start');
  assert.equal(eventWz.advise(noEnd), 'No end is set, so the code uses one hour after the start.', 'Empty end: says so');
  const backwards = { title: 'Back', startDate: '2030-05-01T18:00', endDate: '2030-04-30T18:00' };
  assert.equal(eventWz.advise(backwards), 'The end is before the start. Check your dates.', 'End before start: says so');
  assert.isTrue(eventWz.compile(backwards).includes(`DTEND:${toUtcStamp('2030-04-30T18:00')}`), 'End before start: the typed times are kept');
  assert.equal(eventWz.check, undefined, 'Event advice never blocks the code');
  assert.equal(eventWz.advise({ startDate: '2030-05-01T18:00', endDate: '2030-05-01T20:00' }), '', 'Good dates: no advice');
  assert.isTrue(eventWz.advise({ startDate: '', endDate: '2099-01-01T10:00' }).startsWith('No start is set'), 'Empty start: says so');

  // Test 10: Geolocation Wizard
  const geoWz = getWizard('location');
  assert.equal(
    geoWz.compile({ latitude: '37.774929', longitude: '-122.419416', query: 'SF Landmark' }),
    'https://www.google.com/maps/search/?api=1&query=37.774929%2C-122.419416',
    'Coordinates use Google\'s documented Maps URL and win over the place name'
  );
  assert.equal(
    geoWz.compile({ latitude: '', longitude: '', query: 'Eiffel Tower, Paris' }),
    'https://www.google.com/maps/search/?api=1&query=Eiffel%20Tower%2C%20Paris',
    'Place name or address is searched when no coordinates are given'
  );
  assert.equal(
    geoWz.compile({ latitude: '123.4', longitude: '2.29', query: 'Louvre' }),
    'https://www.google.com/maps/search/?api=1&query=Louvre',
    'Out-of-range coordinates fall back to the place name'
  );

  // Test 11: Plain Text Wizard
  const textWz = getWizard('text');
  assert.equal(
    textWz.compile({ text: 'Simple Plain Text Note 12345' }),
    'Simple Plain Text Note 12345',
    'Compiles plain text verbatim'
  );

  // Test 12: Google Review Wizard
  const grWz = getWizard('google_review');
  assert.equal(
    grWz.compile({ reviewUrl: 'https://g.page/r/CbG9Z_test/review' }),
    'https://g.page/r/CbG9Z_test/review',
    'Preserves direct Google Review link'
  );
  assert.equal(
    grWz.compile({ reviewUrl: 'ChIJN1t_tDeuEmsRUsoyG83frY4' }),
    'https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4',
    'Compiles Google Place ID into writereview link'
  );

  // Test 13: WhatsApp Wizard
  const waWz = getWizard('whatsapp');
  assert.equal(
    waWz.compile({ phone: '+1 (555) 019-2834', message: 'Hello World!' }),
    'https://wa.me/15550192834?text=Hello%20World!',
    'Sanitizes phone number and URL-encodes WhatsApp message'
  );
  assert.equal(
    waWz.compile({ phone: '919876543210', message: '' }),
    'https://wa.me/919876543210',
    'Compiles WhatsApp URL without message query'
  );

  // Test 14: UPI Payment Wizard
  const upiWz = getWizard('upi');
  assert.equal(
    upiWz.compile({ vpa: 'shop@upi', payeeName: 'Store Name', amount: '250', note: 'Order #1' }),
    'upi://pay?pa=shop%40upi&pn=Store%20Name&cu=INR&am=250&tn=Order%20%231',
    'Compiles UPI payment link with amount and reference note'
  );
}
