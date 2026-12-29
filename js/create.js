'use strict';

function mountCreateSidebar(box, open) {
  box.innerHTML = `<label><span class="create-step-title85">Design</span></label>
 <div id="featuredLooksGrid"></div>
 <div class="previewBar128"><button type="button" id="prev128"><span class="yabane prev" aria-hidden="true"></span></button>
 <output id="range128" aria-live="polite"></output><button type="button" id="next128"><span class="yabane" aria-hidden="true"></span></button></div>
 <div class="create-quick-look">
  <div class="quick-look-row"><span>Background</span><div id="createBgPills" class="quick-look-pills"></div></div>
  <div class="quick-look-row"><span>Foil stock</span><select id="selCreateFoil" aria-label="Quick foil stock"></select></div>
  <div id="foilSamples97" role="group"></div>
  <div class="quick-look-row"><label for="selCreateBorder99">Border</label><select id="selCreateBorder99"></select></div>
  <div id="borderSamples99" role="group"></div>
  <div class="create-btn-row" id="createMoreDesignRow85"><button id="btnOpenFoil">Foil</button><button id="btnOpenBorders">Borders</button></div>
  <div class="quick-look-row"><span>Palette</span><div id="createPaletteSwatches" class="quick-look-swatches"></div></div>
 </div>
 <button id="btnBrowseCollections">Browse all 15 collections</button>
 <div class="create-design-actions85"><button id="btnSurpriseStyle">Surprise me</button><button id="btnSaveStyle">Save style</button></div>
 <label for="simpleTitle20"><span class="create-step-title85">Character</span></label>
 <div class="create-btn-row art-entry128"><button type="button" id="btnCreateUpload">Upload artwork</button>
 <button type="button" id="btnCreateCharacterCreator" class="create-creator-btn" title="Mix and match heads, chibi bodies, costumes, props, and SFX stamps in Character Creator">Character creator</button>
 <button type="button" id="btnChooseStarter"><span></span><span aria-hidden="true"></span></button>
 </div>
 <div class="create-btn-row art-helpers85"><button id="btnCreateAutoFit" title="Auto-trim, centre, and fit character artwork inside the seal">Auto-fit art</button><button id="btnCreateAutoMatch" title="Sample 4 curated colourways from your artwork">Auto-match colours</button></div>
 <div id="createArtPalettes" class="create-art-palettes" hidden></div>
 <div class="create-grid-2">
  <div><label class="create-field-lbl" for="simpleTitle20">Character name <em class="scope-badge">Plate</em></label><input aria-label="Character name" id="simpleTitle20" maxlength="20" autocomplete="off"></div>
  <div><label class="create-field-lbl" for="inpCreateBadgeNum">Seal No. <em class="scope-badge">Plate</em></label><input aria-label="Seal number" id="inpCreateBadgeNum" maxlength="6" autocomplete="off"></div>
 </div>
 <label class="create-field-lbl" for="inpCreateJpName">Japanese name / Kanji (optional) <em class="scope-badge">Plate</em></label>
 <input aria-label="Japanese character name" id="inpCreateJpName" maxlength="16" placeholder="e.g. 輪入道 / 怪獣" autocomplete="off">
 <div class="create-grid-2">
  <div><label class="create-field-lbl" for="inpStudioBrand">Store / brand <em data-card-scope class="scope-badge scope-series">Series</em></label><input id="inpStudioBrand" autocomplete="organization"></div>
  <div><label class="create-field-lbl" for="inpCreateSeriesName">Series name <em data-card-scope class="scope-badge scope-series">Series</em></label><input id="inpCreateSeriesName" maxlength="28" autocomplete="off"></div>
 </div>
 <label><span class="create-step-title85">Seal back</span></label>
 <div id="simpleGuide"></div>
 <label><span class="create-step-title85">Finish</span></label>
 <button id="btnDownloadSticker">Download seal PNG</button>
 <button type="button" id="btnCreateTransparent"></button>
 <small id="createPngInfo"></small>
 <button type="button" id="createBackPng"></button>
 <button type="button" id="createPairZip"></button>
 <button type="button" id="createPackaging"></button>`;
  labEl('btnCreateUpload').style.setProperty('--chrome-ico', studioIconMask('Upload'));
  labEl('btnDownloadSticker').style.setProperty('--chrome-ico', studioIconMask('Save'));
  function getFeaturedLooks() {
    const saved = readStudioPref('featuredLooks', [11, 0, 5]);
    const clean = Array.isArray(saved)
      ? saved.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < STUDIO_COLLECTIONS.length)
      : [];
    return [...new Set([...clean,11,0,5])].slice(0,3);
  }
  let page128 = 0;
  let pageSize128 = phoneHeader73.matches ? 2 : 3;
  function resizeCollections() {
    const first = page128 * pageSize128;
    pageSize128 = phoneHeader73.matches ? 2 : 3;
    page128 = Math.floor(first / pageSize128);
    renderFeaturedLooks();
  }
  phoneHeader73.addEventListener('change', resizeCollections);
  const collectionOrder = () => {
    return [...new Set([...getFeaturedLooks(), ...STUDIO_COLLECTIONS.keys()])];
  };
  const previous128 = labEl('prev128'), next128 = labEl('next128');
  function browse128(change) {
    const list = collectionOrder();
    const pages = Math.max(1, Math.ceil(list.length / pageSize128));
    page128 = (page128 + change + pages) % pages;
    renderFeaturedLooks();
  }
  previous128.onclick = () => browse128(-1);
  next128.onclick = () => browse128(1);
  function renderFeaturedLooks() {
    const host = labEl('featuredLooksGrid');
    if (!host) return;
    const previous = [...host.children];
    const active = stickers[ui.activeIdx];
    const ordered = collectionOrder();
    const pages = Math.max(1, Math.ceil(ordered.length / pageSize128));
    if (page128 >= pages) page128 = 0;
    const first = page128 * pageSize128;
    const end = Math.min(first + pageSize128, ordered.length);
    const rangeEl = labEl('range128');
    rangeEl.setAttribute('aria-label', (page128 + 1) + ' / ' + pages);
    if (rangeEl.childElementCount !== pages) {
      rangeEl.replaceChildren(...Array.from({length: pages}, () => document.createElement('i')));
    }
    [...rangeEl.children].forEach((dot, index) => dot.classList.toggle('current', index === page128));
    previous128.disabled = page128 === 0;
    next128.disabled = end >= ordered.length;
    while (host.children.length > end - first) host.lastElementChild.remove();
    for (const i of ordered.slice(first, end)) {
      const [ja, en] = STUDIO_COLLECTIONS[i];
      const patch = buildCollectionTheme(i, active);
      const previewModel = { ...active, ...effectiveLook(active, patch) };
      const isActiveLook =
        active &&
        active.borderStyle === patch.style.borderStyle &&
        String(active.col1 || '').toLowerCase() === String(patch.style.col1 || '').toLowerCase();
      const applyLook = () => {
        // Preserve any typing still waiting for its own undo entry.
        if (historyDebounceTimer !== null) commitHistoryNow();
        writeStudioPref('lastTheme', i);
        applyStylePatch(buildCollectionTheme(i, stickers[ui.activeIdx]));
      };
      const button = makeLabButton('', applyLook);
      button.dataset.look = i;
      button.setAttribute('aria-pressed', String(!!isActiveLook));
      button.title = pickEnJa('Apply ' + en + ' (' + ja + ')', ja + '（' + en + '）を適用');
      const miniSvg = renderStickerSVG(previewModel, 'featthumb-' + i + '-' + (++pressSequence) + '-', {
        includeBackdrop: true,
        includeArt: true,
      });
      const primaryName = pickEnJa(en, ja);
      const secondaryName = pickEnJa(ja, en);
      const secondaryLang = studioLang === 'ja' ? 'en' : 'ja';
      button.innerHTML =
        '<div class="featured-mini-svg">' + miniSvg +
        '</div>' +
        '<span class="look-label42"><b class="look-primary42">' + escXml(primaryName) + '</b><em class="look-sub42" lang="' + secondaryLang + '">' + escXml(secondaryName) + '</em></span>';
      const old = previous.shift();
      // Keep keyboard focus and pointer targets stable while refreshing artwork.
      if (old && old.dataset.look === button.dataset.look) {
        old.innerHTML = button.innerHTML;
        old.onclick = applyLook;
        old.setAttribute('aria-pressed', String(!!isActiveLook));
      } else if (old) old.replaceWith(button);
      else host.append(button);
    }
  }
  const lookLabel = labEl('featuredLooksGrid')?.previousElementSibling;
  if (lookLabel) {
    const shortcuts = document.createElement('div');
    shortcuts.className = 'design-shortcuts';
    for (const [tab, label] of [
      ['Compare foils', pickEnJa('Compare foils','箔を比較')],
      ['Borders', pickEnJa('Compare borders','枠を比較')],
    ]) {
      const link = makeLabButton(label, () => open(tab));
      link.type = 'button';
      link.dataset.compareTool = tab;
      shortcuts.append(link);
    }
    lookLabel.after(shortcuts);
  }
  let refreshTimer;
  let lastSignature;
  const grid = labEl('featuredLooksGrid');
  const collectionsRow = document.createElement('div');
  collectionsRow.className = 'create-btn-row catalogue-row128';
  labEl('btnBrowseCollections').before(collectionsRow);
  collectionsRow.append(catalogueButton87('createCatalogue', () => openLooks87()), labEl('btnBrowseCollections'));
  window.scheduleFeaturedLooksRefresh = () => {
    if (!grid.isConnected || document.body.classList.contains('is-lab-page')) return;
    const active = stickers[ui.activeIdx];
    if (!active) return;
    const signature = JSON.stringify([studioLang, ui.activeIdx, active], (_k, v) =>
      typeof v === 'string' && v.length > 256 ? v.length + ':' + v.slice(0, 32) + v.slice(-16) : v
    );
    clearTimeout(refreshTimer);
    if (lastSignature === signature) return;
    refreshTimer = setTimeout(() => {
      if (!grid.isConnected) return;
      lastSignature = signature;
      renderFeaturedLooks();
    },180);
  };
  renderFeaturedLooks();
  const business = labEl('inpStudioBrand');
  business.value = card.brandLeft;
  business.oninput = () => {
    const old = card.brandLeft;
    const name = business.value;
    // Keep matching branding in sync, preserving independent Studio edits.
    if (card.backTitle === old) {
      card.backTitle = labEl('cBackTitle').value = name;
      userEditedFields.add('backTitle');
    }
    const maker = card.credits?.[0];
    if (maker && !maker.linkedTitle20 && maker.value === old) {
      maker.value = name;
      renderCreditsEditor();
    }
    for (const st of activeBrandPlates()) if (st.plateText === old) st.plateText = name;
    labEl('sPlateText').value = stickers[ui.activeIdx].plateText;
    labEl('cBrandLeft').value = name;
    labEl('cBrandLeft').dispatchEvent(new Event('input', { bubbles: true }));
  };
  const title = labEl('simpleTitle20');
  title.value = stickers[ui.activeIdx].titleText;
  title.oninput = () => {
    if (typeof normalizeHalfwidthKana98 === 'function' && /[｡-ﾟ]/.test(title.value)) {
      title.value = normalizeHalfwidthKana98(title.value);
    }
    labEl('sTitleText').value = title.value;
    labEl('sTitleText').dispatchEvent(new Event('input', { bubbles: true }));
    if (typeof window.scheduleFeaturedLooksRefresh === 'function') window.scheduleFeaturedLooksRefresh();
  };
  const starter = labEl('btnChooseStarter');
  starter.lastElementChild.innerHTML = getLabToolIconSvg76('Character library', 22);
  starter.onclick = () => window.openCharacters84('gallery');
  const creatorBtn = labEl('btnCreateCharacterCreator');
  if (creatorBtn) creatorBtn.onclick = () => window.openCharacters84('builder');
  labEl('btnCreateUpload').onclick = () => labEl('inpArtFile').click();
  // Automatic artwork fitting (capped at 80% so the monster name stays full-size)
  labEl('btnCreateAutoFit').onclick = async () => {
    const s = stickers[ui.activeIdx];
    if (!hasStickerArt(s)) return toast('Upload artwork or build a character first');
    const needsTrim = !s.artAutoTrim;
    s.artAutoTrim = true;
    const trimEl = labEl('sArtAutoTrim');
    if (trimEl) trimEl.checked = true;
    if (needsTrim && typeof processHeadArt === 'function') {
      await processHeadArt(s);
    }
    await Promise.all([loadActiveFonts(),refreshHeadBounds(s)]);
    if (stickers[ui.activeIdx]!==s) return;
    fitDefaultHead(s);
    syncAllControls();
    renderStage();
    commitHistoryNow();
    toast(`Fitted artwork (${s.artScale}%)`);
  };

  // Automatic colour matching from active head artwork with pinned swatch lock (v40.66)
  const artPalBox = labEl('createArtPalettes');
  const pinnedSwatches = { gold: false, accent: false };
  const applySampledPalette = (pal) => {
    const s = stickers[ui.activeIdx];
    if (!s || !pal) return;
    const patch = { col1: pal.col1, col2: pal.col2 };
    if (!pinnedSwatches.accent) patch.accent = pal.accent;
    if (pal.gold && !pinnedSwatches.gold) patch.gold = pal.gold;
    Object.assign(s, patch);
    syncAllControls();
    renderStage();
    commitHistoryNow();
  };
  labEl('btnCreateAutoMatch').onclick = async (e) => {
    const s = stickers[ui.activeIdx];
    const artUrl = getStickerArtUrl(s);
    if (!artUrl) return toast('Upload or pick a monster head first');
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      const suggestions = await samplePaletteSuggestionsFromHead(artUrl);
      if (!suggestions.length) return toast('Could not sample colours from this image');
      applySampledPalette(suggestions[0]);
      if (artPalBox) {
        artPalBox.replaceChildren();
        artPalBox.hidden = false;
        suggestions.forEach((pal, idx) => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'art-pal-chip';
          chip.dataset.palId = pal.id;
          chip.setAttribute('aria-pressed', String(idx === 0));
          chip.innerHTML = `<span class="art-pal-dots"><i style="background:${pal.col1}"></i><i style="background:${pal.col2}"></i><i style="background:${pal.gold}"></i></span><span>${escXml(pal.label)}</span>`;
          chip.onclick = () => {
            artPalBox.querySelectorAll('.art-pal-chip').forEach((b) => b.setAttribute('aria-pressed', 'false'));
            chip.setAttribute('aria-pressed', 'true');
            applySampledPalette(pal);
          };
          artPalBox.append(chip);
        });
        const pinRow = document.createElement('div');
        pinRow.className = 'art-pal-pins';
        for (const [key, lbl] of [
          ['gold', 'Keep Gold'],
          ['accent', 'Keep Ink'],
        ]) {
          const pinBtn = document.createElement('button');
          pinBtn.type = 'button';
          pinBtn.className = 'art-pal-pin';
          pinBtn.dataset.pinKey = key;
          pinBtn.setAttribute('aria-pressed', String(pinnedSwatches[key]));
          pinBtn.textContent = `📌 ${lbl}`;
          pinBtn.onclick = () => {
            pinnedSwatches[key] = !pinnedSwatches[key];
            pinBtn.setAttribute('aria-pressed', String(pinnedSwatches[key]));
          };
          pinRow.append(pinBtn);
        }
        const looksBtn = document.createElement('button');
        looksBtn.type = 'button';
        looksBtn.id = 'btnCreateFourLooks';
        looksBtn.className = 'art-pal-looks';
        looksBtn.textContent = '4 Looks →';
        looksBtn.onclick = () => open('Variations');
        pinRow.append(looksBtn);
        artPalBox.append(pinRow);
      }
      toast('Sampled 4 colourways from artwork');
    } catch (err) {
      showLabError(err);
    } finally {
      btn.disabled = false;
    }
  };

  // Editable sticker number, optional Japanese name, and series name
  const badgeInp = labEl('inpCreateBadgeNum');
  badgeInp.oninput = () => {
    stickers[ui.activeIdx].badgeNum = badgeInp.value;
    const sb = labEl('sBadgeNum');
    if (sb) sb.value = badgeInp.value;
    renderSeriesStrip();
    renderStage();
    scheduleHistoryCommit();
  };

  const jpInp = labEl('inpCreateJpName');
  jpInp.oninput = () => {
    const s = stickers[ui.activeIdx];
    if (typeof normalizeHalfwidthKana98 === 'function' && /[｡-ﾟ]/.test(jpInp.value)) {
      jpInp.value = normalizeHalfwidthKana98(jpInp.value);
    }
    s.kanjiText = jpInp.value;
    s.jpName29 = jpInp.value;
    const sk = labEl('sKanjiText');
    if (sk) sk.value = jpInp.value;
    loadActiveFonts().then(renderStage);
    scheduleHistoryCommit();
  };

  const suggestion = document.createElement('button');
  suggestion.type = 'button';
  suggestion.id = 'kanaSuggestion';
  suggestion.hidden = true;
  jpInp.after(suggestion);
  function suggestKana() {
    const romaji = title.value.normalize('NFKC').trim().toLowerCase();
    let kana = '';
    if (window.wanakana && /^[a-z]+(?:[ '-][a-z]+)*$/.test(romaji)) {
      kana = wanakana.toKatakana(romaji);
    }
    // Don't offer partial conversions, truncated names or existing lettering.
    suggestion.hidden = !kana || /[a-z]/i.test(kana) || kana.length > jpInp.maxLength || kana === jpInp.value.trim();
    suggestion.dataset.kana = kana;
    const prior = jpInp.value.trim();
    suggestion.textContent = pickLocaleLabel(['Use katakana','カタカナを使う','使用片假名','使用片假名','가타카나 사용','ใช้คาตากานะ']) + '　' + (prior ? prior + ' → ' : '') + kana;
  }
  title.addEventListener('input', suggestKana);
  jpInp.addEventListener('input', suggestKana);
  suggestion.onclick = () => {
    suggestKana();
    if (suggestion.hidden) return;
    jpInp.value = suggestion.dataset.kana;
    jpInp.dispatchEvent(new Event('input', {bubbles:true}));
    jpInp.focus({preventScroll:true});
  };
  const seriesInp = labEl('inpCreateSeriesName');
  seriesInp.oninput = () => {
    if (!Array.isArray(card.credits)) card.credits = [];
    let row = card.credits.find((r) => /series/i.test(r.label || ''));
    if (!row) {
      row = { label: 'SERIES:', value: '' };
      card.credits.push(row);
    }
    row.value = seriesInp.value;
    renderCreditsEditor();
    renderStage();
    scheduleHistoryCommit();
  };

  // Simple background pills
  const bgBox = labEl('createBgPills');
  for (const [val, lbl] of [
    ['holo', 'Foil'],
    ['transparent', 'Clear'],
    ['white', 'White'],
    ['black', 'Black'],
  ]) {
    const b = makeLabButton(lbl, () => {
      stickers[ui.activeIdx].backdrop = val;
      syncAllControls();
      renderStage();
      commitHistoryNow();
    });
    b.type = 'button';
    b.dataset.bg = val;
    bgBox.append(b);
  }

  // Simple foil dropdown synced with #sHoloStyle
  const foilQuick = labEl('selCreateFoil');
  function populateCreateFoils() {
    const src = labEl('sHoloStyle');
    if (!src || !foilQuick) return;
    foilQuick.replaceChildren();
    for (const opt of src.options) {
      if (!opt.value || opt.value === 'custom21') continue;
      foilQuick.add(new Option(opt.textContent, opt.value));
    }
    foilQuick.value = stickers[ui.activeIdx]?.holoStyle || 'prism';
  }
  populateCreateFoils();
  foilQuick.onchange = () => {
    const s = stickers[ui.activeIdx];
    s.backdrop = 'holo';
    s.holoStyle = foilQuick.value;
    const src = labEl('sHoloStyle');
    if (src) src.value = foilQuick.value;
    syncAllControls();
    renderStage();
    commitHistoryNow();
  };

  // Browsing either catalogue leaves the active seal and undo history untouched.
  function sampleRow99(row, select, field, dataKey, arrows, signature, draw) {
    const size = 4;
    let page = 0, previousSelection = '', previousPage = '';
    function arrow(delta) {
      const button = makeLabButton(delta < 0 ? '‹' : '›', () => {
        const count = Math.ceil(select.options.length / size);
        if (!count) return;
        page = (page + delta + count) % count;
        refresh(stickers[ui.activeIdx]);
      });
      button.type = 'button';
      row.append(button);
      return button;
    }
    const prev = arrow(-1);
    const chips = Array.from({ length: size }, () => {
      const chip = makeLabButton('', () => {
        select.value = chip.dataset[dataKey];
        select.onchange();
      });
      chip.type = 'button';
      row.append(chip);
      return chip;
    });
    const next = arrow(1);
    function refresh(s) {
      const options = select.options;
      if (!options.length) return;
      const active = field !== 'holoStyle' || s.backdrop === 'holo';
      const selection = [ui.activeIdx, active, s[field]].join('/');
      if (selection !== previousSelection) {
        page = Math.floor(Math.max(0, select.selectedIndex) / size);
        previousSelection = selection;
      }
      const key = JSON.stringify([page, studioLang, options.length, ...signature(s)]);
      if (previousPage !== key) {
        [prev, next].forEach((button, i) => {
          button.title = pickLocaleLabel(arrows[i]);
          button.setAttribute('aria-label', button.title);
        });
        row.setAttribute('aria-label', select.previousElementSibling.textContent + ' · ' + (page + 1) + '/' + Math.ceil(options.length / size));
        chips.forEach((chip, i) => {
          const opt = options[page * size + i];
          chip.hidden = !opt;
          if (!opt) return;
          chip.dataset[dataKey] = opt.value;
          chip.title = opt.textContent;
          chip.setAttribute('aria-label', chip.title);
          chip.innerHTML = draw(s, opt.value, i);
          chip.firstElementChild.setAttribute('preserveAspectRatio', 'xMidYMid slice');
          chip.firstElementChild.setAttribute('aria-hidden', 'true');
        });
        previousPage = key;
      }
      for (const chip of chips)
        chip.setAttribute('aria-pressed', String(active && !chip.hidden && chip.dataset[dataKey] === s[field]));
    }
    return refresh;
  }
  const syncSamples = sampleRow99(labEl('foilSamples97'), foilQuick, 'holoStyle', 'stock', [
    ['Previous foils','前の箔','上一組箔紙','上一组箔纸','이전 포일','ฟอยล์ก่อนหน้า'],
    ['Next foils','次の箔','下一組箔紙','下一组箔纸','다음 포일','ฟอยล์ถัดไป']
  ], s => [s.col1, s.foilTint30, s.foilLift38], (s, holoStyle, i) =>
    buildFoilSampleSvg97({ holoStyle, col1: s.col1, foilTint30: s.foilTint30, foilLift38: s.foilLift38 }, 'quickFoil97-' + i + '-'));

  const borderQuick = labEl('selCreateBorder99');
  borderQuick.onchange = () => {
    const s = stickers[ui.activeIdx];
    if (!borderQuick.value) return;
    // Plain rails hide the chosen pattern. Keep any individually selected corners.
    s.borderStyle = borderQuick.value;
    s.layoutMode = 'band';
    syncAllControls();
    renderStage();
    commitHistoryNow();
  };
  const syncBorderSamples = sampleRow99(labEl('borderSamples99'), borderQuick, 'borderStyle', 'border', [
    ['Previous borders','前の飾り枠','上一組邊框','上一组边框','이전 테두리','กรอบก่อนหน้า'],
    ['Next borders','次の飾り枠','下一組邊框','下一组边框','다음 테두리','กรอบถัดไป']
  ], s => [s.gold, s.accent], (s, value, i) => {
    const id = 'quickBorder99-' + i;
    const ink = escXml(s.accent || '#29211f');
    const paper = escXml(s.gold || '#eac568');
    return `<svg viewBox="0 0 60 40"><defs>${buildCutlerPatternDef(id, value, ink, ink, 23, 1.7)}</defs>
      <rect width="60" height="40" fill="${paper}"/><rect width="60" height="40" fill="url(#${id})"/></svg>`;
  });
  function syncBorder99(s) {
    if (borderQuick.dataset.lang !== studioLang || !borderQuick.options.length) {
      borderQuick.previousElementSibling.textContent = pickLocaleLabel(['Border','飾り枠','邊框','边框','테두리','กรอบ']);
      localizePatternSelect(borderQuick);
      borderQuick.dataset.lang = studioLang;
    }
    borderQuick.value = s.borderStyle;
    syncBorderSamples(s);
  }

  // Quick Dentōshoku colour palette swatches
  const palBox = labEl('createPaletteSwatches');
  for (const sw of DENTOSHOKU_SWATCHES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'quick-look-swatch';
    b.title = sw.name + ' (' + sw.jp + ')';
    b.setAttribute('aria-label',b.title);
    const strip = document.createElement('span');
    strip.className = 'palette-ink-strip';
    for (const key of ['col1','col2','accent','gold']) {
      const ink = document.createElement('i');
      ink.style.backgroundColor = sw[key];
      strip.append(ink);
    }
    const caption = document.createElement('span');
    caption.textContent = sw.jp+' '+sw.name;
    b.append(strip,caption);
    b.onclick = () => {
      Object.assign(stickers[ui.activeIdx], {
        col1: sw.col1,
        col2: sw.col2,
        accent: sw.accent,
        gold: sw.gold,
        colourway: sw.name,
      });
      syncAllControls();
      renderStage();
      commitHistoryNow();
      toast('Palette: ' + sw.name);
    };
    palBox.append(b);
  }
  const expand128 = document.createElement('button');
  expand128.id='palettes128';
  expand128.type='button';
  expand128.setAttribute('aria-controls',palBox.id);
  palBox.before(expand128);
  function showPalettes128(expanded) {
    palBox.classList.toggle('short128',!expanded);
    expand128.setAttribute('aria-expanded',String(expanded));
    expand128.textContent = expanded ?
      pickLocaleLabel(['Fewer palettes','閉じる','收起','收起','접기','ย่อ'])+' −' :
      pickLocaleLabel(['All palettes','全配色','所有配色','所有配色','모든 팔레트','จานสีทั้งหมด'])+' ('+palBox.childElementCount+') +';
  }
  expand128.onclick=()=>showPalettes128(palBox.classList.contains('short128'));
  showPalettes128(false);
  const custom = document.createElement('div');
  custom.id = 'createCustomInks';
  palBox.parentElement.after(custom);
  custom.before(inkLibraryButton("createInkLibrary"));
  const channels = [
    ['col1','sCol1',['Primary','主色','主色','主色','기본색','สีหลัก']],
    ['col2','sCol2',['Secondary','副色','次色','次色','보조색','สีรอง']],
    ['accent','sAccent',['Accent','差し色','點綴色','点缀色','강조색','สีเน้น']],
    ['gold','sGold',['Gold','金色','金色','金色','금색','สีทอง']],
  ];
  for (const [key,id,labels] of channels) {
    const label = document.createElement('label');
    const colour = document.createElement('input');
    colour.type = 'color';
    colour.id = id+'QuickInk';
    const caption = document.createElement('span');
    label.append(colour,caption);
    custom.append(label);
    colour.oninput = () => {
      const source = labEl(id);
      source.value = colour.value;
      source.dispatchEvent(new Event('input',{bubbles:true}));
      syncInks(stickers[ui.activeIdx]);
    };
  }
  function syncInks(st) {
    for (const [key,id,labels] of channels) {
      const colour = labEl(id+'QuickInk');
      colour.value = st[key] || labEl(id).value;
      colour.title = colour.value;
      colour.nextElementSibling.textContent = pickLocaleLabel(labels);
    }
    for (const [i,b] of [...palBox.children].entries()) {
      const sw = DENTOSHOKU_SWATCHES[i];
      b.setAttribute('aria-pressed',String(channels.every(([key])=>st[key]?.toLowerCase()===sw[key].toLowerCase())));
    }
  }

  // Share Studio's ranges, font lists, render handlers and undo history.
  const adjustments = [];
  const adjustmentLabels = [];
  function addAdjustments(anchor, heading, fields) {
    const group = document.createElement('details');
    group.className = 'create-more-box85 seal-adjust';
    const caption = document.createElement('summary');
    group.append(caption);
    adjustmentLabels.push([caption, heading]);
    for (const [id, labels, unit = ''] of fields) {
      const source = labEl(id);
      const select = source.tagName === 'SELECT';
      const field = document.createElement(select ? 'select' : 'input');
      field.id = 'create-' + id;
      const label = document.createElement('label');
      label.htmlFor = field.id;
      const text = document.createElement('span');
      label.append(text);
      adjustmentLabels.push([text, labels]);
      const value = document.createElement('span');
      if (!select) {
        field.type = 'range';
        for (const key of ['min','max','step']) field[key] = source[key];
        // Create is remounted on workspace changes. Studio owns the reset value.
        field.addEventListener('dblclick', e => {
          e.stopImmediatePropagation();
          source.dispatchEvent(new MouseEvent('dblclick'));
        });
        label.append(value);
      }
      const event = select ? 'change' : 'input';
      field.addEventListener(event, () => {
        source.value = field.value;
        source.dispatchEvent(new Event(event, { bubbles: true }));
        value.textContent = source.value + unit;
      });
      group.append(label, field);
      adjustments.push(() => {
        if (id === 'sHoloTexture') {
          field.hidden = label.hidden = stickers[ui.activeIdx].backdrop !== 'holo';
        }
        if (select && (field.options.length !== source.options.length ||
            field.dataset.lang !== studioLang || field.options[field.selectedIndex]?.value !== source.value)) {
          field.replaceChildren(...Array.from(source.children, el => el.cloneNode(true)));
          field.dataset.lang = studioLang;
        }
        if (field.value !== source.value) field.value = source.value;
        if (!select && value.textContent !== field.value + unit) value.textContent = field.value + unit;
      });
    }
    anchor.after(group);
    if (anchor.id === 'createMoreDesignRow85') group.append(anchor);
  }
  addAdjustments(labEl('createMoreDesignRow85'), ['Foil & border settings','箔と枠の調整','箔與邊框設定','箔与边框设置','박 및 테두리 설정','ตั้งค่าฟอยล์และกรอบ'], [
    ['sHoloTexture',['Foil texture','箔の質感','箔紋理','箔纹理','박 질감','พื้นผิวฟอยล์']],
    ['sBorderW',['Border width','枠の太さ','邊框寬度','边框宽度','테두리 너비','ความกว้างกรอบ'],'×'],
    ['sPatternDens',['Pattern density','模様の密度','圖案密度','图案密度','패턴 밀도','ความหนาแน่นลาย'],'×'],
    ['sCornerScale',['Corner size','角飾りのサイズ','角飾大小','角饰大小','모서리 크기','ขนาดมุม'],'×'],
  ]);
  addAdjustments(labEl('createArtPalettes'), ['Adjust artwork','絵柄の調整','調整圖像','调整图像','이미지 조정','ปรับภาพ'], [
    ['sArtScale',['Size','サイズ','大小','大小','크기','ขนาด'],'%'],
    ['sArtX',['Horizontal position','左右位置','水平位置','水平位置','가로 위치','ตำแหน่งแนวนอน']],
    ['sArtY',['Vertical position','上下位置','垂直位置','垂直位置','세로 위치','ตำแหน่งแนวตั้ง']],
    ['sArtRot',['Rotation','回転','旋轉','旋转','회전','หมุน'],'°'],
  ]);
  addAdjustments(suggestion, ['Lettering','文字の調整','文字設定','文字设置','글자 설정','ตัวอักษร'], [
    ['sTitleFont',['Name font','名前の書体','名稱字型','名称字体','이름 글꼴','แบบอักษรชื่อ']],
    ['sTitleSize',['Name size','名前のサイズ','名稱大小','名称大小','이름 크기','ขนาดชื่อ']],
    ['sArch',['Curve','アーチ','弧度','弧度','곡률','ความโค้ง']],
    ['sKanjiFont',['Japanese font','日本語の書体','日文字型','日文字体','일본어 글꼴','แบบอักษรญี่ปุ่น']],
  ]);
  box.syncSealAdjustments = () => adjustments.forEach(sync => sync());
  window.syncCreatePane = () => {
    if (!business.isConnected) return;
    const s = stickers[ui.activeIdx];
    if (!s) return;
    box.syncSealAdjustments();
    if (title.value !== s.titleText) title.value = s.titleText;
    if (business.value !== card.brandLeft) business.value = card.brandLeft;
    if (box.revealControl66) describeStep();
    for(const badge of box.querySelectorAll('[data-card-scope]')) {
      const own = isActiveCardIndependent();
      badge.classList.toggle('scope-series',!own);
      badge.textContent = own ? 'Plate' : 'Series';
    }
    if (badgeInp && document.activeElement !== badgeInp) badgeInp.value = s.badgeNum || '';
    if (jpInp && document.activeElement !== jpInp) jpInp.value = s.kanjiText || s.jpName29 || '';
    suggestKana();
    const serRow = Array.isArray(card.credits) ? card.credits.find((r) => /series/i.test(r.label || '')) : null;
    if (seriesInp && document.activeElement !== seriesInp) seriesInp.value = serRow ? serRow.value : '';
    if (foilQuick) {
      if (!foilQuick.options.length || foilQuick.dataset.lang!==studioLang) {populateCreateFoils();foilQuick.dataset.lang=studioLang;}
      foilQuick.value = s.holoStyle || 'prism';
      syncSamples(s);
      syncBorder99(s);
    }
    syncInks(s);
    for (const b of bgBox.children) {
      b.setAttribute('aria-pressed', String(b.dataset.bg === (s.backdrop || 'transparent')));
    }
  };
  window.syncCreatePane();
  for (const [id, tab] of Object.entries({
    btnBrowseCollections: 'Collections',
    btnOpenBorders: 'Borders',
    btnOpenFoil: 'Foil',
  }))
    labEl(id).onclick = () => open(tab);
  labEl('btnSurpriseStyle').onclick = btnSurpriseStyle;
  labEl('btnSaveStyle').onclick = saveCurrentStyle;
  let tour = labEl('createGuide');
  if (!tour) {
    tour = document.createElement('details');
    tour.id = 'createGuide';
    tour.innerHTML = '<summary>Quick guide</summary><p></p>';
    labEl('btnOpenQuickTour').before(tour);
  }
  const jumps = document.createElement('nav');
  jumps.id = 'createStepNav';
  jumps.setAttribute('aria-label',pickEnJa('Create steps','作成手順'));
  const steps = [
    ['featuredLooksGrid',['Design','デザイン','風格','风格','스타일','สไตล์']],
    ['btnCreateUpload',['Character','キャラクター','角色','角色','캐릭터','ตัวละคร']],
    ['simpleGuide',['Seal back','裏面','背面','背面','뒷면','ด้านหลัง']],
    ['btnDownloadSticker',['Finish','仕上げ','完成','完成','마무리','เสร็จสิ้น']],
  ];
  const headings = [...box.querySelectorAll(':scope > label:not(.create-field-lbl)')];
  const syncGuide = mountSealGuide(labEl('simpleGuide'));
  headings[1].classList.add('sr-only-create');
  labEl('btnDownloadSticker').after(labEl('createBackPng'), labEl('createPairZip'));
  labEl('createPackaging').onclick = () => {
    document.querySelector('#workspaceTabs [data-workspace=Studio]').click();
    labEl('btnModeCardFront').click();
  };
  const kanjiSteps = ['壱', '弐', '参', '肆'];
  headings.forEach((h, i) => { if (kanjiSteps[i]) h.dataset.stepKanji = kanjiSteps[i]; });
  // Keep existing inputs and listeners mounted. Direct-child selectors also
  // drive translations, theme styling and the collection picker.
  const stage = document.querySelector('main.workbench-desk');
  let index = -1;
  for (const child of box.children) {
    if (headings.includes(child)) index++;
    if (index >= 0) child.dataset.createPanel = index;
  }

  const artBar = document.createElement('div');
  artBar.id = 'designArt95';
  artBar.dataset.createPanel = '0';
  artBar.innerHTML = '<button type="button"><img alt=""><span></span></button><button type="button"></button>';
  const [editArt, uploadArt] = artBar.children;
  editArt.onclick = () => selectStep(1, true);
  uploadArt.onclick = () => labEl('btnCreateUpload').click();
  const footer = document.createElement('div');
  footer.id = 'createPager62';
  const previous = makeLabButton('', () => selectStep(selected-1, true));
  const next = makeLabButton('', () => selectStep(selected+1, true));
  previous.type = next.type = 'button';
  footer.append(previous,next);
  let selected = Number(box.dataset.lastStep || 0);
  const visited = new Set();
  function describeStep() {
    const s = stickers[ui.activeIdx];
    if (selected === 2) syncGuide();
    const labels = steps.map(([,names]) => pickLocaleLabel(names));
    const name = s?.titleText || labels[1];
    const src = s && getStickerArtUrl(s);
    const thumb = editArt.firstElementChild;
    thumb.hidden = !src;
    if (src && thumb.getAttribute('src') !== src) thumb.src = src;
    editArt.lastElementChild.textContent = name;
    editArt.title = labels[1] + ' · ' + name;
    editArt.setAttribute('aria-label', editArt.title);
    uploadArt.hidden = !!src;
    artBar.classList.toggle('has-art', !!src);
    uploadArt.textContent = pickLocaleLabel(['Upload artwork','原画を追加','上傳圖片','上传图片','그림 업로드','อัปโหลดภาพ']);
    previous.hidden = !selected;
    next.hidden = selected === 3;
    previous.replaceChildren();
    if (selected) previous.append(previous128.firstElementChild.cloneNode(), ' ' + labels[selected-1]);
    next.replaceChildren();
    if (selected < 3) next.append(labels[selected+1] + ' ', next128.firstElementChild.cloneNode());
    headings.forEach((h, i) => {
      const span = h.querySelector('.create-step-title85');
      if (span && labels[i]) span.textContent = labels[i];
    });
    Array.from(jumps.children).forEach((b,i)=>{
      b.setAttribute('aria-current', i===selected ? 'step' : 'false');
      b.setAttribute('aria-label', (i+1)+' / 4 · '+labels[i]);
      b.textContent = (i<selected && visited.has(i)?'✓ ': (i+1)+' ')+labels[i];
    });
  }
  // Keep phone positions on the workspace node across sidebar rebuilds.
  const positions75 = box.phonePositions75 ||= new Map();
  function selectStep(i, move) {
    const phone = phoneHeader73.matches;
    if (phone && move) {
      if (i===selected) positions75.delete(selected);
      else positions75.set(selected, window.scrollY);
    }
    if (move && ((i === 2 && ui.mode === 'sticker') || (i < 2 && ui.mode === 'sticker-back'))) labEl('btnModeKit').click();
    visited.add(selected);
    selected = Math.max(0,Math.min(3,i));
    box.dataset.lastStep = selected;
    for (const child of box.querySelectorAll(':scope > [data-create-panel]'))
      child.classList.toggle('step-away62',Number(child.dataset.createPanel)!==selected);
    describeStep();
    if (!move) return;
    if (phone) {
      const target=positions75.get(selected) ?? Math.min(window.scrollY,labEl('pressHeader').offsetHeight);
      window.scrollTo({top:target,behavior:'instant'});
    } else box.scrollTop = 0;
    jumps.children[selected].focus({preventScroll:true});
    if (!phone && box.scrollHeight <= box.clientHeight && jumps.getBoundingClientRect().top < 0)
      jumps.scrollIntoView({block:'start'});
  }
  steps.forEach((_,i)=>{
    const jump = makeLabButton('',()=>selectStep(i,true));
    applyToolIcon(jump,['Colourways','Builder','Series names','Save'][i]);
    jump.type = 'button';
    jumps.append(jump);
  });
  box.prepend(jumps, artBar);
  box.append(footer);
  box.revealControl66 = el => {
    const det = el.closest('details');
    if (det && box.contains(det)) det.open = true;
    const panel = el.closest('[data-create-panel]');
    if (panel && box.contains(panel) && Number(panel.dataset.createPanel) !== selected)
      selectStep(Number(panel.dataset.createPanel), false);
  };
  selectStep(selected,false);
  for (const [id,key] of Object.entries({
    btnCreateCharacterCreator:'Builder', btnCreateAutoFit:'Fit', btnCreateAutoMatch:'Colourways', btnBrowseCollections:'Collections',
    btnSurpriseStyle:'Variations',
    btnOpenBorders:'Borders', btnOpenFoil:'Foil', createPackaging:'Releases'
  })) applyToolIcon(labEl(id),key);
  const ro = new ResizeObserver(() => {
    const pinned = getComputedStyle(stage).position==='sticky' ? stage.offsetHeight + (parseFloat(getComputedStyle(stage).top)||0) : 0;
    jumps.style.setProperty('--stage-offset',pinned+'px');
  });
  ro.observe(stage);
  box.teardownCreateSteps = () => {
    delete box.syncSealAdjustments;
    phoneHeader73.removeEventListener('change', resizeCollections);
    ro.disconnect();
    delete box.revealControl66;
    delete box.teardownCreateSteps;
  };
  window.localizeCreateExtras = () => {
    if (!jumps.isConnected) return;
    for (const [node, labels] of adjustmentLabels) node.textContent = pickLocaleLabel(labels);
    box.syncSealAdjustments();
    labEl('btnCreateTransparent').textContent = pickLocaleLabel(['Transparent front PNG','透過PNG（背景なし）','透明 PNG（無背景）','透明 PNG（无背景）','투명 PNG · 배경 없음','PNG โปร่งใส · ไม่มีพื้นหลัง']);
    labEl('createPngInfo').textContent = '2048 × 2048 px · ' + pickLocaleLabel(['No bleed','塗り足しなし','無出血','无出血','재단 여백 없음','ไม่มีระยะตัดตก']);
    labEl('btnDownloadSticker').textContent = pickLocaleLabel(['Download front PNG','シールPNGをダウンロード（プレビュー）','貼紙 PNG（預覽）','贴纸 PNG（预览）','씰 PNG · 미리보기','PNG สติกเกอร์ · ตามภาพตัวอย่าง']);
    labEl('createBackPng').textContent = pickLocaleLabel(['Download back PNG','裏面 PNG','背面 PNG','背面 PNG','뒷면 PNG','ด้านหลัง PNG']);
    labEl('createPairZip').textContent = pickLocaleLabel(['Download both sides (ZIP)','両面を保存 (ZIP)','下載雙面 (ZIP)','下载双面 (ZIP)','양면 저장 (ZIP)','ดาวน์โหลดทั้งสองด้าน (ZIP)']);
    labEl('createPackaging').textContent = pickLocaleLabel(['Create matching packaging','パッケージを作成','製作包裝','制作包装','포장 만들기','สร้างบรรจุภัณฑ์']);
    renderFeaturedLooks();
    tour.querySelector('p').textContent = pickEnJa('Choose a design, add your character, then customise the seal back and download both sides.', 'デザインとキャラクターを選び、裏面を編集して両面を保存します。');
    previous128.setAttribute('aria-label',pickLocaleLabel(['Previous looks','前のスタイル','上一組','上一组','이전 스타일','แบบก่อนหน้า']));
    next128.setAttribute('aria-label',pickLocaleLabel(['Next looks','次のスタイル','下一組','下一组','다음 스타일','แบบถัดไป']));
    showPalettes128(!palBox.classList.contains('short128'));
    starter.firstChild.textContent = pickLocaleLabel(['Browse characters','キャラクターを選ぶ','瀏覽角色','浏览角色','캐릭터 찾기','เลือกตัวละคร']);
    if (creatorBtn) creatorBtn.textContent = pickLocaleLabel(['Character Creator','キャラクター作成','角色製作器','角色制作器','캐릭터 제작기','สร้างตัวละคร']);
    describeStep();
    syncBorder99(stickers[ui.activeIdx]);
    syncInks(stickers[ui.activeIdx]);
  };
  window.localizeCreateExtras();
  tour.open = readStudioPref('guide', false);
  tour.ontoggle = () => writeStudioPref('guide', tour.open);
  labEl('createBackPng').onclick = labEl('createPairZip').onclick =
  labEl('btnCreateTransparent').onclick = labEl('btnDownloadSticker').onclick = async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      const i = ui.activeIdx,
        s = stickers[i],
        name = pressName(s, i);
      if (btn.id === 'createBackPng') {
        downloadBlob(await makeStickerBackPng(i,2048,false), name + '_back.png');
        return;
      }
      if (btn.id === 'createPairZip') {
        await ensureLib('JSZip','vendor/jszip.min.js');
        const zip = new JSZip();
        zip.file(name + '_front.png', await makeStickerPng(i,2048,false,false,true));
        zip.file(name + '_back.png', await makeStickerBackPng(i,2048,false));
        downloadBlob(await zip.generateAsync({type:'blob'}),name + '_both.zip');
        return;
      }
      const transparent = btn.id === 'btnCreateTransparent';
      const blob = await makeStickerPng(i, 2048, false, transparent, true);
      downloadBlob(blob, name + (transparent ? '_transparent.png' : '_sticker.png'));
    } catch (err) {
      showLabError(err);
    } finally {
      btn.disabled = false;
    }
  };
}
function renderStudioFinder(area, open, previousQuery = '') {
  area.innerHTML =
    '<input type="search" id="inpFinderQuery" placeholder="Search tools, settings or styles" aria-label="Search"><div id="finderResults"></div>';
  const input = labEl('inpFinderQuery'),
    rows = [];
  input.placeholder = pickLocaleLabel([
    'Search tools, settings or styles',
    'ツール・設定・スタイルを検索',
    '搜尋工具、設定或風格',
    '搜索工具、设置或风格',
    '도구, 설정 또는 스타일 검색',
    'ค้นหาเครื่องมือ การตั้งค่า หรือสไตล์',
  ]);
  const leave = action => () => {
    labEl('pressLab').close();
    action();
  };
  const view = pickLocaleLabel(['View','表示','檢視','视图','보기','มุมมอง']);
  const workspace = pickLocaleLabel(['Workspace','作業画面','工作區','工作区','작업 공간','พื้นที่ทำงาน']);
  const commands = [
    ['btnModeHeader', 'Header Studio', 'folded bag packaging sofubi ヘッダー 台紙', openHeader42],
    ['btnModeOfuda', 'Ofuda & Senjafuda Studio', 'talisman strip box seal お札 千社札', openOfudaStudio],
  ];
  for (const [id,name,keywords,launch] of commands) {
    const button = labEl(id);
    if (!button) continue;
    rows.push([studioLang === 'en' ? name : button.textContent.trim() + ' · ' + name,
      keywords, leave(() => { button.click(); launch(); }), view]);
  }
  rows.push([
    pickEnJa('Character Creator', 'キャラクター作成 · Character Creator'),
    'builder yokai chibi body props parts キャラクター作成 妖怪',
    () => open('Builder'),
    'Design Lab',
  ]);
  rows.push([
    pickEnJa('Tuck-Box Dieline Studio', '箱ダイラインスタジオ · Tuck-Box Dieline Studio'),
    'blind box cube packaging dieline cutcontour 箱 展開図',
    leave(() => { if (typeof openBoxStudio99 === 'function') openBoxStudio99(); }),
    view,
  ]);
  rows.push([pickEnJa('Asset Library', '素材ライブラリ · Asset Library'), "assets library artwork logos borders crests patterns palettes materials foil 素材 原画 ロゴ 枠 家紋 地紋 配色", leave(() => openAssetLibrary89('artwork')), view]);
  rows.push([inkLibraryTitle(), "inks colours colors palette dentoshoku traditional japanese 日本の伝統色", leave(() => openInkLibrary()), view]);
  rows.push([catalogueLabel87(), "catalog catalogues swipe templates looks gallery collections 見本帳",leave(() => openLooks87()),view]);
  for (const button of document.querySelectorAll('#headerViewModes .mode-btn')) {
    if (!commands.some(([id]) => button.id === id)) {
      rows.push([button.textContent.trim(), button.dataset.mode, leave(() => button.click()), view]);
    }
  }
  for (const button of document.querySelectorAll('#workspaceTabs button[data-workspace]')) {
    if (button.dataset.workspace !== 'Lab') rows.push([button.textContent.trim(),button.dataset.workspace,
      leave(() => button.click()),workspace]);
  }
  const aliases = {
    'Print check': 'TAC total ink coverage bleed dpi preflight',
    'ICC proof': 'CMYK channels split separation colour profile gamut',
    'Compare foils': 'holographic tilt reflection',
    Crests: 'kamon emblem 紋章',
    History: 'restore autosave recovery backup',
    Layers: 'ornament brocade wave textile',
    Collections: 'theme preset style surprise',
    Surfaces: 'stock foil tint',
    Lettering: 'Japanese reading furigana kanji',
  };

  for (const b of document.querySelectorAll('#pressLab nav button')) {
    const tab = b.dataset.panel;
    if (tab !== 'Search') rows.push([b.textContent, tab + ' ' + (aliases[tab] || ''), () => open(tab), 'Design Lab']);
  }
  STUDIO_COLLECTIONS.forEach(([jp, en], i) =>
    rows.push([
      jp + ' · ' + en,
      'Collections',
      () => {
        open('Collections');
        area.querySelectorAll('.collection-list button')[i].click();
      }, pickEnJa('Collection','コレクション'),
    ])
  );
  for (const el of document.querySelectorAll(
    '#stickerPanes :is(input,select,textarea,button)[id],#cardPanes :is(input,select,textarea,button)[id]'
  )) {
    const pane = el.closest('.stab-pane,.ctab-pane');
    if (!pane || el.type === 'hidden' || el.type === 'file') continue;
    const [side, tab] = pane.id.split('-'),
      isCard = side === 'ctab';
    const label = el.closest('label')?.cloneNode(true);
    label?.querySelectorAll('input,select,textarea,button').forEach((n) => n.remove());
    const prev = el.previousElementSibling;
    const name = (
      el.tagName === 'BUTTON'
        ? el.textContent
        : label?.textContent ||
          el.getAttribute('aria-label') ||
          el.title ||
          (prev?.matches('span,div.folio-range-row') ? prev.textContent : '') ||
          el.placeholder ||
          ''
    )
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 82);
    const words = el.id.replace(/^(btn|chk|sel|inp|[sc])(?=[A-Z])/, '').replace(/([a-z])([A-Z])/g, '$1 $2');
    rows.push([
      (name || words) + ' · ' + (isCard ? 'Card' : 'Sticker'),
      words + ' ' + tab + ' ' + el.id,
      () => {
        labEl('pressLab').close();
        const mode = labEl('selWorkspace');
        mode.value = 'Studio';
        mode.onchange();
        if (labEl('studioSidebar').classList.contains('is-sidebar-collapsed'))
          labEl('btnToggleSidebar').click();
        labEl(isCard ? 'btnSideCard' : 'btnSideSticker').click();
        document.querySelector('[data-' + side + '="' + tab + '"]').click();
        for (let a = el.parentElement; a; a = a.parentElement) {
          if (a.tagName === 'DETAILS') a.open = true;
          if (a.classList && a.classList.contains('is-collapsed')) {
            a.classList.remove('is-collapsed');
            const tog = a.querySelector('.folio-collapse-btn');
            if (tog) tog.setAttribute('aria-expanded', 'true');
          }
        }
        requestAnimationFrame(() => {
          const target = el.getClientRects().length ? el : pane;
          target.scrollIntoView({ block: 'center' });
          el.focus({ preventScroll: true });
          target.classList.add('control-highlight');
          setTimeout(() => target.classList.remove('control-highlight'), 2000);
        });
      },
    ]);
  }
  const out = labEl('finderResults');
  const helper = document.createElement('div');
  helper.className = 'finder-guide';
  helper.textContent = pickLocaleLabel(['↑ ↓ Choose　↵ Open　Esc Close','↑ ↓ 選択　↵ 開く　Esc 閉じる','↑ ↓ 選擇　↵ 開啟　Esc 關閉','↑ ↓ 选择　↵ 打开　Esc 关闭','↑ ↓ 선택　↵ 열기　Esc 닫기','↑ ↓ เลือก　↵ เปิด　Esc ปิด']);
  out.before(helper);
  input.setAttribute('role','combobox');
  input.setAttribute('aria-controls',out.id);
  input.setAttribute('aria-expanded','true');
  out.setAttribute('role','listbox');
  const normalize = text => text.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const entries = rows.map(([label,extra,go,group]) => ({
    label, name:normalize(label), command:group === view ? normalize(extra + ' ' + label).split(/\s+/) : [], tags:normalize(extra), go, group:group || pickEnJa('Studio','スタジオ')
  }));
  let index, selected = -1;
  function select(i, scroll) {
    const buttons = out.children;
    if (!buttons.length) return;
    buttons[selected]?.setAttribute('aria-selected','false');
    selected = (i + buttons.length) % buttons.length;
    const button = buttons[selected];
    button.setAttribute('aria-selected','true');
    input.setAttribute('aria-activedescendant',button.id);
    if (scroll) button.scrollIntoView({block:'nearest'});
  }
  function filter() {
    const query = normalize(input.value);
    const terms = query.split(/\s+/);
    const score = item => item.name === query ? 0 : item.name.startsWith(query) ? 1 : item.name.includes(query) ? 2 : 3;
    const results = entries.filter(item => terms.every(t => (item.name+' '+item.tags).includes(t)));
    if (query) results.sort((a,b) => score(a)-score(b));
    if (query.length >= 3 && results.length < 6 && window.Fuse) {
      index ||= new Fuse(entries, {keys:[{name:'command',weight:1},{name:'name',weight:0.8},{name:'tags',weight:0.2}],threshold:0.32,ignoreLocation:true});
      for (const {item} of index.search(query,{limit:10})) if (!results.includes(item)) results.push(item);
    }
    out.replaceChildren();
    selected = -1;
    input.removeAttribute('aria-activedescendant');
    results.forEach(({label,group,go},i) => {
      const b = makeLabButton(label, go);
      b.id = 'finderOption'+i;
      b.setAttribute('role','option');
      b.setAttribute('aria-selected','false');
      const tag = document.createElement('small');
      tag.textContent = group;
      b.prepend(tag);
      out.append(b);
    });
    if (!results.length) out.textContent = pickEnJa('No matching controls', '該当なし');
    else select(0,false);
  }
  input.oninput = filter;
  input.onkeydown = e => {
    if (e.isComposing) return;
    if (['ArrowDown','ArrowUp','Enter'].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Enter') out.children[selected]?.click();
      else select(selected + (e.key === 'ArrowDown' ? 1 : -1),true);
    }
  };
  input.value = previousQuery;
  filter();
  input.focus();
}
function restoreSidebarTabs() {
  for (const a of ['stab', 'ctab']) {
    const tabs = [...document.querySelectorAll('[data-' + a + ']')];
    tabs.find((b) => b.dataset[a] === readStudioPref(a, ''))?.click();
    for (const b of tabs) b.addEventListener('click', () => writeStudioPref(a, b.dataset[a]));
  }
  if (readStudioPref('side', 'sticker') === 'card') labEl('btnSideCard').click();
  for (const side of ['Sticker', 'Card'])
    labEl('btnSide' + side).addEventListener('click', () => writeStudioPref('side', side.toLowerCase()));
}

