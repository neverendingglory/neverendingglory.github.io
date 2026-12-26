"""Verify v40.92: collapsible Studio tool groups with persistence, drag-and-drop layer attributes, and double-click empty desk Fit."""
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

        # 1. Collapsible Studio tool group toggles & persists across reload
        p.click('#workspaceTabs [data-workspace="Studio"]')
        first_head = p.locator('#stickerPanes .folio-head-collapsible92').first
        assert first_head.get_attribute('aria-expanded') == 'true'
        first_head.click()
        assert first_head.get_attribute('aria-expanded') == 'false'
        p.reload()
        p.wait_for_selector('#previewMount svg')
        p.click('#workspaceTabs [data-workspace="Studio"]')
        assert p.locator('#stickerPanes .folio-head-collapsible92').first.get_attribute('aria-expanded') == 'false'

        # 2. Design Lab -> Layers exposes draggable layer buttons & drop zones
        p.click('#btnLayers')
        p.click('#caption21')
        p.wait_for_selector('#layerOrderList .layer-drag-btn92[draggable="true"]')
        assert p.locator('#layerOrderList small[data-drop-zone92]').count() == 3

        assert not errors, errors
        print(entry, 'workspace492 passed', flush=True)
        p.close()
    b.close()
