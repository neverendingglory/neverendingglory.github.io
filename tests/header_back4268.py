#!/usr/bin/env python3
"""Verify v42.68: Header Card Phase 3 (Structured Back Layouts & Ecology Sync) — collector ledger blocks42() with micro-labels, hairline dividers, 2-column compact pairing, edition box + hanko footer, opt-in Field Guide/Ecology import (preserving user text on Fill empty), shape-aware narrow back geometry, and offline vector outlining."""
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

    # 1. Seed a Field Guide ecology profile on the active plate, open Header Studio -> Back -> Story & credits
    page.evaluate("""() => {
        stickers[0].monsterProfile43 = {
            voice: 'atlas',
            language: 'en',
            scale: 'giant',
            traits: { kind: 'kaiju', eyes: 'glowing' },
            ecology: { kind: 'kaiju', site: 1, origin: 0, habit: 0 },
        };
        card.hcBackLayout = 'blocks';
        card.hcStory42 = '';
        card.hcOrigin42 = '';
        card.hcSculpt42 = 'KUBI LAB';
        card.hcPaint42 = 'BAD PULL';
        card.hcMaterial = 'SOFT VINYL (PVC)';
        card.hcShape = 'kaiju-crest';
        card.hcBackEdition42 = true;
        card.hcBackHanko42 = true;
        card.hcSign42 = true;
        openHeader42();
    }""")
    page.wait_for_selector("#studio42[open]")
    page.click("#studio42 .right42 nav button:nth-child(3)")
    page.wait_for_selector("#headerEcologyBar42")

    # 2. Click "Fill empty fields" -> fills empty hcStory42 & hcOrigin42 while preserving existing hcSculpt42
    page.click("#btnPullEcologyEmpty42")
    eco_fill = page.evaluate("""() => ({
        story: card.hcStory42,
        origin: card.hcOrigin42,
        sculpt: card.hcSculpt42,
        paint: card.hcPaint42,
    })""")
    assert eco_fill["story"] and eco_fill["origin"] and eco_fill["sculpt"] == "KUBI LAB" and eco_fill["paint"] == "BAD PULL", eco_fill

    # Verify Fill empty never overwrites an existing story, whereas Apply story draft switches to Japanese when requested
    page.evaluate("() => { card.hcStory42 = 'Custom artist story.'; }")
    page.select_option("#selEcologyLang42", "ja")
    page.click("#btnPullEcologyEmpty42")
    assert page.evaluate("card.hcStory42 === 'Custom artist story.'")
    page.click("#btnPullEcologyReplace42")
    assert page.evaluate("card.hcStory42 !== 'Custom artist story.' && /[\u3040-\u9fff]/.test(card.hcStory42)")

    # 3. Verify collector ledger SVG, silhouette frame, edition/hanko/sign footer, plain mode, narrow shaped backs, and offline outlining
    res = page.evaluate("""async () => {
        const ledgerSvg = renderHeaderCardSVG('p68a-', { viewMode: 'folded-back', includeGuides: false });
        card.hcBackStyle42 = 'plain';
        const plainSvg = renderHeaderCardSVG('p68b-', { viewMode: 'folded-back', includeGuides: false });
        card.hcBackStyle42 = 'ledger';

        // Narrow shaped back checks (82x84mm notched + QR + edition + retail)
        const oldW = card.hcCustomW, oldH = card.hcCustomH, oldSz = card.hcSize;
        card.hcSize = 'custom';
        card.hcCustomW = 82;
        card.hcCustomH = 84;
        card.hcShape = 'notched';
        card.hcBackLayout = 'edition';
        card.hcShowBackQr = true;
        card.qrUrl = 'https://example.org/kubi';
        const narrowEd = renderHeaderCardSVG('p68ed-', { viewMode: 'folded-back', includeGuides: false });

        card.hcBackLayout = 'retail';
        card.hcShowBackQr = false;
        card.barcodeVal = '490123456789';
        card.barcodeFormat = 'EAN13';
        const narrowRet = renderHeaderCardSVG('p68rt-', { viewMode: 'folded-back', includeGuides: false });

        card.hcSize = oldSz;
        card.hcCustomW = oldW;
        card.hcCustomH = oldH;
        card.hcBackLayout = 'blocks';
        card.hcShape = 'kaiju-crest';
        const fullFlat = await makeHeaderCardSvg('out68-', { includeGuides: false, includeBleed: true });
        const outlined = await convertSvgTextToOutlines(fullFlat);

        // JSON round-trip check
        const saved = JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
        card.hcBackStyle42 = 'plain';
        card.hcBackEdition42 = false;
        card.hcBackHanko42 = false;
        applyLoadedStudioState(saved, { replaceAssets: true });

        return {
            hasLedger: ledgerSvg.includes('data-hc-back-style="ledger"'),
            hasFrame: ledgerSvg.includes('data-hc-frame="double"'),
            hasFooter: ledgerSvg.includes('hc-blk-edition') && ledgerSvg.includes('hc-back-hanko') && ledgerSvg.includes('hc-blk-sign'),
            hasPlain: plainSvg.includes('data-hc-back-style="plain"'),
            narrowEdOk: narrowEd.includes('hc-edition-box') && narrowEd.includes('hc-back-qr'),
            narrowRetOk: narrowRet.includes('hc-retail-barcode'),
            outlinedZeroText: (outlined.match(/<text\b/g) || []).length === 0 && outlined.includes('<path'),
            roundTripOk: card.hcBackStyle42 === 'ledger' && card.hcBackEdition42 === true && card.hcBackHanko42 === true,
            sampleSvg: fullFlat,
        };
    }""")
    assert all(v for k, v in res.items() if k != "sampleSvg"), {k: v for k, v in res.items() if k != "sampleSvg"}
    ET.fromstring(res["sampleSvg"])

    page.click("#done42")
    assert not errors, errors
    print("header_back4268 passed", flush=True)
    browser.close()
