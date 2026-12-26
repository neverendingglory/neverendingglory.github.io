"""Verify v41.81: Physical print calibration and ICC colour management (built-in CMYK press profiles, rendering intents, BPC, separation plates, RGB/CMYK split, seal ink gamut/TAC audit & auto-fit, X/Y dimensional calibration persistence, and A4 Calibration & Choke Ladder PDF) across desktop & mobile layouts and all 4 themes."""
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

    # 1. Verify built-in press profiles, rendering intents & hex press analysis
    core = p.evaluate("""() => {
        const coated = analyzeHexForPress81('#00FF22', 'japan-coated', 1, true);
        const washi = analyzeHexForPress81('#EB6101', 'japan-uncoated', 3, true);
        savePrintCalibrationPrefs81({ profileKey: 'fogra39', intent: 0, measuredX: 99.5, measuredY: 100.4, scaleX: 100 / 99.5, scaleY: 100 / 100.4 });
        const loaded = getPrintCalibrationPrefs81();
        savePrintCalibrationPrefs81({ profileKey: 'japan-coated', intent: 1, measuredX: 100, measuredY: 100, scaleX: 1, scaleY: 1 });
        return {
            hasFiveProfiles: Object.keys(BUILT_IN_PRESS_PROFILES81).length === 5,
            hasFourIntents: ICC_RENDERING_INTENTS81.length === 4,
            neonFlagged: coated.outGamut === true && coated.proofHex !== '#00FF22',
            washiValid: washi.tac > 0 && washi.tac <= 320,
            prefsPersisted: loaded.profileKey === 'fogra39' && loaded.intent === 0 && loaded.measuredX === 99.5,
        };
    }""")
    assert all(core.values()), core

    # 2. Open Design Lab -> ICC proof and run built-in soft proof without needing an external .icc upload
    p.click('[data-workspace="Lab"]')
    p.click('#pressLab nav button[data-panel="ICC proof"]')
    p.wait_for_selector('#iccPreset81')
    assert p.locator('#iccInkSwatches81 .icc81-swatch-card').count() == 4
    p.select_option('#iccPreset81', 'japan-uncoated')
    p.select_option('#iccPlate81', 'tac')
    p.click('#check20')
    p.wait_for_function("document.getElementById('iccReportText')?.textContent.includes('% peak')")
    assert p.is_enabled('#proofPNG20') and p.is_enabled('#report20')

    # 3. Open Design Lab -> Print check and test X/Y calibration + A4 Calibration PDF
    p.click('#pressLab nav button[data-panel="Print check"]')
    p.wait_for_selector('#measureY81')
    p.fill('#measure22', '99.2')
    p.fill('#measureY81', '100.5')
    assert 'X -0.80%' in p.inner_text('#delta22') and 'Y 0.50%' in p.inner_text('#delta22')
    pdf_ok = p.evaluate("""async () => {
        const bytes = await exportPhysicalCalibrationSheetPdf81(stickers[ui.activeIdx]);
        return bytes && bytes.length > 1000;
    }""")
    assert pdf_ok, 'Calibration PDF generation failed'

    # 4. Verify desktop (1440) and mobile (390) layouts across all 4 themes
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2'), (width, theme)
        print(width, 'calibration4181 passed', flush=True)

    p.click('#labClose')
    assert not errors, errors
    b.close()
