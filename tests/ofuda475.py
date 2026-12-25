"""Verify v40.75: Ofuda & Senjafuda sizes, 4 layout archetypes, weathered shuin stamps, fold guides & stage quick bar."""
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
    for entry in ['index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(test_url(root / entry))
        p.wait_for_selector('#previewMount svg')

        # 1. Verify all 4 sizes × 4 layouts × 4 stamp styles render valid SVG XML with fold guide
        ok_ofuda = p.evaluate("""() => {
            const sizes = ['25x90', '30x110', '40x140', '48x144'];
            const layouts = ['fuin', 'talisman', 'senjafuda', 'classic'];
            const stamps = ['shuin-center', 'shuin-dual', 'hanko-bottom', 'none'];
            card.ofudaText = '妖怪封印';
            card.ofudaRightText = '限定特製';
            card.ofudaLeftText = '箔押工房';
            card.ofudaStamp = '封印';
            card.ofudaFoldPos = 35;
            for (const sz of sizes) {
                card.ofudaSize = sz;
                for (const ly of layouts) {
                    card.ofudaLayout = ly;
                    for (const st of stamps) {
                        card.ofudaStampStyle = st;
                        const svg = renderOfudaStripSVG('of75-', { includeBleed: true, includeGuides: true, includeCropMarks: true });
                        if (new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror')) return false;
                    }
                }
            }
            return true;
        }""")
        assert ok_ofuda

        # 2. Switch to Ofuda mode and verify #ofudaQuickBar & fold guide appear on stage
        p.click('#btnModeOfuda')
        p.click('#ofudaDoneBtn')
        p.wait_for_selector('#ofudaQuickBar:not(.hidden)')
        p.click('#ofudaQuickBar button[data-ofuda-layout="senjafuda"]')
        assert p.evaluate("card.ofudaLayout === 'senjafuda'")
        svg_stage = p.evaluate("document.querySelector('#previewMount svg')?.outerHTML || ''")
        assert 'FOLD ·' in svg_stage

        assert not errors, errors
        print(entry, 'ofuda475 passed', flush=True)
        p.close()
    b.close()
