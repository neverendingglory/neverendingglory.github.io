"""Offline character and photo tool interaction, sizing and real export checks."""
from pathlib import Path
import os
import struct
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in [1366, 390]:
        page = browser.new_page(viewport=dict(width=width,height=850))
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.context.set_offline(True)
        page.set_default_timeout(15000)
        page.goto((root/'index.html').as_uri())
        page.click("#createStepNav button:nth-child(2)")
        page.click('#btnChooseStarter')
        page.click('[data-room84=builder]')
        page.click('.starters67')
        assert page.locator('[data-archetype]:visible').count() == 13
        page.locator('[data-archetype]').last.click()
        page.click('.starters67')
        assert page.locator('[data-archetype]:visible').count() == 0
        def check_layout():
            assert page.locator('.bench67').evaluate("""e=>e.getBoundingClientRect().right<=innerWidth+1
              && e.scrollWidth<=e.clientWidth+1 && e.querySelector('#labPreviewBox').getBoundingClientRect().bottom
              <=e.querySelector('.proof67 button').getBoundingClientRect().top"""),width
        check_layout()
        page.evaluate("document.querySelector('button[data-panel=Mockups]').click()")
        page.wait_for_selector('#savePhoto20:enabled')
        check_layout()
        page.click('[data-surface=cyclorama]')
        assert page.input_value('#backdrop57')=='cyclorama' and page.is_visible('#desk20')
        page.select_option('#backdrop57','neon')
        assert page.get_attribute('[data-surface=neon]','aria-pressed')=='true'
        assert not page.is_visible('#desk20')
        page.fill('#angle57','32')
        assert page.inner_text('output[for=angle57]')=='32°'
        page.set_input_files('#photo20',root/'icon-192.png')
        page.click('#resetToy67')
        assert not page.input_value('#photo20')
        page.select_option('#aspect57','story')
        assert page.evaluate("""()=>{const c=document.querySelector('#labPreviewBox canvas');
          return c.width===1080 && c.height===1920 && getComputedStyle(c).objectFit==='contain'}""")
        if width>1000:
            with page.expect_download(timeout=30000) as download:
                page.click('#savePhoto20')
            assert struct.unpack('>II',download.value.path().read_bytes()[16:24])==(1080,1920)
            with page.expect_download(timeout=45000) as download:
                page.click('#btnDropShootZip57')
            with ZipFile(download.value.path()) as z:
                assert len([name for name in z.namelist() if name.endswith('.png')])==4
                assert z.testzip() is None
        assert not errors,errors
        print(width,'passed',flush=True)
        page.close()
    browser.close()
