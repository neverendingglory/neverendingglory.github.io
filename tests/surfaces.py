from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as x:
    b=x.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page(viewport={'width':1350,'height':950})
    errors=[]
    p.on('pageerror',lambda e:(print(e.stack),errors.append(e)))
    p.context.set_offline(True)
    p.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
    E=p.evaluate
    C=p.click
    p.set_default_timeout(12000)
    for size in [48,52,60]:
        E("""size=>{ui.stickerMm=size;ui.exportTransparent=false;Object.assign(stickers[0],{backdrop:'holo',holoStyle:'ice22'});renderStageNow()}""",size)
        C('#btnLayers');C('[data-panel="Surfaces"]')
        p.wait_for_function("document.getElementById('note23').textContent.includes('%')")
        print(size,p.inner_text('#note23'))
        assert p.locator('.surfaceCompare [id$="sleeve-preview"] svg').first.get_attribute('width')==str(size)
        assert p.locator('.surfaceCompare .foil-spectral').count()==2
        if os.getenv('SHOT'):p.screenshot(path=os.environ['SHOT'])
        C('#transparent23')
        p.wait_for_function("document.getElementById('note23').textContent.includes('excluded')")
        print(p.inner_text('#note23'))
        C('#lock23');C('#series23')
        assert E("stickers.every(s=>s.holoStyle==='ice22'&&s.backdrop==='holo'&&s.lockStock23&&!('backdrop' in pressVariation(s)))")
        E("()=>stickers.forEach(s=>s.lockStock23=false)")
    E("document.getElementById('btnOpenArtEditor').click()")
    p.wait_for_selector('#artEditorCanvas')
    snap="document.getElementById('artEditorCanvas').toDataURL()"
    before=E(snap)
    C('#artEditorCanvas')
    after=E(snap)
    assert before!=after
    C('#btnEdUndo');assert E(snap)==before
    C('#btnEdRedo');assert E(snap)==after
    p.select_option('#matte23','#ff33bc');assert E(snap)==after
    C('#btnEdReset');C('#btnEdUndo');assert E(snap)==after
    C('[data-tool="wand"]')
    E("""()=>{
  const c=document.getElementById('artEditorCanvas'),g=c.getContext('2d');
  g.clearRect(0,0,c.width,c.height);g.fillStyle='#f00';
  g.fillRect(c.width*.4,c.height*.4,c.width*.2,c.height*.2);g.fillRect(1,1,6,6);
 }""")
    alpha="document.getElementById('artEditorCanvas').getContext('2d').getImageData(3,3,1,1).data[3]"
    C('#artEditorCanvas');assert E(alpha)==255
    C('#btnEdUndo');C('#edAll23');C('#artEditorCanvas');assert E(alpha)==0
    C('#btnEdUndo');assert E(alpha)==255
    C('#btnCloseArtEditor')
    assert not errors
    print('Touch-up passed')
    assert E("""()=>{
   ui.exportTransparent=false;ui.exportArt=true;commitHistoryNow();
   ui.exportTransparent=true;ui.exportArt=false;commitHistoryNow();
   performUndo();if(ui.exportTransparent||!ui.exportArt)return false;
   performRedo();if(!ui.exportTransparent||ui.exportArt)return false;
   stickers[0].lockStock23=true;
   const data=JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
   ui.exportTransparent=false;ui.exportArt=true;
   applyLoadedStudioState(data,{replaceAssets:true});
   return ui.exportTransparent&&!ui.exportArt&&stickers[0].lockStock23;
 }""")
    assert not errors
    print('Saved preferences passed')
