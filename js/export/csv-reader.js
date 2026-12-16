/**
 * Reads the bulk list: plain lines, CSV files (for example a shop's product export) or columns pasted
 * from a spreadsheet (tab-separated), and picks the values of one column with their source line numbers.
 * Runs in the browser only; nothing is sent anywhere. Own code, no library (UCM-BATCH-02, 2026-12-16).
 */

/** Largest file the "Open CSV file" button reads. */
export const CSV_FILE_MAX_BYTES = 5 * 1024 * 1024;

/** File endings the "Open CSV file" button accepts. */
export const CSV_FILE_ENDINGS = ['.csv', '.tsv', '.txt'];

/** First-row names that mean "this row is column names" (matched without case). */
export const KNOWN_HEADER_NAMES = ['sku', 'barcodes', 'barcode', 'variant sku', 'variant barcode', 'gtin', 'ean', 'upc', 'handle', 'url handle', 'title'];

/** Column names that hold barcodes; a cell there may list several, separated by ";". */
const BARCODE_COLUMN_NAMES = ['barcodes', 'barcode', 'variant barcode', 'gtin', 'ean', 'upc'];
const SKU_COLUMN_NAMES = ['sku', 'variant sku'];

/** Formats with a retail number (check digit): the barcode column is the sensible default for them. */
export const RETAIL_FORMAT_IDS = ['ean-13', 'upc-a', 'isbn', 'itf-14'];

const norm = (s) => String(s ?? '').trim().toLowerCase();

/**
 * Splits text into rows of cells.
 * - Tab-separated if the first non-blank line has a tab; otherwise comma-separated if the text has a comma;
 *   otherwise each non-blank line is one value, exactly as before (delimiter null).
 * - Quoted cells may hold the delimiter, line breaks and "" for a quote. CRLF or LF; a UTF-8 BOM is dropped.
 * - Blank lines and rows whose cells are all blank are left out. Cells are trimmed.
 * - An unclosed quote stops the read: error.line says where it started.
 * @param {string} text
 * @returns {{ rows: { cells: string[], line: number }[], delimiter: ','|'\t'|null, error: null|{ line: number } }}
 */
export function parseDelimited(text) {
  if (typeof text !== 'string' || !text) return { rows: [], delimiter: null, error: null };
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const firstLine = src.split(/\r?\n/).find((l) => l.trim()) || '';
  const delimiter = firstLine.includes('\t') ? '\t' : (src.includes(',') ? ',' : null);

  if (!delimiter) {
    const rows = [];
    src.split(/\r?\n/).forEach((raw, i) => {
      const value = raw.trim();
      if (value) rows.push({ cells: [value], line: i + 1 });
    });
    return { rows, delimiter: null, error: null };
  }

  const rows = [];
  let cells = [];
  let cell = '';
  let quoted = false; // inside a quoted cell
  let line = 1; // current source line
  let rowLine = 1; // line the current row started on
  let quoteLine = 0; // line the open quote started on

  const endCell = () => { cells.push(cell.trim()); cell = ''; };
  const endRow = () => {
    endCell();
    if (cells.some((c) => c !== '')) rows.push({ cells, line: rowLine });
    cells = [];
  };

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
      } else {
        if (ch === '\n') line++;
        cell += ch;
      }
      continue;
    }
    if (ch === '"' && cell.trim() === '') { quoted = true; quoteLine = line; cell = ''; continue; }
    if (ch === delimiter) { endCell(); continue; }
    if (ch === '\r' && src[i + 1] === '\n') continue;
    if (ch === '\n') { endRow(); line++; rowLine = line; continue; }
    cell += ch;
  }
  if (quoted) return { rows: [], delimiter, error: { line: quoteLine } };
  endRow();
  return { rows, delimiter, error: null };
}

/** True when a cell of the first row is a known column name (SKU, Barcodes, Title …). */
export function looksLikeHeader(cells) {
  return Array.isArray(cells) && cells.some((c) => KNOWN_HEADER_NAMES.includes(norm(c)));
}

