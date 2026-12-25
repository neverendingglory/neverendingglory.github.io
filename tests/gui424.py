"""Verify v40.24 GUI craft pass: unified tokens, live range fills, floating desktop bar, and zero overflow."""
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

        # 1. Verify unified CSS craft tokens & floating desktop surface bar
        check = p.evaluate("""() => {
            const rootStyle = getComputedStyle(document.documentElement);
            const barStyle = getComputedStyle(document.getElementById('stageSurfaceBar'));
            return {
                fontUi: rootStyle.getPropertyValue('--font-ui').trim(),
                radSm: rootStyle.getPropertyValue('--rad-sm').trim(),
                barPos: barStyle.position,
                noOverflow: document.documentElement.scrollWidth <= innerWidth
            };
        }""")
        assert 'IBM Plex Sans' in check['fontUi'] and check['radSm'] == '2px'
        assert check['barPos'] == 'absolute' and check['noOverflow']

        # 2. Verify live filled range slider track updates --range-pct
        p.click('#workspaceTabs [data-workspace="Studio"]')
        p.click('[data-stab="colors"]')
        pct = p.evaluate("""() => {
            const r = document.getElementById('sArtScale');
            r.value = '80';
            r.dispatchEvent(new Event('input', { bubbles: true }));
            return r.style.getPropertyValue('--range-pct');
        }""")
        assert pct.endswith('%') and float(pct[:-1]) > 0

        # 3. Verify all 4 themes & mobile width have zero horizontal overflow
        for theme in ['washi', 'sumi', 'shiro', 'aizome']:
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        p.set_viewport_size({'width': 390, 'height': 844})
        p.wait_for_timeout(180)
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')

        assert not errors, errors
        print(entry, 'gui424 passed', flush=True)
        p.close()
    b.close()
