#!/usr/bin/env python3
"""Verify v42.40: Japanese Pattern Encyclopaedia (和柄・文様図鑑) — all 30 catalogue IDs, Kanji/Romaji/English, enlarged preview, documented historical context & symbolism, explicit provenance distinction (Historical Japanese vs 19th-C. Ornament Plate vs Haku Press Original), related pattern navigation, suggested palettes, Apply to current design, and Design Lab integration across desktop & mobile."""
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
assert (ROOT / "docs/PATTERN_ENCYCLOPAEDIA_SOURCES.md").is_file()

ESSENTIAL_7 = ["asanoha", "seigaiha", "shippo", "kikko", "ichimatsu", "sayagata", "yagasuri"]

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(14000)
    page.goto(test_url(ROOT / "index.html"))
    page.wait_for_selector("#previewMount svg")

    # 1. Verify dataset completeness & provenance separation (30 entries, essential 7 historical, 10 Haku original)
    data_ok = page.evaluate("""(ess) => {
        const all = getAllPatternEncyclopaediaEntries40();
        const hist = all.filter(e => e.origin === 'historical-jp');
        const plates = all.filter(e => e.origin === 'ornament-plate');
        const orig = all.filter(e => e.origin === 'haku-original');
        const essOk = ess.every(k => {
            const e = getPatternEncyclopaediaEntry40(k);
            return e && e.origin === 'historical-jp' && e.featured && e.kanji && e.romaji && e.enName && e.contextEn && e.symbolismEn && e.related.length >= 2 && e.palettes.length >= 2;
        });
        return {
            total30: all.length === 30,
            hist18: hist.length === 18,
            plates2: plates.length === 2,
            orig10: orig.length === 10,
            essOk,
        };
    }""", ESSENTIAL_7)
    assert all(data_ok.values()), data_ok

    # 2. Verify Design Lab Home keeps exact 7 studio cards & 29 tool links contract
    page.click('[data-workspace="Lab"]')
    page.wait_for_selector('.rooms63 article')
    assert page.locator('.rooms63 article').count() == 7
    assert page.locator('#labNavRail nav button:not([hidden])').count() == 29

    # 3. Open Pattern Encyclopaedia from Borders toolbar
    page.click('#pressLab .rooms63 [data-tool="Borders"]')
    page.click('.materialExtras summary')
    page.wait_for_selector('#btnOpenPatternEncyclopaedia40')
    page.click('#btnOpenPatternEncyclopaedia40')
    page.wait_for_selector('#patEncGrid40 .patenc40-card')
    assert page.locator('#patEncGrid40 .patenc40-card').count() == 30

    # Test provenance filters: Essential 7, Historical Japanese, 19th-C. Plates, Haku Original
    page.click('#patEncOriginPills40 button[data-porigin="featured"]')
    assert page.locator('#patEncGrid40 .patenc40-card').count() == 7
    page.click('#patEncOriginPills40 button[data-porigin="haku-original"]')
    assert page.locator('#patEncGrid40 .patenc40-card').count() == 10
    page.click('#patEncOriginPills40 button[data-porigin="all"]')

    # Inspect Seigaiha, verify enlarged SVG preview, kanji/romaji/English, related jump & Apply to Seal Border
    page.click('#patEncGrid40 .patenc40-card[data-pattern-key="seigaiha"]')
    detail_ok = page.evaluate("""() => {
        const d = document.getElementById('patEncDetail40');
        return {
            key: d?.dataset.patternKey === 'seigaiha',
            origin: d?.dataset.patternOrigin === 'historical-jp',
            hasKanji: d?.querySelector('.patenc40-kanji')?.textContent.trim() === '青海波',
            hasRomaji: d?.querySelector('.patenc40-detail-romaji')?.textContent.includes('Seigaiha'),
            hasThreeSvgs: d?.querySelectorAll('.patenc40-prev-box svg').length === 3,
            hasRelated: d?.querySelectorAll('.patenc40-rel-chip').length >= 2,
            hasPalettes: d?.querySelectorAll('.patenc40-pal-btn').length >= 2,
        };
    }""")
    assert all(detail_ok.values()), detail_ok

    # Click a related pattern chip to navigate
    first_rel = page.locator('#patEncDetail40 .patenc40-rel-chip').first.get_attribute('data-rel-key')
    page.locator('#patEncDetail40 .patenc40-rel-chip').first.click()
    assert page.get_attribute('#patEncDetail40', 'data-pattern-key') == first_rel

    # Select Asanoha, preview a suggested palette, and Apply Pattern + Palette to current design
    page.click('#patEncGrid40 .patenc40-card[data-pattern-key="asanoha"]')
    page.locator('#patEncDetail40 .patenc40-pal-btn').first.click()
    page.click('#btnPatEncApplyKit40')
    assert page.evaluate("stickers[0].borderStyle === 'asanoha' && card.pattern === 'asanoha'")

    # 4. Verify responsive layout across all 4 themes at desktop & mobile + entry from Monster Encyclopaedia
    for width in (1440, 390):
        page.set_viewport_size({"width": width, "height": 900})
        for theme in ("washi", "shiro", "sumi", "aizome"):
            page.evaluate("t => setStudioTheme(t)", theme)
            assert page.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2'), (width, theme)

    # Check switch from Monster Encyclopaedia (#zukan87)
    page.click('#labClose')
    page.click('[data-workspace="Lab"]')
    page.click('.rooms63 .roomArt63[data-tool="Character library"]')
    page.click('[data-room84="zukan"]')
    page.wait_for_selector('#btnSwitchToPatternEncyclopaedia40')
    page.click('#btnSwitchToPatternEncyclopaedia40')
    page.wait_for_selector('#patEncDetail40')
    page.click('#labClose')

    assert not errors, errors
    print("pattern_encyclopaedia4240 passed", flush=True)
    browser.close()
