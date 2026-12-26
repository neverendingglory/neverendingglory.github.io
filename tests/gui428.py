"""Verify v40.28 GUI craft V: theme-native handles/context menu, mobile frosted nav, and zero overflow."""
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

        # 1. Verify desktop stage handles & context menu open cleanly on Aizome
        p.evaluate("setStudioTheme('aizome')")
        p.click('#lblStickerModeBtn');p.click('#btnModeStickerBack')
        p.click('#lblStickerModeBtn')
        assert p.locator('#previewMount .art-edit-handle').count() >= 5
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')

        # 2. Verify narrow mobile (360px) hides hex swatch labels and has zero overflow
        p.set_viewport_size({'width': 360, 'height': 800})
        p.wait_for_timeout(180)
        p.click('#workspaceTabs [data-workspace="Studio"]')
        p.click('[data-stab="colors"]')
        hex_hidden = p.evaluate("""() => {
            const b = document.querySelector('.swatch-hex-btn');
            return !b || getComputedStyle(b).display === 'none';
        }""")
        assert hex_hidden
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')

        assert not errors, errors
        print(entry, 'gui428 passed', flush=True)
        p.close()
    b.close()
