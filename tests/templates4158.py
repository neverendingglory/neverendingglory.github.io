"""Verify v41.58: User-created templates and template sharing (capture, save/load, HAKU1 share code & URL round-trip with Japanese names, apply to plate/series)."""
from browser_fixture import test_url
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html', 'dist/index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(test_url(root / entry))
        p.wait_for_selector('#previewMount svg')

        res = p.evaluate("""() => {
            const s = stickers[ui.activeIdx];
            const tpl = captureUserTemplate58(s, card, {
                name: 'バッドプル限定テンプレート',
                category: 'Seal + Card',
                author: 'Bad Pull Toys',
                note: 'Prism gold + 0.2mm choke'
            });
            const code = encodeTemplateShareCode58(tpl);
            const url = 'https://example.org/#tpl=' + encodeURIComponent(code);
            const decodedFromCode = decodeTemplateShareCode58(code);
            const decodedFromUrl = decodeTemplateShareCode58(url);

            saveUserTemplates58([tpl]);
            const loaded = loadUserTemplates58();
            saveUserTemplates58([]);

            const applied = applyUserTemplate58(decodedFromUrl, { all: false });
            return {
                codePrefix: code.startsWith('HAKU1:'),
                roundTripJapanese: decodedFromCode.name === 'バッドプル限定テンプレート' && decodedFromUrl.author === 'Bad Pull Toys',
                persisted: loaded.length === 1 && loaded[0].id === tpl.id,
                applied: applied === true,
            };
        }""")
        assert all(res.values()), res
        assert not errors, errors
        print(entry, 'templates4158 passed', flush=True)
        p.close()
    b.close()
