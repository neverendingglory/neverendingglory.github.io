"""Verify v41.1: customisable keyboard shortcuts with persistence & reset, live stage hover preview restore, and modal ARIA accessibility."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)
assert (root / 'VERSION').read_text(encoding='utf-8').strip() == '41.1'

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto((root / entry).as_uri())
        p.wait_for_selector('#previewMount svg')

        # 1. Accessibility audit: skip link & all .folio-modal dialogs carry role="dialog" aria-modal="true"
        assert p.locator('a.skip-to-stage41[href="#deskFrame"]').count() == 1
        assert p.evaluate("""() => {
            const modals = Array.from(document.querySelectorAll('.folio-modal'));
            return modals.length >= 8 && modals.every((m) => m.getAttribute('role') === 'dialog' && m.getAttribute('aria-modal') === 'true');
        }""")

        # 2. Customisable Keyboard Shortcuts: open modal, rebind 'fit' -> 'z', persist across reload, then reset
        p.keyboard.press('?')
        p.wait_for_selector('#customShortcutsGrid41 .shortcut-keycap41')
        assert p.locator('#customShortcutsGrid41 .shortcut-keycap41').count() == 8
        p.click('#customShortcutsGrid41 button[data-bind-action="fit"]')
        p.keyboard.press('q')
        assert p.inner_text('#customShortcutsGrid41 button[data-bind-action="fit"]').strip() == 'Q'
        p.click('#btnCloseShortcuts')
        p.reload()
        p.wait_for_selector('#previewMount svg')
        assert p.evaluate("getActiveShortcutMap41().fit === 'q'")
        p.keyboard.press('?')
        p.click('#btnResetShortcuts41')
        assert p.evaluate("getActiveShortcutMap41().fit === 'f'")
        p.click('#btnCloseShortcuts')

        # 3. Live stage hover preview restores cleanly without mutating saved state
        before_border = p.evaluate("stickers[0].borderStyle")
        p.hover('#featuredLooksGrid button[data-look]:nth-child(2)')
        p.wait_for_timeout(180)
        p.mouse.move(10, 10)
        p.wait_for_timeout(60)
        assert p.evaluate("stickers[0].borderStyle") == before_border

        assert not errors, errors
        print(entry, 'polish411 passed', flush=True)
        p.close()
    b.close()
