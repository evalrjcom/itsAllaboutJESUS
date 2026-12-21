#!/usr/bin/env node
/* tools/bump.js - one-command release bump. Usage: node tools/bump.js 1.0.2
 * Renames the versioned files and rewrites the old version in every in-file
 * reference (headers, VERSION vars, SW cache list, manifest, README, index.html),
 * then prepends a CHANGELOG stub. Run tools/check.js afterwards (it is invoked here). */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = path.join(__dirname, '..');
const next = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(next || '')) { console.error('usage: node tools/bump.js X.Y.Z'); process.exit(2); }
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const old = (sw.match(/var VERSION = '([\d.]+)'/) || [])[1];
if (!old) { console.error('cannot find current VERSION in sw.js'); process.exit(1); }
if (old === next) { console.error('already at ' + next); process.exit(1); }
const esc = s => s.replace(/\./g, '\\.');
// 1. rename versioned files (git mv keeps history; falls back to fs.rename outside git)
fs.readdirSync(root).filter(f => f.includes('_v' + old + '.')).forEach(f => {
  const to = f.replace('_v' + old + '.', '_v' + next + '.');
  try { cp.execFileSync('git', ['mv', f, to], { cwd: root, stdio: 'ignore' }); } catch (e) { fs.renameSync(path.join(root, f), path.join(root, to)); }
});
// 2. rewrite references (CHANGELOG is history, so it is never rewritten)
['index.html', 'sw.js', 'manifest.webmanifest', 'README.md', 'content_v' + next + '.js', 'app_v' + next + '.js', 'styles_v' + next + '.css'].forEach(f => {
  const p = path.join(root, f); let s = fs.readFileSync(p, 'utf8');
  // Provenance markers ("NEW v1.0.1", "CHANGED v1.0.1", "FIX v1.0.1") record when a change was made and must NOT be rewritten.
  fs.writeFileSync(p, s.replace(new RegExp('(?<!(?:NEW|CHANGED|FIX) v)' + esc(old), 'g'), next));
});
// 3. changelog stub
const cl = path.join(root, 'CHANGELOG.md');
fs.writeFileSync(cl, fs.readFileSync(cl, 'utf8').replace('# Changelog\n', '# Changelog\n\n## ' + next + '\n- TODO: describe changes\n'));
console.log(old + ' -> ' + next);
cp.execFileSync('node', [path.join(__dirname, 'check.js')], { stdio: 'inherit' });
