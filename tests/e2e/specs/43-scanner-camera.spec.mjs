import { test, expect } from '../support/fixtures.mjs';

const SCANNER = '/barcode-scanner.html';

/**
 * Made-up cameras. cams: [{ id, facing }], first back camera is the browser's own choice for "environment".
 * A camera with a facing is on a phone, which also has a touch screen; one without is on a computer.
 * refuse: ids that never open. busyOnce: ids that say "in use" the first time, like a phone still closing a camera.
 */
async function cameras(page, cams, { refuse = [], busyOnce = [] } = {}) {
  await page.addInitScript(({ cams, refuse, busyOnce }) => {
    window.__opened = [];
    window.__cams = cams;
    if (cams[0].facing) {
      const real = window.matchMedia.bind(window);
      window.matchMedia = (q) => (q === '(pointer: coarse)' ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : real(q));
    }
    const busy = new Set(busyOnce);
    navigator.mediaDevices.enumerateDevices = async () => window.__cams.map((c) => ({ kind: 'videoinput', deviceId: c.id, label: c.label ?? '', groupId: '' }));
    navigator.mediaDevices.getUserMedia = async ({ video }) => {
      const cam = video.deviceId ? cams.find((c) => c.id === video.deviceId.exact) : cams.find((c) => c.facing === video.facingMode.ideal) || cams[0];
      if (refuse.includes(cam.id) || busy.delete(cam.id)) throw new DOMException('in use', 'NotReadableError');
      window.__opened.push(cam.id);
      const canvas = document.createElement('canvas');
      window.__canvas = canvas;
      canvas.width = 640;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');
      setInterval(() => ctx.fillRect(0, 0, canvas.width, canvas.height), 60);
      const stream = canvas.captureStream(15);
      window.__live = stream;
      stream.getVideoTracks()[0].getSettings = () => ({ deviceId: cam.id, ...(cam.facing ? { facingMode: cam.facing } : {}) });
      return stream;
    };
  }, { cams, refuse, busyOnce });
  await page.goto(SCANNER);
  await page.locator('#scan-camera-btn').click();
  await expect(page.locator('#scan-video')).toBeVisible();
}
const opened = (page) => page.evaluate(() => window.__opened.join(' '));
/** Presses Switch camera, waits for the button to return and gives the cameras opened so far. */
const press = async (page, count) => {
  await page.locator('#scan-switch').click();
  await page.waitForFunction((n) => window.__opened.length >= n && !document.getElementById('scan-switch').hidden, count);
  return opened(page);
};
const PHONE = [{ id: 'back', facing: 'environment' }, { id: 'back-wide', facing: 'environment' }, { id: 'back-depth', facing: 'environment' }, { id: 'front', facing: 'user' }];
const NOT_OPENED = 'The other camera could not be opened, so this one is still in use.';

test.describe('CAM · switch camera (UCM-SCAN-03)', () => {
  test('CAM-01 on a phone with several lenses it changes between back and front only', async ({ page }) => {
    await cameras(page, PHONE, { refuse: ['back-depth'] });
    expect(await press(page, 2)).toBe('back front');
    expect(await press(page, 3)).toBe('back front back');
    expect(await press(page, 4)).toBe('back front back front');
  });

  test('CAM-02 a front camera that is still closing is tried again', async ({ page }) => {
    await cameras(page, PHONE, { busyOnce: ['front'] });
    expect(await press(page, 2)).toBe('back front');
  });

  test('CAM-03 a front camera that never opens: the back camera returns and the page says so', async ({ page }) => {
    await cameras(page, PHONE, { refuse: ['front'] });
    expect(await press(page, 2)).toBe('back back');
    await expect(page.locator('#scan-status')).toHaveText(NOT_OPENED);
    await expect(page.locator('#scan-camera-box')).toBeVisible();
  });

  test('CAM-04 phones get the button and no list; one camera gets neither', async ({ page }) => {
    await cameras(page, PHONE);
    await expect(page.locator('#scan-switch')).toBeVisible();
    await expect(page.locator('#scan-camera-pick')).toBeHidden();
    await page.evaluate(() => { window.__cams = window.__cams.slice(0, 1); navigator.mediaDevices.dispatchEvent(new Event('devicechange')); });
    await expect(page.locator('#scan-switch')).toBeHidden();
    await expect(page.locator('#scan-camera-pick')).toBeHidden();
  });
});

