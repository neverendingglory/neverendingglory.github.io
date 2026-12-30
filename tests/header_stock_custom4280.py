#!/usr/bin/env python3
"""Verify v42.80: Header Card Round 2 Release 4 — Cardstock & Foil Board preview simulation (washi, matte, kraft, silver-foil, holo-prism; omitted from clean print art), 4 new OPP Bag sizes (90x70, 110x80, 150x100, 180x120), and Save/Apply/Delete Custom Header Templates."""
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

    # 1. Verify all 9 OPP bag sizes in HEADER_CARD_SIZES and #hcSize
    sizes_ok = page.evaluate("""() => {
        const expected = ['90x70', '100x80', '110x80', '120x90', '122x100', '140x100', '150x100', '160x110', '180x120'];
        const opts = [...document.querySelectorAll('#hcSize option')].map(o => o.value);
        for (const k of expected) {
            if (!HEADER_CARD_SIZES[k] || !opts.includes(k)) return false;
            card.hcSize = k;
            const d = getHeaderCardDims();
            if (d.w !== HEADER_CARD_SIZES[k].w || d.h !== HEADER_CARD_SIZES[k].h) return false;
        }
        return true;
    }""")
    assert sizes_ok

    # 2. Verify all 5 Cardstock & Foil Board simulations render valid SVG & omit stock texture when includeStockSim=false
    stocks_ok = page.evaluate("""() => {
        const stocks = ['washi', 'matte', 'kraft', 'silver-foil', 'holo-prism'];
        let sample = '';
        for (const st of stocks) {
            card.hcStockFinish42 = st;
            const prev = renderHeaderCardSVG('stk80-' + st + '-', { viewMode: 'folded-front', includeGuides: false });
            const clean = renderHeaderCardSVG('cln80-' + st + '-', { includeGuides: false, includeStockSim: false });
            const doc = new DOMParser().parseFromString(prev, 'image/svg+xml');
            if (doc.querySelector('parsererror')) return { ok: false, reason: 'parse', st };
            if (!prev.includes('data-hc-stock="' + st + '"')) return { ok: false, reason: 'missing-prev', st };
            if (clean.includes('data-hc-stock=')) return { ok: false, reason: 'leaked-clean', st };
            if (st === 'holo-prism') sample = prev;
        }
        return { ok: true, sample };
    }""")
    assert stocks_ok["ok"], stocks_ok
    ET.fromstring(stocks_ok["sample"])

    # 3. Save, Apply (preserving physical specs), and Delete a Custom Header Template in Header Studio
    page.evaluate("() => { card.hcSize = '150x100'; card.hcHoleType = 'euro'; card.hcStapleCount = 3; card.hcStockFinish42 = 'silver-foil'; card.hcShape = 'torii-wing'; openHeader42(); }")
    page.wait_for_selector("#studio42[open]")
    page.click('#studio42 .template-toggle42')
    page.wait_for_selector("#customHeaderTplBox42")
    page.fill("#inpCustomHeaderTplName42", "My Kaiju Silver")
    page.click("#btnSaveCustomHeaderTpl42")
    page.wait_for_selector("#customHeaderTemplates42 button[data-custom-tpl]")

    page.evaluate("() => { card.hcSize = '180x120'; card.hcShape = 'rect'; card.hcStockFinish42 = 'none'; }")
    page.click("#customHeaderTemplates42 button[data-custom-tpl]")
    applied = page.evaluate("""() => ({
        size: card.hcSize,
        hole: card.hcHoleType,
        staples: card.hcStapleCount,
        shape: card.hcShape,
        stock: card.hcStockFinish42,
    })""")
    assert applied == {"size": "180x120", "hole": "euro", "staples": 3, "shape": "torii-wing", "stock": "silver-foil"}, applied

    page.click("#customHeaderTemplates42 button[data-del-custom-tpl]")
    assert page.locator("#customHeaderTemplates42 button[data-custom-tpl]").count() == 0

    page.click("#done42")
    assert not errors, errors
    print("header_stock_custom4280 passed", flush=True)
    browser.close()
