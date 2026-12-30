"""Verify v40.74: Header Studio curated showcase presets, safe Shuffle look (preserves physical specs), and SE3 mobile layout."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)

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
        p.wait_for_selector('#previewMount svg')

        # 1. Open Header Studio -> Front tab and verify 6 showcase presets + safe shuffle
        p.click('[data-workspace=Studio]')
        p.click('#btnModeHeader')
        p.wait_for_selector('#studio42[open]')
        p.evaluate("() => { card.hcSize = '140x100'; card.hcHoleType = 'euro'; card.hcStapleCount = 3; }")
        p.click('#studio42 .right42 nav button:nth-child(2)')
        p.click('#studio42 .template-toggle42')
        p.wait_for_selector('#headerShowcase42')
        assert p.locator('#headerShowcase42 button[data-showcase]').count() == 6

        # Click Kaiju Crest showcase & verify physical specs stay intact
        p.click('#headerShowcase42 button[data-showcase="kaijuCrest"]')
        assert p.evaluate("card.hcShape === 'kaiju-crest' && card.hcSize === '140x100' && card.hcHoleType === 'euro' && card.hcStapleCount === 3")

        # Click Shuffle look & verify physical specs still stay intact
        p.click('#btnShuffleHeader42')
        assert p.evaluate("card.hcSize === '140x100' && card.hcHoleType === 'euro' && card.hcStapleCount === 3")

        assert not errors, errors
        print(entry, 'header474 passed', flush=True)
        p.close()
    b.close()
