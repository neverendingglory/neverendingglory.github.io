"""Verify preview-only effect choices and synchronised album diagrams."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = b.new_page(viewport=dict(width=1360, height=900))
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(9000)
    p.context.set_offline(True)
    p.goto((root/'index.html').as_uri())
    p.wait_for_selector('#previewMount svg')
    p.click('#createStepNav button:nth-child(2)')
    p.fill('#simpleTitle20', 'KAIRA')
    p.click('[data-workspace=Lab]')
    for key, launcher, field, slider, apply in [
        ('Vintage print', None, 'vintagePrint49', '#vpAge49', '#vpApply49'),
        ('Colourways', '#btnVinylSim47', 'vinylSim47', '#vTrans47', '#vApply47'),
        ('Foil', '#btnFoilEditor48', 'foilEditor48', '#feAngle48', '#feApply48'),
    ]:
        p.click(f'.rooms63 .lab-tool-card-btn76[data-tool="{key}"]')
        if launcher:
            p.click('#colourOptions summary' if key == 'Colourways' else '.materialExtras summary')
            p.click(launcher)
        assert p.locator('.effectTiles65 button svg').count() >= 4
        original = p.evaluate('JSON.stringify(stickers[ui.activeIdx])')
        for index in range(4):
            tile = p.locator('.effectTiles65 button').nth(index)
            tile.click()
            assert tile.get_attribute('aria-pressed') == 'true'
            assert tile.get_attribute('aria-label') == p.inner_text('.compare65 span')
        p.click('.compare65 button:first-of-type')
        assert p.is_disabled(apply)
        p.click('.compare65 button:last-of-type')
        assert p.is_enabled(apply)
        p.press(slider, 'ArrowRight')
        assert p.inner_text('.compare65 span') == 'Custom'
        assert p.evaluate('JSON.stringify(stickers[ui.activeIdx])') == original
        p.locator('.effectTiles65 button').first.click()
        p.click(apply)
        assert p.evaluate('key => stickers[ui.activeIdx][key].enabled',field)
        print(key, 'passed')
        p.click('[data-workspace=Lab]')
    p.set_viewport_size(dict(width=390,height=844))
    p.select_option('#labMobileMenu','Sticker album')
    for key, count in [('a4-9',9),('b5-6',6),('a5-4',4),('a4-12',12)]:
        tile = p.locator(f'[data-format="{key}"]')
        assert tile.locator('i').count()==count
        tile.click()
        assert tile.get_attribute('aria-pressed')=='true'
        assert p.input_value('#albFmt59')==key
    p.select_option('#albFmt59','a5-4')
    assert p.get_attribute('[data-format="a5-4"]','aria-pressed')=='true'
    assert p.eval_on_selector('#pressLab section','el=>el.scrollWidth<=el.clientWidth+2')
    assert not errors, errors
    print('Album passed')
    b.close()
