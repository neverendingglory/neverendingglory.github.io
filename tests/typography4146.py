"""Verify v41.46: Advanced Japanese typography (arched furigana, per-character transforms, inflated retro, metallic rings, manga impact, vertical banners, toy shop signage)."""
from browser_fixture import test_url
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import check_studio

check_studio.run_checks(root)

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html', 'dist/index.html', 'prism_seal_studio_bundled.html']:
        if not (root / entry).exists():
            continue
        p = b.new_page(viewport={'width': 1440, 'height': 900})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(test_url(root / entry))
        p.wait_for_selector('#previewMount svg')

        res = p.evaluate("""() => {
            const base = { ...stickers[ui.activeIdx], titleText: '怪獣王', reading29: 'かいじゅうおう', arch: 20, tategakiSide: 'left', tategakiText: '限定版' };
            const svgInf = renderStickerSVG({ ...base, titleEffect46: 'inflated', titleMetalRings46: 2, furiganaArch46: true, charTransforms46: [{ dx: 4, dy: -6, rot: 12 }] }, 't46a-');
            const svgManga = renderStickerSVG({ ...base, titleEffect46: 'manga-impact', tategakiStyle46: 'nobori' }, 't46b-');
            const svgShop = renderStickerSVG({ ...base, titleEffect46: 'shop-sign', tategakiStyle46: 'kanban' }, 't46c-');
            return {
                hasInflated: svgInf.includes('title-inflated-gloss') && svgInf.includes('title-metal-ring'),
                hasArchedFuri: svgInf.includes('furiArchPath') && svgInf.includes('furigana-ruby'),
                hasCharTransform: svgInf.includes('dx="4.0') && svgInf.includes('rotate="12.0'),
                hasManga: svgManga.includes('manga-impact-burst') && svgManga.includes('data-tategaki-style="nobori"'),
                hasShop: svgShop.includes('shop-sign-plaque') && svgShop.includes('data-tategaki-style="kanban"')
            };
        }""")
        assert all(res.values()), res
        assert not errors, errors
        print(entry, 'typography4146 passed', flush=True)
        p.close()
    b.close()
