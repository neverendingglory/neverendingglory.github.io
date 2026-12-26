"""Verify v41.55: Export reliability and Japanese filename fixes (NFC normalization, kanji/kana preservation, illegal char & reserved-name handling, unique ZIP paths, safe SVG->PNG rasterization)."""
from browser_fixture import test_url
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html', 'dist/index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(test_url(root / entry))
        p.wait_for_selector('#previewMount svg')

        res = p.evaluate("""async () => {
            const jpSlug = sanitizeFilenameSlug('怪獣王 / バッドプル!', 'fallback');
            const nfdInput = 'か\u3099じゅう'; // macOS NFD dakuten
            const nfcSlug = sanitizeFilenameSlug(nfdInput, 'fallback');
            const reserved = sanitizeFilenameSlug('CON', 'fallback');
            const cleanFile = sanitizeDownloadFilename('百鬼夜行: 01?.psd');

            const used = new Set();
            const z1 = makeUniqueZipPath(used, 'white_underbase/怪獣王_01.png');
            const z2 = makeUniqueZipPath(used, 'white_underbase/怪獣王_01.png');

            const pngBlob = await svgToPngBlob('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#b52820"/></svg>', 64, 64);

            return {
                preservesJapanese: jpSlug === '怪獣王_バッドプル',
                normalizesNfc: nfcSlug === 'がじゅう',
                avoidsReserved: reserved === 'CON_file',
                preservesExtAndKanji: cleanFile === '百鬼夜行_01.psd',
                dedupesZipPaths: z1 === 'white_underbase/怪獣王_01.png' && z2 === 'white_underbase/怪獣王_01_2.png',
                pngExportWorks: pngBlob instanceof Blob && pngBlob.type === 'image/png' && pngBlob.size > 50,
            };
        }""")
        assert all(res.values()), res
        assert not errors, errors
        print(entry, 'export4155 passed', flush=True)
        p.close()
    b.close()
