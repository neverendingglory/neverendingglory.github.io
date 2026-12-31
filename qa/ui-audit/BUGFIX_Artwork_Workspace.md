# Haku Press Studio — Artwork, Create and shared workspace UI fixes

> Historical brief. The numbered priorities reflect the original assessment. Keep the acceptance checks and evidence tied to this review. See [Bug backlog](../../BUG_BACKLOG.md) and [current workflow](../../DESIGN.md).

## Scope and evidence

Based on the supplied desktop screenshots of Design Lab > Character workshop > Artwork and Create > 48×48 Seal, plus user feedback about preview controls and design shortcuts. This is a visual review, not a verified source-code or interaction audit. Investigate each finding before implementation. Read AGENTS.md, DESIGN.md and PROJECT_MAP.md first, and preserve existing design tokens, functionality and project data.

## BUG-01 — Redundant tool header (priority: high for this refactor)

The full-width Artwork title container repeats the active tool already identified by the breadcrumb and selected sidebar item. Its subtitle and Cancel button consume approximately 85–100 pixels of vertical space in the supplied screenshot.

- Remove the duplicate title container where the breadcrumb and selected navigation already identify the tool.
- Move useful descriptive copy into accessible contextual help; do not remove the only discoverable instructions.
- Retain the breadcrumb, selected sidebar state and Back to Desk navigation.
- Consolidate Cancel and Back to Desk only after verifying their actual semantics. If one discards staged edits and the other preserves them, retain an explicit discard action and appropriate unsaved-change confirmation.
- Retain Apply artwork and its existing commit semantics.
- Audit other Design Lab tools for the same redundant header pattern, including Explore > Recent (confirmed by an additional screenshot). Prefer a shared layout fix over per-tool CSS overrides.
- Do not remove the sole accessible page heading: retain an appropriate semantic heading, visually hidden if necessary.

Acceptance: functional workspace begins directly below the navigation strip, recovered space is usable, navigation remains clear, and no staged changes are silently lost.

## BUG-02 — Inefficient preview and inspector layout (medium)

The seal preview and right-hand controls are separated by substantial whitespace. Review the responsive grid, preview sizing and inspector width. Use available space efficiently without stretching the artwork or making controls excessively wide. Keep the preview square and preserve artwork proportions. At narrower widths, reflow controls without horizontal page overflow.

## BUG-03 — Weak control grouping and action hierarchy (medium)

Monster breakout and Vector artwork are visually crowded together, despite substantial unused space elsewhere. Introduce consistent section spacing, modest heading sizes and clear control groups. Standardise button sizing and alignment. Consider a shared workspace action footer for Apply artwork and any necessary discard action; first verify whether Apply commits the whole tool or only vector changes. Avoid duplicate actions and sticky elements that obscure content.

## BUG-04 — Imprecise sliders (medium)

Head scale and Omit tiny paths have no visible numerical readouts in the screenshot. Expose current values and units, accessible labels and appropriate reset controls. Preserve existing valid ranges and defaults; do not invent new parameter limits. Consider editable numeric inputs where useful. Put Colours and minimum-path controls on separate rows when necessary. Explain the effect of increasing the path threshold.

## BUG-05 — Artwork functionality and terminology (medium; investigate)

The subtitle advertises import, clean, trace and foreground breakout, but import and cleaning controls are not visible in the captured state. Determine whether they exist in conditional panels or elsewhere. Expose or link to them where appropriate, or correct the description. Consider a clearer label such as Artwork layering for the breakout selector while retaining established project terminology where useful. Explain brush mode and the fixed-mask behaviour contextually.

## BUG-06 — Vector preview and disabled actions (medium; investigate)

Restore original SVG and Save head SVG appear disabled without visible explanations. Verify their prerequisites and provide accessible helper text or tooltips. Check whether tracing is preview-only until applied, whether original artwork can be restored, and whether original/traced comparison is already available. Add a comparison mode if missing and justified. Ensure cancel and undo preserve the original artwork correctly.

## BUG-07 — Preview inspection controls (medium; investigate)

