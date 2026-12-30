from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for entry in ['index.html','dist/index.html','prism_seal_studio_bundled.html']:
  if not (root/entry).exists():continue
  p=b.new_page(viewport=dict(width=1400,height=900))
  errors=[];p.on('pageerror',lambda e:errors.append(e.stack[:300]))
  p.context.set_offline(True);p.set_default_timeout(8500)
  p.goto((root/entry).as_uri())
  p.wait_for_selector("#previewMount svg")
  assert not p.locator('#previewMount path[d*="NaN"]').count()
  C=p.click
  C('#btnHeaderMenu');C('#btnProjects')
  for name in ('Azure','Birch'):
   p.fill('#inpNewProjectName',name);C('#btnSaveProjectAs')
   p.wait_for_function("n=>document.querySelector('.project-card.is-active-project')?.textContent.includes(n)",arg=name)
  C('#btnCloseProjects')
  C('#btnShuffleStyle')
  C('[data-workspace=Studio]')
  C('#shelf90')
  row='#drawer90 .items90>div'
  p.locator(row).filter(has_text='Azure').locator('button').click()
  C('#shelf90')
  p.wait_for_selector(row+' button:disabled:has-text("Azure")')
  def tab(n): C('#drawer90 nav button:nth-child('+str(n)+')')
  keys=[]
  for i in (3,4,5):
   tab(i)
   star=p.locator('[data-star]').nth(1)
   keys.append(star.get_attribute('data-star'))
   star.click()
   assert star.get_attribute('aria-pressed')=='true'
  p.locator('[data-star^="o/"]').first.click()
  p.keyboard.press('Escape')
  p.reload()
  p.wait_for_selector('#previewMount svg')
  C('#shelf90');tab(2)
  assert p.locator('[data-star][aria-pressed=true]').count()==4
  def choose(key):
   p.locator('[data-star="'+key+'"]').locator('..').locator('button').first.click()
  for k in keys[:2]:
   choose(k)
   sel,val=k.split('/',1)
   assert p.input_value('#'+sel)==val
   C('#shelf90');tab(2)
  choose(keys[2])
  p.click('#studio42 .template-toggle42')
  p.wait_for_selector('#studio42 [data-showcase="'+keys[2][2:]+'"][aria-pressed=true]')
  p.select_option('#studio42 .switch90','ofuda')
  p.select_option('#ofudaStudioModal .switch90','kit')
  p.wait_for_selector('#simpleTitle20')
  C('#shelf90');tab(2)
  p.locator('[data-star^="o/"]').first.locator('..').locator('button').first.click()
  p.click('#ofudaStudioModal .template-toggle42')
  p.wait_for_selector('#ofudaStudioModal [data-ofuda-tpl][aria-pressed=true]')
  p.select_option('#ofudaStudioModal .switch90','header-card')
  p.select_option('#studio42 .switch90','kit')
  p.wait_for_selector('#simpleTitle20')
  assert not errors,errors
  print(entry,'passed')
  p.close()
