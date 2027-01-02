# Haku Press Studio — project map

Use [VERSION](VERSION) for the working version and [DESIGN.md](DESIGN.md) for current workflow ownership. Paths start beside `index.html`. JavaScript filenames below live in `js/`. Internal Studio and Production code remains for compatibility. Production stays hidden.

## Current navigation

- `mountCreateSidebar` in `js/create.js` owns `#createStepNav`. Keep saved step IDs stable. Desktop (≥1200 px) opens on Creature (1), followed by Foil (0), Border (3) and Seal Back (2). Below that breakpoint the order is Design (0), Creature (1), Seal Back (2). `createInspectors` moves existing nodes and restores them on teardown.
- `sampleRow99` drives foil, border, corner and font thumbnails. Hidden desktop selects still carry bindings. `buildFoilSampleSvg97` lives in `js/stage.js`. See `js/galleries.js` for corners. Check paging without edits and selection with undo.
- `mountSealGuide` opens `openFieldGuide43`. Advanced lettering, corners and artwork route via `openSealEditor` in `js/lab-home.js`. Preserve the remaining advanced back route.
- `mountFinishSidebar` uses `#createSealSize` and the shared `#selStickerMm` setting. Finish PNGs use 2048 x 2048 pixels without bleed. Verify front, transparent front, reverse and both sides, separately from bleed-aware Export.
- Run `python tests/create_inspectors.py` for desktop Create. Earlier coverage includes `tests/create4185.py` and `tests/create4128.py`. Check older routes against current selectors.
- `syncProductFamily` in `js/lab-home.js` groups `#headerViewModes` into 4 families (`kit`, `seal`, `card`, `packaging`) with hairline dividers and secondary view pills (`#btnModeStickerBack`, `#btnModeCardBack`, `#btnModeSpread`, plus `#headerCardQuickBar90` in `#stageSurfaceBar`). `scheduleAutoCenter90` in `js/app.js` keeps views centred on mode/sidebar transitions, and `syncModeUI` + `.ctab-btn`/`.stab-btn` + clickable `.plate-caption71` captions keep the Studio Category Banner, specimen highlights, and single-face card previews synchronised. Test with `tests/productnav4190.py`, `tests/navigation4127.py`, and `tests/canvas4130.py`.
- `renderLabHome63` in `js/lab-home.js` links to the existing tool IDs in `js/workshop.js` with `LAB_TOOL_DESCRIPTIONS76`, larger inline SVG icons (`getLabToolIconSvg76`), and a Favourite shelf and separate recent tool tracking (`getFavLabTools76`, `toggleFavLabTool76`, `getRecentLabTools76`). Specialist editors keep interactive breadcrumbs (`#lblLabPath`), tool context banners (`#labToolContext76`), consistent Apply/Cancel/Reset controls, and editing-position return (`_syncWorkspaceAfterLabClose` in `js/atelier.js`). Test with `python tests/workspace4163.py` and `python tests/lab4176.py`.

## Find the right file

