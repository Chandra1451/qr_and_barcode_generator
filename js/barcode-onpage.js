// Shared on-page barcode tool (UCM-ONPAGE-02). Each <section data-bc-onpage data-generator="…"> on a page becomes
// a small generator that reuses the studio's format rules, check digits, renderer and exporters.
// Markup: tools/barcode-onpage-template.mjs. Behaviour matches the original EAN-13 tool (spec 18).
import { getGenerator } from './generators/registry.js?v=3.79';
import { engine } from './core/engine.js?v=3.79';
import { exportHighResPng, exportVectorSvg } from './export/image-exporter.js?v=3.79';
import { mountSizeMarks } from './core/size-marks.js?v=3.79';
import { mountIsbnPrice } from './core/isbn-price.js?v=3.79';
import { mountGs1Fields } from './core/gs1-fields.js?v=3.79';
import { mountScanCheck } from './reader/scan-check.js?v=3.79';

const DEFAULTS = Object.freeze({ scale: 3, height: 22.85, padding: 10, includetext: true, barcolor: '#000000', backgroundcolor: '#ffffff' });

function setup(section) {
  const generator = getGenerator(section.dataset.generator);
  if (!generator) return;
  const p = section.dataset.prefix;
  const name = section.dataset.name;
  const fullLength = Number(section.dataset.fullLength);
  const startHint = section.dataset.startHint;
  // ITF-14 has its own bar height (tools/barcode-onpage-template.mjs).
  const options = section.dataset.height ? { ...DEFAULTS, height: Number(section.dataset.height) } : DEFAULTS;
  // Text formats (PDF417, Data Matrix, Aztec): several lines, no check digit, "What's inside this code" shown.
  const isText = section.dataset.kind === 'text';
  // Code 128 and Code 39: one line of text. The text is printed under the bars, so there is no "What's inside this code".
  const isLine = section.dataset.kind === 'line';
  const insideBox = section.querySelector(`#${p}-inside-box`);
  const inside = section.querySelector(`#${p}-inside`);
  const el = (id) => section.querySelector(`#${p}-${id}`);
  const form = el('form');
  const input = el('number');
  const status = el('status');
  const preview = el('preview');
  const generateButton = el('generate');
  const exampleButton = el('example');
  const downloads = [...section.querySelectorAll('[data-bc-export]')];
  let revision = 0;
  let readyPayload = '';
  let isExample = false;
  // Check it scans (UCM-IDEAS-02 Release B): reads the preview canvas back; enabled with the downloads.
  const checkButton = el('check');
  const checkResult = el('check-result');
  const resetCheck = checkButton && checkResult
    ? mountScanCheck({
      button: checkButton,
      output: checkResult,
      getSubject: () => {
        const canvas = preview.querySelector('canvas');
        return readyPayload && canvas ? { source: canvas, generatorId: section.dataset.generator, payload: readyPayload } : null;
      }
    })
    : () => {};

  // GS1 Data Matrix page: four boxes make one text, and the text to print beside the code is shown.
  const gs1 = el('gs1-print') && mountGs1Fields({ gtin: input, expiry: el('expiry'), batch: el('batch'), serial: el('serial'), print: el('gs1-print'), printText: el('gs1-text'), copy: el('gs1-copy') }, () => changed());

  const sizeMarks = mountSizeMarks({ stage: preview, button: el('size') });

  const disableDownloads = () => {
    resetCheck();
    downloads.forEach((button) => { button.disabled = true; });
    if (checkButton) checkButton.disabled = true;
  };
  const clearPreview = (message = 'Your barcode will appear here.') => {
    const hint = document.createElement('p');
    hint.textContent = message;
    sizeMarks.clear();
    preview.replaceChildren(hint);
  };
  // The number as it will be printed: with the calculated last digit when one was left off.
  const fullNumber = (payload) => {
    if (generator.schema.completeNumber) return generator.schema.completeNumber(payload);
    const digits = payload.replace(/\s+/g, '');
    return generator.schema.computeChecksum && /^\d+$/.test(digits) && digits.length === fullLength - 1
      ? generator.schema.computeChecksum(digits)
      : payload;
  };

  function changed() {
    revision++;
    readyPayload = '';
    isExample = false;
    input.removeAttribute('aria-invalid');
    gs1?.clear();
    disableDownloads();
    clearPreview();
    if (insideBox) insideBox.hidden = true;
    status.textContent = input.value ? `${isText || isLine ? 'Text' : 'Number'} changed. Generate to check it and update the preview.` : startHint;
    generateButton.disabled = false;
    preview.removeAttribute('aria-busy');
  }

  // ISBN page: the price menu. Its code goes after the ISBN, as if it had been typed there.
  const priceChoice = el('price-choice');
  const priceInput = el('price');
  const price = priceChoice && mountIsbnPrice(
    { choice: priceChoice, price: priceInput, priceRow: el('price-row'), code: el('price-code'), codeRow: el('price-code-row'), note: el('price-note') },
    () => generator.schema.typedAddon(input.value),
    changed
  );

  async function generate() {
    const current = ++revision;
    readyPayload = '';
    disableDownloads();
    clearPreview();
    if (insideBox) insideBox.hidden = true;
    const typed = gs1?.read();
    if (typed?.error) {
      status.textContent = typed.error;
      return;
    }
    let payload = typed ? typed.text : input.value.trim();
    const validation = engine.validate(generator, payload);
    if (!validation.valid) {
      input.setAttribute('aria-invalid', 'true');
      status.textContent = isText || (isLine && !payload) ? 'Enter the text to encode.' : section.dataset.wrongCharacters || validation.error;
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    const addon = price?.read();
    if (addon && (addon.error || addon.missing)) {
      status.textContent = addon.error || 'Type the price on the cover, or choose "No price barcode".';
      priceInput.focus();
      return;
    }
    if (addon?.code && !generator.schema.typedAddon(payload)) payload = `${payload} ${addon.code}`;
    generateButton.disabled = true;
    preview.setAttribute('aria-busy', 'true');
    status.textContent = 'Generating your barcode…';
    try {
      // Detached canvas prevents a late render from displaying a superseded number.
      const canvas = document.createElement('canvas');
      await engine.render(generator, payload, options, { canvas });
      if (current !== revision) return;
      canvas.setAttribute('role', 'img');
      preview.replaceChildren(canvas);
      sizeMarks.draw(canvas, generator, options);
      readyPayload = payload;
      if (gs1) {
        canvas.setAttribute('aria-label', `${name} code: ${payload}`);
        gs1.show(payload);
        status.textContent = `${isExample ? 'Demonstration only. ' : ''}${typed.padded ? 'Zeros were put in front of the GTIN to make 14 digits. ' : ''}Ready to download.`;
      } else if (isText) {
        canvas.setAttribute('aria-label', `${name} code`);
        inside.textContent = payload;
        insideBox.hidden = false;
        status.textContent = `${isExample ? 'Demonstration only. ' : ''}Ready to download.`;
      } else if (isLine) {
        canvas.setAttribute('aria-label', `${name} barcode: ${payload}`);
        status.textContent = `${isExample ? 'Demonstration only. ' : ''}Ready to download.`;
      } else {
        const printed = fullNumber(payload);
        const calculated = printed !== payload;
        canvas.setAttribute('aria-label', `${name} barcode: ${printed}`);
        // ISBN without hyphens: the barcode is fine, but the "ISBN …" line above it needs the agency's hyphens,
        // which cannot be worked out reliably from the digits (owner option 1, 2026-12-01).
        const isbnNoHyphens = section.dataset.generator === 'isbn' && !generator.schema.hasIsbnLine(payload);
        status.textContent = `${isExample ? 'Demonstration only. ' : ''}${printed} — ${calculated ? 'last digit calculated' : 'check digit valid'}. Ready to download.${isbnNoHyphens ? ' To print the "ISBN …" line above the barcode, type the ISBN with the hyphens your ISBN agency gave you.' : ''}`;
      }
      downloads.forEach((button) => { button.disabled = false; });
      if (checkButton) checkButton.disabled = false;
    } catch (err) {
      if (current !== revision) return;
      clearPreview('Preview unavailable.');
      if (err?.tooLong) input.setAttribute('aria-invalid', 'true');
      status.textContent = err?.tooLong
        ? err.message
        : 'Could not generate the barcode. Check your connection and try Generate barcode again, or use the full studio below.';
    } finally {
      if (current === revision) {
        generateButton.disabled = false;
        preview.removeAttribute('aria-busy');
      }
    }
  }

  input.addEventListener('input', () => { price?.refresh(); changed(); });
  form.addEventListener('submit', (event) => { event.preventDefault(); void generate(); });
  exampleButton.addEventListener('click', () => {
    if (gs1) gs1.example();
    else input.value = section.dataset.example || generator.schema.defaultPayload;
    price?.refresh();
    changed();
    isExample = true;
    void generate();
  });
  downloads.forEach((button) => button.addEventListener('click', async () => {
    if (!readyPayload) return;
    const payload = readyPayload;
    const previousMessage = status.textContent;
    downloads.forEach((item) => { item.disabled = true; });
    const boxes = gs1 ? gs1.boxes : [input, priceChoice, priceInput].filter(Boolean);
    boxes.forEach((box) => { box.disabled = true; });
    generateButton.disabled = exampleButton.disabled = true;
    status.textContent = 'Preparing your download…';
    try {
      if (button.dataset.bcExport === 'svg') await exportVectorSvg({ generator, payload, options });
      else await exportHighResPng({ generator, payload, options, scaleFactor: button.dataset.bcExport === 'png4' ? 4 : 2 });
      status.textContent = previousMessage;
    } catch {
      status.textContent = 'Could not prepare the download. Try the download again or open the full studio below.';
    } finally {
      boxes.forEach((box) => { box.disabled = false; });
      generateButton.disabled = exampleButton.disabled = false;
      downloads.forEach((item) => { item.disabled = false; });
    }
  }));
  generateButton.disabled = exampleButton.disabled = false;
  el('startup').hidden = true;
}

document.querySelectorAll('[data-bc-onpage]').forEach(setup);
