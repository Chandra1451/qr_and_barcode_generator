/**
 * Small preview for one-column screens (UCM-UX-01): while someone scrolls through the options, the
 * main preview is out of sight, so a bar under the site header shows a copy of the same drawing.
 *
 * The bar takes no room in the page (see .mini-preview in css/v2-studio.css), so showing it never
 * moves the controls. Pressing it goes back to the full preview.
 */
import { engine, setCanvasCssRadius } from './engine.js?v=3.81';

const HEIGHT = 64;
const MAX_WIDTH = 170;

export function mountMiniPreview({ stage, deck }) {
  const bar = document.getElementById('mini-preview');
  const button = document.getElementById('mini-preview-btn');
  const canvas = document.getElementById('mini-preview-canvas');
  const text = document.getElementById('mini-preview-text');
  if (!bar || !button || !canvas || !text || !stage || !deck) return { draw() {}, setProblem() {} };

  const oneColumn = window.matchMedia('(max-width: 1080px)');
  const deckTitle = deck.querySelector('.tactile-header') || deck;
  let source = null;
  let radius = 0;
  let label = '';
  let queued = false;
  let latest = 0;

  const paint = () => {
    if (!source?.width || !source.height || bar.hidden) return;
    const scale = Math.min(HEIGHT / source.height, MAX_WIDTH / source.width);
    const width = Math.max(1, Math.round(source.width * scale));
    const height = Math.max(1, Math.round(source.height * scale));
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    setCanvasCssRadius(canvas, radius * (canvas.width / source.width));
  };

  // Shown only when the full preview and the title of the options card have both gone under the header.
  const place = () => {
    queued = false;
    const top = parseFloat(getComputedStyle(bar).top) || 0;
    const show = oneColumn.matches
      && stage.getBoundingClientRect().bottom < top
      && deckTitle.getBoundingClientRect().bottom < top
      && deck.getBoundingClientRect().bottom > top + 2 * HEIGHT;
    if (show === !bar.hidden) return;
    bar.hidden = !show;
    if (show) paint();
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(place);
  };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  oneColumn.addEventListener('change', queue);

  button.addEventListener('click', () => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    stage.focus({ preventScroll: true });
    stage.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
  });

  return {
    /** Copy the drawing that the main preview now shows. */
    async draw(from, name, cornerRadius) {
      const turn = ++latest;
      await engine.qrDrawn(from);
      if (turn !== latest) return; // a newer drawing or an error came first
      source = from;
      radius = cornerRadius;
      label = name;
      text.textContent = label;
      bar.classList.remove('mini-preview-stale');
      paint();
      queue();
    },
    /** The last good code is still drawn: fade it here too, and say so. */
    setProblem() {
      latest++;
      text.textContent = 'Check what you typed';
      bar.classList.add('mini-preview-stale');
    },
  };
}
