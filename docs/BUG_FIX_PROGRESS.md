# Haku Press Studio bug fixes

First pass against BUG_BACKLOG(2).md, 29 December 2026. Measurements are CSS pixels in offline Playwright Chromium.

## UI-001 — Fixed

Artwork used the full width of its grid column even when the square exceeded the available height. At 1280×720 it extended to y=728. The preview now ends at y=681 and stays square. The settings stack below it at tablet and phone widths. Rendering and export code are unchanged.

## UI-002 — Fixed

Removed the recent studios group and create its parent only when favourites exist. The separate Recent tools navigation and history remain. Verified return navigation with and without favourites, no empty shelf, and all eight rooms and 35 links.

## UI-003 — Fixed

The shared preview width cap applied to a landscape canvas. Light table now accounts for the canvas aspect ratio and uses a narrower settings column without the duplicate heading. Side by side grew from 432 to 635 pixels at 1280×720 and from 287 to 370 pixels at 390×844.

## Verification and next steps

- `tests/lab_preview_fit.py` passed at 1920×1080, 1440×900, 1366×768, 1280×720, 768×1024 and 390×844. Checked resizing, fit, stacking, horizontal overflow, paint and undo, scale, tracing, SVG restore, apply, all five Light table views, lighting and white controls, and home without favourites.
- `tests/lab4176.py` passed at desktop and phone widths across four themes, including favourite navigation.
- The shelf styling check in `tests/header_parity4266.py` passed in isolation. The full script stopped earlier on duplicate SVG IDs in a repeat-back header card with automatic title styling. Investigate separately.
- `tests/light.py` passed playback, PNG, animated GIF, supported WebM, state preservation and promo checks.

Continue with UI-004 (Compare foils). UI-004 through UI-007 remain open. UI-008 through UI-023 still need the source backlog's individual triage before implementation.
