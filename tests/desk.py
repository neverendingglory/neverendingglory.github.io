"""Check the editor chrome and the links to the existing editing controls."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html','dist/index.html','prism_seal_studio_bundled.html']:
        if not (root/entry).exists():continue
        p=b.new_page(viewport={'width':1440,'height':900})
        p.context.set_offline(True)
        p.set_default_timeout(10000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(e.stack))
        p.goto((root/entry).as_uri())
        C=p.click
        p.wait_for_selector('#inpStudioBrand')
        for width in [1024,1280,1440]:
            p.set_viewport_size(dict(width=width,height=820))
            p.wait_for_timeout(220)
            assert p.evaluate("document.body.scrollWidth<=innerWidth")
        C('#btnFocusStage')
        p.wait_for_timeout(350)
        assert not p.is_visible('#pressHeader') and not p.is_visible('#studioSidebar')
        p.keyboard.press('Escape')
        p.wait_for_selector('#pressHeader')
        p.locator('#sidebarResizer').press('ArrowRight')
        assert p.locator('#studioSidebar').bounding_box()['width']==372
        p.fill('#inpStudioBrand','Example Toys')
        def style():
            return [p.input_value(k) for k in ['#sBorderStyle','#cPattern','#cFrameStyle','#cPalettePreset']]
        C('#createStepNav button:first-child')
        before=style()
        for number,motif in [(11,'seigaiha'),(0,'web20'),(5,'uroko')]:
            C(f'[data-look="{number}"]')
            assert not p.is_visible('#pressLab') and style()[:2]==[motif,motif]
            C('#btnMainUndo')
            assert style()==before and p.input_value('#inpStudioBrand')=='Example Toys'
        C('#btnBrowseCollections')
        assert p.locator('.collection-list button').count()==15
        p.fill('#inpLabFilter','foil')
        assert p.locator('#pressLab nav button:visible').count()==2
        C('#labClose')
        C('[data-workspace=Studio]')
        C('#btnSeriesMenu')
        assert p.is_visible('#btnSyncAllCards')
        p.keyboard.press('Escape')
        C('#sumBorderGallery')
        C('#sumBorderGallery + div [data-value=web20]')
        assert p.input_value('#sBorderStyle')=='web20'
        p.select_option('#selStudioLang','ja')
        assert '蜘蛛' in p.inner_text('#sumBorderGallery + div [data-value=web20]')
        p.select_option('#selStudioLang','en')
        C('[data-stab=text]')
        C('#sumFontGallery')
        C('#sumFontGallery + div [data-value=Anton]')
        assert p.input_value('#sTitleFont')=='Anton'
        C('#btnModeSpread')
        C('[data-ctab=style]')
        C('#sumPatternGallery')
        C('#sumPatternGallery + div [data-value=seigaiha]')
        assert p.input_value('#cPattern')=='seigaiha'
        C('[data-workspace=Create]')
        C('#btnHeaderMenu')
        C('#btnToggleTheme')
        assert p.is_visible('body.theme-sumi-night')
        C('#btnHeaderExport')
        with p.expect_download(timeout=30000) as result:C('#btnQuickStickerPng')
        assert result.value.suggested_filename.endswith('.png')
        for width in [320,390,768]:
            p.set_viewport_size(dict(width=width,height=844))
            p.wait_for_timeout(250)
            print(entry,width,p.evaluate("[document.body.scrollWidth,innerWidth,stageStatusRail.clientWidth,stageStatusRail.scrollWidth]"),flush=True)
            assert p.evaluate('document.body.scrollWidth<=innerWidth')
        C('#btnHeaderMenu')
        with p.expect_download() as project:C('#btnSaveJsonMobile')
        assert project.value.suggested_filename.endswith('.json')
        assert not errors,errors
        print('Desk passed',entry,flush=True)
        p.close()
