"""Offline portrait navigation, tool access and reparenting on rotation."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page=browser.new_page(viewport={'width':375,'height':667},is_mobile=True,has_touch=True,reduced_motion='reduce')
    page.context.set_offline(True)
    page.set_default_timeout(6000)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto((root/'index.html').as_uri())
    page.wait_for_selector('#previewMount svg')
    page.evaluate("""()=>{window.originalButtons73=['btnLabSearch','btnLayers','explore','btnShuffleStyle','shelf90','btnSeriesMenu'].map(id=>document.getElementById(id))}""")
    def check_controls(selector):
        bad=page.evaluate("""s=>[...document.querySelectorAll(s)].filter(e=>{
          const r=e.getBoundingClientRect();
          return r.width && (r.width<43.95 || r.height<43.95 || r.x< -1 || r.right>innerWidth+1 ||
            e.scrollWidth>e.clientWidth+1 || e.scrollHeight>e.clientHeight+1);
        }).map(e=>e.id||e.textContent)""",selector)
        assert not bad,bad
    def menu(expected):
        page.tap('#btnHeaderMenu')
        page.wait_for_selector('#menuFilesPopover:popover-open')
        page.wait_for_timeout(250)
        assert page.evaluate("""()=>[...phoneTools73.children].filter(e=>e.offsetWidth).map(e=>e.id)""")==expected
        check_controls('#phoneTools73 button')
    create=['btnLabSearch','btnShuffleStyle']
    for lang in ('en','ja'):
        page.select_option('#selStudioLang',lang)
        for width,height in ((360,800),(375,667),(412,740)):
            page.set_viewport_size({'width':width,'height':height})
            page.wait_for_timeout(180)
            assert page.evaluate('pressHeader.offsetHeight<=148 && headerViewModes.scrollWidth<=headerViewModes.clientWidth+1'),(width,lang)
            check_controls('#headerModeStrip button,#headerTopBar button')
            for mode in ('sticker','sticker-back','kit'):
                page.tap('#headerViewModes [data-mode="'+mode+'"]')
                page.wait_for_function('m=>ui.mode===m',arg=mode)
                check_controls('#headerViewModes button')
                assert page.evaluate('headerViewModes.scrollWidth<=headerViewModes.clientWidth+1'),(width,lang,mode)
        menu(create)
        page.tap('#btnLabSearch')
        page.wait_for_selector('#pressLab[open]')
        page.click('#labClose')
        page.wait_for_selector('#pressLab[open]',state='hidden')
        assert not page.is_visible('#menuFilesPopover')
    page.select_option('#selStudioLang','en')
    page.tap('#workspaceTabs [data-workspace=Studio]')
    page.tap('#studioTools')
    page.tap('#studioPins')
    assert page.is_visible('#pinnedToolsBar')
    page.tap('#studioTools')
    assert page.is_hidden('#pinnedToolsBar') and page.is_hidden('#studioPins')
    menu(['btnLabSearch','explore','btnShuffleStyle','btnSeriesMenu','shelf90'])
    page.tap('#btnSeriesMenu')
    page.wait_for_selector('#menuSeriesPopover:popover-open')
    count=page.evaluate('stickers.length')
    page.tap('#btnAddCard')
    page.wait_for_function('n=>stickers.length===n+1',arg=count)
    assert not page.is_visible('#menuFilesPopover')
    page.tap('#workspaceTabs [data-workspace=Production]')
    for mode in ('spread','card-back','sticker','sticker-back'):
        page.tap('#headerViewModes [data-mode="'+mode+'"]')
        page.wait_for_function('m=>ui.mode===m',arg=mode)
        assert page.locator('#headerViewModes button:visible:text-is("Back")').count()==1
    menu(['btnLabSearch','btnSeriesMenu','shelf90'])
    page.keyboard.press('Escape')
    page.tap('#workspaceTabs [data-workspace=Create]')
    menu(create)
    page.set_viewport_size({'width':844,'height':390})
    page.wait_for_selector('#headerActions #btnLabSearch')
    assert page.evaluate("""()=>!menuFilesPopover.matches(':popover-open') &&
        originalButtons73.every(b=>b===document.getElementById(b.id)) &&
        btnModeKit.textContent.trim()==='Both sides' && headerModeStrip.contains(btnShuffleStyle)""")
    page.set_viewport_size({'width':375,'height':667})
    page.wait_for_function("phoneTools73.contains(btnLabSearch)")
    menu(create)
    assert not errors,errors
    print('Phone navigation passed')
    browser.close()
