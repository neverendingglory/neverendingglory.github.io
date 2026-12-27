#!/usr/bin/env python3
"""Verify v42.24: chrome-only theme, workspace, viewport, and CSS variable changes never alter generated artwork SVG structure or export dimensions."""
import hashlib
import os
from pathlib import Path
import sys
import xml.etree.ElementTree as ET
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import check_studio
from tests.browser_fixture import test_url
from tests.visual_baseline import apply_deterministic_state

check_studio.run_checks(ROOT)


def svg_structural_signature(svg_str: str) -> dict:
    root = ET.fromstring(svg_str)
    tag_counts = {}
    for el in root.iter():
        tag = el.tag.split("}")[-1]
        tag_counts[tag] = tag_counts.get(tag, 0) + 1
    return {
        "viewBox": root.get("viewBox"),
        "width": root.get("width"),
        "height": root.get("height"),
        "tagCounts": tag_counts,
        "sha256": hashlib.sha256(svg_str.encode("utf-8")).hexdigest(),
    }


SNAPSHOT_JS = """() => {
    const s = stickers[0];
    const stMm = getStickerMm();
    const stOutMm = ui.stickerBleed ? stMm + 4 : stMm;
    const hcD = getHeaderCardDims();
    const ofD = getOfudaDims();
    return {
        dims: {
            stickerTrimMm: stMm,
            stickerExportMm: stOutMm,
            stickerPngTrimPx: stickerPngPixels68(1024, false),
            stickerPngBleedPx: stickerPngPixels68(1024, true),
            headerMm: [hcD.w, hcD.h],
            ofudaMm: [ofD.w, ofD.h],
        },
        svgs: {
            stickerFront: renderStickerSVG(s, 'inv-sf-', { includeBackdrop: true, includeGuides: false, includeArt: true, includeBleed: true, includeCutContour: true, widthAttr: `${stMm + 4}mm`, heightAttr: `${stMm + 4}mm` }),
            stickerBack: renderStickerBackSVG(s, 'inv-sb-', { includeBleed: true, includeGuides: false, includeCutContour: true, widthAttr: `${stMm + 4}mm`, heightAttr: `${stMm + 4}mm` }),
            cardFront: renderCardFrontSVG('inv-cf-', { includeBleed: true, includeGuides: false, includeCutContour: true, showSleeve: false, widthAttr: '69mm', heightAttr: '94mm' }),
            cardBack: renderCardBackSVG('inv-cb-', { includeBleed: true, includeGuides: false, includeCutContour: true, widthAttr: '69mm', heightAttr: '94mm' }),
            headerFlat: renderHeaderCardSVG('inv-hc-', { includeBleed: true, includeGuides: false, includeCutContour: true, widthAttr: `${hcD.w + 6}mm`, heightAttr: `${hcD.h + 6}mm` }),
            ofudaStrip: renderOfudaStripSVG('inv-of-', { includeBleed: true, includeGuides: false, includeCutContour: true, widthAttr: `${ofD.w + 6}mm`, heightAttr: `${ofD.h + 6}mm` }),
        },
        chromeLeak: (() => {
            const mount = document.getElementById('previewMount');
            const bgImg = mount ? getComputedStyle(mount).backgroundImage : 'none';
            return bgImg !== 'none';
        })(),
    };
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(15000)
    page.goto(test_url(ROOT / "index.html"))
    page.wait_for_selector("#previewMount svg")
    apply_deterministic_state(page)

    base = page.evaluate(SNAPSHOT_JS)
    assert not base["chromeLeak"], "Chrome background texture leaked onto #previewMount"
    base_sigs = {k: svg_structural_signature(v) for k, v in base["svgs"].items()}

    # Mutate ONLY interface chrome: themes, workspaces, viewport size, collector display, sidebar collapse, chrome tokens
    mutations = [
        ("theme:shiro", lambda: page.evaluate("() => setStudioTheme('shiro')")),
        ("theme:sumi", lambda: page.evaluate("() => setStudioTheme('sumi')")),
        ("theme:aizome", lambda: page.evaluate("() => setStudioTheme('aizome')")),
        ("workspace:Studio", lambda: page.click('[data-workspace="Studio"]')),
        ("workspace:Production", lambda: page.click('[data-workspace="Production"]')),
        ("viewport:390", lambda: page.set_viewport_size({"width": 390, "height": 844})),
        (
            "chrome_css_vars",
            lambda: page.evaluate(
                """() => {
                    document.body.classList.add('is-collector-display42');
                    document.body.style.setProperty('--paper', '#e8e0d0');
                    document.body.style.setProperty('--sheet', '#ffffff');
                    document.body.style.setProperty('--hp-brass-rule', '#9c7c42');
                }"""
            ),
        ),
    ]

    for label, mutate in mutations:
        mutate()
        page.wait_for_timeout(80)
        cur = page.evaluate(SNAPSHOT_JS)
        assert not cur["chromeLeak"], f"Chrome texture leaked after {label}"
        assert cur["dims"] == base["dims"], f"Export dimensions changed after {label}: {cur['dims']} != {base['dims']}"
        cur_sigs = {k: svg_structural_signature(v) for k, v in cur["svgs"].items()}
        assert cur_sigs == base_sigs, f"Artwork SVG structure changed after {label}"

    assert not errors, errors
    print("artwork_invariance4224 passed (all 6 artwork SVGs & export dimensions invariant across chrome changes)", flush=True)
    browser.close()
