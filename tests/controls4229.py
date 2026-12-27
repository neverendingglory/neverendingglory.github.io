"""Offline checks for the editing overlay, keyboard focus and export button lifecycle."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((ROOT / "index.html").as_uri())
    page.wait_for_selector("#previewMount svg")
    page.wait_for_selector(".art-h-nw", state="attached")
    for theme in ("washi", "shiro", "sumi", "aizome"):
        page.evaluate("theme => setStudioTheme(theme)", theme)
        page.keyboard.press("Tab")
        page.focus("#btnHeaderMenu")
        assert page.eval_on_selector("#btnHeaderMenu", """el =>
            el.matches(':focus-visible') && parseFloat(getComputedStyle(el).outlineWidth) >= 2
        """), theme
        for width in (1440, 390):
            page.set_viewport_size({"width": width, "height": 900})
            page.wait_for_selector(".art-h-nw", state="visible", timeout=5000)
            corners = page.eval_on_selector_all(".art-edit-handle:not(.art-h-rot)", """els =>
                els.filter(e => e.offsetWidth).map(el => {
                  const ink = getComputedStyle(el, '::before');
                  return [el.offsetWidth, el.offsetHeight, ink.width, ink.height];
                })""")
            assert len(corners) >= 4 and all(
                w >= 24 and h >= 24 and ink_w == ink_h == "11px"
                for w, h, ink_w, ink_h in corners
            ), (theme, width, corners)
        page.set_viewport_size({"width": 1440, "height": 900})

    # Mode changes queue stage rendering on the next animation frame.
    page.click("#lblStickerModeBtn")
    page.click("#btnModeStickerBack")
    page.wait_for_selector("#previewMount .art-edit-handle", state="detached")
    page.click("#lblStickerModeBtn")
    page.wait_for_selector("#previewMount .art-h-rot", state="visible")
    assert page.locator("#previewMount .art-edit-handle").count() >= 5

    # Exercise the same wrapper on both resolution paths without downloading a file.
    for fail in (False, True):
        states = page.evaluate("""async fail => {
            const btn = document.createElement('button');
            const label = document.createElement('span');
            label.textContent = 'Download';
            btn.append(label);
            document.querySelector('#studioSidebar').append(btn);
            btn.disabled = fail;
            if (fail) btn.setAttribute('aria-busy', 'false');
            let during;
            await runExportTask(btn, 'Working', async () => {
                await Promise.resolve();
                during = [btn.disabled, btn.getAttribute('aria-busy'), btn.textContent,
                          getComputedStyle(btn).cursor];
                if (fail) throw new Error('intentional test rejection');
            });
            const after = [btn.disabled, btn.getAttribute('aria-busy'), btn.firstChild === label];
            btn.remove();
            return [during, after];
        }""", fail)
        assert states == [[True, "true", "Working", "progress"],
                          [fail, "false" if fail else None, True]], states
    assert not errors, errors
    browser.close()
print("controls4229 passed")
