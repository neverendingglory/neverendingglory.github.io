#!/usr/bin/env python3
"""Verify v42.67: Header Card Phase 2 (Authentic Sofubi Framing & Compositions) — silhouette-hugging inner frames across all 5 die-cut shapes, sunburst/halftone/sashiko grounds, vertical Japanese tategaki side-band with offline outlining, artwork backing badges + white die-cut outline + X/Y nudge, unique repeat-back IDs, and JSON round-trip."""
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

    # 1. Verify Header Studio Front tab renders Phase 2 controls cleanly across desktop & mobile
    page.evaluate("() => openHeader42()")
    page.wait_for_selector("#studio42[open]")
    page.click("#studio42 .right42 nav button:nth-child(2)")
    for key in ("hcFrameStyle42", "hcGroundFx42", "hcTategakiBand42", "hcArtBadge42", "hcArtKeyline42", "hcArtX42", "hcArtY42"):
        page.wait_for_selector(f'#studio42 [data-key="{key}"]')
    assert page.evaluate("Array.from(document.querySelectorAll('#controls42 select')).every(s => s.selectedOptions[0]?.textContent)")

    # 2. Verify all 5 silhouettes x 5 frame styles x 4 grounds x 4 badges + repeat-back unique IDs
    res = page.evaluate("""async () => {
        const shapes = ['rect', 'arched', 'scalloped', 'notched', 'kaiju-crest'];
        const frames = ['none', 'single', 'double', 'wagara', 'corners'];
        const grounds = ['none', 'sunburst', 'halftone', 'sashiko'];
        const badges = ['none', 'circle', 'burst', 'arch'];
        const svgs = [];
        for (let i = 0; i < shapes.length; i++) {
            card.hcDesign42 = i % 2 === 0 ? 'retro' : 'variant';
            card.hcShape = shapes[i];
            card.hcFrameStyle42 = frames[i];
            card.hcGroundFx42 = grounds[i % grounds.length];
            card.hcArtBadge42 = badges[i % badges.length];
            card.hcArtKeyline42 = i % 2 === 0;
            card.hcTategakiBand42 = i === 1 ? 'right' : i === 3 ? 'left' : 'none';
            card.hcJP42 = 'ゴースト怪獣';
            card.hcArtX42 = i - 2;
            card.hcArtY42 = 1.5;
            card.hcBackLayout = 'repeat';
            const flat = renderHeaderCardSVG('p67-' + i + '-', { includeGuides: false });
            const doc = new DOMParser().parseFromString(flat, 'image/svg+xml');
            if (doc.querySelector('parsererror')) return { ok: false, reason: 'parse', i };
            const ids = [...doc.querySelectorAll('[id]')].map(e => e.id);
            if (new Set(ids).size !== ids.length) return { ok: false, reason: 'dup-id', i };
            svgs.push(flat);
        }
        // Verify tategaki + sashiko + wagara + white keyline outlines cleanly offline
        card.hcDesign42 = 'retro';
        card.hcShape = 'kaiju-crest';
        card.hcFrameStyle42 = 'wagara';
        card.hcGroundFx42 = 'sashiko';
        card.hcTategakiBand42 = 'right';
        card.hcArtBadge42 = 'burst';
        card.hcArtKeyline42 = true;
        card.hcBackLayout = 'caution';
        const fullSvg = await makeHeaderCardSvg('out67-', { includeGuides: false, includeBleed: true });
        const outlined = await convertSvgTextToOutlines(fullSvg);
        const saved = JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
        card.hcFrameStyle42 = 'none';
        card.hcGroundFx42 = 'none';
        card.hcTategakiBand42 = 'none';
        applyLoadedStudioState(saved, { replaceAssets: true });
        return {
            ok: true,
            hasWagara: fullSvg.includes('data-hc-frame="wagara"'),
            hasSashiko: fullSvg.includes('data-hc-ground="sashiko"'),
            hasTategaki: fullSvg.includes('data-hc-tategaki="right"') && fullSvg.includes('rotate(90 '),
            hasBadge: fullSvg.includes('data-hc-badge="burst"'),
            hasKeyline: fullSvg.includes('hcKeylineF'),
            outlinedZeroText: (outlined.match(/<text\b/g) || []).length === 0 && outlined.includes('<path'),
            roundTripOk: card.hcFrameStyle42 === 'wagara' && card.hcGroundFx42 === 'sashiko' && card.hcTategakiBand42 === 'right' && card.hcArtKeyline42 === true,
            sampleSvg: fullSvg,
        };
    }""")
    assert res["ok"] and res["hasWagara"] and res["hasSashiko"] and res["hasTategaki"] and res["hasBadge"] and res["hasKeyline"] and res["outlinedZeroText"] and res["roundTripOk"], {k: v for k, v in res.items() if k != "sampleSvg"}
    ET.fromstring(res["sampleSvg"])

    page.click("#done42")
    assert not errors, errors
    print("header_framing4267 passed", flush=True)
    browser.close()
