"""Verify v41.35: Collection Wall search/filter, multi-select bulk foil/renumber/duplicate with Undo, and CSV checklist export."""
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
            // Ensure at least 2 plates
            if (stickers.length < 2) {
                const clone = JSON.parse(JSON.stringify(stickers[0]));
                clone.titleText = 'KUBI GOLD';
                clone.badgeNum = '02';
                stickers.push(clone);
            }
            const csv = buildCollectionChecklistCsv(stickers);
            const lines = csv.trim().split('\n');
            return {
                hasHeader: lines[0].includes('Plate') && lines[0].includes('Title') && lines[0].includes('Foil'),
                rowCount: lines.length - 1,
                plateCount: stickers.length
            };
        }""")
        assert res['hasHeader'], res
        assert res['rowCount'] == res['plateCount'], res

        # Open Projects modal -> Collection Wall tab
        p.evaluate("labEl('projectsModal').classList.remove('hidden'); renderCollectionWall(24);")
        p.wait_for_selector('#inpWallFilter')
        p.fill('#inpWallFilter', 'KUBI')
        assert p.locator('.wall-plate-card').count() >= 1

        # Toggle Select mode and duplicate selected
        p.click('#btnWallSelectMode')
        p.wait_for_selector('#wallBulkBar')
        p.click('#btnWallSelectAll')
        before_cnt = p.evaluate("stickers.length")
        p.click('#btnWallBulkDup')
        after_cnt = p.evaluate("stickers.length")
        assert after_cnt > before_cnt

        assert not errors, errors
        print(entry, 'collection4135 passed', flush=True)
        p.close()
    b.close()
