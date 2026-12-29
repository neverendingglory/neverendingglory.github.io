"""Verify v41.73: Visual preset browsers (borders, foils, patterns, corners, Japanese crests, hanko stamps, typography, card/kit templates, Ofuda templates, header card templates) with thumbnails, selected state, favourites, recents, search, category filtering, and S/M/L thumbnail sizing across desktop & mobile layouts."""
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

    p.click('[data-workspace="Studio"]')

    # 1. Verify all 10 visual preset browser containers exist in DOM
    browsers_present = p.evaluate("""() => ({
        borders: Boolean(document.getElementById('sumBorderGallery')),
        foils: Boolean(document.getElementById('foilVisualGallery')),
        patterns: Boolean(document.getElementById('sumPatternGallery')),
        corners: Boolean(document.querySelector('.corner-gallery')),
        crests: Boolean(document.getElementById('crestVisualBrowser73')),
        hanko: Boolean(document.getElementById('hankoVisualBrowser73')) && Boolean(document.getElementById('ofudaStampVisualBrowser73')),
        typography: Boolean(document.getElementById('sumFontGallery')),
        cardAndKitTemplates: Boolean(document.getElementById('kitThemeVisualBrowser73')) && Boolean(document.querySelector('.frame-gallery')),
        ofudaTemplates: Boolean(document.getElementById('ofudaTemplateVisualBrowser73')),
        headerTemplates: Boolean(document.getElementById('headerTemplateVisualBrowser73')),
    })""")
    assert all(browsers_present.values()), browsers_present

    # 2. Test Border browser: open, verify SVG thumbnails, category pills, search, favourite star, recent pill, and S/M/L sizing
    p.click('#sumBorderGallery')
    p.wait_for_selector('#sumBorderGallery + div .gallery-filter-results button[data-value]')
    p.wait_for_selector('#sumBorderGallery + div .gallery-cat-pill73[data-gcat="Wagara"]')

    # Favourite a border and filter by Favourites
    p.click('#sumBorderGallery + div [data-value="seigaiha"] .preset-fav-star73')
    p.click('#sumBorderGallery + div .gallery-cat-pill73[data-gcat="__fav__"]')
    assert p.locator('#sumBorderGallery + div .gallery-filter-results button:not([hidden])').count() == 1

    # Switch back to All, click a preset, and check Recent filter
    p.click('#sumBorderGallery + div .gallery-cat-pill73[data-gcat="all"]')
    p.click('#sumBorderGallery + div [data-value="web20"]')
    assert p.input_value('#sBorderStyle') == 'web20'
    p.click('#sumBorderGallery + div .gallery-cat-pill73[data-gcat="__recent__"]')
    assert p.locator('#sumBorderGallery + div .gallery-filter-results button:not([hidden])').count() >= 1

    # Search filter
    p.click('#sumBorderGallery + div .gallery-cat-pill73[data-gcat="all"]')
    p.fill('#sBorderStyleGallerySearch', 'raimon')
    assert p.locator('#sumBorderGallery + div .gallery-filter-results button:not([hidden])').count() >= 1
    p.fill('#sBorderStyleGallerySearch', '')

    # Adjustable thumbnail size S -> L -> M
    p.click('#sumBorderGallery .gallery-size-btn[data-sz="l"]')
    assert p.evaluate("document.body.dataset.galSize") == 'l'
    p.click('#sumBorderGallery .gallery-size-btn[data-sz="m"]')

    # 3. Test Kit theme, Ofuda template & Header template SVG thumbnail rendering
    p.click('#kitThemeVisualBrowser73 > summary')
    p.wait_for_selector('#kitThemeVisualBrowser73 .gallery-filter-results button svg')
    assert p.locator('#kitThemeVisualBrowser73 .gallery-filter-results button svg').count() >= 4

    p.click('#btnModeSpread')
    p.click('.ctab-btn[data-ctab="header"]')
    p.click('#headerTemplateVisualBrowser73 > summary')
    p.wait_for_selector('#headerTemplateVisualBrowser73 .gallery-filter-results button svg')
    assert p.locator('#headerTemplateVisualBrowser73 .gallery-filter-results button svg').count() >= 6

    p.click('#ofudaTemplateVisualBrowser73 > summary')
    p.wait_for_selector('#ofudaTemplateVisualBrowser73 .gallery-filter-results button svg')
    assert p.locator('#ofudaTemplateVisualBrowser73 .gallery-filter-results button svg').count() >= 6

    # 4. Desktop & mobile responsive check across all 4 themes
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.eval_on_selector('#studioSidebar', 's => s.scrollWidth <= s.clientWidth + 4'), (width, theme)
        print(width, 'presets4173 passed', flush=True)

    assert not errors, errors
    b.close()
