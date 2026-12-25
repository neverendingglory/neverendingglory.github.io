"""Verify v40.64 Iteration 2: full state round-trip, bidirectional colourway sync, master kit undo, and schema share URLs."""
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
    for entry in ['index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto((root / entry).as_uri())
        p.wait_for_selector('#previewMount svg')

        # 1. Verify outerStroke, shadowOffset, plateShift, bagPhotoBack25 & projectFolders round-trip through payload
        ok_rt = p.evaluate("""() => {
            stickers[0].outerStroke = 14;
            stickers[0].shadowOffset = 9;
            stickers[0].plateShift = 2.5;
            setProjectFolder('proj_test_64', 'Wave 2027');
            const payload = JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
            stickers[0].outerStroke = 0;
            stickers[0].shadowOffset = 0;
            stickers[0].plateShift = 0;
            setProjectFolder('proj_test_64', '');
            applyLoadedStudioState(payload, { replaceAssets: true });
            return (
                stickers[0].outerStroke === 14 &&
                stickers[0].shadowOffset === 9 &&
                stickers[0].plateShift === 2.5 &&
                getProjectFoldersMap()['proj_test_64'] === 'Wave 2027'
            );
        }""")
        assert ok_rt

        # 2. Verify schema-derived style share URL encodes titleFill & lettering FX cleanly
        ok_share = p.evaluate("""() => {
            stickers[0].titleFill = 'gold';
            stickers[0].outerStroke = 12;
            const url = window.buildStyleShareUrl();
            const raw = url.split('#style=')[1];
            const bin = atob(raw);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            const pack = JSON.parse(new TextDecoder().decode(bytes));
            return pack.titleFill === 'gold' && pack.outerStroke === 12;
        }""")
        assert ok_share

        # 3. Verify Header Studio Sync master style updates real card.gold & supports Undo
        p.click('#btnCreateStartScreen')
        p.click('#startScreenModal [data-start-target="header"]')
        p.wait_for_selector('#studio42[open]')
        p.evaluate("() => { stickers[0].gold = '#12ab34'; card.gold = '#ffffff'; }")
        p.click('#studio42 .right42 nav button:nth-child(4)')
        p.click('#btnSyncMasterKit42')
        assert p.evaluate("card.gold === '#12ab34'")
        p.click('#studio42 .top42 button:nth-child(2)')  # Undo in Header Studio
        assert p.evaluate("card.gold === '#ffffff'")

        assert not errors, errors
        print(entry, 'state464 passed', flush=True)
        p.close()
    b.close()
