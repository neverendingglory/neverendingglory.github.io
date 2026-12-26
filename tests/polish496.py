"""Verify v40.96: Character Creator Callout SFX & Flip, live hover preview, Export Series CSV, i18n keys, and bundle/pages build."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)
assert (root / 'VERSION').read_text(encoding='utf-8').strip().startswith('40.9')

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

        # 1. Verify all Callout SFX stamps and per-part FlipX produce valid SVG XML
        ok_callout = p.evaluate("""() => {
            const parts = Object.keys(MONSTER_PARTS);
            const m = { colours: ['#d93829', '#1e1624', '#fff1cc', '#f5b82e'] };
            parts.forEach((k) => { m[k] = { n: 0, x: 0, y: 0, scale: 100, rot: 0, hue: 0, sat: 0, flipX: false }; });
            for (let c = 0; c < MONSTER_PARTS.Callout.length; c++) {
                m.Callout.n = c;
                m.Callout.flipX = (c % 2 === 1);
                const svg = buildMonsterSvg(m);
                const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
                if (doc.querySelector('parsererror')) return false;
            }
            return true;
        }""")
        assert ok_callout

        # 2. Verify Character Creator Callout tab & Flip button work
        p.click('#workspaceTabs [data-workspace="Design Lab"]')
        p.click('#pressLab nav button[data-panel="Builder"]')
        p.click('#ccGroupBar95 button[data-cc-group="gear"]')
        p.click('#ccCatBar95 button[data-cc-cat="Callout"]')
        p.click('#ccThumbGrid95 button[data-cc-part-opt="1"]')
        p.click('#ccModeBar95 button[data-cc-mode="move"]')
        p.click('#ccFlipPart95')
        assert p.get_attribute('#ccFlipPart95', 'aria-pressed') == 'true'
        p.click('#labClose')

        # 3. Verify Export Series CSV populates textarea cleanly
        p.click('#btnSeriesMenu')
        p.click('#btnBatchImport')
        p.wait_for_selector('#btnBatchExport')
        p.click('#btnBatchExport')
        assert 'KUBI' in p.input_value('#txtBatchCsv')
        p.click('#btnCloseBatchModal')

        assert not errors, errors
        print(entry, 'polish496 passed', flush=True)
        p.close()
    b.close()
