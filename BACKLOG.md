# Haku Press Studio workflow backlog

## Current desktop Create and Design Lab work

- [x] v43.25 Preview creature colour variations with the active artwork.
- [x] v43.26 Preview six lettering finishes and edit the name colours independently. Widen the Border and Corner Ornaments dropdown scrollbars to match Foil.
- [x] v43.27 Move the four Create steps to the desktop toolbar, remove Panel and Appearance, and remove the repeated Design Lab landing header.
- [x] v43.28 Align the desktop inspector controls with the workflow tabs and move Advanced lettering into Lettering.

### Desktop Create simplification · v43.29

- [x] Replace the visible Foil, Border and Corner Ornaments dropdowns with two rows of three samples. Preserve keyboard paging, names, tooltips and Match Border Style.
- [x] Remove the four desktop next-step buttons. Use the toolbar and the main Finish tab.
- [x] Use Custom trim and Custom accent. Explain that the inks can also affect ornaments and lettering.
- [x] Review Foil, Border and Creature at 1366×768 and 1920×1080. Six larger previews fit at the existing sidebar width. Keep Browse all fonts and wrap long name samples.
- [x] Review Seal Back. Keep story and stats on the left. Expose the existing peel line preview beside the paper controls on the right. Retain advanced editing and defer additional inks until renderer support is established.

### Future ideas

- [ ] First lettering follow-up. Check existing curved type and Rainbow behaviour, then preview individually coloured characters with a heavy outline using the actual creature name.
- [ ] Explore optional manga sound effects in Design Lab using original lettering.
- [ ] Evaluate interchangeable horns, eyes, props and accessories in Design Lab's Creature Maker. Check existing tools before adding controls.

## Earlier workflow simplification

Use the workflow principles in [DESIGN.md](DESIGN.md). Checked items reflect implementation through v43.06. Desktop fit and interaction still need visual verification. Keep verified defects in [BUG_BACKLOG.md](BUG_BACKLOG.md).

### Scope and help

- [x] Replace "Apply to plate" with "Apply to this design" and "Apply to series" with "Apply to all designs (N)" where those are the actual targets. Hide the bulk action for a single design. Name any shared backing card affected, including when applying to one design.
- [x] Replace "Manage series" with a label describing the available actions, such as "Organise designs" for adding, reordering or removing designs. Remove the shortcut if it duplicates an existing route.
- [x] Remove question-mark buttons that repeat labels or generic instructions. Give useful guidance a descriptive link such as "Explain print warnings". Keep keyboard shortcuts and accessible labels.

### Create

- [x] Remove Save Portable HTML from Create and the entire Trim and Safe Guides box, including its toggle, from Design. Keep export and print controls in their respective workspaces.
- [x] Check the sticker back in Details. Field Notes should show **Field Notes** above **Rumour**. Give **Rumours** the same writing space as Field Notes, with **Field Note** below as the proposed layout. Let Specimen Stats use either **Field Note** or **Rumour** in the lower box. Preserve both texts when switching.

### Studio

- [x] Open Studio without the unsolicited foil and effects pop-up. Remove the repeated foil chooser from Background and the duplicate border, pattern and fill controls from Border. Keep the selections made in Create.
- [x] Keep all four corners independently editable. Reuse the Create Foil and Border arrows and previews for corner ornaments, seal shape and similar visual choices. Show the complete ornament in its correct orientation. Paging alone must leave the artwork unchanged.
- [x] Remove duplicate Kit Themes and Saved Styles controls from Studio Style. Preserve existing saved work and keep any distinct reuse action in one place.

### Design Lab

- [x] Reduce the gap between the four upper and three lower entries. At 1280 x 720 and 1366 x 768 at normal zoom, all seven entries and labels should be visible without scrolling or clipping. Allow natural scrolling on smaller screens and at higher zoom.
- [x] Check whether Kit Themes offers a distinct way to coordinate the sticker and backing card. If it does, group it under Collections and preview both card faces. Otherwise remove the duplicate entry.
- [x] Preserve the separate Ofuda and Senjafuda Studio windows during navigation changes. Returning should retain the original workspace and design.


