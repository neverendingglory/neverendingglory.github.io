'use strict';

// sticker controls, series strip actions, presets, and foil preview toggles
// 48mm is sacred. ask anyone who grew up trading bikkuriman seals in the 80s.
function initStickerEvents() {
  // one-click themes for when you have 5 unpainted test pulls and zero color ideas
  // Full-Kit Theme Presets (Sticker + Backing Card coordinated)
  if (typeof FULL_KIT_PRESETS !== 'undefined') {
    populateSelect('sKitThemeSelect', FULL_KIT_PRESETS, 'id', 'name');
  }
  const btnKitTheme = document.getElementById('btnApplyKitTheme');
  const btnStudioTypo75 = document.getElementById('btnStudioOpenTypo75');
  if (btnStudioTypo75) {
    btnStudioTypo75.addEventListener('click', () => {
      document.querySelector('[data-workspace="Lab"]')?.click();
      setTimeout(() => {
        document.querySelector('#pressLab nav button[data-panel="Lettering"]')?.click();
        setTimeout(() => labEl('btnOpenTypoStudio75')?.click(), 40);
      }, 30);
    });
  }

  if (btnKitTheme) {
    btnKitTheme.addEventListener('click', () => {
      const id = document.getElementById('sKitThemeSelect').value;
      const theme = FULL_KIT_PRESETS.find((t) => t.id === id);
      if (!theme) return;
      Object.assign(stickers[ui.activeIdx], theme.sticker);
      Object.assign(card, theme.card);
      commitHistoryNow();
      syncAllControls();
      loadActiveFonts().then(renderStage);
      toast(`Applied Full-Kit Theme: ${theme.name}`);
      if (typeof playHankoStamp77 === 'function') playHankoStamp77('済', pickEnJa('Theme Applied', 'テーマ適用'));
    });
  }

  // Kanji quick-pick chips
  const kanjiGloss = ['neck / head', 'oni', 'strange / mysterious', 'beast', 'demon', 'dragon',
    'supernatural', 'soul', 'poison', 'curse', 'fang', 'head'];
  const chipWrap = document.getElementById('kanjiChips');
  chipWrap.innerHTML = KANJI_CHIPS.map(
    (ch, i) =>
      `<button type="button" title="${kanjiGloss[i]}" aria-label="${ch} · ${kanjiGloss[i]}" data-kchip="${ch}" class="py-1 rounded-[2px] bg-washi-well hover:bg-oxblood-wash border border-brass-rule font-serif text-xs font-bold text-oxblood transition">${ch}</button>`
  ).join('');
  chipWrap.querySelectorAll('button[data-kchip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stickers[ui.activeIdx].kanjiText = btn.dataset.kchip;
      document.getElementById('sKanjiText').value = btn.dataset.kchip;
      loadActiveFonts().then(renderStage);
      commitHistoryNow();
    });
  });

  // Dentōshoku Traditional Japanese Pigment Swatches
  const dentoWrap = document.getElementById('dentoshokuSwatches');
  if (dentoWrap) {
    dentoWrap.before(inkLibraryButton("studioInkLibrary"));
    const colStudioBtn = document.createElement('button');
    colStudioBtn.type = 'button';
    colStudioBtn.id = 'btnOpenJpColourStudio74';
    colStudioBtn.className = 'ink-btn w-full py-1.5 text-[11px] font-semibold';
    colStudioBtn.textContent = pickEnJa('Japanese Colour Studio & Extractor', '伝統色スタジオ・原画抽出');
    colStudioBtn.onclick = () => {
      document.querySelector('[data-workspace="Lab"]')?.click();
      setTimeout(() => {
        document.querySelector('#pressLab nav button[data-panel="Colourways"]')?.click();
        setTimeout(() => labEl('btnJpColourStudio74')?.click(), 40);
      }, 30);
    };
    dentoWrap.before(colStudioBtn);
  }
  if (dentoWrap && typeof DENTOSHOKU_SWATCHES !== 'undefined') {
    // Pick the higher contrast foreground from the two print extremes.
    const ink = hex => {
      const rgb = hex.slice(1).match(/../g).map(c => parseInt(c, 16) / 255)
        .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
      return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2] > .179 ? 'black' : 'white';
    };
    dentoWrap.innerHTML = DENTOSHOKU_SWATCHES.map(
      (sw, idx) =>
        `<button type="button" data-dento="${idx}" title="${sw.name} (${sw.col1})" class="py-1 rounded-[2px] border border-sumi/40 font-serif text-[11px] font-bold text-washi-sheet shadow-[1px_1px_0_rgba(29,27,24,0.2)] transition hover:scale-105" style="background:${sw.col1};color:${ink(sw.col1)}">${sw.jp}</button>`
    ).join('');
    dentoWrap.querySelectorAll('button[data-dento]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sw = DENTOSHOKU_SWATCHES[parseInt(btn.dataset.dento, 10)];
        if (!sw) return;
        const s = stickers[ui.activeIdx];
        s.col1 = sw.col1;
        s.col2 = sw.col2;
        s.accent = sw.accent;
        s.gold = sw.gold;
        commitHistoryNow();
        syncAllControls();
        renderStage();
        toast(`Applied Dentōshoku pigment: ${sw.name} (${sw.jp})`);
      });
    });
  }

  // Kasane-no-Irome colorway dropdown & native EyeDropper
  if (typeof KASANE_SETS !== 'undefined') {
    populateSelect('sKasaneSelect', KASANE_SETS, 'id', 'name');
  }
  const applyKasane = all => {
    const id = document.getElementById('sKasaneSelect').value;
    const set = KASANE_SETS.find((k) => k.id === id);
    if (!set) return;
    stickers.forEach((st, i) => {
      if (!all && i !== ui.activeIdx) return;
      const p = set.plates[i % set.plates.length];
      st.col1 = p.col1;
      st.col2 = p.col2;
      st.accent = p.accent;
      st.gold = p.gold;
    });
    commitHistoryNow();
    syncAllControls();
    renderStage();
    toast(set.name + (all ? ' · Applied to series' : ' · Applied to active seal'));
  };
  labEl('btnApplyKasane').onclick = () => applyKasane(true);
  labEl('applyKasaneSeal').onclick = () => applyKasane(false);
  document.getElementById('btnScreenEyeDropper').addEventListener('click', async () => {
    if (typeof window.EyeDropper === 'undefined') {
      return toast('Screen EyeDropper requires Chrome or Edge');
    }
    try {
      const ed = new window.EyeDropper();
      const res = await ed.open();
      if (res && res.sRGBHex) {
        stickers[ui.activeIdx].col1 = res.sRGBHex;
        commitHistoryNow();
        syncAllControls();
        renderStage();
        toast(`Sampled ${res.sRGBHex} into Primary color`);
      }
    } catch (e) {
      console.warn('[js/events-sticker.js]', e);
    }
  });

  // Batch Text / CSV Series Plate Importer
  const batchModal = document.getElementById('batchImportModal');
  document.getElementById('btnBatchImport').addEventListener('click', () => {
    batchModal.classList.remove('hidden');
  });
  document.getElementById('btnCloseBatchModal').addEventListener('click', () => {
    batchModal.classList.add('hidden');
  });
  document.getElementById('btnBatchExport')?.addEventListener('click', () => {
    const cleanField = (v) => String(v || '').replace(/[|\r\n]+/g, ' ').trim();
    const rows = stickers.map((st, idx) => {
      const num = cleanField(st.badgeNum || String(idx + 1).padStart(2, '0'));
      const title = cleanField(st.titleText || `SEAL ${idx + 1}`);
      const col = /^#[0-9a-f]{6}$/i.test(st.col1 || '') ? st.col1.toUpperCase() : '#E01B24';
      const jp = cleanField(st.jpName29 || st.tategakiText || st.kanjiText || '');
      const bio = cleanField(st.uraLore || '');
      return [num, title, col, jp, bio].join(' | ');
    });
    const csvText = rows.join('\n');
    const ta = document.getElementById('txtBatchCsv');
    if (ta) ta.value = csvText;
    const slug = sanitizeFilenameSlug(card.brandLeft, 'haku_series', { lower: true });
    downloadBlob(new Blob([csvText + '\n'], { type: 'text/plain;charset=utf-8' }), `${slug}_series_plates.csv`);
    toast(`Exported ${rows.length} plate(s) to CSV`);
  });
  document.getElementById('btnBatchSample')?.addEventListener('click', () => {
    const ta = document.getElementById('txtBatchCsv');
    if (!ta) return;
    ta.value = [
      '01 | WANYUDO | #E01B24 | 輪入道 | Flaming ox-cart demon guarding the dusk road.',
      '02 | TENGU | #C92C24 | 天狗 | Mountain goblin wearing the hexagonal tokin cap.',
      '03 | KITSUNE | #DFB064 | 狐 | Nine-tailed shrine trickster of the vermilion torii.',
      '04 | KAPPA | #3CA374 | 河童 | River imp whose water dish holds its ancient strength.',
      '05 | RAIJIN | #4A6FD6 | 雷神 | Thunder deity ringed by five mitsudomoe taiko drums.',
    ].join('\n');
  });
  document.getElementById('btnRunBatchImport').addEventListener('click', async () => {
    const raw = (document.getElementById('txtBatchCsv').value || '').trim();
    if (!raw) return toast('Paste at least one line first');
    const replace = document.getElementById('chkBatchReplace').checked;
    const template = { ...stickers[ui.activeIdx] };
    const created = [];
    raw.split(/\r?\n/).forEach((line) => {
      const clean = line.trim();
      if (!clean) return;
      const delim = clean.includes('|') ? '|' : clean.includes('\t') ? '\t' : ',';
      const parts = clean.split(delim).map((p) => p.trim());
      let num = '',
        title = '',
        col = '',
        jpStr = '',
        bioStr = '';
      if (parts.length === 1) {
        num = String((replace ? 0 : stickers.length) + created.length + 1).padStart(2, '0');
        title = parts[0];
      } else {
        num = parts[0] || String((replace ? 0 : stickers.length) + created.length + 1).padStart(2, '0');
        title = parts[1] || '';
        const colCandidate = parts[2] || '';
        if (/^#[0-9a-f]{6}$/i.test(colCandidate)) {
          col = colCandidate;
          jpStr = parts[3] || '';
          bioStr = parts.slice(4).join(delim === ',' ? ', ' : ' ').trim();
        } else {
          jpStr = colCandidate;
          bioStr = parts.slice(3).join(delim === ',' ? ', ' : ' ').trim();
        }
      }
      if (!title) return;
      const next = makeSticker({
        ...template,
        photo27: null,
        badgeNum: num.slice(0, 6),
        titleText: title.slice(0, 20),
        name: `No. ${num} ${title}`.trim(),
        monsterProfile43: null,
        builder20: null,
        uraLore: bioStr.slice(0, 140),
        artLibraryId: null,
        artRawAssetId: null,
        artEditedAssetId: null,
        artCleanAssetId: null,
      });
      if (col) next.col1 = col;
      if (jpStr) {
        const glyphs = Array.from(jpStr.normalize('NFC'));
        next.kanjiText = glyphs[0] || next.kanjiText;
        if (glyphs.length > 1) {
          next.jpName29 = jpStr.slice(0, 16);
          next.tategakiText = jpStr.slice(0, 12);
        }
      }
      created.push(next);
    });
    if (!created.length) return toast('No valid rows found');
    if (replace && !(await studioConfirm(`Replace all ${stickers.length} current designs with ${created.length} imported designs?`, 'Replace series'))) return;
    if (historyDebounceTimer !== null) commitHistoryNow();
    if (replace) stickers = created;
    else stickers.push(...created);
    ui.activeIdx = replace ? 0 : stickers.length - created.length;
    batchModal.classList.add('hidden');
    commitHistoryNow();
    syncAllControls();
    loadActiveFonts().then(renderStage);
    toast(`Imported ${created.length} plate(s)`);
  });

  // Series card management
  document.getElementById('btnRenumberCards').addEventListener('click', async () => {
    if (!(await studioConfirm(`Overwrite the numbers of all ${stickers.length} designs in the current order, starting at 01? Prefixes stay unchanged.`, 'Renumber series'))) return;
    if (historyDebounceTimer !== null) commitHistoryNow();
    stickers.forEach((st, i) => {
      st.badgeNum = String(i + 1).padStart(2, '0');
    });
    commitHistoryNow();
    syncAllControls();
    renderStage();
    toast(`Renumbered ${stickers.length} plates (01–${String(stickers.length).padStart(2, '0')})`);
  });
  document.getElementById('btnSyncAllCards').addEventListener('click', async () => {
    if (!(await studioConfirm(`Copy the current style, typography, layout and artwork placement to the other ${stickers.length - 1} designs?`, 'Apply style to series'))) return;
    if (historyDebounceTimer !== null) commitHistoryNow();
    const src = stickers[ui.activeIdx];
    const syncKeys = [...STYLE_PRESET_KEYS, ...SYNC_CARD_EXTRA_KEYS];
    stickers.forEach((st, idx) => {
      if (idx === ui.activeIdx) return;
      syncKeys.forEach((k) => {
        st[k] = src[k];
      });
    });
    commitHistoryNow();
    syncAllControls();
    loadActiveFonts().then(renderStage);
    toast(`Synced border, typography & layout to all ${stickers.length} seals`);
  });
  document.getElementById('btnAddCard').addEventListener('click', () => {
    const nextNum = String(stickers.length + 1).padStart(2, '0');
    stickers.push(
      makeSticker({
        name: `No. ${nextNum}`,
        badgeNum: nextNum,
        titleText: stickers[ui.activeIdx].titleText,
        plateText: sharedCard.brandLeft,
      })
    );
    ui.activeIdx = stickers.length - 1;
    commitHistoryNow();
    syncAllControls();
    loadActiveFonts().then(() => (ui.autoFit ? applyFitZoom() : renderStage()));
    toast(`Added card No. ${nextNum}`);
  });
  document.getElementById('btnDupCard').addEventListener('click', () => {
    if (historyDebounceTimer !== null) commitHistoryNow();
    const copy = structuredClone(stickers[ui.activeIdx]);
    const nextNum = String(stickers.length + 1).padStart(2, '0');
    copy.badgeNum = nextNum;
    copy.name = `${copy.titleText} ${nextNum}`;
    stickers.push(copy);
    ui.activeIdx = stickers.length - 1;
    commitHistoryNow();
    syncAllControls();
    if (ui.autoFit) applyFitZoom();
    else renderStage();
    toast(`Duplicated as No. ${nextNum}`);
  });
  document.getElementById('btnDelCard').addEventListener('click', async () => {
    if (stickers.length <= 1) return toast('Keep at least 1 card in series');
    if (!(await studioConfirm(`Delete ${designNumber(stickers[ui.activeIdx], ui.activeIdx)} ${labEl("seriesTitle").textContent} from this series?`, 'Delete current design'))) return;
    if (historyDebounceTimer !== null) commitHistoryNow();
    stickers.splice(ui.activeIdx, 1);
    ui.activeIdx = Math.max(0, ui.activeIdx - 1);
    commitHistoryNow();
    syncAllControls();
    if (ui.autoFit) applyFitZoom();
    else renderStage();
    toast('Removed card from series');
  });

  // Foil Stock, Micro-Texture, 3D Tilt & Auto-Shimmer controls
  document.getElementById('sHoloStyle').addEventListener('change', (e) => {
    stickers[ui.activeIdx].holoStyle = e.target.value;
    syncDesignControls(e.target.id);
    commitHistoryNow();
    renderStage();
  });
  document.getElementById('sHoloTexture').addEventListener('change', (e) => {
    stickers[ui.activeIdx].holoTexture = e.target.value;
    syncDesignControls(e.target.id);
    commitHistoryNow();
    renderStage();
  });
  document.getElementById('btnHolo3d').addEventListener('click', () => {
    ui.holo3dTilt = !ui.holo3dTilt;
    syncAllControls();
    renderStage();
  });
  document.getElementById('btnAutoShimmer').addEventListener('click', () => {
    ui.autoShimmer = !ui.autoShimmer;
    syncAllControls();
    if (ui.autoShimmer) startAutoShimmerLoop();
  });

  // Sticker Preview Backdrop bar (delegated so Clear / White / Black / Foil / Mat always respond)
  const backdropBar = document.getElementById('stickerBackdropBar');
  if (backdropBar) {
    const surface = document.getElementById('studioSurface');
    const panel = document.getElementById('studioEffectsPanel');
    function syncSurfaceLayout() {
      if (document.body.dataset.workspace === 'Studio' && 'showPopover' in panel) {
        panel.setAttribute('popover','auto');
      } else panel.removeAttribute('popover');
    }
    new MutationObserver(syncSurfaceLayout).observe(document.body,{attributes:true,attributeFilter:['data-workspace']});
    syncSurfaceLayout();
    surface.onchange = () => backdropBar.querySelector('.bg-pill[data-bg="'+surface.value+'"]')?.click();
    backdropBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.bg-pill[data-bg]');
      if (!btn || !stickers[ui.activeIdx]) return;
      stickers[ui.activeIdx].backdrop = btn.dataset.bg;
      syncAllControls();
      renderStage();
      commitHistoryNow();
    });
  }

  // Named Style Presets
  document.getElementById('btnSaveStylePreset').addEventListener('click', async () => {
    const inp = document.getElementById('sStylePresetName');
    const name = (inp.value || '').trim();
    if (!name) return toast('Enter a preset name first');
    const src = stickers[ui.activeIdx];
    const data = {};
    STYLE_PRESET_KEYS.forEach((k) => {
      data[k] = src[k];
    });
    const existing = stylePresets.findIndex((p) => p.name.toLowerCase() === name.toLowerCase());
    if (existing >= 0 && !await studioConfirm('Replace the saved style “'+name+'”?', 'Replace style')) return;
    if (existing >= 0) stylePresets[existing] = { name, data };
    else stylePresets.push({ name, data });
    inp.value = '';
    saveStylePresetsToLocal();
    renderStylePresetSelect();
    document.getElementById('sStylePresetSelect').value = String(
      existing >= 0 ? existing : stylePresets.length - 1
    );
    syncStudioChoices();
    scheduleAutosave();
    toast(`Saved style preset "${name}"`);
  });

  const applySelectedStylePreset = (applyAll) => {
    const sel = document.getElementById('sStylePresetSelect');
    const idx = parseInt(sel.value, 10);
    if (isNaN(idx) || !stylePresets[idx]) return toast('Select a saved preset first');
    const preset = stylePresets[idx];
    const targets = applyAll ? stickers : [stickers[ui.activeIdx]];
    targets.forEach((st) => {
      STYLE_PRESET_KEYS.forEach((k) => {
        if (k in preset.data) st[k] = preset.data[k];
      });
    });
    commitHistoryNow();
    syncAllControls();
    loadActiveFonts().then(renderStage);
    toast(
      applyAll
        ? `Applied "${preset.name}" to all ${stickers.length} seals`
        : `Applied "${preset.name}" to active seal`
    );
  };
  document
    .getElementById('btnApplyStylePreset')
    .addEventListener('click', () => applySelectedStylePreset(false));
  document
    .getElementById('btnApplyStylePresetAll')
    .addEventListener('click', () => applySelectedStylePreset(true));
  document.getElementById('btnDelStylePreset').addEventListener('click', async () => {
    const sel = document.getElementById('sStylePresetSelect');
    const idx = parseInt(sel.value, 10);
    if (isNaN(idx) || !stylePresets[idx]) return toast('No preset selected');
    const preset = stylePresets[idx];
    if (!await studioConfirm('Delete “'+preset.name+'” from saved styles?', 'Delete style')) return;
    if (stylePresets[idx] !== preset) return;
    const removed = stylePresets.splice(idx, 1)[0];
    saveStylePresetsToLocal();
    renderStylePresetSelect();
    syncStudioChoices();
    scheduleAutosave();
    toast(`Deleted preset "${removed.name}"`);
  });

  // Sticker Controls Bindings
  bindSticker('sBorderStyle', 'borderStyle');
  bindSticker('sDieCutShape', 'dieCutShape');
  bindSticker('sBorderFill', 'borderFill');
  bindSticker('sCornerStyle', 'cornerStyle');
  bindSticker('sSubTitleText', 'subTitleText');
  const sbModeEl = document.getElementById('sStarburstMode');
  if (sbModeEl) {
    sbModeEl.addEventListener('change', (e) => {
      stickers[ui.activeIdx].starburstMode = e.target.value;
      syncAllControls();
      renderStage();
      commitHistoryNow();
    });
  }
  bindSticker('sStarburstCol', 'starburstCol');
  bindSticker('sStarburstOp', 'starburstOp', parseInt, 'vStarburstOp', (v) => v + '%');
  document.getElementById('btnLayoutRails').addEventListener('click', () => {
    stickers[ui.activeIdx].layoutMode = 'rails';
    syncAllControls();
    renderStage();
    commitHistoryNow();
  });
  document.getElementById('btnLayoutBand').addEventListener('click', () => {
    stickers[ui.activeIdx].layoutMode = 'band';
    syncAllControls();
    renderStage();
    commitHistoryNow();
  });
  bindSticker('sBorderW', 'borderW', parseFloat, 'vBorderW', (v) => v.toFixed(2) + '×');
  bindSticker('sCornerScale', 'cornerScale', parseFloat, 'vCornerScale', (v) => v.toFixed(2) + '×');
  bindSticker('sPatternDens', 'patternDens', parseFloat, 'vPatternDens', (v) => v.toFixed(2) + '×');
  bindSticker('sKeyline', 'keyline', parseFloat, 'vKeyline', (v) => v.toFixed(1));
  bindSticker('sCornerInlay', 'cornerInlay');
  bindSticker('sCornerInlayCol', 'cornerInlayCol');
  bindSticker('sRoughBorder', 'roughBorder');

  bindSticker('sAutoTitle31', 'autoTitle31');
  bindSticker('chkProtectTitle', 'protectTitle');
  const ptFixBtn = document.getElementById('btnProtectTitleFix');
  if (ptFixBtn) {
    ptFixBtn.onclick = () => {
      const st = stickers[ui.activeIdx];
      if (!st || typeof applyProtectTitleFix !== 'function') return;
      const plan = applyProtectTitleFix(st);
      const conflictEl = document.getElementById('protectTitleConflict');
      if (!plan.ok) {
        if (conflictEl) {
          conflictEl.textContent = plan.conflict;
          conflictEl.classList.remove('hidden');
        }
        toast(plan.conflict);
        return;
      }
      if (conflictEl) {
        conflictEl.textContent = '';
        conflictEl.classList.add('hidden');
      }
      commitHistoryNow();
      syncAllControls();
      renderStage();
      persistStudioState();
      toast(plan.needsFix ? 'Head moved clear of title (undoable)' : 'Title is already clear');
    };
  }
  document.getElementById('room31').onclick = () => {
    const st = stickers[ui.activeIdx],
      target = Number(document.getElementById('room31').dataset.top);
    if (!target || !getStickerArtUrl(st)) return;
    const angle = ((st.artRot || 0) * Math.PI) / 180,
      k = 3.8 * (Math.abs(Math.sin(angle)) + Math.abs(Math.cos(angle)));
    const bottom = Math.min(
      904,
      Math.max(target + 2 * k * 20, 500 + (st.artY ?? 95) + k * (st.artScale || DEFAULT_HEAD_SCALE))
    );
    st.artScale = Math.max(20, Math.min(st.artScale || DEFAULT_HEAD_SCALE, Math.floor((bottom - target) / (2 * k))));
    st.artY = Math.round(bottom - st.artScale * k - 500);
    st.autoTitle31 = true;
    commitHistoryNow();
    syncAllControls();
    renderStage();
    persistStudioState();
  };
  bindSticker('sTitleText', 'titleText');
  bindSticker('sTitleFont', 'titleFont', null, null, null, true);
  bindSticker('sArch', 'arch', parseFloat, 'vArch');
  bindSticker('sTitleSize', 'titleSize', parseFloat, 'vTitleSize');
  bindSticker('sTitleTrack', 'titleTrack', parseFloat, 'vTitleTrack');
  bindSticker('sTitleY', 'titleY', parseFloat, 'vTitleY');
  bindSticker('sExtrude', 'extrude', parseFloat, 'vExtrude');
  bindSticker('sOutline', 'outline', parseFloat, 'vOutline');
  bindSticker('sOuterStroke', 'outerStroke', parseFloat, 'vOuterStroke');
  bindSticker('sShadowOffset', 'shadowOffset', parseFloat, 'vShadowOffset');
  bindSticker('sPlateShift', 'plateShift', parseFloat, 'vPlateShift');
  bindSticker('sTitleHalftone', 'titleHalftone');
  bindSticker('sTitleJitter', 'titleJitter');
  bindSticker('sInkBleed', 'inkBleed');
  bindSticker('sDieCutCorners', 'dieCutCorners');
  document.getElementById('btnResetLetteringFx')?.addEventListener('click', () => {
    const s = stickers[ui.activeIdx];
    if (!s) return;
    Object.assign(s, {
      arch: 18,
      titleTrack: 6,
      extrude: 18,
      outline: 16,
      outerStroke: 7,
      shadowOffset: 0,
      plateShift: 0,
      titleHalftone: false,
      titleJitter: false,
      inkBleed: false,
    });
    commitHistoryNow();
    syncAllControls();
    renderStage();
    toast('Reset lettering FX to defaults');
  });

  document.getElementById('sCrestMode').addEventListener('change', (e) => {
    stickers[ui.activeIdx].crestMode = e.target.value;
    syncAllControls();
    renderStage();
    commitHistoryNow();
  });
  bindSticker('sKanjiText', 'kanjiText', null, null, null, true);
  bindSticker('sKanjiFont', 'kanjiFont', null, null, null, true);
  bindSticker('sKanjiThick', 'kanjiThick', parseFloat, 'vKanjiThick', (v) => v.toFixed(1));
  bindSticker('sKamonType', 'kamonType');
  document.getElementById('inpCrestCustom').addEventListener('change', (e) => {
    readFileAsDataUrl(e.target.files[0], (d) => {
      stickers[ui.activeIdx].crestCustomAssetId = registerArtAsset(d);
      stickers[ui.activeIdx].crestMode = 'custom';
      commitHistoryNow();
      syncAllControls();
      renderStage();
      toast('Uploaded custom seal crest');
    });
    e.target.value = '';
  });
  document.getElementById('btnTraceCrestSvg').addEventListener('click', async () => {
    const s = stickers[ui.activeIdx];
    const crestUrl = getStickerCrestUrl(s);
    if (!crestUrl) return toast('Upload a custom crest PNG first');
    toast('Tracing crest into vector SVG paths…');
    const traced = await traceImageToSvgDataUrl(crestUrl);
    if (!traced) return toast('Vector trace unavailable (check internet)');
    s.crestCustomAssetId = registerArtAsset(traced);
    commitHistoryNow();
    renderStage();
    toast('Converted custom crest to vector SVG!');
  });
  document.getElementById('btnClearCrestCustom').addEventListener('click', () => {
    stickers[ui.activeIdx].crestCustomAssetId = null;
    commitHistoryNow();
    renderStage();
  });
  bindSticker('sCrestShape', 'crestShape');

  bindSticker('sBadgePrefix', 'badgePrefix');
  bindSticker('sBadgeNum', 'badgeNum');
  bindSticker('sBadgeFont', 'badgeFont', null, null, null, true);
  bindSticker('sShowPlate', 'showPlate');
  bindSticker('sPlateText', 'plateText');
  bindSticker('sTategakiSide', 'tategakiSide');
  bindSticker('sTategakiText', 'tategakiText', null, null, null, true);
  // Per-seal Ura-Seal back copy & stats bindings (v40.72)
  document.getElementById('sUraInfoMode')?.addEventListener('change', (e) => {
    if (historyDebounceTimer !== null) commitHistoryNow();
    const seal = stickers[ui.activeIdx];
    selectSealBackSource(seal, e.target.value);
    syncAllControls();
    renderStage();
    commitHistoryNow();
  });
  const guide43 = document.getElementById('btnFieldGuide43');
  guide43.addEventListener('click', openFieldGuide43);
  document.getElementById('btnRandomLore').addEventListener('click', () => {
    const seal = stickers[ui.activeIdx];
    const profile = guideLibrary48(seal.monsterProfile43 || {});
    const observed = staleGuide55(seal, seal.monsterProfile43) ? {} : profile.observed;
    const model = creatorTraits43(seal.builder20);
    const traits = {};
    for (const key of Object.keys(guideTraits43)) {
      const value = profile.traits[key] || model[key] || observed[key];
      if (value && value !== '-') traits[key] = value;
    }
    const previous = sealBackContent(seal).loreRaw;
    const drafts = fieldDrafts43(traits, seal.titleText, studioLang === 'ja', Math.floor(Math.random() * 64),
      profile.voice || 'atlas', profile.power, profile.ecology).filter(note => note !== previous);
    if (!drafts.length) return;
    if (historyDebounceTimer !== null) commitHistoryNow();
    seal.uraLoreDraft = '';
    seal.uraLore = drafts[Math.floor(Math.random() * drafts.length)];
    seal.uraInfoMode = 'lore';
    syncAllControls();
    renderStage();
    commitHistoryNow();
  });
  document.getElementById('sUraLore').addEventListener('input', e => {
    const seal = stickers[ui.activeIdx];
    if (e.target.value.trim() && !seal.uraInfoMode) {
      seal.uraInfoMode = 'lore';
      document.getElementById('sUraInfoMode').value = 'lore';
    }
  });
  bindSticker('sUraLore', 'uraLore');
  bindSticker('sUraRumor', 'uraRumor');
  bindSticker('sUraHeight', 'uraHeight');
  bindSticker('sUraWeight', 'uraWeight');
  bindSticker('sUraOrigin', 'uraOrigin');
  bindSticker('sUraPower', 'uraPower', parseInt, 'vUraPwr');
  bindSticker('sUraDefense', 'uraDefense', parseInt, 'vUraDef');
  bindSticker('sUraSpeed', 'uraSpeed', parseInt, 'vUraSpd');
  document.getElementById('btnResetUraBack')?.addEventListener('click', () => {
    const s = stickers[ui.activeIdx];
    if (!s) return;
    if (historyDebounceTimer !== null) commitHistoryNow();
    Object.assign(s, sealBackDefaults);
    commitHistoryNow();
    syncAllControls();
    renderStage();
    document.getElementById('sUraInfoMode').focus({preventScroll:true});
    toast(pickEnJa('Seal back reset to inherit card','台紙の設定に戻しました'));
  });

  bindSticker('sTitleFill', 'titleFill');
  bindSticker('sCol1', 'col1');
  bindSticker('sCol2', 'col2');
  bindSticker('sGold', 'gold');
  bindSticker('sAccent', 'accent');
  bindSticker('sShadow', 'shadow');

  document.getElementById('sCenterFillMode').addEventListener('change', (e) => {
    stickers[ui.activeIdx].centerFillMode = e.target.value;
    syncAllControls();
    renderStage();
    commitHistoryNow();
  });
  bindSticker('sCenterFillCol', 'centerFillCol');
  bindSticker('sCenterFillOp', 'centerFillOp', parseInt, 'vCenterFillOp', (v) => v + '%');
  bindSticker('sCenterFillPattern', 'centerFillPattern');
  bindSticker('sCenterFillFoilMode', 'centerFillFoilMode');
  bindSticker('sCenterFillScale', 'centerFillScale', parseInt, 'vCenterFillScale', (v) => v + '%');
  bindSticker('sCenterFillInvert', 'centerFillInvert');
  document.getElementById('sGuides').addEventListener('change', (e) => {
    ui.stickerGuides = e.target.checked;
    renderStage();
  });
}
