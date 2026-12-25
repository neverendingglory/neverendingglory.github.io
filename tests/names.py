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
    def panel(tab):
        C('#btnLayers');C('[data-panel="'+tab+'"]')
    E("""()=>{stickers=createWaveStickers(INITIAL_IDENTITY);applyDemoMonsterNames();syncAllControls();renderStageNow()}""")
    E("""()=>{Object.assign(stickers[0],{backdrop:'holo',holoStyle:'prism',centerFillMode:'wash',centerFillOp:0,starburstMode:'rays',starburstOp:8,starburstCol:'#ea4058'});renderStageNow()}""")
    panel('Surfaces')
    C('#series23')
    assert E("new Set(stickers.map(s=>JSON.stringify(extractPlateSurface(s)))).size===1&&stickers.every(s=>s.starburstOp===8&&s.centerFillOp===0&&s.foilTint30===stickers[0].col1)")
    assert E("""labPreview(stickers[1]).includes('opacity="0.00"')""")
    assert E("new Set(stickers.map(s=>buildStickerBackdropSVG('a',s.backdrop,s.col1,s.holoStyle,s))).size===1")
    E("stickers.forEach(s=>s.holoStyle='ice22')")
    p.select_option('#selStudioLang','ja')
    before=E('JSON.stringify(stickers)')
    panel('Series names')
    C('#allJa30')
    assert E('JSON.stringify(stickers)')==before
    box=p.locator('#seriesNamesGrid [data-key=name]').first
    box.fill('')
    assert p.is_disabled('#apply30')
    box.fill('輪入道')
    assert not p.is_disabled('#apply30')
    p.wait_for_timeout(350)
    p.screenshot(path=str(Path(os.getenv('OUT30',tmp))/'ui30.png'))
    with p.expect_download(timeout=60000) as dl:C('#proof30')
    dl.value.save_as(Path(os.getenv('OUT30',tmp))/'Haku_Series_Japanese.png')
    C('#apply30')
    assert E('stickers.map(s=>s.titleText)')==['輪入道','オウニ','天狗','鬼火','怪人']
    E("""()=>{card.headerMode='collab';card.brandRight='CUSTOM';syncAllControls();document.getElementById('linkRight30').click()}""")
    assert E("card.linkRight30 && card.brandRight==='CUSTOM'")
    for side in ['front','back','header']:
        assert E("""async side=>{const o={plate26:stickers[2],viewMode:'folded-front',showSleeve:false};const svg=side==='header'?await makeHeaderCardSvg('test-',o):await makeCardSvg(side,'test-',o);return svg.includes('天狗')&&!svg.includes('輪入道')}""",side),side
    assert E("applyLoadedStudioState(JSON.parse(JSON.stringify(buildSerializedStudioPayload())))&&card.linkRight30&&stickers[2].reading29==='てんぐ'")
    panel('Series names')
    C('#allLatin30');C('#apply30')
    assert E('stickers[0].titleText')=='KUBI'
    E('performUndo()')
    assert E('stickers[0].titleText')=='輪入道'
    assert not errors
    b.close()