| Task | Start here | Follow only if needed |
|---|---|---|
| Create form, store name, starter looks | `create.js` → `mountCreateSidebar` | `starter-gallery.js`, `collections.js` |
| Workspace, chrome, and product navigation | `app.js` → `init`, `syncModeUI` | `create.js` → `restoreSidebarTabs`, `shelf.js`, `catalogue.js` |
| Inspector fields, exact values, sidebar width | `desk.js` → `installSidebarUx`, `installStudioRedesign88`, `installContextualControls91`, `installInspector129` | `tpl-sticker-panes.js`, `tpl-card-panes.js`, `tpl-modals.js` |
| Zoom, Fit, pinch, pan | `app.js` → `updateZoom`, `applyFitZoom`, `centerDesk` | `stage.js` → `buildPlateCaptionHtml71`, `syncSelectedProductHighlight71`, `desk.js` → `#stagePresentBar71` |
| Drag, snap, selection, inline edits | `stage.js` → `bindInteractiveStageFeatures` | `direct-edit.js`, `quick-edit.js`, `composer.js` → `renderLayersPanel`, `alignLayerObject82`, `distributeLayers82`, `snapLayerCoord82` |
| Seal face, title, head, liner back | `svg-sticker.js` → `renderStickerSVG`, `renderStickerBackSVG` | `computeArchedTitleLayout`, `fitDefaultHead`, `computeProtectTitlePlan`, `applyProtectTitleFix`, `layout.js` |
| Backing card, embedded seal, QR | `svg-card.js` → `renderCardFrontSVG`, `renderCardBackSVG` | `computeCardBackLayout`, `catalog.js` → `getQrMatrix` |
| Header, Ofuda, Senjafuda, tuck box | `header.js` → `openHeader42`, `checkFoldCollisions42`, `renderFoldCheckOverlay42` | `svg-card.js` → `renderHeaderCardSVG`, `renderOfudaStripSVG` (`ofudaBrandShort`), `renderTuckBoxDielineSVG` |
| Bag mockup and staples | `bag.js` → `computeBagLayout`, `getStaplePositions` | `header.js` → `geometry42`, `hardware42` |
| Japanese type, lettering, vertical text | `japanese.js` → `renderTypographyStudio75`, `analyzeTitleCollision75`, `autoFitStickerTitle75`, `svg-sticker.js` → `tategakiGlyphTransform` | `typefaces.js`, `fonts/`, `export-outlines.js` |
| Foils, inks, patterns, crests | `foils.js`, `inks.js` → `openInkLibrary`, `renderJapaneseColourStudio74` (Japanese Colour Atlas with brightness/saturation filters, specimen hero, hex copy, and `buildHarmoniousJapanesePalettes4236` 3–5 colour harmonies), `applyJapanesePaletteToKit74`, `extractJapanesePaletteFromArt74`, `svg-patterns.js` (`buildCutlerPatternDef`, Sashiko engine `buildSashikoPatternDef37` / `SASHIKO_MOTIFS37` + `renderSashikoStudioPanel37` in `workshop.js`, `tests/sashiko4237.py`) | `pattern-names.js` (`PATTERN_CATALOG_TSV`, `PATTERN_ENCYCLOPAEDIA40`, `renderPatternEncyclopaediaPanel40` in `workshop.js`, `docs/PATTERN_ENCYCLOPAEDIA_SOURCES.md`, `tests/pattern_encyclopaedia4240.py`), `textiles.js`, `crests.js`, `light.js` |
| Character builder, uploads, cleanup | `atelier.js` → `buildMonsterSvg`, `loadCharacterLibrary86`, `upsertCharacterLibraryItem86`, `events-media.js` | `art-engine.js` → `processHeadArt`, `photos.js`, `atelier.js` → `renderMockupPanel` (Sofubi Photo Studio) |
| Style collections and variations | **`collections.js`** → `buildCollectionTheme`, `HISTORICAL_PACKAGING_COLLECTIONS42`, `openHistoricalPackagingModal42`, `applyHistoricalPackagingCollection42` (`docs/HISTORICAL_PACKAGING_SOURCES.md`, `tests/historical_packaging4242.py`), `renderTemplatesPanel58`, `encodeTemplateShareCode58` | `workshop.js` → `pressContextShuffle`, `pressVariation`, `pressCardVariation`, `renderVinylSimulatorPanel`, `renderFoilEditorPanel`, `renderVintagePrintPanel`, `galleries.js` |
| Series, rarity, wall, CSV checklist | **`collection.js`** → `exportContactSheet`, `buildWaveSet`, `generateStickerAlbumPages59`, `renderStickerAlbumPanel59` | `ui-sync.js` → `renderSeriesStrip`, `project-hub.js` → `renderCollectionWall`, `buildCollectionChecklistCsv` |
| Project JSON, autosave, undo, versions | `state.js` → `buildSerializedStudioPayload`, `prepareStudioProject`, `applyLoadedStudioState`, `cloneColourwayProject` | `project-hub.js` → `getCustomProjectFolders72`, `addCustomProjectFolder72`, `app.js` → `renderProjectsModalList`, `versions.js`, `events-media.js` |
| Print, preflight, spec sheet, downloads | `events-export.js` → `initExportEvents` | `export-print.js` for PNG/PDF, `export-kit.js` → `runPreflightPrintCheck`, `buildPrepressSpecJson`, `renderPrinterSpecSheetSVG`, `generateCoordinatedReleaseSuite50`, `exportCoordinatedReleaseZip50`, `export-psd.js`, `export-promo.js` → `openPresentationMode79`, `exportPresentationImage79`, `atelier.js` → `renderIccProofPanel`, `BUILT_IN_PRESS_PROFILES81`, `workshop.js` → `renderPrintCheckPanel`, `exportPhysicalCalibrationSheetPdf81`, `pressRun` (Imposition Studio), `computeImpositionPlan83`, `renderImpositionSheetSvg83` |

