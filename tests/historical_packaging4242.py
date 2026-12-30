#!/usr/bin/env python3
"""Verify v42.42: Historical Japanese Packaging Collections (6 cohesive multi-surface suites) — live multi-surface previews, reversible Cancel, Apply + Undo/Redo, protected field preservation (character art, brand names, editions, QR codes, lockStock23), long names, Japanese text, 48/52/60mm plate sizes, saved JSON restoration, print SVG exports, preserved existing counts (15 collections, 6 header presets, 8 ofuda templates), and 4-theme desktop/mobile layouts."""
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
assert (ROOT / "docs/HISTORICAL_PACKAGING_SOURCES.md").is_file()

EXPECTED_IDS = [
    "meiji-hikifuda",
    "taisho-roman",
    "showa-toy-shop",
    "retro-dagashiya",
    "ghost-story-theatre",
    "indigo-textile-workshop",
]

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(16000)
    page.goto(test_url(ROOT / "index.html"))
    page.wait_for_selector("#previewMount svg")

    # Seed protected user fields: custom brand names, edition details, QR code, and long character name
    page.evaluate("""() => {
        card.brandLeft = 'BAD PULL TOYS';
        card.brandRight = 'BRISBANE STUDIO';
        card.hcColorway = 'GID CHASE 1/50';
        card.qrUrl = 'https://badpulltoys.example/kubi';
        card.qrEnabled = true;
        stickers[0].badgePrefix = 'ED.';
        stickers[0].badgeNum = '07';
        stickers[0].titleText = 'SUPER MEGA KAIJU KUBI';
        syncAllControls();
        renderStageNow();
        commitHistoryNow();
    }""")

    before_snap = page.evaluate("""() => ({
        payload: JSON.stringify(buildSerializedStudioPayload()),
        histLen: historyPast.length,
        border: stickers[0].borderStyle,
        ura: ui.stickerBackStock,
        hcShape: card.hcShape,
        ofudaStock: card.ofudaStock,
    })""")

    # 1. Verify existing 15 Collections count preserved + open Historical Packaging gallery
    page.click('[data-workspace="Lab"]')
    page.click('#pressLab nav button[data-panel="Collections"]')
    assert page.locator('.collection-list button').count() == 15
    page.click('#btnOpenHistPackaging42')
    page.wait_for_selector('#histPackagingModal42[open]')

    # Verify all 6 collections and all 6 preview surfaces render live SVGs
    gallery_ok = page.evaluate("""(expected) => {
        const ids = [...document.querySelectorAll('#histPkgList42 .hist42-nav-card')].map(b => b.dataset.histCollection);
        const suiteSvgs = document.querySelectorAll('#histPkgPreview42 .hist42-suite-grid .hist42-box > svg').length;
        return {
            exact6: JSON.stringify(ids) === JSON.stringify(expected),
            sixSurfaces: suiteSvgs === 6,
        };
    }""", EXPECTED_IDS)
    assert all(gallery_ok.values()), gallery_ok

    # Cycle through surface tabs and Before/After toggle, then Cancel -> zero mutation!
    for surf in ("sticker", "sticker-back", "card", "header", "ofuda", "suite"):
        page.click(f'#histPkgSurfaceTabs42 button[data-hsurf="{surf}"]')
        assert page.locator('#histPkgPreview42 svg').count() >= 1
    page.check('#chkHistPkgBefore42')
    page.uncheck('#chkHistPkgBefore42')
    page.click('#histPkgList42 button[data-hist-collection="indigo-textile-workshop"]')
    page.click('#btnHistPkgCancel42')
    page.wait_for_selector('#histPackagingModal42', state='detached')

    after_cancel = page.evaluate("() => ({ payload: JSON.stringify(buildSerializedStudioPayload()), histLen: historyPast.length })")
    assert after_cancel["payload"] == before_snap["payload"] and after_cancel["histLen"] == before_snap["histLen"]

    # 2. Apply Traditional Indigo Textile Workshop -> verify all 6 surfaces coordinated & protected fields intact
    page.click('#btnOpenHistPackaging42')
    page.click('#histPkgList42 button[data-hist-collection="indigo-textile-workshop"]')
    page.click('#btnHistPkgApply42')
    page.wait_for_selector('#histPackagingModal42', state='detached')

    applied = page.evaluate("""() => ({
        border: stickers[0].borderStyle,
        sashikoSeal: stickers[0].sashiko37?.motif,
        sashikoCard: card.sashiko37?.motif,
        ura: ui.stickerBackStock,
        cardPattern: card.pattern,
        hcPaper: card.hcPaper42,
        ofudaStock: card.ofudaStock,
        // Protected user fields
        brandLeft: card.brandLeft,
        brandRight: card.brandRight,
        hcColorway: card.hcColorway,
        qrUrl: card.qrUrl,
        qrEnabled: card.qrEnabled,
        badgePrefix: stickers[0].badgePrefix,
        badgeNum: stickers[0].badgeNum,
        titleText: stickers[0].titleText,
    })""")
    assert applied["border"] == "asanoha" and applied["sashikoSeal"] == "asanoha" and applied["sashikoCard"] == "asanoha", applied
    assert applied["ura"] == "sky" and applied["cardPattern"] == "asanoha" and applied["ofudaStock"] == "aizome", applied
    assert applied["brandLeft"] == "BAD PULL TOYS" and applied["brandRight"] == "BRISBANE STUDIO", applied
    assert applied["hcColorway"] == "GID CHASE 1/50" and applied["qrUrl"] == "https://badpulltoys.example/kubi" and applied["qrEnabled"], applied
    assert applied["badgePrefix"] == "ED." and applied["badgeNum"] == "07" and applied["titleText"] == "SUPER MEGA KAIJU KUBI", applied

    # 3. Verify Undo & Redo cleanly revert and re-apply all surfaces
    page.click('#labClose')
    page.click('#btnMainUndo')
    assert page.evaluate("before => stickers[0].borderStyle === before", before_snap["border"])
    assert page.evaluate("ui.stickerBackStock") == before_snap["ura"]
    page.click('#btnMainRedo')
    assert page.evaluate("stickers[0].borderStyle === 'asanoha' && ui.stickerBackStock === 'sky' && card.ofudaStock === 'aizome'")

    # 4. Test Japanese text + lockStock23 + multiple plate sizes (48, 52, 60mm) + saved JSON restoration + print exports
    matrix_ok = page.evaluate("""async () => {
        stickers[0].titleText = '大怪獣・明治引札大王';
        stickers[0].lockStock23 = true;
        const lockedHolo = stickers[0].holoStyle;
        applyHistoricalPackagingCollection42('meiji-hikifuda');
        const stockProtected = stickers[0].holoStyle === lockedHolo;
        const jaFontPicked = ['Noto Serif JP', 'Dela Gothic One', 'Yuji Boku'].includes(stickers[0].titleFont);
        stickers[0].lockStock23 = false;

        // Apply Ghost-Story Theatre and test across 48, 52, 60mm + print SVG exports
        applyHistoricalPackagingCollection42('ghost-story-theatre');
        const sizeExports = [];
        for (const mm of [48, 52, 60]) {
            ui.stickerMm = mm;
            const sSvg = await makeStickerSvg(0, 'hp-s-', { includeBackdrop: true, includeGuides: false, includeArt: true, includeBleed: true });
            const cSvg = await makeCardSvg('front', 'hp-c-', { includeBleed: true, includeGuides: false, showSleeve: false });
            const hSvg = await makeHeaderCardSvg('hp-h-', { includeBleed: true, includeGuides: false });
            const oSvg = renderOfudaStripSVG('hp-o-', { includeBleed: true, includeGuides: false });
            sizeExports.push(sSvg.includes('<svg') && cSvg.includes('<svg') && hSvg.includes('<svg') && oSvg.includes('<svg'));
        }
        ui.stickerMm = 48;

        // Saved JSON round-trip restoration
        const saved = JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
        applyHistoricalPackagingCollection42('showa-toy-shop');
        applyLoadedStudioState(saved);
        const restored = stickers[0].borderStyle === 'kumo' && card.ofudaStock === 'ki-washi' && card.hcShape === 'kaiju-crest';
        return { stockProtected, jaFontPicked, allSizesExported: sizeExports.every(Boolean), restored };
    }""")
    assert all(matrix_ok.values()), matrix_ok

    # 5. Verify Header Studio (6 presets intact) & Ofuda Studio (8 templates intact) + 4-theme desktop/mobile gallery check
    page.evaluate("() => openHeader42()")
    page.wait_for_selector('#studio42[open]')
    assert page.locator('#headerShowcase42 button[data-showcase]').count() == 6
    page.click('#studio42 .template-toggle42')
    assert page.locator('#btnHeaderHistPackaging42').is_visible()
    page.keyboard.press('Escape')

    page.evaluate("() => openOfudaStudio()")
    page.wait_for_selector('#ofudaStudioModal[open]')
    assert page.locator('#ofudaShowcaseGrid button[data-ofuda-tpl]').count() == 8
    page.click('#ofudaStudioModal .template-toggle42')
    assert page.locator('#btnOfudaHistPackaging42').is_visible()
    page.click('#btnOfudaHistPackaging42')
    page.wait_for_selector('#histPackagingModal42[open]')
    for width in (1440, 390):
        page.set_viewport_size({"width": width, "height": 900})
        for theme in ("washi", "shiro", "sumi", "aizome"):
            page.evaluate("t => setStudioTheme(t)", theme)
            assert page.locator('#histPackagingModal42').evaluate('d => d.scrollWidth <= d.clientWidth + 2'), (width, theme)
    page.keyboard.press('Escape')
    page.keyboard.press('Escape')

    assert not errors, errors
    print("historical_packaging4242 passed", flush=True)
    browser.close()
