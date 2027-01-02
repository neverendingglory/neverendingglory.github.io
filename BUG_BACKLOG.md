# Haku Press Studio · UI audit backlog

## Active seal PNG routing · current working tree

In Create and Finish, Copy PNG and Share PNG previously inherited print options that could hide foil or artwork. Both now include the finished seal without bleed. Back targets the seal back and Both sides places the front on the left. The isolated routing checks passed for all three views in both workspaces, including with transparent print output, excluded artwork and bleed enabled. ZIP packaging passed with two distinct PNG fixtures. Live clipboard, native sharing and browser rasterization checks remain open.

## Status and evidence

Record confirmed bugs here with build, viewport, reproduction, expected and actual behaviour, evidence and retest status. Keep product suggestions and pending workflow reviews in [BACKLOG.md](BACKLOG.md).

The entries below describe earlier builds. An implementation record alone does not establish that a fix passed retesting. Preserve the original IDs within each report.

| Source | Finding | Verification status |
|---|---|---|
| [UI audit A01](qa/ui-audit/UI_AUDIT.md) | Design Lab opens a tool at the previous home scroll position | Reproduced in v42.83. Compare with UI-04 below and retest separately. |
| [UI audit A02](qa/ui-audit/UI_AUDIT.md) | Inspect 4× foil detail has the wrong magnification | Reproduced in v42.83. Check grid scale separately from the earlier clipping fix. |
| UI-01 through UI-10 below | Original offline interaction findings | Implementation notes and per-issue checks follow. |
| [Artwork brief](qa/ui-audit/BUGFIX_Artwork_Workspace.md) BUG-01 through BUG-16 | Mixed findings and suggestions | Check original evidence before classifying an item as a defect. |
| [Older fixes](docs/BUG_FIX_PROGRESS.md) UI-001 through UI-023 | Separate report originally named `BUG_BACKLOG(2).md` | Preserve the three-digit IDs. UI-001 and UI-01 concern different defects. |

For the local Studio review, recheck the editor/face mismatch, duplicate back actions, clipped description selector and obscured reverse proof if those paths still exist. See the local [audit](qa/ui-audit/results/studio-review/STUDIO_AUDIT.md) and [second opinion](qa/ui-audit/results/studio-review/STUDIO_SECOND_OPINION.md). The generated evidence is excluded from Git.

## Historical audit scope

29 December 2026 · v42.83 · offline Playwright Chromium · default English sample project

P1 means an edit fails or the interface obscures essential work. P2 covers navigation and readability problems with workarounds. P3 covers consistency and discoverability. The linked [local gallery](qa/ui-audit/results/index.html) and [coverage report](qa/ui-audit/results/COVERAGE.md) are excluded from Git. Each route name below can be entered in the gallery search.

## Historical workflow changes through v43.03

**43.03 progress** - Removed repeated stock and pattern choices in Studio. Check the desktop Design Lab home at 1280 x 720 and 1440 x 900, including favourites. Verify the corner gallery, saved styles under Organise designs, and the three seal back layouts with custom text on desktop and mobile. These changes supersede the Studio picker decisions in 42.99 and 43.00.

**43.02 progress** - Consolidated appearance and download actions. Kept Asset Library as a direct shortcut to the shared browser. Kept the favourite-style comparison in Design Lab because it supports before/after previews and selective application. Check menu dismissal, focus return and mobile navigation during the visual review.

**43.01 progress** - Consolidated backing-card palettes, retained seal sync and moved batch header colourways to Artwork files > ZIP. Standard Header formats and A4 sheets use their existing export routes. Isolated ink and export binding checks passed. Verify visual layout, real downloads and navigation on desktop and mobile.

**43.00 progress** - Shared foil samples with Create and grouped Studio artwork replacement tools. Kept multi-slot editing, bulk import, proofing and print-run settings because they perform distinct tasks. Removed the duplicate Production wizard shortcut and shared the check status with Guided export. Verify the handoff at desktop and phone widths.

**42.99 progress** - Removed Studio kit themes and moved colour editing first. Kept user-saved styles and series inks for reuse across seals. Studio now shares the Create border sample picker and keeps independent border finishes under Fine adjustments. Static checks and isolated sample navigation passed. Desktop and mobile visual verification remains open.

- [x] Remove Studio's redundant Style Kit themes and consolidate overlapping style/palette presets into their appropriate existing home.
- [x] Review Studio's Border Pattern and Border Fill controls against the superior existing visual border browser used in Create. Reuse that browser for replacement choices; retain only distinct, useful fine adjustments.
- [x] Apply the same ownership review to foil, character and full-kit restyling controls. Studio should refine existing choices, not repeat Create.

