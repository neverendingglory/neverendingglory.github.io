# Haku Press Studio (`neverendingglory.github.io`)

Offline-first web application for designing and exporting print-ready Japanese-style prism sticker seals, sofubi toy header cards, backing cards, *uragaki* liners, and A6 authenticity certificates.

## Architecture & Key Files
- `index.html`, `styles.css`, `manifest.webmanifest`, `sw.js`
- `js/`: modular scripts including `stage.js`, `svg-sticker.js`, `svg-card.js`, `header.js`, `bag.js`, `layout.js`, `art-engine.js`, `export-kit.js`, `export-promo.js`, `project-hub.js`, `ui-sync.js`, `i18n.js`
- `fonts/`: local `.woff` slices (including `Yuji Boku` and `Dela Gothic One`)
- `tests/`: Playwright verification scripts
- `bundle.py` & `deploy.py`: single-file bundle and Pages build scripts

## Conventions & Guardrails
- Keep the app working offline with zero external runtime dependencies; do not add CDN links.
- Preserve 6-language UI strings in `js/i18n.js` when adding user-facing labels.
- Avoid duplicate HTML IDs across `index.html` and `js/tpl-*.js`, and avoid duplicate top-level `const`/`let`/`var`/`function` declarations across `js/*.js`.
- Keep CSS braces balanced and bump version strings consistently (`sw.js`, `deploy.py`, `README.md`) when shipping a release.
- Prefer small, targeted edits; if `main` is used directly, keep changes reversible and verify `bundle.py` / `deploy.py` before publishing.
