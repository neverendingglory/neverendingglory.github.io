# Haku Press Studio · UX simplification audit

> Historical review. Preserve the original findings and evidence IDs. Use [Backlog](BACKLOG.md) for active follow-ups and [Design](DESIGN.md) for current ownership.

## Historical status for v42.93

30 December 2026 · Source and changelog review. The original findings and captures below describe earlier builds. Use this section for planning. No new browser run, print test or accessibility pass was performed.

### Recommended order

1. **Validate the repaired audit routes (QA01).** The route definitions now use the current Create steps, Studio inspector, phone View menu and Production destinations. Force a fresh run of `details`, `reverse-draft` and `preflight-return` before relying on saved results. See [the audit instructions](qa/ui-audit/README.md).
2. **Check recent changes in the browser.** Verify mobile language switching and compare exported files with the selected faces. The offline screenshot sweep does not verify downloaded file contents.
3. **Check Header and Ofuda on a phone.** Verify the template panels, exports and keyboard focus after closing each editor. Try entering from kit, a single face and Design Lab.
4. **Finish the remaining simplification work.** Review reusable assets and global menus. Measure navigation and performance before refactoring shared code.

### Implemented in the current source

These entries cover the main user-facing change. They do not constitute release sign-off.

| Finding | Current behaviour |
| --- | --- |
| CR01, CR02 | Design leads with looks and keeps basic material choices. Advanced colour and style controls are outside Create. The face order is Front, Back, Both sides. |
| CR03 | Create offers Upload artwork and Browse creatures. Browse includes Builder. The existing Builder shortcut and direct Lab entry remain available. |
| CR04 | Customise description & stats leads with the selected layout. Traits and series settings open separately. |
| ST01, ST02 | Sticker Back has its own inspector. Blank descriptions show the backing-card or automatic text. Switching to the card keeps a draft for Custom. |
| ST03, ST04 | Tools contains pins and section shortcuts. Layers stays accessible. Card titles are distinct from packaging, and inspector tabs select a face. |
| ST05 | Reset sits below the fields, checks for overrides and returns focus to the source selector. |
| DL01, DL02, DL07 | Design Lab browsing uses shared destinations. Specialist sample tools are grouped. Production owns print checks, print runs and ICC proofing. |
| PR01, PR03 | Production separates product faces and omits creative shuffle and foil controls. |
| PR05, PR06 | Print run owns quantities, cost and sheet layout. Guided export retains its review during project preflight. |
| PR07, PR09, PR10 | Production separates mask preview from output settings. Selected dimensions and primary actions precede proofs, packaging tools and help. Repeated download shortcuts were removed. |

### Partly addressed or awaiting verification

| Finding | Remaining decision or acceptance check |
| --- | --- |
| PK01, PK02, MB04 | Templates now groups the catalogue, history and presets. Ofuda has one Export button on narrow screens. Close retains the underlying view. The four primary button colour pairs measure 5.41 to 6.46 against their backgrounds. Check rendered contrast, focus return, file downloads and 200% text in a browser. |
| QA01 | Updated the sweep and focused review scripts. Route generation and static control checks passed at all six configured widths. Browser interaction, actual export contents and remaining historical test scripts still need verification. |
| CR05 | Logic checks covered two creatures and a draft round trip. In Studio, type notes, switch sources, randomise, undo and reopen a saved project. Compare Create, the reverse preview and a downloaded back PNG. |
| DL03, DL04 | Builder starters expand on demand. Library uploads use one preview for three destinations. Artwork now accepts imports into a fitted draft with raster cleanup and SVG availability guidance. Verify part navigation and run the art-draft browser route, then compare the downloaded SVG with the preview. |
| DL05, DL06 | Lettering, Colourways, Collections and Templates changed. Keep palettes out of Create. Check shared colour controls and whether each asset type has one clear editing destination. |
| PR02, EX01 | The Production view identifies sticker and card faces. Finish leads with the pair ZIP. Compare review text with actual files for a single seal and a packaged series, including the reverse and specialist outputs. |
| PR04, PR08 | Product sizes are contextual and proof tools have distinct names. Check whether blockers are visible early enough and whether screen calibration is easy to find from actual size. |
| MB01, MB02 | View groups zoom controls on phones. Pan and Fit remain exposed. Inspector labels and tooltip handling changed. Check repeated zoom, touch dismissal, toolbar fit and access to the editor on a narrow phone. |
| MB03 | Recheck the original language and theme sequence below. Confirm Front and Back remain distinct after returning from both packaging editors. |

