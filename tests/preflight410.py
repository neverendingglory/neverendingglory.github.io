from pathlib import Path
import os,tempfile
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w,tempfile.TemporaryDirectory() as tmp:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for file,width in [('index.html',1380),('dist/index.html',390),('prism_seal_studio_bundled.html',320)]:
  p=b.new_page(viewport={'width':width,'height':840})
  p.set_default_timeout(25000)
  p.context.set_offline(True)
  errors=[]
  p.on('pageerror',lambda e:(print(e.stack[:250]),errors.append(str(e))))
  p.on('console',lambda m:print(m.text[:250]) if 'Export task failed' in m.text else None)
  p.goto((root/file).as_uri())
  C=p.click
  E=p.evaluate
  if file=='index.html':
   print(E("""()=>{
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    for(const [value,format] of [['123456789012','EAN13'],['4901234567894','EAN13'],['ABC123','CODE128']]){
      const expected={};
      JsBarcode(expected,value,{format,displayValue:false,width:1,height:40,margin:0});
      const bits=expected.encodings.map(x=>x.data).join('');
      const out=buildBarcodeBarsSVG(value,format,0,0,bits.length+(format==='EAN13'?18:20),10);
      const root=new DOMParser().parseFromString('<svg>'+out+'</svg>','image/svg+xml');
      let pixels=Array(bits.length).fill('0');
      for(const r of root.querySelectorAll('rect')){
        const x=Number(r.getAttribute('x'))-(format==='EAN13'?11:10);
        pixels.fill('1',x,x+Number(r.getAttribute('width')));
      }
      check(pixels.join('')===bits,'barcode sequence');
    }
    check(encodeBarcodeBits('123456789012','EAN13').text==='1234567890128','checksum');
    for(const invalid of ['','ABC','1234567890124'])check(!buildBarcodeBarsSVG(invalid,'EAN13',0,0,28,6).includes('<rect'),'fake bars');
    for(const text of ['赤い月が昇る夜、森にかくれていた怪獣が目を覚ました。小さな妖怪たちも集まってきた。','A long story about a moon monster with a really big appetite who ate the whole moon in one evening.','天狗と鬼。\\n山の守り神。']){
      const r=wrapCardLoreLines(text);
      check(r.lines.length===2 && r.lines.join('').replace(/\\s/g,'')===text.replace(/\\s/g,''),'lost description');
      check(!/^[、。]/u.test(r.lines[1]),'punctuation');
    }
    stickers=createWaveStickers(INITIAL_IDENTITY).slice(0,2);applyDemoMonsterNames();
    sharedCard.showQr=true;
    sharedCard.qrUrl='https://example.org/';
    const copy=stickers[1].cardOverride=structuredClone(sharedCard);
    Object.assign(copy,{qrUrl:'broken',showBarcode:true,barcodeFormat:'EAN13',barcodeVal:'1234',backLore:'鬼'.repeat(95)});
    stickers[1].badgeNum=stickers[0].badgeNum;
    Object.assign(stickers[1],{artLocked:true,artY:-160,artScale:110});
    syncAllControls();renderStageNow();
    return 'Barcode and text checks passed';
   }"""))
   before=E("JSON.stringify(buildSerializedStudioPayload())")
  C('#createStepNav button:last-child')
  C('#moreFinish62 summary')
  C('#btnCreatePreflight')
  p.wait_for_selector('#preflightModal')
  print(file,p.inner_text('#preflightSummary'),flush=True)
  if os.getenv('PREVIEW_DIR'):p.screenshot(path=os.getenv('PREVIEW_DIR')+'/check410-'+str(width)+'.png')
  assert E("preflightResults.scrollWidth<=preflightResults.clientWidth+1")
  if file=='index.html':
   assert E("JSON.stringify(buildSerializedStudioPayload())")==before
   assert E('card===sharedCard && ui.activeIdx===0')
   p.select_option('#selPreflightFilter','error')
   assert 'Barcode' in p.inner_text('#preflightResults') and 'QR needs' in p.inner_text('#preflightResults')
   with p.expect_download() as dl:C('#btnSavePreflightReport')
   dl.value.save_as(tmp+'/check.txt')
   report=Path(tmp+'/check.txt').read_text()
   assert 'share number' in report and 'tightly fitted' in report and 'Live QR scan verified' in report,report[:1200]
   C('#preflightResults [data-index="1"][data-view="back"]')
   assert E('ui.activeIdx===1 && card===stickers[1].cardOverride && ui.mode==="card-back"')
   assert p.is_visible('#ctab-back')
   C('#btnPreflightCheck2') if p.is_visible('#btnPreflightCheck2') else E('runPreflightPrintCheck()')
   C('#preflightResults [data-index="1"][data-view="layout"]')
   p.wait_for_selector('#marks36',state='attached')
   assert p.is_disabled('#art36')
  else:
   C('#btnClosePreflight')
  assert not errors,errors
  p.close()
