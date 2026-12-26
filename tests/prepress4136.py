"""Verify v41.36: Pre-Flight JSON spec export, standalone A4 Printer Spec Sheet SVG export, and readiness metadata."""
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
    for entry in ['index.html', 'dist/index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(test_url(root / entry))
        p.wait_for_selector('#previewMount svg')

        res = p.evaluate("""async () => {
            await runPreflightPrintCheck();
            const hasJsonBtn = !!document.getElementById('btnSavePreflightJson');
            const hasSpecBtn = !!document.getElementById('btnSavePreflightSpec');
            const spec = buildPrepressSpecJson({ score: 98, grade: 'A' }, [], ['All clear']);
            const svg = renderPrinterSpecSheetSVG();
            return {
                hasJsonBtn,
                hasSpecBtn,
                version: spec.version,
                plateCount: spec.plates.length,
                trimW: spec.seal.trimMM[0],
                svgOk: svg.includes('PRINTER INSTRUCTION SHEET') && svg.includes('210mm')
            };
        }""")
        assert res['hasJsonBtn'] and res['hasSpecBtn'], res
        assert res['version'] == '41.36', res
        assert res['plateCount'] >= 1 and res['trimW'] >= 48, res
        assert res['svgOk'], res
        assert not errors, errors
        print(entry, 'prepress4136 passed', flush=True)
        p.close()
    b.close()
