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
    before=E('JSON.stringify(buildSerializedStudioPayload())')
    def options(id):
        return p.locator('#'+id+' option').all_text_contents()
    for lang in ['en','ja','zh-TW','zh-CN','ko','th','ja','en']:
        p.select_option('#selStudioLang',lang)
        labels=options('sBorderStyle')
        for selector in ['sDieCutShape','sHoloStyle','sArtVinylFilter','cFrameStyle','sKitThemeSelect']:
            choices=E("id=>Array.from(document.getElementById(id).options).filter(o=>!['none','custom21'].includes(o.value)).map(o=>o.text)",selector)
            assert all(v.startswith(f'{i:02}. ') for i,v in enumerate(choices,1)),(selector,choices)
        print(lang,len(labels),labels[21])
        assert len(labels)==28 and labels==options('sCornerStyle')[1:]==options('cPattern')[1:29]
        assert all(v.startswith(f'{i:02}. ') and 'Horror' not in v for i,v in enumerate(labels,1))
        assert before==E('JSON.stringify(buildSerializedStudioPayload())')
    assert E("new Set(PATTERN_CATALOG_TSV.slice(0,28).map(({key})=>buildStickerCornerSVG({cornerStyle:key,gold:'#111',accent:'#000'},28,106,1,3))).size") == 28
    assert E("""PATTERN_CATALOG_TSV.slice(0,28).every(({key})=>{
 const xml=renderLayerObjectSvg({kind:'motif',size:100,motif:key,ink:'#000001'},0);
 return xml&&!/undefined|NaN/.test(xml)&&!new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+xml+'</svg>','image/svg+xml').querySelector('parsererror')})""")
    C('#btnLayers')
    p.wait_for_selector('#motifPicker option',state='attached')
    assert options('motifPicker')==labels
    p.select_option('#motifPicker','web20');C('#add21');C('#apply21')
    assert E('stickers[0].objects21.at(-1).motif')=='web20'
    C('#btnLayers');C('[data-panel="Borders"]')
    assert p.locator('.labGrid article').count()==28
    p.fill('#borderSearchInput','22')
    assert p.locator('.labGrid article:visible').count()==1
    C('.labGrid article:visible button')
    p.fill('#borderSearchInput','not a border')
    assert p.is_disabled('#labApply')
    p.fill('#borderSearchInput','蜘蛛')
    C('.labGrid article:visible button');C('#labApply')
    assert E('stickers[0].borderStyle')=='web20'
    p.select_option('#selStudioLang','ja')
    C('#btnLayers');C('[data-panel="Borders"]')
    p.select_option('#groups32','2')
    assert p.locator('.labGrid article:visible').count()==10
    p.select_option("#groups32","0")
    with p.expect_download() as guide:C("#exportPatternGuidePng")
    guide.value.save_as(Path(os.getenv("OUT32",tmp))/"Haku_Border_Guide.png")
    assert p.locator('.patternQuickStrip').count()==28
    assert p.locator('.labGrid article').nth(21).inner_text().strip().endswith('22. 蜘蛛の巣（くものす）')
    C('#labClose')
    assert E('applyLoadedStudioState(JSON.parse(JSON.stringify(buildSerializedStudioPayload())))&&stickers[0].borderStyle==="web20"')
    C('#btnLayers');C('[data-panel="Borders"]')
    p.wait_for_timeout(350)
    p.screenshot(path=str(Path(os.getenv('OUT32',tmp))/'lab32.png'))
    assert not errors
    b.close()
