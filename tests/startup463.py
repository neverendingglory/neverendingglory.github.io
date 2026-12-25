"""Verify v40.63 Iteration 1: clean startup on file:// with zero JS errors or manifest CORS errors."""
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
        console_errs = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('console', lambda m: console_errs.append(m.text) if m.type == 'error' else None)
        p.goto((root / entry).as_uri())
        p.wait_for_selector('#previewMount svg')

        assert not errors, f"{entry} pageerrors: {errors}"
        manifest_errs = [c for c in console_errs if 'manifest.webmanifest' in c]
        assert not manifest_errs, f"{entry} manifest CORS errors: {manifest_errs}"
        assert p.evaluate("typeof populateFontDropdowns === 'function'")
        print(entry, 'startup463 passed', flush=True)
        p.close()
    b.close()
