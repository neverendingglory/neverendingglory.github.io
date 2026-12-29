"""Ecology profiles, long-form biographies and print isolation, offline."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page(viewport={'width':1440,'height':900})
    p.context.set_offline(True)
    p.set_default_timeout(12000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto((root/'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')
    ev=p.evaluate
    p.click('[data-workspace=Studio]')
    p.click('#btnModeStickerBack')
    count=ev("""()=>{
      let count=0;
      for(const kind of Object.keys(guideTraits43.kind[1]))for(let site=0;site<3;site++)
      for(let origin=0;origin<2;origin++)for(let habit=0;habit<4;habit++)for(const ja of [false,true]){
        const eco=ecologyFor59({kind},'Kubi',{kind,site,origin,habit});
        const text=ecologyText60({kind},eco,'',ja);
        if(!text.body.includes(text.site)||!text.body.includes(text.habit)||
           text.body.split('\\n\\n').length!==3 || /undefined|[|]/.test(text.body))throw Error(kind);
        for(const voice of Object.keys(guideVoices50)){
          const drafts=fieldDrafts43({kind},'Name',ja,site+habit,voice,'',eco);
          if(!drafts[1].includes(text.habit) || drafts.some(s=>s.length>140 || wrapSealBack43(s,35,Infinity).length>4))
            throw Error('print fit '+kind);
          count+=3;
        }
      }
      return count;
    }""")
    assert count==12096,count
    ev("""()=>{
      Object.assign(stickers[0],{uraLore:'My short printed note',uraOrigin:'BRISBANE',uraRumor:'Do not touch'});
      commitHistoryNow();syncAllControls();renderStageNow();
    }""")
    before=ev("renderStickerBackSVG(stickers[0],'constant-')")
    def open_guide():
        p.wait_for_selector('#reverseInspector #sUraInfoMode')
        p.click('#btnFieldGuide43')
        p.click('#ecologyGuide60 summary')
    open_guide()
    p.select_option('[data-trait=kind]','sea')
    p.select_option('#guideSite59','2')
    p.select_option('#guideOrigin59','1')
    p.select_option('#guideHabit59','3')
    default=p.input_value('#guideBio60')
    assert 'sunken wreck' in default and 'empty shells' in default and 'Divers' in default
    assert 'empty shells' in p.inner_text('#draftsGuide43')
    for theme in ('washi','shiro','sumi','aizome'):
        ev('t=>setStudioTheme(t)',theme)
        for width in (390,1440):
            p.set_viewport_size({'width':width,'height':900})
            assert ev('()=>{const d=document.querySelector("#fieldGuide43");return d.scrollWidth<=d.clientWidth+1}')
    custom='Night tide chronicle <em>salvage</em>\n\n'+'Beyond the reef. '*24
    p.fill('#guideBio60',custom)
    p.select_option('#langGuide43','ja')
    assert '沈没船' in p.input_value('#guideBio60')
    p.fill('#guideBio60','深海の記録・テスト')
    p.select_option('#langGuide43','en')
    assert p.input_value('#guideBio60')==custom
    p.click('#saveGuide43')
    assert ev("renderStickerBackSVG(stickers[0],'constant-')")==before
    assert ev("""()=>{const st=prepareStudioProject(JSON.parse(JSON.stringify(buildSerializedStudioPayload())),true).plates[0];
      return st.monsterProfile43.ecology.ja==='深海の記録・テスト'&&st.uraOrigin==='BRISBANE'}""")
    ev('performUndo()')
    assert ev('!stickers[0].monsterProfile43')
    ev('performRedo()')
    open_guide()
    assert p.input_value('#guideBio60')==custom
    p.click('#guideAuto60')
    p.click('#studioDialogOk')
    p.wait_for_function("document.querySelector('#guideBio60').value.includes('Divers')")
    p.click('#cancelGuide43')
    assert ev('stickers[0].monsterProfile43.ecology.en')==custom
    p.click('#workspaceTabs [data-workspace=Lab]')
    p.click('.rooms63 .roomArt63[data-tool="Character library"]')
    p.click('#btnCharSaveActive86')
    p.wait_for_selector('#charProfileDrawer86 .guideSummary48')
    p.click('[data-room84=zukan]')
    for query in ['sunken wreck','深海の記録','Night tide chronicle','Submerged cave']:
        p.fill('#inpZukanSearch87',query)
        assert p.locator('#zukanGrid87 .zukan-card87').count()==1,query
    p.click('#zukanGrid87 .zukan-card87')
    assert 'Night tide chronicle' in p.inner_text('#zukanDetail87')
    assert 'My short printed note' in p.inner_text('#zukanDetail87')
    assert not p.locator('#zukanDetail87 em').count()
    original=ev("JSON.stringify(stickers[0])")
    lang=ev('studioLang')
    for width in (390,1440):
        p.set_viewport_size({'width':width,'height':900})
        p.select_option('#zukanLanguage61','ja')
        assert p.text_content('#zukanBody61')=='深海の記録・テスト'
        assert p.get_attribute('#zukanSite61','lang')=='ja'
        assert 'My short printed note' in p.inner_text('#zukanDetail87')
        assert ev("document.documentElement.scrollWidth<=innerWidth")
        p.select_option('#zukanLanguage61','en')
        assert p.text_content('#zukanBody61')==custom
        assert 'sunken wreck' in p.text_content('#zukanSite61')
        assert not p.locator('#zukanDetail87 em').count()
    with p.expect_download() as dl:
        p.click('#zukanDownload62')
    txt=dl.value.path().read_text(encoding='utf-8')
    assert dl.value.suggested_filename.endswith('_EN_JA.txt')
    for part in (custom,'深海の記録・テスト','My short printed note','sunken wreck','empty shells'):
        assert txt.count(part)==1,part
    assert ev("JSON.stringify(stickers[0])")==original and ev('studioLang')==lang
    assert ev("""async()=>{
      const data=buildCharacterLibraryBackupJson86();
      await persistCharacterLibrary86([]);
      await importCharacterLibraryBackup86(data);
      const item=(await loadCharacterLibrary86(true)).find(x=>x.monsterProfile43?.ecology);
      const seal=stickers[0];seal.monsterProfile43=null;
      await applyCharacterLibraryItemToSeal86(item,seal,{applyProfile:true});
      return seal.uraLore==='My short printed note' && seal.monsterProfile43.ecology.ja==='深海の記録・テスト';
    }""")
    assert not errors,errors
    print('Ecology, biographies and',count,'drafts passed')
    b.close()
