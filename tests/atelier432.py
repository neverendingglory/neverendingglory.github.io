"""Verify v40.32 Showa horror default look & Japanese print atelier UI pass."""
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

        # 1. Verify Showa horror default state on plate 0 & backing card
        defaults = p.evaluate("""() => ({
            border: stickers[0].borderStyle,
            holo: stickers[0].holoStyle,
            backdrop: stickers[0].backdrop,
            font: stickers[0].titleFont,
            fill: stickers[0].titleFill,
            crest: stickers[0].crestShape,
            rough: stickers[0].roughBorder,
            halftone: stickers[0].titleHalftone,
            cPattern: card.pattern,
            cOverlay: card.overlay,
            cGround: card.groundStyle,
            cFont: card.headFont,
        })""")
        assert defaults == {
            'border': 'web20',
            'holo': 'star38',
            'backdrop': 'holo',
            'font': 'Anton',
            'fill': 'sunset',
            'crest': 'hanko',
            'rough': True,
            'halftone': True,
            'cPattern': 'web20',
            'cOverlay': 'clouds6',
            'cGround': 'bokashi-vignette',
            'cFont': 'Anton',
        }, defaults

        # 2. Verify vertical tategaki proof slug & Cutting Mat desk surface
        assert p.is_visible('#deskProofSlug')
        assert '試刷' in p.inner_text('#deskProofSlug')
        p.select_option('#selDeskSurface', 'mat')
        assert p.evaluate("document.querySelector('main.workbench-desk').classList.contains('desk-cutting-mat')")

        # 3. Verify light paper header on Washi & dark header on Sumi
        washi_bg = p.evaluate("getComputedStyle(document.getElementById('headerTopBar')).backgroundColor")
        assert washi_bg != 'rgb(32, 36, 33)', washi_bg
        p.evaluate("setStudioTheme('sumi')")
        sumi_bg = p.evaluate("getComputedStyle(document.getElementById('headerTopBar')).backgroundColor")
        assert sumi_bg == 'rgb(32, 36, 33)', sumi_bg

        assert not errors, errors
        print(entry, 'atelier432 passed', flush=True)
        p.close()
    b.close()
