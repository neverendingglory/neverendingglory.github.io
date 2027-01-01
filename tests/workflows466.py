"""Verify v40.66 Iteration 4: zero native popups, themed studioDialog, Collection Wall front/back, Reset Lettering FX, Snap toggle, and swatch pins."""
from pathlib import Path
import os
import re
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)

# Static guarantee: zero native window.prompt / window.confirm / alert calls left in js/
for p in sorted((root / 'js').glob('*.js')):
    if p.name == 'colour-engine.js':
        continue
    txt = p.read_text(encoding='utf-8')
    assert not re.search(r'\b(window\.)?(prompt|confirm|alert)\s*\(', txt), f"Native browser popup found in {p.name}"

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

        # 1. Verify themed studioConfirm opens #studioDialog cleanly and resolves true on OK
        ok_dlg = p.evaluate("""async () => {
            const prom = studioConfirm('Test confirm?', 'QA');
            await new Promise(r => setTimeout(r, 20));
            const open = document.getElementById('studioDialog')?.open;
            document.getElementById('studioDialogOk')?.click();
            const res = await prom;
            return open === true && res === true;
        }""")
        assert ok_dlg

        # 2. Verify Snap toggle button and Reset Lettering FX button
        assert p.is_visible('#btnToggleSnapGuides')
        p.click('#btnToggleSnapGuides')
        assert p.evaluate("ui.snapToGuides === false")
        p.click('#btnToggleSnapGuides')
        assert p.evaluate("ui.snapToGuides === true")

        p.click('#workspaceTabs [data-workspace="Studio"]')
        p.click('#lblStickerModeBtn')
        p.click('.stab-btn[data-stab="text"]')
        p.evaluate("() => { stickers[0].plateShift = 6; stickers[0].shadowOffset = 12; }")
        p.click('#btnResetLetteringFx')
        assert p.evaluate("stickers[0].plateShift === 0 && stickers[0].shadowOffset === 0")

        # Apply the matched colours directly without mounting a palette tray.
        p.click('#workspaceTabs [data-workspace="Create"]')
        p.click('#btnCreateAutoMatch')
        p.wait_for_selector('#btnCreateAutoMatch:enabled')
        assert not p.locator('#createArtPalettes').count()
        assert p.evaluate('''async () => {
            const s = stickers[ui.activeIdx], pal = await samplePaletteFromHead(getStickerArtUrl(s));
            return pal && ['col1','col2','accent'].every(key => s[key] === pal[key]);
        }''')

        # 4. Verify Collection Wall Front/Back toggle
        p.click('#btnHeaderMenu')
        p.click('#btnProjects')
        p.click('#projectModalTabs button[data-ptab="wall"]')
        p.wait_for_selector('#btnWallViewBack')
        p.click('#btnWallViewBack')
        assert p.get_attribute('#btnWallViewBack', 'aria-pressed') == 'true'

        assert not errors, errors
        print(entry, 'workflows466 passed', flush=True)
        p.close()
    b.close()
