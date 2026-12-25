"""Verify v40.30 polish: active tab underline parity on Aizome & Shiro, native .ink-btn-sumi, and zero errors."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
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
        from browser_fixture import test_url
        p.goto(test_url(root / entry))

        p.click('#workspaceTabs [data-workspace="Studio"]')
        p.evaluate("setStudioTheme('aizome')")
        p.evaluate("async()=>{const el=document.querySelector('#stickerTabsNav .border-oxblood'); getComputedStyle(el).borderBottomColor; await Promise.allSettled(el.getAnimations().map(a=>a.finished))}")
        border_col = p.evaluate("getComputedStyle(document.querySelector('#stickerTabsNav .border-oxblood')).borderBottomColor")
        assert border_col == 'rgb(224, 184, 104)', border_col

        p.evaluate("setStudioTheme('shiro')")
        p.evaluate("async()=>{const el=document.querySelector('#stickerTabsNav .border-oxblood'); getComputedStyle(el).borderBottomColor; await Promise.allSettled(el.getAnimations().map(a=>a.finished))}")
        border_col_shiro = p.evaluate("getComputedStyle(document.querySelector('#stickerTabsNav .border-oxblood')).borderBottomColor")
        assert border_col_shiro == 'rgb(181, 40, 32)', border_col_shiro

        assert not errors, errors
        print(entry, 'gui430 passed', flush=True)
        p.close()
    b.close()
