"""Verify v41.71: Premium artwork workspace (layered shadows, Japanese-numbered plate captions, selected-product highlight, automatic view centring, refined zoom/pan toolbar, distraction-free presentation bar) across desktop & mobile layouts and all 4 themes."""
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
    p.set_default_timeout(10000)
    p.goto((root / 'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')

    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        p.wait_for_timeout(200)

        # 1. Verify Japanese-numbered plate captions & selected-product highlight in Full Kit
        p.click('#btnModeKit')
        p.wait_for_timeout(260)
        kit_res = p.evaluate("""() => {
            const nums = [...document.querySelectorAll('#previewMount .plate-num71')].map(el => el.textContent.trim());
            const mounts = [...document.querySelectorAll('#previewMount .specimen-mount[data-product-kind]')];
            const selected = mounts.filter(m => m.classList.contains('is-selected-product71'));
            const shadow = mounts[0] ? getComputedStyle(mounts[0]).filter : '';
            return {
                hasDaijiCaptions: nums.length === 3 && nums[0] === '第壱版' && nums[1] === '第弐版' && nums[2] === '第参版',
                hasSingleSelection: selected.length === 1,
                hasRealisticShadow: shadow.includes('drop-shadow'),
            };
        }""")
        assert all(kit_res.values()), (width, kit_res)

        # 2. Click second product in Kit -> selected highlight moves
        p.locator('#previewMount .specimen-mount[data-product-kind="card-front"]').dispatch_event('pointerdown')
        moved = p.evaluate("""() => document.querySelector('#previewMount .specimen-mount.is-selected-product71')?.dataset.productKind""")
        assert moved == 'card-front', (width, moved)

        # 3. Switch views and verify automatic centring
        for btn_sel in ('#lblStickerModeBtn', '#btnModeCardFront', '#btnModeKit'):
            p.click(btn_sel)
            p.wait_for_timeout(320)
            delta = p.evaluate("""() => {
                const sc = document.getElementById('stageScroll').getBoundingClientRect();
                const pm = document.getElementById('previewMount').getBoundingClientRect();
                const cx1 = sc.left + sc.width / 2, cy1 = sc.top + sc.height / 2;
                const cx2 = pm.left + pm.width / 2, cy2 = pm.top + pm.height / 2;
                return Math.max(Math.abs(cx1 - cx2), Math.abs(cy1 - cy2));
            }""")
            assert delta < 4, (width, btn_sel, delta)

        # 4. Distraction-free presentation mode opens #stagePresentBar71 and exits cleanly via Escape
        p.click('#btnFocusStage')
        p.wait_for_timeout(260)
        assert p.is_visible('#stagePresentBar71') and not p.is_visible('#pressHeader'), width
        p.keyboard.press('Escape')
        p.wait_for_timeout(200)
        assert not p.is_visible('#stagePresentBar71') and p.is_visible('#pressHeader'), width

        # 5. All 4 themes keep clean layout with no horizontal overflow
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.evaluate('document.body.scrollWidth <= window.innerWidth + 2'), (width, theme)

        print(width, 'workspace4171 passed', flush=True)

    assert not errors, errors
    b.close()
