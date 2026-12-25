"""Verify v40.46 Batch 2: visual start screen launcher and illustrated mode icons."""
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

        # 1. Start screen is non-blocking on initial load, opens from Create -> Start...
        assert p.is_hidden('#startScreenModal')
        p.click('#btnCreateStartScreen')
        assert p.is_visible('#startScreenModal')
        assert p.locator('#startScreenModal .start-card').count() == 5

        # 2. Choosing 48x48 Prism Seal switches to sticker mode and closes modal
        p.click('#startScreenModal [data-start-target="sticker"]')
        assert p.is_hidden('#startScreenModal')
        assert p.evaluate("ui.mode === 'sticker'")

        # 3. Re-open from Menu -> Start Screen... and close with Escape
        p.click('#btnHeaderMenu')
        p.click('#btnOpenStartScreen')
        assert p.is_visible('#startScreenModal')
        p.keyboard.press('Escape')
        assert p.is_hidden('#startScreenModal')

        assert not errors, errors
        print(entry, 'start446 passed', flush=True)
        p.close()
    b.close()
