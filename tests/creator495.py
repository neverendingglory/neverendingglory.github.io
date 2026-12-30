"""Verify v40.95: Character Creator two-tier visual picker, chibi full-body & props, per-part Hue/Sat shifting, D-pad, In-Seal Preview, and 7-Color Rainbow title fill."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)
assert (root / 'VERSION').read_text(encoding='utf-8').strip()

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

        # 1. Every new Body, PropLeft, PropRight and per-part Hue/Sat shift renders valid SVG XML
        ok_svg = p.evaluate("""() => {
            const parts = Object.keys(MONSTER_PARTS);
            const m = { colours: ['#d93829', '#1e1624', '#fff1cc', '#f5b82e'] };
            parts.forEach((k) => { m[k] = { n: 0, x: 0, y: 0, scale: 100, rot: 0, hue: 0, sat: 0 }; });
            for (let b = 0; b < MONSTER_PARTS.Body.length; b++) {
                m.Body.n = b;
                m.PropLeft.n = b % MONSTER_PARTS.PropLeft.length;
                m.PropRight.n = b % MONSTER_PARTS.PropRight.length;
                m.PropLeft.hue = 90;
                m.PropRight.sat = -30;
                const svg = buildMonsterSvg(m);
                const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
                if (doc.querySelector('parsererror')) return false;
            }
            return shiftHexHsl95('#ff0000', 120, 0).toLowerCase() === '#00ff00';
        }""")
        assert ok_svg

        # 2. Open Builder through Browse creatures -> verify starter label & visual thumbnails
        p.click('#createStepNav button:nth-child(2)')
        assert 'browse creatures' in p.inner_text('#btnChooseStarter').lower()
        p.click('#btnChooseStarter')
        p.click('[data-room84=builder]')
        p.wait_for_selector('#ccThumbGrid95 .cc95-thumb-btn')
        assert p.locator('#ccThumbGrid95 .cc95-thumb-btn svg').count() >= 5

        p.click('#btnCcChibiToggle95')
        assert p.get_attribute('#btnCcChibiToggle95', 'aria-pressed') == 'true'

        p.click('#ccModeBar95 button[data-cc-mode="move"]')
        p.click('#ccDpadUp95')
        assert p.evaluate("Number(document.getElementById('p20y').value) === -12")

        p.click('#ccModeBar95 button[data-cc-mode="color"]')
        p.locator('#ccPartHue95').fill('60')
        p.locator('#ccPartHue95').dispatch_event('input')
        assert p.inner_text('#vCcHue95').strip() == '60°'

        p.check('#chkCcSealPreview95')
        assert p.locator('#labPreviewBox svg').count() >= 1
        p.click('#useMonster20')

        # 3. Verify 7-Color Prism Rainbow title fill renders cleanly
        ok_rainbow = p.evaluate("""() => {
            stickers[0].titleFill = 'rainbow';
            const svg = renderStickerSVG(stickers[0], 'rb95-', {});
            const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
            return !doc.querySelector('parsererror') && svg.includes('#9013fe');
        }""")
        assert ok_rainbow

        assert not errors, errors
        print(entry, 'creator495 passed', flush=True)
        p.close()
    b.close()
