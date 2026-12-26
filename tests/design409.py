from pathlib import Path
import os,tempfile
from playwright.sync_api import sync_playwright
from PIL import Image
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(Path(__file__).resolve().parents[1])))
Thread(target=server.serve_forever,daemon=True).start()
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w,tempfile.TemporaryDirectory() as tmp:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for path,width in [('index.html',1440),('dist/index.html',390),('prism_seal_studio_bundled.html',1320)]:
  p=b.new_page(viewport={'width':width,'height':880})
  p.set_default_timeout(11000)
  if path.endswith('bundled.html'):p.context.set_offline(True)
  errors=[]
  p.on('pageerror',lambda e:(print(e.stack[:260]),errors.append(str(e))))
  p.on('console',lambda m:print(m.text[:180]) if m.type=='error' else None)
  p.goto((root/path).as_uri() if path.endswith('bundled.html') else f'http://127.0.0.1:{server.server_port}/{path}')
  C=p.click
  E=p.evaluate
  p.wait_for_selector('#btnCreateSetMockup',state='attached')
  if path=='index.html':
   assert E("""()=>{
     const s={...stickers[0],artShadow:0,artRot:0,artCleanAssetId:'test409',titleSize:186,subTitleText:'FIRST EDITION'};
     const image=createCanvas(400,400);
     const g=image.getContext('2d');
     g.fillRect(30,135,340,130);
     artAssets.test409=image.toDataURL();
     measureHeadBounds(s,image);
     fitDefaultHead(s);
     const wide=s.artScale===80 && s.headBoundsCache.top<.2;
     g.fillRect(34,0,8,150);
     measureHeadBounds(s,image);
     fitDefaultHead(s);
     const tall=s.headBoundsCache.top===.5&&s.artScale<=80&&labPreview(s).includes('data-conflict31="0"');
     delete artAssets.test409;
     return wide && tall;
   }""")
  C('#createStepNav button:nth-child(2)');C('[data-look="0"]')
  C('#btnMatchCardColors')
  p.wait_for_function("document.getElementById('cPalettePreset').value==='sync'")
  assert p.input_value('#cPalettePreset')=='sync'
  C('#btnLayers')
  def panel(name):
   if width<760:p.select_option('#labMobileMenu',name)
   else:C('[data-panel="'+name+'"]')
  panel('Lettering')
  p.select_option('#pair29','brush')
  assert p.input_value('#font29')=='Yuji Boku'
  C('#use29')
  assert p.input_value('#sTitleFill')=='gold'
  C('#btnLayers')
  panel('Rarity')
  assert not p.is_checked('#tierInk37')
  C('#tierInk37')
  C('.labGrid article:nth-child(5) button')
  C('#labApply')
  assert p.input_value('#sTitleFill')=='chrome'
  if path=='index.html':before=E('JSON.stringify(buildSerializedStudioPayload())')
  C('#createStepNav button:last-child')
  C('#moreFinish62 summary')
  with p.expect_download(timeout=35000) as dl:C('#btnCreateSetMockup')
  f=Path(os.getenv('PREVIEW_DIR',tmp))/('set409-'+str(width)+'.png')
  dl.value.save_as(f)
  im=Image.open(f)
  assert im.size==(1800,1200)
  for x in [348,916,1476]:
   img=im.crop((x-200,450,x+200,850)).convert('L')
   low,high=img.getextrema()
   assert high-low>100
  if path=='index.html':assert E('JSON.stringify(buildSerializedStudioPayload())')==before
  assert not errors
  print(path,'passed',flush=True)
  p.close()

server.shutdown()
