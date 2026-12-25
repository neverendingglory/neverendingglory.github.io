"""Verify v40.61 Batch 17: Social drop SVG templates, Social Launch Kit button, and style-only share links."""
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
        p.goto((root / entry).as_uri())

        # 1. All 3 social drop formats render valid SVG XML
        ok_svgs = p.evaluate("""() => {
            return ['ig-square', 'ig-portrait', 'exhibition'].every((fmt) => {
                const svg = renderSocialDropSvg(stickers[0], card, fmt);
                const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
                return !doc.querySelector('parsererror') && svg.includes('<svg');
            });
        }""")
        assert ok_svgs

        # 2. Style-only share URL encodes compact base64 hash without images
        share_url = p.evaluate("window.buildStyleShareUrl()")
        assert '#style=' in share_url and len(share_url) < 1200, len(share_url)

        # 3. Production workspace shows Launch & Sharing controls
        p.click('#workspaceTabs [data-workspace="Production"]')
        assert p.is_visible('#btnProdSocialKit')
        assert p.is_visible('#btnProdStyleLink')

        assert not errors, errors
        print(entry, 'promo461 passed', flush=True)
        p.close()
    b.close()