## Implementation review · 29 December 2026

The issue descriptions and evidence below record the original behaviour. The working tree includes changes for UI-01 through UI-10 and the Artwork and Create review, BUG-01 through BUG-16. The latter includes layout preferences and enhancements. See the [48 before and after pairs](qa/ui-audit/results/after/index.html) for visual review.

| Area | Implementation | Verification |
| --- | --- | --- |
| UI-01, UI-03, UI-10 | Header font binding, section positioning and direct title editing in events-card.js, desk.js and direct-edit.js | Select a font, switch tabs and compare the stored value. Hit-test the Themes selector. Open the title field from the canvas context menu. |
| UI-02, UI-09 | Box and bag preview containment in printshop.css | Inspect box dimensions, switch views, flip the bag and open Bag Studio. |
| UI-04 through UI-08 | Nested Lab scroll handling, wrapping, ink contrast and mobile actions in workshop.js, atelier.js, events-sticker.js and printshop.css | Check Sashiko and Atlas labels, 4.5 to 1 quick ink contrast, and 44 px phone targets in Foil, Borders, Kit themes, Layers and Ofuda. |
| BUG-01 through BUG-08 | Lab navigation, help and Artwork tools in workshop.js, lab-home.js and printshop.css | Verify Fit and 2×, Before, brush undo and redo, draft recovery, discard confirmation, Apply, raster tracing and SVG restoration. Drafts are in memory for the current seal and artwork. Apply before replacing artwork or reloading. |
| BUG-09 through BUG-11 | Desk toolbar, sidebar and Fit behaviour in desk.js, app.js and printshop.css | Switch between Single, Compare and Grid with two test seals. Check Fit bounds and manual zoom after resizing. Small screens use View. |
| BUG-12 through BUG-16 | Comparison shortcuts, filter, workflow steps, guide and catalogue titles in create.js and pattern-names.js | Check Hanabishi, browse characters, open both comparisons, cancel and apply foil choices, undo and redo, page through 15 designs and open Menu → Quick guide. |

Run `python qa/ui-audit/review.py` from the repository root with Python Playwright, Chromium and Pillow. Set `CHROMIUM` to override the browser path. Supply widths as arguments to narrow the run. The checks use isolated offline contexts at the six audit sizes plus 1736×864. The gallery reads existing baseline traces and writes only under the ignored results/after directory. The new checks target these changes and do not replace the full discovery sweep. Physical printing, real file saves and other browser engines remain unverified.

## P1 · High

### UI-01 · Header Title Font shows a choice the project never receives

**Affected** — 1920×1080, 1440×900, 1366×768, 1280×720, 768×1024 and 390×844.

1. Open Studio → Edit Backing Card → Header.
2. Change Header Title Font from the default to Alfa Slab One. Visit Style and return to Header.
3. Compare the selector and stored card value. The selector shows Alfa Slab One while the card value stays empty. Chromium reports `TypeError: parseFn is not a function`.

**Evidence** — `font-change`, step 4, [phone](qa/ui-audit/results/390x844/font-change/9566b55789ec4755a2ad.jpg), [desktop](qa/ui-audit/results/1280x720/font-change/5ff9064c0ada07563457.jpg), [selector and card values plus stack](qa/ui-audit/results/390x844/font-change/trace.json).

**Recommendation** — Correct the argument order at `js/events-card.js:315`. The third parameter of `bindCard` is a parser. The caller supplies an options object. Use the existing font reload parameter and test the selected value, preview, undo and saved card together.

### UI-02 · Box controls cover the dieline and sheet dimensions

**Affected** — 390×844, with a smaller text collision at 768×1024.

1. Open Production → Box Dieline Studio with the default 100 mm cube.
2. Inspect the bottom of Flat Dieline. Switch to 3D Folded Preview.
3. At phone width, Box Dimensions and its selectors sit on top of the artwork. The net size runs through Finish & Packaging Extras. On tablet the net size touches the Box Dimensions heading.

**Evidence** — [Flat](qa/ui-audit/results/390x844/prod-btnProdBoxStudio/b193fc220ac35fcfda66.jpg), [folded](qa/ui-audit/results/390x844/box-preview/795c18a74e7cdd2b8dd6.jpg), [tablet](qa/ui-audit/results/768x1024/prod-btnProdBoxStudio/a63efaab2ce407c04cf1.jpg).

