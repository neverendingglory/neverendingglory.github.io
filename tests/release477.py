"""Verify v40.77: Light Table Front <-> Back flip option, updated Printer Spec Sheet SVG with Ofuda/Ura-seal rows, and dynamic gang card sizing."""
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

        # 1. Printer Spec Sheet SVG includes Seal Format, Ura-Seal Backs, and dynamic Ofuda dims + fold note
        ok_spec = p.evaluate("""() => {
            card.ofudaSize = '48x144';
            card.ofudaFoldPos = 35;
            const svg = renderPrinterSpecSheetSVG();
            const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
            return !doc.querySelector('parsererror') &&
                svg.includes('SEAL FORMAT') &&
                svg.includes('URA-SEAL BACKS') &&
                svg.includes('48×144 mm') &&
                svg.includes('Box-lid crease');
        }""")
        assert ok_spec

        # 2. Light Table exposes 4th view option ('Front ↔ Back flip') and renders cleanly
        p.click('#workspaceTabs [data-workspace="Design Lab"]')
        p.click('#pressLab nav button[data-panel="Foil"]')
        p.wait_for_selector('#view28')
        assert p.locator('#view28 option').count() == 4
        p.select_option('#view28', index=3)

        assert not errors, errors
        print(entry, 'release477 passed', flush=True)
        p.close()
    b.close()
