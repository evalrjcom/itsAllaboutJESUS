# itsAllaboutJESUS (v1.0.0)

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
- Lesson notes, progress tracking, notes export, dark mode, text size, offline use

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
| `content_v1.0.0.js` | All teaching content (data only) |
| `app_v1.0.0.js` | Router, views, state |
| `styles_v1.0.0.css` | Mobile-first styles, light/dark |
| `sw.js` | Offline cache (cache name carries the version) |
| `manifest.webmanifest`, `icons/` | PWA install |
| `tools/check.js` | Release gate (`node tools/check.js`) |

## Releasing a new version
Rename the three versioned files, then update the version in: `sw.js` (`VERSION` and `SHELL`), `index.html` (comment and links), `content_v*.js` (`version` and header), `app_v*.js` (`VERSION` and header), `styles_v*.css` header, `manifest.webmanifest`, this README title, and `CHANGELOG.md`. Run `node tools/check.js`; it fails on any stale reference.

## Content notes
Figures such as manuscript counts and "300+ prophecies" are commonly cited and approximate. Where scholarship is divided (minimal-facts empty tomb, Josephus's *Testimonium*, end-times timing), the app says so.
