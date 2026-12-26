"""Verify v41.50: Coordinated packaging generator (sticker & reverse, backing card, header card, ofuda, certificate of authenticity, collector checklist, edition label, promotional artwork)."""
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
            const origHcSize = card.hcSize;
            const origOfudaSize = card.ofudaSize;
            const suite = generateCoordinatedReleaseSuite50(s, {
                colourway: 'MARBLE GLO',
                serial: 3,
                editionTotal: 50,
                prefix: 'BPT',
                syncPackaging: true,
                commitSync: false
            });
            const keys = suite.items.map((it) => it.key);
            const allSvg = suite.items.every((it) => typeof it.svg === 'string' && it.svg.includes('<svg'));
            const coa = suite.items.find((it) => it.key === 'certificate')?.svg || '';
            const lbl = suite.items.find((it) => it.key === 'edition-label')?.svg || '';
            const prm = suite.items.find((it) => it.key === 'promo')?.svg || '';
            return {
                hasAllAssets: ['sticker-front', 'sticker-back', 'card-front', 'card-back', 'header-card', 'ofuda', 'certificate', 'checklist', 'edition-label', 'promo'].every((k) => keys.includes(k)),
                allSvg,
                hasCoaSerial: coa.includes('BPT 03 / 50') && coa.includes('MARBLE GLO'),
                hasLabel: lbl.includes('BPT-03/50'),
                hasPromo: prm.includes('LIMITED EDITION OF 50'),
                hasCsvAndManifest: suite.checklistCsv.length > 0 && suite.manifest.files.length >= 10,
                dimsPreserved: card.hcSize === origHcSize && card.ofudaSize === origOfudaSize
            };
        }""")
        assert all(res.values()), res
        assert not errors, errors
        print(entry, 'packaging4150 passed', flush=True)
        p.close()
    b.close()
