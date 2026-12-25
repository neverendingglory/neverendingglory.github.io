"""Header Studio browser and print regression checks."""
from pathlib import Path
import os, tempfile, zipfile, json, xml.etree.ElementTree as ET
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 p=b.new_page(viewport=dict(width=1340,height=890))
 p.set_default_timeout(18000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('dialog',lambda d:(print(d.message),errors.append(d.message),d.dismiss()))
 p.context.set_offline(True)
 p.goto((root/'index.html').as_uri())
 C=p.click;E=p.evaluate
 assert E("!card.hcAgeNote&&!card.hcCautionBody&&!card.barcodeVal&&!card.barcodePrice")
 assert E("""()=>{const old=card;try{
 card={...old,hcSize:'custom',hcCustomW:60,hcCustomH:50,hcHoleType:'round',hcShowBackQr:true,qrUrl:'https://example.org',hcAgeNote:'15+',hcCautionBody:'ご注意ください。'.repeat(18)};
 return checkHeader42().includes('copy')&&geometry42().diameter===6
 }finally{card=old}}""")
 C('#compactToolsBar .launch42')
 C('[data-design=retro]')
 def tab(i):C('.right42 nav button:nth-child(%d)'%i)
 def select(key,value):p.select_option('#studio42 [data-key='+key+']',value)
 assert E("Array.from(document.querySelectorAll('#controls42 select')).every(s=>s.selectedOptions[0]?.textContent)")
 tab(1);select('hcSize','122x100');select('hcHoleType','euro');select('hcStapleCount','0')
 select('bagLink42','no')
 p.fill('[data-key=hcBagWidth42]','120')
 assert E("geometry42().bag===120&&geometry42().positions.length===0&&normalizeCardState(JSON.parse(JSON.stringify(card))).hcStapleCount===0")
 tab(3);select('hcBackLayout','blocks')
 p.fill('[data-key=hcStory42]','夜の峠に、炎の車輪が現れる。')
 p.check('[data-key=hcShowBackQr]')
 p.fill('[data-key=qrUrl]','https://example.org')
 tab(2);p.fill('[data-key=hcJP42]','輪入道');select('hcLang42','both')
 p.wait_for_timeout(450)
 if os.getenv('HEADER_SCREEN'):p.screenshot(path=os.environ['HEADER_SCREEN'])
 def download(btn):
  print(btn,E('checkHeader42()'),errors)
  with p.expect_download(timeout=30000) as dl:C(btn)
  f=Path(tmp)/dl.value.suggested_filename;dl.value.save_as(f);return f
 assert download('#proof42').read_bytes().startswith(b'%PDF')
 for master in [False,True]:
  if master:C('#freeze42')
  with zipfile.ZipFile(download('#zip42')) as z:
   rows=json.loads(z.read('packaging/headers/manifest.json'))
   assert len(rows)==(1 if master else E('stickers.length'))
   assert rows[0]['foldedMM']==[122,50]
   for f in z.namelist():
    if f.endswith('.svg'):
     data=z.read(f);ET.fromstring(data)
     if f.endswith('-finishing.svg'):assert b'scale(1 -1)' in data and b'SCORE' in data
     if f.endswith('-art.svg'):assert b'PUNCH' not in data and b'CUT"' not in data
 assert E("!!card.hcFrozen42 && ui.activeIdx===0")
 C('[data-mode=bag]');p.wait_for_selector('#png25:enabled')
 C('#labClose')
 p.set_viewport_size(dict(width=390,height=810));E('openHeader42()')
 assert E("document.querySelector('#studio42').scrollWidth<=390")
 C('#done42')
 assert E('''()=>{
 const saved=JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
 const legacy=structuredClone(saved);
 for(const k of Object.keys(legacy.card))if(k.endsWith('42'))delete legacy.card[k];
 applyLoadedStudioState(legacy,{replaceAssets:true});
 if(card.hcDesign42||card.hcStory42)return false;
 applyLoadedStudioState(saved,{replaceAssets:true});
 return card.hcJP42==='輪入道'&&card.hcStapleCount===0&&!!getArtAsset(card.hcFrozen42)&&card.hcBagWidth42===120
 }''')
 assert not errors,errors
 print('PASS')
