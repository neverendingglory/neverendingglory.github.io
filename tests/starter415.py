from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for file,width in [('index.html',1340),('dist/index.html',390),('prism_seal_studio_bundled.html',320)]:
  if not (root/file).exists():continue
  p=b.new_page(viewport=dict(width=width,height=840))
  p.set_default_timeout(12000)
  p.context.set_offline(True)
  errors=[]
  p.on('pageerror',lambda err:errors.append(str(err)))
  p.goto((root/file).as_uri())
  E,C=p.evaluate,p.click
  state="JSON.stringify(buildSerializedStudioPayload())"
  if file=='index.html':
   before=E(state)
   assets=E("Object.keys(artAssets)")
   others=E("JSON.stringify([stickers.slice(1),sharedCard])")
  p.click('#createStepNav button:nth-child(2)')
  old=p.input_value('#simpleTitle20')
  C('#btnChooseStarter')
  assert p.locator('#starterHeadsGrid button').count()==8
  for i in range(2,9):
   C('#starterHeadsGrid button:nth-child(%d)'%i)
   assert p.locator('#starterProofBox > svg').count()==1
   assert p.locator('#starterStocksGrid button > span > svg').count()==4
  C('#starterStocksGrid button:nth-child(3)')
  assert E("starterGalleryDialog.scrollWidth<=starterGalleryDialog.clientWidth+1 && document.querySelector('.starter-dialog-body').scrollWidth<=document.querySelector('.starter-dialog-body').clientWidth+1")
  C('#btnStarterReset')
  assert p.is_disabled('#btnStarterApply')
  C('#starterHeadsGrid button:nth-child(3)')
  p.keyboard.press('Escape')
  p.wait_for_selector('#starterGalleryDialog',state='detached')
  if file=='index.html':
   assert E(state)==before
   assert E("Object.keys(artAssets)")==assets
  C('#btnChooseStarter')
  C('#starterHeadsGrid button:nth-child(2)')
  C('#starterStocksGrid button:nth-child(3)')
  C('#btnStarterApply')
  assert p.input_value('#simpleTitle20')==old
  assert p.input_value('#sBorderStyle')=='asanoha'
  assert p.input_value('#selCreateFoil')=='leaf38'
  assert int(p.input_value('#sArtScale'))<=80
  if file=='index.html':
   assert E("JSON.stringify([stickers.slice(1),sharedCard])")==others
   assert E("stickers[0].builder20.Head.n")==0
  C('#btnMainUndo')
  assert p.input_value('#sBorderStyle')=='web20'
  C('#btnChooseStarter')
  C('#starterHeadsGrid button:nth-child(3)')
  C('#btnStarterBuilder')
  p.wait_for_selector('#pieceHead')
  assert p.input_value('#pieceHead')=='Tengu Mask'
  C('#labClose')
  if file=='index.html':
   E('Object.assign(stickers[0],{artLocked:true,lockStock23:true});setStudioLanguage("ja")')
   C('#btnChooseStarter')
   assert '原画' in p.inner_text('#starterDialogTitle')
   assert p.locator('#starterHeadsGrid button:disabled').count()==7
   assert p.locator('#starterStocksGrid button:disabled').count()==3
   assert p.is_disabled('#btnStarterApply')
  assert not errors,errors
  print(file,'passed',flush=True)
  p.close()
