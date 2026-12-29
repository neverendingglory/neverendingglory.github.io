# Haku Press Studio · UI audit backlog

29 December 2026 · v42.83 · offline Playwright Chromium · default English sample project

P1 means an edit fails or the interface obscures essential work. P2 covers navigation and readability problems with workarounds. P3 covers consistency and discoverability. The linked [local gallery](qa/ui-audit/results/index.html) and [coverage report](qa/ui-audit/results/COVERAGE.md) are excluded from Git. Each route name below can be entered in the gallery search.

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



