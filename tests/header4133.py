"""Verify v41.33: Check folded header simulation view in Header Studio, hardware adjusters, collision flags, and clean exports."""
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

        # Open Header Studio and switch to Check folded header
        p.evaluate("openHeader42()")
        p.wait_for_selector('#studio42[open]')
        p.click('#btnCheckFolded42')
        p.wait_for_selector('.fold-check42')

        # Verify simulation badge, front/back upright cards, and labeled zones
        badge = p.locator('.fold-check-badge42').text_content()
        assert 'Simulation' in badge
        assert p.locator('.fold-check-card42').count() == 2
        assert 'upright after folding' in p.locator('.fold-check-card42').nth(1).text_content()

        # Test smallest and largest presets with long maker name and wide logo
        res = p.evaluate("""async () => {
            card.brandLeft = 'Bad Pull Toys International Sofubi Workshop';
            card.headerMode = 'logos';
            card.hcHoleType = 'round';
            card.hcHoleOffset42 = 6.2;
            const dimsBefore = getHeaderCardDims();
            const flagsSmall = checkFoldCollisions42(card, geometry42(card, { w: 75, h: 90 }), stickers[ui.activeIdx]);
            const flagsLarge = checkFoldCollisions42(card, geometry42(card, { w: 180, h: 140 }), stickers[ui.activeIdx]);
            const cleanSvg = renderHeaderCardSVG('clean4133-', { includeGuides: false });
            const dimsAfter = getHeaderCardDims();
            return {
                smallCount: flagsSmall.length,
                largeCount: flagsLarge.length,
                hasGuideInClean: cleanSvg.includes('HANG HOLE') || cleanSvg.includes('fold-overlay42'),
                dimsSame: dimsBefore.w === dimsAfter.w && dimsBefore.h === dimsAfter.h
            };
        }""")
        assert res['smallCount'] >= 1, res
        assert res['hasGuideInClean'] is False, res
        assert res['dimsSame'] is True, res

        # Adjust hardware position from fold check
        p.fill('#fcHoleOff42', '12')
        p.locator('#fcHoleOff42').dispatch_event('change')
        assert p.evaluate("Number(card.hcHoleOffset42) === 12")

        assert p.is_disabled('#reset44')
        p.locator('#fcHoleOff42').select_text()
        p.keyboard.type('10')
        assert p.input_value('#fcHoleOff42') == '10'
        p.keyboard.press('Tab')
        p.click('#btnCheckFolded42')
        assert p.is_enabled('#reset44')
        p.click('#done42')
        assert not errors, errors
        print(entry, 'header4133 passed', flush=True)
        p.close()
    b.close()
