"""Verify v41.79: Product Presentation Mode (hide editing controls, full-screen display, smooth product switching across Large Seal / Card Flip / Coordinated Suite / Header & Ofuda, front-to-back 3D card flip, interactive foil tilt, optional studio branding, presentation PNG export, and previous/next character navigation) across desktop & mobile layouts and all 4 themes."""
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

    # Ensure at least 2 characters exist for prev/next character navigation
    p.evaluate("""() => {
        if (stickers.length < 2) {
            stickers.push(makeSticker({ ...stickers[0], badgeNum: '02', titleText: 'TENGU', jpName29: '天狗' }));
            syncAllControls();
        }
    }""")

    # 1. Open Product Presentation Mode via #btnOpenPresent79
    p.click('#btnOpenPresent79')
    p.wait_for_selector('#presentMode79[open]')
    assert p.is_visible('#presStage79 .pres79-seal-hero svg')

    # 2. Interactive foil tilt on pointer move
    box = p.locator('#presStage79').bounding_box()
    p.mouse.move(box['x'] + box['width'] * 0.72, box['y'] + box['height'] * 0.32)
    tilted = p.evaluate("""() => document.querySelector('#presStage79 .pres79-tilt-target')?.classList.contains('is-tilting79')""")
    assert tilted, 'Expected interactive foil tilt on pointermove'

    # 3. Switch to Card Flip view & flip Front -> Back
    p.click('#presViewTabs79 button[data-pview="card"]')
    p.wait_for_selector('#presStage79 .pres79-card-hero')
    p.click('#btnPresFlip79')
    assert p.evaluate("document.querySelector('#presStage79 .pres79-card-hero')?.classList.contains('is-flipped79')")

    # 4. Switch to Coordinated Suite & Header/Ofuda displays
    p.click('#presViewTabs79 button[data-pview="suite"]')
    assert p.locator('#presStage79 .pres79-suite-item svg').count() == 5
    p.click('#presViewTabs79 button[data-pview="packaging"]')
    assert p.locator('#presStage79 .pres79-pack-item svg').count() == 3

    # 5. Toggle optional studio branding off and back on
    p.click('#chkPresBrand79')
    assert p.is_hidden('#presBrandBar79')
    p.click('#chkPresBrand79')
    assert p.is_visible('#presBrandBar79')

    # 6. Navigate Next & Previous character
    first_title = p.inner_text('#presCharTitle79')
    p.click('#btnPresNext79')
    second_title = p.inner_text('#presCharTitle79')
    assert second_title != first_title, (first_title, second_title)
    p.click('#btnPresPrev79')
    assert p.inner_text('#presCharTitle79') == first_title

    # 7. Export presentation PNG (verify non-empty PNG blob)
    p.click('#presViewTabs79 button[data-pview="seal"]')
    blob_ok = p.evaluate("""async () => {
        const blob = await exportPresentationImage79({ view: 'seal', format: 'square', backdrop: 'sumi', branding: true });
        return blob instanceof Blob && blob.type === 'image/png' && blob.size > 500;
    }""")
    assert blob_ok, 'Presentation PNG export failed'

    # 8. Desktop (1440) & Mobile (390) responsive check across all 4 backdrops
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for bd in ('sumi', 'washi', 'aizome', 'shiro'):
            p.select_option('#selPresBackdrop79', bd)
            assert p.locator('#presentMode79').evaluate('d => d.scrollWidth <= d.clientWidth + 2'), (width, bd)
        print(width, 'present4179 passed', flush=True)

    p.click('#btnPresClose79')
    p.wait_for_selector('#presentMode79', state='detached')
    assert not errors, errors
    b.close()
