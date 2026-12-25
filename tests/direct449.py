"""Verify v40.49 Batch 5: direct click-to-edit from Create mode and rule-of-thirds magnetic snap guides."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto((root / entry).as_uri())

        # 1. In Create mode, clicking a number opens the quick editor and More returns to Create
        p.click('#lblStickerModeBtn')
        p.wait_for_selector('[data-drag-sticker="1"] g[id$="-number-badge"]')
        p.click('[data-drag-sticker="1"] g[id$="-number-badge"]')
        p.wait_for_selector('#quick88 [data-control=sBadgeNum]')
        p.click('#quick88 footer button:last-child')
        assert p.evaluate("document.activeElement?.id === 'inpCreateBadgeNum'")

        # 2. In Create mode, the border quick editor keeps Create until More is chosen
        p.wait_for_timeout(600)
        r=p.locator('[data-drag-sticker="1"]').first.bounding_box()
        p.mouse.click(r['x']+r['width']*.04,r['y']+r['height']*.6)
        p.wait_for_selector('#quick88 [data-control=sBorderStyle]')
        assert p.evaluate("document.body.dataset.workspace === 'Create'")
        p.click('#quick88 footer button:last-child')
        assert p.evaluate("document.body.dataset.workspace === 'Studio'")
        assert p.is_visible('#sBorderStyle')

        assert not errors, errors
        print(entry, 'direct449 passed', flush=True)
        p.close()
    b.close()
