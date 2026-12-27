#!/usr/bin/env python3
"""Verify v42.33: Traditional Japanese ornament system (hanko identity/confirmation, brass hairlines, asanoha workspace dividers, seigaiha/shippo occasional accents, paper fibres) across all 4 themes, desktop & mobile viewports, Design Lab header alignment, and strict artwork isolation."""
import hashlib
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
    page.set_default_timeout(12000)
    page.goto(test_url(ROOT / "index.html"))
    page.wait_for_selector("#previewMount svg")

    # Capture baseline printable SVG exports before cycling themes/ornaments
    base_svg = page.evaluate("""() => {
        const s = stickers[0];
        return {
            sticker: renderStickerSVG(s, 'orn-s-', { includeBackdrop: true, includeGuides: false, includeArt: true, includeBleed: true }),
            card: renderCardFrontSVG('orn-c-', { includeBleed: true, includeGuides: false, showSleeve: false }),
        };
    }""")
    base_hashes = {k: hashlib.sha256(v.encode("utf-8")).hexdigest() for k, v in base_svg.items()}

    theme_ornament_inks = {}
    for width in (1440, 390):
        page.set_viewport_size({"width": width, "height": 900})
        for theme in ("washi", "shiro", "sumi", "aizome"):
            page.evaluate("t => setStudioTheme(t)", theme)
            res = page.evaluate("""() => {
                const cs = getComputedStyle(document.body);
                const hdrAfter = getComputedStyle(document.getElementById('pressHeader'), '::after');
                const previewBg = getComputedStyle(document.getElementById('previewMount')).backgroundImage;
                const hanko = document.querySelector('#pressHeader .headerBrandMark > div:first-child');
                const hankoCs = hanko ? getComputedStyle(hanko) : null;
                return {
                    asanoha: cs.getPropertyValue('--hp-pat-asanoha').trim(),
                    seigaiha: cs.getPropertyValue('--hp-pat-seigaiha').trim(),
                    shippo: cs.getPropertyValue('--hp-pat-shippo').trim(),
                    fibre: cs.getPropertyValue('--hp-fibre').trim(),
                    brassRule: cs.getPropertyValue('--hp-brass-rule').trim(),
                    ornamentInk: cs.getPropertyValue('--hp-ornament-ink').trim(),
                    hankoRim: cs.getPropertyValue('--hp-hanko-rim').trim(),
                    tonboInk: cs.getPropertyValue('--hp-tonbo-ink').trim(),
                    hdrAsanohaActive: hdrAfter.backgroundImage.includes('linear-gradient') && parseFloat(hdrAfter.height) >= 5,
                    hankoVisible: Boolean(hankoCs && parseFloat(hankoCs.width) >= 24),
                    previewClean: previewBg === 'none',
                    noOverflow: document.body.scrollWidth <= window.innerWidth + 2,
                };
            }""")
            assert all(res.values()), (width, theme, res)
            theme_ornament_inks[theme] = (res["ornamentInk"], res["fibre"])

            # Verify printable SVG exports remain byte-for-byte invariant across themes
            cur_svg = page.evaluate("""() => {
                const s = stickers[0];
                return {
                    sticker: renderStickerSVG(s, 'orn-s-', { includeBackdrop: true, includeGuides: false, includeArt: true, includeBleed: true }),
                    card: renderCardFrontSVG('orn-c-', { includeBleed: true, includeGuides: false, showSleeve: false }),
                };
            }""")
            cur_hashes = {k: hashlib.sha256(v.encode("utf-8")).hexdigest() for k, v in cur_svg.items()}
            assert cur_hashes == base_hashes, (width, theme, "Artwork SVG changed under chrome theme switch")

        # Design Lab header alignment: #pressHeader::after hidden, #pressLab > header::after renders asanoha strip
        page.click('[data-workspace="Lab"]')
        page.wait_for_selector("#pressLab[open] .rooms63 article")
        lab_res = page.evaluate("""() => {
            const topAfter = getComputedStyle(document.getElementById('pressHeader'), '::after');
            const labHdr = document.querySelector('#pressLab > header');
            const labAfter = labHdr ? getComputedStyle(labHdr, '::after') : null;
            const labSec = document.querySelector('#pressLab > section');
            return {
                topHidden: topAfter.display === 'none' || topAfter.content === 'none',
                labAsanoha: Boolean(labAfter && labAfter.backgroundImage.includes('linear-gradient') && parseFloat(labAfter.height) >= 6),
                hdrHeightOk: Boolean(labHdr && labHdr.getBoundingClientRect().height >= 44),
                noLabOverflow: Boolean(labSec && labSec.scrollWidth <= labSec.clientWidth + 2),
            };
        }""")
        assert all(lab_res.values()), (width, lab_res)
        page.click("#labClose")

        # Ceremonial modal seigaiha accent on Start Screen without leaking into artwork
        page.click("#btnCreateStartScreen")
        page.wait_for_selector("#startScreenModal[open]")
        modal_res = page.evaluate("""() => {
            const head = document.querySelector('#startScreenModal > div > div:first-child');
            const after = head ? getComputedStyle(head, '::after') : null;
            const seal = document.querySelector('#startScreenModal .studio-dialog-seal');
            return {
                hasSeigaihaAccent: Boolean(after && after.backgroundImage.includes('radial-gradient') && parseFloat(after.height) >= 5),
                hasIdentityHanko: Boolean(seal && seal.textContent.trim() === '始'),
            };
        }""")
        assert all(modal_res.values()), (width, modal_res)
        page.click("#btnCloseStartScreen")

        print(f"{width}px ornaments4233 passed", flush=True)

    # Confirm all 4 themes maintain distinct coordinated ornament/fibre treatments
    assert len(set(theme_ornament_inks.values())) == 4, theme_ornament_inks
    assert not errors, errors
    browser.close()
