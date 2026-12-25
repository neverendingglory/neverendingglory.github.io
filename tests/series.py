import os,tempfile,zipfile,json,struct
from pathlib import Path
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
    out=Path(os.getenv("SERIES_OUT",work))
    b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p=b.new_page(viewport={'width':1350,'height':950})
    p.context.set_offline(True)
    errors=[]
    p.on('pageerror',lambda e:(print(e.stack),errors.append(e)))
    p.set_default_timeout(30000)
    p.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
    C=p.click
    E=p.evaluate
    E("""()=>{
  stickers=createWaveStickers(INITIAL_IDENTITY).slice(0,3);
  const names=['WANYUDO','OUNI','TENGU'];
  stickers.forEach((s,i)=>{s.titleText=names[i];s.backdrop=['holo','white','holo'][i];s.holoStyle=['ice22','gold','lathe22'][i]});
  ui.activeIdx=1;card.brandLeft=card.backTitle='HAKU PRESS';card.credits[1].linkedTitle20=true;card.hcHoleType='euro';card.qrUrl='https://neverendingglory.github.io/';card.qrCaption='neverendingglory.github.io';
  card.credits[0].value='HAKU PRESS';card.footerText='HAKU PRESS';
  syncAllControls();renderStageNow()
 }""")
    assert E("""()=>stickers.every(s=>renderCardBackSVG('back-', {plate26:s}).includes(s.titleText)&&renderHeaderCardSVG('front-',{plate26:s,viewMode:'folded-front'}).includes(s.titleText))""")
    before=E('JSON.stringify(buildSerializedStudioPayload())')
    C('#btnLayers');C('[data-panel="Bag Studio"]');C('#seriesBagSection summary')
    C('#none26');assert p.is_disabled('#zip26')
    C('#all26');C('#sheet26');C('#stop26')
    p.wait_for_function("document.getElementById('report26').innerText.includes('Cancelled')")
    with p.expect_download(timeout=90000) as d:C('#sheet26')
    d.value.save_as(out/'Series_demo.pdf')
    print('sheet ready')
    C('#seriesBagRows>div:nth-child(2) [type=checkbox]')
    p.select_option('#views26',index=3)
    with p.expect_download(timeout=90000) as d:C('#zip26')
    path=out/'seriesBagSection.zip';d.value.save_as(path)
    with zipfile.ZipFile(path) as z:
        assert not z.testzip()
        rows=json.loads(z.read('Series.json'))['plates']
        assert [r['title'] for r in rows]==['WANYUDO','TENGU']
        for r in rows:
            assert len(r['files'])==3
            for f in r['files']:assert struct.unpack('>II',z.read(f)[16:24])==(1200,1200)
        assert z.read(rows[0]['files'][1])!=z.read(rows[1]['files'][1])
        assert z.read(rows[0]['files'][2])!=z.read(rows[1]['files'][2])
    assert before==E('JSON.stringify(buildSerializedStudioPayload())')
    assert not errors
    print('Series passed')
    C('#labClose')
    E("""()=>{
   const originals=stickers.slice();
   stickers=Array.from({length:7},(_,i)=>({...originals[i%3],badgeNum:String(i+1)}));
   renderStageNow();
 }""")
    C('#btnLayers');C('[data-panel="Bag Studio"]');C('#seriesBagSection summary')
    with p.expect_download(timeout=90000) as d:C('#sheet26')
    path=out/'Multi.pdf'
    d.value.save_as(path)
    assert E("""async data=>(await PDFLib.PDFDocument.load(data)).getPageCount()""",__import__('base64').b64encode(path.read_bytes()).decode())==2
    C('#none26');C('#seriesBagRows>div:last-child [type=checkbox]')
    p.select_option('#px26',index=1)
    p.select_option('#insert25',index=2)
    with p.expect_download() as dl:E("""async()=>downloadBlob(await makeStickerPng(0,300,false,true),'art.png')""")
    dl.value.save_as(out/'art26.png')
    p.set_input_files('#seriesBagRows>div:last-child input[type=file]',out/'art26.png')
    with p.expect_download(timeout=90000) as d:C('#zip26')
    path=out/'One.zip';d.value.save_as(path)
    with zipfile.ZipFile(path) as z:
        row=json.loads(z.read('Series.json'))['plates'][0]
        assert row['photo']=='individual' and row['plate']==7
        assert struct.unpack('>II',z.read(row['files'][0])[16:24])==(2400,2400)
    assert not errors
    print('Pagination and photo override passed')
