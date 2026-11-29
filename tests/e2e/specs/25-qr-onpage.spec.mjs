// Shared on-page QR tool (UCM-ONPAGE-02 group 2, 2026-11-29): Google Maps, Wi-Fi and WhatsApp QR pages.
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
