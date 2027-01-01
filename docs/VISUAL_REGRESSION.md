# Visual Regression & Layout Audit Guide

Haku Press Studio includes a reusable Playwright visual regression and layout audit suite (`tests/visual_baseline.py`) plus an artwork invariance check (`tests/artwork_invariance4224.py`) designed to catch UI regressions before and during CSS refactors.

## Choose a check

Use the [desktop test policy](../AGENTS.md#verification-and-records). Both active scripts default to 2560 × 1600 and 1920 × 1080. Check affected views for unintended scrolling, clipping and overlap at both sizes. Use other sizes only when explicitly requested.

For Create interactions, run `python tests/create_inspectors.py`. For a focused visual audit, select the affected views with `--views`. Capture and compare require matching inputs. If chrome changes could affect artwork, verify proof and export geometry at the target sizes.

The historical test matrix includes internal Studio and hidden Production routes. Check route availability before interpreting failures. Keep those coverage targets separate from current public navigation.

## Prerequisites

- Python 3.10+ with `playwright` installed (`pip install playwright && playwright install chromium`, or set `CHROMIUM=/path/to/chromium`)
- Optional `Pillow` (`pip install pillow`) for pixel-by-pixel diff percentages and highlighted diff images (falls back to SHA-256 comparison if omitted)

## 1. Run a layout & accessibility audit (no baseline PNGs required)

```sh
python3 tests/visual_baseline.py --mode audit
```

This checks all 10 target views (`create`, `studio`, `production`, `lab-home`, `lab-borders`, `lab-foil`, `header-studio`, `ofuda-studio`, `projects`, `export`), both desktop sizes, all four themes (`washi`, `shiro`, `sumi`, `aizome`), English and Japanese, plus long-label checks for `zh-TW`, `zh-CN`, `ko`, and `th`.

Checked invariants:
- No horizontal document or modal overflow
- No clipped text inside chrome tabs, headings, or buttons
- No overlapping sibling controls
- No `[hidden]` / `.hidden` elements leaking a visible box
- No unnamed or zero-sized interactive buttons
- No unintended vertical scrollbars on compact header bars or default desktop Create sidebars
- Accurate `aria-pressed`, `data-workspace`, `data-theme`, and `lang` active states

## 2. Capture baselines for visual comparisons

```sh
python3 tests/visual_baseline.py --mode capture
```

Baselines are saved to `.visual-baselines/` (gitignored, excluded from `dist/`, `deploy.py`, and `pack_dev.py`) using fixed sample data, deterministic inline SVG artwork, disabled animations/transitions, and `ui.autoShimmer = false`.

To store baselines outside the repository (for example, across branches or ZIP drops), pass `--baseline-dir` or set `HAKU_VISUAL_BASELINES_DIR`:

```sh
python3 tests/visual_baseline.py --mode capture --baseline-dir ../haku_baselines
```

Use `--matrix full` for the exhaustive Cartesian product across every width, theme, language, and view, or narrow any dimension with `--widths`, `--themes`, `--langs`, and `--views`:

```sh
python3 tests/visual_baseline.py --mode capture --widths 2560,1920 --themes washi,sumi
```

## 3. Compare after making CSS changes

```sh
python3 tests/visual_baseline.py --mode compare
```

- Fresh screenshots are written to `.visual-baselines-diff/actual/`.
- Any image exceeding `--max-diff-pct` (default `0.25%` of pixels differing by more than `--channel-tol 4`) writes a vermilion highlight diff image to `.visual-baselines-diff/diffs/` and exits non-zero.
- Summary results are written to `.visual-baselines-diff/report.json`.

## 4. Historical artwork checks

Use this standalone script only when its viewport sizes are in scope.

```sh
python3 tests/artwork_invariance4224.py
```

Confirms that theme switches, workspace switches, viewport resizes, Collector's Display toggles, and chrome CSS variable edits produce identical SVG structure and export dimensions across seal front, seal back, backing card front/back, header card, and ofuda strip exports, and never leak chrome textures onto `#previewMount`.
