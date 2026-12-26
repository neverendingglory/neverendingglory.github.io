"""Verify v40.40 Japanese uragaki sticker back: 4 liner stocks, peel-slit preview vs export, and Showa zukan ledger."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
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
        from browser_fixture import test_url
        p.goto(test_url(root / entry))

        p.click('#lblStickerModeBtn');p.click('#btnModeStickerBack')
        p.wait_for_selector('#stickerBackBar:not(.hidden)')
        svg_txt = p.evaluate("document.querySelector('#previewMount svg')?.outerHTML || ''")
        assert '裏書' in svg_txt and 'URA-SEAL' in svg_txt and '怪獣界のウワサ' in svg_txt
        assert 'peel-slit' in svg_txt

        # Switch through all 4 liner stocks
        for stock, expected_bg in [('showa', '#f6eb9c'), ('sky', '#dfecf2'), ('kraft', '#d7c29e'), ('washi', '#f5eee0')]:
            p.click(f'.ura-stock-pill[data-ura-stock="{stock}"]')
            assert p.evaluate(f"ui.stickerBackStock === '{stock}'")
            assert expected_bg in p.evaluate("document.querySelector('#previewMount svg').outerHTML")

        # Toggle peel slit off on desk
        p.click('#btnTogglePeelSlit')
        assert 'peel-slit' not in p.evaluate("document.querySelector('#previewMount svg').outerHTML")
        p.click('#btnTogglePeelSlit')
        assert 'peel-slit' in p.evaluate("document.querySelector('#previewMount svg').outerHTML")

        # Export SVG must exclude peel slit and parse cleanly as XML
        exp_ok = p.evaluate("""async () => {
            const svg = await makeStickerBackSvg(0, 'testura-', { includeBleed: false });
            const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
            return !doc.querySelector('parsererror') && !svg.includes('peel-slit') && svg.includes('URA-SEAL');
        }""")
        assert exp_ok

        # Stats mode renders Showa zukan ledger
        p.evaluate("() => { card.backInfoMode = 'stats'; renderStageNow(); }")
        assert '標本諸元' in p.evaluate("document.querySelector('#previewMount svg').textContent")

        assert not errors, errors
        print(entry, 'uraseal440 passed', flush=True)
        p.close()
    b.close()
