#!/usr/bin/env python3
"""Mobile Create workspace, touch geometry, languages, preview fit and sheet cycling."""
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
    for vw, vh in [(375,667),(412,740),(360,800),(390,844),(430,932)]:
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
        assert 44 <= metrics["barH"] <= 48, (vw, vh, metrics)
        assert metrics["panFontSize"] == 0 and metrics["panClearOfMinus"], (vw, vh, metrics)
        assert metrics["stepNavAboveFold"], (vw, vh, metrics)
        assert metrics["noHorizOverflow"], (vw, vh, metrics)

        # Verify mobileSheetHandle still cycles expanded < balanced < compact cleanly
        sizes = []
        for _ in range(3):
            sizes.append(page.evaluate("stageScroll.clientHeight"))
            page.tap("#mobileSheetHandle")
        assert 0 < sizes[1] < sizes[0] < sizes[2], (vw, vh, sizes)

        for lang in ("en","ja"):
            if lang=="ja":
                page.select_option("#selStudioLang",lang)
                page.wait_for_function("document.documentElement.lang==='ja'")
            for theme in ("washi","shiro","sumi","aizome"):
                page.evaluate("t => setStudioTheme(t)", theme)
                problems=page.evaluate("""() => {
                    const issues=[];
                    if(document.documentElement.scrollWidth>innerWidth+1) issues.push('page overflow');
                    const selectors=['#headerTopBar button','#headerTopBar select','#headerModeStrip button',
                        '#stickerViewToggle button','#stageZoomGroup button','#btnExpandStage','#btnStageViewMenu',
                        '#mobileSheetHandle','#createStepNav button','#designArt95 button'];
                    for(const el of document.querySelectorAll(selectors.join(','))) {
                        const r=el.getBoundingClientRect();
                        if(!r.width || !r.height) continue;
                        if(r.width<43.99 || r.height<43.99 || r.x< -1 || r.right>innerWidth+1 ||
                            r.bottom>innerHeight+1 || el.scrollWidth>el.clientWidth+1 || el.scrollHeight>el.clientHeight+1)
                            issues.push([el.id||el.textContent,r.x,r.bottom,r.width,r.height,el.scrollWidth,el.scrollHeight]);
                    }
                    if(parseFloat(getComputedStyle(selStudioLang).fontSize)<16) issues.push('small selector');
                    if(document.querySelector('#previewMount svg').getBoundingClientRect().width<195) issues.push('small preview');
                    return issues;
                }""")
                assert not problems,(vw,vh,lang,theme,problems)

            if vw in (375,412):
                for step in (0,1,2,3,0):
                    page.locator('#createStepNav button').nth(step).tap()
                    issues=page.evaluate("""() => {
                        const box=document.querySelector('#compactToolsBar');
                        const bad=[];
                        if(box.scrollWidth>box.clientWidth+1) bad.push('editor overflow');
                        for(const e of box.querySelectorAll('button,select,textarea,input,summary')) {
                            if(!e.offsetWidth || !e.offsetHeight) continue;
                            const target=e.matches('input[type=checkbox]') ? e.closest('label') || e : e;
                            if(target.offsetWidth<44 || target.offsetHeight<44 ||
                               (e.matches('input,select,textarea') && parseFloat(getComputedStyle(e).fontSize)<16))
                                bad.push([e.id||e.className,target.offsetWidth,target.offsetHeight]);
                        }
                        return bad;
                    }""")
                    assert not issues,(vw,lang,step,issues)
                page.evaluate('window.scrollTo(0,0)')

        assert not errors, errors
        page.close()
        print(f"mobile_stage4271 {vw}x{vh} passed", flush=True)
    browser.close()