### Still open

| Finding | Work remaining |
| --- | --- |
| GL01, GL02 | Review project and appearance menu grouping, context actions and overlay exits. Check Escape, outside click and focus return. |
| EN01 | Product labels and state are still split across modules. Preserve existing mode values, button IDs, shortcuts and saved projects. |
| EN02, VD01 | Review CSS overrides and visual consistency alongside the affected screens. |
| EN03, EN04 | Preserve deferred asset loading. Measure cold load and profile face changes, slider movement and theme changes before optimising. |

## Historical review and implementation notes

The original v42.83 audit and subsequent pass notes follow in chronological order of documentation. Earlier open items and the original roadmap are retained for context.

## Create follow-up checklist

1. [x] **Create preview views** — Front, Back, Both sides now share the same order on desktop and mobile. Create starts on Front below 1024px and Both sides on wider screens. Explicit choices persist for the tab session. Details temporarily opens Back. Verified at 390 × 844 and 1440 × 900 in `tests/create_preview.py`.

## Implementation follow-up · 30 December

The findings below describe the original audit. The first local pass removed the Design creature shortcut and repeated Create headings (part of CR01), moved Studio reverse controls into the inspector (ST01), stacked the description selector (ST02), separated Production face choices (PR01) and suppressed touch-triggered hover hints (part of MB02). See [Desktop Design](qa/ui-audit/results/phase-one/1440design.jpg), [phone reverse](qa/ui-audit/results/phase-one/390reverse.jpg) and [Japanese return](qa/ui-audit/results/phase-one/390finalJa.jpg).

Still open are mixed-language inspector strings, longer-term monitoring of MB03, broader mode consolidation, inherited copy preview and the remaining roadmap. Production retains a single sticker-front entry and a contextual sticker Back because its kit view includes card artwork. Card opens both card faces. No export formats were changed.

### Second pass

- CR01 and CR02. Create uses one inactive appearance for Both sides, Front and Back. Design starts with the featured looks. The duplicate Borders link was removed and Compare foils moved into Foil & border settings. Variations remains in Design Lab. The Create header shows Shuffle Style on Design only. The exact material selectors remain available.
- ST03. Pins moved inside Tools. Closing Tools hides pinned links without deleting saved pins. Layers and the editor section links still need a separate review.
- PR03. Removed Shuffle Style and the foil editing bar from Production. Kept plate inspection, view selection and export. The sticker reverse still has its existing editor shortcut.
- [Local screenshots](qa/ui-audit/results/simplify-two/) cover Design, expanded settings, Studio tools, pins and Production. Earlier evidence below describes the pre-change build.

### Phase 2 · Create and Studio review

- CR01–02. One Browse collections action leads to the filtered collection list and its catalogue. Surprise me remains in Collections. Create keeps Shuffle Style and Save style. Non-foil backgrounds hide the foil selector and samples. Custom colours holds the four ink channels and the Japanese ink library. Named material selectors remain for direct selection. Removed the previous-step footer control, empty Finish footer and duplicate Quick guide.
- EX01. Download both sides (ZIP) leads Finish. Individual PNG and transparent front exports remain available. Verified a sample archive contained front and back PNGs at 2048 × 2048. The advanced export workflow remains open for the Production phase.
- ST03–04. Section shortcuts on long panels appear when Tools is open. Artwork keeps its direct jumps to position and cleanup. The card front no longer repeats the two section names as navigation. Front title and Back title refer to card content. The separate Header and Ofuda editors remain available. Layers stays directly accessible because it selects elements on the canvas.
- [Desktop Design](qa/ui-audit/results/phase-two-review/1440design.jpg) · [phone colours](qa/ui-audit/results/phase-two-review/390inks.jpg) · [phone Finish](qa/ui-audit/results/phase-two-review/390finish.jpg) · [card front](qa/ui-audit/results/phase-two-review/1440card.jpg) · [Studio Tools](qa/ui-audit/results/phase-two-review/1440tools.jpg).
- Next review the two Design Lab directories together. The card inspector's Header settings can still be opened while the canvas shows backing cards. Check the editing and return path before merging it with the packaging editor.

