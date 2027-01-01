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
            assert tabs and proof and abs(tabs['y']-proof['y']) < 6 and page.is_visible('#headerModeStrip #headerViewModes')
            assert tabs['x']+tabs['width'] <= proof['x']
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
        def catalogue(row, source, size=6):
            assert not page.is_visible(source)
            tiles = page.locator(row + ' button[aria-pressed]:visible')
            # Shuffle may select the shorter final page.
            expected = page.locator(source).evaluate(
                '(el,n) => Math.min(n, el.options.length - n*Math.floor(Math.max(0,el.selectedIndex)/n))', size)
            assert tiles.count() == expected, (row,tiles.count(),expected)
            if width != 2560: return
            options = page.locator(source+' option').all_text_contents()
            seen = []
            original = page.input_value(source)
            for _ in range((len(options)+size-1)//size):
                seen.extend(tiles.evaluate_all('els=>els.map(e=>e.title)'))
                page.locator(row+' button:last-child').press('Enter')
            assert sorted(seen) == sorted(options) and page.input_value(source)==original
        catalogue('#foilSamples97','#selCreateFoil')
        page.locator('#createBrightness').press('ArrowRight')
        assert page.evaluate("stickers[ui.activeIdx].foilLift38 === +document.querySelector('#createBrightness').value")
        page.click('#createStepNav [data-step="3"]')
        catalogue('#borderSamples99','#selCreateBorder99',9)
        assert page.locator('.createInks span:visible').all_text_contents()==['Trim','Accent']
        page.click('#createBorder #borderSamples99 button[aria-pressed=false]')
        assert page.is_visible('#createBorder .seal-adjust #create-sBorderW')
        page.click('#borderSubjects button:last-child')
        catalogue('#cornerSamples','#sCornerStyle',9)
        page.click('#createBorder #cornerSamples button[aria-pressed=false]')
        assert page.input_value('#sCornerStyle') == page.evaluate('stickers[ui.activeIdx].cornerStyle')
        assert page.is_visible('#createBorder .cornerHeader [data-seal-tool]')
        # Reproduce the space available in the scaled desktop screenshot without
        # changing the desktop viewport. Check the scroll owner and the last slider.
        compact = page.add_style_tag(content='''
            #studioSidebar {width:376px!important;flex-basis:376px!important;
                            max-width:376px!important;height:560px!important;max-height:560px!important}
        ''')
        for selector in (left, '#compactToolsBar'):
            assert page.locator(selector).evaluate('e=>e.scrollHeight<=e.clientHeight+1 && e.scrollWidth<=e.clientWidth+1')
        assert page.locator('#create-sCornerScale').evaluate('''e=>{
            const r=e.getBoundingClientRect(), panel=e.closest('#studioSidebar').getBoundingClientRect();
            return r.height>0 && r.bottom<=panel.bottom && r.right<=panel.right;
        }''')
        assert page.locator('#createBorder .cornerHeader').bounding_box()['height'] < 45
        compact.evaluate('style=>style.remove()')
        page.click('#borderSubjects button:first-child')
        assert not page.locator('.trimPalettes').count()
        def set_ink(index, value):
            page.locator('.createInks .wheelSwatch:visible').nth(index).click()
            page.fill('.createInks + .borderWheel .inkTools input',value)
            page.press('.createInks + .borderWheel .inkTools input','Enter')
        assert not page.is_checked('#syncLettering')
        original_title = page.evaluate('sealTitleInks(stickers[ui.activeIdx])')
        corner_svg = 'buildStickerCornerSVG(stickers[ui.activeIdx],8,106,1,3)'
        original_corner = page.evaluate(corner_svg)
        ring = page.locator('.createInks + .borderWheel .inkRings path[data-layer="0"]')
        assert ring.count() == 24
        if width == 1920:
            before_drag = page.input_value('.createInks + .borderWheel .inkTools input')
            def move_to_ink(index):
                rect = ring.nth(index).bounding_box()
                page.mouse.move(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
            move_to_ink(0)
            page.mouse.down()
            move_to_ink(2)
            page.wait_for_timeout(550)  # Hold past the normal input history debounce.
            move_to_ink(6)
            page.mouse.up()
            assert page.input_value('.createInks + .borderWheel .inkTools input') != before_drag
            page.click('#btnMainUndo')
            assert page.input_value('.createInks + .borderWheel .inkTools input') == before_drag
        ring.nth(4).click()
        assert page.input_value('.createInks + .borderWheel .inkTools input') == '#EAC568'
        assert 'Kariyasu' in page.inner_text('.createInks + .borderWheel .inkName')
        read_ring = "paths => paths.map(p => p.getAttribute('fill'))"
        soft = ring.evaluate_all(read_ring)
        page.locator('.createInks + .borderWheel .inkTones button').nth(3).click()
        assert all(a != b for a,b in zip(soft,ring.evaluate_all(read_ring)))
        assert page.input_value('.createInks + .borderWheel .inkTools input') == '#AA831C'
        set_ink(1,'#193d61')
        assert page.evaluate(corner_svg) == original_corner
        page.click('#borderSubjects button:last-child')
        assert not page.is_visible('#syncLettering')
        set_ink(0,'#841933')
        assert page.evaluate("stickers[ui.activeIdx].cornerInk === '#841933'")
        page.locator('.createInks + .borderWheel .inkGreys button').nth(1).click()
        assert page.evaluate("stickers[ui.activeIdx].cornerInlayCol === '#505459' && stickers[ui.activeIdx].gold === '#aa831c'")
        page.locator('.createInks + .borderWheel .inkRings path[data-layer="1"]').nth(4).click()
        assert page.evaluate("stickers[ui.activeIdx].cornerInlayCol !== '#505459'")
        set_ink(1,'#10263e')
        assert page.evaluate("stickers[ui.activeIdx].cornerInlayCol === '#10263e'")
        page.click('#borderSubjects button:first-child')
        set_ink(0,'#f6ebcc')
        assert page.evaluate("stickers[ui.activeIdx].cornerInk === '#841933'")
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
            if i == 1:
                assert tools is None and page.is_visible('#foilSubjects')
            else:
                assert tools and sidebar and tools['x'] >= sidebar['x']
                assert tools['x'] + tools['width'] <= sidebar['x'] + sidebar['width'] + 1
            assert page.is_visible('#colourSubjects') == (i==3)
            assert page.is_visible('#appearanceTitle') == (i in (2,4))
            if i==1:
                assert page.locator('#createBrightness').bounding_box()['y'] > page.locator('#foilSamples97').bounding_box()['y']
                assert page.locator('#createSound .soundChoices svg').count() == 23
                assert page.locator('#createEffects .effectGrid use').count() == 20
                page.click('#createEffects [data-effect=speedlines]')
                assert page.locator('#createEffects .effectGrid button:visible').count() == 9
                page.click('#createEffects .effectPager button:last-child')
                page.click('#foilSubjects button:last-child')
                assert page.locator('#createSound .soundChoices button:visible').count() == 6
                page.click('#createSound .soundChoices button:nth-child(3)')
                callout = page.locator('#previewMount [data-comic-sound]').first
                def placement():
                    return page.evaluate('''() => {
                        const s = stickers[ui.activeIdx];
                        return [s.artX,s.artY,s.comicSoundX,s.comicSoundY];
                    }''')
                page.click('#foilSubjects button:first-child')
                assert page.locator('#createEffects .effectGrid button:visible').count() == 9
                page.click('#createEffects .effectPager button:last-child')
                assert page.locator('#createEffects .effectGrid button:visible').count() == 3
                assert page.locator('#createEffects [data-effect=speedlines]').get_attribute('aria-pressed') == 'true'
                callout.click()
                assert page.is_visible('#createSound')
                assert not callout.locator('polygon').count()
                page.locator('#createSound .soundAngle input').press('ArrowRight')
                assert 'rotate(1 ' in callout.get_attribute('transform')
                original_position = placement()
                rect = callout.bounding_box()
                x, y = rect['x']+rect['width']/2, rect['y']+rect['height']/2
                page.mouse.move(x,y)
                page.mouse.down()
                page.mouse.move(x+175,y-60,steps=5)
                page.mouse.up()
                moved = placement()
                assert moved[:2] == original_position[:2] and moved[2] > 149 and moved[3] < 555
                page.click('#btnMainUndo')
                assert placement() == original_position
                page.click('#btnMainRedo')
                assert placement() == moved
                page.click('#createSound .soundChoices button:nth-child(4)')
                assert placement() == moved
                page.click('#createSound .soundPosition button:last-of-type')
                assert placement()[2:] == [851,555]
                page.click('#createSound .soundChoices button:first-child')
                assert not callout.count()
            if i==3:
                page.wait_for_selector('[data-variation=kohaku]:enabled')
                assert page.locator('#creatureColours button:visible').evaluate_all(
                    'cards => cards.length === 5 && new Set(cards.map(c=>c.offsetTop)).size === 3')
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
                page.wait_for_selector('#btnCreateAutoMatch:enabled')
                assert not page.locator('#createArtPalettes').count()
                page.click('.customCreatureSwatches .wheelSwatch')
                assert not page.is_visible('#createCustomCreatureInks .inkGreys')
                assert page.locator(right).evaluate('el=>el.scrollHeight <= el.clientHeight+1')
                page.locator('#createCustomCreatureInks .inkRings path').nth(6).click()
                page.wait_for_function("stickers[ui.activeIdx].artCustomInks?.[0] === '#efb14b'")
                page.click('.inkDone')
                assert not page.is_visible('#createCustomCreatureInks .borderWheel')
            if i==4:
                stats = page.locator('#simpleGuide section:last-of-type input[role=switch]')
                for section in page.locator('#simpleGuide section').all():
                    toggle = section.locator('input[role=switch]')
                    toggle.uncheck()
                    assert section.locator('.regenerateSection').is_disabled()
                    assert not section.locator('textarea:visible,input:not([role=switch]):visible').count()
                    toggle.check()
                    assert section.locator('.regenerateSection').is_enabled()
                    assert section.locator('textarea:visible,input:not([role=switch]):visible').count()
                stats.check()
                page.locator('#simpleGuide input[aria-label="Show Rumour"]').uncheck()
                assert not page.locator('#simpleGuide textarea').nth(1).is_visible()
                note = 'First recorded near a glasshouse. Known ability: self-repair. Weakness: power cuts. It avoids crowds.'
                page.locator('#simpleGuide textarea').first.fill(note)
                page.wait_for_function("""note => [...document.querySelectorAll('#previewMount svg text')]
                    .map(e=>e.textContent.trim()).join(' ').includes(note)""",arg=note,timeout=5000)
                assert page.is_visible('#simpleGuide input[aria-label=PWR]')
                assert page.get_attribute('#btnTogglePeelSlit','aria-pressed') == 'false'
                assert page.locator('#simpleGuide .regenerateSection').count() == 3
                page.locator('#simpleGuide input[aria-label="Show Rumour"]').check()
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
        assert not page.is_visible('#workspaceTabs [data-workspace=Lab]')
        page.click('#btnHeaderMenu')
        page.click('#btnMenuDesignLab')
        assert not page.is_visible('#pressLab > header')
        assert page.is_visible('#pressLab .is-home63')
        page.click('#workspaceTabs [data-workspace=Create]')
        panels(True,True)
        assert not errors, errors
        print(width,'passed',flush=True)
        page.close()
    browser.close()
