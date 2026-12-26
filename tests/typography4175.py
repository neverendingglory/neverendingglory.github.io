"""Verify v41.75: Typography Studio (character name in every font preview, separated Japanese & Latin typefaces, 10 aesthetic categories, visual previews of outlines/extrusion/shadows, favourite fonts, title treatment presets, automatic text fitting, and collision indicators) across desktop & mobile layouts and all 4 themes."""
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

    # Open Typography Studio via Design Lab -> Lettering -> Open Typography Studio
    p.click('[data-workspace="Lab"]')
    p.click('#pressLab nav button[data-panel="Lettering"]')
    p.wait_for_selector('#btnOpenTypoStudio75')
    p.click('#btnOpenTypoStudio75')
    p.wait_for_selector('#typoFontGrid75 .typo75-font-card')

    # 1. Verify all 10 aesthetic categories, separated Japanese & Latin fonts, treatment SVG previews, and character name in specimens
    check = p.evaluate("""() => {
        const curName = (stickers[ui.activeIdx].titleText || 'KUBI').trim();
        const specimens = [...document.querySelectorAll('#typoFontGrid75 .typo75-specimen')].map(el => el.textContent.trim());
        const cats = [...document.querySelectorAll('#typoCatPills75 .typo75-cat-pill')].map(el => el.dataset.tcat);
        const treats = document.querySelectorAll('#typoTreatmentsGrid75 .typo75-treat-card svg').length;
        return {
            has10Categories: TYPO_AESTHETIC_CATEGORIES75.length === 10 && cats.length === 11,
            showsCharNameInSpecimens: specimens.length >= 20 && specimens.every(t => t === curName),
            hasTreatmentSvgs: treats >= 8,
            hasCollisionBox: Boolean(document.querySelector('#typoCollisionBadge75[data-status]')),
        };
    }""")
    assert all(check.values()), check

    # 2. Test Japanese vs Latin script separation
    p.click('#typoScriptTabs75 button[data-tscript="ja"]')
    assert p.evaluate("""() => [...document.querySelectorAll('#typoFontGrid75 .typo75-font-card')].every(c => c.dataset.script === 'ja')""")
    p.click('#typoScriptTabs75 button[data-tscript="latin"]')
    assert p.evaluate("""() => [...document.querySelectorAll('#typoFontGrid75 .typo75-font-card')].every(c => c.dataset.script === 'latin')""")
    p.click('#typoScriptTabs75 button[data-tscript="all"]')

    # 3. Test aesthetic category filter (Shōwa Horror)
    p.click('#typoCatPills75 button[data-tcat="showa-horror"]')
    assert p.locator('#typoFontGrid75 .typo75-font-card').count() >= 3
    p.click('#typoCatPills75 button[data-tcat="all"]')

    # 4. Test favourite font toggle + Favourites tab
    p.click('#typoFontGrid75 .typo75-font-card[data-family="Yuji Boku"] .typo75-fav-btn')
    p.click('#typoScriptTabs75 button[data-tscript="favs"]')
    assert p.locator('#typoFontGrid75 .typo75-font-card[data-family="Yuji Boku"]').count() == 1
    p.click('#typoScriptTabs75 button[data-tscript="all"]')

    # 5. Test live character name update, treatment preset click, auto-fit & Apply
    p.fill('#inpTypoTitle75', 'KAIJŪ KING')
    assert p.locator('#typoFontGrid75 .typo75-specimen').first.inner_text() == 'KAIJŪ KING'
    p.click('#typoTreatmentsGrid75 .typo75-treat-card[data-treatment="tokusatsu-chrome"]')
    p.click('#btnTypoAutoFit75')

    # 6. Verify responsive desktop (1440) and mobile (390) across all 4 themes
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2'), (width, theme)
        print(width, 'typography4175 passed', flush=True)

    p.click('#btnTypoApply75')
    assert p.evaluate("stickers[ui.activeIdx].titleText === 'KAIJŪ KING' && stickers[ui.activeIdx].titleFill === 'chrome'")
    p.click('#labClose')
    assert not errors, errors
    b.close()
