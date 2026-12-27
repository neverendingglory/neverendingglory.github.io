"""Verify v41.90: Product Navigation (product family grouping attributes, secondary view bars for Seal/Card/Header Card, automatic centring after mode & sidebar transitions, and bidirectional sidebar/banner/canvas synchronisation) across desktop & mobile layouts and all 4 themes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)
assert (root / '.gitattributes').is_file(), 'Missing .gitattributes'

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = b.new_page(viewport={'width': 1440, 'height': 900})
    p.context.set_offline(True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(12000)
    p.goto((root / 'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')

    def check_centered():
        p.wait_for_timeout(240)
        ok = p.evaluate("""() => {
            const sr = document.getElementById('stageScroll').getBoundingClientRect();
            const pr = document.getElementById('previewMount').getBoundingClientRect();
            const dx = Math.abs((sr.left + sr.width / 2) - (pr.left + pr.width / 2));
            const dy = Math.abs((sr.top + sr.height / 2) - (pr.top + pr.height / 2));
            return dx < 4 && dy < 4;
        }""")
        assert ok, 'Stage preview not centred'

    p.click('[data-workspace="Studio"]')
    assert p.get_attribute('#headerViewModes', 'data-family') == 'kit'

    p.click('#lblStickerModeBtn')
    assert p.get_attribute('#headerViewModes', 'data-family') == 'seal'
    assert p.is_visible('#btnModeStickerBack')
    assert not p.is_visible('#btnModeCardBack')
    check_centered()

    p.click('#btnModeCardFront')
    assert p.get_attribute('#headerViewModes', 'data-family') == 'card'
    assert p.is_visible('#btnModeCardBack') and p.is_visible('#btnModeSpread')
    assert p.is_visible('#ctab-front') and 'Card Front' in p.inner_text('#studioCatTitle88')
    check_centered()

    p.click('.ctab-btn[data-ctab="back"]')
    assert p.evaluate("ui.mode === 'card-back'") and 'Card Back' in p.inner_text('#studioCatTitle88')
    check_centered()

    p.evaluate("() => { document.getElementById('btnModeHeader').click(); }")
    assert p.get_attribute('#headerViewModes', 'data-family') == 'packaging'
    assert p.is_visible('#headerCardQuickBar90')
    p.click('#headerCardQuickBar90 [data-hc-view90="folded-front"]')
    assert p.evaluate("ui.headerView === 'folded-front'")
    check_centered()
    p.click('#headerCardQuickBar90 [data-hc-view90="flat"]')
    assert p.evaluate("ui.headerView === 'flat'")

    p.click('#btnModeKit')
    check_centered()
    p.locator('#previewMount .specimen-col71:has([data-product-kind="card-back"]) .plate-caption71').click()
    assert p.is_visible('#ctab-back') and 'Card Back' in p.inner_text('#studioCatTitle88')

    p.click('#btnToggleSidebar')
    check_centered()
    p.click('#btnToggleSidebar')
    check_centered()

    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.evaluate('document.body.scrollWidth <= window.innerWidth + 2'), (width, theme)
        print(width, 'productnav4190 passed', flush=True)

    assert not errors, errors
    b.close()
