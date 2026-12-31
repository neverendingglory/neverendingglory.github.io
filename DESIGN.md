# Haku Press Studio — DESIGN.md

## 1. Visual Theme & Atmosphere
- **Direction:** Quiet Japanese printmaker's workbench (*insatsu kōbō*). The chrome is an open vessel—warm paper, charcoal sumi ink, hairline brass rules, and restrained vermilion seals—so the user's holographic seals, backing cards, headers, and ofuda strips carry all the colour and drama.
- **Density:** Calm, structured workbench. Compact enough for desktop editing without cramping; generous breathing room around previews and between sections.
- **Keywords:** Quiet, tactile, flat print-ink, editorial, uncluttered.

## 2. Four Themes & Semantic Tokens
Always reference CSS custom properties from `css/printshop.css`. Never hardcode hex values into new UI rules.

| Role | Token | Washi 和紙 | Shiro 白 | Sumi 墨 | Aizome 藍染 |
|---|---|---|---|---|---|
| Canvas / ground | `--paper` | `#f6f0e4` | `#f6f7f9` | `#181715` | `#0d1829` |
| Raised surface / card | `--sheet` | `#fffdf7` | `#ffffff` | `#23211e` | `#15253d` |
| Recessed well / input | `--hp-well` | `#eee6d4` | `#eef1f6` | `#121110` | `#091220` |
| Primary ink | `--ink` | `#231f1a` | `#171b22` | `#f6efe0` | `#f4eee0` |
| Secondary / muted ink | `--muted` | `#625748` | `#525d6d` | `#c9bfa9` | `#b3c7e0` |
| Accent / active state | `--red` | `#a63224` | `#b52820` | `#e0ba6c` | `#dfc07b` |
| Primary CTA & hanko | `--hp-stamp` | `#a63224` | `#b52820` | `#b83a2b` | `#b83b2e` |
| Hairline brass rule | `--hp-gilt` | `#a4864b` | `#8b816e` | `#d6b46c` | `#c9a864` |

- Keep primary accent (`--hp-stamp` / `--hp-primary-bg`) to at most 1–2 primary actions per view.
- Never use pure `#000000` for UI text; always use `--ink`.
- Maintain WCAG AA contrast across all four themes, including disabled controls (`--hp-disabled-*`), tooltips (`--hp-tooltip-*`), and native `<select>` dropdowns.

## 3. Typography & Japanese Typesetting
Two-layer hierarchy: Mincho/editorial serif for headings and studio identity, neutral Gothic/sans-serif for controls and body text, monospace strictly for measurements, numbers, and specs.

- **Headings (`--hp-title`):** Editorial serif paired with Shippori Mincho / Yu Mincho / Hiragino Mincho ProN. Line-height `1.25–1.4`.
- **UI & body (`--hp-ui`):** IBM Plex Sans paired with Hiragino Kaku Gothic ProN / Yu Gothic / Noto Sans JP.
- **Data & specs (`--hp-mono`):** IBM Plex Mono for `mm`, `px`, `DPI`, plate numbers, and hex codes. Always use `font-variant-numeric: tabular-nums`.
- **CJK body rules (`:lang(ja)`):**
  - Wider `line-height` (`1.6–1.85` for body/descriptions, `1.35–1.5` for headings).
  - Subtle `letter-spacing` (`0.04em–0.06em`) on Japanese labels and copy.
  - Apply `font-feature-settings: "palt" 1, "kern" 1;` on headings, tabs, and nav buttons.
  - Enforce `line-break: strict;` and `overflow-wrap: anywhere;` for *kinsoku shori* punctuation handling.
  - Never apply `font-style: italic` to Japanese text; use weight or `「」` brackets instead.
  - Reserve `writing-mode: vertical-rl` strictly for short stamps, chapter marks, or seal tags—never scrollable UI text.

