from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for path,width in [('index.html',1440),('dist/index.html',390),('prism_seal_studio_bundled.html',320)]:
  p=b.new_page(viewport={'width':width,'height':844})
  errors=[]
  p.context.set_offline(True)
  p.on('pageerror',lambda e:(print(e.stack[:350]),errors.append(str(e))))
  p.set_default_timeout(8000)
  p.goto((root/path).as_uri())
  C=p.click
  C('[data-workspace=Studio]');C('#btnSeriesMenu');C('#btnAddCard');C('[data-workspace=Create]')
  C('#seriesStrip > :first-child')
  top=p.locator('#pressHeader').bounding_box()['y']
  C('#createStepNav button:first-child')
  if width>1024:assert p.locator('#pressHeader').bounding_box()['y']==top
  p.wait_for_function('document.querySelector("#featuredLooksGrid").getBoundingClientRect().bottom<innerHeight')
  C('#createPaletteSwatches button[aria-label^="Benikaba"]')
  assert p.input_value('#sCol1QuickInk')==p.input_value('#sCol1')=='#b5442a'
  if p.is_hidden('#createInkLibrary'):
      p.click('#createInkSettings summary')
  p.fill('#sCol1QuickInk','#123456')
  assert p.input_value('#sCol1')=='#123456'
  if os.getenv('PREVIEW'):p.screenshot(path='/tmp/pal407-'+str(width)+'.png')
  if width==1440:
   p.evaluate("""()=>{sharedCard.brandLeft='ALPHA';stickers[1].cardOverride=structuredClone(sharedCard);stickers[1].cardOverride.brandLeft='BETA';syncAllControls()}""")
  C('[data-workspace=Studio]');C('#btnSeriesMenu');C('#btnComparePair')
  assert not p.is_visible('#touchColourBar')
  p.select_option('#selComparePlate','1')
  for face in ['0','1','2']:
   p.select_option('#selCompareFace',face)
   p.wait_for_timeout(420)
   if os.getenv('PREVIEW'):p.screenshot(path='/tmp/cmp407-'+str(width)+face+'.png')
   rect=p.locator('#stageScroll').bounding_box()
   boxes=p.locator('.compare-column .specimen-mount').evaluate_all('nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON())')
   print(width,face,rect,[(x['x'],x['y'],x['width'],x['height']) for x in boxes],flush=True)
   assert len(boxes)==2
   for item in boxes:
    for k,dim in [('x','width'),('y','height')]:
     assert item[k]>=rect[k]-1 and item[k]+item[dim]<=rect[k]+rect[dim]+1
   if face=='1':
    if width==1440:
     assert 'ALPHA' in p.locator('.card-compare-mount').first.inner_html()
     assert 'BETA' in p.locator('.card-compare-mount').last.inner_html()
    C('#btnSwapCompare')
    p.wait_for_function('document.getElementById("selComparePlate").value==="0"')
    if width==1440:assert p.input_value('#inpStudioBrand')=='BETA'
  C('#btnHeaderExport')
  assert p.text_content('#lblExportActive')==p.text_content('#btnQuickBackPng')
  if width==1440:
   p.evaluate("""()=>{window.copiedSide=null;
    const draw=makeCardPng;
    makeCardPng=async(...args)=>{window.copiedSide=args[0];return draw(...args)};
    Object.defineProperty(navigator,'clipboard',{value:{write:async items=>{
      const blob=await items[0].getType('image/png');
      window.copiedBytes=blob.size;
    }}});
   }""")
   C('#btnCopyPng')
   p.wait_for_function('window.copiedBytes>1000')
   assert p.evaluate('window.copiedSide')=='back'
  else:p.keyboard.press('Escape')
  C('#btnStickerSingle')
  p.wait_for_selector('#selCompareFace',state='hidden')
  assert not errors,errors
  p.close()
