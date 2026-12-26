"""Verify v41.59: Japanese collectible sticker album generator (formats, themes, cover, filled vs paste-in pages, binder holes, back index)."""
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

        res = p.evaluate("""() => {
            const filled = generateStickerAlbumPages59({
                format: 'a4-9',
                theme: 'crimson',
                fillMode: 'filled',
                title: '百鬼夜行シール図鑑',
                includeCover: true,
                includeIndex: true,
                showPunch: true,
            });
            const pasteIn = generateStickerAlbumPages59({
                format: 'b5-6',
                theme: 'sumi',
                fillMode: 'paste-in',
                includeCover: false,
                includeIndex: false,
            });
            return {
                hasCoverSpreadIndex: filled.pages.length >= 3 && filled.pages[0].key === 'cover' && filled.pages[filled.pages.length - 1].key === 'back-index',
                coverHasTitle: filled.pages[0].svg.includes('百鬼夜行シール図鑑'),
                spreadHasPunchAndPockets: filled.pages[1].svg.includes('album-punch-holes59') && filled.pages[1].svg.includes('album-pocket59'),
                pasteInHasPlaceholder: pasteIn.pages[0].svg.includes('PASTE SEAL HERE'),
            };
        }""")
        assert all(res.values()), res
        assert not errors, errors
        print(entry, 'album4159 passed', flush=True)
        p.close()
    b.close()