**Recommendation** — Reserve separate rows for the preview, wrapping net caption and controls in the portrait dialog. Let the controls scroll while retaining the footer. Check bounding rectangles in both modes.

### UI-03 · Studio section jumps put the requested fields behind the preview

**Affected** — 390×844 and 768×1024.

1. Open Studio → Edit Seal → Border. Tap Themes in the section shortcuts.
2. The visible controls start around the border or shape controls. The requested settings have scrolled underneath the preview. Scroll back up to reach them.
3. Repeat with Type → Name or Art & BG → Inks. On phone, attempts to tap Finish after Cleanup and Export after Ofuda also hit the artwork during automatic scrolling.

**Evidence** — `sections-seal`, step 4, [phone](qa/ui-audit/results/390x844/sections-seal/a3718f70344188bda13e.jpg), [tablet](qa/ui-audit/results/768x1024/sections-seal/13cd38998581d79b5cd9.jpg). The phone scrolled 932 px and the Themes button centre hit Single. The tablet scrolled 906 px.

**Recommendation** — In the section jump and active-section logic in `js/desk.js`, use the visible lower edge of the pinned stage, sheet handle and tabs when the document scrolls. Verify the requested heading and first control remain visible and hittable.

### UI-09 · Header Studio bag preview blocks its own toolbar

**Affected** — 390×844 and 768×1024. Partial overlap at 1280×720.

1. Open Header Studio from the product bar. Choose Bag view.
2. Tap Flip to back, then Full Bag Studio. On both portrait sizes the bag intercepts both taps. The product is also cropped at the top and bottom.
3. At 1280×720 the bag header overprints the lower part of the buttons, but their centres still respond.

**Evidence** — `header-brand`, step 2, [phone](qa/ui-audit/results/390x844/header-brand/cf25a2971d075cb65820.jpg), [tablet](qa/ui-audit/results/768x1024/header-brand/c7044fa0151b1bb39da3.jpg), [short desktop](qa/ui-audit/results/1280x720/header-brand/f5658d02b2d380b42843.jpg), [pointer interception log](qa/ui-audit/results/390x844/header-brand/trace.json).

**Recommendation** — Allocate space for the wrapping toolbar and caption before fitting the bag. Keep the transformed artwork inside that preview rectangle. Confirm each button receives taps at its centre and edges.

### UI-10 · Edit title text closes the context menu without opening an editor

**Affected** — 1920×1080, 1440×900, 1366×768, 1280×720, 768×1024 and 390×844 with a pointer.

1. In Create, select Seal. Right-click the front of the seal and choose Edit title text.
2. The menu disappears. Create stays on Design with no title field or inline editor. On an additional check at 390 and 1440 after more than a second, the title input still had zero width and the Quick Edit panel was absent.
3. Compare a direct desktop click on the title. This exposes the title field.

**Evidence** — `type-edit`, [before](qa/ui-audit/results/1440x900/context/9c961ab07f09f422dd62.jpg), [after](qa/ui-audit/results/1440x900/context/b28c237346e68e868d8a.jpg), [direct click](qa/ui-audit/results/1440x900/quick-canvas/86b5a5218f88dba63c38.jpg).

**Recommendation** — Route the command in `js/direct-edit.js` to the title editor and focus the field after switching to Character. Verify that both direct and context-menu entry let the user edit the same value.

## P2 · Medium

### UI-04 · Nested Lab tools inherit the previous scroll position

**Affected** — Sashiko at 390×844 and 768×1024. Coordinated suite at 390×844.

1. Open Design Lab → Surfaces, expand Pattern Sample Book, open a specimen and cancel. Scroll to Open Sashiko Studio and tap it.
2. The new tool starts down the page at the motif grid. The phone retains 777 px of scroll and the tablet retains 686 px.
3. On phone, open Design Lab → Releases and the coordinated suite. Its first screen starts partway through a sentence at 337 px.

**Evidence** — `patterns`, step 6, [phone](qa/ui-audit/results/390x844/patterns/f27619ea9075d0a00fdb.jpg), [tablet](qa/ui-audit/results/768x1024/patterns/017958fc8f5d8597c2a8.jpg), [suite](qa/ui-audit/results/390x844/nested-btnOpenCoordSuite50/98926501d5ca407a5a38.jpg).

**Recommendation** — On forward navigation, scroll the active Lab host to the new heading after layout. Save the prior position for Back.

