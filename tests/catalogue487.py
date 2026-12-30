"""Offline preview isolation, real touch, filters and applied templates."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for entry in ['index.html','dist/index.html','prism_seal_studio_bundled.html']:
  if not (root/entry).exists():continue
  p=b.new_page(viewport=dict(width=1366,height=900),has_touch=True)
  errors=[]
  p.on('pageerror',lambda e:errors.append(e.stack[:300]))
  p.context.set_offline(True)
  p.set_default_timeout(8000)
  p.goto((root/entry).as_uri())
  C=p.click
  K=p.keyboard.press
  def wait_closed():
   p.wait_for_selector('#catalogue87',state='detached')
   assert not errors,errors
  C('#btnBrowseCollections');p.select_option('#collectionActions','catalogue')
  assert p.locator('#catPages87 button').count()==15
  initial=p.input_value('#sBorderStyle')
  K('ArrowRight')
  assert p.inner_text('#catCount87')=='02 / 15'
  C('#catFaces87 button:nth-child(2)')
  assert p.locator('.current87 .style-trio-preview > svg').count()==3
  C('#catCompare87')
  assert p.is_disabled('#catApply87')
  K('Escape')
  wait_closed()
  assert p.input_value('#sBorderStyle')==initial
  p.select_option('#collectionEraBar','showa')
  found=p.locator('.collection-list > button:not([hidden])').count()
  p.select_option('#collectionActions','catalogue')
  assert p.locator('#catPages87 button').count()==found<15
  C('#catClose87')
  wait_closed()
  C('#labClose')
  C('[data-workspace=Studio]');C('#btnModeHeader')
  C('#studio42 .template-toggle42')
  C('#headerCatalogue')
  assert p.locator('#catPages87 button').count()==6
  C('#catPages87 button:nth-child(5)')
  C('#catFaces87 button:nth-child(3)')
  C('#catApply87')
  wait_closed()
  assert p.get_attribute('[data-showcase=kaijuCrest]','aria-pressed')=='true'
  C('#done42')
  C('#btnModeOfuda')
  C('#ofudaStudioModal .template-toggle42')
  C('#ofudaCatalogue')
  assert p.locator('#catPages87 button').count()==8
  C('#catPages87 button:nth-child(3)')
  C('#catApply87')
  wait_closed()
  assert p.input_value('#osSize')=='48x144' and p.input_value('#osLayout')=='senjafuda'
  C('#ofudaDoneBtn')
  C('[data-workspace=Create]')
  p.set_viewport_size(dict(width=390,height=844))
  C('#btnBrowseCollections');p.select_option('#collectionActions','catalogue')
  p.wait_for_timeout(350)
  s=p.context.new_cdp_session(p)
  box=p.locator('#catViewport87').bounding_box()
  for n,x in enumerate([316,290,255,206,170,145,110,84,None]):
   kind='touchStart' if not n else 'touchEnd' if x is None else 'touchMove'
   s.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[] if not x else [dict(x=x,y=box['y']+100)]))
   p.wait_for_timeout(38)
  p.wait_for_timeout(500)
  assert p.inner_text('#catCount87')!='01 / 15'
  assert p.locator('#catalogue87').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  K('End')
  assert p.inner_text('#catCount87')=='15 / 15'
  C('#catApply87')
  wait_closed()
  assert p.input_value('#sBorderStyle')=='hanabishi'
  print(entry,'passed',flush=True)
  p.close()
 b.close()
