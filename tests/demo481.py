"""Verify v40.81: Kubi / Bad Pull Toys starter demo + IG QR, Pre-Flight demo-brand warnings, and clean neutral New-project reset."""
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

        # 1. Initial load opens on the Kubi / Bad Pull Toys demo with Bad Pull Toys IG QR
        ok_demo = p.evaluate("""() => {
            return stickers.length === 1 &&
                stickers[0].titleText === 'KUBI' &&
                stickers[0].kanjiText === '首' &&
                card.brandLeft === 'BAD PULL TOYS' &&
                card.qrUrl === 'https://www.instagram.com/badpulltoys/';
        }""")
        assert ok_demo

        # 2. Pre-Flight warns about demo character, demo studio name, and demo QR URL
        p.click('#createStepNav button:last-child')
        p.click('#moreFinish62 summary')
        p.click('#btnCreatePreflight')
        p.wait_for_selector('#preflightModal:not(.hidden)')
        pf_txt = p.inner_text('#preflightResults')
        assert 'KUBI' in pf_txt and 'BAD PULL TOYS' in pf_txt and 'badpulltoys' in pf_txt
        p.click('#btnClosePreflight')

        # 3. Starting a fresh project clears demo branding to NEUTRAL_IDENTITY (and honours saved Brand Profiles)
        p.evaluate("() => resetStudioProject()")
        p.wait_for_timeout(200)
        ok_neutral = p.evaluate("""() => {
            return stickers.length === 1 &&
                stickers[0].titleText === 'SEAL 01' &&
                !hasStickerArt(stickers[0]) &&
                card.brandLeft === 'YOUR STUDIO' &&
                card.qrUrl === 'https://instagram.com/';
        }""")
        assert ok_neutral

        assert not errors, errors
        print(entry, 'demo481 passed', flush=True)
        p.close()
    b.close()