### Phase 3 · Design Lab navigation and sample books

- DL01. The eight illustrated rooms, desktop Tools panel and phone menu now share the same 32 destinations and ordering. Search, Recent and History retain their existing direct routes. The full tool list stays closed on entry. Desktop users can search inside Tools and press Escape to clear the query, then Escape again to close the panel. On phones the current tool selector includes Home and the previous tool. The return button names the originating workspace.
- DL02. Foil and Borders show the samples sooner. Specialist controls and sheet exports are under Foil tools & export or Pattern tools & export. The category buttons replace the second visible border filter. Recent is omitted in both browsers. Favourites appears when material selections have been saved. Unfiltered totals and the single-plate series action are hidden.
- Evidence includes [Home](qa/ui-audit/results/lab-simplification/1440home.jpg), [desktop tool list](qa/ui-audit/results/lab-simplification/1440rail.jpg), [phone Borders](qa/ui-audit/results/lab-simplification/390finalBorders.jpg) and [narrow phone Foil](qa/ui-audit/results/lab-simplification/320finalFoil.jpg).
- Outstanding work includes the individual creative editors, templates and the division of print functions between Lab and Production (DL03–07). Keep those routes available until the replacement paths have been checked.

### Create follow-up · Design essentials

Create now groups Browse collections with the featured designs and retains the background, foil stock and border choices. Removed Foil & border settings, Palette, Custom colours and Save style from this panel. Studio retains the detailed controls, including all ten palettes and the 250-ink library. Browse collections opens the existing Save current style action. The canvas frame shortcut now targets the quick border selector. See [desktop Design](qa/ui-audit/results/create-essentials/1440design.jpg) and [phone Design](qa/ui-audit/results/create-essentials/390design.jpg).

### Phase 3 — Design Lab editors

This pass addresses parts of DL03–DL06. Builder keeps Mutate and Apply to seal beside the preview. Character colours, variants and SVG export sit below the parts. Artwork groups tracing and SVG output together. Lettering shows banner fields only when relevant and preserves the draft on a round trip through Advanced typography. Colourways groups the atlas, simulator and contact sheet. Templates puts saved work first, distinguishes an empty collection from a filtered list and asks before deleting.

Local Chromium checks covered 390 × 844 and 1440 × 900. See [Builder](qa/ui-audit/results/lab-editors/1440newBuilder.jpg), [Artwork](qa/ui-audit/results/lab-editors/390newArtwork.jpg), [Lettering](qa/ui-audit/results/lab-editors/1440newLettering.jpg), [Colourways](qa/ui-audit/results/lab-editors/390newColourways.jpg) and [saved template](qa/ui-audit/results/lab-editors/390saved.jpg). The preview fit checks covered all six audit sizes.

Still open are Builder part navigation, the upload handoff into Artwork, shared palette controls and Asset Library routing.

### Phase 3 — Production print tools (DL07)

Production now owns Print check and ICC proof under Pre-Flight & Proofing, and Print run under Cut & Print Files. Design Lab has seven rooms and 29 tool links. The former print room, navigation links and print favourites are hidden from Lab browsing. Stored favourites remain intact. Search and contextual shortcuts still open the shared editors and return to the originating desk. The separate Collections favourites destination remains open for review.

Regression coverage includes desktop and phone navigation in `tests/production_print.py`, proofing and calibration in `tests/calibration4181.py` and sheet layout in `tests/imposition4183.py`.

### Production follow-up — duplication review

Reviewed the local Production workspace in Chromium at 1440 × 900 and 390 × 844. These are recommendations. No controls were changed in this review.

