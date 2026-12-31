"""Run from repo with python qa/ui-audit/sweep.py [batch-regex]."""
import argparse, json, os, re, threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from capture import Capture, DEFAULT_LIMIT, PRIORITY, checkpoint as save
from playwright.sync_api import sync_playwright, Error, expect
from routes import PRINT_TOOLS, routes, HEADER, OFUDA, CARD, BOX, FACE

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
OUT=HERE/'results'
AUDIT=OUT/'compact'
MEASURE=(HERE/'measure.js').read_text('utf8')
SIZES=[(390,844),(1440,900),(768,1024),(1366,768),(1280,720),(1920,1080)]
LAB='[data-workspace=Lab]'
ST='open seal editor'
PROD='[data-workspace=Production]'
MENU='#btnHeaderMenu'
VIEW='#btnStageViewMenu'
EXPORT='#btnHeaderExport'
lock=threading.Lock()

def batches(w):
    yield 'create',['-', '~#btnHeaderMenu',*[f'#createStepNav button[data-step="{i}"]' for i in ((3,1,2) if w>=1200 else (1,2))],('#workspaceTabs [data-workspace=Finish]' if w>=1200 else '#createPager62 button'),'#workspaceTabs [data-workspace=Create]','#createStepNav button:first-child',LAB,'.rooms63 [data-tool="Foil"]','.sb-inspect-btn4235:visible','#sealLightPosition=key','#specNext4235','#specPrev4235','#sealLightReset','#specCancel4235','#labClose']
    zoom = ['#btnZoomIn','#btnZoomOut']
    if w <= 760:
        zoom = [VIEW,*zoom,'esc']
    yield 'products', [
        ST,'#btnModeKit','#lblStickerModeBtn','#btnModeStickerBack','#sUraInfoMode=select',
        '#btnModeKit',LAB,CARD,FACE+'front]', 'visible #backingStudio [data-side=front] svg',
        'visible #backingStudio #ctab-front',FACE+'back]', 'visible #backingStudio [data-side=back] svg',
        'visible #backingStudio #ctab-back',FACE+'style]','#backingStudio [data-done]','#labClose',*zoom,
        *(['#fitMobile','#panDesk','#mobileSheetHandle'] if w<=768 else
          ['#btnZoomActual','#btnZoomFit','#panDesk','#btnToggleSidebar','#btnToggleSidebar']),
    ]
    yield 'production', [
        PROD,'#btnProdLayerWhite','#prodOutputSettings > summary','#btnProdLayerCut','#btnProdLayerCrops',
        *([MENU] if w==390 else []),'#btnSeriesMenu','esc','#btnProdExportWizard','esc',
    ]
    yield 'header',[LAB,HEADER,'#btnBagMockup42','esc']
    yield 'ofuda',[LAB,OFUDA,*['#os'+s+'=select' for s in ['Size','Layout','Stock','Border','StampStyle','FoldPos']],'#ofudaDoneBtn']
    yield 'Sticker',[ST,'#btnModeKit',*[f'[data-stab={t}]' for t in ('border','colors','shape','background')],
                     '#studioTools','#btnStudioCollapseAll88','#btnStudioExpandAll88']
    yield 'seal-lettering',[ST,'[data-stab=text]','visible #typoLiveSeal75 svg','#labClose']
    yield 'Card',[LAB,CARD,*[FACE+t+']' for t in ('style','front','back')], '#backingStudio [data-done]', HEADER, '#done42']
    yield 'lab-packaging',[LAB, *(['reveal '+CARD] if w<=768 else []), 'visible '+CARD, 'visible '+HEADER, 'visible '+OFUDA, 'visible '+BOX,
                            HEADER,'visible #studio42[open]','#done42',
                            OFUDA,'visible #ofudaStudioModal[open]','#ofudaDoneBtn',
                            BOX,'visible #boxStudioModal99[open]','#boxDoneBtn99','visible '+CARD]
    yield 'preview-kit',[VIEW,'#studioKitView','visible #studioKit[open] .kit-proofs',
                         '#studioKit .kit-proofs button:last-child','visible #backingStudio #ctab-back',
                         '#backingStudio [data-done]','visible #createStepNav']
    yield 'create-card',['#workspaceTabs [data-workspace=Finish]', 'visible #createRefine',LAB,CARD,
                         'visible #backingStudio[open]','#backingStudio [data-done]']
    for title in 'Character library|Builder|Artwork|Vectors|Layers|Cuts|Borders|Crests|Hanko|Kit themes|Lettering|Series names|Layout check|Card fit|Colourways|Foil|Surfaces|Compare foils|Vintage print|Light table|Bag Studio|Releases|Collections|Templates|Variations|Sticker album|Rarity|Favourites|Mockups'.split('|'):
        yield 'lab-'+title.replace(' ','-'),[LAB,f'.rooms63 [data-tool="{title}"]']
    for btn in ['Projects','OpenStartScreen','MenuAssetLib89','OpenQuickTour','ShowShortcuts','OpenDiagnostics']:
        yield btn,[MENU,'#btn'+btn,'esc']
    yield 'export',[EXPORT,'#btnOpenExportWizard','esc']
    yield 'stage',[VIEW,*(['#selDeskSurface=select'] if w>390 else []),'esc',VIEW,'#btnOpenPresent79','esc']
    yield 'studio-card-window', [
        LAB, CARD, 'visible #backingStudio[open] .backing-sheet svg',
        '#backingStudio [data-face=front]', 'visible #backingStudio #ctab-front',
        '#backingStudio [data-face=back]', 'visible #backingStudio #ctab-back',
        '#backingStudio [data-face=style]', 'visible #backingStudio #ctab-style',
        '#backingStudio [data-done]', 'visible '+CARD,
    ]
    yield 'studio-sticker-tabs', [ST, '#lblStickerModeBtn', '#btnModeStickerBack', 'visible #reverseInspector', '#btnModeKit', *[f'[data-stab={tab}]' for tab in ('colors','border','background','shape')]]
    yield from extra(w)