## Trace one edit

1. **Find the control ID.** The shell is in `index.html`. Most controls are built at runtime by `mountStudioTemplates` or a workspace function. Search the ID in the relevant template and event file.
2. **Follow the value.** `events-sticker.js` and `events-card.js` use `bindSticker` and `bindCard` in `ui-sync.js`. These bindings update state, render, and record history. Reuse them when adding a second control for the same setting.
3. **Check scope.** A plate can use the shared backing card or an independent card. Inspect `syncActiveCardBinding` and `activeBrandPlates` in `state.js` before changing series-wide values. For new saved properties, check defaults, normalisation, old JSON loading, undo, and reload.
4. **Follow the output.** `renderStage` in `stage.js` schedules the preview. `renderStageNowBody` selects the product using `ui.mode`. The card front calls `renderStickerSVG` again—if the two seals differ, compare their options and SVG ID prefixes. Exports call renderers separately, so verify the downloaded output too.

## UI and startup

- `styles.css` imports `css/tokens-base.css`, `css/layout-chrome.css`, `css/foils-studio.css`, `css/modals-themes.css`, `css/workspace.css`, `css/printshop.css`, then `css/studio-choices.css`. Check later overrides before adding a rule. Keep desk decoration and simulation overlays separate from printable SVG.
- Check `i18n.js` and local language helpers near the control. Check English and Japanese in the affected sidebar at the target desktop sizes.
- `index.html` orders deferred classic scripts; `app.js` runs last. `bundle.py` reads that order. Keep double-click offline use working and avoid duplicate global declarations.
- Skip `crest-paths.js`, `creatures.js`, `colour-engine.js`, `fonts/`, and `vendor/` during routine searches. Inspect the loader or caller first.

## Check only what changed

Use focused checks from the source root. For Markdown-only changes check references and `git diff --check`. For code changes use `python3 check_studio.py` for static checks. Open `index.html` directly for an offline check, or run `python3 serve.py` for local HTTP testing. Use [visual regression](docs/VISUAL_REGRESSION.md) for rendered changes and [the audit guide](qa/ui-audit/README.md) for interaction sweeps. Keep test limits specific to the request.