| Priority | Finding | Recommended change |
|---|---|---|
| PR05 · High | [Sheet & Cost Estimator](qa/ui-audit/results/production-review/1440estimate.jpg) assumes 20 seals per A4 sheet for 48 mm trim. [Print run](qa/ui-audit/results/production-review/1440run.jpg) fits 15. For 50 copies without bleed at A$4.50 per sheet, the estimates are A$13.50 and A$18.00. A colour-only PDF generated in memory and reopened with PDFLib contained four A4 pages. | Use the Print run calculation for both the estimate and sheet layout. Keep one editable quantity and cost per sheet. Retain separate card and ofuda estimates with clear scope. Distinguish physical sheets from white and reverse PDF pages. |
| PR06 · High | In [Review](qa/ui-audit/results/production-review/390review.jpg), Full project check invokes the same report as Production → Preflight. Closing the report leaves the wizard closed. Reopening starts at Full release kit even after selecting Multiple copies per sheet. Reproduced at both sizes. | Use **Project preflight** for both entry points. Return to the same destination and review step when the report closes. Recheck after edits. Keep the lighter destination checks in Review. |
| PR07 · High | White Mask, CutContour and Crop Marks look like equivalent inspection switches. Only White Mask toggles a preview. The others write to print settings. Crop marks depend on bleed for some outputs. | Label the preview **Preview white mask**. Group the other two under **Output settings** and show effective settings in the export review. |
| PR08 · Medium | [Preflight](qa/ui-audit/results/production-review/1440preflight.jpg) checks project content and print settings. Print check renders ink separations and measures printer accuracy. ICC proof simulates colour. Calibrate 1:1 adjusts screen scale. | Keep all four functions. Use **Project preflight**, **White ink & registration**, **ICC colour proof** and **Calibrate screen**. Put screen calibration beside actual-size preview. Keep X/Y printer measurement with registration. Move History out of proofing. |
| PR09 · Medium | Guided export, Export Wizard and Export studio name one workflow. Release ZIP, Social Launch Kit and Copy Style Link repeat header actions. Ofuda Gang PDF and Mirrored Backs PDF repeat guided sheet exports. | Keep **Guided export** as the primary workflow with one consistent name. Retain the header for quick downloads. Remove repeated sidebar launches once all file choices are confirmed reachable. Keep Print run for quantities, layout, sheet SVG and CSV. |
| PR10 · Medium | Export Shortcuts switches to Studio. Ofuda & Header opened the card header tab with the spread preview. Cuts and Releases also open editing tools. The [phone sidebar](qa/ui-audit/results/production-review/390desk.jpg) puts unrelated packaging sizes and help above Preflight. | Lead with selected output, Project preflight, Guided export and Print run. Put proofs below. Group editor links under **Edit in Studio** or **Design Lab** with the actual destination. Show packaging measurements only for relevant products. Keep the print guide as contextual help. |

Before removing shortcuts, verify the same files and settings remain reachable from [Export](qa/ui-audit/results/production-review/390export.jpg) and [Guided export](qa/ui-audit/results/production-review/390wizard.jpg). Test a seal alone and a packaged series. The review traced shared handlers and checked one generated PDF. It did not validate every ZIP or print separation.

## Original v42.83 executive summary

Keep the paired artwork and the four Create tabs. The strongest view is [Create on a laptop](qa/ui-audit/results/ux-review/1366home.jpg). You can judge the seal, read its reverse and change the look in one place. The biggest usability problem arrives when the user changes what they are looking at and the controls still describe something else.

Start with one concrete task. A maker should be able to change the sticker rumour, check the backing card QR code and export both without guessing which “Back” is active. Fix product and face selection before reducing the remaining controls. Then simplify Design Lab by removing its second directory, and Production by taking creative changes out of proofing.

## Ten highest-impact improvements

Each row is one finding. D means reproduced defect, R a design recommendation and V a concern needing another check. High affects the intended product, edit or output, medium creates friction, low concerns polish. The final column gives relative effort and regression risk in that order. Screenshots are local to this checkout.

