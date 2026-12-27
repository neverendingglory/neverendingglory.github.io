from pathlib import Path
import os,tempfile
from playwright.sync_api import sync_playwright
from PIL import Image
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w,tempfile.TemporaryDirectory() as tmp:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for file,width in [('index.html',1440),('dist/index.html',390),('prism_seal_studio_bundled.html',320)]:
  p=b.new_page(viewport={'width':width,'height':860})
  p.context.set_offline(True)
  p.set_default_timeout(11000)
  errors=[]
  p.on('pageerror',lambda e:(print(e.stack[:270]),errors.append(str(e))))
  p.goto((root/file).as_uri())
  C=p.click
  # Load the 5-Seal Wave starter template via visible controls so all 3 builds start with WANYUDO..KAIJIN
  C('#btnHeaderMenu');C('#btnProjects');C('#projectTemplatesBar button[data-ptpl="wave"]');C('#studioDialogOk')
  p.wait_for_selector('#projectsModal',state='hidden')
  if file=='index.html':
   C('[data-workspace=Studio]');C('#btnSeriesMenu');C('#btnComparePair');C('[data-workspace=Create]')
   p.wait_for_selector('#selComparePlate')
   p.evaluate('window.prev408=stickers.map(s=>s.artRawAssetId)')
   for sel,idx in [('.compare-column:nth-child(2)',1),('[data-gidx="3"]',3)]:
    if idx==3:C('#btnStickerGrid')
    target=p.locator(sel)
    target.wait_for()
    target.evaluate("""(node,i)=>{
      const c=document.createElement('canvas');c.width=c.height=120;
      const g=c.getContext('2d');g.fillStyle=i===1?'#ec5064':'#578cff';g.fillRect(10,10,90,90);
      const d=new DataTransfer();d.items.add(new File([Uint8Array.from(atob(c.toDataURL().split(',')[1]),v=>v.charCodeAt(0))],'test.png',{type:'image/png'}));
      for(const event of ['dragover','drop'])node.dispatchEvent(new DragEvent(event,{dataTransfer:d,bubbles:true,cancelable:true}));
    }""",idx)
    p.wait_for_function('i=>stickers[i].artRawAssetId!==prev408[i] && stickers[i].artScale<=80',arg=idx)
    p.wait_for_timeout(450)
    assert p.evaluate('ui.activeIdx===0 && stickers[0].artRawAssetId===prev408[0]')
   p.evaluate('stickers[3].artLocked=true;window.locked408=stickers[3].artRawAssetId')
   p.locator('[data-gidx="3"]').evaluate("""node=>{
    const d=new DataTransfer();
    d.items.add(new File(['<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><circle cx="50" cy="50" r="40"/></svg>'],'locked.svg',{type:'image/svg+xml'}));
    node.dispatchEvent(new DragEvent('drop',{dataTransfer:d,bubbles:true,cancelable:true}));
   }""")
   p.wait_for_timeout(300)
   assert p.evaluate('stickers[3].artRawAssetId===locked408')
   C('#btnStickerSingle')
   p.evaluate("()=>{ui.autoShimmer=false;stickers[0].backdrop='holo';renderStageNow()}")
   p.wait_for_selector('[data-holo-interactive]')
   assert p.evaluate("""()=>{
    const el=document.querySelector('[data-holo-interactive]');
    const grad=el.querySelector('linearGradient[id$="holoSheen"]');
    const initial=grad.outerHTML;
    el.dispatchEvent(new PointerEvent('pointermove',{clientX:123,clientY:133}));
    const changed=grad.outerHTML!==initial;
    el.dispatchEvent(new PointerEvent('pointerleave'));
    return changed && grad.outerHTML===initial;
   }""")
  C('#btnHeaderMenu');C('#btnProjects')
  for name in ['Azure','Crimson']:
   p.fill('#inpNewProjectName',name);C('#btnSaveProjectAs')
   p.wait_for_selector('.project-card.is-active-project .project-thumb img')
   p.wait_for_function("n=>document.querySelector('.project-card.is-active-project')?.textContent.includes(n)",arg=name)
  p.wait_for_selector('.project-card.is-active-project [data-step="1"]:enabled')
  C('.project-card.is-active-project [data-step="1"]')
  p.wait_for_selector('.project-card.is-active-project [data-index="1"] img')
  if os.getenv('PREVIEW'):p.screenshot(path='/tmp/library408-'+str(width)+'.png')
  print(file,p.locator('#projectsList').evaluate('e=>[e.clientWidth,e.scrollWidth,e.clientHeight]'),flush=True)
  assert p.locator('#projectsList').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  p.select_option('#selProjectSort','name')
  p.wait_for_function("document.querySelector('.project-card')?.textContent.includes('Azure')")
  C('#btnProjectsListView')
  p.fill('#inpProjectFilter','Tengu')
  p.wait_for_timeout(300)
  assert p.locator('.project-card').count()==2
  p.fill('#inpProjectFilter','crim')
  p.wait_for_function("document.querySelectorAll('.project-card').length===1")
  C('#btnCloseProjects')
  assert p.input_value('#simpleTitle20')=='KUBI'
  if file=='index.html':
   C('#createStepNav button:last-child')
   C('#moreFinish62 summary')
   with p.expect_download(timeout=30000) as dl:C('#btnCreateSocialMockup')
   dl.value.save_as(tmp+'/mockup.png')
   assert Image.open(tmp+'/mockup.png').size==(1200,1200)
  assert not errors,errors
  p.close()
