# Haku Press Studio — Update Log

> Historical implementation briefs and completion records. Earlier task order, testing restrictions and delivery boundaries applied to their respective batches. See [Backlog](BACKLOG.md) for outstanding work.

## 2026-12-30 — Design Lab: Borders workspace redesign

**Status:** Implemented — awaiting visual and regression testing
**Target version:** 42.94

### Requested changes
- Remove local Search patterns and category filters; retain global search.
- Group the approximately 15 borders under understated category headings.
- Create a compact desktop catalogue with a large, stationary preview.
- Consolidate border application and favourite controls without losing functionality.
- Implement responsive mobile browsing.

### Implementation constraints
- Preserve existing functionality, Japanese aesthetic, modular architecture and versioning conventions.
- Work from the latest available source repository.
- Conserve usage capacity: no Playwright, screenshot galleries or comprehensive regression testing.
- Perform only lightweight syntax checks and existing project validation checks.
- Report changes, validation results and limitations.

### Completion record
**42.94 · Batch 1 · Implemented — awaiting visual and regression testing**

- Kept the full source catalogue of 28 borders (18 classic, 10 monster). Group headings replace both local filter systems. Global search and the separate foil and pattern searches remain.
- Compact pattern strips use the existing corner and band renderer. A sticky live preview groups Compare, Inspect, Favourite, Reset, Cancel and the existing plate/series actions. The current plate previews its actual corner and layout settings until a border is selected. Applying still sets matching corners and band mode.
- On narrower screens the preview sits above the catalogue. On short screens (600px high or less) it scrolls normally to leave room for browsing. F and I shortcuts, arrow keys, Home/End, the inspector, pattern guide, Sashiko and encyclopaedia remain. Contact sheet export includes all borders since there is no filtered subset.
- Changed js/galleries.js, js/pattern-names.js, js/workshop.js, css/printshop.css, css/tokens-base.css, DESIGN.md, PROJECT_MAP.md, CHANGELOG.md, VERSION, js/app.js, js/state.js, sw.js and UPDATE_LOG.md. Recorded workspace ownership and visual selection rules early for 005, 006 and 008.
- Passed node --check for all six changed scripts, git diff --check and python check_studio.py. No references to removed filter IDs remain in runtime JS or CSS.
- Deferred: verify preview stickiness, short screens, phone focus/scroll, theme contrast, all 28 motifs, keyboard selection, favourite persistence and inspector sync, compare/reset, undo, plate and series scope, PNG outputs, shared foil/pattern behaviour and global search. No browser or rendering checks run. Existing tests/patterns.py, tests/lab4176.py and tests/samplebook4235.py expect removed controls. Preserve them for acceptance review in the separate testing phase.
- Next batch: Updates 002–005 together, coordinating export ownership with 006. Updates 006–008 remain open.

---

## 2026-12-30 — Update 002: Studio UI consolidation and visual style selection

**Status:** Implemented — awaiting visual and regression testing
**Target version:** Next available build after Update 001
**Basis:** Review of three Studio Border screenshots.

### Objective
Make Studio a restrained Japanese printmaker's workbench, with artwork as the primary focus. Reduce duplicate controls, unnecessary scrolling and text-only aesthetic choices without removing editing capabilities.

### P1 — Border panel and visual presets
- Remove the duplicate seal shape dropdown; retain the eight visual shape buttons with accessible labels and selected states.
- Replace redundant border and corner-pattern dropdown/browser combinations with a selected thumbnail, name and clear Browse action. Preserve Match Border Style and all available options.
- Consolidate Full-Kit Theme Presets and Named Style Presets into one visual Styles interface outside the Border panel. Preserve their distinct application scopes and clearly communicate which products/properties will change.
- Replace text-only aesthetic preset lists with compact visual thumbnails showing the actual resulting style. Prioritise full-kit themes, named styles, border patterns, corner ornaments, border fills, foil textures and other appearance-driven selectors across Studio.
- Use consistent sample artwork and framing for comparable previews. Show paired front/back or kit components where relevant; allow larger inspection when necessary. Use existing renderers/assets rather than invented or misleading previews. Retain concise names and Japanese terminology as supporting labels, not the sole means of selection.
- Distinguish previewing a style from applying it. Show the current selection, preserve undo and avoid unintended changes to unrelated properties. Reuse existing Design Lab browsers rather than creating duplicate catalogues.
- Verify what S/M/L controls do; if they control browser thumbnail size, relocate them inside the browser. Do not remove meaningful artwork-size controls.
- Organise Border into Seal shape, Border pattern/fill, Corner ornaments and Fine adjustments. Collapse secondary controls by default, including border width, corner size, pattern density, keyline width, rail/band mode, lacquer inlays and woodblock treatment where appropriate. Preserve colour selection and all existing functionality.
- Standardise reset actions; remove duplicate reset controls only after checking their scope.

