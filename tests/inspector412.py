from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for file,width in [('index.html',1340),('dist/index.html',390),('prism_seal_studio_bundled.html',320)]:
  p=b.new_page(viewport=dict(width=width,height=840))
  p.set_default_timeout(12000)
  p.context.set_offline(True)
  errors=[]
  p.on('pageerror',lambda err:errors.append(str(err)))
  p.goto((root/file).as_uri())
  C,E=p.click,p.evaluate
  if file=='index.html': before=E('JSON.stringify(buildSerializedStudioPayload())')
  C('#createStepNav button:nth-child(2)');C('#btnBrowseCollections')
  for i in '123':
   p.select_option('#selCollectionCompare',i)
   assert p.locator('.collection-split-compare figure > svg').count()==2
   assert E('document.querySelector(".collection-split-compare").scrollWidth <= innerWidth')
   assert not p.is_visible('#btnProofBefore')
  C('.collection-list button:nth-child(2)')
  assert p.input_value('#selCollectionCompare')=='3'
  assert p.is_visible('.collection-split-compare')
  if width<761:assert 0<=p.locator('#selCollectionCompare').bounding_box()['y']<500
  p.select_option('#selCollectionCompare','0')
  C('#btnProofBefore')
  assert p.locator('#collectionProofArt .style-trio-preview > svg').count()==3
  C('#labClose')
  if file=='index.html': assert before==E('JSON.stringify(buildSerializedStudioPayload())')
  C('#workspaceTabs [data-workspace="Studio"]')
  C('[data-stab="colors"]')
  for i in [2,4,5,6,1,3]:
   C('#artSectionNav button:nth-child(%d)'%i)
   p.wait_for_timeout(90)
   assert p.get_attribute('#artSectionNav button:nth-child(%d)'%i,'aria-current')=='location',(file,i)
  print(file,p.locator('#headPlacementCard').bounding_box(),flush=True)
  assert E('artSectionNav.scrollWidth<=artSectionNav.clientWidth+1')
  assert E('sArtScale.getBoundingClientRect().top>=artSectionNav.getBoundingClientRect().bottom')
  C('#headSizeQuickBar [data-step="5"]')
  assert p.input_value('#sArtScale')=='85'
  C('#headSizeQuickBar [data-step="0"]')
  assert p.input_value('#sArtScale')=='80'
  if file=='index.html':
   p.select_option('#selStudioLang','ja')
   assert '配置' in p.inner_text('#artSectionNav')
  assert not errors,errors
  p.close()
