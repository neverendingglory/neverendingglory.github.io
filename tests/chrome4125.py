"""Run after bundle.py and deploy.py. Check offline layout and control behaviour."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    baseline = {}
    for entry in ['index.html', 'dist/index.html', 'prism_seal_studio_bundled.html']:
        p = browser.new_page(viewport={'width': 1440, 'height': 800})
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('requestfailed', lambda r: errors.append(r.url[:100]) if r.resource_type in ['script','stylesheet'] else None)
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        p.goto((root / entry).as_uri())
        p.wait_for_selector('#previewMount svg')
        p.click("#createStepNav button:nth-child(2)")
        p.evaluate('document.fonts.ready')
        for width in [1440, 1366, 1280, 1024, 768, 390, 320, 1640]:
            p.set_viewport_size({'width':width, 'height':830})
            p.wait_for_timeout(180)
            values = p.evaluate("""() => {
              const controls = [...document.querySelectorAll(
                '#btnMainUndo,#btnMainRedo,#btnHeaderMenu,#workspaceTabs button,#btnHeaderExport,#btnCreateUpload'
              )].filter(x=>x.offsetWidth);
              return controls.map(x=>{
                const s = getComputedStyle(x);
                return [x.id||x.dataset.workspace,x.offsetWidth,x.scrollWidth,s.fontSize,s.padding,s.borderWidth,s.backgroundColor];
              });
            }""")
            assert values and values == baseline.setdefault(width,values), (entry,width,values,baseline[width])
            for key,box,content,font,padding,border,background in values:
                if key in ('btnMainUndo','btnMainRedo'):
                    assert content <= box+1 and font=='0px', (entry,width,values)
                if width >= 1280 and key=='btnCreateUpload':
                    assert border!='0px' and padding!='0px', (entry,width,values)
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), (entry,width)
        p.click('#btnChooseStarter')
        p.click('[data-room84=builder]')
        p.wait_for_selector('#pressLab [data-panel="Builder"][aria-pressed="true"]')
        p.click('#labClose')
        p.click('#btnHeaderExport')
        p.wait_for_selector('#menuExportPopover')
        assert not errors, errors
        print(entry, 'passed')
        p.close()
    browser.close()
