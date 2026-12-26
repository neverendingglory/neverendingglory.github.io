"""Verify v41.48: Holographic foil editor (prism cell size, rotation/direction, rainbow intensity, selective coverage, custom reflective mask, interactive light positioning)."""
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
            const base = { ...stickers[ui.activeIdx], backdrop: 'holo' };
            const svgPrism = renderStickerSVG({ ...base, foilEditor48: { enabled: true, cellSize: 48, angle: 45, direction: 'linear', rainbowIntensity: 85, coverageMode: 'border-only', lightX: 70, lightY: 22 } }, 'f48a-');
            const svgRad = renderStickerSVG({ ...base, foilEditor48: { enabled: true, cellSize: 24, angle: 0, direction: 'radial', rainbowIntensity: 60, coverageMode: 'center-only', lightX: 50, lightY: 50 } }, 'f48b-');
            return {
                hasPrismAndAngle: svgPrism.includes('foil-editor-layer48') && svgPrism.includes('data-foil-cell="48"') && svgPrism.includes('data-foil-angle="45"') && svgPrism.includes('data-foil-rainbow="85"'),
                hasBorderMask: svgPrism.includes('data-foil-coverage="border-only"') && svgPrism.includes('CovMask'),
                hasLightPos: svgPrism.includes('data-foil-light="70,22"') && svgPrism.includes('cx="70%" cy="22%"'),
                hasRadial: svgRad.includes('data-foil-dir="radial"') && svgRad.includes('radialGradient id="f48b-fe48RainG"')
            };
        }""")
        assert all(res.values()), res
        assert not errors, errors
        print(entry, 'foil4148 passed', flush=True)
        p.close()
    b.close()
