"""Verify v41.85: Simplified Create workflow (Design, Creature, Details, Finish), reduced surface clutter via #moreDesign85 & #moreFinish62, studio logo relocated to Details, unified packaging row in Finish, EN/JA labels, and desktop/mobile layout integrity across all 4 themes."""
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

    # 1. Verify step names are Design, Creature, Details, Finish with daiji seals
    step_texts = p.eval_on_selector_all('#createStepNav button', 'bs => bs.map(b => b.textContent.trim())')
    assert step_texts == ['Design', 'Creature', 'Details', 'Finish'], step_texts
    kanji = p.eval_on_selector_all('#compactToolsBar > label[data-step-kanji]', 'ls => ls.map(l => l.dataset.stepKanji)')
    assert kanji == ['壱', '弐', '参', '肆'], kanji

    # Design opens with the current artwork and direct controls.
    assert p.is_visible('#featuredLooksGrid') and p.is_visible('#btnBrowseCollections') and p.is_hidden('#btnOpenFavourites')
    assert not p.is_visible('#btnOpenBorders') and not p.is_visible('#btnOpenFoil')
    p.click('.create-quick-look .seal-adjust summary')
    assert p.is_visible('#btnOpenBorders') and p.is_visible('#btnOpenFoil')
    p.click('.create-quick-look .seal-adjust summary')
    assert not p.is_visible('#simpleTitle20')
    assert not p.locator('#designArt95,#btnSurpriseStyle,#createCatalogue').count()
    p.click('#createBgPills [data-bg=white]')
    assert p.is_hidden('#foilSamples97') and p.is_hidden('#selCreateFoil')
    p.click('#createBgPills [data-bg=holo]')
    assert p.is_visible('#foilSamples97') and p.is_visible('#selCreateFoil')
    p.click('#createInkSettings summary')
    assert p.is_visible('#sCol1QuickInk') and p.is_visible('#createInkLibrary')
    p.click('#createInkSettings summary')
    assert p.is_hidden('#explore') and p.is_visible('#btnShuffleStyle')
    assert p.is_hidden('[data-compare-tool]') and p.locator('.seal-adjust [data-compare-tool]').count()==1
    # The complete border catalogue is available without opening the Lab.
    p.evaluate("""() => {
        Object.assign(stickers[ui.activeIdx], {layoutMode:'rails',cornerStyle:'asanoha'});
        syncAllControls(); commitHistoryNow();
    }""")
    active = 'stickers[ui.activeIdx]'
    before = p.evaluate(active)
    border = '#selCreateBorder99'
    keys = p.locator('#sBorderStyle option').evaluate_all('os=>os.map(o=>o.value)')
    assert len(keys) == 28
    seen = set()
    for _ in range(7):
        chips = p.locator('#borderSamples99 button[data-border]')
        assert chips.count() == 4
        assert chips.evaluate_all('bs=>bs.every(b=>b.title && b.querySelector("pattern"))')
        seen.update(chips.evaluate_all('bs=>bs.map(b=>b.dataset.border)'))
        p.click('#borderSamples99 button:last-child')
    assert seen == set(keys) and p.evaluate(active) == before
    p.click('#borderSamples99 button:first-child')
    target = chips.first.get_attribute('data-border')
    chips.first.click()
    assert not p.is_visible('#pressLab')
    assert p.input_value(border) == p.input_value('#sBorderStyle') == target
    assert p.evaluate(active) == dict(before,borderStyle=target,layoutMode='band')
    p.click('#btnMainUndo')
    assert p.evaluate(active) == before
    p.select_option(border,'seigaiha')
    assert p.locator('#borderSamples99 [aria-pressed=true]').get_attribute('data-border') == 'seigaiha'
    p.select_option('#selStudioLang','ja')
    assert '青海波' in p.inner_text('#selCreateBorder99 option:checked')
    p.select_option('#selStudioLang','en')
    print('Borders passed',flush=True)
    # Every stock is browsable without applying. Click, shuffle and undo follow the selection.
    chips = p.locator('#foilSamples97 [data-stock]:visible')
    start = p.input_value('#selCreateFoil')
    before = p.evaluate('JSON.stringify(stickers[ui.activeIdx])')
    stocks = p.locator('#selCreateFoil option').evaluate_all('opts=>opts.map(o=>o.value)')
    seen = set()
    for _ in range((len(stocks)+3)//4):
        seen.update(chips.evaluate_all('bs=>bs.map(b=>b.dataset.stock)'))
        assert chips.evaluate_all('bs=>bs.every(b=>b.title && b.querySelector("svg").getBoundingClientRect().width>=b.clientWidth-1)')
        p.click('#foilSamples97 button:last-child')
    assert seen == set(stocks) and before == p.evaluate('JSON.stringify(stickers[ui.activeIdx])')
    p.click('#foilSamples97 button:first-child')
    stock = chips.first.get_attribute('data-stock')
    chips.first.click()
    assert stock != start and p.input_value('#selCreateFoil') == stock
    p.click('#btnShuffleStyle')
    chosen = p.locator('#foilSamples97 [aria-pressed=true]')
    assert chosen.get_attribute('data-stock') == p.input_value('#selCreateFoil') != stock
    p.click('#btnMainUndo')
    assert chosen.get_attribute('data-stock') == stock
    p.click('#createStepNav button:nth-child(2)')
    # Step 1 (Character): Upload & Character Creator share top row, brand stays accessible, packaging stays in Studio
    p.wait_for_selector('#btnCreateUpload')
    assert p.locator('.art-entry128 button').evaluate_all(
        'buttons => buttons.every(b => b.offsetTop === buttons[0].offsetTop && b.offsetHeight === buttons[0].offsetHeight)')
    assert p.is_visible('#simpleTitle20') and p.is_visible('#inpStudioBrand')
    assert not p.is_visible('#btnCreateUploadLogo')

    assert p.is_visible('#inpCreateBadgeNum') and p.is_visible('#inpCreateSeriesName')
    p.click('#createStepNav button:nth-child(3)')
    assert p.is_hidden('#btnShuffleStyle')
    assert p.is_visible('#simpleGuide') and not p.is_visible('#inpCreateQrUrl')
    assert p.evaluate("ui.mode === 'sticker-back'")
    assert not p.is_visible('#btnEditUraCopy') and not p.locator('#simpleGuide textarea').count()
    generated = {}
    for mode in ('lore','rumour','stats'):
        p.click(f'[data-layout={mode}]')
        old = p.inner_text('.guide-copy p')
        p.click('.guide-copy button')
        result = p.inner_text('.guide-copy p')
        assert result and result != old and result != 'BAD PULL TOYS'
        generated[mode] = result
    for mode, expected in generated.items():
        p.click(f'[data-layout={mode}]')
        assert p.inner_text('.guide-copy p') == expected
    p.click('#createStepNav button:nth-child(4)')
    assert p.locator('.pair-side').count()==2
    assert p.is_hidden('#createPager62')
    assert p.locator('#createPairZip + #btnDownloadSticker').count()==1
    for button in ('btnDownloadSticker','createBackPng','createPairZip','btnCreateTransparent','createPackaging'):
        assert p.is_visible('#'+button)

    # 2. Verify Japanese translations for all 4 steps
    p.select_option('#selStudioLang', 'ja')
    ja_steps = p.eval_on_selector_all('#createStepNav button', 'bs => bs.map(b => b.textContent.trim())')
    assert any('キャラクター' in s for s in ja_steps) and any('デザイン' in s for s in ja_steps), ja_steps
    p.select_option('#selStudioLang', 'en')

    # 3. Verify desktop (1440) and mobile (390) layouts across all 4 themes with zero sidebar overflow
    p.click('#createStepNav button:first-child')
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.eval_on_selector('#compactToolsBar', 's => s.scrollWidth <= s.clientWidth + 2'), (width, theme)
            for selector in ('#lblStickerModeBtn', '#btnModeStickerBack', '#btnModeKit'):
                p.click(selector)
                p.mouse.move(0,0)
                p.eval_on_selector('#headerViewModes', """bar => Promise.allSettled(
                    bar.getAnimations({subtree:true}).filter(a=>a instanceof CSSTransition).map(a=>a.finished)
                )""")
                assert p.get_attribute(selector, 'aria-pressed')=='true'
                styles=p.eval_on_selector_all('#headerViewModes .mode-btn[aria-pressed=false]:visible', """buttons=>buttons.map(b=>{
                    const c=getComputedStyle(b);
                    return [c.backgroundColor,c.color,c.borderColor,c.fontWeight];
                })""")
                assert len(styles)==2 and styles[0]==styles[1], (width,theme,selector,styles)
        print(width, 'create4185 passed', flush=True)

    assert not errors, errors
    b.close()
