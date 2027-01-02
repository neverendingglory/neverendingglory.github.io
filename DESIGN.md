# Haku Press Studio — DESIGN.md

## Visual Theme & Atmosphere
- **Direction:** Quiet Japanese printmaker's workbench (*insatsu kōbō*). The chrome is an open vessel—warm paper, charcoal sumi ink, hairline brass rules, and restrained vermilion seals—so the user's holographic seals, backing cards, headers, and ofuda strips carry all the colour and drama.
- **Density:** Calm, structured workbench. Compact enough for desktop editing without cramping; generous breathing room around previews and between sections.
- **Keywords:** Quiet, tactile, flat print-ink, editorial, uncluttered.

## Current workflow

Show **Create** and **Finish** in the main navigation. Open **Design Lab 工房** from Menu under Advanced tools or through contextual editor links. A complete seal can go directly from Create to Finish. Design Lab provides optional specialist editing, reusable assets, creative previews and packaging. Export groups seal downloads, artwork, print, sharing and advanced tools. Keep the guided export wizard under Advanced. Copy and Share use the active face, combining Both sides into one side-by-side PNG. The Both sides ZIP contains separate front and back PNGs. Keep Production hidden. Preserve Studio identifiers and remaining internal editor routes for compatibility.

Desktop Create previews single raster uploads, drops and pastes beside the original. Keep adjustments local until Use artwork. Transparent PNG and WebP files retain detached details by default. JPEGs start with corner detection. SVG and bulk imports use their existing paths.

In Creature, Centre preserves scale and rotation. Reset restores the default placement, size and angle. Auto-fit uses the visible artwork bounds and the inner cut outline. Drag to snap to the centre or thirds, hold Alt for free movement or Shift to constrain an axis. Shift rotates in 15° steps. Arrow keys nudge by one unit, or ten with Shift.

Create keeps the seal flat. Match preview reflections to the foil stock, with warm gold, cool silver, diffuse satin and pearl, and spectral prism highlights. Pointer movement takes priority over auto-shimmer until the pointer leaves. Cosmos uses three depths of sparkle, prisms use directional diffraction, Radiant and laser lattice use crosshatching, and Secret Rare Gold uses seigaiha engraving. White ink attenuates reflections by layer. These lighting effects stay out of print and export.

Keep foil stock identifiers and catalogue numbers stable. Kirikane pairs gold lozenges with an indigo ground. Raden uses shell-coloured cherry blossoms on dark lacquer. English foil and shape tooltips include Japanese names. The ink wheel marks approximate traditional shades with ≈ and shows the reference hex on hover.

Foil’s Manga SFX controls adjust size and rotation independently of creature artwork. Keep the Japanese lettering transparent between glyphs. Drag or use arrow keys while the panel is active. Reset restores the default placement, angle and size without removing the selected effect. The displayed percentage reflects any reduction needed to fit the cut.

Seal Back uses the Japanese catalogue name for the border motif. Fit names, brand and specimen values to their printed spaces. The preview and preflight share four body lines and three strip lines. Warn when notes or rumours need type smaller than 18 units on the 1000-unit seal.

Start Known ability and Weakness on separate lines in printed field notes. Lettering uses the same Japanese tone wheel as Creature, including individual Pop letters. In Border, Blank keeps plain rails or filled corner blocks. None removes the selected element. Match follows the border choice.

On desktop, Browse creatures opens the same picker from Create and Global Search. Preview eight creatures per page or choose from saved artwork. Only Use artwork updates the seal. Open full library retains the existing editing and profile tools.

Create → Border keeps separate solid, two-colour gradient and curated rainbow finishes for pattern trim, pattern accent, ornament trim, corner fill and supported ornament accents. Start and End share the Japanese colour wheel, tone chips, HEX field and eyedropper. Selecting a stop only changes the editing target. Returning to Solid restores the underlying ink. Finish colours are local to the frame and ornaments. Lettering sync uses the solid trim ink. Metallic and iridescent previews are printed colour simulations.

Advanced Seal Back uses a central live proof, with paper and layout on the left and content on the right. Show Create's section controls when the seal has independent visibility settings. Keep the older backing-card, notes, rumour and stats layouts available. Opening the editor never converts a saved layout.

My projects uses a single gallery or list, with the Recent filter for quick access and inline editing for project names. Project covers open the saved project or the active project's history.

