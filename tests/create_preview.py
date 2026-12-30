"""Create preview order, device defaults, temporary reverse and session memory."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width, height, initial, chosen in [(390, 844, 'sticker', 'kit'), (1440, 900, 'kit', 'sticker')]:
        mobile = width < 1024
        p = browser.new_page(viewport=dict(width=width, height=height), has_touch=mobile,
                             is_mobile=mobile, reduced_motion='reduce', offline=True)
        p.set_default_timeout(6000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))

        def check(mode):
            p.wait_for_selector(f'#previewMount[data-view="{mode}"] svg')
            buttons = p.locator('#headerViewModes .mode-btn:visible')
            assert buttons.evaluate_all('bs=>bs.map(b=>b.dataset.mode)') == ['sticker','sticker-back','kit']
            assert buttons.evaluate_all('bs=>bs.every((b,i)=>!i || b.getBoundingClientRect().left>=bs[i-1].getBoundingClientRect().right)')
            assert p.get_attribute(f'#headerViewModes [data-mode="{mode}"]', 'aria-pressed') == 'true'

        p.goto((root / 'index.html').as_uri(), timeout=30000)
        check(initial)
        p.click(f'#headerViewModes [data-mode="{chosen}"]')
        p.click('#createStepNav button:nth-child(2)')
        check(chosen)
        p.click('#createStepNav button:nth-child(3)')
        check('sticker-back')
        p.click('#createStepNav button:nth-child(4)')
        check(chosen)
        p.click('[data-workspace="Studio"]')
        p.click('[data-workspace="Create"]')
        check(chosen)
        p.reload(timeout=30000)
        check(chosen)
        p.click('#btnModeStickerBack')
        p.reload(timeout=30000)
        check('sticker-back')
        assert not errors, errors
        print(width, 'passed', flush=True)
        p.close()
    browser.close()
