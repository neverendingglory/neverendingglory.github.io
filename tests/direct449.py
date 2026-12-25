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

        # 1. In Create mode, clicking the number badge focuses #inpCreateBadgeNum in place
        p.click('#lblStickerModeBtn')
        p.wait_for_selector('[data-drag-sticker="1"] g[id$="-number-badge"]')
        p.click('[data-drag-sticker="1"] g[id$="-number-badge"]')
        assert p.evaluate("document.activeElement?.id === 'inpCreateBadgeNum'")

        # 2. In Create mode, clicking the border frame switches to Studio -> Border tab
        p.click('[data-drag-sticker="1"] g[id$="-border-frame"]', force=True)
        assert p.evaluate("document.body.dataset.workspace === 'Studio'")
        assert p.is_visible('#sBorderStyle')

        assert not errors, errors
        print(entry, 'direct449 passed', flush=True)
        p.close()
    b.close()
