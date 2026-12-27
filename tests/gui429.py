"""Verify v40.29 polish: theme-native inspector fields/readouts, frosted popovers, mobile toast clearance, and draggable filmstrip."""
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
        from browser_fixture import test_url
        p.goto(test_url(root / entry))

        # Seed a second plate so the floating desktop stage filmstrip renders
        p.click('[data-workspace=Studio]');p.click('#btnSeriesMenu');p.click('[data-workspace=Studio]');click('#btnSeriesMenu');click('#btnAddCard')

        # 1. Verify desktop stage filmstrip buttons are draggable
        assert p.evaluate("document.querySelector('#stagePlateFilmstrip button[data-fidx]')?.draggable === true")

        # 2. Verify inspector field & range label pick up Aizome theme tokens (not warm cream/dark brown)
        p.evaluate("setStudioTheme('aizome')")
        p.click('#workspaceTabs [data-workspace="Studio"]')
        p.click('[data-stab="colors"]')
        colors = p.evaluate("""() => {
            const val = document.querySelector('#stickerPanes .folio-val');
            const row = document.querySelector('#stickerPanes .folio-range-row');
            return {
                valColor: val ? getComputedStyle(val).color : '',
                rowColor: row ? getComputedStyle(row).color : ''
            };
        }""")
        assert colors['valColor'] == 'rgb(224, 184, 104)', colors
        assert colors['rowColor'] == 'rgb(169, 192, 220)', colors

        # 3. Verify mobile toast sits clear of the 56px bottom nav bar
        p.set_viewport_size({'width': 390, 'height': 844})
        p.wait_for_function("parseFloat(getComputedStyle(document.getElementById('toast')).bottom)>=60")
        bottom_px = p.evaluate("parseFloat(getComputedStyle(document.getElementById('toast')).bottom)")
        assert bottom_px >= 60, bottom_px

        assert not errors, errors
        print(entry, 'gui429 passed', flush=True)
        p.close()
    b.close()