### P2 — Navigation and canvas controls
- Reduce the space occupied by Layers/Tools; investigate a compact layer toggle or collapsible layer panel.
- Separate product selection (Sticker, Card, Header, Ofuda) from viewing mode (Front, Back, Both sides). Preserve paired previews and consistent navigation state.
- Consolidate the floating canvas toolbar into a compact material selector and effects popover, retaining Clear, White, Black, Foil, foil selection, texture, 3D Tilt, Shimmer and Mat functionality. Verify whether controls affect artwork or preview before grouping them.
- Review the Studio Export tab against global Export and Production; consolidate duplicate actions while retaining unique configuration.
- Keep artwork stationary during sidebar scrolling; preserve rulers, zoom, pan, fit and 1:1 controls. Prevent new controls from shrinking the artwork unnecessarily.

### P3 — Consistency and Studio-wide review
- Reduce redundant introductory headings/descriptions, non-sequential numbered badges and excessive nested borders. Use whitespace and subtle dividers.
- Rename Type to Lettering or Typography, Art & BG to Artwork, and replace inconsistent Adv labels with clear advanced sections.
- Standardise spacing, capitalisation, selected states, focus states and sidebar scroll boundaries.
- Investigate the isolated Contour cut label and vertical line through the back artwork; establish their purpose before changing them.
- Apply the same audit to remaining Studio tabs: one canonical control per function, visual choices for appearance-driven options, progressive disclosure for advanced settings. Keep numeric and purely functional controls textual where appropriate.
- On mobile, provide responsive visual catalogues and touch-friendly controls without horizontal overflow or obscuring the artwork. Preserve keyboard accessibility, WCAG AA, reduced-motion support and all four themes.

### Implementation constraints
- Work from the latest available source; preserve modular architecture, Japanese aesthetic, untextured artwork preview and versioning conventions.
- Reuse shared components and lazy-load/cache thumbnails where appropriate; avoid adding substantial startup weight or duplicating renderers.
- Conserve usage capacity: no Playwright, screenshot galleries or comprehensive regression testing. Perform lightweight syntax and existing project validation checks only.
- Verify ambiguous controls in source before removal; report any deferred items, assumptions, changes and validation limitations.

### Acceptance criteria
- No duplicate selectors for the same property; appearance-driven presets are recognisable visually before application.
- Common border controls are readily accessible on desktop without traversing several screenfuls; advanced controls remain available.
- Product and view navigation are distinct; the artwork remains the dominant workspace element.
- Existing style application scopes, undo, favourites and editing capabilities remain intact.
- Responsive layout and accessible labels are retained; no new redundant browsers or toolbars.

### Completion record

**42.95 · Batch 2**

- Replaced the seal tabs with Style, Border, Lettering, Artwork and Background. Retained the compact Layers drawer and Tools menu. Separated Studio product choice from Front, Back and Both sides using the existing buttons and mode values. View now owns the guide checkbox. The vertical line on the back is the optional peel slit in renderStickerBackSVG, left intact.
- Style separates active seal plus bound card themes from named seal presets. Kit previews render the seal and both card faces before Apply. Saved presets keep seal and series actions. Confirm overwrite and deletion. Border uses the shape renderer for the eight main and eight additional silhouettes. Custom cutting opens the existing Cuts tool. Match is included in the visual corner browser. S/M/L affects thumbnail sizes only. Kept distinct per-field, section and specialist resets.
- Verify browser focus, selected and current states, hover previews, favourites, collapsed summaries, tab memory, all themes, short and narrow panels, paired views, pan, rulers, zoom, fit, 1:1, undo and saved presets. Check old projects with custom shapes and per-plate backing overrides.

---

## 2026-12-30 — Update 003: Studio Lettering and visual typography redesign

**Status:** Implemented — awaiting visual and regression testing
**Basis:** Review of four Studio Type screenshots.
**Dependency:** Coordinate with Update 002; reuse its shared visual browsers and sidebar conventions.

