/**
 * "Use my last look" and "Start again" (UCM-UX-01, release B).
 *
 * The last colours and style are kept in this browser only, separately for QR codes and barcodes.
 * Nothing typed, no logo and no size is kept, and a saved look is never applied by itself: someone
 * could print in old colours without noticing. Like control-inputs.js, this only moves the real
 * controls and fires their normal events, so the studio's own handlers stay the single place that
 * changes a setting.
 */

const KEY = 'ucm_last_look';
// 2: the space around a QR code is counted in squares. Before, it was pixels, about 11 to a square; 10 was the start.
const VERSION = 2;
const squaresFromPixels = (px) => (px === '10' ? '4' : String(Math.round(Number(px) / 11)));
const SHARED = ['cornerRadius'];
const LOOKS = {
  qr: ['dotsType', 'dotsColor', 'backgroundColor', 'qrPadding', 'transparentBg', 'gradientEnabled', 'gradientColor1',
    'gradientColor2', 'gradientRotation', 'cornerType', 'cornerColor', 'cornerDotType', 'cornerDotColor', ...SHARED],
  barcode: ['barcodeColor', 'barcodeBgColor', 'barcodeTransparentBg', 'barcodeTextMatch', 'barcodeTextColor', ...SHARED],
};

const controlOf = (id) => document.getElementById(`ctrl-${id}`);
const valueOf = (el) => (el.type === 'checkbox' ? el.checked : el.value);
const startValueOf = (el) => {
  if (el.type === 'checkbox') return el.defaultChecked;
  if (el.tagName === 'SELECT') return ([...el.options].find((o) => o.defaultSelected) || el.options[0]).value;
  return el.defaultValue;
};
const lookOf = (kind, read) => Object.fromEntries(LOOKS[kind].map((id) => [id, controlOf(id)]).filter(([, el]) => el).map(([id, el]) => [id, read(el)]));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Only values the control itself could hold: storage can be edited by hand or come from an older version. */
function isUsable(el, value) {
  if (el.type === 'checkbox') return typeof value === 'boolean';
  if (typeof value !== 'string') return false;
  if (el.tagName === 'SELECT') return [...el.options].some((o) => o.value === value);
  if (el.type === 'color') return /^#[0-9a-f]{6}$/i.test(value);
  return value !== '' && Number(value) >= Number(el.min) && Number(value) <= Number(el.max);
}

function setLook(look) {
  for (const [id, value] of Object.entries(look)) {
    const el = controlOf(id);
    if (!el || valueOf(el) === value) continue;
    if (el.type === 'checkbox') el.checked = value;
    else el.value = value;
    el.dispatchEvent(new Event(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  }
}

function readStored() {
  const looks = {};
  try {
    const stored = JSON.parse(localStorage.getItem(KEY)) || {};
    if (stored.version !== VERSION && typeof stored.qr?.qrPadding === 'string') stored.qr.qrPadding = squaresFromPixels(stored.qr.qrPadding);
    for (const kind of Object.keys(LOOKS)) {
      const start = lookOf(kind, startValueOf);
      const kept = Object.entries(stored[kind] || {}).filter(([id, value]) => LOOKS[kind].includes(id) && controlOf(id) && isUsable(controlOf(id), value));
      const look = { ...start, ...Object.fromEntries(kept) };
      if (!same(look, start)) looks[kind] = look;
    }
  } catch { /* storage blocked or damaged: nothing to offer */ }
  return looks;
}

/**
 * @param {object} studio
 * @param {() => 'qr'|'barcode'} studio.kind - what is being made now
 * @param {() => object} studio.takeRest - copy of the settings a look does not hold (logo, error correction, sizes)
 * @param {(rest: object) => void} studio.putRest - put that copy back
 * @param {() => void} studio.resetRest - return those settings to the start, without touching typed text
 * @returns {{ refresh: () => void }} call refresh after another code type is chosen
 */
export function mountSavedLook({ kind, takeRest, putRest, resetRest }) {
  const useBtn = document.getElementById('btn-use-last-look');
  const startBtn = document.getElementById('btn-start-again');
  const note = document.getElementById('look-note');
  const noteText = document.getElementById('look-note-text');
  const undoBtn = document.getElementById('btn-undo-look');
  const deck = startBtn?.closest('.options-deck');
  if (!useBtn || !deck || !note || !noteText || !undoBtn) return { refresh() {} };

  const offered = readStored(); // from the last visit: changes made now do not replace it until the next one
  let before = null;
  let busy = false;
  let timer = 0;
  let changedKind = '';

  const refresh = () => {
    const look = offered[kind()];
    useBtn.hidden = !look || same(look, lookOf(kind(), valueOf));
  };
  const closeNote = () => {
    note.hidden = true;
    before = null;
  };
  const save = (changed) => {
    timer = 0;
    const look = lookOf(changed, valueOf);
    if (same(look, lookOf(changed, startValueOf))) return; // the starting look is not worth remembering
    try {
      localStorage.setItem(KEY, JSON.stringify({ version: VERSION, ...readStored(), [changed]: look }));
    } catch { /* storage blocked or full */ }
  };
  const change = (message, action) => {
    const now = { kind: kind(), look: lookOf(kind(), valueOf), rest: takeRest() };
    busy = true;
    action(now);
    busy = false;
    before = now;
    noteText.textContent = message;
    note.hidden = false;
    refresh();
  };

  useBtn.addEventListener('click', () => {
    change('Your last look is back.', () => setLook(offered[kind()]));
    startBtn.focus({ preventScroll: true }); // the pressed button is gone now
  });
  startBtn.addEventListener('click', () => {
    change('Back to the starting look. What you typed is still there.', (now) => {
      const start = lookOf(now.kind, startValueOf);
      if (!same(now.look, start)) offered[now.kind] = now.look;
      setLook(start);
      resetRest();
    });
  });
  undoBtn.addEventListener('click', () => {
    if (!before) return;
    busy = true;
    setLook(before.look);
    putRest(before.rest);
    busy = false;
    closeNote();
    refresh();
    startBtn.focus({ preventScroll: true });
  });

  const onChange = (e) => {
    if (busy || !e.target.id?.startsWith('ctrl-')) return;
    closeNote();
    refresh();
    clearTimeout(timer);
    changedKind = kind();
    timer = setTimeout(save, 600, changedKind);
  };
  deck.addEventListener('input', onChange);
  deck.addEventListener('change', onChange);
  window.addEventListener('pagehide', () => {
    if (!timer) return;
    clearTimeout(timer);
    save(changedKind);
  });

  return {
    refresh() {
      closeNote();
      refresh();
    },
  };
}
