/**
 * Exact values for the studio's sliders and colour pickers (UCM-CTRL-01).
 *
 * Each control `#ctrl-<id>` has a text box `#val-<id>`; sliders also have minus and plus buttons.
 * The box and the buttons only move the real control and fire its normal "input" event, so the
 * studio's own handlers stay the single place that changes a setting.
 */

const COLOR_HELP = 'That is not a colour code. Try #1e3a8a or rgb(30, 58, 138).';

/** Any solid CSS colour, or a hex code or "r, g, b" without its wrapping, as #rrggbb. Otherwise null. */
export function parseColorCode(text) {
  let code = String(text ?? '').trim().replace(/;$/, '');
  if (/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(code)) code = `#${code}`;
  else if (/^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/.test(code)) code = `rgb(${code})`;
  if (/^#[0-9a-f]{6}$/i.test(code)) return code.toLowerCase();
  if (!code || /var\(|currentcolor/i.test(code) || !CSS.supports('color', code)) return null;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = 'rgba(0, 0, 0, 0)'; // stays see-through if the browser cannot use the colour
  ctx.fillStyle = code;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  if (a !== 255) return null;
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
}

// Basic colours under each colour picker (UCM-COLOUR-01). Dark for the code and its numbers, light for the
// background, so any pair keeps the contrast scanners need. Checkout scanners use red light and see red as white,
// so none of the dark ones has much red in it (GS1: black, dark blue or dark green bars; no red ones).
const DARK_COLOURS = [['Black', '#0f1117'], ['Dark grey', '#1f2937'], ['Navy', '#003366'], ['Dark blue', '#1e3a8a'], ['Dark green', '#14532d'], ['Dark teal', '#134e4a']];
const LIGHT_COLOURS = [['White', '#ffffff'], ['Pale blue', '#f0f7ff'], ['Pale green', '#f0fdf4'], ['Pale pink', '#fef2f2'], ['Pale yellow', '#fefce8'], ['Light grey', '#f3f4f6']];

/** Mark the basic colour a picker is on. */
function markBasicColour(picker) {
  picker.closest('.color-picker-row')?.parentElement.querySelectorAll('.basic-colour')
    .forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.colour === picker.value.toLowerCase())));
}

/** Add the row of basic colours under every colour picker that has none yet. */
export function addBasicColours(root = document) {
  for (const picker of root.querySelectorAll('.color-picker-row input[type="color"]')) {
    const row = picker.closest('.color-picker-row');
    if (row.parentElement.querySelector('.basic-colours')) continue;
    const list = document.createElement('div');
    list.className = 'basic-colours';
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', `Basic colours: ${document.querySelector(`label[for="${picker.id}"]`)?.textContent || 'colour'}`);
    for (const [name, colour] of /background|bgcolor/i.test(picker.id) ? LIGHT_COLOURS : DARK_COLOURS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'basic-colour';
      btn.dataset.colour = colour;
      btn.style.backgroundColor = colour;
      btn.title = name;
      btn.setAttribute('aria-label', name);
      btn.addEventListener('click', () => apply(picker, colour));
      list.append(btn);
    }
    row.after(list);
    markBasicColour(picker);
  }
}

/** Show a control's value in its box, unless someone is typing there. */
export function showControlValue(id, text) {
  const box = document.getElementById(`val-${id}`);
  if (!box) return;
  box.dataset.shown = text;
  if (!('typing' in box.dataset)) {
    box.value = text;
    setColorError(box, '');
  }
  const control = controlOf(box);
  if (control?.type === 'color') markBasicColour(control);
  syncStepButtons();
}

/** Wire the minus and plus buttons, and dim the one at the end of its slider's range. Call it after drawing new sliders. */
export function syncStepButtons(root = document) {
  // aria-disabled, not disabled: a real one would drop keyboard focus at the end of the range.
  for (const btn of root.querySelectorAll('[data-step-for]')) {
    const slider = document.getElementById(`ctrl-${btn.dataset.stepFor}`);
    if (!slider) continue;
    btn.onclick = () => {
      if (btn.getAttribute('aria-disabled') !== 'true') stepSlider(slider, Number(btn.dataset.dir));
    };
    const atEnd = Number(btn.dataset.dir) < 0 ? Number(slider.value) <= Number(slider.min) : Number(slider.value) >= Number(slider.max);
    btn.setAttribute('aria-disabled', String(atEnd));
  }
}