| Rank and ID | Status | Location and evidence | Problem and decision | Effort / risk |
|---|---|---|---|---|
| 1 · ST01 | D High | Studio [reverse](qa/ui-audit/results/ux-review/1440reverse.jpg) and [phone](qa/ui-audit/results/ux-review/390reverse.jpg) | Selecting sticker Back changes the canvas but leaves Seal Border & Frame, full-kit presets and front shape in the inspector. The only obvious reverse editor is across the canvas. **Relocate** the existing stock, slit and copy editor into the inspector for this face. Restore the prior front section on return. | M / high |
| 2 · PR01 | D High | Production [phone after Card](qa/ui-audit/results/ux-review/390prod.jpg) | Two Back buttons select different objects. A tap on the first shows the liner and hides the card faces. Card then the second Back shows the QR card. **Redesign** around persistent Sticker and Card choices and one Both / Front / Back group, with product-qualified accessible names. | M / high |
| 3 · ST02 | D High | [Seal Back Editor](qa/ui-audit/results/ux-review/390ura.jpg) | The last line of Use Backing Card Description is cut off. The selector cannot fully explain where inherited copy comes from. Stack Source over a full-width control, use “Backing card” and “Custom”, and show inherited text read-only. Preserve blank override semantics. | S / medium |
| 4 · PR02 | R High | [Full kit](qa/ui-audit/results/ux-review/1440cleanprod.jpg) and [wizard](qa/ui-audit/results/ux-review/390wizard.jpg) | Full kit shows seal front and both card faces. Sticker reverse, Header and Ofuda are absent. Full release kit is also a file destination. **Rename** the view “Seal + card” with the included faces specified, or show all selected faces. List actual files at review. No missing export file was established. | M / high |
| 5 · DL01 | R High | [Lab home](qa/ui-audit/results/ux-review/1440lab.jpg) | The rail and room cards repeat Layers, Lettering, Borders and many other tools under different groupings. **Remove** the full rail on Home. Keep the illustrated rooms. Inside a tool replace the directory with a compact room switcher and Home. | M / medium |
| 6 · CR01 | R Medium | [Design](qa/ui-audit/results/ux-review/1440home.jpg), [Details](qa/ui-audit/results/ux-review/1440details.jpg) | Variations, character strip, repeated section name and Shuffle Style persist during copy work. **Hide contextually**. Keep Shuffle on Design, move Variations to Lab and retain character selection on Creature. Remove the matching section heading where the selected tab already names it. | S / low |
| 7 · ST03 | R Medium | [Studio](qa/ui-audit/results/ux-review/1440studio.jpg) and [tablet](qa/ui-audit/results/ux-review/768studio.jpg) | Layers, Pins, Tools, four editor tabs, title block, six section links and accordions precede the first border edit. **Consolidate** section links into the actual section headings. Put Layers next to artwork, Pins inside Tools until used. Retain keyboard access to all three. | M / medium |
| 8 · PR03 | R High | [Production](qa/ui-audit/results/ux-review/1440prod.jpg), [card proof](qa/ui-audit/results/ux-review/1440pback.jpg) | Shuffle Style sits beside proofing and export. Full kit also exposes live foil controls. **Remove** these creative actions from Production. Keep proof toggles and one route back to the selected face in Studio. | S / medium |
| 9 · DL02 | R Medium | [Foil](qa/ui-audit/results/ux-review/1440Foil.jpg) and [Borders](qa/ui-audit/results/ux-review/1440Borders.jpg) | Counts, Recent, Favourites, sheet exports, specialist tools and scope actions crowd the first row of samples. **Consolidate** both browsers around search, category, selection, Inspect and Apply. Move sheet export into an overflow menu. Show series scope only for multiple plates. | M / high |
| 10 · EX01 | R High | [Finish](qa/ui-audit/results/ux-review/1440finish.jpg), [Production](qa/ui-audit/results/ux-review/390prod.jpg) | Global Export, inspector Export, Guided export, Release ZIP and Finish downloads compete. **Keep** direct Finish downloads, make the pair primary, use one shared advanced wizard with destination preselected. Preserve specialist plate output inside Production. | M / high |

## Proposed navigation

| Workspace | Primary path | Contextual access |
|---|---|---|
| Create | Design · Creature · Details · Finish | Both sides / Front / Back. Details opens Back, Finish restores Both. Matching packaging opens Studio. |
| Studio | Sticker · Card · Header · Ofuda | Sticker and Card open paired. Selecting a face sets its inspector. Header and Ofuda open their existing editors. |
| Production | Overview · Sticker · Card · Header · Ofuda | Reuse Studio face selection. Place plate checks, proof and export in the inspector. |
| Design Lab | Illustrated rooms → tool | Home returns to rooms. Return to Studio or Create names the originating workspace. Preserve uncommitted work or ask once about discarding it. |

