"""Check the guided workspace and all dashboard routes offline."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width in [1440, 390]:
        p = b.new_page(viewport={"width": width, "height": 900})
        p.context.set_offline(True)
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.set_default_timeout(5500)
        p.goto((root/"index.html").as_uri())
        p.wait_for_selector("#previewMount svg")
        click = p.click
        assert p.is_visible("#featuredLooksGrid") and not p.is_visible("#simpleTitle20")
        click("#createPager62 button:last-child")
        p.fill("#simpleTitle20", "KAIRA")
        click("#createPager62 button:last-child")
        p.fill("#inpCreateBadgeNum", "07")
        click("#previewBack62")
        assert p.is_visible("#btnModeSpread")
        click("#btnModeKit")
        assert not p.is_visible("#btnModeSpread")
        click("#createPager62 button:last-child")
        click("#moreFinish62 summary")
        assert p.is_visible("#btnCreatePreflight")
        click("#createStepNav button:first-child")
        assert p.input_value("#simpleTitle20") == "KAIRA"
        click("#lblStickerModeBtn")
        click("#btnModeStickerBack")
        click("#btnModeKit")
        click("[data-workspace=Lab]")
        assert p.locator(".rooms63 article").count() == 7
        assert p.locator(".rooms63").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        nav = p.locator("#labNavRail nav button:not([hidden])").evaluate_all("bs=>bs.map(b=>b.dataset.panel)")
        links = p.locator(".rooms63 [data-tool]:not(.roomArt63)").evaluate_all("bs=>bs.map(b=>b.dataset.tool)")
        assert len(nav) == len(links) == 29 and sorted(nav) == sorted(links)
        if width == 1440:
            p.select_option("#selStudioLang","ja")
            p.wait_for_selector('.rooms63 h2:has-text("デザイン工房")')
            p.select_option("#selStudioLang","en")
            p.fill("#inpLabFilter","foil")
            assert 0 < p.locator(".rooms63 article:visible").count() < 7
            p.fill("#inpLabFilter","")
        for key in links if width == 1440 else ["Templates","Sticker album","Builder"]:
            print(width,key,flush=True)
            click(f'.rooms63 [data-tool="{key}"]:not(.roomArt63)')
            assert p.input_value("#labMobileMenu") == key
            p.wait_for_timeout(150)
            assert not errors, errors
            if width == 1440:
                click("#labHome63")
            else:
                p.select_option("#labMobileMenu","Home")
        click("#labClose")
        assert p.input_value("#simpleTitle20") == "KAIRA"
        assert not errors, errors
        print(width, "passed")
        p.close()
    b.close()
