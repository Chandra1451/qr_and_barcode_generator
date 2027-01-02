// UCM-EVENT-01 (2027-01-02): calendar event codes keep notes with several lines, an empty end means one hour after the
// start, and advice about the dates shows under the form without stopping a download. Desktop and phone.
import fs from 'node:fs/promises';
import { test, expect } from '../support/fixtures.mjs';
import { decodeFirst } from '../support/decode.mjs';

test.use({ timezoneId: 'Asia/Kolkata' });

const pngText = async (page) => {
  const download = page.waitForEvent('download');
  await page.locator('#btn-download-png').click();
  return String(await decodeFirst(await fs.readFile(await (await download).path())));
};
/** What a calendar app shows: the value of one line, with the escapes of RFC 5545 undone. */
const shown = (text, name) => text.split(/\r?\n/).find((line) => line.startsWith(`${name}:`))?.slice(name.length + 1)
  .replace(/\\([\\;,nN])/g, (_, c) => (/n/i.test(c) ? '\n' : c));

const open = async (studio) => {
  await studio.open('?wizard=event');
  await expect(studio.page.locator('.wizard-input[data-field="startDate"]')).toBeVisible();
};

test('EVENT-01 an end before the start: a message shows and the download still works', async ({ studio, page }) => {
  await open(studio);
  const advice = page.locator('#wizard-advice');
  await expect(advice).toBeHidden();
  await studio.fillWizard({ title: 'Launch', startDate: '2027-03-10T18:00', endDate: '2027-03-09T18:00' });
  await expect(advice).toHaveText('The end is before the start. Check your dates.');
  await studio.waitForStableRender();
  await expect(page.locator('#btn-download-png')).toBeEnabled();
  expect(await pngText(page)).toContain('DTEND:20270309T123000Z');
  await studio.fillWizard({ endDate: '2027-03-10T20:00' });
  await expect(advice).toBeHidden();
});

test('EVENT-02 notes with several lines, commas and semicolons come back exactly as typed', async ({ studio, page }) => {
  await open(studio);
  const typed = { title: 'Talk, part 2', location: 'Hall 1; Pune, India', description: 'Doors open 5 pm\nBring: pen, paper; ID\nFiles in C:\\new' };
  await studio.fillWizard({ ...typed, startDate: '2027-03-10T18:00', endDate: '2027-03-10T19:30' });
  await studio.waitForStableRender();
  const text = await pngText(page);
  expect(shown(text, 'SUMMARY')).toBe(typed.title);
  expect(shown(text, 'LOCATION')).toBe(typed.location);
  expect(shown(text, 'DESCRIPTION')).toBe(typed.description);
  expect(text.split('\n'), 'every line is a field of its own').toHaveLength(10);
});

test('EVENT-03 an empty end is one hour after the start, and the form says so', async ({ studio, page }) => {
  await open(studio);
  await studio.fillWizard({ title: 'Late', startDate: '2030-05-01T18:00', endDate: '' });
  await expect(page.locator('#wizard-advice')).toHaveText('No end is set, so the code uses one hour after the start.');
  await studio.waitForStableRender();
  const text = await pngText(page);
  expect(text).toContain('DTSTART:20300501T123000Z');
  expect(text).toContain('DTEND:20300501T133000Z');
});

test('EVENT-04 the advice goes away when another code type is chosen', async ({ studio, page }) => {
  await open(studio);
  await studio.fillWizard({ startDate: '2030-05-01T18:00', endDate: '' });
  await expect(page.locator('#wizard-advice')).toBeVisible();
  await studio.selectWizard('text');
  await expect(page.locator('#wizard-advice')).toBeHidden();
});

test('EVENT-05 calendar page: explains the tool, and its button opens the event form with an example', async ({ page }) => {
  await page.goto('/pages/calendar-event-qr-code-generator.html');
  const section = page.locator('#how-this-tool-works');
  await expect(section.getByRole('heading', { name: 'How this tool works', level: 2 })).toBeVisible();
  await expect(section.getByRole('heading', { level: 3 })).toHaveText(['What you type in', 'How the code is made', 'What you get']);
  await page.getByRole('link', { name: 'Open the Event QR generator' }).click();
  for (const field of ['title', 'location', 'startDate', 'endDate', 'description']) {
    await expect(page.locator(`.wizard-input[data-field="${field}"]`), field).not.toHaveValue('');
  }
  await expect(page.locator('#btn-download-png')).toBeVisible();
  await expect(page.locator('#btn-download-svg')).toBeVisible();
  await expect(page.locator('#btn-download-eps'), 'the page does not offer EPS, which is for barcodes').toBeHidden();
});
