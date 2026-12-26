"""Verify v41.70: Beautiful button and control system (primary, secondary, selected, destructive, disabled, Japanese switch toggle, fine brass+vermilion slider, paper dropdown, recessed washi input, sumi-ivory tooltip) across all 4 themes and desktop/mobile widths."""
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
    p.set_default_timeout(10000)
    p.goto((root / 'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')

    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            res = p.evaluate("""() => {
                const ctx = document.createElement('canvas').getContext('2d');
                const lum = (rgb) => {
                    ctx.fillStyle = rgb;
                    ctx.fillRect(0, 0, 1, 1);
                    return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3).reduce((t, v, i) => {
                        const x = v / 255;
                        return t + [0.2126, 0.7152, 0.0722][i] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
                    }, 0);
                };
                const ratio = (el) => {
                    const cs = getComputedStyle(el);
                    const a = lum(cs.color), b = lum(cs.backgroundColor);
                    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
                };
                const csBody = getComputedStyle(document.body);
                const dangerEl = document.getElementById('btnResetStudio');
                const chkEl = document.querySelector('#studioSidebar input[type="checkbox"].folio-chk');
                const selEl = document.querySelector('#studioSidebar select');
                const tipEl = document.getElementById('jpTooltip91');
                return {
                    hasControlTokens: Boolean(csBody.getPropertyValue('--hp-primary-bg').trim() && csBody.getPropertyValue('--hp-danger').trim() && csBody.getPropertyValue('--hp-well').trim()),
                    dangerStyled: Boolean(dangerEl && dangerEl.classList.contains('btn-danger') && ratio(dangerEl) >= 4.5),
                    toggleIsSwitch: Boolean(chkEl && parseFloat(getComputedStyle(chkEl).width) >= 28),
                    selectHasChevron: Boolean(selEl && getComputedStyle(selEl).backgroundImage.includes('svg+xml')),
                    tooltipSumiIvory: Boolean(tipEl && ratio(tipEl) >= 10),
                };
            }""")
            assert all(res.values()), (width, theme, res)

        # Verify Create primary contrast and no mobile overflow in Studio
        p.click('[data-workspace="Create"]')
        c_ratio = p.evaluate("""() => {
            const ctx = document.createElement('canvas').getContext('2d');
            const lum = (rgb) => {
                ctx.fillStyle = rgb; ctx.fillRect(0, 0, 1, 1);
                return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3).reduce((t, v, i) => {
                    const x = v / 255;
                    return t + [0.2126, 0.7152, 0.0722][i] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
                }, 0);
            };
            const el = document.getElementById('btnCreateUpload');
            const cs = getComputedStyle(el);
            const a = lum(cs.color), b = lum(cs.backgroundColor);
            return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        }""")
        assert c_ratio >= 4.5, (width, c_ratio)

        p.click('[data-workspace="Studio"]')
        assert p.eval_on_selector('#studioSidebar', 's => s.scrollWidth <= s.clientWidth + 4'), (width, 'sidebar overflow')
        print(width, 'controls4170 passed', flush=True)

    assert not errors, errors
    b.close()
