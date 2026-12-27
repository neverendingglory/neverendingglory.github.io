#!/usr/bin/env python3
"""Verify v42.41: Interactive commercial sticker printing education — all 10 prepress topics, live active-sticker previews, reversible layer comparisons (printed, white ink, exposed foil, cutting lines) + split view, approximate-simulation notice, zero state/Undo mutation while exploring, Production + Pre-Flight nested modal + Print check integration, and 4-theme responsive layouts."""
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

EXPECTED_TOPICS = [
    "bleed-trim",
    "safe-area",
    "white-underbase",
    "choke",
    "foil-knockout",
    "crop-marks",
    "cut-contour",
    "font-outlining",
    "registration",
    "transparent-opaque",
]

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(14000)
    page.goto(test_url(ROOT / "index.html"))
    page.wait_for_selector("#previewMount svg")

    # Capture complete baseline state & production flags before exploring educational previews
    def snap_state():
        return page.evaluate("""() => ({
            payload: JSON.stringify(buildSerializedStudioPayload()),
            histLen: historyStack.length,
            histIdx: historyIdx,
            uiFlags: {
                bleed: ui.stickerBleed,
                choke: ui.chokeMm,
                cut: ui.cutContour,
                crops: ui.cropMarks,
                trans: ui.exportTransparent,
                whitePrev: ui.previewWhiteMask,
                whiteLayers: JSON.stringify(ui.whiteMaskLayers),
            },
        })""")

    before = snap_state()

    # 1. Open from Production workspace compact collapsible Print Guide
    page.click('#workspaceTabs [data-workspace="Production"]')
    page.wait_for_selector('#prodPrintEduCard41')
    page.click('#prodPrintEduCard41 > summary')
    page.click('#btnOpenPrintGuide41')
    page.wait_for_selector('#printEduModal41[open]')

    # Verify all 10 topics and approximate simulation disclaimer
    topics_ok = page.evaluate("""(expected) => {
        const btns = [...document.querySelectorAll('#printEduNav41 .pe41-nav-btn')].map(b => b.dataset.peTopic);
        const disc = document.getElementById('printEduDisclaimer41')?.textContent || '';
        return {
            exact10: JSON.stringify(btns) === JSON.stringify(expected),
            hasDisclaimer: disc.toLowerCase().includes('approximate') && disc.toLowerCase().includes('rip'),
        };
    }""", EXPECTED_TOPICS)
    assert all(topics_ok.values()), topics_ok

    # Cycle through every topic, layer comparison view, split mode, and sandbox sliders
    for tid in EXPECTED_TOPICS:
        page.click(f'#printEduNav41 button[data-pe-topic="{tid}"]')
        assert page.get_attribute('#printEduCopy41', 'data-topic') == tid
        if tid == 'choke':
            page.locator('#rngEduChoke41').fill('0.45')
            page.locator('#rngEduChoke41').dispatch_event('input')
        elif tid == 'registration':
            page.locator('#rngEduShift41').fill('0.60')
            page.locator('#rngEduShift41').dispatch_event('input')
        elif tid == 'transparent-opaque':
            page.uncheck('#chkEduOpaque41')
            page.check('#chkEduOpaque41')

    for view_id in ('printed', 'white', 'foil', 'cut'):
        page.click(f'#printEduViewTabs41 button[data-pe-view="{view_id}"]')
        page.wait_for_timeout(120)
        assert page.get_attribute(f'#printEduViewTabs41 button[data-pe-view="{view_id}"]', 'aria-pressed') == 'true'

    page.check('#chkPrintEduSplit41')
    assert page.locator('#printEduCanvasArea41.is-split41 .pe41-slot').count() == 2
    page.click('#btnPrintEduReset41')

    # Verify 4 themes at desktop & mobile inside the modal
    for width in (1440, 390):
        page.set_viewport_size({"width": width, "height": 900})
        for theme in ("washi", "shiro", "sumi", "aizome"):
            page.evaluate("t => setStudioTheme(t)", theme)
            assert page.locator('#printEduModal41').evaluate('d => d.scrollWidth <= d.clientWidth + 2'), (width, theme)

    page.click('#btnPrintEduDone41')
    page.wait_for_selector('#printEduModal41', state='detached')

    # 2. Verify zero mutation of production settings or Undo history
    after = snap_state()
    assert after == before, "Educational preview mutated production settings or history!"

    # 3. Verify nested opening from Pre-Flight Print Check modal (Escape closes only Print Guide, keeping Pre-Flight open)
    page.set_viewport_size({"width": 1440, "height": 900})
    page.evaluate("() => runPreflightPrintCheck()")
    page.wait_for_selector('#preflightModal:modal')
    page.click('#preflightBleedGuide summary')
    page.click('#btnPreflightPrintGuide41')
    page.wait_for_selector('#printEduModal41[open]')
    page.keyboard.press('Escape')
    page.wait_for_selector('#printEduModal41', state='detached')
    assert page.is_visible('#preflightModal:modal')
    page.click('#btnClosePreflight')

    assert not errors, errors
    print("print_education4241 passed", flush=True)
    browser.close()
