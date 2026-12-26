# Haku Press Studio — project map

Verified against **v41.59**. Start at the row matching the requested change. Paths are relative to the source root beside `index.html`. JavaScript filenames below live in `js/`. The version in `VERSION` identifies the working copy.

## Find the right file

| Task | Start here | Follow only if needed |
|---|---|---|
| Create form, store name, starter looks | `create.js` → `mountCreateSidebar` | `starter-gallery.js`, `collections.js` |
| Workspace, chrome, and product navigation | `app.js` → `init`, `syncModeUI` | `create.js` → `restoreSidebarTabs`, `shelf.js`, `catalogue.js` |
| Inspector fields, exact values, sidebar width | `desk.js` → `installSidebarUx`, `installInspector129` | `tpl-sticker-panes.js`, `tpl-card-panes.js`, `tpl-modals.js` |
| Zoom, Fit, pinch, pan | `app.js` → `updateZoom`, `applyFitZoom`, `centerDesk` | `stage.js` for stage layout and rulers |
| Drag, snap, selection, inline edits | `stage.js` → `bindInteractiveStageFeatures` | `direct-edit.js`, `quick-edit.js`, `composer.js` for layers |
| Seal face, title, head, liner back | `svg-sticker.js` → `renderStickerSVG`, `renderStickerBackSVG` | `computeArchedTitleLayout`, `fitDefaultHead`, `computeProtectTitlePlan`, `applyProtectTitleFix`, `layout.js` |
| Backing card, embedded seal, QR | `svg-card.js` → `renderCardFrontSVG`, `renderCardBackSVG` | `computeCardBackLayout`, `catalog.js` → `getQrMatrix` |
| Header, Ofuda, Senjafuda, tuck box | `header.js` → `openHeader42`, `checkFoldCollisions42`, `renderFoldCheckOverlay42` | `svg-card.js` → `renderHeaderCardSVG`, `renderOfudaStripSVG` (`ofudaBrandShort`), `renderTuckBoxDielineSVG` |
| Bag mockup and staples | `bag.js` → `computeBagLayout`, `getStaplePositions` | `header.js` → `geometry42`, `hardware42` |
| Japanese type, lettering, vertical text | `japanese.js`, `svg-sticker.js` → `tategakiGlyphTransform` | `typefaces.js`, `fonts/`, `export-outlines.js` |
| Foils, inks, patterns, crests | `foils.js`, `inks.js`, `svg-patterns.js` | `pattern-names.js`, `textiles.js`, `crests.js`, `light.js` |
| Character builder, uploads, cleanup | `atelier.js` → `buildMonsterSvg`, `events-media.js` | `art-engine.js` → `processHeadArt`, `photos.js`, `atelier.js` → `renderMockupPanel` (Sofubi Photo Studio) |
| Style collections and variations | **`collections.js`** → `buildCollectionTheme`, `renderTemplatesPanel58`, `encodeTemplateShareCode58` | `workshop.js` → `pressContextShuffle`, `pressVariation`, `pressCardVariation`, `renderVinylSimulatorPanel`, `renderFoilEditorPanel`, `renderVintagePrintPanel`, `galleries.js` |
| Series, rarity, wall, CSV checklist | **`collection.js`** → `exportContactSheet`, `buildWaveSet`, `generateStickerAlbumPages59`, `renderStickerAlbumPanel59` | `ui-sync.js` → `renderSeriesStrip`, `project-hub.js` → `renderCollectionWall`, `buildCollectionChecklistCsv` |
| Project JSON, autosave, undo, versions | `state.js` → `buildSerializedStudioPayload`, `applyLoadedStudioState` | `project-hub.js`, `versions.js`, `events-media.js` |
| Print, preflight, spec sheet, downloads | `events-export.js` → `initExportEvents` | `export-print.js` for PNG/PDF, `export-kit.js` → `runPreflightPrintCheck`, `buildPrepressSpecJson`, `renderPrinterSpecSheetSVG`, `generateCoordinatedReleaseSuite50`, `exportCoordinatedReleaseZip50`, `export-psd.js`, `export-promo.js` |

