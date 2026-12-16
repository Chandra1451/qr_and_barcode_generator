/**
 * CSV reader unit tests (UCM-BATCH-02, 2026-12-16)
 * Plan: projects/universalcodemaker/30_design/batch-02-csv-column-plan-2026-12-16.md
 *
 * Fixtures in tests/fixtures/csv/ are made up (no real shop data). The Shopify-shaped ones use the column
 * names in Shopify's Help Center (current: Title, URL handle, …, SKU, Barcodes) and the older names
 * (Handle, Variant SKU, Variant Barcode; unverified, supported as aliases only).
 */

import {
  parseDelimited, looksLikeHeader, columnCount, columnLabels, defaultColumnIndex, pickColumn,
  describeColumnCounts, checkCsvFile, CSV_FILE_MAX_BYTES, unclosedQuoteMessage
} from '../../js/export/csv-reader.js';
import { parseCsvOrLinesDetailed, BATCH_LIMIT } from '../../js/export/batch-exporter.js';

const fixture = async (name) => {
  const res = await fetch(new URL(`../fixtures/csv/${name}`, import.meta.url));
  if (!res.ok) throw new Error(`fixture ${name}: HTTP ${res.status}`);
  return res.text();
};

/** The reader before UCM-BATCH-02 (first column, line split), kept to prove plain lists read the same. */
function oldReader(rawText) {
  const entries = [];
  rawText.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    const val = line.includes(',') ? line.split(',')[0].trim().replace(/^["']|["']$/g, '') : line;
    if (val.length > 0) entries.push({ value: val, line: i + 1 });
  });
  return entries;
}

const pairs = (entries) => JSON.stringify(entries.map((e) => [e.value, e.line]));

