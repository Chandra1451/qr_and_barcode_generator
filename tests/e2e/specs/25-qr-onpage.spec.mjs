// Shared on-page QR tool (UCM-ONPAGE-02 group 2, 2026-11-29): Google Maps, Wi-Fi, WhatsApp, vCard, email, SMS, phone, plain text, Google reviews and crypto QR pages.
// The code must contain exactly what "What's inside this code" shows, downloads must read back the same,
// and nothing typed may be sent anywhere or saved. Desktop and phone.
import { test, expect } from '../support/fixtures.mjs';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
import { decodeFirst } from '../support/decode.mjs';

const make = (page) => page.getByRole('button', { name: 'Make QR code', exact: true }).click();

const PAGES = [
  {
    wizard: 'location', prefix: 'maps', url: '/pages/google-maps-location-qr-code-generator.html',
    fill: async (page) => { await page.getByLabel('Place name or address').fill('Gateway of India, Mumbai'); },
    expected: 'https://www.google.com/maps/search/?api=1&query=Gateway%20of%20India%2C%20Mumbai',
    bad: async (page) => { await page.getByLabel('Latitude (optional)').fill('95'); await page.getByLabel('Longitude (optional)').fill('10'); },
    badMessage: 'Latitude must be between -90 and 90',
    secret: null,
  },
  {
    wizard: 'wifi', prefix: 'wifi', url: '/pages/wifi-qr-code-generator.html',
    fill: async (page) => { await page.getByLabel('Network name (SSID)').fill('Shop Guest;5G'); await page.getByLabel('Password', { exact: true }).fill('Tea&Toast:42'); },
    expected: 'WIFI:S:Shop Guest\\;5G;T:WPA;P:Tea&Toast\\:42;H:false;;',
    bad: async (page) => { await page.getByLabel('Network name (SSID)').fill('Shop'); },
    badMessage: 'Enter the password, or choose None (open network).',
    secret: 'Tea&Toast:42',
  },
  {
    wizard: 'whatsapp', prefix: 'wa', url: '/pages/whatsapp-qr-code-generator.html',
    fill: async (page) => { await page.getByLabel('Phone number with country code').fill('91 98765 43210'); await page.getByLabel('Message (optional)').fill('Hi, is the shop open today?'); },
    expected: 'https://wa.me/919876543210?text=Hi%2C%20is%20the%20shop%20open%20today%3F',
    bad: async (page) => { await page.getByLabel('Phone number with country code').fill('12345'); },
    badMessage: 'Enter the phone number with country code (at least 8 digits).',
    secret: '9876543210',
  },
  {
    wizard: 'vcard', prefix: 'vcard', url: '/pages/vcard-qr-code-generator.html',
    fill: async (page) => {
      await page.getByLabel('First name').fill('Asha');
      await page.getByLabel('Last name').fill('Rao, Jr.');
      await page.getByLabel('Phone number with country code').fill('+44 20 7946 0123');
      await page.getByLabel('Email').fill('asha@example.org');
      const company = page.getByLabel('Company', { exact: true });
      if (!(await company.isVisible())) await page.getByText('Add company, job title, website or address').click();
      for (const [label, value] of [['Company', 'Rao; Sons'], ['Job title', ''], ['Website', 'https://example.org'], ['Address', '']]) await page.getByLabel(label, { exact: true }).fill(value);
    },
    expected: 'BEGIN:VCARD\nVERSION:3.0\nN:Rao\\, Jr.;Asha;;;\nFN:Asha Rao\\, Jr.\nORG:Rao\\; Sons\nTEL;TYPE=WORK,VOICE:+44 20 7946 0123\nEMAIL;TYPE=PREF,INTERNET:asha@example.org\nURL:https://example.org\nEND:VCARD',
    bad: async (page) => { await page.getByLabel('First name').fill('Asha'); },
    badMessage: 'Add a phone number, email, website or address.',
    secret: 'asha@example.org',
  },
  {
    wizard: 'email', prefix: 'email', url: '/pages/email-qr-code-generator.html',
    fill: async (page) => {
      await page.getByLabel('Send to').fill('help@example.org');
      await page.getByLabel('Subject (optional)').fill('Fault & repair');
      await page.getByLabel('Message (optional)').fill('Room 5?');
    },
    expected: 'mailto:help@example.org?subject=Fault%20%26%20repair&body=Room%205%3F',
    bad: async (page) => { await page.getByLabel('Send to').fill('one@example.org, two@example.org'); },
    badMessage: 'Check the email address. It should be one address, like name@example.com.',
    secret: 'help@example.org',
  },
  {
    wizard: 'sms', prefix: 'sms', url: '/pages/sms-qr-code-generator.html',
    fill: async (page) => { await page.getByLabel('Phone number with country code').fill('+44 (7700) 900-123'); await page.getByLabel('Message (optional)').fill('JOIN: yes'); },
    expected: 'smsto:+447700900123:JOIN: yes',
    bad: async (page) => { await page.getByLabel('Phone number with country code').fill('+44 7700 900123 ext 12'); },
    badMessage: "Use digits only. Letters and extensions can't go into this code.",
    secret: '7700900123',
  },
  {
    wizard: 'phone', prefix: 'phone', url: '/pages/phone-call-qr-code-generator.html',
    fill: async (page) => { await page.getByLabel('Phone number with country code').fill('+1 800 555 0199'); },
    expected: 'tel:+18005550199',
    bad: async (page) => { await page.getByLabel('Phone number with country code').fill('1 800 FLOWERS'); },
    badMessage: "Use digits only. Letters and extensions can't go into this code.",
    secret: '8005550199',
  },
  {
    wizard: 'text', prefix: 'text', url: '/pages/plain-text-qr-code-generator.html',
    fill: async (page) => { await page.getByLabel('Your text').fill('Asset 0042\nCafé, 2nd floor'); },
    expected: 'Asset 0042\nCafé, 2nd floor',
    bad: async (page) => { await page.getByLabel('Your text').fill('   '); },
    badMessage: 'Enter the text for the code.',
    secret: 'Asset 0042',
  },
  {
    wizard: 'google_review', prefix: 'review', url: '/pages/google-reviews-qr-code-generator.html',
    fill: async (page) => { await page.getByLabel('Google review link or Place ID').fill('ChIJN1t_tDeuEmsRUsoyG83frY4'); },
    expected: 'https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4',
    bad: async (page) => { await page.getByLabel('Google review link or Place ID').fill('https://google.example.com/review'); },
    badMessage: "This doesn't look like a Google review link or a Place ID that starts with ChIJ.",
    secret: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
  },
  {
    wizard: 'crypto', prefix: 'crypto', url: '/pages/crypto-qr-code-generator.html',
    fill: async (page) => {
      await page.getByLabel('Coin').selectOption('ethereum');
      await page.getByLabel('Public wallet address').fill('0x00000000219ab540356cbb839cbe05303d7705fa');
      await page.getByLabel('Amount (optional)').fill('0.05');
    },
    expected: 'ethereum:0x00000000219ab540356cbb839cbe05303d7705fa?value=50000000000000000',
    bad: async (page) => { await page.getByLabel('Public wallet address').fill('0x00000000219ab540356cbb839cbe05303d7705fa'); },
    badMessage: "This doesn't look like a Bitcoin address.",
    secret: '0x00000000219ab540356cbb839cbe05303d7705fa',
  },
];

