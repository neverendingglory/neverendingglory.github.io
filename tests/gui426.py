"""Verify v40.26 GUI craft III: theme-native rulers, custom .folio-chk styling, and zero overflow across themes."""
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

        # 1. Verify Sumi & Aizome rulers use native colors (filter: none, not invert hack)
        for theme in ['sumi', 'aizome', 'shiro', 'washi']:
            p.evaluate('t => setStudioTheme(t)', theme)
            info = p.evaluate("""() => {
                const top = getComputedStyle(document.getElementById('stageRulerTop'));
                const chk = document.querySelector('input[type="checkbox"].folio-chk');
                const cs = chk ? getComputedStyle(chk) : null;
                return {
                    filter: top.filter,
                    chkApp: cs ? cs.appearance : '',
                    noOverflow: document.documentElement.scrollWidth <= innerWidth
                };
            }""")
            assert info['filter'] == 'none', (theme, info)
            assert info['chkApp'] == 'none', (theme, info)
            assert info['noOverflow'], (theme, info)

        assert not errors, errors
        print(entry, 'gui426 passed', flush=True)
        p.close()
    b.close()