### Final Create refinement (v43.14)

- [x] Move Shuffle Style beside collections, shorten the collection arrows, name the foil selector Foil, and keep the next step available on desktop.
- [x] Return corner ornaments and lettering presets to Studio. Keep the shape and name font choices in Create, with a more varied first font page.
- [x] Hide scope badges, rename Details to Seal Back, and keep liner and peel settings in Studio.
- [x] Reuse the physical size control in Finish, remove its packaging shortcut, and add Refine in Studio.
- [x] Align paired and single seal preview scale and use measured story text width.
- [ ] Later: consider multiple artwork imports, regional foil application and physical finish previews only after the workflow is stable.
- [ ] Production remains hidden pending a separate repair and verification.

### Design Lab consolidation (v43.15)

- [x] Retire the primary Studio tab. Route Finish and search through Design Lab. Keep Production hidden.
- [x] Expose placement, name lettering, corners and seals, printed backgrounds, shape adjustments and reverse editing through the Seal editor. Retain the shared inspector for project compatibility.
- [x] Keep layers and detailed controls available inside the editor. Return to the selected Create step with Done.
- [ ] Review remaining overlap between the dedicated Lettering and Decoration catalogues and the live inspector before retiring any internal editor code.

### Specialist-editor consolidation (v43.16 onward)

- [x] Route advanced name lettering to the existing Lettering Studio; preserve title treatments, fill/ink, position, print effects, badge and nameplate, and keep basic name and font in Create. Retain internal inspector bindings until the remaining Seal Editor migration is complete.
- [x] Integrate corner ornament and trim adjustments into Borders (v43.17). Added per-corner selection while retaining the original linked default; Hanko and Crests remain specialist tools.
- [ ] Consolidate remaining seal-mark and ink controls into their specialist workflows before retiring the internal decoration inspector.
- [x] v43.18 brings placement, cleanup, touch-up, colour effects and outlines into the Artwork draft alongside Vectors and Layers. Preserve basic Create adjustments and artwork library access.
- [ ] Give advanced Seal Back settings a focused editor based on Ofuda's layout; keep storytelling in Create.
- [ ] Consolidate unique printed-background and shape controls into Colour & Foil, Create and Cuts.
- [ ] Retire the standalone Seal Editor after all unique controls, existing project state, undo and navigation have been verified. Keep Production hidden.

### Workflow roadmap to v44.00

- [x] v43.19 Finish follows Design Lab in primary navigation and opens directly from Seal Back. Reuse dimensions, resolution and downloads. Keep header Export for quick access to the wizard.
- [x] v43.20 Desktop Create foundation with independent inspectors, contextual controls and temporary Both sides inspection.
- [x] v43.21 Split Foil and Border on desktop. Include foil brightness, corner thumbnails, trim palettes, shared ink editing and border adjustments.
- [x] v43.25 Show actual creature thumbnails, keep recolouring separate from matching design inks and collapse precision placement.
- [x] v43.26 Desktop Lettering with six name previews, independent fill and outline colours and artwork matching.
- [ ] Evaluate foil and backing paper palettes against renderer support.
- [ ] Finish migrating seal marks and inks into specialist tools.
- [x] v43.22 Quiet desktop shuffle and add a visual effect picker to Foil, including radial speedlines.
- [ ] Move advanced printed background and shape refinements into Colour & Foil and Cuts.
- [x] v43.23 Improve desktop Foil dropdown mouse targets.
- [ ] Give advanced Seal Back controls a dedicated proof and inspector.
- [x] v43.24 Fit both desktop Create inspectors into short windows across all four steps.
- [ ] Verify and retire remaining Seal Editor routes, including library and layer shortcuts.
- [ ] v43.25–44.00 Review desktop and mobile layout, terminology, accessibility, project compatibility and exports. Keep Production hidden.
