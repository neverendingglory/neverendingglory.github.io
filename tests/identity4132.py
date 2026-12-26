"""Verify v41.32: Japanese print-workshop visual identity across EN/JA, 390/1280/1440px, dark mode, focus & SVG integrity."""
from browser_fixture import test_url
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html', 'dist/index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(test_url(root / entry))
        p.wait_for_selector('#previewMount svg')
        svg_before = p.locator('#previewMount svg').first.inner_html()

        for lang in ('en', 'ja'):
            p.select_option('#selStudioLang', lang)
            p.wait_for_timeout(120)
            for vw in (390, 1280, 1440):
                p.set_viewport_size({'width': vw, 'height': 844})
                p.wait_for_timeout(120)
                chk = p.evaluate("""() => {
                    const tabs = document.querySelector('#workspaceTabs')?.getBoundingClientRect();
                    const acts = document.querySelector('#headerActions')?.getBoundingClientRect();
                    const undo = document.querySelector('#btnMainUndo')?.getBoundingClientRect();
                    const menu = document.querySelector('#btnHeaderMenu')?.getBoundingClientRect();
                    const exp = document.querySelector('#btnHeaderExport')?.getBoundingClientRect();
                    const sameRow = tabs && acts && Math.abs(tabs.top - acts.top) < 12;
                    const overlap = sameRow && tabs.right > acts.left + 1;
                    const undoMenuOverlap = undo && menu && undo.width > 0 && menu.width > 0 && undo.right > menu.left + 1;
                    const expVisible = !!(exp && exp.width > 20 && exp.height > 20);
                    return { overlap, undoMenuOverlap, expVisible };
                }""")
                assert not chk['overlap'], (entry, lang, vw, chk)
                assert not chk['undoMenuOverlap'], (entry, lang, vw, chk)
                assert chk['expVisible'], (entry, lang, vw, chk)

        # Dark mode check & unchanged printed SVG artwork
        p.evaluate("document.body.classList.add('theme-sumi-night')")
        p.wait_for_timeout(80)
        svg_after = p.locator('#previewMount svg').first.inner_html()
        assert svg_before == svg_after, 'Print artwork SVG changed under visual identity/dark mode'

        # Keyboard focus check
        p.focus('#btnHeaderExport')
        assert p.evaluate("document.activeElement && document.activeElement.id === 'btnHeaderExport'")

        assert not errors, errors
        print(entry, 'identity4132 passed', flush=True)
        p.close()
    b.close()
