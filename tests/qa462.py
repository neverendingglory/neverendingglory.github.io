"""Verify v40.62 Batch 18: render perf metrics, Diagnostics modal, asset memory summary, and mobile viewport."""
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

        # 1. Verify perf telemetry object and asset memory summary helper
        p.evaluate("renderStage()")
        p.wait_for_timeout(150)
        assert p.evaluate("window._studioPerf && window._studioPerf.renders >= 1")
        assert p.evaluate("typeof getAssetMemorySummary === 'function' && typeof getAssetMemorySummary().mb === 'number'")

        # 2. Open Menu -> Diagnostics... -> verify modal & report content -> Escape closes
        p.click('#btnHeaderMenu')
        p.click('#btnOpenDiagnostics')
        assert p.is_visible('#diagnosticsModal')
        diag_txt = p.inner_text('#diagnosticsBody')
        assert 'Haku Press Studio v40.' in diag_txt and 'Stage Renders:' in diag_txt
        p.keyboard.press('Escape')
        assert p.is_hidden('#diagnosticsModal')

        # 3. Mobile viewport sanity check (390x844 iPhone)
        p.set_viewport_size({'width': 390, 'height': 844})
        p.wait_for_timeout(150)
        assert not errors, errors
        print(entry, 'qa462 passed', flush=True)
        p.close()
    b.close()
