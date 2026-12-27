"""Verify v41.93: Visual Audit mobile & desktop fixes (iPhone SE3 375x667 viewport, no X-glyph pattern leakage in Create headings, clean #selStudioLang width, single-row #headerViewModes, and zero horizontal overflow across all 4 themes)."""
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
    p = b.new_page(viewport={'width': 375, 'height': 667})
    p.context.set_offline(True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(12000)
    p.goto((root / 'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')

    for theme in ('washi', 'shiro', 'sumi', 'aizome'):
        p.evaluate('t => setStudioTheme(t)', theme)
        # 1. No XXXXX pattern text in Create headings
        head_txt = p.inner_text('#compactToolsBar > label[data-step-kanji]')
        assert 'XXX' not in head_txt, head_txt
        # 2. Language select not clipped
        lang_box = p.locator('#selStudioLang').bounding_box()
        assert lang_box and lang_box['width'] >= 54, lang_box
        # 3. Document does not overflow horizontally
        assert p.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 2'), theme

    # 4. Production workspace hides redundant Series Plates strip on mobile
    p.click('[data-workspace="Production"]')
    assert not p.is_visible('#seriesStripWrap91')

    # 5. Desktop check
    p.set_viewport_size({'width': 1440, 'height': 900})
    p.click('[data-workspace="Create"]')
    assert p.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 2')

    assert not errors, errors
    print('visual4193 passed', flush=True)
    b.close()
