"""Offline artwork measurement, profile persistence and non-destructive review."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = browser.new_page(viewport={'width':1440, 'height':900})
    p.context.set_offline(True)
    p.set_default_timeout(10000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    ev=p.evaluate
    p.goto((root/'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')
    p.click('[data-workspace=Studio]')
    p.click('#btnModeStickerBack')
    result=ev("""async()=>{
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=192;
        const c=canvas.getContext('2d');
        const test=async draw=>{
          c.clearRect(0,0,192,192);
          c.fillStyle='#ed4895';
          draw();
          const img=new Image();
          img.src=canvas.toDataURL();
          await img.decode();
          return analyseGuide55(img);
        };
        const circle=()=>{c.beginPath(); c.arc(96,96,60,0,Math.PI*2); c.fill()};
        const empty=await test(()=>{});
        const solid=await test(()=>c.fillRect(0,0,192,192));
        const busy=await test(()=>{
          for(let x=0;x<192;x+=6) {
            c.fillStyle=x%12?'#414153':'#e3e3e3';c.fillRect(x,0,6,192);
          }
        });
        const pair=await test(()=>{c.fillRect(12,24,60,120);c.fillRect(116,24,60,120)});
        const single=await test(()=>{circle(); c.fillRect(1,1,3,3)});
        const wide=await test(()=>c.fillRect(10,55,170,65));
        const asym=await test(()=>{c.fillRect(35,15,40,160);c.fillRect(35,140,120,35)});
        const tiny=await test(()=>c.fillRect(43,42,3,3));
        const bands=await test(()=>{
          for(let x=26;x<166;x+=3) {
            c.fillStyle=x%2?'black':'white';c.fillRect(x,15,3,162);
          }
        });
        const matte=await test(()=>{
          c.fillStyle='white';c.fillRect(0,0,192,192);
          c.fillStyle='#eb4895';circle();
          c.fillStyle='#1530e5';c.fillRect(62,62,68,68);
          c.fillStyle='white';c.fillRect(80,80,32,32);
        });
        const st=stickers[0];
        st.artRawAssetId=st.artCleanAssetId=registerArtAsset(canvas.toDataURL());
        st.artEditedAssetId=null;
        st.builder20={Head:{n:1},Body:{n:0}};
        st.uraLore='Do not change';st.uraRumor='Keep this';
        commitHistoryNow();syncAllControls();renderStageNow();
        return {refusal:!empty&&!busy&&!pair&&!solid&&!tiny,
          noise:single.observed.shape==='round'&&single.observed.balance==='mirrored',
          sparse:single.observed.detail==='plain'&&single.observed.contrast==='subtle',
          complex:bands.observed.detail==='intricate'&&bands.observed.contrast==='bold',
          outline:wide.observed.shape==='wide'&&asym.observed.balance==='uneven',
          matte:matte.matte&&matte.observed.shape==='round'&&matte.observed.tone==='pink',
          interior:matte.palette.some(x=>x.key==='white'&&x.share>.07&&x.share<.12)};
    }""")
    assert all(result.values()),result
    before=ev('JSON.stringify(buildSerializedStudioPayload())')
    def scan():
        p.wait_for_selector('#reverseInspector #sUraInfoMode')
        p.click('#btnFieldGuide43')
        p.click('#analyseGuide43')
        p.wait_for_selector('#cutout55 canvas')
    scan()
    assert p.locator('#colours55 button').count()==3
    assert 'Creator' in p.inner_text('[data-trait=shape] option:first-child')
    for width in [390,1440]:
        p.set_viewport_size({'width':width,'height':880})
        for theme in ['washi','shiro','sumi','aizome']:
            ev('t=>setStudioTheme(t)',theme)
            assert ev('()=>{const d=document.querySelector("#fieldGuide43");return d.scrollWidth<=d.clientWidth+1}')
    p.click('#cancelGuide43')
    assert ev('JSON.stringify(buildSerializedStudioPayload())')==before
    scan()
    p.click('#colours55 [data-tone=blue]')
    p.select_option('[data-trait=balance]','-')
    p.click('#analyseGuide43')
    p.wait_for_selector('#analyseGuide43:enabled')
    assert p.input_value('[data-trait=tone]')=='blue'
    assert p.input_value('[data-trait=balance]')=='-'
    # A failed scan must leave manual choices and earlier measurements intact.
    ev("""async()=>{
        const img=document.querySelector('.guideIdentity43 img');
        const blank=document.createElement('canvas');
        blank.width=blank.height=80;
        img.src=blank.toDataURL();
        await img.decode();
    }""")
    p.click('#analyseGuide43')
    p.wait_for_selector('#analyseGuide43:enabled')
    assert 'No clear cutout' in p.inner_text('#fieldGuide43 [role=status]')
    assert p.input_value('[data-trait=tone]')=='blue'
    p.click('#saveGuide43')
    assert ev("""()=>{
        const st=stickers[0], saved=JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
        const profile=prepareStudioProject(saved,true).plates[0].monsterProfile43;
        const lib=normalizeCharEntry86({kind:'generated',model:st.builder20,monsterProfile43:profile}).monsterProfile43;
        const changed={...st,artCleanAssetId:'different-cutout'};
        return profile.observed.tone==='pink'&&profile.traits.tone==='blue'&&lib.traits.balance==='-'&&
          lib.observed.balance==='mirrored'&&lib.observed.contrast===profile.observed.contrast&&
          !staleGuide55(st,profile)&&staleGuide55(changed,profile)&&!!guideReason49({...changed,uraLore:''},profile)&&
          st.uraLore==='Do not change'&&st.uraRumor==='Keep this'&&!JSON.stringify(profile).includes('data:image');
    }""")
    ev('performUndo()')
    assert ev('JSON.stringify(buildSerializedStudioPayload())')==before
    assert not errors,errors
    print('Artwork analysis passed',result)
    browser.close()