### P1 — Visual typography selection
- Rename Type to Lettering. Replace text-only font dropdowns and redundant Preview local/kanji/badge fonts links with selected-font samples and one shared visual font browser, targeting the appropriate artwork element and filtering by supported script.
- Render the user's actual text in available fonts, with accurate glyph coverage and fallback handling. Reuse Typography Studio capabilities rather than duplicating them; preserve any unique editing functions.
- Move browser thumbnail sizing and local font import (.ttf, .otf, .woff2) into the shared browser, after verifying existing behaviour and persistence.
- Offer visual lettering-effect presets using the actual title and existing renderer. Illustrative style directions include Shōwa Classic, Kaiju Impact, Gold Embossed, Manga Pop, Woodblock and Vintage Print; these are proposals, not confirmed existing presets. Preview before applying; preserve undo and unrelated settings.
- Replace text-only Hanko/crest frame selection with visual samples and reuse the existing Crest Browser where appropriate. Preserve custom Kanji/text entry and all crest modes.
- Add concise English glosses or accessible tooltips to Kanji shortcuts: 首 neck/head, 鬼 oni, 怪 strange/mysterious, 獣 beast, 魔 demon, 龍 dragon, 妖 supernatural, 魂 soul, 毒 poison, 呪 curse, 牙 fang, 頭 head. Verify contextual translations before release.

### P1 — Organise by artwork element
- Use compact collapsible sections: Main title, Japanese seal, Number badge, Nameplate, Vertical Japanese lettering. Show current values in collapsed summaries; keep common controls immediately accessible.
- Main title: text, optional subtitle, visual font/style selection and automatic fitting. Preserve collision avoidance and fitted-size feedback; show warnings when intervention is required rather than a permanent Ready badge.
- Group advanced controls under Fine adjustments: arch curve, font size, letter spacing, vertical position, 3D extrusion, gold outline, outer stroke, drop shadow, vintage plate shift, halftone, hand-set jitter, ink-trap soften and die-cut. Preserve all values, toggles and reset scopes; verify whether die-cut belongs in lettering or Production before relocating it.
- Japanese seal: text/crest mode, visual font and frame selection, Kanji shortcuts and brush thickening as an advanced adjustment.
- Separate number badge prefix/number and font from nameplate and vertical lettering. Hide dependent nameplate/vertical-lettering controls when disabled only if they are not shared with other products. Preserve shared business name and other project data.
- Rename Tategaki / Ofuda to Vertical Japanese lettering where it describes lettering rather than the Ofuda product; retain Japanese terminology as supporting text.

### P2 — Presentation and accessibility
- Remove redundant Typography & Crests introduction, non-sequential numbered badges and excessive nested borders. Rename Vertical Y to Vertical position; move Reset Lettering FX into its relevant adjustments section.
- Provide concise explanations for specialist print effects. Use consistent selected/focus states, labels, spacing and accessible controls across all four themes.
- Keep the paired artwork preview stationary and dominant. Support mobile browsing and touch-friendly controls without horizontal overflow. Preserve keyboard accessibility, WCAG AA and reduced-motion support.
- Reuse existing font assets/renderers; lazy-load and cache previews where practical. Avoid duplicating browsers or significantly increasing startup weight.

### Acceptance criteria and validation
- Users can recognise font, lettering and crest appearances before applying them; no duplicate selectors for the same property.
- Common lettering tasks do not require traversing several screenfuls; advanced controls remain available and existing project values are preserved.
- Verify shared text fields, automatic fitting, font import/persistence, die-cut semantics and Typography Studio capabilities in source before changing them.
- Follow Updates 001–002 constraints: preserve modular architecture, Japanese aesthetic and versioning; lightweight syntax and existing project validation only. No Playwright, screenshot galleries or comprehensive regression testing.
- Report assumptions, changed files, deferred items and validation limitations.

### Completion record

**42.95 · Batch 2**

- Grouped title, Japanese seal, number badge, nameplate and vertical lettering. Retained separate title fitting, overlap checks and typography editing. Fine adjustments include effect resets. The 1.2 mm rounded cut is a seal silhouette option in getDieCutPathData, now in Border. Nameplate and vertical text remain stored while disabled.
- Shared font chooser uses the target's options, current text, Typography Studio coverage metadata and lazy loading. Local font files follow the existing project serialization path. Known script conflicts can be filtered. Unknown and imported fonts can fall back, with no new binary font parser. Added contextual Kanji glosses, existing Hanko and Kamon galleries and three effects built from existing fields.
- Verify Japanese glosses and glyph coverage, offline fonts, local font round trips, fallback and focus return, fit warnings, all effect reset scopes, language changes and text visibility after switching plates.

---

## 2026-12-30 — Update 004: Studio Artwork, Colour and Background redesign

**Status:** Implemented — awaiting visual and regression testing
**Basis:** Review of six Studio Art & BG screenshots.
**Dependency:** Coordinate Updates 002–004 as one Studio UX refactor; reuse shared Design Lab browsers and existing renderers.