test.describe('CAM · camera list on computers (UCM-SCAN-04)', () => {
  const DESK = [{ id: 'a', label: 'Integrated Webcam (0bda:5556)' }, { id: 'b', label: 'USB Camera' }, { id: 'c', label: '' }];
  const pick = (page) => page.getByLabel('Camera', { exact: true });

  test('CAM-20 the list shows the camera names; choosing one opens it, and it is used again next time', async ({ page }) => {
    await cameras(page, DESK);
    await expect(pick(page)).toBeVisible();
    await expect(page.locator('#scan-switch')).toBeHidden();
    await expect(pick(page).locator('option')).toHaveText(['Integrated Webcam', 'USB Camera', 'Camera 3']);
    await expect(pick(page)).toHaveValue('a');
    await pick(page).selectOption('b');
    await expect.poll(() => opened(page)).toBe('a b');
    await expect(pick(page)).toHaveValue('b');
    await expect(pick(page)).toBeFocused();
    await page.locator('#scan-camera-stop').click();
    await expect(pick(page)).toBeHidden();
    await page.locator('#scan-camera-btn').click();
    await expect.poll(() => opened(page)).toBe('a b b');
  });

  test('CAM-21 a camera that does not open: the one before returns, in the list too', async ({ page }) => {
    await cameras(page, DESK, { refuse: ['b'] });
    await pick(page).selectOption('b');
    await expect(page.locator('#scan-status')).toHaveText(NOT_OPENED);
    await expect.poll(() => opened(page)).toBe('a a');
    await expect(pick(page)).toHaveValue('a');
  });

  test('CAM-22 plugging a camera in or out while scanning updates the list', async ({ page }) => {
    await cameras(page, DESK.slice(0, 1));
    await expect(page.locator('#scan-camera-stop')).toBeVisible();
    await expect(pick(page)).toBeHidden();
    await page.evaluate((all) => { window.__cams = all; navigator.mediaDevices.dispatchEvent(new Event('devicechange')); }, DESK);
    await expect(pick(page)).toBeVisible();
    await expect(pick(page)).toHaveValue('a');
    await page.evaluate(() => { window.__cams = window.__cams.slice(0, 1); navigator.mediaDevices.dispatchEvent(new Event('devicechange')); });
    await expect(pick(page)).toBeHidden();
  });
});

test.describe('CAM · one code counts once (UCM-SCAN-04)', () => {
  test('CAM-30 a code that stays in the picture is new only once, however long the page froze', async ({ page }) => {
    await page.goto(SCANNER);
    const got = await page.evaluate(async () => {
      const { createRepeatFilter } = await import('/js/reader/scan-list.js');
      const a = { format: 'Code128', text: 'A' };
      const b = { format: 'Code128', text: 'B' };
      const run = (frames) => { const f = createRepeatFilter(2000); return frames.map(([at, ...seen]) => f.fresh(seen, at).map((r) => r.text).join('')).join('|'); };
      return {
        freeze: run([[0, a], [150, a], [9000, a], [9150, a]]),
        blurred: run([[0, a], [150], [300], [450, a], [2600, a]]),
        away: run([[0, a], [150], [2000], [2300, a]]),
        other: run([[0, a], [150, b], [300, a]]),
        both: run([[0, a, b], [5000, a, b]])
      };
    });
    expect(got).toEqual({ freeze: 'A|||', blurred: 'A||||', away: 'A|||A', other: 'A|B|A', both: 'AB|' });
  });
});

test.describe('CAM · picture size (UCM-SCAN-03, UCM-SCAN-05)', () => {
  test('CAM-11 every start and every switch uses a new, muted, playing video; the old one lets go of the camera', async ({ page }) => {
    await cameras(page, PHONE);
    const look = () => page.evaluate(() => {
      const v = document.getElementById('scan-video');
      const old = window.__old;
      window.__old = v;
      return { fresh: v !== old, oldFree: !old || old.srcObject === null, one: document.querySelectorAll('#scan-camera-box video').length, muted: v.muted, inline: v.playsInline };
    });
    const good = { fresh: true, oldFree: true, one: 1, muted: true, inline: true };
    const playing = () => expect.poll(() => page.evaluate(() => { const v = document.getElementById('scan-video'); return !v.paused && v.videoWidth > 0; })).toBe(true);
    await playing();
    expect(await look()).toEqual(good);
    expect(await press(page, 2)).toBe('back front');
    await playing();
    expect(await look()).toEqual(good);
    await page.locator('#scan-camera-stop').click();
    await page.locator('#scan-camera-btn').click();
    await expect.poll(() => opened(page)).toBe('back front front');
    await playing();
    expect(await look()).toEqual(good);
  });

  test('CAM-12 on touch devices the box has the same size before and after the picture arrives', async ({ page }) => {
    await page.goto(SCANNER);
    const got = await page.evaluate(async () => {
      const video = document.getElementById('scan-video');
      document.getElementById('scan-camera-box').hidden = false;
      const size = () => `${video.clientWidth}x${video.clientHeight}`;
      const before = size();
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      const timer = setInterval(() => ctx.fillRect(0, 0, 1280, 720), 60);
      video.srcObject = canvas.captureStream(15);
      await video.play();
      const after = size();
      clearInterval(timer);
      return { touch: matchMedia('(hover: none) and (pointer: coarse)').matches, before, after, tall: video.clientHeight > video.clientWidth };
    });
    const { touch, before, after, tall } = got;
    // A computer's box follows the shape of its webcam, as before.
    expect({ steady: !touch || before === after, tall }).toEqual({ steady: true, tall: touch });
  });

  test('CAM-10 when the picture turns upright the video is laid out again and keeps playing', async ({ page }) => {
    await cameras(page, PHONE);
    await page.waitForTimeout(800); // past the one redraw that follows every start
    await page.evaluate(() => {
      window.__redraws = 0;
      const video = document.getElementById('scan-video');
      new MutationObserver((list) => { window.__redraws += list.length; }).observe(video, { attributes: true, attributeFilter: ['style'] });
      window.__canvas.width = 360;
      window.__canvas.height = 640;
    });
    await expect.poll(() => page.evaluate(() => document.getElementById('scan-video').videoHeight)).toBe(640);
    await expect.poll(() => page.evaluate(() => window.__redraws)).toBeGreaterThan(0);
    expect(await page.evaluate(() => { const v = document.getElementById('scan-video'); return { paused: v.paused, shown: v.clientHeight > 0 }; })).toEqual({ paused: false, shown: true });
  });
});
