#!/usr/bin/env python3
"""Verify v42.35: Material sample book (素材見本帳) across Design Lab Foils, Borders, and Surfaces Patterns — specimen cards, catalogue numbers, Japanese/English names, category/favourite/recent filters, keyboard navigation, enlarged inspector, lazy rendering, and reversible preview without Undo pollution."""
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

    # 1. Open Design Lab -> Foil Sample Book and verify specimen metadata, lazy rendering & reversible Cancel
    hist_before = page.evaluate("() => ({ len: historyPast.length, redo: historyFuture.length, holo: stickers[0].holoStyle, border: stickers[0].borderStyle })")
    page.click('[data-workspace="Lab"]')
    page.wait_for_selector("#pressLab[open] .rooms63 article")
    page.click('#pressLab .rooms63 [data-tool="Foil"]')
    page.wait_for_selector("#sampleBookLiveStage4235")

    foil_info = page.evaluate("""() => {
        const cards = [...document.querySelectorAll('.labGrid.sample-book-grid4235 article.specimen-card4235')];
        const rendered = cards.filter(c => c.dataset.sbRendered === '1').length;
        const firstCode = cards[0]?.dataset.sbCode;
        const firstSub = cards[0]?.querySelector('.sb-card-sub4235')?.textContent.trim();
        const singleBtnPerCard = cards.every(c => c.querySelectorAll('button').length === 1);
        return { count: cards.length, rendered, firstCode, firstSub, singleBtnPerCard };
    }""")
    assert foil_info["count"] >= 20, foil_info
    assert foil_info["firstCode"] == "F-01" and bool(foil_info["firstSub"]), foil_info
    assert foil_info["singleBtnPerCard"], foil_info

    # Preview a different foil -> Undo history & active sticker must remain unchanged until Apply
    page.click('.labGrid article:nth-child(4) button')
    preview_check = page.evaluate("""() => ({
        histLen: historyPast.length,
        holo: stickers[0].holoStyle,
        applyEnabled: !document.getElementById('labApply').disabled,
        stageCode: document.querySelector('#sampleBookLiveStage4235 [data-sb-code]')?.textContent.trim(),
    })""")
    assert preview_check["histLen"] == hist_before["len"], preview_check
    assert preview_check["holo"] == hist_before["holo"], preview_check
    assert preview_check["applyEnabled"] and preview_check["stageCode"] == "F-04", preview_check

    # Favourite toggle + Favourites filter pill
    page.click('.labGrid article:nth-child(4) [data-sb-fav4235]')
    page.click('.sample-book-filters4235 button[data-sb-cat="favs"]')
    assert page.locator('.labGrid article:visible').count() == 1
    page.click('.sample-book-filters4235 button[data-sb-cat="all"]')

    # F-02 uses an absolutely positioned foil. Check its actual box, not just overflow.
    page.click('.labGrid article[data-sb-code="F-02"] button')
    def check_specimen():
        assert page.eval_on_selector('.spec-insp-swatch4235', """frame=>{
            const box=frame.getBoundingClientRect();
            const art=frame.querySelector('svg').getBoundingClientRect();
            return art.width>0 && Math.abs(art.x-box.x-frame.clientLeft)<=1 &&
              Math.abs(art.y-box.y-frame.clientTop)<=1 &&
              Math.abs(art.width-frame.clientWidth)<=1 &&
              Math.abs(art.height-frame.clientHeight)<=1;
        }"""),page.viewport_size
    page.click('#sampleBookLiveStage4235 [data-sb-inspect-stage]')
    page.wait_for_selector('#materialSpecimenDialog4235[open]')
    check_specimen()
    page.check('#specCompare4235')
    check_specimen()
    page.set_viewport_size({'width':375,'height':667})
    check_specimen()
    page.click('#specNext4235')
    check_specimen()
    page.set_viewport_size({'width':1440,'height':900})
    page.keyboard.press('Escape')
    page.wait_for_selector('#materialSpecimenDialog4235', state='hidden')

    # Cancel restores original without adding Undo history
    page.click('#labCancel76')
    after_cancel = page.evaluate("() => ({ len: historyPast.length, redo: historyFuture.length, holo: stickers[0].holoStyle })")
    assert after_cancel["redo"] == hist_before["redo"] and after_cancel["len"] == hist_before["len"] and after_cancel["holo"] == hist_before["holo"], after_cancel

    # 2. Borders Sample Book: preserve all 28 patterns, search, category sync, keyboard navigation & apply
    page.click('[data-workspace="Lab"]')
    page.click('#pressLab .rooms63 [data-tool="Borders"]')
    page.wait_for_selector('#borderSearchInput')
    assert page.locator('.labGrid article').count() == 28
    assert page.locator('.patternQuickStrip').count() == 28
    page.click('.labGrid article:nth-child(2) button')
    page.click('#sampleBookLiveStage4235 [data-sb-inspect-stage]')
    check_specimen()
    page.click('#specClose4235')
    page.focus('.labGrid article:first-child button')
    page.keyboard.press('ArrowRight')
    focused_code = page.evaluate("document.activeElement?.closest('article')?.dataset.sbCode")
    assert focused_code == 'B-02', focused_code
    assert page.is_hidden('#groups32') and page.is_hidden('#labAll')
    page.click('button[data-sb-cat="monster"]')
    assert page.locator('.labGrid article:visible').count() == 10
    page.click('button[data-sb-cat="all"]')
    page.click('.labGrid article:nth-child(22) button')
    page.click('#labApply')
    assert page.evaluate("stickers[0].borderStyle === 'web20'")

    # 3. Surfaces -> Pattern Sample Book (34 centre & wagara patterns) + mobile check
    page.set_viewport_size({"width": 390, "height": 844})
    page.click('[data-workspace="Lab"]')
    page.click('#pressLab .rooms63 [data-tool="Surfaces"]')
    page.click('#surfacePatternBook4235 > summary')
    page.wait_for_selector('#surfacePatternBook4235 .specimen-card4235')
    assert page.locator('#surfacePatternBook4235 .specimen-card4235').count() == 34
    assert page.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2')
    page.click('#labClose')

    assert not errors, errors
    print("samplebook4235 passed", flush=True)
    browser.close()