### P1 — Restructure navigation and ownership
- Replace Art & BG and its six nested Inks / Heads / Position / Cleanup / Finish / Background controls with clear Artwork and Background editing categories. Verify whether the current controls are tabs or scroll anchors; do not present scroll anchors as independent tabs.
- Proposed Studio categories: Style, Border, Lettering, Artwork and Background. Keep navigation compact and responsive; avoid adding another nested tab bar.
- Move title fill and extrusion shadow colours to Lettering; place gold trim and accent controls according to their verified scope. Put coordinated palettes and full-kit presets under Style, with explicit application scope.
- Remove redundant introductory headings, non-sequential numbered badges and unnecessary containers.

### P1 — Visual palette and finish selection
- Replace text-only Neon Sunset and Momiji-style palette selectors with swatches and rendered examples using the user's actual title/artwork. Preserve individual colour editing, hex values, eyedropper and palette extraction.
- Retain the existing 250 Japanese inks and reuse the Japanese Colour Studio & Extractor through one consistent entry point. Preserve series-wide application separately from current-plate application, with clear scope and undo.
- Show actual supported vinyl finish/grade options as comparable thumbnails of the same artwork, not unrelated photographs. Keep hue, temperature, vibrance, contrast, outline, contour and shadow controls under Fine adjustments. Do not invent unsupported finishes.
- Lazy-load/cache previews and reuse existing assets and rendering logic; avoid startup-weight regressions.

### P1 — Distinguish material, background and preview
- Audit Clear/White/Black/Foil, foil pattern, texture, 3D tilt, shimmer, mat, Background/Center Fill and Shōwa sunburst/speedlines controls. Establish which affect printed artwork, substrate or preview-only simulation before relocating or consolidating them.
- Use distinct sections for substrate/material, printed background and preview effects. Reuse the existing visual foil browser; move S/M/L preview sizing into the browser if verified to be thumbnail sizing.
- Move 48mm Print & Safe Guides into canvas View controls if confirmed to be non-exporting overlays. Preserve all rendering and export semantics.

### P2 — Artwork management, positioning and cleanup
- Group artwork library, import, bulk import and placement under Artwork. Preserve slots, per-plate assignment and bulk creation behaviour. Rename Heads where it unnecessarily restricts general artwork.
- Consolidate duplicate scale readouts while preserving precise input and increment controls; retain the 80% default, X/Y positioning, rotation, horizontal flip and reset. Prefer direct canvas dragging/resizing where compatible with existing architecture, with keyboard and numeric alternatives.
- Review Auto-avoid overlap, Protect title, Fix overlap and automatic title fitting together. Preserve distinct functions, avoid conflicting adjustments and maintain predictable undo.
- Group background removal, stray-bit removal, auto-trim/centering and touch-up brush under Cleanup. Reuse existing cleanup tools rather than duplicating them. Keep cleanup separate from vinyl appearance and printed background.
- Relocate Sample Seal Palette from Artwork to the shared palette workflow or a contextual artwork action without duplicating implementation.

### P2 — Export and project actions
- Move Save Portable HTML into project-saving actions; consolidate Cleaned Artwork ZIP and Save Clean PNG under appropriate export actions, retaining convenient contextual access where justified.
- Audit the Studio Export tab against global Export and Production before removing any unique capabilities. Preserve file formats, project state, export scopes and existing output behaviour.

### Acceptance criteria and validation
- Each control has a clear functional home; no duplicate selectors for the same property or misleading nested navigation.
- Aesthetic choices are visually recognisable before application; technical controls remain accessible without dominating the sidebar.
- Maintain stationary, large paired artwork previews, responsive mobile layouts, accessible labels, keyboard interaction, WCAG AA, reduced-motion support and all four themes.
- Verify actual source behaviour for scroll anchors, palette scope, cleanup, overlap protection, material/preview distinctions and export functions. The proposed structure is a design recommendation, not a verified implementation.
- Preserve modular architecture, Japanese aesthetic, project compatibility and versioning conventions. Lightweight syntax and existing project validation only; no Playwright, screenshot galleries or comprehensive regression testing.
- Report changed files, assumptions, deferred work and validation limitations.

### Completion record

**42.95 · Batch 2**

- Removed the six scroll anchors. Artwork retains library, bulk assignment, placement, cleanup and brush. Original range readout opens precise entry. Kept the 80% default, nudge and default buttons and direct canvas manipulation. Auto-avoid, title protection, explicit overlap repair and title fitting retain their original scopes.
- Reused inks, eyedropper, colour extraction and the existing Japanese Colour Studio. Kasane previews show the active plate's part of the sequence. Apply to seal uses that part and Apply Series cycles all palettes. Title inks and extrusion shadow live in Lettering. Shared trim and accent inks live in Style. Vinyl samples use the existing processor on draft artwork at reduced resolution, with no saved asset writes.
- Studio canvas retains surface, foil and effects. Foil opens the Background gallery. Texture stays with foil settings, tilt and shimmer remain preview effects. Printed centre, rays, speedlines and white-blocking choices retain their underlying fields. Portable HTML moved to Files. Clean PNG and cleaned artwork ZIP moved to Export.
- Verify artwork slot changes, bulk import, scale and placement, overlap interactions, cleanup/grade ordering, actual export versus preview colours, material selection, custom foil, colour extraction, undo and mobile scrolling.

