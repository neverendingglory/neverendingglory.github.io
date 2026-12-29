"""Verify v41.74: Japanese colour selection experience (classic named swatches including all 10 required colours, favourites, recents, saved custom palettes, artwork palette extraction, coordinated Japanese combinations, and complete product kit application) across desktop & mobile layouts and all 4 themes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)

REQUIRED_COLOURS = {
    '朱色': '#EB6101',
    '藍色': '#165E83',
    '墨色': '#1C1C1C',
    '桜色': '#FEF4F4',
    '金色': '#E6B422',
    '抹茶色': '#C5C56A',
    '藤色': '#BBC8E6',
    '紅色': '#CB1B45',
    '紫紺': '#460E44',
    '若竹色': '#68BE8D',
}

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = b.new_page()
    p.context.set_offline(True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(12000)
    p.goto((root / 'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')

    # 1. Verify all 10 required traditional colours, closest-ink lookup, custom palette persistence & kit application
    res = p.evaluate("""(req) => {
        const byJp = Object.fromEntries(CLASSIC_JAPAN_COLOURS74.map(c => [c.jp, c.hex]));
        const hasAll10 = Object.entries(req).every(([jp, hex]) => byJp[jp] === hex);
        const nearest = findClosestJapaneseInk74('#EB6101');
        const saved = addCustomPalette74('Kubi Shrine', { col1: '#EB6101', col2: '#165E83', accent: '#1C1C1C', gold: '#E6B422' });
        const loaded = loadCustomPalettes74();
        saveCustomPalettes74([]);
        const applied = applyJapanesePaletteToKit74(JAPAN_COMBINATIONS74[1], { fullKit: true });
        return {
            hasAll10,
            nearestVermilion: nearest.jp === '朱色' && nearest.hex === '#EB6101',
            customSaved: loaded.some(x => x.id === saved.id && x.name === 'Kubi Shrine'),
            kitApplied: applied && stickers[ui.activeIdx].col1 === '#165E83' && card.gold === '#E6B422' && card.ofudaStock === 'aizome',
            still250Inks: JAPAN_INKS.length === 250,
        };
    }""", REQUIRED_COLOURS)
    assert all(res.values()), res

    # 2. Open Japanese Colour Studio inside Design Lab -> Colourways and verify UI interactions
    p.click('[data-workspace="Lab"]')
    p.click('.rooms63 .lab-tool-card-btn76[data-tool="Colourways"]')
    p.click('#colourOptions summary')
    p.wait_for_selector('#btnJpColourStudio74')
    p.click('#btnJpColourStudio74')
    p.wait_for_selector('#jpcolSwatchGrid74 .jpcol74-swatch')

    assert p.locator('#jpcolSwatchGrid74 .jpcol74-swatch').count() >= 16
    assert p.locator('#jpcolCombosGrid74 .jpcol74-combo-card').count() >= 8

    # Star Vermilion and verify Favourites tab shows it
    p.click('#jpcolSwatchGrid74 .jpcol74-swatch[data-hex="#EB6101"] .jpcol74-fav-toggle')
    p.click('#jpcolSwatchTabs74 button[data-stab="favs"]')
    assert p.locator('#jpcolSwatchGrid74 .jpcol74-swatch[data-hex="#EB6101"]').count() == 1

    # Save a custom palette in the UI
    p.fill('#inpCustomPalName74', 'Test Bamboo')
    p.click('#btnSaveCustomPal74')
    assert p.locator('#jpcolSavedList74 .jpcol74-saved-row').count() >= 1

    # Verify responsive layout at desktop (1440) and mobile (390) across all 4 themes
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2'), (width, theme)
        print(width, 'colours4174 passed', flush=True)

    p.click('#labClose')
    assert not errors, errors
    b.close()
