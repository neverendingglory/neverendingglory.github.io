"""Offline round trips through the shared seal back inspector."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
exe = os.getenv('CHROMIUM') or next((Path.home() / 'AppData/Local/ms-playwright').glob('chromium_headless_shell-*/**/chrome-headless-shell.exe'), None)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=exe)
    page = browser.new_page(viewport={'width':1366,'height':768})
    page.context.set_offline(True)
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto((ROOT/'index.html').as_uri())
    page.wait_for_selector('#previewMount svg',timeout=30000)
    page.click('#createStepNav [data-step="2"]')
    def snapshot():
        return page.evaluate('[ui.mode,ui.activeIdx,historyPast.length,stickers[ui.activeIdx].uraInfoMode]')
    before = snapshot()
    page.click('[data-seal-tool="Seal back"]')
    dlg = page.locator('#sealBackStudio')
    dlg.wait_for()
    assert snapshot() == before
    mode = dlg.locator('#sUraInfoMode')
    mode.select_option('stats')
    dlg.locator('#sUraOrigin').fill('HAKU')
    dlg.locator('[data-paper=sky]').click()
    page.wait_for_selector('#reverse-proof-peel-slit')
    page.screenshot(path='qa/ui-audit/results/back1366.png')
    dlg.locator('[data-undo]').click()
    assert page.evaluate("ui.stickerBackStock !== 'sky' && stickers[ui.activeIdx].uraOrigin === 'HAKU'")
    dlg.locator('[data-redo]').click()
    dlg.locator('[data-peel]').click()
    page.wait_for_selector('#reverse-proof-peel-slit',state='detached')
    mode.select_option('rumour')
    dlg.locator('#sUraRumours').fill('A silver tail')
    dlg.locator('#sUraFieldNote').fill('Moonlight')
    page.set_viewport_size({'width':1920,'height':1080})
    page.wait_for_function("document.querySelector('.reverse-proof').textContent.includes('Moonlight')")
    page.screenshot(path='qa/ui-audit/results/back1920.png')
    page.keyboard.press('Escape')
    assert page.is_visible('#createAppearance [data-ura-stock=sky]')
    assert snapshot()[:2] == before[:2]
    page.click('#workspaceTabs [data-workspace=Lab]')
    page.click('#pressLab [data-tool="Seal back"]:visible')
    assert dlg.locator('#sUraRumours').input_value() == 'A silver tail'
    dlg.locator('#btnResetUraBack').click()
    assert mode.input_value() == ''
    dlg.locator('[data-undo]').click()
    assert mode.input_value() == 'rumour'
    dlg.locator('[data-done]').click()
    assert page.is_visible('#pressLab .is-home63')
    assert page.locator('#uraBackPopover #reverseFields').count() == 1
    assert not errors, errors
    browser.close()
