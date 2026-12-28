#!/usr/bin/env python3
"""Verify v42.69: Header Card Phase 4 (Header Studio UX & Live Bag Context) — unified 8-tile Layout Archetypes gallery (5 Studio + 3 Classic), live Bag Mockup view inside Header Studio (flip front/back, bag finish, proportional staples), direct drag-to-nudge for art & title with Undo/Redo while preserving zoomed pan, and desktop/mobile 4-theme overflow safety."""
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import check_studio
from tests.browser_fixture import test_url

check_studio.run_checks(ROOT)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(16000)
    page.goto(test_url(ROOT / "index.html"))
    page.wait_for_selector("#previewMount svg")

    # 1. Open Header Studio -> verify 6 Curated Presets + unified 8 Layout Archetypes (5 Studio + 3 Classic)
    page.evaluate("() => openHeader42()")
    page.wait_for_selector("#studio42[open]")
    assert page.locator("#headerShowcase42 button[data-showcase]").count() == 6
    assert page.locator("#headerArchetypes42 button[data-design]").count() == 5
    assert page.locator("#headerArchetypes42 button[data-classic-layout]").count() == 3
    assert page.locator("#headerArchetypes42 svg").count() == 8
    assert page.evaluate("Array.from(document.querySelectorAll('#controls42 select')).every(s => s.selectedOptions[0]?.textContent)")

    # Click a Classic archetype tile and switch back to Retro Studio tile
    page.click('#headerArchetypes42 button[data-classic-layout="split-banner"]')
    assert page.evaluate("card.hcDesign42 === '' && card.hcFrontLayout === 'split-banner'")
    page.click('#headerArchetypes42 button[data-design="retro"]')
    assert page.evaluate("card.hcDesign42 === 'retro'")

    # 2. Switch to live Bag Mockup view -> verify header, staples, poly bag finish switch & flip
    page.click("#btnBagMockup42")
    page.wait_for_selector(".bag-mockup42")
    assert page.input_value("#face44") == "bag-mockup"
    assert page.locator(".bag-header-wrap42 svg").count() == 1
    assert page.locator(".bag-header-wrap42 .hc-staple-front").count() == page.evaluate("geometry42().positions.length")
    page.click('.bag-fin-group42 button[data-bag-fin="frosted"]')
    assert page.evaluate("card.hcBagFinish === 'frosted'")
    assert page.locator(".bag-body42.hc-poly-bag-frosted").count() == 1
    page.click("#btnFlipBag42")
    assert page.locator(".bag-header-wrap42 .hc-staple-back").count() == page.evaluate("geometry42().positions.length")
    # Toggle back to folded-front
    page.click("#btnBagMockup42")
    assert page.input_value("#face44") == "folded-front"

    # 3. Direct Drag-to-Nudge for Art (hcArtX42 / hcArtY42) & Title (hcY42) + Reset + Undo
    page.click("#btnNudgeHeader42")
    page.wait_for_selector("#nudgeBar42")
    box = page.locator("#art42").bounding_box()
    cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    page.mouse.move(cx, cy)
    page.mouse.down()
    page.mouse.move(cx + 42, cy - 28, steps=5)
    page.mouse.up()
    nudged_art = page.evaluate("() => ({ x: card.hcArtX42, y: card.hcArtY42 })")
    assert nudged_art["x"] > 0 and nudged_art["y"] < 0, nudged_art

    # Switch nudge target to Title and drag vertically
    page.click('#nudgeBar42 button[data-nudge-target="title"]')
    page.mouse.move(cx, cy)
    page.mouse.down()
    page.mouse.move(cx, cy + 26, steps=5)
    page.mouse.up()
    assert page.evaluate("card.hcY42 > 0")

    # Reset title offset and verify Undo restores it
    page.click("#btnNudgeReset42")
    assert page.evaluate("card.hcY42 === 0")
    page.click("#undo42")
    assert page.evaluate("card.hcY42 > 0")

    # Verify zoom-in still pans cleanly (tests/header444.py parity)
    page.click("#reset44 + button")
    assert page.inner_text("#reset44") == "150%"

    # 4. Desktop (1440px) & Mobile (390px) overflow check across all 4 themes
    for width in (1440, 390):
        page.set_viewport_size({"width": width, "height": 844})
        for theme in ("washi", "shiro", "sumi", "aizome"):
            page.evaluate("t => setStudioTheme(t)", theme)
            assert page.evaluate("document.querySelector('#studio42').scrollWidth <= document.querySelector('#studio42').clientWidth + 2"), (width, theme)

    page.click("#done42")
    assert not errors, errors
    print("header_ux4269 passed", flush=True)
    browser.close()
