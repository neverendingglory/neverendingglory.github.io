"""Exercise the unmodified release builds offline using only visible controls."""
import os,tempfile
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw, tempfile.TemporaryDirectory() as temp:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for file, view in [('dist/index.html','1'), ('prism_seal_studio_bundled.html','2')]:
        page=browser.new_page(viewport=dict(width=1380,height=920))
        page.set_default_timeout(30000)
        page.context.set_offline(True)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto((root/file).as_uri())
        click=page.click
        click('[data-workspace=Studio]');click('#btnSeriesMenu');click('#btnAddCard')
        click('[data-workspace=Studio]');click('#btnSeriesMenu');click('#btnComparePair')
        click('#btnExitCompare')
        click('#lblStickerModeBtn');click('#btnModeStickerBack')
        click('.ura-stock-pill[data-ura-stock="sky"]')
        page.wait_for_function("document.querySelector('#previewMount svg')?.outerHTML.includes('#dfecf2')")
        click('#lblStickerModeBtn')
        click('#workspaceTabs [data-workspace="Studio"]')
        click('[data-stab="export"]')
        page.select_option('#selPromoView',view)
        for fmt,btn in [('gif','Gif'),('webm','Video')]:
            with page.expect_download(timeout=60000) as download:
                click('#btnExpPromo'+btn)
            saved=Path(temp)/download.value.suggested_filename
            download.value.save_as(saved)
            assert saved.suffix=='.'+fmt and saved.stat().st_size>5000
            if fmt=='gif':
                with Image.open(saved) as img:
                    assert img.n_frames==24 and img.size==(400,400)
                    first=img.convert('RGB').tobytes()
                    img.seek(12)
                    assert img.convert('RGB').tobytes()!=first
            else:
                assert saved.read_bytes().startswith(bytes.fromhex('1a45dfa3'))
            print(file,fmt,saved.stat().st_size,flush=True)
        assert not errors,errors
        page.close()
    browser.close()
