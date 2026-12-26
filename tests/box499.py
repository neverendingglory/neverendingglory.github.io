"""Verify v40.99: Tuck-Box & Blind-Box Dieline Studio, exact millimeter CutContour/Score SVG, 3D folded preview, and 1:1 Press PDF."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)
assert (root / 'VERSION').read_text(encoding='utf-8').strip()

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

        # 1. Open Tuck-Box Dieline Studio from Create mode -> verify flat CutContour & Score SVG
        p.locator('#createStepNav button').last.click()
        p.click('#btnCreateBox99')
        p.wait_for_selector('#boxStudioModal99[open]')
        ok_flat = p.evaluate("""() => {
            const svg = document.querySelector('#boxPreviewStage99 svg')?.outerHTML || '';
            const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
            return !doc.querySelector('parsererror') &&
                svg.includes('#EC008C') &&
                svg.includes('#00A6D6') &&
                svg.includes('OFUDA ZONE');
        }""")
        assert ok_flat

        # 2. Switch to custom dimensions & 3D folded preview + display window
        p.select_option('#bxPreset99', 'mini70')
        assert p.evaluate("getTuckBoxDims99(card).w === 70 && getTuckBoxDims99(card).h === 70")
        p.check('#bxWindow99')
        p.click('#boxView3d99')
        assert p.locator('#boxPreviewStage99 svg polygon').count() >= 3

        # 3. Verify 1:1 PDF builder produces valid %PDF- header for the box net
        ok_pdf = p.evaluate("""async () => {
            const m = getTuckBoxFlatMetrics99(card);
            const raw = renderTuckBoxDielineSVG('bxt-', { includeGuides: false, includeBleed: false, widthAttr: m.flatW + 'mm', heightAttr: m.flatH + 'mm' });
            const blob = await makeSinglePagePdfFromSvg(raw, m.flatW, m.flatH, 120, 'Box Test', 0);
            if (!blob) return false;
            const head = new TextDecoder().decode((await blob.arrayBuffer()).slice(0, 5));
            return head === '%PDF-';
        }""")
        assert ok_pdf

        p.click('#boxDoneBtn99')
        assert p.locator('#boxStudioModal99').count() == 0

        assert not errors, errors
        print(entry, 'box499 passed', flush=True)
        p.close()
    b.close()
