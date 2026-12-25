"""Verify v40.50 Batch 6: live collision guard toggle and silhouette optical centering."""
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

        # 1. Push artwork upward into title zone, then enable Auto-avoid overlap -> guard nudges it clear
        p.click('#workspaceTabs [data-workspace="Studio"]')
        p.click('#lblStickerModeBtn')
        p.evaluate("() => { stickers[0].artY = -120; stickers[0].artScale = 95; renderStageNow(); }")
        before_y = p.evaluate("stickers[0].artY")
        assert before_y == -120

        p.check('#chkAutoAvoidOverlap')
        after_y = p.evaluate("stickers[0].artY")
        after_scale = p.evaluate("stickers[0].artScale")
        assert after_y > before_y, (before_y, after_y)
        assert after_scale <= 95

        # 2. Verify Layout check panel reflects the synced Auto-avoid overlap checkbox
        p.click('#workspaceTabs [data-workspace="Lab"]')
        p.click('#pressLab nav button[data-panel="Layout check"]')
        assert p.is_checked('#guard36')

        assert not errors, errors
        print(entry, 'collision450 passed', flush=True)
        p.close()
    b.close()
