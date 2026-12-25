"""Verify v40.52 Batch 8: 4 curated sampled colourway suggestions and 4 Looks jump."""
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

        # Click Auto-match colours -> populates 4 curated colourway chips
        p.click('#btnCreateAutoMatch')
        p.wait_for_selector('#createArtPalettes:not([hidden])')
        assert p.locator('#createArtPalettes .art-pal-chip').count() == 4

        # Click Showa chip -> applies Showa vermilion colourway
        p.click('#createArtPalettes .art-pal-chip[data-pal-id="showa"]')
        assert p.evaluate("stickers[0].col1 === '#d93829'")

        # Click 4 Looks -> opens Design Lab Variations
        p.click('#btnCreateFourLooks')
        assert p.is_visible('#pressLab')
        assert p.get_attribute('#pressLab nav button[data-panel="Variations"]', 'aria-pressed') == 'true'

        assert not errors, errors
        print(entry, 'palettes452 passed', flush=True)
        p.close()
    b.close()
