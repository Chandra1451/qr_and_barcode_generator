#!/usr/bin/env node
/**
 * Join an entry script and every file it imports into one file in js/bundles/ (UCM-LOAD-02):
 *   js/barcode-onpage.js -> js/bundles/barcode-onpage.js (the five barcode pages)
 *   js/v2-studio.js      -> js/bundles/studio.js         (the homepage)
 *
 * Why: these pages asked for 24 and 29 script files at once, and the host can refuse some of them
 * ("too many requests"). With one combined file they ask for 5 and 4. The source files stay the only ones
 * anyone edits; the other pages keep loading them.
 *
 * Usage (from the project root, after npm ci --ignore-scripts):
 *   node tools/build-bundles.mjs
 *
 * Order for every change under js/: edit the source, tools/bump-js-version.mjs, this script, raise
 * BARCODE_ONPAGE_VERSION in tools/barcode-onpage-template.mjs, tools/generate-seo-pages.js, tests.
 * js/bundles/studio.js has no version of its own: index.html loads it with the shared ?v= that bump-js-version.mjs sets.
 *
 * The folder must sit exactly one level below js/: js/reader/decoder.js finds its library relative to its own
 * address. It is not called "dist" because .gitignore skips that name.
 *
 * The stamp at the top lists each source file with its SHA-256 (of the text with LF line endings) and the
 * SHA-256 of the combined code below it. STATIC-BUNDLE-01 recalculates them without needing esbuild.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLES = [
  { entry: 'js/barcode-onpage.js', out: 'js/bundles/barcode-onpage.js' },
  { entry: 'js/v2-studio.js', out: 'js/bundles/studio.js' },
];

const readLf = (file) => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const sha256 = (text) => crypto.createHash('sha256').update(text, 'utf8').digest('hex');

// Resolves imports without their ?v= and hands esbuild LF text, so Windows and Linux checkouts give the same file.
const plainSources = {
  name: 'plain-sources',
  setup(b) {
    b.onResolve({ filter: /^\.{1,2}\// }, (args) => ({ path: path.resolve(args.resolveDir, args.path.split('?')[0]) }));
    b.onLoad({ filter: /\.js$/ }, (args) => ({ contents: readLf(args.path), loader: 'js', resolveDir: path.dirname(args.path) }));
  },
};

for (const { entry, out } of BUNDLES) {
  const result = await build({
    absWorkingDir: ROOT,
    entryPoints: [path.join(ROOT, entry)],
    bundle: true,
    write: false,
    metafile: true,
    format: 'esm',
    target: 'es2022',
    charset: 'utf8',
    minify: false,
    logLevel: 'warning',
    plugins: [plainSources],
  });
  const sources = Object.keys(result.metafile.inputs).map((f) => f.replace(/\\/g, '/')).sort();
  const outside = sources.filter((f) => !f.startsWith('js/') || f.startsWith('js/vendor/') || !fs.existsSync(path.join(ROOT, f)));
  if (outside.length) throw new Error(`unexpected source files: ${outside.join(', ')}`);
  const code = result.outputFiles[0].text.replace(/\r\n/g, '\n');
  const stamp = [
    '// COMBINED FILE: do not edit. Built by tools/build-bundles.mjs; edit the source files below and build again.',
    `// entry ${entry}`,
    ...sources.map((f) => `// source ${f} ${sha256(readLf(path.join(ROOT, f)))}`),
    `// code ${sha256(code)}`,
  ].join('\n');
  fs.mkdirSync(path.dirname(path.join(ROOT, out)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, out), `${stamp}\n${code}`);
  console.log(`${out}: ${sources.length} source files, ${(Buffer.byteLength(code) / 1024).toFixed(1)} KB`);
}
