# Haku Press Studio v42.83 UI audit

> Historical v42.83 evidence. A01 and A02 are indexed in the [bug backlog](../../BUG_BACKLOG.md). Recheck on the current build before claiming either issue persists or is fixed.

29 December 2026 · Windows · headless Chrome 159.0.8154.107 · Playwright for Node

## Executive summary

Two reproducible issues affect Design Lab. First, phone users can land several screens below the tool controls. Second, the foil inspector promises 4× detail while showing the same grid scale as the character. The previously reported foil spilling across the inspector did **not** recur. Neither finding prevented applying a foil or exporting a seal.

| P0 critical | P1 high | P2 medium | P3 low | Total |
|---|---|---|---|---|
| 0 | 0 | 2 | 0 | 2 |

Recommended order is A01 first for mobile navigation across tools, then A02 for reliable material inspection. No application or existing test files were edited.

## A01 · P2 · Opening a tool retains the Design Lab home page's scroll position

**Module and environment** — Design Lab → Foil and Borders, Chrome 159. Foil reproduced at 320 × 568, 390 × 844 and 430 × 932. Borders reproduced at 390 × 844.

1. Start in a fresh English session at 320 × 568 and tap Design Lab.
2. Swipe up through the home cards until Foil is visible in the lower part of the screen. Tap Foil without scrolling back up.
3. Observe the first screen. Scroll back to the top to find search, reflection, Inspect and Apply. At 390 × 844 repeat from Lab home with Borders.

**Expected** — A newly opened tool starts at its own heading and controls. Returning home can restore the previous card position.

**Observed** — A touch run placed Foil at y=419 on the home screen. The document retained scrollY=1275 after tapping. The first screen showed catalogue tiles without the tool header. At 390 px, scrollY stayed at 1250 and Back to Desk was 1154 px above the viewport. Borders retained 577 px. Desktop at 1366 px stayed at zero. Scrolling up recovers the missing controls.

**Evidence** — [Home](screenshots/REF-lab-320x568.png) · [320 entry](screenshots/A01-foil-entry-320x568.png) · [390 entry](screenshots/A01-foil-entry-390x844.png) · [desktop reference](screenshots/REF-foil-entry-1366x768.png). Exact offset varies with swipe length.

**Console** — No related error. **Hypothesis** — Replacing the home contents leaves the phone document scrolled. Project map points to `js/lab-home.js`, `js/atelier.js` and `css/layout-chrome.css`. Specific handler unverified.

**Fix** — On home-to-tool navigation reset the active scroll container after layout and focus the heading without a second jump. Preserve the home position separately. **Regression risk** — Medium. Check return navigation, recent tools, desktop nested scrolling and in-tool preset updates. **Reasoning level** — Medium.

## A02 · P2 · Inspect 4× shows full-scale foil instead of magnified detail

**Module and environment** — Design Lab → Foil, Chrome 159 at 1366 × 768 for Square Prism and Star Prism, also 390 × 844 for Star Prism.

1. Open Design Lab → Foil. Select F-01 Square Prism and use Inspect 4×.
2. Compare the exposed grid along the left of the character with the material specimen. Count the cells across the specimen.
3. Close, reset the pending selection to F-25 Star Prism and inspect again. Compare star spacing. As a control, open Borders → Inspect 4× on B-22 Spiderweb.

**Expected** — A 4× linear zoom relative to the same-size full seal would show about three of the twelve grid cells across, while preserving the character preview and clipping to the sample frame.

**Observed** — Both panes are 353 CSS px wide with a 1000 × 1000 SVG viewBox. The specimen shows all twelve cells across, about 29 px each, matching the exposed character grid. The stars also repeat at matching spacing. The specimen isolates the material but provides no additional zoom against that reference. The 191 px catalogue sample also shows twelve cells, so its enlargement to 353 px is about 1.85×. Borders show a separate pattern swatch. Exact border magnification was not established.

**Evidence** — [Square Prism side by side](screenshots/A02-square-inspect-1366x768.png) · [catalogue](screenshots/REF-foil-entry-1366x768.png) · [Star Prism](screenshots/A02-Foil-detail-1366x768.png) · [phone](screenshots/A02-Foil-detail-390x844.png) · [border control](screenshots/REF-Borders-detail-1366x768.png).

**Console** — No related error. **Hypothesis** — The inspector reuses the full foil sample without a separate zoom transform. A targeted check found `rec.renderSpecimen()` used for both inspector and foil thumbnail in `js/galleries.js` around 2001, 2150 and 2359. Both panes fit their SVGs to the frame in `css/printshop.css` around 7624. The intended reference for “4×” is unspecified.

**Fix** — Define the reference scale. For true detail, enlarge a centred crop inside the existing clipped frame, keeping the full character unchanged. If only a larger isolated sample is intended, label it accordingly. **Regression risk** — Medium to high. Check gradients, masks, embedded foil images, Compare current, mobile scrolling and the prior spill regression. **Reasoning level** — High.

## Coverage and observations

All six sizes completed Create → Menu → Projects → Escape → Header Studio → Escape → Studio → Production → Create. Touch contexts used DPR 2 and mobile layout through 768 px. Desktops used DPR 1 and mouse. Motion was reduced. Fresh contexts separated scenarios. All 20 saved screenshots were visually inspected.

