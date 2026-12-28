#!/usr/bin/env python3
"""Verify v42.71: Mobile stage & chrome proportions (S23 Ultra 412x740 & iPhone 390x844) — larger default Create seal (>=45% zoom) with slimmer Single/Compare 2/All Grid strip, 1 Design & Upload controls visible above the fold, zero #panDesk/#btnZoomOut overlap, clean sheet cycling, and 4-theme overflow safety."""
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import check_studio
from tests.browser_fixture import test_url

check_studio.run_checks(ROOT)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for vw, vh in [(412, 740), (390, 844)]:
        page = browser.new_page(viewport={"width": vw, "height": vh}, has_touch=True, is_mobile=True)
        page.context.set_offline(True)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.set_default_timeout(14000)
        page.goto(test_url(ROOT / "index.html"))
        page.wait_for_selector("#previewMount svg")
        page.wait_for_timeout(200)

        metrics = page.evaluate("""() => {
            const bar = document.getElementById('stageSurfaceBar').getBoundingClientRect();
            const pan = document.getElementById('panDesk').getBoundingClientRect();
            const zout = document.getElementById('btnZoomOut').getBoundingClientRect();
            const stepNav = document.getElementById('createStepNav').getBoundingClientRect();
            const sealSvg = document.querySelector('#previewMount svg').getBoundingClientRect();
            return {
                zoom: ui.zoom,
                sealW: Math.round(sealSvg.width),
                barH: Math.round(bar.height),
                panFontSize: parseFloat(getComputedStyle(document.getElementById('panDesk')).fontSize),
                panClearOfMinus: pan.right <= zout.left + 1,
                stepNavAboveFold: stepNav.bottom <= window.innerHeight + 2,
                noHorizOverflow: document.documentElement.scrollWidth <= window.innerWidth + 1,
            };
        }""")
        assert metrics["zoom"] >= 45, (vw, vh, metrics)
        assert metrics["sealW"] >= 195, (vw, vh, metrics)
        assert metrics["barH"] <= 34, (vw, vh, metrics)
        assert metrics["panFontSize"] == 0 and metrics["panClearOfMinus"], (vw, vh, metrics)
        assert metrics["stepNavAboveFold"], (vw, vh, metrics)
        assert metrics["noHorizOverflow"], (vw, vh, metrics)

        # Verify mobileSheetHandle still cycles expanded < balanced < compact cleanly
        sizes = []
        for _ in range(3):
            sizes.append(page.evaluate("stageScroll.clientHeight"))
            page.tap("#mobileSheetHandle")
        assert 0 < sizes[1] < sizes[0] < sizes[2], (vw, vh, sizes)

        # Verify all 4 themes remain overflow-free
        for theme in ("washi", "shiro", "sumi", "aizome"):
            page.evaluate("t => setStudioTheme(t)", theme)
            assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), (vw, vh, theme)

        assert not errors, errors
        page.close()
        print(f"mobile_stage4271 {vw}x{vh} passed", flush=True)
    browser.close()
