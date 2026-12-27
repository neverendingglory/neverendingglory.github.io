"""Verify v41.87: Monster Encyclopaedia (Japanese illustrated character catalogue with numbered portraits, daiji folio numbers, classifications, biographies, search/classification/source filtering, specimen detail sheet with Prev/Next navigation, and Apply to Seal with biography) across desktop & mobile layouts and all 4 themes."""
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

    p.click('#workspaceTabs [data-workspace=Lab]')
    p.click('.rooms63 .roomArt63[data-tool="Character library"]')
    p.wait_for_selector('[data-room84="zukan"]')
    p.click('[data-room84="zukan"]')
    p.wait_for_selector('#zukanGrid87 .zukan-card87')

    grid_ok = p.evaluate("""() => {
        const cards = [...document.querySelectorAll('#zukanGrid87 .zukan-card87')];
        return {
            has13: cards.length === 13,
            firstNum: cards[0]?.querySelector('.zukan-no87')?.textContent.trim() === 'No.01',
            firstDaiji: cards[0]?.querySelector('.zukan-daiji87')?.textContent.trim() === '第壱番',
            allHaveImgAndBio: cards.every(c => c.querySelector('img') && c.querySelector('.zukan-bio-excerpt87')?.textContent.trim().length > 10),
        };
    }""")
    assert all(grid_ok.values()), grid_ok

    p.click('#zukanClassPills87 .zukan-pill87[data-zclass87="Mecha"]')
    assert p.locator('#zukanGrid87 .zukan-card87').count() == 1
    p.click('#zukanClassPills87 .zukan-pill87[data-zclass87="all"]')
    p.fill('#inpZukanSearch87', 'Kurama')
    assert p.locator('#zukanGrid87 .zukan-card87').count() == 1
    p.fill('#inpZukanSearch87', '')

    p.click('#zukanGrid87 .zukan-card87 >> nth=0')
    p.wait_for_selector('#zukanDetail87:not([hidden])')
    assert 'No.01' in p.inner_text('#zukanDetail87')
    p.click('#btnZukanNext87')
    assert 'No.02' in p.inner_text('#zukanDetail87')
    p.click('#btnZukanApply87')
    p.wait_for_selector('#pressLab', state='hidden')
    applied_ok = p.evaluate("""() => {
        const s = stickers[ui.activeIdx];
        return s.titleText === 'Tengu' && Boolean(s.uraLore && s.uraLore.length > 10);
    }""")
    assert applied_ok, 'Expected Encyclopaedia Apply to set title and ura-seal bio'

    p.click('#workspaceTabs [data-workspace=Lab]')
    p.click('.rooms63 .roomArt63[data-tool="Character library"]')
    p.click('[data-room84="zukan"]')
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2'), (width, theme)
        print(width, 'encyclopaedia4187 passed', flush=True)

    p.click('#labClose')
    assert not errors, errors
    b.close()