---

## 2026-12-30 — Update 005: Studio Export removal and Production consolidation

**Status:** Implemented — awaiting visual and regression testing
**Basis:** Three Studio Export screenshots; actual duplication with Production and global Export requires source verification.
**Dependency:** Coordinate Updates 002–005 as a single Studio refactor.

### P1 — Consolidate ownership
- Remove the Studio Export tab only after auditing and migrating all unique functionality. Do not create another parallel export implementation.
- Production owns print-shop presets, physical dimensions, bleed, CutContour, CMYK/spot white, underbase/foil masks, gang-run layout, quantities, duplex sheets, proofing and preflight. Preserve distinct settings and output semantics.
- Global Export owns PNG, layered SVG/PSD, series ZIP, social/promo outputs and complete release kits, consuming shared Production settings where relevant. Preserve matched card front/back inclusion and all existing formats.
- Maintain one authoritative project print configuration and shared export handlers. Studio previews that state without introducing independent conflicting settings.

### P1 — Simplify global Export
- Organise by output intent: artwork files, print-ready files, social/promotional outputs and complete release kit. Route print preparation to Production rather than duplicating it.
- Make scope explicit (current design or series, applicable products and sides). Show only relevant format-specific controls, including resolution, transparency, uploaded artwork, font embedding and SVG text outlines. Preserve existing defaults and supported combinations.
- Show visual previews and dimensions for supported promotional formats; show release-kit contents before download. Separate proofing from final packaging.
- Remove hardcoded 48×48mm headings when size varies; make PNG download labels reflect transparency. Remove user-facing implementation details such as opentype.js. Verify supplier preset requirements and expose what applying a preset changes.
- Standardise primary actions, advanced disclosure, labels and accessibility; remove unnecessary numbered badges.

### P2 — Workspace boundaries
- Document in DESIGN.md: Create = quick design; Studio = visual refinement; Design Lab = reusable assets; Production = print preparation and validation; global Export = output generation.
- Proposed Studio categories: Style, Border, Lettering, Artwork, Background. Keep navigation compact and mobile-friendly. Preserve Japanese aesthetic and existing themes.

### Acceptance criteria and validation
- No unique export capability lost; existing projects, print configuration, output formats and scopes remain compatible. Verify handlers, defaults and state ownership before removing controls. Do not assume screenshot-visible controls are duplicates.
- Preserve modular architecture and versioning. Perform lightweight syntax and existing project validation checks only; no Playwright, screenshot galleries or comprehensive regression testing. Explicitly report unverified output fidelity and any migration limitations.
- Report changed files, assumptions, deferred items and checks performed.

### Completion record

**42.95 · Batch 2**

- Removed the seal and backing card Export tabs after mapping their controls. Production opens shared print configuration, masks, proof sheets, quantities and gang runs. Consolidated duplicate print profiles, font embedding, text outlines, CutContour, gang paper, matched cards, preflight and release-kit bindings. Retained separate bleed, resolution and output settings where distinct. Existing guide and quick actions use the existing export handlers.
- Export includes format-specific artwork controls, print-ready PDFs, promo layouts and dimensions, and release-kit contents. Promo thumbnails illustrate framing with active assets. They are approximate and do not simulate every motion frame or a complete series. PNG labels reflect the transparency flag. Supplier descriptions reflect stored presets only. Current supplier requirements have not been independently confirmed.
- Verify every format, profile application and restore, plate and series scope, matched and overridden backing cards, mask levels, bleed, spot channels, release ZIP contents, print and PDF dimensions, wizard links, packaging, promo fidelity and modal focus. No output files were rendered for this check.

### Shared batch 2 record · Updates 002–005