### UI-05 · Colour Atlas labels escape their swatches

**Affected** — 1280×720, 1366×768, 1440×900 and 1920×1080.

1. Open Design Lab → Colourways → Japanese Colour Atlas.
2. Inspect the four colour roles under the preview. Secondary extends 20 px past its 139 px button. The pale colour names and hex values below the roles are hard to read and end in ellipses.

**Evidence** — `nested-btnJpColourStudio74`, step 3, [1440×900](qa/ui-audit/results/1440x900/nested-btnJpColourStudio74/650f98d3293715bd405c.jpg).

**Recommendation** — Use the compact control type scale, provide enough space for role names, and place colour metadata on a separate line with the theme’s secondary ink.

### UI-06 · Sashiko motif names extend beyond their buttons

**Affected** — 768×1024, 1280×720, 1366×768, 1440×900 and 1920×1080.

1. Open Design Lab → Borders → Sashiko Studio. Inspect Traditional Sashiko Motifs.
2. Hitomezashi runs 37 px outside its tile at 1280. The measured overflow at other affected sizes is 10–34 px. At 1280, Tatewaku also touches the adjacent tile.

**Evidence** — `borders-detail`, step 6, [1280×720](qa/ui-audit/results/1280x720/borders-detail/3ce302fd2aa802fea739.jpg).

**Recommendation** — Size columns for the longest label or allow wrapping within each tile. Retest every row in English and Japanese.

### UI-07 · White lettering disappears against light quick inks

**Affected** — 390×844, 1280×720, 1366×768, 1440×900 and 1920×1080. The colours are shared across breakpoints.

1. Open Studio → Edit Seal → Art & BG. Scroll to the quick inks under Japanese Colour Studio & Extractor.
2. Inspect the white glyphs on the ochre, blue and green chips. Solid-colour checks gave 1.93 to 1 for Kuchinashi, 2.50 for Wakakusa, 3.03 for Kitsune, 3.48 for Asagi and 4.32 for Uguisu.

**Evidence** — `sections-seal`, step 18, [desktop](qa/ui-audit/results/1440x900/sections-seal/36e045e003fa5040d119.jpg), [phone](qa/ui-audit/results/390x844/sections-seal/8b9dd92af116196f1680.jpg).

**Recommendation** — Choose a readable light or dark foreground from the swatch luminance and test for at least 4.5 to 1 on the small labels. Preserve the printed ink value.

## P3 · Low

### UI-08 · Phone action sizes vary substantially between adjacent tools

**Affected** — 390×844.

1. Open Design Lab → Foil. Compare the 34 px Reset, Cancel and Apply buttons with the 44 px workspace buttons. Repeat in Borders or Kit themes.
2. In Layers, Undo and Redo are 27×28 px. Open Ofuda Studio and compare the 29 px shuffle control and 36 px Done control.

**Evidence** — [Foil](qa/ui-audit/results/390x844/create/cc0e924e05c0fccbc31f.jpg), [Layers](qa/ui-audit/results/390x844/lab-Layers/5ed2c089b969878897d3.jpg), [Ofuda](qa/ui-audit/results/390x844/ofuda/53e3a643520417c326d5.jpg).

**Recommendation** — Match the phone workbench’s 44 px touch target where possible, especially for adjacent actions. Recheck wrapping and preview space. The measurements describe target size only.

## Artwork and Create review · 29 December 2026

The [supplied brief](qa/ui-audit/BUGFIX_Artwork_Workspace.md) preserves all 16 requests and acceptance checks. These BUG IDs are separate from the ten UI findings above. Priorities below reflect the brief. Each link shows the current build at 1440×900 unless indicated. Reproduce with the default seal. No implementation or after-state is claimed.

