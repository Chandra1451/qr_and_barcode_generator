#!/usr/bin/env node
// Do the tests still fit this update? Run before the full test run (UCM-TEST-02, 2027-01-01).
//
// Most failed full runs were outdated tests, not a broken site: a test that runs on every page met a page it did not
// expect, a test looked for a value the update had changed, or a new test file was left out of the phone list.
// This compares the branch with main and runs the tests most likely to be affected, in minutes.
// It does not replace the full run: it cannot know about every indirect effect.
//
//   npm run test:precheck              everything below (before every push)
//   npm run gate                       the same, then the full run and its summary, only if this passes
//   npm run test:precheck -- --quick   without the affected specs (GitHub runs this before the twelve parts)
//   npm run test:precheck -- --list    only says what it would run
// Other options: --base <commit> (default: where the branch left origin/main), --repo <folder>.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const QUICK = args.includes('--quick');
const ROOT = path.resolve(option('--repo') || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const E2E = path.join(ROOT, 'tests/e2e');
const git = (...a) => execFileSync('git', ['-C', ROOT, ...a], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');

// ---- What changed -------------------------------------------------------------------------------------------------
const base = option('--base') || git('merge-base', 'origin/main', 'HEAD').trim();
const changed = git('diff', '--name-status', '--no-renames', base).trim().split('\n').filter(Boolean).map((l) => l.split('\t'));
for (const file of git('ls-files', '--others', '--exclude-standard').trim().split('\n').filter(Boolean)) changed.push(['A', file]);
const files = (status, pattern) => changed.filter(([s, f]) => status.includes(s) && pattern.test(f)).map(([, f]) => f);

const PAGE = /^(pages\/)?[\w-]+\.html$/;
/** A file without what every release changes: version numbers, the menu, the footer. */
const ownText = (html) => html.replace(/\r/g, '').replace(/\?v=[\w.]+/g, '').replace(/<dialog id="site-nav"[\s\S]*?<\/dialog>/g, '').replace(/<footer[\s\S]*?<\/footer>/g, '');
const newPages = files('A', PAGE);
const reallyChanged = (f) => ownText(read(f)) !== ownText(git('show', `${base}:${f}`));
const changedPages = files('M', PAGE).filter(reallyChanged);

// ---- Which tests that touches -------------------------------------------------------------------------------------
const specs = fs.readdirSync(path.join(E2E, 'specs')).filter((f) => f.endsWith('.spec.mjs'));
const specText = Object.fromEntries(specs.map((f) => [f, read(`tests/e2e/specs/${f}`)]));
const why = new Map(); // spec file -> reasons
const pick = (spec, reason) => why.set(spec, [...(why.get(spec) || []), reason]);

const newSpecs = files('A', /^tests\/e2e\/specs\/.+\.spec\.mjs$/).map((f) => path.basename(f));
for (const f of files('AM', /^tests\/e2e\/specs\/.+\.spec\.mjs$/)) pick(path.basename(f), 'this test file changed');

// Quoted words on added and removed lines of the site's own code: ids, settings, colours, messages.
const code = git('diff', '-U0', '--no-renames', base, '--', 'js', 'index.html', 'barcode-scanner.html', ':!js/dist', ':!js/vendor', ':!*.bundle.js');
const words = { '+': new Set(), '-': new Set() };
for (const line of code.split('\n')) {
  if (!/^[+-](?![+-])/.test(line)) continue;
  for (const m of line.matchAll(/(["'`])([^"'`\n]{4,80})\1/g)) if (!/^[./]|\?v=|\$\{|^\W|\W\W\W/.test(m[2]) || /^#[\da-f]{6}$/i.test(m[2])) words[line[0]].add(m[2]);
}
for (const word of new Set([...words['+'], ...words['-']])) {
  if (/^(aria-[\w-]+|role|stylesheet|span|button|textarea|description|acceptedAnswer|Answer)$/.test(word)) continue; // plain HTML words
  const users = specs.filter((f) => specText[f].includes(word));
  // A word that most specs use says nothing about which ones the update touches.
  if (users.length <= 4) for (const f of users) pick(f, `uses "${word}"`);
}
// Tests that go through every code type carry its id in their name, so only the changed types need running.
const newTypes = files('A', /^js\/generators\/.+\.js$/);
const types = [...newTypes, ...files('M', /^js\/generators\/.+\.js$/).filter(reallyChanged)].map((f) => (read(f).match(/^ {2}id: ?['"]([\w-]+)['"]/m) || [])[1]).filter(Boolean);
const loops = newTypes.length || files('M', /^js\/generators\/registry\.js$/).filter(reallyChanged).length;
if (loops) for (const f of specs) if (/\b(GENERATORS|BARCODE_GENERATORS|LINEAR_1D|SQUARE_2D)\b/.test(specText[f]) || /'pdf417'/.test(specText[f])) pick(f, 'goes through every code type');
// Almost every test visits the homepage, so its name says nothing; its own test file does.
for (const page of changedPages.filter((p) => !['index.html', 'changes.html'].includes(p))) for (const f of specs) if (new RegExp(`\\b${path.basename(page, '.html')}\\b(?!-)`).test(specText[f])) pick(f, `names ${page}`);
if (changedPages.includes('index.html')) pick('28-homepage-order.spec.mjs', 'homepage text changed');
why.delete('00-static.spec.mjs'); // always runs, below
why.delete('12-visual.spec.mjs'); // pictures: a separate run

// ---- Mistakes that can be seen without a browser --------------------------------------------------------------------
const mistakes = [];
const phoneList = (read('tests/e2e/playwright.config.mjs').match(/name: 'phone',[\s\S]*?testMatch: \[([\s\S]*?)\]/) || [])[1] || '';
for (const f of newSpecs) {
  if (!phoneList.includes(f.replace('.spec.mjs', '')) && !/^\/\/ Not on phones: \S/m.test(specText[f])) {
    mistakes.push(`${f} is not in the phone list in playwright.config.mjs. Add it, or write "// Not on phones: <reason>" in the file.`);
  }
}
// A value the update took out of the site, while a test still looks for it.
const site = git('ls-files', 'js', 'index.html', 'pages', 'tools').split('\n').filter((f) => /\.(m?js|html)$/.test(f) && !/dist|vendor|bundle/.test(f) && fs.existsSync(path.join(ROOT, f))).map(read).join('\n');
const gone = [...words['-']].filter((w) => w.length > 5 && !site.includes(w));
const lookAt = gone.flatMap((w) => specs.flatMap((f) => specText[f].split('\n').flatMap((l, i) => (l.includes(w) ? [`specs/${f}:${i + 1} still uses "${w}", which this update removed from the site`] : []))));

console.log(`TEST PRECHECK against ${base.slice(0, 7)}`);
console.log(`New pages: ${newPages.join(', ') || 'none'}`);
console.log(`Pages with changed text: ${changedPages.join(', ') || 'none'}`);
console.log(`Changed code types: ${types.join(', ') || 'none'}`);
console.log(`Affected test files: ${why.size || 'none'}`);
for (const [f, reasons] of [...why].sort()) console.log(`  ${f}: ${[...new Set(reasons)].slice(0, 3).join('; ')}${reasons.length > 3 ? '; …' : ''}`);
for (const l of lookAt) console.log(`LOOK: ${l}`);
for (const m of mistakes) console.log(`FIX: ${m}`);
if (args.includes('--list')) process.exit(mistakes.length ? 1 : 0);

// ---- Run ------------------------------------------------------------------------------------------------------------
const run = (name, command) => new Promise((done) => {
  const started = Date.now(); let out = '';
  const child = spawn(command, { cwd: E2E, shell: true, env: { ...process.env, FORCE_COLOR: '0' } });
  child.stdout.on('data', (d) => { out += d; }); child.stderr.on('data', (d) => { out += d; });
  child.on('close', (exit) => {
    console.log(`${exit ? 'FAIL' : 'ok  '} ${name} (${Math.round((Date.now() - started) / 1000)} s)`);
    if (exit) console.log(out.split('\n').filter((l) => !/^\s+(ok|-)\s+\d+ |\bwarning\b/.test(l)).join('\n').slice(0, 12000));
    done(exit ? name : null);
  });
});
const playwright = (what) => `npx playwright test ${what} --trace off --reporter=list`;
// Only one browser run at a time: timing tests fail when two share the computer. The first three open no browser.
const failed = await Promise.all([
  run('test list is up to date', 'npm run -s test:integrity'),
  run('test code', 'npm run -s test:lint -- --quiet'),
  run('file checks', playwright('--project=static')),
]);
// A test that visits all pages in one go says "every page" or "no page" in its name.
const named = [...newPages.map((p) => p.replace(/\./g, '[.]')), ...(newPages.length ? ['every page', 'no page '] : []), ...(QUICK || loops ? [] : types.map((id) => `(^|[ =/])${id}[: ]`))];
if (named.length) {
  const names = named.join('|');
  failed.push(await run('tests that run once per page or code type, on the new or changed ones', playwright(`--project=desktop --project=phone --grep "${names}"`)));
}
if (!QUICK && why.size) {
  const list = [...why.keys()].map((f) => `specs/${f}`).join(' ');
  failed.push(await run('affected test files', playwright(`--project=desktop --project=phone ${list}`)));
}
const bad = [...failed.filter(Boolean), ...mistakes];
console.log(bad.length ? `PRECHECK: FAIL. Fix the test or the site first; do not push or start the full run.` : 'PRECHECK: PASS. The full run can start.');
if (bad.length || !args.includes('--full')) process.exit(bad.length ? 1 : 0);

const live = (script) => new Promise((done) => { spawn(`npm run -s ${script}`, { cwd: E2E, shell: true, stdio: 'inherit' }).on('close', done); });
const full = await live('test:ci');
const summary = await live('test:summary');
process.exit(full || summary ? 1 : 0);