No zoom, fit or pan controls are visible. Reuse existing shared inspection functionality if available. Consider original/traced comparison, isolated artwork inspection and transparency inspection. In brush mode, verify brush size, mask visibility and undo/redo before adding new controls. Treat missing optional capabilities as enhancements rather than confirmed bugs.

## BUG-08 — Sidebar density and scrolling (low)

Kit themes is partially visible at the scroll boundary and Character workshop wraps onto two lines. Review scroll containment, active-item visibility, category heading wrapping and Recent tools density. A partially visible item during normal scrolling is not itself a defect. Consider collapsing Recent tools where useful; do not remove navigation functionality.

## BUG-09 — Floating preview mode selector consumes canvas space (high)

The Single / Compare 2 / All Grid selector sits above the seal inside the canvas. Move it into the existing bottom canvas toolbar alongside Pan, zoom, Fit, 1:1 and View. Consider shorter labels Single / Compare / Grid, retaining accessible descriptions and existing mode semantics. On narrow screens use an accessible compact selector or overflow menu. Do not obscure artwork or create a second toolbar row unnecessarily.

Acceptance: all three modes remain functional, keyboard accessible and clearly selected; the selector no longer reserves artwork space or overlaps the preview. Verify actual layout geometry rather than assuming the relocation increases preview size.

## BUG-10 — Preview fit and excessive canvas whitespace (high; investigate)

The supplied 1736×864 screenshot shows an approximately 450×450 seal, with considerable unused canvas space and a 75% zoom readout. Fit appears selected, but verify actual state and zoom semantics. Inspect hardcoded dimensions, zoom caps, padding, toolbar reservations and fit calculations. Fit should maximise the complete artwork within usable canvas bounds, preserving aspect ratio and modest safety margins. Recalculate on resize, sidebar changes, product switches and comparison mode changes. Preserve manual zoom, pan and true 1:1 semantics. Do not impose an arbitrary target pixel size or upscale raster exports as a side effect.

Acceptance: no clipping, distortion or unintended zoom resets; measurable improvement in usable preview area where space permits. Test Single, Compare and Grid as well as other product views.

## BUG-11 — Sidebar width and control density (medium)

The Create sidebar occupies roughly one third of the captured desktop width. Investigate resizable and collapsible states, with width appropriate to editing versus browsing variations. Suggested desktop starting points only: compact 300–340 px, expanded 480–580 px, collapsed 48–56 px. Respect existing responsive rules and minimum control widths; use accessible resize controls and mobile-appropriate layouts. Compact oversized pagination, review workflow header spacing, remove unnecessary nested borders and redundant label-only tooltips, and standardise selected states without erasing meaningful distinctions. Review overlap between View and other preview controls.

## BUG-12 — Replace low-value Customise shortcut with contextual comparison tools (medium–high)

The Customise button beside Design reportedly configures which three primary design presets are shown. Verify its actual behaviour. The label suggests product editing rather than interface preferences. The user prefers direct access to the existing foil and border comparison workspaces, which display multiple mockups together.

- Replace the prominent Customise shortcut with clearly labelled Compare foils and Compare borders shortcuts. Use compact responsive placement or an accessible menu if both cannot fit.
- Locate the existing Design Lab Compare foils tool and identify the actual border comparison tool in the repository; do not invent a route or duplicate a tool. If no equivalent border tool exists, report the gap before implementing new functionality.
- Open comparison with the current seal artwork and relevant project settings. Reuse existing navigation, preview and state-management APIs.
- Allow the user to select and apply a foil or border and return to the originating Create section. Preserve artwork, text, positioning, other settings and unrelated product state. Cancel/back must not commit staged changes; verify undo/redo and dirty-state behaviour.
- If the existing preset customisation is useful, relocate it to a clearly named secondary preferences or overflow action rather than deleting functionality or stored preferences.
- Audit other contextual shortcuts (Character → Artwork/Character library; Background → foil comparison; Colour → Colourways; Finish → Light table/Rarity). Treat these as candidates, not mandatory new features; avoid clutter and duplicate entry points.

Acceptance: both comparison shortcuts are discoverable, use the current seal, and support a safe apply-and-return or cancel-and-return workflow. Existing preset browsing, favourites, recent items and stored preferences remain intact. Verify mobile layout and keyboard focus restoration.

