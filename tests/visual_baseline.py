#!/usr/bin/env python3
"""Reusable Playwright visual regression and layout audit suite for Haku Press Studio.

Covers Create, Studio, Production, Design Lab (Home, Borders, Foil), Header Studio,
Ofuda Studio, Projects, and Guided Export at 2560x1600 and 1920x1080 by default,
with all four themes (Washi, Shiro, Sumi, Aizome), English and Japanese
coverage, plus long-label checks for zh-TW, zh-CN, ko, and th.

Generated baselines and diff screenshots live outside the deployed website
(default: `.visual-baselines/` and `.visual-baselines-diff/`, both gitignored).

Usage examples:
    python3 tests/visual_baseline.py --mode audit
    python3 tests/visual_baseline.py --mode capture
    python3 tests/visual_baseline.py --mode compare
    python3 tests/visual_baseline.py --mode compare --widths 2560,1920 --themes washi,sumi
    python3 tests/visual_baseline.py --mode capture --matrix full
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

DEFAULT_WIDTHS = (2560, 1920)
VIEWPORT_HEIGHTS = {
    390: 844,
    560: 800,
    768: 1024,
    1024: 768,
    1280: 800,
    1440: 900,
    2560: 1600,
    1920: 1080,
}
ALL_THEMES = ["washi", "shiro", "sumi", "aizome"]
PRIMARY_LANGS = ["en", "ja"]
LONG_LABEL_LANGS = ["zh-TW", "zh-CN", "ko", "th"]
ALL_VIEWS = [
    "create",
    "studio",
    "production",
    "lab-home",
    "lab-borders",
    "lab-foil",
    "header-studio",
    "ofuda-studio",
    "projects",
    "export",
]

# Deterministic inline SVG specimen head artwork so screenshots never depend on random or external files.
DETERMINISTIC_ART_SVG = (
    "data:image/svg+xml;utf8,"
    "%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20400%20400%22%3E"
    "%3Ccircle%20cx%3D%22200%22%20cy%3D%22205%22%20r%3D%22132%22%20fill%3D%22%23202421%22%20stroke%3D%22%23dfb064%22%20stroke-width%3D%2210%22/%3E"
    "%3Cpath%20d%3D%22M118%20152L94%2078L164%20118ZM282%20152L306%2078L236%20118Z%22%20fill%3D%22%23a63224%22%20stroke%3D%22%23dfb064%22%20stroke-width%3D%228%22/%3E"
    "%3Ccircle%20cx%3D%22156%22%20cy%3D%22192%22%20r%3D%2220%22%20fill%3D%22%23f6f0e4%22/%3E"
    "%3Ccircle%20cx%3D%22244%22%20cy%3D%22192%22%20r%3D%2220%22%20fill%3D%22%23f6f0e4%22/%3E"
    "%3Ccircle%20cx%3D%22156%22%20cy%3D%22192%22%20r%3D%228%22%20fill%3D%22%23a63224%22/%3E"
    "%3Ccircle%20cx%3D%22244%22%20cy%3D%22192%22%20r%3D%228%22%20fill%3D%22%23a63224%22/%3E"
    "%3Cpath%20d%3D%22M148%20262Q200%20232%20252%20262%22%20fill%3D%22none%22%20stroke%3D%22%23dfb064%22%20stroke-width%3D%2212%22%20stroke-linecap%3D%22round%22/%3E"
    "%3C/svg%3E"
)

FREEZE_MOTION_CSS = """
*, *::before, *::after {
  animation-duration: 0s !important;
  animation-delay: 0s !important;
  transition-duration: 0s !important;
  transition-delay: 0s !important;
  scroll-behavior: auto !important;
  caret-color: transparent !important;
}
"""


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def compare_png_files(
    baseline_path: Path,
    actual_path: Path,
    diff_path: Path | None = None,
    channel_tol: int = 4,
    max_diff_pct: float = 0.25,
) -> dict:
    """Compare two PNG files pixel-by-pixel using Pillow (with hash fallback if PIL is absent)."""
    if not baseline_path.is_file():
        return {"ok": False, "reason": "missing_baseline", "diff_pct": 100.0, "size_match": False}
    if not actual_path.is_file():
        return {"ok": False, "reason": "missing_actual", "diff_pct": 100.0, "size_match": False}

    base_bytes = baseline_path.read_bytes()
    act_bytes = actual_path.read_bytes()
    if base_bytes == act_bytes:
        return {"ok": True, "reason": "exact_match", "diff_pct": 0.0, "size_match": True}

    try:
        from PIL import Image, ImageChops
    except ImportError:
        return {
            "ok": False,
            "reason": "hash_mismatch_no_pillow",
            "diff_pct": 100.0,
            "size_match": True,
            "baseline_sha256": sha256_bytes(base_bytes),
            "actual_sha256": sha256_bytes(act_bytes),
        }

    with Image.open(baseline_path) as b_img, Image.open(actual_path) as a_img:
        b_rgba = b_img.convert("RGBA")
        a_rgba = a_img.convert("RGBA")
        if b_rgba.size != a_rgba.size:
            return {
                "ok": False,
                "reason": f"size_mismatch:{b_rgba.size}!={a_rgba.size}",
                "diff_pct": 100.0,
                "size_match": False,
            }
        diff = ImageChops.difference(b_rgba, a_rgba)
        diff_data = diff.getdata()
        total = b_rgba.size[0] * b_rgba.size[1]
        changed = 0
        max_delta = 0
        for r, g, b, a in diff_data:
            d = max(r, g, b, a)
            if d > max_delta:
                max_delta = d
            if d > channel_tol:
                changed += 1
        diff_pct = (changed / max(1, total)) * 100.0
        ok = diff_pct <= max_diff_pct
        if not ok and diff_path is not None:
            diff_path.parent.mkdir(parents=True, exist_ok=True)
            # Highlight changed pixels in vivid vermilion over a dimmed actual image
            w, h = b_rgba.size
            overlay = a_rgba.copy()
            px = overlay.load()
            idx = 0
            for y in range(h):
                for x in range(w):
                    r, g, b, a = diff_data[idx]
                    idx += 1
                    if max(r, g, b, a) > channel_tol:
                        px[x, y] = (230, 36, 28, 255)
                    else:
                        or_, og, ob, oa = px[x, y]
                        px[x, y] = (or_ // 2, og // 2, ob // 2, oa)
            overlay.save(diff_path)
        return {
            "ok": ok,
            "reason": "within_tolerance" if ok else "pixel_diff_exceeded",
            "diff_pct": round(diff_pct, 4),
            "changed_pixels": changed,
            "total_pixels": total,
            "max_delta": max_delta,
            "size_match": True,
        }


def apply_deterministic_state(page) -> None:
    """Freeze animations and load fixed sample data and deterministic artwork."""
    page.evaluate(
        """({ css, artUrl }) => {
            if (!document.getElementById('visualBaselineFreeze4224')) {
                const st = document.createElement('style');
                st.id = 'visualBaselineFreeze4224';
                st.textContent = css;
                document.head.appendChild(st);
            }
            ui.autoShimmer = false;
            ui.holo3d = false;
            ui.stickerGrid = false;
            ui.stickerCompare = false;
            ui.mode = 'kit';
            ui.activeIdx = 0;

            const assetId = typeof registerArtAsset === 'function' ? registerArtAsset(artUrl) : null;
            const s = stickers[0];
            Object.assign(s, {
                titleText: 'KUBI MONSTER',
                subTitleText: 'SOFUBI EDITION',
                kanjiText: '首',
                badgePrefix: 'No.',
                badgeNum: '01',
                titleFont: 'Anton',
                kanjiFont: 'Yuji Boku',
                badgeFont: 'Montserrat',
                backdrop: 'holo',
                holoStyle: 'star38',
                holoTexture: 'diamond',
                foilLift38: 68,
                borderStyle: 'seigaiha',
                cornerStyle: 'match',
                col1: '#ff9c25',
                col2: '#c51428',
                gold: '#dfb064',
                accent: '#111114',
                shadow: '#0a0a0c',
                colourway: 'VERMILION',
                jpName29: '首怪獣',
                artRawAssetId: assetId,
                artEditedAssetId: assetId,
                artCleanAssetId: assetId,
                artBgMode: 'none',
                artScale: 80,
                artX: 0,
                artY: 85,
                artRot: 0,
                artFlipX: false,
            });
            Object.assign(card, {
                brandLeft: 'HAKU PRESS',
                brandRight: 'SOFUBI LAB',
                backTitle: 'HAKU PRESS',
                footerText: 'HAKU PRESS COLLECTIBLE SEAL',
                qrUrl: 'https://hakupress.example/kubi-01',
                hcColorway: 'VERMILION EDITION',
                hcSize: '100x80',
                ofudaSize: '30x110',
            });
            if (typeof syncAllControls === 'function') syncAllControls();
            if (typeof renderStageNow === 'function') renderStageNow();
        }""",
        {"css": FREEZE_MOTION_CSS, "artUrl": DETERMINISTIC_ART_SVG},
    )
    page.evaluate("() => (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve())")
    page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")


def close_all_overlays(page) -> None:
    """Close any open dialogs or modals so view transitions start cleanly."""
    page.evaluate(
        """() => {
            const closeBtnIds = ['done42', 'ofudaDoneBtn', 'wizClose94', 'btnCloseProjects', 'labClose'];
            for (const id of closeBtnIds) {
                const el = document.getElementById(id);
                if (!el) continue;
                const dlg = el.closest('dialog');
                const modal = el.closest('.folio-modal');
                if ((dlg && dlg.open) || (modal && !modal.classList.contains('hidden'))) {
                    el.click();
                }
            }
            for (const dlg of document.querySelectorAll('dialog[open]')) {
                try { dlg.close(); } catch {}
            }
            const proj = document.getElementById('projectsModal');
            if (proj && !proj.classList.contains('hidden')) proj.classList.add('hidden');
            for (const pop of document.querySelectorAll('[popover]:popover-open')) {
                try { pop.hidePopover(); } catch {}
            }
            document.body.classList.remove('is-stage-focused', 'is-collector-display42');
        }"""
    )
    page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")


def open_view(page, view_name: str) -> str:
    """Navigate to one of the 10 audited views and return the root audit scope selector."""
    close_all_overlays(page)
    if view_name == "create":
        page.click('[data-workspace="Create"]')
        page.wait_for_selector("body[data-workspace='Create']")
        scope = "body"
    elif view_name == "studio":
        page.click('[data-workspace="Studio"]')
        page.wait_for_selector("body[data-workspace='Studio']")
        scope = "body"
    elif view_name == "production":
        page.click('[data-workspace="Production"]')
        page.wait_for_selector("body[data-workspace='Production']")
        scope = "body"
    elif view_name == "lab-home":
        page.click('[data-workspace="Lab"]')
        page.wait_for_selector("#pressLab[open] .rooms63 article")
        scope = "#pressLab"
    elif view_name == "lab-borders":
        page.click('[data-workspace="Lab"]')
        page.wait_for_selector("#pressLab[open] .rooms63 article")
        page.click('#pressLab .rooms63 [data-tool="Borders"]')
        page.wait_for_selector("#pressLab[open] > section > *")
        scope = "#pressLab"
    elif view_name == "lab-foil":
        page.click('[data-workspace="Lab"]')
        page.wait_for_selector("#pressLab[open] .rooms63 article")
        page.click('#pressLab .rooms63 [data-tool="Foil"]')
        page.wait_for_selector("#pressLab[open] > section > *")
        scope = "#pressLab"
    elif view_name == "header-studio":
        page.evaluate("() => openHeader42()")
        page.wait_for_selector("#studio42[open]")
        scope = "#studio42"
    elif view_name == "ofuda-studio":
        page.evaluate("() => openOfudaStudio()")
        page.wait_for_selector("#ofudaStudioModal[open]")
        scope = "#ofudaStudioModal"
    elif view_name == "projects":
        page.evaluate("() => document.getElementById('btnProjects')?.click()")
        page.wait_for_selector("#projectsModal:not(.hidden)")
        scope = "#projectsModal"
    elif view_name == "export":
        page.evaluate("() => openExportWizard94()")
        page.wait_for_selector("#exportWizard94[open]")
        scope = "#exportWizard94"
    else:
        raise ValueError(f"Unknown view: {view_name}")

    page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
    return scope


def audit_layout_in_page(page, view_name: str, scope: str, expected_theme: str, expected_lang: str) -> dict:
    """Run DOM layout, visibility, accessibility, scrollbar, clipping, overlap, and active-state checks."""
    return page.evaluate(
        """({ viewName, scopeSel, expectedTheme, expectedLang }) => {
            const root = scopeSel === 'body' ? document.body : document.querySelector(scopeSel);
            const issues = [];
            if (!root) return { ok: false, issues: ['missing_scope:' + scopeSel] };

            const isVis = (el) => {
                if (!el || !el.isConnected) return false;
                const cs = getComputedStyle(el);
                if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
                const r = el.getBoundingClientRect();
                return r.width > 0.5 && r.height > 0.5;
            };

            // 1. Horizontal overflow
            if (document.documentElement.scrollWidth > window.innerWidth + 2) {
                issues.push(`doc_overflow:${document.documentElement.scrollWidth}>${window.innerWidth}`);
            }
            if (scopeSel !== 'body' && root.scrollWidth > root.clientWidth + 3) {
                issues.push(`scope_overflow:${scopeSel}:${root.scrollWidth}>${root.clientWidth}`);
            }

            // 2. Hidden elements leaking visually ([hidden] or .hidden must not render a visible box)
            for (const el of root.querySelectorAll('[hidden], .hidden')) {
                if (el.closest('[hidden]:not(:scope), .hidden:not(:scope)')) continue;
                const cs = getComputedStyle(el);
                const r = el.getBoundingClientRect();
                if (cs.display !== 'none' && (r.width > 1 || r.height > 1)) {
                    issues.push(`hidden_leak:${el.tagName.toLowerCase()}#${el.id || ''}.${String(el.className || '').slice(0, 32)}`);
                }
            }

            // 3. Overlapping sibling controls in key chrome rows
            const rowSelectors = scopeSel === 'body'
                ? ['#workspaceTabs > *', '#headerActions > *', '#headerViewModes > *', '#stageBenchGroup > *', '#createStepNav > *']
                : ['header > *', 'footer > *', '.labTools > *'];
            for (const sel of rowSelectors) {
                const els = [...root.querySelectorAll(sel)].filter(isVis);
                for (let i = 0; i < els.length; i++) {
                    const a = els[i].getBoundingClientRect();
                    for (let j = i + 1; j < els.length; j++) {
                        const b = els[j].getBoundingClientRect();
                        const xOv = Math.min(a.right, b.right) - Math.max(a.left, b.left);
                        const yOv = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                        if (xOv > 2 && yOv > 2) {
                            issues.push(`overlap:${sel}:${els[i].id || els[i].tagName}<->${els[j].id || els[j].tagName}`);
                        }
                    }
                }
            }

            // 4. Inaccessible visible buttons (missing accessible name or collapsed hit area)
            for (const btn of root.querySelectorAll('button')) {
                if (!isVis(btn)) continue;
                const r = btn.getBoundingClientRect();
                const name = (
                    btn.getAttribute('aria-label') ||
                    btn.getAttribute('title') ||
                    btn.dataset.savedTitle91 ||
                    btn.dataset.tip91 ||
                    btn.textContent ||
                    ''
                ).trim();
                if (!name) {
                    issues.push(`unnamed_button:#${btn.id || ''}.${String(btn.className || '').slice(0, 28)}`);
                }
                if (r.width < 14 || r.height < 14) {
                    issues.push(`tiny_button:#${btn.id || ''}(${Math.round(r.width)}x${Math.round(r.height)})`);
                }
            }

            // 5. Clipped text in visible chrome buttons, tabs, and headings (excluding intentional ellipsis)
            const textEls = root.querySelectorAll(
                '#workspaceTabs button, #headerActions > button, #createStepNav button, .pressHeading64, .prod-group-lbl, #pressLab > header button, header h2'
            );
            for (const el of textEls) {
                if (!isVis(el)) continue;
                const cs = getComputedStyle(el);
                if (cs.textOverflow === 'ellipsis' || cs.overflowX === 'auto' || cs.overflowX === 'scroll') continue;
                if (cs.overflowX === 'hidden' && el.scrollWidth > el.clientWidth + 4) {
                    issues.push(`clipped_text:#${el.id || el.className}:${el.scrollWidth}>${el.clientWidth}`);
                }
            }

            // 6. Unintended vertical scrollbar on compact header bar
            if (scopeSel === 'body') {
                const hdr = document.getElementById('pressHeader');
                if (hdr && isVis(hdr) && hdr.scrollHeight > hdr.clientHeight + 4 && getComputedStyle(hdr).overflowY !== 'visible') {
                    issues.push(`header_vscroll:${hdr.scrollHeight}>${hdr.clientHeight}`);
                }
            }

            if (viewName === 'create' && innerWidth >= 1200) {
                for (const panel of document.querySelectorAll('#studioSidebar, #compactToolsBar, #createAppearance')) {
                    if (isVis(panel) && panel.scrollHeight > panel.clientHeight + 1) {
                        issues.push(`sidebar_vscroll:#${panel.id}:${panel.scrollHeight}>${panel.clientHeight}`);
                    }
                }
            }

            // 7. Active state checks
            if (document.body.dataset.theme !== expectedTheme) {
                issues.push(`theme_mismatch:${document.body.dataset.theme}!=${expectedTheme}`);
            }
            if (document.documentElement.lang !== expectedLang) {
                issues.push(`lang_mismatch:${document.documentElement.lang}!=${expectedLang}`);
            }
            const wsMap = { create: 'Create', studio: 'Studio', production: 'Production' };
            if (wsMap[viewName]) {
                const exp = wsMap[viewName];
                if (document.body.dataset.workspace !== exp) {
                    issues.push(`workspace_mismatch:${document.body.dataset.workspace}!=${exp}`);
                }
                const tab = document.querySelector(`#workspaceTabs button[data-workspace="${exp}"]`);
                if (tab && tab.getAttribute('aria-pressed') !== 'true') {
                    issues.push(`inactive_workspace_tab:${exp}`);
                }
            } else if (viewName.startsWith('lab-')) {
                const lab = document.getElementById('pressLab');
                if (!lab || !lab.open) issues.push('lab_not_open');
                const tab = document.querySelector('#workspaceTabs button[data-workspace="Lab"]');
                if (tab && tab.getAttribute('aria-pressed') !== 'true') {
                    issues.push('inactive_lab_tab');
                }
            }

            return { ok: issues.length === 0, issues };
        }""",
        {
            "viewName": view_name,
            "scopeSel": scope,
            "expectedTheme": expected_theme,
            "expectedLang": expected_lang,
        },
    )


def build_screenshot_plan(widths, themes, langs, views, matrix: str) -> list[tuple[int, str, str, str]]:
    """Build deterministic (width, theme, lang, view) capture list.

    - `standard`: all selected views at each requested width, with additional
      theme and language coverage on core views.
    - `full`: complete Cartesian product of widths x themes x langs x views.
    """
    if matrix == "full":
        return [(w, th, lg, vw) for w in widths for th in themes for lg in langs for vw in views]

    plan: list[tuple[int, str, str, str]] = []
    seen = set()

    def add(w, th, lg, vw):
        if w in widths and th in themes and lg in langs and vw in views:
            key = (w, th, lg, vw)
            if key not in seen:
                seen.add(key)
                plan.append(key)

    default_th = themes[0]
    default_lg = langs[0]
    primary = widths[0]
    for w in widths:
        for vw in views:
            add(w, default_th, default_lg, vw)

    # All 4 themes on Create, Production, and Lab Home
    for th in themes:
        add(primary, th, default_lg, "create")
        add(primary, th, default_lg, "production")
        add(primary, th, default_lg, "lab-home")

    # English & Japanese coverage across core views
    for lg in langs:
        for vw in ("create", "production", "lab-home", "export"):
            add(primary, default_th, lg, vw)
        for w in widths[1:]:
            add(w, default_th, lg, "create")

    return plan


def run_suite(args) -> int:
    import check_studio
    from playwright.sync_api import sync_playwright
    from tests.browser_fixture import test_url

    check_studio.run_checks(ROOT)
    entry_path = ROOT / args.entry
    if not entry_path.is_file():
        raise FileNotFoundError(f"Entry file not found: {entry_path}")

    widths = [int(x) for x in args.widths.split(",") if x.strip()]
    if not widths:
        raise ValueError("Specify at least one viewport width")
    themes = [x.strip() for x in args.themes.split(",") if x.strip()]
    langs = [x.strip() for x in args.langs.split(",") if x.strip()]
    long_langs = [x.strip() for x in args.long_label_langs.split(",") if x.strip()]
    views = [x.strip() for x in args.views.split(",") if x.strip()]

    baseline_dir = Path(args.baseline_dir)
    if not baseline_dir.is_absolute():
        baseline_dir = ROOT / baseline_dir
    diff_dir = Path(args.diff_dir)
    if not diff_dir.is_absolute():
        diff_dir = ROOT / diff_dir

    plan = build_screenshot_plan(widths, themes, langs, views, args.matrix)
    audit_failures = []
    compare_failures = []
    manifest_entries = []

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        cur_w = widths[0]
        page = browser.new_page(viewport={"width": cur_w, "height": VIEWPORT_HEIGHTS.get(cur_w, 900)})
        page.context.set_offline(True)
        page.set_default_timeout(15000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(test_url(entry_path))
        page.wait_for_selector("#previewMount svg")
        apply_deterministic_state(page)

        # 1. Run screenshot + layout audit plan
        cur_th = None
        cur_lg = None
        for w, th, lg, vw in plan:
            h = VIEWPORT_HEIGHTS.get(w, 900)
            if w != cur_w:
                page.set_viewport_size({"width": w, "height": h})
                cur_w = w
            if th != cur_th:
                page.evaluate("t => setStudioTheme(t)", th)
                cur_th = th
            if lg != cur_lg:
                page.select_option("#selStudioLang", lg)
                cur_lg = lg

            scope = open_view(page, vw)
            audit = audit_layout_in_page(page, vw, scope, th, lg)
            shot_name = f"{vw}_w{w}_{th}_{lg}.png"
            if not audit["ok"]:
                audit_failures.append({"case": shot_name, "issues": audit["issues"]})

            if args.mode in ("capture", "compare"):
                target_dir = baseline_dir if args.mode == "capture" else diff_dir / "actual"
                target_dir.mkdir(parents=True, exist_ok=True)
                out_png = target_dir / shot_name
                if scope == "body":
                    page.screenshot(path=str(out_png), animations="disabled")
                else:
                    page.locator(scope).screenshot(path=str(out_png), animations="disabled")
                rec = {
                    "file": shot_name,
                    "width": w,
                    "height": h,
                    "theme": th,
                    "lang": lg,
                    "view": vw,
                    "sha256": sha256_bytes(out_png.read_bytes()),
                    "audit_ok": audit["ok"],
                }
                if args.mode == "compare":
                    cmp_res = compare_png_files(
                        baseline_dir / shot_name,
                        out_png,
                        diff_dir / "diffs" / shot_name,
                        channel_tol=args.channel_tol,
                        max_diff_pct=args.max_diff_pct,
                    )
                    rec["compare"] = cmp_res
                    if not cmp_res["ok"]:
                        compare_failures.append({"case": shot_name, **cmp_res})
                manifest_entries.append(rec)

        # 2. Long-label checks across remaining supported languages (zh-TW, zh-CN, ko, th)
        for lg in long_langs:
            page.select_option("#selStudioLang", lg)
            page.evaluate("t => setStudioTheme(t)", "washi")
            for w in widths:
                page.set_viewport_size({"width": w, "height": VIEWPORT_HEIGHTS.get(w, 900)})
                for vw in ("create", "production", "lab-home"):
                    if vw not in views:
                        continue
                    scope = open_view(page, vw)
                    audit = audit_layout_in_page(page, vw, scope, "washi", lg)
                    if not audit["ok"]:
                        audit_failures.append({"case": f"longlabel_{vw}_w{w}_{lg}", "issues": audit["issues"]})

        browser.close()

    if args.mode == "capture":
        baseline_dir.mkdir(parents=True, exist_ok=True)
        (baseline_dir / "manifest.json").write_text(
            json.dumps(
                {
                    "version": (ROOT / "VERSION").read_text(encoding="utf-8").strip(),
                    "matrix": args.matrix,
                    "entry": args.entry,
                    "cases": manifest_entries,
                },
                indent=2,
            ),
            encoding="utf-8",
        )
        print(f"Captured {len(manifest_entries)} baseline screenshots in {baseline_dir}")
    elif args.mode == "compare":
        diff_dir.mkdir(parents=True, exist_ok=True)
        (diff_dir / "report.json").write_text(
            json.dumps(
                {
                    "compared": len(manifest_entries),
                    "compare_failures": compare_failures,
                    "audit_failures": audit_failures,
                },
                indent=2,
            ),
            encoding="utf-8",
        )
        print(
            f"Compared {len(manifest_entries)} screenshots against {baseline_dir}: "
            f"{len(compare_failures)} visual diff failure(s), {len(audit_failures)} layout audit failure(s)."
        )
    else:
        print(f"Layout audit finished ({len(plan)} primary cases + long-label checks): {len(audit_failures)} failure(s).")

    if errors:
        print("Page errors:", errors, file=sys.stderr)
        return 1
    if audit_failures:
        print("Layout audit failures:", json.dumps(audit_failures[:15], indent=2), file=sys.stderr)
        return 1
    if compare_failures:
        print("Visual comparison failures:", json.dumps(compare_failures[:15], indent=2), file=sys.stderr)
        return 1
    return 0


def parse_args(argv=None):
    p = argparse.ArgumentParser(description="Haku Press Studio visual regression & layout audit suite.")
    p.add_argument("--mode", choices=["audit", "capture", "compare"], default="audit")
    p.add_argument("--matrix", choices=["standard", "full"], default="standard")
    p.add_argument("--entry", default="index.html")
    p.add_argument("--widths", default=",".join(str(w) for w in DEFAULT_WIDTHS))
    p.add_argument("--themes", default=",".join(ALL_THEMES))
    p.add_argument("--langs", default=",".join(PRIMARY_LANGS))
    p.add_argument("--long-label-langs", default=",".join(LONG_LABEL_LANGS))
    p.add_argument("--views", default=",".join(ALL_VIEWS))
    p.add_argument("--baseline-dir", default=os.getenv("HAKU_VISUAL_BASELINES_DIR", ".visual-baselines"))
    p.add_argument("--diff-dir", default=".visual-baselines-diff")
    p.add_argument("--channel-tol", type=int, default=4)
    p.add_argument("--max-diff-pct", type=float, default=0.25)
    return p.parse_args(argv)


if __name__ == "__main__":
    raise SystemExit(run_suite(parse_args()))
