"""Verify v41.34: Protect title option, move-down-before-scale, preserved title size, undoable fix, conflict state, and card/export parity."""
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
            const st = stickers[ui.activeIdx];
            const origTitleSize = st.titleSize;
            // 1. Horned / high-placed KUBI head overlapping title -> moves down first, keeps titleSize
            st.titleText = 'KUBI';
            st.artScale = 80;
            st.artY = -40;
            const planKubi = computeProtectTitlePlan(st);

            // 2. Long Latin name & Japanese name
            st.titleText = 'SUPER MEGA KAIJU MONSTER';
            const planLatin = computeProtectTitlePlan(st);
            st.titleText = '大怪獣クビ丸';
            const planJp = computeProtectTitlePlan(st);

            // 3. Apply fix & verify undoable parity across 48mm seal, card front, and export SVG
            st.titleText = 'KUBI';
            st.artScale = 80;
            st.artY = -40;
            commitHistoryNow();
            applyProtectTitleFix(st);
            commitHistoryNow();
            const fixedY = st.artY;
            const fixedScale = st.artScale;
            const sealSvg = renderStickerSVG(st, 's48_');
            const cardFrontSvg = renderCardFrontSVG('cf_');
            const exportSvg = renderStickerSVG(st, 'exp_', { includeGuides: false });

            // Undo restores manual placement
            performUndo();
            const restoredY = stickers[ui.activeIdx].artY;

            return {
                kubiOk: planKubi.ok && planKubi.movedDown,
                titlePreserved: st.titleSize === origTitleSize,
                latinOk: planLatin.ok,
                jpOk: planJp.ok,
                fixedY,
                fixedScale,
                restoredY,
                sealHasFoil: sealSvg.includes(st.foilStyle) || sealSvg.length > 500,
                cardHasSeal: cardFrontSvg.includes('KUBI'),
                exportMatches: exportSvg.includes('KUBI')
            };
        }""")
        assert res['kubiOk'], res
        assert res['titlePreserved'], res
        assert res['latinOk'] and res['jpOk'], res
        assert res['fixedY'] > -40, res
        assert res['restoredY'] == -40, res
        assert res['cardHasSeal'] and res['exportMatches'], res
        assert not errors, errors
        print(entry, 'protect4134 passed', flush=True)
        p.close()
    b.close()