## BUG-13 — Inconsistent catalogue title capitalisation (low)

The supplied Meiji catalogue detail screenshot displays the prominent title `hanabishi` in lowercase. Display it as `Hanabishi` for consistency with catalogue title styling. Lowercase romanised Japanese is not inherently incorrect; this is a presentation convention.

- Audit visible catalogue titles across patterns, borders, foils, designs, thumbnails, detail headings, dropdowns and tooltips.
- Capitalise the initial letter of ordinary displayed titles consistently; preserve Japanese script, macrons, intentional brand styling and established exceptions. Do not indiscriminately title-case every word.
- Prefer a shared display-name convention or explicit display labels. Do not change internal identifiers, filenames, database keys, search behaviour or saved project compatibility.

Acceptance: Hanabishi displays consistently wherever used as a catalogue title; other audited titles follow the same convention without corrupting multilingual text or identifiers. Add representative regression checks.

## BUG-14 — Excessive catalogue filter and pagination footprint (medium)

The Create > Design screenshot shows All (15), Favourites and Recent as a full-width three-button row, competing with the four primary workflow tabs. The user prefers a compact catalogue filter rather than permanent large tabs.

- Consolidate All designs, Favourites and Recently used into a compact, accessible filter menu or selector. Default to All designs for new sessions subject to existing preference rules; communicate the active filter and relevant count.
- Coordinate placement with the Foils and Borders shortcuts in BUG-12; use responsive wrapping or overflow where necessary rather than crowding the heading.
- Preserve existing favourites, recent history, filtering semantics, empty states and thumbnail selection. Retain generous thumbnail sizes and Japanese subtitles.
- Compact oversized previous/next pagination controls, retain the visible range/count and accessible labels, and correctly disable unavailable directions. Coordinate with BUG-11.
- Review the vertical footprint of Make a seal, clarify the ambiguous Start... label after verifying its action, and improve favourite-star contrast on thumbnails. These are secondary review candidates, not confirmed functional defects.

Acceptance: the dedicated full-width filter row is removed or replaced with a compact equivalent; all three filters remain discoverable and keyboard accessible, counts and pagination update correctly, thumbnail size is not sacrificed, and no controls clip or overlap at supported desktop/mobile widths. Capture before/after screenshots and test filter switching, empty results, favourites and recent history with disposable projects.

## BUG-15 — Redundant onboarding controls in Create (medium)

The Create sidebar permanently displays Start... and Quick guide beside Make a seal. The user considers these controls unnecessary in the everyday editing workflow.

- Remove Start... and Quick guide from the permanent sidebar header; retain their existing functionality through the main Menu or Help, with clear labels.
- Verify what Start... opens before relocating it, including project setup and any destructive or staged-change behaviour.
- Evaluate removing the entire Make a seal header and decorative divider where product navigation and workflow steps already establish context; otherwise retain a compact heading.
- Consider optional first-use guidance with a persistent dismissal mechanism, without interrupting returning users.
- Audit other workspaces for permanently displayed onboarding controls. Coordinate with BUG-14; this entry supersedes its suggestion to merely relabel Start....

Acceptance: neither onboarding control occupies permanent Create sidebar space; both remain discoverable and keyboard accessible through the appropriate menu; existing setup and guide functionality is preserved; no unintended project changes occur; recovered space benefits editing controls and thumbnails. Verify at all supported viewport sizes and capture before/after screenshots.

## BUG-16 — Duplicated functionality across Create workflow stages (medium–high)

The Create > Character screenshot repeats artwork upload already available in Design, displays a redundant Character heading and project summary (`KUBI · BAD PULL TOYS · 48 mm`), and offers `Try characters & foils` despite foil selection belonging to Design. The user explicitly wants character browsing separated from foil selection.

