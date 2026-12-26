from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for file,width in [('index.html',1340),('dist/index.html',390),('prism_seal_studio_bundled.html',320)]:
  p=b.new_page(viewport=dict(width=width,height=840))
  p.set_default_timeout(16000)
  p.context.set_offline(True)
  errors=[]
  p.on('pageerror',lambda err:errors.append(str(err)))
  p.goto((root/file).as_uri())
  E,C=p.evaluate,p.click
  C('[data-workspace="Studio"]')
  C('[data-workspace="Create"]')
  p.wait_for_timeout(180)
  for lang in ['ja','zh-TW','zh-CN','ko','th','en']:
   E("""lang=>{selStudioLang.value=lang;selStudioLang.dispatchEvent(new Event('change'))}""",lang)
   p.wait_for_timeout(90)
   assert E('createStepNav.scrollWidth<=createStepNav.clientWidth+1 && [...createStepNav.children].every(b=>b.scrollWidth<=b.clientWidth+1)'),(width,lang)
   assert E('document.documentElement.scrollWidth<=innerWidth'),(width,lang)
  E("btnToggleTheme.click()")
  for i,target in [(2,'#featuredLooksGrid'),(3,'#inpCreateQrUrl'),(4,'#btnDownloadSticker'),(1,'#btnCreateUpload')]:
   btn=p.locator('#createStepNav button').nth(i-1)
   btn.press('Enter')
   p.wait_for_timeout(160)
   assert btn.get_attribute('aria-current')=='step',(width,i)
   assert E("""id=>{
     const rect=document.querySelector(id).getBoundingClientRect();
     const nav=createStepNav.getBoundingClientRect();
     return nav.top>=-1 && rect.top>=nav.bottom-1 && rect.bottom<=innerHeight+1;
   }""",target),(width,i)
  C('#createStepNav button:nth-child(2)');C('#btnBrowseCollections')
  assert E("""()=>{
    const icons=Array.from(document.querySelectorAll('#labNavRail nav [data-panel]'),b=>b.style.getPropertyValue('--tool-icon'));
    return icons.length===34 && new Set(icons).size===34 && !icons.includes('');
  }""")
  if width>760:
   assert E("getComputedStyle(labNavRail).backgroundColor===getComputedStyle(labNavRail.querySelector('nav')).backgroundColor")
   p.fill('#inpLabFilter','foil')
   assert p.locator('#labNavRail nav button:visible').count()==2
  assert not errors,errors
  print(file,'passed',flush=True)
  p.close()
