"""Verify v40.35 full-page Design Lab workspace tab, live header bar, and smooth return to desk."""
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

        # 1. Click Design Lab tab in #workspaceTabs -> opens full-page view, keeps #headerTopBar visible
        p.click('#workspaceTabs [data-workspace="Lab"]')
        assert p.is_visible('#pressLab')
        assert p.evaluate("document.body.classList.contains('is-lab-page')")
        assert p.get_attribute('#workspaceTabs [data-workspace="Lab"]', 'aria-pressed') == 'true'
        assert p.is_visible('#headerTopBar')
        assert not p.is_visible('#studioSidebar')

        # 2. Clicking Studio tab closes Design Lab and switches straight to Studio
        p.click('#workspaceTabs [data-workspace="Studio"]')
        assert not p.is_visible('#pressLab')
        assert not p.evaluate("document.body.classList.contains('is-lab-page')")
        assert p.input_value('#selWorkspace') == 'Studio'
        assert p.is_visible('#studioSidebar')

        # 3. Opening via #btnLayers and closing via #labClose restores Studio
        p.click('#btnLayers')
        assert p.is_visible('#pressLab')
        p.click('#labClose')
        assert not p.is_visible('#pressLab')
        assert p.input_value('#selWorkspace') == 'Studio'

        assert not errors, errors
        print(entry, 'labpage435 passed', flush=True)
        p.close()
    b.close()
