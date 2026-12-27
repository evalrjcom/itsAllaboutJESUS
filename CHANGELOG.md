# Changelog

## 1.3.0
- New: the Gospel is the first card on the home screen: "Saved by grace, through faith, in Jesus alone" with a short explanation.
- New: Gospel page (`#/gospel`): the good news in five steps (Ephesians 2:8-9, Romans 5:8, 1 Corinthians 15:3-4, John 14:6, Acts 4:12), why knowing, loving and following Jesus grows faith in Jesus alone, and a simple prayer.

## 1.2.0
- UI/UX overhaul: "illuminated manuscript" design language: warm vellum (and a candle-gold night mode), gold-leaf accents, one pigment per module, grain texture, floating blurred tab bar.
- Typography: Fraunces (scripture and headings), Figtree (UI), Gentium Plus (Greek), bundled in `fonts/` (SIL OFL, licences included) and precached for offline use; no external requests, CSP unchanged.
- Home: "Continue" button resumes your last lesson, verse-of-the-day preview with streak badge, quick-action tiles, modules with colour and progress bars, dismissible welcome card.
- Lesson reader: drop-cap intro, numbered key points, reading-progress bar, contextual header title, "Up next" card after completing, gold spark and haptic on completion, module-complete toast.
- Settings: Install-app button (Android/Chromium) and Add-to-Home-Screen hint (iOS).
- Replaced emoji tab icons with inline SVG icons; per-page `document.title`; staggered page-enter animation (respects reduced motion); print styles.
- State: validated `last` and `welcomed` fields (backwards compatible).

## 1.1.1
- Fix (offline): service worker precached through the HTTP cache and could store a stale index.html after a release; now uses `cache: 'reload'`.
- Fix: a streak date in the future (timezone/clock moved back) wiped the streak; it is now treated as today.
- Fix: keyboard/screen-reader focus was lost on every Memorize tap, lesson toggle and settings chip; focus is now restored.
- Fix: app left open overnight kept yesterday's verse/streak; refreshes when it returns to view on a new day.
- Fix: share link was `null/...` on file:// pages; Memorize "Back" now returns to the verse.
- Fix: memory-blank order used a float LCG that overflowed 2^53; now 32-bit integer math.
- Mobile/a11y: landscape notch safe areas, 16px minimum input size (no iOS focus-zoom), no double-tap zoom delay, `color-scheme` meta, removed portrait orientation lock.
- Content: softened the dating claim for the 1 Corinthians 15 creed.
- Tooling: check.js enforces `cache: 'reload'`; bump.js no longer rewrites "NEW/CHANGED/FIX vX" provenance comments (it had relabelled 1.0.1 changes as 1.1.0).

## 1.1.0
- New: Verse of the Day with a reading streak (local-date based, validated storage).
- New: Memorize Scripture mode: 3 difficulty levels, tap-to-reveal blanks, "I know this" tracking.
- New: Seeker path: a five-step, jargon-free route for newcomers.
- New: Share button on every lesson (native share sheet, clipboard fallback).
- Settings page shows streak and memorized count; reset clears them too.
- Fix: stray gold focus ring around the page after navigation (present since 1.0.0).
- Tooling: check.js validates the seeker path and that Verse of the Day has verses.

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
