from pathlib import Path
import os,tempfile,base64
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw,tempfile.TemporaryDirectory() as tmp:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for file,width in [('index.html',1440),('dist/index.html',390),('prism_seal_studio_bundled.html',1350)]:
  p=b.new_page(viewport={'width':width,'height':850})
  p.context.set_offline(True)
  p.set_default_timeout(12000)
  errors=[]
  p.on('pageerror',lambda e:(print(e.stack[:380]),errors.append(str(e))))
  p.goto((root/file).as_uri())
  C=p.click
  C('#btnHeaderExport')
  assert not p.is_visible('#btnQuickExport')
  assert p.is_visible('#btnQuickStickerSvg') and p.is_visible('#btnQuickCardPdf')
  if os.getenv('PREVIEW'):p.screenshot(path='/tmp/export406-'+str(width)+'.png')
  if width==390:
   assert p.locator('#menuExportPopover').bounding_box()['x']>=0
   p.keyboard.press('Escape')
   C('#btnLayers')
   assert p.locator('#labMobileMenu optgroup').count()==7
   p.select_option('#labMobileMenu','Builder')
   p.wait_for_selector('#useMonster20')
  else:
   if width==1440:
    for key in ['btnQuickStickerSvg','btnQuickCardPdf']:
     if key=='btnQuickCardPdf':
      p.evaluate("()=>{const e=document.querySelector('#selCardDpi');e.add(new Option(150,150));e.value=150}")
      C('#btnHeaderExport')
     with p.expect_download(timeout=30000) as d:C('#'+key)
     f=Path(tmp)/key
     d.value.save_as(f)
     data=f.read_bytes()
     if key=='btnQuickStickerSvg':assert b'<svg' in data[:1000]
     else:
      assert data.startswith(b'%PDF')
      assert p.evaluate("async bytes=>(await PDFLib.PDFDocument.load(Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)))).getPageCount()",base64.b64encode(data).decode())==2
   else:p.keyboard.press('Escape')
   C('[data-workspace=Studio]')
   C('#sumBorderGallery')
   q=p.locator('#sBorderStyleGallerySearch')
   q.fill('web20')
   assert p.locator('#sumBorderGallery + div [data-value]:visible').count()==1
   q.press('Enter')
   assert p.input_value('#sBorderStyle')=='web20'
   q.press('Escape')
   C('[data-stab=text]')
   C('#sumFontGallery')
   p.select_option('#selStudioLang','ja')
   C('#sumFontGallery [data-sz=l]')
   assert p.locator('body').get_attribute('data-gal-size')=='l'
   p.select_option('#selStudioLang','en')
   q=p.locator('#sTitleFontGallerySearch')
   q.fill('Anton')
   q.press('Enter')
   assert p.input_value('#sTitleFont')=='Anton'
   if os.getenv('PREVIEW'):p.screenshot(path='/tmp/gallery406.png')
   C('#btnLayers')
   p.fill('#inpLabFilter','xyzxyzxyz')
   assert p.is_visible('#labNavRail small')
   p.press('#inpLabFilter','Escape')
   assert p.locator('#labNavRail strong:visible').count()==7
  assert not errors,errors
  print(file,'passed',flush=True)
  p.close()
