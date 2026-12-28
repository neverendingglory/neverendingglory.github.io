'use strict';

function mountCreateSidebar(box, open) {
  box.innerHTML = `<div class="create-intro"><small>HAKU PRESS　/　自作シール工房</small><div class="create-intro-row"><h3>Make a seal</h3><button type="button" id="btnCreateStartScreen" class="create-start-btn" title="Choose what to make (Prism Seal, Full Kit, Bag Header, Projects)">Start…</button></div>
 <details id="createGuide"><summary>Quick guide</summary><p>Try a style, personalise your character, add card details and download in Finish.</p></details></div>
 <label><span class="create-step-title85">Design</span></label>
 <div id="featuredLooksGrid"></div>
 <div class="previewBar128"><button type="button" id="prev128">‹</button>
 <output id="range128" aria-live="polite"></output><button type="button" id="next128">›</button></div>
 <div class="create-quick-look">
  <div class="quick-look-row"><span>Background</span><div id="createBgPills" class="quick-look-pills"></div></div>
  <div class="quick-look-row"><span>Foil stock</span><select id="selCreateFoil" aria-label="Quick foil stock"></select></div>
  <div id="foilSamples97" role="group"></div>
  <div id="sealLight" hidden>
    <label for="sealLightPosition"></label>
    <button type="button" id="sealLightReset" disabled></button>
    <input type="range" id="sealLightPosition" min="-100" max="100" value="0">
  </div>
  <div class="quick-look-row"><label for="selCreateBorder99">Border</label><select id="selCreateBorder99"></select></div>
  <div id="borderSamples99" role="group"></div>
  <div class="create-btn-row" id="createMoreDesignRow85"><button id="btnOpenFoil">Foil</button><button id="btnOpenBorders">Borders</button></div>
  <div class="quick-look-row"><span>Palette</span><div id="createPaletteSwatches" class="quick-look-swatches"></div></div>
 </div>
 <button id="btnBrowseCollections">Browse all 15 collections</button>
 <div class="create-design-actions85"><button id="btnSurpriseStyle">Surprise me</button><button id="btnSaveStyle">★ Save style</button><button id="btnOpenFavourites">Favourites</button><button id="btnOpenRecent">Recent</button></div>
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
 <div class="brand-row128"><button id="btnCreateUploadLogo" title="Upload your studio logo for the backing card header">Upload logo <em data-card-scope class="scope-badge scope-series">Series</em></button><small id="brandHint128"></small></div>
 <label for="inpCreateQrUrl"><span class="create-step-title85">Details</span> <em data-card-scope class="scope-badge scope-series">Series</em></label>
 <label class="create-field-lbl qr-link76" for="inpCreateQrUrl">QR code link</label>
 <input id="inpCreateQrUrl" type="url" placeholder="https://instagram.com/yourstudio" autocomplete="url">
 <div class="create-qr-row">
  <label class="create-qr-check"><input type="checkbox" id="chkCreateQr"> Show QR on card back</label>
  <select id="selCreateQrStyle" aria-label="QR style"><option value="classic">Classic</option><option value="rounded">Rounded</option><option value="dots">Dots</option><option value="kaiju">Kaiju</option></select>
 </div>
 <label><span class="create-step-title85">Finish</span></label>
 <button id="btnDownloadSticker">Download seal PNG</button>
 <button type="button" id="btnCreateTransparent"></button>
 <small id="createPngInfo"></small>
 <button type="button" id="btnCreateSetMockup">Full set mockup · 1800 × 1200 PNG</button>
 <button type="button" id="btnCreateSocialMockup">Social mockup · 1200 × 1200 PNG</button>
 <button id="btnCreatePreflight" type="button">Check whole series</button>
 <output id="createKitSummary"></output><button id="btnCreateReleaseKit" class="create-kit-btn" title="Export complete prism seal + backing card + proof sheet release ZIP">Save complete seal &amp; card kit (.ZIP)</button>
 <div class="create-btn-row" id="createFinishExtrasRow85"><button id="btnCheckLayout">Layout check</button><button id="btnOpenHistory">History</button></div>`;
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
  let colFilter42 = 'all';
  const getFavCollections42 = () => {
    const raw = readStudioPref('favCollections42', []);
    return Array.isArray(raw)
      ? [...new Set(raw.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < STUDIO_COLLECTIONS.length))]
      : [];
  };
  const getRecentCollections42 = () => {
    const raw = readStudioPref('recentCollections42', []);
    return Array.isArray(raw)
      ? [...new Set(raw.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < STUDIO_COLLECTIONS.length))]
      : [];
  };
  const toggleFavCollection42 = (idx) => {
    const cur = getFavCollections42();
    const next = cur.includes(idx) ? cur.filter((x) => x !== idx) : [idx, ...cur].slice(0, 15);
    writeStudioPref('favCollections42', next);
    renderFeaturedLooks();
  };
  window.recordRecentCollection42 = (idx) => {
    if (!Number.isInteger(idx) || idx < 0 || idx >= STUDIO_COLLECTIONS.length) return;
    const next = [idx, ...getRecentCollections42().filter((x) => x !== idx)].slice(0, 15);
    writeStudioPref('recentCollections42', next);
  };
  const getFilteredCollectionList42 = () => {
    if (colFilter42 === 'fav') return getFavCollections42();
    if (colFilter42 === 'recent') return getRecentCollections42();
    return [...new Set([...getFeaturedLooks(), ...STUDIO_COLLECTIONS.keys()])];
  };
  const previous128 = labEl('prev128'), next128 = labEl('next128');
  function browse128(change) {
    const list = getFilteredCollectionList42();
    const pages = Math.max(1, Math.ceil(list.length / pageSize128));
    page128 = (page128 + change + pages) % pages;
    labEl('featuredLooksPicker')?.classList.add('hidden');
    labEl('btnEditFeaturedLooks')?.setAttribute('aria-expanded', 'false');
    renderFeaturedLooks();
  }
  previous128.onclick = () => browse128(-1);
  next128.onclick = () => browse128(1);
  function renderFeaturedLooks() {
    const host = labEl('featuredLooksGrid');
    if (!host) return;
    const previous = [...host.children];
    const active = stickers[ui.activeIdx];
    const favs = new Set(getFavCollections42());
    const ordered = getFilteredCollectionList42();
    const pages = Math.max(1, Math.ceil(ordered.length / pageSize128));
    if (page128 >= pages) page128 = 0;
    const first = page128 * pageSize128;
    const end = Math.min(first + pageSize128, ordered.length);
    const rangeEl = labEl('range128');
    if (rangeEl) rangeEl.textContent = ordered.length ? (first + 1) + '–' + end + ' / ' + ordered.length : '0 / 0';
    previous128.disabled = ordered.length <= pageSize128;
    next128.disabled = ordered.length <= pageSize128;
    const emptyNote = labEl('collectionFilterEmpty42');
    if (emptyNote) {
      emptyNote.hidden = ordered.length > 0;
      emptyNote.textContent = colFilter42 === 'fav'
        ? pickLocaleLabel([
            'Star any collection card to save favourites here.',
            'お気に入りに追加するには☆をクリックしてください。',
            '點擊收藏卡片上的☆即可加入最愛。',
            '点击合集卡片上的☆即可加入收藏。',
            '컬렉션 카드의 ☆를 눌러 즐겨찾기에 저장하세요.',
            'กดดาว ☆ บนการ์ดเพื่อบันทึกเป็นรายการโปรด',
          ])
        : pickLocaleLabel([
            'Apply any collection to see recently used styles here.',
            'スタイルを適用すると履歴に表示されます。',
            '套用任一合集後即可在此查看最近使用的樣式。',
            '应用任意合集后即可在此查看最近使用的样式。',
            '컬렉션을 적용하면 최근 사용한 스타일이 여기에 표시됩니다.',
            'เลือกใช้คอลเลกชันเพื่อดูสไตล์ที่ใช้ล่าสุดที่นี่',
          ]);
    }
    const filterBar = labEl('collectionFilterBar42');
    if (filterBar) {
      filterBar.querySelectorAll('[data-col-filter]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.colFilter === colFilter42));
      });
    }
    while (host.children.length > end - first) host.lastElementChild.remove();
    for (const i of ordered.slice(first, end)) {
      const [ja, en] = STUDIO_COLLECTIONS[i];
      const patch = buildCollectionTheme(i, active);
      const previewModel = { ...active, ...effectiveLook(active, patch) };
      const isFav = favs.has(i);
      const isActiveLook =
        active &&
        active.borderStyle === patch.style.borderStyle &&
        String(active.col1 || '').toLowerCase() === String(patch.style.col1 || '').toLowerCase();
      const applyOrStar = (e) => {
        if (e && e.target && e.target.closest('.look-fav42')) {
          e.preventDefault();
          e.stopPropagation();
          toggleFavCollection42(i);
          return;
        }
        // Preserve any typing still waiting for its own undo entry.
        if (historyDebounceTimer !== null) commitHistoryNow();
        writeStudioPref('lastTheme', i);
        window.recordRecentCollection42?.(i);
        applyStylePatch(buildCollectionTheme(i, stickers[ui.activeIdx]));
      };
      const button = makeLabButton('', applyOrStar);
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
      const favTitle = isFav
        ? pickEnJa('Remove from favourite collections', 'お気に入りから外す')
        : pickEnJa('Save to favourite collections', 'お気に入りに追加');
      const onCardKeydown = (e) => {
        if (e.target && e.target.closest('.look-fav42') && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          e.stopPropagation();
          toggleFavCollection42(i);
        }
      };
      button.onkeydown = onCardKeydown;
      button.innerHTML =
        '<div class="featured-mini-svg">' + miniSvg +
        '<i class="look-fav42' + (isFav ? ' is-fav' : '') + '" role="button" tabindex="0" aria-pressed="' + String(isFav) + '" aria-label="' + escXml(favTitle) + '" data-fav-look="' + i + '" title="' + escXml(favTitle) + '">' + (isFav ? '★' : '☆') + '</i>' +
        '</div>' +
        '<span class="look-label42"><b class="look-primary42">' + escXml(primaryName) + '</b><em class="look-sub42" lang="' + secondaryLang + '">' + escXml(secondaryName) + '</em></span>';
      const old = previous.shift();
      // Keep keyboard focus and pointer targets stable while refreshing artwork.
      if (old && old.dataset.look === button.dataset.look) {
        old.innerHTML = button.innerHTML;
        old.onclick = applyOrStar;
        old.onkeydown = onCardKeydown;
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
    editFeat.setAttribute('aria-controls',picker.id);
    editFeat.setAttribute('aria-expanded','false');
    editFeat.onclick = () => {
      if (colFilter42 !== 'all' || page128) { colFilter42 = 'all'; page128 = 0; renderFeaturedLooks(); }
      const nowHidden = picker.classList.toggle('hidden');
      editFeat.setAttribute('aria-expanded',String(!nowHidden));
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
          const existing = next.indexOf(Number(sel.value));
          if (existing >= 0) next[existing] = next[slot];
          next[slot] = Number(sel.value);
          [...picker.children].forEach((field,j)=>field.value=String(next[j]));
          writeStudioPref('featuredLooks', next);
          renderFeaturedLooks();
        };
        picker.append(sel);
      });
    };
  }
  if (!labEl('collectionFilterBar42') && labEl('featuredLooksGrid')) {
    const filterBar = document.createElement('div');
    filterBar.id = 'collectionFilterBar42';
    filterBar.className = 'col-filter-bar42';
    filterBar.setAttribute('role', 'group');
    filterBar.setAttribute('aria-label', pickEnJa('Collection filter', 'コレクション絞り込み'));
    for (const [key, labels] of [
      ['all', ['All (15)', 'すべて (15)', '全部 (15)', '全部 (15)', '전체 (15)', 'ทั้งหมด (15)']],
      ['fav', ['★ Favourites', '★ お気に入り', '★ 最愛', '★ 收藏', '★ 즐겨찾기', '★ โปรด']],
      ['recent', ['Recent', '最近', '最近', '最近', '최근', 'ล่าสุด']],
    ]) {
      const fb = document.createElement('button');
      fb.type = 'button';
      fb.dataset.colFilter = key;
      fb.setAttribute('aria-pressed', String(key === 'all'));
      fb.textContent = pickLocaleLabel(labels);
      fb.onclick = () => {
        colFilter42 = key;
        page128 = 0;
        renderFeaturedLooks();
      };
      filterBar.append(fb);
    }
    labEl('featuredLooksGrid').before(filterBar);
    const emptyNote = document.createElement('p');
    emptyNote.id = 'collectionFilterEmpty42';
    emptyNote.className = 'col-filter-empty42';
    emptyNote.hidden = true;
    labEl('featuredLooksGrid').after(emptyNote);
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
  const samples = buildStarterHeads();
  starter.lastChild.innerHTML = samples.slice(0,3).map(h=>h.xml).join('');
  starter.onclick = () => openStarterGallery(samples,open);
  const creatorBtn = labEl('btnCreateCharacterCreator');
  if (creatorBtn) creatorBtn.onclick = () => window.openCharacters84('builder');
  labEl('btnCreateUpload').onclick = () => labEl('inpArtFile').click();
  labEl('btnCreateUploadLogo').onclick = () => {
    labEl('inpLogoLeft')?.click();
  };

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
    if (typeof openOfudaStudio === 'function') openOfudaStudio();
    else labEl('btnModeOfuda')?.click();
  };
  const boxBtn = document.createElement('button');
  boxBtn.type = 'button';
  boxBtn.id = 'btnCreateBox99';
  boxBtn.textContent = pickLocaleLabel([
    'Tuck-Box Dieline',
    '箱ダイライン',
    '盲盒刀模',
    '盲盒刀模',
    '박스 다이선',
    'แบบกล่องกระดาษ',
  ]);
  boxBtn.title = 'Generate press-ready blind-box & tuck-box flat dielines (100mm cube, mini blind-box, custom mm)';
  boxBtn.onclick = () => {
    if (typeof openBoxStudio99 === 'function') openBoxStudio99();
  };
  packRow.className = 'create-pack-grid85';
  packRow.append(hdrBtn, ofudaBtn, boxBtn);
  labEl('btnCreateReleaseKit').after(packRow);
  labEl('btnCreateReleaseKit').onclick = () => labEl('btnExpReleaseKit1')?.click();

  function syncScope128() {
    labEl('brandHint128').textContent = isActiveCardIndependent() ?
      pickLocaleLabel(['Only this card','この台紙のみ','僅此卡片','仅此卡片','이 카드만','เฉพาะการ์ดนี้']) :
      pickLocaleLabel(['Brand and logo apply to all shared cards.','ブランドとロゴは共通台紙に反映されます。','品牌與標誌套用於共用卡片。','品牌和标志应用于共享卡片。','브랜드와 로고는 공용 카드에 적용됩니다.','แบรนด์และโลโก้ใช้กับการ์ดที่แชร์ทั้งหมด']);
  }
  // Keep the light on the preview mount so a stock change preserves its position.
  const lightRow = labEl('sealLight');
  const lightPosition = labEl('sealLightPosition');
  const lightReset = labEl('sealLightReset');
  const preview = labEl('previewMount');
  function clearLight() {
    preview.classList.remove('manual-foil-light');
    preview.style.removeProperty('--seal-light');
    lightPosition.value = '0';
    lightReset.disabled = true;
  }
  lightPosition.oninput = () => {
    preview.style.setProperty('--seal-light', String(lightPosition.valueAsNumber / 100));
    preview.classList.add('manual-foil-light');
    lightReset.disabled = false;
  };
  lightReset.onclick = clearLight;
  lightPosition.onkeydown = e => {
    if (e.key === 'Escape') clearLight();
  };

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
    lightRow.hidden = s.backdrop !== 'holo';
    if (lightRow.hidden && !lightReset.disabled) clearLight();
    if (title.value !== s.titleText) title.value = s.titleText;
    if (business.value !== card.brandLeft) business.value = card.brandLeft;
    if (box.querySelector('#summary62')) describeStep();
    for(const badge of box.querySelectorAll('[data-card-scope]')) {
      const own = isActiveCardIndependent();
      badge.classList.toggle('scope-series',!own);
      badge.textContent = own ? 'Plate' : 'Series';
    }
    const count=stickers.some(st=>st.cardOverride)||ui.kitPerCardBacking ? stickers.length : 1;
    labEl('createKitSummary').textContent=pickLocaleLabel(['Backing card sets','台紙セット数','背卡組數','背卡套数','카드 세트','ชุดการ์ด'])+' × '+count;
    if (badgeInp && document.activeElement !== badgeInp) badgeInp.value = s.badgeNum || '';
    if (jpInp && document.activeElement !== jpInp) jpInp.value = s.kanjiText || s.jpName29 || '';
    suggestKana();
    const serRow = Array.isArray(card.credits) ? card.credits.find((r) => /series/i.test(r.label || '')) : null;
    if (seriesInp && document.activeElement !== seriesInp) seriesInp.value = serRow ? serRow.value : '';
    if (qrUrlInp && document.activeElement !== qrUrlInp) qrUrlInp.value = card.qrUrl || '';
    if (qrTog) qrTog.checked = !!card.showQr;
    if (qrStyle) qrStyle.value = card.qrStyle || 'classic';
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
    ['featuredLooksGrid',['Design','デザイン','風格','风格','스타일','สไตล์']],
    ['btnCreateUpload',['Character','キャラクター','角色','角色','캐릭터','ตัวละคร']],
    ['inpCreateQrUrl',['Details','詳細','詳細','详情','세부정보','รายละเอียด']],
    ['btnDownloadSticker',['Finish','仕上げ','完成','完成','마무리','เสร็จสิ้น']],
  ];
  const headings = [...box.querySelectorAll(':scope > label:not(.create-field-lbl)')];
  const detailsRow = document.createElement('div');
  detailsRow.className = 'create-grid-2';
  for (const input of [badgeInp,seriesInp]) {
    const cell = input.parentElement;
    cell.parentElement.classList.add('singleField62');
    detailsRow.append(cell);
  }
  // Move secondary studio logo upload from Character into Details to group card controls
  const brandLogoRow = box.querySelector('.brand-row128');
  headings[2].after(detailsRow);
  if (brandLogoRow) detailsRow.after(brandLogoRow);

  const previewBack = makeLabButton('', () => labEl('btnModeCardBack').click());
  previewBack.type = 'button';
  previewBack.id = 'previewBack62';
  headings[3].before(previewBack);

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

  // Consolidate secondary mockups, preflight, layout check & history inside #moreFinish62
  const advanced = document.createElement('details');
  advanced.id = 'moreFinish62';
  advanced.className = 'create-more-box85';
  advanced.dataset.createPanel = 3;
  const more = document.createElement('summary');
  advanced.append(more);
  for (const id of ['btnCreateSetMockup','btnCreateSocialMockup','btnCreatePreflight']) {
    advanced.append(labEl(id));
  }
  const finishExtrasRow = labEl('createFinishExtrasRow85');
  if (finishExtrasRow) {
    finishExtrasRow.removeAttribute('data-create-panel');
    advanced.append(finishExtrasRow);
  }
  box.append(advanced);
  const summary = document.createElement('div');
  summary.id = 'summary62';
  const artBar = document.createElement('div');
  artBar.id = 'designArt95';
  artBar.dataset.createPanel = '0';
  artBar.innerHTML = '<button type="button"><img alt=""><span></span></button><button type="button"></button>';
  const [editArt, uploadArt] = artBar.children;
  editArt.onclick = () => selectStep(1, true);
  uploadArt.onclick = () => labEl('btnCreateUpload').click();
  const footer = document.createElement('div');
  const finishSeal = makeLabButton('', () => selectStep(3, true));
  finishSeal.type = 'button';
  finishSeal.id = 'finishSeal';
  finishSeal.dataset.createPanel = '1';
  headings[2].before(finishSeal);
  footer.id = 'createPager62';
  const previous = makeLabButton('', () => selectStep(selected-1, true));
  const next = makeLabButton('', () => selectStep(selected+1, true));
  previous.type = next.type = 'button';
  footer.append(previous,next);
  let selected = Number(box.dataset.lastStep || 0);
  const visited = new Set();
  function describeStep() {
    const s = stickers[ui.activeIdx];
    summary.hidden = !selected;
    summary.textContent = [s?.titleText,card.brandLeft,getStickerMm()+' mm'].filter(Boolean).join('  ·  ');
    previewBack.textContent = pickLocaleLabel(['Preview card back','台紙の裏面を見る','預覽卡背','预览卡背','카드 뒷면 보기','ดูหลังการ์ด']);
    const labels = steps.map(([,names]) => pickLocaleLabel(names));
    const name = s?.titleText || labels[1];
    const src = s && getStickerArtUrl(s);
    const thumb = editArt.firstElementChild;
    thumb.hidden = !src;
    if (src && thumb.getAttribute('src') !== src) thumb.src = src;
    editArt.lastElementChild.textContent = name;
    editArt.title = labels[1] + ' · ' + name;
    editArt.setAttribute('aria-label', editArt.title);
    uploadArt.textContent = pickLocaleLabel(['Upload artwork','原画を追加','上傳圖片','上传图片','그림 업로드','อัปโหลดภาพ']);
    previous.hidden = !selected;
    next.hidden = selected === 3;
    previous.textContent = selected ? '← '+labels[selected-1] : '';
    next.textContent = selected < 3 ? labels[selected+1]+' →' : '';
    more.textContent = pickLocaleLabel(['Mockups, layout & print checks','モックアップ・配置・印刷確認','樣品・版面與印刷檢查','样品・布局与印刷检查','목업·배치·인쇄 확인','แบบจำลอง เค้าโครง และตรวจพิมพ์']);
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
    visited.add(selected);
    selected = Math.max(0,Math.min(3,i));
    if (selected !== 0) clearLight();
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
    applyToolIcon(jump,['Colourways','Builder','QR','Save'][i]);
    jump.type = 'button';
    jumps.append(jump);
  });
  tour.closest('.create-intro').after(jumps,summary,artBar);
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
    btnSurpriseStyle:'Variations', btnOpenFavourites:'Favourites', btnOpenRecent:'Recent',
    btnOpenBorders:'Borders', btnOpenFoil:'Foil', btnCreateSetMockup:'Mockups', btnCreatePreflight:'Print check',
    btnCheckLayout:'Layout check', btnOpenHistory:'History', btnCreateReleaseKit:'Releases'
  })) applyToolIcon(labEl(id),key);
  const ro = new ResizeObserver(() => {
    const pinned = getComputedStyle(stage).position==='sticky' ? stage.offsetHeight + (parseFloat(getComputedStyle(stage).top)||0) : 0;
    jumps.style.setProperty('--stage-offset',pinned+'px');
  });
  ro.observe(stage);
  box.teardownCreateSteps = () => {
    clearLight();
    delete box.syncSealAdjustments;
    phoneHeader73.removeEventListener('change', resizeCollections);
    ro.disconnect();
    delete box.revealControl66;
    delete box.teardownCreateSteps;
  };
  window.localizeCreateExtras = () => {
    if (!jumps.isConnected) return;
    for (const [node, labels] of adjustmentLabels) node.textContent = pickLocaleLabel(labels);
    lightRow.querySelector('label').textContent = pickLocaleLabel(['Preview lighting','光の位置（プレビュー）','預覽光源','预览光源','조명 미리보기','แสงตัวอย่าง']);
    lightReset.textContent = pickLocaleLabel(['Reset light','光をリセット','重設光源','重置光源','조명 초기화','รีเซ็ตแสง']);
    box.syncSealAdjustments();
    finishSeal.textContent = pickLocaleLabel(['Skip card details → Finish','カード設定を省いて仕上げへ','略過卡片設定 → 完成','跳过卡片设置 → 完成','카드 설정 건너뛰기 → 완료','ข้ามรายละเอียดการ์ด → เสร็จสิ้น']);
    labEl('btnCreateTransparent').textContent = pickLocaleLabel(['Transparent PNG · no background','透過PNG（背景なし）','透明 PNG（無背景）','透明 PNG（无背景）','투명 PNG · 배경 없음','PNG โปร่งใส · ไม่มีพื้นหลัง']);
    labEl('createPngInfo').textContent = '2048 × 2048 px · ' + pickLocaleLabel(['No bleed','塗り足しなし','無出血','无出血','재단 여백 없음','ไม่มีระยะตัดตก']);
    labEl('btnDownloadSticker').textContent = pickLocaleLabel(['Seal PNG · as previewed','シールPNGをダウンロード（プレビュー）','貼紙 PNG（預覽）','贴纸 PNG（预览）','씰 PNG · 미리보기','PNG สติกเกอร์ · ตามภาพตัวอย่าง']);
    labEl('btnCreateReleaseKit').textContent = pickLocaleLabel([
      'Save complete seal & card kit (.ZIP)','シールと台紙の一式を保存 (.ZIP)','儲存貼紙與背卡套件 (.ZIP)',
      '保存贴纸与背卡套件 (.ZIP)','스티커 및 뒷면 카드 세트 저장 (.ZIP)','บันทึกชุดสติกเกอร์และการ์ด (.ZIP)',
    ]);
    box.querySelector('.qr-link76').textContent = pickLocaleLabel([
      'QR code link','QRコードのリンク','QR 碼連結','二维码链接','QR 코드 링크','ลิงก์คิวอาร์โค้ด',
    ]);
    const fbar = labEl('collectionFilterBar42');
    if (fbar) {
      const fMap = {
        all: pickLocaleLabel(['All (15)', 'すべて (15)', '全部 (15)', '全部 (15)', '전체 (15)', 'ทั้งหมด (15)']),
        fav: pickLocaleLabel(['★ Favourites', '★ お気に入り', '★ 最愛', '★ 收藏', '★ 즐겨찾기', '★ โปรด']),
        recent: pickLocaleLabel(['Recent', '最近', '最近', '最近', '최근', 'ล่าสุด']),
      };
      fbar.querySelectorAll('[data-col-filter]').forEach((b) => {
        if (fMap[b.dataset.colFilter]) b.textContent = fMap[b.dataset.colFilter];
      });
      if (colFilter42 !== 'all') renderFeaturedLooks();
    }
    tour.querySelector('p').textContent = pickLocaleLabel([
      'Try a collection, foil or border on the current seal. Choose Character to change the artwork or name. Add an optional QR code in Details, then download in Finish.',
      '今のシールでコレクションや箔、飾り枠を試せます。「キャラクター」で原画と名前を変更し、「詳細」で必要に応じてQRコードを追加します。「仕上げ」でダウンロードできます。',
      '先試試系列風格、箔紙與邊框。在「角色」更換圖片或名稱，在「詳細」選擇是否加入 QR 碼，最後到「完成」下載。',
      '先试试系列风格、箔纸和边框。在「角色」更换图片或名称，在「详情」选择是否添加二维码，最后到「完成」下载。',
      '스타일과 포일, 테두리를 먼저 시험해 보세요. 캐릭터에서 그림과 이름을 바꾸고 세부정보에서 QR 코드를 추가한 후 마무리에서 다운로드하세요.',
      'ลองเลือกสไตล์ ฟอยล์ หรือกรอบ เปลี่ยนภาพและชื่อในตัวละคร เพิ่ม QR ในรายละเอียดได้ตามต้องการ แล้วดาวน์โหลดในเสร็จสิ้น'
    ]);
    previous128.setAttribute('aria-label',pickLocaleLabel(['Previous looks','前のスタイル','上一組','上一组','이전 스타일','แบบก่อนหน้า']));
    next128.setAttribute('aria-label',pickLocaleLabel(['Next looks','次のスタイル','下一組','下一组','다음 스타일','แบบถัดไป']));
    syncScope128();
    showPalettes128(!palBox.classList.contains('short128'));
    starter.firstChild.textContent = pickLocaleLabel(['Try characters & foils','キャラ原画と箔を試す','試用角色與箔','试用角色与箔','캐릭터와 박 미리보기','ลองตัวละครและฟอยล์']);
    if (creatorBtn) creatorBtn.textContent = pickLocaleLabel(['Character Creator','キャラクター作成','角色製作器','角色制作器','캐릭터 제작기','สร้างตัวละคร']);
    describeStep();
    syncBorder99(stickers[ui.activeIdx]);
    syncInks(stickers[ui.activeIdx]);
  };
  window.localizeCreateExtras();
  tour.open = readStudioPref('guide', false);
  tour.ontoggle = () => writeStudioPref('guide', tour.open);
  labEl('btnCreateTransparent').onclick = labEl('btnDownloadSticker').onclick = async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      const i = ui.activeIdx,
        s = stickers[i],
        name = pressName(s, i);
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
