"""Verify v41.83: Print Run & Gang-Sheet Imposition Studio (live SVG gang-sheet layout, multi-sheet paging, spare slot detection & 1-click Fill Spare Slots, rarity-weighted mix, paper/bleed/white/back sync, cost/efficiency stats, SVG & CSV manifest export) across desktop & mobile layouts and all 4 themes."""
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

    # Ensure 3 plates exist for multi-plate imposition checks
    p.evaluate("""() => {
        while (stickers.length < 3) {
            const n = stickers.length + 1;
            stickers.push(makeSticker({ ...stickers[0], badgeNum: '0' + n, titleText: 'YOKAI_' + n, rarity: n === 3 ? 'Secret' : 'Common' }));
        }
        syncAllControls();
    }""")

    # 1. Verify imposition math, SVG rendering & CSV manifest helpers
    math_ok = p.evaluate("""() => {
        const plan = computeImpositionPlan83([5, 5, 2], { paperKey: 'a4', bleed: true, includeWhite: true, includeBack: false, sheetCost: 4.5 });
        const svg = renderImpositionSheetSvg83(plan, 0);
        const csv = buildPrintRunManifestCsv83(plan);
        return {
            total12: plan.totalSeals === 12 && plan.sheetCount >= 1 && plan.pdfPages === plan.sheetCount * 2,
            hasSvgSlots: svg.includes('imp83-slot') && svg.includes('No.01'),
            hasCsvHeaderAndTotal: csv.includes('Plate_No,Title') && csv.includes('TOTAL'),
        };
    }""")
    assert all(math_ok.values()), math_ok

    # 2. Open Design Lab -> Print run and test Rarity Mix, Fill Spare Slots (100% efficiency), paper switch & save
    p.click('[data-workspace="Lab"]')
    p.click('#pressLab nav button[data-panel="Print run"]')
    p.wait_for_selector('#runSheetPreview83 svg.imp83-sheet-svg')
    assert p.locator('#labRows .run83-row').count() == 3

    p.click('#btnRunRarityMix83')
    p.click('#btnRunFillSpares83')
    assert '100%' in p.inner_text('#runStats83'), p.inner_text('#runStats83')

    p.select_option('#selRunPaper83', 'a3')
    assert p.evaluate("ui.gangPaper === 'a3'")
    assert 'A3' in p.inner_text('#labTotal')

    # 3. Verify desktop (1440) and mobile (390) layouts across all 4 themes
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2'), (width, theme)
        print(width, 'imposition4183 passed', flush=True)

    p.click('#labKeep')
    assert p.evaluate("stickers.every(s => typeof s.printQty === 'number' && s.printQty > 0)")
    assert not errors, errors
    b.close()
