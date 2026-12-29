"""Offline series generation and writing library regression checks."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page=browser.new_page(viewport={'width':1440,'height':900})
    page.context.set_offline(True)
    page.set_default_timeout(10000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    ev=page.evaluate
    page.goto((root/'index.html').as_uri())
    page.wait_for_selector('#previewMount svg')
    page.click('[data-workspace=Studio]')
    page.click('#btnModeStickerBack')
    result=ev("""()=>{
      const issues=[];
      let count=0;
      for(const voice of Object.keys(guideVoices50))for(const ja of [true,false]){
        for(const [k,[,choices]] of Object.entries(guideTraits43))for(const value of Object.keys(choices)){
          const traits={kind:'unknown',[k]:value};
          const bank=new Set();
          for(let turn=0;turn<64;turn++){
            const drafts=fieldDrafts43(traits,'KUBI',ja,turn,voice);
            if(new Set(drafts).size!==3)issues.push(['repeat',voice,ja,k,value]);
            for(const note of drafts){
              count++;
              if(note.length>140 || wrapSealBack43(note,35,Infinity).length>4 || /undefined|@|[|]/.test(note))issues.push(['fit',note]);
              bank.add(note);
            }
          }
          if(bank.size<30)issues.push(['few',voice,ja,k,value,bank.size]);
        }
      }
      return {count,n:issues.length,examples:issues.slice(0,5)};
    }""")
    print(result,flush=True)
    assert not result['n']
    ev("""()=>{
      const base=stickers[0];
      stickers=Array.from({length:36},(_,i)=>makeSticker({...structuredClone(base),badgeNum:String(i+1),colourway:'Ink '+i}));
      Object.assign(stickers[0],{uraRumor:'Preserve this',uraDefense:85});
      stickers[30].uraLore='Keep existing';
      stickers[31].artLocked=true;
      stickers[32].monsterProfile43={batchLock:true};
      stickers[33].uraInfoMode='stats';
      stickers[34].cardOverride={...structuredClone(sharedCard),backLore:'Inherited text'};
      stickers[35].monsterProfile43={source:'old-picture'};
      syncActiveCardBinding();syncAllControls();commitHistoryNow();
    }""")
    baseline=ev('JSON.stringify(stickers)')
    page.wait_for_selector('#reverseInspector #sUraInfoMode')
    page.click('#btnFieldGuide43')
    page.select_option('[data-trait=eyes]','blind')
    page.select_option('#langGuide43','ja')
    page.select_option('#voiceGuide50','folklore')
    page.click('#batchGuide49')
    boxes=page.locator('#rowsSeries49 input:enabled')
    assert boxes.count()==30, page.inner_text('#seriesGuide49')[:400]
    assert page.locator('#rowsSeries49 input:disabled').count()==6
    assert page.locator('#rowsSeries49 strong').nth(1).inner_text().endswith('Shared traits')
    page.check('#separate49')
    assert 'Shared traits' not in page.locator('#rowsSeries49 strong').nth(1).inner_text()
    page.uncheck('#separate49')
    page.uncheck('#allSeries49')
    assert page.is_disabled('#applySeries49')
    page.check('#allSeries49')
    boxes.nth(2).uncheck()
    page.click('#shuffleSeries49')
    assert not boxes.nth(2).is_checked()
    for theme in ('washi','shiro','sumi','aizome'):
        ev('t=>setStudioTheme(t)',theme)
        for width in [390,1440]:
            page.set_viewport_size({'width':width,'height':880})
            assert ev('()=>{const d=document.querySelector("#seriesGuide49");return d.scrollWidth<=d.clientWidth+1}')
    page.click('#backSeries49')
    assert ev('JSON.stringify(stickers)')==baseline
    page.click('#batchGuide49')
    page.click('#scanSeries49')
    page.wait_for_selector('#applySeries49:enabled')
    assert ev('JSON.stringify(stickers)')==baseline
    page.click('#applySeries49')
    assert ev("""()=>{
      const chosen=stickers.slice(0,30);
      return new Set(chosen.map(s=>s.uraLore)).size===30 && chosen.every(s=>s.uraLore &&
        s.monsterProfile43.voice==='folklore' && s.monsterProfile43.traits.eyes==='blind' &&
        s.monsterProfile43.language==='ja' && s.monsterProfile43.observed.tone) &&
        stickers[0].uraDefense===85 && stickers[0].uraRumor==='Preserve this';
    }""")
    assert ev('s=>JSON.stringify(stickers.slice(30))===JSON.stringify(JSON.parse(s).slice(30))',baseline)
    applied=ev('JSON.stringify(stickers)')
    ev('performUndo()')
    assert ev('JSON.stringify(stickers)')==baseline
    ev('performRedo()')
    assert ev('JSON.stringify(stickers)')==applied
    assert ev("""()=>{
      const saved=prepareStudioProject(JSON.parse(JSON.stringify(buildSerializedStudioPayload())),true);
      return saved.plates[1].monsterProfile43.voice==='folklore' &&
        saved.plates[1].uraLore===stickers[1].uraLore;
    }""")
    # Creator randomisation must not copy the old character's notes onto different anatomy.
    page.click('#workspaceTabs [data-workspace=Lab]')
    page.click('.rooms63 .roomArt63[data-tool="Character library"]')
    page.click('[data-room84="builder"]')
    assert ev('''async()=>{
        const outline=ui.outlineText;
        ui.outlineText=false;
        for(let n=1;n<=8;n++){
          const v=await creatorVector50({Callout:{n}});
          if(!v.data || decodeURIComponent(v.data).includes('<text') || ui.outlineText)return false;
        }
        ui.outlineText=outline;
        return true;
    }''')
    assert ev("""async()=>{
        const btn=document.querySelector('#ccBatch4Btn56');
        const make=creatorVector50;
        let calls=0;
        try {
          creatorVector50=async model=>{
            if (++calls===3) throw Error('Synthetic conversion failure');
            return make(model);
          };
          await btn.onclick({currentTarget:btn});
          return stickers.length===36 && !btn.disabled && calls===4;
        } finally {creatorVector50=make;}
    }""")
    page.locator('#ccBatch4Btn56').evaluate('el=>el.onclick({currentTarget:el})')
    assert not errors,errors
    assert ev("stickers.length===40 && stickers.slice(-4).every(s=>!s.uraLore && !s.uraRumor && !s.monsterProfile43 && s.builder20)")
    assert ev("""()=>{
      const a={titleText:'Oni',builder20:{Eyes:{n:1},colours:['red']}};
      const b={titleText:'Oni',builder20:{Eyes:{n:1},colours:['blue']}};
      const c={titleText:'Oni',builder20:{Eyes:{n:4},colours:['red']}};
      return guideFamily49(a)===guideFamily49(b) && guideFamily49(a)!==guideFamily49(c);
    }""")
    assert not errors,errors
    print('Series guide passed')
    browser.close()
