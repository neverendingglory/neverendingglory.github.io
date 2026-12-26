"""Verify v41.31: restore full maker name in Ofuda Talisman left column and Senjafuda top banner."""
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
    for entry in ['index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(test_url(root / entry))
        p.wait_for_selector('#previewMount svg')

        # 1. Bad Pull Toys (13 chars) with blank side labels -> full name in Talisman and Senjafuda
        res = p.evaluate("""() => {
            card.brandLeft = 'Bad Pull Toys';
            card.ofudaLeftText = '';
            card.ofudaRightText = '';
            card.ofudaBrandShort = '';
            card.ofudaLayout = 'talisman';
            const talSvg = renderOfudaStripSVG('t_');
            card.ofudaLayout = 'senjafuda';
            const senSvg = renderOfudaStripSVG('s_');
            return { talSvg, senSvg };
        }""")
        assert '>s</text>' in res['talSvg'], 'Talisman left column dropped final s of Bad Pull Toys'
        assert '>Bad Pull Toys</text>' in res['senSvg'], 'Senjafuda top banner dropped final s of Bad Pull Toys'

        # 2. Long name triggers warning; optional short display name leaves saved brandLeft untouched
        long_res = p.evaluate("""() => {
            card.brandLeft = 'Bad Pull Toys Custom Vinyl Workshop';
            card.ofudaLeftText = '';
            card.ofudaRightText = '';
            card.ofudaBrandShort = '';
            card.ofudaLayout = 'talisman';
            const fullName = card.brandLeft;
            const fits = getOfudaMakerFitStatus(card);
            card.brandLeft += ' Limited Edition Collectors Series';
            const stLong = getOfudaMakerFitStatus(card);
            card.ofudaBrandShort = 'BPT';
            const stShort = getOfudaMakerFitStatus(card);
            const brandStill = card.brandLeft;
            card.ofudaBrandShort = '';
            card.brandLeft = fullName;
            return { fits, stLong, stShort, brandStill };
        }""")
        assert long_res['fits']['tight'] is False
        assert long_res['stLong']['tight'] is True
        assert long_res['stShort']['tight'] is False
        assert long_res['brandStill'] == 'Bad Pull Toys Custom Vinyl Workshop Limited Edition Collectors Series'

        # 3. Japanese & XML-escaped names + custom override + clear override + JSON roundtrip
        edge_res = p.evaluate("""() => {
            const out = {};
            card.ofudaLeftText = '';
            card.ofudaRightText = '';
            card.ofudaBrandShort = '';
            card.ofudaLayout = 'senjafuda';
            card.brandLeft = '悪玉玩具';
            out.jp = renderOfudaStripSVG('j_').includes('>悪玉玩具</text>');
            card.brandLeft = 'A&B 玩具';
            out.amp = renderOfudaStripSVG('a_').includes('>A&amp;B 玩具</text>');
            card.ofudaRightText = 'CUSTOM';
            out.override = renderOfudaStripSVG('o_').includes('>CUSTOM</text>');
            card.ofudaRightText = '';
            out.cleared = renderOfudaStripSVG('c_').includes('>A&amp;B 玩具</text>');
            const snap = JSON.stringify({ brandLeft: card.brandLeft, ofudaBrandShort: card.ofudaBrandShort });
            const parsed = JSON.parse(snap);
            out.roundtrip = parsed.brandLeft === 'A&B 玩具';
            return out;
        }""")
        assert all(edge_res.values()), edge_res
        assert not errors, errors
        print(entry, 'ofuda4131 passed', flush=True)
        p.close()
    b.close()
