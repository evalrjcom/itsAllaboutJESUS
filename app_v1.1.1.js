/* itsAllaboutJESUS - app_v1.1.1.js (v1.1.1)
 * Hash-routed single-page app. No innerHTML anywhere: every node is built with
 * h() / textContent, so content and user notes can never inject markup.
 * State lives in localStorage under one key, validated on load, written
 * debounced, and every storage access is wrapped in try/catch (private mode,
 * quota, disabled storage).
 */
(function () {
  'use strict';
  var VERSION = '1.1.1';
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

  function blank() { return { done: {}, notes: {}, heart: {}, theme: 'auto', fs: 'm', streak: { last: '', count: 0, best: 0 }, known: [] }; }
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
    return h('blockquote', null, h('p', { text: v.t }), h('cite', null, v.ref + ' (KJV)'));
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
    var next = lessons.filter(function (l) { return !state.done[l.id]; })[0];
    return [
      h('section', { class: 'card hero' },
        h('div', { class: 'row' },
          h('div', { class: 'grow' },
            h('h1', { text: 'Know Jesus' }),
            h('p', { text: 'Six modules from the Law to the New Creation. ' + d + ' of ' + total + ' lessons complete.' })),
          ring(pct)),
        next ? h('a', { class: 'btn alt block', href: '#/l/' + next.id }, d ? 'Continue: ' + next.id + ' ' + next.title : 'Start with ' + next.id + ' ' + next.title)
             : h('p', { text: 'You finished every lesson. Praise God!' })),
      h('a', { class: 'card tap row', href: '#/today' },
        h('div', { class: 'big-icon', 'aria-hidden': 'true', text: '\ud83c\udf05' }),
        h('div', { class: 'grow' }, h('h3', { text: 'Verse of the Day' }),
          h('div', { class: 'muted', text: streakNow() ? '\ud83d\udd25 ' + plural(streakNow(), 'day') + ' streak' + (readToday() ? ' \u00b7 read today' : '') : 'Read today\u2019s verse to start a streak' })),
        h('span', { class: 'chev', text: '\u203a' })),
      h('a', { class: 'card tap row', href: '#/seeker' },
        h('div', { class: 'big-icon', 'aria-hidden': 'true', text: '\ud83e\udded' }),
        h('div', { class: 'grow' }, h('h3', { text: 'New to Jesus? Start here' }), h('div', { class: 'muted', text: 'A short five-step path' })),
        h('span', { class: 'chev', text: '\u203a' })),
      h('h2', { text: 'Modules' }),
      C.modules.map(function (m) {
        var md = modDone(m);
        return h('a', { class: 'card tap row', href: '#/m/' + m.id },
          h('div', { class: 'big-icon', 'aria-hidden': 'true', text: m.icon }),
          h('div', { class: 'grow' },
            h('div', { class: 'muted', text: 'Module ' + m.id }),
            h('h3', { text: m.title }),
            h('div', { class: 'muted', text: m.sub })),
          h('div', { class: md === m.lessons.length ? 'ok' : 'muted', text: md + '/' + m.lessons.length }));
      }),
      h('a', { class: 'card tap row', href: '#/respond' },
        h('div', { class: 'big-icon', 'aria-hidden': 'true', text: '🙏' }),
        h('div', { class: 'grow' }, h('h3', { text: 'Responding to Jesus' }), h('div', { class: 'muted', text: 'What to do with what you have learned' })),
        h('span', { class: 'chev', text: '›' }))
    ];
  };

  views.module = function (id) {
    var m = C.modules[id - 1]; if (!m) return notFound();
    return [
      h('div', { class: 'muted', text: 'Module ' + m.id }),
      h('h1', null, m.icon + ' ' + m.title),
      h('p', { class: 'muted', text: m.sub }),
      h('div', { class: 'card' }, h('strong', { text: 'Objective' }), h('p', { text: m.objective })),
      m.lessons.map(function (l) {
        return h('a', { class: 'card tap row', href: '#/l/' + l.id },
          h('div', { class: 'tag', text: l.id }),
          h('div', { class: 'grow' }, h('h3', { text: l.title })),
          h('span', { class: state.done[l.id] ? 'ok' : 'chev', text: state.done[l.id] ? '✓' : '›' }));
      })
    ];
  };

  views.lesson = function (id) {
    var l = lessonById[id]; if (!l) return notFound();
    var idx = lessons.indexOf(l), prev = lessons[idx - 1], nxt = lessons[idx + 1];
    var vs = verses(l.verses);
    var ta = h('textarea', { id: 'note', maxlength: MAX_NOTE, 'aria-label': 'My notes for lesson ' + l.id, placeholder: 'Write what you are learning…' });
    ta.value = state.notes[l.id] || '';
    ta.addEventListener('input', function () {
      if (ta.value) state.notes[l.id] = ta.value; else delete state.notes[l.id];
      save();
    });
    var doneBtn = h('button', { 'data-fid': 'done', class: 'btn block' + (state.done[l.id] ? ' done' : ''), 'aria-pressed': state.done[l.id] ? 'true' : 'false',
      text: state.done[l.id] ? '✓ Completed (tap to undo)' : 'Mark lesson complete' });
    doneBtn.addEventListener('click', function () {
      if (state.done[l.id]) delete state.done[l.id]; else state.done[l.id] = true;
      flush();
      if (state.done[l.id]) toast('Lesson complete');
      render();
    });
    return [
      h('div', { class: 'muted', text: 'Module ' + l._m.id + ' · Lesson ' + l.id }),
      h('h1', { text: l.title }),
      h('p', { text: l.summary }),
      h('div', { class: 'card' }, h('h3', { text: 'Key points' }), h('ul', { class: 'points' }, l.points.map(function (p) { return h('li', { text: p }); }))),
      h('h3', { text: 'Scripture' }), vs,
      h('div', { class: 'reflect' }, h('strong', { text: 'Reflect: ' }), l.reflect),
      l.tool ? h('a', { class: 'btn alt block', href: l.tool.to }, l.tool.label + ' →') : null,
      h('h3', { text: 'My notes' }), ta,
      h('div', { class: 'btns' }, doneBtn, h('button', { class: 'btn alt block', text: 'Share this lesson', onclick: function () { shareLesson(l); } })),
      h('div', { class: 'row' },
        prev ? h('a', { class: 'btn alt grow', href: '#/l/' + prev.id }, '← ' + prev.id) : h('span', { class: 'grow' }),
        nxt ? h('a', { class: 'btn grow', href: '#/l/' + nxt.id }, nxt.id + ' →') : h('a', { class: 'btn grow', href: '#/respond' }, 'Respond →'))
    ];
  };

  views.today = function () {
    var v = pool[dayIndex()];
    var btn = h('button', { 'data-fid': 'read', class: 'btn block' + (readToday() ? ' done' : ''), text: readToday() ? '\u2713 Read today' : 'I read it today' });
    btn.addEventListener('click', function () { if (!readToday()) { markRead(); toast('Streak: ' + plural(streakNow(), 'day')); } render(); });
    return [
      h('h1', { text: 'Verse of the Day' }),
      h('p', { class: 'muted', text: streakNow() ? '\ud83d\udd25 ' + plural(streakNow(), 'day') + ' streak \u00b7 best ' + state.streak.best : 'No streak yet. Read today\u2019s verse to begin.' }),
      verseBlock(v),
      h('p', { class: 'muted' }, v._l ? ['From ', h('a', { href: '#/l/' + v._l, text: 'lesson ' + v._l }), '. '] : '', refLink(v.ref)),
      h('div', { class: 'btns' }, btn),
      h('a', { class: 'btn alt block', href: '#/memorize' }, 'Practice memorizing verses \u2192')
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
      add(box, [chips, h('blockquote', null, p, h('cite', null, v.ref + ' (KJV)')),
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
        return h('a', { class: 'card tap', href: '#/iam/' + i.n },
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
      case 'me': tab = ''; fn = views.me; break;
      default: fn = notFound;
    }
    return { fn: fn, tab: tab, depth: p.length > 1 || ['respond', 'me', 'today', 'memorize', 'seeker'].indexOf(a) >= 0 };
  }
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
    Array.prototype.forEach.call(document.querySelectorAll('nav.tabs a'), function (a) {
      if (a.getAttribute('data-tab') === r.tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    backBtn.hidden = !r.depth;
    if (keepScroll) window.scrollTo(0, y); else { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    if (keepScroll && fid && /^[a-z0-9-]+$/i.test(fid)) { var fe = main.querySelector('[data-fid="' + fid + '"]'); if (fe) fe.focus({ preventScroll: true }); }
    lastHash = location.hash;
    renderedDay = todayStr();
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
