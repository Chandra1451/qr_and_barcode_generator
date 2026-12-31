// Shared on-page QR tool (UCM-ONPAGE-02 group 2). Each <section data-qr-onpage data-wizard="…"> becomes a small
// QR maker that turns its fields into the code's text with the studio's own compile() (js/wizards/qr-wizards.js),
// so the page and the studio always make the same code. Markup: tools/qr-onpage-template.mjs.
// What is typed here stays in this browser: the code is made here and the fields are not saved (spec 25 checks both).
import { QR_WIZARDS, phoneProblem } from './wizards/qr-wizards.js?v=3.81';
import { engine } from './core/engine.js?v=3.81';
import { downloadBlob } from './export/image-exporter.js?v=3.81';
import { mountScanCheck } from './reader/scan-check.js?v=3.81';

const STYLE = Object.freeze({
  dotsType: 'square', dotsColor: '#000000', cornerType: 'square', cornerColor: '#000000',
  cornerDotType: 'square', cornerDotColor: '#000000', backgroundColor: '#ffffff',
  padding: 16, errorCorrectionLevel: 'M',
});

const numberProblem = (value, digits, message) => phoneProblem(value)
  || ((value || '').replace(/\D/g, '').length >= digits ? '' : message);
const dialProblem = (value) => numberProblem(value, 3, 'Enter the phone number, with the country code first.');
const EMAIL = /^[^\s@?&#%,;]+@[^\s@?&#%,;]+\.[^\s@?&#%,;]+$/;

const BASE58 = '[1-9A-HJ-NP-Za-km-z]';
const WALLETS = { // address shape, coin name, digits after the decimal point
  bitcoin: [new RegExp(`^([13]${BASE58}{25,34}|bc1[02-9ac-hj-np-z]{11,71}|BC1[02-9AC-HJ-NP-Z]{11,71})$`), 'Bitcoin', 8],
  ethereum: [/^0x[0-9a-f]{40}$/i, 'Ethereum', 18],
  solana: [new RegExp(`^${BASE58}{32,44}$`), 'Solana', 9],
};

const isCoord = (v, max) => /^-?\d{1,3}(\.\d+)?$/.test(v) && Math.abs(Number(v)) <= max;

/**
 * Returns a plain message for missing or wrong input, or '' when the fields can be made into a code.
 * [message, field ids] marks only those boxes as wrong; a message alone marks them all.
 */
const CHECKS = {
  location(d) {
    const lat = (d.latitude || '').trim();
    const lng = (d.longitude || '').trim();
    if (lat || lng) {
      if (!isCoord(lat, 90) || !isCoord(lng, 180)) return 'Latitude must be between -90 and 90 and longitude between -180 and 180, or leave both empty and enter a place.';
      return '';
    }
    return (d.query || '').trim() ? '' : 'Enter a place or address, or both latitude and longitude.';
  },
  wifi(d) {
    if (!(d.ssid || '').trim()) return 'Enter the network name.';
    if (d.encryption !== 'nopass' && !(d.password || '')) return 'Enter the password, or choose None (open network).';
    return '';
  },
  vcard(d) {
    const has = (id) => (d[id] || '').trim();
    if (!has('firstName') && !has('lastName')) return ['Enter a first or last name.', ['firstName', 'lastName']];
    if (!['phone', 'email', 'website', 'address'].some(has)) return ['Add a phone number, email, website or address.', ['phone', 'email']];
    if (has('phone') && has('phone').replace(/\D/g, '').length < 5) return ['Check the phone number. It looks too short.', ['phone']];
    if (has('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(has('email'))) return ['Check the email address. It should look like name@example.com.', ['email']];
    return '';
  },
  email(d) {
    const to = (d.email || '').trim();
    if (!to) return ['Enter the email address.', ['email']];
    return EMAIL.test(to) ? '' : ['Check the email address. It should be one address, like name@example.com.', ['email']];
  },
  sms(d) {
    const problem = dialProblem(d.phone);
    return problem ? [problem, ['phone']] : '';
  },
  phone(d) { return dialProblem(d.phone); },
  text(d) { return (d.text || '').trim() ? '' : 'Enter the text for the code.'; },
  google_review(d) {
    const v = (d.reviewUrl || '').trim();
    if (!v) return 'Enter your Google review link or Place ID.';
    if (/^ChIJ[\w-]{10,}$/.test(v)) return '';
    const host = v.match(/^(?:https?:\/\/)?([^\s/?#:@]+)\/\S+$/i)?.[1].toLowerCase() || '';
    return /^([\w-]+\.)*(google\.(com|[a-z]{2}|com?\.[a-z]{2})|g\.page|goo\.gl|g\.co)$/.test(host)
      ? '' : 'This doesn\'t look like a Google review link or a Place ID that starts with ChIJ.';
  },
  // Checks the kind of address, not whether it is yours: the note under the code asks people to compare it.
  crypto(d) {
    const v = (d.address || '').trim();
    if (!v) return ['Enter your public wallet address.', ['address']];
    if (/\s/.test(v) || /^(0x)?[0-9a-f]{64}$/i.test(v) || /^[5KL][1-9A-HJ-NP-Za-km-z]{50,51}$/.test(v) || /^[1-9A-HJ-NP-Za-km-z]{80,90}$/.test(v)) {
      return ['Enter only your public address. Never share a private key or recovery phrase.', ['address']];
    }
    const [pattern, coin, decimals] = WALLETS[d.currency] || [];
    if (!pattern?.test(v)) return [`This doesn't look like a ${coin} address. Copy it from your wallet's receive screen.`, ['address']];
    const amount = (d.amount || '').trim();
    if (amount && !(/^(\d+(\.\d+)?|\.\d+)$/.test(amount) && Number(amount) > 0)) return ['Enter the amount as a number, like 0.05, or leave it empty.', ['amount']];
    if ((amount.split('.')[1] || '').length > decimals) return [`Use at most ${decimals} digits after the decimal point.`, ['amount']];
    return '';
  },
  whatsapp(d) {
    const problem = numberProblem(d.phone, 8, 'Enter the phone number with country code (at least 8 digits).');
    return problem ? [problem, ['phone']] : '';
  },
};

function setup(section) {
  const wizard = QR_WIZARDS[section.dataset.wizard];
  const check = CHECKS[section.dataset.wizard];
  if (!wizard || !check) return;
  const p = section.dataset.prefix;
  const name = section.dataset.name;
  const el = (id) => section.querySelector(`#${p}-${id}`);
  const form = el('form');
  const status = el('status');
  const preview = el('preview');
  const insideBox = el('inside-box');
  const inside = el('inside');
  const generateButton = el('generate');
  const exampleButton = el('example');
  const inputs = [...section.querySelectorAll('[data-field]')];
  const downloads = [...section.querySelectorAll('[data-qr-export]')];
  let revision = 0;
  let ready = '';
  let isExample = false;

  const read = () => Object.fromEntries(inputs.map((i) => [i.dataset.field, i.type === 'checkbox' ? i.checked : i.value]));
  const setDownloads = (on) => { downloads.forEach((b) => { b.disabled = !on; }); };
  // Check it scans (UCM-IDEAS-02 Release B): reads the preview image back once it has loaded.
  const checkButton = el('check');
  const checkResult = el('check-result');
  const resetCheck = checkButton && checkResult
    ? mountScanCheck({
      button: checkButton,
      output: checkResult,
      getSubject: () => {
        const img = preview.querySelector('img');
        return ready && img?.complete && img.naturalWidth ? { source: img, generatorId: 'qr-code', payload: ready } : null;
      }
    })
    : () => {};
  const setCheck = (on) => {
    if (!on) resetCheck();
    if (checkButton) checkButton.disabled = !on;
  };
  const hint = (message = 'Your QR code will appear here.') => {
    const para = document.createElement('p');
    para.textContent = message;
    preview.replaceChildren(para);
  };
  const markInvalid = (on, only) => inputs.forEach((i) => { if (on && i.type !== 'checkbox' && (!only || only.includes(i.dataset.field))) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); });

  function changed() {
    revision++;
    ready = '';
    isExample = false;
    markInvalid(false);
    setDownloads(false);
    setCheck(false);
    hint();
    insideBox.hidden = true;
    status.textContent = 'Changed. Select Make QR code to update the preview.';
    generateButton.disabled = false;
    preview.removeAttribute('aria-busy');
  }

  async function make() {
    const current = ++revision;
    ready = '';
    setDownloads(false);
    setCheck(false);
    hint();
    insideBox.hidden = true;
    const data = read();
    const [problem, wrongFields] = [check(data)].flat(1);
    if (problem) {
      markInvalid(true, wrongFields);
      status.textContent = problem;
      return;
    }
    markInvalid(false);
    const text = wizard.compile(data);
    generateButton.disabled = true;
    preview.setAttribute('aria-busy', 'true');
    status.textContent = 'Making your QR code…';
    try {
      const blob = await engine.renderStyledQr(STYLE, { data: text, scale: 1, format: 'png' });
      if (current !== revision) return;
      const img = new Image();
      img.alt = `${name} QR code`;
      img.src = URL.createObjectURL(blob);
      img.addEventListener('load', () => URL.revokeObjectURL(img.src), { once: true });
      preview.replaceChildren(img);
      inside.textContent = text;
      insideBox.hidden = false;
      ready = text;
      status.textContent = `${isExample ? 'Demonstration only. ' : ''}Ready to download.`;
      setDownloads(true);
      setCheck(true);
    } catch (err) {
      if (current !== revision) return;
      hint('Preview unavailable.');
      status.textContent = err?.tooLong ? err.message : 'Could not make the QR code. Check your connection and try Make QR code again, or open the full studio.';
    } finally {
      if (current === revision) {
        generateButton.disabled = false;
        preview.removeAttribute('aria-busy');
      }
    }
  }

  inputs.forEach((i) => i.addEventListener(i.type === 'checkbox' || i.tagName === 'SELECT' ? 'change' : 'input', changed));
  form.addEventListener('submit', (event) => { event.preventDefault(); void make(); });
  exampleButton.addEventListener('click', () => {
    for (const i of inputs) {
      const def = wizard.fields.find((f) => f.id === i.dataset.field)?.default;
      if (i.type === 'checkbox') i.checked = Boolean(def);
      else i.value = def ?? '';
    }
    const more = el('more');
    if (more) more.open = true;
    changed();
    isExample = true;
    void make();
  });
  downloads.forEach((button) => button.addEventListener('click', async () => {
    if (!ready) return;
    const text = ready;
    const previous = status.textContent;
    setDownloads(false);
    status.textContent = 'Preparing your download…';
    try {
      const kind = button.dataset.qrExport;
      const file = `${section.dataset.wizard}-qr-code`;
      if (kind === 'svg') {
        const svg = await engine.renderStyledQr(STYLE, { data: text, format: 'svg' });
        downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `${file}.svg`);
      } else {
        const scale = kind === 'png4' ? 4 : 2;
        downloadBlob(await engine.renderStyledQr(STYLE, { data: text, scale, format: 'png' }), `${file}-${scale}x.png`);
      }
      status.textContent = previous;
    } catch {
      status.textContent = 'Could not prepare the download. Try again or open the full studio.';
    } finally {
      setDownloads(Boolean(ready));
    }
  }));
  generateButton.disabled = exampleButton.disabled = false;
  el('startup').hidden = true;
}

document.querySelectorAll('[data-qr-onpage]').forEach(setup);
