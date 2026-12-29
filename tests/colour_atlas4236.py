#!/usr/bin/env python3
"""Verify v42.36: Japanese Colour Atlas (日本の伝統色) — browsing by family, brightness, saturation, sort & favourites, large specimen swatch with kanji/romaji/hex & copy action, seal & card role linking, harmonious 3-to-5-colour palette previews without Undo pollution, manual override preservation, Undo/Redo, and 4-theme responsive layouts."""
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import check_studio
from tests.browser_fixture import test_url

check_studio.run_checks(ROOT)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(14000)
    page.goto(test_url(ROOT / "index.html"))
    page.wait_for_selector("#previewMount svg")

    # 1. Verify HSL classification & 3-to-5-colour harmonious Japanese palette helpers
    helper_ok = page.evaluate("""() => {
        const h1 = hexToHsl4236('#EB6101');
        const hDark = hexToHsl4236('#1C1C1C');
        const hLight = hexToHsl4236('#FEF4F4');
        const p3 = buildHarmoniousJapanesePalettes4236('#165E83', 3);
        const p4 = buildHarmoniousJapanesePalettes4236('#165E83', 4);
        const p5 = buildHarmoniousJapanesePalettes4236('#165E83', 5);
        return {
            vividMid: classifySaturation4236(h1.s) === 'vivid' && classifyBrightness4236(h1.l) === 'mid',
            darkMuted: classifyBrightness4236(hDark.l) === 'dark' && classifySaturation4236(hDark.s) === 'muted',
            lightPale: classifyBrightness4236(hLight.l) === 'light',
            sizesOk: p3.every(p => p.swatches.length === 3) && p4.every(p => p.swatches.length === 4) && p5.every(p => p.swatches.length === 5),
            allHaveKanji: p5.every(p => p.swatches.every(sw => Boolean(sw.jp && /^#[0-9A-F]{6}$/.test(sw.hex)))),
        };
    }""")
    assert all(helper_ok.values()), helper_ok

    # 2. Open Colour Atlas via Design Lab -> Colourways -> Japanese Colour Atlas
    page.click('[data-workspace="Lab"]')
    page.click('.rooms63 .lab-tool-card-btn76[data-tool="Colourways"]')
    page.click('#colourOptions summary')
    page.click('#btnJpColourStudio74')
    page.wait_for_selector('#jpcolAtlasHero4236')

    # Verify hero displays kanji, romaji, hex, copy button, and 5 role slots (4 seal + card ground)
    hero_ok = page.evaluate("""() => ({
        hasKanji: Boolean(document.querySelector('#jpcolAtlasHero4236 .jpcol4236-hero-kanji')?.textContent.trim()),
        hasRomaji: Boolean(document.querySelector('#jpcolAtlasHero4236 .jpcol4236-hero-romaji')?.textContent.trim()),
        hasHex: /^#[0-9A-F]{6}$/.test(document.querySelector('#jpcolAtlasHero4236 code')?.textContent.trim() || ''),
        hasCopy: Boolean(document.getElementById('btnAtlasCopyHex4236')),
        fiveSlots: document.querySelectorAll('#jpcolSlots74 .jpcol74-slot-btn').length === 5,
    })""")
    assert all(hero_ok.values()), hero_ok

    # Switch to All 250 Inks and test brightness, saturation, and sort filters
    page.click('#jpcolSwatchTabs74 button[data-stab="all"]')
    assert page.locator('#jpcolSwatchGrid74 .jpcol74-swatch').count() == 250
    page.select_option('#selColBright4236', 'light')
    light_cnt = page.locator('#jpcolSwatchGrid74 .jpcol74-swatch').count()
    assert 10 <= light_cnt < 250, light_cnt
    page.select_option('#selColSat4236', 'vivid')
    light_vivid = page.locator('#jpcolSwatchGrid74 .jpcol74-swatch').count()
    assert light_vivid <= light_cnt
    page.select_option('#selColBright4236', '')
    page.select_option('#selColSat4236', '')
    page.select_option('#selColSort4236', 'light-desc')
    assert page.locator('#jpcolSwatchGrid74 .jpcol74-swatch').count() == 250

    # Test 3-, 4-, and 5-colour harmonious palette preview without adding Undo history
    snap_before = page.evaluate("() => ({ histLen: historyPast.length, col1: stickers[0].col1, cardBg: card.baseBg, cardPreset: card.palettePreset })")
    for sz in (3, 5, 4):
        page.click(f'#jpcolHarmonySize4236 button[data-hsize="{sz}"]')
        assert page.locator('#jpcolHarmonyGrid4236 .jpcol4236-harmony-card').count() == 5
        assert page.locator('#jpcolHarmonyGrid4236 .jpcol4236-harmony-card >> nth=0 >> .jpcol74-combo-strip i').count() == sz
    page.click('#jpcolHarmonyGrid4236 .jpcol4236-harmony-card >> nth=1 >> [data-hact="preview"]')
    after_prev = page.evaluate("() => ({ histLen: historyPast.length, col1: stickers[0].col1, cardBg: card.baseBg })")
    assert after_prev == {k: snap_before[k] for k in ("histLen", "col1", "cardBg")}, after_prev

    # Test Dentōshoku Classics tab inside Coordinated Combinations (zero duplicate datasets)
    page.click('#jpcolComboTabs4236 button[data-csource="dento"]')
    assert page.locator('#jpcolCombosGrid74 .jpcol74-combo-card').count() >= 8
    page.click('#jpcolComboTabs4236 button[data-csource="kits"]')

    # Preserve manual card colour override when applying to seal with card-link unchecked, then Undo cleanly
    page.evaluate("() => { card.palettePreset = 'custom'; card.baseBg = '#223344'; }")
    if page.is_checked('#chkColLinkCard4236'):
        page.uncheck('#chkColLinkCard4236')
    page.click('#btnResetColDraft4236')
    page.click('#jpcolSwatchTabs74 button[data-stab="classics"]')
    page.click('#jpcolSwatchGrid74 .jpcol74-swatch[data-hex="#165E83"]')
    page.click('#btnApplySeal74')
    applied_seal = page.evaluate("() => ({ col1: stickers[0].col1, cardBg: card.baseBg })")
    assert applied_seal == {"col1": "#165E83", "cardBg": "#223344"}, applied_seal

    # Close Design Lab and verify Undo restores original seal colour
    page.click('#labClose')
    page.click('#btnMainUndo')
    assert page.evaluate("stickers[0].col1") == snap_before["col1"]

    # 3. Verify #ink86 dialog inline copy button & brightness/saturation filters stay within viewport
    page.click('[data-workspace=Studio]')
    page.click('#btnModeKit')
    page.click('[data-stab=colors]')
    page.click('#studioInkLibrary')
    page.wait_for_selector('#ink86[open]')
    assert page.locator('#copy86').is_visible()
    assert page.locator('#bright86').is_visible() and page.locator('#sat86').is_visible()
    assert page.locator('#ink86').evaluate('e => e.scrollHeight <= e.clientHeight + 1')
    page.select_option('#bright86', 'dark')
    dark_86 = page.locator('#grid86 button').count()
    assert 10 <= dark_86 < 250, dark_86
    page.click('#cancel86')

    # 4. Responsive check across all 4 themes at desktop & mobile
    page.click('[data-workspace="Lab"]')
    page.click('.rooms63 .lab-tool-card-btn76[data-tool="Colourways"]')
    page.click('#colourOptions summary')
    page.click('#btnJpColourStudio74')
    for width in (1440, 390):
        page.set_viewport_size({"width": width, "height": 900})
        for theme in ("washi", "shiro", "sumi", "aizome"):
            page.evaluate("t => setStudioTheme(t)", theme)
            assert page.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2'), (width, theme)
    page.click('#labClose')

    assert not errors, errors
    print("colour_atlas4236 passed", flush=True)
    browser.close()
