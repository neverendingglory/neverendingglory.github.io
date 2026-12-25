"""Verify v40.31 Clear Cache & Update button in Menu popover."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1380, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto((root / entry).as_uri())

        p.click('#btnHeaderMenu')
        assert p.is_visible('#btnClearCacheUpdate')
        assert p.evaluate("typeof window.clearCacheAndUpdateApp === 'function'")
        # On file:// it should safely return false and show toast instead of reloading
        ok = p.evaluate("window.clearCacheAndUpdateApp()")
        assert ok is False

        assert not errors, errors
        print(entry, 'update431 passed', flush=True)
        p.close()
    b.close()
