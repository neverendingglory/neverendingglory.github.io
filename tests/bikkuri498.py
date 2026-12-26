"""Verify v40.98: 6 classic Bikkuriman foil stocks, Pack Reveal promo loop (view 4), auto-contrast dark title outline, and half-width katakana normalization."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)
assert (root / 'VERSION').read_text(encoding='utf-8').strip()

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

        # 1. All 6 new foil stocks exist in FOIL_STOCK_NAMES & sHoloStyle and render valid SVG
        ok_foils = p.evaluate("""() => {
            const keys = ['fan38', 'faninv38', 'blackprism38', 'angel38', 'emboss38', 'omamori38'];
            return keys.every((k) => {
                if (!Object.hasOwn(FOIL_STOCK_NAMES, k)) return false;
                if (!document.querySelector('#sHoloStyle option[value="' + k + '"]')) return false;
                const svg = renderStickerSVG({ ...stickers[0], backdrop: 'holo', holoStyle: k }, 'f98_' + k + '_');
                const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
                return !doc.querySelector('parsererror') && svg.includes('data-stock38="' + k + '"');
            });
        }""")
        assert ok_foils

        # 2. Pack Reveal promo view (value="4") exists & renders cleanly across key animation phases
        ok_reveal = p.evaluate("""async () => {
            if (!document.querySelector('#selPromoView option[value="4"]')) return false;
            const layers = await renderLightTableLayers(0, 256, false, stickers[0], false);
            const c = createCanvas(256);
            for (const ph of [0.05, 0.25, 0.5, 0.72, 0.95]) {
                drawLitProofCanvas(c, layers, ph, { view: 4, tilt: true });
            }
            return true;
        }""")
        assert ok_reveal

        # 3. Auto-contrast title outline flips dark outline to #fffdf5 on black solid title
        ok_contrast = p.evaluate("""() => {
            const st = { ...stickers[0], titleFill: 'solid', col1: '#0a0a0c', gold: '#111114', shadow: '#050506' };
            const svg = renderStickerSVG(st, 'ac98-');
            return svg.includes('stroke="#fffdf5"');
        }""")
        assert ok_contrast

        # 4. Half-width katakana normalization converts voiced/semi-voiced & punctuation cleanly
        ok_kana = p.evaluate("""() => {
            return normalizeHalfwidthKana98('ｶﾞｷﾝﾁｮｰﾊﾟﾋﾟﾌﾟﾍﾟﾎﾟ') === 'ガキンチョーパピプペポ' &&
                normalizeHalfwidthKana98('KUBI') === 'KUBI';
        }""")
        assert ok_kana

        assert not errors, errors
        print(entry, 'bikkuri498 passed', flush=True)
        p.close()
    b.close()
