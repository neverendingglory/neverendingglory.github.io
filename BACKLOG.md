# Haku Press Studio workflow backlog

Use this list for improvements and pending verification. [Design](DESIGN.md) defines the current workflow. [Bug backlog](BUG_BACKLOG.md) tracks reproducible defects and their evidence. [Changelog](CHANGELOG.md) records shipped changes.

## Open work

### Create · Foil

- [ ] Verify Background FX and Manga SFX at 2560 × 1600 and 1920 × 1080 with display scaling. Check grid fit, independent page retention, all six new patterns and eight new callouts, click-to-edit and dragging.

### Create · Border

- [ ] Verify both Border catalogues at 2560 × 1600 and 1920 × 1080 with display scaling. Check full L-shaped previews, Match, pagination and visible sliders without scrolling. Confirm the square-only fallback.

### Specialist editing

- [ ] Give advanced Seal Back settings a dedicated proof and inspector using Ofuda as a reference. Keep storytelling in Create.
- [ ] Check renderer support for foil and backing paper palettes before adding ink controls.
- [ ] Review overlap between Lettering, Decoration and the live inspector. Migrate remaining seal marks and inks to their specialist tools.
- [ ] Assign advanced background and shape controls to Colour & Foil and Cuts. Retain basic Create choices.
- [ ] Retire remaining Seal Editor routes only after verifying unique capabilities, library and layer shortcuts, saved projects, undo and return navigation.

### Verification and maintenance

- [ ] Review the current Create → Finish journey, optional Design Lab round trips and Export. Verify clipboard and native sharing on each seal face and Both sides, plus the two-file ZIP. Check terminology, shared state, accessibility, desktop fit and existing mobile behaviour before v44.00. Check duplicate controls against their handlers.
- [ ] Reconcile stale QA selectors with current routes, including the [batch 2 selector list](UPDATE_LOG.md). Review earlier [UX findings](UX_SIMPLIFICATION_AUDIT.md) QA01, CR05 and DL03–06 against saved designs and actual downloads.
- [ ] Recheck packaging editor focus, mobile labels, zoom and theme changes (PK01–02 and MB01–04). Check Header and Ofuda exports, 200% text, menu dismissal and keyboard focus (GL01–02).
- [ ] Compare file contents with the selected faces and export review, including series, reverse and specialist outputs (EX01). Retain physical calibration and proof checks.
- [ ] Review shared product labels, CSS overrides and navigation consistency (EN01–02 and VD01). Measure cold load and interaction cost before optimising. Preserve deferred loading (EN03–04).

### Deferred work

- [ ] Production stays hidden pending separately authorised repair and verification. Review overlapping preflight, proofing, print run, ICC and export controls, blockers and calibration (PR02, PR04, PR08). Preserve underlying print capabilities and settings.

### Future ideas

- [ ] First lettering follow-up. Check existing curved type and Rainbow behaviour, then preview individually coloured characters with a heavy outline using the actual creature name.
- [ ] Explore optional manga sound effects in Design Lab using original lettering.
- [ ] Evaluate interchangeable horns, eyes, props and accessories in Design Lab's Creature Maker. Check existing tools before adding controls.

- [ ] Later: consider multiple artwork imports, regional foil application and physical finish previews only after the workflow is stable.

## Completed work

These records describe past releases. Later changes supersede earlier placements and labels.

### Desktop Create simplification · v43.29

- [x] Replace the visible Foil, Border and Corner Ornaments dropdowns with two rows of three samples. Preserve keyboard paging, names, tooltips and Match Border Style.
- [x] Remove the four desktop next-step buttons. Use the toolbar and the main Finish tab.
- [x] Use Custom trim and Custom accent. Explain that the inks can also affect ornaments and lettering.
- [x] Review Foil, Border and Creature at 1366×768 and 1920×1080. Six larger previews fit at the existing sidebar width. Keep Browse all fonts and wrap long name samples.
- [x] Review Seal Back. Keep story and stats on the left. Expose the existing peel line preview beside the paper controls on the right. Retain advanced editing and defer additional inks until renderer support is established.

- [x] v43.25 Preview creature colour variations with the active artwork.
- [x] v43.26 Preview six lettering finishes and edit the name colours independently. Widen the Border and Corner Ornaments dropdown scrollbars to match Foil.
- [x] v43.27 Move the four Create steps to the desktop toolbar, remove Panel and Appearance, and remove the repeated Design Lab landing header.
- [x] v43.28 Align the desktop inspector controls with the workflow tabs and move Advanced lettering into Lettering.

