"""Verify v40.79: Layered Ofuda PSD export, context-aware right-click menus for Ofuda/Seal Back/Header, and 5-column Batch CSV importer."""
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
    for entry in ['index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(15000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(test_url(root / entry))
        p.wait_for_selector('#previewMount svg')

        # 1. Verify Layered Ofuda PSD generates valid '8BPS' PSD header
        ok_psd = p.evaluate("""async () => {
            const blob = await makeOfudaPsdBlob(150, false);
            if (!blob) return false;
            const sig = new TextDecoder().decode((await blob.arrayBuffer()).slice(0, 4));
            return sig === '8BPS' && blob.size > 2000;
        }""")
        assert ok_psd

        # 2. Verify right-click context menu in Ofuda mode shows Ofuda actions
        p.click('#btnModeOfuda')
        p.click('#ofudaDoneBtn')
        p.wait_for_selector('#previewMount .specimen-mount')
        p.locator('#previewMount .specimen-mount').click(button='right')
        menu_txt = p.inner_text('#stageContextMenu')
        assert 'Cycle Ofuda layout' in menu_txt and 'Export Ofuda Layered PSD' in menu_txt
        p.keyboard.press('Escape')

        # 3. Verify 5-column Batch Importer sample loads Japanese names & per-seal uraLore
        p.click('#workspaceTabs [data-workspace="Studio"]')
        p.click('#btnSeriesMenu')
        p.click('#btnBatchImport')
        p.wait_for_selector('#batchImportModal:not(.hidden)')
        p.click('#btnBatchSample')
        p.check('#chkBatchReplace')
        p.click('#btnRunBatchImport')
        ok_batch = p.evaluate("""() => {
            return stickers.length === 5 &&
                stickers[1].titleText === 'TENGU' &&
                stickers[1].jpName29 === '天狗' &&
                stickers[1].uraLore.includes('tokin');
        }""")
        assert ok_batch

        assert not errors, errors
        print(entry, 'polish479 passed', flush=True)
        p.close()
    b.close()
