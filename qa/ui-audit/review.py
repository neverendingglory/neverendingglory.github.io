"""Offline regression checks. Run python qa/ui-audit/review.py [width ...]."""
import os, sys, json
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
from sweep import ROOT, OUT, LAB, ST, MENU, HEADER, OFUDA, BOX, SIZES, action

AFTER = OUT/'after'
BASE = {'design':('create',0),'character':('create',2),'details':('create',3),
        'art':('lab-Artwork',2),'recent':('lab-Recent',2),'bag':('header-brand',2),
        'box':('box-preview',2),'themes':('sections-seal',4)}

def check(size):
    w,h=size
    dest=AFTER/f'{w}x{h}'
    dest.mkdir(parents=True,exist_ok=True)
    errors=[]
    with sync_playwright() as pw:
        exe=os.getenv('CHROMIUM') or next((Path.home()/'AppData/Local/ms-playwright').glob('chromium_headless_shell-*/**/chrome-headless-shell.exe'),None)
        b=pw.chromium.launch(executable_path=exe)
        def go(*steps):
            for step in steps:
                action(p,step)
                p.wait_for_timeout(130)
        def snap(name):
            p.wait_for_timeout(180)
            p.screenshot(path=dest/(name+'.jpg'),quality=85)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),name
        def tool(name):
            go(LAB,f'.rooms63 [data-tool="{name}"]')
        def fits(selector):
            assert p.locator(selector).count(),selector
            assert p.locator(selector).evaluate_all('els=>els.every(e=>e.scrollWidth<=e.clientWidth+1)'),selector
        def create():
            snap('design')
            assert p.evaluate("getMotifCulturalNote('hanabishi').label")== 'Hanabishi'
            for name in ['Compare foils','Borders']:
                go(LAB, f'.rooms63 [data-tool="{name}"]')
                assert p.locator('#pressLab[open]').count()
                go('#labClose')
            go('#createStepNav button[data-step="1"]')
            snap('character')
            go('#btnChooseStarter')
            assert p.locator('#pressLab[open] .characters94').count()
            go('#labClose')
            assert p.locator('#simpleTitle20').is_visible()
            go('#createStepNav button[data-step="2"]')
            snap('details')
            assert p.locator('#simpleGuide').is_visible()
            assert not p.locator('#simpleTitle20').is_visible()
        def modes():
            go(ST,*([MENU] if w==390 else []),'#btnSeriesMenu','#btnDupCard','#lblStickerModeBtn')
            for mode in ['Compare','Grid','Single']:
                btn='#btnSticker'+mode
                go(btn)
                snap(mode)
                assert p.locator(btn).get_attribute('aria-pressed')=='true',mode
            assert p.eval_on_selector('.specimen-mount:visible', '''e=>{
                const r=e.getBoundingClientRect(), box=document.querySelector('#stageScroll').getBoundingClientRect();
                return r.left>=box.left-1 && r.right<=box.right+1 && r.top>=box.top-1 && r.bottom<=box.bottom+1;
            }''')
            if w<=760:
                go('#btnStageViewMenu','#btnZoomIn','esc')
            else:
                go('#btnZoomIn')
            z=p.evaluate('ui.zoom')
            p.set_viewport_size(dict(width=w-10,height=h))
            p.wait_for_timeout(250)
            assert p.evaluate('!ui.autoFit && ui.zoom')==z
            p.set_viewport_size(dict(width=w,height=h))
        def title():
            go('#lblStickerModeBtn','.specimen-mount:visible=right','#stageContextMenu button:visible')
            snap('title')
            assert p.locator('#simpleTitle20').is_visible()
        def art():
            if w==1736:
                p.evaluate('''() => {
                    const c=document.createElement("canvas");
                    c.width=c.height=64;
                    c.getContext("2d").fillRect(4,4,48,48);
                    const s=stickers[ui.activeIdx];
                    s.artCleanAssetId=s.artRawAssetId=registerArtAsset(c.toDataURL());
                    s.artEditedAssetId=null;
                }''')
            tool('Artwork')
            snap('art')
            go('.lab-help')
            assert p.locator('#labToolContext76').is_visible()
            go('esc','#artZoom')
            assert p.eval_on_selector('.art-viewport','e=>e.scrollWidth>1.9*e.clientWidth')
            go('#artFit','#labScale=key','#artBefore','#labScale=key')
            assert p.locator('#artBefore').get_attribute('aria-pressed')=='false'
            go('[aria-label="Reset Head scale"]','#labDepth=>paint','#labCanvas','#labUndo','#labRedo')
            snap('paint')
            go('#labClose')
            tool('Artwork')
            assert p.locator('#labDepth').input_value()=='paint'
            go('#discardArt','#studioDialogCancel')
            assert p.locator('#labUse').is_visible()
            if w==1736:
                go('#traceOptions summary','#labTrace')
                p.locator('#labSvg:enabled').wait_for(timeout=20000)
                snap('traced')
            go('#labUse')
            assert p.evaluate("stickers[ui.activeIdx].pressDepth==='paint' && stickers[ui.activeIdx].pressMask.length>0")
        def studio():
            go(ST,'#btnModeKit','#studioTools','[data-stab=border]','.studio-section-nav:visible button:first-child')
            snap('themes')
            assert p.eval_on_selector('#sKitThemeSelect','e=>{let r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+10,r.y+10))}')
            go('[data-stab=colors]')
            assert p.eval_on_selector_all('[data-dento]', '''els=>els.length && els.every(e=>{
                const lum=c=>c.match(/\\d+/g).slice(0,3).map(x=>x/255)
                    .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
                    .reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
                const css=getComputedStyle(e), a=lum(css.color), b=lum(css.backgroundColor);
                return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5;
            })''')
            go(LAB,HEADER,'#studio42 nav button:text-is("Front")','#studio42 [data-key=hcFont42]=select')
            font=p.locator('#studio42 [data-key=hcFont42]').input_value()
            go('#studio42 nav button:text-is("Size")','#studio42 nav button:text-is("Front")')
            assert font and p.evaluate('card.hcFont42')==font==p.locator('#studio42 [data-key=hcFont42]').input_value()
        def lab():
            go(ST,*([MENU] if w==390 else []),'#shelf90','visible #drawer90')
            snap('recent')
            go('esc')
            tool('Surfaces')
            go('#btnOpenSashikoFromSurfaces37')
            snap('sashiko')
            assert p.evaluate('scrollY<5 && document.querySelector("#pressLab section").scrollTop<5')
            fits('.sash37-motif-btn:visible strong')
            go('#labClose')
            tool('Colourways')
            go('#colourOptions summary','#btnJpColourStudio74')
            snap('atlas')
            fits('.jpcol74-slot-info:visible strong')
        def vector():
            p.evaluate("""() => {
                const s=stickers[ui.activeIdx];
                const xml='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="48" fill="red"/></svg>';
                s.artRawAssetId=registerArtAsset("data:image/svg+xml,"+encodeURIComponent(xml));
            }""")
            original=p.evaluate('getStickerArtUrl(stickers[ui.activeIdx])')
            tool('Artwork')
            go('#traceOptions summary','#labRaw')
            with p.expect_download() as download:
                go('#labSvg')
            assert download.value.suggested_filename.endswith('.svg')
            go('#discardArt','#studioDialogOk')
            assert p.evaluate('getStickerArtUrl(stickers[ui.activeIdx])')==original
            tool('Artwork')
            go('#traceOptions summary','#labRaw','#labUse')
            assert p.evaluate('getStickerArtUrl(stickers[ui.activeIdx])===getStickerRawArtUrl(stickers[ui.activeIdx])')
        def resize():
            go('#lblStickerModeBtn')
            for key in ['End','Home']:
                p.locator('#sidebarResizer').press(key)
                p.wait_for_timeout(450)
                assert p.evaluate("""() => {
                    const r=document.querySelector('.specimen-mount').getBoundingClientRect();
                    const box=document.getElementById('stageScroll').getBoundingClientRect();
                    return ui.autoFit && r.width>450 && Math.abs(r.width-r.height)<2 &&
                        r.top>=box.top-1 && r.bottom<=box.bottom+1 && r.left>=box.left-1 && r.right<=box.right+1;
                }""")
                snap('resized-'+key)
            p.evaluate("writeStudioPref('calibratedDpi',120)")
            go('#btnZoomActual')
            assert p.evaluate('!ui.autoFit && ui.actualZoom && ui.zoom===Math.round(getStickerMm()*120/25.4/440*100)')
        def touch():
            if w!=390:return
            def targets(selector):
                small=p.eval_on_selector_all(selector, '''els=>els.filter(e=>e.offsetHeight<44 || e.offsetWidth<44).map(e=>[e.id,e.offsetWidth,e.offsetHeight])''')
                assert p.locator(selector).count() and not small,(selector,small)
            for name in ['Foil','Borders','Kit themes','Layers']:
                tool(name)
                selector='#btnLayerUndo82,#btnLayerRedo82' if name=='Layers' else '#pressLab .labActions button:visible'
                p.locator(selector).first.wait_for()
                targets(selector)
                go('#labClose')
            go(LAB,OFUDA)
            targets('#ofudaDoneBtn,#btnShuffleOfudaStudio')
        def compare():
            original=p.evaluate('stickers[ui.activeIdx].holoStyle')
            tool('Compare foils')
            go('#stockA38=select')
            choice=p.locator('#stockA38').input_value()
            go('#labClose')
            assert p.evaluate('stickers[ui.activeIdx].holoStyle')==original
            go('focus '+LAB)
            tool('Compare foils')
            go('#stockA38=>'+choice,'#useA38')
            assert choice!=original and p.evaluate('stickers[ui.activeIdx].holoStyle')==choice
            go('#btnMainUndo')
            assert p.evaluate('stickers[ui.activeIdx].holoStyle')==original
            go('#btnMainRedo')
            assert p.evaluate('stickers[ui.activeIdx].holoStyle')==choice
        def bag():
            go(LAB,HEADER,'#btnBagMockup42')
            snap('bag')
            go('#btnFlipBag42','#btnBagStudioJump42')
        def box():
            go(LAB,BOX)
            snap('box')
            if w<=768:
                a=p.locator('#boxSizeReadout99').bounding_box()
                assert a['y']+a['height']<=p.locator('#boxStudioBody99').bounding_box()['y']+1
            go('#boxView3d99','#boxViewFlat99','#boxDoneBtn99')
        for test in [create,modes,title,art,studio,lab,bag,box,touch,compare,vector,resize]:
            if test in (vector,resize) and w!=1736:continue
            if test==touch and w!=390:continue
            if os.getenv('CHECK') and test.__name__ not in os.environ['CHECK'].split(','):continue
            p=b.new_page(viewport=dict(width=w,height=h),offline=True,has_touch=w<=768,
                         is_mobile=w<=768,reduced_motion='reduce',accept_downloads=False)
            p.on('pageerror',lambda e:errors.append(e.message))
            p.set_default_timeout(10000)
            try:
                prior=len(errors)
                p.goto((ROOT/'index.html').as_uri(),timeout=30000)
                p.wait_for_timeout(500)

                test()
            except Exception as e:
                import traceback
                errors.append(test.__name__+' '+str(traceback.extract_tb(e.__traceback__)[-1].lineno)+' '+str(e)[:260])
                try:
                    p.screenshot(path=dest/('failed-'+test.__name__+'.jpg'))
                except Exception:
                    pass
            p.context.close()
            print(w,test.__name__,errors[prior:] or 'ok',flush=True)
        b.close()
    (dest/('errors-'+os.getenv('CHECK','all')+'.json')).write_text(json.dumps(errors,indent=2),'utf8')
    return errors

