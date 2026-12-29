"""Offline Monster Field Guide workflow, input isolation and draft fit."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = browser.new_page(viewport={'width':1440,'height':900})
    p.context.set_offline(True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(6000)
    p.goto((root/'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')
    p.click('[data-workspace=Studio]')
    p.click('#btnModeStickerBack')
    def guide():
        p.wait_for_selector('#reverseInspector #sUraInfoMode')
        p.click('#btnFieldGuide43')
        p.wait_for_selector('#fieldGuide43[open]')
    ev=p.evaluate
    before=ev('JSON.stringify(buildSerializedStudioPayload())')
    guide()
    p.click('#analyseGuide43')
    p.wait_for_selector('#analyseGuide43:enabled')
    assert 'Review estimates' in p.inner_text('#fieldGuide43')
    p.select_option('[data-trait=eyes]','blind')
    p.click('#cancelGuide43')
    assert before==ev('JSON.stringify(buildSerializedStudioPayload())')
    ev("""() => {
        const st=stickers[0];
        st.builder20={Eyes:{n:4},Head:{n:7},Mouth:{n:0}};
        st.uraLore='Artist note';st.uraRumor='Rumour';st.uraInfoMode='stats';
        commitHistoryNow();syncAllControls();
    }""")
    guide()
    assert 'Three eyes' in p.inner_text('[data-trait=eyes] option:first-child')
    p.select_option('[data-trait=eyes]','blind')
    p.select_option('[data-trait=mouth]','ring')
    p.select_option('#langGuide43','en')
    assert p.is_disabled('#applyGuide43')
    p.click('#saveGuide43')
    assert ev('stickers[0].uraLore==="Artist note" && stickers[0].uraInfoMode==="stats"')
    guide()
    assert p.input_value('[data-trait=eyes]')=='blind'
    initial = p.inner_text('#draftsGuide43')
    p.click('#moreGuide43')
    assert initial != p.inner_text('#draftsGuide43')
    p.select_option('#langGuide43','ja')
    assert '目はなく' in p.inner_text('#draftsGuide43')
    p.select_option('#langGuide43','en')
    assert 'no eyes' in p.inner_text('#draftsGuide43')
    for theme in ['sumi','shiro','aizome','washi']:
        ev('t=>setStudioTheme(t)',theme)
        for width in [390,1440]:
            p.set_viewport_size({'width':width,'height':850})
            assert ev('()=>{const d=document.querySelector("#fieldGuide43");return d.scrollWidth<=d.clientWidth+1}'),theme
    p.check('#guardGuide43 input')
    p.locator('#draftsGuide43 input').nth(1).check()
    chosen=p.input_value('#draftsGuide43 input:checked')
    p.click('#applyGuide43')
    assert ev('stickers[0].uraLore')==chosen
    assert ev('stickers[0].uraRumor==="Rumour" && stickers[0].uraInfoMode==="lore"')
    ev('performUndo()')
    assert ev('stickers[0].uraLore')=='Artist note'
    ev('performRedo()')
    assert ev('stickers[0].uraLore')==chosen
    assert ev('''()=>{const data=JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
        const copy=prepareStudioProject(data,true).plates[0];
        return copy.monsterProfile43.traits.eyes==="blind" && copy.uraLore===stickers[0].uraLore}''')
    assert ev("""async()=>{
        const c=document.createElement('canvas'); c.width=c.height=160;
        const ctx=c.getContext('2d');ctx.fillStyle='#ea3898';ctx.beginPath();ctx.arc(80,80,60,0,7);ctx.fill();
        const img=new Image();img.src=c.toDataURL();await img.decode();
        const test=measureArtwork43(img);
        ctx.fillRect(0,0,160,160);img.src=c.toDataURL();await img.decode();
        return test.shape==='round' && test.tone==='pink' && !measureArtwork43(img).shape;
    }""")
    assert ev("""()=>{
        for(const kind of Object.keys(fieldSites43))for(const ja of [false,true])
        for(const [k,[,values]] of Object.entries(guideTraits43))for(const v of Object.keys(values)){
            for(const note of fieldDrafts43({kind,[k]:v},'Kubi',ja,0)){
              if(note.length>140 || wrapSealBack43(note,35,Infinity).length>4 || note.includes('undefined'))return false;
            }
        }return true;
    }""")
    assert ev('''()=>{const snapshot=JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
        return applyLoadedStudioState(snapshot,{replaceAssets:true}) !== false &&
        stickers[0].monsterProfile43.traits.eyes==="blind";}''')
    assert ev('stickers[0].uraLore')==chosen
    assert ev('''()=> {
        const svg=renderStickerBackSVG(stickers[0],'guide-test-',{});
        const text=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement.textContent;
        return text.replace(/\\s/g,'').includes(stickers[0].uraLore.replace(/\\s/g,''));
    }''')
    assert not errors,errors
    browser.close()
    print('Field guide passed')
