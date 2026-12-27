"""Verify v40.16-v40.19 polish: starter gallery, starburst controls, project templates, and themes."""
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
        from browser_fixture import test_url
        p.goto(test_url(root / entry))

        # 1. Starter gallery opens, populates all 8 head options, and closes cleanly
        p.click("#createStepNav button:nth-child(2)")
        p.click('#btnChooseStarter')
        assert p.locator('#starterHeadsGrid button').count() == 8
        assert p.is_disabled('#btnStarterBuilder')
        p.click('#starterHeadsGrid button:nth-child(2)')
        assert not p.is_disabled('#btnStarterBuilder')
        p.click('#btnStarterClose')
        p.wait_for_selector('#starterGalleryDialog', state='detached')

        # 2. Restored Starburst / Speedlines controls in Studio -> Art & BG
        p.click('#workspaceTabs [data-workspace="Studio"]')
        p.click('[data-stab="colors"]')
        p.select_option('#sStarburstMode', 'rays')
        assert p.is_visible('#boxStarburstOpts')
        assert p.evaluate('stickers[ui.activeIdx].starburstMode === "rays"')
        p.select_option('#sStarburstMode', 'none')
        assert not p.is_visible('#boxStarburstOpts')

        # 3. Starter project templates in Projects modal
        p.click('#btnHeaderMenu')
        p.click('#btnProjects')
        assert p.locator('#projectTemplatesBar button[data-ptpl]').count() == 3
        p.click('#btnCloseProjects')

        # 4. Aizome & Shiro theme switching
        for theme in ['aizome', 'shiro', 'sumi', 'washi']:
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.evaluate('document.body.dataset.theme') == theme

        assert not errors, errors
        print(entry, 'polish419 passed', flush=True)
        p.close()
    b.close()