Use the existing header and product strip. Add no permanent row. Keep undo, redo, project save, project recovery, language, one global search and export. A filter that searches only the current library has a distinct purpose. Keep it where a long list warrants it.

## Workspace decisions and remaining findings

The evidence codes below are filenames in [the new captures](qa/ui-audit/results/ux-review/) without .jpg. “Archive” refers to the named route and step in the [earlier gallery](qa/ui-audit/results/index.html). Archive findings are candidates to verify before changing anything.

| ID · status | Evidence | Current behaviour, consequence and recommendation | Effort / risk |
|---|---|---|---|
| CR02 · R Medium | 390home, 1440home | Comparing foils and borders precedes picking a first look. Each material has both a selector and a swatch carousel. Lead with looks, retain swatches and put exact selection plus Compare in the respective browser. Keep the selected material name visible. Hide arrows and dots for a single page. | M / medium |
| CR03 · R Medium | 1440creature, 390creature, 1440Builder | Upload artwork, Character Creator and Browse characters compete. Keep Upload and Browse, put Build a creature inside Browse. Use Creature consistently for the same object across Builder, Character Creator and Create. Keep Auto-fit and Auto-match colours beside the selected artwork. | S / medium |
| CR04 · R Medium | 1280details, 1440guide | Customise description & stats opens Monster Field Guide with traits, writing, series and three bottom actions. Repeat the trigger name as the title. Lead with text and stats, disclose traits and series separately. Distinguish Save traits only from Apply field notes by saying what will remain unchanged. Keep Class here. | M / high |
| CR05 · V High | 1440details, 1280details, js/create.js | Sample KUBI notes vary, but a single creature cannot demonstrate specificity. Check two dissimilar creatures, manual copy, blank inheritance, reroll, mode changes, undo and reload. Compare the selected text with the reverse and exported PNG. Generated suggestions must never silently replace authored text. | M / high |
| ST04 · R Medium | 1440card, 390card | Card Front contains Header, while Header also opens a packaging editor. Rename the card subsection “Top title” and reserve Header for packaging. Keep card Front and Back tabs only if they also select the corresponding canvas face. | S / medium |
| ST05 · R Medium | 390ura, 1440ura | Reset all seal back overrides is the biggest red action. It looks like confirmation. Move reset below the fields as a quiet destructive action, disabled until an override exists. Keep Escape and focus return, which worked. | S / medium |
| DL03 · R Medium | 1440Builder | Library, Encyclopedia, Builder and Upload sit above character thumbnails, colour controls, Parts, Character, then Head and facial parts. Start with the composite and one parts list. Reveal subparts only for the component in focus. Keep Apply to seal distinct from Save character. | M / high |
| DL04 · R Medium | 1440Artwork, 1440Builder | Upload is in the character picker while trace, breakout and SVG controls are in Artwork. Route imported artwork directly to a fitted preview. Disclose trace options after Trace is chosen, keep Before and Discard, and explain disabled SVG actions beside the controls. | M / high |
| DL05 · R Medium | 1440Lettering, 1440Colourways | Lettering opens with a large link to another Lettering Studio above the fields. Colourways offers Atlas, Simulator and contact sheet before a colour is picked. Keep live name, reading and type controls together. Move specialist links after basic editing. Use one palette picker across Create and Studio. | M / medium |
| DL06 · R Medium | 1440Templates, archive asset-library step 2 | Six historic cards, Full Gallery, Save as template, category filter, search and two imports precede an empty saved list. Hide list tools while empty. Separate curated examples from saved designs. Keep Asset Library for reusable files, with a single route to edit each asset type. | S / low |
| DL07 · R Medium | 1440lab, 1440prod | Print check, Print run and ICC proof appear as a Lab room and in Production. Move ownership to Production. Keep a contextual check for the current design. Remove Favourites as a permanent destination while preserving saved flags. | S / medium |
| PK01 · R Medium | 390header, 1440header, 390ofuda, 1440ofuda | Template previews, sample book and historical collection compete above editing. Keep one template picker with historical designs as a category. Retain Header fold and bag views. Group Ofuda print formats under Export on narrow screens so the last PDF action does not wrap onto its own row. | M / medium |
| PK02 · V Medium | 390aizome, 390shiro | Done closed each editor and left the corresponding packaging preview active. Clarify “Return to Studio” versus “Return to kit”. Test entry from kit, individual faces and Lab separately before changing return behaviour. | S / medium |
| GL01 · V Medium | Archive Projects step 2, settings step 1, asset-library step 2 | The old menu mixed project management, display preferences and tools. Projects also offered branding and collections. Verify current menu, then group Open, Save and recovery together. Put density, text size and theme together. Keep meaningful version history, drop recent-style shortcuts. | S / medium |
| GL02 · V Medium | Archive context step 2, 1440Borders, 390wizard | Keep context actions specific to the clicked layer. Do not repeat global navigation in a right-click menu. In the wizard hide Back on step one. In browsers keep Cancel for pending changes and use a single exit when clean. Test Escape, outside click and focus restoration per overlay. | M / medium |
| PR04 · R Medium | 390prod, 1440cleanprod | The same panel presents plate count, packaging dimensions, technical profile, print guide and proof actions regardless of the visible item. Lead with selected output size and blocking issues. Expand profile, costs and unrelated packaging on demand. Preserve the actual preflight checks. | M / high |

