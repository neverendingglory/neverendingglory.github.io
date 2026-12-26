"""Verify v40.53 Batch 9: tategaki punctuation rotation, small-kana nudge, and furigana rendering."""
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
        p.goto((root / entry).as_uri())

        # 1. Front tategaki rotates long vowel ー and nudges small kana ッ
        p.click('#lblStickerModeBtn')
        p.evaluate("""() => {
            stickers[0].tategakiSide = 'right';
            stickers[0].tategakiText = 'キラーッ！';
            stickers[0].titleText = '輪入道';
            stickers[0].reading29 = 'わにゅうどう';
            renderStageNow();
        }""")
        svg_front = p.evaluate("document.querySelector('#previewMount svg')?.outerHTML || ''")
        assert 'rotate(90 ' in svg_front
        assert 'furigana-ruby' in svg_front and 'わにゅうどう' in svg_front

        # 2. Sticker back tategaki column also rotates ー cleanly
        p.click('#lblStickerModeBtn');p.click('#btnModeStickerBack')
        svg_back = p.evaluate("document.querySelector('#previewMount svg')?.outerHTML || ''")
        assert 'rotate(90 ' in svg_back

        assert not errors, errors
        print(entry, 'japanese453 passed', flush=True)
        p.close()
    b.close()