| Viewport | Additional coverage and evidence |
|---|---|
| 320 × 568 | [Start](screenshots/REF-start-320x568.png), [inspection](screenshots/REF-foil-inspect-320x568.png), [Header](screenshots/REF-header-320x568.png), [Japanese](screenshots/REF-ja-header-320x568.png), [Studio](screenshots/REF-studio-320x568.png), [568 × 320](screenshots/REF-studio-568x320.png), touch swipes |
| 390 × 844 | [Header before](screenshots/REF-header-390x844.png) and [after](screenshots/REF-header-edit-390x844.png), [upload](screenshots/REF-art-import-390x844.png), [border](screenshots/REF-Borders-detail-390x844.png), [844 × 390](screenshots/REF-studio-844x390.png), export |
| 430 × 932 | 932 × 430 resize and return, foil history |
| 768 × 1024 | [Studio](screenshots/REF-studio-768x1024.png), foil history |
| 1366 × 768 | Foil and border comparison, slider endpoints and resets |
| 1920 × 1080 | Desktop navigation, foil history |

- Layout scans checked document width, element bounds, centre hit tests and dialog geometry. No document width overflow in sampled workspace states. Underlying controls blocked by dialogs were excluded. At 320 px a toolbar swipe moved the Header Studio button from x=290 to x=225 and exposed the full button. Landscape at 568 px required vertical scrolling. Zoom remained reachable.
- Foil history at 320, 430, 768 and 1920 px followed Star Prism → inspect next twice → cancel unchanged → stage Cracked Ice → Apply → Undo to Star Prism → Redo to Cracked Ice. Tested reflection 100 to 99, selection reset, next/previous and Close for both sample books. Reflection alone did not enable selection Reset. No assumption that this desk setting belongs to the material draft.
- At 390 and 1366 px keyboard Home/End changed border width 0.7–1.45, pattern density 0.6–1.6 and corner scale 0.75–1.3. Double-click returned all three to 1. Ink search and Escape preserved #ff9c25. Applying Mizuasagi set #66bab7 and Undo restored the original.
- Imported the repository's icon-192.png through the Character file chooser. The preview showed the imported mark. Header Studio retained “Haku QA” across tabs after choosing Indie Riso Pulp, switching to 90 × 70 mm flat and using Fit. Also exercised the crown control and Done.
- Export Wizard → Single seal downloaded KUBI_01_2048px.png. Browser decoding confirmed 2048 × 2048 as advertised, alpha 0 at the top-left and 255 at centre. This is a two-point transparency check. Full pixel parity and colour fidelity remain unverified.
- No application console errors, uncaught exceptions, missing assets or failed requests were observed in successful offline runs. Initial HTTP navigation timed out before app startup. Early automation attempts targeted a hidden duplicate Foil control or the desk behind Header Studio. Corrected selectors and modal dismissal resolved those harness errors.

## Suggestions, separate from defects

At 320 px consider a clearer horizontal scroll cue for the header toolbar and additional spacing between Close and Apply in the inspector. The Apply target measured 24 CSS px high. No failed tap was established.

## Reproduction and existing tests

Run in PowerShell from the repository root with Node, Playwright and Chrome. This workstation exposes Playwright beside the bundled Node binary. Omit the NODE_PATH line when Playwright resolves normally. Set CHROMIUM to an alternative Chromium executable if needed.

```powershell
$env:NODE_PATH = Join-Path (Split-Path (Split-Path (Get-Command node).Source)) node_modules
node --check qa/ui-audit/audit.cjs
node qa/ui-audit/audit.cjs touch compare square
# Or run all scenarios, optionally saving fresh evidence separately
$env:CAPTURE = '1'
node qa/ui-audit/audit.cjs
Remove-Item Env:CAPTURE
```

The runner opens index.html directly by default. AUDIT_URL overrides it. CAPTURE writes to qa/ui-audit/rerun/ to preserve the original screenshots. Scenarios are matrix, small, compare, square, history, touch, header, edit, upload, japanese, png, width and ink. Read the printed measurements and inspect screenshots against the findings. Exit status alone does not assess visual correctness. Scenarios ran incrementally. The assembled runner passed syntax checking and a repeat run of ink, square and png.

**Existing suite blocked** — `python -B tests/phone_dialogs4282.py` stopped at import with ModuleNotFoundError for playwright. Installation into a temporary target failed at DNS resolution. No existing Python test reached assertions. With Python Playwright available, set CHROMIUM to Chrome and rerun that command plus `python -B tests/samplebook4235.py` and `python -B tests/export4168.py`. No existing tests changed.

## Limits and follow-up

The local serve.py handler at 127.0.0.1:8127 timed out from Chrome, so this audit used the project's supported file launch. HTTP caching, service worker, deployment, real device keyboards, hardware rotation, Safari, Firefox, normal-motion performance, broad localisation and themes remain untested. Rotation used viewport swaps. SVG previews dominated the tested paths. The scan did not comprehensively check hidden or zero-size canvases. No exhaustive template, foil, custom texture, persistence, PDF, PSD, ZIP, print or physical colour checks. Prioritise real-phone HTTP retesting and exported artwork comparison in a subsequent session.