if __name__=='__main__':
    sizes=[s for s in SIZES+[(1736,864)] if len(sys.argv)==1 or str(s[0]) in sys.argv]
    with ThreadPoolExecutor(2) as pool:
        results=list(pool.map(check,sizes))
    gallery=['<!doctype html><meta charset=utf-8><title>Haku workspace review</title>',
             '<style>body{font:16px system-ui;background:#faf7f0;margin:3%}img{width:48%;vertical-align:top;object-fit:contain;max-height:75vh}h2{position:sticky;top:0;background:#faf7f0}</style>',
             '<h1>Workspace review</h1><p>Original audit on the left and revised workspace on the right. Select an image to enlarge.</p>']
    for folder in sorted(AFTER.glob('*x*')):
        for name,(route,index) in BASE.items():
            trace=OUT/folder.name/route/'trace.json'
            shot=folder/(name+'.jpg')
            if not trace.exists() or not shot.exists():continue
            before=json.loads(trace.read_text('utf8'))['rows'][index].get('image')
            if not before:continue
            gallery.append(f'<h2>{folder.name} · {name}</h2>')
            for url in ['../'+before,shot.relative_to(AFTER).as_posix()]:
                gallery.append(f'<a href="{url}"><img loading="lazy" src="{url}" alt="{name}"></a>')
    (AFTER/'index.html').write_text('\n'.join(gallery),'utf8')
    sys.exit(int(any(results)))
