#!/usr/bin/env node
/* tools/check.js - release gate. Usage: node tools/check.js
 * Verifies: every versioned filename exists, every version string matches,
 * SW precache list resolves, JS parses, content data is well-formed,
 * and no innerHTML / inline handlers / inline style attributes slipped in. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const errs = [];
const ver = (read('sw.js').match(/var VERSION = '([\d.]+)'/) || [])[1];
if (!ver) errs.push('sw.js: VERSION not found');
const files = ['styles_v', 'content_v', 'app_v'].map((p, i) => p + ver + ['.css', '.js', '.js'][i]);
files.forEach(f => { if (!fs.existsSync(path.join(root, f))) errs.push('missing ' + f); });
const html = read('index.html');
files.forEach(f => { if (!html.includes(f)) errs.push('index.html does not reference ' + f); });
if (!html.includes('v' + ver)) errs.push('index.html version comment stale');
['manifest.webmanifest', 'README.md', 'CHANGELOG.md'].forEach(f => { if (!read(f).includes(ver)) errs.push(f + ' lacks version ' + ver); });
files.filter(f => f.endsWith('.js')).forEach(f => { if (!read(f).includes(ver)) errs.push(f + ' lacks version ' + ver); });
if (!read('styles_v' + ver + '.css').includes(ver)) errs.push('css header stale');
// stale versioned names anywhere
fs.readdirSync(root).filter(f => /_v\d+\.\d+\.\d+\./.test(f) && !f.includes('_v' + ver + '.')).forEach(f => errs.push('stale file ' + f));
// precache list
const shell = JSON.parse(read('sw.js').match(/var SHELL = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"'));
['LICENSE-Fraunces-OFL.txt', 'LICENSE-Figtree-OFL.txt', 'LICENSE-GentiumPlus-OFL.txt'].forEach(f => { if (!fs.existsSync(path.join(root, 'fonts', f))) errs.push('missing fonts/' + f); }); // v1.2.0: OFL licences must ship with the fonts
(read('styles_v' + ver + '.css').match(/url\("([^"]+)"\)/g) || []).forEach(u => { const f = u.slice(5, -2); if (f.indexOf('data:') !== 0 && !fs.existsSync(path.join(root, f))) errs.push('CSS font missing ' + f); });
shell.forEach(f => { if (f !== './' && !fs.existsSync(path.join(root, f))) errs.push('SW precache missing ' + f); });
// parse
files.concat(['sw.js']).filter(f => f.endsWith('.js')).forEach(f => { try { new vm.Script(read(f), { filename: f }); } catch (e) { errs.push(f + ': ' + e.message); } });
// content sanity
const ctx = { window: {} }; vm.runInNewContext(read('content_v' + ver + '.js'), ctx);
const C = ctx.window.CONTENT;
if (C.version !== ver) errs.push('CONTENT.version mismatch');
if (C.modules.length !== 6) errs.push('expected 6 modules');
const ids = new Set();
C.modules.forEach(m => m.lessons.forEach(l => {
  if (ids.has(l.id)) errs.push('dup lesson ' + l.id); ids.add(l.id);
  ['title', 'summary', 'reflect'].forEach(k => { if (!l[k]) errs.push(l.id + ' missing ' + k); });
  if (!l.points.length || !l.verses.length) errs.push(l.id + ' empty');
  if (l.tool && !/^#\//.test(l.tool.to)) errs.push(l.id + ' bad tool link');
}));
if (!C.seeker || C.seeker.steps.length < 3) errs.push('seeker path missing');
(C.seeker ? C.seeker.steps : []).forEach(s => { if (!ids.has(s.id)) errs.push('seeker step ' + s.id + ' is not a lesson'); });
if (!C.modules.some(m => m.lessons.some(l => l.verses.some(v => v.t)))) errs.push('no verses with text for Verse of the Day');
if (C.iams.length !== 7) errs.push('expected 7 I AMs');
if (C.beatitudes.length !== 8) errs.push('expected 8 beatitudes');
C.qa.forEach(q => { if (q.c < 0 || q.c >= C.cats.length) errs.push('bad qa cat: ' + q.q); });
// hardening
const app = read('app_v' + ver + '.js');
const css = read('styles_v' + ver + '.css');
if (/font:[^;{}]*\d(rem|px|em)\s+inherit/.test(css)) errs.push('invalid font shorthand (… inherit) in css');
if (!/cache:\s*'reload'/.test(read('sw.js'))) errs.push("sw.js must precache with cache:'reload'");
if (/\.innerHTML|insertAdjacentHTML|document\.write|eval\(/.test(app)) errs.push('unsafe DOM API in app');
if (/\son\w+=|style=/.test(html)) errs.push('inline handler/style in index.html');
if (errs.length) { console.error('FAIL\n - ' + errs.join('\n - ')); process.exit(1); }
console.log('OK v' + ver + ': ' + ids.size + ' lessons, ' + C.qa.length + ' Q&As, all checks passed');
