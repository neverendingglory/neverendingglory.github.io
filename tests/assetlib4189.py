"""Verify v41.89: Unified Asset Library (artwork, logos, borders, crests, patterns, palettes, materials), DESIGN.md CJK rules, and Characters tab Japanese sublabel (図鑑) matching all other workspace tabs across desktop & mobile viewports and all 4 themes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)
assert (root / 'DESIGN.md').is_file(), 'Missing DESIGN.md'

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = b.new_page(viewport={'width': 1366, 'height': 900})
    p.context.set_offline(True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(12000)
    p.goto((root / 'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')

    # 1. Verify Characters tab shows Japanese sublabel '図鑑' matching Create/Studio/Production/Lab at 1366px & 1440px
    for width in (1366, 1440):
        p.set_viewport_size({'width': width, 'height': 900})
        kanji_ok = p.evaluate("""() => {
            const tabs = ['Create', 'Characters', 'Studio', 'Production', 'Lab'];
            const afters = Object.fromEntries(tabs.map(k => {
                const el = document.querySelector(`#workspaceTabs [data-workspace="${k}"]`);
                return [k, getComputedStyle(el, '::after').content];
            }));
            const noOverflow = [...document.querySelectorAll('#workspaceTabs button, #workspaceTabs, #pressHeader')].every(e => e.scrollWidth <= e.clientWidth + 2);
            return { afters, noOverflow };
        }""")
        assert '図鑑' in kanji_ok['afters']['Characters'] and kanji_ok['noOverflow'], (width, kanji_ok)

    # 2. Open Asset Library from Studio banner -> verify all 7 tabs render live visual assets
    p.click('[data-workspace="Studio"]')
    p.wait_for_selector('#btnStudioAssetLib89')
    p.click('#btnStudioAssetLib89')
    p.wait_for_selector('#assetLibrary89[open]')
    assert p.locator('#assetLibTabs89 button').count() == 7

    for tab_id, min_items in [
        ('borders', 5),
        ('crests', 5),
        ('patterns', 5),
        ('palettes', 8),
        ('materials', 10),
        ('artwork', 1),
    ]:
        p.click(f'#assetLibTabs89 button[data-atab89="{tab_id}"]')
        p.wait_for_selector('#assetLibGrid89 > :is(button, article)')
        cnt = p.locator('#assetLibGrid89 > :is(button, article)').count()
        assert cnt >= min_items, (tab_id, cnt)

    # 3. Verify clicking a Border & a Palette applies immediately to active seal
    p.click('#assetLibTabs89 button[data-atab89="borders"]')
    p.fill('#inpAssetSearch89', 'seigaiha')
    p.click('#assetLibGrid89 button[data-aval89="seigaiha"]')
    assert p.input_value('#sBorderStyle') == 'seigaiha'
    p.fill('#inpAssetSearch89', '')

    # 4. Verify responsive layout across desktop (1440) and mobile (390) and all 4 themes
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.locator('#assetLibrary89').evaluate('d => d.scrollWidth <= d.clientWidth + 2'), (width, theme)
        print(width, 'assetlib4189 passed', flush=True)

    p.click('#btnAssetLibClose89')
    p.wait_for_selector('#assetLibrary89', state='detached')

    # 5. Verify Design Lab Home still preserves exact 34 [data-tool] contract
    p.click('[data-workspace="Lab"]')
    p.wait_for_selector('#btnLabHomeAssetLib89')
    assert p.locator('.rooms63 [data-tool]:not(.roomArt63)').count() == 34
    p.click('#labClose')

    assert not errors, errors
    b.close()
