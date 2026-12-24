from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
import os,tempfile
root=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for mode in ['index.html','prism_seal_studio_bundled.html','dist/index.html']:
  if not (root/mode).exists(): continue
  p=b.new_page(viewport={'width':1400,'height':940});p.context.set_offline(True);p.set_default_timeout(6500)
  errors=[];req=[]
  p.on('pageerror',lambda e:(errors.append(e),print(e.stack[:360])))
  p.on('request',lambda r:req.append(r.url.split('/')[-1]))
  p.goto((root/mode).as_uri());C=p.click
  p.wait_for_selector('#themes39');assert p.input_value('#selWorkspace')=='Create'
  assert 'crest-paths.js' not in req and 'creatures.js' not in req
  p.fill('#simpleTitle20','KAIRA');assert p.input_value('#sTitleText')=='KAIRA'
  C('#themes39');assert p.locator('.choices39 button').count()==15
  for i in range(15):
   p.locator('.choices39 button').nth(i).click()
   assert p.locator('.duo39>svg').count()==3
   assert p.locator('.duo39 [id$="card-ground"]').count()==2
  C('#before39');C('#after39');C('#pin39');C('#apply39')
  assert p.input_value('#sBorderStyle')=='hanabishi'
  C('#surprise39');C('#save39');C('#shelf39')
  assert p.locator('.choices39 button').count()>=1
  p.select_option('.quick39 select[aria-label="Font"]','Anton');C('.quick39 div:nth-child(2) button');C('#apply39')
  assert p.input_value('#sTitleFont')=='Anton'
  C('#recent39');assert p.locator('.choices39 button').count()>0;C('#labClose')
  with p.expect_download(timeout=25000) as dl:C('#png39')
  dl.value.save_as(tmp+'/preview.png')
  assert Image.open(tmp+'/preview.png').size==(2048,2048)
  C('#find39');p.fill('#query39','choke');p.locator('#results39 button').filter(has_text='Choke').first.click()
  assert p.input_value('#selWorkspace')=='Studio'
  C('#btnSideCard');C('[data-ctab=back]');p.wait_for_timeout(650)
  p.reload();p.wait_for_selector('#ctab-back')
  assert p.input_value('#selWorkspace')=='Studio'
  C('#btnLayers');p.wait_for_selector('#ornamentSelect',state='attached')
  if mode!='prism_seal_studio_bundled.html': assert 'creatures.js' in req and 'crest-paths.js' not in req
  C('[data-panel=Crests]');p.wait_for_selector('#crestTileGrid button')
  assert p.locator('#cHeadEmblem option').count()>=125
  C('#labClose')
  C('#workspaceTabs [data-workspace=Production]');C('#compactToolsBar button:has-text("Card exports")');p.wait_for_selector('#ctab-cexport')
  C('#workspaceTabs [data-workspace=Create]')
  p.set_viewport_size({'width':390,'height':844});C('#themes39');assert p.evaluate('document.querySelector("#pressLab section").scrollWidth')<=390
  assert not errors
  print(mode,'passed',flush=True);p.close()
 b.close()
