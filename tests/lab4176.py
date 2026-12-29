"""Verify v41.76: Improved Design Lab (illustrated studio cards with 8 rooms & 35 tools intact, larger custom line icons, favourite tools shelf, short tool descriptions, interactive breadcrumb navigation, consistent Apply/Cancel/Reset actions, and return to previous editing position) across desktop & mobile layouts and all 4 themes."""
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

    # Switch to Studio and scroll sidebar down to verify return-to-position restoration
    p.click('[data-workspace="Studio"]')
    p.evaluate("() => { const el = document.getElementById('cardPanes').parentElement; el.scrollTop = 140; }")

    # Open Design Lab Home
    p.click('[data-workspace="Lab"]')
    p.wait_for_selector('.rooms63 article')

    # 1. Verify exact 8 studio cards & 35 tool links contract + larger SVG icons + descriptions
    home_ok = p.evaluate("""() => {
        const articles = document.querySelectorAll('.rooms63 article');
        const nav = [...document.querySelectorAll('#labNavRail nav button')].map(b => b.dataset.panel);
        const links = [...document.querySelectorAll('.rooms63 [data-tool]:not(.roomArt63)')].map(b => b.dataset.tool);
        const svgs = document.querySelectorAll('.rooms63 .lab-tool-svg76').length;
        const descs = document.querySelectorAll('.rooms63 .room-desc76').length;
        return {
            eightStudios: articles.length === 8,
            all35Mapped: nav.length === 35 && links.length === 35 && nav.slice().sort().join() === links.slice().sort().join(),
            hasLineIcons: svgs >= 35,
            hasDescriptions: descs === 8 && Object.keys(LAB_TOOL_DESCRIPTIONS76).length >= 35,
            cleanToolButtons: document.querySelectorAll('.rooms63 .lab-tool-card-btn76 small').length === 0,
        };
    }""")
    assert all(home_ok.values()), home_ok

    # 2. Open Borders studio -> verify clickable breadcrumb, context description banner, Apply/Cancel/Reset, and favourite star
    p.click('.rooms63 [data-tool="Borders"]:not(.roomArt63)')
    p.click('#lblLabPath .lab-help')
    p.wait_for_selector('#labToolContext76')
    p.keyboard.press('Escape')
    p.wait_for_selector('#labReset76')
    p.wait_for_selector('#labCancel76')
    assert p.locator('#lblLabPath .lab-crumb-link76').count() == 1
    assert p.is_visible('#btnLabFavTool76')

    # Header navigation must not inherit the tool rail's column layout.
    for width in (1440, 768, 390, 320, 1280):
        p.set_viewport_size({'width': width, 'height': 900})
        p.wait_for_timeout(150)
        assert p.eval_on_selector('#lblLabPath', '''nav => {
            const css = getComputedStyle(nav);
            const centers = [...nav.children].filter(el => el.offsetWidth && !el.matches('.lab-heading-hidden')).map(el => {
                const r = el.getBoundingClientRect();
                return r.top + r.height / 2;
            });
            const header = nav.parentElement;
            return centers.length === 6 && css.flexDirection === 'row' &&
                Math.max(...centers) - Math.min(...centers) < 2 &&
                nav.clientWidth > 0 && nav.offsetHeight <= (innerWidth<=640 ? 44 : 40) &&
                (nav.scrollWidth <= nav.clientWidth || css.overflowX === 'auto') &&
                header.scrollWidth <= header.clientWidth + 1 && header.offsetHeight <= 64;
        }'''), width
        assert p.eval_on_selector('#pressLab > section', '''s =>
            s.scrollWidth <= s.clientWidth + 2 && (innerWidth<=640
              ? s.querySelector('#borderSearchInput').offsetWidth>=140 &&
                [...s.querySelectorAll('.labTools > :is(input,select,button)')].every(el=>
                  el.offsetHeight>=44 && el.scrollWidth<=el.clientWidth+1) &&
                s.querySelector('.labTools').offsetHeight<=220
              : s.querySelector('.labTools').offsetHeight<=100) &&
            s.querySelector('.labGrid').offsetHeight > 0'''), width

    # Star Borders as a favourite tool -> verify rail & Home shelves show it
    p.click('#btnLabFavTool76')
    assert p.get_attribute('#btnLabFavTool76', 'aria-pressed') == 'true'
    assert p.is_visible('#labFavRail76')

    # Click breadcrumb Design Lab link to return to Home -> verify only the Favourite shelf appears
    p.click('#lblLabPath .lab-crumb-link76')
    p.wait_for_selector('#labFavShelf76')
    assert p.locator('#labRecentShelf76').count() == 0

    # Re-open Borders and verify Cancel returns user to previous Studio workspace & scroll position
    p.click('#labFavShelf76 [data-quick-tool76="Borders"]')
    p.wait_for_selector('#labCancel76')
    p.click('#labCancel76')
    p.wait_for_timeout(180)
    assert not p.is_visible('#pressLab')
    assert p.input_value('#selWorkspace') == 'Studio'
    restored_top = p.evaluate("() => document.getElementById('cardPanes').parentElement.scrollTop")
    assert restored_top >= 100, restored_top

    # 3. Verify desktop (1440) and mobile (390) layouts across all 4 themes
    p.click('[data-workspace="Lab"]')
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => setStudioTheme(t)', theme)
            assert p.eval_on_selector('#pressLab > section', 's => s.scrollWidth <= s.clientWidth + 2'), (width, theme)
        print(width, 'lab4176 passed', flush=True)

    p.click('#labClose')
    assert not errors, errors
    b.close()
