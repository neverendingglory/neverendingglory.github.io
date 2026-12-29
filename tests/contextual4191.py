"""Verify v41.91: Contextual Controls (hidden Series Plates strip in Create for 1 seal, minimal switcher for 2+ seals, collapsed advanced cards with Adv toggle, and individual per-control reset buttons) across desktop & mobile layouts and all 4 themes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = b.new_page(viewport={'width': 1440, 'height': 900})
    p.context.set_offline(True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(12000)
    p.goto((root / 'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')

    # 1. In Create with 1 seal, #seriesStripWrap91 is hidden cleanly
    assert p.get_attribute('body', 'data-workspace') == 'Create'
    assert p.get_attribute('body', 'data-series-count') == '1'
    assert not p.is_visible('#seriesStripWrap91')

    # 2. Switch to Studio -> Series menu is available without a strip; add a 2nd seal; return to Create -> minimal switcher visible, Add/Dup/Compare hidden
    p.click('[data-workspace="Studio"]')
    assert not p.is_visible('#seriesStripWrap91') and p.is_visible('#btnSeriesMenu')
    p.click('#btnSeriesMenu')
    assert p.is_visible('#btnAddCard') and p.is_visible('#btnDupCard')
    p.click('#btnAddCard')
    assert p.get_attribute('body', 'data-series-count') == '2'
    p.click('[data-workspace="Create"]')
    assert p.is_visible('#seriesStrip') and not p.is_visible('#btnAddCard') and not p.is_visible('#btnComparePair')

    # 3. In Studio, verify advanced cards collapse by default & Adv toggle expands/collapses them
    p.click('[data-workspace="Studio"]')
    assert p.locator('#stab-border .folio-card[data-advanced91="1"].is-collapsed').count() >= 1
    p.click('#studioTools')
    assert p.is_visible('#btnStudioAdv91')
    p.click('#btnStudioAdv91')
    assert p.locator('#stab-border .folio-card[data-advanced91="1"]:not(.is-collapsed)').count() >= 1
    p.click('#btnStudioAdv91')
    assert p.locator('#stab-border .folio-card[data-advanced91="1"].is-collapsed').count() >= 1

    # 4. Verify individual per-control reset button appears when a slider changes and resets only that control
    p.click('.stab-btn[data-stab="text"]')
    orig_size = p.input_value('#sTitleSize')
    p.evaluate("() => { const el = document.getElementById('sTitleSize'); el.value = '135'; el.dispatchEvent(new Event('input', {bubbles:true})); }")
    reset_btn = p.locator('#vTitleSize + .ctrl-reset91')
    assert reset_btn.is_visible()
    reset_btn.click()
    assert p.input_value('#sTitleSize') == orig_size
    assert not reset_btn.is_visible()

    # 5. Verify desktop (1440) and mobile (390) across all 4 themes
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.eval_on_selector('#studioSidebar', 's => s.scrollWidth <= s.clientWidth + 4'), (width, theme)
        print(width, 'contextual4191 passed', flush=True)

    assert not errors, errors
    b.close()
