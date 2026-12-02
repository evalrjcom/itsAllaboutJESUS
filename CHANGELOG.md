# Changelog

## 1.0.1
- Fix: view froze when route changed while a note box had focus (render guard removed).
- Fix: `#/l/__proto__`-style ids resolved to Object.prototype; lookup map is now null-prototype.
- Fix: invalid `font: ... inherit` shorthand silently dropped on buttons (CSS).
- Fix: Back button could leave the app; now navigates to the parent screen.
- Fix: malformed `%` escape in a lesson URL threw; now shows "Page not found".
- A11y: gold text now meets WCAG AA contrast; removed `aria-live` that re-read the whole page each navigation.
- Add: "Updated, reload" toast after a service-worker update; cross-tab state sync; Auto theme-color follows OS.
- Content: reworded an unclear sentence in lesson 4.2.
- Tooling: check.js now rejects the invalid font shorthand.

## 1.0.0
- Initial release: 6 modules / 25 lessons, Seven I AMs Explorer, Beatitudes Heart-Check, Revelation Explorer, Ask Anything (8 Q&As), response page.
- PWA: offline cache, installable, dark mode, text size, notes with export.
- Hardening: strict CSP, no `innerHTML`, validated storage, release check script.
