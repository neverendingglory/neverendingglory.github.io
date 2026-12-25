"""Verify v40.72: pocket frames, per-seal ura-seal copy/stats, customizable Ofuda, 8 seal shapes, 9 overlays, 8 ground washes."""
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

        # 1. Verify all 8 seal shapes render valid SVG
        ok_shapes = p.evaluate("""() => {
            const opts = Array.from(document.querySelectorAll('#sDieCutShape option')).map(o => o.value);
            if (opts.length !== 8) return false;
            const prev = stickers[0].dieCutShape;
            try {
                for (const sh of opts) {
                    stickers[0].dieCutShape = sh;
                    const svg = renderStickerSVG(stickers[0], 'sh72-', { includeBackdrop: true, includeArt: true });
                    if (new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror')) return false;
                }
            } finally {
                stickers[0].dieCutShape = prev;
            }
            return true;
        }""")
        assert ok_shapes

        # 2. Verify all pocket frame styles, overlays, ground washes & Ofuda combinations render valid SVG
        ok_card = p.evaluate("""() => {
            const pfs = Array.from(document.querySelectorAll('#cPocketFrameStyle option')).map(o => o.value);
            const ovs = Array.from(document.querySelectorAll('#cOverlay option')).map(o => o.value);
            const grs = Array.from(document.querySelectorAll('#cGroundStyle option')).map(o => o.value);
            const ofStocks = Array.from(document.querySelectorAll('#cOfudaStock option')).map(o => o.value);
            const ofBorders = Array.from(document.querySelectorAll('#cOfudaBorder option')).map(o => o.value);
            if (pfs.length !== 9 || ovs.length !== 9 || grs.length !== 8 || ofStocks.length !== 7 || ofBorders.length !== 7) return false;
            for (const pf of pfs) {
                card.pocketFrameStyle = pf;
                const svg = renderCardFrontSVG('pf72-', { includeBleed: true });
                if (new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror')) return false;
            }
            for (const ov of ovs) {
                card.overlay = ov;
                const svg = renderCardFrontSVG('ov72-', { includeBleed: true });
                if (new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror')) return false;
            }
            for (const gr of grs) {
                card.groundStyle = gr;
                const svg = renderCardBackSVG('gr72-', { includeBleed: true });
                if (new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror')) return false;
            }
            for (const st of ofStocks) {
                for (const bd of ofBorders) {
                    card.ofudaStock = st;
                    card.ofudaBorder = bd;
                    card.ofudaText = '妖怪封印';
                    card.ofudaStamp = '箔';
                    const svg = renderOfudaStripSVG('of72-', { includeBleed: true });
                    if (new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror')) return false;
                }
            }
            return true;
        }""")
        assert ok_card

        # 3. Verify per-seal ura-seal override renders independently of shared card
        ok_ura = p.evaluate("""() => {
            card.backLore = 'SHARED CARD LORE';
            stickers[0].uraLore = 'UNIQUE PLATE 01 LORE';
            stickers[0].uraRumor = 'SECRET CHASE RUMOR';
            const svg = renderStickerBackSVG(stickers[0], 'ura72-', {});
            return svg.includes('UNIQUE PLATE 01 LORE') && svg.includes('SECRET CHASE RUMOR') && !svg.includes('SHARED CARD LORE');
        }""")
        assert ok_ura

        assert not errors, errors
        print(entry, 'cleanup472 passed', flush=True)
        p.close()
    b.close()
