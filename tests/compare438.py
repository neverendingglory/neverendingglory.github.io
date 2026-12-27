"""Verify v40.38 Compare mode toggles off cleanly via #btnComparePair, #btnExitCompare, and Escape."""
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
        from browser_fixture import test_url
        p.goto(test_url(root / entry))

        # Seed a second plate so Compare mode has two plates to pair
        p.click('[data-workspace=Studio]')
        p.click('#btnSeriesMenu')
        p.click('#btnAddCard')

        # 1. Click Compare -> turns on; click Compare again -> turns off
        p.click('#btnSeriesMenu')
        p.click('#btnComparePair')
        assert p.evaluate('ui.stickerCompare === true')
        assert p.get_attribute('#btnComparePair', 'aria-pressed') == 'true'
        p.click('#btnSeriesMenu')
        p.click('#btnComparePair')
        assert p.evaluate('ui.stickerCompare === false')
        assert p.get_attribute('#btnComparePair', 'aria-pressed') == 'false'

        # 2. Click Compare -> exit via #btnExitCompare
        p.click('#btnSeriesMenu')
        p.click('#btnComparePair')
        p.wait_for_selector('#btnExitCompare', state='visible')
        p.click('#btnExitCompare')
        assert p.evaluate('ui.stickerCompare === false')

        # 3. Click Compare -> exit via Escape
        p.click('#btnSeriesMenu')
        p.click('#btnComparePair')
        p.keyboard.press('Escape')
        assert p.evaluate('ui.stickerCompare === false')

        p.click('#btnSeriesMenu')
        p.click('#btnDelCard')
        assert not p.is_visible('#seriesStripWrap91') and p.is_visible('#btnSeriesMenu')
        assert not errors, errors
        print(entry, 'compare438 passed', flush=True)
        p.close()
    b.close()
