"""Offline single seal fit, zoom, selection and pan on phone touchscreens."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width,height,lang in [(375,667,'en'),(360,800,'ja'),(390,844,'en'),(412,740,'ja')]:
        page=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=True,reduced_motion='reduce')
        page.context.set_offline(True)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_default_timeout(6000)
        page.add_init_script(f"localStorage.setItem('haku_press_lang_v1','{lang}')")
        page.goto((root/'index.html').as_uri())
        page.tap('[data-workspace=Studio]')
        page.tap('#lblStickerModeBtn')
        page.wait_for_selector('#previewMount .art-h-nw')
        ev=page.evaluate
        def settle():
            page.wait_for_function("""()=>{const frame=document.querySelector('#previewMount .specimen-mount');
              return frame && Math.abs(frame.offsetWidth-440*ui.zoom/100)<4}""")
            ev('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
        def fitted():
            settle()
            box=ev("""()=>{const a=stageScroll.getBoundingClientRect(),b=previewMount.querySelector('svg').getBoundingClientRect();
              return [b.left-a.left,b.top-a.top,a.bottom-b.bottom,a.right-b.right,b.width]}""")
            assert min(box[:4])>=0 and abs(box[0]-box[3])<=5 and abs(box[1]-box[2])<=5,box
            assert page.get_attribute('#fitMobile','aria-pressed')=='true'
            return box[-1]
        original=ev('JSON.stringify(stickers)')
        front=fitted()
        page.tap('#btnModeStickerBack')
        page.wait_for_selector('[data-product-kind=sticker-back]')
        back=fitted()
        # The reverse no longer reserves a toolbar row above the canvas.
        assert back >= front-7,(front,back)
        page.wait_for_selector('#reverseInspector #sUraInfoMode')
        assert ev("""()=>reverseInspector.scrollWidth<=reverseInspector.clientWidth+1 &&
          [...stickerBackBar.querySelectorAll('button')].filter(b=>b.offsetWidth).every(b=>b.offsetHeight>=44)""")
        page.tap('#lblStickerModeBtn')
        page.wait_for_selector('#previewMount .art-h-nw')
        fitted()
        assert ev("getComputedStyle(previewMount.querySelector('.art-h-nw')).pointerEvents==='none'")
        page.tap('#previewMount [data-drag-sticker="1"]')
        page.wait_for_function("getComputedStyle(previewMount.querySelector('.art-selection-box')).opacity==='1'")
        assert ev("document.querySelector('#quick88').getBoundingClientRect().top >= stageScroll.getBoundingClientRect().bottom")
        assert ev("""()=>[...previewMount.querySelectorAll('.art-edit-handle')].every(e=>{
          const r=e.getBoundingClientRect(),rot=e.classList.contains('art-h-rot');
          return (rot ? getComputedStyle(e,'::before').width==='44px' : r.width>=44 && r.height>=44) &&
            document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e;
        })""")
        page.tap('#panDesk')
        assert not page.is_visible('.art-selection-box')
        assert not page.is_visible('#btnZoomIn')
        page.tap('#btnStageViewMenu')
        last=front
        for _ in range(5):
            page.tap('#btnZoomIn')
            settle()
            size=ev("previewMount.querySelector('svg').getBoundingClientRect().width")
            assert 42<=size-last<=46,(last,size)
            last=size
        assert page.get_attribute('#fitMobile','aria-pressed')=='false'
        assert page.is_visible('#zoomLabel')
        page.keyboard.press('Escape')
        page.wait_for_selector('#btnZoomIn',state='hidden')
        pos=ev('stageScroll.scrollTop')
        y=ev('stageScroll.getBoundingClientRect().top+100')
        session=page.context.new_cdp_session(page)
        for event,dy in [('touchStart',0),('touchMove',25),('touchMove',40),('touchEnd',None)]:
            session.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=[] if dy is None else [dict(x=width/2,y=y+dy)]))
        page.wait_for_function('v=>stageScroll.scrollTop<v-10',arg=pos)
        page.tap('#panDesk')
        page.tap('#fitMobile')
        assert abs(fitted()-front)<3
        for _ in range(3):
            page.tap('#mobileSheetHandle')
            page.wait_for_timeout(300)
            fitted()
        assert ev('JSON.stringify(stickers)')==original
        assert not errors,errors
        print(width,lang,'canvas passed',flush=True)
        page.close()
    browser.close()
