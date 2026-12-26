"""Run after bundle.py and deploy.py."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os

root = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for entry in ['index.html', 'dist/index.html', 'prism_seal_studio_bundled.html']:
        p = browser.new_page(viewport=dict(width=1400, height=850), has_touch=True)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.context.set_offline(True)
        p.set_default_timeout(10000)
        p.goto((root/entry).as_uri())
        p.wait_for_selector('#previewMount svg')

        def wait():
            p.wait_for_timeout(380)

        def plate():
            return p.locator('.specimen-mount').first.bounding_box()

        def xy(r, u=.5, v=.5):
            return (r['x']+r['width']*u, r['y']+r['height']*v)

        def centered():
            wait()
            desk = xy(p.locator('#stageScroll').bounding_box())
            kit = xy(p.locator('#previewMount').bounding_box())
            assert max(abs(a-b) for a,b in zip(desk, kit)) < 2, (desk, kit)

        centered()
        x,y = xy(plate(), .41, .52)
        p.mouse.move(x,y)
        p.keyboard.down('Control')
        p.mouse.wheel(0,-120)
        p.keyboard.up('Control')
        wait()
        ax,ay = xy(plate(), .41, .52)
        assert abs(ax-x)<2 and abs(ay-y)<2, (x,y,ax,ay)
        old = p.inner_text('#zoomLabel')
        p.click('#zoomLabel')
        centered()
        assert old == p.inner_text('#zoomLabel')
        p.click('#lblStickerModeBtn')
        centered()
        p.click('#panDesk')
        x,y = xy(plate())
        prev = p.input_value('#sArtX')
        p.mouse.move(x,y)
        p.mouse.down()
        p.mouse.move(x+56,y+26,steps=4)
        p.mouse.up()
        wait()
        assert abs(xy(plate())[0]-x-56)<2 and prev == p.input_value('#sArtX')
        grip = p.locator('#sidebarResizer')
        old = int(grip.get_attribute('aria-valuenow'))
        grip.press('Shift+ArrowRight')
        wait()
        assert int(grip.get_attribute('aria-valuenow')) == old+1 and p.input_value('#sArtX') == prev
        r = p.locator('#stageScroll').bounding_box()
        p.mouse.dblclick(r['x']+35,r['y']+90)
        centered()
        assert p.get_attribute('#lblStickerModeBtn','aria-pressed') == 'true'
        p.click('#panDesk')
        x,y = xy(plate())
        oldY = p.input_value('#sArtY')
        p.mouse.move(x,y)
        p.keyboard.down('Shift')
        p.mouse.down()
        p.mouse.move(x+52,y+17,steps=5)
        p.mouse.up()
        p.keyboard.up('Shift')
        wait()
        assert p.input_value('#sArtY') == oldY and p.input_value('#sArtX') != prev
        assert not errors, errors
        print(entry, 'passed')
        p.close()
    browser.close()
