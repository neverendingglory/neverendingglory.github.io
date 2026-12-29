"""Offline bilingual habits, ability eligibility, draft fit and persistence."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = browser.new_page(viewport={'width':1440,'height':900})
    p.context.set_offline(True)
    p.set_default_timeout(12000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    ev=p.evaluate
    p.goto((root/'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')
    checks=ev("""()=>{
      const seen=new Set(), seenHabits=new Set();
      for (const [trait,[,options]] of Object.entries(guideTraits43)) {
        if (!['kind','eyes','mouth','surface','feature','shape'].includes(trait)) continue;
        for (const k of Object.keys(options)) {
          const traits={[trait]:k};
          if (!guidePowerKeys58(traits).includes(k)) throw Error('No ability for '+k);
          seen.add(k);
          for (const ja of [false,true]) {
            const set=new Set();
            for(let i=0;i<7;i++) {
              const spec=guideSpecimen47(traits,'large',ja,i,k);
              if (!spec.rumour || spec.rumour.length>72 || wrapSealBack43(spec.rumour,38,Infinity).length>2)
                throw Error('Rumour overflow '+k);
              set.add(spec.rumour);
            }
            if(set.size!==7)throw Error('Repeated rumour '+k+' '+ja+' '+set.size);
            for(let i=0;i<12;i++){
              const drafts=fieldDrafts43(traits,'Kubi',ja,i,'atlas',k);
              const habits=guideHabits56[traits.kind||'unknown'].map(x=>x.split('|')[+ja]);
              const habit=habits.find(h=>drafts[1].includes(h));
              if(!habit) throw Error('Wrong class habit '+k);
              seenHabits.add(habit);
              const parts=guidePowers47[k].map(x=>x.split('|')[+ja].toLowerCase());
              if(!parts.some(x=>drafts[2].toLowerCase().includes(x)))throw Error('Wrong ability '+k);
            }
          }
        }
      }
      return [seen.size,seenHabits.size];
    }""")
    assert checks==[40,96],checks
    p.click('[data-workspace=Studio]')
    p.click('#btnModeStickerBack')
    def guide():
        p.wait_for_selector('#reverseInspector #sUraInfoMode')
        p.click('#btnFieldGuide43')
    guide()
    p.select_option('#langGuide43','en')
    for key,value in [('kind','sea'),('eyes','many'),('mouth','ring'),('feature','tentacles')]:
        p.select_option(f'[data-trait={key}]',value)
    p.select_option('#powerGuide58','ring')
    assert 'Circular bite' in p.inner_text('#guidePowers47')
    assert p.is_checked('#draftsGuide43 input[data-slot="2"]')
    p.click('#moreGuide43')
    p.select_option('#langGuide43','ja')
    assert '環状' in p.inner_text('#guidePowers47')
    assert p.is_checked('#draftsGuide43 input[data-slot="2"]')
    p.select_option('#langGuide43','en')
    note=p.input_value('#draftsGuide43 input:checked')
    p.check('#guideRumour47')
    rumour=p.inner_text('#guideLegend47')
    p.click('#applyGuide43')
    assert ev('stickers[0].uraLore')==note and ev('stickers[0].uraRumor')==rumour
    assert ev("""async()=>{
        const payload=JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
        const saved=prepareStudioProject(payload,true).plates[0];
        const entry=await upsertCharacterLibraryItem86({name:'Ring',kind:'generated',model:{},
           monsterProfile43:saved.monsterProfile43});
        const backup=buildCharacterLibraryBackupJson86();
        await persistCharacterLibrary86([]);
        await importCharacterLibraryBackup86(backup);
        const restored=(await loadCharacterLibrary86(true)).find(x=>x.id===entry.id);
        return saved.monsterProfile43.power==='ring' && restored.monsterProfile43.power==='ring' &&
          guideDetails48(restored).includes('Circular bite');
    }""")
    guide()
    assert p.input_value('#powerGuide58')=='ring'
    p.select_option('[data-trait=mouth]','beak')
    assert p.input_value('#powerGuide58')==''
    assert p.locator('#powerGuide58 option[value=ring]').count()==0
    assert 'Circular bite' not in p.inner_text('#guidePowers47')
    assert p.is_disabled('#applyGuide43')
    p.click('#cancelGuide43')
    assert ev('stickers[0].uraLore')==note and ev('stickers[0].monsterProfile43.power')=='ring'
    assert not errors,errors
    print('Profile, class habits and all 40 ability pairs passed.')
    browser.close()
