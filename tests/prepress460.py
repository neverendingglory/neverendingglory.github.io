"""Verify v40.60 Batch 16: 1:1 screen calibration modal, Production layer toggles, cost estimator, and Printer Spec Sheet SVG."""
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

        # 1. Switch to Production workspace -> verify Layer toggles & Cost Estimator
        p.click('#workspaceTabs [data-workspace="Production"]')
        assert p.is_visible('#prodLayerInspectBar')
        p.click('#btnProdLayerCut')
        assert p.evaluate("ui.cutContour === true")

        p.click('#prodCostEstimator summary')
        p.fill('#inpCostQty', '100')
        assert '100' in p.inner_text('#outProdCost')

        # 2. Open 1:1 Screen Calibration modal, adjust DPI, and save
        p.click('#btnOpenCalibrate11')
        assert p.is_visible('#calibrateModal')
        p.locator('#rngCalDpi').fill('110')
        p.locator('#rngCalDpi').dispatch_event('input')
        assert '110 DPI' in p.inner_text('#vCalDpi')
        p.click('#btnSaveCalDpi')
        assert p.is_hidden('#calibrateModal')
        assert p.evaluate("ui.actualZoom === true")

        # 3. Verify Printer Spec Sheet SVG parses cleanly
        spec_ok = p.evaluate("""() => {
            const svg = renderPrinterSpecSheetSVG();
            const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
            return !doc.querySelector('parsererror') && svg.includes('PRINTER INSTRUCTION SHEET');
        }""")
        assert spec_ok

        assert not errors, errors
        print(entry, 'prepress460 passed', flush=True)
        p.close()
    b.close()