## 4. Depth, Borders & Shapes
- **Depth via hairlines and tone, not heavy shadows:** Separate UI regions with `1px solid var(--hp-brass-hair)` / `--hp-brass-rule` and tonal shifts between `--paper` and `--sheet`. Shadows belong only on floating dialogs, popovers, and artwork specimens on the proofing desk.
- **Architectural sharpness:** Use `2px–4px` corner radius (`--hp-radius`). Avoid rounded SaaS pill shapes except where explicitly used for tiny filter tags.
- **Japanese ornament roles (chrome only — never on artwork, exports, or print masks):**
  - **Hanko (`--hp-stamp`, `--hp-hanko-*`):** Identity seals on workspace/studio/modal headers and confirmation stamps (toast `済`, save confirmation, pre-flight `可`/`要`).
  - **Brass hairlines (`--hp-brass-hair`, `--hp-brass-rule`, `.double-rule-*`):** Structural separation across sidebars, panels, section headings, and modal frames.
  - **Asanoha (`--hp-pat-asanoha`):** Thin horizontal trim reserved strictly for major workspace divisions (`#pressHeader::after` and Design Lab's `#pressLab > header::after`).
  - **Seigaiha (`--hp-pat-seigaiha`) & Shippō (`--hp-pat-shippo`):** Occasional decorative accents on ceremonial dialog headers (Start Screen, Pre-Flight) and collector/packaging headers—never behind dense controls or headings.
  - **Paper fibres (`--hp-fibre`):** Subtle background texture on chrome sheets only, explicitly disabled on all artwork mounts and preview canvases.
  - **Daiji numerals (`壱・弐・参・肆…`):** Ordered steps, inspector chapters, and plate captions.

## 5. Components & Microcopy
- **Buttons:** Flat print-ink feel. Short verb-phrase labels (`Apply to seal`, `Save preset`, `Export PNG`). Never stack multi-line descriptions inside compact navigation or tool buttons—put descriptions in hover tooltips or the opened tool's header.
- **Visual preset pickers:** Always show real rendered previews or swatches before text labels, with clear selected state (`aria-pressed="true"` + `--red` border).
- **Empty & error states:** Calm, plain sentences stating what's missing and the single next action. No exclamation-heavy marketing copy.
- **Motion:** Restrained and non-blocking (`120ms` hover/selection, `160ms` tabs, `180ms` panels, `200ms` modals, `220ms` hanko confirmation). Never animate artwork canvases during editing, and zero out all motion under `prefers-reduced-motion: reduce`.

## 6. Do's and Don'ts
**Do**
- Keep the proofing stage visually dominant; collapse secondary controls under clear disclosures.
- Use Design Lab's card/header rhythm as the visual reference for Create, Studio, and Production. Keep the Character Workshop in Design Lab with direct artwork upload and creator shortcuts in Create.
- Test English and Japanese in narrow sidebars (`390px`) and desktop (`1440px`) across all four themes.

**Don't**
- Don't put explanatory subtitles inside buttons or bloat cards with redundant help paragraphs.
- Don't introduce generic SaaS blues/purples, glassmorphism blur on panels, or decorative drop shadows on flat cards.
- Don't duplicate controls across panels without a clear workflow reason, and don't add external runtime dependencies or CDN fonts.

## Visual selection and workspace ownership

For compact choices that read clearly at thumbnail size, reuse Create's foil and border picker. Show the named selection and four previews between previous and next arrows. Paging leaves the artwork unchanged. Keep silhouettes and corner ornaments fully visible. Reserve larger previews for details that need closer inspection.

Show appearance-driven choices with representative previews before application. Reuse actual renderers, consistent artwork and framing, lazy loading and cached assets. Keep accessible names, visible keyboard focus and distinct current and proposed states. Explain the affected products and sides. A preview must leave project data and undo history intact.

Use the current name for font samples and current artwork for foil, border and colour studies. Pair ink swatches with the rendered seal. Show both backing-card faces with a kit, the actual Hanko or crest shape, the cut silhouette, and the original alongside an effect or via a before/after switch. Packaging, scene and light choices use reduced examples from the same renderers as the full preview. Keep the text label available if a sample fails. Defer costly samples until the chooser opens.

Keep the seven numbered illustrations on Design Lab home. Group related tools behind one entry while preserving individual destinations for search, favourites and keyboard navigation. Light table is a creative preview. Use Production for output checks.

Create assembles a quick design. Studio refines its artwork. Design Lab authors and browses reusable assets. Production prepares, proofs and validates the print job. Global Export generates files using the shared settings.

## Workflow simplicity and feature ownership

- **One feature, one primary home.** Assign each user decision to the workspace where it naturally occurs. Reuse the best existing picker or editor when another workspace genuinely needs access; do not build a second catalogue.
- **Optimise the complete journey, not isolated screens.** Create establishes the design; Studio refines it; Production prepares it for manufacture. Design Lab is an independent, optional creative workshop for browsing and authoring reusable assets.
- **Do not make users repeat decisions.** Carry the choices made in Create into Studio and Production. Provide a direct route to the original chooser if a choice needs changing.
- **Remove before redesigning.** Preserving capabilities and project data does not require preserving every existing control. Consolidate or remove redundant, inferior, or low-value interfaces before improving their appearance.
- **Studio is refinement, not a second creation wizard.** Prioritise precise positioning, proportions, lettering, individual colour adjustments and artwork editing over repeated style, kit, foil, border or character selection.
- **Every visible control must earn its place.** Retain controls that support a distinct user task; disclose genuine advanced adjustments when appropriate. Do not add navigation, filters, badges, copy or presets simply to fill space.
- **Review workflow ownership before implementation.** For any new or redesigned feature, identify its primary home, existing equivalents, the distinct user need and whether removal or reuse is simpler. Preserve project state, undo and access to necessary capabilities.
- **Name what changes.** Use "Apply to this design" and "Apply to all designs" for design changes. Show the affected count for bulk actions. Identify any shared backing card that will also change before the user applies a selection.
- **Help belongs at the decision.** Use plain labels first. Keep a short, descriptive help link only where it answers a specific question about the result or a risk.
- **Keep the Design Lab overview compact.** Fit all seven entries in two closely spaced rows on desktop. Allow the layout to reflow and scroll at increased zoom and on smaller screens.
- **Preserve focused editing.** Keep Ofuda Studio and Senjafuda Studio in their own windows. Use them as references for specialist editors that need a dedicated workspace. Preserve the originating view and project on return.


## Create and Design Lab workflow (v43.15)

Desktop Create has four steps. Foil owns styles, shuffle, background and seal shape. Border owns pattern, corner ornaments, trim and accent colours. Creature owns artwork, basic placement, name, font, numbering, Japanese name and branding. Seal Back owns the story and statistics. The separate Finish workspace owns the paired proof, physical seal size and downloads. Keep the header Export shortcut to the existing wizard available throughout the workflow.

Design Lab’s Seal editor owns corner ornaments, lettering presets and detailed adjustments, including liner stock and peel-line proofing on the reverse. Design Lab owns packaging editors. Keep one binding for each design choice and retain existing settings on workspace changes.

Keep desktop navigation visible and spacing consistent across steps. Use a common preview scale for single and paired seal faces. Keep explicit background choices separate from foil patterns so clear, white and black remain discoverable. Avoid technical scope badges in Create; communicate shared changes when the action requires it.


Create and Design Lab are the two primary destinations. Preview and Export remain actions. Open the Seal editor on the active sticker, with the requested section and face in view. Done returns to the originating Create step. Preserve the shared controls and undo history. Internal Studio identifiers remain for compatibility.

Use the Seal editor for precise changes to this sticker. Use the specialist Lab rooms for asset creation, catalogues, comparison and packaging. Avoid adding a second control for an existing setting.

### Specialist editors after the v43.15 visual review

Create owns basic seal appearance, identity and storytelling. Design Lab owns advanced creative tools and packaging. Use the existing specialist editor for each advanced task instead of building a second general-purpose inspector. Ofuda's focused proof, grouped controls and clear exit provide the reference; preserve specialist catalogue layouts where they work well. Use draft preview and explicit apply or the existing live-edit/undo contract consistently within each tool. Move unique functions before hiding their old entry points; keep shared state bindings while other editors still depend on them. The first consolidation is Lettering Studio: advanced title treatments and placement, inks, print effects, badge and nameplate share its proof and Apply action; Japanese lettering remains accessible without switching the current title script implicitly. Production remains hidden.

Borders owns the catalogue, corner ornaments and trim adjustment. The corner workbench uses the same four-sample carousel as Create, with one target selector for all four or a single corner. Preview the orientation actually used by the seal; paging changes no artwork. Existing designs retain their linked corners, and explicit individual overrides survive border changes until the user links them again. Keep Hanko and Crests dedicated to marks, and retain the remaining seal-mark and ink inspector until those controls have a single specialist home.

### Artwork and desktop Create

Create keeps basic size, position and rotation. Character Workshop’s Artwork editor owns advanced placement, cleanup, touch-up, layering and effects. Changes stay in its draft until Apply, including changes made with the touch-up brush. The artwork library and bulk import remain available during migration.

The primary navigation is Create, Design Lab and Finish. Keep the path from making a seal to downloading it usable without a Design Lab visit. Keep colour choices beside the component they affect. Reuse the existing palette and export systems.

At desktop widths of 1200 px and above, keep content and selection on the left, the live proof in the centre and appearance controls on the right. Desktop Shuffle Style updates the proof without an overlay and uses the normal Undo action. Foil exposes brightness only for foil backgrounds. Its Background effect picker reflects shuffled patterns and offers None, colour and opacity. Border offers coordinated pairs of existing trim and accent inks, which can also affect lettering and ornaments. The desktop Creature inspector switches between Creature and Lettering without stacking the controls. Lettering previews the current name and font. Match creature colours changes only the name, and Use design inks restores shared colours for the selected finish. Creature prioritises colour variations rendered from the actual artwork. Drag the preview for placement and expand Size, rotation & position for precision. Recolouring affects the current creature only. Auto-match samples artwork colours for the surrounding design. Seal Back exposes paper choices. Below 1200 px, keep the original Design, Creature and Seal Back flow. Use stable step identifiers for links and tests across both layouts.

Keep all four desktop Create steps visible without vertical scrolling at normal text size, including active effects, auto-matched palettes and specimen stats. Adapt to the available browser height and retain scrolling as a fallback for enlarged text. Keep workflow steps on the left of the desktop toolbar, preview controls in the centre and inspector navigation on the right. Use a single heading when the controls already fit together. Keep Advanced lettering inside Lettering. Both sides hides both inspectors. Choosing a step returns to its editing side, even when reselecting the current step. Use the main workspace navigation to leave Design Lab and reserve local back controls for specialist editors.
