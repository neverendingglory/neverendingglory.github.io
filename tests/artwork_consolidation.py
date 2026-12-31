"""Check Artwork drafts from Create and Design Lab offline."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
exe = os.getenv('CHROMIUM') or next((Path.home() / 'AppData/Local/ms-playwright').glob('chromium_headless_shell-*/**/chrome-headless-shell.exe'), None)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=exe, args=['--disable-background-networking'])
    for width, height in [(1920,1080),(390,844)]:
        page = browser.new_page(viewport={'width':width,'height':height})
        page.context.set_offline(True)
        errors = []
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.set_default_timeout(12000)
        page.goto((ROOT/'index.html').as_uri())
        page.wait_for_selector('#previewMount svg')
        page.on('pageerror',lambda e:print(e,flush=True))
        page.click('#createStepNav button[data-step="1"]')
        page.click('.seal-adjust:visible summary')
        page.click('[data-seal-tool="Artwork placement"]')
        page.wait_for_selector('#labCanvas svg')
        assert page.eval_on_selector('#pressLab > section','e=>e.scrollWidth<=e.clientWidth+2')
        old = page.evaluate('stickers[ui.activeIdx].artX')
        page.click('#labPlacement summary')
        page.uncheck('#labAvoid')
        page.click('#labScaleSteps [data-step="5"]')
        page.fill('#labArtX','13')
        page.click('#labFlip')
        assert page.evaluate('stickers[ui.activeIdx].artX') == old
        page.click('#labClose')
        page.click('[data-workspace=Lab]')
        page.click('.rooms63 .room-tools-list76 [data-tool="Artwork"]')
        assert page.input_value('#labArtX')=='13'
        page.click('#labTouchup')
        page.wait_for_selector('#artEditorModal[open]')
        page.click('#btnCloseArtEditor')
        page.click('#labOutline summary')
        page.click('#labWhiteOutline')
        page.wait_for_function("document.querySelector('#labArtOutW').value==='12'")
        page.click('#labGrade summary')
        page.select_option('#labArtVinylFilter','manga')
        page.wait_for_function("!document.querySelector('.art-workspace').inert")
        page.click('#labUse')
        page.wait_for_function('!pressLab.open')
        assert page.evaluate("()=>{const s=stickers[ui.activeIdx];return s.artX===13 && s.artOutlineW===12 && s.artVinylFilter==='manga'}")
        page.evaluate('performUndo()')
        assert page.evaluate('stickers[ui.activeIdx].artX') == old
        assert not errors,errors
        print(width,'passed',flush=True)
        page.close()
    browser.close()
