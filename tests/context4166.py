"""Desktop sidebar follows canvas selection without editing the project."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for entry in ['index.html','dist/index.html','prism_seal_studio_bundled.html']:
  if not (root/entry).exists():continue
  p=b.new_page(viewport=dict(width=1440,height=920),has_touch=True)
  errors=[]
  p.on('pageerror',lambda e:errors.append(e.stack[:300]))
  p.context.set_offline(True)
  p.set_default_timeout(7000)
  p.goto((root/entry).as_uri())
  C=p.click
  p.wait_for_selector('#previewMount svg')
  p.wait_for_timeout(350)
  def pt(x,y):
   p.wait_for_timeout(250)
   a=p.locator('[data-drag-sticker]').first.bounding_box()
   return a['x']+x*a['width'],a['y']+y*a['height']
  p.locator('#previewMount g[id$="qr-code"]').first.click(force=True)
  p.wait_for_selector('#quick88[data-part=qr]')
  assert p.is_visible('#inpCreateQrUrl')
  p.fill('#quick88 [data-control=cQrUrl]','https://example.com/kubi')
  assert p.input_value('#inpCreateQrUrl')==p.input_value('#cQrUrl')=='https://example.com/kubi'
  C('#quick88 footer button:last-child')
  assert p.evaluate('document.activeElement.id')=='inpCreateQrUrl'
  p.mouse.click(*pt(.5,.185))
  assert p.is_visible('#simpleTitle20')
  p.keyboard.press('Escape')
  C('#workspaceTabs [data-workspace="Studio"]')
  p.evaluate("document.getElementById('cMirrorHeader').click()");p.wait_for_timeout(500)
  undo=p.is_disabled('#btnMainUndo')
  def check(id):
   p.wait_for_timeout(350)
   assert not p.is_visible('#quick88')
   control=p.locator('#'+id+'.jump-focus-pulse')
   assert control.is_visible(),id
   rect=control.bounding_box()
   assert 0<rect['y']<920-rect['height'],(id,rect)
   assert p.is_disabled('#btnMainUndo')==undo
  for x,y,id in [(.5,.5,'sArtScale'),(.5,.185,'sTitleText'),(.84,.19,'sBadgeNum'),(.22,.24,'sCrestMode'),(.05,.6,'sBorderStyle'),(.13,.45,'sCenterFillMode')]:
   if id=='sBorderStyle':
    p.locator('[data-drag-sticker] g[id$="-border-frame"] > rect').nth(2).click(force=True)
   else:
    p.mouse.click(*pt(x,y))
   check(id)
  for sel,id in [('g[id="card-header"] text','cBrandLeft'),('g[data-back-title] text','cBackTitle'),('g[id$="qr-code"]','cQrUrl')]:
   p.locator('#previewMount '+sel).first.click(force=True)
   check(id)
  p.evaluate("""()=>{
    card.logoLeftAssetId=card.logoRightAssetId=registerArtAsset('data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40"/></svg>'));
    const mode=document.getElementById('cHeaderMode');
    mode.value='logos';mode.dispatchEvent(new Event('change'));
  }""")
  p.wait_for_timeout(450)
  for i,id in enumerate(['cLogoLScale','cLogoRScale']):
   p.locator('#previewMount g[id="card-header"] image').nth(i).click(force=True)
   check(id)
  a=pt(.5,.5)
  p.mouse.move(*a)
  p.mouse.down()
  p.mouse.move(a[0]+32,a[1]+24,steps=6)
  p.mouse.up()
  p.wait_for_timeout(350)
  assert p.is_visible('#cLogoRScale') and int(p.input_value('#sArtX'))>0
  assert not errors,errors
  print(entry,'context4166 passed')
  p.close()
 b.close()