Global Search lists the four desktop Create tabs first. Resolve Create controls after switching workspaces and use the current specialist editors for advanced settings. Exclude retired controls, unavailable corner ornaments and hidden Production tools. Keep keyboard navigation and Japanese search terms available.

| Desktop Create step | Primary choices |
|---|---|
| Foil | Style, shuffle, background, foil, effects and seal shape |
| Border | Border pattern, linked corner ornaments, trim and accent colours |
| Creature | Artwork, basic placement, colour variations, name, font, lettering, number, Japanese name and branding |
| Seal Back | Story, statistics, backing paper and peel-line preview |

Finish owns paired proofing, physical seal size and downloads. Its proof omits the peel guide and prevents artwork edits without changing the stored artwork lock. Separate fixed-size digital PNGs from guided print export. Return to Create restores the previous desktop tab and face. Keep shared settings and undo history across workspaces. Preserve the originating step and face when returning from specialist editors.

## Four Themes & Semantic Tokens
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

- Use the primary accent to make the most important action easy to find. Keep competing actions visually quieter.
- Never use pure `#000000` for UI text; always use `--ink`.
- Maintain WCAG AA contrast across all four themes, including disabled controls (`--hp-disabled-*`), tooltips (`--hp-tooltip-*`), and native `<select>` dropdowns.

## Typography & Japanese Typesetting

Create’s Advanced lettering link and Design Lab’s Lettering entry open one Lettering Studio (文字工房). Keep name, layout and banner controls on the left, the live seal or optional comparison in the centre, and fonts, treatments and inks on the right. Preserve one draft across panels and separate Latin and Japanese font choices. Apply lettering commits the draft. Revert changes restores the opening seal. Font imports join the shared font library independently of the current seal.
Two-layer hierarchy: Mincho/editorial serif for headings and studio identity, neutral Gothic/sans-serif for controls and body text, monospace for measurements, numbers, and specs.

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

## Depth, Borders & Shapes
- **Depth via hairlines and tone, not heavy shadows:** Separate UI regions with `1px solid var(--hp-brass-hair)` / `--hp-brass-rule` and tonal shifts between `--paper` and `--sheet`. Shadows belong only on floating dialogs, popovers, and artwork specimens on the proofing desk.
- **Shape:** Use the existing sharp-edged printshop components and `--hp-radius` (currently 2px–4px). Keep pills for compact tags where useful.
- **Japanese ornament roles (chrome only — never on artwork, exports, or print masks):**
  - **Hanko (`--hp-stamp`, `--hp-hanko-*`):** Identity seals on workspace/studio/modal headers and confirmation stamps (toast `済`, save confirmation, pre-flight `可`/`要`).
  - **Brass hairlines (`--hp-brass-hair`, `--hp-brass-rule`, `.double-rule-*`):** Structural separation across sidebars, panels, section headings, and modal frames.
  - **Asanoha (`--hp-pat-asanoha`):** Use thin trim sparingly at major workspace divisions.
  - **Seigaiha (`--hp-pat-seigaiha`) & Shippō (`--hp-pat-shippo`):** Occasional decorative accents on ceremonial dialog headers and collector/packaging headers—never behind dense controls or headings.
  - **Paper fibres (`--hp-fibre`):** Subtle background texture on chrome sheets only, explicitly disabled on all artwork mounts and preview canvases.
  - **Daiji numerals (壱・弐・参・肆…):** Optional chapter and specimen marks where they aid orientation.

## Components & Microcopy
- **Buttons:** Use concise action labels that remain legible after translation or text enlargement. Put explanations beside the decision or in the editor. Keep essential guidance available without hover.
- **Selection:** Make the active choice clear without relying on colour alone. Use appropriate native semantics or `aria-pressed` for toggle buttons and visible focus for keyboard users.
- **Empty & error states:** Calm, plain sentences stating what's missing and the single next action. No exclamation-heavy marketing copy.
- **Motion:** Use the established duration tokens documented in [PROJECT_MAP.md](PROJECT_MAP.md). Keep transitions non-blocking, keep artwork canvases still while editing and disable motion under `prefers-reduced-motion: reduce`.

