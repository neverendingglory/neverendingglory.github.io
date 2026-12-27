#!/usr/bin/env python3
"""Verify v42.39: Retro Japanese lettering collection — offline SIL OFL 1.1 Noto Sans JP (900) and Noto Serif JP (900) lazy-loaded WOFF slices, zero duplicate catalogue entries, Japanese & Latin rendering, automatic title fit, PNG export, SVG font embedding, offline vector outlining without silent substitution, and retained licence notices."""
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

notices = (ROOT / "vendor/NOTICES.txt").read_text(encoding="utf-8")
assert "Noto Serif CJK JP Black" in notices and "Noto Sans CJK JP Black" in notices and "SIL OPEN FONT LICENSE" in notices

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(16000)
    page.goto(test_url(ROOT / "index.html"))
    page.wait_for_selector("#previewMount svg")

    # 1. Verify catalogue registration, zero duplicates, lazy startup (no eager loading of new Noto slices)
    reg = page.evaluate("""() => {
        const titleFams = TITLE_FONTS.map(f => f.family);
        const kanjiFams = KANJI_FONTS.map(f => f.family);
        const typoFams = TYPO_FONT_CATALOG75.map(f => f.family);
        const loadedNotoScripts = [...document.querySelectorAll('script[src*="noto-"]')].length;
        return {
            bundledSans: Array.isArray(localFontFaces['Noto Sans JP']) && localFontFaces['Noto Sans JP'].length >= 15,
            bundledSerif: Array.isArray(localFontFaces['Noto Serif JP']) && localFontFaces['Noto Serif JP'].length >= 15,
            inTitleFonts: titleFams.includes('Noto Sans JP') && titleFams.includes('Noto Serif JP'),
            inKanjiFonts: kanjiFams.includes('Noto Sans JP') && kanjiFams.includes('Noto Serif JP'),
            inTypoCatalog: typoFams.includes('Noto Sans JP') && typoFams.includes('Noto Serif JP'),
            noTitleDupes: new Set(titleFams).size === titleFams.length,
            noKanjiDupes: new Set(kanjiFams).size === kanjiFams.length,
            noTypoDupes: new Set(typoFams).size === typoFams.length,
            lazyStartup: loadedNotoScripts === 0,
            hasNaginoCuration: Array.isArray(RETRO_JP_FONT_CURATION39) && RETRO_JP_FONT_CURATION39.some(x => x.family === 'Nagino' && x.license === 'SIL OFL 1.1'),
        };
    }""")
    assert all(reg.values()), reg

    # 2. Verify Japanese & Latin rendering, auto-fit, PNG export, SVG embedding & offline vector outlining for both fonts
    for fam in ("Noto Sans JP", "Noto Serif JP"):
        res = page.evaluate("""async (family) => {
            const s = stickers[0];
            s.titleFont = family;
            s.kanjiFont = family;
            s.titleText = '怪獣王 KAIJU';
            s.kanjiText = '箔';
            s.tategakiSide = 'left';
            s.tategakiText = '限定版';
            autoFitStickerTitle75(s);
            syncAllControls();
            await loadActiveFonts();
            renderStageNow();

            const fitInfo = analyzeTitleCollision75(s);
            const cov = checkFontGlyphCoverage38(TYPO_FONT_CATALOG75.find(f => f.family === family), s.titleText);
            const svgEmbed = await makeStickerSvg(0, 'rf39e-', { includeBackdrop: true, includeGuides: false, includeArt: true, forVectorExport: true });
            const hasEmbeddedWoff = svgEmbed.includes(`font-family:'${family}'`) && svgEmbed.includes('data:font/woff;base64,');

            const outlined = await convertSvgTextToOutlines(svgEmbed);
            const remainingText = (outlined.match(/<text\b/g) || []).length;
            const hasPaths = outlined.includes('<path');

            const pngBlob = await makeStickerPng(0, 512, false, false);
            return {
                family,
                fitOk: Boolean(fitInfo && fitInfo.status),
                covOk: cov && cov.ok,
                hasEmbeddedWoff,
                outlinedClean: remainingText === 0 && hasPaths,
                pngOk: pngBlob && pngBlob.size > 4000,
            };
        }""", fam)
        assert all(v for k, v in res.items() if k != "family"), res

    # 3. Verify no silent substitution: Latin-only font + Japanese text flags missing glyphs cleanly
    no_sub = page.evaluate("""() => {
        const anton = TYPO_FONT_CATALOG75.find(f => f.family === 'Anton');
        const cov = checkFontGlyphCoverage38(anton, '怪獣王');
        return cov && !cov.ok && cov.status === 'missing' && cov.missing.length === 3;
    }""")
    assert no_sub

    # 4. Verify Lettering Studio displays both Noto Sans JP and Noto Serif JP with Offline badges on desktop & mobile
    page.click('[data-workspace="Lab"]')
    page.click('#pressLab nav button[data-panel="Lettering"]')
    assert page.locator('#font29 option').count() == 4
    page.click('#btnOpenTypoStudio75')
    page.wait_for_selector('#typoFontGrid75 .typo75-font-card[data-family="Noto Sans JP"]')
    assert page.locator('#typoFontGrid75 .typo75-font-card[data-family="Noto Sans JP"] .typo75-offline-pill').count() == 1
    assert page.locator('#typoFontGrid75 .typo75-font-card[data-family="Noto Serif JP"] .typo75-offline-pill').count() == 1
    page.set_viewport_size({"width": 390, "height": 844})
    assert page.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2')
    page.click('#labClose')

    assert not errors, errors
    print("retro_fonts4239 passed", flush=True)
    browser.close()
