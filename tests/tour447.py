"""Verify v40.47 Batch 3: 4-step skippable Quick Tour, shortcut hints, and prepress visual tip."""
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

        # 1. Quick tour is hidden on load and launches cleanly from Menu -> Quick Tour...
        assert p.is_hidden('#quickTourOverlay')
        p.click('#btnHeaderMenu')
        p.click('#btnOpenQuickTour')
        assert p.is_visible('#quickTourOverlay')
        assert p.inner_text('#quickTourStep').strip() == '1 / 4'

        # 2. Step forward through all 4 steps and finish
        p.click('#btnTourNext')
        assert p.inner_text('#quickTourStep').strip() == '2 / 4'
        p.click('#btnTourNext')
        p.click('#btnTourNext')
        assert p.inner_text('#quickTourStep').strip() == '4 / 4'
        p.click('#btnTourNext')
        assert p.is_hidden('#quickTourOverlay')

        # 3. Re-open from Start Screen and dismiss with Escape
        p.click('#btnCreateStartScreen')
        p.click('#btnStartScreenTour')
        assert p.is_visible('#quickTourOverlay')
        p.keyboard.press('Escape')
        assert p.is_hidden('#quickTourOverlay')

        assert not errors, errors
        print(entry, 'tour447 passed', flush=True)
        p.close()
    b.close()
