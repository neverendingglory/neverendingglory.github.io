from pathlib import Path
import os,tempfile
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page(viewport={'width':1350,'height':950})
    p.context.set_offline(True)
    errors=[]
    p.on('pageerror',lambda e:(print(e.stack),errors.append(e)))
    p.set_default_timeout(60000)
    p.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
    C,E=p.click,p.evaluate
    p.set_default_timeout(16000)
    for mode in ['index.html','prism_seal_studio_bundled.html']:
        if mode!="index.html":
            p=b.new_page(viewport={"width":1350,"height":950})
            p.context.set_offline(True)
            p.on("pageerror",lambda e:errors.append(e))
            C,E=p.click,p.evaluate
        p.goto((Path(__file__).resolve().parents[1]/mode).as_uri())
        C('#btnLayers')
        p.select_option('#ornamentSelect','creature35_1')
        C('#add34');C('#caption21');C('#apply21')
        C('#btnLayers');C('[data-panel="Layout check"]')
        p.wait_for_selector('#marks36',state='attached')
        before_size=E("Number(document.querySelector('#marks36').ownerSVGElement.querySelector('[data-fit31]').dataset.fit31)")
        print(mode,p.inner_text('#issues36')[:300])
        C('#art36');C('#fix36')
        print(p.inner_text('#result36'),p.inner_text('#diff36'))
        assert "→ 0 " in p.inner_text("#result36")
        assert E("Number(document.querySelector('#marks36').ownerSVGElement.querySelector('[data-fit31]').dataset.fit31)")>=before_size
        assert p.is_enabled('#apply36')
        C('#reset36');assert not p.is_enabled('#apply36')
        C('#fix36');C('#apply36')
        assert not p.locator('#marks36').count()
        if mode=='index.html':
            assert E("stickers[ui.activeIdx].objects21.at(-2).size<370")
            E('performUndo()')
            assert E("stickers[ui.activeIdx].objects21.at(-2).size===370")
            E("""()=>{let s=stickers[ui.activeIdx];s.objects21[0].locked=true;s.objects21[1].y=150;s.objects21.push({...createLayerItem('motif'),motif:'silk35_1',zone:'base'});renderStageNow()}""")
            C('#btnLayers');C('[data-panel="Layout check"]')
            C('#art36');C('#fix36')
            assert 'Layer 1 →' not in p.inner_text('#diff36')
            assert 'Layer 3' not in p.inner_text('#issues36')
            assert E("stickers[ui.activeIdx].objects21[1].y===150")
    assert not errors
    b.close()
