"""Exercise the Field Guide, preview, stat protection, library backup and profile restoration offline."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = browser.new_page(viewport={'width':1440,'height':900})
    p.context.set_offline(True)
    errors = []
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.set_default_timeout(8500)
    ev = p.evaluate
    p.goto((root/'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')
    p.click('[data-workspace=Studio]')
    p.click('#btnModeStickerBack')
    ev("""()=>{
      Object.assign(stickers[0],{uraLore:'Keep this biography.',uraHeight:'7m',uraPower:40,uraRumor:'Keep me.'});
      syncAllControls();commitHistoryNow();
    }""")
    initial=ev('JSON.stringify(buildSerializedStudioPayload())')
    def guide():
        p.wait_for_selector('#reverseInspector #sUraInfoMode')
        p.click('#btnFieldGuide43')
        p.select_option('[data-trait=eyes]','blind')
        p.select_option('[data-trait=surface]','armour')
        p.select_option('#guideMode46','stats')
        p.select_option('#guideScale47','giant')
        p.wait_for_function('document.querySelector("#guidePreview46").naturalWidth>0')
    guide()
    assert '7m' in p.inner_text('#guideNumbers47') and 'PWR 40' in p.inner_text('#guideNumbers47')
    assert 'Tremor' in p.inner_text('#guidePowers47')
    assert not p.is_checked('#guideRumour47')
    p.check('#guideReplace47 input')
    assert '45m' in p.inner_text('#guideNumbers47')
    p.click('#cancelGuide43')
    assert ev('JSON.stringify(buildSerializedStudioPayload())')==initial
    guide()
    p.check('#guideRumour47')
    prev=p.inner_text('#guideLegend47')
    p.click('#guideReroll47')
    rumour=p.inner_text('#guideLegend47')
    assert prev!=rumour
    proof=ev('decodeURIComponent(document.querySelector("#guidePreview46").src.split(",").slice(1).join(","))')
    p.click('#applyGuide43')
    assert ev('stickers[0].uraLore')=='Keep this biography.'
    assert ev('stickers[0].uraRumor')==rumour
    assert ev('stickers[0].uraPower===40 && stickers[0].uraHeight==="7m" && stickers[0].uraDefense===75')
    assert ev("renderStickerBackSVG(stickers[0],'field46-',{widthAttr:'900',heightAttr:'900'})")==proof
    ev('performUndo()')
    assert ev('stickers[0].uraRumor')=='Keep me.'
    ev('performRedo()')
    saved=ev('JSON.stringify({...stickers[0],uraRumor:null})')
    guide()
    p.select_option('#guideMode46','rumour')
    assert p.is_disabled('#applyGuide43')
    p.check('#guideRumour47')
    p.select_option('#langGuide43','ja')
    rumour=p.inner_text('#guideLegend47')
    p.click('#applyGuide43')
    assert ev('stickers[0].uraRumor')==rumour
    assert saved==ev('JSON.stringify({...stickers[0],uraRumor:null})')
    p.click('#workspaceTabs [data-workspace=Lab]')
    p.click('.rooms63 .roomArt63[data-tool="Character library"]')
    p.click('#btnCharSaveActive86')
    p.wait_for_selector('#charProfileDrawer86 .guideSummary48')
    assert 'Tremor' in p.inner_text('#charProfileDrawer86 .guideSummary48')
    p.click('[data-room84="zukan"]')
    p.locator('#zukanGrid87 .zukan-card87').last.click()
    p.wait_for_selector('.zukan-det-info87 .guideSummary48')
    assert rumour in p.inner_text('.zukan-det-info87 .guideSummary48')
    assert ev("""async()=>{
      const backup=buildCharacterLibraryBackupJson86();
      await persistCharacterLibrary86([]);
      await importCharacterLibraryBackup86(backup);
      const item=(await loadCharacterLibrary86(true)).find(x=>x.guideBack48.uraPower===40);
      if(!item || item.monsterProfile43.scale!=='giant')return false;
      const s=stickers[0];
      s.monsterProfile43=null;s.uraRumor='';s.uraPower=null;
      await applyCharacterLibraryItemToSeal86(item,s,{applyProfile:false});
      if(s.monsterProfile43 || s.uraRumor)return false;
      await applyCharacterLibraryItemToSeal86(item,s,{applyProfile:true});
      return s.monsterProfile43.traits.eyes==='blind' && s.uraPower===40 && s.uraRumor===item.guideBack48.uraRumor;
    }""")
    assert ev("""()=>{
      for(const key of Object.keys(guidePowers47))for(const scale of Object.keys(guideScales47))
      for(const ja of [false,true])for(let i=0;i<3;i++){
        const {stats,rumour}=guideSpecimen47({kind:key},scale,ja,i);
        if(rumour.length>72 || wrapSealBack43(rumour,38,Infinity).length>2)return false;
        for(const n of [stats.uraPower,stats.uraDefense,stats.uraSpeed])if(n<10 || n>100 || n%5)return false;
      }return true;
    }""")
    assert not errors, errors
    browser.close()
    print('Offline guide and library passed')
