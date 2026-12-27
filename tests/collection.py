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
        C('[data-workspace=Studio]');C('#btnSeriesMenu');C('#btnAddCard');C('[data-workspace=Create]')
        C('#btnLayers');C('[data-panel="Rarity"]')
        assert p.locator('.labGrid article').count()==7
        p.select_option('#team37','2')
        C('#stock37');C('#seal37')
        C('.labGrid article:nth-child(5) button')
        if mode=='index.html':old=E('stickers[0].backdrop+" "+stickers[0].kanjiText')
        C('#labApply')
        if mode=='index.html':
            assert E('stickers[0].backdrop+" "+stickers[0].kanjiText')==old
            assert E('stickers[0].rarity==="Ultra rare"&&stickers[0].faction37==="Kaiju"&&stickers[0].badgePrefix==="UR"')
            E("stickers[1].badgeNum='006';stickers[0].printQty=4;commitHistoryNow()")
            count=E('stickers.length')
        C('#btnLayers');C('[data-panel="Rarity"]');C('#batch37')
        assert p.locator('.labGrid article').count()==12
        if mode!='index.html':p.select_option('#team37','2')
        with p.expect_download(timeout=60000) as dl:C('#exportContactSheet')
        from PIL import Image
        path=Path(os.getenv('OUT37',tmp))/'renderRarityPanel.png'
        dl.value.save_as(path)
        assert Image.open(path).size==(1920,1560)
        C('#labApply')
        if mode=='index.html':
            assert E('stickers.length')==count+12
            assert E("stickers.at(-1).centerFillMode==='wash'&&stickers.at(-1).rarity==='Secret'&&stickers.at(-1).printQty===1&&stickers[0].printQty===4&&stickers[ui.activeIdx].badgeNum==='007'")
            assert E("new Set(stickers.slice(-12).map(s=>s.faction37)).size===5")
            assert E("renderCardFrontSVG('card-', {showSleeve:true}).includes('天')")
            E("performUndo()");assert E("stickers.length")==count
            E("performRedo()")
            assert E("applyLoadedStudioState(JSON.parse(JSON.stringify(buildSerializedStudioPayload())))&&stickers.at(-1).faction37==='Demons'")
        print(mode,'passed')
    assert not errors
    b.close()
