"""Offline Create collection paging, favourite targets and step actions."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width,height,lang in [(375,667,'en'),(390,844,'ja'),(412,740,'en')]:
        p=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=True,reduced_motion='reduce')
        p.context.set_offline(True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(6000)
        p.add_init_script(f"localStorage.setItem('haku_press_lang_v1','{lang}')")
        p.goto((root/'index.html').as_uri())
        p.wait_for_selector('#previewMount svg')
        cards=p.locator('#featuredLooksGrid button')
        def looks():
            return cards.evaluate_all('els=>els.map(e=>e.dataset.look)')
        def color(selector):
            return p.locator(selector).evaluate('e=>getComputedStyle(e).backgroundColor')
        initial=looks()
        seen=[]
        for count in [2]*7+[1]:
            assert len(looks())==count
            seen.extend(looks())
            assert cards.evaluate_all("""els=>els.every(e=>{
                const art=e.querySelector('svg').getBoundingClientRect();
                const star=e.querySelector('.look-fav42').getBoundingClientRect();
                return art.width>150 && star.width>=44 && star.height>=44 && star.top>=art.bottom-1 &&
                    [...e.querySelectorAll('.look-primary42,.look-sub42')].every(t=>t.scrollWidth<=t.clientWidth);
            })""")
            if count==2:p.locator('#next128').tap()
        assert len(set(seen))==15 and p.locator('#next128').is_disabled()
        for _ in range(7):p.locator('#prev128').tap()
        assert looks()==initial and p.locator('#prev128').is_disabled()
        active=cards.evaluate_all('els=>els.map(e=>e.getAttribute("aria-pressed"))')
        cards.first.locator('.look-fav42').tap()
        assert cards.evaluate_all('els=>els.map(e=>e.getAttribute("aria-pressed"))')==active
        p.locator('#designFilter').select_option('fav')
        assert looks()==initial[:1] and p.is_hidden('#next128')
        cards.first.locator('.look-fav42').tap()
        assert p.is_visible('#collectionFilterEmpty42') and p.is_hidden('#next128')
        p.locator('#designFilter').select_option('all')
        for _ in range(7):p.locator('#next128').tap()
        assert looks()==seen[-1:]
        p.set_viewport_size(dict(width=844,height=390))
        p.wait_for_function('featuredLooksGrid.children.length===3')
        assert looks()==seen[-3:]
        p.set_viewport_size(dict(width=width,height=height))
        p.wait_for_function('featuredLooksGrid.children.length===2')
        assert looks()==seen[-3:-1]
        for step in (1,2,3):
            p.locator('#createStepNav button').nth(step).tap()
            p.wait_for_timeout(350)
            if step==1:
                assert color('#btnCreateUpload')!=color('#createPager62 button:last-child')
            elif step==2:
                assert p.is_visible('.qr-link76')
            else:
                assert color('#btnDownloadSticker')!=color('#btnCreateReleaseKit')
                if lang=='ja': assert 'シール' in p.inner_text('#btnDownloadSticker')
        assert not errors,errors
        p.close()
        print(width,lang,'passed')
