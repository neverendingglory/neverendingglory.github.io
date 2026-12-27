from pathlib import Path
import os,base64,tempfile,zipfile,json
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    p=pw.chromium.launch(executable_path=os.getenv('CHROMIUM')).new_page(viewport={'width':1320,'height':950})
    p.context.set_offline(True)
    errors=[]
    p.on('pageerror',lambda e:(print(e.stack),errors.append(e)))
    p.set_default_timeout(22000)
    p.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
    C=p.click
    E=p.evaluate
    def studio():
        C('#btnLayers');C('[data-panel="Bag Studio"]');C('#seriesBagSection summary')
    def fixture(name,colour):
        data=E("""colour=>{const c=createCanvas(100),g=c.getContext('2d');g.fillStyle=colour;g.fillRect(10,10,80,80);return c.toDataURL().split(',')[1]}""",colour)
        return {'name':name,'mimeType':'image/png','buffer':base64.b64decode(data)}
    E("""()=>{stickers=createWaveStickers(INITIAL_IDENTITY);stickers.forEach((s,i)=>s.titleText=['WANYUDO','OUNI','TENGU','OUNI','TENGU'][i]);ui.activeIdx=0;commitHistoryNow();syncAllControls();renderStageNow()}""")
    studio()
    red=fixture('01_Wanyudo.png','red');green=fixture('02.png','green')
    p.set_input_files('#bulk27',[red,green,fixture('Tengu.png','blue'),fixture('unknown.png','black')])
    assert E("[...document.querySelectorAll('.photoMatchList select')].map(s=>s.value)")==['0','1','-1','-1']
    p.select_option('.photoMatchList label:last-child select','0')
    assert p.is_disabled('#photo-review-box .primary')
    p.select_option('.photoMatchList label:last-child select','-1')
    assert E('!stickers.some(s=>s.photo27)')
    C('#photo-review-box .primary')
    p.wait_for_selector('#photo-review-box',state='hidden')
    assert p.locator('#seriesBagRows .has-photo-match').count()==2
    p.select_option('#plate27','1')
    p.wait_for_selector('#png25:enabled')
    assert E('ui.activeIdx===0')
    with p.expect_download() as d:C('#png25')
    assert d.value.suggested_filename.startswith('002_OUNI')
    assert E('ui.activeIdx===0')
    if os.getenv('PHOTO_OUT'):p.screenshot(path=os.getenv('PHOTO_OUT')+'/photos27.png')
    C('#labClose')
    ids=E('stickers.map(s=>s.photo27)')
    assert ids[0] and ids[1] and ids[0]!=ids[1]
    C('#btnMainUndo');assert E('!stickers.some(s=>s.photo27)')
    C('#btnMainRedo');assert E('stickers.map(s=>s.photo27)')==ids
    C('[data-workspace=Studio]');C('#btnSeriesMenu');C('#btnDupCard');C('[data-workspace=Create]');assert E('stickers.at(-1).photo27')==ids[0]
    studio()
    C('#seriesBagRows>div:last-child button')
    assert E('!stickers.at(-1).photo27&&stickers[0].photo27')
    C('#labClose')
    p.drag_and_drop('[data-sidx="0"]','[data-sidx="1"]')
    assert E('stickers[1].photo27')==ids[0]
    assert E("""async()=>{const d=JSON.parse(JSON.stringify(buildSerializedStudioPayload()));applyLoadedStudioState(d,{replaceAssets:true});syncAllControls();renderStageNow();await persistStudioState();return !!getArtAsset(stickers[0].photo27)}""")
    p.reload()
    p.wait_for_function('stickers[1].photo27')
    assert E('stickers.map(s=>s.photo27).slice(0,2)')==ids[1::-1]
    studio()
    C('#none26');C('#seriesBagRows>div:first-child input[type=checkbox]')
    with p.expect_download(timeout=60000) as d:C('#zip26')
    path=Path(tmp)/'photos.zip';d.value.save_as(path)
    with zipfile.ZipFile(path) as z:assert json.loads(z.read('Series.json'))['plates'][0]['photo']=='individual'
    assert not errors
    print('Bulk import, undo, duplication, reorder, JSON, browser reload and export passed')
