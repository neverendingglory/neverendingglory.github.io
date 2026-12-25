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
    assert E("card.showQr&&card.qrUrl==='https://www.instagram.com/badpulltoys/'&&!/MADE IN JAPAN/.test(card.hcMaterial)&&generateSofubiIdentity('ja').qrUrl==='https://instagram.com/'")
    E("Object.assign(stickers[0],{backdrop:'holo',holoStyle:'ice22'})")
    old=E("JSON.stringify(stickers)")
    p.select_option('#selStudioLang','ja')
    assert old==E("JSON.stringify(stickers)")
    def panel():
        C('#btnLayers')
        C('[data-panel="Lettering"]')
    panel()
    print(p.inner_text('#pressLab nav'))
    assert p.input_value('#jp29')=='首'
    p.select_option('#side29','right')
    p.fill('#strip29','妖怪シリーズ第一弾')
    C('#use29')
    p.wait_for_timeout(450)
    print(E('[stickers[0].titleText,stickers[0].reading29,stickers[0].titleFont,stickers[0].kanjiText]'))
    assert E("labPreview(stickers[0]).includes('くび') && labPreview(stickers[0]).includes('rotate(90 ')")
    with p.expect_download() as dl:
        E("async()=>downloadBlob(await makeStickerPng(0,1600,false,false),'x.png')")
    dl.value.save_as(Path(os.getenv('JP_OUT',tmp))/'Wanyudo_Japanese.png')
    panel()
    p.select_option('#mode29','latin')
    C('#use29')
    assert E("stickers[0].titleText==='KUBI'&&!labPreview(stickers[0]).includes('くび')")
    E("Object.assign(card,{qrUrl:'https://example.org/',hcMaterial:'PVC · MADE IN JAPAN'})")
    assert E("applyLoadedStudioState(JSON.parse(JSON.stringify(buildSerializedStudioPayload())))")
    assert E("stickers[0].jpName29==='首'&&card.qrUrl==='https://example.org/'&&card.hcMaterial.endsWith('JAPAN')")
    E("applySofubiIdentity(generateSofubiIdentity('ja'),true)")
    assert E("card.qrUrl==='https://example.org/'&&card.hcMaterial.endsWith('JAPAN')")
    assert not errors
    b.close()
