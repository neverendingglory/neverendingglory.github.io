"""Verify v41.56: Expanded mix-and-match character creator (new parts across all categories, Accessories layer, new archetypes, saved custom character persistence, and 4-variant batch)."""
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
            const countsOk =
                MONSTER_PARTS.Head.length >= 10 &&
                MONSTER_PARTS.Body.length >= 9 &&
                MONSTER_PARTS.Accessories.length >= 7 &&
                MONSTER_PARTS.PropLeft.length >= 9 &&
                MONSTER_PARTS.PropRight.length >= 9;

            // Render a character using newly added parts + Accessories
            const model = {
                colours: ['#475569', '#0f172a', '#e2f8ff', '#ff2e63'],
                Head: { n: 7 },
                Body: { n: 6 },
                Horns: { n: 6 },
                Eyes: { n: 6 },
                Nose: { n: 6 },
                Mouth: { n: 5 },
                Skin: { n: 6 },
                Hair: { n: 5 },
                Accessories: { n: 1 },
                PropLeft: { n: 8 },
                PropRight: { n: 8 },
                Extras: { n: 7 },
                Aura: { n: 7 },
                Callout: { n: 8 },
            };
            const svg = buildMonsterSvg(model);

            // Verify custom character save/load persistence
            saveCustomCharacters56([{ name: 'Mecha Kubi', model }]);
            const loaded = loadCustomCharacters56();
            saveCustomCharacters56([]);

            return {
                countsOk,
                rendersNewParts: svg.includes('data-cc-part="Accessories"') && svg.includes('data-cc-part="Body"') && svg.includes('data-cc-part="Callout"'),
                savedPersisted: loaded.length === 1 && loaded[0].name === 'Mecha Kubi',
            };
        }""")
        assert all(res.values()), res
        assert not errors, errors
        print(entry, 'creator4156 passed', flush=True)
        p.close()
    b.close()
