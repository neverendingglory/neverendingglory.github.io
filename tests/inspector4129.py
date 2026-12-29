"""Verify precise numeric input, scoped section resets, collapse and undo."""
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
        p.set_default_timeout(12000)
        C('#workspaceTabs [data-workspace="Studio"]')
        assert not p.locator('.folio-collapse-btn [role=button]').count()
        def edit(key,value):
            C('#'+key)
            p.fill('#exact129 input',value)
            p.press('#exact129 input','Enter')
            p.wait_for_selector('#exact129',state='detached')
        edit('vBorderW','1.25')
        edit('vCornerScale','1.2')
        assert p.input_value('#sBorderW')=='1.25'
        bar=p.locator('.folio-card:has(#sBorderW) > .folio-bar')
        assert int(bar.locator('.reset129 span').inner_text())>=2
        bar.locator('.folio-collapse-btn').click()
        assert not p.is_visible('#sBorderW')
        bar.locator('.folio-collapse-btn').click()
        bar.locator('.reset129').click()
        assert p.input_value('#sBorderW')=='1'
        assert p.input_value('#sCornerScale')=='1'
        C('#btnMainUndo')
        assert p.input_value('#sBorderW')=='1.25' and p.input_value('#sCornerScale')=='1.2'
        C('#btnMainRedo')
        assert p.input_value('#sBorderW')=='1'
        C('[data-stab=text]')
        p.fill('#sTitleText','TENGU')
        edit('vTitleSize','128')
        C('.folio-card:has(#sTitleSize) > .folio-bar .reset129')
        assert p.input_value('#sTitleText')=='TENGU'
        C('[data-stab=colors]')
        edit('vArtScale','93')
        assert p.input_value('#sArtScale')=='93'
        C('#vArtScale')
        p.fill('#exact129 input','999')
        C('#exact129 button[type=submit]')
        assert p.is_visible('#exact129')
        p.keyboard.press('Escape')
        assert p.input_value('#sArtScale')=='93'
        C('.folio-card:has(#sArtScale) > .folio-bar .reset129')
        assert p.input_value('#sArtScale')=='80'
        C('#btnModeSpread')
        C('[data-ctab=style]')
        edit('vCPatOp','30')
        assert p.input_value('#cPatOp')=='30'
        assert not errors,errors
        print(entry,'passed')
        p.close()
