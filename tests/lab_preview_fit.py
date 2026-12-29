"""Regression checks for UI-001 through UI-003."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

SIZES = [(1920, 1080), (1440, 900), (1366, 768), (1280, 720), (768, 1024), (390, 844)]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page()
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(Path(__file__).resolve().parents[1].joinpath("index.html").as_uri())
    page.wait_for_selector("#previewMount svg")
    page.evaluate("""() => {
        const id = registerArtAsset('data:image/svg+xml,' + encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><circle cx="40" cy="40" r="30"/></svg>'));
        Object.assign(stickers[ui.activeIdx], {artRawAssetId:id, artCleanAssetId:id, backdrop:'holo'});
    }""")
    page.click('[data-workspace="Lab"]')
    for tool, selector in [('Artwork', '#labCanvas > svg'), ('Light table', '.light28 canvas')]:
        page.click(f'.rooms63 [data-tool="{tool}"]:not(.roomArt63)')
        if tool == 'Light table':
            page.wait_for_selector('#still28:enabled')
        for width, height in SIZES:
            page.set_viewport_size(dict(width=width, height=height))
            page.wait_for_timeout(200)
            for view in ([2, 0, 1, 3, 4] if tool == 'Light table' else [None]):
                if view is not None:
                    page.select_option('#view28', index=view)
                rect = page.locator(selector).bounding_box()
                assert rect['y'] >= 0 and rect['y'] + rect['height'] <= height + 1, (width, rect)
                assert abs(rect['width'] / rect['height'] - (1.5625 if view == 2 else 1)) < .01
                assert page.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 1'), width
                if width <= 768:
                    assert page.locator('.labArt > div:nth-child(2)').bounding_box()['y'] >= rect['y'] + rect['height'] - 1
                if view == 2:
                    minimum = {390: 360, 768: 500}.get(width, 600)
                    assert rect['width'] >= minimum, (width, rect)
        page.set_viewport_size(dict(width=1440, height=900))
        if tool == 'Artwork':
            page.select_option('#labDepth', 'paint')
            page.click('#labCanvas')
            page.click('#labUndo')
            page.fill('#labScale', '87')
            page.click('#traceOptions summary')
            page.click('#labTrace')
            page.wait_for_selector('#labError:text("Trace ready")')
            page.click('#labRaw')
            page.click('#labUse')
            assert page.evaluate('stickers[ui.activeIdx].artScale === 87')
            page.click('[data-workspace="Lab"]')
        else:
            for control in ('phase', 'strength', 'gloss'):
                page.fill('#' + control + '28', '52')
            for control in ('tilt', 'white', 'mask'):
                page.click('#' + control + '28')
            assert page.is_disabled('#still28')
            page.click('#lblLabPath .lab-crumb-link76')
        page.wait_for_selector('.rooms63 article')
        for width in (1440, 390):
            page.set_viewport_size(dict(width=width, height=900))
            assert page.locator('#labQuickShelves76, #labRecentShelf76').count() == 0
            assert page.eval_on_selector('.rooms63', 's => s.lastElementChild.matches("article") && s.scrollWidth <= s.clientWidth + 1')
        page.set_viewport_size(dict(width=1440, height=900))
        print(tool, 'passed', flush=True)
    assert not errors, errors
    browser.close()
