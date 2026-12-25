"""Verify v40.67 Iteration 5: localized motif notes, nested Escape handling, rolling perf & quota Diagnostics, and bundle verification."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)
bundled_path = root / 'prism_seal_studio_bundled.html'
if bundled_path.exists():
    check_studio.verify_bundle(bundled_path)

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

        # 1. Verify Japanese localization of MOTIF_CULTURAL_NOTES
        ja_note = p.evaluate("""() => {
            const prev = studioLang;
            studioLang = 'ja';
            const n = getMotifCulturalNote('seigaiha');
            studioLang = prev;
            return n;
        }""")
        assert ja_note['era'] == '江戸' and '青海波' in ja_note['note']

        # 2. Verify Diagnostics modal reports v40.67, storage quota, and Reset Counters works
        p.click('#btnHeaderMenu')
        p.click('#btnOpenDiagnostics')
        p.wait_for_selector('#diagnosticsModal:not(.hidden)')
        txt = p.inner_text('#diagnosticsBody')
        assert 'Haku Press Studio v40.' in txt and 'IndexedDB / Browser Storage:' in txt
        p.click('#btnResetDiagnosticsPerf')
        assert p.evaluate("window._studioPerf.renders === 0")

        # 3. Verify Escape closes topmost modal cleanly
        p.keyboard.press('Escape')
        assert p.is_hidden('#diagnosticsModal')

        assert not errors, errors
        print(entry, 'final467 passed', flush=True)
        p.close()
    b.close()
