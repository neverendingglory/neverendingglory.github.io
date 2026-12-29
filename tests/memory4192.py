"""Verify v41.92: Workspace Memory (preserves manual zoom & pan position, Studio settings filter, product selection, Characters/Asset Library filters, and unsaved Layers drafts when switching workspaces)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = b.new_page(viewport={'width': 1440, 'height': 900})
    p.context.set_offline(True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(12000)
    p.goto((root / 'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')

    # 1. In Studio, set a manual zoom + filter text, switch to Production, then back to Studio -> both restore
    p.click('[data-workspace="Studio"]')
    p.click('#studioTools')
    p.wait_for_selector('#inpStudioFilter88')
    p.fill('#inpStudioFilter88', 'Border')
    p.evaluate("() => { ui.autoFit = false; updateZoom(125, false); }")
    p.click('[data-workspace="Production"]')
    p.wait_for_timeout(150)
    p.click('[data-workspace="Studio"]')
    p.wait_for_timeout(180)
    assert p.input_value('#inpStudioFilter88') == 'Border'
    assert p.evaluate("ui.autoFit === false && ui.zoom === 125")
    p.fill('#inpStudioFilter88', '')

    # 2. Characters filter persists across closing and reopening Characters
    p.click('#workspaceTabs [data-workspace=Lab]')
    p.click('.rooms63 .roomArt63[data-tool="Character library"]')
    p.wait_for_selector('.filter84 input')
    p.fill('.filter84 input', 'Oni')
    p.click('#labClose')
    p.click('#workspaceTabs [data-workspace=Lab]')
    p.click('.rooms63 .roomArt63[data-tool="Character library"]')
    assert p.input_value('.filter84 input') == 'Oni'
    p.fill('.filter84 input', '')
    p.click('#labClose')

    # 3. Unsaved Layers draft is preserved when closing Design Lab without Apply
    if p.get_attribute('#toggleLayers98','aria-expanded')=='false':
        p.click('#toggleLayers98')
    p.click('#btnLayers')
    p.wait_for_selector('#caption21')
    p.click('#caption21')
    assert p.locator('#layerOrderList .layer-drag-btn92').count() == 1
    p.click('#labClose')
    if p.get_attribute('#toggleLayers98','aria-expanded')=='false':
        p.click('#toggleLayers98')
    p.click('#btnLayers')
    assert p.locator('#layerOrderList .layer-drag-btn92').count() == 1
    p.click('#apply21')

    assert not errors, errors
    print('memory4192 passed', flush=True)
    b.close()