/** Most cells in any row (1 for a plain list). */
export function columnCount(rows) {
  return rows.reduce((n, r) => Math.max(n, r.cells.length), 0);
}

/** Names for the "Use column" list: the header cell, or "Column N" when there is no name. */
export function columnLabels(rows, hasHeader) {
  const names = hasHeader && rows.length ? rows[0].cells : [];
  return Array.from({ length: columnCount(rows) }, (_, i) => (names[i] ? names[i] : `Column ${i + 1}`));
}

/**
 * The column picked before the user chooses: a barcode column for retail formats, a SKU column for the
 * others, else column 1 (the old behaviour).
 * @param {string[]} headerCells names from the first row ([] when there is no header row)
 * @param {string} generatorId
 */
export function defaultColumnIndex(headerCells, generatorId) {
  const names = (headerCells || []).map(norm);
  const wanted = RETAIL_FORMAT_IDS.includes(generatorId) ? BARCODE_COLUMN_NAMES : SKU_COLUMN_NAMES;
  for (const w of wanted) {
    const i = names.indexOf(w);
    if (i >= 0) return i;
  }
  return 0;
}

/**
 * Values of one column with their source line numbers.
 * Empty cells are skipped and counted. In a barcode column (Barcodes, Barcode, Variant Barcode, GTIN, EAN, UPC)
 * a cell listing several barcodes ("a;b") gives its first one, and is counted (owner decision D2 = A).
 * @returns {{ entries: { value: string, line: number }[], leftOut: number, emptyCells: number, multiCells: number }}
 */
export function pickColumn(rows, { column = 0, hasHeader = false, limit = Infinity } = {}) {
  const data = hasHeader ? rows.slice(1) : rows;
  const name = hasHeader && rows.length ? norm(rows[0].cells[column]) : '';
  const splitsBarcodes = BARCODE_COLUMN_NAMES.includes(name);
  const entries = [];
  let emptyCells = 0;
  let multiCells = 0;
  for (const { cells, line } of data) {
    let value = (cells[column] ?? '').trim();
    if (splitsBarcodes && value.includes(';')) {
      const parts = value.split(';').map((p) => p.trim()).filter(Boolean);
      if (parts.length > 1) multiCells++;
      value = parts[0] || '';
    }
    if (!value) { emptyCells++; continue; }
    entries.push({ value, line });
  }
  return { entries: entries.slice(0, limit), leftOut: Math.max(0, entries.length - limit), emptyCells, multiCells };
}

/** The counts line under the box, e.g. "42 codes from column SKU. 6 rows skipped: the SKU cell was empty." */
export function describeColumnCounts({ codes, label, emptyCells = 0, multiCells = 0 }) {
  const unnamed = /^Column \d+$/.test(label); // no header name: say "column 2", not "column Column 2"
  const column = unnamed ? label.toLowerCase() : `column ${label}`;
  const cell = unnamed ? `cell in ${column}` : `${label} cell`;
  const parts = [`${codes} code${codes === 1 ? '' : 's'} from ${column}.`];
  if (emptyCells) parts.push(`${emptyCells} row${emptyCells === 1 ? '' : 's'} skipped: the ${cell} was empty.`);
  if (multiCells) parts.push(`${multiCells} cell${multiCells === 1 ? '' : 's'} had more than one barcode; the first was used.`);
  return parts.join(' ');
}

/** Plain message when a file can't be read here, or null when it can. */
export function checkCsvFile(file) {
  const name = String(file?.name || '').toLowerCase();
  if (!CSV_FILE_ENDINGS.some((e) => name.endsWith(e))) return 'Choose a .csv, .tsv or .txt file.';
  if (!(file.size <= CSV_FILE_MAX_BYTES)) return 'That file is larger than 5 MB. Save only the columns you need in a smaller file, or paste them into the box.';
  return null;
}

/** Message for a file or paste whose quote is never closed. */
export function unclosedQuoteMessage(line) {
  return `The quote that starts on line ${line} is never closed, so nothing can be read. Check that line in your file.`;
}
