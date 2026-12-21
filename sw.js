/* itsAllaboutJESUS - sw.js (v1.1.1)
 * Cache-first for the same-origin app shell; network fallback; old caches purged.
 * Bump VERSION together with every versioned filename below on each release. */
'use strict';
var VERSION = '1.1.1';
var CACHE = 'iaaj-' + VERSION;
var SHELL = [
  './', 'index.html', 'styles_v1.1.1.css', 'content_v1.1.1.js', 'app_v1.1.1.js',
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  // CHANGED v1.1.1: addAll() went through the HTTP cache (GitHub Pages sends max-age=600), so a fresh release could precache a
  // stale index.html that points at deleted versioned files. cache:'reload' always hits the network; any failure aborts install.
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) {
      return fetch(new Request(u, { cache: 'reload' })).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return c.put(u, r); });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('iaaj-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never touch third-party requests
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      if (res && res.ok && res.type === 'basic') {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      if (req.mode === 'navigate') return caches.match('index.html');
      return new Response('', { status: 504, statusText: 'Offline' });
    });
  }));
});