/** Minus button, slider, plus button. `sliderHtml` is the range input itself. */
export function sliderRow(id, label, sliderHtml) {
  const button = (dir, word, path) => `<button type="button" class="slider-step-btn" data-step-for="${id}" data-dir="${dir}" aria-label="${word} ${label}"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg></button>`;
  return `<div class="slider-step-row">${button(-1, 'Decrease', 'M2 7h10')}${sliderHtml}${button(1, 'Increase', 'M2 7h10M7 2v10')}</div>`;
}

function setColorError(box, message) {
  const row = box.closest('.color-picker-row');
  if (!row) return;
  let note = document.getElementById(`err-${box.id}`);
  if (!note) {
    if (!message) return;
    note = document.createElement('p');
    note.id = `err-${box.id}`;
    note.className = 'control-warning';
    note.setAttribute('role', 'status');
    row.after(note);
    box.setAttribute('aria-describedby', note.id);
  }
  note.textContent = message;
  note.hidden = !message;
  box.toggleAttribute('aria-invalid', Boolean(message));
  if (message) box.setAttribute('aria-invalid', 'true');
}

const controlOf = (box) => document.getElementById(box.id.replace(/^val-/, 'ctrl-'));

function apply(control, value) {
  control.value = value;
  control.dispatchEvent(new Event('input', { bubbles: true }));
}

function stepSlider(slider, dir) {
  // Fine sliders (bar height moves 0.05 mm) would need dozens of presses: step those by 1.
  const step = Number(slider.dataset.nudge) || Math.max(Number(slider.step) || 1, 1);
  const next = Number((Number(slider.value) + dir * step).toFixed(2));
  apply(slider, Math.min(Math.max(next, Number(slider.min)), Number(slider.max)));
}

function restore(box) {
  delete box.dataset.typing;
  box.value = box.dataset.shown ?? box.defaultValue;
  setColorError(box, '');
}

function commit(box) {
  if (!('typing' in box.dataset)) return;
  const control = controlOf(box);
  const text = box.value.trim();
  if (control.type === 'color') {
    const code = parseColorCode(text);
    if (!code && text) {
      delete box.dataset.typing;
      setColorError(box, COLOR_HELP);
      return;
    }
    restore(box);
    if (code) apply(control, code);
    return;
  }
  const auto = document.querySelector(`[data-auto-for="${control.dataset.id}"]`);
  const number = text.replace(',', '.').match(/-?\d+(\.\d+)?/);
  restore(box);
  if (auto && /^auto\b/i.test(text)) auto.click();
  else if (number) apply(control, number[0]); // the slider itself keeps it in range and on a step
}

/** One set of listeners for every value box, including those drawn later. */
export function bindControlInputs(root = document) {
  syncStepButtons(root);
  addBasicColours(root);
  const isBox = (el) => el.classList?.contains('control-value-input');
  root.addEventListener('focusin', (e) => {
    if (isBox(e.target)) e.target.select();
  });
  root.addEventListener('input', (e) => {
    const box = e.target;
    if (!isBox(box)) return;
    box.dataset.typing = '';
    setColorError(box, '');
    // A complete code (typed or pasted) shows at once; anything shorter waits until the box is left.
    const control = controlOf(box);
    if (control.type === 'color' && /^(#?[0-9a-f]{6}|(rgb|hsl)\(.+\))$/i.test(box.value.trim())) {
      const code = parseColorCode(box.value);
      if (code) apply(control, code);
    }
  });
  root.addEventListener('focusout', (e) => {
    if (isBox(e.target)) commit(e.target);
  });
  root.addEventListener('keydown', (e) => {
    const box = e.target;
    if (!isBox(box)) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      commit(box);
      if (!box.hasAttribute('aria-invalid')) box.select();
    } else if (e.key === 'Escape' && 'typing' in box.dataset) {
      restore(box);
    } else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && controlOf(box).type === 'range') {
      e.preventDefault();
      commit(box);
      stepSlider(controlOf(box), e.key === 'ArrowUp' ? 1 : -1);
    }
  });
}
