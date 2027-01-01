"""Targeted regression for consolidated name lettering (no screenshots)."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
exe = os.getenv('CHROMIUM') or next((Path.home() / 'AppData/Local/ms-playwright').glob('chromium_headless_shell-*/**/chrome-headless-shell.exe'), None)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=exe, args=['--disable-background-networking'])
    for width, height in [(2560, 1600), (1920, 1080)]:
        page = browser.new_page(viewport={'width': width, 'height': height})
        page.context.set_offline(True)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(12000)
        page.goto((ROOT / 'index.html').as_uri())
        page.wait_for_selector('#previewMount svg')
        page.click('#createStepNav [data-step="1"]')
        page.click('#colourSubjects button:last-child')
        original = page.evaluate('stickers[ui.activeIdx].titleText')
        old = page.evaluate('stickers[ui.activeIdx].titleY')
        page.click('[data-seal-tool="Name lettering"]')
        page.wait_for_selector('#typoLiveSeal75 svg')
        assert page.input_value('#inpTypoTitle75') == original
        assert float(page.input_value('#typoExtra_titleY')) == old
        assert not page.is_visible('#typoCompareDock38')
        page.fill('#jp29', '虎')
        page.select_option('#mode29', 'ja')
        page.fill('#reading29', 'とら')
        page.click('#letterCompare')
        assert page.is_visible('#typoCompareDock38')
        page.click('#letterCompare')
        page.select_option('#mode29', 'latin')
        page.click('[aria-controls="letterInks"]')
        page.select_option('#typoExtra_titleFill', 'gold')
        page.check('#typoExtra_titleJitter')
        page.click('[aria-controls="letterLayout"]')
        page.fill('#typoExtra_titleY', '200')
        page.click('[aria-controls="letterDetails"]')
        page.click('#letterDetails summary')
        page.check('#typoExtra_showPlate')
        page.fill('#typoExtra_plateText', 'TEST SEAL')
        assert page.evaluate('stickers[ui.activeIdx].titleY') == old
        assert page.eval_on_selector('#pressLab > section', 's=>s.scrollWidth<=s.clientWidth+2')
        page.click('#btnTypoApply75')
        page.wait_for_function('!pressLab.open')
        assert page.evaluate("(()=>{const s=stickers[ui.activeIdx];return s.titleFill==='gold'&&s.titleY===200&&s.titleJitter&&s.showPlate&&s.plateText==='TEST SEAL'})()")
        assert page.evaluate('stickers[ui.activeIdx].titleText') == original
        assert page.evaluate("stickers[ui.activeIdx].jpName29 === '虎' && stickers[ui.activeIdx].reading29 === 'とら'")
        assert not errors, errors
        print(f'{width}x{height} passed', flush=True)
        page.close()
    browser.close()
