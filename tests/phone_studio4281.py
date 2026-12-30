"""Offline portrait Studio, Header Studio and Design Lab interactions."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width,height,lang in [(360,800,'en'),(375,667,'ja'),(390,844,'ja'),(412,740,'en'),(430,932,'ja')]:
        p=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=True,reduced_motion='reduce')
        p.context.set_offline(True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(6000)
        p.add_init_script(f"localStorage.setItem('haku_press_lang_v1','{lang}')")
        p.goto((root/'index.html').as_uri())
        p.wait_for_selector('#previewMount svg')
        def targets(selector):
            bad=p.eval_on_selector_all(selector,"""els=>els.filter(el=>{
                const r=el.getBoundingClientRect();
                return r.width && (r.width<43.9 || r.height<43.9 || r.left < -1 || r.right>innerWidth+1);
            }).map(el=>el.id||el.innerText.slice(0,30))""")
            assert not bad,(width,lang,bad)
        ev=p.evaluate
        p.tap('[data-workspace=Studio]')
        for side,nav in [('Sticker','stickerTabsNav'),('Card','cardTabsNav')]:
            ev('scrollTo(0,0)')
            p.tap('#btnModeKit' if side=='Sticker' else '#btnModeSpread')
            for tab in p.locator('#'+nav+' button').all():
                tab.evaluate('el=>el.click()')
                p.wait_for_timeout(80)
                targets('#editTargets98 button,#'+nav+' button,.studio-cat-tools88 :is(input,button)')
                assert ev('studioSidebar.scrollWidth<=studioSidebar.clientWidth+1'),(width,side,tab.inner_text())
            if side=='Sticker':
                ev('stickerTabsNav.firstElementChild.click()')
                p.wait_for_timeout(120)
                p.click('#studioTools')
                assert ev('inpStudioFilter88.offsetWidth>innerWidth*0.8')
                p.fill('#inpStudioFilter88','xyz123')
                assert ev('document.querySelectorAll(".stab-pane:not(.hidden) .studio-filter-hide88").length>0')
                p.fill('#inpStudioFilter88','')
                ev('inpStudioFilter88.blur()')
                ev('scrollTo(0,690)')
                p.wait_for_timeout(200)
                assert ev('Math.abs(stickerTabsNav.getBoundingClientRect().top-mobileSheetHandle.getBoundingClientRect().bottom)<2')
                p.tap('#stickerTabsNav button:nth-child(2)')
                p.wait_for_timeout(180)
                assert not p.input_value('#inpStudioFilter88')
                assert ev('studioCategoryBanner88.getBoundingClientRect().top>=stickerTabsNav.getBoundingClientRect().bottom-1')
                for action,state in [('Collapse','false'),('Expand','true')]:
                    p.tap('#btnStudio'+action+'All88')
                    assert p.locator('.stab-pane:not(.hidden) .folio-collapse-btn').first.get_attribute('aria-expanded')==state
        ev('document.querySelector("[data-ctab=header]").click()')
        ev('openHeader42()')
        p.click('#studio42 .template-toggle42')
        p.wait_for_selector('#customHeaderTplBox42')
        targets('#studio42 header :is(button,select),#studio42 nav button,#studio42 footer button')
        assert ev('art42.offsetHeight>=100 && controls42.scrollWidth<=controls42.clientWidth+1')
        p.fill('#inpCustomHeaderTplName42','Test design')
        p.tap('#btnSaveCustomHeaderTpl42')
        targets('#customHeaderTemplates42 button')
        assert ev("""document.querySelector('[data-custom-tpl]').getBoundingClientRect().right <
            document.querySelector('[data-del-custom-tpl]').getBoundingClientRect().left""")
        p.tap('#done42')
        p.tap('[data-workspace=Lab]')
        p.wait_for_selector('.rooms63 article')
        targets('#labClose,#labMobileMenu,.rooms63 button')
        ev('scrollTo(0,700)')
        p.wait_for_timeout(120)
        assert ev('Math.abs(labMobileMenu.getBoundingClientRect().top)<2')
        p.tap('#labClose')
        assert ev('selWorkspace.value==="Studio"')
        assert not errors,errors
        print(width,lang,'passed',flush=True)
        p.close()
