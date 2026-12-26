'use strict';

// app bootstrap, zoom math, and keyboard shortcuts
// no webpack, no 400mb node_modules. just double click index.html like it's 2004.
function syncFitButtonUI() {
  const fitBtn = document.getElementById('btnZoomFit');
  if (fitBtn) {
    fitBtn.className = ui.autoFit
      ? 'ml-0.5 px-1.5 py-0.5 rounded-[1px] bg-sumi text-washi-sheet border border-sumi text-[10px] font-mono uppercase font-semibold'
      : 'ml-0.5 px-1.5 py-0.5 rounded-[1px] bg-washi-well hover:bg-brass-wash text-sumi border border-brass-hair text-[10px] font-mono uppercase';
    fitBtn.setAttribute('aria-pressed', String(!!ui.autoFit));
  }
  const actualBtn = document.getElementById('btnZoomActual');
  if (actualBtn) {
    actualBtn.setAttribute('aria-pressed', String(!!ui.actualZoom));
  }
}

// Measure a plate rather than scaling the canvas padding, captions or gutters.
function deskAnchor130(x,y) {
  const mount = document.getElementById('previewMount');
  const plates = [...mount.querySelectorAll('.specimen-mount')];
  const index = plates.findIndex(el=>{
    const r=el.getBoundingClientRect();
    return x>=r.left && x<=r.right && y>=r.top && y<=r.bottom;
  });
  const r=(plates[index] || mount).getBoundingClientRect();
  return {mode:ui.mode,index,u:(x-r.left)/(r.width||1),v:(y-r.top)/(r.height||1)};
}

function placeAnchor130(anchor,x,y) {
  if (anchor.mode!==ui.mode) return;
  const sc=document.getElementById('stageScroll');
  const mount=document.getElementById('previewMount');
  const r=(mount.querySelectorAll('.specimen-mount')[anchor.index]||mount).getBoundingClientRect();
  sc.scrollBy({left:r.left+r.width*anchor.u-x,top:r.top+r.height*anchor.v-y,behavior:'instant'});
}

let pendingView130 = 0;
function updateZoom(val, keepAutoFit, anchorPt, keepActualZoom) {
  const sc = document.getElementById('stageScroll');
  const rect = sc.getBoundingClientRect();
  const x = anchorPt?.x ?? rect.left+rect.width/2;
  const y = anchorPt?.y ?? rect.top+rect.height/2;
  const anchor = keepAutoFit || keepActualZoom ? null : anchorPt?.anchor || deskAnchor130(x,y);
  if (!keepAutoFit) ui.autoFit = false;
  if (!keepActualZoom) ui.actualZoom = false;
  ui.zoom = Math.max(20, Math.min(180, val));
  document.getElementById('zoomLabel').textContent = ui.zoom + '%';
  syncFitButtonUI();
  renderStage();
  cancelAnimationFrame(pendingView130);
  pendingView130=requestAnimationFrame(()=>{
    pendingView130=0;
    if (anchor) placeAnchor130(anchor,x,y);
    else centerDesk();
  });
}

function centerDesk() {
  const sc = document.getElementById('stageScroll');
  const canvas = document.getElementById('stageCanvas');
  sc.scrollLeft = (canvas.offsetWidth - sc.clientWidth) / 2;
  sc.scrollTop = (canvas.offsetHeight - sc.clientHeight) / 2;
}

// auto-fit math. uses real clientHeight on mobile so tall cards & ofuda strips fit without clipping
function applyFitZoom() {
  const sc = document.getElementById('stageScroll');
  if (!sc) return renderStage();
  const isMobile = window.innerWidth < 1024;
  const mountStyle = getComputedStyle(document.getElementById('previewMount'));
  const verticalPad = parseFloat(mountStyle.paddingTop)+parseFloat(mountStyle.paddingBottom);
  const pad = isMobile ? 24 : 48;
  const availW = Math.max(160, sc.clientWidth - pad);
  const availH = Math.max(110, sc.clientHeight - verticalPad);
  let fit = 1;
  if (ui.mode === 'kit') {
    // Three frames, two gaps, caption and ruler space are fixed pixels.
    fit = Math.min((sc.clientWidth - (isMobile ? 68 : 122)) / 760, (availH - 28) / 322);
  } else if (ui.mode === 'sticker') {
    if (ui.stickerCompare) {
      fit = Math.min((availW-40) / 660, (availH-36) / (ui.selCompareFace ? 450 : 330));
    } else if (ui.stickerGrid) {
      const rows = Math.max(1, Math.ceil(stickers.length / 2));
      fit = Math.min(availW / 592, availH / (rows * 308));
    } else {
      fit = Math.min(availW / 460, availH / 460);
    }
  } else if (ui.mode === 'spread') {
    fit = Math.min((sc.clientWidth - 64) / 610, (availH - 28) / 416);
  } else if (ui.mode === 'header-card') {
    const d=getHeaderCardDims();
    const view=ui.headerView || (ui.headerFolded ? 'folded-front' : 'flat');
    const bleed=view==='flat' && ui.packBleed ? 6 : 0;
    const height=460*((view==='flat'?d.h:d.h/2)+bleed)/(d.w+bleed);
    fit = Math.min(availW / 460, (availH-38)/(height+(view==='flip-3d'?230:0)));
  } else if (ui.mode === 'ofuda') {
    const od = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
    const ofW = Math.round(165 * (od.w / 30));
    const ofH = Math.round(ofW * ((od.h + (ui.packBleed?6:0)) / (od.w + (ui.packBleed?6:0))));
    fit = Math.min(availW / (ofW + 75), availH / (ofH + 55));
  } else {
    fit = Math.min(availW / 372, availH / 508);
  }
  ui.autoFit = true;
  const cap = document.body.classList.contains('is-stage-focused') ? 180 :
    ui.mode === 'kit' || (ui.mode === 'sticker' && !ui.stickerGrid) ? 135 : 100;
  updateZoom(Math.min(cap, Math.max(20, Math.floor(fit * 100))), true);
}

const STUDIO_THEMES = [
  { id: 'washi', label: 'Washi 和紙', meta: '#F5EFE3', dark: false },
  { id: 'sumi', label: 'Sumi 墨', meta: '#1B1A18', dark: true },
  { id: 'shiro', label: 'Shiro 白', meta: '#FFFFFF', dark: false },
  { id: 'aizome', label: 'Aizome 藍染', meta: '#132238', dark: true },
];

function setStudioTheme(themeId) {
  const clean = STUDIO_THEMES.some((t) => t.id === themeId) ? themeId : 'washi';
  ui.theme = clean;
  ui.darkMode = clean === 'sumi' || clean === 'aizome';
  try {
    localStorage.setItem('haku_press_theme_v1', clean);
  } catch (e) {
    console.warn('[js/app.js]', e);
  }
  applyStudioTheme();
}

function applyStudioTheme() {
  const themeId = STUDIO_THEMES.some((t) => t.id === ui.theme) ? ui.theme : ui.darkMode ? 'sumi' : 'washi';
  ui.theme = themeId;
  const info = STUDIO_THEMES.find((t) => t.id === themeId) || STUDIO_THEMES[0];
  const isDark = info.dark;
  ui.darkMode = isDark;

  document.documentElement.dataset.theme = themeId;
  document.body.dataset.theme = themeId;
  document.documentElement.classList.toggle('theme-sumi-night', isDark);
  document.body.classList.toggle('theme-sumi-night', isDark);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', info.meta);

  const btn = document.getElementById('btnToggleTheme');
  if (btn) {
    btn.textContent = info.label;
    btn.title = 'Cycle interface theme (Washi · Sumi · Shiro · Aizome)';
  }
  document.querySelectorAll('.theme-picker-chip').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.themePick === themeId));
  });
}

function applySidebarCollapsedUI() {
  const aside = document.getElementById('studioSidebar');
  const btn = document.getElementById('btnToggleSidebar');
  const collapsed = !!ui.sidebarCollapsed;
  if (aside) aside.classList.toggle('is-sidebar-collapsed', collapsed);
  if (btn) btn.textContent = tUi(collapsed ? '▶ Panel' : '◀ Panel');
}

let projectLibraryRev = 0;
let projectCoverIndices;
async function updateStorageQuotaLabel() {
  const el = document.getElementById('lblStorageQuota');
  if (!el) return;
  const fmtBytes = (b) =>
    b >= 1024 * 1024 * 1024
      ? `${(b / (1024 * 1024 * 1024)).toFixed(1)} GB`
      : b >= 1024 * 1024
        ? `${(b / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(b / 1024))} KB`;
  try {
    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      const est = await navigator.storage.estimate();
      if (est && typeof est.usage === 'number') {
        const pct = est.quota ? Math.round((est.usage / est.quota) * 100) : 0;
        el.textContent = est.quota
          ? `${tUi('Storage')}: ${fmtBytes(est.usage)} (${pct}%)`
          : `${tUi('Storage')}: ${fmtBytes(est.usage)}`;
        el.classList.toggle('text-oxblood', pct >= 80);
        return;
      }
    }
  } catch (err) {
    // Fallback to active art asset estimate
  }
  const stats = typeof getArtAssetsStats === 'function' ? getArtAssetsStats() : null;
  el.textContent = stats ? `${tUi('Storage')}: ${stats.sizeLabel}` : '';
}

