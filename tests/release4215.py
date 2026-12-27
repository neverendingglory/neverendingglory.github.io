"""Offline regression checks for replacement, history, bleed and colourways."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    page.context.set_offline(True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((root / 'index.html').as_uri())
    page.wait_for_selector('#previewMount svg')
    page.wait_for_timeout(700)
    evaluate = page.evaluate
    assert evaluate("""() => {
      const original = buildSerializedStudioPayload();
      const before = getStickerArtUrl(stickers[0]);
      const load = data => applyLoadedStudioState(data, {replaceAssets:true});
      if (!before || !load(original)) return false;
      for (const bad of [{}, [], {stickers:[]}, {stickers:[null]}, {stickers:[{unrelated:1}]}, {...original,artAssets:{}}]) {
        if (load(bad) || before !== getStickerArtUrl(stickers[0])) return false;
      }
      commitHistoryNow();
      const changed = structuredClone(original);
      changed.headLibrary = [];
      for (const id of Object.keys(changed.artAssets)) changed.artAssets[id] = before + '#replacement';
      if (!load(changed) || headLibrary.length) return false;
      commitHistoryNow();
      performUndo();
      if (before !== getStickerArtUrl(stickers[0]) || headLibrary.length !== original.headLibrary.length) return false;
      performRedo();
      if (getStickerArtUrl(stickers[0]) !== before + '#replacement' || headLibrary.length) return false;
      performUndo();
      return true;
    }""")
    print('Project replacement and history passed')
    for card, pack in [(True, True), (False, True), (True, False), (False, False)]:
        sizes = evaluate("""async ([cards, packaging]) => {
          await ensureLib('JSZip','vendor/jszip.min.js');
          const download = downloadBlob;
          let blob;
          downloadBlob = b => { blob = b; };
          document.getElementById('chkCardBleed').checked = cards;
          ui.packBleed = packaging;
          ui.stickerBleed = true;
          ui.embedFonts = false;
          try {
            await exportCoordinatedReleaseZip50();
            const zip = await JSZip.loadAsync(blob);
            const sizes = [];
            for (const path of Object.keys(zip.files).sort()) {
              if (!/0[1-6]_.*svg$/.test(path)) continue;
              const xml = await zip.file(path).async('string');
              const el = new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;
              sizes.push(['width','height'].map(k => el.getAttribute(k)));
            }
            return sizes;
          } finally { downloadBlob = download; }
        }""", [card, pack])
        expected = [['52mm', '52mm']] * 2
        expected += [['69mm', '94mm'] if card else ['63mm', '88mm']] * 2
        expected += [['106mm', '86mm'], ['36mm', '116mm']] if pack else [['100mm', '80mm'], ['30mm', '110mm']]
        assert sizes == expected, (card, pack, sizes)
    print('All four card and packaging bleed combinations passed')
    source = evaluate("""async () => {
      stickers[0].cardOverride = cloneCardState(card);
      syncActiveCardBinding();
      const original = await saveCurrentAsNewProject('Original');
      studioPrompt = async () => 'GID';
      document.getElementById('btnCloneColourwayCurrent').click();
      return [original.id, card.hcColorway];
    }""")
    page.wait_for_function("card.hcColorway === 'GID' && !document.querySelector('#projectsModal[aria-busy=true]')")
    page.wait_for_function("document.querySelector('[data-pact=colourway]')")
    assert evaluate("""async ([id, old]) => {
      const first = await idbGetKey(id);
      const copy = await idbGetKey(activeProjectId);
      return activeProjectId !== id && first.stickers[0].cardOverride.hcColorway === old &&
        copy.card.hcColorway === 'GID' && copy.stickers[0].cardOverride.hcColorway === 'GID';
    }""", source)
    evaluate("""id => {
      studioPrompt = async () => 'Clear';
      document.querySelector('[data-pact=colourway][data-pid="'+id+'"]').click();
    }""", source[0])
    page.wait_for_function("card.hcColorway === 'Clear'")
    assert evaluate("""async ([id, old]) => {
      const first = await idbGetKey(id);
      const copy = await idbGetKey(activeProjectId);
      return first.stickers[0].cardOverride.hcColorway === old && copy.card.hcColorway === 'Clear' &&
        copy.stickers.every(st => st.colourway === 'Clear') && (await listSavedProjects()).length === 3;
    }""", source)
    print('Both colourway routes passed')
    assert not errors, errors
    browser.close()
