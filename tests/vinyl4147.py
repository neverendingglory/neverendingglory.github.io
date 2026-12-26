"""Verify v41.47: Physical vinyl colourway simulator (translucency, glitter, marble, GID glow, spray gradient, gloss/matte finish, separate eye/teeth/body colours)."""
from browser_fixture import test_url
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
    for entry in ['index.html', 'dist/index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(test_url(root / entry))
        p.wait_for_selector('#previewMount svg')

        res = p.evaluate("""() => {
            const base = { ...stickers[ui.activeIdx] };
            const svgGlo = renderStickerSVG({ ...base, vinylSim47: VINYL_SIM_PRESETS47['Marble GLO Flesh'] }, 'v47a-');
            const svgGid = renderStickerSVG({ ...base, vinylSim47: VINYL_SIM_PRESETS47['GID Green'] }, 'v47b-');
            const svgGlit = renderStickerSVG({ ...base, vinylSim47: VINYL_SIM_PRESETS47['Clear Glitter'] }, 'v47c-');
            const svgMatte = renderStickerSVG({ ...base, vinylSim47: VINYL_SIM_PRESETS47['Matte Kuro Spray'] }, 'v47d-');
            return {
                hasMarbleAndGloss: svgGlo.includes('vinyl-sim-layer') && svgGlo.includes('data-vinyl-finish="gloss"') && svgGlo.includes('vMarbOut') && svgGlo.includes('SprayG'),
                hasGidDarkroom: svgGid.includes('vinyl-gid-darkroom') && svgGid.includes('vGidOut'),
                hasGlitterAndTrans: svgGlit.includes('vGlitOut') && svgGlit.includes('data-vinyl-translucency="58"'),
                hasMatte: svgMatte.includes('data-vinyl-finish="matte"') && svgMatte.includes('vMatteOut')
            };
        }""")
        assert all(res.values()), res
        assert not errors, errors
        print(entry, 'vinyl4147 passed', flush=True)
        p.close()
    b.close()
