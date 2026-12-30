from playwright.sync_api import sync_playwright
from pathlib import Path
import os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width, height in [(1440,900),(390,844)]:
        p = browser.new_page(viewport=dict(width=width,height=height),offline=True,has_touch=width==390,is_mobile=width==390,reduced_motion='reduce')
        errors = []
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(6000)
        p.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri(),timeout=30000)
        p.wait_for_selector('#previewMount svg')
        p.evaluate("writeStudioPref('labFavTools76',['Print check','Foil'])")
        p.click('#workspaceTabs [data-workspace=Lab]')
        assert p.locator('[data-quick-tool76="Foil"]').count() == 1
        assert not p.locator('[data-quick-tool76="Print check"]').count()
        assert p.locator('.rooms63 article').count()==7
        for tool in ['Print check','Print run','ICC proof']:
            assert not p.locator(f'.rooms63 [data-tool="{tool}"]').count()
            assert p.locator(f'#labMobileMenu option[value="{tool}"]').evaluate('e=>e.hidden')
            assert p.locator(f'#labNavRail button[data-panel="{tool}"]').evaluate('e=>e.hidden')
        p.click('#workspaceTabs [data-workspace=Production]')
        for suffix, marker in [('Check','#proof22:enabled'),('Proof','#iccPreset81'),('Run','#runSheetPreview83 svg')]:
            p.click('#btnProdPrint'+suffix)
            p.wait_for_selector(marker)
            assert p.get_attribute('#workspaceTabs [data-workspace=Production]','aria-pressed') == 'true'
            assert not p.is_visible('#labMobileMenu') and not p.is_visible('#labToolSwitch')
            assert p.is_visible('.lab-crumb-cur76')
            p.click('#labClose')
            p.wait_for_selector('#btnProdPrint'+suffix)
        p.click('#btnProdPrintCheck')
        p.click('#workspaceTabs [data-workspace=Lab]')
        p.wait_for_selector('.rooms63')
        p.click('#labClose')
        p.click('#workspaceTabs [data-workspace=Create]')
        p.keyboard.press('Control+k')
        p.fill('#inpFinderQuery','ICC proof')
        assert 'Production' in p.inner_text('#finderResults [aria-selected=true]')
        assert p.eval_on_selector('#finderResults','e=>e.scrollWidth<=e.clientWidth+1')
        p.keyboard.press('Enter')
        p.wait_for_selector('#iccPreset81')
        assert 'Create' in p.inner_text('#labClose')
        p.click('#labClose')
        assert p.is_visible('#createStepNav')
        print(width,'passed',flush=True)
        assert not errors,errors
        p.close()
    browser.close()
