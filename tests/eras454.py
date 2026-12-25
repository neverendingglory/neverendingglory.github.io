"""Verify v40.54 Batch 10: historical era filter bar, motif reference card, and expanded dentoshoku palettes."""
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

        # 1. Open Design Lab -> Collections and verify era filter bar + motif reference card
        p.click('#workspaceTabs [data-workspace="Lab"]')
        p.click('#pressLab nav button[data-panel="Collections"]')
        assert p.is_visible('#collectionEraBar')
        assert p.is_visible('#collectionMotifNote')

        # 2. Filter to Showa -> narrows list to 4 Showa collections
        p.click('#collectionEraBar .era-filter-pill[data-era="showa"]')
        visible_showa = p.locator('.collection-list > button:not([hidden])').count()
        assert visible_showa == 4, visible_showa

        # 3. Filter back to All -> shows all 15 collections
        p.click('#collectionEraBar .era-filter-pill[data-era="all"]')
        assert p.locator('.collection-list > button:not([hidden])').count() == 15

        # 4. Verify expanded traditional Japanese palettes exist
        assert p.evaluate("DENTOSHOKU_SWATCHES.some(x => x.id === 'kuchinashi') && DENTOSHOKU_SWATCHES.some(x => x.id === 'asagi')")

        assert not errors, errors
        print(entry, 'eras454 passed', flush=True)
        p.close()
    b.close()
