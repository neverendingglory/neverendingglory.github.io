"""Check toolbar focus, inspector routing, translated hints and workspace scroll memory."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html','dist/index.html','prism_seal_studio_bundled.html']:
        if not (root/entry).exists(): continue
        p=b.new_page(viewport=dict(width=1440,height=900))
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.context.set_offline(True)
        p.set_default_timeout(6000)
        p.goto((root/entry).as_uri())
        p.wait_for_selector('#previewMount svg')
        C=p.click
        def workspace(name):
            C('#workspaceTabs [data-workspace="'+name+'"]')
            p.wait_for_timeout(180)
        def scroll(value=None):
            return p.locator('#compactToolsBar').evaluate('(el,n)=>{if(n!==null)el.scrollTop=n;return el.scrollTop}',value)
        start=scroll(230)
        assert start>0
        workspace('Production')
        prod=scroll(125)
        assert prod>0
        workspace('Studio')
        for button,tab in [('CardFront','front'),('CardBack','back'),('Spread','style')]:
            C('#btnMode'+button)
            assert p.is_visible('#ctab-'+tab),button
        p.focus('#btnModeSpread')
        p.keyboard.press('End')
        assert p.evaluate('document.activeElement.id')=='btnModeOfuda'
        assert p.get_attribute('#btnModeSpread','aria-pressed')=='true'
        p.keyboard.press('Home')
        p.keyboard.press('Enter')
        p.wait_for_selector('#btnModeKit[aria-pressed=true]')
        workspace('Create')
        assert abs(scroll()-start)<2,(start,scroll())
        workspace('Production')
        assert abs(scroll()-prod)<2,(prod,scroll())
        p.select_option('#selStudioLang','ja')
        p.wait_for_selector('#btnModeOfuda[data-tip91*="編集"]')
        p.select_option('#selStudioLang','en')
        p.keyboard.press('c')
        p.wait_for_selector('#pressLab [data-panel="Builder"][aria-pressed=true]')
        assert not errors,errors
        print(entry,'passed')
        p.close()
