"""Run from the project root after building the site."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, tempfile, zipfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from functools import partial

with sync_playwright() as w, tempfile.TemporaryDirectory() as tmp:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page(viewport={'width':390,'height':844})
    p.context.set_offline(True)
    p.goto(Path('index.html').resolve().as_uri())
    p.wait_for_selector('#inpStudioBrand')
    p.click('#btnStageViewMenu')
    assert p.is_visible('#stageBenchGroup')
    p.keyboard.press('Escape')
    assert not p.is_visible('#stageBenchGroup')
    assert p.evaluate('makeSticker({}).artScale')==80
    print(p.evaluate("""async ()=>{
      stickers=createWaveStickers(INITIAL_IDENTITY).slice(0,2);applyDemoMonsterNames();
      let s=stickers[0];
      Object.assign(s,{titleText:'KAIRA',titleY:195,titleSize:145,subTitleText:'FIRST EDITION',artScale:100});
      await loadActiveFonts();
      fitDefaultHead(s);
      const title=a=>renderStickerSVG(a,'test-',{}).match(/data-fit31="[^"]+" data-conflict31="."/)[0];
      if(title(s)!==title({...s,artY:350})||s.artScale>80)throw Error(title(s));
      ui.activeIdx=1;
      setActiveCardIndependent(true);
      card.brandLeft=card.backTitle='COPY ONLY';
      card.fitPocket24=true;
      card.palettePreset='washi';
      sharedCard.brandLeft=sharedCard.backTitle='SHARED';
      ui.kitPerCardBacking=false;
      syncAllControls();renderStageNow();
      for(const [id,v] of [['selStickerRes','480'],['selCardDpi','150']]){
        const el=document.getElementById(id);el.add(new Option(v,v));el.value=v;
      }
      return [title(s),s.artScale];
    }"""),flush=True)
    with p.expect_download(timeout=90000) as dl:
        p.evaluate('exportCompleteReleaseKit()')
    dl.value.save_as(Path(tmp)/'test.zip')
    with zipfile.ZipFile(Path(tmp)/'test.zip') as z:
        cards=[n for n in z.namelist() if n.startswith('backing_card/') and not n.endswith('/')]
        print(cards,flush=True)
        assert len(set(cards))==10
        manifest=json.loads(z.read('plate_manifest.json'))
        for row,scope,brand in zip(manifest,['shared','plate'],['SHARED','COPY ONLY'],strict=True):
            assert row['backingScope']==scope
            files=[n for n in cards if n.startswith('backing_card/'+row['backingPrefix'])]
            assert sorted(Path(n).suffix for n in files)==['.pdf','.png','.png','.svg','.svg']
            assert any(brand.encode() in z.read(n) for n in files if n.endswith('.svg'))
    assert p.evaluate('[ui.activeIdx,card.palettePreset]')==[1,'washi']
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='dist'))
    Thread(target=server.serve_forever,daemon=True).start()
    # Verify dist/ serves cleanly on localhost without stale SW caching and ships a valid sw.js for HTTPS origins
    sw_txt=Path('dist/sw.js').read_text(encoding='utf-8')
    assert "haku-press-" in sw_txt and "self.addEventListener('fetch'" in sw_txt
    p=b.new_page()
    p.goto('http://127.0.0.1:%s/'%server.server_port)
    p.wait_for_selector('#inpStudioBrand')
    server.shutdown()
    print('Dist local serve & SW manifest OK')
