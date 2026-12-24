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
        C('#btnLayers');C('[data-panel="Crests"]')
        p.wait_for_selector('#crestTileGrid button')
        assert p.locator('#crestTileGrid button').count()==16
        C('#next34');assert p.locator('#crestTileGrid button').first.get_attribute('data-key')=='cutler33_26'
        p.select_option('#plate34','54')
        assert p.inner_text('#count34').endswith('35')
        p.fill('#crestQuery','134');C('[data-key="cutler33_134"]')
        assert p.inner_text('#name33').startswith('134.')
        p.select_option('#plate34','');p.fill('#crestQuery','')
        C('[data-key="cutler33_13"]')
        assert '153' in p.inner_text('#ref33')
        p.wait_for_timeout(200)
        p.screenshot(path=str(Path(os.getenv('OUT34',tmp))/'preview33.png'))
        with p.expect_download() as dl:C('#pack33')
        path=Path(os.getenv('OUT34',tmp))/'Cutler_Crests_125.zip'
        dl.value.save_as(path)
        with zipfile.ZipFile(path) as z:
            assert len(z.namelist())==126 and not z.testzip()
            for name in z.namelist():
                if name.endswith('.svg'):ET.fromstring(z.read(name))
        C('#apply33')
        assert p.input_value('#sKamonType')=='cutler33_13'
        p.select_option('#selStudioLang','ja')
        for id in ['sKamonType','cHeadEmblem','cEggEmblem','cBackEmblem']:
            assert p.locator('#'+id+' option[value="cutler33_13"]').inner_text().startswith('13. ひげ')
        if mode=='index.html':
            assert E("""()=>{const keys=cutlerCrests.map(r=>r.key);return keys.every(key=>{
   Object.assign(card,{headEmblem:key,eggEmblem:key,headerMode:'brand'});
   return renderCardFrontSVG('a-').includes(key)&&renderStickerSVG({...stickers[0],kamonType:key},'b-').includes(key)})}""")
            assert E('applyLoadedStudioState(JSON.parse(JSON.stringify(buildSerializedStudioPayload())))&&stickers[0].kamonType==="cutler33_13"')
        C('#btnLayers')
        p.select_option('#ornamentSelect','orn34_6')
        C('#add34')
        with p.expect_download() as dl:C('#buildOrnamentPackZip')
        path=Path(os.getenv('OUT34',tmp))/'Cutler_Ornaments_12.zip'
        dl.value.save_as(path)
        with zipfile.ZipFile(path) as z:
            assert len(z.namelist())==12 and not z.testzip()
            for name in z.namelist():ET.fromstring(z.read(name))
        C('#apply21')
        if mode=='index.html':
            assert E("applyLoadedStudioState(JSON.parse(JSON.stringify(buildSerializedStudioPayload())))&&stickers[0].objects21.at(-1).motif==='orn34_6'")
        print(mode,'passed')
    assert not errors
    b.close()
