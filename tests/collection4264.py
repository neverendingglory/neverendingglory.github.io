"""Offline filtered biography downloads with mixed library entries."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=browser.new_page()
    p.context.set_offline(True)
    p.set_default_timeout(10000)
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')
    p.evaluate("""async()=>{
      const model=buildMonsterEncyclopaediaEntries87()[0].model;
      const make=(name,classification,ja)=>({name,classification,model,bio:name+' note',
        monsterProfile43:ja ? {traits:{kind:'sea'},ecology:{kind:'sea',en:name+' story',ja}} : null});
      await persistCharacterLibrary86([make('Reef','Mecha','珊瑚の記録'),make('Foam','Original','泡の記録'),make('Legacy','Mecha')]);
    }""")
    p.click('#workspaceTabs [data-workspace=Lab]')
    p.click('.rooms63 .roomArt63[data-tool="Character library"]')
    p.click('[data-room84=zukan]')
    button=p.locator('#zukanCollection64')
    cards=p.locator('#zukanGrid87 .zukan-card87')
    source=p.locator('#selZukanSource87')
    def download(count):
        assert str(count) in button.inner_text()
        with p.expect_download() as dl:
            button.click()
        assert dl.value.suggested_filename==f'Haku_Biographies_{count}_EN_JA.txt'
        return dl.value.path().read_text(encoding='utf-8')
    before=p.evaluate('JSON.stringify(stickers)')
    assert cards.count()==16
    text=download(2)
    assert text.index('Reef story')<text.index('Foam story')
    assert 'Legacy' not in text and 'No.01 ' not in text
    for value in ['珊瑚の記録','泡の記録','Foam note','Reef note']:
        assert text.count(value)==1
    source.select_option('profiles')
    assert cards.count()==2
    mecha=p.locator('.zukan-pill87[data-zclass87="Mecha"]')
    assert '(1)' in mecha.inner_text()
    mecha.click()
    assert cards.count()==1 and 'Foam' not in download(1)
    p.click('.zukan-pill87[data-zclass87="all"]')
    p.fill('#inpZukanSearch87','泡の記録')
    assert cards.count()==1 and 'Reef' not in download(1)
    source.select_option('missing')
    assert cards.count()==0 and button.is_disabled()
    p.fill('#inpZukanSearch87','')
    assert cards.count()==1 and 'Legacy' in cards.inner_text() and button.is_disabled()
    source.select_option('builtin')
    assert cards.count()==13 and button.is_disabled()
    source.select_option('saved')
    assert cards.count()==3
    for width in [390,1440]:
        p.set_viewport_size({'width':width,'height':900})
        for theme in ['washi','shiro','sumi','aizome']:
            p.evaluate('theme=>setStudioTheme(theme)',theme)
            assert button.is_visible() and p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    source.select_option('missing')
    cards.click()
    p.click('#editEcology65')
    for width in [1440,390]:
        p.set_viewport_size({'width':width,'height':800})
        for theme in ['washi','shiro','sumi','aizome']:
            p.evaluate('theme=>setStudioTheme(theme)',theme)
            assert p.locator('#libraryEcology65').evaluate('d=>d.scrollWidth<=d.clientWidth && d.offsetWidth<=innerWidth')
    p.select_option('#libraryKind65','sea')
    p.select_option('#libguideSite59','2')
    assert 'sunken wreck' in p.input_value('#libguideBio60')
    p.fill('#libguideBio60','Custom reef <em>text</em>')
    p.select_option('#libraryLang65','ja')
    assert '沈没船' in p.input_value('#libguideBio60')
    p.fill('#libguideBio60','海の記録')
    p.click('#librarySave65')
    p.wait_for_selector('#libraryEcology65',state='detached')
    assert cards.count()==0
    source.select_option('profiles')
    assert cards.count()==3
    p.fill('#inpZukanSearch87','海の記録')
    cards.click()
    assert p.text_content('#zukanBody61')=='海の記録'
    assert 'Legacy note' in p.inner_text('#zukanDetail87')
    p.click('#editEcology65')
    p.select_option('#libraryLang65','en')
    assert p.input_value('#libguideBio60')=='Custom reef <em>text</em>'
    p.fill('#libguideBio60','Discard me')
    p.click('#libraryCancel65')
    p.click('#editEcology65')
    p.select_option('#libraryLang65','en')
    assert p.input_value('#libguideBio60')=='Custom reef <em>text</em>'
    p.fill('#libguideBio60','Final reef')
    p.click('#librarySave65')
    p.wait_for_selector('#libraryEcology65',state='detached')
    assert 'Final reef' in download(1)
    assert p.evaluate("""async()=>{
      const rows=await loadCharacterLibrary86(true);
      const x=rows.find(row=>row.name==='Legacy');
      return rows.length===3 && x.classification==='Mecha' && x.bio==='Legacy note' &&
        x.monsterProfile43.traits.kind==='sea' && x.monsterProfile43.ecology.ja==='海の記録' &&
        x.monsterProfile43.ecology.en==='Final reef' && JSON.stringify(x.model)===JSON.stringify(rows[0].model);
    }""")
    assert before==p.evaluate('JSON.stringify(stickers)')
    assert not errors,errors
    print('Filtered bilingual downloads passed')
    browser.close()
