"""Verify v40.33 atelier dialog headers on Washi/Shiro and tonbo color inheritance on Cutting Mat."""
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

        # 1. Verify Design Lab header matches light paper on Washi & Shiro, dark on Aizome
        p.click('#btnLayers')
        washi_lab = p.evaluate("getComputedStyle(document.querySelector('#pressLab header')).backgroundColor")
        assert washi_lab != 'rgb(32, 36, 33)', washi_lab
        p.evaluate("setStudioTheme('shiro')")
        shiro_lab = p.evaluate("getComputedStyle(document.querySelector('#pressLab header')).backgroundColor")
        assert shiro_lab == 'rgb(255, 255, 255)', shiro_lab
        p.evaluate("setStudioTheme('aizome')")
        aizome_lab = p.evaluate("getComputedStyle(document.querySelector('#pressLab header')).backgroundColor")
        assert aizome_lab == 'rgb(12, 23, 38)', aizome_lab
        p.click('#labClose')

        # 2. Verify tonbo corner crop mark color turns light ivory on Cutting Mat
        p.evaluate("setStudioTheme('washi')")
        p.select_option('#selDeskSurface', 'mat')
        tonbo_col = p.evaluate("getComputedStyle(document.querySelector('.desk-tonbo')).color")
        assert tonbo_col == 'rgb(239, 231, 216)', tonbo_col

        assert not errors, errors
        print(entry, 'atelier433 passed', flush=True)
        p.close()
    b.close()
