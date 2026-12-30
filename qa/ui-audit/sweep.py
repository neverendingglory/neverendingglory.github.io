"""Run from repo with python qa/ui-audit/sweep.py [batch-regex]."""
import hashlib, io, json, os, re, sys, threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright, Error, expect
from routes import PRINT_TOOLS, routes

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
OUT=HERE/'results'
MEASURE=(HERE/'measure.js').read_text('utf8')
SIZES=[(390,844),(1440,900),(768,1024),(1366,768),(1280,720),(1920,1080)]
LAB='[data-workspace=Lab]'
ST='[data-workspace=Studio]'
PROD='[data-workspace=Production]'
MENU='#btnHeaderMenu'
VIEW='#btnStageViewMenu'
HEADER='#btnModeHeader'
OFUDA='#btnModeOfuda'
EXPORT='#btnHeaderExport'
lock=threading.Lock()

def save(path,obj):
    temp=path.with_suffix('.tmp')
    temp.write_text(json.dumps(obj,ensure_ascii=False),'utf8')
    temp.replace(path)

def batches(w):
    yield 'create',['-', '~#btnHeaderMenu',*[f'#createStepNav button:nth-child({i})' for i in (2,3,4,1)],LAB,'.rooms63 [data-tool="Foil"]','.sb-inspect-btn4235:visible','#sealLightPosition=key','#specNext4235','#specPrev4235','#sealLightReset','#specCancel4235','#labClose']
    zoom = ['#btnZoomIn','#btnZoomOut']
    if w <= 760:
        zoom = [VIEW,*zoom,'esc']
    yield 'products', [
        ST,'#btnModeKit','#lblStickerModeBtn','#btnModeStickerBack','#sUraInfoMode=select',
        '#btnModeSpread','#btnModeCardFront','visible #previewMount [data-product-kind=card-front]',
        'visible #studioCategoryBanner88[data-active-pane=ctab-front] #studioCatTitle88',
        '#btnModeCardBack','visible #previewMount [data-product-kind=card-back]','visible #ctab-back',
        'visible #studioCategoryBanner88[data-active-pane=ctab-back] #studioCatTitle88',
        '#btnModeSpread',*zoom,
        *(['#fitMobile','#panDesk','#mobileSheetHandle'] if w<=768 else
          ['#btnZoomActual','#btnZoomFit','#panDesk','#btnToggleSidebar','#btnToggleSidebar']),
    ]
    yield 'production', [
        PROD,'#btnProdLayerWhite','#prodOutputSettings > summary','#btnProdLayerCut','#btnProdLayerCrops',
        *([MENU] if w==390 else []),'#btnSeriesMenu','esc','#btnProdExportWizard','esc',
    ]
    yield 'header',[ST,HEADER,*['#studio42 nav button:text-is("'+s+'")' for s in ['On bag']],'esc']
    yield 'ofuda',[ST,OFUDA,*['#os'+s+'=select' for s in ['Size','Layout','Stock','Border','StampStyle','FoldPos']],'#ofudaDoneBtn']
    for side,tabs in [('Sticker','border text colors export'),('Card','style front back header cexport')]:
        yield side,[ST,'#btnModeKit' if side=='Sticker' else '#btnModeSpread',*[f'[data-{side[0].lower()}tab={t}]' for t in tabs.split()],'#studioTools','#btnStudioCollapseAll88','#btnStudioExpandAll88']
    for title in 'Character library|Builder|Artwork|Vectors|Layers|Cuts|Borders|Crests|Hanko|Kit themes|Lettering|Series names|Layout check|Card fit|Colourways|Foil|Surfaces|Compare foils|Vintage print|Light table|Bag Studio|Releases|Collections|Templates|Variations|Sticker album|Rarity|Favourites|Mockups'.split('|'):
        yield 'lab-'+title.replace(' ','-'),[LAB,f'.rooms63 [data-tool="{title}"]']
    for btn in ['Projects','OpenStartScreen','MenuAssetLib89','OpenQuickTour','ShowShortcuts','OpenDiagnostics']:
        yield btn,[MENU,'#btn'+btn,'esc']
    yield 'export',[EXPORT,'#btnOpenExportWizard','esc']
    yield 'stage',[VIEW,*(['#selDeskSurface=select'] if w>390 else []),'esc',VIEW,'#btnOpenPresent79','esc']
    yield from extra(w)

def extra(w):
    yield from routes(w,LAB,ST,PROD,MENU,VIEW,HEADER,OFUDA,EXPORT)

def action(p,s):
    if s=='-':return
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

def run(size):
    w,h=size
    dest=OUT/f'{w}x{h}'
    dest.mkdir(exist_ok=True,parents=True)
    progress=dest/'progress.json'
    done=json.loads(progress.read_text('utf8')) if progress.exists() else {}
    todo=[(n,a) for n,a in batches(w) if re.search(sys.argv[1] if len(sys.argv)>1 else '.',n) and (n not in done or os.getenv('FORCE') or os.getenv('RETRY') and done[n]['fail'])]
    if not todo:return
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
            try:
                p.goto((ROOT/'index.html').as_uri(),timeout=30000)
                p.wait_for_selector('#previewMount svg',timeout=15000)
                p.evaluate('document.fonts.ready')
                queue=['-']+steps
                while queue:
                    s=queue.pop(0)
                    if s.startswith('@'):
                        queue[:0]=p.evaluate((HERE/'fields.js').read_text('utf8'),s[1:])
                        continue
                    if s=='-' and rows:continue
                    current=s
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
                            row['font']=p.evaluate("()=>[document.querySelector('#hcFont42')?.value,card.hcFont42]")
                        data=p.screenshot(type='jpeg',quality=86,timeout=10000)
                        digest=hashlib.sha256(data).hexdigest()[:20]
                        key=(w,digest)
                        if key not in seen:
                            file=folder/(digest+'.jpg')
                            file.write_bytes(data)
                            thumb=Image.open(io.BytesIO(data))
                            thumb.thumbnail((320,210))
                            thumb.save(OUT/'thumbs'/file.name,quality=78)
                            seen[key]=file.relative_to(OUT).as_posix()
                        row['image']=seen[key]
                    except (Error,ValueError,AssertionError) as e:
                        row['failure']=str(e)[:1200]
                    rows.append(row)
            except Error as e:rows.append({'failure':str(e)[:1200]})
            finally:c.close()
            save(folder/'trace.json',dict(browser=b.version,rows=rows,errors=errors))
            done[n]=dict(fail=sum('failure' in r for r in rows),errors=len(errors),steps=len(rows))
            save(progress,done)
            with lock:print(w,n,done[n],flush=True)
        b.close()

if __name__=='__main__':
    (OUT/'thumbs').mkdir(exist_ok=True,parents=True)
    seen={(int(f.parents[1].name.split('x')[0]),f.stem):f.relative_to(OUT).as_posix() for f in OUT.glob('*x*/*/*.jpg')}
    with ThreadPoolExecutor(int(os.getenv('JOBS','2'))) as pool:list(pool.map(run,SIZES))








