"""Verify v41.49: Vintage Japanese printing effects (ink misregistration, halftone density, paper ageing, ink spread, faded colours, worn edges, photocopy degradation)."""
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
            const svgShow = renderStickerSVG({ ...base, vintagePrint49: VINTAGE_PRINT_PRESETS49['Shōwa Dagashiya'] }, 'vp49a-');
            const svgCopy = renderStickerSVG({ ...base, vintagePrint49: VINTAGE_PRINT_PRESETS49['Zine Photocopy'] }, 'vp49b-');
            return {
                hasShowaEffects: svgShow.includes('vintage-print-layer49') && svgShow.includes('vp49-halftone') && svgShow.includes('vp49-paper-age') && svgShow.includes('vp49-worn-edges') && svgShow.includes('vpMisOut') && svgShow.includes('vpSpread') && svgShow.includes('vpFadeOut'),
                hasPhotocopy: svgCopy.includes('vpCopyOut') && svgCopy.includes('vp49-photocopy-grain')
            };
        }""")
        assert all(res.values()), res
        assert not errors, errors
        print(entry, 'vintage4149 passed', flush=True)
        p.close()
    b.close()
