"""Verify v40.73: shape title/plate clearance, Ofuda & Ura-Seal font specs, header Ofuda nav, and unique i18n keys."""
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

        # 1. Verify diamond & ema shapes clamp bottom plate width cleanly
        ok_plate = p.evaluate("""() => {
            stickers[0].showPlate = true;
            stickers[0].plateText = 'HAKU PRESS';
            stickers[0].dieCutShape = 'diamond';
            const dSvg = renderStickerSVG(stickers[0], 'dp73-', {});
            stickers[0].dieCutShape = 'ema';
            const eSvg = renderStickerSVG(stickers[0], 'ep73-', {});
            return dSvg.includes('width="280"') && eSvg.includes('width="380"');
        }""")
        assert ok_plate

        # 2. Verify Ofuda & Ura-Seal characters appear in embedded font specs
        ok_fonts = p.evaluate("""() => {
            card.ofudaText = '妖怪退散';
            card.ofudaStamp = '印';
            stickers[0].uraLore = '秘蔵標本';
            const cSpecs = getCardFontSpecs(stickers[0]).map(f => f.text || '').join('');
            const sSpecs = getStickerFontSpecs(stickers[0]).map(f => f.text || '').join('');
            return cSpecs.includes('妖怪退散') && cSpecs.includes('印') && sSpecs.includes('秘蔵標本');
        }""")
        assert ok_fonts

        assert not errors, errors
        print(entry, 'release473 passed', flush=True)
        p.close()
    b.close()
