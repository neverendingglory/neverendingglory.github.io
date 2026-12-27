"""Offline print preferences, history and style link regression tests."""
import base64
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'index.html').as_uri()
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    page.context.set_offline(True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url)
    page.wait_for_selector('#previewMount svg')
    page.wait_for_timeout(600)
    run = page.evaluate
    run("""() => {
      applyPrintShopPreset('graphicjp');
      const set = (id, value) => {
        const el = document.getElementById(id);
        el[el.type === 'checkbox' ? 'checked' : 'value'] = value;
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };
      set('chkCardBleed', false);
      set('selCardDpi', '300');
      set('selGangPaperSticker', 'letter');
      set('selProofPaper', 'letter');
      set('chkEmbedFontsCard', false);
      set('chkKitPerCard1', true);
    }""")
    prefs = run('buildSerializedStudioPayload().exportPrefs')
    assert prefs['stickerRes'] == '3000' and prefs['cardDpi'] == '300'
    assert prefs['gangPaper'] == 'letter' and not prefs['cardBleed'] and not prefs['embedFonts']
    assert all(prefs[k] for k in ['cutContour','outlineText','cropMarks','kitPerCardBacking'])
    run("""async () => {
      const data = JSON.parse(JSON.stringify(buildSerializedStudioPayload()));
      applyPrintShopPreset('mpc');
      if (!applyLoadedStudioState(data,{replaceAssets:true})) throw Error('restore failed');
      syncAllControls();
      await persistStudioState();
    }""")
    page.reload()
    page.wait_for_function("ui.printShopPreset === 'graphicjp'")
    assert run('buildSerializedStudioPayload().exportPrefs') == prefs
    assert run("""selProofPaper.value === 'letter' && selGangPaperCard.value === 'letter' && !chkCardBleed.checked &&
      selCardDpi.value === '300' && selStickerRes.value === '3000' && chkCutContourSticker.checked""")
    print('JSON and IndexedDB settings passed')
    run("applyPrintShopPreset('mpc')")
    mpc = run('buildSerializedStudioPayload().exportPrefs')
    run('performUndo()')
    assert run('buildSerializedStudioPayload().exportPrefs') == prefs
    assert run("!chkCardBleed.checked && selCardDpi.value === '300' && selStickerRes.value === '3000'")
    run('performRedo()')
    assert run('buildSerializedStudioPayload().exportPrefs') == mpc
    assert run("""() => {
      ui.mode = 'sticker-back';
      syncAllControls();
      const start = ui.stickerBackStock;
      btnShuffleStyle.click();
      const shuffled = ui.stickerBackStock;
      ui.deskSurface = 'mat';
      performUndo();
      if (start === shuffled || ui.stickerBackStock !== start || ui.deskSurface !== 'mat') return false;
      performRedo();
      if (ui.stickerBackStock !== shuffled) return false;
      const slit = ui.stickerBackSlit;
      btnTogglePeelSlit.click();
      if (ui.stickerBackSlit === slit) return false;
      performUndo();
      return ui.stickerBackSlit === slit;
    }""")
    print('Print preset, shuffle and slit history passed')
    link = run("""async () => {
      clearTimeout(autosaveTimer);
      Object.assign(stickers[0], {col1:'#123456', badgePrefix:'Keep', tategakiText:'自分', centerFillInvert:true});
      await saveCurrentAsNewProject('Original');
      Object.assign(stickers[0], {col1:'#abcdef', badgePrefix:'Other', tategakiText:'別', centerFillInvert:false});
      return buildStyleShareUrl();
    }""")
    page.goto('about:blank')
    page.goto(link)
    page.wait_for_function("stickers[0].col1 === '#abcdef'")
    page.wait_for_timeout(800)
    assert run("""async () => {
      const s = stickers[0];
      const original = await idbGetKey(activeProjectId);
      return !s.centerFillInvert && s.badgePrefix === 'Keep' && s.tategakiText === '自分' &&
        s.col1 === '#abcdef' && original.stickers[0].col1 === '#123456' && historyPast.length === 1;
    }""")
    run('performUndo()')
    assert run("stickers[0].col1 === '#123456' && stickers[0].centerFillInvert")
    run('performRedo()')
    assert run("stickers[0].col1 === '#abcdef'")
    page.goto('about:blank')
    payload = b'{"col1":"#abcdef","badgePrefix":"Overwrite","titleFillMode":"gold","titleText":"Other"}'
    page.goto(url + '#style=' + base64.b64encode(payload).decode())
    page.wait_for_function("stickers[0].titleFill === 'gold'")
    assert run("stickers[0].badgePrefix === 'Keep' && stickers[0].titleText !== 'Other' && stickers[0].centerFillInvert")
    print('Current and legacy style links passed')
    assert not errors, errors
    browser.close()
