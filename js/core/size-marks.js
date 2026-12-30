/**
 * "Show size": measuring lines around a barcode preview, with the size it prints at 100% (UCM-SIZE-01).
 *
 * The lines are placed from the drawing itself: the first and last dark column, and the height most bars
 * share, so the longer guard bars of EAN, UPC and ISBN are left out. One module is `scale` pixels wide in
 * the preview and `moduleMm` wide in every download (print-size.js), which gives the millimetres.
 * QR codes have no set print size, so they get no lines.
 */
import { moduleMmOf } from './print-size.js?v=3.67';

const SVG = 'http://www.w3.org/2000/svg';
const LINE = '#d92335'; // seen on white, on the dark stage and on a black code
const FLAT = ['data-matrix', 'aztec', 'pdf417'];

/** Ink box in canvas pixels: { left, right, top, bottom }, right and bottom exclusive. Null for an empty canvas. */
export function inkBox(canvas, { flat = false, bar = '#000000' } = {}) {
  const { width, height } = canvas;
  if (!width || !height) return null;
  const px = new Uint32Array(canvas.getContext('2d').getImageData(0, 0, width, height).data.buffer);
  const probe = document.createElement('canvas').getContext('2d');
  probe.fillStyle = bar;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  const ink = (x, y) => {
    const v = px[y * width + x]; // little endian: ABGR
    return (v >>> 24) > 127 && Math.abs((v & 255) - r) + Math.abs(((v >>> 8) & 255) - g) + Math.abs(((v >>> 16) & 255) - b) < 60;
  };

  if (flat) {
    const box = { left: width, right: 0, top: height, bottom: 0 };
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (!ink(x, y)) continue;
        box.left = Math.min(box.left, x);
        box.right = Math.max(box.right, x + 1);
        box.top = Math.min(box.top, y);
        box.bottom = y + 1;
      }
    }
    return box.right ? box : null;
  }

  // Bars are the tallest part where every pixel row is the same; printed numbers change from row to row.
  let best = { from: 0, length: 0 };
  let from = 0;
  const hasInk = (y) => { for (let x = 0; x < width; x++) if (ink(x, y)) return true; return false; };
  const sameAsAbove = (y) => { for (let x = 0; x < width; x++) if (ink(x, y) !== ink(x, y - 1)) return false; return true; };
  for (let y = 1; y <= height; y++) {
    if (y < height && sameAsAbove(y)) continue;
    if (y - from > best.length && hasInk(from)) best = { from, length: y - from };
    from = y;
  }
  if (!best.length) return null;
  const row = best.from + (best.length >> 1);
  const spans = new Map();
  let left = -1;
  let right = 0;
  for (let x = 0; x < width; x++) {
    if (!ink(x, row)) continue;
    if (left < 0) left = x;
    right = x + 1;
    let top = row;
    let bottom = row + 1;
    while (top > 0 && ink(x, top - 1)) top--;
    while (bottom < height && ink(x, bottom)) bottom++;
    const key = `${top} ${bottom}`;
    spans.set(key, (spans.get(key) || 0) + 1);
  }
  const [top, bottom] = [...spans].sort((a, b) => b[1] - a[1])[0][0].split(' ').map(Number);
  return { left, right, top, bottom };
}

const mm = (value) => `${value.toFixed(1)} mm`;
const inch = (value) => `${(value / 25.4).toFixed(2)} in`;

/** @param {{stage: HTMLElement, button: HTMLButtonElement}} parts - `stage` holds the preview canvas and is positioned */
export function mountSizeMarks({ stage, button }) {
  if (!stage || !button) return { draw() {}, clear() {} };
  let on = false;
  let shown = null;
  const layer = document.createElementNS(SVG, 'svg');
  layer.setAttribute('class', 'size-marks');
  layer.setAttribute('aria-hidden', 'true');
  layer.setAttribute('pointer-events', 'none');
  const note = document.createElement('p');
  note.className = 'size-marks-note';

  const add = (name, attributes, text) => {
    const node = document.createElementNS(SVG, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (text) node.textContent = text;
    layer.append(node);
  };
  const line = (x1, y1, x2, y2, faint) => add('line', { x1, y1, x2, y2, stroke: LINE, 'stroke-width': faint ? 1 : 1.5, ...(faint ? { 'stroke-dasharray': '3 3' } : {}) });
  const words = (x, y, text) => add('text', { x, y, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': 12, 'font-weight': 700 }, text);

  function paint() {
    layer.replaceChildren();
    layer.remove();
    note.remove();
    stage.classList.toggle('size-marks-on', Boolean(on && shown));
    if (!on || !shown) return;
    const { canvas, box, wide, tall, words: caption } = shown;
    note.textContent = caption;
    stage.append(layer, note);
    // Placed after the class has made room, because that can shrink the canvas.
    const k = canvas.clientWidth / canvas.width;
    const x0 = canvas.offsetLeft;
    const y0 = canvas.offsetTop;
    const [left, right, top, bottom] = [x0 + box.left * k, x0 + box.right * k, y0 + box.top * k, y0 + box.bottom * k];
    const y = y0 - 9;
    const x = x0 - 9;
    line(left, y - 5, left, top, true);
    line(right, y - 5, right, top, true);
    line(x - 5, top, left, top, true);
    line(x - 5, bottom, left, bottom, true);
    line(left, y, right, y);
    line(x, top, x, bottom);
    for (const end of [left, right]) line(end, y - 5, end, y + 5);
    for (const end of [top, bottom]) line(x - 5, end, x + 5, end);
    words((left + right) / 2, y - 9, `${mm(wide)} (${inch(wide)})`);
    words(x - 33, (top + bottom) / 2 - 3, mm(tall));
    words(x - 33, (top + bottom) / 2 + 12, inch(tall));
  }

  new ResizeObserver(() => { if (on && shown) paint(); }).observe(stage);
  button.addEventListener('click', () => {
    on = !on;
    button.setAttribute('aria-pressed', String(on));
    button.classList.toggle('active', on);
    paint();
  });

  return {
    /** Measure the barcode that `canvas` shows now. */
    draw(canvas, generator, { scale, height, barcolor = '#000000' }) {
      const flat = FLAT.includes(generator.id);
      const box = inkBox(canvas, { flat, bar: `#${String(barcolor).replace('#', '')}` });
      button.hidden = false;
      button.disabled = false;
      if (!box) { shown = null; paint(); return; }
      const perPixel = moduleMmOf(generator) / (Number(scale) || 3);
      const wide = (box.right - box.left) * perPixel;
      const drawn = (box.bottom - box.top) * perPixel;
      // The drawing is rounded to whole pixels; the bar height that was set is exact.
      const tall = Math.abs(drawn - Number(height)) < 2.5 * perPixel && !flat ? Number(height) : drawn;
      const what = flat ? 'code' : generator.id === 'itf-14' ? 'black frame' : 'bars';
      shown = { canvas, box, wide, tall, words: `Size when printed at 100%. Measure the ${what}, not the white space.` };
      paint();
    },
    /** Nothing to measure: no preview yet, or a QR code (`hideButton`), which has no set size. */
    clear(hideButton = false) {
      shown = null;
      button.hidden = hideButton;
      button.disabled = true;
      paint();
    },
  };
}
