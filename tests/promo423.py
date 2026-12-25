"""Verify v40.23 Full-Kit animated shimmer GIF/WebM view selector."""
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
        p.set_default_timeout(20000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        from browser_fixture import test_url
        p.goto(test_url(root / entry))

        p.click('#workspaceTabs [data-workspace="Studio"]')
        p.click('[data-stab="export"]')
        p.select_option('#selPromoView', '1')
        assert p.input_value('#selPromoView') == '1'

        # Verify Card + Sticker GIF loop renders cleanly
        ok_gif = p.evaluate("""async () => {
            const blob = await exportPromoGif(0, true, 1);
            return blob && blob.type === 'image/gif' && blob.size > 5000;
        }""")
        assert ok_gif

        assert not errors, errors
        print(entry, 'promo423 passed', flush=True)
        p.close()
    b.close()