async function renderProjectsModalList() {
  updateStorageQuotaLabel();
  const revision = ++projectLibraryRev;
  projectCoverIndices?.disconnect();
  const listEl = document.getElementById('projectsList');
  const statusEl = document.getElementById('lblActiveProjectStatus');
  if (!listEl) return;
  const projects = await listSavedProjects();
  if (revision !== projectLibraryRev) return;
  const order = labEl('selProjectSort').value;
  const pins = projectPins89();
  projects.sort((a,b)=>Number(pins.has(b.id))-Number(pins.has(a.id)) || (order === 'name' ? a.name.localeCompare(b.name,undefined,{numeric:true}) :
    order === 'count' ? b.plateCount-a.plateCount : b.updatedAt-a.updatedAt));
  const activeMeta = activeProjectId ? projects.find((p) => p.id === activeProjectId) : null;
  if (statusEl) {
    statusEl.textContent = activeMeta
      ? `Active: ${activeMeta.name} (${activeMeta.plateCount} plates)`
      : tUi('Active: Unsaved Draft (autosaved locally)');
  }
  if (!projects.length) {
    const msg = tUi(
      'No named projects saved yet. Type a name above and click Save As to keep multiple toy lines in IndexedDB.'
    );
    listEl.innerHTML = `<div class="p-4 text-center text-sumi-muted border border-dashed border-brass-rule rounded-[2px]">${escXml(msg)}</div>`;
    return;
  }
  const fmtDate = (ts) => {
    try {
      return new Date(ts).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (e) {
      return '';
    }
  };
  const foldersMap = typeof getProjectFoldersMap === 'function' ? getProjectFoldersMap() : {};
  const folderCounts = new Map();
  let uncatCount = 0;
  for (const p of projects) {
    const fName = foldersMap[p.id];
    if (fName) folderCounts.set(fName, (folderCounts.get(fName) || 0) + 1);
    else uncatCount++;
  }
  const folderSet = [...folderCounts.keys()].sort();
  const folderBar = document.getElementById('projectFolderBar');
  if (folderBar) {
    if (!folderSet.length) {
      folderBar.hidden = true;
      window._activeProjectFolder = '';
    } else {
      folderBar.hidden = false;
      const curF = window._activeProjectFolder || '';
      if (curF && curF !== '__uncat__' && !folderSet.includes(curF)) window._activeProjectFolder = '';
      if (curF === '__uncat__' && !uncatCount) window._activeProjectFolder = '';
      folderBar.replaceChildren();
      const pillList = [
        { key: '', label: `All (${projects.length})` },
        ...folderSet.map((f) => ({ key: f, label: `${f} (${folderCounts.get(f)})` })),
        ...(uncatCount ? [{ key: '__uncat__', label: `Uncategorized (${uncatCount})` }] : []),
      ];
      for (const item of pillList) {
        const fb = document.createElement('button');
        fb.type = 'button';
        fb.className = 'folder-pill';
        fb.dataset.folder = item.key;
        fb.setAttribute('aria-pressed', String((window._activeProjectFolder || '') === item.key));
        fb.textContent = item.label;
        fb.onclick = () => {
          window._activeProjectFolder = item.key;
          renderProjectsModalList();
        };
        folderBar.append(fb);
      }
    }
  }
  const activeFolder = window._activeProjectFolder || '';
  const q = (document.getElementById('inpProjectFilter')?.value || '').trim().toLowerCase();
  const filtered = projects.filter((p) => {
    const fOk =
      !activeFolder ||
      (activeFolder === '__uncat__' ? !foldersMap[p.id] : foldersMap[p.id] === activeFolder);
    const qOk =
      !q ||
      [p.name, p.studioName, foldersMap[p.id] || '', ...(p.stickerNames || [])]
        .join(' ')
        .toLowerCase()
        .includes(q);
    return fOk && qOk;
  });
  if (!filtered.length) {
    listEl.innerHTML = `<div class="p-4 text-center text-sumi-muted border border-dashed border-brass-rule rounded-[2px]">No projects match "${escXml(q)}".</div>`;
    return;
  }
  listEl.innerHTML =
    '<div class="project-card-grid">' +
    filtered
      .map((p) => {
        const isAct = p.id === activeProjectId;
        const thumb = `<div class="project-proof-wrap" data-slot="${escXml(p.id)}">
          <div class="project-thumb project-thumb-empty">箔</div>
          <div class="project-proof-nav">
            <button type="button" data-step="-1" aria-label="${pickEnJa('Previous sticker','前のシール')}" disabled>‹</button>
            <output aria-live="polite">…</output>
            <button type="button" data-step="1" aria-label="${pickEnJa('Next sticker','次のシール')}" disabled>›</button>
          </div></div>`;
        return `<div class="project-card ${isAct ? 'is-active-project' : ''}">
        ${thumb}
        <div class="min-w-0 flex-1 flex flex-col justify-between gap-1.5">
          <div>
            <div class="flex items-center gap-1.5">
              <button type="button" data-pact="pin" data-pid="${escXml(p.id)}" aria-pressed="${pins.has(p.id)}" aria-label="${pickEnJa('Pin project','固定')} · ${escXml(p.name)}" title="${pins.has(p.id)?pickEnJa('Unpin','固定解除'):pickEnJa('Pin to top','上部に固定')}">${pins.has(p.id)?'★':'☆'}</button>
              <span class="font-semibold text-sumi truncate" title="${escXml(p.name)}">${escXml(p.name)}</span>
              ${foldersMap[p.id] ? `<span class="project-folder-badge">${escXml(foldersMap[p.id])}</span>` : ''}
              ${isAct ? `<span class="font-mono text-[9px] font-bold uppercase px-1 py-0.5 rounded-[1px] bg-oxblood text-washi-sheet shrink-0">${escXml(tUi('Active'))}</span>` : ''}
            </div>
            <div class="project-card-meta">${escXml(p.studioName || '')} · ${p.plateCount || 0} ${pickLocaleLabel(['stickers','枚','張','张','장','ชิ้น'])} · ${escXml(fmtDate(p.updatedAt))}</div>
          </div>
          <div class="flex items-center flex-wrap gap-1">
            ${isAct ? `<button type="button" data-pact="history" data-pid="${escXml(p.id)}" class="ink-btn-sumi">${pickEnJa('History','履歴')}</button>` : `<button type="button" data-pact="load" data-pid="${escXml(p.id)}" class="ink-btn-sumi px-2 py-0.5 text-[10px] font-semibold">${escXml(tUi('Load'))}</button>`}
            <button type="button" data-pact="rename" data-pid="${escXml(p.id)}" class="ink-btn px-1.5 py-0.5 text-[10px]" title="Rename">${escXml(pickLocaleLabel(['Rename', '名前変更', '重新命名', '重命名', '이름 변경', 'เปลี่ยนชื่อ']))}</button>
            <button type="button" data-pact="tag" data-pid="${escXml(p.id)}" class="ink-btn px-1.5 py-0.5 text-[10px]" title="Assign folder / collection tag">Folder</button>
            <button type="button" data-pact="colourway" data-pid="${escXml(p.id)}" class="ink-btn px-1.5 py-0.5 text-[10px] text-oxblood" title="Duplicate release as a new colourway">Colourway</button>
            <button type="button" data-pact="dup" data-pid="${escXml(p.id)}" class="ink-btn px-1.5 py-0.5 text-[10px]" title="Duplicate entire collection">${escXml(pickLocaleLabel(['Duplicate', '複製', '複製', '复制', '복제', 'ทำสำเนา']))}</button>
            <button type="button" data-pact="del" data-pid="${escXml(p.id)}" class="ink-btn btn-danger px-1.5 py-0.5 text-[10px]" title="Delete">${escXml(pickLocaleLabel(['Delete', '削除', '刪除', '删除', '삭제', 'ลบ']))}</button>
          </div>
        </div>
      </div>`;
      })
      .join('') +
    '</div>';
  projectCoverIndices = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      projectCoverIndices.unobserve(entry.target);
      renderProjectCover(entry.target,0);
    }
  },{root:listEl,rootMargin:'120px'});
  listEl.querySelectorAll('.project-proof-wrap').forEach(el=>projectCoverIndices.observe(el));
}

function syncModeUI() {
  syncProductFamily();
  document.querySelectorAll('.mode-btn').forEach((b) => {
    const on = b.dataset.mode === ui.mode;
    b.setAttribute('aria-pressed', String(on));
    b.className = on
      ? 'mode-btn px-2.5 py-1 rounded-[2px] text-[11px] font-semibold tracking-wide transition bg-sumi text-washi-sheet border border-sumi'
      : 'mode-btn px-2.5 py-1 rounded-[2px] text-[11px] font-medium transition bg-washi-sheet text-sumi-soft hover:border-sumi border border-brass-rule';
  });
  const isStickerMode = ui.mode === 'sticker';
  const isStickerBackMode = ui.mode === 'sticker-back';
  const isOfudaMode = ui.mode === 'ofuda';
  const showBackdropBar = ui.mode === 'sticker' || ui.mode === 'kit';
  const hasSurfaceBar = isStickerMode || showBackdropBar || isStickerBackMode || isOfudaMode;
  document.getElementById('stickerViewToggle').classList.toggle('hidden', !isStickerMode);
  document.getElementById('stickerViewToggle').classList.toggle('flex', isStickerMode);
  document.getElementById('stickerBackdropBar').classList.toggle('hidden', !showBackdropBar);
  document.getElementById('stickerBackdropBar').classList.toggle('flex', showBackdropBar);
  const backBar = document.getElementById('stickerBackBar');
  if (backBar) {
    backBar.classList.toggle('hidden', !isStickerBackMode);
    backBar.classList.toggle('flex', isStickerBackMode);
  }
  const ofBar = document.getElementById('ofudaQuickBar');
  if (ofBar) {
    ofBar.classList.toggle('hidden', !isOfudaMode);
    ofBar.classList.toggle('flex', isOfudaMode);
  }
  const surfaceBar = document.getElementById('stageSurfaceBar');
  if (surfaceBar) surfaceBar.hidden = !hasSurfaceBar;
  document.body.classList.toggle('has-surface-bar', hasSurfaceBar);

  const editCard = ui.sidebarPanel === 'card';
  document.getElementById('btnSideCard').setAttribute('aria-pressed', String(editCard));
  document.getElementById('btnSideSticker').setAttribute('aria-pressed', String(!editCard));
  document.getElementById('btnSideSticker').className = !editCard
    ? 'py-1.5 px-2 rounded-[2px] text-[11px] font-semibold transition bg-sumi text-washi-sheet border border-sumi'
    : 'py-1.5 px-2 rounded-[2px] text-[11px] font-medium transition bg-washi-sheet text-sumi-soft hover:border-sumi border border-brass-rule';
  document.getElementById('btnSideCard').className = editCard
    ? 'py-1.5 px-2 rounded-[2px] text-[11px] font-semibold transition bg-sumi text-washi-sheet border border-sumi'
    : 'py-1.5 px-2 rounded-[2px] text-[11px] font-medium transition bg-washi-sheet text-sumi-soft hover:border-sumi border border-brass-rule';
  document.getElementById('cardTabsNav').classList.toggle('hidden', !editCard);
  document.getElementById('cardTabsNav').classList.toggle('grid', editCard);
  document.getElementById('cardPanes').classList.toggle('hidden', !editCard);
  document.getElementById('stickerTabsNav').classList.toggle('hidden', editCard);
  document.getElementById('stickerTabsNav').classList.toggle('grid', !editCard);
  document.getElementById('stickerPanes').classList.toggle('hidden', editCard);
}

