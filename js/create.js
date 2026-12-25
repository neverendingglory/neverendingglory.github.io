'use strict';

function mountCreateSidebar(box, open) {
  box.innerHTML = `<div class="create-intro"><small>HAKU PRESS　/　自作シール工房</small><div class="create-intro-row"><h3>Make a seal</h3><button type="button" id="btnCreateStartScreen" class="create-start-btn" title="Choose what to make (Prism Seal, Full Kit, Bag Header, Projects)">Start…</button></div>
 <details id="createGuide"><summary>Quick guide</summary><p>Upload artwork, choose a look and export. Plate edits affect one seal. Series edits affect shared cards.</p></details></div>
 <label for="simpleTitle20">01　Artwork &amp; identity</label>
 <button type="button" id="btnChooseStarter"><span></span><span aria-hidden="true"></span></button>
 <div class="create-btn-row"><button id="btnCreateUpload">Upload artwork</button><button id="btnCreateUploadLogo" title="Upload your studio logo for the backing card header">Upload logo <em data-card-scope class="scope-badge scope-series">Series</em></button></div>
 <div class="create-btn-row"><button id="btnCreateAutoFit" title="Auto-trim, center, and fit monster artwork inside the seal">Auto-fit art</button><button id="btnCreateAutoMatch" title="Sample 4 curated colourways from your artwork">Auto-match colours</button></div>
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
 <label>02　Choose a look</label>
 <div id="featuredLooksGrid"></div>
 <div class="create-quick-look">
  <div class="quick-look-row"><span>Background</span><div id="createBgPills" class="quick-look-pills"></div></div>
  <div class="quick-look-row"><span>Foil stock</span><select id="selCreateFoil" aria-label="Quick foil stock"></select></div>
  <div class="quick-look-row"><span>Palette</span><div id="createPaletteSwatches" class="quick-look-swatches"></div></div>
 </div>
 <button id="btnBrowseCollections">Browse all 15 collections</button><div class="create-btn-row"><button id="btnSurpriseStyle">Surprise me</button><button id="btnSaveStyle">★ Save style</button></div>
 <div class="create-btn-row"><button id="btnOpenFavourites">Favourites</button><button id="btnOpenRecent">Recent</button></div>
 <div class="create-btn-row"><button id="btnOpenBorders">Borders</button><button id="btnOpenFoil">Foil</button></div>
 <label for="inpCreateQrUrl">03　Links &amp; QR <em data-card-scope class="scope-badge scope-series">Series</em></label>
 <input id="inpCreateQrUrl" type="url" placeholder="https://instagram.com/yourstudio" autocomplete="url">
 <div class="create-qr-row">
  <label class="create-qr-check"><input type="checkbox" id="chkCreateQr"> Show QR on card back</label>
  <select id="selCreateQrStyle" aria-label="QR style"><option value="classic">Classic</option><option value="rounded">Rounded</option><option value="dots">Dots</option><option value="kaiju">Kaiju</option></select>
 </div>
 <label>04　Save &amp; export</label>
 <button id="btnDownloadSticker">Download seal PNG</button>
 <button type="button" id="btnCreateSetMockup">Full set mockup · 1800 × 1200 PNG</button>
 <button type="button" id="btnCreateSocialMockup">Social mockup · 1200 × 1200 PNG</button>
 <button id="btnCreatePreflight" type="button">Check whole series</button>
 <output id="createKitSummary"></output><button id="btnCreateReleaseKit" class="create-kit-btn" title="Export complete prism seal + backing card + proof sheet release ZIP">Save complete seal &amp; card kit (.ZIP)</button>
 <div class="create-btn-row"><button id="btnCheckLayout">Layout check</button><button id="btnOpenHistory">History</button></div>`;
  function getFeaturedLooks() {
    const saved = readStudioPref('featuredLooks', [11, 0, 5]);
    const clean = Array.isArray(saved)
      ? saved.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < STUDIO_COLLECTIONS.length)
      : [];
    return clean.length === 3 ? clean : [11, 0, 5];
  }
  function renderFeaturedLooks() {
    const host = labEl('featuredLooksGrid');
    if (!host) return;
    const previous = [...host.children];
    const active = stickers[ui.activeIdx];
    for (const i of getFeaturedLooks()) {
      const [ja, en] = STUDIO_COLLECTIONS[i];
      const patch = buildCollectionTheme(i, active);
      const previewModel = { ...active, ...effectiveLook(active, patch) };
      const button = makeLabButton('', () => {
        // Preserve any typing still waiting for its own undo entry.
        if (historyDebounceTimer !== null) commitHistoryNow();
        writeStudioPref('lastTheme', i);
        applyStylePatch(buildCollectionTheme(i, stickers[ui.activeIdx]));
      });
      const isActiveLook =
        active &&
        active.borderStyle === patch.style.borderStyle &&
        String(active.col1 || '').toLowerCase() === String(patch.style.col1 || '').toLowerCase();
      button.dataset.look = i;
      button.setAttribute('aria-pressed', String(!!isActiveLook));
      button.title = 'Apply ' + en + ' (' + ja + ')';
      const miniSvg = renderStickerSVG(previewModel, 'featthumb-' + i + '-' + (++pressSequence) + '-', {
        includeBackdrop: true,
        includeArt: true,
      });
      button.innerHTML = '<div class="featured-mini-svg" aria-hidden="true">' + miniSvg + '</div><span>' + escXml(pickEnJa(en, ja)) + '</span>';
      const old = previous.shift();
      // Keep keyboard focus and pointer targets stable while refreshing artwork.
      if (old && old.dataset.look === button.dataset.look) {
        old.innerHTML = button.innerHTML;
        old.setAttribute('aria-pressed', String(!!isActiveLook));
      } else if (old) old.replaceWith(button);
      else host.append(button);
    }
  }
  const lookLabel = labEl('featuredLooksGrid')?.previousElementSibling;
  if (lookLabel && !labEl('btnEditFeaturedLooks')) {
    lookLabel.classList.add('featured-looks-head');
    const editFeat = document.createElement('button');
    editFeat.type = 'button';
    editFeat.id = 'btnEditFeaturedLooks';
    editFeat.className = 'featured-edit-btn';
    editFeat.textContent = pickEnJa('Customise', '変更');
    editFeat.title = 'Choose which 3 collections appear here';
    lookLabel.append(editFeat);
    const picker = document.createElement('div');
    picker.id = 'featuredLooksPicker';
    picker.className = 'featured-looks-picker hidden';
    labEl('featuredLooksGrid').after(picker);
    editFeat.onclick = () => {
      const nowHidden = picker.classList.toggle('hidden');
      if (nowHidden) return;
      const chosen = getFeaturedLooks();
      picker.replaceChildren();
      [0, 1, 2].forEach((slot) => {
        const sel = document.createElement('select');
        sel.setAttribute('aria-label', 'Featured collection ' + (slot + 1));
        STUDIO_COLLECTIONS.forEach(([ja, en], idx) => {
          const opt = new Option(String(idx + 1).padStart(2, '0') + ' · ' + pickEnJa(en, ja), String(idx));
          if (idx === chosen[slot]) opt.selected = true;
          sel.add(opt);
        });
        sel.onchange = () => {
          const next = getFeaturedLooks();
          next[slot] = Number(sel.value);
          writeStudioPref('featuredLooks', next);
          renderFeaturedLooks();
        };
        picker.append(sel);
      });
    };
  }
  let refreshTimer;
  let lastSignature;
  const grid = labEl('featuredLooksGrid');
  window.scheduleFeaturedLooksRefresh = () => {
    if (!grid.isConnected) return;
    const active = stickers[ui.activeIdx];
    if (!active) return;
    const signature = JSON.stringify([studioLang,ui.activeIdx,active]);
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
    labEl('sTitleText').value = title.value;
    labEl('sTitleText').dispatchEvent(new Event('input', { bubbles: true }));
    if (typeof window.scheduleFeaturedLooksRefresh === 'function') window.scheduleFeaturedLooksRefresh();
  };
  const starter = labEl('btnChooseStarter');
  const samples = buildStarterHeads();
  starter.lastChild.innerHTML = samples.slice(0,4).map(h=>h.xml).join('');
  starter.onclick = () => openStarterGallery(samples,open);
  labEl('btnCreateUpload').onclick = () => labEl('inpArtFile').click();
  labEl('btnCreateUploadLogo').onclick = () => {
    labEl('inpLogoLeft')?.click();
  };

  // Automatic artwork fitting (capped at 80% so the monster name stays full-size)
  labEl('btnCreateAutoFit').onclick = async () => {
    const s = stickers[ui.activeIdx];
    if (!hasStickerArt(s)) return toast('Upload or pick a monster head first');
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
    s.kanjiText = jpInp.value;
    s.jpName29 = jpInp.value;
    const sk = labEl('sKanjiText');
    if (sk) sk.value = jpInp.value;
    loadActiveFonts().then(renderStage);
    scheduleHistoryCommit();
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
  const custom = document.createElement('div');
  custom.id = 'createCustomInks';
  palBox.parentElement.after(custom);
  const updateCardLinkButton=makeLabButton('',()=>{
    if (card.palettePreset==='sync') return;
    if (historyDebounceTimer!==null) commitHistoryNow();
    card.palettePreset='sync';
    syncAllControls();
    renderStage();
    commitHistoryNow();
    persistStudioState();
  });
  updateCardLinkButton.id='btnMatchCardColors';
  custom.after(updateCardLinkButton);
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
    const synced=card.palettePreset==='sync';
    updateCardLinkButton.disabled=synced;
    updateCardLinkButton.textContent=(synced ?
      pickLocaleLabel(['Matching seal colours','シールの色と連動中','已配合貼紙顏色','已匹配贴纸颜色','씰 색상 연동 중','จับคู่สีซีลแล้ว']) :
      pickLocaleLabel(['Match seal colours','シールの色と連動','配合貼紙顏色','匹配贴纸颜色','씰 색상 맞추기','จับคู่สีซีล']))+' · '+
      (isActiveCardIndependent()?pickEnJa('This card','専用台紙'):pickEnJa('Shared card','共通台紙'));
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

  // Instagram / website URL & QR configuration
  const qrUrlInp = labEl('inpCreateQrUrl');
  const qrTog = labEl('chkCreateQr');
  const qrStyle = labEl('selCreateQrStyle');
  qrUrlInp.oninput = () => {
    const val = qrUrlInp.value.trim();
    card.qrUrl = val;
    if (val && !card.showQr) {
      card.showQr = true;
      qrTog.checked = true;
      const cShow = labEl('cShowQr');
      if (cShow) cShow.checked = true;
    }
    const cUrl = labEl('cQrUrl');
    if (cUrl) cUrl.value = val;
    renderStage();
    scheduleHistoryCommit();
  };
  qrTog.onchange = () => {
    card.showQr = qrTog.checked;
    const cShow = labEl('cShowQr');
    if (cShow) cShow.checked = qrTog.checked;
    renderStage();
    commitHistoryNow();
  };
  qrStyle.onchange = () => {
    card.qrStyle = qrStyle.value;
    const cSt = labEl('cQrStyle');
    if (cSt) cSt.value = qrStyle.value;
    renderStage();
    commitHistoryNow();
  };

  // Complete release kit export
  bindExportClick('btnCreateSetMockup',pickEnJa('Rendering…','作成中…'),exportFullSetMockup);
  labEl('btnCreateSocialMockup').onclick = () => labEl('btnExpPromoMockup').click();
  bindExportClick('btnCreatePreflight',pickEnJa('Checking…','確認中…'),runPreflightPrintCheck);
  const packRow = document.createElement('div');
  packRow.className = 'create-btn-row';
  const hdrBtn = headerButton42();
  const ofudaBtn = document.createElement('button');
  ofudaBtn.type = 'button';
  ofudaBtn.id = 'btnCreateOfuda';
  ofudaBtn.textContent = pickLocaleLabel([
    'Ofuda & Senjafuda',
    'お札・千社札',
    '御札・千社札',
    '御札・千社札',
    '부적 · 센자후다',
    'แถบยันต์โอฟุดะ',
  ]);
  ofudaBtn.title = 'Design vertical yōkai sealing strips or Edo senjafuda collector slips';
  ofudaBtn.onclick = () => {
    labEl('btnModeOfuda')?.click();
    document.querySelector('#workspaceTabs [data-workspace="Studio"]')?.click();
    labEl('btnSideCard')?.click();
    document.querySelector('.ctab-btn[data-ctab="header"]')?.click();
    requestAnimationFrame(() => labEl('cOfudaSize')?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
  };
  packRow.append(hdrBtn, ofudaBtn);
  labEl('btnCreateReleaseKit').before(packRow);
  labEl('btnCreateReleaseKit').onclick = () => labEl('btnExpReleaseKit1')?.click();

  window.syncCreatePane = () => {
    if (!business.isConnected) return;
    const s = stickers[ui.activeIdx];
    if (!s) return;
    for(const badge of box.querySelectorAll('[data-card-scope]')) {
      const own = isActiveCardIndependent();
      badge.classList.toggle('scope-series',!own);
      badge.textContent = own ? 'Plate' : 'Series';
    }
    const count=stickers.some(st=>st.cardOverride)||ui.kitPerCardBacking ? stickers.length : 1;
    labEl('createKitSummary').textContent=pickLocaleLabel(['Backing card sets','台紙セット数','背卡組數','背卡套数','카드 세트','ชุดการ์ด'])+' × '+count;
    if (badgeInp && document.activeElement !== badgeInp) badgeInp.value = s.badgeNum || '';
    if (jpInp && document.activeElement !== jpInp) jpInp.value = s.kanjiText || s.jpName29 || '';
    const serRow = Array.isArray(card.credits) ? card.credits.find((r) => /series/i.test(r.label || '')) : null;
    if (seriesInp && document.activeElement !== seriesInp) seriesInp.value = serRow ? serRow.value : '';
    if (qrUrlInp && document.activeElement !== qrUrlInp) qrUrlInp.value = card.qrUrl || '';
    if (qrTog) qrTog.checked = !!card.showQr;
    if (qrStyle) qrStyle.value = card.qrStyle || 'classic';
    if (foilQuick) {
      if (!foilQuick.options.length || foilQuick.dataset.lang!==studioLang) {populateCreateFoils();foilQuick.dataset.lang=studioLang;}
      foilQuick.value = s.holoStyle || 'prism';
    }
    syncInks(s);
    for (const b of bgBox.children) {
      b.setAttribute('aria-pressed', String(b.dataset.bg === (s.backdrop || 'transparent')));
    }
  };
  window.syncCreatePane();
  for (const [id, tab] of Object.entries({
    btnBrowseCollections: 'Collections',
    btnOpenFavourites: 'Favourites',
    btnOpenRecent: 'Recent',
    btnOpenBorders: 'Borders',
    btnOpenFoil: 'Foil',
    btnCheckLayout: 'Layout check',
    btnOpenHistory: 'History',
  }))
    labEl(id).onclick = () => open(tab);
  labEl('btnSurpriseStyle').onclick = btnSurpriseStyle;
  labEl('btnSaveStyle').onclick = saveCurrentStyle;
  const tour = labEl('createGuide');
  const jumps = document.createElement('nav');
  jumps.id = 'createStepNav';
  jumps.setAttribute('aria-label',pickEnJa('Create steps','作成手順'));
  const steps = [
    ['btnChooseStarter',['Art','原画','圖稿','图稿','그림','ภาพ']],
    ['featuredLooksGrid',['Style','スタイル','風格','风格','스타일','สไตล์']],
    ['inpCreateQrUrl',['QR','QR','QR','QR','QR','QR']],
    ['btnDownloadSticker',['Save','保存','儲存','保存','저장','บันทึก']],
  ];
  const headings = [...box.querySelectorAll(':scope > label:not(.create-field-lbl)')];
  const stage = document.querySelector('main.workbench-desk');
  const controller = new AbortController();
  const opts = {passive:true,signal:controller.signal};
  const host = () => box.scrollHeight > box.clientHeight ? box : document.scrollingElement;
  let pinned = 0, selected = -1, lastScroll = -1;
  function refreshStep() {
    if (!jumps.isConnected || !jumps.offsetWidth) return;
    const scroll = host();
    const top = (scroll===box ? box.getBoundingClientRect().top : pinned) + jumps.offsetHeight + 12;
    let active = 0;
    headings.forEach((heading,i) => {
      if (heading.getBoundingClientRect().top <= top) active = i;
    });
    if (scroll.scrollTop !== lastScroll) selected = -1;
    if (selected >= 0) active = selected;
    else if (scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 1) active = steps.length-1;
    Array.from(jumps.children).forEach((b,i)=>{
      const value = i===active ? 'step' : 'false';
      if (b.getAttribute('aria-current') !== value) b.setAttribute('aria-current',value);
    });
  }
  function resizeSteps() {
    pinned = getComputedStyle(stage).position==='sticky' ? stage.offsetHeight + (parseFloat(getComputedStyle(stage).top)||0) : 0;
    jumps.style.setProperty('--stage-offset',pinned+'px');
    selected = -1;
    refreshStep();
  }
  steps.forEach(([id],i)=>{
    const jump = makeLabButton('',()=>{
      const target = labEl(id);
      const field = target.matches('button,input') ? target : target.querySelector('button');
      field?.focus({preventScroll:true});
      const scroll = host();
      const top = scroll===box ? box.getBoundingClientRect().top : pinned;
      scroll.scrollTop += headings[i].getBoundingClientRect().top - top - jumps.offsetHeight - 4;
      selected = i;
      lastScroll = scroll.scrollTop;
      refreshStep();
    });
    applyToolIcon(jump,['Artwork','Colourways','QR','Save'][i]);
    jump.type = 'button';
    jumps.append(jump);
  });
  tour.closest('.create-intro').after(jumps);
  for (const [id,key] of Object.entries({
    btnCreateAutoFit:'Fit', btnCreateAutoMatch:'Colourways', btnBrowseCollections:'Collections',
    btnSurpriseStyle:'Variations', btnOpenFavourites:'Favourites', btnOpenRecent:'Recent',
    btnOpenBorders:'Borders', btnOpenFoil:'Foil', btnCreateSetMockup:'Mockups', btnCreatePreflight:'Print check',
    btnCheckLayout:'Layout check', btnOpenHistory:'History', btnCreateReleaseKit:'Releases'
  })) applyToolIcon(labEl(id),key);
  const ro = new ResizeObserver(resizeSteps);
  ro.observe(stage);
  ro.observe(box);
  box.addEventListener('scroll',refreshStep,opts);
  window.addEventListener('scroll',refreshStep,opts);
  box.teardownCreateSteps = () => {
    ro.disconnect();
    controller.abort();
    delete box.teardownCreateSteps;
  };
  resizeSteps();
  window.localizeCreateExtras = () => {
    if (!jumps.isConnected) return;
    starter.firstChild.textContent = pickLocaleLabel(['Try heads & foils','原画と箔を試す','試用頭像與箔','试用头像与箔','머리와 박 미리보기','ลองหัวและฟอยล์']);
    steps.forEach(([,labels],i)=>jumps.children[i].textContent = (i+1)+' '+pickLocaleLabel(labels));
    syncInks(stickers[ui.activeIdx]);
  };
  window.localizeCreateExtras();
  tour.open = readStudioPref('guide', false);
  tour.ontoggle = () => writeStudioPref('guide', tour.open);
  labEl('btnDownloadSticker').onclick = async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      const i = ui.activeIdx,
        s = stickers[i],
        name = pressName(s, i);
      const canvas = await renderStickerCanvas(s, 2048, true);
      downloadCanvasPng(canvas, name + '_sticker');
    } catch (err) {
      showLabError(err);
    } finally {
      btn.disabled = false;
    }
  };
}
function renderStudioFinder(area, open) {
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
    if (tab !== 'Search') rows.push([b.textContent, tab + ' ' + (aliases[tab] || ''), () => open(tab)]);
  }
  STUDIO_COLLECTIONS.forEach(([jp, en], i) =>
    rows.push([
      jp + ' · ' + en,
      'Collections',
      () => {
        open('Collections');
        area.querySelectorAll('.collection-list button')[i].click();
      },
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
  function filter() {
    const out = labEl('finderResults');
    out.replaceChildren();
    const terms = input.value.toLowerCase().trim().split(/\s+/);
    for (const [label, extra, go] of rows)
      if (terms.every((x) => (label + ' ' + extra).toLowerCase().includes(x)))
        out.append(makeLabButton(label, go));
    if (!out.children.length) out.textContent = pickEnJa('No matching controls', '該当なし');
  }
  input.oninput = filter;
  input.onkeydown = (e) => {
    if (e.key === 'Enter') labEl('finderResults').firstElementChild?.click();
  };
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