- Audit Design, Character, Details and Finish together. Assign each editing function a primary home: Design owns styles, foils, borders, backgrounds and palettes; Character owns artwork selection, upload, creation, positioning and scaling; Details owns names, lettering, numbering and branding; Finish owns inspection and production/export preparation. Verify existing dependencies before moving controls, especially character names and colour matching.
- Replace `Try characters & foils` with `Browse characters`, reusing the existing Character library or character-only mode. Verify the combined browser's implementation first; do not merely rename a button that still changes foils. Preserve the current foil and unrelated design settings when browsing or replacing artwork.
- Make Character the primary location for Upload artwork and character selection/creation. Remove duplicated full editing controls from Design; retain only genuinely useful compact contextual shortcuts where needed, especially for initial setup.
- Retain Character Creator, Auto-fit art and Adjust artwork. Review Auto-match colours and move it to Design if it primarily changes the palette; retain an appropriate contextual action if it is intrinsically tied to artwork import.
- Remove the redundant Character section heading and decorative divider where the active workflow tab already establishes context; retain semantic accessibility. Remove the repeated project summary bar if equivalent information remains available in the status bar or project context.
- Reduce the height and padding of the three artwork action buttons while maintaining readable labels, accessible focus and adequate touch targets. Coordinate removal of Make a seal, Start... and Quick guide with BUG-15.

Acceptance: each stage has a distinct responsibility; Character browsing does not expose redundant foil selection or silently change the current foil; upload, creation, selection, auto-fit and adjustment remain functional; project state and navigation are preserved across stages; no essential action becomes inaccessible. Test character browsing, selection, replacement, cancellation, undo/redo, colour matching, stage switching and existing saved projects using disposable projects. Capture before/after screenshots at all supported viewport sizes. Treat exact control placement as a design decision to verify against the current source and mobile rules.

## Additional shared design principles

- Workflow ownership: assign each editing function a primary stage; avoid duplicate controls and unrelated editing responsibilities.
- Onboarding on demand: help and setup controls should not permanently consume productive workspace.
- Canvas-first: viewing controls belong in dedicated canvas toolbars and must not unnecessarily reduce or obscure artwork. Fit maximises usable preview area.
- Contextual discovery: prioritise product-editing shortcuts over interface-customisation shortcuts; expose relevant existing Design Lab tools from Create rather than duplicating implementations.
- Apply these principles across Create, Studio, Header Studio, Ofuda Studio and Design Lab where appropriate, after checking each workspace's constraints.

## Shared implementation and regression checks

- Establish a consistent Design Lab shell: breadcrumb, preview, inspector, contextual help and action area, without redundant title containers.
- Preserve the existing Japanese editorial aesthetic and established design tokens.
- Test at 1920x1080, 1440x900, 1366x768, 1280x720, 768x1024 and 390x844 using disposable projects.
- Capture before/after screenshots; check clipping, overflow, artwork aspect ratio, focus order, keyboard access, control labels and navigation consistency.
- Verify Apply, Cancel/discard, Back to Desk, undo/redo, trace preview and SVG restoration/export as applicable. Test clean and dirty states independently.
- Verify comparison mode switching, fit geometry, sidebar resizing, contextual navigation, apply/cancel round trips and preservation of unrelated project state.
- Run existing project checks and Playwright tests; add regression coverage for shared layout and staged-change semantics.
- Report confirmed defects separately from proposed enhancements, document changed files and unresolved issues, and avoid unrelated refactors.

## Implementation priority

1. Verify navigation and staged-change semantics; resolve redundant headers.
2. Improve shared preview/inspector layout and action hierarchy.
3. Improve control precision and contextual explanations.
4. Investigate preview, vector and brush capabilities; implement only justified gaps.
5. Relocate preview mode selector and investigate Fit sizing (BUG-09/10).
6. Implement contextual comparison shortcuts after verifying existing tools and state semantics (BUG-12).
7. Refine sidebar (BUG-08/11), audit catalogue title capitalisation (BUG-13), compact catalogue filters and pagination (BUG-14), relocate onboarding controls (BUG-15).
8. Audit and consolidate Create workflow responsibilities (BUG-16), coordinate with BUG-12/14/15, and complete responsive regression testing.

Priority labels and the proposed shared architecture are review recommendations, not confirmed source-code findings. The implementing agent should reconcile them with the current build and project design rules.
