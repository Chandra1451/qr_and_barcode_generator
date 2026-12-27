/**
 * "Scan several" list (UCM-IDEAS-02 Release C): codes read by the camera in a row, shown newest first,
 * with Copy all, Download CSV and Clear. Kept in memory only: nothing is stored or uploaded, and the
 * list is gone when the page closes. Scanned text is untrusted: it is written with textContent only.
 */

export const MAX_ROWS = 500;
// Same code again within this time is the same scan, not a new one (unless another code was read between).
export const REPEAT_MS = 2000;

/**
 * A spreadsheet runs a cell that starts with = + - @ (or a tab or carriage return) as a formula.
 * Such values get a leading apostrophe so they open as plain text (OWASP "CSV injection").
 */
export function csvCell(value) {
  let v = String(value);
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  return `"${v.replace(/"/g, '""')}"`;
}

/** Local date and time, YYYY-MM-DD HH:MM:SS. */
export function localTime(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())} ${p(date.getHours())}:${p(date.getMinutes())}:${p(date.getSeconds())}`;
}

/**
 * CSV with a header row; rows in the order they were scanned. CRLF line ends, as RFC 4180 and Excel expect.
 * A match column is added only when some rows were compared with an expected code (r.match is true or false).
 */
export function toCsv(rows) {
  const compared = rows.some((r) => typeof r.match === 'boolean');
  const lines = [['text', 'format', 'time', ...(compared ? ['match'] : [])].map(csvCell).join(',')];
  for (const r of rows) {
    const match = typeof r.match === 'boolean' ? (r.match ? 'yes' : 'no') : '';
    lines.push([r.text, r.format, localTime(r.at), ...(compared ? [match] : [])].map(csvCell).join(','));
  }
  return `${lines.join('\r\n')}\r\n`;
}

/**
 * Decides which codes in a camera frame are new. A code is new unless it is still in the picture, or left it
 * less than REPEAT_MS ago with no other code added since. Every frame must come through here, empty ones too:
 * time counts from the first frame without the code, so a frozen page does not count one code twice.
 */
export function createRepeatFilter(repeatMs = REPEAT_MS) {
  let recent = new Map(); // key -> null while in the picture, else the time of the first frame without it
  const key = (r) => `${r.format}\u0000${r.text}`;
  return {
    fresh(results, now) {
      const shown = new Set(results.map(key));
      for (const [k, left] of recent) if (left === null && !shown.has(k)) recent.set(k, now);
      const added = results.filter((r) => {
        const left = recent.get(key(r));
        return left === undefined || (left !== null && now - left > repeatMs);
      });
      // A different code was read: earlier codes may be added again.
      if (added.length) recent = new Map();
      for (const k of shown) recent.set(k, null);
      return added;
    },
    reset() { recent = new Map(); }
  };
}

/**
 * Wire the list markup. dom: { box, count, items, copy, csv, clear }. formatLabel(format) gives the
 * shown format name. Returns { add(results) -> number added, size(), show(), hideIfEmpty() }.
 */
export function createScanList(dom, formatLabel) {
  const rows = [];
  let clearArmed = null;

  const render = () => {
    dom.count.textContent = `${rows.length} scanned`;
    const empty = rows.length === 0;
    dom.copy.disabled = empty;
    dom.csv.disabled = empty;
    dom.clear.disabled = empty;
  };

  const rowElement = (row) => {
    const li = document.createElement('li');
    li.className = 'scan-list-row';
    const text = document.createElement('span');
    text.className = 'scan-list-text';
    text.textContent = row.text;
    const format = document.createElement('span');
    format.className = 'scan-list-format';
    format.textContent = row.format;
    li.append(text);
    if (typeof row.match === 'boolean') {
      const match = document.createElement('span');
      match.className = 'scan-list-match';
      match.dataset.match = String(row.match);
      match.textContent = row.match ? 'Match' : 'No match';
      li.append(match);
    }
    li.append(format);
    return li;
  };

  const disarmClear = () => {
    clearTimeout(clearArmed);
    clearArmed = null;
    dom.clear.textContent = 'Clear';
  };

  dom.copy.addEventListener('click', async () => {
    if (!rows.length) return;
    try {
      await navigator.clipboard.writeText(rows.map((r) => r.text).join('\n'));
      dom.copy.textContent = 'Copied';
    } catch {
      dom.copy.textContent = 'Could not copy: use Download CSV';
    }
    setTimeout(() => { dom.copy.textContent = 'Copy all'; }, 2000);
  });

  dom.csv.addEventListener('click', () => {
    if (!rows.length) return;
    // BOM so spreadsheet apps read the file as UTF-8.
    const blob = new Blob(['﻿', toCsv(rows)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scanned-codes-${localTime(new Date()).replace(/[-: ]/g, '').slice(0, 12)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  });

  // Clear asks for a second tap, so one stray tap does not lose a long list.
  dom.clear.addEventListener('click', () => {
    if (!rows.length) return;
    if (!clearArmed) {
      dom.clear.textContent = 'Tap again to clear';
      clearArmed = setTimeout(disarmClear, 3000);
      return;
    }
    disarmClear();
    rows.length = 0;
    dom.items.replaceChildren();
    render();
  });

  render();
  return {
    add(results) {
      let added = 0;
      for (const r of results) {
        if (rows.length >= MAX_ROWS) break;
        const row = { text: r.text, format: formatLabel(r.format), at: new Date(), match: r.match };
        rows.push(row);
        dom.items.prepend(rowElement(row));
        added += 1;
      }
      if (added) disarmClear();
      render();
      return added;
    },
    size: () => rows.length,
    full: () => rows.length >= MAX_ROWS,
    show() { dom.box.hidden = false; },
    hideIfEmpty() { if (!rows.length) dom.box.hidden = true; }
  };
}
