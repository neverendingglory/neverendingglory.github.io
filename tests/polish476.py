"""Verify v40.76: Ofuda & mirrored Ura-seal gang-run PDFs, Ofuda/Ura preflight checks, Box+Ofuda/Front+Back mockups, Flip loop, and Start Screen Ofuda card."""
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
        p.set_default_timeout(15000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto((root / entry).as_uri())
        p.wait_for_selector('#previewMount svg')

        # 1. Verify Start Screen Ofuda card opens Ofuda Studio and View on Desk switches to ofuda mode
        assert p.locator('#btnCreateOfuda').is_visible()
        p.click('#btnCreateStartScreen')
        assert p.locator('#startScreenModal [data-start-target="ofuda"]').is_visible()
        p.click('#startScreenModal [data-start-target="ofuda"]')
        p.wait_for_selector('#ofudaStudioModal[open]')
        p.click('#ofudaViewOnDeskBtn')
        assert p.evaluate("ui.mode === 'ofuda'")

        # 2. Verify Ofuda fold collision & Ura-seal overflow preflight helpers
        ok_pre = p.evaluate("""() => {
            card.ofudaFoldPos = 50;
            card.ofudaStampStyle = 'shuin-center';
            const res = inspectOfudaPreflight(card, stickers[0]);
            const lines = wrapUraBackCountLines('A'.repeat(220), 35);
            return res.findings.length >= 1 && lines > 4;
        }""")
        assert ok_pre

        # 3. Verify Gang-Run Ofuda PDF and Mirrored Seal Backs PDF generate valid PDF headers
        ok_pdfs = p.evaluate("""async () => {
            const b1 = await makeGangRunOfudaPdfBlob(150, false, 'a4');
            const b2 = await makeGangRunStickerBacksPdfBlob(256, 'a4');
            if (!b1 || !b2) return false;
            const h1 = new TextDecoder().decode((await b1.arrayBuffer()).slice(0, 5));
            const h2 = new TextDecoder().decode((await b2.arrayBuffer()).slice(0, 5));
            return h1 === '%PDF-' && h2 === '%PDF-';
        }""")
        assert ok_pdfs

        # 4. Verify Front <-> Back Flip promo option exists and draws without error
        ok_flip = p.evaluate("""async () => {
            const opt = document.querySelector('#selPromoView option[value="3"]');
            if (!opt) return false;
            const layers = await renderLightTableLayers(0, 256, false, stickers[0], true);
            const c = createCanvas(256);
            drawLitProofCanvas(c, layers, 0.1, { view: 3, tilt: true });
            drawLitProofCanvas(c, layers, 0.55, { view: 3, tilt: true });
            return !!layers.back;
        }""")
        assert ok_flip

        assert not errors, errors
        print(entry, 'polish476 passed', flush=True)
        p.close()
    b.close()
