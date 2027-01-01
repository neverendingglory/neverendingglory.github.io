'use strict';

// app bootstrap, zoom math, and keyboard shortcuts
// no webpack, no 400mb node_modules. just double click index.html like it's 2004.
function syncFitButtonUI() {
  document.getElementById('fitMobile')?.setAttribute('aria-pressed', String(!!ui.autoFit));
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
function pairedSealView() {
  return ui.mode === 'kit' && ['Studio','Create','Finish'].includes(document.body.dataset.workspace);
}

function showPeelPreview() {
  return document.body.dataset.workspace === 'Create' ? !!ui.createPeelPreview : ui.stickerBackSlit !== false;
}

function stageZoomLimit() {
  if (document.body.dataset.workspace === 'Create' && innerWidth >= 1200 &&
      (ui.mode === 'sticker' || ui.mode === 'sticker-back')) return 260;
  return 180;
}

function updateZoom(val, keepAutoFit, anchorPt, keepActualZoom) {
  const sc = document.getElementById('stageScroll');
  const rect = sc.getBoundingClientRect();
  const x = anchorPt?.x ?? rect.left+rect.width/2;
  const y = anchorPt?.y ?? rect.top+rect.height/2;
  const anchor = keepAutoFit || keepActualZoom ? null : anchorPt?.anchor || deskAnchor130(x,y);
  if (!keepAutoFit) ui.autoFit = false;
  if (!keepActualZoom) ui.actualZoom = false;
  ui.zoom = Math.max(20, Math.min(stageZoomLimit(), val));
  document.getElementById('zoomLabel').textContent = ui.zoom + '%';
  syncFitButtonUI();
  renderStage();
  cancelAnimationFrame(pendingView130);
  pendingView130=requestAnimationFrame(()=>{
    pendingView130=0;
    if (anchor) {
      placeAnchor130(anchor,x,y);
    } else {
      centerDesk();
      // Second frame settle catches late font/padding changes when switching views
      if (keepAutoFit || keepActualZoom) {
        requestAnimationFrame(() => {
          if (!pendingView130 && (ui.autoFit || ui.actualZoom)) centerDesk();
        });
      }
    }
  });
}

function centerDesk() {
  const sc = document.getElementById('stageScroll');
  const canvas = document.getElementById('stageCanvas');
  if (!sc || !canvas) return;
  const view = sc.getBoundingClientRect();
  const mount = document.getElementById('previewMount');
  const first = ui.autoFit && mount.dataset.plates === '1' && mount.querySelector('.productionPlate');
  const proof = (first || mount).getBoundingClientRect();
  if (!proof.width || !view.width) return;
  sc.scrollBy({
    left: proof.left - view.left + (proof.width - view.width) / 2,
    top: proof.top - view.top + (proof.height - view.height) / 2,
    behavior: 'instant'
  });
}

let _autoCenterRaf90 = 0;
function scheduleAutoCenter90(refit = false) {
  if (_autoCenterRaf90) cancelAnimationFrame(_autoCenterRaf90);
  _autoCenterRaf90 = requestAnimationFrame(() => {
    _autoCenterRaf90 = requestAnimationFrame(() => {
      _autoCenterRaf90 = 0;
      if (refit && ui.autoFit) applyFitZoom();
      else if (ui.autoFit || ui.actualZoom) centerDesk();
    });
  });
}

// auto-fit math. uses real clientHeight on mobile so tall cards & ofuda strips fit without clipping
// Both single seal faces render on a 440px square at 100% zoom.
function phoneSealView74() {
  return phoneHeader73.matches && (ui.mode === 'sticker-back' ||
    (ui.mode === 'sticker' && !ui.stickerCompare && !ui.stickerGrid));
}

function applyFitZoom() {
  const sc = document.getElementById('stageScroll');
  if (!sc) return renderStage();
  const isMobile = window.innerWidth < 1024;
  const mountStyle = getComputedStyle(document.getElementById('previewMount'));
  const verticalPad = parseFloat(mountStyle.paddingTop)+parseFloat(mountStyle.paddingBottom);
  const pad = isMobile ? 16 : 48;
  const availW = Math.max(160, sc.clientWidth - pad);
  const availH = Math.max(110, sc.clientHeight - verticalPad);
  let fit = 1;
  if (phoneSealView74()) {
    const available = Math.min(availW, sc.clientHeight - verticalPad - 8);
    fit = available / 440;
  } else if (ui.mode === 'kit') {
    if (pairedSealView()) {
      fit = Math.min((availW - (isMobile ? 28 : 60)) / 880, (availH - 44) / 440);
    } else {
      fit = fitProductionKit(sc.clientWidth,availH);
    }
  } else if (ui.mode === 'sticker' || ui.mode === 'sticker-back') {
    if (ui.mode === 'sticker' && ui.stickerCompare) {
      fit = Math.min((availW-40) / 660, (availH-36) / (ui.selCompareFace ? 450 : 330));
    } else if (ui.mode === 'sticker' && ui.stickerGrid) {
      const rows = Math.max(1, Math.ceil(stickers.length / 2));
      fit = Math.min(availW / 592, availH / (rows * 308));
    } else {
      const boxDenom = isMobile ? 454 : 460;
      fit = Math.min(availW / boxDenom, availH / boxDenom);
    }
  } else if (ui.mode === 'spread') {
    fit = Math.min((sc.clientWidth - (isMobile ? 56 : 112)) / 610, (availH - 34) / 420);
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
  const cap = pairedSealView() || (ui.mode === 'spread' && document.body.dataset.workspace === 'Studio') || document.body.dataset.workspace === 'Create' ? stageZoomLimit() :
    (ui.mode === 'sticker-back' || (ui.mode === 'sticker' && !ui.stickerGrid && !ui.stickerCompare)) ? 180 :
    document.body.classList.contains('is-stage-focused') ? 180 :
    ui.mode === 'kit' || ui.mode === 'sticker-back' || (ui.mode === 'sticker' && !ui.stickerGrid) ? 135 : 100;
  updateZoom(Math.min(cap, Math.max(20, Math.floor(fit * 100))), true);
}

const STUDIO_THEMES = [
  { id: 'washi', label: 'Washi 和紙', meta: '#F6F0E4', dark: false },
  { id: 'sumi', label: 'Sumi 墨', meta: '#181715', dark: true },
  { id: 'shiro', label: 'Shiro 白', meta: '#FFFFFF', dark: false },
  { id: 'aizome', label: 'Aizome 藍染', meta: '#0D1829', dark: true },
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
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', info.meta);

  document.querySelectorAll('.theme-picker-chip').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.themePick === themeId));
  });
}

