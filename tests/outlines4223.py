"""Verify v42.23 offline SVG font outlining across file:// and HTTP, Latin/Japanese/mixed titles, curved paths, visual parity, and unsupported-font warnings."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import sys
import threading
import xml.etree.ElementTree as ET
import zipfile
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_http_server(directory: Path):
    handler = partial(QuietHandler, directory=str(directory))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server


def count_live_text(xml_bytes: bytes) -> int:
    svg = ET.fromstring(xml_bytes)
    return sum(bool("".join(node.itertext()).strip()) for node in svg.findall(".//{*}text"))


def run_suite_for_url(browser, url: str, label: str):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    if url.startswith("http://127.0.0.1:"):
        # Chromium offline mode also blocks the test server. Allow this origin only.
        origin = url.rsplit("/", 1)[0] + "/"
        page.context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin) else route.abort())
    else:
        page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(30000)
    page.goto(url)
    page.wait_for_selector("#previewMount svg")

    # 1. Verify Latin, Japanese, and mixed-language titles + curved stamp/wave paths outline cleanly
    res = page.evaluate("""async () => {
        await ensureLib('JSZip', 'vendor/jszip.min.js');
        await ensureLib('opentype', 'vendor/opentype.min.js');
        ui.outlineText = true;
        ui.embedFonts = false;
        ui.cutContour = true;

        const cases = [
            { name: 'latin', title: 'KUBI MONSTER', kanji: '首', font: 'Anton' },
            { name: 'japanese', title: 'ゴジラ怪獣', kanji: '怪', font: 'Dela Gothic One' },
            { name: 'mixed', title: 'KUBI 怪獣 01', kanji: '箔', font: 'Anton' },
        ];
        const results = {};
        for (const c of cases) {
            const s = stickers[0];
            s.titleText = c.title;
            s.kanjiText = c.kanji;
            s.titleFont = c.font;
            s.arch = 24;
            const liveSvg = renderStickerSVG(s, 'cmp-live-', { includeBackdrop: false, includeGuides: false, includeArt: false });
            const outSvg = await makeStickerSvg(0, 'cmp-out-', { includeBackdrop: false, includeGuides: false, includeArt: false, forVectorExport: true });
            const doc = new DOMParser().parseFromString(outSvg, 'image/svg+xml');
            const liveCount = Array.from(doc.getElementsByTagNameNS('*', 'text')).filter(el => el.textContent.trim()).length;
            const pathCount = doc.getElementsByTagNameNS('*', 'path').length;

            // Visual raster comparison before vs after outlining
            const renderInk = async (svgStr) => {
                const blob = await svgToPngBlob(svgStr, 256, 256);
                const u = URL.createObjectURL(blob);
                try {
                    const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = u; });
                    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
                    const ctx = cv.getContext('2d', { willReadFrequently: true });
                    ctx.drawImage(img, 0, 0, 256, 256);
                    return ctx.getImageData(0, 0, 256, 256).data;
                } finally { URL.revokeObjectURL(u); }
            };
            const a = await renderInk(liveSvg);
            const b = await renderInk(outSvg);
            let aInk = 0, bInk = 0, both = 0;
            for (let i = 3; i < a.length; i += 4) {
                const ia = a[i] > 24, ib = b[i] > 24;
                if (ia) aInk++;
                if (ib) bInk++;
                if (ia && ib) both++;
            }
            const overlap = both / Math.max(1, Math.min(aInk, bInk));
            results[c.name] = { liveCount, pathCount, aInk, bInk, overlap };
        }

        // Curved Header Card stamp (elliptical arc) + wave title (cubic Bezier)
        card.hcTitleWarp = 'wave';
        card.hcShowStamp = true;
        const hcSvg = await makeHeaderCardSvg('hc-out-', { includeGuides: false, includeBleed: true, forVectorExport: true });
        const hcDoc = new DOMParser().parseFromString(hcSvg, 'image/svg+xml');
        const hcLive = Array.from(hcDoc.getElementsByTagNameNS('*', 'text')).filter(el => el.textContent.trim()).length;

        // Unsupported font & missing glyph must remain live without silent substitution and report warnings
        const badFontSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60"><text x="10" y="40" font-family="NonExistentStudioFont, sans-serif" font-size="24">KEEP LIVE</text></svg>';
        const badFontOut = await convertSvgTextToOutlines(badFontSvg);
        const badGlyphSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60"><text x="10" y="40" font-family="Anton, sans-serif" font-size="24">ALERT ⚠</text></svg>';
        const badGlyphOut = await convertSvgTextToOutlines(badGlyphSvg);
        const z = new JSZip();
        z.file('bad_font.svg', badFontOut);
        z.file('bad_glyph.svg', badGlyphOut);
        const badReport = await inspectReleaseSvgs(z, { outlineText: true, embedFonts: false, cutContour: false });
        const badNotes = releaseSvgNotes(badReport);

        return { results, hcLive, badFontOut, badGlyphOut, badReport, badNotes };
    }""")

    for k, info in res["results"].items():
        assert info["liveCount"] == 0, (label, k, info)
        assert info["pathCount"] > 0 and info["bInk"] > 200, (label, k, info)
        assert info["overlap"] > 0.65, (label, k, info)
    assert res["hcLive"] == 0, (label, res["hcLive"])
    assert "KEEP LIVE" in res["badFontOut"] and "<text" in res["badFontOut"], label
    assert "ALERT" in res["badGlyphOut"] and "<text" in res["badGlyphOut"], label
    assert res["badReport"]["liveTextFiles"] == 2 and not res["badReport"]["outlinedText"], (label, res["badReport"])
    assert any("NonExistentStudioFont" in w for w in res["badReport"]["warnings"]), (label, res["badReport"])
    assert "CHECK TYPE:" in res["badNotes"], label

    # 2. Download actual Coordinated Release Suite ZIP and verify all 10 SVGs are fully outlined
    with page.expect_download(timeout=120000) as dl:
        page.evaluate("exportCoordinatedReleaseZip50().then(() => true)")
    with zipfile.ZipFile(dl.value.path()) as archive:
        manifest_name = next(n for n in archive.namelist() if n.endswith("_release_manifest.json"))
        manifest = json.loads(archive.read(manifest_name))
        report = manifest["svgPreflight"]
        assert report["artworkCount"] == 10, (label, report)
        assert report["liveTextFiles"] == 0, (label, report)
        assert report["outlinedText"] is True, (label, report)
        for item in report["files"]:
            if not item["reference"]:
                assert count_live_text(archive.read(item["path"])) == 0, (label, item["path"])

    assert not errors, (label, errors)
    print(f"{label}: outlines4223 passed (10/10 coordinated SVGs outlined, 0 live text)", flush=True)
    page.close()


server = start_http_server(root)
try:
    with sync_playwright() as w:
        browser = w.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        run_suite_for_url(browser, (root / "index.html").as_uri(), "file://index.html")
        run_suite_for_url(browser, f"http://127.0.0.1:{server.server_port}/index.html", "http://index.html")
        bundled = root / "prism_seal_studio_bundled.html"
        if bundled.is_file():
            run_suite_for_url(browser, bundled.as_uri(), "file://bundled")
        browser.close()
finally:
    server.shutdown()
