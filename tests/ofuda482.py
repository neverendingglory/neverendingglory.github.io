"""Verify v40.82: dedicated Ofuda & Senjafuda Studio modal, 8-template visual gallery, safe Shuffle look, and direct controls."""
from browser_fixture import test_url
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
        p.goto(test_url(root / entry))
        p.wait_for_selector('#previewMount svg')

        # 1. Open Ofuda Studio from Studio -> verify 8 live SVG template cards
        p.click('[data-workspace=Studio]')
        p.click('#btnModeOfuda')
        p.wait_for_selector('#ofudaStudioModal[open]')
        assert p.locator('#ofudaShowcaseGrid button[data-ofuda-tpl]').count() == 8
        assert p.locator('#ofudaShowcaseGrid button[data-ofuda-tpl] svg').count() == 8

        # 2. Apply Edo Senjafuda template -> verify size & layout update
        p.click('#ofudaStudioModal .template-toggle42')
        p.click('#ofudaShowcaseGrid button[data-ofuda-tpl="edo-senjafuda"]')
        assert p.evaluate("card.ofudaSize === '48x144' && card.ofudaLayout === 'senjafuda' && card.ofudaBorder === 'senja-waku'")

        # 3. Set a box-lid fold crease & click Shuffle look -> verify size & fold stay untouched
        p.select_option('#osFoldPos', '35')
        p.click('#btnShuffleOfudaStudio')
        assert p.evaluate("card.ofudaSize === '48x144' && Number(card.ofudaFoldPos) === 35")

        # 4. Close modal cleanly
        p.click('#ofudaDoneBtn')
        assert p.locator('#ofudaStudioModal').count() == 0

        assert not errors, errors
        print(entry, 'ofuda482 passed', flush=True)
        p.close()
    b.close()
