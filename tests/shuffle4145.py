"""Verify v41.45: Context-sensitive shuffle per visible product, preserved dimensions/manufacturing settings, persistent locks, variation mixing, and before/after preview."""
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
            const s = stickers[ui.activeIdx];
            // Record manufacturing / physical settings
            card.hcSize = '100x80';
            card.hcHoleType = 'euro';
            card.hcStapleCount = 2;
            card.ofudaSize = '30x110';
            card.ofudaFoldPos = 25;
            ui.stickerBackSlit = true;
            const origScale = s.artScale;
            const origShape = s.dieCutShape;

            // Context shuffle on header-card should not touch sticker or header dimensions
            const rHeader = pressContextShuffle('header-card', s);
            const rOfuda = pressContextShuffle('ofuda', s);
            const rBack = pressContextShuffle('sticker-back', s);
            const rSticker = pressContextShuffle('sticker', s);

            // Persist locks
            pressLocks.add('Border');
            savePressLocks();
            const reloaded = loadPressLocks();
            pressLocks.delete('Border');
            savePressLocks();

            return {
                headerOnlyCard: Object.keys(rHeader.plateStyle).length === 0 && !('hcSize' in rHeader.cardStyle) && !('hcHoleType' in rHeader.cardStyle) && !('hcStapleCount' in rHeader.cardStyle),
                ofudaPreservesDims: Object.keys(rOfuda.plateStyle).length === 0 && !('ofudaSize' in rOfuda.cardStyle) && !('ofudaFoldPos' in rOfuda.cardStyle) && ('ofudaLayout' in rOfuda.cardStyle),
                backPreservesSlit: !('stickerBackSlit' in rBack.uiStyle),
                stickerOnlyPlate: Object.keys(rSticker.cardStyle).length === 0 && !('artScale' in rSticker.plateStyle) && !('dieCutShape' in rSticker.plateStyle),
                lockPersisted: reloaded.has('Border'),
                scaleUnchanged: s.artScale === origScale && s.dieCutShape === origShape
            };
        }""")
        assert all(res.values()), res

        # Click Shuffle Style and verify Before/After pill appears
        p.click('#btnShuffleStyle')
        p.wait_for_selector('#shuffleComparePill #btnShuffleToggleBA')
        p.click('#btnShuffleToggleBA')
        assert p.get_attribute('#btnShuffleToggleBA', 'aria-pressed') == 'true'
        p.click('#btnShuffleRevert')

        assert not errors, errors
        print(entry, 'shuffle4145 passed', flush=True)
        p.close()
    b.close()