- Files changed across these four updates: index.html, styles.css, css/printshop.css, css/studio-choices.css, js/app.js, js/art-engine.js, js/atelier.js, js/desk.js, js/direct-edit.js, js/events-export.js, js/events-media.js, js/events-sticker.js, js/export-kit.js, js/galleries.js, js/header.js, js/lab-home.js, js/output.js, js/state.js, js/studio-choices.js, js/tpl-card-panes.js, js/tpl-modals.js, js/tpl-output.js, js/tpl-sticker-panes.js, js/ui-sync.js, js/workshop.js, sw.js, VERSION, CHANGELOG.md, PROJECT_MAP.md and UPDATE_LOG.md. The ownership rules in DESIGN.md from 42.94 still apply.
- Lightweight checks: JavaScript syntax, template nesting and ID inventory, local script paths, git diff --check and check_studio.py. No Playwright, screenshots, layout, export or regression runs. New interface strings need multilingual review. Existing tests are unchanged. Review legacy selectors in create.py, desk.py, export4168.py, inspector412.py, navigation406.py, preferences4218.py, preflight410.py, prepress465.py and presets4173.py before browser testing.
- Next: Update 006 Production workflow and paired proofing. Then 007 series management and 008 Design Lab. Production still has the original proofing shortcuts and guide until 006.

---

## 2026-12-30 — Update 006: Production workflow and proofing consolidation

**Status:** Implemented — awaiting visual and regression testing
**Basis:** Review of four Production screenshots.
**Dependency:** Coordinate with Update 005; do not simply transfer Studio Export clutter into Production.

### P1 — Workflow and shared configuration
- Organise the sidebar around Print specification, Print check, Proofing and Print run, with one primary Prepare print files action and a compact contextual Print Guide link. Avoid additional navigation tabs.
- Show provider/profile, applicable product dimensions, bleed and white ink choke in a compact specification summary with an Edit print settings action. Use the authoritative shared configuration from Update 005; distinguish per-product settings from project-wide settings.
- Unify Guided export and global Export through shared handlers and configuration; retain appropriate contextual entry points rather than independent workflows.
- Consolidate White ink & registration and Preview white mask into one proofing interface where compatible; group ICC colour proof and screen calibration while preserving their distinct functions. Provide trim, bleed and safe-area proofing. Clearly distinguish preview-only overlays from exported CutContour and crop marks.
- Retain project preflight, quantities, gang-run sheets and costs; surface actual validation status without implying checks have run when they have not.

### P1 — Paired production previews
- Include sticker front/back and backing card front/back in the combined kit view when applicable. Keep individual product views and preserve Header and Ofuda access.
- Use consistent compact plate labels, aligned artwork and dimension annotations. Preserve physical proportions and meaningful scale; distinguish Fit from calibrated 1:1 viewing.
- On wide desktops consider four horizontal assets where legible; on smaller desktops/tablets use paired rows; on mobile use accessible individual front/back views. Keep pan, zoom, fit and rulers functional without unnecessary artwork shrinkage.
- Replace tiny technical text over artwork with a consistent external legend for trim, bleed and safe-area overlays. Preserve existing guide accuracy and export behaviour.

### P2 — Reduce sidebar clutter and clarify ownership
- Reduce oversized buttons, redundant containers and inconsistent decorative headings; retain the restrained Japanese printmaker aesthetic.
- Audit the favourite star and remove it from Production only if it has no distinct useful purpose.
- Replace the eight individual Print Guide shortcuts and separate launch button with one contextual guide entry; preserve all ten existing guide topics and clearly identify educational demonstrations as non-mutating previews.
- Audit Die-cut shapes, Packaging generator and Box dieline studio against Design Lab. Place asset authoring in Design Lab and validation/output in Production; retain contextual links where useful. Do not remove unique functionality or duplicate implementations.
- Update DESIGN.md workspace ownership consistently with Update 005: Create assembles designs, Studio refines artwork, Design Lab authors assets, Production validates/proofs/prepares print jobs, and global Export generates outputs using shared settings.

### Acceptance criteria and validation
- No loss of export formats, print settings, proofing tools, packaging functions or project compatibility. Verify source handlers and state ownership before consolidating screenshot-visible controls.
- Combined kit previews show applicable paired assets; labels and guide legends are consistent; responsive layout preserves artwork visibility and accessible controls across all four themes, WCAG AA and reduced-motion support.
- Preserve modular architecture, existing rendering semantics and versioning conventions. Reuse existing components and avoid unnecessary startup weight.
- Lightweight syntax and existing project validation checks only; no Playwright, screenshot galleries or comprehensive regression testing. Report unverified visual behaviour and output fidelity, changed files, assumptions and deferred items.

### Completion record

**42.96 · Batch 3**

