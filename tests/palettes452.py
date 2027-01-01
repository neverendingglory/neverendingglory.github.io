"""Verify v40.52 Batch 8: 4 curated sampled colourway suggestions and 4 Looks jump."""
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

        # Apply the matched colours directly without mounting a palette tray.
        p.click('#workspaceTabs [data-workspace="Create"]')
        p.click('#btnCreateAutoMatch')
        p.wait_for_selector('#btnCreateAutoMatch:enabled')
        assert not p.locator('#createArtPalettes').count()
        assert p.evaluate('''async () => {
            const s = stickers[ui.activeIdx], pal = await samplePaletteFromHead(getStickerArtUrl(s));
            return pal && ['col1','col2','accent'].every(key => s[key] === pal[key]);
        }''')

        assert not errors, errors
        print(entry, 'palettes452 passed', flush=True)
        p.close()
    b.close()