Browser tests use Python Playwright and Chromium (`CHROMIUM` environment variable supported). Follow the [desktop test policy](AGENTS.md#verification-and-records). Use `tests/create_inspectors.py` for Create interactions and [visual checks](docs/VISUAL_REGRESSION.md) for selected views. The scripts below are a reference catalogue. If a script uses other sizes, check the relevant behaviour at the two desktop sizes instead. Run additional sizes only on explicit request.

| Change | Candidate tests under `tests/` |
|---|---|
| Create, navigation, identity, inspector | `create4128.py`, `create4185.py`, `navigation4127.py`, `productnav4190.py`, `memory4192.py`, `visual4193.py`, `inspector4129.py`, `studio4188.py`, `contextual4191.py`, `presets4173.py`, `assetlib4189.py`, `colours4174.py`, `colour_atlas4236.py`, `identity4132.py`, `identity4169.py`, `controls4170.py`, `motion4177.py`, `themes4178.py`, `audit4180.py`, `japanese4141.py` |
| Desk and direct editing | `workspace.py`, `desk.py`, `direct449.py`, `layers4182.py`, `canvas4130.py`, `workspace4171.py`, `present4179.py` |
| Title, lettering, and head placement | `lettering451.py`, `typography4146.py`, `typography4175.py`, `lettering_studio4238.py`, `retro_fonts4239.py`, `collision450.py`, `fit.py`, `protect4134.py` |
| Packaging (header, ofuda, bag, box) | `header474.py`, `header4133.py`, `header_parity4266.py`, `header_framing4267.py`, `header_back4268.py`, `header_ux4269.py`, `header_prepress4270.py`, `header_templates4277.py`, `header_shapes4278.py`, `header_backs4279.py`, `header_stock_custom4280.py`, `ofuda482.py`, `historical_packaging4242.py`, `ofuda4131.py`, `bag456.py`, `box499.py` |
| Series, wall, and storage | `collection.py`, `collection4135.py`, `projects458.py`, `library4172.py`, `recovery.py` |
| Print, preflight, and exports | `preflight459.py`, `print_education4241.py`, `prepress4136.py`, `calibration4181.py`, `imposition4183.py`, `outputs443.py`, `production494.py`, `packaging4150.py` |

## Offline interaction audit

The historical six-size Playwright audit (`python qa/ui-audit/sweep.py`) is opt-in only when the user requests those sizes. See `qa/ui-audit/README.md` for scope, checkpoints, selective retries and gallery generation. Reviewed findings live in `BUG_BACKLOG.md`. Generated captures and traces stay under the Git-ignored `qa/ui-audit/results/`.

## Release only

Update `VERSION`, `STUDIO_VERSION` in `js/state.js`, the displayed version in `js/app.js`, the cache version in `sw.js` and `CHANGELOG.md` together. `deploy.py` reads `VERSION`. Update user instructions when behaviour changes. Only build distribution formats when ready to test or publish.

```sh
python3 check_studio.py
python3 bundle.py
python3 deploy.py
```

- `pack_dev.py` builds a lightweight `Haku_Press_Dev_v<VERSION>.zip` for AI chats (excludes `fonts/`, `vendor/`, `docs/`, and giant data tables).
- `bundle.py` writes `prism_seal_studio_bundled.html`.
- `deploy.py` builds `dist/` and `Haku_Press_Pages_v<VERSION>.zip` using an explicit allowlist, so `PROJECT_MAP.md` and `tests/` are automatically excluded from the public Pages ZIP. Optional compression: `python3 deploy.py --esbuild PATH_TO_ESBUILD`.

When a change moves a feature or adds a key entry point or test, update the affected row here. Keep release history in `CHANGELOG.md`.

## Physical output reference

Keep product dimensions independent of preview scaling. Preserve all supported formats and custom dimensions. These standard sizes are in millimetres.

| Product | Standard sizes |
|---|---|
| Square seal | 48, 52 or 60 per side |
| Backing card | 63 × 88 finished, 69 × 94 proof including 3 mm margins |
| Sofubi header presets | 90 × 70, 110 × 80, 150 × 100, 180 × 120 |
| Ofuda and Senjafuda | 25 × 90, 30 × 110, 40 × 140, 48 × 144 |
| Authenticity certificate | A6 |

Keep 300–600 DPI print options distinct from the fixed Finish PNG dimensions. Preserve independent bleed settings, 1:1 calibration, 50 mm scale bar, masks, cut and crease geometry, font outlines, duplex alignment, layered PSD and sheet formats. Verify changed exports with the actual files.

## Feature implementation notes

Historical packaging scope is passed to both preview and Apply in `js/collections.js`. The header and ofuda preview renderers in `js/svg-card.js` accept `plate26`. Liner stock remains project-wide. Run `tests/packaging_scope4252.py` and `tests/historical_packaging4242.py`.

The saved-entry editor in `js/guide-ecology.js` uses `editLibraryEcology65`, sharing fields and draft handling with the seal Field Guide. Save upserts the profile by library ID. Check `tests/collection4264.py` and `tests/ecology4260.py`.

In `js/workshop.js`, `renderZukan87` filters by source and search before counting classifications. The collection download uses only visible entries with ecology. Run `tests/collection4264.py` for mixed libraries and bilingual downloads.

The Encyclopaedia reading language is local to the workshop in `js/workshop.js`. The bilingual UTF-8 download uses `biographyText62` in `js/guide-ecology.js`. Both use the saved entry, independent of the active seal.

Ecology and long biographies live in `js/guide-ecology.js`. Keep the class-specific indices stable in `monsterProfile43.ecology`. Optional en and ja overrides are separate from printed copy. `js/field-guide.js` mounts the editor, `js/atelier.js` builds saved entries and `js/workshop.js` searches and renders the Encyclopaedia. Run `tests/ecology4260.py` and `tests/encyclopaedia4187.py`.

Field Guide writing uses `guideHabits56`, `guidePowerKeys58` and `fieldDrafts43` in `js/field-guide.js`. `monsterProfile43.power` is an optional trait key. Resolve against current traits before printing, batch generation or library display. Run `tests/writing4258.py` and the field guide checks.

Artwork analysis in `js/field-guide.js` uses `guideMask53`, `analyseGuide55` and `measureArtwork43`. Use `staleGuide55` for both raw and cleaned asset checks. Run `tests/artwork_analysis4255.py` and the field guide scripts below.

Seal Back → Customise description & stats → Monster Field Guide uses `js/field-guide.js`, bound by `js/events-sticker.js`. The optional per-seal `monsterProfile43` stores overrides and estimates. `wrapSealBack43` in `js/svg-sticker.js` is shared by draft fitting and export. The proof uses `renderStickerBackSVG`. Profile and local back settings pass through `guideLibrary48` and `guideSealFields48` in `js/field-guide.js`, `normalizeCharEntry86` in `js/atelier.js` and Save Active in `js/workshop.js`. Series preview and commit use `planSeries49` and `reviewSeries49`. `guideFamily49` also distinguishes new Creator anatomy in `js/atelier.js`. `guideVoices50` supplies bilingual phrases. Check `tests/field_guide4250.py`, `tests/field_guide4248.py`, `tests/field_guide4245.py`, `tests/uraseal422.py` and `tests/uraseal440.py`.

Creator callouts use `creatorVector50` and the offline outliner in `js/export-outlines.js` before normal SVG validation. Run `tests/outlines4223.py` and `tests/creator495.py` when changing this path.

Studio and Quick Edit share `syncDesignControls` in `js/ui-sync.js`. Production layer buttons dispatch the Studio controls’ change events. Check `tests/mirrors4221.py` and `tests/quick488.py` after edits. Release ZIPs use `inspectReleaseSvgs` in `js/export-kit.js` to read the finished artwork. Run `tests/outlines4223.py`, `tests/svg_reports4221.py` and `tests/proof478.py` after changing prepress reports or proof pagination.

Print options use `EXPORT_DEFAULTS` and `normalizeExportPrefs` in `js/state.js`. Keep the controls in `PRINT_FIELDS` and `syncPrintSettings` in `js/ui-sync.js` aligned with the change handlers in `js/events-export.js`. The style link importer runs after project restoration in `js/app.js`. Preserve the fixed v1 link defaults when changing editor defaults. Run `tests/preferences4218.py` and `tests/release4215.py` offline.

The Character Workshop in Design Lab (`js/lab-home.js`) uses the shared Lab navigation for Character library and Builder, a per-plate draft cache (`characterDrafts94`) and the IndexedDB-backed Character Library (`loadCharacterLibrary86`, `upsertCharacterLibraryItem86`, `deleteCharacterLibraryItem86`, `buildCharacterLibraryBackupJson86`, `importCharacterLibraryBackup86`, `applyCharacterLibraryItemToSeal86` in `js/atelier.js`). See `openCharacters84` and `renderCharacters84` in `js/workshop.js`, `characterPresets84`, `builder20` and workspace tab handling in `js/atelier.js`, and `importCharacter84` in `js/events-media.js`. The underlying desk stays mounted. The Monster Encyclopaedia (`MONSTER_ENCYCLOPAEDIA_DATA87`, `buildMonsterEncyclopaediaEntries87` in `js/atelier.js`, `#zukan87` in `js/workshop.js`) presents numbered portraits, classifications, biographies, and filtering for both archive and saved characters. Run `tests/characters4184.py`, `tests/charlib4186.py`, `tests/encyclopaedia4187.py`, `tests/creator495.py`, `tests/starter415.py` and `tests/audit4180.py`.

Canvas selection uses `quick-edit.js` for SVG hit testing and field mappings, `direct-edit.js` for sidebar navigation and `create.js` for step visibility. Keep selection separate from project history. Run `tests/context4166.py`, `tests/quick488.py` and `tests/direct449.py` after routing changes.

The Character Creator and Photo Studio use `mountBench67` in `js/atelier.js` with `.bench67` in `css/printshop.css`. Keep the action buttons outside the redrawn preview. Backdrop samples share `renderStudioBackdrop57` with exports. Run `python tests/benches4167.py` for gallery, mobile, upload, PNG and ZIP checks.

Global Export starts in `js/events-export.js`. The hidden Production entry lives in `js/production.js`. In `js/export-kit.js`, `openExportWizard94` forwards review changes to shared output inputs. Use `stickerPngPixels68` in `js/export-print.js` for bleed-aware sizing. Run `python tests/export4168.py` for all destinations and actual PNG dimensions.

Run `node tests/seal-png-routing.cjs` to check Create and Finish face selection, side-by-side placement, dimensions and isolation from advanced print settings without a browser. It captures the rasterizer inputs. Copy uses 1024 px per side and Share uses the selected seal resolution. Neither includes bleed or crop marks.

## Editor design system

Follow `DESIGN.md` at the repo root and use `css/printshop.css` for shared interface styling. Keep the theme variables for Washi, Shiro, Sumi and Aizome. Use `--hp-title` for headings, `--hp-ui` for controls and `--hp-mono` for measurements. The `.pressHeading64` class takes a single character in `data-seal` (applied automatically by `makeLabBlock` via `resolveLabSeal69` in `js/atelier.js`), and section dividers reuse `--hp-pat-seigaiha`, `--hp-pat-asanoha`, and `--hp-pat-shippo` alongside `--hp-brass-rule` and formal daiji chapter marks (`壱・弐・参・肆…`). Keep patterns and interface styles outside generated SVGs and previews. Unified component tokens (`--hp-primary-bg`, `--hp-danger`, `--hp-well`, `--hp-slider-track`, `--hp-select-arrow`) standardize primary, secondary, selected, destructive, disabled, Japanese switch toggles, brass/vermilion sliders, dropdowns, inputs, and Sumi-ivory tooltips across all four themes. Motion tokens (`--hp-dur-hover` 120ms, `--hp-dur-tab` 160ms, `--hp-dur-panel` 180ms, `--hp-dur-modal` 200ms, `--hp-dur-thumb` 120ms, `--hp-dur-save` 250ms, `--hp-dur-stamp` 220ms) and the non-blocking hanko confirmation (`playHankoStamp77` in `js/export-print.js`) respect `prefers-reduced-motion` and stay off artwork canvases. All four themes (Washi, Shiro, Sumi, Aizome) maintain independent token identities, native `color-scheme` dropdown styling, readable disabled states (`--hp-disabled-*`), and WCAG AA contrast across every modal, dialog, popover, tooltip, and input (`themes4178.py`, `audit4180.py`). Visual consistency audit (`audit4180.py`) verifies tooltips, cursor semantics, uniform icon sizing, EN/JA coverage, and zero overflow/overlap across 390px, 768px, 1024px, 1366px, 1440px, and 1920px viewports. Run `python tests/design4164.py`, `python tests/identity4169.py`, `python tests/ornaments4233.py`, `python tests/typography_ja4234.py`, `python tests/controls4170.py`, `python tests/motion4177.py`, `python tests/themes4178.py`, `python tests/audit4180.py`, and `python tests/identity4132.py`. For reusable visual regression baselines and chrome-only artwork invariance checks before CSS refactors, run `python3 tests/visual_baseline.py` and `python3 tests/artwork_invariance4224.py` (documented in `docs/VISUAL_REGRESSION.md`).

Use `--hp-type-*`, `--hp-leading-*` and `--hp-space-*` from `css/printshop.css` for interface text and spacing. See `css/workspace.css` for shared layout and `css/studio-choices.css` for desktop Create overrides. Studio filter text lives in `js/desk.js`. The resize buttons are HTML overlays created in `js/direct-edit.js`. Their hit areas and visible squares are defined separately in `css/tokens-base.css`.

Run `python3 tests/controls4229.py` for keyboard focus, overlay sizing, seal view switching and `runExportTask` in `js/events-export.js`. Continuous edits redraw on the next animation frame. Wait for handles to appear before measuring them.

## Visual preset galleries

- In `js/galleries.js`, `mountEffectGallery65` renders the current plate with each preset. The three editors in `js/workshop.js` supply state and keep drafts local until Apply. Use `labPreview` for unique SVG IDs.
- `mountAlbumGallery65` uses `STICKER_ALBUM_FORMATS59` in `js/collection.js`. The diagrams use the existing selector and redraw handler. Run `python tests/galleries4165.py` after editing either gallery. Design Lab's Foils, Borders, and Surfaces Patterns use the reusable Takeo-inspired Material Sample Book (`mountMaterialSampleBook4235`, `openMaterialSpecimenInspector4235` in `js/galleries.js`) with lazy `IntersectionObserver` rendering, catalogue codes (`F-01..`, `B-01..`, `P-01..`), bilingual labels, favourites/recents (`presetFavs73`/`presetRecents73`), keyboard grid nav, and reversible live character preview (`tests/samplebook4235.py`).
- `attachGalleryFilter` in `js/desk.js` adds unified search, category pills, persistent per-browser favourites (`presetFavs73`), and recently used filters (`presetRecents73`) to all sidebar visual preset browsers, while `js/galleries.js` mounts real-renderer browsers (`initKitThemeBrowser73`, `initCrestPresetBrowser73`, `initHankoPresetBrowser73`, `initOfudaTemplateBrowser73`, `initHeaderTemplateBrowser73`, plus borders, foils, patterns, corners, card frames, and fonts) with `S / M / L` thumbnail sizing. Run `python tests/presets4173.py`.
- `openAssetLibrary89` in `js/galleries.js` provides the unified 7-tab visual Asset Library (`artwork`, `logos` via `loadSavedLogos89`/`saveLogoToLibrary89`, `borders`, `crests`, `patterns`, `palettes`, and `materials`), accessible from Menu (`#btnMenuAssetLib89`), Studio (`#btnStudioAssetLib89`), Design Lab Home (`#btnLabHomeAssetLib89`), and Command Finder. Run `python tests/assetlib4189.py`.

## Phone editor and Design Lab

Portrait controls and Header Studio layouts are in `css/printshop.css`. Sticky tabs and the Lab selector live in `css/layout-chrome.css`. In `js/desk.js`, only direct category taps reposition the settings. Preserve programmatic jumps and the Create mount guard in `js/create.js`. Check with `tests/phone_studio4281.py`, `tests/lab4176.py` and `tests/header_stock_custom4280.py`.

## Phone editing panel

`mountCreateSidebar` in `js/create.js` uses `phoneHeader73` for collection page size. Keep the three featured preferences independent of page size. Phone card and action styles live in `css/printshop.css`. Run `tests/phone_create4276.py` for paging, rotation, favourites and step actions.

`initPhoneEditing75` in `js/desk.js` measures the stage and handles visual viewport changes for sidebar fields and Quick Edit. Keep the keyboard offsets intact when `js/quick-edit.js` updates its placement. Portrait phones scroll the document. `js/create.js` stores positions by step and `js/atelier.js` selects the workspace scroll host. The sticky controls are in `css/layout-chrome.css`. Run `tests/phone_editor4275.py` for step, workspace and simulated keyboard coverage. Physical keyboard behaviour still needs device testing.

## Phone seal preview

`phoneSealView74` in `js/app.js` scopes fit and the width limit in `js/stage.js` to single seals on portrait phones. Both faces use a 440px base. The expanded editor minimum in `css/layout-chrome.css` leaves space for the zoom floor. `js/direct-edit.js` tracks touch selection and `js/quick-edit.js` positions the editor above the bottom safe area. Touch rules in `css/printshop.css` preserve the small visible corner marks. Run `tests/phone_canvas4274.py`, `tests/mobile_stage4271.py` and `tests/controls4229.py`.

## Portrait phone header

`phoneHeader73` in `js/lab-home.js` matches the portrait CSS breakpoint and controls the short product labels. `arrangeTools98` in `js/atelier.js` moves the original buttons into `#phoneTools73` inside Menu. `js/desk.js` keeps the Series popover accessible. Preserve IDs and handlers. Run `tests/phone_header4273.py`, `tests/mobile_stage4271.py`, `tests/productnav4190.py` and `tests/workbench4232.py`.

## Phone Create layout

For portrait phones up to 640px wide, `css/printshop.css` defines the touch and input sizes. `css/layout-chrome.css` reserves room for the preview controls in balanced Create mode. Keep the other sheet states independent. For explicitly requested phone checks, use `tests/mobile_stage4271.py` for the 44px controls, first-screen upload, preview size and step navigation. Run `tests/typography_ja4234.py` after changes to the language observer in `js/atelier.js` or phrase cleanup in `js/i18n.js`.

## Portrait dialog layout

`css/printshop.css` contains the phone rules for workbench dialogs, Asset Library, Lab editors, ink picker, catalogue and export wizard. `initPhoneEditing75` in `js/desk.js` sizes focused workbench, asset and ink dialogs to the visual viewport. Asset category keyboard navigation lives in `js/galleries.js`. For explicitly requested phone checks, use `tests/phone_dialogs4282.py` for nested focus, simulated keyboard sizes, dialog bounds and favourite taps.

## Dialogs and touch controls

- `js/tpl-modals.js` defines the eight workbench dialogs. Existing commands toggle `.hidden`. The observer in `js/app.js` calls `showModal()` or `close()` and routes cancellation through the existing button. Design Lab remains a workspace.
- `css/layout-chrome.css` owns the mobile desk height and grip. `initMobileSheetHandle` in `js/desk.js` selects the size. Keep the flex basis and height together so the tablet preview retains its space.
- `js/app.js` tracks touches on the stable desk. A second finger cancels the initial edit before pinch zoom. The rollback handlers live in `js/stage.js`, `js/direct-edit.js` and `js/composer.js`. Only discrete plate switches flush the pending render synchronously.
- For explicitly requested responsive checks, use `python3 tests/workbench4232.py` and `python3 tests/mobile_stage4271.py` in Chromium for the mobile stage, proportions, and dialog checks. Use `tests/productnav4190.py` for centring and `tests/library4172.py` for project favourites.

## Design Lab borders

`js/workshop.js` owns the border patch, plate/series actions and sheet export. `mountMaterialSampleBook4235` in `js/galleries.js` groups catalogue records, previews and inspects them, and uses the existing preset favourites store. `js/pattern-names.js` supplies pattern strips and the guide. Keep catalogue indices independent of heading nodes. Responsive rules live under `.borderDesk` in `css/printshop.css`.

## Design Lab navigation and previews (42.98)

- `LAB_ROOMS` and `LAB_MODE_GROUPS` in `js/lab-home.js` define the home cards and the related Artwork, Layout check and Foil modes. `js/workshop.js` retains the individual routes for search, shortcuts, favourites and the mobile selector. `js/foils.js` accepts an optional proposed stock for comparison A.
- `kitStudyPreview` and `inkStudyStrip` in `js/galleries.js` serve Studio and Design Lab. `mountLabSamples` in `js/atelier.js` renders samples on disclosure, forwarding selections to existing controls. Packaging and photo samples use the original renderers. Lettering and Hanko supply their own samples from `js/japanese.js` and `js/project-hub.js`.
- Series names and Variations use the existing Lab routes from Studio. Templates save reusable designs, Kit themes pair seal and backing styles, Favourite styles recalls saved looks and Asset Library manages reusable resources.

## Internal Studio and hidden Production routes
`arrangeTools98` in `js/atelier.js` moves the existing buttons between workspaces. `installSeriesSelector` in `js/desk.js` shares one artwork list between `#menuSeriesPopover` and the Studio-only `#seriesManager`. `js/ui-sync.js` owns selection, reordering, artwork buttons and the Create strip. `js/events-sticker.js` handles series mutations and data import/export. Reset uses `js/app.js` and `js/state.js`. Production reuses Print run and the sheets and kit groups in `js/output.js`. Keep preflight recheck available on single-plate projects. Test with `tests/navigation4198.py` and `tests/contextual4191.py`.

### Studio editing and output · 42.95

- `js/tpl-sticker-panes.js` retains the internal keys border, text and colors for saved navigation. Style uses style and printed backgrounds use background. `js/direct-edit.js` resolves the owner from the live field. Studio uses kit for the paired seal and spread for the paired card. `js/lab-home.js` maps the sides selector to existing mode buttons. Production continues to interpret kit separately.
- `js/studio-choices.js` builds the shared lettering chooser and on-demand design studies. Keep the original selects as state bindings. `js/galleries.js` owns the existing pattern, shape, frame, crest, kit and foil browsers. `processHeadArt(draft, true)` limits the raster preview to 192 px and skips asset registration. Use `css/studio-choices.css` for these controls.
- `js/tpl-output.js` is mounted by `js/tpl-modals.js`. `js/output.js` opens one dialog for the selected intent. `js/atelier.js` launches print configuration in Production. The global menu still has quick downloads. Both use `js/events-export.js` and shared ui settings. Keep print dimensions, bleed and white mask logic out of display code. Preflight shortcuts target btnPreflightCheck1. The sticker and card sheet controls use selGangPaperSticker for shared paper.
- Historical selector changes are recorded in [UPDATE_LOG.md](UPDATE_LOG.md). Track active test migrations in [BACKLOG.md](BACKLOG.md).

### Production · 42.96

`js/atelier.js` mounts `mountProductionDesk` from `js/production.js`. The project summary reads existing UI settings. The four Production output groups (print, white, proof and sheets) use `js/output.js` and `js/tpl-output.js`. White ink links to the existing registration inspector. Print Guide opens the read-only education dialog. The project check in `js/export-kit.js` records counts against the history snapshot and prompts for recheck after edits.

Production kit dimensions come from `productionKitMetrics`. Fit and calibrated zoom in `js/app.js`, the rulers and four plate renderers in `js/stage.js` share the same base scale. Production proofs show 69 × 94 mm card stock including the 3 mm proof margins. The export bleed switch is independent. Studio and Create retain their own paired seal view. Packaging authoring is in Design Lab under Packaging & cutting.
