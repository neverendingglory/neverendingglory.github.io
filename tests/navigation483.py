"""Check direct packaging studio access and canvas return on each build."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html','dist/index.html','prism_seal_studio_bundled.html']:
        if not (root/entry).exists(): continue
        p=b.new_page()
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.context.set_offline(True)
        p.set_default_timeout(5000)
        p.goto((root/entry).as_uri())
        p.wait_for_selector('#previewMount svg')
        for width in [320,390,768,1001,1023,1024,1150,1280,1320,1440]:
            p.set_viewport_size(dict(width=width,height=900))
            p.wait_for_timeout(120)
            assert p.locator('#headerViewModes').evaluate("""h=>h.scrollWidth<=h.clientWidth+1 && [...h.querySelectorAll('.mode-btn')].every(x=>x.offsetWidth && x.getBoundingClientRect().right<=innerWidth+1)"""),width
            if width not in (390,1440):continue
            for mode,modal,done in [('Header','studio42','done42'),('Ofuda','ofudaStudioModal','ofudaDoneBtn')]:
                selector='#btnMode'+mode
                p.click(selector)
                p.wait_for_selector('#'+modal+'[open]')
                if mode=='Ofuda':assert p.locator('#ofudaShowcaseGrid button[data-ofuda-tpl] svg').count()==8
                p.click('#'+done)
                p.wait_for_selector('#'+modal+'[open]',state='detached')
                assert p.get_attribute(selector,'aria-pressed')=='true'
                p.click('[data-mode="kit"]')
        assert not errors, errors
        print(entry,'passed')
        p.close()
    b.close()
