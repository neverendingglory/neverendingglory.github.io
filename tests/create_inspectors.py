"""Check desktop Create inspectors and proof fitting offline."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
exe = os.getenv('CHROMIUM') or next((Path.home() / 'AppData/Local/ms-playwright').glob('chromium_headless_shell-*/**/chrome-headless-shell.exe'), None)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=exe, args=['--disable-background-networking'])
    for width, height in [(1200,570),(1280,610),(1366,768),(1920,1080)]:
        page = browser.new_page(viewport={'width':width,'height':height})
        page.context.set_offline(True)
        errors = []
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.set_default_timeout(30000)
        page.goto((ROOT/'index.html').as_uri())
        page.wait_for_selector('#previewMount svg')
        page.on('pageerror',lambda e:print(e,flush=True))

        left, right = '#studioSidebar', '#createAppearance'
        front = '#headerViewModes [data-mode=sticker]'
        pair = '#headerViewModes [data-mode=kit]'
        def panels(a,b):
            assert page.is_visible(left) == a and page.is_visible(right) == b
            for button,expanded in [('#btnToggleSidebar',a),('#toggleAppearance',b)]:
                assert page.get_attribute(button,'aria-expanded') == str(expanded).lower()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        def fits():
            page.wait_for_function('''() => {
              const stage = document.querySelector('#stageScroll').getBoundingClientRect();
              const seals = [...document.querySelectorAll('#previewMount [data-product-kind]')].map(el=>el.querySelector('svg'));
              return seals.length === 2 && seals.every(s => {
                const r = s.getBoundingClientRect();
                return r.width > 300 && r.x >= stage.x && r.right <= stage.right+1 && r.bottom <= stage.bottom+1 && r.y >= stage.y;
              });
            }''',timeout=5000)
        panels(True,True)
        assert page.locator('#createStepNav button').all_text_contents() == ['Foil','Border','Creature','Seal Back']
        page.locator('#createBrightness').press('ArrowRight')
        assert page.evaluate("stickers[ui.activeIdx].foilLift38 === +document.querySelector('#createBrightness').value")
        page.click('#createPager62 button')
        page.click('#createBorder #borderSamples99 button[aria-pressed=false]')
        page.click('#createBorder #cornerSamples button[aria-pressed=false]')
        assert page.input_value('#sCornerStyle') == page.evaluate('stickers[ui.activeIdx].cornerStyle')
        page.click('.trimPalettes button:nth-child(2)')
        assert page.evaluate("stickers[ui.activeIdx].accent === '#193d61'")
        page.locator('#create-sGold').fill('#884422')
        assert page.evaluate("stickers[ui.activeIdx].gold === '#884422'")
        page.click('#btnMainUndo')
        page.wait_for_function("stickers[ui.activeIdx].gold === '#f6ebcc'", timeout=5000)
        page.locator('#create-sBorderW').press('ArrowRight')
        assert page.input_value('#create-sBorderW') == page.input_value('#sBorderW')
        assert page.input_value('#selCreateBorder99') == page.evaluate('stickers[ui.activeIdx].borderStyle')
        page.click('#toggleAppearance')
        panels(True,False)
        page.click(pair)
        panels(False,False)
        fits()
        page.click('#toggleAppearance')
        panels(False,True)
        page.click(front)
        panels(True,False)
        page.click('#toggleAppearance')
        page.click('#btnToggleSidebar')
        panels(False,True)
        page.click('#btnToggleSidebar')
        for i in (1,2,3,4):
            page.click('#createStepNav button:nth-child('+str(i)+')')
            if i==1:
                page.click('#createEffects [data-effect=speedlines]')
            if i==3:
                page.click('#btnCreateAutoMatch')
                page.wait_for_selector('#createArtPalettes .art-pal-chip')
            if i==4:
                page.click('#simpleGuide [data-layout=stats]')
            for panel in ('#compactToolsBar',left,right):
                overflow = page.locator(panel).evaluate('el => el.scrollHeight - el.clientHeight')
                assert overflow <= 1, (width,height,i,panel,overflow)
            r = page.locator('#createPager62 button').bounding_box()
            assert r['y']+r['height'] <= height
            if i==3:
                page.locator('#create-sArtScale').press('ArrowRight')
                assert page.input_value('#create-sArtScale') == page.input_value('#sArtScale')
        page.click('#createAppearance [data-ura-stock=sky]')
        assert page.evaluate("ui.stickerBackStock === 'sky'")
        page.click('#createPager62 button')
        assert page.is_visible('#createPairZip') and not page.locator(right).count()
        assert page.locator('#stickerBackBar .ura-stock-pill').count()==4
        page.click('#workspaceTabs [data-workspace=Create]')
        panels(True,True)
        assert page.get_attribute('#createAppearance [data-ura-stock=sky]','aria-pressed')=='true'
        assert not errors, errors
        print(width,'passed',flush=True)
        page.close()
    browser.close()
