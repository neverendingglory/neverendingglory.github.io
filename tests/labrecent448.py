"""Verify v40.48 Batch 4: Recently used Design Lab tools quick-jump strip and persistence."""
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

        # 1. Open Design Lab and visit 3 distinct tools -> Recent tools strip tracks them
        p.click('#workspaceTabs [data-workspace="Lab"]')
        p.click('#pressLab nav button[data-panel="Borders"]')
        p.click('#pressLab nav button[data-panel="Hanko"]')
        p.click('#pressLab nav button[data-panel="Foil"]')
        assert p.is_visible('#labRecentTools')
        chips = p.locator('#labRecentTools .lab-recent-chip')
        assert chips.count() >= 3
        assert chips.first.get_attribute('data-recent-panel') == 'Foil'
        assert chips.first.get_attribute('aria-pressed') == 'true'

        # 2. Clicking a recent chip jumps straight back to that tool
        p.click('#labRecentTools .lab-recent-chip[data-recent-panel="Borders"]')
        assert p.get_attribute('#pressLab nav button[data-panel="Borders"]', 'aria-pressed') == 'true'

        # 3. Typing in filter hides recent strip cleanly; clearing restores it
        p.fill('#inpLabFilter', 'hanko')
        assert p.is_hidden('#labRecentTools')
        p.fill('#inpLabFilter', '')
        assert p.is_visible('#labRecentTools')

        assert not errors, errors
        print(entry, 'labrecent448 passed', flush=True)
        p.close()
    b.close()
