import os,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as x:
 b=x.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 p=b.new_page(viewport={'width':1350,'height':950})
 p.context.set_offline(True)
 errors=[]
 p.on('pageerror',lambda e:(print(e.stack),errors.append(e)))
 p.set_default_timeout(15000)
 p.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
 C=p.click
 E=p.evaluate
 C('#layers21');C('[data-panel="Card fit"]')
 def widths():
  return E("""Array.from(document.querySelectorAll('#sizes24 [id$="sticker-pocket"]>rect:first-child'),el=>+el.getAttribute('width'))""")
 assert widths()==[50,50,50]
 assert p.locator('#sizes24 pattern[id$="preview-checker"]').count()==3
 C('#through24')
 assert p.locator('#sizes24 pattern[id$="preview-checker"]').count()==0
 C('#through24')
 C('#adapt24');assert widths()==[50,54,62]
 C('#sizes24 button:last-child')
 if os.getenv('FITOUT'):p.screenshot(path=os.environ['FITOUT']+'/fit24.png')
 C('#guides24');C('#sleeve24')
 assert p.locator('#sizes24 [id$="sleeve-preview"]').count()==0
 assert E('getStickerMm()')==48
 with p.expect_download(timeout=40000) as d:C('#pdf24')
 d.value.save_as(os.getenv('FITOUT',tmp)+'/fit24.pdf')
 C('#use24')
 assert E('getStickerMm()===60&&card.fitPocket24&&pocket24().width===62')
 C('#btnMainUndo');assert E('getStickerMm()===48&&!card.fitPocket24')
 C('#btnMainRedo');assert E('getStickerMm()===60&&card.fitPocket24')
 assert E("""async()=>{
 const a=JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
 card.fitPocket24=false;applyLoadedStudioState(a,{replaceAssets:true});
 const svg=await makeCardSvg('front','sample-',{includeBleed:false});
 const doc=new DOMParser().parseFromString(svg,'image/svg+xml');
 const ok=doc.querySelector('#sample-sticker-pocket rect').getAttribute('width')==='62'&&!doc.querySelector('#sample-sleeve-preview');
 delete a.card.fitPocket24;applyLoadedStudioState(a,{replaceAssets:true});
 return ok&&pocket24().width===50;
 }""")
 p.set_viewport_size({'width':360,'height':780})
 C('#layers21');p.select_option('#menu22','Card fit')
 assert E("labEl('sizes24').scrollWidth<=labEl('sizes24').clientWidth+1")
 assert not errors
 print('Card fit passed')