def extra(w):
    yield from routes(w,LAB,ST,PROD,MENU,VIEW,HEADER,OFUDA,EXPORT)

def action(p,s):
    if s==ST:
        if not p.locator('#pressLab').is_visible():
            p.locator(LAB).click()
        p.locator('.rooms63 .room-tools-list76 [data-tool="Seal marks & inks"]').click()
        return expect(p.locator('#sealEditorDone')).to_be_visible(timeout=3000)
    if s=='-':return
    if s.startswith('reveal '):return p.locator(s[7:]).first.evaluate("el => el.scrollIntoView({block:'center'})")
    if s.startswith('visible '):
        return expect(p.locator(s[8:]).first).to_be_visible(timeout=3000)
    if s.startswith('focus '):
        return expect(p.locator(s[6:])).to_be_focused(timeout=3000)
    if s.startswith('value '):
        _,selector,value=s.split(' ',2)
        return expect(p.locator(selector)).to_have_value(value,timeout=3000)
    if s.startswith('rendered '):
        return expect(p.locator('#previewMount [data-product-kind=sticker-back] svg').first).to_contain_text(s[9:],timeout=3000)
    if '=fill:' in s:
        sel,value=s.split('=fill:',1)
        return p.locator(sel).fill(value)
    if s in ('#btnStickerSingle','#btnStickerGrid','#btnStickerCompare') and not p.locator(s).is_visible():
        action(p,VIEW)
    if s.startswith('fixture '):return p.locator(s[8:]).first.set_input_files(ROOT/'icon-192.png')
    if s=='esc':return p.keyboard.press('Escape')
    if s=='canvas-title':
        r=p.locator('[data-drag-sticker]').first.bounding_box()
        x,y=r['x']+.5*r['width'],r['y']+.185*r['height']
        return p.touchscreen.tap(x,y) if p.viewport_size['width']<=768 else p.mouse.click(x,y)
    if '=>' in s:
        sel,value=s.split('=>')
        return p.locator(sel).first.select_option(value)
    if s.startswith('?'):
        s=s[1:]
        if (s==VIEW and p.locator('#btnToggleHandles').is_visible()) or p.locator(s).get_attribute('aria-expanded')=='true' or p.locator(':popover-open').count():return
    mode='click'
    if s.startswith('~'):mode,s='hover',s[1:]
    if s.endswith(('=key','=select','=right','=fill')):s,mode=s.rsplit('=',1)
    e=p.locator(s).first
    if mode=='hover':e.hover()
    elif mode=='right':e.click(button='right')
    elif mode=='key':
        e.scroll_into_view_if_needed()
        e.press(e.evaluate("e=>e.type==='number'?'ArrowUp':e.max&&+e.value>=+e.max?'ArrowLeft':'ArrowRight'"))
    elif mode=='fill':e.fill('Haku QA');e.press('Tab')
    elif mode=='select':
        e.scroll_into_view_if_needed()
        val=e.evaluate('e=>[...e.options].find(o=>!o.selected&&!o.disabled&&o.value)?.value')
        if not val:raise ValueError('no alternative')
        e.select_option(val)
    elif p.viewport_size['width']<=768:e.tap()
    else:e.click()

