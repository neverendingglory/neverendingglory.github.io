"""Check control geometry and theme changes without network access."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for entry in ("index.html", "dist/index.html", "prism_seal_studio_bundled.html"):
        page = browser.new_page(viewport={"width": 1440, "height": 850})
        page.context.set_offline(True)
        page.set_default_timeout(8000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("requestfailed", lambda r: errors.append(r.url[:100]))
        page.goto((root / entry).as_uri())
        page.wait_for_selector("#previewMount svg")
        page.evaluate("document.fonts.ready")
        def fits(selector):
            rows = page.locator(selector).evaluate_all("""els => els.filter(e=>e.clientWidth)
              .map(e=>[e.id || e.innerText, e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight])""")
            assert rows and all(x<=2 and y<=2 for _,x,y in rows), (entry,theme,width,rows)
        for theme in ("washi","sumi","shiro","aizome"):
            page.locator(f'[data-theme-pick="{theme}"]').evaluate("el=>el.click()")
            assert page.get_attribute("body","data-theme")==theme
            for width in (320,390,1440):
                page.set_viewport_size({"width":width,"height":850})
                page.wait_for_timeout(160)
                fits("#headerLabGroup,#headerLabGroup button,#btnShuffleStyle")
                assert page.evaluate("headerLabGroup.getBoundingClientRect().right<=btnShuffleStyle.getBoundingClientRect().left+1")
                for mode,selector in (("Studio","#shapeVisualTiles button"),("Production",".prod-layer-pill")):
                    page.click(f'#workspaceTabs [data-workspace="{mode}"]')
                    page.wait_for_selector(selector)
                    fits(selector)
                    if mode=="Studio":
                        assert page.locator("#shapeVisualTiles").evaluate("el=>el.children[0].offsetTop===el.children[1].offsetTop")
                    if mode=="Production" and width==1440:
                        btn=page.locator('#btnProdLayerCut')
                        assert btn.evaluate("el=>getComputedStyle(el,'::before').content")=="none"
                        state=btn.get_attribute("aria-pressed")
                        btn.click()
                        assert btn.get_attribute("aria-pressed")!=state
                        btn.click()
                        assert btn.get_attribute("aria-pressed")==state
                page.click('#workspaceTabs [data-workspace="Create"]')
        assert not errors,errors[:3]
        print(entry,"passed")
        page.close()
    browser.close()
