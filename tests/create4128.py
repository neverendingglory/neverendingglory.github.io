"""Test Create entry points, collection browsing, and palette behaviour."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html','dist/index.html','prism_seal_studio_bundled.html']:
        if not (root/entry).exists(): continue
        p=b.new_page(viewport=dict(width=1440,height=900))
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.context.set_offline(True)
        p.set_default_timeout(6000)
        p.goto((root/entry).as_uri())
        p.wait_for_selector('#previewMount svg')
        p.set_default_timeout(13000)
        if entry!='index.html':p.set_viewport_size(dict(width=390,height=850))
        C=p.click
        p.click('#createStepNav button:nth-child(2)')
        assert p.locator('#btnCreateUpload').bounding_box()['y']==p.locator('#btnCreateCharacterCreator').bounding_box()['y']
        assert not p.is_visible('#createArtPalettes')
        C('#createStepNav button:first-child')
        def looks():
            return p.eval_on_selector_all('#featuredLooksGrid button','els=>els.map(el=>el.dataset.look)')
        initial=looks()
        old=p.input_value('#sBorderStyle')
        seen=[]
        size=len(initial)
        for i in range((15+size-1)//size):
            seen.extend(looks())
            assert p.locator('#featuredLooksGrid .featured-mini-svg > svg').count()==len(looks())
            assert p.locator('#range128 i').nth(i).evaluate("el=>el.classList.contains('current')")
            if len(seen)<15: C('#next128')
        assert len(set(seen))==15 and p.is_disabled('#next128')
        assert p.input_value('#sBorderStyle')==old
        while not p.is_disabled('#prev128'): C('#prev128')
        assert looks()==initial
        assert not p.locator('#btnEditFeaturedLooks,#designFilter').count()
        C('#next128')
        C('#featuredLooksGrid button:first-child')
        p.wait_for_selector('#featuredLooksGrid button:first-child[aria-pressed=true]')
        assert not p.locator('#createPaletteSwatches,#palettes128').count()
        C('[data-workspace=Studio]');C('#btnModeKit');C('[data-stab=colors]')
        assert p.locator('#dentoshokuSwatches button:visible').count()==10
        C('#dentoshokuSwatches button:last-child')
        assert p.evaluate('stickers[ui.activeIdx].col1===DENTOSHOKU_SWATCHES.at(-1).col1')
        assert not errors,errors
        print(entry,'passed')
        p.close()