- Grouped project profile and product dimensions, bleed, choke and output marks above Print check, Proofing and Print run. Prepare print files uses the same Guided export handler as global Export. The check displays results only after preflight and requests rechecking after history changes. No result is persisted across reloads.
- Split the existing output dialog by intent. White ink combines the live mask switch, layer and choke settings, mask exports and a link to the full registration inspector. ICC and calibration remain separate. Guide switches use the existing overlay controls. Guide text moved outside Production kit artwork. One Print Guide entry opens all ten non-mutating demonstrations. The star opens the shared Favourites and recent designs shelf, so it remains.
- Four plates use a common scale in Production. Fit selects a row, paired rows or a scrollable column by available stage width. Each caption opens that face. Card proofs retain 3 mm margins even if card export bleed is disabled. The dimensions on the captions refer to trim. Existing Studio and Create pairs are unchanged.
- Packaging & cutting in Design Lab groups Bag Studio, Packaging generator, Die-cut shapes and Box dielines. Original editors and exports remain accessible. This also addresses part of 008.
- Changed js/production.js, js/atelier.js, js/app.js, js/stage.js, js/state.js, js/ui-sync.js, js/export-kit.js, js/output.js, js/tpl-output.js, js/lab-home.js, js/workshop.js, css/printshop.css, index.html, sw.js, VERSION, PROJECT_MAP.md, CHANGELOG.md and UPDATE_LOG.md.
- Passed node --check for 12 scripts, check_studio.py, git diff --check and static checks for referenced modules, output groups, four plate types and version markers. No browser or export runs. Prior tests interface4126.py, mirrors4221.py, prepress460.py and print_education4241.py reference replaced controls. Tests kept unchanged.
- Deferred: confirm plate scale against a physical ruler after calibration, compare Fit at 390–1920 px, pan and caption focus, guide and mask alignment with bleed on/off, colour proof and registration, check status after edits and undo, registration PDF, duplex sheets, quantities, costs, all guide topics, Lab return paths, translated labels and theme contrast. Output fidelity and supplier requirements remain unverified.
- Next: Update 007 series management, then 008 Design Lab. Repository-only delivery. Do not generate release archives for these batches.

---

## 2026-12-30 — Update 007: Series management and visual design selector

**Status:** Implemented - awaiting visual and regression testing
**Target version:** 42.97
**Basis:** Review of the Production Series dropdown screenshot.

### P1 — Contextual design selector
- Replace the generic Series trigger with the active design number, name and series count. Display artwork thumbnails and a clear current selection in the dropdown.
- In Studio, provide Add new design, Duplicate current design and Manage series. Consolidate numbering, style synchronisation, batch editing, reordering and destructive actions into the dedicated management interface, where supported by existing functionality.
- In Production, retain design selection, print quantities and batch print/export; remove creative editing and destructive actions from this workspace after verifying their alternative entry points.
- Replace cryptic labels (01..N, Batch, Del, Reset) with explicit action and scope labels. Verify their actual handlers and the adjacent unlabelled icon before changing them.
- Anchor the menu to its trigger, support keyboard navigation and mobile layouts, and use restrained destructive-action styling with appropriate confirmation and undo where supported. Preserve existing project data and numbering semantics.

### Acceptance criteria and validation
- Preserve all unique series operations, shared state and existing project compatibility; reuse existing artwork thumbnails and components. Maintain Japanese aesthetic, four themes, WCAG AA and modular architecture.
- Lightweight syntax and existing project validation checks only; no Playwright, screenshot galleries or comprehensive regression testing. Report changed files, assumptions and limitations.

### Completion record
**42.97 - Batch 4**

- Studio and Production share a selector with the badge number, title, count and project artwork. Designs without artwork use the existing colour swatch. The sidebar toggle and favourites shelf retain their separate functions.
- Studio offers Add, Duplicate and Manage series. Management includes keyboard and drag ordering, comparison, Series names, renumbering, style transfer, data import/export, reset and deletion. Moving designs preserves badge numbers. Explicit renumbering retains prefixes. Confirmations precede bulk overwrites, reset and deletion. Changes use the existing history.
- Production routes to quantities and costs, gang-run sheets and the complete series kit. Creative series actions remain in Studio. Create retains its multi-design strip.
- Changed index.html, css/printshop.css, js/ui-sync.js, js/desk.js, js/atelier.js, js/direct-edit.js, js/events-sticker.js, js/i18n.js, js/app.js, js/state.js, sw.js, VERSION, CHANGELOG.md, PROJECT_MAP.md and UPDATE_LOG.md.
- Passed node --check for all nine changed scripts, git diff --check and python -X utf8 check_studio.py. No remaining runtime references to addPlate98 or the retired strip caches.
- Deferred visual and interaction checks for phone menu placement, keyboard focus, drag ordering, undo, shared and custom backing cards, output scope, translated text and contrast across the four themes. No Playwright or gallery run.
- Next is Update 008, Design Lab organisation and visual-first consistency.

---

## 2026-12-30 — Update 008: Design Lab organisation and visual-first consistency

**Status:** Implemented - awaiting visual and regression testing
**Target version:** 42.98
**Basis:** Review of two Design Lab landing-page screenshots.

