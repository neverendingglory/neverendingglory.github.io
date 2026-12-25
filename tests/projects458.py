"""Verify v40.58 Batch 14: Project folders, colourway cloning button, and Collection Wall tab."""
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

        # 1. Open Projects modal -> switch to Collection Wall tab -> displays active series plates
        p.click('#btnHeaderMenu')
        p.click('#btnProjects')
        p.wait_for_selector('#projectsModal:not(.hidden)')
        assert p.is_visible('#btnCloneColourwayCurrent')

        p.click('#projectModalTabs button[data-ptab="wall"]')
        p.wait_for_selector('#projectPaneWall .wall-plate-card')
        assert p.locator('#projectPaneWall .wall-plate-card').count() >= 1

        # 2. Clicking a wall card closes modal cleanly
        p.click('#projectPaneWall .wall-plate-card >> nth=0')
        assert p.is_hidden('#projectsModal')

        assert not errors, errors
        print(entry, 'projects458 passed', flush=True)
        p.close()
    b.close()