## Do's and Don'ts
**Do**
- Keep the proof visually dominant. Reveal secondary controls where they are useful.
- Use the existing Haku components that best suit the task. Keep Character Workshop in Design Lab and direct artwork upload and creator shortcuts in Create.
- For design-system reviews, check English and Japanese across all four themes at the two desktop sizes in [AGENTS.md](AGENTS.md). See [visual checks](docs/VISUAL_REGRESSION.md) for scoped coverage.

**Don't**
- Don't put explanatory subtitles inside buttons or bloat cards with redundant help paragraphs.
- Don't introduce generic SaaS blues/purples, glassmorphism blur on panels, or decorative drop shadows on flat cards.
- Don't duplicate controls across panels without a clear workflow reason, and don't add external runtime dependencies or CDN fonts.

## Visual selection

Choose a sample size and count that let people distinguish details without crowding the proof. Keep cut silhouettes and corner motifs fully visible. Paging never applies a selection. Names remain available to keyboard and assistive technology users, with tooltips and a text fallback.

Show appearance-driven choices with representative previews before application. Reuse actual renderers, consistent artwork and framing, lazy loading and cached assets. Keep accessible names, visible keyboard focus and distinct current and proposed states. Explain the affected products and sides. A preview must leave project data and undo history intact.

Use the current name for font samples and current artwork for foil, border and colour studies. Pair ink swatches with the rendered seal. Show both backing-card faces with a kit, the actual Hanko or crest shape, the cut silhouette, and the original alongside an effect or via a before/after switch. Packaging, scene and light choices use reduced examples from the same renderers as the full preview. Keep the text label available if a sample fails. Defer costly samples until the chooser opens.

## Workflow principles

- **One feature, one primary home.** Assign each user decision to the workspace where it naturally occurs. Reuse the best existing picker or editor when another workspace genuinely needs access; do not build a second catalogue.

- **Remove before redesigning.** Preserving capabilities and project data does not require preserving every existing control. Consolidate or remove redundant, inferior, or low-value interfaces before improving their appearance.
- **Studio is refinement, not a second creation wizard.** Prioritise precise positioning, proportions, lettering, individual colour adjustments and artwork editing over repeated style, kit, foil, border or character selection.
- **Every visible control must earn its place.** Retain controls that support a distinct user task; disclose genuine advanced adjustments when appropriate. Do not add navigation, filters, badges, copy or presets simply to fill space.
- **Reuse existing controls.** Preserve project state, undo and access to unique capabilities when consolidating overlapping tools.
- **Name what changes.** Use "Apply to this design" and "Apply to all designs" for design changes. Show the affected count for bulk actions. Identify any shared backing card that will also change before the user applies a selection.
- **Help belongs at the decision.** Use plain labels first. Keep a short, descriptive help link only where it answers a specific question about the result or a risk.
- **Design Lab home.** Keep the seven illustrated entries in two compact desktop rows at normal text size. Preserve individual search, favourite and keyboard destinations. Allow reflow and scrolling at higher zoom and on smaller screens.
- **Preserve focused editing.** Keep Ofuda Studio and Senjafuda Studio in their own windows. Use them as references for specialist editors that need a dedicated workspace. Preserve the originating view and project on return.

## Specialist editors

Create owns basic seal appearance, identity and storytelling. Design Lab owns advanced creative tools and packaging. Use the existing specialist editor for each advanced task instead of building a second general-purpose inspector. Ofuda's focused proof, grouped controls and clear exit provide the reference; preserve specialist catalogue layouts where they work well. Use draft preview and explicit apply or the existing live-edit/undo contract consistently within each tool. Move unique functions before hiding their old entry points; keep shared state bindings while other editors still depend on them. Lettering Studio shares one proof and Apply action for advanced title treatments, placement, inks, print effects, badge and nameplate. Keep Japanese lettering accessible without implicitly switching the current title script.

The Borders editor owns the catalogue and individual corner adjustments. Its four-sample carousel shares the Create picker implementation, with one target selector for all four or a single corner. Preview the orientation actually used by the seal; paging changes no artwork. Existing designs retain their linked corners, and explicit individual overrides survive border changes until the user links them again. Keep Hanko and Crests dedicated to marks, and retain the remaining seal-mark and ink inspector until those controls have a single specialist home.

Create keeps basic size, position and rotation. Character Workshop’s Artwork editor owns advanced placement, cleanup, touch-up, layering and effects. Changes stay in its draft until Apply, including changes made with the touch-up brush. The artwork library and bulk import remain available during migration.

