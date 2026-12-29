"""Full kit restores the original menu after visiting packaging studios."""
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
        def menu():
            p.wait_for_timeout(250)
            return p.evaluate("""()=>[document.body.dataset.workspace,
              document.querySelector('#workspaceTabs [aria-pressed=true]').dataset.workspace,
              document.querySelector('.ctab-btn.border-oxblood').dataset.ctab,
              document.querySelector('.stab-btn.border-oxblood').dataset.stab,
              document.querySelector('#cardPanes').parentElement.scrollTop,
              document.querySelector('#compactToolsBar').scrollTop,
              document.querySelector('#createStepNav [aria-current=step]')?.textContent,
              !!document.querySelector('#cardPanes').offsetWidth]""")
        C('#createStepNav button:first-child')
        # Step selection intentionally scrolls to the top. Seed a real offset for the return check.
        p.evaluate("document.querySelector('#compactToolsBar').scrollTop=80")
        initial=menu()
        assert initial[0:2]==['Create','Create'] and initial[5]>0,initial
        for path in [('Header',),('Ofuda',),('Header','Ofuda')]:
            for mode in path:
                C('#btnMode'+mode)
                C('#done42' if mode=='Header' else '#ofudaDoneBtn')
            if len(path)>1: C('#workspaceTabs [data-workspace=Studio]')
            C('#btnModeKit')
            current=menu()
            assert initial==current,(initial,current)
        C('#workspaceTabs [data-workspace=Studio]')
        for side,tab in [('Sticker','[data-stab=text]'),('Card','[data-ctab=front]')]:
            C('#btnSide'+side)
            C(tab)
            p.evaluate("document.querySelector('#cardPanes').parentElement.scrollTop=140")
            initial=menu()
            C('#btnModeHeader')
            C('#done42')
            C('#btnModeKit')
            current=menu()
            assert initial==current,(initial,current)
        assert not errors, errors
        print(entry,'passed',flush=True)
        p.close()
    b.close()
