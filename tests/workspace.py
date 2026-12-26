from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for file in ['index.html','dist/index.html','prism_seal_studio_bundled.html']:
  if not (root/file).exists():continue
  p=b.new_page(viewport={'width':1280,'height':620},has_touch=True)
  p.set_default_timeout(8000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto((root/file).as_uri())
  p.wait_for_selector('#inpStudioBrand')
  C=p.click
  E=p.evaluate
  p.fill('#inpStudioBrand','Rampage Works')
  p.wait_for_timeout(850)
  assert [p.input_value(k) for k in ['#cBrandLeft','#cBackTitle','[data-cfield=value][data-cidx="0"]']]==['Rampage Works']*3
  C('#btnMainUndo')
  assert p.input_value('#inpStudioBrand')!='Rampage Works'
  C('#btnMainRedo')
  for mode in ['Studio','Production','Create']:
   C('#workspaceTabs [data-workspace='+mode+']')
   assert E("document.body.dataset.workspace")==mode
   assert p.input_value('#cBrandLeft')=='Rampage Works'
  def pos():
   return p.locator('#previewMount').bounding_box()
  def checkfit():
   p.wait_for_timeout(500)
   box=p.locator('#stageScroll').bounding_box()
   a=pos()
   print(file,box,a,flush=True)
   for x,size in [('x','width'),('y','height')]:
    assert abs(a[x]+a[size]/2-box[x]-box[size]/2)<2 and a[size]<=box[size]
  checkfit()
  for i in [1,0]:
   if i==0:C('#panDesk')
   a=pos()
   art=[p.input_value('#sArtX'),p.input_value('#sArtY')]
   p.locator('.specimen-mount').nth(i).hover()
   pt=p.locator('.specimen-mount').nth(i).bounding_box()
   p.mouse.down()
   p.mouse.move(pt['x']+pt['width']/2-85,pt['y']+pt['height']/2+44,steps=5)
   p.mouse.up()
   assert abs(pos()['x']-a['x']+85)<2 and abs(pos()['y']-a['y']-44)<2
   assert [p.input_value('#sArtX'),p.input_value('#sArtY')]==art
   C('#btnZoomFit')
   checkfit()
  p.set_viewport_size(dict(width=390,height=844))
  checkfit()
  active=p.inner_text('#stageSubInfo')
  session=p.context.new_cdp_session(p)
  a=pos()
  for kind,x in [('touchStart',225),('touchMove',152),('touchEnd',None)]:
   session.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[dict(x=x,y=a['y']+70)] if x else []))
  assert pos()['x']<a['x']-60 and p.inner_text('#stageSubInfo')==active
  C('#fitMobile')
  checkfit()
  C('#btnModeCardFront')
  for selector in ['#btnModeSpread','#btnModeCardFront','#btnModeCardBack','#lblStickerModeBtn']:
   C(selector)
   checkfit()
  assert not errors,errors
  p.close()
