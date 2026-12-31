"""Check Finish navigation, proof and downloads offline."""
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
        page.set_default_timeout(30000)
        page.goto((ROOT/'index.html').as_uri())
        page.wait_for_selector('#previewMount svg')
        page.on('pageerror',lambda e:print(e,flush=True))
        finish = '#workspaceTabs [data-workspace=Finish]'
        assert page.locator('#createStepNav button').count() == (4 if width >= 1200 else 3)
        page.click('#createStepNav button[data-step="2"]')
        page.click('#createPager62 button')
        page.wait_for_selector('#createPairZip')
        assert page.get_attribute(finish,'aria-pressed') == 'true'
        assert page.evaluate("pairedSealView()")
        assert page.locator('#previewMount [data-product-kind=sticker-back] svg').count()
        assert page.locator('#createStepNav').count() == 0
        assert page.is_hidden('[data-workspace=Production]')
        page.select_option('#createSealSize','52')
        assert page.input_value('#selStickerMm') == '52'
        if width == 1920:
            for button, suffix in [('btnDownloadSticker','sticker'),('createBackPng','back'),('btnCreateTransparent','transparent')]:
                with page.expect_download() as download:
                    page.click('#'+button)
                assert download.value.suggested_filename.endswith('_'+suffix+'.png')
                with download.value.path().open('rb') as png:
                    assert png.read(24)[16:24] == (2048).to_bytes(4,'big')*2
        page.click('#finishAdvanced')
        page.click('#wizClose94')
        page.click('#createRefine')
        page.click('#labClose')
        page.wait_for_selector('#createPairZip')
        page.click('#workspaceTabs [data-workspace=Create]')
        assert page.get_attribute('#createStepNav button[data-step="2"]','aria-current') == 'step'
        page.click('#workspaceTabs [data-workspace=Lab]')
        page.click(finish)
        page.wait_for_selector('#createPairZip')
        assert page.input_value('#createSealSize') == '52'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        assert not errors,errors
        print(width,'passed',flush=True)
        page.close()
    browser.close()
