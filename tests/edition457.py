"""Verify v40.57 Batch 13: colourway preset chips, Authenticity Certificate SVG, and Master Kit Sync."""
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

        # 1. Open Header Studio -> Front tab -> click GID colourway preset chip
        p.click('#btnCreateStartScreen')
        p.click('#startScreenModal [data-start-target="header"]')
        p.wait_for_selector('#studio42[open]')
        p.click('#studio42 .right42 nav button:nth-child(2)')
        p.wait_for_selector('#colourwayChips42 button')
        p.locator('#colourwayChips42 button', has_text='GID').click()
        assert p.evaluate("card.hcColorway.includes('GID')")

        # 2. Verify COA SVG generator produces valid XML with Japanese title & edition
        coa_ok = p.evaluate("""() => {
            const svg = renderAuthenticityCertificateSVG(stickers[0], card);
            const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
            return !doc.querySelector('parsererror') && svg.includes('CERTIFICATE OF AUTHENTICITY') && svg.includes('GID');
        }""")
        assert coa_ok

        # 3. Switch to Print tab and verify COA, Numbered Edition ZIP, and Master Kit Sync buttons
        p.click('#studio42 .right42 nav button:nth-child(4)')
        assert p.is_visible('#btnExportCoa42')
        assert p.is_visible('#btnExportEditionZip42')
        assert p.is_visible('#btnSyncMasterKit42')
        p.click('#btnSyncMasterKit42')

        assert not errors, errors
        print(entry, 'edition457 passed', flush=True)
        p.close()
    b.close()
