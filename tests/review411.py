from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for file,width in [('index.html',1380),('index.html',390),('index.html',320)]:
  p=b.new_page(viewport={'width':width,'height':840})
  p.set_default_timeout(25000)
  p.context.set_offline(True)
  errors=[]
  p.on('pageerror',lambda e:(print(e.stack[:250]),errors.append(str(e))))
  p.on('console',lambda m:print(m.text[:250]) if 'Export task failed' in m.text else None)
  p.goto((root/file).as_uri())
  C=p.click
  E=p.evaluate
  E("""()=>{
    stickers=createWaveStickers(INITIAL_IDENTITY).slice(0,3);applyDemoMonsterNames();
    stickers.forEach(s=>Object.assign(s,{artScale:110,titleText:'KA',artY:-160}));
    stickers[2].artLocked=true;
    syncAllControls();renderStageNow();commitHistoryNow()
  }""")
  state='stickers.map(s=>[s.artScale,s.artY,s.artLocked])'
  before=E(state)
  C('#createStepNav button:last-child')
  C('#moreFinish62 summary')
  C('#btnCreatePreflight')
  C('#btnPreflightFixes')
  assert p.is_disabled('#btnBatchSelectAll')
  C('#btnPreflightFixes')
  assert p.is_visible('#selPreflightFilter')
  C('#btnPreflightFixes')
  C('#chkBatchMoveHeads')
  assert E("Array.from(document.querySelectorAll('.batch-fix-proposal figure > div > svg')).length===4")
  assert E("Array.from(document.querySelectorAll('.batch-fix-proposal > div')).every(el=>{\n    const [a,b]=Array.from(el.querySelectorAll('[data-fit31]'),n=>+n.dataset.fit31);\n    return b>=a;\n  })")
  C('.batch-fix-proposal figure')
  assert p.inner_text('#btnBatchApplyFixes').endswith('(1)') 
  C('.batch-fix-proposal figure')
  assert E('preflightResults.scrollWidth<=preflightResults.clientWidth+1')
  print(p.locator('.batch-fix-proposal p').all_text_contents(),flush=True)
  assert p.is_disabled('#btnBatchApplyFixes')
  assert E(state)==before
  C('#btnBatchSelectAll')
  assert E("document.querySelectorAll('.batch-fix-proposal input:checked').length===2")
  C('#btnBatchApplyFixes')
  p.wait_for_selector('#selPreflightFilter')
  print(E(state))
  assert E(state)[2]==before[2] and all(a[0]<=80 for a in E(state)[:2])
  C('[data-view="layout"][data-index="2"]')
  C('#labClose')
  C('#preflightRecheckBar button:first-child')
  p.wait_for_selector('#preflightModal')
  C('#btnClosePreflight')
  C('#btnMainUndo')
  assert E(state)==before
  assert not errors,errors
  p.close()