## Mobile, language and visual hierarchy

| ID · status | Evidence and decision | Effort / risk |
|---|---|---|
| MB01 · R High | [Phone Studio](qa/ui-audit/results/ux-review/390studio.jpg) uses four strips above the art. Below it Expand, View, pan, zoom and Fit precede Expand editor. Distinguish “Full preview” from “Edit”, keep Fit and put detailed zoom controls in View. Keep paired overview and tap a face for readable detail. | M / high |
| MB02 · D Medium | [Japanese Sumi](qa/ui-audit/results/ux-review/390sumi.jpg) shows an English Menu tooltip over workspace navigation, English Pins and Tools, and an English inspector heading. [Aizome](qa/ui-audit/results/ux-review/390aizome.jpg) also shows the tooltip after the menu closed. Localise dynamic labels and dismiss hover hints after touch and on workspace changes. Retain accessible names. | M / medium |
| MB03 · V High | [Japanese Details after theme changes](qa/ui-audit/results/ux-review/390jpdetails.jpg) shows 裏面 twice. [Fresh session](qa/ui-audit/results/ux-review/390jaFinal.jpg) and a second packaging round trip without the theme sequence showed 表面 and 裏面 correctly. Repeat Studio sticker Back → Japanese → Sumi → Header → Aizome → Ofuda → Shiro → Create → Details. Assert settled labels and pressed states after every transition. Cause and duration unresolved. | M / medium |
| MB04 · V Medium | [Dark Ofuda](qa/ui-audit/results/ux-review/390ofuda.jpg) has a very faint lower PDF action. Verify whether enabled, measure contrast in each theme and provide an explanation if unavailable. Check focus rings, tab order, 200% text and 44 px touch targets. No full contrast or screen-reader pass was performed. | S / low |
| VD01 · R Low | [Desktop](qa/ui-audit/results/ux-review/1920studio.jpg) and [tablet](qa/ui-audit/results/ux-review/768studio.jpg) show how repeated boxes, rules and small captions compete with the work. Use spacing between groups, one brass rule between sections and vermilion for selection or the main action. Reserve the hanko for identity. Standardise the current mix of double arrows, triangles and text arrows with one directional icon family. | M / low |

Keep Washi, Shiro, Sumi and Aizome. Let the prints carry the Shōwa colour and detail. The room illustrations already identify categories well. Keep paper grain on the desk only. Leave preview SVG, proof and export backgrounds independent of theme. Use Australian spelling and consistent sentence case for interface actions. Preserve artist names, authentic Japanese titles and user-authored copy.

## Engineering and performance

