#!/usr/bin/env python3
"""Verify v42.38: Lettering Studio (文字工房) — live character-name specimens, side-by-side font & treatment comparisons, favourites & recents, Japanese/Latin/Mixed script filters, Gothic/Mincho/Brush/Retro/Display style categories, search, missing-glyph warnings, horizontal/vertical previews, custom font integration, and title-size / collision preservation."""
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
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(14000)
    page.goto(test_url(ROOT / "index.html"))
    page.wait_for_selector("#previewMount svg")

    orig_size = page.evaluate("stickers[0].titleSize")

    # 1. Open Lettering Studio via Design Lab -> Lettering
    page.click('[data-workspace="Lab"]')
    page.click('#pressLab nav button[data-panel="Lettering"]')
    page.wait_for_selector('#btnOpenTypoStudio75')
    page.click('#btnOpenTypoStudio75')
    page.wait_for_selector('#typoCompareDock38')

    # 2. Verify Gothic, Mincho, Brush, Retro, and Display style categories
    for style_id in ('gothic', 'mincho', 'brush', 'retro', 'display'):
        page.click(f'#typoStylePills38 button[data-tstyle="{style_id}"]')
        cnt = page.locator('#typoFontGrid75 .typo75-font-card').count()
        assert cnt >= 2, (style_id, cnt)
    page.click('#typoStylePills38 button[data-tstyle="all"]')

    # 3. Verify Mixed (Japanese + Latin) script filter
    page.click('#typoScriptTabs75 button[data-tscript="mixed"]')
    mixed_cnt = page.locator('#typoFontGrid75 .typo75-font-card').count()
    assert mixed_cnt >= 10, mixed_cnt
    page.click('#typoScriptTabs75 button[data-tscript="all"]')

    # 4. Verify Missing-Glyph warnings when typing Japanese title with a Latin-only font selected
    page.fill('#inpTypoTitle75', 'KUBI 怪獣')
    page.click('#typoFontGrid75 .typo75-font-card[data-family="Anton"]')
    warn_info = page.evaluate("""() => ({
        bannerVisible: !document.getElementById('typoGlyphWarn38').hidden,
        bannerStatus: document.getElementById('typoGlyphWarn38').dataset.status,
        bannerText: document.getElementById('typoGlyphWarn38').textContent,
        cardStatus: document.querySelector('#typoFontGrid75 .typo75-font-card[data-family="Anton"]')?.dataset.glyphStatus,
        jaCardOk: document.querySelector('#typoFontGrid75 .typo75-font-card[data-family="Dela Gothic One"]')?.dataset.glyphStatus === 'ok',
    })""")
    assert warn_info["bannerVisible"] and warn_info["bannerStatus"] == "missing" and "怪" in warn_info["bannerText"], warn_info
    assert warn_info["cardStatus"] == "missing" and warn_info["jaCardOk"], warn_info

    # 5. Verify Horizontal <-> Vertical specimen toggle
    page.click('#typoOrientToggle38 button[data-orient="vertical"]')
    assert page.evaluate("""() => Boolean(document.querySelector('#typoFontGrid75 .typo75-font-card[data-family="Yuji Boku"] .typo75-specimen')?.classList.contains('is-vertical'))""")
    page.click('#typoOrientToggle38 button[data-orient="horizontal"]')

    # 6. Verify Side-by-Side Font comparison and Treatment comparison
    page.click('#typoFontGrid75 .typo75-font-card[data-family="Yuji Boku"] .typo38-cmp-btn')
    assert page.locator('#typoCompareGrid38 .typo38-compare-card[data-compare-font="Yuji Boku"]').count() == 1
    page.click('#typoCompareTabs38 button[data-cmpmode="treatments"]')
    assert page.locator('#typoCompareGrid38 .typo38-compare-card').count() >= 2
    page.click('#typoCompareTabs38 button[data-cmpmode="fonts"]')

    # 7. Select bundled Japanese font, apply, verify recent fonts recorded & monster-name size preserved
    page.click('#typoFontGrid75 .typo75-font-card[data-family="Dela Gothic One"]')
    page.click('#btnTypoApply75')
    after_apply = page.evaluate("""() => ({
        font: stickers[0].titleFont,
        size: stickers[0].titleSize,
        recents: getRecentFonts38(),
    })""")
    assert after_apply["font"] == "Dela Gothic One", after_apply
    assert after_apply["size"] >= orig_size, (after_apply["size"], orig_size)
    assert "Dela Gothic One" in after_apply["recents"], after_apply

    # Re-open Lettering Studio and confirm Recent tab lists Dela Gothic One + mobile 390px has zero overflow
    page.set_viewport_size({"width": 390, "height": 844})
    page.click('[data-workspace="Lab"]')
    page.click('#pressLab nav button[data-panel="Lettering"]')
    page.click('#btnOpenTypoStudio75')
    page.click('#typoScriptTabs75 button[data-tscript="recent"]')
    assert page.locator('#typoFontGrid75 .typo75-font-card[data-family="Dela Gothic One"]').count() == 1
    assert page.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2')
    page.click('#labClose')

    assert not errors, errors
    print("lettering_studio4238 passed", flush=True)
    browser.close()
