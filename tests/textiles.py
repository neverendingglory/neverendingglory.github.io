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
    import zipfile,xml.etree.ElementTree as ET
    for mode in ['index.html','prism_seal_studio_bundled.html']:
        p.goto((Path(__file__).resolve().parents[1]/mode).as_uri())
        C('#btnLayers');C('#silks35 summary')
        for i in range(6):
            p.select_option('#renderTextileTilePaths',str(i))
            p.select_option('#TEXTILE_PALETTES',str(i%5))
            if mode=='index.html':p.locator('#sample35').screenshot(path=f'/tmp/pat35{i}.png')
        with p.expect_download() as dl:C('#zip35')
        dest=Path(os.getenv('OUT34',tmp))/'Brocade_Tiles_6.zip'
        dl.value.save_as(dest)
        with zipfile.ZipFile(dest) as z:
            assert len(z.namelist())==6 and not z.testzip()
            for name in z.namelist():ET.fromstring(z.read(name))
        p.select_option('#renderTextileTilePaths','3');p.select_option('#TEXTILE_PALETTES','2')
        C('#add35');C('#clear3521')
        assert not E("document.querySelector('#layerCanvas [data-object21]').innerHTML.includes('#144735')")
        C('#clear3521')
        E("document.querySelector('#size21').value=150;document.querySelector('#size21').dispatchEvent(new Event('input'))")
        for i in range(4):
            p.select_option('#ornamentSelect','creature35_'+str(i));C('#add34')
            if i!=0:C('#remove21')
        p.locator('#layerCanvas').screenshot(path='/tmp/seal35.png')
        C('#apply21')
        p.wait_for_timeout(300)
        assert p.locator('pattern[id*="weave35-"]').count()>0
        if mode!='index.html':continue
        assert E("stickers[ui.activeIdx].objects21[0].size===150")
        assert E("renderCardFrontSVG('cv-',{showSleeve:true}).includes('cv-st-weave35-0')")
        assert E("renderStickerSVG(stickers[ui.activeIdx],'obj-',{includeArt:true,layers:{onlyObject:0}}).includes('obj-weave35-0')")
        assert E("applyLoadedStudioState(JSON.parse(JSON.stringify(buildSerializedStudioPayload())))&&stickers[ui.activeIdx].objects21[0].motif==='silk35_3'")
        print(mode,'passed')
    assert not errors
    b.close()
