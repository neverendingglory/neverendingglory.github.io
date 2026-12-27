"""Verify v40.25 GUI craft II: floating stage plate filmstrip, live copyable hex swatches, and zero overflow."""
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

        # Seed 4 extra plates so the 5-plate stage filmstrip renders
        for _ in range(4):
            p.click('[data-workspace=Studio]');p.click('#btnSeriesMenu');p.click('[data-workspace=Studio]');click('#btnSeriesMenu');click('#btnAddCard')

        # 1. Verify floating desktop stage plate filmstrip renders & switches active plate
        assert p.is_visible('#stagePlateFilmstrip')
        assert p.locator('#stagePlateFilmstrip button[data-fidx]').count() == 5
        p.click('#stagePlateFilmstrip button[data-fidx="2"]')
        assert p.evaluate('ui.activeIdx === 2')
        assert p.get_attribute('#stagePlateFilmstrip button[data-fidx="2"]', 'aria-pressed') == 'true'

        # 2. Verify live monospace hex swatch buttons appear & update with color inputs
        p.click('#workspaceTabs [data-workspace="Studio"]')
        p.click('[data-stab="colors"]')
        hex_text = p.evaluate("""() => {
            const inp = document.getElementById('sCol1');
            inp.value = '#11aa55';
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            return inp.closest('.folio-swatch')?.querySelector('.swatch-hex-btn')?.textContent;
        }""")
        assert hex_text == '#11AA55', hex_text

        # 3. Verify zero horizontal overflow on desktop & mobile
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        p.set_viewport_size({'width': 390, 'height': 844})
        p.wait_for_timeout(180)
        assert not p.is_visible('#stagePlateFilmstrip')
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')

        assert not errors, errors
        print(entry, 'gui425 passed', flush=True)
        p.close()
    b.close()
