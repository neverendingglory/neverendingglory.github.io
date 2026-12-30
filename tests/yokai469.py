"""Verify v40.69: Traditional Yōkai builder SVG rendering, archetype presets, and Seal UI terminology."""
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

        # 1. Verify Seal terminology in top mode bar and Create workspace
        assert '48×48 Seal' in p.inner_text('#lblStickerModeBtn')
        assert 'Seal back' in p.inner_text('#btnModeStickerBack')
        assert 'Make a seal' in p.inner_text('#createSidebarPane')

        # 2. Verify all 7 traditional Yōkai starter archetypes produce valid SVG XML
        ok_archetypes = p.evaluate("""() => {
            const heads = buildStarterHeads();
            if (heads.length !== 7) return false;
            return heads.every((h) => {
                const doc = new DOMParser().parseFromString(h.xml, 'image/svg+xml');
                return !doc.querySelector('parsererror') && h.xml.includes('<svg');
            });
        }""")
        assert ok_archetypes

        # 3. Verify Yōkai builder archetype chip switches parts cleanly
        p.click('#workspaceTabs [data-workspace="Design Lab"]')
        p.click('#pressLab nav button[data-panel="Builder"]')
        p.click('.starters67')
        p.wait_for_selector('#yokaiArchetypeRow')
        p.click('.yokai-archetype-chip[data-archetype="2"]')
        assert p.input_value('#pieceHead') == 'Kitsune Fox'

        assert not errors, errors
        print(entry, 'yokai469 passed', flush=True)
        p.close()
    b.close()
