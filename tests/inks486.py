"""Ink drafts, saved swatches, custom colour, undo and mobile layout."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for entry in ['index.html','dist/index.html','prism_seal_studio_bundled.html']:
  if not (root/entry).exists():continue
  p=b.new_page(viewport=dict(width=1440,height=900))
  errors=[]
  p.on('pageerror',lambda e: errors.append(e.stack[:340]))
  p.context.set_offline(True)
  p.set_default_timeout(5000)
  p.goto((root/entry).as_uri())
  C=p.click
  def inks():
   return [p.input_value('#'+k) for k in ('sCol1','sCol2','sAccent','sGold')]
  def closed():
   p.wait_for_selector('#ink86',state='detached')
   assert not errors,errors
  p.click('[data-workspace=Studio]')
  p.click('#btnModeKit')
  p.click('[data-stab=colors]')
  p.wait_for_selector('#studioInkLibrary')
  before=inks()
  C('#studioInkLibrary')
  assert p.locator('#grid86 button').count()==250
  assert p.locator('#ink86').evaluate('e=>e.scrollHeight<=e.clientHeight+1')
  p.fill('#query86','撫子')
  C('#grid86 button')
  C('#star86')
  C('#cancel86')
  closed()
  assert inks()==before
  C('#sCol1')
  C('#tabs86 [data-filter=stars]')
  C('#grid86 button')
  C('#tabs86 [data-filter=pairs]')
  assert p.locator('#grid86 button').count()==12
  C('#channels86 [data-key=gold]')
  C('#grid86 button:first-child')
  C('#channels86 [data-key=accent]')
  p.fill('#clr-color-value','#237086')
  p.press('#clr-color-value','Tab')
  assert '#237086' in p.inner_text('#name86'),p.inner_text('#name86')
  assert inks()==before
  if p.is_enabled('#link86'):C('#link86')
  C('#apply86')
  closed()
  after=inks()
  assert after[0]=='#dc9fb4' and after[2]=='#237086' and after[3]!=before[3],after
  C('#btnMainUndo')
  assert inks()==before
  C('#workspaceTabs [data-workspace=Studio]')
  C('#btnModeKit')
  C('[data-stab=colors]')
  C('#sShadow')
  p.fill('#query86','Kohbai')
  C('#grid86 button')
  C('#apply86')
  closed()
  assert p.input_value('#sShadow')=='#e16b8c'
  C('#studioInkLibrary')
  C('#tabs86 [data-filter=recent]')
  assert p.locator('#grid86 button').count()>=3
  for width in (390,320):
   p.set_viewport_size(dict(width=width,height=780))
   p.wait_for_timeout(120)
   assert p.locator('#ink86').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  p.keyboard.press('Escape')
  closed()
  print(entry,'passed',flush=True)
  p.close()
 b.close()