// Heads use the same editable parts as Design Lab → Builder.

// Keep suggestions separate from the printed copy until the user accepts them.
function mountSealGuide(root) {
  const current = () => stickers[ui.activeIdx];
  let lastSeal, lastMode, lastLang, turn = 0;
  function commit(patch) {
    if (historyDebounceTimer !== null) commitHistoryNow();
    Object.assign(current(), patch);
    syncAllControls();
    renderStage();
    commitHistoryNow();
    sync();
  }
  function sync() {
    const seal = current();
    const mode = seal.uraInfoMode || card.backInfoMode || 'lore';
    const t = pickEnJa;
    const stats = mode === 'stats', rumour = mode === 'rumour';
    const field = rumour ? 'uraRumor' : 'uraLore';
    const source = labEl(rumour ? 'sUraRumor' : 'sUraLore');
    const rebuild = lastSeal !== seal || lastMode !== mode || lastLang !== studioLang;
    const q = sel => root.querySelector(sel);
    if (rebuild) {
      lastSeal = seal;
      lastMode = mode;
      lastLang = studioLang;
      root.innerHTML = `<div class="guide-modes"></div>
        <div class="guide-copy"><strong></strong><p></p><button type="button" class="edit-note"></button>
        <textarea hidden rows="4"></textarea></div>
        <div class="guide-stats"></div>
        <details class="guide-draft"><summary></summary>
          <div class="guide-choices"></div><p aria-live="polite"></p>
          <div class="guide-actions"><button type="button"></button><button type="button"></button></div>
        </details>
        <button type="button" class="guide-full"></button>
        <details class="guide-paper"><summary></summary><div></div><label><input type="checkbox"></label></details>`;
      for (const [key,icon,name] of [
        ['lore','Series names',pickLocaleLabel(['Field notes','観察記録','觀察筆記','观察笔记','관찰 기록','บันทึก'])],
        ['rumour','Lettering',pickLocaleLabel(['Rumour only','噂のみ','僅傳聞','仅传闻','소문만','ข่าวลือ'])],
        ['stats','Layout check',pickLocaleLabel(['Specimen stats','個体データ','標本數據','标本数据','표본 정보','ค่าสถานะ'])]
      ]) {
        const btn = makeLabButton(name, () => {
          if ((current().uraInfoMode || card.backInfoMode || 'lore') !== key) {
            commit({uraInfoMode:key});
            q('[aria-pressed=true]').focus({preventScroll:true});
          }
        });
        btn.dataset.layout = key;
        btn.setAttribute('aria-pressed',String(key === mode));
        applyToolIcon(btn,icon);
        q('.guide-modes').append(btn);
      }
      q('.guide-copy').hidden = stats;
      q('.guide-stats').hidden = !stats;
      const edit = q('.edit-note'), area = q('textarea');
      area.maxLength = source.maxLength;
      area.setAttribute('aria-label',q('[aria-pressed=true]').textContent);
      edit.textContent = t('Edit text','文章を編集');
      edit.onclick = () => {
        area.hidden = !area.hidden;
        q('.guide-copy p').hidden = !area.hidden;
        edit.textContent = area.hidden ? t('Edit text','文章を編集') : t('Done','完了');
        if (!area.hidden) {
          if (!area.value) area.value = q('.guide-copy p').textContent.slice(0,area.maxLength);
          area.focus();
        } else sync();
      };
      area.oninput = () => {
        source.value = area.value;
        source.dispatchEvent(new Event('input',{bubbles:true}));
        sync();
      };
      if (stats) {
        for (const [key,name] of [['Height','Height|身長'],['Weight','Weight|体重'],['Origin','Origin|出身'],['Power','Power|力'],['Defense','Defence|防御'],['Speed','Speed|速さ']]) {
          const src = labEl('sUra'+key);
          const input = src.cloneNode(false);
          input.removeAttribute('id');
          input.removeAttribute('class');
          input.dataset.stat = key;
          const label = document.createElement('label');
          label.textContent = t(...name.split('|'));
          const value = document.createElement('output');
          label.append(input,value);
          input.oninput = () => {
            src.value = input.value;
            src.dispatchEvent(new Event('input',{bubbles:true}));
            if (input.type === 'range') value.textContent = input.value;
          };
          q('.guide-stats').append(label);
        }
      }
      const profile = guideLibrary48(seal.monsterProfile43 || {});
      const traits = {...(staleGuide55(seal,seal.monsterProfile43) ? {} : profile.observed), ...creatorTraits43(seal.builder20), ...profile.traits};
      const language = profile.language === 'ja' || (!seal.monsterProfile43 && studioLang === 'ja');
      const choices = q('.guide-choices');
      function choose(label,options,value) {
        const row = document.createElement('label');
        row.textContent = label;
        const select = document.createElement('select');
        for (const [id,item] of Object.entries(options)) select.add(new Option(t(...(Array.isArray(item)?item[0]:item).split('|')),id));
        if (Object.hasOwn(options,value)) select.value = value;
        row.append(select);
        choices.append(row);
        select.onchange = suggest;
        return select;
      }
      const kind = choose(t('Class','分類'),guideTraits43.kind[1],traits.kind || 'unknown');
      const power = choose(t('Power','能力'),{},'');
      function powers() {
        const keys = guidePowerKeys58({...traits,kind:kind.value});
        const chosen = power.value || profile.power;
        power.replaceChildren(...keys.map(key => new Option(t(...guidePowers47[key][0].split('|')),key)));
        if (keys.includes(chosen)) power.value = chosen;
        power.parentElement.hidden = keys.length < 2 || stats;
      }
      powers();
      kind.onchange = () => { powers(); suggest(); };
      const voice = stats ? choose(t('Size','大きさ'),guideScales47,profile.scale) :
        choose(t('Voice','文体'),guideVoices50,profile.voice);
      if (rumour) voice.parentElement.hidden = true;
      const draft = q('.guide-draft');
      draft.querySelector('summary').textContent = stats ? t('Generate stats','能力値を作成') : t('Generate text','文章を作成');
      const [again,apply] = q('.guide-actions').children;
      again.textContent = t('Another','別の案');
      again.hidden = stats;
      again.onclick = () => { turn++; suggest(); };
      function suggest() {
        const model = {...traits,kind:kind.value};
        const specimen = guideSpecimen47(model,stats ? voice.value : profile.scale,language,turn,power.value);
        const lines = fieldDrafts43(model,seal.titleText,language,turn,voice.value,power.value,profile.ecology);
        const text = rumour ? specimen.rumour : lines[power.options.length > 1 ? 2 : turn % lines.length];
        const {uraHeight,uraWeight,uraPower,uraDefense,uraSpeed} = specimen.stats;
        q('.guide-draft p').textContent = stats
          ? `${uraHeight} · ${uraWeight} · PWR ${uraPower} · DEF ${uraDefense} · SPD ${uraSpeed}`
          : text;
        apply.textContent = stats ? t('Apply stats','能力値を適用') : t('Use this text','文章を適用');
        apply.onclick = () => {
          const updated = {...seal.monsterProfile43,traits:{...seal.monsterProfile43?.traits,kind:kind.value},power:power.value,language:language?'ja':'en'};
          updated[stats?'scale':'voice'] = voice.value;
          area.hidden = true;
          edit.textContent = t('Edit text','文章を編集');
          q('.guide-copy p').hidden = false;
          commit({monsterProfile43:updated,uraInfoMode:mode,...(stats ? specimen.stats : {[field]:text})});
          draft.open = false;
        };
      }
      suggest();
      draft.open = !stats && !seal[field]?.trim();
      const advanced = q('.guide-full');
      advanced.textContent = t('Advanced Monster Guide','妖怪生態図鑑');
      advanced.onclick = () => openFieldGuide43(advanced);
      q('.guide-paper summary').textContent = t('Liner stock & peel line','台紙と剥離線');
      for (const original of document.querySelectorAll('.ura-stock-pill')) {
        const btn = makeLabButton(original.textContent,()=>original.click());
        btn.dataset.stock = original.dataset.uraStock;
        btn.style.setProperty('--paper-sample',URA_SEAL_STOCKS[btn.dataset.stock].paper);
        q('.guide-paper div').append(btn);
      }
      q('.guide-paper label').append(t(' Show peel line in preview only',' プレビューのみ剥離線を表示'));
      q('.guide-paper input').onchange = () => labEl('btnTogglePeelSlit').click();
    }
    const copy = seal[field] || '';
    q('.guide-copy strong').textContent = t('On this seal','印刷内容');
    const content = sealBackContent(seal);
    const fallback = rumour ? content.rumorText : content.loreRaw;
    q('.guide-copy p').textContent = copy.trim() || fallback?.trim() || t('Automatic text · see preview','自動テキスト・プレビュー参照');
    const area = q('textarea');
    if (area.value !== copy && (area.hidden || document.activeElement !== area)) area.value = copy;
    area.placeholder = fallback || '';
    for (const input of root.querySelectorAll('[data-stat]')) {
      const src = labEl('sUra'+input.dataset.stat);
      if (input.type !== 'range') input.placeholder = content['eff'+input.dataset.stat];
      if (src.value !== input.value) input.value = src.value;
      if (input.type === 'range') input.nextElementSibling.textContent = input.value;
    }
    for (const b of root.querySelectorAll('[data-stock]')) b.setAttribute('aria-pressed',String(b.dataset.stock === (ui.stickerBackStock || 'washi')));
    q('.guide-paper input').checked = ui.stickerBackSlit !== false;
  }
  return sync;
}
