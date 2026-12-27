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
  C=p.click
  C('#btnHeaderMenu');C('#btnProjects')
  for name in ('Azure','Birch'):
   p.fill('#inpNewProjectName',name);C('#btnSaveProjectAs')
   p.wait_for_function("n=>document.querySelector('.project-card.is-active-project')?.textContent.includes(n)",arg=name)
  C('.project-card:not(.is-active-project) [data-pact=pin]')
  p.wait_for_selector('.project-card:first-child [data-pact=pin][aria-pressed=true]')
  C('.project-card.is-active-project [data-pact=history]')
  p.fill('#versionName89','First run');C('#snap21')
  saved='#snapshotList section:first-of-type '
  p.wait_for_selector(saved+'.proof89 img')
  C('#labClose');C('#createStepNav button:nth-child(2)');original=p.input_value('#simpleTitle20');p.fill('#simpleTitle20','CHANGED')
  if entry=='index.html':
   p.evaluate("""async()=>{const data=buildSerializedStudioPayload();for(let i=0;i<10;i++){data.stickers[0].titleText='V'+i;await saveStudioSnapshot(data,activeProjectId,true)}}""")
  C('#btnLayers');C('[data-panel=History]')
  C(saved+'.proof89')
  p.wait_for_function("[...document.querySelectorAll('#compare89 img')].filter(i=>i.naturalWidth>0).length===2")
  p.press('#compare89 input','ArrowRight');assert p.input_value('#compare89 input')=='51'
  p.keyboard.press('Escape')
  assert p.input_value('#simpleTitle20')=='CHANGED'
  if entry=='index.html': assert p.locator('#snapshotList section:nth-of-type(2) article').count()==8
  C(saved+'article footer button:nth-child(3)');C('#studioDialogOk')
  p.wait_for_selector('#pressLab',state='hidden')
  assert p.input_value('#simpleTitle20')==original
  C('#btnLayers');C('[data-panel=History]')
  p.wait_for_selector('#snapshotList section:nth-of-type(2) article small:has-text("CHANGED")')
  C(saved+'article footer button:last-child');C('#studioDialogOk')
  p.wait_for_selector('#snapshotList h3:first-child small:has-text("0 / 12")')
  assert not p.locator('#snapshotList article strong:has-text("First run")').count()
  p.wait_for_selector('#snapshotList article small:has-text("CHANGED")')
  assert not errors,errors
  print(entry,'passed')
  p.close()
