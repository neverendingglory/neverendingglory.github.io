#!/usr/bin/env python3
"""Verify v42.78: Header Card Round 2 Release 2 — 4 new die-cut silhouettes (ema-gable, torii-wing, kumo-crest, pill-soft) across folded, flat, CutContour, dieline42, inset frames & Spot Foil plates, plus Collab Split dual-logo & dual-maker lockup and JSON round-trip."""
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

NEW_SHAPES = ["ema-gable", "torii-wing", "kumo-crest", "pill-soft"]

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(16000)
    page.goto(test_url(ROOT / "index.html"))
    page.wait_for_selector("#previewMount svg")

    # 1. Verify all 9 die-cut shapes in Studio sidebar & Header Studio Size tab
    page.evaluate("() => openHeader42()")
    page.wait_for_selector("#studio42[open]")
    page.click("#studio42 .right42 nav button:nth-child(1)")
    shape_vals = page.locator('#studio42 select[name="hcShape"] option').evaluate_all("os => os.map(o => o.value)")
    for s in NEW_SHAPES:
        assert s in shape_vals, shape_vals

    # 2. Render each new shape across folded-front, flat + CutContour, dieline42, all frame styles & Spot Foil
    shapes_ok = page.evaluate("""async (newShapes) => {
        const frames = ['single', 'double', 'wagara', 'corners'];
        for (let i = 0; i < newShapes.length; i++) {
            const sh = newShapes[i];
            card.hcShape = sh;
            card.hcDesign42 = i % 2 === 0 ? 'retro' : 'variant';
            card.hcFrameStyle42 = frames[i % frames.length];
            const folded = renderHeaderCardSVG('shf78-' + i + '-', { viewMode: 'folded-front', includeGuides: false });
            const flat = renderHeaderCardSVG('shl78-' + i + '-', { includeBleed: true, includeCutContour: true, includeGuides: false });
            const die = dieline42(false);
            const spot = renderHeaderSpotMaskSVG42('shs78-' + i + '-', { spotMode: 'foil', includeBleed: true });
            for (const xml of [folded, flat, die, spot]) {
                const doc = new DOMParser().parseFromString(xml, 'image/svg+xml');
                if (doc.querySelector('parsererror')) return { ok: false, sh };
            }
            if (!die.includes('id="CUT"') || !flat.includes('id="CutContour"')) return { ok: false, reason: 'cut', sh };
            if (checkHeader42().includes('staples')) return { ok: false, reason: 'staples', sh };
        }
        return { ok: true };
    }""", NEW_SHAPES)
    assert shapes_ok["ok"], shapes_ok

    # 3. Test Collab Split dual-logo & dual-maker lockup across Studio 'mark', 'retro', and Classic 'split-banner' + JSON round-trip
    collab_ok = page.evaluate("""async () => {
        const tinyLogo = 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#c83728"/></svg>');
        const idA = registerArtAsset(tinyLogo);
        const idB = registerArtAsset(tinyLogo);
        card.hcLogo42 = idA;
        card.hcCollabLogo42 = idB;
        card.hcCollabMaker42 = 'TOKYO VINYL';
        card.hcDesign42 = '';
        card.hcFrontLayout = 'split-banner';
        card.hcShape = 'ema-gable';
        const splitSvg = renderHeaderCardSVG('col1-', { viewMode: 'folded-front', includeGuides: false });
        card.hcDesign42 = 'mark';
        const markSvg = renderHeaderCardSVG('col2-', { viewMode: 'folded-front', includeGuides: false });
        card.hcCollabLogo42 = null;
        card.hcDesign42 = 'retro';
        const retroTxtSvg = renderHeaderCardSVG('col3-', { viewMode: 'folded-front', includeGuides: false });

        // Round-trip persistence check
        card.hcCollabLogo42 = idB;
        const saved = JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
        card.hcCollabLogo42 = null;
        card.hcCollabMaker42 = '';
        card.hcShape = 'rect';
        applyLoadedStudioState(saved, { replaceAssets: true });

        return {
            splitHasCollab: splitSvg.includes('data-hc-collab="1"') && splitSvg.includes('×'),
            markHasCollab: markSvg.includes('data-hc-collab="1"') && markSvg.includes('×'),
            retroHasNames: retroTxtSvg.includes('×') && retroTxtSvg.includes('TOKYO VINYL'),
            roundTripOk: card.hcShape === 'ema-gable' && card.hcCollabMaker42 === 'TOKYO VINYL' && !!getArtAsset(card.hcCollabLogo42),
            sampleSvg: splitSvg,
        };
    }""")
    assert all(v for k, v in collab_ok.items() if k != "sampleSvg"), {k: v for k, v in collab_ok.items() if k != "sampleSvg"}
    ET.fromstring(collab_ok["sampleSvg"])

    page.click("#done42")
    assert not errors, errors
    print("header_shapes4278 passed", flush=True)
    browser.close()
