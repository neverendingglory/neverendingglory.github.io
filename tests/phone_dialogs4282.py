"""Offline phone dialogs, focus restoration and simulated visual viewport changes."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width,height,lang in [(360,740,'en'),(375,667,'ja'),(412,740,'en')]:
        p=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=True,reduced_motion='reduce')
        p.context.set_offline(True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(14000)
        p.add_init_script(f"localStorage.setItem('haku_press_lang_v1','{lang}')")
        p.goto((root/'index.html').as_uri())
        p.wait_for_selector('#previewMount svg')
        ev=p.evaluate
        def keyboard(field):
            p.focus(field)
            ev("""()=>{for(const [k,value] of Object.entries({height:340,offsetTop:32}))
              Object.defineProperty(visualViewport,k,{configurable:true,value});
              visualViewport.dispatchEvent(new Event('resize'))}""")
            p.wait_for_selector('dialog.typing82')
            assert p.eval_on_selector(field,"""e=>{const r=e.getBoundingClientRect();
              return r.top>=32 && r.bottom<=372 && document.elementFromPoint(r.x+8,r.y+16)===e}"""),field
            ev("""()=>{delete visualViewport.height;delete visualViewport.offsetTop;
              visualViewport.dispatchEvent(new Event('resize'))}""")
            p.wait_for_selector('dialog.typing82',state='detached')
        p.tap('#btnHeaderMenu')
        p.tap('#btnProjects')
        p.wait_for_selector('#projectsModal:modal')
        keyboard('#inpNewProjectName')
        ev("()=>{openStudioDialog({mode:'confirm',message:'Cancel test'})}")
        p.wait_for_selector('#studioDialog:modal')
        p.keyboard.press('Escape')
        p.wait_for_selector('#studioDialog',state='hidden')
        assert ev('projectsModal.contains(document.activeElement)')
        p.keyboard.press('Escape')
        p.wait_for_selector('#projectsModal',state='hidden')
        assert ev('document.activeElement===btnHeaderMenu')
        for name in ev("[...document.querySelectorAll('#modalsMount > dialog.folio-modal')].map(e=>e.id)"):
            ev("id=>document.getElementById(id).classList.remove('hidden')",name)
            p.wait_for_selector('#'+name+':modal')
            assert p.eval_on_selector('#'+name,"""d=>{
              const body=d.firstElementChild, close=d.querySelector('[id^=btnClose]');
              body.scrollTop=body.scrollHeight;
              const r=close.getBoundingClientRect();
              return body.scrollWidth<=body.clientWidth+1 && r.top>=0 && r.right<=innerWidth &&
                r.height>=44 && r.width>=44 && close.contains(document.elementFromPoint(r.x+12,r.y+12));
            }"""),(width,name)
            ev("id=>document.getElementById(id).classList.add('hidden')",name)
        for trigger,selector in [('openExportWizard94()','#exportWizard94'),
                                 ('createCatalogue.click()','#catalogue87'),
                                 ('createInkLibrary.click()','#ink86')]:
            ev(trigger)
            p.wait_for_selector(selector)
            assert p.eval_on_selector(selector,'e=>e.scrollWidth<=e.clientWidth+1'),(width,selector)
            if selector=='#ink86':
                assert ev('query86.offsetWidth>innerWidth*0.8')
                keyboard('#query86')
            p.keyboard.press('Escape')
            p.wait_for_selector(selector,state='hidden')
        p.tap('[data-workspace=Studio]')
        p.click('#studioTools')
        p.tap('#btnStudioAssetLib89')
        p.wait_for_selector('#assetLibrary89:modal')
        keyboard('#inpAssetSearch89')
        p.focus('#assetLibTabs89 [aria-selected=true]')
        p.keyboard.press('End')
        assert ev("document.activeElement.dataset.atab89==='materials'")
        for tab in ('borders','crests','patterns','materials','palettes','artwork'):
            p.tap('[data-atab89='+tab+']')
            p.wait_for_selector('#assetLibGrid89 > :is(button,article)')
            assert ev("""assetLibTabs89.scrollWidth<=assetLibTabs89.clientWidth+1 &&
                assetLibGrid89.scrollWidth<=assetLibGrid89.clientWidth+1 &&
                [...assetLibGrid89.querySelectorAll('.alib89-fav-star')].every(s=>{
                  const r=s.getBoundingClientRect(),n=s.parentElement.querySelector('.alib89-name');
                  return r.width>=44 && r.height>=44 && r.left>=n.getBoundingClientRect().right-1;
                })"""),(width,tab)
            if tab=='borders':
                old=ev('sBorderStyle.value')
                p.locator('#assetLibGrid89 .alib89-fav-star').first.tap()
                assert ev('sBorderStyle.value')==old
        p.tap('#btnAssetLibClose89')
        assert not errors,errors
        print(width,lang,'passed',flush=True)
        p.close()
