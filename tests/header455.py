"""Verify v40.55 Batch 11: Toy dimension calculator, Kaiju Crest silhouette, and Panoramic header template."""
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

        # 1. Open Header Studio via Start Screen -> Sofubi Bag Header
        p.click('#btnCreateStartScreen')
        p.click('#startScreenModal [data-start-target="header"]')
        p.wait_for_selector('#studio42[open]')

        # 2. Open Toy Size Calculator, enter 90 x 45 x 180 mm, and apply recommended size
        p.click('#toySizeCalc42 summary')
        p.fill('#inpToyCalcW', '90')
        p.fill('#inpToyCalcD', '45')
        p.fill('#inpToyCalcH', '180')
        p.click('#btnApplyToyCalc42')
        assert p.evaluate("card.hcSize === 'custom' && card.hcCustomW >= 150")

        # 3. Select Kaiju Crest die-cut shape
        p.select_option('#studio42 select[name="hcShape"]', 'kaiju-crest')
        assert p.evaluate("card.hcShape === 'kaiju-crest'")

        # 4. Switch to Front tab and select Panoramic template
        p.click('#studio42 .right42 nav button:nth-child(2)')
        p.click('#studio42 .tiles42 button[data-design="panoramic"]')
        assert p.evaluate("card.hcDesign42 === 'panoramic'")

        assert not errors, errors
        print(entry, 'header455 passed', flush=True)
        p.close()
    b.close()
