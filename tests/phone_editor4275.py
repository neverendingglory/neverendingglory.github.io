"""Phone page scrolling and simulated keyboard geometry. No OS keyboard is opened."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width,height,lang in [(375,667,'en'),(390,844,'ja'),(412,740,'en')]:
        p=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=True,reduced_motion='reduce')
        p.context.set_offline(True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(6000)
        p.add_init_script(f"localStorage.setItem('haku_press_lang_v1','{lang}')")
        p.goto((root/'index.html').as_uri())
        p.wait_for_selector('#previewMount svg')
        ev=p.evaluate
        def settle():
            ev('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
        def pinned():
            settle()
            assert ev("""()=>{
              const main=document.querySelector('main.workbench-desk').getBoundingClientRect();
              const handle=mobileSheetHandle.getBoundingClientRect(),steps=createStepNav.getBoundingClientRect();
              return Math.abs(main.bottom-handle.top)<2 && Math.abs(handle.bottom-steps.top)<2 &&
                document.elementFromPoint(innerWidth/2,handle.y+20).closest('#mobileSheetHandle')!==null &&
                document.elementFromPoint(innerWidth/2,steps.y+20).closest('#createStepNav')!==null;
            }""")
        def viewport(h,offset=0,scale=1):
            ev("""([height,offsetTop,scale])=>{
              for(const [k,value] of Object.entries({height,offsetTop,scale})){
                if(height) Object.defineProperty(visualViewport,k,{configurable:true,value});
                else delete visualViewport[k];
              }
              visualViewport.dispatchEvent(new Event('resize'));
            }""",[h,offset,scale])
            settle()
        saved=ev('JSON.stringify(stickers)')
        ev('window.scrollTo(0,470)')
        pinned()
        p.tap('#mobileSheetHandle')
        p.wait_for_function("document.body.dataset.mobileSheet==='expanded'")
        pinned()
        assert ev('scrollY')==470
        p.tap('#createStepNav button:nth-child(3)')
        ev('scrollTo(0,200)')
        settle()
        details=ev('scrollY')
        p.tap('#createStepNav button:first-child')
        settle()
        assert ev('scrollY')==470
        p.tap('#createStepNav button:nth-child(3)')
        settle()
        assert ev('scrollY')==details
        ev('inpCreateQrUrl.focus({preventScroll:true})')
        viewport(300,10,1.5)
        assert not ev("document.body.classList.contains('typing75')")
        viewport(300,10)
        assert ev("""()=>{const r=inpCreateQrUrl.getBoundingClientRect();
          return document.body.classList.contains('typing75')&&r.top>=10 && r.bottom<=310}""")
        viewport(0)
        assert ev("!document.body.classList.contains('typing75')")
        ev('inpCreateQrUrl.blur()')
        p.tap('#createStepNav button:first-child')
        pinned()
        # Switch programmatically to avoid the browser scrolling the header into view.
        ev("""document.querySelector('#workspaceTabs [data-workspace=Studio]').click()""")
        settle()
        ev('scrollTo(0,300)')
        ev("""document.querySelector('#workspaceTabs [data-workspace=Create]').click()""")
        settle()
        assert ev('scrollY')==470,ev('scrollY')
        pinned()
        p.tap('#createStepNav button:first-child')
        assert ev('scrollY<=pressHeader.offsetHeight+1')
        # Tap the title, then simulate a reduced and offset visual viewport.
        p.tap('#mobileSheetHandle')
        p.tap('#mobileSheetHandle')
        ev('scrollTo(0,0)')
        p.wait_for_timeout(450)
        art=p.locator('[data-drag-sticker]').first.bounding_box()
        p.touchscreen.tap(art['x']+art['width']/2,art['y']+art['height']*.185)
        title=p.locator('#quick88 [data-control=sTitleText]')
        title.wait_for()
        title.focus()
        viewport(310,12)
        assert title.evaluate("""e=>{const r=e.getBoundingClientRect(),panel=e.closest('#quick88').getBoundingClientRect();
            return r.top>=12 && r.bottom<=322 && panel.bottom<=322 && panel.top>=12}""")
        viewport(0)
        assert not ev("document.querySelector('#quick88').classList.contains('typing75')")
        p.keyboard.press('Escape')
        assert ev('JSON.stringify(stickers)')==saved
        assert not errors,errors
        print(width,lang,'editor passed',flush=True)
        p.close()
    browser.close()