### P1 — Preserve identity and clarify tool ownership
- Retain the seven illustrated category cards, Japanese numbering, existing colour identities and restrained printmaker aesthetic. Refine rather than rebuild the landing page.
- Consolidate Foil and Compare foils into a shared visual browser with comparison mode where compatible. Audit Artwork, Vectors and Layers for a shared artwork workspace; consolidate Layout check and Card fit where appropriate.
- Move Die-cut shapes into Packaging & Cutting; group Bag Studio, Packaging generator and Box dielines there. Keep production-specific validation and output in Production.
- Integrate Series names with Update 007 and share the existing Studio Variations interface. Audit Kit themes versus Templates and Favourites versus Asset Library; consolidate only genuine overlaps. Distinguish Light table creative preview from Production proofing.
- Remove the redundant Production back button from the Design Lab landing page, retaining necessary contextual return navigation within tools.
- Proposed categories: Character Workshop; Borders & Seals; Lettering; Colour & Foil; Packaging & Cutting; Collections & Assets; Photo Studio. Preserve all unique tools and discoverability.

### P1 — Permanent visual-first selection rule
- Update DESIGN.md: visual design choices must show representative rendered previews rather than relying solely on names. Use existing renderers and assets; avoid duplicate rendering implementations and unnecessary startup weight.
- Provide actual border and foil thumbnails, font samples using the current monster name, rendered Hanko and crest examples, colourway swatches with applied examples, die-cut silhouettes, complete kit mockups, vintage effect before/after previews, packaging mockups and scene/lighting thumbnails.
- Keep descriptive accessible labels, clear selected states and keyboard/touch support. Use lazy rendering or loading for expensive previews; respect reduced-motion preferences. Coordinate with earlier visual-selector updates.

### P2 — Compact responsive landing page
- Reduce decorative banner heights by approximately 30–40% where appropriate; reduce excess card whitespace and avoid forcing sparse cards to excessive heights. Aim to show all seven categories on a typical desktop viewport where legibility permits, without shrinking controls or clipping content.
- Use responsive category layouts with accessible touch targets and no horizontal overflow on mobile. Preserve existing illustrations, theme tokens and consistent spacing across all four themes.

### Acceptance criteria and validation
- Verify source handlers, state ownership and distinct functionality before consolidation; screenshot-visible overlap alone is not proof of duplication. Preserve existing projects, unique tools and navigation paths.
- Maintain modular architecture, versioning, WCAG AA, reduced-motion support and startup performance. Do not introduce new dependencies merely for visual previews.
- Lightweight syntax and existing project validation checks only; no Playwright, screenshot galleries or comprehensive regression testing. Report changed files, assumptions, deferred items and unverified visual behaviour.

### Completion record
**42.98 - Batch 5**

- Retained all seven illustrations, chapter numbering and room colours. Banner heights now range from 62 to 90 px. Cards size to content. Collections & Assets contains the existing Asset Library button. The Production return button is hidden on Lab home only when arriving from Production.
- Artwork groups editing, vector conversion and layers. Layout check and Card fit share navigation but retain distinct clearance and pocket checks. The foil browser passes the proposed stock to comparison A without applying it. Secondary destinations remain available through the rail, search, favourites and mobile selector.
- Kept reusable project templates separate from coordinated kit styles, and saved style favourites separate from the asset catalogue. Series names and Variations already share their Studio handlers. Packaging & Cutting retains all four destinations from 006. Light table is a creative preview. Production owns print validation and proofing.
- Shared the seal and backing-card renderer and ink swatches with Studio. Added on-demand Japanese typeface, Hanko, packaging, scene and lighting choices. Retained the existing foil and border books, crest gallery, contour preview, and Original/Preview switch for vintage effects. Documented the permanent selection rule in DESIGN.md.
- Changed js/lab-home.js, js/workshop.js, js/foils.js, js/atelier.js, js/galleries.js, js/studio-choices.js, js/japanese.js, js/project-hub.js, css/printshop.css, DESIGN.md, PROJECT_MAP.md, CHANGELOG.md, UPDATE_LOG.md, VERSION, js/state.js, js/app.js and sw.js.
- Passed node --check for all 11 modified scripts, python -X utf8 check_studio.py and git diff --check. No new dependencies or test changes.
- Packaging samples use a representative first serial and standard box dimensions. Scene and light samples are square. Check the full preview for edited dimensions, text and final framing. Visual fit, keyboard and touch interaction, localisation, theme contrast, reduced motion, preview and output fidelity, navigation and project regression checks remain unverified.
- All eight implementation updates are recorded. Stop here for the separate final test phase. No Playwright run or screenshot gallery in this batch.
