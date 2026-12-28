// Writes the "What changed" entries (tools/changes-data.mjs) into changes.html between marker comments.
// Run by the page generator; safe to run again.
import fs from 'node:fs';
import path from 'node:path';
import { changesListHtml, footerUpdatedHtml } from './changes-data.mjs';

export function syncChangesPage(siteRoot) {
  const file = path.join(siteRoot, 'changes.html');
  const raw = fs.readFileSync(file, 'utf8');
  const crlf = raw.includes('\r\n');
  const s = raw.replace(/\r\n/g, '\n');
  const re = /<!-- changes:list -->[\s\S]*?<!-- \/changes:list -->/;
  if ((s.match(new RegExp(re.source, 'g')) || []).length !== 1) throw new Error('changes.html: expected one changes:list block');
  const next = s.replace(re, () => `<!-- changes:list -->${changesListHtml()}\n      <!-- /changes:list -->`);
  const out = crlf ? next.replace(/\n/g, '\r\n') : next;
  if (out !== raw) { fs.writeFileSync(file, out); return true; }
  return false;
}

/** Writes the "Site last updated" date into the footer of the hand-written root pages. Generated pages get it from their template. */
export function syncFooterDate(siteRoot) {
  let updated = 0;
  for (const name of fs.readdirSync(siteRoot).filter((f) => f.endsWith('.html'))) {
    const file = path.join(siteRoot, name);
    const raw = fs.readFileSync(file, 'utf8');
    const line = /(Free, Client-Side Code Generator\.)(?: <a class="footer-updated"[^>]*>[^<]*<\/a>)?(<\/p>)/;
    if (!line.test(raw)) continue;
    const href = name === '404.html' ? '/changes.html' : 'changes.html';
    const out = raw.replace(line, (m, a, b) => a + footerUpdatedHtml(href) + b);
    if (out !== raw) { fs.writeFileSync(file, out); updated++; }
  }
  return updated;
}
