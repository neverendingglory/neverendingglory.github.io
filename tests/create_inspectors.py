"""Check desktop Create inspectors and proof fitting offline."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
exe = os.getenv('CHROMIUM') or next((Path.home() / 'AppData/Local/ms-playwright').glob('chromium_headless_shell-*/**/chrome-headless-shell.exe'), None)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=exe, args=['--disable-background-networking'])
    for width, height in [(2560,1600),(1920,1080)]:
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
            for selector, visible in [(left,a),(right,b)]:
                page.locator(selector).wait_for(state='visible' if visible else 'hidden', timeout=5000)
            assert not page.is_visible('#btnToggleSidebar') and not page.is_visible('#toggleAppearance')
            tabs = page.locator('#headerModeStrip > #createStepNav').bounding_box()
            proof = page.locator(front).bounding_box()
            assert tabs and proof and tabs['y'] < proof['y'] and page.is_visible('#stageStatusRail #headerViewModes')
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
        assert page.locator('#createStepNav button').all_text_contents() == ['Creature','Foil','Border','Seal Back']
        assert page.evaluate("document.body.dataset.createStep === 'creature'")
        assert page.is_visible('#previewMount .art-h-rot')
        page.focus('#simpleTitle20')
        assert page.is_visible('#nameColours')
        page.click('#shapeOptions button[title*="Circle"]')
        page.click('#createStepNav [data-step="3"]')
        assert not page.is_visible('#cornerSamples') and not page.is_visible('#create-sCornerScale')
        page.click('#createStepNav [data-step="1"]')
        page.click('#shapeOptions button[title*="Square"]')
        page.click('#colourSubjects button:first-child')
        page.click('#createStepNav [data-step="0"]')
        assert not page.is_visible('#previewMount .art-h-rot')
        assert page.is_checked('#lockCreature')
        protected = """() => {
            const s=stickers[ui.activeIdx];
            return [s.artEditedAssetId,s.titleText,s.titleFont,sealTitleInks(s),s.borderStyle,s.accent];
        }"""
        initial = page.evaluate(protected)
        page.click('#featuredLooksGrid button:nth-child(2)')
        page.click('#btnShuffleStyle')
        assert page.evaluate(protected) == initial
        def catalogue(row, source):
            assert not page.is_visible(source)
            tiles = page.locator(row + ' button[aria-pressed]:visible')
            assert tiles.count() == 6
            if width != 2560: return
            options = page.locator(source+' option').all_text_contents()
            seen = []
            original = page.input_value(source)
            for _ in range((len(options)+5)//6):
                seen.extend(tiles.evaluate_all('els=>els.map(e=>e.title)'))
                page.locator(row+' button:last-child').press('Enter')
            assert sorted(seen) == sorted(options) and page.input_value(source)==original
        catalogue('#foilSamples97','#selCreateFoil')
        page.locator('#createBrightness').press('ArrowRight')
        assert page.evaluate("stickers[ui.activeIdx].foilLift38 === +document.querySelector('#createBrightness').value")
        page.click('#createStepNav [data-step="3"]')
        catalogue('#borderSamples99','#selCreateBorder99')
        catalogue('#cornerSamples','#sCornerStyle')
        assert page.locator('.createInks span').all_text_contents()==['Trim','Corner fill','Accent']
        page.click('#createBorder #borderSamples99 button[aria-pressed=false]')
        page.click('#createBorder #cornerSamples button[aria-pressed=false]')
        assert page.input_value('#sCornerStyle') == page.evaluate('stickers[ui.activeIdx].cornerStyle')
        assert not page.locator('.trimPalettes').count()
        def set_ink(index, value):
            page.locator('.wheelSwatch').nth(index).click()
            page.fill('.inkTools input',value)
            page.press('.inkTools input','Enter')
        assert not page.is_checked('#syncLettering')
        original_title = page.evaluate('sealTitleInks(stickers[ui.activeIdx])')
        set_ink(2,'#193d61')
        set_ink(1,'#10263e')
        assert page.evaluate("stickers[ui.activeIdx].cornerInlayCol === '#10263e'")
        set_ink(0,'#f6ebcc')
        assert page.evaluate('sealTitleInks(stickers[ui.activeIdx])') == original_title
        assert page.evaluate("stickers[ui.activeIdx].accent === '#193d61'")
        set_ink(0,'884422')
        assert page.evaluate("stickers[ui.activeIdx].gold === '#884422'")
        page.click('#btnMainUndo')
        page.wait_for_function("stickers[ui.activeIdx].gold === '#f6ebcc'", timeout=5000)
        page.locator('#create-sBorderW').press('ArrowRight')
        assert page.input_value('#create-sBorderW') == page.input_value('#sBorderW')
        assert page.input_value('#selCreateBorder99') == page.evaluate('stickers[ui.activeIdx].borderStyle')
        page.click(pair)
        panels(True,True)
        fits()
        page.click(front)
        panels(True,True)
        page.click(pair)
        page.click('#createStepNav [data-step="3"]')
        panels(True,True)
        assert page.evaluate("ui.mode === 'kit'")
        page.click(front)
        for i in (1,2,3,4):
            page.click('#createStepNav button:nth-child('+str([2,3,1,4][i-1])+')')
            tools = page.locator('#createAppearance > #createInspectorTools').bounding_box()
            sidebar = page.locator(right).bounding_box()
            assert tools and sidebar and tools['x'] >= sidebar['x']
            assert tools['x'] + tools['width'] <= sidebar['x'] + sidebar['width'] + 1
            assert page.is_visible('#colourSubjects') == (i==3)
            assert page.is_visible('#appearanceTitle') == (i!=3)
            if i==1:
                page.click('#createEffects [data-effect=speedlines]')
            if i==3:
                page.wait_for_selector('[data-variation=kohaku]:enabled')
                assert page.evaluate('''new Set([...document.querySelectorAll('#creatureColours img')]
                    .map(image => image.src)).size === 5''')
                if width == 1920:
                    capture = '''() => {
                        const s=stickers[ui.activeIdx];
                        return [s.artRawAssetId,s.artEditedAssetId,s.artScale,s.artX,s.artY,s.artRot,
                                s.gold,s.accent,s.col1,s.col2,s.holoStyle,s.borderStyle,s.titleText];
                    }'''
                    original = page.evaluate(capture)
                    for key in ['aizome','kusa','shu','kohaku','none']:
                        selector = '[data-variation='+key+']'
                        page.click(selector)
                        page.wait_for_selector(selector+'[aria-pressed=true]')
                        assert page.evaluate(capture) == original
                        assert page.input_value('#sArtVinylFilter') == key
                    page.click('#btnMainUndo')
                    page.wait_for_selector('[data-variation=kohaku][aria-pressed=true]')
                    page.click('#btnMainRedo')
                    page.wait_for_selector('[data-variation=none][aria-pressed=true]')
                page.click('#colourSubjects button:last-child')
                assert page.is_visible('#nameColours [data-seal-tool="Name lettering"]')
                page.fill('#simpleTitle20','ONI')
                assert page.locator('#nameColours svg text:last-child').all_text_contents() == ['ONI']*10
                before = page.evaluate('''() => {
                    const s=stickers[ui.activeIdx];
                    return [s.col1,s.col2,s.gold,s.accent,s.holoStyle,s.artCleanAssetId];
                }''')
                page.click('#nameColours [data-finish=gradient]')
                for field,ink in [('titleInk1','#aa2233'),('titleInk2','#ffaa33'),('titleTrimInk','#11aacc')]:
                    page.fill('#create-'+field,ink)
                    assert page.evaluate('stickers[ui.activeIdx].'+field) == ink
                assert page.locator('#previewMount linearGradient[id$=titleGrad] stop').first.get_attribute('stop-color')=='#aa2233'
                page.locator('#previewMount [stroke="#11aacc"]').first.wait_for(state="attached", timeout=5000)
                assert page.locator(right).evaluate('el=>el.scrollHeight <= el.clientHeight+1')
                page.click('#matchCreatureInks')
                page.wait_for_function("stickers[ui.activeIdx].titleInk1 !== '#aa2233'")
                page.click('#btnMainUndo')
                page.wait_for_function("stickers[ui.activeIdx].titleInk1 === '#aa2233'")
                page.click('#resetNameInks')
                assert page.evaluate('''() => {
                    const s=stickers[ui.activeIdx];
                    return [s.col1,s.col2,s.gold,s.accent,s.holoStyle,s.artCleanAssetId];
                }''') == before
                assert page.input_value('#create-titleInk1') == before[0]
                page.click('#colourSubjects button:first-child')
                page.click('#btnCreateAutoMatch')
                page.wait_for_selector('#createArtPalettes .art-pal-chip')
            if i==4:
                stats = page.locator('#simpleGuide section:last-of-type input[role=switch]')
                stats.check()
                page.locator('#simpleGuide input[aria-label="Show Rumours"]').uncheck()
                assert not page.locator('#simpleGuide textarea').nth(1).is_visible()
                note = 'First recorded near a glasshouse. Known ability: self-repair. Weakness: power cuts. It avoids crowds.'
                page.locator('#simpleGuide textarea').first.fill(note)
                page.wait_for_function("""note => [...document.querySelectorAll('#previewMount svg text')]
                    .map(e=>e.textContent.trim()).join(' ').includes(note)""",arg=note,timeout=5000)
                assert page.is_visible('#simpleGuide input[aria-label=PWR]')
                assert page.get_attribute('#btnTogglePeelSlit','aria-pressed') == 'false'
                assert page.locator('#simpleGuide .regenerateSection').count() == 3
                read_sections = '''() => [...document.querySelectorAll('#simpleGuide section')].map(
                    section => [...section.querySelectorAll('textarea,input:not([role=switch])')].map(e => e.value)
                )'''
                for idx, key in enumerate(('lore','rumour','stats')):
                    prior = page.evaluate(read_sections)
                    page.click('#simpleGuide [data-section='+key+']')
                    updated = page.evaluate(read_sections)
                    assert [j for j in range(3) if prior[j] != updated[j]] == [idx], key
            for panel in ('#compactToolsBar',left,right):
                overflow = page.locator(panel).evaluate('el => el.scrollHeight - el.clientHeight')
                assert overflow <= 1, (width,height,i,panel,overflow)
            assert not page.is_visible('#createPager62 button')
            if i==3:
                # Compact Creature hides the precision drawer. Exercise its shared
                # scale binding directly when the keyboard route is unavailable.
                scale = page.locator('#create-sArtScale')
                summary = page.locator('#createAppearance [data-create-panel="1"] .seal-adjust summary')
                old_scale = scale.input_value()
                if summary.is_visible():
                    summary.click()
                    scale.press('ArrowRight')
                else:
                    scale.evaluate('''el => {
                        el.value === el.max ? el.stepDown() : el.stepUp();
                        el.dispatchEvent(new Event('input', {bubbles:true}));
                    }''')
                assert scale.input_value() != old_scale
                assert page.input_value('#create-sArtScale') == page.input_value('#sArtScale')
        slit = page.locator('#createAppearance #btnTogglePeelSlit')
        old = slit.get_attribute('aria-pressed')
        slit.click()
        assert slit.get_attribute('aria-pressed') != old
        slit.click()
        assert slit.get_attribute('aria-pressed') == old
        page.click('#createAppearance [data-ura-stock=sky]')
        assert page.evaluate("ui.stickerBackStock === 'sky'")
        page.click('#workspaceTabs [data-workspace=Finish]')
        assert page.is_visible('#createPairZip') and not page.locator(right).count()
        assert page.locator('#stickerBackBar .ura-stock-pill').count()==4
        page.click('#workspaceTabs [data-workspace=Create]')
        panels(True,True)
        assert page.get_attribute('#createAppearance [data-ura-stock=sky]','aria-pressed')=='true'
        page.click('#workspaceTabs [data-workspace=Lab]')
        assert not page.is_visible('#pressLab > header')
        assert page.is_visible('#pressLab .is-home63')
        page.click('#workspaceTabs [data-workspace=Create]')
        panels(True,True)
        assert not errors, errors
        print(width,'passed',flush=True)
        page.close()
    browser.close()
