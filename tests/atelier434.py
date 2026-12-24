"""Verify v40.34 Design Lab light-header breadcrumb contrast and active featured look highlight."""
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

        # 1. Verify Showa horror featured look tile is marked active on first load
        assert p.get_attribute('#featuredLooksGrid button[data-look="0"]', 'aria-pressed') == 'true'
        assert p.get_attribute('#featuredLooksGrid button[data-look="11"]', 'aria-pressed') == 'false'

        # 2. Verify Design Lab breadcrumb text uses dark muted ink on Washi/Shiro (not pale cream)
        p.click('#btnLayers')
        path_col = p.evaluate("getComputedStyle(document.getElementById('lblLabPath')).color")
        assert path_col != 'rgb(233, 203, 145)', path_col
        p.click('#labClose')

        assert not errors, errors
        print(entry, 'atelier434 passed', flush=True)
        p.close()
    b.close()
