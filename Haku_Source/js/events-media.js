'use strict';

// drag-and-drop head uploads, cleanup filter wiring, local font loader, json save/load
// tip: a hair dryer softens vinyl joints, sadly it does not fix low-res jpgs
function loadProjectJsonFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!applyLoadedStudioState(data, { replaceAssets: true })) {
        toast('Invalid project or missing artwork. Current project unchanged.');
        return;
      }
      commitHistoryNow();
      syncAllControls();
      loadActiveFonts().then(renderStage);
      toast(`Loaded project: ${file.name}`);
    } catch (err) {
      toast('Invalid JSON file');
    }
  };
  reader.readAsText(file);
}

function initMediaEvents() {
  const openMonstersTab = () => {
    ui.sidebarPanel = 'sticker';
    syncModeUI();
    const tabBtn = document.querySelector('.stab-btn[data-stab="colors"]');
    if (tabBtn) tabBtn.click();
  };

  document
    .getElementById('btnStageAddHead')
    .addEventListener('click', () => document.getElementById('inpArtFile').click());
  document
    .getElementById('btnStageBulkHeads')
    .addEventListener('click', () => document.getElementById('inpBulkArt').click());
  document.getElementById('btnStageJumpFilters').addEventListener('click', openMonstersTab);

  const reprocessActiveArt = async () => {
    const s = stickers[ui.activeIdx];
    await processHeadArt(s);
    if (s.artLibraryId) {
      const slot = headLibrary.find((h) => h.id === s.artLibraryId);
      if (slot) {
        slot.cleanAssetId = s.artCleanAssetId;
        slot.bgMode = s.artBgMode || 'none';
        slot.bgColor = s.artBgColor || '#ffffff';
        slot.bgTol = s.artBgTol ?? 42;
      }
    }
    commitHistoryNow();
    syncAllControls();
    renderStage();
    persistStudioState();
  };

  const MAX_HEAD_UPLOAD_PX = 2400;
  const capRasterDataUrl = (dataUrl, maxDim = MAX_HEAD_UPLOAD_PX) =>
    new Promise((resolve) => {
      if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/') || dataUrl.startsWith('data:image/svg')) {
        return resolve({ dataUrl, resized: false });
      }
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h || Math.max(w, h) <= maxDim) {
          return resolve({ dataUrl, resized: false, origW: w, origH: h });
        }
        const scale = maxDim / Math.max(w, h);
        const nw = Math.max(1, Math.round(w * scale));
        const nh = Math.max(1, Math.round(h * scale));
        const c = document.createElement('canvas');
        c.width = nw;
        c.height = nh;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, nw, nh);
        const isJpeg = dataUrl.startsWith('data:image/jpeg') || dataUrl.startsWith('data:image/jpg');
        const out = isJpeg ? c.toDataURL('image/jpeg', 0.93) : c.toDataURL('image/png');
        resolve({ dataUrl: out, resized: true, origW: w, origH: h, newW: nw, newH: nh });
      };
      img.onerror = () => resolve({ dataUrl, resized: false });
      img.src = dataUrl;
    });
  window.capRasterDataUrl = capRasterDataUrl;

  const loadHeadIntoCard = (file, idx, slotIdx) =>
    new Promise((resolve) => {
      const s = stickers[idx];
      readFileAsDataUrl(file, async (d) => {
        if (!s || !stickers.includes(s)) return resolve(false);
        const isJpg = /\.(jpe?g)$/i.test(file.name) || /^image\/jpe?g$/i.test(file.type);
        const libIdx =
          slotIdx >= headLibrary.length
            ? -1
            : typeof slotIdx === 'number'
              ? slotIdx
              : idx < headLibrary.length
                ? idx
                : -1;
        if (isPressSvg(d) || /\.svg$/i.test(file.name)) {
          try {
            d = pressVector(d).data;
          } catch (err) {
            toast(err.message);
            return resolve(false);
          }
        } else {
          const capped = await capRasterDataUrl(d, MAX_HEAD_UPLOAD_PX);
          d = capped.dataUrl;
          if (capped.resized) {
            toast(`Resized ${capped.origW}×${capped.origH} upload to ${capped.newW}×${capped.newH} for fast local storage`);
          } else if (capped.origW && capped.origH) {
            const stMm = typeof getStickerMm === 'function' ? getStickerMm() : 48;
            const printMm = Math.max(8, stMm * 0.76 * ((s.artScale || DEFAULT_HEAD_SCALE) / 100));
            const effDpi = Math.round((Math.min(capped.origW, capped.origH) / printMm) * 25.4);
            if (effDpi < 240) {
              toast(`Artwork is ${capped.origW}×${capped.origH}px (~${effDpi} DPI at ${stMm}mm) — 600px+ recommended for crisp 300 DPI print`);
            }
          }
        }
        const rawId = registerArtAsset(d);
        const autoMode = isJpg ? 'auto' : 'none';
        s.artLibraryId = libIdx >= 0 ? headLibrary[libIdx].id : null;
        s.artRawAssetId = rawId;
        s.artEditedAssetId = null;
        s.artBgMode = autoMode; // Auto-detect corner BG color for JPG uploads
        s.artDefringe = true;
        s.artRemoveIslands = true;
        s.artAutoTrim = true;
        if (isPressSvg(d)) pressResetVector(s);
        s.builder20 = null;
        s.pressMask = [];
        s.pressDepth = 'behind';
        await processHeadArt(s);
        if (!s.artLocked) fitDefaultHead(s);
        if (libIdx >= 0) {
          headLibrary[libIdx].rawAssetId = rawId;
          headLibrary[libIdx].editedAssetId = null;
          headLibrary[libIdx].cleanAssetId = s.artCleanAssetId;
          headLibrary[libIdx].bgMode = autoMode;
          headLibrary[libIdx].bgColor = s.artBgColor || '#ffffff';
          headLibrary[libIdx].bgTol = s.artBgTol ?? 42;
        }
        resolve();
      });
    });

  const handleArtFile = async (file,idx=ui.activeIdx, stayOnDesk=false) => {
    if (!file) return;
    const target = stickers[idx];
    if (!target) return;
    if (!/^image\//i.test(file.type) && !/\.(png|jpe?g|webp|svg|gif|avif)$/i.test(file.name))
      return toast(pickEnJa('Choose an image file.','画像を選択してください。'));
    if (historyDebounceTimer!==null) commitHistoryNow();
    if ((await loadHeadIntoCard(file, idx)) === false || !stickers.includes(target)) return;
    if (!stayOnDesk) openMonstersTab();
    commitHistoryNow();
    syncAllControls();
    renderStage();
    persistStudioState();
    toast(
      target.artBgMode && target.artBgMode !== 'none'
        ? 'Artwork loaded + background & stray bits auto-cleaned!'
        : isPressSvg(getStickerArtUrl(target))
          ? 'Vector artwork loaded'
          : 'Artwork loaded & auto-trimmed!'
    );
    return true;
  };
  window.importCharacter84 = file => handleArtFile(file,ui.activeIdx,true);

  const handleBulkFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter(
      (f) => /^image\//i.test(f.type) || /\.(png|jpe?g|webp|svg)$/i.test(f.name)
    );
    if (!files.length) return;
    toast(`Processing ${files.length} artwork file(s)…`);
    const used = new Set();
    const baseStyle = stickers[ui.activeIdx] || stickers[0];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      let target = -1;
      for (let k = 0; k < stickers.length; k++) {
        if (!used.has(k)) {
          target = k;
          break;
        }
      }
      if (target === -1) {
        const nextNum = String(stickers.length + 1).padStart(2, '0');
        const stem = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().toUpperCase().slice(0, 18);
        const cloned = makeSticker({
          ...(baseStyle ? structuredClone(baseStyle) : {}),
          name: `No. ${nextNum} ${stem || 'Plate'}`,
          badgeNum: nextNum,
          titleText: stem || `PLATE ${nextNum}`,
          cardOverride: null,
          artLibraryId: null,
          artRawAssetId: null,
          artEditedAssetId: null,
          artCleanAssetId: null,
          artLocked: false,
        });
        stickers.push(cloned);
        target = stickers.length - 1;
      }
      if ((await loadHeadIntoCard(f, target, target)) !== false) used.add(target);
    }
    openMonstersTab();
    commitHistoryNow();
    syncAllControls();
    renderStage();
    persistStudioState();
    toast(`Loaded & cleaned ${used.size} artwork file(s)!`);
  };

  document.getElementById('inpArtFile').addEventListener('change', (e) => {
    handleArtFile(e.target.files[0]);
    e.target.value = '';
  });

  // Direct clipboard image paste (Ctrl+V / Cmd+V) onto the active seal (v40.96)
  document.addEventListener('paste', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
    if (document.querySelector('dialog[open], .folio-modal:not(.hidden)')) return;
    const items = Array.from(e.clipboardData?.items || []);
    const imgItem = items.find((it) => it.kind === 'file' && /^image\/(png|jpeg|webp|svg\+xml)$/i.test(it.type));
    if (!imgItem) return;
    const file = imgItem.getAsFile();
    if (!file) return;
    e.preventDefault();
    handleArtFile(file);
  });

  document.getElementById('inpSlotArt').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file || pendingSlotUploadIdx === null) return;
    const slotIdx = pendingSlotUploadIdx;
    pendingSlotUploadIdx = null;
    if ((await loadHeadIntoCard(file, ui.activeIdx, slotIdx)) === false) return;
    commitHistoryNow();
    syncAllControls();
    renderStage();
    persistStudioState();
    toast(`Loaded ${headLibrary[slotIdx].label} into picker & active card!`);
  });

  // Bulk upload all 5 heads at once, auto-matching by filename keywords
  document.getElementById('inpBulkArt').addEventListener('change', async (e) => {
    await handleBulkFiles(e.target.files);
    e.target.value = '';
  });

  // Stage drag-and-drop (heads or project JSON)
  const stageScroll = document.getElementById('stageScroll');
  const hint = document.createElement('div');
  hint.id = 'stageDropHint';
  hint.hidden = true;
  stageScroll.parentElement.append(hint);
  let marked;
  function clearTarget() {
    marked?.classList.remove('is-drop-target');
    marked = null;
    hint.hidden = true;
  }
  function dropIndex(e) {
    const tile = e.target.closest('[data-gidx]');
    if (tile) return Number(tile.dataset.gidx);
    const pair = e.target.closest('.compare-column');
    if (pair && pair===stageScroll.querySelectorAll('.compare-column')[1]) return ui.compareIdx;
    return ui.activeIdx;
  }
  stageScroll.addEventListener('dragover', (e) => {
    if (!Array.from(e.dataTransfer?.types||[]).includes('Files')) return;
    e.preventDefault();
    e.dataTransfer.dropEffect='copy';
    const box=e.target.closest('[data-gidx],.compare-column') || stageScroll;
    if (marked!==box) {
      clearTarget();
      marked=box;
      box.classList.add('is-drop-target');
      const st=stickers[dropIndex(e)];
      hint.textContent=e.dataTransfer.items.length===1 && st?.artLocked ?
        pickEnJa('Artwork locked','原画ロック中') : e.dataTransfer.items.length>1 ? pickEnJa('Import multiple files','一括読み込み') :
        pickEnJa('Artwork target · ','画像の配置先 · ')+(st?.badgeNum||'')+' '+(st?.titleText||'');
      hint.hidden=false;
    }
  });
  stageScroll.addEventListener('dragleave',e=>{
    if (!stageScroll.contains(e.relatedTarget)) clearTarget();
  });
  window.addEventListener('dragend',clearTarget);
  stageScroll.addEventListener('drop', (e) => {
    e.preventDefault();
    clearTarget();
    const files = e.dataTransfer && e.dataTransfer.files;
    if (!files || !files.length) return;
    const jsonFile = Array.from(files).find((f) => /\.json$/i.test(f.name) || f.type === 'application/json');
    if (jsonFile) {
      loadProjectJsonFile(jsonFile);
      return;
    }
    if (files.length === 1) {
      const idx = dropIndex(e);
      if (stickers[idx]?.artLocked) {
        toast(pickEnJa('Unlock the artwork before dropping a replacement.','原画のロックを解除してください。'));
        return;
      }
      handleArtFile(files[0],idx);
    } else handleBulkFiles(files);
  });

  const dropZone = document.getElementById('artDropZone');
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('border-oxblood');
  });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('border-oxblood'));
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('border-oxblood');
    if (e.dataTransfer.files[0]) handleArtFile(e.dataTransfer.files[0]);
  });

  document.getElementById('btnClearArt').addEventListener('click', () => {
    const s = stickers[ui.activeIdx];
    s.artLibraryId = null;
    s.artRawAssetId = null;
    s.artEditedAssetId = null;
    s.artCleanAssetId = null;
    commitHistoryNow();
    syncAllControls();
    renderStage();
    persistStudioState();
  });

  // Head art filter controls
  document.getElementById('sArtBgMode').addEventListener('change', (e) => {
    stickers[ui.activeIdx].artBgMode = e.target.value;
    reprocessActiveArt();
  });
  document.getElementById('sArtBgColor').addEventListener('input', (e) => {
    stickers[ui.activeIdx].artBgColor = e.target.value;
  });
  document.getElementById('sArtBgColor').addEventListener('change', reprocessActiveArt);
  document.getElementById('sArtBgTol').addEventListener('input', (e) => {
    stickers[ui.activeIdx].artBgTol = parseInt(e.target.value, 10);
    document.getElementById('vArtBgTol').textContent = e.target.value;
  });
  document.getElementById('sArtBgTol').addEventListener('change', reprocessActiveArt);
  document.getElementById('sArtDefringe').addEventListener('change', (e) => {
    stickers[ui.activeIdx].artDefringe = e.target.checked;
    reprocessActiveArt();
  });
  document.getElementById('sArtRemoveIslands').addEventListener('change', (e) => {
    stickers[ui.activeIdx].artRemoveIslands = e.target.checked;
    reprocessActiveArt();
  });
  labEl('openArtworkLab').onclick = () => window.openArtworkLab();
  const autoGuardEl = document.getElementById('chkAutoAvoidOverlap');
  if (autoGuardEl) {
    autoGuardEl.addEventListener('change', (e) => {
      ui.autoAvoidOverlap = !!e.target.checked;
      if (ui.autoAvoidOverlap && typeof applyLiveCollisionGuard === 'function') {
        applyLiveCollisionGuard(stickers[ui.activeIdx]);
      }
      syncAllControls();
      renderStage();
      scheduleAutosave();
      toast(ui.autoAvoidOverlap ? 'Live collision guard enabled' : 'Live collision guard off');
    });
  }
  document.getElementById('sArtAutoTrim').addEventListener('change', (e) => {
    stickers[ui.activeIdx].artAutoTrim = e.target.checked;
    reprocessActiveArt();
  });
  document.getElementById('sArtVib').addEventListener('input', (e) => {
    stickers[ui.activeIdx].artVibrance = parseInt(e.target.value, 10);
    document.getElementById('vArtVib').textContent = e.target.value + '%';
  });
  document.getElementById('sArtVib').addEventListener('change', reprocessActiveArt);
  document.getElementById('sArtCon').addEventListener('input', (e) => {
    stickers[ui.activeIdx].artContrast = parseInt(e.target.value, 10);
    document.getElementById('vArtCon').textContent = e.target.value + '%';
  });
  document.getElementById('sArtCon').addEventListener('change', reprocessActiveArt);
  document.getElementById('sArtOutW').addEventListener('input', (e) => {
    stickers[ui.activeIdx].artOutlineW = parseInt(e.target.value, 10);
    document.getElementById('vArtOutW').textContent = e.target.value + 'px';
  });
  document.getElementById('sArtOutW').addEventListener('change', reprocessActiveArt);
  document.getElementById('sArtOutCol').addEventListener('input', (e) => {
    stickers[ui.activeIdx].artOutlineCol = e.target.value;
  });
  document.getElementById('sArtOutCol').addEventListener('change', reprocessActiveArt);
  const vinylSel = document.getElementById('sArtVinylFilter');
  if (vinylSel) {
    vinylSel.addEventListener('change', (e) => {
      stickers[ui.activeIdx].artVinylFilter = e.target.value;
      reprocessActiveArt();
    });
  }
  const hueRng = document.getElementById('sArtHue');
  if (hueRng) {
    hueRng.addEventListener('input', (e) => {
      stickers[ui.activeIdx].artHue = parseInt(e.target.value, 10) || 0;
      const lbl = document.getElementById('vArtHue');
      if (lbl) lbl.textContent = e.target.value + '°';
    });
    hueRng.addEventListener('change', reprocessActiveArt);
  }
  const tempRng = document.getElementById('sArtTemp');
  if (tempRng) {
    tempRng.addEventListener('input', (e) => {
      stickers[ui.activeIdx].artTemp = parseInt(e.target.value, 10) || 0;
      const lbl = document.getElementById('vArtTemp');
      if (lbl) lbl.textContent = (parseInt(e.target.value, 10) > 0 ? '+' : '') + e.target.value;
    });
    tempRng.addEventListener('change', reprocessActiveArt);
  }
  const smOutChk = document.getElementById('sArtOutlineSmooth');
  if (smOutChk) {
    smOutChk.addEventListener('change', (e) => {
      stickers[ui.activeIdx].artOutlineSmooth = e.target.checked;
      reprocessActiveArt();
    });
  }
  const autoWhiteBtn = document.getElementById('btnAutoWhiteOutline');
  if (autoWhiteBtn) {
    autoWhiteBtn.addEventListener('click', () => {
      const s = stickers[ui.activeIdx];
      s.artOutlineCol = '#ffffff';
      s.artOutlineW = 12;
      s.artOutlineSmooth = true;
      reprocessActiveArt();
      toast('Applied 12px smooth white die-cut outline');
    });
  }
  const rstGradeBtn = document.getElementById('btnResetArtGrade');
  if (rstGradeBtn) {
    rstGradeBtn.addEventListener('click', () => {
      const s = stickers[ui.activeIdx];
      s.artHue = 0;
      s.artTemp = 0;
      s.artVibrance = 100;
      s.artContrast = 100;
      s.artVinylFilter = 'none';
      reprocessActiveArt();
      toast('Reset head color grading & vinyl filter');
    });
  }

  document.getElementById('btnDownloadCleanHead').addEventListener('click', () => {
    const s = stickers[ui.activeIdx];
    const artUrl = getStickerArtUrl(s);
    if (!artUrl) return toast('Upload a head first');
    fetch(artUrl)
      .then((r) => r.blob())
      .then((blob) => {
        downloadBlob(blob, `${s.titleText}_${s.badgeNum}_clean_head.png`);
        toast('Downloaded cleaned transparent head PNG');
      });
  });

  initArtEditorModal();

  document.getElementById('btnAddHeadSlot').addEventListener('click', () => {
    const num = String(headLibrary.length + 1).padStart(2, '0');
    const swatches = ['#E01B24', '#15A34A', '#0099CC', '#E31888', '#FF2A55', '#D97706', '#7C3AED', '#0D9488'];
    headLibrary.push({
      id: `head_${Date.now().toString(36)}_${headLibrary.length + 1}`,
      label: `${num} Head`,
      swatch: swatches[headLibrary.length % swatches.length],
      rawAssetId: null,
      editedAssetId: null,
      cleanAssetId: null,
      bgMode: 'none',
      bgColor: '#ffffff',
      bgTol: 42,
    });
    renderHeadLibraryGrid();
    persistStudioState();
    toast(`Added slot "${num} Head"`);
  });

  document.getElementById('btnSampleHeadColors').addEventListener('click', async () => {
    const s = stickers[ui.activeIdx];
    const artUrl = getStickerArtUrl(s);
    if (!artUrl) return toast('Upload a monster head first');
    const pal = await samplePaletteFromHead(artUrl);
    if (!pal) return toast('Could not find distinct colors in head');
    s.col1 = pal.col1;
    s.col2 = pal.col2;
    s.accent = pal.accent;
    if (pal.gold) s.gold = pal.gold;
    commitHistoryNow();
    syncAllControls();
    renderStage();
    toast(`Sampled palette: ${pal.col1} / ${pal.col2}`);
  });

  document.getElementById('btnFlipHeadX').addEventListener('click', () => {
    const s = stickers[ui.activeIdx];
    s.artFlipX = !s.artFlipX;
    commitHistoryNow();
    syncAllControls();
    renderStage();
  });

  document.getElementById('btnResetHeadPos').addEventListener('click', () => {
    const s = stickers[ui.activeIdx];
    fitDefaultHead(s);
    s.artFlipX = false;
    commitHistoryNow();
    syncAllControls();
    renderStage();
    toast('Reset head placement to default');
  });

  bindSticker('sArtScale', 'artScale', parseFloat, 'vArtScale', (v) => v + '%');
  bindSticker('sArtX', 'artX', parseFloat, 'vArtX');
  bindSticker('sArtY', 'artY', parseFloat, 'vArtY');
  bindSticker('sArtRot', 'artRot', parseFloat, 'vArtRot', (v) => v + '°');
  bindSticker('sArtShadow', 'artShadow', parseInt, 'vArtShadow', (v) => v + 'px');

  // Local font uploader (stores base64 dataUrl so exported PNG/SVGs embed local fonts cleanly)
  document.getElementById('inpLocalFont').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const family =
        file.name
          .replace(/\.[^.]+$/, '')
          .replace(/[^a-zA-Z0-9 _-]/g, '')
          .trim() || 'CustomFont';
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      const format =
        ext === 'woff2' ? 'woff2' : ext === 'woff' ? 'woff' : ext === 'otf' ? 'opentype' : 'truetype';
      const mime =
        ext === 'woff2'
          ? 'font/woff2'
          : ext === 'woff'
            ? 'font/woff'
            : ext === 'otf'
              ? 'font/otf'
              : 'font/ttf';
      const dataUrl = `data:${mime};base64,${arrayBufferToBase64(buf)}`;
      const face = new FontFace(family, buf);
      await face.load();
      document.fonts.add(face);
      LOCAL_FONTS.unshift({ family, weight: 400, url: null, dataUrl, format });
      populateFontDropdowns();
      const target = e.target.dataset.fontTarget || 'sTitleFont';
      const property = {sKanjiFont:'kanjiFont', sBadgeFont:'badgeFont'}[target] || 'titleFont';
      stickers[ui.activeIdx][property] = family;
      syncAllControls();
      renderStage();
      commitHistoryNow();
      toast(`Loaded & embedded local font: ${family}`);
    } catch (err) {
      console.error(err);
      toast('Failed to load local font file');
    }
  });

  // Save / Load Complete JSON (deduplicated artAssets + headLibrary + stickers + card + stylePresets)
  document.getElementById('btnSaveJson').addEventListener('click', () => {
    const payload = JSON.stringify(buildSerializedStudioPayload(), null, 2);
    const slug = sanitizeFilenameSlug(card.brandLeft, 'sofubi', { lower: true });
    downloadBlob(new Blob([payload], { type: 'application/json' }), `${slug}_studio_project.json`);
    toast('Saved complete project JSON (with heads)');
    if (typeof playHankoStamp77 === 'function') playHankoStamp77('保', pickEnJa('JSON Saved', 'JSON保存'));
  });
  document.getElementById('inpLoadJson').addEventListener('change', (e) => {
    loadProjectJsonFile(e.target.files[0]);
    e.target.value = '';
  });
}