### Earlier workflow milestones

- [x] v43.19 Finish follows Design Lab in primary navigation and opens directly from Seal Back. Reuse dimensions, resolution and downloads. Keep header Export for quick access to the wizard.
- [x] v43.20 Desktop Create foundation with independent inspectors, contextual controls and temporary Both sides inspection.
- [x] v43.21 Split Foil and Border on desktop. Include foil brightness, corner thumbnails, trim palettes, shared ink editing and border adjustments.
- [x] v43.22 Quiet desktop shuffle and add a visual effect picker to Foil, including radial speedlines.
- [x] v43.23 Improve desktop Foil dropdown mouse targets.
- [x] v43.24 Fit both desktop Create inspectors into short windows across all four steps.

### Earlier specialist migrations

- [x] Route advanced name lettering to the existing Lettering Studio; preserve title treatments, fill/ink, position, print effects, badge and nameplate, and keep basic name and font in Create. Retain internal inspector bindings until the remaining Seal Editor migration is complete.
- [x] Integrate corner ornament and trim adjustments into Borders (v43.17). Added per-corner selection while retaining the original linked default; Hanko and Crests remain specialist tools.

- [x] v43.18 brings placement, cleanup, touch-up, colour effects and outlines into the Artwork draft alongside Vectors and Layers. Preserve basic Create adjustments and artwork library access.

### Design Lab consolidation (v43.15)

- [x] Retire the primary Studio tab. Route Finish and search through Design Lab. Keep Production hidden.
- [x] Expose placement, name lettering, corners and seals, printed backgrounds, shape adjustments and reverse editing through the Seal editor. Retain the shared inspector for project compatibility.
- [x] Keep layers and detailed controls available inside the editor. Return to the selected Create step with Done.

### Final Create refinement (v43.14)

- [x] Move Shuffle Style beside collections, shorten the collection arrows, name the foil selector Foil, and keep the next step available on desktop.
- [x] Return corner ornaments and lettering presets to Studio. Keep the shape and name font choices in Create, with a more varied first font page.
- [x] Hide scope badges, rename Details to Seal Back, and keep liner and peel settings in Studio.
- [x] Reuse the physical size control in Finish, remove its packaging shortcut, and add Refine in Studio.
- [x] Align paired and single seal preview scale and use measured story text width.

### Earlier workflow simplification through v43.06

#### Scope and help

- [x] Replace "Apply to plate" with "Apply to this design" and "Apply to series" with "Apply to all designs (N)" where those are the actual targets. Hide the bulk action for a single design. Name any shared backing card affected, including when applying to one design.
- [x] Replace "Manage series" with a label describing the available actions, such as "Organise designs" for adding, reordering or removing designs. Remove the shortcut if it duplicates an existing route.
- [x] Remove question-mark buttons that repeat labels or generic instructions. Give useful guidance a descriptive link such as "Explain print warnings". Keep keyboard shortcuts and accessible labels.

#### Create

- [x] Remove Save Portable HTML from Create and the entire Trim and Safe Guides box, including its toggle, from Design. Keep export and print controls in their respective workspaces.
- [x] Check the sticker back in Details. Field Notes should show **Field Notes** above **Rumour**. Give **Rumours** the same writing space as Field Notes, with **Field Note** below as the proposed layout. Let Specimen Stats use either **Field Note** or **Rumour** in the lower box. Preserve both texts when switching.

#### Studio

- [x] Open Studio without the unsolicited foil and effects pop-up. Remove the repeated foil chooser from Background and the duplicate border, pattern and fill controls from Border. Keep the selections made in Create.
- [x] Keep all four corners independently editable. Reuse the Create Foil and Border arrows and previews for corner ornaments, seal shape and similar visual choices. Show the complete ornament in its correct orientation. Paging alone must leave the artwork unchanged.
- [x] Remove duplicate Kit Themes and Saved Styles controls from Studio Style. Preserve existing saved work and keep any distinct reuse action in one place.

#### Design Lab

- [x] Reduce the gap between the four upper and three lower entries. At 1280 x 720 and 1366 x 768 at normal zoom, all seven entries and labels should be visible without scrolling or clipping. Allow natural scrolling on smaller screens and at higher zoom.
- [x] Check whether Kit Themes offers a distinct way to coordinate the sticker and backing card. If it does, group it under Collections and preview both card faces. Otherwise remove the duplicate entry.
- [x] Preserve the separate Ofuda and Senjafuda Studio windows during navigation changes. Returning should retain the original workspace and design.
