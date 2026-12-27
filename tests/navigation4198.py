"""Check single and multi-plate navigation, the layer drawer and Lab shortcuts offline."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = b.new_page(viewport=dict(width=1366, height=850))
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.context.set_offline(True)
    p.set_default_timeout(14000)
    p.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
    click = p.click
    visible = p.is_visible
    click('[data-workspace=Studio]')
    assert not visible('#headerLabGroup') and not visible('#seriesStripWrap91')
    assert visible('#headerActions #btnLabSearch') and visible('#headerModeStrip #explore')
    click('#toggleLayers98')
    click('#layerTitle98')
    assert visible('#sTitleText')
    for selector, panel in [('#btnLayers','Layers'),('#explore','Variations'),('#btnLabSearch','Search')]:
        click(selector)
        p.wait_for_selector('#pressLab[open]')
        assert p.input_value('#labMobileMenu') == panel
        click('#labClose')
    click('[data-workspace=Production]')
    assert not any(visible(i) for i in ['#seriesStripWrap91','#btnLayers','#explore','#headerLabGroup'])
    p.keyboard.press('Control+k')
    p.wait_for_selector('#pressLab[open]')
    assert p.input_value('#labMobileMenu') == 'Search'
    click('#labClose')
    click('#btnSeriesMenu')
    assert not visible('#btnComparePair')
    click('#btnDupCard')
    assert p.locator('#seriesStrip button:visible').count() == 2
    click('#addPlate98')
    assert p.locator('#seriesStrip button:visible').count() == 3
    for mode in ['Production','Studio','Create']:
        click('[data-workspace='+mode+']')
        for width in [1440, 390, 320]:
            p.set_viewport_size(dict(width=width,height=850))
            p.wait_for_timeout(200)
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'),(mode,width)
            assert visible('#seriesStrip') and visible('#btnLabSearch')
            if mode != 'Create':
                click('#btnSeriesMenu')
                assert visible('#btnComparePair') and visible('#btnAddCard')
                p.keyboard.press('Escape')
            else:
                assert visible('#headerLabGroup #btnLayers') and visible('#headerLabGroup #explore')
        print(mode, 'passed',flush=True)
    assert not errors,errors
    b.close()
