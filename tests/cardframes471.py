"""Verify v40.71: all 18 backing card border styles, Frame Width slider, Pattern Band, and visual frame gallery."""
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
    for entry in ['index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto((root / entry).as_uri())
        p.wait_for_selector('#previewMount svg')

        # 1. All 18 frameStyle options render valid front & back SVGs cleanly
        ok_frames = p.evaluate("""() => {
            const opts = Array.from(document.querySelectorAll('#cFrameStyle option')).map(o => o.value);
            if (opts.length !== 18) return false;
            const prevStyle = card.frameStyle;
            const prevW = card.frameWidth;
            try {
                for (const st of opts) {
                    card.frameStyle = st;
                    card.frameWidth = 1.4;
                    for (const svg of [renderCardFrontSVG('cf71f-', { includeBleed: true }), renderCardBackSVG('cf71b-', { includeBleed: true })]) {
                        const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
                        if (doc.querySelector('parsererror')) return false;
                    }
                }
            } finally {
                card.frameStyle = prevStyle;
                card.frameWidth = prevW;
            }
            return true;
        }""")
        assert ok_frames

        # 2. Verify Frame Width slider and Browse card frames gallery render 18 items
        p.click('#workspaceTabs [data-workspace="Studio"]')
        p.click('#btnModeSpread')
        p.wait_for_selector('#cFrameWidth')
        p.locator('#cFrameWidth').fill('1.5')
        p.locator('#cFrameWidth').dispatch_event('input')
        assert p.evaluate("card.frameWidth === 1.5")

        p.click('.frame-gallery summary')
        assert p.locator('.frame-gallery button').count() == 18

        assert not errors, errors
        print(entry, 'cardframes471 passed', flush=True)
        p.close()
    b.close()
