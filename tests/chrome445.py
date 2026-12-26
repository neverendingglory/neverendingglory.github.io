"""Verify v40.45 Batch 1 chrome audit: deduplicated #explore label, 30px toolbar rhythm, and active indicators."""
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

        # 1. #explore no longer duplicates "Design Lab" and opens Variations cleanly
        assert 'Variations' in p.inner_text('#explore')
        p.click('#explore')
        assert p.is_visible('#pressLab')
        assert p.get_attribute('#pressLab nav button[data-panel="Variations"]', 'aria-pressed') == 'true'
        p.click('#labClose')
        p.wait_for_selector('#btnModeKit', state='visible')

        # 2. Mode strip buttons share uniform 30px height on desktop
        heights = p.evaluate("""() => {
            const ids = ['btnLabSearch', 'btnLayers', 'explore', 'btnModeKit', 'lblStickerModeBtn', 'btnShuffleStyle'];
            return ids.map(id => Math.round(document.getElementById(id).getBoundingClientRect().height));
        }""")
        assert all(h == 30 for h in heights), heights

        # 3. Active mode button carries aria-pressed="true" and non-empty box-shadow accent
        shadow = p.evaluate("""() => {
            const el = document.querySelector('#headerViewModes button.mode-btn[aria-pressed="true"]');
            return el ? getComputedStyle(el).boxShadow : '';
        }""")
        assert shadow and shadow != 'none', shadow

        assert not errors, errors
        print(entry, 'chrome445 passed', flush=True)
        p.close()
    b.close()
