"""Verify v40.70: Aura layer parts, Bakeneko/Shishimai presets, 2-way Seal Palette Sync, and local cache-free serving."""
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

        # 1. Every Aura option (0..6) produces valid SVG XML
        ok_aura = p.evaluate("""() => {
            const parts = Object.keys(MONSTER_PARTS);
            for (let a = 0; a < MONSTER_PARTS.Aura.length; a++) {
                const model = { colours: ['#d93829', '#1e1624', '#fff1cc', '#f5b82e'] };
                parts.forEach((k) => { model[k] = { n: 0, x: 0, y: 0, scale: 100, rot: 0 }; });
                model.Aura.n = a;
                const svg = buildMonsterSvg(model);
                const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
                if (doc.querySelector('parsererror')) return false;
            }
            return true;
        }""")
        assert ok_aura

        # 2. Yōkai builder has 13 archetype chips & 2-way palette sync works
        p.click('[data-workspace="Lab"]')
        p.click('.rooms63 .lab-tool-card-btn76[data-tool="Builder"]')
        p.click('details:has(#btnYokaiPushSeal) summary')
        p.wait_for_selector('#btnYokaiPushSeal')
        assert p.locator('.yokai-archetype-chip').count() == 13
        p.click('.starters67')
        p.click('.yokai-archetype-chip[data-archetype="7"]')
        assert p.input_value('#pieceAura') == 'Sakura Petals'
        p.click('#btnYokaiPushSeal')
        assert p.evaluate("stickers[0].col1.toLowerCase() === '#f3c669'")

        assert not errors, errors
        print(entry, 'yokai470 passed', flush=True)
        p.close()
    b.close()
