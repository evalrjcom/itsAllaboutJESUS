/* itsAllaboutJESUS - app_v1.3.0.js (v1.3.0)
 * Hash-routed single-page app. No innerHTML anywhere: every node is built with
 * h() / textContent, so content and user notes can never inject markup.
 * State lives in localStorage under one key, validated on load, written
 * debounced, and every storage access is wrapped in try/catch (private mode,
 * quota, disabled storage).
 */
(function () {
  'use strict';
  var VERSION = '1.3.0';
  var C = window.CONTENT;
  if (!C || C.version !== VERSION) {
    document.getElementById('main').textContent = 'Content failed to load or version mismatch. Please reload.';
    return;
  }

  /* ---------- state ---------- */
  var KEY = 'iaaj.state.v1';
  var MAX_NOTE = 5000;
  var lessons = [];
  C.modules.forEach(function (m) { m.lessons.forEach(function (l) { l._m = m; lessons.push(l); }); });
  // CHANGED v1.0.1: null-prototype map so ids like '__proto__'/'constructor' can't resolve (route + storage validation)
  var lessonById = Object.create(null);
  lessons.forEach(function (l) { lessonById[l.id] = l; });

  // NEW v1.1.0: pool of verses that have full text (used by Verse of the Day + memory practice)
  var pool = [], poolRefs = Object.create(null);
  lessons.forEach(function (l) {
    l.verses.forEach(function (v) {
      if (v.t && v.t.charAt(0) !== '\u2026' && !poolRefs[v.ref]) { v._l = l.id; poolRefs[v.ref] = true; pool.push(v); }
    });
  });
  if (!poolRefs[C.respond.verse.ref]) { poolRefs[C.respond.verse.ref] = true; pool.push(C.respond.verse); }

  function blank() { return { done: {}, notes: {}, heart: {}, theme: 'auto', fs: 'm', streak: { last: '', count: 0, best: 0 }, known: [], last: '', welcomed: false }; }
  function load() {
    var s = blank();
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return s;
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return s;
      Object.keys(o.done || {}).forEach(function (k) { if (lessonById[k] && o.done[k] === true) s.done[k] = true; });
      Object.keys(o.notes || {}).forEach(function (k) {
        if (lessonById[k] && typeof o.notes[k] === 'string') s.notes[k] = o.notes[k].slice(0, MAX_NOTE);
      });
      Object.keys(o.heart || {}).forEach(function (k) {
        var n = +k, v = +o.heart[k];
        if (n >= 1 && n <= 8 && v >= 1 && v <= 5) s.heart[n] = v;
      });
      // NEW v1.1.0: validate streak (strict date shape, bounded ints) and memorised-verse refs
      if (o.streak && typeof o.streak === 'object') {
        var last = typeof o.streak.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.streak.last) ? o.streak.last : '';
        var cnt = Math.floor(+o.streak.count), bst = Math.floor(+o.streak.best);
        if (last && cnt >= 1 && cnt <= 100000) s.streak = { last: last, count: cnt, best: Math.max(cnt, bst >= 0 && bst <= 100000 ? bst : 0) };
      }
      if (Array.isArray(o.known)) o.known.slice(0, 500).forEach(function (r) { if (typeof r === 'string' && poolRefs[r] && s.known.indexOf(r) < 0) s.known.push(r); });
      if (typeof o.last === 'string' && lessonById[o.last]) s.last = o.last; // NEW v1.2.0: last-visited lesson (Continue button)
      if (o.welcomed === true) s.welcomed = true;
      if (['auto', 'light', 'dark'].indexOf(o.theme) >= 0) s.theme = o.theme;
      if (['s', 'm', 'l'].indexOf(o.fs) >= 0) s.fs = o.fs;
    } catch (e) { /* corrupt or unavailable storage: start fresh */ }
    return s;
  }
  var state = load();
  var saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 300);
  }
  function flush() {
    clearTimeout(saveTimer); saveTimer = null;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast('Could not save (storage full or blocked).'); }
  }
  window.addEventListener('pagehide', function () { if (saveTimer) flush(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && saveTimer) flush(); });

  /* ---------- dom helpers ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(function (x) { add(el, x); });
    else el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  /* ---------- NEW v1.2.0: inline SVG icons (no icon font, no images; every node built via DOM) ---------- */
  var ICONS = {
    book: 'M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z',
    sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 1v3 M12 20v3 M4.2 4.2l2.1 2.1 M17.7 17.7l2.1 2.1 M1 12h3 M20 12h3 M4.2 19.8l2.1-2.1 M17.7 6.3l2.1-2.1',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z',
    crown: 'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z M5 21.5h14',
    chat: 'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7A8.4 8.4 0 0 1 4 11.5 8.5 8.5 0 0 1 8.7 3.9 8.4 8.4 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8z',
    sliders: 'M4 6h9 M17 6h3 M4 12h3 M11 12h9 M4 18h11 M19 18h1 M15 4v4 M7 10v4 M17 16v4',
    back: 'M15 18l-6-6 6-6', fwd: 'M9 18l6-6-6-6', check: 'M20 6L9 17l-5-5', x: 'M18 6L6 18 M6 6l12 12',
    share: 'M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7 M16 6l-4-4-4 4 M12 2v13',
    compass: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M16 8l-2 6-6 2 2-6z',
    bookmark: 'M6 3h12v18l-6-4-6 4z', play: 'M7 4l13 8-13 8z',
    flame: 'M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.7 1 2.5 2 2.5C11 8 10 5 12 2z', download: 'M12 3v12 M7 10l5 5 5-5 M5 21h14'
  };
  var SVGNS = 'http://www.w3.org/2000/svg';
  function icon(name, cls) {
    var s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i' + (cls ? ' ' + cls : '')); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    var p = document.createElementNS(SVGNS, 'path'); p.setAttribute('d', ICONS[name] || ''); s.appendChild(p);
    return s;
  }
  function bar(frac) { var i = h('i'); i.style.width = Math.round(Math.max(0, Math.min(1, frac)) * 100) + '%'; return h('div', { class: 'bar', role: 'presentation' }, i); }
  function haptic() { try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* unsupported */ } }
  // small, respectful celebration: gold sparks from the pressed control (skipped under reduced-motion)
  function burst(el) {
    if (!el || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (var i = 0; i < 14; i++) {
      var a = (i / 14) * Math.PI * 2, d = 46 + Math.random() * 56, sp = h('span', { class: 'spark' });
      sp.style.left = cx + 'px'; sp.style.top = cy + 'px';
      sp.style.setProperty('--dx', Math.round(Math.cos(a) * d) + 'px'); sp.style.setProperty('--dy', Math.round(Math.sin(a) * d) + 'px');
      document.body.appendChild(sp);
      (function (n) { setTimeout(function () { n.remove(); }, 800); })(sp);
    }
  }
  var deferredInstall = null; // PWA install prompt (Chromium/Android); iOS gets a how-to hint instead
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredInstall = e; });
  window.addEventListener('appinstalled', function () { deferredInstall = null; });
  function isStandalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  function installCard() {
    if (isStandalone()) return null;
    if (deferredInstall) {
      var b = h('button', { class: 'btn block', 'data-fid': 'install' }, icon('download'), 'Install app on this device');
      b.addEventListener('click', function () {
        var ev = deferredInstall; deferredInstall = null;
        try { ev.prompt(); } catch (e) { /* ignore */ }
        render();
      });
      return h('div', { class: 'btns' }, b);
    }
    if (/iphone|ipad|ipod/i.test(navigator.userAgent || '')) return h('p', { class: 'hint', text: 'To install: tap the Share button in Safari, then “Add to Home Screen”.' });
    return null;
  }

  function bible(ref) {
    return 'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(ref) + '&version=KJV';
  }
  function refLink(ref, cls) {
    return h('a', { class: cls || 'chip', href: bible(ref), target: '_blank', rel: 'noopener noreferrer' }, ref + ' ↗');
  }
  var toastTimer;
  function toast(msg) {
    var old = document.querySelector('.toast'); if (old) old.remove();
    var t = h('div', { class: 'toast', role: 'status', text: msg });
    document.body.appendChild(t);
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.remove(); }, 2200);
  }
  function verseBlock(v) {
    if (!v.t) return null;
    return h('blockquote', { class: 'scripture' }, h('p', { text: v.t }), h('cite', null, v.ref + ' (KJV)'));
  }
  function verses(list) {
    var out = [], links = [];
    list.forEach(function (v) { var b = verseBlock(v); if (b) out.push(b); links.push(refLink(v.ref)); });
    return [out, h('div', null, links)];
  }

  /* ---------- NEW v1.1.0: daily verse, streak, sharing ---------- */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function todayStr() { return ymd(new Date()); }
  function yesterdayStr() { var d = new Date(); d.setDate(d.getDate() - 1); return ymd(d); } // setDate handles month/year/DST edges
  // CHANGED v1.1.1: a 'last' date in the future (clock or timezone moved backwards, e.g. travelling west) counts as today,
  // so the streak is kept and not double-counted (ISO dates compare correctly as strings).
  function lastEff() { var t = todayStr(), l = state.streak.last; return l > t ? t : l; }
  function streakNow() { var l = lastEff(); return (l === todayStr() || l === yesterdayStr()) ? state.streak.count : 0; }
  function readToday() { return lastEff() === todayStr(); }
  function markRead() {
    if (readToday()) return;
    var s = state.streak;
    s.count = (lastEff() === yesterdayStr()) ? s.count + 1 : 1;
    s.last = todayStr();
    if (s.count > s.best) s.best = s.count;
    flush();
  }
  function dayIndex() { var d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) % pool.length; }
  function copyLink(url) {
    try { navigator.clipboard.writeText(url).then(function () { toast('Link copied'); }, function () { toast(url); }); } catch (e) { toast(url); }
  }
  function shareLesson(l) {
    // CHANGED v1.1.1: location.origin is the string 'null' on file:// pages, producing a broken link
    var url = location.href.split('#')[0] + '#/l/' + l.id;
    var data = { title: l.title + ' \u00b7 It\u2019s All About Jesus', text: l.summary, url: url };
    if (navigator.share) navigator.share(data).catch(function (e) { if (!e || e.name !== 'AbortError') copyLink(url); });
    else copyLink(url);
  }

  /* ---------- progress ---------- */
  function doneCount() { return Object.keys(state.done).length; }
  function modDone(m) { return m.lessons.filter(function (l) { return state.done[l.id]; }).length; }
  function ring(pct) {
    var r = 26, c = 2 * Math.PI * r;
    var ns = 'http://www.w3.org/2000/svg';
    function s(tag, a) { var e = document.createElementNS(ns, tag); Object.keys(a).forEach(function (k) { e.setAttribute(k, a[k]); }); return e; }
    var svg = s('svg', { 'class': 'ring', viewBox: '0 0 64 64', role: 'img', 'aria-label': pct + ' percent complete' });
    svg.appendChild(s('circle', { 'class': 'bg', cx: 32, cy: 32, r: r, fill: 'none', 'stroke-width': 6 }));
    svg.appendChild(s('circle', { 'class': 'fg', cx: 32, cy: 32, r: r, fill: 'none', 'stroke-width': 6, 'stroke-linecap': 'round',
      'stroke-dasharray': c, 'stroke-dashoffset': c * (1 - pct / 100), transform: 'rotate(-90 32 32)' }));
    var t = s('text', { x: 32, y: 37, 'text-anchor': 'middle' }); t.textContent = pct + '%';
    svg.appendChild(t);
    return svg;
  }

  /* ---------- views ---------- */
  var views = {};

  views.home = function () {
    var total = lessons.length, d = doneCount(), pct = Math.round(d / total * 100);
    // NEW v1.2.0: Continue goes to the last lesson you opened (if unfinished), else the first unfinished one
    var cont = (state.last && lessonById[state.last] && !state.done[state.last]) ? lessonById[state.last] : lessons.filter(function (l) { return !state.done[l.id]; })[0];
    var v = pool[dayIndex()], sn = streakNow();
    var out = [];
    // NEW v1.3.0: the Gospel is the first thing on the home screen
    out.push(h('a', { class: 'card tap gospel-card', href: '#/gospel' },
      h('div', { class: 'eyebrow', text: 'The Gospel' }),
      h('h2', { text: C.gospel.headline }),
      h('p', { text: C.gospel.short }),
      h('span', { class: 'more' }, 'Why know, love and follow Jesus', icon('fwd'))));
    if (!state.welcomed) {
      var dismiss = function () { state.welcomed = true; flush(); render(); };
      out.push(h('section', { class: 'card welcome' },
        h('button', { class: 'x', 'aria-label': 'Dismiss welcome', onclick: dismiss }, icon('x')),
        h('h2', { text: 'Welcome' }),
        h('p', { text: 'A gentle, self-paced journey through who Jesus is, what He did, and why it matters. Everything stays on your device.' }),
        h('div', { class: 'btns' }, h('a', { class: 'btn', href: '#/seeker', onclick: function () { state.welcomed = true; flush(); } }, 'New here? Start the path'), h('button', { class: 'btn alt', onclick: dismiss, text: 'Jump in' }))));
    }
    out.push(
      h('section', { class: 'hero' },
        h('div', { class: 'hero-top' }, h('div', null, h('div', { class: 'eyebrow', text: 'Your journey' }), h('h1', { text: 'Know Jesus' })), ring(pct)),
        h('p', { text: d + ' of ' + total + ' lessons complete. Six modules, from the Law to the New Creation.' }),
        cont ? h('a', { class: 'btn gold block', href: '#/l/' + cont.id }, icon('play'), (d ? 'Continue' : 'Begin') + ' \u00b7 ' + cont.id + ' ' + cont.title)
             : h('p', { text: 'You finished every lesson. Praise God!' })),
      h('a', { class: 'card tap vcard', href: '#/today' },
        h('div', { class: 'row between' }, h('span', { class: 'eyebrow', text: 'Verse of the day' }),
          sn ? h('span', { class: 'sbadge' }, icon('flame'), String(sn)) : h('span', { class: 'muted', text: readToday() ? '' : 'Start a streak' })),
        h('p', { class: 'vtext', text: v.t }), h('span', { class: 'muted', text: v.ref + (readToday() ? ' \u00b7 read today' : '') })),
      h('div', { class: 'tiles' }, [
        ['#/seeker', 'compass', 'Start here', 'Five-step path', 1], ['#/memorize', 'bookmark', 'Memorize', 'Hide the words', 3],
        ['#/ask', 'chat', 'Ask anything', 'Hard questions', 2], ['#/respond', 'heart', 'Respond', 'Next step', 4]
      ].map(function (t) {
        return h('a', { class: 'card tap tile mc' + t[4], href: t[0] }, h('div', { class: 't-i' }, icon(t[1])), h('h3', { text: t[2] }), h('div', { class: 'muted', text: t[3] }));
      })),
      h('div', { class: 'sec' }, h('h2', { text: 'Modules' })),
      C.modules.map(function (m) {
        var md = modDone(m);
        return h('a', { class: 'card tap row mod mc' + m.id, href: '#/m/' + m.id },
          h('div', { class: 'mnum', 'aria-hidden': 'true', text: String(m.id) }),
          h('div', { class: 'grow' }, h('h3', { text: m.title }), h('div', { class: 'muted', text: m.sub }), bar(md / m.lessons.length)),
          h('div', { class: 'mcount', text: md === m.lessons.length ? '\u2713' : md + '/' + m.lessons.length }));
      }));
    return out;
  };

  views.module = function (id) {
    var m = C.modules[id - 1]; if (!m) return notFound();
    var md = modDone(m);
    return [
      h('section', { class: 'mbanner mc' + m.id, 'data-n': String(m.id) },
        h('div', { class: 'eyebrow', text: 'Module ' + m.id + ' \u00b7 ' + md + ' of ' + m.lessons.length + ' complete' }),
        h('h1', { text: m.title }), h('p', { class: 'muted', text: m.sub }), h('p', { text: m.objective }), bar(md / m.lessons.length)),
      h('div', { class: 'mc' + m.id }, m.lessons.map(function (l) {
        return h('a', { class: 'card tap row', href: '#/l/' + l.id },
          h('div', { class: 'tag', text: l.id }),
          h('div', { class: 'grow' }, h('h3', { text: l.title }), h('div', { class: 'muted', text: l.reflect.length > 0 ? l.summary.slice(0, 90) + (l.summary.length > 90 ? '\u2026' : '') : '' })),
          state.done[l.id] ? h('span', { class: 'ok' }, icon('check')) : h('span', { class: 'chev' }, icon('fwd')));
      }))
    ];
  };

  views.lesson = function (id) {
    var l = lessonById[id]; if (!l) return notFound();
    if (state.last !== l.id) { state.last = l.id; save(); }
    var idx = lessons.indexOf(l), prev = lessons[idx - 1], nxt = lessons[idx + 1];
    var vs = verses(l.verses);
    var ta = h('textarea', { id: 'note', maxlength: MAX_NOTE, 'aria-label': 'My notes for lesson ' + l.id, placeholder: 'Write what you are learning\u2026' });
    ta.value = state.notes[l.id] || '';
    ta.addEventListener('input', function () {
      if (ta.value) state.notes[l.id] = ta.value; else delete state.notes[l.id];
      save();
    });
    var isDone = !!state.done[l.id];
    var doneBtn = h('button', { 'data-fid': 'done', class: 'btn block' + (isDone ? ' done' : ''), 'aria-pressed': isDone ? 'true' : 'false' },
      icon('check'), isDone ? 'Completed (tap to undo)' : 'Mark lesson complete');
    doneBtn.addEventListener('click', function () {
      var wasDone = !!state.done[l.id];
      if (wasDone) delete state.done[l.id]; else state.done[l.id] = true;
      flush();
      if (!wasDone) {
        haptic(); burst(doneBtn);
        toast(modDone(l._m) === l._m.lessons.length ? 'Module ' + l._m.id + ' complete \ud83c\udf89' : 'Lesson complete');
      }
      render();
    });
    return [
      h('div', { class: 'mc' + l._m.id },
        h('header', { class: 'lhead' }, h('div', { class: 'eyebrow', text: 'Module ' + l._m.id + ' \u00b7 Lesson ' + l.id }), h('h1', { text: l.title })),
        h('p', { class: 'lead', text: l.summary }),
        h('div', { class: 'sh', text: 'Key points' }),
        h('ol', { class: 'kp' }, l.points.map(function (p) { return h('li', { text: p }); })),
        h('div', { class: 'sh', text: 'Scripture' }), vs,
        h('div', { class: 'reflect' }, h('strong', { text: 'Reflect' }), l.reflect),
        l.tool ? h('a', { class: 'card tap row toolcard', href: l.tool.to }, h('span', { class: 't-i' }, icon('compass')), h('div', { class: 'grow' }, h('h3', { text: l.tool.label })), h('span', { class: 'chev' }, icon('fwd'))) : null,
        h('div', { class: 'sh', text: 'My notes' }), ta,
        h('div', { class: 'btns' }, doneBtn, h('button', { class: 'btn alt block', onclick: function () { shareLesson(l); } }, icon('share'), 'Share this lesson')),
        (isDone && nxt) ? h('a', { class: 'card tap row nextup', href: '#/l/' + nxt.id }, h('div', { class: 'grow' }, h('div', { class: 'eyebrow', text: 'Up next' }), h('h3', { text: nxt.id + ' ' + nxt.title })), h('span', { class: 'chev' }, icon('fwd'))) : null,
        h('div', { class: 'row' },
          prev ? h('a', { class: 'btn alt grow', href: '#/l/' + prev.id }, icon('back'), prev.id) : h('span', { class: 'grow' }),
          nxt ? h('a', { class: 'btn grow', href: '#/l/' + nxt.id }, nxt.id, icon('fwd')) : h('a', { class: 'btn grow', href: '#/respond' }, 'Respond', icon('fwd'))))
    ];
  };

  views.today = function () {
    var v = pool[dayIndex()];
    var btn = h('button', { 'data-fid': 'read', class: 'btn block' + (readToday() ? ' done' : '') }, icon('check'), readToday() ? 'Read today' : 'I read it today');
    btn.addEventListener('click', function () {
      if (!readToday()) { markRead(); haptic(); burst(btn); toast('Streak: ' + plural(streakNow(), 'day')); }
      render();
    });
    return [
      h('div', { class: 'today' },
        h('h1', { class: 'sr', text: 'Verse of the day' }), // NEW v1.2.0: keep a page heading for screen readers
        h('div', { class: 'eyebrow center', text: 'Verse of the day' }),
        h('div', { class: 'orn', 'aria-hidden': 'true', text: '\u2726' }),
        verseBlock(v),
        h('p', { class: 'center' }, streakNow() ? h('span', { class: 'sbadge' }, icon('flame'), plural(streakNow(), 'day') + ' streak \u00b7 best ' + state.streak.best) : h('span', { class: 'muted', text: 'No streak yet. Read today\u2019s verse to begin.' })),
        h('p', { class: 'muted center' }, v._l ? ['From ', h('a', { href: '#/l/' + v._l, text: 'lesson ' + v._l }), '. '] : '', refLink(v.ref)),
        h('div', { class: 'btns' }, btn),
        h('a', { class: 'btn alt block', href: '#/memorize' }, icon('bookmark'), 'Practice memorizing'))
    ];
  };

  // Memory practice: words are hidden in a deterministic (per verse + level) order; tap a blank to reveal it.
  var memoIdx = null, memoLevel = 2;
  views.memorize = function () {
    if (memoIdx === null) memoIdx = dayIndex();
    var box = h('div');
    var revealed = Object.create(null);
    function hiddenSet(v) {
      var words = v.t.split(/\s+/), el = [];
      words.forEach(function (w, i) { if (/[A-Za-z]/.test(w)) el.push(i); });
      var seed = (memoIdx + 1) * 9301 + memoLevel * 49297, keys = {};
      // CHANGED v1.1.1: 32-bit integer LCG via Math.imul (the old float multiply exceeded 2^53 and lost precision)
      seed = seed >>> 0;
      el.forEach(function (i) { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; keys[i] = seed; });
      el.sort(function (a, b) { return keys[a] - keys[b]; });
      var n = Math.round(el.length * [0.3, 0.6, 0.9][memoLevel - 1]);
      var set = Object.create(null); el.slice(0, n).forEach(function (i) { set[i] = true; });
      return { words: words, set: set };
    }
    // CHANGED v1.1.1: draw() rebuilds the DOM, which dropped keyboard/screen-reader focus on every tap; refocus a sensible control
    function draw(sel, fb) {
      var v = pool[memoIdx], hs = hiddenSet(v), known = state.known.indexOf(v.ref) >= 0;
      var p = h('p', { class: 'memo' });
      hs.words.forEach(function (w, i) {
        if (i) p.appendChild(document.createTextNode(' '));
        if (hs.set[i] && !revealed[i]) {
          var b = h('button', { class: 'blank', 'aria-label': 'Hidden word. Tap to reveal.', text: '_'.repeat(Math.min(Math.max(w.length, 3), 9)) });
          b.addEventListener('click', function () { revealed[i] = true; draw('button.blank', '[data-act=know]'); });
          p.appendChild(b);
        } else p.appendChild(document.createTextNode(w));
      });
      var chips = h('div', { role: 'group', 'aria-label': 'Difficulty' });
      [['Easy', 1], ['Medium', 2], ['Hard', 3]].forEach(function (o) {
        var c = h('button', { class: 'chip' + (memoLevel === o[1] ? ' on' : ''), 'aria-pressed': memoLevel === o[1] ? 'true' : 'false', text: o[0] });
        c.addEventListener('click', function () { memoLevel = o[1]; revealed = Object.create(null); draw('.chip.on'); });
        chips.appendChild(c);
      });
      var knowBtn = h('button', { class: 'btn alt', 'data-act': 'know', text: known ? '\u2713 Memorized (tap to undo)' : 'I know this one' });
      knowBtn.addEventListener('click', function () {
        var k = state.known.indexOf(v.ref); if (k >= 0) state.known.splice(k, 1); else state.known.push(v.ref);
        save(); draw('[data-act=know]');
      });
      var next = h('button', { class: 'btn', 'data-act': 'next', text: 'Next verse \u2192' });
      next.addEventListener('click', function () { memoIdx = (memoIdx + 1) % pool.length; revealed = Object.create(null); draw('[data-act=next]'); });
      var all = h('button', { class: 'btn alt', text: 'Show all' });
      all.addEventListener('click', function () { hs.words.forEach(function (_, i) { revealed[i] = true; }); draw('[data-act=know]'); });
      box.textContent = '';
      add(box, [chips, h('blockquote', { class: 'scripture' }, p, h('cite', null, v.ref + ' (KJV)')),
        h('div', { class: 'btns' }, all, knowBtn, next),
        h('p', { class: 'muted', text: plural(state.known.length, 'verse') + ' memorized of ' + pool.length })]);
      var ft = sel && (box.querySelector(sel) || (fb && box.querySelector(fb)));
      if (ft) ft.focus({ preventScroll: true });
    }
    draw();
    return [h('h1', { text: 'Memorize Scripture' }), h('p', { class: 'muted', text: 'Tap a blank to reveal that word. Say the verse aloud, then check yourself.' }), box];
  };

  views.seeker = function () {
    var S = C.seeker;
    return [
      h('h1', { text: 'New to Jesus? Start here' }),
      h('p', { text: S.intro }),
      S.steps.map(function (s, i) {
        var l = lessonById[s.id];
        return h('a', { class: 'card tap row', href: '#/l/' + s.id },
          h('div', { class: 'tag', text: String(i + 1) }),
          h('div', { class: 'grow' }, h('h3', { text: l.title }), h('div', { class: 'muted', text: s.why })),
          h('span', { class: state.done[s.id] ? 'ok' : 'chev', text: state.done[s.id] ? '\u2713' : '\u203a' }));
      }),
      h('a', { class: 'card tap row', href: '#/respond' },
        h('div', { class: 'tag', text: String(S.steps.length + 1) }),
        h('div', { class: 'grow' }, h('h3', { text: 'Responding to Jesus' }), h('div', { class: 'muted', text: 'What to do with what you have learned' })),
        h('span', { class: 'chev', text: '\u203a' })),
      h('a', { class: 'btn alt block', href: '#/ask' }, 'I have questions \u2192')
    ];
  };

  views.iamList = function () {
    return [
      h('h1', { text: 'The Seven “I AM” Statements' }),
      h('p', { class: 'muted', text: 'Seven claims in John, each answering a human need. Tap a card.' }),
      h('div', { class: 'grid' }, C.iams.map(function (i) {
        return h('a', { class: 'card tap mc' + i.n, href: '#/iam/' + i.n },
          h('div', { class: 'pic', 'aria-hidden': 'true', text: i.pic }),
          h('div', { class: 'tag', text: i.ref }),
          h('h3', { text: i.en.replace('I AM ', '') }),
          h('div', { class: 'muted', text: i.need }));
      })),
      h('div', { class: 'card' }, h('strong', { text: 'The absolute “I AM”. ' }),
        'In John 8:58 Jesus uses “I am” with no predicate, echoing the divine name in Exodus 3:14.')
    ];
  };

  views.iamDetail = function (n) {
    var i = C.iams[n - 1]; if (!i) return notFound();
    var p = C.iams[n - 2], q = C.iams[n];
    return [
      h('div', { class: 'muted', text: 'I AM ' + n + ' of 7' }),
      h('h1', null, i.pic + ' ' + i.en),
      h('div', { class: 'card' },
        h('div', { class: 'greek', lang: 'grc', text: i.gr }),
        h('div', { class: 'muted', text: i.tr }),
        h('div', { class: 'tag', text: i.ref })),
      h('p', { text: i.body }),
      h('div', { class: 'card' }, h('h3', { text: 'Old Testament background' }), h('p', { text: i.ot })),
      h('div', { class: 'card' }, h('h3', { text: 'Human need it answers' }), h('p', { text: i.need })),
      h('div', { class: 'reflect' }, h('strong', { text: 'Reflect: ' }), i.ask),
      h('div', null, refLink(i.ref)),
      h('div', { class: 'row' },
        p ? h('a', { class: 'btn alt grow', href: '#/iam/' + p.n }, '← Previous') : h('span', { class: 'grow' }),
        q ? h('a', { class: 'btn grow', href: '#/iam/' + q.n }, 'Next →') : h('a', { class: 'btn grow', href: '#/iam' }, 'All seven'))
    ];
  };

  views.beatList = function () {
    var rated = Object.keys(state.heart).length;
    return [
      h('h1', { text: 'Beatitudes Heart-Check' }),
      h('p', { class: 'muted', text: 'Matthew 5:3–12 contrasts the world’s values with the King’s. Tap one, reflect honestly, and rate where you are (1 = far, 5 = growing). Ratings stay on your device.' }),
      C.beatitudes.map(function (b) {
        return h('a', { class: 'card tap row', href: '#/beat/' + b.n },
          h('div', { class: 'tag', text: b.n }),
          h('div', { class: 'grow' }, h('h3', { text: b.name }), h('div', { class: 'muted', text: b.ref })),
          h('div', { class: state.heart[b.n] ? 'ok' : 'chev', text: state.heart[b.n] ? '●'.repeat(state.heart[b.n]) : '›' }));
      }),
      h('p', { class: 'muted', text: rated + ' of 8 rated.' })
    ];
  };

  views.beatDetail = function (n) {
    var b = C.beatitudes[n - 1]; if (!b) return notFound();
    var rate = h('div', { class: 'rate', role: 'group', 'aria-label': 'Rate yourself from 1 to 5' });
    [1, 2, 3, 4, 5].forEach(function (v) {
      var btn = h('button', { 'aria-pressed': state.heart[b.n] === v ? 'true' : 'false', text: String(v) });
      btn.addEventListener('click', function () {
        if (state.heart[b.n] === v) delete state.heart[b.n]; else state.heart[b.n] = v;
        save();
        Array.prototype.forEach.call(rate.children, function (c, i) { c.setAttribute('aria-pressed', state.heart[b.n] === i + 1 ? 'true' : 'false'); });
      });
      rate.appendChild(btn);
    });
    var p = C.beatitudes[n - 2], q = C.beatitudes[n];
    return [
      h('div', { class: 'muted', text: 'Beatitude ' + b.n + ' of 8' }),
      h('h1', { text: b.name }),
      h('p', { class: 'muted', text: b.ref + ': “…' + b.promise + '.”' }),
      h('div', { class: 'cmp' },
        h('div', { class: 'w' }, h('b', { text: 'Worldly value' }), b.worldly),
        h('div', { class: 'k' }, h('b', { text: 'Kingdom value' }), b.kingdom)),
      h('div', { class: 'reflect' }, h('strong', { text: 'Ask yourself: ' }), b.ask),
      h('div', { class: 'card' }, h('strong', { text: 'Try today: ' }), b.practice),
      h('h3', { text: 'Where am I?' }), rate,
      h('div', null, refLink(b.ref)),
      h('div', { class: 'row' },
        p ? h('a', { class: 'btn alt grow', href: '#/beat/' + p.n }, '← Previous') : h('span', { class: 'grow' }),
        q ? h('a', { class: 'btn grow', href: '#/beat/' + q.n }, 'Next →') : h('a', { class: 'btn grow', href: '#/beat' }, 'Done'))
    ];
  };

  views.rev = function () {
    return [
      h('h1', { text: 'Revelation Explorer' }),
      h('p', { class: 'muted', text: 'A chronological guide to the book, focusing on what Jesus does: vindicates His people, judges evil justly, destroys death and restores creation.' }),
      h('ol', { class: 'timeline' }, C.revelation.map(function (s) {
        return h('li', { class: s.ref === 'Rev 19' ? 'king' : '' },
          h('div', { class: 'card' },
            h('span', { class: 'tag', text: s.ref }),
            h('h3', { text: s.title }),
            h('p', null, h('strong', { text: 'Jesus: ' }), s.jesus),
            h('p', { class: 'muted', text: s.note })));
      })),
      h('div', { class: 'card' }, h('strong', { text: 'A note on interpretation. ' }),
        'Faithful Christians hold different views on secondary timing details (tribulation, millennium). This guide keeps to what all agree on: Christ will return, evil will be judged, and He will make all things new.')
    ];
  };

  views.ask = function () {
    var q = '', cat = -1;
    var list = h('div', { id: 'qa-list' });
    var search = h('input', { type: 'search', placeholder: 'Search questions…', 'aria-label': 'Search questions', maxlength: 100, autocomplete: 'off' });
    var chips = h('div', { role: 'group', 'aria-label': 'Filter by category' });
    function draw() {
      list.textContent = '';
      var term = q.trim().toLowerCase(), n = 0;
      C.qa.forEach(function (x) {
        if (cat >= 0 && x.c !== cat) return;
        if (term && (x.q + ' ' + x.a.join(' ')).toLowerCase().indexOf(term) < 0) return;
        n++;
        list.appendChild(h('details', { class: 'qa' },
          h('summary', { text: x.q }),
          h('div', { class: 'body' }, x.a.map(function (t) { return h('p', { text: t }); }), h('div', null, x.v.map(function (r) { return refLink(r); })))));
      });
      if (!n) list.appendChild(h('p', { class: 'muted', text: 'No matching questions.' }));
    }
    function drawChips() {
      chips.textContent = '';
      [-1].concat(C.cats.map(function (_, i) { return i; })).forEach(function (i) {
        var b = h('button', { class: 'chip' + (cat === i ? ' on' : ''), 'aria-pressed': cat === i ? 'true' : 'false', text: i < 0 ? 'All' : C.cats[i] });
        b.addEventListener('click', function () { cat = i; drawChips(); draw(); });
        chips.appendChild(b);
      });
    }
    var t;
    search.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { q = search.value; draw(); }, 120); });
    drawChips(); draw();
    return [
      h('h1', { text: 'Ask Anything' }),
      h('p', { class: 'muted', text: 'Honest answers to common questions, with Scripture.' }),
      search, h('div', { class: 'btns' }, chips), list
    ];
  };

  // NEW v1.3.0: the Gospel in brief, and why knowing/loving/following Jesus grows faith in Jesus alone
  views.gospel = function () {
    var g = C.gospel;
    return [
      h('section', { class: 'hero gospel' },
        h('div', { class: 'eyebrow', text: 'The Gospel' }), h('h1', { text: g.headline }), h('p', { text: g.short })),
      verseBlock(g.verse), h('div', null, refLink(g.verse.ref)),
      h('div', { class: 'sh', text: 'The good news in five steps' }),
      h('ol', { class: 'kp' }, g.steps.map(function (s) { return h('li', null, h('div', null, h('strong', { text: s[0] }), h('br'), s[1])); })),
      h('div', { class: 'sh', text: g.why.title }),
      h('p', { text: g.why.intro }),
      g.why.cards.map(function (c, i) {
        return h('div', { class: 'card mc' + (i * 2 + 1) }, h('h3', { text: c.h }), h('p', { text: c.p }), verseBlock(c.v));
      }),
      h('div', { class: 'reflect' }, h('strong', { text: 'In one line' }), g.why.close),
      h('div', { class: 'reflect' }, h('strong', { text: 'A simple prayer' }), g.pray),
      h('div', { class: 'btns' }, h('a', { class: 'btn', href: '#/seeker' }, 'Start the path'), h('a', { class: 'btn alt', href: '#/m/1' }, 'Begin lesson 1.1')),
      h('a', { class: 'btn alt block', href: '#/ask' }, 'I have questions')
    ];
  };

  views.respond = function () {
    var r = C.respond, vb = verseBlock(r.verse);
    return [
      h('h1', { text: 'Responding to Jesus' }),
      h('p', { text: r.intro }),
      h('div', { class: 'card' }, h('ol', { class: 'points' }, r.steps.map(function (s) { return h('li', { text: s }); }))),
      vb, h('div', null, refLink(r.verse.ref)),
      h('div', { class: 'reflect' }, r.prayer),
      h('p', { text: r.after }),
      h('a', { class: 'btn block', href: '#/ask' }, 'I still have questions →')
    ];
  };

  views.me = function () {
    var total = lessons.length, d = doneCount();
    function seg(label, key, opts) {
      var box = h('div', { class: 'btns', role: 'group', 'aria-label': label });
      opts.forEach(function (o) {
        var b = h('button', { 'data-fid': 'seg-' + key + '-' + o[0], class: 'chip' + (state[key] === o[0] ? ' on' : ''), 'aria-pressed': state[key] === o[0] ? 'true' : 'false', text: o[1] });
        b.addEventListener('click', function () { state[key] = o[0]; flush(); applyPrefs(); render(); });
        box.appendChild(b);
      });
      return box;
    }
    var exportBtn = h('button', { class: 'btn alt block', text: 'Export my notes (.txt)' });
    exportBtn.addEventListener('click', exportNotes);
    var resetBtn = h('button', { class: 'btn alt block', text: 'Reset progress and notes' });
    resetBtn.addEventListener('click', function () {
      if (!window.confirm('Delete all progress, notes, ratings, streak and memorized verses on this device?')) return;
      var theme = state.theme, fs = state.fs;
      state = blank(); state.theme = theme; state.fs = fs; flush(); toast('Reset'); render();
    });
    return [
      h('h1', { text: 'Progress & Settings' }),
      h('div', { class: 'card' }, h('strong', { text: d + ' of ' + total + ' lessons complete' }),
        h('p', { class: 'muted', text: '\ud83d\udd25 ' + plural(streakNow(), 'day') + ' streak (best ' + state.streak.best + ') \u00b7 ' + plural(state.known.length, 'verse') + ' memorized' }),
        h('p', { class: 'muted', text: plural(Object.keys(state.notes).length, 'note') + ' · ' + Object.keys(state.heart).length + ' of 8 beatitudes rated' })),
      installCard(),
      h('h3', { text: 'Theme' }), seg('Theme', 'theme', [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]),
      h('h3', { text: 'Text size' }), seg('Text size', 'fs', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']]),
      h('div', { class: 'btns' }, exportBtn, resetBtn),
      h('p', { class: 'muted foot', text: 'Everything stays on your device. Scripture: King James Version (public domain). v' + VERSION })
    ];
  };

  function exportNotes() {
    var out = ['It’s All About Jesus: my notes (v' + VERSION + ')', ''];
    lessons.forEach(function (l) { if (state.notes[l.id]) out.push(l.id + ' ' + l.title, state.notes[l.id], ''); });
    if (out.length === 2) { toast('No notes yet'); return; }
    try {
      var url = URL.createObjectURL(new Blob([out.join('\n')], { type: 'text/plain;charset=utf-8' }));
      var a = h('a', { href: url, download: 'my-notes.txt' });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    } catch (e) { toast('Export not supported here'); }
  }

  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  function notFound() {
    return [h('h1', { text: 'Page not found' }), h('a', { class: 'btn', href: '#/' }, 'Go home')];
  }

  /* ---------- router ---------- */
  var main = document.getElementById('main'), backBtn = document.getElementById('back');
  function route() {
    var p = (location.hash || '#/').replace(/^#\/?/, '').split('/');
    var a = p[0], b = p[1];
    var tab = 'learn', fn;
    var num = /^\d+$/.test(b || '') ? +b : 0;
    switch (a) {
      case '': fn = views.home; break;
      case 'm': fn = function () { return views.module(num); }; break;
      case 'l': fn = function () { return views.lesson(safeDecode(b)); }; break; // CHANGED v1.0.1: malformed %-escapes no longer throw
      case 'iam': tab = 'iam'; fn = num ? function () { return views.iamDetail(num); } : views.iamList; break;
      case 'beat': tab = 'beat'; fn = num ? function () { return views.beatDetail(num); } : views.beatList; break;
      case 'rev': tab = 'rev'; fn = views.rev; break;
      case 'ask': tab = 'ask'; fn = views.ask; break;
      case 'today': fn = views.today; break;
      case 'memorize': fn = views.memorize; break;
      case 'seeker': fn = views.seeker; break;
      case 'respond': fn = views.respond; break;
      case 'gospel': fn = views.gospel; break;
      case 'me': tab = ''; fn = views.me; break;
      default: fn = notFound;
    }
    return { fn: fn, tab: tab, title: titleFor(a, b, num), reader: a === 'l', depth: p.length > 1 || ['respond', 'me', 'today', 'memorize', 'seeker', 'gospel'].indexOf(a) >= 0 };
  }
  // NEW v1.2.0: contextual header title (home shows the wordmark)
  function titleFor(a, b, num) {
    switch (a) {
      case 'm': return num && C.modules[num - 1] ? 'Module ' + num : '';
      case 'l': return lessonById[safeDecode(b)] ? 'Lesson ' + safeDecode(b) : '';
      case 'iam': return num ? 'I AM ' + num + ' of 7' : 'The Seven I AMs';
      case 'beat': return num ? 'Beatitude ' + num : 'Heart-Check';
      case 'rev': return 'Revelation'; case 'ask': return 'Ask Anything'; case 'respond': return 'Respond'; case 'gospel': return 'The Gospel';
      case 'me': return 'Settings'; case 'today': return 'Verse of the Day'; case 'memorize': return 'Memorize'; case 'seeker': return 'Start Here';
      default: return '';
    }
  }
  var topEl = document.getElementById('top'), brandEl = document.getElementById('brand'), rbarEl = document.getElementById('rbar'), rfillEl = document.getElementById('rfill');
  function setHeader(title) {
    brandEl.textContent = '';
    if (!title) {
      var mk = document.createElementNS(SVGNS, 'svg'); mk.setAttribute('class', 'mark'); mk.setAttribute('viewBox', '0 0 24 24'); mk.setAttribute('aria-hidden', 'true');
      var pth = document.createElementNS(SVGNS, 'path'); pth.setAttribute('d', 'M10 2h4v7h7v4h-7v9h-4v-9H3V9h7z'); mk.appendChild(pth);
      brandEl.appendChild(mk); brandEl.appendChild(h('span', null, 'It\u2019s All About ', h('em', { text: 'Jesus' })));
    } else brandEl.appendChild(h('span', { class: 'ttl', text: title }));
    document.title = (title ? title + ' \u00b7 ' : '') + 'It\u2019s All About Jesus';
  }
  function updateScrollUI() {
    topEl.classList.toggle('scrolled', window.scrollY > 4);
    if (rbarEl.hidden) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    rfillEl.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0) + ')';
  }
  var scrollTick = false;
  window.addEventListener('scroll', function () { if (scrollTick) return; scrollTick = true; requestAnimationFrame(function () { scrollTick = false; updateScrollUI(); }); }, { passive: true });
  function safeDecode(s) { try { return decodeURIComponent(s || ''); } catch (e) { return ''; } }
  var lastHash = null, renderedDay = null;
  function render() {
    var r = route();
    var keepScroll = lastHash === location.hash;
    var y = window.scrollY;
    // CHANGED v1.0.1: removed the 'skip render while note is focused' guard; it froze the view on hashchange/back-button.
    // CHANGED v1.1.1: remember which control had focus so same-page re-renders (toggle, theme chip) don't drop it
    var ae = document.activeElement, fid = ae && ae.getAttribute ? ae.getAttribute('data-fid') : null;
    var content;
    try { content = r.fn(); } catch (e) { content = [h('h1', { text: 'Something went wrong' }), h('p', { text: 'Please reload.' })]; }
    main.textContent = '';
    add(main, content);
    // NEW v1.2.0: staggered page-enter animation only on real navigation (not on same-page toggles)
    if (!keepScroll) { main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter'); }
    Array.prototype.forEach.call(document.querySelectorAll('nav.tabs a'), function (a) {
      if (a.getAttribute('data-tab') === r.tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    backBtn.hidden = !r.depth; setHeader(r.title); rbarEl.hidden = !r.reader;
    if (keepScroll) window.scrollTo(0, y); else { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    if (keepScroll && fid && /^[a-z0-9-]+$/i.test(fid)) { var fe = main.querySelector('[data-fid="' + fid + '"]'); if (fe) fe.focus({ preventScroll: true }); }
    lastHash = location.hash;
    renderedDay = todayStr();
    updateScrollUI();
  }
  window.addEventListener('hashchange', render);
  // CHANGED v1.1.1: an app left open overnight showed yesterday's streak/verse; refresh when it returns to view on a new day
  document.addEventListener('visibilitychange', function () {
    if (document.hidden || renderedDay === todayStr()) return;
    var a = document.activeElement;
    if (!(a && a.id === 'note')) render(); // never rebuild under a note being typed
  });
  // CHANGED v1.0.1: deterministic parent navigation. history.back() could exit the app (deep link / external referrer).
  backBtn.addEventListener('click', function () {
    var p = (location.hash || '#/').replace(/^#\/?/, '').split('/');
    var l = p[0] === 'l' ? lessonById[safeDecode(p[1])] : null;
    if (l) location.hash = '#/m/' + l._m.id;
    else if ((p[0] === 'iam' || p[0] === 'beat') && p[1]) location.hash = '#/' + p[0];
    else if (p[0] === 'memorize') location.hash = '#/today'; // CHANGED v1.1.1: back from practice returns to the verse
    else location.hash = '#/';
  });

  function applyPrefs() {
    var r = document.documentElement;
    if (state.theme === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', state.theme);
    r.setAttribute('data-fs', state.fs);
    var m = document.querySelector('meta[name=theme-color]');
    if (m) m.setAttribute('content', (state.theme === 'dark' || (state.theme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches)) ? '#14171f' : '#1f3a5f');
  }

  backBtn.appendChild(icon('back')); document.getElementById('gear').appendChild(icon('sliders'));
  Array.prototype.forEach.call(document.querySelectorAll('nav.tabs a'), function (a) {
    var map = { learn: 'book', iam: 'sun', beat: 'heart', rev: 'crown', ask: 'chat' }, sp = a.querySelector('span');
    if (sp) a.replaceChild(icon(map[a.getAttribute('data-tab')] || 'book'), sp);
  });
  applyPrefs();
  render();

  // CHANGED v1.0.1: keep 'Auto' theme-color in sync with the OS, and pick up edits made in another tab.
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    var onMq = function () { applyPrefs(); };
    if (mq.addEventListener) mq.addEventListener('change', onMq);
  }
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    var typing = document.activeElement && document.activeElement.id === 'note';
    state = load(); applyPrefs();
    if (!typing) render(); // never clobber a note being typed in this tab
  });

  /* ---------- offline ---------- */
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    // CHANGED v1.0.1: tell the user when a new version has taken over (previously silent until next reload)
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (hadController) toast('Updated. Reload for the latest version.'); });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline support is optional */ });
    });
  }
})();