export async function runCsvReaderTests(assert) {
  // 1. Quotes, doubled quotes, commas and line breaks inside quotes, CRLF, BOM, line numbers
  const shop = await fixture('shopify-current.csv');
  const parsed = parseDelimited(shop);
  assert.equal(parsed.error, null, 'Current Shopify-shaped export reads without error');
  assert.equal(parsed.delimiter, ',', 'Comma-separated');
  assert.equal(parsed.rows.length, 6, 'Header plus 5 product rows (the line break inside the description does not start a row)');
  assert.equal(parsed.rows[0].cells[0], 'Title', 'The byte order mark is dropped from the first column name');
  assert.equal(parsed.rows[1].cells[2], 'A mug, 350 ml. Says "hello" on the side.\r\nDishwasher safe.', 'Quoted cell keeps its comma, doubled quotes and line break');
  assert.equal(parsed.rows[1].cells[4], 'kitchen, mugs', 'Quoted cell with a comma stays one cell');
  assert.equal(JSON.stringify(parsed.rows.map((r) => r.line)), JSON.stringify([1, 2, 4, 5, 6, 7]), 'Each row keeps the source line it starts on');
  assert.equal(parsed.rows[1].cells[6], '0012345678905', 'Leading-zero barcode stays text');

  // 2. Header detection and default column per code type
  assert.isTrue(looksLikeHeader(parsed.rows[0].cells), 'Title/SKU/Barcodes first row is seen as column names');
  assert.isFalse(looksLikeHeader(['MUG-001', '0012345678905']), 'A data row is not seen as column names');
  assert.isTrue(looksLikeHeader(['  variant barcode ']), 'Names match without case and spaces');
  const head = parsed.rows[0].cells;
  assert.equal(defaultColumnIndex(head, 'code-128'), 5, 'Code 128 defaults to SKU');
  assert.equal(defaultColumnIndex(head, 'qr-code'), 5, 'QR Code defaults to SKU');
  assert.equal(defaultColumnIndex(head, 'ean-13'), 6, 'EAN-13 defaults to Barcodes');
  assert.equal(defaultColumnIndex(head, 'upc-a'), 6, 'UPC-A defaults to Barcodes');
  assert.equal(defaultColumnIndex(head, 'itf-14'), 6, 'ITF-14 defaults to Barcodes');
  assert.equal(defaultColumnIndex(head, 'isbn'), 6, 'ISBN defaults to Barcodes');
  assert.equal(defaultColumnIndex(['Name', 'Price'], 'ean-13'), 0, 'No known column: column 1 (old behaviour)');
  assert.equal(defaultColumnIndex([], 'code-128'), 0, 'No header row: column 1');

  // 3. One code per filled cell; empty cells and several barcodes in a cell are counted
  const sku = pickColumn(parsed.rows, { column: 5, hasHeader: true });
  assert.equal(pairs(sku.entries), JSON.stringify([['MUG-001-BLU', 2], ['MUG-001-RED', 4], ['TOTE-02', 6], ['TOTE-02-BLK', 7]]), 'SKU column: the four SKUs with their lines');
  assert.equal(sku.emptyCells, 1, 'The empty SKU cell (line 5) is counted, not made into a code');
  assert.equal(sku.multiCells, 0, 'SKU cells are never split at ";"');
  const bars = pickColumn(parsed.rows, { column: 6, hasHeader: true });
  assert.equal(pairs(bars.entries), JSON.stringify([['0012345678905', 2], ['0012345678912', 4], ['0012345678929', 5], ['0020000000015', 6]]), 'Barcodes column: first barcode of the ";" cell is used');
  assert.equal(bars.multiCells, 1, 'One cell had more than one barcode');
  assert.equal(bars.emptyCells, 1, 'One empty Barcodes cell');
  assert.equal(pickColumn([{ cells: ['A;B'], line: 1 }], { column: 0 }).entries[0].value, 'A;B', 'Without a barcode column name, ";" stays in the value');
  assert.equal(describeColumnCounts({ codes: 4, label: 'SKU', emptyCells: 1 }), '4 codes from column SKU. 1 row skipped: the SKU cell was empty.', 'Counts line for skipped cells');
  assert.equal(describeColumnCounts({ codes: 4, label: 'Barcodes', emptyCells: 2, multiCells: 5 }), '4 codes from column Barcodes. 2 rows skipped: the Barcodes cell was empty. 5 cells had more than one barcode; the first was used.', 'Counts line for several barcodes in a cell');
  assert.equal(describeColumnCounts({ codes: 1, label: 'Column 2' }), '1 code from column 2.', 'Unnamed column reads "column 2"');
  assert.equal(columnCount(parsed.rows), 9, 'Nine columns');
  assert.equal(columnLabels(parsed.rows, true)[6], 'Barcodes', 'Column names come from the header row');
  assert.equal(columnLabels(parsed.rows, false)[6], 'Column 7', 'Without a header row: Column N');

  // 4. Older export names
  const older = parseDelimited(await fixture('shopify-older.csv'));
  const oh = older.rows[0].cells;
  assert.isTrue(looksLikeHeader(oh), 'Handle / Variant SKU header is seen as column names');
  assert.equal(defaultColumnIndex(oh, 'code-39'), 4, 'Code 39 defaults to Variant SKU');
  assert.equal(defaultColumnIndex(oh, 'ean-13'), 5, 'EAN-13 defaults to Variant Barcode');
  assert.equal(pairs(pickColumn(older.rows, { column: 4, hasHeader: true }).entries), JSON.stringify([['CAP-10', 2], ['CAP-11', 3], ['SCARF-7', 4]]), 'Variant SKU values');
  assert.equal(older.rows[3].cells[2], 'Wool, "soft" scarf', 'Doubled quotes inside a quoted cell');

  // 5. Tab-separated paste from a spreadsheet
  const tabs = parseDelimited(await fixture('tab-paste.tsv'));
  assert.equal(tabs.delimiter, '\t', 'A tab in the first line means tab-separated');
  assert.equal(tabs.rows[3].cells[0], 'Pencil, HB', 'Commas stay inside tab-separated cells');
  assert.equal(pairs(pickColumn(tabs.rows, { column: 2, hasHeader: true }).entries), JSON.stringify([['2000000000107', 2], ['2000000000206', 3], ['2000000000404', 4]]), 'GTIN column of the pasted rows');

  // 6. Plain list: exactly as before
  const plain = await fixture('plain-list.txt');
  assert.equal(parseDelimited(plain).delimiter, null, 'No comma or tab: one value per line');
  assert.equal(pairs(parseCsvOrLinesDetailed(plain).entries), pairs(oldReader(plain)), 'Plain list gives the same values and lines as the old reader');
  assert.equal(parseCsvOrLinesDetailed(plain).entries[2].value, '"QUOTED-3"', 'Quotes in a plain list are kept, as before');
  const mixed = 'https://a.example/1\nhttps://b.example/2,Second\n\n"ITEM-0099",Retail Box,29.99';
  assert.equal(pairs(parseCsvOrLinesDetailed(mixed).entries), pairs(oldReader(mixed)), 'Simple comma lines still give column 1, as before');

  // 7. Broken input
  const broken = parseDelimited(await fixture('broken-unclosed.csv'));
  assert.equal(broken.error && broken.error.line, 3, 'Unclosed quote reports the line it starts on');
  assert.equal(broken.rows.length, 0, 'Nothing is read from a file with an unclosed quote');
  const viaBatch = parseCsvOrLinesDetailed(await fixture('broken-unclosed.csv'));
  assert.equal(viaBatch.entries.length, 0, 'The batch reader makes nothing either');
  assert.equal(viaBatch.error && viaBatch.error.line, 3, 'and passes the line on');
  assert.isTrue(unclosedQuoteMessage(3).includes('line 3'), 'The message names the line');
  const html = parseDelimited(await fixture('header-html.csv'));
  assert.isTrue(html.rows[0].cells[0].startsWith('<img'), 'An HTML header cell is read as plain text (shown with textContent only)');

  // 8. File checks: type and size
  assert.equal(checkCsvFile({ name: 'products.CSV', size: 10 }), null, '.csv accepted (any case)');
  assert.equal(checkCsvFile({ name: 'list.tsv', size: 10 }), null, '.tsv accepted');
  assert.equal(checkCsvFile({ name: 'list.txt', size: CSV_FILE_MAX_BYTES }), null, 'Exactly 5 MB accepted');
  assert.isTrue(Boolean(checkCsvFile({ name: 'list.csv', size: CSV_FILE_MAX_BYTES + 1 })), '5 MB + 1 byte refused');
  assert.isTrue(Boolean(checkCsvFile({ name: 'products.xlsx', size: 10 })), 'Excel workbook refused (save as CSV)');
  assert.isTrue(Boolean(checkCsvFile({ name: 'evil.csv.html', size: 10 })), 'Other endings refused');
  assert.equal(CSV_FILE_MAX_BYTES, 5 * 1024 * 1024, 'Limit is 5 MB');

  // 9. Limit still applies to the chosen column
  const many = ['SKU,Title', ...Array.from({ length: BATCH_LIMIT + 3 }, (_, i) => `S${i},T${i}`)].join('\n');
  const capped = parseCsvOrLinesDetailed(many, BATCH_LIMIT, { hasHeader: true, column: 0 });
  assert.equal(capped.entries.length, BATCH_LIMIT, `Keeps the first ${BATCH_LIMIT} values of the column`);
  assert.equal(capped.leftOut, 3, 'Counts the values left out');
  assert.equal(capped.entries[0].line, 2, 'First value is on line 2 (after the header)');
}
