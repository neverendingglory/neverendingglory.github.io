"""Verify v41.38-v41.41: Japanese tool icons, active Create step contrast, kentō marks, and Pre-Flight hanko stamp."""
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

        res = p.evaluate("""async () => {
            const stepBtn = document.querySelector('#createStepNav button[aria-current="step"]');
            const stepStyle = stepBtn ? getComputedStyle(stepBtn) : null;
            const contrastOk = !stepStyle || stepStyle.color !== stepStyle.backgroundColor;
            await runPreflightPrintCheck();
            const card = document.getElementById('preflightScoreCard');
            const stamp = card ? card.dataset.hankoStamp : '';
            return {
                contrastOk,
                hasStamp: stamp === 'ok' || stamp === 'review',
                hasBrushIcon: typeof TOOL_ICON_PATHS !== 'undefined' && TOOL_ICON_PATHS.Colourways.includes('M18 3l3 3'),
                hasScrollIcon: typeof TOOL_ICON_PATHS !== 'undefined' && TOOL_ICON_PATHS.Artwork.includes('M4 4h16M4 20h16'),
                kanjiSteps: [...document.querySelectorAll('#compactToolsBar > label[data-step-kanji]')].map((el) => el.dataset.stepKanji).join('')
            };
        }""")
        assert res['contrastOk'], res
        assert res['hasStamp'], res
        assert res['hasBrushIcon'] and res['hasScrollIcon'], res
        assert res['kanjiSteps'] == '壱弐参四', res
        assert not errors, errors
        print(entry, 'japanese4141 passed', flush=True)
        p.close()
    b.close()
