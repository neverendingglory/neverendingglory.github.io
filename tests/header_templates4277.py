#!/usr/bin/env python3
"""Verify v42.77: Header Card Round 2 Release 1 — 10 Named Header Templates with tradition filters (preserving physical bag/hole/staples), Corner Flash badges (burst/ribbon/seal), Japanese Price Tags (circle/lozenge), Title Scale (70-130%), Spot Foil plate inclusion, offline vector outlining, and JSON round-trip."""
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

    # 1. Open Header Studio -> verify 6 Showcase Presets intact + 10 Named Templates + filter pills
    page.evaluate("() => { card.hcSize = '140x100'; card.hcHoleType = 'euro'; card.hcStapleCount = 3; openHeader42(); }")
    page.wait_for_selector("#studio42[open]")
    assert page.locator("#headerShowcase42 button[data-showcase]").count() == 6
    assert page.locator("#headerTemplates42 button[data-named-tpl]").count() == 10
    assert page.locator("#headerTemplates42 svg").count() == 10

    # Filter by tradition
    page.click('#studio42 .template-toggle42')
    page.click('#headerTplFilter42 button[data-tpl-group="showa"]')
    assert page.locator("#headerTemplates42 button[data-named-tpl]").count() == 3
    page.click('#headerTplFilter42 button[data-tpl-group="traditional"]')
    assert page.locator("#headerTemplates42 button[data-named-tpl]").count() == 3
    page.click('#headerTplFilter42 button[data-tpl-group="modern"]')
    assert page.locator("#headerTemplates42 button[data-named-tpl]").count() == 4
    page.click('#headerTplFilter42 button[data-tpl-group="all"]')
    assert page.locator("#headerTemplates42 button[data-named-tpl]").count() == 10

    # 2. Apply Tokusatsu Magazine template -> verify physical specs preserved + flash & price tag rendered
    page.click('#headerTemplates42 button[data-named-tpl="tokusatsu-mag"]')
    spec_ok = page.evaluate("""() => ({
        size: card.hcSize,
        hole: card.hcHoleType,
        staples: card.hcStapleCount,
        tpl: card.hcTemplate42,
        flash: card.hcFlashBadge42,
        price: card.hcPriceTag42,
        scale: card.hcTitleScale42,
    })""")
    assert spec_ok == {
        "size": "140x100",
        "hole": "euro",
        "staples": 3,
        "tpl": "tokusatsu-mag",
        "flash": "burst",
        "price": "¥4,800",
        "scale": 110,
    }, spec_ok

    # 3. Render every one of the 10 Named Templates (flat + repeat back), verify valid XML & unique IDs, plus Spot Foil & offline outlining
    all_ok = page.evaluate("""async () => {
        for (const tpl of HEADER_NAMED_TEMPLATES42) {
            Object.assign(card, tpl.patch);
            card.hcBackLayout = 'repeat';
            const flat = renderHeaderCardSVG('nt77-' + tpl.id + '-', { includeGuides: false });
            const doc = new DOMParser().parseFromString(flat, 'image/svg+xml');
            if (doc.querySelector('parsererror')) return { ok: false, reason: 'parse', id: tpl.id };
            const ids = [...doc.querySelectorAll('[id]')].map(e => e.id);
            if (new Set(ids).size !== ids.length) return { ok: false, reason: 'dup-id', id: tpl.id };
        }
        // Test Dagashiya Rack with burst + circle price + 120% title scale -> outline offline + spot foil plate
        Object.assign(card, HEADER_NAMED_TEMPLATES42.find(t => t.id === 'dagashiya-rack').patch);
        card.hcTitleScale42 = 120;
        card.hcBackLayout = 'caution';
        ui.outlineText = true;
        const fullSvg = await makeHeaderCardSvg('out77-', { includeGuides: false, includeBleed: true });
        const outlined = await convertSvgTextToOutlines(fullSvg);
        const spotFoil = await makeHeaderSpotMaskSvg42('sp77-', { spotMode: 'foil', includeBleed: true, includeGuides: false });

        const saved = JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
        card.hcFlashBadge42 = 'none';
        card.hcPriceTag42 = '';
        card.hcTitleScale42 = 100;
        applyLoadedStudioState(saved, { replaceAssets: true });

        return {
            ok: true,
            hasFlash: fullSvg.includes('data-hc-flash="ribbon"'),
            hasPrice: fullSvg.includes('data-hc-price="circle"'),
            outlinedZeroText: (outlined.match(/<text\b/g) || []).length === 0 && outlined.includes('<path'),
            spotHasFlash: spotFoil.includes('data-hc-flash="ribbon"'),
            roundTripOk: card.hcFlashBadge42 === 'ribbon' && card.hcPriceTag42 === '¥3,500' && card.hcTitleScale42 === 120,
            sampleSvg: fullSvg,
        };
    }""")
    assert all(v for k, v in all_ok.items() if k != "sampleSvg"), {k: v for k, v in all_ok.items() if k != "sampleSvg"}
    ET.fromstring(all_ok["sampleSvg"])

    page.click("#done42")
    assert not errors, errors
    print("header_templates4277 passed", flush=True)
    browser.close()
