"""Verify v40.56 Batch 12: Bag Studio separate back toy photo and interactive CSS 3D flip mockup."""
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
        p.set_default_timeout(14000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto((root / entry).as_uri())

        # Open Design Lab -> Bag Studio
        p.click('#workspaceTabs [data-workspace="Lab"]')
        p.click('#pressLab nav button[data-panel="Bag Studio"]')
        p.wait_for_selector('#png25:enabled')
        assert p.is_visible('#photoBack25')
        assert p.is_visible('#btnBagFlip3d')

        # Toggle 3D Flip mode -> renders .bag-flip-scene and flips cleanly
        p.click('#btnBagFlip3d')
        assert p.get_attribute('#btnBagFlip3d', 'aria-pressed') == 'true'
        p.wait_for_selector('.bag-flip-card')
        p.click('#btnFlipBagNow')
        assert p.evaluate("document.querySelector('.bag-flip-card').classList.contains('is-flipped')")
        p.click('#btnBagFlip3d')
        assert p.get_attribute('#btnBagFlip3d', 'aria-pressed') == 'false'

        assert not errors, errors
        print(entry, 'bag456 passed', flush=True)
        p.close()
    b.close()
