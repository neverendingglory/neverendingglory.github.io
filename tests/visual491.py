"""Verify v40.91: visual SVG thumbnails in Favourites & Recents (#drawer90), Floating UI Japanese tooltips, and dark mode contrast tokens."""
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
    for entry in ['index.html', 'dist/index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto((root / entry).as_uri())
        p.wait_for_selector('#previewMount svg')

        # 1. Open Favourites & Recents -> Borders, Foils, Templates render live SVG thumbnails
        p.click('[data-workspace=Studio]')
        p.click('#shelf90')
        p.wait_for_selector('#drawer90[open]')
        for tab_idx in (3, 4, 5):
            p.click(f'#drawer90 nav button:nth-child({tab_idx})')
            assert p.locator('#drawer90 .shelf-thumb91 svg').count() >= 4
        p.keyboard.press('Escape')

        # 2. Floating UI Japanese tooltip element is initialized
        assert p.locator('#jpTooltip91').count() == 1

        # 3. Dark mode contrast tokens resolve cleanly in Sumi Night & Aizome
        for theme in ('sumi', 'aizome'):
            p.locator(f'[data-theme-pick="{theme}"]').evaluate('button => button.click()')
            assert p.get_attribute('body', 'data-theme') == theme
            on_red = p.evaluate("getComputedStyle(document.body).getPropertyValue('--on-red').trim()")
            assert on_red, f"Missing --on-red for {theme}"

        assert not errors, errors
        print(entry, 'visual491 passed', flush=True)
        p.close()
    b.close()