def run(size, pattern, limit):
    w,h=size
    dest=AUDIT/f'{w}x{h}'
    dest.mkdir(exist_ok=True,parents=True)
    progress=dest/'progress.json'
    done=json.loads(progress.read_text('utf8')) if progress.exists() else {}
    todo=[(n,a) for n,a in batches(w) if pattern.search(n) and (n not in done or os.getenv('FORCE') or os.getenv('RETRY') and done[n]['fail'])]
    if not todo:return
    capture=Capture(AUDIT,size,limit)
    with sync_playwright() as pw:
        exe=os.getenv('CHROMIUM') or next((Path.home()/'AppData/Local/ms-playwright').glob('chromium_headless_shell-*/**/chrome-headless-shell.exe'),None)
        b=pw.chromium.launch(executable_path=exe,args=['--disable-background-networking'])
        for n,steps in todo:
            folder=dest/n
            folder.mkdir(exist_ok=True)
            errors=[]
            current='startup'
            c=b.new_context(viewport=dict(width=w,height=h),offline=True,service_workers='block',accept_downloads=False,has_touch=w<=768,is_mobile=w<=768,reduced_motion='reduce')
            p=c.new_page()
            p.on('pageerror',lambda e:errors.append(current+' '+str(e.stack or e)[:600]))
            p.on('console',lambda m:errors.append(m.text[:400]) if m.type=='error' else None)
            p.on('dialog',lambda d:d.dismiss())
            p.set_default_timeout(3000)
            rows=[]
            capture.start_route(n)
            try:
                p.goto((ROOT/'index.html').as_uri(),timeout=30000)
                p.wait_for_selector('#previewMount svg',timeout=15000)
                p.evaluate('document.fonts.ready')
                queue=['-']+steps
                while queue:
                    s=queue.pop(0)
                    current=s
                    if s.startswith('@'):
                        queue[:0]=p.evaluate((HERE/'fields.js').read_text('utf8'),s[1:])
                        continue
                    if s=='-' and rows:continue
                    row={'action':s}
                    try:
                        action(p,s)
                        if s.startswith('fixture '):p.wait_for_timeout(950)
                        if s in PRINT_TOOLS.values() or any(label in s for label in ['Light table','Compare foils','Mockups','Bag Studio']):
                            p.wait_for_timeout(2000)
                        elif n.startswith('fields-') and len(rows)>2:
                            p.wait_for_timeout(85)
                        else:p.wait_for_timeout(160)
                        row.update(p.evaluate(MEASURE))
                        if n=='font-change':
                            row['font']=p.evaluate("()=>[document.querySelector('#studio42 [data-key=hcFont42]')?.value,card.hcFont42]")
                    except (Error,ValueError,AssertionError) as e:
                        row['failure']=str(e)[:1200]
                    capture.step(p,row)
                    rows.append(row)
            except Error as e:
                row={'action':current,'failure':str(e)[:1200]}
                capture.step(p,row)
                rows.append(row)
            finally:c.close()
            save(folder/'trace.json',dict(browser=b.version,rows=rows,errors=errors))
            done[n]=dict(fail=sum('failure' in r for r in rows),errors=len(errors),steps=len(rows),
                         layouts=sum(r.get('capture')=='layout' for r in rows),
                         failure_images=sum(r.get('capture')=='failure' for r in rows),
                         capture_errors=sum('capture_error' in r for r in rows))
            save(progress,done)
            with lock:print(w,n,done[n],flush=True)
        b.close()

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('batch_regex', nargs='?', default='.')
    parser.add_argument('--max-screenshots', type=int, default=os.getenv('MAX_SCREENSHOTS',str(DEFAULT_LIMIT)),
                        help='Shared layout budget (default 200, 0 for failures only). Failures are always attempted.')
    parser.add_argument('--primary-only',action='store_true',help='Target only the two visual review sizes.')
    args=parser.parse_args()
    if args.max_screenshots < 0:
        parser.error('--max-screenshots must be non-negative')
    pattern=re.compile(args.batch_regex)
    (AUDIT/'thumbs').mkdir(exist_ok=True,parents=True)
    ordered=sorted(PRIORITY if args.primary_only else SIZES,key=lambda size: size not in PRIORITY)
    with ThreadPoolExecutor(int(os.getenv('JOBS','2'))) as pool:
        list(pool.map(lambda size: run(size,pattern,args.max_screenshots),ordered))

if __name__=='__main__':
    main()
