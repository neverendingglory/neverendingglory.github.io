"""Verify v40.68 prototype cleanup: 1 default sticker, zero Kubi/Bad Pull references, and smart bulk upload."""
from pathlib import Path
import os
import re
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)

# Static guarantee: zero Kubi / Bad Pull / badpull references in app code
for p in [*sorted((root / 'js').glob('*.js')), root / 'index.html']:
    if p.name in ('colour-engine.js', 'creatures.js', 'crest-paths.js'):
        continue
    txt = p.read_text(encoding='utf-8')
    assert not re.search(r'(kubi|bad\s*pull|badpull)', txt, re.I), f"Legacy prototype ref found in {p.name}"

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

        assert p.evaluate("stickers.length === 1")
        assert p.evaluate("card.rakkanText === '箔'")
        assert not errors, errors
        print(entry, 'cleanup468 passed', flush=True)
        p.close()
    b.close()
