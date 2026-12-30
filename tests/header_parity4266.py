#!/usr/bin/env python3
"""Verify v42.66: Header Card Phase 1 (Core Visual Parity) — unified front42 title font, warp, treatments, luminance-aware keylines, Riso/Aged filters, unique repeat-back IDs, offline outlining, plus Design Lab favourite shelf & Create Foil/Borders order."""
import os
from pathlib import Path
import sys
import xml.etree.ElementTree as ET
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
    page.set_default_timeout(16000)
    page.goto(test_url(ROOT / "index.html"))
    page.wait_for_selector("#previewMount svg")

    # 1. Verify Create sidebar foil and border quick selectors
    order = page.eval_on_selector_all(".create-quick-look select", "bs => bs.map(b => b.id)")
    assert order == ["selCreateFoil", "selCreateBorder99"], order

    # 2. Verify Header Studio Front tab exposes hcFont42, hcTitleWarp, hcTitleStyle42, hcRisoMode, hcAgedCard
    page.evaluate("() => openHeader42()")
    page.wait_for_selector("#studio42[open]")
    page.click("#studio42 .right42 nav button:nth-child(2)")
    page.wait_for_selector('#studio42 [data-key="hcFont42"]')
    assert page.evaluate("Array.from(document.querySelectorAll('#controls42 select')).every(s => s.selectedOptions[0]?.textContent)")

    # 3. Verify Showcase Preset bullmark70s renders arch warp, Alfa Slab One, and worn filter inside front42()
    page.click('#studio42 .template-toggle42')
    page.click('#headerShowcase42 button[data-showcase="bullmark70s"]')
    bm = page.evaluate("""() => {
        const svg = renderHeaderCardSVG('p66a-', { viewMode: 'folded-front', includeGuides: false });
        return {
            hasArc: svg.includes('hcTitleArc') && svg.includes('<textPath'),
            hasFont: svg.includes('Alfa Slab One'),
            hasWorn: svg.includes('hcWornF'),
            svg,
        };
    }""")
    assert bm["hasArc"] and bm["hasFont"] and bm["hasWorn"], {k: v for k, v in bm.items() if k != "svg"}
    ET.fromstring(bm["svg"])

    # 4. Verify all title treatments & warps + Japanese auto-font + repeat-back unique IDs + offline outlining
    parity = page.evaluate("""async () => {
        const styles = ['auto', 'clean', 'keyline', 'shadow', 'gold', 'chrome', 'sunset'];
        const warps = ['none', 'arch', 'wave', 'bulge'];
        for (const st of styles) {
            card.hcDesign42 = 'variant';
            card.hcTitleStyle42 = st;
            card.hcTitleWarp = warps[styles.indexOf(st) % warps.length];
            card.hcBackLayout = 'repeat';
            const flat = renderHeaderCardSVG('rep66-', { includeGuides: false });
            const doc = new DOMParser().parseFromString(flat, 'image/svg+xml');
            const ids = [...doc.querySelectorAll('[id]')].map(e => e.id);
            if (new Set(ids).size !== ids.length) return { ok: false, reason: 'duplicate-id', st };
        }
        // Japanese title with Latin font auto-resolves to bundled Japanese display font
        card.hcDesign42 = 'retro';
        card.hcFont42 = 'Alfa Slab One';
        card.hcTitleWarp = 'arch';
        card.hcTitleStyle42 = 'gold';
        card.hcRisoMode = true;
        card.hcName42 = '輪入道';
        card.hcBackLayout = 'caution';
        const jpSvg = await makeHeaderCardSvg('jp66-', { includeGuides: false, includeBleed: true });
        const outlined = await convertSvgTextToOutlines(jpSvg);
        return {
            ok: true,
            jpHasNotoSerif: jpSvg.includes('Noto Serif JP'),
            jpHasGrad: jpSvg.includes('hcTitleGrad'),
            jpHasRiso: jpSvg.includes('#00A6A6'),
            outlinedZeroText: (outlined.match(/<text\b/g) || []).length === 0 && outlined.includes('<path'),
        };
    }""")
    assert parity["ok"] and parity["jpHasNotoSerif"] and parity["jpHasGrad"] and parity["jpHasRiso"] and parity["outlinedZeroText"], parity

    # 5. Verify Indigo Textile Workshop custom indigo paper works on 'mark' design
    mark_indigo = page.evaluate("""() => {
        const col = HISTORICAL_PACKAGING_COLLECTIONS42.find(c => c.id === 'indigo-textile-workshop');
        const ink = inks42({ ...card, ...col.header }, stickers[0]);
        return ink.baseBg.toUpperCase() === '#142B44';
    }""")
    assert mark_indigo

    page.click("#done42")

    # 6. Verify Design Lab #labQuickShelves76 styling beats legacy #pressLab strong / section
    page.click('[data-workspace="Lab"]')
    page.click('.rooms63 [data-tool="Borders"]:not(.roomArt63)')
    page.click('#btnLabFavTool76')
    page.click('#lblLabPath .lab-crumb-link76')
    page.wait_for_selector('#labFavShelf76')
    shelf_css = page.evaluate("""() => {
        const sec = document.getElementById('labQuickShelves76');
        const hd = document.querySelector('#labFavShelf76 .lab-quick-head76');
        return {
            padLeft: parseFloat(getComputedStyle(sec).paddingLeft),
            headSize: parseFloat(getComputedStyle(hd).fontSize),
        };
    }""")
    assert shelf_css["padLeft"] == 0 and shelf_css["headSize"] <= 13, shelf_css
    page.click('#labClose')

    assert not errors, errors
    print("header_parity4266 passed", flush=True)
    browser.close()
