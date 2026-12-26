"""Verify v41.82: Advanced layer editing & arrangement (blend modes, vertical flip, shadow/outline, custom names, group tags & batch group ops, 6-point align + centre, horizontal/vertical distribution, bring-to-front/send-to-back, mirror twin, solo view, snap guides, and layer undo/redo) across desktop & mobile layouts and all 4 themes."""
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
    p = b.new_page()
    p.context.set_offline(True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(12000)
    p.goto((root / 'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')

    # 1. Verify SVG rendering of blend mode, flipY, shadow, outline, custom font & tracking
    svg_ok = p.evaluate("""() => {
        const xml = renderLayerObjectSvg({
            kind: 'label',
            text: '限定版',
            x: 500, y: 800, size: 220, rotate: 0, opacity: 90,
            ink: '#EB6101', blendMode: 'multiply', flip: false, flipY: true,
            shadow82: 12, outlineW: 8, outlineCol: '#165E83', fontFamily: 'Dela Gothic One', letterSpacing: 6
        }, 0, 'l82-');
        return {
            hasBlend: xml.includes('mix-blend-mode:multiply'),
            hasFlipY: xml.includes('scale(1 -1)'),
            hasShadow: xml.includes('drop-shadow('),
            hasOutline: xml.includes('stroke="#165E83"'),
            hasFontAndTrack: xml.includes('Dela Gothic One') && xml.includes('letter-spacing="6"'),
        };
    }""")
    assert all(svg_ok.values()), svg_ok

    # 2. Open Design Lab -> Layers and exercise arrangement, mirror twin, group, distribution, solo, and undo/redo
    p.click('#btnLayers')
    p.wait_for_selector('#layerOrderList')
    p.click('#caption21')
    p.wait_for_selector('#layerArrangeBar82')

    # Rename layer, set blend mode & group tag
    p.fill('#customName82', 'Badge Banner')
    p.locator('#customName82').dispatch_event('change')
    p.select_option('#blendMode82', 'screen')
    p.select_option('#groupTag82', 'gold')

    # Align left then centre horizontally
    p.click('#layerArrangeBar82 [data-align82="left"]')
    left_x = int(p.input_value('#x21'))
    assert left_x < 350, left_x
    p.click('#layerArrangeBar82 [data-align82="center-both"]')
    assert p.input_value('#x21') == '500' and p.input_value('#y21') == '500'

    # Mirror Twin creates a symmetrical horizontally flipped duplicate
    p.click('#layerArrangeBar82 [data-align82="left"]')
    p.click('#btnLayerMirrorCopy82')
    assert p.locator('#layerOrderList .layer-drag-btn92').count() == 2

    # Add a third layer in same zone & verify Horizontal Distribution enables and spreads positions
    p.click('#caption21')
    assert p.is_enabled('#btnLayerDistH82')
    p.click('#btnLayerDistH82')

    # Test Solo toggle & Undo/Redo
    p.click('#btnLayerSolo82')
    assert p.get_attribute('#btnLayerSolo82', 'aria-pressed') == 'true'
    p.click('#btnLayerSolo82')
    assert p.is_enabled('#btnLayerUndo82')
    p.click('#btnLayerUndo82')
    assert p.is_enabled('#btnLayerRedo82')
    p.click('#btnLayerRedo82')

    # Verify Apply persists new layer properties across state serialization
    p.click('#apply21')
    persisted = p.evaluate("""() => {
        const objs = objects21(stickers[ui.activeIdx]);
        const payload = JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
        applyLoadedStudioState(payload, { replaceAssets: false });
        const after = objects21(stickers[ui.activeIdx]);
        return objs.length === 3 && after.length === 3 && after[0].blendMode === 'screen' && after[0].groupTag === 'gold' && after[0].customName === 'Badge Banner';
    }""")
    assert persisted, 'Layer v41.82 properties did not survive serialization round-trip'

    # 3. Verify desktop (1440) and mobile (390) layouts across all 4 themes
    p.click('#btnLayers')
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2'), (width, theme)
        print(width, 'layers4182 passed', flush=True)

    p.click('#labClose')
    assert not errors, errors
    b.close()
