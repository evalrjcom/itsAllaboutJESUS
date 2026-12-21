# itsAllaboutJESUS (v1.2.0)

A mobile-first, installable, offline-capable web app: a six-module journey from God's Law to the New Creation.

**No build step, no dependencies, no tracking.** Pure HTML/CSS/JS served as static files (GitHub Pages ready).

## Modules
1. The Human Condition & God's Law: why we need a Savior
2. Who Is Jesus? The seven "I AM" statements
3. What Jesus Did: ministry & miracles
4. The Cross & The Empty Tomb
5. Physical & Historical Evidence
6. Following the King: the Beatitudes & Revelation

## Tools
- **Seven I AMs Explorer**: Greek text, Old Testament background, the human need each answers
- **Beatitudes Heart-Check**: worldly vs. Kingdom values, reflection prompts, private self-rating
- **Revelation Explorer**: chronological timeline focused on what Jesus does, with a respectful note on differing views
- **Ask Anything**: searchable, filterable answers to hard questions
- **Verse of the Day** with a daily streak, **Memorize Scripture** practice, and a **Seeker path** for newcomers
- Lesson notes, sharing, progress tracking, notes export, dark mode, text size, offline use

All progress and notes stay on the device (`localStorage`). Scripture: King James Version (public domain).

## Run / deploy
```
python3 -m http.server 8080      # then open http://localhost:8080
```
GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.
Install on a phone: open the site, then "Add to Home Screen".

## Files
| File | Purpose |
|---|---|
| `index.html` | Shell, CSP, nav |
| `content_v1.2.0.js` | All teaching content (data only) |
| `app_v1.2.0.js` | Router, views, state |
| `styles_v1.2.0.css` | Mobile-first styles, light/dark |
| `sw.js` | Offline cache (cache name carries the version) |
| `manifest.webmanifest`, `icons/`, `fonts/` | PWA install, bundled OFL fonts |
| `tools/check.js` | Release gate (`node tools/check.js`) |

## Releasing a new version
`node tools/bump.js X.Y.Z` renames the versioned files, updates every in-file version reference and adds a CHANGELOG stub, then runs `tools/check.js`. Fill in the changelog, run `python3 tools/e2e.py`, and open a PR. CI runs both checks on every PR.

## Content notes
Figures such as manuscript counts and "300+ prophecies" are commonly cited and approximate. Where scholarship is divided (minimal-facts empty tomb, Josephus's *Testimonium*, end-times timing), the app says so.

## Fonts
Bundled in `fonts/` under the SIL Open Font License (see the `LICENSE-*.txt` files there): Fraunces, Figtree and Gentium Plus (Greek subsets). Served from the same origin, so the app stays offline-first.