| ID | Priority | Reproduce and inspect | Assessment and next step |
|---|---|---|---|
| BUG-01 | High | [Lab → Artwork or Recent](qa/ui-audit/results/1440x900/lab-Recent/d966fe79a0e8e65402f2.jpg) | Repeated header confirmed. Both exit buttons close the Lab, but Cancel explicitly clears Builder and Character library drafts. Preserve discard semantics and accessible help. |
| BUG-02 | Medium | [Lab → Artwork](qa/ui-audit/results/1440x900/lab-Artwork/8e245ddc670e0285dcbe.jpg) | Layout review. Measure the gap and available inspector width before resizing the square preview. |
| BUG-03 | Medium | [Lab → Artwork → Vector artwork](qa/ui-audit/results/1440x900/lab-Artwork/8e245ddc670e0285dcbe.jpg) | Apply artwork copies the entire draft in workshop.js. Group it with whole-tool actions and keep tracing controls local. |
| BUG-04 | Medium | [Lab → Artwork → adjust sliders](qa/ui-audit/results/1440x900/fields-Artwork/ac635bfe33576db1fb90.jpg) | No visible numerical outputs in the template. Expose Head scale (20–125) and Omit tiny paths (0–80, default 8) with units and reset behaviour. |
| BUG-05 | Medium | [Lab → Artwork → Monster breakout](qa/ui-audit/results/1440x900/lab-Artwork/8e245ddc670e0285dcbe.jpg) | Import and cleanup are elsewhere. Link to the upload and touch-up tools or narrow the description. Preserve the fixed-mask explanation. |
| BUG-06 | Medium | [Lab → Artwork → Restore and Save](qa/ui-audit/results/1440x900/lab-Artwork/8e245ddc670e0285dcbe.jpg) | Restore requires an original SVG. Save requires current vector artwork. Explain both disabled states and verify trace, discard and undo with SVG and raster fixtures. |
| BUG-07 | Medium | [Lab → Artwork → Paint foreground](qa/ui-audit/results/1440x900/lab-Artwork/8e245ddc670e0285dcbe.jpg) | Brush size, erase, undo stroke and clear already exist in workshop.js. Zoom, pan, comparison and brush redo are enhancement candidates. The linked frame shows the entry state. |
| BUG-08 | Low | [Lab → Recent → scroll navigation](qa/ui-audit/results/1440x900/lab-Recent/d966fe79a0e8e65402f2.jpg) | Check selected-item visibility and keyboard access. A partial row at a scroll boundary alone does not establish a defect. |
| BUG-09 | High | [Create → Seal → Compare 2](qa/ui-audit/results/1440x900/seal-grid/c410eccc360a160271f8.jpg) | The mode selector is above the artwork. Evaluate the bottom toolbar with Single, Compare and Grid, including keyboard access and phone overflow. |
| BUG-10 | High | [Create → Seal → Single → Fit](qa/ui-audit/results/1440x900/seal-grid/fa7908a10161a16f9b4d.jpg) | Investigation. app.js caps normal Single at 135%, Grid at 100% and focused mode at 180%. This does not explain a reported 75% on its own. Reproduce at 1736×864 and compare usable stage bounds before changing Fit. |
| BUG-11 | Medium | [Create → Seal → inspect sidebar](qa/ui-audit/results/1440x900/seal-grid/fa7908a10161a16f9b4d.jpg) | All four desktop audit widths recorded a 356 px default sidebar. The reported one-third width may reflect a resized state. Test resize, collapse and reopen before changing defaults. |
| BUG-12 | Medium–high | [Create → Design → Customise](qa/ui-audit/results/1440x900/looks/2ef3ce29867716e9dbda.jpg) | Customise edits three featured collections. Compare foils exists. Borders has a sample book and inspector, but no dedicated Compare borders route was found. Resolve that scope before promising parity. Preserve featured preferences. |
| BUG-13 | Low | [Lab → Borders → Pattern Encyclopaedia → search Hanabishi](qa/ui-audit/results/1440x900/nested-btnOpenPatternEncyclopaedia40/a1f064b4d324b3ce2174.jpg) | The source catalogue already pairs the lowercase key with Hanabishi. The linked frame shows the entry point. Locate the reported lowercase detail rendering before altering display labels. Keep identifiers unchanged. |
| BUG-14 | Medium | [Create → Design → Favourites](qa/ui-audit/results/1440x900/looks/9ade0b1348286ad8175b.jpg) | Compact filter and pagination proposal. Preserve history, count, empty states and thumbnails. Coordinate with BUG-12 and BUG-15. |
| BUG-15 | Medium | [Create → Quick guide](qa/ui-audit/results/1440x900/looks/f4077306e0672e741924.jpg) | Start opens openStartScreen(), also reached from Menu. Preserve Quick guide separately when relocating onboarding. This supersedes the earlier relabelling suggestion. |
| BUG-16 | Medium–high | [Create → Character → Try characters & foils](qa/ui-audit/results/1440x900/art/238ebe93ae07a7d03650.jpg) | The existing starter gallery includes border and foil styles. Use character-only browsing and verify unchanged foil, text, placement and undo. Auto-match samples artwork and updates palette colours. Keep that dependency explicit when assigning workflow stages. |
