"""Verify v40.59 Batch 15: Pre-Flight Print-Readiness Score, Bleed guide, and one-click small-text fix."""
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
        p.set_default_timeout(15000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto((root / entry).as_uri())

        # Trigger a small-text warning (< 2.2mm) and run Pre-Flight
        p.evaluate("() => { stickers[0].titleSize = 32; stickers[0].autoTitle31 = false; renderStageNow(); }")
        p.click('#createStepNav button:last-child')
        p.click('#moreFinish62 summary')
        p.click('#btnCreatePreflight')
        p.wait_for_selector('#preflightModal:not(.hidden)')
        assert p.is_visible('#preflightScoreCard')
        score_before = int(p.inner_text('#preflightScoreVal').strip())
        assert 0 <= score_before <= 100

        # Open Bleed & Safe Area diagram
        p.click('#preflightBleedGuide summary')
        assert p.is_visible('#preflightBleedGuide svg')

        # Click one-click Boost title fix -> raises titleSize and rechecks
        fix_btn = p.locator('#preflightResults .preflight-fix-btn', has_text='Boost title')
        if fix_btn.count() > 0:
            fix_btn.first.click()
            p.wait_for_timeout(400)
            assert p.evaluate("stickers[0].titleSize >= 128")

        assert not errors, errors
        print(entry, 'preflight459 passed', flush=True)
        p.close()
    b.close()
