"""Verify v40.78: 1:1 Packaging & Ura-Seal Proof Sheet page, Production packaging spec/cost/shortcuts, and clean labels."""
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

        # 1. Verify buildHomeProofSheetPages appends a valid 1:1 Packaging & Ura-Seal Proof SVG page
        ok_proof = p.evaluate("""async () => {
            card.ofudaSize = '40x140';
            card.ofudaFoldPos = 35;
            const pages = await buildHomeProofSheetPages('a4');
            if (pages.length < 2) return false;
            const last = pages[pages.length - 1];
            const doc = new DOMParser().parseFromString(last, 'image/svg+xml');
            return !doc.querySelector('parsererror') &&
                last.includes('PACKAGING &amp; URA-SEAL PROOF') &&
                last.includes('FLAT BAG HEADER') &&
                last.includes('OFUDA STRIP (40×140mm') &&
                last.includes('URA-SEAL BACK');
        }""")
        assert ok_proof

        # 2. Verify Production spec card, cost estimator & new shortcuts
        p.click('#workspaceTabs [data-workspace="Production"]')
        assert 'Ofuda' in p.inner_text('#prodSpecSummary')
        assert p.is_visible('#btnProdGangOfuda')
        assert p.is_visible('#btnProdGangBacks')
        p.click('#prodCostEstimator summary')
        cost_txt = p.inner_text('#outProdCost')
        assert 'Cards:' in cost_txt and 'Ofuda:' in cost_txt

        assert not errors, errors
        print(entry, 'proof478 passed', flush=True)
        p.close()
    b.close()