## Trace one edit

1. **Find the control ID.** The shell is in `index.html`. Most controls are built at runtime by `mountStudioTemplates` or a workspace function. Search the ID in the relevant template and event file.
2. **Follow the value.** `events-sticker.js` and `events-card.js` use `bindSticker` and `bindCard` in `ui-sync.js`. These bindings update state, render, and record history. Reuse them when adding a second control for the same setting.
3. **Check scope.** A plate can use the shared backing card or an independent card. Inspect `syncActiveCardBinding` and `activeBrandPlates` in `state.js` before changing series-wide values. For new saved properties, check defaults, normalisation, old JSON loading, undo, and reload.
4. **Follow the output.** `renderStage` in `stage.js` schedules the preview. `renderStageNowBody` selects the product using `ui.mode`. The card front calls `renderStickerSVG` again—if the two seals differ, compare their options and SVG ID prefixes. Exports call renderers separately, so verify the downloaded output too.

## UI and startup

- `styles.css` imports `css/tokens-base.css`, `css/layout-chrome.css`, `css/foils-studio.css`, then `css/modals-themes.css`. Check later overrides before adding a rule. Keep desk decoration and simulation overlays separate from printable SVG.
- Check `i18n.js` and local language helpers near the control. Test English and Japanese with a narrow sidebar.
- `index.html` orders deferred classic scripts; `app.js` runs last. `bundle.py` reads that order. Keep double-click offline use working and avoid duplicate global declarations.
- Skip `crest-paths.js`, `creatures.js`, `colour-engine.js`, `fonts/`, and `vendor/` during routine searches. Inspect the loader or caller first.

## Check only what changed

Run commands from the source root. Start with `python3 check_studio.py` for static checks. Open `index.html` directly for an offline check, or run `python3 serve.py` for local HTTP testing.

Browser tests use Python Playwright and Chromium (`CHROMIUM` env var supported). Run only the relevant test script(s):

| Change | Candidate tests under `tests/` |
|---|---|
| Create, navigation, identity, inspector | `create4128.py`, `navigation4127.py`, `inspector4129.py`, `identity4132.py`, `japanese4141.py` |
| Desk and direct editing | `workspace.py`, `desk.py`, `direct449.py`, `canvas4130.py` |
| Title, lettering, and head placement | `lettering451.py`, `typography4146.py`, `collision450.py`, `fit.py`, `protect4134.py` |
| Packaging (header, ofuda, bag, box) | `header474.py`, `header4133.py`, `ofuda482.py`, `ofuda4131.py`, `bag456.py`, `box499.py` |
| Series, wall, and storage | `collection.py`, `collection4135.py`, `projects458.py`, `recovery.py` |
| Print, preflight, and exports | `preflight459.py`, `prepress4136.py`, `outputs443.py`, `production494.py`, `packaging4150.py` |

## Release only

Update `VERSION`, `CHANGELOG.md`, the displayed version in `js/app.js`, and the cache version in `sw.js` together. Only build the distribution formats when ready to test or publish:

```sh
python3 check_studio.py
python3 bundle.py
python3 deploy.py
```

- `pack_dev.py` builds a lightweight `Haku_Press_Dev_v<VERSION>.zip` for AI chats (excludes `fonts/`, `vendor/`, `docs/`, and giant data tables).
- `bundle.py` writes `prism_seal_studio_bundled.html`.
- `deploy.py` builds `dist/` and `Haku_Press_Pages_v<VERSION>.zip` using an explicit allowlist, so `PROJECT_MAP.md` and `tests/` are automatically excluded from the public Pages ZIP. Optional compression: `python3 deploy.py --esbuild PATH_TO_ESBUILD`.

When a change moves a feature or adds a key entry point or test, update the affected row here. Keep release history in `CHANGELOG.md`.
