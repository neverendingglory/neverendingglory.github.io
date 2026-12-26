"""Verify v40.94: Guided Export Wizard 3-step flow, automated artwork quality inspector, visual bleed/safe-zone SVG, and Complete release flat-lay mockup."""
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

        # 1. Open Guided Export Wizard from Production -> step through all 3 steps
        p.click('#workspaceTabs [data-workspace="Production"]')
        p.click('#btnProdExportWizard')
        p.wait_for_selector('#exportWizard94[open]')
        assert p.locator('#exportWizard94 [data-wiz-dest]').count() == 5
        p.click('#exportWizard94 [data-wiz-dest="seal"]')
        p.click('#wizNext94')
        p.wait_for_selector('#exportWizard94 .wiz-bleed-box94 svg')
        assert p.locator('#exportWizard94 .wiz-list94 li').count() >= 1
        p.click('#wizNext94')
        assert p.locator('#exportWizard94 [data-wiz-trigger]').count() >= 3
        p.click('#wizClose94')

        # 2. Verify 9th Product Mockup scene ('Complete release flat-lay') exists
        p.click('#workspaceTabs [data-workspace="Lab"]')
        p.click('#pressLab button[data-panel="Mockups"]')
        p.wait_for_selector('#scene20')
        assert p.locator('#scene20 option').nth(8).inner_text() == 'Complete release flat-lay'

        assert not errors, errors
        print(entry, 'production494 passed', flush=True)
        p.close()
    b.close()
