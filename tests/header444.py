"""Check header navigation and preview controls on the actual release files."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry,width,height in [('index.html',1360,860),('dist/index.html',375,760),('prism_seal_studio_bundled.html',812,375)]:
        p=browser.new_page(viewport=dict(width=width,height=height),has_touch=True)
        p.set_default_timeout(12000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.context.set_offline(True)
        p.goto((root/entry).as_uri())
        C=p.click
        C('#compactToolsBar .launch42')
        C('[data-design=retro]')
        maker='[data-key=hcMaker42]'
        before=p.input_value(maker)
        p.fill(maker,'KAPPA WORKS')
        p.wait_for_function("""document.querySelector('[data-design=retro] svg').textContent.includes('KAPPA WORKS')""")
        C('#undo42')
        assert p.input_value(maker)==before
        C('#redo44')
        assert p.input_value(maker)=='KAPPA WORKS'
        p.select_option('#scope42','own')
        C('#undo42')
        assert p.input_value('#scope42')=='shared'
        p.select_option('#face44','flat')
        assert p.is_visible(maker)
        C('#reset44 + button')
        assert p.inner_text('#reset44')=='150%'
        art=p.locator('#art42')
        art.press('+')
        pos=art.bounding_box()
        start=p.locator('#art42 > svg').bounding_box()
        x=pos['x']+pos['width']/2
        y=pos['y']+pos['height']/2
        p.mouse.move(x,y)
        p.mouse.down()
        p.mouse.move(x-50,y-45,steps=4)
        p.mouse.up()
        end=p.locator('#art42 > svg').bounding_box()
        assert start['x']-end['x']>25 or start['y']-end['y']>25,(start,end)
        C('.right42 nav button:nth-child(3)')
        assert p.input_value('#face44')=='folded-back' and p.inner_text('#reset44')=='Fit'
        C('#done42')
        assert not p.is_visible('#studio42')
        assert not errors,errors
        print(entry,'passed',flush=True)
        p.close()
    browser.close()
