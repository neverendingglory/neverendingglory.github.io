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
    C('#btnLayers');C('[data-panel="Builder"]')
    p.click('#ccCatBar95 button[data-cc-cat="Eyes"]'); p.select_option('#pieceEyes','Hitotsume (One-Eye)')
    p.click('#ccCatBar95 button[data-cc-cat="Mouth"]'); p.select_option('#pieceMouth','Fierce Roar')
    p.click('#ccCatBar95 button[data-cc-cat="Nose"]'); p.select_option('#pieceNose','None')
    p.click('#ccGroupBar95 button[data-cc-group="gear"]'); p.click('#ccCatBar95 button[data-cc-cat="Extras"]'); p.select_option('#pieceExtras','Hitodama Wisps')
    C('#useMonster20')
    E("""async()=>{Object.assign(stickers[0],{titleText:'KAIRA',titleFont:'Anton',titleY:195,titleSize:145,crestShape:'hanko',kanjiText:'首',backdrop:'holo',holoStyle:'prism',centerFillMode:'wash',centerFillCol:'#fff1bb',centerFillOp:39,col1:'#f6b452',col2:'#c32378',titleFill:'sunset',borderFill:'gold-grad',cornerStyle:'web20'});syncAllControls();await loadActiveFonts();renderStageNow()}""")
    print(E("[Object.keys(localFontFaces),document.getElementById('fitInfo31').textContent]"))
    for auto in [False,True]:
        E("v=>{stickers[0].autoTitle31=v;renderStageNow()}",auto)
        with p.expect_download() as dl:
            E("""async()=>downloadBlob(await makeStickerPng(0,1600,false,false),'x.png')""")
        dl.value.save_as(Path(os.getenv('OUT31',tmp))/('KAIRA.png' if auto else 'before31.png'))
    E("document.getElementById('room31').click()")
    assert E("stickers[0].artScale<94 && !!document.querySelector('#previewMount [data-conflict31=\"0\"]')")
    with p.expect_download() as project:
        E("""()=>{ui.exportTransparent=false;stickers[0].name='KAIRA';downloadBlob(new Blob([JSON.stringify(buildSerializedStudioPayload())],{type:'application/json'}),'KAIRA.json')}""")
    project.value.save_as(Path(os.getenv('OUT31',tmp))/'KAIRA.json')
    with p.expect_download() as dl:
        E("""async()=>downloadBlob(await makeStickerPng(0,1600,false,false),'x.png')""")
    dl.value.save_as(Path(os.getenv('OUT31',tmp))/'room31.png')
    E("Object.assign(stickers[0],{artScale:94,artY:76})")
    rows=E("""async()=>{
 const rows=[];
 for(const params of [{},{titleText:'A',titleSize:190,arch:55,titleJitter:true},{titleText:'LONG NAME FOR TESTING',titleY:130,arch:-30},{titleFont:'Dela Gothic One',jpName29:'輪入道',titleText:'輪入道',letterMode29:'ja',reading29:'わにゅうどう'},{titleFont:'Alfa Slab One',subTitleText:'FIRST EDITION',titleY:260},{titleText:'KAIRA',borderW:1.6,arch:50,outline:30,extrude:35}]){
 const s={...stickers[0],...params};
 await document.fonts.load("100px '"+s.titleFont+"'",s.titleText);
 const svg=renderStickerSVG(s,'pixel-',{includeArt:false,includeBackdrop:false,widthAttr:1000,heightAttr:1000,layers:{title:true,art:false,border:false,crestBadge:false}});
 const c=await svgStringToCanvas(await injectEmbeddedFontsIntoSvg(svg,getStickerFontSpecs(s)),1000,1000);
 const d=c.getContext('2d').getImageData(0,0,1000,1000).data;
 let left=1000,right=0,top=1000,bottom=0;
 for(let i=0;i<1e6;i++)if(d[4*i+3]>25){
  const x=i%1000,y=Math.floor(i/1000);left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
 }
 rows.push([s.titleText,left,right,top,bottom,28+50*s.borderW,svg.match(/data-fit31=".*?"/)?.[0]]);
 }
 return rows;
 }""")
    print(rows)
    for title,left,right,top,bottom,frame,fit in rows:
        assert 255<left<right<768 and frame+3<top<bottom<219,title
    E("()=>{stickers[0].artY=-80;renderStageNow()}")
    assert E("!!document.querySelector('#previewMount [data-conflict31=\"1\"]')")
    E("document.querySelector('#room31').click()")
    assert E("stickers[0].artScale<94")
    E("document.getElementById('sAutoTitle31').click()")
    assert E("stickers[0].autoTitle31===false")
    E("document.getElementById('sAutoTitle31').click()")
    assert E("stickers[0].autoTitle31===true")
    assert E("""()=>{const a=stickers[0],tag=o=>renderStickerSVG(a,'layer-',o).match(/data-fit31="[^>]+/)[0];
 return tag({includeArt:true})===tag({includeArt:false,layers:{art:false,crestBadge:false,border:false,title:true}})&&renderCardFrontSVG('card-',{showSleeve:true}).includes(tag({includeArt:true}))}""")
    assert not errors
    b.close()
