#!/usr/bin/env python3
"""Verify v42.37: Sashiko Pattern Studio (刺し子工房) — all 8 procedural motifs, deterministic SVG generation, stitch/cloth/rotation controls, presets, sticker background/border & backing card support, serialization, Undo/Redo, duplication, and vector export."""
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

MOTIFS = ['seigaiha', 'asanoha', 'shippo', 'kikko', 'kagome', 'sayagata', 'tatewaku', 'hitomezashi']

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(14000)
    page.goto(test_url(ROOT / "index.html"))
    page.wait_for_selector("#previewMount svg")

    # 1. Verify all 8 motifs generate valid, deterministic SVG patterns & swatches without altering existing 28 pattern IDs
    gen_res = page.evaluate("""(motifs) => {
        const out = {};
        for (const m of motifs) {
            const cfg = { enabled: true, motif: m, stitchLen: 10, stitchGap: 5, thickness: 2.2, scale: 100, threadCol: '#F4EEE0', clothCol: '#163554', rotation: 15, seed: 42 };
            const a = buildSashikoSwatchSvg37(cfg, 'det-');
            const b = buildSashikoSwatchSvg37(cfg, 'det-');
            out[m] = { deterministic: a === b, svg: a };
        }
        return {
            motifs: out,
            borderOpts28: document.getElementById('sBorderStyle').options.length === 28,
            presetCount: SASHIKO_PRESETS37.length,
        };
    }""", MOTIFS)
    assert gen_res["borderOpts28"] and gen_res["presetCount"] >= 8
    for m in MOTIFS:
        assert gen_res["motifs"][m]["deterministic"], m
        ET.fromstring(gen_res["motifs"][m]["svg"])

    # 2. Open Sashiko Studio from Design Lab -> Borders, customize controls, apply to sticker bg + border + backing card
    page.click('[data-workspace="Lab"]')
    page.click('#pressLab .rooms63 [data-tool="Borders"]')
    page.click('.materialExtras summary')
    page.wait_for_selector('#btnOpenSashikoStudio37')
    assert page.locator('.labGrid article').count() == 28  # existing 28 borders preserved
    page.click('#btnOpenSashikoStudio37')
    page.wait_for_selector('#sashMotifGrid37 button')
    assert page.locator('#sashMotifGrid37 button').count() == 8

    # Select Hitomezashi, apply Sofubi preset then customize rotation & targets
    page.click('#sashPresets37 button[data-sash-preset="kaiju-slime"]')
    page.click('#sashMotifGrid37 button[data-motif="hitomezashi"]')
    page.check('#sashTargetBg37')
    page.check('#sashTargetBorder37')
    page.check('#sashTargetCard37')
    page.fill('#sashSeed37', '77')
    page.click('#btnSashApply37')
    page.click('#labClose')

    # 3. Verify rendering in sticker & card SVGs, serialization round-trip, duplication, Undo/Redo, and export
    lifecycle = page.evaluate("""async () => {
        const s = stickers[0];
        const sf = await makeStickerSvg(0, 'exp-sash-s-', { includeBackdrop: true, includeGuides: false, includeArt: true, forVectorExport: true });
        const cf = await makeCardSvg('front', 'exp-sash-c-', { includeBleed: true, includeGuides: false, showSleeve: false, forVectorExport: true });
        const hasExportBg = sf.includes('sashiko-bg') && sf.includes('data-sashiko-motif="hitomezashi"');
        const hasExportBorder = sf.includes('sashiko-border');
        const hasExportCard = cf.includes('card-sashiko') && cf.includes('data-sashiko-motif="hitomezashi"');

        // Duplication must deep-clone sashiko37 cleanly
        const dup = makeSticker({ ...s });
        dup.sashiko37.motif = 'seigaiha';
        const dupIsolated = s.sashiko37.motif === 'hitomezashi' && dup.sashiko37.motif === 'seigaiha';

        // Serialization & reload round-trip
        const payload = JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
        s.sashiko37 = null;
        card.sashiko37 = null;
        applyLoadedStudioState(payload);
        const restored = stickers[0].sashiko37?.motif === 'hitomezashi' && stickers[0].sashiko37?.seed === 77 && card.sashiko37?.motif === 'hitomezashi';
        return { hasExportBg, hasExportBorder, hasExportCard, dupIsolated, restored };
    }""")
    assert all(lifecycle.values()), lifecycle

    # Verify Undo removes Sashiko and Redo restores it
    page.click('#btnMainUndo')
    assert page.evaluate("stickers[0].sashiko37 === null && card.sashiko37 === null")
    page.click('#btnMainRedo')
    assert page.evaluate("stickers[0].sashiko37?.motif === 'hitomezashi' && card.sashiko37?.motif === 'hitomezashi'")

    # 4. Verify Surfaces Sashiko category strip & mobile layout without overflow
    page.set_viewport_size({"width": 390, "height": 844})
    page.click('[data-workspace="Lab"]')
    page.click('#pressLab .rooms63 [data-tool="Surfaces"]')
    page.wait_for_selector('#surfaceSashikoCategory37')
    assert page.locator('#surfaceSashikoCategory37 .sash37-mini-btn').count() == 8
    page.click('#btnOpenSashikoFromSurfaces37')
    page.wait_for_selector('#sashMotifGrid37')
    assert page.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2')
    page.click('#labClose')

    assert not errors, errors
    print("sashiko4237 passed", flush=True)
    browser.close()
