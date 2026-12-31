"""Focused v43.17 regression for linked and independent corners, no screenshots."""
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
        original = page.evaluate('stickers[ui.activeIdx].cornerStyle')
        assert page.evaluate('stickers[ui.activeIdx].cornerOverrides') is None
        page.click('[data-seal-tool="Corners & seals"]')
        page.wait_for_selector('#cornerDraftSamples svg')
        assert page.input_value('#cornerDraftStyle') == original
        page.click('#cornerDraftSamples button:last-child')
        assert page.input_value('#cornerDraftStyle') == original
        assert page.eval_on_selector('#pressLab > section','e=>e.scrollWidth<=e.clientWidth+2')
        page.select_option('#cornerTarget','0')
        page.select_option('#cornerDraftStyle','raimon')
        page.select_option('#cornerTarget','1')
        page.select_option('#cornerDraftStyle','kikko')
        assert page.evaluate('stickers[ui.activeIdx].cornerOverrides') is None
        assert page.locator('#labPreviewBox [id$="cornerMotif0"]').count() == 1
        assert page.locator('#labPreviewBox [id$="cornerMotif1"]').count() == 1
        page.click('#cornerTrimOptions summary')
        page.fill('#cornerDraft_cornerScale','1.2')
        page.click('#cornerDraftApply')
        page.wait_for_function('!pressLab.open')
        assert page.evaluate('stickers[ui.activeIdx].cornerOverrides') == ['raimon','kikko',None,None]
        assert page.evaluate('stickers[ui.activeIdx].cornerScale') == 1.2
        assert page.evaluate('stickers[ui.activeIdx].cornerStyle') == original
        assert page.evaluate('makeSticker(JSON.parse(JSON.stringify(stickers[ui.activeIdx]))).cornerOverrides') == ['raimon','kikko',None,None]
        page.click('[data-workspace="Lab"]')
        page.click('.rooms63 .room-tools-list76 [data-tool="Borders"]')
        page.click('#openBorderCorners')
        page.wait_for_selector('#cornerDraftSamples svg')
        page.click('#cornerLinkAll')
        page.click('#cornerDraftCancel')
        page.wait_for_function('!pressLab.open')
        assert page.evaluate('stickers[ui.activeIdx].cornerOverrides') == ['raimon','kikko',None,None]
        assert not errors,errors
        print(f'{width}x{height} passed',flush=True)
        page.close()
    browser.close()
