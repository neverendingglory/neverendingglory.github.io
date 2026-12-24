"""Verify v40.21 storage guardrails: 2400px raster upload cap and Projects storage quota readout."""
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

        # 1. Verify capRasterDataUrl downscales oversized raster images to maxDim
        res = p.evaluate("""async () => {
            const c = document.createElement('canvas');
            c.width = 2800; c.height = 1400;
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#c51428'; ctx.fillRect(0, 0, 2800, 1400);
            const url = c.toDataURL('image/png');
            return await window.capRasterDataUrl(url, 2400);
        }""")
        assert res['resized'] is True and res['newW'] == 2400 and res['newH'] == 1200

        # 2. Verify Projects modal displays local storage readout
        p.click('#btnHeaderMenu')
        p.click('#btnProjects')
        p.wait_for_function("document.getElementById('lblStorageQuota')?.textContent?.includes('Storage')")
        p.click('#btnCloseProjects')

        assert not errors, errors
        print(entry, 'storage421 passed', flush=True)
        p.close()
    b.close()
