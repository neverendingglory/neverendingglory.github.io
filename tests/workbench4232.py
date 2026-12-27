"""Offline regressions for mobile sizing, nested dialogs and packaging navigation."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page(has_touch=True, reduced_motion='reduce')
    page.context.set_offline(True)
    page.set_default_timeout(10000)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.goto((Path(__file__).resolve().parents[1] / 'index.html').as_uri())
    page.wait_for_selector('#previewMount svg')
    for width, height in [(390,844),(430,932),(768,1024),(844,390),(1024,768),(1440,900)]:
        page.set_viewport_size(dict(width=width, height=height))
        assert page.evaluate("""() => {
            const ids = ['btnMainUndo','btnMainRedo','btnSaveJson','btnHeaderExport'];
            return stageScroll.clientHeight > 100 && document.body.scrollWidth <= innerWidth + 1 &&
                ids.every(id => {
                    const r = document.getElementById(id).getBoundingClientRect();
                    return r.width && r.x >= 0 && r.right <= innerWidth + 1;
                });
        }"""), width
        if width in (390, 768):
            sizes = []
            for _ in range(3):
                sizes.append(page.evaluate('stageScroll.clientHeight'))
                page.tap('#mobileSheetHandle')
            assert 0 < sizes[1] < sizes[0] < sizes[2], sizes
        if width in (390,844,1440):
            page.click('#btnHeaderMenu')
            page.click('#btnProjects')
            page.wait_for_selector('#projectsModal:modal')
            page.focus('#btnCloseProjects')
            page.evaluate("() => { openStudioDialog({mode:'confirm',message:'Cancel test'}); }")
            page.wait_for_selector('#studioDialog:modal')
            page.keyboard.press('Escape')
            page.wait_for_selector('#studioDialog',state='hidden')
            assert page.is_visible('#projectsModal:modal')
            assert page.evaluate('projectsModal.contains(document.activeElement)')
            page.keyboard.press('Escape')
            page.wait_for_selector('#projectsModal',state='hidden')
            assert page.evaluate("document.activeElement.id === 'btnHeaderMenu'"), page.evaluate('document.activeElement.id')
        print(width,'passed', flush=True)
    for name, done in [('Header','done42'),('Ofuda','ofudaDoneBtn')]:
        page.click('#btnMode'+name)
        page.click('#'+done)
        page.click('#btnModeKit')
        assert page.is_visible('#createStepNav')
        assert page.get_attribute('#btnModeKit','aria-pressed') == 'true'
    # Use real touch events to exercise the hand-off from head drag to pinch.
    page.set_viewport_size(dict(width=768,height=1024))
    page.click('#lblStickerModeBtn')
    page.wait_for_selector('.art-h-nw')
    page.wait_for_timeout(550)
    session = page.context.new_cdp_session(page)
    def touch(kind, points):
        session.send('Input.dispatchTouchEvent', dict(type=kind,
            touchPoints=[dict(id=i+1,x=x,y=y) for i,(x,y) in enumerate(points)]))
    def placement():
        return page.evaluate('''() => {
            const s=stickers[ui.activeIdx];
            return [s.artX,s.artY,s.titleY,s.artRot,s.artScale];
        }''')
    original = placement()
    zoom = page.evaluate('ui.zoom')
    x,y = page.evaluate("""() => {
        const r = document.querySelector('.art-selection-box').getBoundingClientRect();
        return [r.x+r.width/2, r.y+r.height/2]
    }""")
    touch('touchStart',[(x,y)])
    touch('touchMove',[(x+18,y+12)])
    assert placement() != original, 'Single finger should move unlocked artwork'
    touch('touchStart',[(x+18,y+12),(x+85,y)])
    touch('touchMove',[(x-22,y+12),(x+108,y)])
    touch('touchEnd',[])
    page.wait_for_function('z => ui.zoom > z',arg=zoom)
    assert placement() == original, (placement(),original)
    assert not errors, errors
    browser.close()
