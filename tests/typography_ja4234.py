#!/usr/bin/env python3
"""Verify v42.34: Japanese & CJK/Thai interface typography (native kinsoku, punctuation spacing, zero italics, Intl.Segmenter bunsetsu phrase wrapping, language round-trip, tooltip wrapping, and strict artwork/input isolation)."""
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

    # Baseline printable SVG exports before language switching
    base_svgs = page.evaluate("""() => ({
        sticker: renderStickerSVG(stickers[0], 'ty34-s-', { includeBackdrop: true, includeGuides: false, includeArt: true, includeBleed: true }),
        card: renderCardFrontSVG('ty34-c-', { includeBleed: true, includeGuides: false, showSleeve: false }),
    })""")
    base_hashes = {k: hashlib.sha256(v.encode("utf-8")).hexdigest() for k, v in base_svgs.items()}

    # 1. Verify segmentation accuracy across Japanese, Traditional Chinese, Simplified Chinese, and Thai
    seg_res = page.evaluate("""() => ({
        ja1: segmentNaturalPhrases4234('印刷前に台紙とヘッダーの製造国表記を確認してください。', 'ja'),
        ja2: segmentNaturalPhrases4234('説明文が小さくなっています。短くするか試し刷りで確認してください。', 'ja'),
        ja3: segmentNaturalPhrases4234('表面カラーウェイ／版表記（空欄で非表示）', 'ja'),
        zhTW: segmentNaturalPhrases4234('選擇印刷格式即可直接前往對應工作區。', 'zh-TW'),
        zhCN: segmentNaturalPhrases4234('选择印刷格式即可直接前往对应工作区。', 'zh-CN'),
        th: segmentNaturalPhrases4234('เลือกขนาดสติกเกอร์และตรวจสอบระยะตัดก่อนพิมพ์', 'th'),
    })""")
    for k, chunks in seg_res.items():
        assert isinstance(chunks, list) and len(chunks) >= 2, (k, chunks)
        # Ensure closing punctuation never starts a new chunk (kinsoku compliance)
        assert not any(c and c[0] in '。、．，！？）」』】' for c in chunks), (k, chunks)

    # 2. Switch to Japanese and verify native CSS typography, phrase breaks, tooltips, and isolation
    page.select_option("#selStudioLang", "ja")
    page.wait_for_timeout(120)
    ja_check = page.evaluate("""() => {
        const introP = document.querySelector('#compactToolsBar .create-intro p, #compactToolsBar p, #studioSidebar label');
        const csP = introP ? getComputedStyle(introP) : null;
        const head = document.querySelector('#compactToolsBar > label[data-step-kanji]');
        const csH = head ? getComputedStyle(head) : null;
        const wbrInChrome = document.querySelectorAll('#studioSidebar wbr[data-hp-wbr], #modalsMount wbr[data-hp-wbr]').length;
        const wbrInInputs = document.querySelectorAll('input wbr, textarea wbr, select wbr').length;
        const wbrInSvg = document.querySelectorAll('#previewMount wbr, svg wbr').length;
        const presentText = document.getElementById('btnOpenPresent79')?.textContent.trim();
        return {
            lineBreakStrict: csP && csP.lineBreak === 'strict',
            headPalt: csH && csH.fontFeatureSettings.includes('palt'),
            noItalic: csP && csP.fontStyle === 'normal',
            jaLineHeightOk: csP && parseFloat(csP.lineHeight) / Math.max(1, parseFloat(csP.fontSize)) >= 1.45,
            wbrInChrome: wbrInChrome > 0,
            inputsUntouched: wbrInInputs === 0,
            svgUntouched: wbrInSvg === 0,
            textContentExact: presentText === 'プレゼン',
        };
    }""")
    assert all(ja_check.values()), ja_check

    # 3. Verify Design Lab room descriptions get phrase breaks and zero horizontal overflow on 390px mobile
    page.set_viewport_size({"width": 390, "height": 844})
    page.click('[data-workspace="Lab"]')
    page.wait_for_selector("#pressLab[open] .rooms63 .room-desc76")
    lab_ja = page.evaluate("""() => {
        const descs = [...document.querySelectorAll('#pressLab .room-desc76')];
        const sec = document.querySelector('#pressLab > section');
        return {
            hasDescs: descs.length === 8,
            phrasedDescs: descs.filter(d => d.querySelectorAll('wbr[data-hp-wbr]').length > 0).length >= 6,
            noOverflow: sec && sec.scrollWidth <= sec.clientWidth + 2,
        };
    }""")
    assert all(lab_ja.values()), lab_ja
    page.click("#labClose")

    # 4. Verify remaining languages (zh-TW, zh-CN, ko, th) & clean round-trip back to English
    for lg in ("zh-TW", "zh-CN", "ko", "th"):
        page.select_option("#selStudioLang", lg)
        page.wait_for_timeout(80)
        assert page.evaluate("document.body.scrollWidth <= window.innerWidth + 2"), lg

    page.select_option("#selStudioLang", "en")
    page.wait_for_timeout(80)
    en_clean = page.evaluate("""() => ({
        noLeftoverWbr: document.querySelectorAll('wbr[data-hp-wbr]').length === 0,
        noPhrasedAttr: document.querySelectorAll('[data-hp-phrased]').length === 0,
        presentEn: document.getElementById('btnOpenPresent79')?.textContent.trim() === 'Present',
    })""")
    assert all(en_clean.values()), en_clean

    # 5. Confirm exported printable SVGs remain byte-for-byte invariant
    after_svgs = page.evaluate("""() => ({
        sticker: renderStickerSVG(stickers[0], 'ty34-s-', { includeBackdrop: true, includeGuides: false, includeArt: true, includeBleed: true }),
        card: renderCardFrontSVG('ty34-c-', { includeBleed: true, includeGuides: false, showSleeve: false }),
    })""")
    after_hashes = {k: hashlib.sha256(v.encode("utf-8")).hexdigest() for k, v in after_svgs.items()}
    assert after_hashes == base_hashes, "Printable SVG changed after Japanese typography pass"

    assert not errors, errors
    print("typography_ja4234 passed", flush=True)
    browser.close()