| ID · status | Source and decision | Effort / risk |
|---|---|---|
| EN01 · R High | js/lab-home.js maps kit, seal, card and packaging, rewrites compact labels and then applies workspace labels. js/create.js triggers mode buttons and js/stage.js also references those IDs for paired views. Derive visible actions, accessible names and selected face from one workspace/product/face mapping. Preserve mode values and IDs referenced by js/export-kit.js, hotkeys and older projects. | L / high |
| EN02 · R Medium | styles.css imports six modules in order. The final css/printshop.css is 322,812 bytes with 242 lines matching !important. Consolidate each affected component in its owning module during its phase. Compare computed styles at both sides of the 640 px portrait rule. Preserve import order until tested. | M / high |
| EN03 · R Medium | js/crests.js already requests js/crest-paths.js and js/creatures.js through ensureLib. Preserve deferred loading. Measure cold HTTP transfer and first open separately. Avoid rendering both Lab directories and off-screen gallery previews before selection. No measured speed-up or current transfer budget is claimed. | M / medium |
| EN04 · V Medium | Trace one face switch, slider drag and theme change through js/desk.js, js/ui-sync.js and js/stage.js. Count event callbacks, SVG replacements and undo entries before removing handlers. Multiple entry points alone do not prove double execution. Keep one undo step per committed edit. | M / high |
| QA01 · R High | qa/ui-audit/routes.py still targets the quick guide, old design filters and previous step locations. Update these routes before using failure totals as release criteria. Assert product, rendered text, inspector heading, focus and exported face. Run check_studio.py plus affected tests against a disposable copy before release. | M / low |

## Original prioritised implementation roadmap

1. **Selection and legibility** · ST01–02, PR01, MB02–03, EN01, QA01. Reproduce the language sequence first. Pass when each product and face has a unique name, correct preview and matching inspector at 390 and 1440, including keyboard selection, Escape and touch.
2. **Remove clutter** · CR01–04, ST03–05, MB01, GL01–02. Keep the four Create tabs, paired defaults, foil-only shuffle and approximately 80% initial creature scale. Confirm Details and Finish transitions and preserve saved projects, manual copy and undo under CR05.
3. **Simplify discovery** · DL01–07, PK01–02. Check the same asset can be browsed, applied and cancelled without losing the prior face or importing it twice. Check small screens and Japanese long labels.
4. **Proof and handoff** · PR02–04, EX01. Compare selected faces, dimensions, text, transparency and plate contents against actual PNG, PDF and ZIP outputs for a saved project. Include one sticker-only and one packaged project.
5. **Visual and performance checks** · VD01, MB04, EN02–04. Fold CSS cleanup into each preceding phase. Finish with all six sizes, representative themes, keyboard and touch, cold-load measurements and a regression review. No deployment as part of this plan.

## Evidence and limits

Reviewed the local source and project map, design direction, backlog, validator, representative tests and the existing sweep, routes, report and gallery. The [original coverage](qa/ui-audit/results/COVERAGE.md) recorded 7,980 attempts, 79 failed steps and 12 errors. Those are historical run counts. The [backlog](BUG_BACKLOG.md) documents subsequent changes, including Header font fixes. Earlier [Studio review](qa/ui-audit/results/studio-review/STUDIO_AUDIT.md) and [second opinion](qa/ui-audit/results/studio-review/STUDIO_SECOND_OPINION.md) predate the latest panels. The old card inspector on sticker Back was superseded. ST01 and ST02 describe the current build.

Used the existing sweep helpers in isolated offline Chromium sessions. New [targeted captures](qa/ui-audit/results/ux-review/) are separate from previous galleries and ignored by Git. Compare home, details and studio files prefixed 390, 768, 1280, 1366, 1440 and 1920 for 390×844, 768×1024, 1280×720, 1366×768, 1440×900 and 1920×1080 respectively. Reviewed representative frames, with deeper checks at 390 and 1440. Theme and language sampling used English Washi and Japanese Sumi, Aizome and Shiro. Some captures include transient hints. Files ending CardBack with a capital C followed an unavailable action while the sticker was selected. Use 1440pback for the verified card reverse.

Confirmed face transitions with visible artwork, rendered text or pressed states. Escape restored focus to Edit Seal Back. The review sampled expanded, selected, empty and unavailable controls. It did not exercise every permutation, physical device, full keyboard journey, saved-project migration or export format. No production code, styles or existing galleries were changed.
