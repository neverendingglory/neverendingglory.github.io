"""Verify v40.27 polish: hidden empty #stageSurfaceBar on card views, independent-card pips, and Design Lab theme tokens."""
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

        assert not p.is_visible("#stageSurfaceBar")  # Create hides the empty bar
        p.click('#workspaceTabs [data-workspace="Studio"]')
        # 1. Surface bar visible in kit/sticker, completely hidden in card-front/card-back/header-card
        assert p.is_visible('#stageSurfaceBar')
        p.click('#btnModeCardFront')
        assert not p.is_visible('#stageSurfaceBar')
        assert p.evaluate("document.getElementById('stageSurfaceBar').hidden === true")
        p.click('#btnModeKit')
        assert p.is_visible('#stageSurfaceBar')

        # 2. Independent backing-card pip appears in series strip and stage filmstrip
        p.click('[data-workspace=Studio]');p.click('#btnSeriesMenu');p.click('[data-workspace=Studio]');click('#btnSeriesMenu');click('#btnAddCard')
        p.evaluate('setActiveCardIndependent(true)')
        assert p.locator('#stagePlateFilmstrip .plate-indep-dot').count() == 1
        assert p.locator('#seriesStrip .plate-indep-dot').count() == 1
        p.evaluate('setActiveCardIndependent(false)')
        assert p.locator('#stagePlateFilmstrip .plate-indep-dot').count() == 0

        # 3. Design Lab opens cleanly across Aizome & Shiro with zero page errors
        for theme in ['aizome', 'shiro']:
            p.evaluate('t => setStudioTheme(t)', theme)
            p.click('#btnLayers')
            assert p.is_visible('#pressLab')
            p.click('#labClose')

        assert not errors, errors
        print(entry, 'gui427 passed', flush=True)
        p.close()
    b.close()
