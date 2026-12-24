from pathlib import Path
import os,tempfile
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    out=Path(os.getenv('LIGHT_OUT',tmp))
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page(viewport={'width':1350,'height':950})
    p.context.set_offline(True)
    errors=[]
    p.on('pageerror',lambda e:(print(e.stack),errors.append(e)))
    p.set_default_timeout(60000)
    p.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
    C=p.click
    E=p.evaluate
    E("""()=>{Object.assign(card,{brandLeft:'HAKU PRESS',brandRight:'WANYUDO',eggCaption:'HAKU PRESS',eggOp:0,fitPocket24:true});
 ui.stickerMm=52;Object.assign(stickers[0],{titleText:'WANYUDO',plateText:'HAKU PRESS',backdrop:'holo',holoStyle:'ice22',dieCutShape:'octagon'});renderStageNow()}""")
    before=E('JSON.stringify(buildSerializedStudioPayload())')
    C('#btnLayers');C('[data-panel="Light table"]')
    p.wait_for_selector('#still28:enabled')
    p.select_option('#bg28',index=1)
    p.screenshot(path=str(out/'proof28.png'))
    C('#play28');p.wait_for_timeout(300);C('#play28')
    p.fill('#phase28','28')
    C('#mask28');assert p.is_disabled('#loop28');C('#mask28')
    for key,ext in [('still','png'),('loop','gif')]:
        with p.expect_download() as dl:C('#'+key+'28')
        dl.value.save_as(out/('Light_table.'+ext))
    assert Image.open(out/'Light_table.png').size==(2500,1600)
    def verify(path,total):
        with Image.open(path) as im:
            assert im.n_frames==total
            first=im.convert('RGB')
            for i in range(total):im.seek(i);im.load()
            assert ImageChops.difference(first,im.convert('RGB')).getbbox()
    verify(out/'Light_table.gif',30)
    if p.is_visible('#video28'):
        with p.expect_download() as dl:C('#video28')
        dl.value.save_as(out/'Light_table.webm')
        assert (out/'Light_table.webm').read_bytes()[:4]==bytes.fromhex('1a45dfa3')
    C('#labClose')
    assert before==E('JSON.stringify(buildSerializedStudioPayload())')
    print('light table passed')
    assert E("""async()=>{
  const l=await renderLightTableLayers(0,400);
  const frame=p=>renderLitSealFrame(l,p).toDataURL();
  return frame(0)===frame(1)&&frame(.25)!==frame(.5)&&l.work.getContext('2d').getImageData(1,1,1,1).data[3]===0
 }""")
    for name,fn in [('promo.gif','exportPromoGif(0,true)'),('promo.png','exportPromoMockupPng(0)'),('line.png',"exportSeriesLineupPng('16:9',true)")]:
        with p.expect_download() as dl:E("async()=>downloadBlob(await "+fn+",'"+name+"')")
        dl.value.save_as(out/name)
    verify(out/'promo.gif',24)
    assert not errors
    print('promo passed')
