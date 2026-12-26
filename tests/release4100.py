"""Verify v41.0: Tuck-Box in Printer Spec Sheet, cross-editor switcher across Header/Ofuda/Box Studios, Export Wizard shortcuts, and VERSION parity guard."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)
ver = (root / 'VERSION').read_text(encoding='utf-8').strip()
assert ver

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

        # 1. Printer Spec Sheet SVG includes Tuck-Box Dieline dimensions
        ok_spec = p.evaluate("""() => {
            card.boxPreset99 = 'tall80';
            const svg = renderPrinterSpecSheetSVG();
            const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
            return !doc.querySelector('parsererror') && svg.includes('TUCK-BOX DIELINE') && svg.includes('80×80×100 mm');
        }""")
        assert ok_spec

        # 2. Cross-editor switcher jumps Ofuda Studio -> Tuck-Box Studio -> Header Studio -> Full Kit
        p.locator('#createStepNav button').last.click()
        p.click('#btnCreateOfuda')
        p.wait_for_selector('#ofudaStudioModal .switch90')
        p.select_option('#ofudaStudioModal .switch90', 'box')
        p.wait_for_selector('#boxStudioModal99[open]')
        p.select_option('#boxStudioModal99 .switch90', 'header-card')
        p.wait_for_selector('#studio42[open]')
        p.select_option('#studio42 .switch90', 'kit')
        p.locator('#createStepNav button').first.click()
        p.wait_for_selector('#simpleTitle20')

        # 3. Export Wizard surfaces Tuck-Box & Pack Reveal actions
        p.click('#workspaceTabs [data-workspace="Production"]')
        assert 'Box ' in p.inner_text('#prodSpecSummary')
        p.click('#btnProdExportWizard')
        p.wait_for_selector('#exportWizard94[open]')
        p.click('#exportWizard94 [data-wiz-dest="promo"]')
        p.click('#wizNext94')
        p.click('#wizNext94')
        assert p.locator('#exportWizard94 [data-wiz-trigger="__packRevealGif"]').is_visible()
        p.click('#wizClose94')

        assert not errors, errors
        print(entry, 'release4100 passed', flush=True)
        p.close()
    b.close()
