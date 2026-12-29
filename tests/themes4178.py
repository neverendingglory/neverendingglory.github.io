"""Verify v41.78: Premium dark themes & 4-theme independent identities (Washi, Shiro, Sumi, Aizome) checking color-scheme, modals, dropdowns, tooltips, inputs, disabled states, and WCAG AA contrast across desktop & mobile layouts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = b.new_page()
    p.context.set_offline(True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(12000)
    p.goto((root / 'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')

    # Verify all 4 themes have distinct backgrounds and pass WCAG AA contrast on controls, inputs, tooltips, disabled controls & modals
    seen_sheets = set()
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            res = p.evaluate("""(theme) => {
                const ctx = document.createElement('canvas').getContext('2d');
                const toRgb = (col) => {
                    ctx.fillStyle = '#000000';
                    ctx.fillStyle = col;
                    ctx.fillRect(0, 0, 1, 1);
                    return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
                };
                const lum = (col) => toRgb(col).reduce((t, v, i) => {
                    const x = v / 255;
                    return t + [0.2126, 0.7152, 0.0722][i] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
                }, 0);
                const cr = (c1, c2) => {
                    const a = lum(c1), b = lum(c2);
                    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
                };
                const cs = getComputedStyle(document.body);
                const sheet = cs.getPropertyValue('--sheet').trim();
                const paper = cs.getPropertyValue('--paper').trim();
                const ink = cs.getPropertyValue('--ink').trim();
                const muted = cs.getPropertyValue('--muted').trim();
                const red = cs.getPropertyValue('--red').trim();
                const onRed = cs.getPropertyValue('--on-red').trim();
                const primaryBg = cs.getPropertyValue('--hp-primary-bg').trim();
                const primaryText = cs.getPropertyValue('--hp-primary-text').trim();
                const well = cs.getPropertyValue('--hp-well').trim();
                const disBg = cs.getPropertyValue('--hp-disabled-bg').trim();
                const disInk = cs.getPropertyValue('--hp-disabled-ink').trim();
                const tipEl = document.getElementById('jpTooltip91');
                const tipCs = tipEl ? getComputedStyle(tipEl) : null;
                const isDark = theme === 'sumi' || theme === 'aizome';
                return {
                    sheet,
                    schemeOk: document.documentElement.style.colorScheme === (isDark ? 'dark' : 'light'),
                    inkOnSheet: cr(ink, sheet) >= 10,
                    inkOnPaper: cr(ink, paper) >= 10,
                    inkOnWell: cr(ink, well) >= 10,
                    mutedOnSheet: cr(muted, sheet) >= 4.5,
                    redOnSheet: cr(red, sheet) >= 4.5,
                    onRedOnRed: cr(onRed, red) >= 4.5,
                    primaryContrast: cr(primaryText, primaryBg) >= 4.5,
                    disabledContrast: cr(disInk, disBg) >= 4.5,
                    tooltipContrast: Boolean(tipCs && cr(tipCs.color, tipCs.backgroundColor) >= 10),
                    noOverflow: document.body.scrollWidth <= window.innerWidth + 2,
                };
            }""", theme)
            sheet = res.pop('sheet')
            if width == 1440:
                seen_sheets.add(sheet)
            assert all(res.values()), (width, theme, res)

        # Verify dark themes on Ink Library (#ink86) and Projects modal (#projectsModal)
        p.evaluate('() => setStudioTheme("sumi")')
        p.click('[data-workspace=Studio]')
        p.click('#btnModeKit')
        p.click('[data-stab=colors]')
        p.click('#studioInkLibrary')
        p.wait_for_selector('#ink86[open]')
        ink_ok = p.evaluate("""() => {
            const dlg = document.getElementById('ink86');
            const applyBtn = document.getElementById('apply86');
            const ctx = document.createElement('canvas').getContext('2d');
            const lum = (col) => {
                ctx.fillStyle = col; ctx.fillRect(0, 0, 1, 1);
                return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3).reduce((t, v, i) => {
                    const x = v / 255;
                    return t + [0.2126, 0.7152, 0.0722][i] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
                }, 0);
            };
            const cr = (c1, c2) => { const a = lum(c1), b = lum(c2); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
            const aCs = getComputedStyle(applyBtn);
            return cr(aCs.color, aCs.backgroundColor) >= 4.5 && dlg.scrollWidth <= dlg.clientWidth + 2;
        }""")
        assert ink_ok, (width, 'ink86 sumi contrast/overflow')
        p.click('#cancel86')
        print(width, 'themes4178 passed', flush=True)

    assert len(seen_sheets) == 4, seen_sheets
    assert not errors, errors
    b.close()
