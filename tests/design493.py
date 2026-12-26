"""Verify v40.93: single VERSION file, CHANGELOG.md split, MIT LICENSE, and Ofuda tategaki small-kana optical nudge."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)
assert (root / 'VERSION').read_text(encoding='utf-8').strip().startswith('40.9')
assert (root / 'CHANGELOG.md').is_file() and 'Changes in 40.93' in (root / 'CHANGELOG.md').read_text(encoding='utf-8')
assert (root / 'LICENSE').is_file() and 'MIT License' in (root / 'LICENSE').read_text(encoding='utf-8')
assert len((root / 'README.md').read_text(encoding='utf-8')) < 16000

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

        # Verify Ofuda vertical column uses tategakiGlyphTransform (rotates ー and nudges small kana っ)
        ok_tat = p.evaluate("""() => {
            card.ofudaText = 'かっーぱ';
            const svg = renderOfudaStripSVG('t93-', { includeGuides: false });
            const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
            return !doc.querySelector('parsererror') && svg.includes('rotate(90 ') && svg.includes('translate(');
        }""")
        assert ok_tat

        assert not errors, errors
        print(entry, 'design493 passed', flush=True)
        p.close()
    b.close()
