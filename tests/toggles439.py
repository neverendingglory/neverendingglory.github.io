"""Verify v40.39 toggles: 1:1 -> FIT, Design Lab tab toggle, and 48x48 Sticker exiting Compare."""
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

        # 1. 1:1 toggles on then back to FIT
        p.click('#btnZoomActual')
        assert p.get_attribute('#btnZoomActual', 'aria-pressed') == 'true'
        assert p.evaluate('ui.actualZoom === true && ui.autoFit === false')
        p.click('#btnZoomActual')
        assert p.get_attribute('#btnZoomActual', 'aria-pressed') == 'false'
        assert p.evaluate('ui.actualZoom === false && ui.autoFit === true')

        # 2. Design Lab tab toggles open then closed back to desk
        p.click('#workspaceTabs [data-workspace="Lab"]')
        assert p.is_visible('#pressLab')
        p.click('#workspaceTabs [data-workspace="Lab"]')
        assert not p.is_visible('#pressLab')
        assert p.is_visible('#studioSidebar')

        # 3. 48x48 Seal mode button exits Compare mode back to Single
        p.click('[data-workspace=Studio]')
        p.click('#btnSeriesMenu')
        p.click('#btnAddCard')
        p.click('#btnSeriesMenu')
        p.click('#btnComparePair')
        assert p.evaluate('ui.stickerCompare === true')
        p.click('#lblStickerModeBtn')
        assert p.evaluate('ui.stickerCompare === false')
        assert p.get_attribute('#btnComparePair', 'aria-pressed') == 'false'

        assert not errors, errors
        print(entry, 'toggles439 passed', flush=True)
        p.close()
    b.close()
