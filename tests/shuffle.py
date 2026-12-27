from pathlib import Path
import os,tempfile
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 p=b.new_page(viewport={'width':1350,'height':950})
 p.context.set_offline(True)
 errors=[]
 p.on('pageerror',lambda e:(print(e.stack),errors.append(e)))
 p.set_default_timeout(60000)
 p.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
 C,E=p.click,p.evaluate
 p.set_default_timeout(16000)
 for mode in ['index.html','prism_seal_studio_bundled.html']:
  if not (Path(__file__).resolve().parents[1]/mode).exists(): continue
  if mode!="index.html":
   p=b.new_page(viewport={"width":1350,"height":950})
   p.context.set_offline(True)
   p.on("pageerror",lambda e:errors.append(e))
   C,E=p.click,p.evaluate
  p.goto((Path(__file__).resolve().parents[1]/mode).as_uri())
  if mode!='index.html':
   E("()=>{const c=document.querySelector('#cPreviewSleeve');if(c.checked)c.click()}")
   fields="['cFrameStyle','cGroundStyle','cPattern','cPalettePreset','cOverlay'].map(id=>document.getElementById(id).value)"
   for view in ['CardFront','CardBack']:
    C('#lblStickerModeBtn' if view=='Sticker' else '#btnMode'+view)
    p.wait_for_selector('#previewMount #card-ground',state='attached')
    p.wait_for_function("!document.querySelector('#previewMount [id$=sleeve-preview]')")
    ground="document.querySelector('#previewMount #card-ground').outerHTML"
    old=E(ground)
    prior=E(fields)
    C('#btnShuffleStyle')
    p.wait_for_function('old=>'+ground+'!==old',arg=old)
    assert all(a!=b for a,b in zip(prior,E(fields)))
   C('#btnLayers');C('[data-panel="Variations"]')
   C('label:has-text("Backing card") input[type=checkbox]');C('#labClose')
   prior=E(fields);C('#btnShuffleStyle');assert prior==E(fields)
   print(mode,'passed')
   continue
  E('''() => {
    const seal = structuredClone(stickers[ui.activeIdx]);
    for (const mode of ['kit', 'sticker']) {
      for (const bg of ['transparent', 'black', 'white', 'holo']) {
        seal.backdrop = bg;
        for (let i = 0; i < 40; i++) {
          const patch = pressContextShuffle(mode, seal).plateStyle;
          if (patch.backdrop !== 'holo' || !patch.holoStyle ||
              [seal.holoStyle, 'custom21', 'omamori38', 'blackprism38'].includes(patch.holoStyle))
            throw Error('Unexpected stock: ' + JSON.stringify(patch));
          Object.assign(seal, patch);
        }
      }
    }
    seal.lockStock23 = true;
    const locked = pressContextShuffle('kit', seal).plateStyle;
    if ('backdrop' in locked || 'holoStyle' in locked) throw Error('Stock lock ignored');
  }''')
  pair="""()=>[renderCardFrontSVG('proofF-',{showSleeve:false}),renderCardBackSVG('proofB-',{})]"""
  E("""()=>{card.previewSleeve=false;commitHistoryNow();syncAllControls();renderStageNow()}""")
  E("window.preShuffle=JSON.stringify([stickers,card]);window.both="+pair+";window.oldPair=both()")
  for view in ['CardFront','CardBack','Kit','Sticker','Spread']:
   C('#lblStickerModeBtn' if view=='Sticker' else '#btnMode'+view)
   E("window.oldPair=both(); window.lastCard=structuredClone(card);window.oldStickers=JSON.stringify(stickers)")
   C('#btnShuffleStyle')
   assert E("both().every((svg,i)=>svg!==oldPair[i])"), 'Card artwork unchanged with sleeve hidden'
   assert E('JSON.stringify(stickers)===oldStickers')==(view not in ['Sticker','Kit'])
   assert E("""card.frameStyle!==lastCard.frameStyle&&card.pattern!==lastCard.pattern&&card.groundStyle!==lastCard.groundStyle&&card.palettePreset!==lastCard.palettePreset&&
    ['brandLeft','brandRight','credits','backLore','qrUrl','previewSleeve','groundTexAssetId','headerMode'].every(k=>JSON.stringify(card[k])===JSON.stringify(lastCard[k]))""")
   assert E("document.querySelector('#cFrameStyle').value===card.frameStyle&&document.querySelector('#cPattern').value===card.pattern")
   if view=='CardFront':
    E('window.afterShuffle=JSON.stringify([stickers,card])')
    C('#btnMainUndo');assert E('JSON.stringify([stickers,card])===preShuffle')
    C('#btnMainRedo');assert E('JSON.stringify([stickers,card])===afterShuffle')
  E("""()=>{card.palettePreset='sync';card.previewSleeve=true;commitHistoryNow();window.oldPair=both()}""")
  C('#btnShuffleStyle')
  assert E("card.palettePreset==='sync'&&card.previewSleeve&&getCardColors().accent===stickers[0].col1&&both().every((v,i)=>v!==oldPair[i])")
  E("pressLocks.add('Backing card');window.keepCard=JSON.stringify(card)")
  C('#btnShuffleStyle')
  assert E('JSON.stringify(card)===keepCard')
  E("pressLocks.clear();pressLocks.add('Border');pressLocks.add('Background');pressLocks.add('Palette');card.palettePreset='makie';window.saved=structuredClone(card)")
  C('#btnShuffleStyle')
  assert E("['frameStyle','pattern','overlay','palettePreset','groundStyle'].every(k=>card[k]===saved[k])")
  E("pressLocks.clear();card.previewSleeve=false")
  C('#btnShuffleStyle')
  assert E("(()=>{const snapshot=both();return applyLoadedStudioState(JSON.parse(JSON.stringify(buildSerializedStudioPayload())))&&both().every((v,i)=>v===snapshot[i])})()")
  print(mode,'passed')
 assert not errors
 b.close()
