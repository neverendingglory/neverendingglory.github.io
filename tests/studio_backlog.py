"""Offline regression checks for comparisons, descriptions, stamps and Studio sizing."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from PIL import Image

SIZES = [(1920,1080),(1440,900),(1366,768),(1280,720),(768,1024),(390,844)]


def compare(p):
    p.click('[data-workspace=Lab]')
    p.click('.rooms63 [data-tool="Compare foils"]:not(.roomArt63)')
    ready = p.locator('#foilComparePair:enabled')
    ready.wait_for()
    for width,height in SIZES:
        p.set_viewport_size(dict(width=width,height=height))
        p.wait_for_timeout(200)
        a,b = [c.bounding_box() for c in p.locator('.foilComparePair canvas').all()]
        assert a['width'] == b['width'] == a['height'] == b['height']
        assert p.locator('#foilAngleRow').bounding_box()['y'] < height - 12
        assert p.eval_on_selector('#pressLab > section','s=>s.scrollWidth<=s.clientWidth+1')
    p.set_viewport_size(dict(width=1440,height=900))
    for theme in ('washi','shiro','sumi','aizome'):
        p.evaluate('t=>setStudioTheme(t)',theme)
        p.wait_for_timeout(250)
        assert p.eval_on_selector('#labNavRail nav button[aria-pressed=true]',
            "e=>getComputedStyle(e,'::before').backgroundColor===getComputedStyle(e).color"), theme
    p.select_option('#stockA38','leaf38')
    p.select_option('#stockB38','star38')
    ready.wait_for()
    initial = p.input_value('#liftA38')
    assert initial == p.input_value('#liftB38')
    p.fill('#liftA38','47')
    p.fill('#liftB38','21')
    ready.wait_for()
    assert p.input_value('#liftA38') == '47'
    for id in ('card38','white38','tilt38'):
        p.click('#'+id)
    p.fill('#foilAngleRow','173')
    p.click('#reset38')
    ready.wait_for()
    assert p.input_value('#foilAngleRow') == '30'
    assert p.input_value('#liftA38') == p.input_value('#liftB38') == initial
    with p.expect_download() as dl:
        ready.click()
    with Image.open(dl.value.path()) as image:
        assert image.size == (1660,910)
    p.click('#useB38')
    assert p.evaluate("stickers[ui.activeIdx].holoStyle==='star38'")


def editor(p):
    advanced = '#studioSidebar [data-advanced91="1"].is-collapsed'
    count = p.locator(advanced).count()
    assert count > 0
    p.reload()
    p.wait_for_selector('#previewMount svg')
    assert p.locator(advanced).count() == count
    first = p.locator(advanced).first
    key = first.get_attribute('data-card-key')
    first.locator('.folio-collapse-btn').first.evaluate('e=>e.click()')
    p.reload()
    p.wait_for_selector('#previewMount svg')
    assert p.locator(f'[data-card-key="{key}"] .folio-collapse-btn').first.get_attribute('aria-expanded')=='true'
    p.click('[data-workspace=Studio]')
    p.click('#lblStickerModeBtn')
    p.click('#btnModeStickerBack')
    p.evaluate("()=>{card.backInfoMode='lore';card.backLore='Card text';commitHistoryNow();syncAllControls()}")
    p.wait_for_selector('#reverseInspector #sUraInfoMode')
    assert 'Card text' in p.inner_text('#uraHelp') and not p.input_value('#sUraLore')
    p.fill('#sUraLore','Typed description')
    assert p.is_hidden('#uraHelp')
    p.select_option('#sUraInfoMode','')
    assert 'Card text' in p.inner_text('#uraHelp') and not p.input_value('#sUraLore')
    p.select_option('#sUraInfoMode','lore')
    assert p.input_value('#sUraLore') == 'Typed description'
    p.click('#btnRandomLore')
    note = p.input_value('#sUraLore')
    assert note and note != 'Typed description'
    assert p.evaluate("s=>s.length<=140 && wrapSealBack43(s,35,Infinity).length<=4",note)
    p.wait_for_function("s=>previewMount.textContent.includes(s.slice(0,12))",arg=note)
    p.evaluate('performUndo()')
    assert p.evaluate("stickers[ui.activeIdx].uraLore") == 'Typed description'
    p.fill('#sUraRumor','Night watch')
    p.click('#btnRandomLore')
    p.wait_for_function("()=>previewMount.textContent.includes('Night watch')")
    assert p.evaluate("""()=>{const st=stickers[ui.activeIdx],note=st.uraLore;
        return renderStickerBackSVG(st,'check-',{includeGuides:false}).includes(note.slice(0,10)) &&
          JSON.stringify(buildSerializedStudioPayload()).includes(note) && card.backLore==='Card text'}""")
    p.select_option('#sUraInfoMode','')
    p.wait_for_function("()=>previewMount.textContent.includes('Card text')")
    assert p.input_value('#sUraRumor')=='Night watch'
    p.select_option('#sUraInfoMode','stats')
    assert p.is_visible('#boxUraStats')
    p.click('#btnRandomLore')
    assert p.input_value('#sUraInfoMode')=='lore'
    p.click('#btnResetUraBack')
    assert not p.input_value('#sUraRumor')
    for width,height in SIZES:
        p.set_viewport_size(dict(width=width,height=height))
        p.wait_for_timeout(250)
        assert p.eval_on_selector('#reverseInspector',"""e=>{
          const r=e.getBoundingClientRect(),s=previewMount.querySelector('svg').getBoundingClientRect();
          return r.width>0 && r.x>=0 && r.right<=innerWidth && r.height>0 &&
            e.scrollWidth<=e.clientWidth+1 && (innerWidth<1024||r.right<=s.left)
        }"""), width
    for language in ('zh-TW','zh-CN','ko','th','ja'):
        p.evaluate('lang=>setStudioLanguage(lang)',language)
        assert p.inner_text('#btnRandomLore')!='Randomise description',language
        assert p.eval_on_selector('#reverseInspector','e=>e.scrollWidth<=e.clientWidth+1'),language
    p.click('#btnRandomLore')
    assert p.input_value('#sUraLore')
    p.click('#lblStickerModeBtn')
    assert not p.is_visible('#reverseInspector')


def stamps(p):
    assert p.evaluate("""()=> {
      let count=0;
      for(const ofudaSize of Object.keys(OFUDA_SIZE_PRESETS))
      for(const ofudaLayout of ['fuin','talisman','classic','senjafuda'])
      for(const ofudaStampStyle of ['shuin-center','shuin-dual','hanko-bottom'])
      for(const ofudaText of ['怪獣','怪獣標本','怪獣標本収集研究所限定版']) {
        Object.assign(card,{ofudaSize,ofudaLayout,ofudaStampStyle,ofudaText});
        const {w,h}=getOfudaDims();
        const group = includeGuides => {
          const doc=new DOMParser().parseFromString(renderOfudaStripSVG('q-',{includeGuides}),'image/svg+xml');
          return doc.querySelector('#q-of-shuin,#q-of-hanko');
        };
        const stamp=group(false);
        if (!stamp || stamp.outerHTML!==group(true).outerHTML) return false;
        const [x,y]=stamp.getAttribute('transform').match(/[0-9.]+/g).map(Number);
        const radius=+stamp.querySelector('rect').getAttribute('width')*.56;
        if (x<radius||x+radius>w||y<radius||y+radius>h) return false;
        count++;
      }
      return count===144;
    }""")


def desk(p):
    p.click('[data-workspace=Studio]')
    for width,height in SIZES:
        p.set_viewport_size(dict(width=width,height=height))
        widths={}
        seals=[]
        for mode in ('kit','sticker','sticker-back','card-front','card-back','spread','header-card','ofuda'):
            # Use the internal mode action so packaging dialogs do not cover the canvas.
            p.eval_on_selector(f'#headerViewModes [data-mode="{mode}"]','e=>e.click()')
            p.wait_for_timeout(240)
            state=p.evaluate("""()=> {
              const rail=stageStatusRail, area=stageScroll.getBoundingClientRect();
              const rects=[...previewMount.querySelectorAll('svg')].filter(e=>!e.ownerSVGElement)
                .map(e=>e.getBoundingClientRect()).filter(r=>r.width>60 && r.height>60);
              const controls=[...rail.querySelectorAll('button,select')].filter(e=>e.offsetWidth);
              return {width:studioSidebar.offsetWidth,mode:ui.mode,zoom:ui.zoom,
                over:Math.max(rail.scrollWidth-rail.clientWidth,document.body.scrollWidth-innerWidth),
                clipped:rects.filter(r=>r.left<area.left-2||r.right>area.right+2||
                  r.top<area.top-2||r.bottom>area.bottom+2).map(r=>r.toJSON()),
                hidden:controls.filter(e=>{const r=e.getBoundingClientRect();
                  return !e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}).map(e=>e.id)}
            }""")
            assert state['mode']==mode, state
            assert state['over']<=1 and not state['clipped'], (width,state)
            if width>=1024:
                assert not state['hidden'], (width,state)
            widths[mode]=state['width']
            if mode in ('sticker','sticker-back'):
                seals.append(state['zoom'])
        # The phone's front and back toolbars differ by four CSS pixels.
        assert abs(seals[0]-seals[1]) <= (1 if width < 1024 else 0), (width,seals)
        if width>=1024:
            assert widths['kit']<widths['spread']<=widths['sticker'], widths
        else:
            assert set(widths.values())=={width}, widths
        print(width,'views passed',flush=True)
    p.set_viewport_size(dict(width=1440,height=900))
    p.click('#lblStickerModeBtn')
    p.click('#btnZoomIn')
    zoom=p.evaluate('ui.zoom')
    p.locator('#sidebarResizer').press('ArrowLeft')
    p.wait_for_timeout(300)
    assert p.evaluate('ui.zoom')==zoom
    width=p.evaluate('studioSidebar.offsetWidth')
    p.click('#btnModeKit')
    assert p.evaluate('studioSidebar.offsetWidth')==width
    p.click('#btnZoomFit')
    p.click('#panDesk')
    assert p.get_attribute('#panDesk','aria-pressed')=='true'
    p.click('#btnStageViewMenu')
    assert p.is_visible('#stageBenchGroup')


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for check in (editor,stamps,compare,desk):
        p=browser.new_page(viewport=dict(width=1440,height=900))
        p.context.set_offline(True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(30000)
        p.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
        p.wait_for_selector('#previewMount svg')
        check(p)
        assert not errors,errors
        print(check.__name__,'passed',flush=True)
        p.close()
    browser.close()
