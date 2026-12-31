"""Targeted regression for consolidated name lettering (no screenshots)."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
exe = os.getenv('CHROMIUM') or next((Path.home() / 'AppData/Local/ms-playwright').glob('chromium_headless_shell-*/**/chrome-headless-shell.exe'), None)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=exe, args=['--disable-background-networking'])
    for width, height in [(1920, 1080), (390, 844)]:
        page = browser.new_page(viewport={'width': width, 'height': height})
        page.context.set_offline(True)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(12000)
        page.goto((ROOT / 'index.html').as_uri())
        page.wait_for_selector('#previewMount svg')
        page.click('#createStepNav button:nth-child(2)')
        original = page.evaluate('stickers[ui.activeIdx].titleText')
        old = page.evaluate('stickers[ui.activeIdx].titleY')
        page.click('[data-seal-tool="Name lettering"]')
        page.wait_for_selector('#typoLiveSeal75 svg')
        assert page.input_value('#inpTypoTitle75') == original
        assert float(page.input_value('#typoExtra_titleY')) == old
        page.locator('.typo75-extra summary').first.click()
        page.select_option('#typoExtra_titleFill', 'gold')
        page.fill('#typoExtra_titleY', '200')
        page.check('#typoExtra_titleJitter')
        page.locator('.typo75-extra summary').nth(1).click()
        page.check('#typoExtra_showPlate')
        page.fill('#typoExtra_plateText', 'TEST SEAL')
        assert page.evaluate('stickers[ui.activeIdx].titleY') == old
        assert page.eval_on_selector('#pressLab > section', 's=>s.scrollWidth<=s.clientWidth+2')
        page.click('#btnTypoApply75')
        page.wait_for_function('!pressLab.open')
        assert page.evaluate("(()=>{const s=stickers[ui.activeIdx];return s.titleFill==='gold'&&s.titleY===200&&s.titleJitter&&s.showPlate&&s.plateText==='TEST SEAL'})()")
        assert page.evaluate('stickers[ui.activeIdx].titleText') == original
        assert not errors, errors
        print(f'{width}x{height} passed', flush=True)
        page.close()
    browser.close()
