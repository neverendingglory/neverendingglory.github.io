"""Destination-specific review and actual seal PNG size, offline."""
from pathlib import Path
import os
import struct
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in [1366,390]:
        p=b.new_page(viewport=dict(width=width,height=825))
        p.context.set_offline(True)
        p.set_default_timeout(8000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto((root/'index.html').as_uri())
        p.wait_for_selector('#previewMount svg')
        p.evaluate("openExportWizard94()")
        def fits():
            assert p.locator('#wizBody94').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        for dest in ['promo','kit','proof','gang','seal']:
            fits()
            p.click('[data-wiz-dest='+dest+']')
            p.click('#wizNext94')
            fits()
            assert p.is_visible('#wizBleedChk94')==(dest in ('kit','gang','seal'))
            assert p.is_visible('#wizDuplexChk94')==(dest=='gang')
            assert p.is_visible('#wizArt68')==(dest!='promo')
            if dest=='gang':
                p.select_option('[data-source=selGangPaperSticker]','a3')
                assert p.input_value('#selGangPaperCard')=='a3'
            if dest=='proof':
                p.select_option('[data-source=selProofPaper]','letter')
                assert 'Letter' in p.inner_text('.spec68')
            if dest=='seal':
                p.select_option('[data-source=selStickerRes]','1024')
                p.check('#wizBleedChk94')
                assert '1109 × 1109 px' in p.inner_text('.spec68')
                assert p.is_checked('#chkStickerBleed')
                assert 'BAD PULL' not in p.inner_text('#notes68')
            summary=p.inner_text('.spec68')
            p.click('#wizNext94')
            fits()
            assert p.inner_text('.spec68')==summary
            assert p.evaluate("""[...document.querySelectorAll('[data-wiz-trigger]')].every(b=>
                b.dataset.wizTrigger.startsWith('__')||b.dataset.wizTrigger==='btnExportSocialKit'||document.getElementById(b.dataset.wizTrigger))""")
            if dest!='seal':
                p.click('[data-wstep="0"]')
        if width>1000:
            with p.expect_download(timeout=30000) as dl:
                p.click('[data-wiz-trigger=btnExpStickerPng]')
            assert '1109px' in dl.value.suggested_filename
            assert struct.unpack('>II',dl.value.path().read_bytes()[16:24])==(1109,1109)
        assert not errors,errors
        print(width,'passed',flush=True)
        p.close()
    b.close()
