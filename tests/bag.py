from pathlib import Path
import os,struct,tempfile,zipfile
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
    out=Path(os.getenv("BAG_OUT",work))
    b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p=b.new_page(viewport={'width':1350,'height':950})
    p.context.set_offline(True)
    errors=[]
    p.on('pageerror',lambda e:(print(e.stack),errors.append(e)))
    p.set_default_timeout(18000)
    p.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
    p.evaluate("stickers[0].backdrop='transparent'; renderStage()")
    C=p.click
    E=p.evaluate
    def studio():
        C('#btnLayers');C('[data-panel="Bag Studio"]')
        p.wait_for_selector('#png25:enabled')
    studio()
    p.screenshot(path=str(out/'ui25.png'))
    snap="document.querySelector('#labPreviewBox canvas').toDataURL()"
    shown=E(snap)
    p.select_option('#white25',index=0)
    assert E(snap)!=shown
    p.select_option('#white25',index=1)
    assert E(snap)==shown
    with p.expect_download() as dl:C('#png25')
    dl.value.save_as(out/'pair25.png')
    for sel,n in [('finish25',2),('staples25',2),('surface25',3)]:
        p.select_option('#'+sel,index=n)
    with p.expect_download() as dl:C('#zip25')
    path=out/'test25.zip'
    dl.value.save_as(path)
    with zipfile.ZipFile(path) as z:
        assert len(z.namelist())==3 and not z.testzip()
        for entry in z.namelist():
            assert struct.unpack('>II',z.read(entry)[16:24])==(2400,2400)
    print('zip passed')
    with p.expect_download() as dl:E("""async()=>downloadBlob(await makeStickerPng(0,300,false,true),'art.png')""")
    dl.value.save_as(out/'art25.png')
    p.set_input_files('#photo25',out/'art25.png')
    p.wait_for_selector('#btnRemoveBagPhoto:enabled')
    C('#save25')
    assert E("""()=>{const d=JSON.parse(JSON.stringify(buildSerializedStudioPayload()));applyLoadedStudioState(d,{replaceAssets:true});return card.hcStapleCount==3&&card.hcBagFinish==='tinted'&&!!getArtAsset(card.bagPhoto25)}""")
    studio()
    assert E("!document.querySelector('#btnRemoveBagPhoto').disabled")
    C('#btnRemoveBagPhoto')
    p.select_option('#insert25',index=2)
    assert p.is_disabled('#png25')
    p.select_option('#insert25',index=1)
    assert p.is_enabled('#png25')
    p.set_viewport_size({'width':390,'height':844})
    p.screenshot(path=str(out/'mobile25.png'))
    assert not errors
    print('Bag Studio passed')
