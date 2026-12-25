"""Check direct edits without workspace jumps, history noise or drag conflicts."""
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
  def hit(x,y,kind):
   p.mouse.click(*pt(x,y))
   p.wait_for_selector('#quick88[data-part='+kind+']')
   assert p.input_value('#selWorkspace')=='Create'
   assert p.locator('#quick88').evaluate('e=>{const b=e.getBoundingClientRect();return b.left>=0 && b.right<=innerWidth && b.bottom<=innerHeight}')
  def field(id):return '#quick88 [data-control='+id+']'
  undo=p.is_disabled('#btnMainUndo')
  hit(.5,.5,'art')
  assert p.is_disabled('#btnMainUndo')==undo
  p.press(field('sArtScale'),'ArrowRight')
  assert p.input_value('#sArtScale')==p.input_value(field('sArtScale'))!='80'
  C('#quick88 footer button:first-child')
  assert p.is_disabled(field('sArtScale'))
  C('#quick88 footer button:first-child')
  p.keyboard.press('Escape')
  assert not p.is_visible('#quick88')
  hit(.5,.185,'name')
  p.fill(field('sTitleText'),'YOKAI')
  assert p.input_value('#simpleTitle20')==p.input_value('#sTitleText')=='YOKAI'
  hit(.84,.19,'badge')
  p.fill(field('sBadgeNum'),'22')
  assert p.input_value('#inpCreateBadgeNum')=='22'
  hit(.22,.24,'crest')
  p.fill(field('sKanjiText'),'鬼')
  assert p.input_value('#sKanjiText')=='鬼'
  hit(.04,.6,'frame')
  p.press(field('sBorderW'),'ArrowLeft')
  assert p.input_value('#sBorderW')==p.input_value(field('sBorderW'))
  hit(.13,.45,'paper')
  C('#quick88 [data-stock=white]')
  assert not p.is_visible(field('sHoloStyle'))
  C('#quick88 [data-stock=holo]')
  assert p.is_visible(field('sHoloStyle'))
  C('#quick88 header button')
  p.locator('#previewMount [id="card-header"] text').first.click()
  p.fill(field('cBrandLeft'),'NEKO PRESS')
  assert p.input_value('#inpStudioBrand')=='NEKO PRESS'
  C('#quick88 header button')
  a=pt(.5,.5)
  p.mouse.move(*a)
  p.mouse.down()
  p.mouse.move(a[0]+32,a[1]+24,steps=6)
  p.mouse.up()
  assert not p.is_visible('#quick88') and int(p.input_value('#sArtX'))>0
  p.mouse.dblclick(*pt(.5,.185))
  p.wait_for_selector('.inline-title-editor')
  assert not p.is_visible('#quick88')
  p.keyboard.press('Escape')
  C('#lblStickerModeBtn')
  p.set_viewport_size(dict(width=390,height=844))
  p.wait_for_timeout(500)
  p.touchscreen.tap(*pt(.5,.5))
  p.wait_for_selector('#quick88')
  assert p.locator('#quick88').evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight && e.scrollWidth<=e.clientWidth+1')
  assert not errors,errors
  print(entry,'passed',flush=True)
  p.close()
 b.close()