for (const t of PAGES) {
  test(`QRP-01 ${t.wizard}: the code holds exactly the shown text; PNG and SVG downloads read back the same`, async ({ page }) => {
    const requests = [];
    page.on('request', (r) => requests.push(`${r.url()} ${r.postData() || ''}`));
    await page.goto(t.url);
    await expect(page.getByRole('button', { name: 'Download PNG' })).toBeDisabled();
    await t.fill(page);
    await make(page);
    await expect(page.locator(`#${t.prefix}-status`)).toHaveText('Ready to download.');
    await expect(page.locator(`#${t.prefix}-inside`)).toHaveText(t.expected);
    for (const name of ['Download PNG', 'PNG 4×']) {
      const dl = page.waitForEvent('download');
      await page.getByRole('button', { name, exact: true }).click();
      expect(await decodeFirst(await fs.readFile(await (await dl).path())), name).toBe(t.expected);
    }
    const svgDl = page.waitForEvent('download');
    await page.getByRole('button', { name: 'SVG', exact: true }).click();
    const svg = (await fs.readFile(await (await svgDl).path())).toString();
    const png = await page.evaluate(async (text) => {
      const image = new Image();
      image.src = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth * 2; canvas.height = image.naturalHeight * 2;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL().split(',')[1];
    }, svg);
    expect(await decodeFirst(Buffer.from(png, 'base64')), 'SVG').toBe(t.expected);
    if (t.secret) {
      expect(requests.filter((r) => r.includes(t.secret) || r.includes(encodeURIComponent(t.secret))), 'typed details sent in a request').toEqual([]);
      const stored = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
      expect(stored, 'typed details saved in browser storage').not.toContain(t.secret);
    }
  });

  test(`QRP-02 ${t.wizard}: missing or wrong input gives a plain message and no code or download`, async ({ page }) => {
    await page.goto(t.url);
    await make(page);
    await expect(page.getByRole('button', { name: 'Download PNG' })).toBeDisabled();
    await t.bad(page);
    await make(page);
    await expect(page.locator(`#${t.prefix}-status`)).toContainText(t.badMessage);
    await expect(page.locator(`#${t.prefix}-preview img`)).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Download PNG' })).toBeDisabled();
  });

  test(`QRP-03 ${t.wizard}: the example is marked as a demonstration and editing removes the mark`, async ({ page }) => {
    await page.goto(t.url);
    await page.getByRole('button', { name: 'Try an example', exact: true }).click();
    await expect(page.locator(`#${t.prefix}-status`)).toHaveText('Demonstration only. Ready to download.');
    await t.fill(page);
    await make(page);
    await expect(page.locator(`#${t.prefix}-status`)).toHaveText('Ready to download.');
  });

  test(`QRP-04 ${t.wizard}: readable at 360 px, no sideways scroll, no serious accessibility problems`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(t.url);
    await t.fill(page);
    await make(page);
    await expect(page.locator(`#${t.prefix}-status`)).toHaveText('Ready to download.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const results = await new AxeBuilder({ page }).include(`#${t.prefix}-onpage`).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('QRP-07 vcard: only the box with the mistake is marked, and the extra boxes start closed', async ({ page }) => {
  await page.goto('/pages/vcard-qr-code-generator.html');
  await expect(page.getByLabel('Company', { exact: true })).toBeHidden();
  const wrong = () => page.locator('#vcard-onpage [aria-invalid="true"]').evaluateAll((all) => all.map((i) => i.dataset.field));
  await make(page);
  await expect(page.locator('#vcard-status')).toHaveText('Enter a first or last name.');
  expect(await wrong()).toEqual(['firstName', 'lastName']);
  await page.getByLabel('First name').fill('Asha');
  await page.getByLabel('Email').fill('asha@example');
  await make(page);
  await expect(page.locator('#vcard-status')).toHaveText('Check the email address. It should look like name@example.com.');
  expect(await wrong()).toEqual(['email']);
  await page.getByLabel('Email').fill('');
  await page.getByLabel('Phone number with country code').fill('123');
  await make(page);
  await expect(page.locator('#vcard-status')).toHaveText('Check the phone number. It looks too short.');
  expect(await wrong()).toEqual(['phone']);
});

test('QRP-05 wifi: an open network needs no password; a hidden network is marked in the code', async ({ page }) => {
  await page.goto('/pages/wifi-qr-code-generator.html');
  await page.getByLabel('Network name (SSID)').fill('Cafe');
  await page.getByLabel('Security').selectOption('nopass');
  await page.getByLabel('Hidden network').check();
  await make(page);
  await expect(page.locator('#wifi-inside')).toHaveText('WIFI:S:Cafe;T:nopass;P:;H:true;;');
});

test('QRP-06 location: coordinates are used when both are filled in', async ({ page }) => {
  await page.goto('/pages/google-maps-location-qr-code-generator.html');
  await page.getByLabel('Place name or address').fill('Somewhere');
  await page.getByLabel('Latitude (optional)').fill('48.858370');
  await page.getByLabel('Longitude (optional)').fill('2.294481');
  await make(page);
  await expect(page.locator('#maps-inside')).toHaveText('https://www.google.com/maps/search/?api=1&query=48.858370%2C2.294481');
});

test('QRP-08 text: "Check it scans" does not add a second full stop', async ({ page }) => {
  await page.goto('/pages/plain-text-qr-code-generator.html');
  await page.getByLabel('Your text').fill('Close the valve.');
  await make(page);
  await page.getByRole('button', { name: 'Check it scans' }).click();
  await expect(page.locator('#text-check-result')).toContainText('Read back: Close the valve. It matches', { timeout: 20_000 });
});

test('QRP-09 review: Google links are accepted as pasted, others are not', async ({ page }) => {
  await page.goto('/pages/google-reviews-qr-code-generator.html');
  const field = page.getByLabel('Google review link or Place ID');
  for (const link of ['https://g.page/r/CbAbCdEfGh/review', 'https://maps.app.goo.gl/AbCd123', 'https://www.google.co.in/maps/place/Shop', 'g.page/r/CbAbCdEfGh/review']) {
    await field.fill(link);
    await make(page);
    await expect(page.locator('#review-inside'), link).toHaveText(link.startsWith('http') ? link : `https://${link}`);
  }
  for (const wrong of ['My Shop', 'https://notgoogle.com/x', 'https://google.com.example.org/x', 'https://g.page@example.org/x']) {
    await field.fill(wrong);
    await make(page);
    await expect(page.locator('#review-status'), wrong).toContainText("This doesn't look like a Google review link");
  }
});

test('QRP-10 crypto: private keys and recovery phrases are refused, and a wrong amount is explained', async ({ page }) => {
  await page.goto('/pages/crypto-qr-code-generator.html');
  const address = page.getByLabel('Public wallet address');
  const status = page.locator('#crypto-status');
  for (const secret of ['a'.repeat(64), `0x${'1'.repeat(64)}`, `K${'x'.repeat(51)}`, 'one two three four five six']) {
    await address.fill(secret);
    await make(page);
    await expect(status, secret).toHaveText('Enter only your public address. Never share a private key or recovery phrase.');
    await expect(page.locator('#crypto-preview img')).toHaveCount(0);
  }
  await address.fill('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');
  await page.getByLabel('Amount (optional)').fill('0,05');
  await make(page);
  await expect(status).toHaveText('Enter the amount as a number, like 0.05, or leave it empty.');
  await page.getByLabel('Amount (optional)').fill('0.05');
  await make(page);
  await expect(page.locator('#crypto-inside')).toHaveText('bitcoin:bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh?amount=0.05');
});
