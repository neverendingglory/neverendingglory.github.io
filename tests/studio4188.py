"""Verify v41.88: Studio Redesign (Design Lab styling, illustrated category banners for Seal & Card tabs, Expand/Collapse All collapsible settings, live Studio settings filter, EN/JA labels, and desktop/mobile layout across all 4 themes)."""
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
    p = b.new_page()
    p.context.set_offline(True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(12000)
    p.goto((root / 'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')

    # Switch to Studio workspace
    p.click('[data-workspace="Studio"]')
    p.wait_for_selector('#studioCategoryBanner88')

    # 1. Verify illustrated category banner updates across Seal tabs & Card tabs
    assert p.locator('#studioCategoryBanner88 .studio-cat-art88 svg').count() == 1
    assert 'Border' in p.inner_text('#studioCatTitle88')

    p.click('.stab-btn[data-stab="text"]')
    assert 'Typography' in p.inner_text('#studioCatTitle88')

    # 2. Test Collapse All & Expand All on active tab's collapsible cards
    p.click('#studioTools')
    p.click('#btnStudioCollapseAll88')
    assert p.evaluate("document.querySelectorAll('#stab-text > .folio-card:not(.is-collapsed)').length === 0")
    p.fill('#inpStudioFilter88', 'Kamon')
    assert p.locator('#stab-text > .folio-card:not(.studio-filter-hide88):not(.is-collapsed)').count()
    match = p.locator('#stab-text > .folio-card:not(.studio-filter-hide88) .folio-collapse-btn').first
    match.click()
    p.wait_for_timeout(100)
    assert match.get_attribute('aria-expanded') == 'false'
    p.press('#inpStudioFilter88', 'Escape')
    assert not p.locator('#stab-text > .folio-card:not(.is-collapsed)').count()
    p.click('#btnStudioExpandAll88')
    assert p.evaluate("document.querySelectorAll('#stab-text > .folio-card.is-collapsed').length === 0")

    # 3. Test live settings filter inside Studio
    p.fill('#inpStudioFilter88', 'Kamon')
    visible_cards = p.locator('#stab-text > .folio-card:not(.studio-filter-hide88)').count()
    assert 1 <= visible_cards < p.locator('#stab-text > .folio-card').count()
    p.fill('#inpStudioFilter88', '')

    # 4. The card pair opens on its front. Style still leads to the palette.
    p.click('#btnModeSpread')
    assert 'Card Front' in p.inner_text('#studioCatTitle88')
    p.click('[data-ctab=style]')
    assert 'Card Palette' in p.inner_text('#studioCatTitle88')

    # 5. Verify desktop (1440) and mobile (390) layouts across all 4 themes
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.eval_on_selector('#studioSidebar', 's => s.scrollWidth <= s.clientWidth + 4'), (width, theme)
        print(width, 'studio4188 passed', flush=True)

    assert not errors, errors
    b.close()
