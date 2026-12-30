/**
 * "Show size": measuring lines around a barcode preview, with the size it prints at 100% (UCM-SIZE-01).
 *
 * Three sizes: the bars, the bars with their numbers, and the whole image with its white space.
 * The lines are placed from the drawing itself: the first and last dark column, and the height most bars
 * share, so the longer guard bars of EAN, UPC and ISBN are left out. One module is `scale` pixels wide in
 * the preview and `moduleMm` wide in every download (print-size.js), which gives the millimetres.
 * QR codes have no set print size, so they get no lines.
 */
import { moduleMmOf } from './print-size.js?v=3.68';

const SVG = 'http://www.w3.org/2000/svg';
const LINE = '#d92335'; // seen on white, on the dark stage and on a black code
const FLAT = ['data-matrix', 'aztec', 'pdf417'];

/**
 * Box in canvas pixels: { left, right, top, bottom }, right and bottom exclusive. Null for an empty canvas.
 * `all`: everything of the colour `bar`, or with `not`, everything that is not that colour. Otherwise only the bars.
 */
export function inkBox(canvas, { all = false, not = false, bar = '#000000' } = {}) {
  const { width, height } = canvas;
  if (!width || !height) return null;
  const px = new Uint32Array(canvas.getContext('2d').getImageData(0, 0, width, height).data.buffer);
  const probe = document.createElement('canvas').getContext('2d');
  probe.fillStyle = bar;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  const ink = (x, y) => {
    const v = px[y * width + x]; // little endian: ABGR
    if ((v >>> 24) < 128) return false;
    const same = Math.abs((v & 255) - r) + Math.abs(((v >>> 8) & 255) - g) + Math.abs(((v >>> 16) & 255) - b) < 60;
    return same !== not;
  };

  if (all) {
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

const mm = (value) => value.toFixed(1);
const inch = (value) => (value / 25.4).toFixed(2);

/** @param {{stage: HTMLElement, button: HTMLButtonElement}} parts - `stage` holds the preview canvas and is positioned */
export function mountSizeMarks({ stage, button }) {
  if (!stage || !button) return { draw() {}, clear() {} };
  let on = false;
  let shown = null;
  const layer = document.createElementNS(SVG, 'svg');
  layer.setAttribute('class', 'size-marks');
  layer.setAttribute('aria-hidden', 'true');
  layer.setAttribute('pointer-events', 'none');
  const list = document.createElement('div');
  list.className = 'size-list';
  list.hidden = true;
  stage.after(list);

  const add = (name, attributes, text) => {
    const node = document.createElementNS(SVG, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (text) node.textContent = text;
    layer.append(node);
  };
  const line = (x1, y1, x2, y2, stroke, faint) => add('line', { x1, y1, x2, y2, stroke, 'stroke-width': faint ? 1 : 1.5, ...(faint ? { 'stroke-dasharray': '3 3' } : {}) });
  const words = (x, y, text, upright) => add('text', {
    x, y, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': 12, 'font-weight': 700, ...(upright ? { transform: `rotate(-90 ${x} ${y})` } : {}),
  }, text);
  /** A measuring line with end marks, and dashed lines from its ends to what it measures. */
  const across = (left, right, y, to, size, stroke, below) => {
    for (const x of [left, right]) {
      line(x, y, x, to, stroke, true);
      line(x, y - 5, x, y + 5, stroke);
    }
    line(left, y, right, y, stroke);
    words((left + right) / 2, below ? y + 18 : y - 9, `${mm(size)} mm`);
  };
  const down = (top, bottom, x, to, size, stroke, after) => {
    for (const y of [top, bottom]) {
      line(x, y, to, y, stroke, true);
      line(x - 5, y, x + 5, y, stroke);
    }
    line(x, top, x, bottom, stroke);
    words(after ? x + 18 : x - 9, (top + bottom) / 2, `${mm(size)} mm`, true);
  };

  function paint() {
    layer.replaceChildren();
    layer.remove();
    const visible = Boolean(on && shown);
    stage.classList.toggle('size-marks-on', visible);
    list.hidden = !visible;
    if (!visible) return;
    const { canvas, box, sizes } = shown;
    stage.append(layer);
    // Placed after the class has made room, because that can shrink the canvas.
    const k = canvas.clientWidth / canvas.width;
    const x0 = canvas.offsetLeft;
    const y0 = canvas.offsetTop;
    const x1 = x0 + canvas.clientWidth;
    const y1 = y0 + canvas.clientHeight;
    const [left, right, top, bottom] = [x0 + box.left * k, x0 + box.right * k, y0 + box.top * k, y0 + box.bottom * k];
    const [code] = sizes;
    const whole = sizes.at(-1);
    across(left, right, y0 - 9, top, code.wide, LINE);
    down(top, bottom, x0 - 9, left, code.tall, LINE);
    across(x0, x1, y1 + 9, y1, whole.wide, 'currentColor', true);
    down(y0, y1, x1 + 9, x1, whole.tall, 'currentColor', true);
  }

  /** The same sizes in words, under the preview. */
  function describe(sizes) {
    const title = document.createElement('p');
    title.textContent = 'Size when printed at 100%, width × height';
    const rows = document.createElement('dl');
    for (const { name, wide, tall } of sizes) {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const value = document.createElement('dd');
      const inches = document.createElement('span');
      term.textContent = name;
      value.textContent = `${mm(wide)} × ${mm(tall)} mm `;
      inches.textContent = `(${inch(wide)} × ${inch(tall)} in)`;
      value.append(inches);
      row.append(term, value);
      rows.append(row);
    }
    list.replaceChildren(title, rows);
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
    draw(canvas, generator, { scale, height, includetext, barcolor = '#000000', backgroundcolor }) {
      const hex = (colour) => `#${String(colour).replace('#', '')}`;
      const flat = FLAT.includes(generator.id);
      const box = inkBox(canvas, { all: flat, bar: hex(barcolor) });
      button.hidden = false;
      button.disabled = false;
      shown = null;
      if (box) {
        const perPixel = moduleMmOf(generator) / (Number(scale) || 3);
        const sizeOf = (name, b) => ({ name, wide: (b.right - b.left) * perPixel, tall: (b.bottom - b.top) * perPixel });
        const code = sizeOf(flat ? 'Code' : generator.id === 'itf-14' ? 'Black frame' : 'Bars', box);
        // The drawing is rounded to whole pixels; the bar height that was set is exact.
        if (!flat && Math.abs(code.tall - Number(height)) < 2.5 * perPixel) code.tall = Number(height);
        const sizes = [code];
        if (!flat && includetext !== false) {
          const clear = !backgroundcolor || backgroundcolor === 'transparent';
          // On a clear background everything drawn counts; no code is drawn in this odd colour.
          sizes.push(sizeOf(['code-128', 'code-39'].includes(generator.id) ? 'With the text' : 'With the numbers', inkBox(canvas, { all: true, not: true, bar: clear ? '#01fe02' : hex(backgroundcolor) })));
        }
        sizes.push(sizeOf('Whole image', { left: 0, top: 0, right: canvas.width, bottom: canvas.height }));
        shown = { canvas, box, sizes };
        describe(sizes);
      }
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