## Create layout and interaction

Foil includes Satin gold and Satin silver. Classic Hero, Classic Demon and Retro Comic sit at the end of the preset catalogue to preserve existing collection numbers. Creature → Lettering includes Comic, Rainbow Pop, Shōwa and Manga. Rainbow Pop inks follow character positions and are independent of the continuous Rainbow gradient. The optional sound effect uses the vertical caption area only when no inscription is active.

Pair English section headings with understated Japanese captions. Keep the default Create controls and proof visible without scrolling in either sidebar at both target sizes. Allow scrolling for expanded content and enlarged text. Keep desktop navigation visible and spacing consistent across steps. Use a common preview scale for single and paired seal faces. Keep explicit background choices separate from foil patterns so clear, white and black remain discoverable. Avoid technical scope badges in Create; communicate shared changes when the action requires it.

At desktop widths of 1200 px and above, keep content and selection on the left, the live proof in the centre and appearance controls on the right. Desktop Create opens on Creature, which owns seal shape and artwork placement. Foil presets and Shuffle Foil preserve artwork and lettering by default. Unlock them to apply full styling. Foil places brightness below the samples and exposes it only for foil backgrounds. The right sidebar opens on Background FX (3 × 3, colour and opacity) and switches to Manga SFX (3 × 2, vertical previews and side placement). Keep creature-centred bursts, light and flames as full-seal overlays that use the same colour and opacity controls as repeating effects. Preserve both layers and their separate pages. Manga SFX uses outlined lettering on a transparent background. Click the lettering to edit it, drag to move it and rotate it through ±180°. Border switches between two 3 × 3 catalogues on the left. Border pattern owns width and density. Corner ornaments owns corner size and the individual corner editor. The right sidebar follows the selected catalogue. Border pattern has Trim and Accent. Corner ornaments has independent Ornament and Corner fill inks, plus a separate Accent for Hanabishi. Match follows the pattern only. Older seals copy their original frame colours into the corner inks on load. Both catalogues use a segmented Japanese ink wheel with six tones, inner tints and a sumi-to-washi strip for Corner fill, along with hex entry and an eyedropper where supported. Sync with lettering is opt-in. Hide corner controls for non-square seals. The desktop Creature inspector switches between Creature and Lettering without stacking the controls. Lettering previews the current name and font. Match creature colours changes only the name, and Use design inks restores shared colours for the selected finish. Creature shows Original above two pairs of colour variations rendered from the actual artwork. Drag the preview for placement and expand Size, rotation & position for precision. Recolouring affects the current creature only. Custom colours use the same Japanese ink wheel as Border, with a compact preset row while editing. Match artwork colours applies the sampled design colours in one undoable action without opening a second palette. Seal Back remembers the last Brand & series entries for new projects. The series name is optional and appears in the footer when filled in. Seal Back links to the Monster Field Guide through Advanced field guide. Both desktop entry points share a three-column guide with persistent save actions. Artwork measurements and ecology use the trait column in place of its selectors. Keep the preview visible while editing field notes, rumours or stats. Advanced backing paper opens the reverse editor. The four paper textures are screen samples only. Notes, rumours and stats each have their own visibility and regeneration controls. Collapse hidden fields and disable their Regenerate buttons until Show is enabled. The Create peel-line preview starts off and stays separate from export settings. Older projects retain their selected reverse layout until visibility is changed. Keep the advanced reverse editor reachable. Below 1200 px, keep the original Design, Creature and Seal Back flow. Use stable step identifiers for links and tests across both layouts.

Desktop Foil, Border, corner and name-font pickers currently show two rows of three samples. Preserve access to the complete catalogues, Match Border Style and Browse all fonts. Desktop uses the toolbar and main Finish tab without duplicate bottom navigation.

Keep all four desktop Create steps visible without vertical scrolling at normal text size, including active effects, auto-matched palettes and specimen stats. Adapt to the available browser height and retain scrolling as a fallback for enlarged text. Keep workflow steps on the left of the desktop toolbar, seal faces centred in the top strip and inspector navigation inside the sidebar. Use a single heading when the controls already fit together. Keep Advanced lettering inside Lettering. Both sides keeps both inspectors visible and persists across steps. In single view, each step selects its editing side. Use the main workspace navigation to leave Design Lab and reserve local back controls for specialist editors.
