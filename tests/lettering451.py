"""Verify v40.51 Batch 7: independent Outer Stroke, Drop Shadow, and Vintage Plate Shift controls."""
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

        p.click('#workspaceTabs [data-workspace="Studio"]')
        p.click('#lblStickerModeBtn')
        p.click('.stab-btn[data-stab="text"]')

        # Set Outer Stroke, Drop Shadow, and Vintage Plate Shift
        p.locator('#sOuterStroke').fill('16')
        p.locator('#sOuterStroke').dispatch_event('input')
        p.locator('#sShadowOffset').fill('8')
        p.locator('#sShadowOffset').dispatch_event('input')
        p.locator('#sPlateShift').fill('3.5')
        p.locator('#sPlateShift').dispatch_event('input')

        assert p.evaluate("stickers[0].outerStroke === 16 && stickers[0].shadowOffset === 8 && stickers[0].plateShift === 3.5")
        svg_html = p.evaluate("document.querySelector('#previewMount svg')?.outerHTML || ''")
        assert 'vintage-plate-shift' in svg_html and '#00a6d6' in svg_html

        assert not errors, errors
        print(entry, 'lettering451 passed', flush=True)
        p.close()
    b.close()
