"""Verify v41.77: Subtle interface animation (exact duration tokens for hover/tab/panel/modal/thumb/save/stamp, non-blocking hanko stamp confirmation on save & apply, prefers-reduced-motion compliance, zero artwork interference) across desktop & mobile layouts and all 4 themes."""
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

    # 1. Verify exact motion duration tokens
    tokens = p.evaluate("""() => {
        const cs = getComputedStyle(document.body);
        return {
            hover: cs.getPropertyValue('--hp-dur-hover').trim(),
            tab: cs.getPropertyValue('--hp-dur-tab').trim(),
            panel: cs.getPropertyValue('--hp-dur-panel').trim(),
            modal: cs.getPropertyValue('--hp-dur-modal').trim(),
            thumb: cs.getPropertyValue('--hp-dur-thumb').trim(),
            save: cs.getPropertyValue('--hp-dur-save').trim(),
            stamp: cs.getPropertyValue('--hp-dur-stamp').trim(),
        };
    }""")
    assert tokens == {
        'hover': '120ms',
        'tab': '160ms',
        'panel': '180ms',
        'modal': '200ms',
        'thumb': '120ms',
        'save': '250ms',
        'stamp': '220ms',
    }, tokens

    # 2. Verify hanko stamp confirmation triggers cleanly & is non-blocking (pointer-events: none)
    p.evaluate("() => playHankoStamp77('保', 'Project Saved')")
    p.wait_for_selector('#hankoStampOverlay77:not([hidden])')
    stamp_ok = p.evaluate("""() => {
        const el = document.getElementById('hankoStampOverlay77');
        const cs = getComputedStyle(el);
        return {
            sealText: el.querySelector('.hanko-stamp-seal77')?.textContent.trim(),
            labelText: el.querySelector('.hanko-stamp-lbl77')?.textContent.trim(),
            nonBlocking: cs.pointerEvents === 'none',
            artworkUnanimated: getComputedStyle(document.querySelector('#previewMount svg')).animationName === 'none',
        };
    }""")
    assert stamp_ok == {
        'sealText': '保',
        'labelText': 'Project Saved',
        'nonBlocking': True,
        'artworkUnanimated': True,
    }, stamp_ok

    # 3. Verify prefers-reduced-motion zeroes out motion tokens
    p.emulate_media(reduced_motion='reduce')
    red = p.evaluate("""() => {
        const cs = getComputedStyle(document.body);
        return [
            cs.getPropertyValue('--hp-dur-hover').trim(),
            cs.getPropertyValue('--hp-dur-modal').trim(),
            cs.getPropertyValue('--hp-dur-stamp').trim(),
        ];
    }""")
    assert red == ['0ms', '0ms', '0ms'], red
    p.emulate_media(reduced_motion='no-preference')

    # 4. Verify desktop (1440) and mobile (390) layouts with stamp active across all 4 themes
    for width in (1440, 390):
        p.set_viewport_size({'width': width, 'height': 900})
        for theme in ('washi', 'shiro', 'sumi', 'aizome'):
            p.evaluate('t => { setStudioTheme(t); playHankoStamp77("済", "Applied"); }', theme)
            assert p.evaluate('document.body.scrollWidth <= window.innerWidth + 2'), (width, theme)
        print(width, 'motion4177 passed', flush=True)

    assert not errors, errors
    b.close()
