"""Verify cross-workspace control values, history and dynamic Production labels offline."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page(viewport={'width':1440,'height':900})
    page.context.set_offline(True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((root/'index.html').as_uri())
    page.wait_for_selector('#previewMount svg')
    page.wait_for_timeout(600)
    run = page.evaluate
    assert run("""() => {
      const change = (el, value) => {
        el.value = value;
        el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));
      };
      const before = historyPast.length;
      change(sHoloStyle,'silver');
      if (selCreateFoil.value !== 'silver' || historyPast.length !== before+1) return false;
      change(selCreateFoil,'star38');
      if (sHoloStyle.value !== 'star38') return false;
      change(sBorderStyle,[...sBorderStyle.options].find(o=>o.value && o.value!==sBorderStyle.value).value);
      change(sTitleText,'HANA');
      change(cBrandLeft,'Hana Works');
      return sBorderStyle.value === selCreateBorder99.value &&
        simpleTitle20.value === 'HANA' && inpStudioBrand.value === 'Hana Works';
    }""")
    page.click('#workspaceTabs [data-workspace=Production]')
    page.wait_for_selector('#btnProdLayerWhite')
    run("applyPrintShopPreset('graphicjp')")
    assert run("btnProdLayerCut.ariaPressed==='true' && btnProdLayerCrops.ariaPressed==='true'")
    page.click('#btnProdLayerCut')
    assert run("!ui.cutContour && !chkCutContourCard.checked && !chkCutContourSticker.checked")
    run('performUndo()')
    assert run("btnProdLayerCut.ariaPressed==='true' && chkCutContourCard.checked")
    page.click('#btnProdLayerWhite')
    assert run("ui.previewWhiteMask && chkPreviewWhiteMask.checked && btnProdLayerWhite.ariaPressed==='true'")
    for lang in ['ja','zh-TW','zh-CN','ko','th','en']:
        run('lang=>setStudioLanguage(lang)',lang)
        labels = run('[btnProdLayerWhite.textContent,btnProdLayerCrops.textContent,outProdCost.textContent]')
        assert (labels[0]=='White Mask') == (lang=='en'), labels
        assert (labels[1]=='Crop Marks') == (lang=='en'), labels
        assert (' seals ' in labels[2]) == (lang=='en'), labels
        assert run("btnProdLayerCut.textContent==='CutContour' && btnProdLayerWhite.ariaPressed==='true'")
    assert not errors, errors
    print('Design mirrors and six Production languages passed')
    browser.close()
