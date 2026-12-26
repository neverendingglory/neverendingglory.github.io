"""Verify v40.22 48x48mm Sticker Back (ura-seal) view mode, SVG rendering, and PNG export."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1380, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        from browser_fixture import test_url
        p.goto(test_url(root / entry))

        p.click('#lblStickerModeBtn');p.click('#btnModeStickerBack')
        p.wait_for_selector('#previewMount svg')
        assert p.evaluate("ui.mode === 'sticker-back'")
        assert p.evaluate("document.querySelector('#previewMount svg')?.textContent.includes('URA-SEAL')")

        ok_png = p.evaluate("""async () => {
            const blob = await makeStickerBackPng(0, 512, false);
            return blob && blob.type === 'image/png' && blob.size > 1000;
        }""")
        assert ok_png

        assert not errors, errors
        print(entry, 'uraseal422 passed', flush=True)
        p.close()
    b.close()
