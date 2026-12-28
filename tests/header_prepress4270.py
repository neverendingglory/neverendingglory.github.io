#!/usr/bin/env python3
"""Verify v42.70: Header Card Phase 5 (Prepress & Print Production Polish) — +3 mm bleed extension on scene/panoramic artwork & ground FX with fold-edge clip, pure monochrome Spot Foil & Spot White Underbase vector plates with offline outlining, optional Spot Plate inclusion in Header_print.zip, direct A4/Letter/A3 Gang-Run PDF export inside Header Studio Print tab, and JSON round-trip."""
import json
import os
from pathlib import Path
import sys
import tempfile
import xml.etree.ElementTree as ET
import zipfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import check_studio
from tests.browser_fixture import test_url

check_studio.run_checks(ROOT)

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(18000)
    page.goto(test_url(ROOT / "index.html"))
    page.wait_for_selector("#previewMount svg")

    # 1. Verify +3 mm bleed extension on panoramic/scene & ground FX + fold-edge clip
    bleed_ok = page.evaluate("""() => {
        card.hcDesign42 = 'panoramic';
        card.hcShape = 'kaiju-crest';
        card.hcGroundFx42 = 'sunburst';
        card.hcTitleWarp = 'arch';
        card.hcTategakiBand42 = 'right';
        card.hcJP42 = '大怪獣';
        const svg = renderHeaderCardSVG('bl70-', { includeBleed: true, includeGuides: false });
        const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
        const clipRect = doc.querySelector('#bl70-fhcGfxClip rect');
        return {
            hasBleedVb: svg.includes('viewBox="-3 -3 '),
            hasClip: Boolean(clipRect) && clipRect.getAttribute('x') === '-3' && clipRect.getAttribute('y') === '0',
            hasExtendedBand: svg.includes('x="-3"'),
            noParserError: !doc.querySelector('parsererror'),
            svg,
        };
    }""")
    assert bleed_ok["hasBleedVb"] and bleed_ok["hasClip"] and bleed_ok["hasExtendedBand"] and bleed_ok["noParserError"], {k: v for k, v in bleed_ok.items() if k != "svg"}
    ET.fromstring(bleed_ok["svg"])

    # 2. Verify Spot Foil & Spot White Underbase monochrome vector plates + offline convertSvgTextToOutlines()
    spot_ok = page.evaluate("""async () => {
        ui.packBleed = true;
        ui.outlineText = true;
        const foilSvg = await makeHeaderSpotMaskSvg42('sf70-', { spotMode: 'foil', includeBleed: true, includeGuides: false });
        const whiteSvg = await makeHeaderSpotMaskSvg42('sw70-', { spotMode: 'white', includeBleed: true, includeGuides: false });
        return {
            foilLayer: foilSvg.includes('id="SPOT_FOIL"') && foilSvg.includes('viewBox="-3 -3 '),
            foilOutlined: (foilSvg.match(/<text\b/g) || []).length === 0 && foilSvg.includes('<path'),
            whiteLayer: whiteSvg.includes('id="SPOT_WHITE"') && whiteSvg.includes('viewBox="-3 -3 '),
            whiteOutlined: (whiteSvg.match(/<text\b/g) || []).length === 0 && whiteSvg.includes('<path'),
            foilSvg,
            whiteSvg,
        };
    }""")
    assert spot_ok["foilLayer"] and spot_ok["foilOutlined"] and spot_ok["whiteLayer"] and spot_ok["whiteOutlined"], {k: v for k, v in spot_ok.items() if not k.endswith("Svg")}
    ET.fromstring(spot_ok["foilSvg"])
    ET.fromstring(spot_ok["whiteSvg"])

    # 3. Open Header Studio -> Print tab -> test Gang-Run PDF & Spot Plate controls + live preview + ZIP inclusion
    page.evaluate("() => openHeader42()")
    page.wait_for_selector("#studio42[open]")
    page.click("#studio42 .right42 nav button:nth-child(4)")
    page.wait_for_selector("#headerGangBox42")
    page.wait_for_selector("#headerSpotBox42")

    page.select_option("#selGangPaperHeader42", "letter")
    assert "US Letter" in page.inner_text("#outGangHeader42")

    # Export Gang-Run PDF directly from Print tab
    with page.expect_download(timeout=30000) as dl_gang:
        page.click("#btnExportGangHeader42")
    gang_file = Path(tmp) / dl_gang.value.suggested_filename
    dl_gang.value.save_as(gang_file)
    assert gang_file.read_bytes().startswith(b"%PDF")

    # Enable Spot Foil plate, preview it live, then download Header_print.zip and verify spot-foil SVG + manifest
    page.select_option("#selSpotModeHeader42", "foil")
    page.click("#btnPreviewSpotHeader42")
    assert page.input_value("#face44") == "spot-plate"
    assert page.locator("#art42 svg #SPOT_FOIL").count() == 1

    with page.expect_download(timeout=30000) as dl_zip:
        page.click("#zip42")
    zip_file = Path(tmp) / dl_zip.value.suggested_filename
    dl_zip.value.save_as(zip_file)
    with zipfile.ZipFile(zip_file) as z:
        names = z.namelist()
        spot_entries = [n for n in names if n.endswith("-spot-foil.svg")]
        assert len(spot_entries) >= 1, names
        for sf in spot_entries:
            ET.fromstring(z.read(sf))
        manifest = json.loads(z.read("packaging/headers/manifest.json"))
        assert manifest[0]["spotMode"] == "foil" and manifest[0]["spotMask"].endswith("-spot-foil.svg"), manifest[0]

    # 4. Verify JSON round-trip persistence for hcSpotMode42 & hcGangPaper42
    rt_ok = page.evaluate("""() => {
        const saved = JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
        card.hcSpotMode42 = 'none';
        card.hcGangPaper42 = 'a4';
        applyLoadedStudioState(saved, { replaceAssets: true });
        return card.hcSpotMode42 === 'foil' && card.hcGangPaper42 === 'letter';
    }""")
    assert rt_ok

    page.click("#done42")
    assert not errors, errors
    print("header_prepress4270 passed", flush=True)
    browser.close()
