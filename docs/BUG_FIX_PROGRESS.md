# Haku Press Studio bug fixes

> Historical verification record for the separate three-digit UI issue series. See [Bug backlog](../BUG_BACKLOG.md) for the current issue index.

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
- The shelf styling check in `tests/header_parity4266.py` passed in isolation. The initial duplicate SVG ID failure was fixed in the second pass.
- `tests/light.py` passed playback, PNG, animated GIF, supported WebM, state preservation and promo checks.

## Second pass — UI-004 through UI-023

- UI-004 fixed. The A/B panel was 1060 px wide at 1440×900 with 441 px proofs. It now uses 479 px proofs with a 12 px gap. Stock-specific centre highlights caused the 68/38 mismatch. Both adjustable previews now start from the active foil's level and Reset restores that level and 30°. Independent edits and stock-specific defaults outside Compare remain. Unsupported stocks keep the disabled slider. Tested changes to both stocks, independent adjustment, reset, card, tilt, white, apply and a 1660×910 PNG.
- UI-005 fixed. Edit Seal Back opens a sheet over the desktop inspector. It has a Close button and no longer dismisses on field clicks. The random action uses the Field Guide offline. It ignores estimates from replaced artwork and prioritises explicit traits over builder defaults. Randomising flushes pending edits before committing, so Undo recovers the preceding description. Selecting the inherited source clears the description override and follows the backing card layout. Reset clears all overrides, including stats and rumour, so a copy label would be misleading.
- UI-006 retain. The [Hokkaido Shrine Association](https://hokkaidojinjacho.jp/ritual-dwelling/qa-02/) describes inscriptions and two seals on Jingū Taima. [Taiwan's National Cultural Memory Bank](https://tcmb.culture.tw/zh-tw/detail?id=144000013379&indexCode=MOCCOLLECTIONS) documents a square stamp over two characters and another below the inscription. This supports intentional overlap, without implying a universal position or exact historical recreation. The studio places the square after the ink at 44–56% height, uses multiply on light stocks and scales it by the smaller dimension ratio. Retain the bottom hanko option for a clear centre. Tested main stamp bounds and preview/export geometry across four sizes, four layouts, three stamp styles and three text lengths. Not a physical print proof.
- UI-007 fixed. Studio uses bounded automatic widths for kit, spread and individual products. User resizing takes precedence until double-click reset. Create and phone layouts retain their own sizing. Eight views passed at all six sizes, including manual zoom on resizing.
- UI-008 accepted. At 1440×900 the wider inspector left 922 px for the rail and zero width for status. The existing View menu now activates below 1120 px of rail space. Long labels yield to autosave. Verified control hit testing and zoom, pan and View.
- UI-009 revised. Keep the backing card pane available because blank descriptions and mode inherit from it. The category subtitle identifies shared defaults and directs individual edits to Edit Seal Back.
- UI-010 retain. Primary product buttons stay in place and the secondary side choices follow the selected family. Removing this grouping would expose unrelated sides on phones. Product navigation tests passed.
- UI-011 accepted. Both seal faces now share square fit calculations and zoom caps. Refit after the new view mounts avoids measuring the previous padding. A later desktop gap rule was clipping the phone kit. Restored compact phone spacing.
- UI-012 and UI-022 revised. Reduced the category illustration from 74×48 to 56×36 and tightened surrounding gaps. Keep the category description, filter and action row. Titles use the existing 14 px scale and secondary text 11 px. Wider single-product panes give the text more room.
- UI-013 retain distinct button roles. Selected tabs and toggles expose pressed state. Primary commands are actions, while dashed boundaries mark editing targets.
- UI-014 fixed. Washi used a pale gold icon over pale pink. The selected mask now follows the label foreground, checked in all four themes.
- UI-015 retain. Back consumes navigation history. Home returns to the room grid. Cancel by Apply and the global desk exit both close the lab but remain accessible at opposite ends of long panels.
- UI-016 retain native checkbox semantics for proof flags and pressed buttons for action toggles. No evidence that converting them would solve a functional issue.
- UI-017 already handled in Create, Focus and collector display by the stage marks guard. Preserve Studio and production proof choices.
- UI-018 revised. Updated the back editor, context command, translated labels and hints. Keep print vocabulary in specialist outputs.
- UI-019 retain. Recent tools has at most five shortcuts and hides during filtering. Only the duplicate home shelf was removed.
- UI-020 revised. Shared sizing where practical, keeping neutral comparison backgrounds and the selectable Light table backgrounds for inspection.
- UI-021 retain the Japanese seals and illustrated identifiers. Removed the repeated Light table heading and redundant shelf instead of stripping identity.
- UI-023 fixed. Store initial advanced panel collapse state alongside the initialisation flag. Previously only the flag survived reloading. Clearing a search restores the user's collapsed panels.

Header Card follow-up: the repeated stamp used the same front ID prefix on both halves. Each now uses its own side prefix. The full header parity test passed after the fix. The sidebar return fixture now seeds a scroll offset because selecting Design deliberately scrolls to the top.

## Follow-up verification after 7c5090c

- `tests/studio_backlog.py` passed. Includes reload checks for default and manually opened advanced panels, all six editor interface languages, Undo, 144 stamp cases, foil comparison and 48 view/viewport combinations.
- `tests/studio4188.py` passed across four themes at 1440 and 390 px. Closing a search result now keeps it closed while the query stays the same. Clearing the filter restores saved choices.
- `tests/phone_studio4281.py` passed at 360, 375, 390, 412 and 430 px in English or Japanese. `tests/labrecent448.py` passed for the separate Recent tools navigation.
- `tests/canvas4130.py` passed against source, Pages and single-file HTML in a temporary build directory. These checks covered canvas behaviour before the final filter and trait-selection refinements. No deployment was made.
