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
        if mode=='index.html':
            before=E("JSON.stringify(buildSerializedStudioPayload())")
            assert E("""()=>Object.keys(FOIL_STOCK_NAMES).every(k=>{
    const s={...stickers[0],backdrop:'holo',holoStyle:k};
    const mark='data-stock38="'+k+'"';
    return renderStickerSVG(s,'a-').includes(mark)&&renderCardFrontSVG('c-',{showSleeve:true,plate26:s}).includes(mark)&&!renderStickerSVG(s,'b-',{includeBackdrop:false}).includes(mark)
   })""")
            with p.expect_download(timeout=60000) as dl:
                E("""async()=>{let s=stickers[0];await exportContactSheet(s,Object.entries(FOIL_STOCK_NAMES).map(([holoStyle,name])=>({name,style:{holoStyle,backdrop:'holo'}})),document.createElement('button'),'samples')}""")
            dl.value.save_as(Path(os.getenv('OUT38',tmp))/'Foil_Samples_v38.png')
        C('#btnLayers');C('[data-panel="Compare foils"]')
        p.wait_for_selector('#foilComparePair:enabled')
        p.select_option('#stockA38','leaf38')
        p.select_option('#stockB38','star38')
        p.wait_for_selector('#foilComparePair:enabled')
        p.locator('#liftA38').fill('47')
        p.wait_for_selector('#foilComparePair:enabled')
        C('#card38')
        p.locator('.foilComparePair canvas').first.click(position={'x':30,'y':90})
        assert p.input_value('#foilAngleRow')!='30'
        p.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>r(true)))")
        assert p.inner_text(".foilAngleRow output")==p.input_value("#foilAngleRow")+"°"
        assert p.locator(".resolveFoilCentreLift output").first.inner_text()=="47%"
        with p.expect_download() as dl:C('#foilComparePair')
        path=Path(os.getenv('OUT38',tmp))/'Foil_Comparison_v38.png'
        dl.value.save_as(path)
        from PIL import Image
        assert Image.open(path).size==(1660,910)
        if mode=='index.html':assert E('JSON.stringify(buildSerializedStudioPayload())')==before
        C('#useA38')
        if mode=='index.html':
            assert E("stickers[0].foilLift38===47&&stickers[0].holoStyle==='leaf38'&&stickers[0].backdrop==='holo'")
            assert E("applyLoadedStudioState(JSON.parse(JSON.stringify(buildSerializedStudioPayload())))&&stickers[0].foilLift38===47&&stickers[0].holoStyle==='leaf38'")
        print(mode,'passed')
    assert not errors
    b.close()
