from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for file,width in [('index.html',1340),('dist/index.html',390),('prism_seal_studio_bundled.html',320)]:
  p=b.new_page(viewport=dict(width=width,height=840))
  p.set_default_timeout(10000)
  p.context.set_offline(True)
  errors=[]
  p.on('pageerror',lambda err:errors.append(str(err)))
  p.goto((root/file).as_uri())
  C,E=p.click,p.evaluate
  C('#workspaceTabs [data-workspace="Studio"]')
  for panel,n in [('stab-border',6),('stab-text',6),('ctab-style',4),('ctab-front',2),('ctab-back',6),('ctab-header',5)]:
   if panel=='ctab-style':C('#btnModeSpread')
   kind,key=panel.split('-')
   C('[data-'+kind+'="'+key+'"]')
   nav=p.locator('#'+panel+'-nav')
   assert nav.locator('button').count()==n
   assert nav.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
   if key=='border':
    C('#stab-border .folio-card:last-child .folio-collapse-btn')
   for j in range(n):
    btn=nav.locator('button').nth(j)
    btn.click()
    p.wait_for_timeout(65)
    assert btn.get_attribute('aria-current')=='location',(width,panel,j,nav.inner_text())
    assert -1<=nav.bounding_box()['y']<700,(width,panel,j)
   if key=='border':assert p.is_visible('#sBorderW')
   print(file,panel,flush=True)
  C('#btnLayers')
  assert not p.is_visible('#btnLabBack')
  if width>760:
   p.fill('#inpLabFilter','decoration')
   assert p.locator('#labNavRail nav button:visible').count()==4
   p.press('#inpLabFilter','ArrowDown')
   p.keyboard.press('ArrowDown')
   p.keyboard.press('Enter')
   assert 'Crests' in p.inner_text('#lblLabPath')
  else:
   p.select_option('#labMobileMenu','Crests')
  assert p.input_value('#labMobileMenu')=='Crests'
  C('#btnLabBack')
  assert p.input_value('#labMobileMenu')=='Layers'
  assert not p.is_visible('#btnLabBack')
  C('#labClose')
  assert not errors,errors
  p.close()