// wake everything up. like pulling a fresh unpainted blank straight out of the copper mold.
function init() {
  initLocalFontFaces();
  // Mount modular sidebar panes & modals synchronously before binding controls
  mountStudioTemplates();
  installWorkshop();
  installDeskChrome();

  // Populate Font & Cutler Emblem dropdowns
  populateFontDropdowns();
  populateSelect('cHeadEmblem', CUTLER_EMBLEMS, 'id', 'label');
  populateSelect('cEggEmblem', CUTLER_EMBLEMS, 'id', 'label');
  populateSelect('cBackEmblem', CUTLER_EMBLEMS, 'id', 'label');
  populateSelect(
    'sKamonType',
    CUTLER_EMBLEMS.filter((e) => e.id !== 'kanji' && e.id !== 'none' && e.id !== 'custom-egg'),
    'id',
    'label'
  );

  // Proofing Desk Surface (Washi / Yakisugi / Hinoki), Millimeter Rulers & CMYK Proof
  document.getElementById('selDeskSurface').addEventListener('change', (e) => {
    ui.deskSurface = e.target.value;
    syncAllControls();
    scheduleAutosave();
  });
  document.getElementById('btnToggleRulers').addEventListener('click', () => {
    ui.showRulers = !ui.showRulers;
    syncAllControls();
    if (ui.showRulers) syncStageRulerScale(ui.zoom / 100);
  });
  document.querySelectorAll('.ura-stock-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.stickerBackStock = btn.dataset.uraStock || 'washi';
      syncAllControls();
      renderStage();
      scheduleAutosave();
    });
  });
  const slitBtn = document.getElementById('btnTogglePeelSlit');
  if (slitBtn) {
    slitBtn.addEventListener('click', () => {
      ui.stickerBackSlit = ui.stickerBackSlit === false;
      syncAllControls();
      renderStage();
      scheduleAutosave();
    });
  }
  document.getElementById('btnCmykProof').addEventListener('click', () => {
    ui.cmykProof = !ui.cmykProof;
    if (!ui.cmykProof && !ui.matteProof) ui.proofSplit = false;
    syncAllControls();
    renderStage();
  });
  const splitBtn = document.getElementById('btnProofSplit');
  if (splitBtn) {
    splitBtn.addEventListener('click', () => {
      ui.proofSplit = !ui.proofSplit;
      syncAllControls();
      renderStage();
    });
  }
  const roundBtn = document.getElementById('btnCardRound');
  if (roundBtn) {
    roundBtn.addEventListener('click', () => {
      ui.cardRoundedCorners = !ui.cardRoundedCorners;
      syncAllControls();
      renderStage();
    });
  }
  const resetPlateBtn = document.getElementById('btnResetPlate');
  if (resetPlateBtn) {
    resetPlateBtn.addEventListener('click', async () => {
      if (!(await studioConfirm('Reset this sticker plate style to defaults? (Your head art stays intact)', 'Reset Plate'))) return;
      resetActiveSticker();
    });
  }

  // Roll random sofubi store + toy names, Shuffle Style & Undo/Redo controls
  document.getElementById('btnRollNames').addEventListener('click', () => {
    applySofubiIdentity(generateSofubiIdentity(), false);
  });
  let _shuffleCompareState = null;
  function showShuffleComparePill(label, beforeSnap, afterSnap) {
    _shuffleCompareState = { showingBefore: false, beforeSnap, afterSnap };
    let pill = document.getElementById('shuffleComparePill');
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'shuffleComparePill';
      pill.className = 'shuffle-compare-pill';
      pill.setAttribute('role', 'status');
      const stageWrap = document.querySelector('main.workbench-desk');
      (stageWrap || document.body).appendChild(pill);
    }
    const applySnap = (snap) => {
      const st = stickers[ui.activeIdx];
      if (st && snap.plate) Object.assign(st, snap.plate);
      if (snap.card) Object.assign(card, snap.card);
      if (snap.ui && typeof snap.ui.stickerBackStock === 'string') ui.stickerBackStock = snap.ui.stickerBackStock;
      syncAllControls();
      renderStage();
    };
    pill.innerHTML =
      '<span class="shuffle-cmp-lbl">' + escXml(label) + '</span>' +
      '<button type="button" id="btnShuffleToggleBA" aria-pressed="false">Before / After</button>' +
      '<button type="button" id="btnShuffleRevert">Revert</button>' +
      '<button type="button" id="btnShuffleCloseCmp" aria-label="Close">×</button>';
    pill.classList.remove('hidden');
    pill.querySelector('#btnShuffleToggleBA').onclick = (e) => {
      if (!_shuffleCompareState) return;
      _shuffleCompareState.showingBefore = !_shuffleCompareState.showingBefore;
      e.target.setAttribute('aria-pressed', String(_shuffleCompareState.showingBefore));
      e.target.textContent = _shuffleCompareState.showingBefore ? 'Viewing: Before' : 'Before / After';
      applySnap(_shuffleCompareState.showingBefore ? _shuffleCompareState.beforeSnap : _shuffleCompareState.afterSnap);
    };
    pill.querySelector('#btnShuffleRevert').onclick = () => {
      if (!_shuffleCompareState) return;
      applySnap(_shuffleCompareState.beforeSnap);
      commitHistoryNow();
      persistStudioState();
      pill.classList.add('hidden');
      toast('Reverted shuffle');
    };
    pill.querySelector('#btnShuffleCloseCmp').onclick = () => {
      if (_shuffleCompareState && _shuffleCompareState.showingBefore) {
        applySnap(_shuffleCompareState.afterSnap);
      }
      pill.classList.add('hidden');
    };
  }
  document.getElementById('btnShuffleStyle').addEventListener('click', () => {
    const s = stickers[ui.activeIdx];
    const res =
      typeof pressContextShuffle === 'function'
        ? pressContextShuffle(ui.mode, s)
        : { mode: ui.mode, label: 'Style', plateStyle: pressVariation(s), cardStyle: pressCardVariation(), uiStyle: {} };
    const hasPlate = Object.keys(res.plateStyle || {}).length > 0;
    const hasCard = Object.keys(res.cardStyle || {}).length > 0;
    const hasUi = Object.keys(res.uiStyle || {}).length > 0;
    if (!hasPlate && !hasCard && !hasUi) {
      toast(
        pickLocaleLabel([
          'Unlock styles in Design Lab → Variations',
          'デザインラボのバリエーションでロックを解除してください',
          '請在設計工房的變化中解鎖樣式',
          '请在设计工坊的变化中解锁样式',
          '디자인 랩의 변형에서 잠금을 해제하세요',
          'ปลดล็อกสไตล์ในแล็บออกแบบ',
        ])
      );
      return;
    }
    const beforeSnap = {
      plate: hasPlate ? Object.fromEntries(Object.keys(res.plateStyle).map((k) => [k, s[k]])) : null,
      card: hasCard ? Object.fromEntries(Object.keys(res.cardStyle).map((k) => [k, card[k]])) : null,
      ui: hasUi ? { stickerBackStock: ui.stickerBackStock } : null,
    };
    if (hasPlate) Object.assign(s, res.plateStyle);
    if (hasCard) Object.assign(card, res.cardStyle);
    if (hasUi && res.uiStyle.stickerBackStock) ui.stickerBackStock = res.uiStyle.stickerBackStock;
    const afterSnap = {
      plate: hasPlate ? { ...res.plateStyle } : null,
      card: hasCard ? { ...res.cardStyle } : null,
      ui: hasUi ? { ...res.uiStyle } : null,
    };
    commitHistoryNow();
    syncAllControls();
    renderStage();
    loadActiveFonts().then(() => {
      renderStage();
      if (ui.autoFit && typeof centerDesk === 'function') requestAnimationFrame(centerDesk);
    });
    storeStyleEntry('recent', { name: 'Shuffle (' + res.label + ') · ' + s.titleText, ...extractStylePatch(s, card) });
    showShuffleComparePill('Shuffled ' + res.label, beforeSnap, afterSnap);
    toast('Shuffled ' + res.label + ' (dimensions & print specs preserved)');
  });
  document.getElementById('btnMainUndo').addEventListener('click', performUndo);
  document.getElementById('btnMainRedo').addEventListener('click', performRedo);
  const langSel = document.getElementById('selStudioLang');
  if (langSel) {
    langSel.value = studioLang;
    langSel.addEventListener('change', (e) => setStudioLanguage(e.target.value));
  }
  const resetBtn = document.getElementById('btnResetStudio');
  if (resetBtn) {
    resetBtn.addEventListener('click', async () => {
      if (
        !(await studioConfirm(
          'Start a fresh studio project? Unsaved heads and edits will be cleared. Named projects remain saved.',
          'Fresh Project'
        ))
      )
        return;
      resetStudioProject();
    });
  }

  // Sumi Night dark mode toggle & collapsible inspector sidebar
  applyStudioTheme();
  const themeBtn = document.getElementById('btnToggleTheme');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const idx = STUDIO_THEMES.findIndex((t) => t.id === (ui.theme || 'washi'));
      const next = STUDIO_THEMES[(idx + 1) % STUDIO_THEMES.length];
      setStudioTheme(next.id);
      toast('Theme: ' + next.label);
    });
  }
  const sideToggleBtn = document.getElementById('btnToggleSidebar');
  if (sideToggleBtn) {
    sideToggleBtn.addEventListener('click', () => {
      ui.sidebarCollapsed = !ui.sidebarCollapsed;
      applySidebarCollapsedUI();
      requestAnimationFrame(() => (ui.autoFit ? applyFitZoom() : syncStageRulerScale(ui.zoom / 100)));
    });
  }

  // Multi-Project Switcher Modal (IndexedDB)
  const projModal = document.getElementById('projectsModal');
  const openProjBtn = document.getElementById('btnProjects');
  const closeProjBtn = document.getElementById('btnCloseProjects');
  const saveProjBtn = document.getElementById('btnSaveProjectAs');
  const newBlankProjBtn = document.getElementById('btnCreateBlankProject');
  const projListEl = document.getElementById('projectsList');

  if (openProjBtn && projModal) {
    openProjBtn.addEventListener('click', async () => {
      labEl('inpProjectFilter').value = '';
      document.querySelector('#projectModalTabs [data-ptab=projects]').click();
      const inp = document.getElementById('inpNewProjectName');
      if (inp && !inp.value.trim()) inp.value = card.brandLeft || '';
      await renderProjectsModalList();
      projModal.classList.remove('hidden');
    });
  }
  if (closeProjBtn && projModal) {
    closeProjBtn.addEventListener('click', () => projModal.classList.add('hidden'));
  }
  if (saveProjBtn) {
    saveProjBtn.addEventListener('click', async () => {
      const inp = document.getElementById('inpNewProjectName');
      const name = (inp && inp.value.trim()) || card.brandLeft || 'Untitled Toy Line';
      try {
        const meta = await saveCurrentAsNewProject(name);
        labEl('inpProjectFilter').value = '';
        if (inp) inp.value = '';
        await renderProjectsModalList();
        toast(`Saved project: ${meta.name}`);
      } catch (err) {
        toast('Could not save project to IndexedDB');
      }
    });
  }
  if (newBlankProjBtn) {
    newBlankProjBtn.addEventListener('click', async () => {
      if (
        !(await studioConfirm(
          'Start a new blank project? Save the current draft first if you want to keep it separately.',
          'New Blank Project'
        ))
      )
        return;
      await resetStudioProject();
      await renderProjectsModalList();
    });
  }
  if (projListEl) {
    projListEl.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-pact]');
      if (!btn) return;
      const act = btn.dataset.pact;
      const pid = btn.dataset.pid;
      if (act === 'pin') {
        const pins = projectPins89();
        if (pins.has(pid)) pins.delete(pid); else pins.add(pid);
        writeStudioPref('projectPins89', [...pins]);
        await renderProjectsModalList();
        const target=[...projListEl.querySelectorAll('[data-pact=pin]')].find(b=>b.dataset.pid===pid);
        target?.focus({preventScroll:true});
        target?.scrollIntoView({block:'nearest'});
      } else if (act === 'history' && pid === activeProjectId) {
        closeProjBtn.click();
        document.querySelector('#pressLab nav [data-panel="History"]').click();
      } else if (act === 'load') {
        const ok = await loadSavedProjectById(pid);
        if (ok) {
          await renderProjectsModalList();
          if (projModal) projModal.classList.add('hidden');
          toast('Loaded saved project');
        } else {
          toast('Could not load saved project');
        }
      } else if (act === 'rename') {
        const nextName = await studioPrompt('Rename project:', '', 'Rename Project');
        if (nextName && nextName.trim()) {
          await renameSavedProject(pid, nextName.trim());
          await renderProjectsModalList();
          toast('Renamed project');
        }
      } else if (act === 'dup') {
        const copy = await duplicateSavedProject(pid);
        if (copy) {
          await renderProjectsModalList();
          toast(`Duplicated as ${copy.name}`);
        }
      } else if (act === 'tag') {
        const curTag = (typeof getProjectFoldersMap === 'function' ? getProjectFoldersMap()[pid] : '') || '';
        const nextTag = await studioPrompt('Folder / collection tag (leave blank to clear):', curTag, 'Assign Folder');
        if (nextTag !== null && typeof setProjectFolder === 'function') {
          setProjectFolder(pid, nextTag);
          await renderProjectsModalList();
          toast(nextTag.trim() ? `Moved to folder "${nextTag.trim()}"` : 'Cleared folder tag');
        }
      } else if (act === 'colourway') {
        const nextCw = await studioPrompt(
          'New colourway name (e.g. GID, Clear Glitter, 2nd Painted):',
          '2ND COLOURWAY',
          'Clone Colourway'
        );
        if (nextCw && nextCw.trim()) {
          const copy = await duplicateSavedProject(pid);
          if (copy) {
            const cwClean = nextCw.trim();
            await renameSavedProject(copy.id, `${copy.name.replace(/\s*\(Copy\)$/i, '')} — ${cwClean}`);
            const ok = await loadSavedProjectById(copy.id);
            if (ok) {
              card.hcColorway = cwClean;
              stickers.forEach((st) => { st.colourway = cwClean; });
              await saveCurrentAsNamedProject(`${copy.name.replace(/\s*\(Copy\)$/i, '')} — ${cwClean}`, copy.id);
              syncAllControls();
              renderStage();
              await renderProjectsModalList();
              if (projModal) projModal.classList.add('hidden');
              toast(`Cloned release as "${cwClean}"`);
            }
          }
        }
      } else if (act === 'del') {
        if (!(await studioConfirm('Delete this saved project and its named versions from this browser?', 'Delete Project'))) return;
        await deleteSavedProject(pid);
        await renderProjectsModalList();
        toast('Deleted saved project');
      }
    });
  }

  // Modal backdrop click-to-close & unified Escape dismissal across all 4 modals
  const MODAL_IDS = [
    'shortcutsModal',
    'preflightModal',
    'batchImportModal',
    'artEditorModal',
    'projectsModal',
    'startScreenModal',
    'calibrateModal',
    'diagnosticsModal',
  ];
  const isAnyModalOpen = () =>
    MODAL_IDS.some((id) => {
      const el = document.getElementById(id);
      return el && !el.classList.contains('hidden');
    });
  const closeTopmostModal = () => {
    for (let i = MODAL_IDS.length - 1; i >= 0; i--) {
      const id = MODAL_IDS[i];
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hidden')) {
        el.classList.add('hidden');
        if (id === 'artEditorModal') {
          const edCursor = document.getElementById('edBrushCursor');
          if (edCursor) edCursor.style.display = 'none';
        }
        return true;
      }
    }
    return false;
  };
  // Keep aria-expanded synced on all <details> disclosure panels
  document.addEventListener(
    'toggle',
    (e) => {
      const det = e.target;
      if (det && det.tagName === 'DETAILS') {
        const sum = det.querySelector(':scope > summary');
        if (sum) sum.setAttribute('aria-expanded', String(!!det.open));
      }
    },
    true
  );
  MODAL_IDS.forEach((id) => {
    const modalEl = document.getElementById(id);
    if (!modalEl) return;
    let startedOnBackdrop = false;
    modalEl.addEventListener('pointerdown', (e) => {
      startedOnBackdrop = e.target === modalEl;
    });
    modalEl.addEventListener('click', (e) => {
      if (startedOnBackdrop && e.target === modalEl) {
        modalEl.classList.add('hidden');
        if (id === 'artEditorModal') {
          const edCursor = document.getElementById('edBrushCursor');
          if (edCursor) edCursor.style.display = 'none';
        }
      }
      startedOnBackdrop = false;
    });
  });

  window.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.isComposing || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'k') return;
    if (isAnyModalOpen() || document.querySelector('dialog[open]:not(#pressLab)')) return;
    e.preventDefault();
    const input = document.querySelector('#pressLab[open] #inpFinderQuery');
    if (input) { input.focus(); input.select(); }
    else document.getElementById('btnLabSearch').click();
  }, true);

  // Customisable single-key workbench shortcuts persisted locally (v41.1)
  const DEFAULT_WORKBENCH_KEYS41 = {
    guides: 'g',
    fit: 'f',
    actual: '0',
    backdrop: 'b',
    sidebar: '\\',
    shuffle: 's',
    creator: 'c',
    exportWizard: 'e',
  };
  const WORKBENCH_KEY_LABELS41 = {
    guides: 'Toggle Print Guides',
    fit: 'Fit Artwork to Desk',
    actual: '1:1 Physical Print Size',
    backdrop: 'Cycle Seal Backdrop',
    sidebar: 'Collapse / Expand Sidebar',
    shuffle: 'Shuffle Unlocked Styles',
    creator: 'Open Character Creator',
    exportWizard: 'Open Export Wizard',
  };
  let recordingShortcut41 = null;
  const getActiveShortcutMap41 = () => {
    const raw = typeof readStudioPref === 'function' ? readStudioPref('customKeys41', {}) : {};
    const out = { ...DEFAULT_WORKBENCH_KEYS41 };
    if (raw && typeof raw === 'object') {
      for (const k of Object.keys(DEFAULT_WORKBENCH_KEYS41)) {
        if (typeof raw[k] === 'string' && raw[k].length === 1) out[k] = raw[k].toLowerCase();
      }
    }
    return out;
  };
  window.getActiveShortcutMap41 = getActiveShortcutMap41;
  const saveShortcutMap41 = (map) => {
    if (typeof writeStudioPref === 'function') writeStudioPref('customKeys41', map);
  };
  const renderCustomShortcutsUI41 = () => {
    const grid = document.getElementById('customShortcutsGrid41');
    const status = document.getElementById('shortcutsStatus41');
    if (!grid) return;
    const map = getActiveShortcutMap41();
    grid.replaceChildren();
    for (const [act, label] of Object.entries(WORKBENCH_KEY_LABELS41)) {
      const row = document.createElement('div');
      row.className = 'shortcut-row41';
      const span = document.createElement('span');
      span.textContent = label;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shortcut-keycap41';
      btn.dataset.bindAction = act;
      const isRec = recordingShortcut41 === act;
      btn.setAttribute('aria-pressed', String(isRec));
      btn.textContent = isRec ? 'Press key…' : map[act].toUpperCase();
      btn.title = 'Click to assign a custom single key';
      btn.onclick = () => {
        recordingShortcut41 = recordingShortcut41 === act ? null : act;
        renderCustomShortcutsUI41();
        if (status) {
          status.textContent = recordingShortcut41
            ? `Press any single letter or symbol key for "${label}" (Esc to cancel)…`
            : 'Click any keycap below to customise your single-key workbench shortcut. Saved locally in this browser.';
        }
      };
      row.append(span, btn);
      grid.append(row);
    }
  };
  document.getElementById('btnResetShortcuts41')?.addEventListener('click', () => {
    recordingShortcut41 = null;
    saveShortcutMap41({ ...DEFAULT_WORKBENCH_KEYS41 });
    renderCustomShortcutsUI41();
    toast('Restored default keyboard shortcuts');
  });

  // Global keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (recordingShortcut41) {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') {
        recordingShortcut41 = null;
        renderCustomShortcutsUI41();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || /^[1-9 ?]$/.test(e.key)) {
        toast('Choose a single letter or symbol key (1–9, Space, and ? are reserved)');
        return;
      }
      const nextKey = e.key.toLowerCase();
      const map = getActiveShortcutMap41();
      const prevKey = map[recordingShortcut41];
      for (const [otherAct, otherKey] of Object.entries(map)) {
        if (otherAct !== recordingShortcut41 && otherKey === nextKey) map[otherAct] = prevKey;
      }
      map[recordingShortcut41] = nextKey;
      const doneLabel = WORKBENCH_KEY_LABELS41[recordingShortcut41] || recordingShortcut41;
      recordingShortcut41 = null;
      saveShortcutMap41(map);
      renderCustomShortcutsUI41();
      toast(`Bound "${doneLabel}" to ${nextKey.toUpperCase()}`);
      return;
    }
    if (e.key === 'Escape' && document.getElementById('studioDialog')?.open) return;
    if (e.key === 'Escape' && document.getElementById('quickTourOverlay') && !document.getElementById('quickTourOverlay').classList.contains('hidden')) {
      e.preventDefault();
      window._closeQuickTour?.();
      return;
    }
    if (e.key === 'Escape' && isAnyModalOpen()) {
      e.preventDefault();
      closeTopmostModal();
      return;
    }
    if (e.key === 'Escape' && ui.mode === 'sticker' && ui.stickerCompare && !document.getElementById('pressLab')?.open) {
      e.preventDefault();
      document.getElementById('btnStickerSingle')?.click();
      return;
    }
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === '?') {
      e.preventDefault();
      const sm = document.getElementById('shortcutsModal');
      const willOpen = sm.classList.contains('hidden');
      sm.classList.toggle('hidden');
      if (willOpen) renderCustomShortcutsUI41();
      return;
    }
    if (isAnyModalOpen()) return;
    if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key >= '1' && e.key <= '9') {
      const idx = parseInt(e.key, 10) - 1;
      if (idx < stickers.length && idx !== ui.activeIdx) {
        ui.activeIdx = idx;
        syncAllControls();
        loadActiveFonts().then(renderStage);
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      performUndo();
    } else if (
      (e.ctrlKey || e.metaKey) &&
      (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))
    ) {
      e.preventDefault();
      performRedo();
    } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      const s = stickers[ui.activeIdx];
      if (!hasStickerArt(s)) return;
      if (s.artLocked) {
        toast('Artwork is locked');
        return;
      }
      e.preventDefault();
      const step = e.shiftKey ? 10 : 1;
      if (e.key === 'ArrowLeft') s.artX = Math.max(-300, (s.artX || 0) - step);
      if (e.key === 'ArrowRight') s.artX = Math.min(300, (s.artX || 0) + step);
      if (e.key === 'ArrowUp') s.artY = Math.max(-300, (s.artY || 0) - step);
      if (e.key === 'ArrowDown') s.artY = Math.min(300, (s.artY || 0) + step);
      syncAllControls();
      renderStage();
      scheduleHistoryCommit();
    } else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      const k = e.key.toLowerCase();
      const km = getActiveShortcutMap41();
      if (k === km.guides) {
        e.preventDefault();
        if (ui.mode === 'sticker') ui.stickerGuides = !ui.stickerGuides;
        else card.showGuides = !card.showGuides;
        syncAllControls();
        renderStage();
      } else if (k === km.fit) {
        e.preventDefault();
        applyFitZoom();
      } else if (k === km.actual) {
        e.preventDefault();
        const actualBtn = document.getElementById('btnZoomActual');
        if (actualBtn) actualBtn.click();
      } else if (k === km.sidebar) {
        e.preventDefault();
        ui.sidebarCollapsed = !ui.sidebarCollapsed;
        applySidebarCollapsedUI();
        requestAnimationFrame(() => (ui.autoFit ? applyFitZoom() : syncStageRulerScale(ui.zoom / 100)));
      } else if (k === km.backdrop && (ui.mode === 'sticker' || ui.mode === 'kit')) {
        e.preventDefault();
        const cycle = ['transparent', 'white', 'black', 'holo', 'mat'];
        const cur = stickers[ui.activeIdx].backdrop || 'transparent';
        stickers[ui.activeIdx].backdrop = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
        commitHistoryNow();
        syncAllControls();
        renderStage();
      } else if (k === km.shuffle) {
        e.preventDefault();
        document.getElementById('btnShuffleStyle')?.click();
      } else if (k === km.creator) {
        e.preventDefault();
        const createBtn = document.getElementById('btnCreateCharacterCreator');
        if (createBtn) {
          createBtn.click();
        } else {
          document.querySelector('#workspaceTabs button[data-workspace="Lab"]')?.click();
          document.querySelector('#pressLab nav button[data-panel="Builder"]')?.click();
        }
      } else if (k === km.exportWizard) {
        e.preventDefault();
        if (typeof openExportWizard94 === 'function') openExportWizard94();
      }
    }
  });

  // Mode switcher & sidebar target buttons
  // Package editors are a temporary detour. Keep the original sidebar across
  // Header ↔ Ofuda changes, including the scroll position in the Create steps.
  // Moving focus never launches an editor. Enter or Space activates the button.
  for (const id of ['workspaceTabs', 'headerViewModes']) {
    const group = document.getElementById(id);
    group.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const keys = ['ArrowLeft','ArrowRight','Home','End'];
      if (!keys.includes(event.key)) return;
      const buttons = [...group.querySelectorAll('button[data-mode],button[data-workspace]')]
        .filter(b => b.offsetWidth && !b.disabled);
      const i = buttons.indexOf(event.target);
      if (i < 0) return;
      event.preventDefault();
      event.stopPropagation();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 :
        (i + (event.key === 'ArrowLeft' ? -1 : 1) + buttons.length) % buttons.length;
      buttons[next].focus({preventScroll:true});
    });
  }
  let beforePackaging = null;
  const packaging = mode => mode === 'header-card' || mode === 'ofuda';
  const inspector = document.getElementById('cardPanes').parentElement;
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      const nextMode = btn.dataset.mode;
      const workspace = document.body.dataset.workspace;
      if (packaging(nextMode) && !packaging(ui.mode)) {
        beforePackaging = {
          workspace, side: ui.sidebarPanel,
          cardTab: document.querySelector('.ctab-btn.border-oxblood'),
          sealTab: document.querySelector('.stab-btn.border-oxblood'),
          top: inspector.scrollTop,
          compactTop: document.getElementById('compactToolsBar')?.scrollTop || 0,
        };
      }
      const restore = nextMode === 'kit' && packaging(ui.mode) && beforePackaging;
      if (!packaging(nextMode)) beforePackaging = null;
      ui.mode = nextMode;
      if (nextMode === 'sticker') {
        ui.sidebarPanel = 'sticker';
        if (ui.stickerCompare || ui.stickerGrid) {
          ui.stickerCompare = false;
          ui.stickerGrid = false;
          ui.selCompareFace = 0;
          const pairBtn = document.getElementById('btnComparePair');
          if (pairBtn) pairBtn.setAttribute('aria-pressed', 'false');
          const onCls = 'px-2 py-0.5 rounded-[1px] bg-sumi text-washi-sheet font-semibold';
          const offCls = 'px-2 py-0.5 rounded-[1px] text-sumi-muted hover:text-sumi';
          for (const [id, on] of [['btnStickerSingle', true], ['btnStickerCompare', false], ['btnStickerGrid', false]]) {
            const el = document.getElementById(id);
            if (el) {
              el.setAttribute('aria-pressed', String(on));
              el.className = on ? onCls : offCls;
            }
          }
        }
      } else if (restore) {
        ui.sidebarPanel = restore.side;
        if (restore.workspace !== workspace) {
          document.querySelector('#workspaceTabs button[data-workspace="' + restore.workspace + '"]')?.click();
        }
      } else if (nextMode !== 'kit' && (!packaging(nextMode) || workspace === 'Studio')) {
        ui.sidebarPanel = 'card';
      }
      syncModeUI();
      if (restore) {
        for (const tab of [restore.cardTab, restore.sealTab]) {
          if (tab && !tab.classList.contains('border-oxblood')) tab.click();
        }
        inspector.scrollTop = restore.top;
        const tools = document.getElementById('compactToolsBar');
        if (tools) tools.scrollTop = restore.compactTop;
      } else {
        const target = {'card-front':'front','card-back':'back','sticker-back':'back',
          'spread':'style','header-card':'header','ofuda':'header'}[nextMode];
        if (target && (!packaging(nextMode) || workspace === 'Studio')) {
          const tab = document.querySelector('.ctab-btn[data-ctab="' + target + '"]');
          if (tab && !tab.classList.contains('border-oxblood')) {
            tab.click();
            inspector.scrollTop = 0;
          }
        }
      }
      applyFitZoom();
      // Internal clicks switch the canvas without reopening an editor.
      if (event.isTrusted && nextMode === 'header-card') openHeader42();
      if (event.isTrusted && nextMode === 'ofuda') openOfudaStudio();
    });
  });
  document.getElementById('btnSideSticker').addEventListener('click', () => {
    ui.sidebarPanel = 'sticker';
    syncModeUI();
  });
  document.getElementById('btnSideCard').addEventListener('click', () => {
    ui.sidebarPanel = 'card';
    syncModeUI();
  });

  // Sidebar tab switchers (Card & Sticker)
  document.querySelectorAll('.ctab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.ctab;
      document.querySelectorAll('.ctab-btn').forEach((b) => {
        const on = b.dataset.ctab === target;
        b.className = on
          ? 'ctab-btn py-2 border-b-2 border-oxblood text-oxblood bg-washi-sheet'
          : 'ctab-btn py-2 border-b-2 border-transparent text-sumi-muted hover:text-sumi';
      });
      document
        .querySelectorAll('.ctab-pane')
        .forEach((p) => p.classList.toggle('hidden', p.id !== `ctab-${target}`));
    });
  });

  document.querySelectorAll('.stab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.stab;
      document.querySelectorAll('.stab-btn').forEach((b) => {
        const on = b.dataset.stab === target;
        b.className = on
          ? 'stab-btn py-2 border-b-2 border-oxblood text-oxblood bg-washi-sheet'
          : 'stab-btn py-2 border-b-2 border-transparent text-sumi-muted hover:text-sumi';
      });
      document
        .querySelectorAll('.stab-pane')
        .forEach((p) => p.classList.toggle('hidden', p.id !== `stab-${target}`));
    });
  });

  // Sticker Single / Compare 2 / All Grid toggle
  const face = document.getElementById('selCompareFace');
  face.onchange = () => {
    ui.selCompareFace = Number(face.value);
    applyFitZoom();
  };
  const setStickerViewMode = (view) => {
    if (view === 'compare' && stickers.length < 2) {
      toast(pickEnJa('Add or duplicate a sticker to compare two designs.','比較するにはシールを追加または複製してください。'));
      return;
    }
    if (view !== 'compare') ui.selCompareFace = 0;
    for (const [id,mode] of [['btnStickerSingle','single'],['btnStickerCompare','compare'],['btnStickerGrid','grid']])
      document.getElementById(id).setAttribute('aria-pressed', String(mode === view));
    const pairBtn = document.getElementById('btnComparePair');
    if (pairBtn) pairBtn.setAttribute('aria-pressed', String(view === 'compare'));
    ui.stickerGrid = view === 'grid';
    ui.stickerCompare = view === 'compare';
    const onCls = 'px-2 py-0.5 rounded-[1px] bg-sumi text-washi-sheet font-semibold';
    const offCls = 'px-2 py-0.5 rounded-[1px] text-sumi-muted hover:text-sumi';
    document.getElementById('btnStickerSingle').className = view === 'single' ? onCls : offCls;
    document.getElementById('btnStickerCompare').className = view === 'compare' ? onCls : offCls;
    document.getElementById('btnStickerGrid').className = view === 'grid' ? onCls : offCls;
    applyFitZoom();
  };
  document.getElementById('btnComparePair').onclick = () => {
    if (ui.mode === 'sticker' && ui.stickerCompare) {
      setStickerViewMode('single');
      return;
    }
    const previous = ui.mode;
    if (stickers.length >= 2) {
      document.getElementById('lblStickerModeBtn').click();
      ui.selCompareFace = previous === 'card-back' ? 2 : previous === 'card-front' ? 1 : 0;
    }
    setStickerViewMode('compare');
  };
  document.getElementById('btnStickerSingle').addEventListener('click', () => setStickerViewMode('single'));
  document.getElementById('btnStickerCompare').addEventListener('click', () => setStickerViewMode('compare'));
  document.getElementById('btnStickerGrid').addEventListener('click', () => setStickerViewMode('grid'));

  // Visual Start Screen launcher (v40.46)
  const openStartScreen = () => {
    const m = document.getElementById('startScreenModal');
    if (m) m.classList.remove('hidden');
  };
  const closeStartScreen = () => {
    const m = document.getElementById('startScreenModal');
    if (m) m.classList.add('hidden');
  };
  document.getElementById('btnCloneColourwayCurrent')?.addEventListener('click', async () => {
    const nextCw = await studioPrompt(
      'New colourway name for this release (e.g. GID · 蓄光, Clear Glitter):',
      '2ND COLOURWAY',
      'New Colourway'
    );
    if (!nextCw || !nextCw.trim()) return;
    if (historyDebounceTimer !== null) commitHistoryNow();
    const cwClean = nextCw.trim();
    card.hcColorway = cwClean;
    stickers.forEach((st) => { st.colourway = cwClean; });
    commitHistoryNow();
    const baseName = (card.brandLeft || stickers[0]?.titleText || 'Release').trim();
    const rec = await saveCurrentAsNamedProject(`${baseName} — ${cwClean}`);
    if (rec && typeof setProjectFolder === 'function') {
      setProjectFolder(rec.id, baseName.slice(0, 20));
    }
    syncAllControls();
    renderStage();
    await renderProjectsModalList();
    toast(`Saved new colourway "${cwClean}"`);
  });
  // Compact style-only share link (#style=...) derived from STYLE_SHARE_SCHEMA_KEYS (v40.64)
  const encodeStyleUtf8B64 = (obj) => {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  };
  const decodeStyleUtf8B64 = (b64) => {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  };
  const getStyleLinkKeys = () =>
    typeof STYLE_SHARE_SCHEMA_KEYS !== 'undefined' && Array.isArray(STYLE_SHARE_SCHEMA_KEYS)
      ? STYLE_SHARE_SCHEMA_KEYS
      : ['col1', 'col2', 'accent', 'gold', 'shadow', 'borderStyle', 'titleFont', 'titleFill', 'backdrop', 'holoStyle'];
  window.buildStyleShareUrl = () => {
    const s = stickers[ui.activeIdx] || stickers[0];
    const pack = {};
    for (const k of getStyleLinkKeys()) {
      if (s && s[k] !== undefined && k !== 'tategakiText' && k !== 'badgePrefix') pack[k] = s[k];
    }
    const base = window.location.href.split('#')[0];
    try {
      return `${base}#style=${encodeStyleUtf8B64(pack)}`;
    } catch {
      return base;
    }
  };
  const applyStyleFromUrlHash = () => {
    const h = window.location.hash || '';
    if (!h.startsWith('#style=')) return false;
    try {
      const pack = decodeStyleUtf8B64(h.slice(7));
      if (!pack || typeof pack !== 'object') return false;
      const s = stickers[ui.activeIdx] || stickers[0];
      if (!s) return false;
      if (pack.titleFillMode !== undefined && pack.titleFill === undefined) pack.titleFill = pack.titleFillMode;
      for (const k of getStyleLinkKeys()) if (pack[k] !== undefined) s[k] = pack[k];
      commitHistoryNow();
      syncAllControls();
      renderStage();
      toast('Loaded shared style from link');
      return true;
    } catch {
      return false;
    }
  };
  applyStyleFromUrlHash();
  document.getElementById('btnExportSocialKit')?.addEventListener('click', () => {
    if (typeof exportSocialLaunchKitZip === 'function') exportSocialLaunchKitZip();
  });
  document.getElementById('btnCopyStyleLink')?.addEventListener('click', async () => {
    const url = window.buildStyleShareUrl();
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
      toast('Copied style-only share link');
    } catch {
      await studioPrompt('Copy style share link:', url, 'Style Share Link', { readOnly: true });
    }
  });
  // Global lightweight error log & Diagnostics modal (v40.62)
  const recordDiagErr = (msg) => {
    const perf = (window._studioPerf = window._studioPerf || { renders: 0, skippedHidden: 0, lastRenderMs: 0, totalRenderMs: 0, errors: [] });
    perf.errors.push(`${new Date().toLocaleTimeString()} · ${String(msg || 'Unknown error').slice(0, 180)}`);
    if (perf.errors.length > 20) perf.errors.shift();
  };
  window.addEventListener('error', (e) => recordDiagErr(e.message || e.error));
  window.addEventListener('unhandledrejection', (e) => recordDiagErr(e.reason));

  let _diagQuotaText = 'checking…';
  const refreshDiagQuota = async () => {
    try {
      if (navigator.storage?.estimate) {
        const est = await navigator.storage.estimate();
        const usedMb = ((est.usage || 0) / (1024 * 1024)).toFixed(2);
        const quotaMb = ((est.quota || 0) / (1024 * 1024)).toFixed(0);
        _diagQuotaText = `${usedMb} MB used / ${quotaMb} MB quota`;
      } else {
        _diagQuotaText = 'unavailable';
      }
    } catch {
      _diagQuotaText = 'unavailable';
    }
  };
  const buildDiagnosticsText = () => {
    const perf = window._studioPerf || { renders: 0, skippedHidden: 0, lastRenderMs: 0, totalRenderMs: 0, samples: [], errors: [] };
    const sampleCount = Array.isArray(perf.samples) && perf.samples.length ? perf.samples.length : perf.renders;
    const avgMs = sampleCount ? (perf.totalRenderMs / sampleCount).toFixed(2) : '0.00';
    const mem = typeof getAssetMemorySummary === 'function' ? getAssetMemorySummary() : { count: 0, mb: 0 };
    const dpi = typeof readStudioPref === 'function' ? readStudioPref('calibratedDpi', 96) : 96;
    return [
      `Haku Press Studio v41.68`,
      `Viewport: ${window.innerWidth}×${window.innerHeight} (DPR ${window.devicePixelRatio || 1})`,
      `Mode: ${ui.mode} · Plates: ${stickers.length} · Calibrated 1:1 DPI: ${dpi}`,
      `Stage Renders: ${perf.renders} (last ${perf.lastRenderMs} ms, rolling avg ${avgMs} ms, skipped hidden ${perf.skippedHidden})`,
      `Registered Art Assets: ${mem.count} (~${mem.mb} MB in memory)`,
      `IndexedDB / Browser Storage: ${_diagQuotaText}`,
      `Online: ${navigator.onLine ? 'Yes' : 'Offline'} · SW: ${'serviceWorker' in navigator && navigator.serviceWorker.controller ? 'Active' : 'Inactive / Standalone'}`,
      `Runtime Errors (${perf.errors.length}):`,
      ...(perf.errors.length ? perf.errors.map((x) => '  - ' + x) : ['  (none)']),
    ].join('\n');
  };
  const renderDiagnosticsModal = async () => {
    const body = document.getElementById('diagnosticsBody');
    if (!body) return;
    body.innerHTML = `<pre class="diag-pre">${escXml(buildDiagnosticsText())}</pre>`;
    await refreshDiagQuota();
    if (body.isConnected) {
      body.innerHTML = `<pre class="diag-pre">${escXml(buildDiagnosticsText())}</pre>`;
    }
  };
  document.getElementById('btnOpenDiagnostics')?.addEventListener('click', () => {
    renderDiagnosticsModal();
    document.getElementById('diagnosticsModal')?.classList.remove('hidden');
  });
  document.getElementById('btnResetDiagnosticsPerf')?.addEventListener('click', () => {
    window.resetStudioPerf?.();
    renderDiagnosticsModal();
    toast('Reset diagnostics counters');
  });
  document.getElementById('btnCloseDiagnostics')?.addEventListener('click', () => {
    document.getElementById('diagnosticsModal')?.classList.add('hidden');
  });
  document.getElementById('btnCopyDiagnostics')?.addEventListener('click', async () => {
    await refreshDiagQuota();
    const txt = buildDiagnosticsText();
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(txt);
      toast('Copied diagnostics report');
    } catch {
      await studioPrompt('Copy diagnostics report:', txt, 'Studio Diagnostics', { readOnly: true, multiline: true });
    }
  });
  document.getElementById('btnOpenStartScreen')?.addEventListener('click', openStartScreen);
  document.getElementById('btnCloseStartScreen')?.addEventListener('click', closeStartScreen);
  document.addEventListener('click', (e) => {
    if (e.target.closest?.('#btnCreateStartScreen')) {
      openStartScreen();
      return;
    }
    const cardBtn = e.target.closest?.('#startScreenModal [data-start-target]');
    if (!cardBtn) return;
    const target = cardBtn.dataset.startTarget;
    closeStartScreen();
    if (target === 'sticker') {
      document.getElementById('lblStickerModeBtn')?.click();
    } else if (target === 'kit') {
      document.getElementById('btnModeKit')?.click();
    } else if (target === 'header') {
      if (typeof openHeaderStudio === 'function') openHeaderStudio();
      else document.getElementById('btnModeHeader')?.click();
    } else if (target === 'ofuda') {
      if (typeof openOfudaStudio === 'function') openOfudaStudio();
      else document.getElementById('btnModeOfuda')?.click();
    } else if (target === 'projects') {
      document.getElementById('btnProjects')?.click();
    }
  });

  // 4-step skippable Quick Tour (v40.47)
  const TOUR_STEPS = [
    {
      sel: '#workspaceTabs',
      title: '1. Workspaces · 作業モード',
      body: 'Switch between Create (guided), Studio (full prepress controls), Production (preflight & print runs), and Design Lab 工房 (collections, layers, builder, and hanko).',
    },
    {
      sel: '#headerViewModes',
      title: '2. Live Proof Views · 試刷ビュー',
      body: 'Inspect Full Kit, 48×48 Seal, Japanese Ura-Seal Back, Card Front/Back, Bag Header, or Ofuda Strip with real millimeter rulers. Press F for Fit or 0 for 1:1 physical size.',
    },
    {
      sel: '#studioSidebar',
      title: '3. Character Creator & Inspector · 編集パネル',
      body: 'Upload or paste (Ctrl+V) artwork, open Character Creator for chibi bodies & props, switch plates, and dial in borders, foils, and Japanese typography.',
    },
    {
      sel: '#btnHeaderExport',
      title: '4. Packaging & Export Wizard · 入稿書き出し',
      body: 'Launch the Guided Export Wizard for DPI/bleed checks, 1:1 scissor proofs, Tuck-Box dielines, Pack Reveal GIFs, or a Complete Release Kit (.ZIP).',
    },
  ];
  let tourIdx = 0;
  const clearTourSpot = () => {
    document.querySelectorAll('.tour-spotlight').forEach((el) => el.classList.remove('tour-spotlight'));
  };
  const renderTourStep = () => {
    const ov = document.getElementById('quickTourOverlay');
    if (!ov) return;
    clearTourSpot();
    const step = TOUR_STEPS[tourIdx] || TOUR_STEPS[0];
    const target = document.querySelector(step.sel);
    if (target) {
      target.classList.add('tour-spotlight');
      target.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }
    const stepEl = document.getElementById('quickTourStep');
    const titleEl = document.getElementById('quickTourTitle');
    const bodyEl = document.getElementById('quickTourBody');
    const prevBtn = document.getElementById('btnTourPrev');
    const nextBtn = document.getElementById('btnTourNext');
    if (stepEl) stepEl.textContent = `${tourIdx + 1} / ${TOUR_STEPS.length}`;
    if (titleEl) titleEl.textContent = step.title;
    if (bodyEl) bodyEl.textContent = step.body;
    if (prevBtn) prevBtn.disabled = tourIdx === 0;
    if (nextBtn) nextBtn.textContent = tourIdx === TOUR_STEPS.length - 1 ? 'Done ✓' : 'Next →';
  };
  const closeQuickTour = () => {
    clearTourSpot();
    document.getElementById('quickTourOverlay')?.classList.add('hidden');
  };
  const startQuickTour = () => {
    closeStartScreen();
    if (document.getElementById('pressLab')?.open) document.getElementById('pressLab').close();
    tourIdx = 0;
    document.getElementById('quickTourOverlay')?.classList.remove('hidden');
    renderTourStep();
  };
  window._closeQuickTour = closeQuickTour;
  document.getElementById('btnOpenQuickTour')?.addEventListener('click', startQuickTour);
  document.getElementById('btnStartScreenTour')?.addEventListener('click', startQuickTour);
  document.getElementById('btnTourSkip')?.addEventListener('click', closeQuickTour);
  document.getElementById('btnTourPrev')?.addEventListener('click', () => {
    if (tourIdx > 0) {
      tourIdx--;
      renderTourStep();
    }
  });
  document.getElementById('btnTourNext')?.addEventListener('click', () => {
    if (tourIdx < TOUR_STEPS.length - 1) {
      tourIdx++;
      renderTourStep();
    } else {
      closeQuickTour();
    }
  });

  // Shortcuts modal buttons
  document.getElementById('btnShowShortcuts').addEventListener('click', () => {
    recordingShortcut41 = null;
    renderCustomShortcutsUI41();
    document.getElementById('shortcutsModal').classList.remove('hidden');
  });
  document.getElementById('btnCloseShortcuts').addEventListener('click', () => {
    recordingShortcut41 = null;
    document.getElementById('shortcutsModal').classList.add('hidden');
  });

  // Zoom controls (including 1:1 Actual Physical Print Size @ 96 CSS DPI)
  document.getElementById('zoomLabel').onclick = centerDesk;
  document.getElementById('btnZoomOut').addEventListener('click', () => updateZoom(ui.zoom - 10, false));
  document.getElementById('btnZoomIn').addEventListener('click', () => updateZoom(ui.zoom + 10, false));
  document.getElementById('btnZoomFit').addEventListener('click', applyFitZoom);
  // 1:1 Screen Calibration Wizard (v40.60)
  const getCalibratedDpi = () => {
    const v = Number(typeof readStudioPref === 'function' ? readStudioPref('calibratedDpi', 96) : 96);
    return Number.isFinite(v) && v >= 64 && v <= 168 ? v : 96;
  };
  const syncCalPreview = (dpi) => {
    const box = document.getElementById('calCardPreview');
    const sealBox = document.getElementById('calSealPreview');
    const sealLbl = document.getElementById('lblCalSealMm');
    const lbl = document.getElementById('vCalDpi');
    if (lbl) lbl.textContent = `${Math.round(dpi)} DPI`;
    const pxPerMm = dpi / 25.4;
    if (box) {
      box.style.width = `${(85.6 * pxPerMm).toFixed(1)}px`;
      box.style.height = `${(53.98 * pxPerMm).toFixed(1)}px`;
    }
    if (sealBox) {
      const mm = typeof getStickerMm === 'function' ? getStickerMm() : 48;
      sealBox.style.width = `${(mm * pxPerMm).toFixed(1)}px`;
      sealBox.style.height = `${(mm * pxPerMm).toFixed(1)}px`;
      if (sealLbl) sealLbl.textContent = `${mm} × ${mm} mm`;
    }
  };
  window.openCalibrateModal = () => {
    const m = document.getElementById('calibrateModal');
    const rng = document.getElementById('rngCalDpi');
    const cur = getCalibratedDpi();
    if (rng) rng.value = String(cur);
    syncCalPreview(cur);
    if (m) m.classList.remove('hidden');
  };
  document.getElementById('btnCloseCalibrate')?.addEventListener('click', () => {
    document.getElementById('calibrateModal')?.classList.add('hidden');
  });
  document.getElementById('rngCalDpi')?.addEventListener('input', (e) => {
    syncCalPreview(Number(e.target.value) || 96);
  });
  document.getElementById('btnResetCalDpi')?.addEventListener('click', () => {
    const rng = document.getElementById('rngCalDpi');
    if (rng) rng.value = '96';
    syncCalPreview(96);
    if (typeof writeStudioPref === 'function') writeStudioPref('calibratedDpi', 96);
    toast('Reset 1:1 calibration to 96 DPI');
  });
  document.getElementById('btnSaveCalDpi')?.addEventListener('click', () => {
    const dpi = Number(document.getElementById('rngCalDpi')?.value) || 96;
    if (typeof writeStudioPref === 'function') writeStudioPref('calibratedDpi', dpi);
    document.getElementById('calibrateModal')?.classList.add('hidden');
    ui.actualZoom = false;
    document.getElementById('btnZoomActual')?.click();
  });

  document.getElementById('btnZoomActual').addEventListener('click', () => {
    if (ui.actualZoom) {
      applyFitZoom();
      return;
    }
    const dpi = getCalibratedDpi();
    const pxPerMm = dpi / 25.4;
    const stPx = getStickerMm() * pxPerMm;
    const cardPx = 69 * pxPerMm;
    const hcPx = (!ui.headerFolded && ui.packBleed ? 106 : 100) * pxPerMm;
    const od = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
    const ofBasePx = Math.round(165 * (od.w / 30));
    const ofPx = (ui.packBleed ? od.w + 6 : od.w) * pxPerMm;
    let pct = 68;
    if ((ui.mode === 'sticker' || ui.mode === 'sticker-back') && !ui.stickerGrid && !ui.stickerCompare)
      pct = Math.round((stPx / 440) * 100);
    else if (ui.mode === 'kit') pct = Math.round((stPx / 288) * 100);
    else if (ui.mode === 'card-front' || ui.mode === 'card-back') pct = Math.round((cardPx / 350) * 100);
    else if (ui.mode === 'spread') pct = Math.round((cardPx / 305) * 100);
    else if (ui.mode === 'header-card') pct = Math.round((hcPx / 460) * 100);
    else if (ui.mode === 'ofuda') pct = Math.round((ofPx / ofBasePx) * 100);
    ui.actualZoom = true;
    updateZoom(pct, false, null, true);
    toast(`1:1 Physical Print Scale (${pct}% at ${Math.round(dpi)} DPI)`);
  });

  // Ctrl / Cmd + Mouse Wheel zooms & Grab-and-Pull Panning on the main proofing desk
  const stageScrollEl = document.getElementById('stageScroll');
  if (stageScrollEl) {
    stageScrollEl.addEventListener(
      'wheel',
      (e) => {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        const step = e.deltaY < 0 ? 10 : -10;
        updateZoom(ui.zoom + step, false, { x: e.clientX, y: e.clientY });
      },
      { passive: false }
    );

    const pan = document.getElementById('panDesk');
    document.getElementById('fitMobile').onclick = applyFitZoom;
    pan.onclick = () => {
      const on = pan.getAttribute('aria-pressed') !== 'true';
      pan.setAttribute('aria-pressed', String(on));
      stageScrollEl.classList.toggle('hand-tool', on);
    };
    new ResizeObserver(() => {
      if (ui.autoFit) applyFitZoom();
      // The canvas already has half a viewport of padding on every edge.
      // Keeping the scroll offsets preserves the point at the viewport centre.
      else syncStageRulerScale(ui.zoom / 100);
    }).observe(stageScrollEl);
    let stagePanning = false;
    let stagePanStart = null;

    window.addEventListener('keydown', (e) => {
      if (e.code !== 'Space' || e.repeat || isAnyModalOpen()) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
      e.preventDefault();
      ui.stageSpaceDown = true;
      stageScrollEl.classList.add('stage-pan-ready');
    });
    const clearStageSpace = () => {
      ui.stageSpaceDown = false;
      stageScrollEl.classList.remove('stage-pan-ready');
    };
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') clearStageSpace();
    });
    window.addEventListener('blur', clearStageSpace);

    let pinchState = null;
    let pinchRaf = null;
    let pendingPinch = null;

    stageScrollEl.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 2) return;
        const t0 = e.touches[0],
          t1 = e.touches[1];
        pinchState = {
          dist: Math.max(14, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY)),
          zoom: ui.zoom,
          anchor:deskAnchor130((t0.clientX+t1.clientX)/2,(t0.clientY+t1.clientY)/2),
        };
      },
      { passive: true }
    );
    stageScrollEl.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length !== 2 || !pinchState) return;
        e.preventDefault();
        const t0 = e.touches[0],
          t1 = e.touches[1];
        const dist = Math.max(14, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
        const midX = (t0.clientX + t1.clientX) / 2;
        const midY = (t0.clientY + t1.clientY) / 2;
        const nextZoom = Math.max(20, Math.min(180, Math.round(pinchState.zoom * (dist / pinchState.dist))));
        pendingPinch = {zoom:nextZoom, x:midX, y:midY, anchor:pinchState.anchor};
        if (!pinchRaf) pinchRaf=requestAnimationFrame(()=>{
          pinchRaf=null;
          const point=pendingPinch;
          pendingPinch=null;
          if (!point || point.anchor.mode!==ui.mode) return;
          if (point.zoom!==ui.zoom) updateZoom(point.zoom,false,point);
          else { ui.autoFit=false; syncFitButtonUI(); placeAnchor130(point.anchor,point.x,point.y); }
        });
      },
      { passive: false }
    );
    const clearPinch = (e) => {
      if (!e.touches || e.touches.length < 2) pinchState = null;
    };
    stageScrollEl.addEventListener('touchend', clearPinch, { passive: true });
    stageScrollEl.addEventListener('touchcancel', clearPinch, { passive: true });

    stageScrollEl.addEventListener(
      'pointerdown',
      (e) => {
        if (
          pinchState ||
          !e.isPrimary ||
          e.target.closest('button,select,input,a,.proof-split-line,#hc3dFlipper')
        )
          return;
        const hand = stageScrollEl.classList.contains('hand-tool');
        const isMiddle = e.button === 1;
        const isSpacePan = !!ui.stageSpaceDown && e.button === 0;
        const onInteractive = !!e.target.closest('[data-drag-sticker], [data-object21]');
        const isEmptyDeskPan = e.button === 0 && !onInteractive;
        if (!isMiddle && !isSpacePan && !isEmptyDeskPan && !(hand && e.button === 0)) return;
        e.stopPropagation();
        e.preventDefault();
        stagePanning = true;
        stagePanStart = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          sl: stageScrollEl.scrollLeft,
          st: stageScrollEl.scrollTop,
        };
        stageScrollEl.classList.add('stage-is-panning');
        e.target.setPointerCapture(e.pointerId);
      },
      true
    );
    stageScrollEl.addEventListener('pointermove', (e) => {
      if (!stagePanning || stagePanStart?.id !== e.pointerId || pinchState) return;
      if (!stagePanStart.moved) {
        if (Math.hypot(e.clientX-stagePanStart.x,e.clientY-stagePanStart.y)<3) return;
        stagePanStart.moved=true;
        ui.autoFit=false;
        syncFitButtonUI();
      }
      stageScrollEl.scrollLeft = stagePanStart.sl - (e.clientX - stagePanStart.x);
      stageScrollEl.scrollTop = stagePanStart.st - (e.clientY - stagePanStart.y);
    });
    const stopStagePan = (event) => {
      if (!stagePanning || stagePanStart.id !== event.pointerId) return;
      stagePanning = false;
      stagePanStart = null;
      stageScrollEl.classList.remove('stage-is-panning');
    };
    stageScrollEl.addEventListener('lostpointercapture', stopStagePan);
    stageScrollEl.addEventListener('pointerup', stopStagePan);
    stageScrollEl.addEventListener('pointercancel', stopStagePan);
    stageScrollEl.addEventListener('dblclick', (e) => {
      if (e.target.closest('.specimen-mount, button, select, input, a, [data-drag-sticker], #hc3dFlipper')) return;
      applyFitZoom();
    });
  }

  let resizeRaf = null;
  window.addEventListener('resize', () => {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = null;
      if (ui.autoFit) applyFitZoom();
      else syncStageRulerScale(ui.zoom / 100);
    });
  });

  // Double-click any range slider to snap back to its default value
  document.querySelectorAll('input[type="range"]').forEach((rng) => {
    rng.dataset.defaultVal = rng.defaultValue || rng.value;
    if (!rng.title) rng.title = 'Double-click to reset to default';
    rng.addEventListener('dblclick', () => {
      const def = rng.dataset.defaultVal;
      if (def === undefined) return;
      rng.value = def;
      rng.dispatchEvent(new Event('input', { bubbles: true }));
      rng.dispatchEvent(new Event('change', { bubbles: true }));
      toast('Reset slider to default');
    });
  });

  // Wire domain event modules
  initCardEvents();
  initStickerEvents();
  initMediaEvents();
  initExportEvents();
  installInspector129();
  installHeader42();
  restoreSidebarTabs();
  if (typeof importSharedTemplateFromHash58 === 'function') importSharedTemplateFromHash58();
  try {
    const curUrl = new URL(window.location.href);
    if (curUrl.searchParams.has('_v')) {
      curUrl.searchParams.delete('_v');
      window.history.replaceState(null, '', curUrl.pathname + curUrl.search + curUrl.hash);
    }
  } catch {}

  const clearCacheAndUpdateApp = async () => {
    if (location.protocol === 'file:') {
      toast(
        pickLocaleLabel([
          'Standalone HTML file has no web cache to clear.',
          'ローカルHTML版にはクリアするWebキャッシュがありません。',
          '單機版 HTML 沒有可清除的網頁快取。',
          '单机版 HTML 没有可清除的网页缓存。',
          '오프라인 HTML 파일에는 지울 웹 캐시가 없습니다.',
          'ไฟล์ HTML แบบออฟไลน์ไม่มีแคชเว็บให้ล้าง',
        ])
      );
      return false;
    }
    if (navigator.onLine === false) {
      toast(
        pickLocaleLabel([
          'You are offline. Reconnect before clearing the app cache.',
          'オフラインです。キャッシュを消去する前に再接続してください。',
          '目前離線，請重新連線後再清除快取。',
          '当前离线，请重新连接后再清除缓存。',
          '오프라인 상태입니다. 다시 연결한 뒤 캐시를 지워주세요.',
          'คุณออฟไลน์อยู่ โปรดเชื่อมต่ออินเทอร์เน็ตก่อนล้างแคช',
        ])
      );
      return false;
    }
    toast(
      pickLocaleLabel([
        'Clearing app cache & checking for latest version…',
        'キャッシュを消去して最新版を読み込んでいます…',
        '正在清除快取並載入最新版本…',
        '正在清除缓存并加载最新版本…',
        '앱 캐시를 지우고 최신 버전을 불러오는 중…',
        'กำลังล้างแคชและโหลดเวอร์ชันล่าสุด…',
      ])
    );
    try {
      if (typeof persistStudioState === 'function') await persistStudioState();
    } catch {}
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(
          keys.filter((k) => k.startsWith('haku-press-')).map((k) => caches.delete(k))
        );
      }
    } catch {}
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
    } catch {}
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set('_v', String(Date.now()));
    window.location.replace(nextUrl.toString());
    return true;
  };
  window.clearCacheAndUpdateApp = clearCacheAndUpdateApp;

  const btnClearCache = document.getElementById('btnClearCacheUpdate');
  if (btnClearCache) {
    btnClearCache.addEventListener('click', () => {
      clearCacheAndUpdateApp();
    });
  }

  const isLocalDevHost = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && isLocalDevHost) {
    // Keep local folder launches fresh: unregister stale SWs & wipe old haku-press caches
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) => Promise.all(keys.filter((k) => k.startsWith('haku-press-')).map((k) => caches.delete(k))))
        .catch(() => {});
    }
  } else if ('serviceWorker' in navigator && location.protocol === 'https:') {
    let swReloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swReloading) return;
      swReloading = true;
      window.location.reload();
    });
    const showPwaUpdateBanner = (worker) => {
      if (!worker || document.getElementById('pwaUpdateBanner')) return;
      const bar = document.createElement('div');
      bar.id = 'pwaUpdateBanner';
      bar.setAttribute('role', 'status');
      const msg = document.createElement('span');
      msg.textContent = pickLocaleLabel([
        'Update ready for Haku Press Studio',
        'Haku Press Studio の更新があります',
        'Haku Press Studio 有新版本可用',
        'Haku Press Studio 有新版本可用',
        'Haku Press Studio 업데이트가 준비되었습니다',
        'มีอัปเดตใหม่สำหรับ Haku Press Studio',
      ]);
      const reloadBtn = document.createElement('button');
      reloadBtn.type = 'button';
      reloadBtn.className = 'pwa-upd-primary';
      reloadBtn.textContent = pickLocaleLabel(['Reload', '再読み込み', '重新載入', '重新加载', '새로고침', 'โหลดใหม่']);
      reloadBtn.onclick = () => {
        reloadBtn.disabled = true;
        worker.postMessage({ type: 'SKIP_WAITING' });
      };
      const laterBtn = document.createElement('button');
      laterBtn.type = 'button';
      laterBtn.textContent = pickLocaleLabel(['Later', 'あとで', '稍後', '稍后', '나중에', 'ภายหลัง']);
      laterBtn.onclick = () => bar.remove();
      bar.append(msg, reloadBtn, laterBtn);
      document.body.append(bar);
    };
    navigator.serviceWorker
      .register('sw.js')
      .then((reg) => {
        if (reg.waiting && navigator.serviceWorker.controller) {
          showPwaUpdateBanner(reg.waiting);
        }
        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              showPwaUpdateBanner(installing);
            }
          });
        });
      })
      .catch(() => {});
  }

  // Initial render & font warm-up (restore baked standalone state or IndexedDB autosave)
  const applySavedState = (saved) => {
    return !!applyLoadedStudioState(saved);
  };

  if (EMBEDDED_STATE) {
    applySavedState(EMBEDDED_STATE);
  }

  syncModeUI();
  syncAllControls();
  lastHistorySnapshot = captureStudioSnapshot();
  syncHistoryButtons();
  applyFitZoom();
  requestAnimationFrame(() => {
    if (ui.autoFit) applyFitZoom();
  });
  loadActiveFonts().then(() => (ui.autoFit ? applyFitZoom() : renderStage()));

  if (!EMBEDDED_STATE) {
    loadPersistedStudioState().then((saved) => {
      if (applySavedState(saved)) {
        lastHistorySnapshot = captureStudioSnapshot();
        syncHistoryButtons();
        syncAllControls();
        loadActiveFonts().then(() => (ui.autoFit ? applyFitZoom() : renderStage()));
        toast('Restored your saved studio session!');
      }
    });
  }
}

window.addEventListener('load', init);
