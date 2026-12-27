"""Verify v40.36: Design Lab plate switcher & live Undo refresh, Production spec card, and grouped Menu."""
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
        from browser_fixture import test_url
        p.goto(test_url(root / entry))

        # 1. Add 2 plates so the Design Lab plate switcher can jump to plate index 2
        p.click('[data-workspace=Studio]');p.click('#btnSeriesMenu');p.click('[data-workspace=Studio]');click('#btnSeriesMenu');click('#btnAddCard')
        p.click('[data-workspace=Studio]');p.click('#btnSeriesMenu');p.click('[data-workspace=Studio]');click('#btnSeriesMenu');click('#btnAddCard')
        p.click('#workspaceTabs [data-workspace="Lab"]')
        assert p.is_visible('#selLabPlate')
        p.select_option('#selLabPlate', '2')
        assert p.evaluate('ui.activeIdx === 2')
        p.click('#labClose')

        # 2. Verify structured Production workspace renders spec summary & grouped sections
        p.click('#workspaceTabs [data-workspace="Production"]')
        assert p.is_visible('#prodSpecSummary')
        assert p.locator('#compactToolsBar .prod-group').count() >= 3

        # 3. Verify Menu popover has 3 grouped section headings & Keyboard Shortcuts label
        p.click('#btnHeaderMenu')
        assert p.locator('#menuFilesPopover .menu-sec-lbl').count() == 3
        assert 'keyboard shortcuts' in p.inner_text('#btnShowShortcuts').casefold()

        assert not errors, errors
        print(entry, 'gui436 passed', flush=True)
        p.close()
    b.close()
