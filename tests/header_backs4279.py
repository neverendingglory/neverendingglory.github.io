#!/usr/bin/env python3
"""Verify v42.79: Header Card Round 2 Release 3 — 3 new collector back layouts (Series Checklist 'lineup', Kaiju Stat Sheet 'stats', and Bilingual Columns 'bilingual') with Field Guide EN+JA import, multi-plate lineup, QR/stamp clearance, offline vector outlining, and JSON round-trip."""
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

    # Seed 5 plates + Field Guide ecology profile on plate 0
    page.evaluate("""() => {
        const base = stickers[0];
        base.monsterProfile43 = {
            voice: 'atlas',
            language: 'en',
            scale: 'giant',
            traits: { kind: 'kaiju', eyes: 'glowing' },
            ecology: { kind: 'kaiju', site: 1, origin: 0, habit: 0 },
        };
        stickers = ['KUBI', 'ONI', 'TENGU', 'KAPPA', 'DARUMA'].map((name, idx) => ({
            ...structuredClone(base),
            titleText: name,
            badgeNum: String(idx + 1).padStart(2, '0'),
        }));
        ui.activeIdx = 0;
        openHeader42();
    }""")
    page.wait_for_selector("#studio42[open]")
    page.click("#studio42 .right42 nav button:nth-child(3)")

    # 1. Series Checklist ('lineup')
    page.select_option('#studio42 [data-key="hcBackLayout"]', 'lineup')
    lineup_res = page.evaluate("""() => {
        const svg = renderHeaderCardSVG('ln79-', { viewMode: 'folded-back', includeGuides: false });
        return {
            ok: svg.includes('data-hc-back-layout="lineup"') && svg.includes('5 FIGURES') && svg.includes('TENGU') && svg.includes('DARUMA'),
            noErr: checkHeader42().length === 0,
            svg,
        };
    }""")
    assert lineup_res["ok"] and lineup_res["noErr"], {k: v for k, v in lineup_res.items() if k != "svg"}
    ET.fromstring(lineup_res["svg"])

    # 2. Kaiju Stat Sheet ('stats')
    page.select_option('#studio42 [data-key="hcBackLayout"]', 'stats')
    page.fill('#studio42 [data-key="statHeight"]', '62m')
    page.fill('#studio42 [data-key="statPower"]', '94')
    stats_res = page.evaluate("""() => {
        const svg = renderHeaderCardSVG('st79-', { viewMode: 'folded-back', includeGuides: false });
        return {
            ok: svg.includes('data-hc-back-layout="stats"') && svg.includes('62m') && svg.includes('94') && svg.includes('PWR') && svg.includes('DEF') && svg.includes('SPD'),
            noErr: checkHeader42().length === 0,
            svg,
        };
    }""")
    assert stats_res["ok"] and stats_res["noErr"], {k: v for k, v in stats_res.items() if k != "svg"}
    ET.fromstring(stats_res["svg"])

    # 3. Bilingual Columns ('bilingual') + Pull EN+JA from Field Guide + offline outlining + JSON round-trip
    page.select_option('#studio42 [data-key="hcBackLayout"]', 'bilingual')
    page.wait_for_selector('#btnPullBilingualEco42')
    page.click('#btnPullBilingualEco42')
    bi_res = page.evaluate("""async () => {
        const svg = await makeHeaderCardSvg('bi79-', { includeGuides: false, includeBleed: true });
        ui.outlineText = true;
        const outlined = await convertSvgTextToOutlines(svg);
        const saved = JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
        const enOrig = card.hcStoryEn42;
        const jaOrig = card.hcStoryJa42;
        card.hcStoryEn42 = '';
        card.hcStoryJa42 = '';
        applyLoadedStudioState(saved, { replaceAssets: true });
        return {
            hasBoth: Boolean(enOrig) && Boolean(jaOrig) && /[\u3040-\u9fff]/.test(jaOrig),
            hasLayout: svg.includes('data-hc-back-layout="bilingual"') && svg.includes('ENGLISH') && svg.includes('日本語'),
            outlinedZeroText: (outlined.match(/<text\b/g) || []).length === 0 && outlined.includes('<path'),
            roundTripOk: card.hcStoryEn42 === enOrig && card.hcStoryJa42 === jaOrig && card.hcBackLayout === 'bilingual',
            svg,
        };
    }""")
    assert all(v for k, v in bi_res.items() if k != "svg"), {k: v for k, v in bi_res.items() if k != "svg"}
    ET.fromstring(bi_res["svg"])

    page.click("#done42")
    assert not errors, errors
    print("header_backs4279 passed", flush=True)
    browser.close()
