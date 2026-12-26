"""Verify v41.69: Japanese visual identity refinement (Seigaiha/Asanoha/Shippo dividers, vermilion stamp headings, consistent daiji chapter numbering, brass rules, subtle paper textures, desktop & mobile layouts)."""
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

        # 1. Verify pattern & brass tokens across all 4 themes
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            tokens = p.evaluate("""() => {
                const cs = getComputedStyle(document.body);
                return {
                    seigaiha: cs.getPropertyValue('--hp-pat-seigaiha').trim(),
                    asanoha: cs.getPropertyValue('--hp-pat-asanoha').trim(),
                    shippo: cs.getPropertyValue('--hp-pat-shippo').trim(),
                    brassRule: cs.getPropertyValue('--hp-brass-rule').trim(),
                    fibre: cs.getPropertyValue('--hp-fibre').trim(),
                };
            }""")
            assert all(tokens.values()), (width, theme, tokens)

        # 2. Verify consistent daiji numerals in Create & Production
        p.click('[data-workspace="Create"]')
        create_kanji = p.evaluate("""() => [...document.querySelectorAll('#compactToolsBar > label[data-step-kanji]')].map(el => el.dataset.stepKanji)""")
        assert create_kanji == ['壱', '弐', '参', '肆'], (width, create_kanji)

        p.click('[data-workspace="Production"]')
        prod_kanji = p.evaluate("""() => [...document.querySelectorAll('.prod-group-lbl[data-chapter]')].map(el => el.dataset.chapter)""")
        assert prod_kanji == ['壱', '弐', '参', '肆'], (width, prod_kanji)

        # 3. Verify Studio inspector chapter marks & modal vermilion stamps
        p.click('[data-workspace="Studio"]')
        studio_ok = p.evaluate("""() => {
            const heads = [...document.querySelectorAll('#stickerPanes .folio-head[data-chapter]')];
            const seals = [...document.querySelectorAll('.folio-modal .studio-dialog-seal')];
            const previewBg = getComputedStyle(document.getElementById('previewMount')).backgroundImage;
            return {
                hasStudioChapters: heads.length >= 4 && heads[0].dataset.chapter === '壱',
                hasModalSeals: seals.length >= 8,
                previewClean: previewBg === 'none',
            };
        }""")
        assert all(studio_ok.values()), (width, studio_ok)

        # 4. Verify Design Lab chapter marks & stamped headings across panels without overflow
        p.click('[data-workspace="Lab"]')
        nav_chapters = p.evaluate("""() => [...document.querySelectorAll('#pressLab .lab-nav-group[data-chapter]')].map(el => el.dataset.chapter)""")
        assert nav_chapters[:4] == ['壱', '弐', '参', '肆'], (width, nav_chapters)
        for key in ('Home', 'Lettering', 'Vintage print', 'Releases', 'Templates', 'Sticker album'):
            p.select_option('#labMobileMenu', key, force=True)
            p.wait_for_timeout(150)
            if key != 'Home':
                assert p.locator('#pressLab .pressHeading64[data-seal]').count() >= 1, (width, key)
            assert p.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2'), (width, key)
        p.click('#labClose')
        print(width, 'identity4169 passed', flush=True)

    assert not errors, errors
    b.close()
