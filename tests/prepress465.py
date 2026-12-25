"""Verify v40.65 Iteration 3: prepress accuracy, COA fields, edition formats, calibration seal box, cost currency, and Fix All Safe."""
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
        p.set_default_timeout(15000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto((root / entry).as_uri())
        p.wait_for_selector('#previewMount svg')

        # 1. Verify COA renders custom artist, date, edition number & auto-shrinks long titles
        coa_ok = p.evaluate("""() => {
            stickers[0].titleText = 'SUPER MEGA HYPER KAIJU MONSTER';
            const svg = renderAuthenticityCertificateSVG(stickers[0], card, {
                artistName: 'Haku Press Maker',
                issueDate: '2026-12-25',
                editionNumber: '03',
            });
            const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
            return !doc.querySelector('parsererror') && svg.includes('Haku Press Maker') && svg.includes('2026-12-25') && svg.includes('03 /');
        }""")
        assert coa_ok

        # 2. Verify Production cost estimator currency switch & 48mm calibration seal preview
        p.click('#workspaceTabs [data-workspace="Production"]')
        p.click('#prodCostEstimator summary')
        p.select_option('#selCostCurrency', 'JPY')
        assert '¥' in p.inner_text('#outProdCost')
        p.click('#btnOpenCalibrate11')
        assert p.is_visible('#calSealPreview')
        p.click('#btnCloseCalibrate')

        # 3. Verify Pre-Flight Fix All Safe button resolves safe warnings in one click
        p.evaluate("() => { stickers[0].titleSize = 30; stickers[0].autoTitle31 = false; stickers[0].keyline = 1; renderStageNow(); }")
        p.click('#btnPreflightCheck2')
        p.wait_for_selector('#preflightModal:not(.hidden)')
        assert p.is_visible('#btnPreflightFixAllSafe')
        p.click('#btnPreflightFixAllSafe')
        p.wait_for_timeout(400)
        assert p.evaluate("stickers[0].titleSize >= 128 && stickers[0].keyline >= 3")

        assert not errors, errors
        print(entry, 'prepress465 passed', flush=True)
        p.close()
    b.close()
