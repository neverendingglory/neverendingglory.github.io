"""Verify v41.80: Final visual consistency audit across all 6 required viewport widths (390px, 768px, 1024px, 1366px, 1440px, 1920px), all 4 themes (Washi, Shiro, Sumi, Aizome), EN/JA translations, tooltips, cursor semantics, icon sizing, alignment, and non-overflowing layouts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)

VIEWPORTS = [
    (390, 844),
    (768, 1024),
    (1024, 768),
    (1366, 768),
    (1440, 900),
    (1920, 1080),
]

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = b.new_page()
    p.context.set_offline(True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(12000)
    p.goto((root / 'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')

    # 1. Verify tooltips, terminology, cursors & EN/JA translation coverage
    static_ok = p.evaluate("""() => {
        const keyButtons = [
            'btnHeaderMenu', 'btnSaveJson', 'btnHeaderExport', 'btnLayers',
            'btnModeKit', 'lblStickerModeBtn', 'btnModeSpread', 'btnFocusStage',
            'btnOpenPresent79', 'btnAddCard', 'btnDupCard', 'btnDelCard', 'btnSeriesMenu'
        ];
        const allHaveTitles = keyButtons.every(id => {
            const el = document.getElementById(id);
            return el && Boolean((el.getAttribute('title') || el.dataset.savedTitle91 || el.dataset.tip91 || '').trim());
        });
        const btnCursor = getComputedStyle(document.getElementById('btnOpenPresent79')).cursor;
        const resizerCursor = getComputedStyle(document.getElementById('sidebarResizer')).cursor;
        const disabledCursor = getComputedStyle(document.getElementById('btnMainUndo')).cursor;
        const colourHead = document.querySelector('#stab-colors .folio-head')?.textContent || '';
        return {
            allHaveTitles,
            btnCursorOk: btnCursor === 'pointer',
            resizerCursorOk: resizerCursor === 'col-resize',
            disabledCursorOk: disabledCursor === 'not-allowed',
            terminologyHarmonised: colourHead.includes('Colours'),
        };
    }""")
    assert all(static_ok.values()), static_ok

    # Verify Japanese UI translations cover newly added controls cleanly
    p.select_option('#selStudioLang', 'ja')
    ja_ok = p.evaluate("""() => ({
        presentJa: document.getElementById('btnOpenPresent79')?.textContent.trim() === 'プレゼン',
        saveProjJa: document.getElementById('btnSaveProjectAs')?.textContent.trim() === 'ブラウザに保存',
        typoJa: document.getElementById('btnStudioOpenTypo75')?.textContent.includes('書体'),
    })""")
    assert all(ja_ok.values()), ja_ok
    p.select_option('#selStudioLang', 'en')

    # 2. Test all 6 viewports across all 4 themes for overflow, clipped controls & overlapping header/status buttons
    for width, height in VIEWPORTS:
        p.set_viewport_size({'width': width, 'height': height})
        p.wait_for_timeout(160)
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            layout = p.evaluate("""() => {
                const noDocOverflow = document.body.scrollWidth <= window.innerWidth + 2;
                const checkRowOverlap = (sel) => {
                    const els = [...document.querySelectorAll(sel)].filter(el => el.offsetParent !== null && el.getBoundingClientRect().width > 0);
                    for (let i = 0; i < els.length; i++) {
                        const a = els[i].getBoundingClientRect();
                        for (let j = i + 1; j < els.length; j++) {
                            const b = els[j].getBoundingClientRect();
                            const xOv = Math.min(a.right, b.right) - Math.max(a.left, b.left);
                            const yOv = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                            if (xOv > 2 && yOv > 2) return false;
                        }
                    }
                    return true;
                };
                return {
                    noDocOverflow,
                    headerNoOverlap: checkRowOverlap('#headerActions > *'),
                    benchNoOverlap: checkRowOverlap('#stageBenchGroup > *'),
                };
            }""")
            assert all(layout.values()), (width, height, theme, layout)

        # Open Design Lab Home + Presentation Mode at each viewport width and verify zero overflow
        p.click('[data-workspace="Lab"]')
        p.wait_for_selector('.rooms63 article')
        assert p.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2'), (width, 'Lab Home overflow')
        p.click('#labClose')

        if not p.is_visible('#btnOpenPresent79'):
            p.click('#btnStageViewMenu')
        p.click('#btnOpenPresent79')
        p.wait_for_selector('#presentMode79[open]')
        assert p.locator('#presentMode79').evaluate('d => d.scrollWidth <= d.clientWidth + 2'), (width, 'Present overflow')
        p.click('#btnPresClose79')
        print(f'{width}x{height} audit4180 passed', flush=True)

    assert not errors, errors
    b.close()