function applySidebarCollapsedUI() {
  const aside = document.getElementById('studioSidebar');
  const btn = document.getElementById('btnToggleSidebar');
  const collapsed = !!ui.sidebarCollapsed;
  if (aside) aside.classList.toggle('is-sidebar-collapsed', collapsed);
  if (btn) {
    btn.textContent = tUi(collapsed ? '▶ Panel' : '◀ Panel');
    btn.setAttribute('aria-expanded', String(!collapsed));
  }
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

function formatProjectDate72(ts) {
  if (!ts) return '';
  try {
    const d = new Date(ts);
    const ja = typeof studioLang !== 'undefined' && studioLang === 'ja';
    return d.toLocaleString(ja ? 'ja-JP' : undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function formatProjectRelative72(ts) {
  if (!ts) return '';
  const diffMin = Math.max(0, Math.round((Date.now() - Number(ts)) / 60000));
  if (diffMin < 2) return pickEnJa('Just now', 'たった今');
  if (diffMin < 60) return pickEnJa(`${diffMin}m ago`, `${diffMin}分前`);
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return pickEnJa(`${diffHr}h ago`, `${diffHr}時間前`);
  const diffDay = Math.round(diffHr / 24);
  if (diffDay < 14) return pickEnJa(`${diffDay}d ago`, `${diffDay}日前`);
  return pickEnJa(`${Math.round(diffDay / 7)}w ago`, `${Math.round(diffDay / 7)}週間前`);
}

function formatCatalogueIndex72(idx) {
  const daiji = ['壱', '弐', '参', '肆', '伍', '陸', '漆', '捌', '玖', '拾'];
  const n = idx + 1;
  return '第' + (daiji[idx] || String(n).padStart(2, '0')) + '番';
}

async function renderProjectsModalList() {
  updateStorageQuotaLabel();
  const revision = ++projectLibraryRev;
  projectCoverIndices?.disconnect();
  const listEl = document.getElementById('projectsList');
  const statusEl = document.getElementById('lblActiveProjectStatus');
  const countEl = document.getElementById('lblProjResultCount72');
  if (!listEl) return;
  const projects = await listSavedProjects();
  if (revision !== projectLibraryRev) return;
  const order = labEl('selProjectSort')?.value || 'date';
  const pins = projectPins89();
  const cmpSort = (a, b) => {
    if (order === 'name') return a.name.localeCompare(b.name, undefined, { numeric: true });
    if (order === 'name-desc') return b.name.localeCompare(a.name, undefined, { numeric: true });
    if (order === 'count') return (b.plateCount || 0) - (a.plateCount || 0);
    if (order === 'oldest') return (a.updatedAt || 0) - (b.updatedAt || 0);
    return (b.updatedAt || 0) - (a.updatedAt || 0);
  };
  projects.sort((a, b) => Number(pins.has(b.id)) - Number(pins.has(a.id)) || cmpSort(a, b));

  const favCount = projects.filter((p) => pins.has(p.id)).length;
  const recentCutoff = Date.now() - 14 * 24 * 60 * 60 * 1000;
  const recentOrdered = [...projects].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const recentIds = new Set(recentOrdered.filter((p, i) => i < 6 || (p.updatedAt || 0) >= recentCutoff).map((p) => p.id));

  const bAll = labEl('btnProjScopeAll72'), bFav = labEl('btnProjScopeFav72'), bRec = labEl('btnProjScopeRecent72');
  if (bAll) bAll.textContent = `${pickEnJa('All', 'すべて')} (${projects.length})`;
  if (bFav) bFav.textContent = `${pickEnJa('★ Favourites', '★ お気に入り')} (${favCount})`;
  if (bRec) bRec.textContent = `${pickEnJa('Recent', '最近の編集')} (${recentIds.size})`;

  const activeMeta = activeProjectId ? projects.find((p) => p.id === activeProjectId) : null;
  if (statusEl) {
    statusEl.textContent = activeMeta
      ? `${pickEnJa('Active', '作業中')}: ${activeMeta.name} (${activeMeta.plateCount} ${pickEnJa('plates', '枚')})`
      : pickEnJa('Active: Unsaved Draft (autosaved locally)', '作業中: 未登録の下書き（自動保存済）');
  }

  const foldersMap = typeof getProjectFoldersMap === 'function' ? getProjectFoldersMap() : {};
  const customFolders = typeof getCustomProjectFolders72 === 'function' ? getCustomProjectFolders72() : [];
  const folderCounts = new Map();
  for (const cf of customFolders) folderCounts.set(cf, 0);
  let uncatCount = 0;
  for (const p of projects) {
    const fName = foldersMap[p.id];
    if (fName) folderCounts.set(fName, (folderCounts.get(fName) || 0) + 1);
    else uncatCount++;
  }
  const folderSet = [...folderCounts.keys()].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const folderBar = document.getElementById('projectFolderBar');
  if (folderBar) {
    folderBar.hidden = false;
    const curF = window._activeProjectFolder || '';
    if (curF && curF !== '__uncat__' && !folderSet.includes(curF)) window._activeProjectFolder = '';
    if (curF === '__uncat__' && !uncatCount) window._activeProjectFolder = '';
    folderBar.replaceChildren();

    const lbl = document.createElement('span');
    lbl.className = 'folder-bar-lbl72';
    lbl.textContent = pickEnJa('Collections:', '分類:');
    folderBar.append(lbl);

    const pillList = [
      { key: '', label: `${pickEnJa('All', 'すべて')} (${projects.length})` },
      ...folderSet.map((f) => ({ key: f, label: `${f} (${folderCounts.get(f)})`, removable: folderCounts.get(f) === 0 })),
      ...(uncatCount && folderSet.length ? [{ key: '__uncat__', label: `${pickEnJa('Uncategorised', '未分類')} (${uncatCount})` }] : []),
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

    const addFolderBtn = document.createElement('button');
    addFolderBtn.type = 'button';
    addFolderBtn.id = 'btnAddProjectFolder72';
    addFolderBtn.className = 'folder-pill folder-pill-add72';
    addFolderBtn.textContent = pickEnJa('+ New Folder', '+ フォルダ作成');
    addFolderBtn.onclick = async () => {
      const next = await studioPrompt(
        pickEnJa('New collection folder name (e.g. Wave 1, Sofubi 2027):', '新しいコレクションフォルダ名:'),
        '',
        pickEnJa('Create Collection Folder', 'フォルダ作成')
      );
      if (next && next.trim() && typeof addCustomProjectFolder72 === 'function') {
        const added = addCustomProjectFolder72(next.trim());
        window._activeProjectFolder = added;
        await renderProjectsModalList();
        toast(pickEnJa(`Created folder "${added}"`, `フォルダ「${added}」を作成しました`));
      }
    };
    folderBar.append(addFolderBtn);
  }

  if (!projects.length) {
    if (countEl) countEl.textContent = '';
    const msg = pickEnJa(
      'No browser-saved projects yet. Enter a name above and click Save to Browser to build your collector catalogue, or open a downloaded .JSON file.',
      'まだブラウザ保存プロジェクトがありません。上に名前を入れて「ブラウザに保存」するか、.JSONファイルを開いてください。'
    );
    listEl.innerHTML = `<div class="proj-empty72">${escXml(msg)}</div>`;
    return;
  }

  const activeScope = window._activeProjectScope72 || 'all';
  const activeFolder = window._activeProjectFolder || '';
  const q = (document.getElementById('inpProjectFilter')?.value || '').trim().toLowerCase();
  const sourceList = activeScope === 'recent' ? recentOrdered : projects;
  const filtered = sourceList.filter((p) => {
    const sOk = activeScope === 'all' || (activeScope === 'fav' ? pins.has(p.id) : recentIds.has(p.id));
    const fOk =
      !activeFolder ||
      (activeFolder === '__uncat__' ? !foldersMap[p.id] : foldersMap[p.id] === activeFolder);
    const qOk =
      !q ||
      [p.name, p.studioName, foldersMap[p.id] || '', ...(p.stickerNames || [])]
        .join(' ')
        .toLowerCase()
        .includes(q);
    return sOk && fOk && qOk;
  });

  if (countEl) {
    countEl.textContent =
      filtered.length === projects.length
        ? `${projects.length} ${pickEnJa('projects', '件')}`
        : `${filtered.length} / ${projects.length}`;
  }

  if (!filtered.length) {
    const emptyMsg = q
      ? pickEnJa(`No projects match "${q}".`, `「${q}」に一致するプロジェクトはありません。`)
      : activeScope === 'fav'
        ? pickEnJa('No favourite projects yet. Click ☆ on any catalogue card to favourite it.', 'お気に入りはまだありません。カードの☆を押して登録できます。')
        : pickEnJa('No projects in this folder yet. Use the Folder button on a project card to assign one.', 'このフォルダにはまだプロジェクトがありません。各カードの「フォルダ」から分類できます。');
    listEl.innerHTML = `<div class="proj-empty72">${escXml(emptyMsg)}</div>`;
    return;
  }

  // Recently edited quick-jump ribbon (shown in All view without active search)
  let recentShelfHtml = '';
  if (activeScope === 'all' && !activeFolder && !q && recentOrdered.length >= 2) {
    const topRecent = recentOrdered.slice(0, 3);
    recentShelfHtml =
      `<div id="projRecentShelf72" class="proj-recent-shelf72">` +
      `<span class="proj-recent-lbl72">${escXml(pickEnJa('Recently edited', '最近の編集'))}</span>` +
      `<div class="proj-recent-chips72">` +
      topRecent
        .map((rp) => {
          const isAct = rp.id === activeProjectId;
          return `<button type="button" class="proj-recent-chip72${isAct ? ' is-current' : ''}" data-pact="${isAct ? 'history' : 'load'}" data-pid="${escXml(rp.id)}" title="${escXml(rp.name)} · ${escXml(formatProjectDate72(rp.updatedAt))}">` +
            `<strong>${escXml(rp.name)}</strong>` +
            `<small>${escXml(formatProjectRelative72(rp.updatedAt))} · ${rp.plateCount || 0}${pickEnJa('p', '枚')}</small>` +
          `</button>`;
        })
        .join('') +
      `</div></div>`;
  }

  listEl.innerHTML =
    recentShelfHtml +
    '<div class="project-card-grid">' +
    filtered
      .map((p, idx) => {
        const isAct = p.id === activeProjectId;
        const isFav = pins.has(p.id);
        const catNo = formatCatalogueIndex72(idx);
        const editedStr = formatProjectDate72(p.updatedAt);
        const relStr = formatProjectRelative72(p.updatedAt);
        const thumb = `<div class="project-proof-wrap" data-slot="${escXml(p.id)}">
          <span class="proj-cat-no72" lang="ja">${catNo}</span>
          <span class="proj-store-pill72" title="${escXml(pickEnJa('Stored in this browser (IndexedDB)', 'このブラウザ内に保存'))}">${escXml(pickEnJa('Browser', 'ブラウザ'))}</span>
          <button type="button" class="proj-fav-btn72" data-pact="pin" data-pid="${escXml(p.id)}" aria-pressed="${isFav}" aria-label="${pickEnJa('Favourite project','お気に入り')} · ${escXml(p.name)}" title="${isFav ? pickEnJa('Remove from favourites','お気に入り解除') : pickEnJa('Add to favourites','お気に入り登録')}">${isFav ? '★' : '☆'}</button>
          <div class="project-thumb project-thumb-empty" data-pact="${isAct ? 'history' : 'load'}" data-pid="${escXml(p.id)}" title="${escXml(isAct ? pickEnJa('Active project','作業中のプロジェクト') : pickEnJa('Click to open project','クリックして開く'))}">箔</div>
          <div class="project-proof-nav">
            <button type="button" data-step="-1" aria-label="${pickEnJa('Previous sticker','前のシール')}" disabled><span class="yabane prev" aria-hidden="true"></span></button>
            <output aria-live="polite">…</output>
            <button type="button" data-step="1" aria-label="${pickEnJa('Next sticker','次のシール')}" disabled><span class="yabane" aria-hidden="true"></span></button>
          </div></div>`;
        return `<div class="project-card ${isAct ? 'is-active-project' : ''}${isFav ? ' is-fav-project72' : ''}" data-pid="${escXml(p.id)}">
        ${thumb}
        <div class="proj-card-body72 min-w-0 flex-1 flex flex-col justify-between gap-2">
          <div class="proj-card-top72">
            <div class="proj-title-row72">
              <span class="proj-title-text72 font-semibold text-sumi truncate" data-inline-rename="${escXml(p.id)}" title="${escXml(p.name)} (${escXml(pickEnJa('Double-click to rename','ダブルクリックで名前変更'))})">${escXml(p.name)}</span>
              <button type="button" class="proj-edit-icon72" data-pact="inline-rename" data-pid="${escXml(p.id)}" aria-label="${pickEnJa('Edit name','名前を編集')}" title="${pickEnJa('Edit project name inline','名前を直接編集')}">✎</button>
              ${isAct ? `<span class="proj-active-pill72 shrink-0">${escXml(pickEnJa('Active', '作業中'))}</span>` : ''}
            </div>
            <div class="proj-meta-row72">
              <span class="proj-studio-lbl72">${escXml(p.studioName || '')}</span>
              <span class="proj-count-lbl72">${p.plateCount || 0} ${pickLocaleLabel(['seals','枚','張','张','장','ชิ้น'])}</span>
              ${foldersMap[p.id] ? `<span class="project-folder-badge">${escXml(foldersMap[p.id])}</span>` : ''}
            </div>
            <div class="proj-date-row72" title="${escXml(editedStr)}">
              <span class="proj-date-lbl72">${escXml(pickEnJa('Edited', '更新'))} ${escXml(editedStr)}</span>
              ${relStr ? `<span class="proj-date-rel72">${escXml(relStr)}</span>` : ''}
            </div>
          </div>
          <div class="proj-card-actions72 flex items-center flex-wrap gap-1">
            ${isAct ? `<button type="button" data-pact="history" data-pid="${escXml(p.id)}" class="primary">${pickEnJa('History','履歴')}</button>` : `<button type="button" data-pact="load" data-pid="${escXml(p.id)}" class="primary">${escXml(pickEnJa('Open', '開く'))}</button>`}
            <button type="button" data-pact="rename" data-pid="${escXml(p.id)}" class="ink-btn" title="${pickEnJa('Rename','名前変更')}">${escXml(pickLocaleLabel(['Rename', '名前変更', '重新命名', '重命名', '이름 변경', 'เปลี่ยนชื่อ']))}</button>
            <button type="button" data-pact="tag" data-pid="${escXml(p.id)}" class="ink-btn" title="${pickEnJa('Assign collection folder','フォルダ分類')}">${escXml(pickEnJa('Folder', 'フォルダ'))}</button>
            <button type="button" data-pact="dup" data-pid="${escXml(p.id)}" class="ink-btn" title="${pickEnJa('Duplicate entire project','プロジェクトを複製')}">${escXml(pickLocaleLabel(['Duplicate', '複製', '複製', '复制', '복제', 'ทำสำเนา']))}</button>
            <button type="button" data-pact="colourway" data-pid="${escXml(p.id)}" class="ink-btn" title="${pickEnJa('Clone as new sofubi colourway','別カラー版を複製')}">${escXml(pickEnJa('Colourway', '別色版'))}</button>
            <button type="button" data-pact="export-json" data-pid="${escXml(p.id)}" class="ink-btn" title="${pickEnJa('Download this project as a portable .JSON file','このプロジェクトを .JSON で書き出し')}">.JSON</button>
            <button type="button" data-pact="del" data-pid="${escXml(p.id)}" class="ink-btn btn-danger" title="${pickEnJa('Delete from browser','ブラウザから削除')}">${escXml(pickLocaleLabel(['Delete', '削除', '刪除', '删除', '삭제', 'ลบ']))}</button>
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

// Keep one set of bound controls for the Studio inspector and the proof popover.
function syncReverseInspector(inline) {
  const panel = document.getElementById('reverseInspector');
  if (panel.hidden === !inline) return;
  const fields = document.getElementById('reverseFields');
  const bar = document.getElementById('stickerBackBar');
  const pop = document.getElementById('uraBackPopover');
  if (pop.matches(':popover-open')) pop.hidePopover();
  panel.hidden = !inline;
  if (inline) {
    panel.append(bar, fields);
    panel.parentElement.scrollTop = 0;
  } else {
    document.getElementById('ofudaQuickBar').before(bar);
    pop.append(fields);
  }
}

function syncModeUI() {
  document.getElementById('compactToolsBar')?.syncCreateView?.();
  syncProductFamily();
  window._refreshProdSpecSummary?.();
  document.getElementById('sidebarResizer')?.restoreWidth?.();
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
  const isHeaderMode = ui.mode === 'header-card';
  const showBackdropBar = document.body.dataset.workspace === 'Create' && (isStickerMode || ui.mode === 'kit');
  const inlineReverse = isStickerBackMode && document.body.dataset.workspace === 'Studio';
  syncReverseInspector(inlineReverse);
  const hasSurfaceBar = isStickerMode || showBackdropBar || (isStickerBackMode && !inlineReverse) || isOfudaMode || isHeaderMode;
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
    const curOfuda = card.ofudaLayout || 'fuin';
    ofBar.querySelectorAll('.ofuda-layout-pill').forEach((pill) => {
      pill.setAttribute('aria-pressed', String(pill.dataset.ofudaLayout === curOfuda));
    });
  }
  const hcBar = document.getElementById('headerCardQuickBar90');
  if (hcBar) {
    hcBar.classList.toggle('hidden', !isHeaderMode);
    hcBar.classList.toggle('flex', isHeaderMode);
    const curHcView = ui.headerView || (ui.headerFolded ? 'folded-front' : 'flat');
    hcBar.querySelectorAll('.hc-view-pill90').forEach((pill) => {
      pill.setAttribute('aria-pressed', String(pill.dataset.hcView90 === curHcView));
    });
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
  if (typeof window.syncStudioCategoryBanner88 === 'function') window.syncStudioCategoryBanner88();
  if (typeof syncSelectedProductHighlight71 === 'function') {
    syncSelectedProductHighlight71(document.getElementById('previewMount'));
  }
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
      commitHistoryNow();
    });
  });
  const slitBtn = document.getElementById('btnTogglePeelSlit');
  if (slitBtn) {
    slitBtn.addEventListener('click', () => {
      if (document.body.dataset.workspace === 'Create') ui.createPeelPreview = !showPeelPreview();
      else ui.stickerBackSlit = !showPeelPreview();
      syncAllControls();
      renderStage();
      commitHistoryNow();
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
      if (!(await studioConfirm('Reset the current design, including artwork placement and seal back details? Its artwork, number, title, plate text and backing card are kept.', 'Reset current design'))) return;
      if (historyDebounceTimer !== null) commitHistoryNow();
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
        ? pressContextShuffle(document.body.dataset.createStep === 'foil' ? 'sticker' : ui.mode, s)
        : { mode: ui.mode, label: 'Style', plateStyle: pressVariation(s), cardStyle: pressCardVariation(), uiStyle: {} };
    if (createFoilLocked()) {
    res.plateStyle = foilSurfaceOnly(res.plateStyle || {});
    res.cardStyle = {};
    res.uiStyle = {};
  }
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
    const quietShuffle = desktopCreate.matches && document.body.dataset.workspace === 'Create';
    if (quietShuffle && historyDebounceTimer !== null) commitHistoryNow();
    const beforeSnap = !quietShuffle && {
      plate: hasPlate ? Object.fromEntries(Object.keys(res.plateStyle).map((k) => [k, s[k]])) : null,
      card: hasCard ? Object.fromEntries(Object.keys(res.cardStyle).map((k) => [k, card[k]])) : null,
      ui: hasUi ? { stickerBackStock: ui.stickerBackStock } : null,
    };
    if (hasPlate) Object.assign(s, res.plateStyle);
    if (hasCard) Object.assign(card, res.cardStyle);
    if (hasUi && res.uiStyle.stickerBackStock) ui.stickerBackStock = res.uiStyle.stickerBackStock;
    const afterSnap = !quietShuffle && {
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
    if (quietShuffle) {
      _shuffleCompareState = null;
      document.getElementById('shuffleComparePill')?.remove();
      return;
    }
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
  const sideToggleBtn = document.getElementById('btnToggleSidebar');
  if (sideToggleBtn) {
    sideToggleBtn.addEventListener('click', () => {
      if (document.getElementById('compactToolsBar')?.toggleCreateLeft?.()) return;
      ui.sidebarCollapsed = !ui.sidebarCollapsed;
      applySidebarCollapsedUI();
      if (ui.autoFit) scheduleAutoCenter90(true); else requestAnimationFrame(() => syncStageRulerScale(ui.zoom / 100));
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
        if (typeof playHankoStamp77 === 'function') playHankoStamp77('保', pickEnJa('Project Saved', '保存完了'));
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
    const startInlineRename72 = (pid, cardEl) => {
      const titleEl = cardEl && cardEl.querySelector('.proj-title-text72');
      if (!titleEl || cardEl.querySelector('.proj-inline-input72')) return;
      const orig = titleEl.textContent.trim();
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.maxLength = 40;
      inp.value = orig;
      inp.className = 'proj-inline-input72';
      inp.setAttribute('aria-label', pickEnJa('Project name', 'プロジェクト名'));
      titleEl.replaceWith(inp);
      inp.focus();
      inp.select();
      let done = false;
      const commit = async (save) => {
        if (done) return;
        done = true;
        const clean = inp.value.trim();
        if (save && clean && clean !== orig) {
          await renameSavedProject(pid, clean);
          toast(pickEnJa(`Renamed to "${clean}"`, `「${clean}」に名前を変更しました`));
        }
        await renderProjectsModalList();
      };
      inp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') { ev.preventDefault(); commit(true); }
        else if (ev.key === 'Escape') { ev.preventDefault(); commit(false); }
      });
      inp.addEventListener('blur', () => commit(true));
    };

    projListEl.addEventListener('dblclick', (e) => {
      const titleEl = e.target.closest('.proj-title-text72[data-inline-rename]');
      if (!titleEl) return;
      startInlineRename72(titleEl.dataset.inlineRename, titleEl.closest('.project-card'));
    });

    projListEl.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-pact]');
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
      } else if (act === 'inline-rename') {
        startInlineRename72(pid, btn.closest('.project-card'));
      } else if (act === 'history' && pid === activeProjectId) {
        closeProjBtn.click();
        document.querySelector('#pressLab nav [data-panel="History"]').click();
      } else if (act === 'load') {
        const ok = await loadSavedProjectById(pid);
        if (ok) {
          await renderProjectsModalList();
          if (projModal) projModal.classList.add('hidden');
          toast(pickEnJa('Loaded saved project', 'プロジェクトを読み込みました'));
        } else {
          toast(pickEnJa('Could not load saved project', 'プロジェクトを読み込めませんでした'));
        }
      } else if (act === 'rename') {
        const curCard = btn.closest('.project-card');
        const curName = curCard?.querySelector('.proj-title-text72')?.textContent?.trim() || '';
        const nextName = await studioPrompt(pickEnJa('Rename project:', 'プロジェクト名を変更:'), curName, pickEnJa('Rename Project', '名前変更'));
        if (nextName && nextName.trim()) {
          await renameSavedProject(pid, nextName.trim());
          await renderProjectsModalList();
          toast(pickEnJa('Renamed project', 'プロジェクト名を変更しました'));
        }
      } else if (act === 'dup') {
        const copy = await duplicateSavedProject(pid);
        if (copy) {
          const srcFolder = typeof getProjectFoldersMap === 'function' ? getProjectFoldersMap()[pid] : '';
          if (srcFolder && typeof setProjectFolder === 'function') setProjectFolder(copy.id, srcFolder);
          await renderProjectsModalList();
          toast(pickEnJa(`Duplicated as ${copy.name}`, `「${copy.name}」として複製しました`));
        }
      } else if (act === 'export-json') {
        const data = await idbGetKey(pid);
        const list = await listSavedProjects();
        const meta = list.find((p) => p.id === pid);
        if (!data) {
          toast(pickEnJa('Project data not found', 'プロジェクトデータが見つかりません'));
          return;
        }
        const slug = typeof sanitizeFilenameSlug === 'function'
          ? sanitizeFilenameSlug((meta && meta.name) || 'project', 'project', { lower: true })
          : 'project';
        downloadBlob(
          new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' }),
          `${slug}_studio_project.json`
        );
        toast(pickEnJa(`Exported ${meta ? meta.name : 'project'} as .JSON`, `「${meta ? meta.name : 'プロジェクト'}」を .JSON で保存しました`));
      } else if (act === 'tag') {
        const curTag = (typeof getProjectFoldersMap === 'function' ? getProjectFoldersMap()[pid] : '') || '';
        const existing = typeof getCustomProjectFolders72 === 'function' ? getCustomProjectFolders72() : [];
        const hint = existing.length ? ` (${pickEnJa('Existing', '既存')}: ${existing.join(', ')})` : '';
        const nextTag = await studioPrompt(
          pickEnJa(`Collection folder name${hint} — leave blank to clear:`, `コレクションフォルダ名${hint}（空欄で解除）:`),
          curTag,
          pickEnJa('Assign Folder', 'フォルダ分類')
        );
        if (nextTag !== null && typeof setProjectFolder === 'function') {
          setProjectFolder(pid, nextTag);
          await renderProjectsModalList();
          toast(nextTag.trim() ? pickEnJa(`Moved to folder "${nextTag.trim()}"`, `「${nextTag.trim()}」へ分類しました`) : pickEnJa('Cleared folder tag', 'フォルダ分類を解除しました'));
        }
      } else if (act === 'colourway') {
        const nextCw = await studioPrompt(
          'New colourway name (e.g. GID, Clear Glitter, 2nd Painted):',
          '2ND COLOURWAY',
          'Clone Colourway'
        );
        if (nextCw && nextCw.trim()) {
          const cwClean = nextCw.trim();
          const copy = await cloneColourwayProject(cwClean, pid).catch(() => null);
          if (!copy) return toast('Could not clone colourway. Check the project and browser storage.');
          await renderProjectsModalList();
          if (projModal) projModal.classList.add('hidden');
          toast(`Cloned release as "${cwClean}"`);
        }
      } else if (act === 'del') {
        if (!(await studioConfirm('Delete this saved project and its named versions from this browser?', 'Delete Project'))) return;
        await deleteSavedProject(pid);
        await renderProjectsModalList();
        toast('Deleted saved project');
      }
    });
  }

  // Existing callers toggle .hidden. Native dialogs supply focus containment,
  // return focus and top-layer ordering, even when a confirmation opens above.
  const folios = [...document.querySelectorAll('#modalsMount > dialog.folio-modal')];
  const isAnyModalOpen = () => folios.some(el => !el.classList.contains('hidden'));
  for (const modal of folios) {
    const dismiss = () => {
      const cancel = modal.querySelector('button[id^="btnClose"]');
      if (cancel) cancel.click();
      else modal.classList.add('hidden');
    };
    const syncDialog = () => {
      if (modal.classList.contains('hidden')) {
        if (modal.open) modal.close();
      } else if (!modal.open) {
        modal.showModal();
      }
    };
    new MutationObserver(syncDialog).observe(modal, {attributes:true, attributeFilter:['class']});
    modal.addEventListener('cancel', event => {
      event.preventDefault();
      dismiss();
    });
    modal.addEventListener('close', () => {
      if (!modal.open) modal.classList.add('hidden');
    });
    let onBackdrop = false;
    modal.addEventListener('pointerdown', event => { onBackdrop = event.target === modal; });
    modal.addEventListener('click', event => {
      if (onBackdrop && event.target === modal) dismiss();
      onBackdrop = false;
    });
    syncDialog();
  }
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
    creator: 'Open Creature Builder',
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
    // Let the browser dispatch Escape to only the uppermost dialog or popover.
    if (e.defaultPrevented || document.querySelector('dialog:modal') ||
        (e.key === 'Escape' && document.querySelector(':popover-open'))) return;
    if (e.key === 'Escape' && document.getElementById('quickTourOverlay') && !document.getElementById('quickTourOverlay').classList.contains('hidden')) {
      e.preventDefault();
      window._closeQuickTour?.();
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
        if (document.body.dataset.workspace === 'Production') {
          labEl('productionGuides')?.click();
          return;
        }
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
        sideToggleBtn.click();
      } else if (k === km.backdrop && (ui.mode === 'sticker' || ui.mode === 'kit')) {
        e.preventDefault();
        const cycle = ['transparent', 'white', 'black', 'holo', 'mat'];
        const cur = stickers[ui.activeIdx].backdrop || 'transparent';
        stickers[ui.activeIdx].backdrop = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
        commitHistoryNow();
        syncAllControls();
        renderStage();
      } else if (k === km.shuffle) {
        if (document.body.dataset.workspace === 'Production') return;
        e.preventDefault();
        document.getElementById('btnShuffleStyle')?.click();
      } else if (k === km.creator) {
        e.preventDefault();
        window.openCharacters84('builder');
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
      const target = buttons[next];
      target.focus({preventScroll:true});
      // Reveal the focused item in either nested rail without moving the page.
      for (const rail of [group, group.parentElement]) {
        if (rail.scrollWidth <= rail.clientWidth) continue;
        const item = target.getBoundingClientRect(), bounds = rail.getBoundingClientRect();
        if (item.left < bounds.left) rail.scrollLeft += item.left - bounds.left;
        else if (item.right > bounds.right) rail.scrollLeft += item.right - bounds.right;
      }
    });
  }
  labEl('studioKitView').onclick = openStudioKit;
  let beforePackaging = null;
  const packaging = mode => mode === 'header-card' || mode === 'ofuda';
  const inspector = document.getElementById('cardPanes').parentElement;
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      const nextMode = btn.dataset.mode;
      if (document.body.dataset.workspace === 'Create' && !['kit','sticker','sticker-back'].includes(nextMode)) {
        document.querySelector('#workspaceTabs [data-workspace=Studio]').click();
      }
      const workspace = document.body.dataset.workspace;
      if (workspace === 'Studio' && ['card-front','card-back','spread'].includes(nextMode)) {
        openBackingCardStudio(nextMode === 'card-back' ? 'back' : nextMode === 'spread' ? 'style' : 'front');
        return;
      }
      if (workspace === 'Studio' && event.isTrusted && packaging(nextMode)) {
        if (nextMode === 'header-card') openHeader42();
        else openOfudaStudio();
        return;
      }
      // Automatic switches (such as opening Details) are temporary.
      if (workspace === 'Create' && event.isTrusted && window._workspaceMemory92) {
        window._workspaceMemory92.createView = nextMode;
        window.saveWorkspaceMemory92();
      }
      if (packaging(nextMode) && !packaging(ui.mode)) {
        beforePackaging = {
          workspace, side: ui.sidebarPanel,
          cardTab: document.querySelector('.ctab-btn.border-oxblood'),
          sealTab: document.querySelector('.stab-btn.border-oxblood'),
          top: inspector.scrollTop,
          compactTop: document.getElementById('compactToolsBar')?.scrollTop || 0,
        };
      }
      const restore = workspace !== 'Studio' && nextMode === 'kit' && packaging(ui.mode) && beforePackaging;
      if (!packaging(nextMode)) beforePackaging = null;
      ui.mode = nextMode;
      ui.selectedProduct71 = '';
      if (nextMode === 'sticker' || (workspace === 'Studio' && ['kit','sticker-back'].includes(nextMode))) {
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
        const target = {'card-front':'front','card-back':'back','sticker-back':workspace === 'Studio' ? null : 'back',
          'spread':'front','header-card':'header','ofuda':'header'}[nextMode];
        if (target && (!packaging(nextMode) || workspace === 'Studio')) {
          const tab = document.querySelector('.ctab-btn[data-ctab="' + target + '"]');
          if (tab && !tab.classList.contains('border-oxblood')) {
            tab.click();
            inspector.scrollTop = 0;
          }
        }
      }
      applyFitZoom();
      flushPlateView();
      // The new view's padding is only available once the plate has been mounted.
      scheduleAutoCenter90(true);
      // Internal clicks switch the canvas without reopening an editor.
      if (event.isTrusted && nextMode === 'header-card') openHeader42();
      if (event.isTrusted && nextMode === 'ofuda') openOfudaStudio();
    });
  });
  document.getElementById('btnSideSticker').addEventListener('click', () => {
    if (document.body.dataset.workspace === 'Studio') return document.getElementById('btnModeKit').click();
    ui.sidebarPanel = 'sticker';
    ui.selectedProduct71 = 'sticker';
    syncModeUI();
    if (typeof syncSelectedProductHighlight71 === 'function') syncSelectedProductHighlight71(document.getElementById('previewMount'));
  });
  document.getElementById('btnSideCard').addEventListener('click', () => {
    if (document.body.dataset.workspace === 'Studio') return openBackingCardStudio();
    ui.sidebarPanel = 'card';
    ui.selectedProduct71 = 'card-front';
    syncModeUI();
    if (typeof syncSelectedProductHighlight71 === 'function') syncSelectedProductHighlight71(document.getElementById('previewMount'));
  });

  // Sidebar tab switchers (Card & Sticker) — synced with Studio banner, stage highlight & single-face card views
  document.querySelectorAll('.ctab-btn').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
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
      if (target === 'back') ui.selectedProduct71 = 'card-back';
      else if (target === 'front' || target === 'style') ui.selectedProduct71 = 'card-front';
      if (ev && ev.isTrusted) {
        if (target === 'back' && ui.mode === 'card-front') {
          ui.mode = 'card-back';
          syncModeUI();
          applyFitZoom();
          return;
        }
        if (target === 'front' && ui.mode === 'card-back') {
          ui.mode = 'card-front';
          syncModeUI();
          applyFitZoom();
          return;
        }
      }
      if (typeof window.syncStudioCategoryBanner88 === 'function') window.syncStudioCategoryBanner88();
      if (typeof syncSelectedProductHighlight71 === 'function') {
        syncSelectedProductHighlight71(document.getElementById('previewMount'));
      }
    });
  });

  document.querySelectorAll('.stab-btn').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      const target = btn.dataset.stab;
      // Keep programmatic legacy inspector access for shared bindings/quick edits.
      if (target === 'text' && document.body.dataset.workspace === 'Studio' && event.isTrusted && typeof window.openNameLettering === 'function') {
        window.openNameLettering();
        return;
      }
      document.querySelectorAll('.stab-btn').forEach((b) => {
        const on = b.dataset.stab === target;
        b.setAttribute("aria-pressed", String(on));
        b.className = on
          ? 'stab-btn py-2 border-b-2 border-oxblood text-oxblood bg-washi-sheet'
          : 'stab-btn py-2 border-b-2 border-transparent text-sumi-muted hover:text-sumi';
      });
      document
        .querySelectorAll('.stab-pane')
        .forEach((p) => p.classList.toggle('hidden', p.id !== `stab-${target}`));
      inspector.scrollTop = 0;
      syncStudioChoices();
      ui.selectedProduct71 = 'sticker';
      if (typeof window.syncStudioCategoryBanner88 === 'function') window.syncStudioCategoryBanner88();
      if (typeof syncSelectedProductHighlight71 === 'function') {
        syncSelectedProductHighlight71(document.getElementById('previewMount'));
      }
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
    const cwClean = nextCw.trim();
    const baseName = (card.brandLeft || stickers[0]?.titleText || 'Release').trim();
    const rec = await cloneColourwayProject(cwClean).catch(() => null);
    if (!rec) return toast('Could not clone colourway. Check the project and browser storage.');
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
  // Fixed wire defaults for v1 links. Legacy partial links only change explicit fields.
  const linkDefaultsV1 = {
    centerFillMode: 'none', centerFillCol: '#111114', centerFillOp: 85,
    centerFillPattern: 'rays', centerFillScale: 100, centerFillInvert: false,
    centerFillFoilMode: 'block', cornerInlay: false, dieCutCorners: false,
    titleJitter: false, inkBleed: false, showPlate: false, tategakiSide: 'none',
  };
  window.buildStyleShareUrl = () => {
    const s = stickers[ui.activeIdx] || stickers[0];
    const pack = { _v: 1 };
    for (const key of STYLE_SHARE_SCHEMA_KEYS) {
      if (s && s[key] !== undefined && s[key] !== linkDefaultsV1[key]) pack[key] = s[key];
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
      if (!pack || typeof pack !== 'object' || Array.isArray(pack)) return false;
      const s = stickers[ui.activeIdx] || stickers[0];
      if (!s) return false;
      if (pack.titleFillMode !== undefined && pack.titleFill === undefined) pack.titleFill = pack.titleFillMode;
      const defaults = makeSticker({});
      const patch = {};
      if (!STYLE_SHARE_SCHEMA_KEYS.some(key => Object.hasOwn(pack, key))) return false;
      const values = pack._v === 1 ? { ...linkDefaultsV1, ...pack } : pack;
      for (const key of STYLE_SHARE_SCHEMA_KEYS) {
        if (!Object.hasOwn(values, key)) continue;
        const value = values[key];
        if (key === 'foilLift38') {
          if (value !== null && (!Number.isFinite(value) || value < 0 || value > 100)) return false;
        } else if (typeof value !== typeof defaults[key]) return false;
        if (typeof value === 'number' && !Number.isFinite(value)) return false;
        if (typeof value === 'string' && (value.length > 256 || /[<>]/.test(value))) return false;
        if (value !== s[key]) patch[key] = value;
      }
      clearStyleUrlHash();
      if (!Object.keys(patch).length) return false;
      Object.assign(s, patch);
      // Opening a link alone must not overwrite a saved project.
      commitHistoryNow({ autosave: false });
      syncAllControls();
      renderStage();
      loadActiveFonts().then(renderStage);
      toast('Loaded shared style from link');
      return true;
    } catch {
      return false;
    }
  };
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
      `Haku Press Studio v43.30`,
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
      openStudioKit();
    } else if (target === 'header') {
      openHeader42();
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
      body: 'Start in Create. Open Design Lab for the Seal editor, artwork, lettering and packaging. Done returns to Create.',
    },
    {
      sel: '#headerViewModes',
      title: '2. Live Proof Views · 試刷ビュー',
      body: 'Inspect Full Kit, 48×48 Seal, Japanese Ura-Seal Back, Card Front/Back, Bag Header, or Ofuda Strip with real millimeter rulers. Press F for Fit or 0 for 1:1 physical size.',
    },
    {
      sel: '#studioSidebar',
      title: '3. Creature Builder & Inspector · 編集パネル',
      body: 'Upload or paste (Ctrl+V) artwork, open Browse creatures and choose Builder for bodies & props, switch plates, and dial in borders, foils, and Japanese typography.',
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
    const production = document.body.dataset.workspace === 'Production';
    const stPx = (getStickerMm() + (production && ui.stickerBleed ? 4 : 0)) * pxPerMm;
    const cardPx = 69 * pxPerMm;
    const hcPx = (!ui.headerFolded && ui.packBleed ? 106 : 100) * pxPerMm;
    const od = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
    const ofBasePx = Math.round(165 * (od.w / 30));
    const ofPx = (ui.packBleed ? od.w + 6 : od.w) * pxPerMm;
    let pct = 68;
    if ((ui.mode === 'sticker' || ui.mode === 'sticker-back') && !ui.stickerGrid && !ui.stickerCompare)
      pct = Math.round((stPx / 440) * 100);
    else if (ui.mode === 'kit') pct = Math.round((pxPerMm / (production ? productionKitMetrics().unit : 440/getStickerMm())) * 100);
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
    // One resize can notify both the window and the desk. Queue one refit
    // so a second SVG replacement cannot detach the current pointer target.
    new ResizeObserver(queueDeskResize).observe(stageScrollEl);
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

    // Cancel a one-finger edit before a two-finger gesture takes over.
    // Do not restart a drag when the second finger lifts.
    const deskTouches = new Map();
    let pinchState = null;
    let pinchRaf = 0;
    function finishDeskTouch(event) {
      if (!event.isTrusted || !deskTouches.delete(event.pointerId)) return;
      if (deskTouches.size < 2) pinchState = null;
    }
    window.addEventListener('pointerup', finishDeskTouch, true);
    window.addEventListener('pointercancel', finishDeskTouch, true);
    window.addEventListener('blur', () => {
      deskTouches.clear();
      pinchState = null;
      cancelAnimationFrame(pinchRaf);
      pinchRaf = 0;
    });
    function touchPair() {
      const [a, b] = deskTouches.values();
      return {
        x: (a.clientX + b.clientX) / 2,
        y: (a.clientY + b.clientY) / 2,
        distance: Math.max(14, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))
      };
    }
    stageScrollEl.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch') return;
      if (deskTouches.size >= 2) {
        event.stopImmediatePropagation();
        return;
      }
      deskTouches.set(event.pointerId, event);
      if (deskTouches.size < 2) return;
      event.stopImmediatePropagation();
      const first = deskTouches.values().next().value;
      const id = first.pointerId, target = first.target;
      const box = target.closest('[data-drag-sticker]');
      const receiver = box?.hasPointerCapture(id) ? box : target;
      const cancel = new PointerEvent('pointercancel', {
        bubbles: true, pointerId: id, pointerType: 'touch', isPrimary: true
      });
      (receiver.isConnected ? receiver : window).dispatchEvent(cancel);
      // The SVG may be replaced on each zoom frame. Capture on the stable desk.
      for (const pointer of deskTouches.keys()) {
        if (event.isTrusted) stageScrollEl.setPointerCapture(pointer);
      }
      const pair = touchPair();
      pinchState = { distance: pair.distance, zoom: ui.zoom, anchor: deskAnchor130(pair.x, pair.y) };
    }, true);
    window.addEventListener('pointermove', event => {
      if (!deskTouches.has(event.pointerId)) return;
      const first = deskTouches.get(event.pointerId);
      deskTouches.set(event.pointerId, {pointerId: event.pointerId, target: first.target,
        clientX: event.clientX, clientY: event.clientY});
      if (!pinchState) return;
      event.stopPropagation();
      const pair = touchPair();
      const anchor = pinchState.anchor;
      const zoom = Math.max(20, Math.min(stageZoomLimit(), Math.round(pinchState.zoom * pair.distance / pinchState.distance)));
      cancelAnimationFrame(pinchRaf);
      pinchRaf = requestAnimationFrame(() => {
        pinchRaf = 0;
        if (anchor.mode !== ui.mode) return;
        if (zoom !== ui.zoom) updateZoom(zoom, false, {x:pair.x, y:pair.y, anchor});
        else {
          ui.autoFit = false;
          syncFitButtonUI();
          placeAnchor130(anchor, pair.x, pair.y);
        }
      });
    }, true);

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

  let resizeRaf = null, deskSize = '';
  function queueDeskResize() {
    if (resizeRaf || !stageScrollEl) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = null;
      const size = [stageScrollEl.clientWidth, stageScrollEl.clientHeight, innerWidth].join('/');
      if (size === deskSize) return;
      deskSize = size;
      if (ui.autoFit) applyFitZoom();
      else syncStageRulerScale(ui.zoom / 100);
    });
  }
  window.addEventListener('resize', queueDeskResize);
  if (stageScrollEl) new ResizeObserver(queueDeskResize).observe(stageScrollEl);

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

  if (EMBEDDED_STATE) {
    applyStyleFromUrlHash();
  } else {
    loadPersistedStudioState().then((saved) => {
      const restored = applySavedState(saved);
      if (restored) {
        lastHistorySnapshot = captureStudioSnapshot();
        syncHistoryButtons();
        syncAllControls();
        loadActiveFonts().then(() => (ui.autoFit ? applyFitZoom() : renderStage()));
      }
      if (!applyStyleFromUrlHash() && restored) toast('Restored your saved studio session!');
    });
  }
}

window.addEventListener('load', init);
