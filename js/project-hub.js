'use strict';

// Project dashboard: autosave indicator, branding profiles, portable styles & hanko generator
function installProjectHub() {
  initAutosaveBadge();
  initProjectsDashboard();
}

function initAutosaveBadge() {
  const statusWrap = document.querySelector('#stageStatusRail .stage-status-group');
  if (!statusWrap || labEl('btnAutosaveStatus')) return;

  const badge = document.createElement('button');
  badge.type = 'button';
  badge.id = 'btnAutosaveStatus';
  badge.className = 'autosave-status-pill';
  badge.title = 'Autosave status — click to open Version History & Snapshots';
  badge.textContent = '● Saved';
  badge.onclick = () => {
    const histBtn = document.querySelector('#pressLab nav button[data-panel="History"]');
    if (histBtn) histBtn.click();
    else labEl('explore')?.click();
  };
  statusWrap.append(badge);

  let lastAutosaveState77 = '';
  let saveFlashTimer77 = null;
  window._setAutosaveBadge = (state) => {
    if (!badge) return;
    const wasSaving = lastAutosaveState77 === 'saving';
    lastAutosaveState77 = state;
    badge.classList.remove('is-autosaving', 'is-autosave-error', 'is-save-flash77');
    if (state === 'saving') {
      badge.classList.add('is-autosaving');
      badge.textContent = '◌ Saving…';
    } else if (state === 'error') {
      badge.classList.add('is-autosave-error');
      badge.textContent = '⚠ Save failed';
    } else {
      const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      badge.textContent = '● Saved ' + t;
      if (wasSaving) {
        void badge.offsetWidth;
        badge.classList.add('is-save-flash77');
        clearTimeout(saveFlashTimer77);
        saveFlashTimer77 = setTimeout(() => badge.classList.remove('is-save-flash77'), 320);
      }
    }
  };
}

function initProjectsDashboard() {
  const tabsWrap = labEl('projectModalTabs');
  if (!tabsWrap || tabsWrap.dataset.dashboardWired) return;
  tabsWrap.dataset.dashboardWired = '1';

  const panes = {
    projects: labEl('projectPaneList'),
    brands: labEl('projectPaneBrands'),
    portable: labEl('projectPanePortable'),
    wall: labEl('projectPaneWall'),
  };

  function showTab(name) {
    tabsWrap.querySelectorAll('button[data-ptab]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.ptab === name));
    });
    Object.entries(panes).forEach(([k, el]) => {
      if (!el) return;
      el.classList.toggle('hidden', k !== name);
      if (k === name) el.classList.add('flex');
    });
    if (name === 'brands') renderBrandProfiles();
    if (name === 'portable') renderPortableStyles();
    if (name === 'wall') renderCollectionWall();
  }

  tabsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-ptab]');
    if (btn) showTab(btn.dataset.ptab);
  });

  const list = labEl('projectsList');
  const gallery = labEl('btnProjectsGalleryView'), rows = labEl('btnProjectsListView'), order = labEl('selProjectSort');
  function view(compact) {
    list.classList.toggle('btnProjectsListView',compact);
    gallery.setAttribute('aria-pressed',String(!compact));
    rows.setAttribute('aria-pressed',String(compact));
  }
  view(readStudioPref('projectLibraryListMode',false));
  for (const btn of [gallery,rows]) btn.onclick = () => {
    view(btn===rows);
    writeStudioPref('projectLibraryListMode',btn===rows);
  };
  order.value = readStudioPref('projectLibraryOrder','date');
  order.onchange = () => {
    writeStudioPref('projectLibraryOrder',order.value);
    renderProjectsModalList();
  };

  window._activeProjectScope72 = readStudioPref('projectLibraryScope72', 'all');
  const scopeBtns = [labEl('btnProjScopeAll72'), labEl('btnProjScopeFav72'), labEl('btnProjScopeRecent72')].filter(Boolean);
  const syncScopeBtns72 = () => {
    const cur = window._activeProjectScope72 || 'all';
    for (const b of scopeBtns) b.setAttribute('aria-pressed', String(b.dataset.pscope === cur));
  };
  syncScopeBtns72();
  for (const b of scopeBtns) {
    b.onclick = () => {
      window._activeProjectScope72 = b.dataset.pscope || 'all';
      writeStudioPref('projectLibraryScope72', window._activeProjectScope72);
      syncScopeBtns72();
      renderProjectsModalList();
    };
  }

  const dlJsonBtn = labEl('btnProjDownloadJson72');
  if (dlJsonBtn) {
    dlJsonBtn.onclick = () => {
      const mainSave = labEl('btnSaveJson');
      if (mainSave) mainSave.click();
    };
  }
  const impJsonBtn = labEl('btnProjImportJson72');
  if (impJsonBtn) {
    impJsonBtn.onclick = () => {
      const inp = labEl('inpLoadJson');
      if (inp) {
        labEl('projectsModal')?.classList.add('hidden');
        inp.click();
      }
    };
  }

  window.localizeProjectLibrary = () => {
    const heading = labEl('projectArchiveTitle');
    heading.textContent = labEl('btnProjects').textContent;
    heading.parentElement.nextElementSibling.textContent = pickLocaleLabel([
      'Projects are saved in this browser. Download a JSON copy to keep a backup.',
      'このブラウザに保存します。バックアップはJSON形式で保存できます。',
      '專案儲存在此瀏覽器。下載 JSON 副本以備份。','项目保存在此浏览器中。下载 JSON 副本进行备份。',
      '프로젝트는 이 브라우저에 저장됩니다. JSON 사본을 내려받아 백업하세요.',
      'บันทึกโปรเจกต์ในเบราว์เซอร์นี้ ดาวน์โหลดไฟล์ JSON เพื่อสำรองข้อมูล'
    ]);
    gallery.textContent = pickLocaleLabel(['Gallery','図鑑表示','圖庫','图库','갤러리','แกลเลอรี']);
    rows.textContent = pickLocaleLabel(['List','一覧表示','清單','列表','목록','รายการ']);
    if (order.options[0]) order.options[0].textContent = pickLocaleLabel(['Recently edited','更新順','最近編輯','最近编辑','최근 편집','แก้ไขล่าสุด']);
    if (order.options[1]) order.options[1].textContent = pickLocaleLabel(['Name A–Z','名前順 (A–Z)','名稱 A–Z','名称 A–Z','이름순 A–Z','ชื่อ A–Z']);
    if (order.options[2]) order.options[2].textContent = pickLocaleLabel(['Most seals','枚数順','貼紙數量','贴纸数量','스티커 수','จำนวนสติกเกอร์']);
    if (order.options[3]) order.options[3].textContent = pickLocaleLabel(['Name Z–A','名前逆順 (Z–A)','名稱 Z–A','名称 Z–A','이름순 Z–A','ชื่อ Z–A']);
    if (order.options[4]) order.options[4].textContent = pickLocaleLabel(['Oldest first','古い順','最舊優先','最早优先','오래된 순','เก่าสุดก่อน']);
    const bAll = labEl('btnProjScopeAll72'), bFav = labEl('btnProjScopeFav72'), bRec = labEl('btnProjScopeRecent72');
    if (bAll) bAll.textContent = pickEnJa('All', 'すべて');
    if (bFav) bFav.textContent = pickEnJa('★ Favourites', '★ お気に入り');
    if (bRec) bRec.textContent = pickEnJa('Recent', '最近の編集');
    const bSave = labEl('btnSaveProjectAs');
    if (bSave) bSave.textContent = pickEnJa('Save to Browser', 'ブラウザに保存');
    const bBlank = labEl('btnCreateBlankProject');
    if (bBlank) bBlank.textContent = pickEnJa('+ New Blank', '+ 新規作成');
    const brBadge = labEl('lblBrowserStoreBadge72');
    if (brBadge) brBadge.textContent = pickEnJa('Browser Archive', 'ブラウザ保存');
    const brNote = labEl('lblBrowserStoreNote72');
    if (brNote) brNote.textContent = pickEnJa(
      'Saved locally in this browser (IndexedDB). Instant switching, stays on this device.',
      'このブラウザ内（IndexedDB）に保存。瞬時に切替可能（この端末のみ）。'
    );
    const jsBadge = labEl('lblJsonStoreBadge72');
    if (jsBadge) jsBadge.textContent = pickEnJa('JSON File Backup', 'JSONファイル');
    const jsNote = labEl('lblJsonStoreNote72');
    if (jsNote) jsNote.textContent = pickEnJa(
      'Standalone .json files on your disk for permanent backups or moving between computers.',
      '端末へ書き出す独立 .json ファイル。長期バックアップや別PCへの移行に最適。'
    );
    if (dlJsonBtn) dlJsonBtn.textContent = pickEnJa('Download .JSON', '.JSON 保存');
    if (impJsonBtn) impJsonBtn.textContent = pickEnJa('Open .JSON…', '.JSON を開く…');
    const fInp = labEl('inpProjectFilter');
    if (fInp) fInp.placeholder = pickEnJa('Search catalogue…', '目録を検索…');
    const stLbl = labEl('lblStarterTemplates72');
    if (stLbl) stLbl.textContent = pickEnJa('Starter templates', 'ひな形から開始');
  };
  window.localizeProjectLibrary();
  const tplBar = labEl('projectTemplatesBar');
  if (tplBar) {
    tplBar.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-ptpl]');
      if (!btn) return;
      if (
        !(await studioConfirm(
          'Start a new project from this template? Save your current draft first if you want to keep it separately.',
          'Starter Template'
        ))
      )
        return;
      await startProjectFromTemplate(btn.dataset.ptpl);
      await renderProjectsModalList();
      labEl('projectsModal')?.classList.add('hidden');
    });
  }

  const filterInp = labEl('inpProjectFilter');
  if (filterInp) {
    filterInp.addEventListener('input', () => renderProjectsModalList());
  }

  const snapBtn = labEl('btnOpenProjectSnapshots');
  if (snapBtn) {
    snapBtn.onclick = () => {
      labEl('projectsModal')?.classList.add('hidden');
      const histBtn = document.querySelector('#pressLab nav button[data-panel="History"]');
      if (histBtn) histBtn.click();
      else labEl('explore')?.click();
    };
  }
}

function captureBrandProfile(profileName) {
  const logoUrl = card.logoLeftAssetId ? getArtAsset(card.logoLeftAssetId) : null;
  const rakUrl = card.rakkanCustomAssetId ? getArtAsset(card.rakkanCustomAssetId) : null;
  return {
    id: 'bp_' + Date.now().toString(36),
    name: String(profileName || card.brandLeft || 'My Studio').trim().slice(0, 48),
    brandLeft: card.brandLeft || '',
    backTitle: card.backTitle || '',
    headerMode: card.headerMode || 'brand',
    qrUrl: card.qrUrl || '',
    showQr: !!card.showQr,
    qrStyle: card.qrStyle || 'classic',
    qrCenterIcon: card.qrCenterIcon || 'kaiju',
    hcMaterial: card.hcMaterial || '',
    showRakkan: !!card.showRakkan,
    rakkanText: card.rakkanText || '箔',
    logoDataUrl: logoUrl && logoUrl.length < 220000 ? logoUrl : null,
    rakkanDataUrl: rakUrl && rakUrl.length < 180000 ? rakUrl : null,
    savedAt: Date.now(),
  };
}

function applyBrandProfile(prof, syncPlates) {
  if (!prof) return;
  card.brandLeft = prof.brandLeft || card.brandLeft;
  card.backTitle = prof.backTitle || prof.brandLeft || card.backTitle;
  card.headerMode = prof.headerMode || 'brand';
  card.qrUrl = prof.qrUrl || '';
  card.showQr = !!prof.showQr;
  card.qrStyle = prof.qrStyle || 'classic';
  card.qrCenterIcon = prof.qrCenterIcon || 'kaiju';
  if (prof.hcMaterial) card.hcMaterial = prof.hcMaterial;
  card.showRakkan = !!prof.showRakkan;
  if (prof.rakkanText) card.rakkanText = prof.rakkanText;
  if (prof.logoDataUrl) card.logoLeftAssetId = registerArtAsset(prof.logoDataUrl);
  if (prof.rakkanDataUrl) card.rakkanCustomAssetId = registerArtAsset(prof.rakkanDataUrl);
  if (Array.isArray(card.credits) && card.credits[0] && !card.credits[0].linkedTitle20) {
    card.credits[0].value = card.brandLeft;
  }
  if (syncPlates) {
    for (const st of activeBrandPlates()) st.plateText = card.brandLeft;
  }
  syncAllControls();
  renderStage();
  commitHistoryNow();
  toast('Applied branding profile: ' + prof.name);
}

function renderBrandProfiles() {
  const host = labEl('projectPaneBrands');
  if (!host) return;
  const list = readStudioPref('brandProfiles', []);
  host.innerHTML =
    '<div class="p-2.5 rounded-[2px] border border-brass-rule bg-washi-sheet space-y-2">' +
    '<div class="font-semibold text-sumi">Save Current Studio Branding</div>' +
    '<p class="text-[10.5px] text-sumi-muted">Stores brand name, logo, QR link, material line, and custom hanko stamp so you can reuse them across future toy lines.</p>' +
    '<div class="flex gap-1.5">' +
    '<input id="inpBrandProfileName" type="text" maxlength="40" placeholder="Profile name (e.g. Haku Press)" value="' +
    escXml(card.brandLeft || '') +
    '" class="flex-1 bg-washi-ground border border-brass-rule rounded-[2px] px-2 py-1 text-xs text-sumi" />' +
    '<button id="btnSaveBrandProfile" type="button" class="ink-btn-oxblood px-3 py-1 text-[11px] font-semibold shrink-0">Save Profile</button>' +
    '</div></div>' +
    '<div id="brandProfilesList" class="space-y-2"></div>';

  labEl('btnSaveBrandProfile').onclick = () => {
    const name = (labEl('inpBrandProfileName')?.value || '').trim() || card.brandLeft || 'Studio Profile';
    const next = [captureBrandProfile(name), ...readStudioPref('brandProfiles', [])].slice(0, 20);
    if (writeStudioPref('brandProfiles', next)) {
      toast('Saved branding profile: ' + name);
      renderBrandProfiles();
    }
  };

  const listEl = labEl('brandProfilesList');
  if (!list.length) {
    listEl.innerHTML =
      '<div class="p-4 text-center text-sumi-muted border border-dashed border-brass-rule rounded-[2px]">No branding profiles saved yet.</div>';
    return;
  }
  for (const prof of list) {
    const row = document.createElement('div');
    row.className = 'p-2.5 rounded-[2px] border border-brass-rule bg-washi-sheet flex items-center justify-between gap-2';
    const meta = document.createElement('div');
    meta.className = 'min-w-0 flex-1';
    meta.innerHTML =
      '<div class="font-semibold text-sumi truncate">' +
      escXml(prof.name) +
      '</div><div class="font-mono text-[9.5px] text-sumi-muted truncate">' +
      escXml(prof.brandLeft || '—') +
      (prof.qrUrl ? ' · ' + escXml(prof.qrUrl) : '') +
      (prof.rakkanDataUrl ? ' · Hanko' : '') +
      (prof.logoDataUrl ? ' · Logo' : '') +
      '</div>';
    const acts = document.createElement('div');
    acts.className = 'flex items-center gap-1 shrink-0';
    const applyBtn = makeLabButton('Apply', () => applyBrandProfile(prof, true));
    applyBtn.className = 'ink-btn-sumi px-2 py-1 text-[10px] font-semibold';
    const delBtn = makeLabButton('Del', () => {
      writeStudioPref(
        'brandProfiles',
        readStudioPref('brandProfiles', []).filter((x) => x.id !== prof.id)
      );
      renderBrandProfiles();
    });
    delBtn.className = 'ink-btn btn-danger px-2 py-1 text-[10px]';
    acts.append(applyBtn, delBtn);
    row.append(meta, acts);
    listEl.append(row);
  }
}

function renderPortableStyles() {
  const host = labEl('projectPanePortable');
  if (!host) return;
  const favs = readStudioPref('saved', []);
  const brands = readStudioPref('brandProfiles', []);
  const feat = readStudioPref('featuredLooks', [11, 0, 5]);

  host.innerHTML =
    '<div class="p-3 rounded-[2px] border border-brass-rule bg-washi-sheet space-y-2">' +
    '<div class="font-semibold text-sumi">Portable Favourites &amp; Studio Pack</div>' +
    '<p class="text-[10.5px] text-sumi-muted">Export your favourite styles (' +
    favs.length +
    '), branding profiles (' +
    brands.length +
    '), and pinned collections as one portable JSON file to move between browsers or share with collaborators.</p>' +
    '<div class="flex flex-wrap gap-2 pt-1">' +
    '<button id="btnExportPortablePack" type="button" class="ink-btn-oxblood px-3 py-1.5 text-[11px] font-semibold">Export Styles &amp; Profiles (.JSON)</button>' +
    '<label class="ink-btn px-3 py-1.5 text-[11px] font-semibold cursor-pointer">Import Pack (.JSON)<input id="inpImportPortablePack" type="file" accept=".json,application/json" class="hidden" /></label>' +
    '</div></div>' +
    '<div class="p-3 rounded-[2px] border border-brass-rule bg-washi-sheet space-y-1.5">' +
    '<div class="font-semibold text-sumi">Custom Personal Hanko Stamp</div>' +
    '<p class="text-[10.5px] text-sumi-muted">Design a vermilion Japanese hanko seal with your studio kanji or initials and apply it to your backing cards or sticker crest.</p>' +
    '<button id="btnOpenHankoFromProj" type="button" class="ink-btn-sumi px-3 py-1.5 text-[11px] font-semibold">Open Hanko Generator →</button>' +
    '</div>';

  labEl('btnExportPortablePack').onclick = () => {
    const pack = {
      format: 'haku-press-portable-v1',
      exportedAt: new Date().toISOString(),
      savedStyles: readStudioPref('saved', []),
      brandProfiles: readStudioPref('brandProfiles', []),
      featuredLooks: feat,
      pinnedTools: readStudioPref('pinnedTools', []),
    };
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    downloadBlob(blob, 'HakuPress_Styles_And_Profiles.json');
    toast('Exported portable styles & profiles');
  };

  labEl('inpImportPortablePack').onchange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (Array.isArray(data.savedStyles)) {
        const merged = [...data.savedStyles, ...readStudioPref('saved', [])].slice(0, 60);
        writeStudioPref('saved', merged);
      }
      if (Array.isArray(data.brandProfiles)) {
        const merged = [...data.brandProfiles, ...readStudioPref('brandProfiles', [])].slice(0, 20);
        writeStudioPref('brandProfiles', merged);
      }
      if (Array.isArray(data.featuredLooks) && data.featuredLooks.length === 3) {
        writeStudioPref('featuredLooks', data.featuredLooks);
      }
      toast('Imported portable styles & profiles');
      renderPortableStyles();
    } catch (err) {
      toast('Could not read portable JSON file');
    } finally {
      e.target.value = '';
    }
  };

  labEl('btnOpenHankoFromProj').onclick = () => {
    labEl('projectsModal')?.classList.add('hidden');
    const hBtn = document.querySelector('#pressLab nav button[data-panel="Hanko"]');
    if (hBtn) hBtn.click();
    else labEl('explore')?.click();
  };
}

// Custom personal Japanese Hanko stamp generator (Design Lab → Hanko)
function buildPersonalHankoSvg(opts) {
  const chars = Array.from((opts.text || '箔印').trim() || '箔').slice(0, 4);
  const ink = opts.ink || '#b82025';
  const inverted = opts.mode === 'hakubun';
  const shape = opts.shape || 'square';
  const strokeW = Math.max(4, Math.min(22, Number(opts.borderW) || 10));
  const rough = !!opts.rough;
  const fg = inverted ? '#faf6ee' : ink;
  const bg = inverted ? ink : 'none';
  const filterId = 'hankoStoneFilter';
  const filterDef = rough
    ? `<filter id="${filterId}"><feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" xChannelSelector="R" yChannelSelector="G"/></filter>`
    : '';

  let frameEl = '';
  if (shape === 'circle') {
    frameEl = `<circle cx="100" cy="100" r="88" fill="${bg}" stroke="${ink}" stroke-width="${strokeW}"/>`;
  } else if (shape === 'oval') {
    frameEl = `<ellipse cx="100" cy="100" rx="64" ry="90" fill="${bg}" stroke="${ink}" stroke-width="${strokeW}"/>`;
  } else if (shape === 'rounded') {
    frameEl = `<rect x="14" y="14" width="172" height="172" rx="28" fill="${bg}" stroke="${ink}" stroke-width="${strokeW}"/>`;
  } else if (shape === 'gourd') {
    frameEl = `<path d="M100 12 C136 12 152 38 144 68 C140 82 146 92 156 106 C172 128 164 188 100 188 C36 188 28 128 44 106 C54 92 60 82 56 68 C48 38 64 12 100 12 Z" fill="${bg}" stroke="${ink}" stroke-width="${strokeW}"/>`;
  } else {
    frameEl = `<rect x="14" y="14" width="172" height="172" rx="5" fill="${bg}" stroke="${ink}" stroke-width="${strokeW}"/>`;
  }

  let glyphs = '';
  const font = "'Yuji Boku', 'Noto Serif JP', serif";
  if (chars.length === 1) {
    glyphs = `<text x="100" y="106" text-anchor="middle" dominant-baseline="central" font-family="${font}" font-size="112" font-weight="700" fill="${fg}">${escXml(chars[0])}</text>`;
  } else if (chars.length === 2) {
    glyphs =
      `<text x="100" y="66" text-anchor="middle" dominant-baseline="central" font-family="${font}" font-size="70" font-weight="700" fill="${fg}">${escXml(chars[0])}</text>` +
      `<text x="100" y="138" text-anchor="middle" dominant-baseline="central" font-family="${font}" font-size="70" font-weight="700" fill="${fg}">${escXml(chars[1])}</text>`;
  } else if (chars.length === 3) {
    glyphs =
      `<text x="134" y="66" text-anchor="middle" dominant-baseline="central" font-family="${font}" font-size="56" font-weight="700" fill="${fg}">${escXml(chars[0])}</text>` +
      `<text x="134" y="136" text-anchor="middle" dominant-baseline="central" font-family="${font}" font-size="56" font-weight="700" fill="${fg}">${escXml(chars[1])}</text>` +
      `<text x="68" y="102" text-anchor="middle" dominant-baseline="central" font-family="${font}" font-size="64" font-weight="700" fill="${fg}">${escXml(chars[2])}</text>`;
  } else {
    const pos = [
      [134, 66],
      [134, 136],
      [66, 66],
      [66, 136],
    ];
    glyphs = chars
      .map(
        (ch, i) =>
          `<text x="${pos[i][0]}" y="${pos[i][1]}" text-anchor="middle" dominant-baseline="central" font-family="${font}" font-size="58" font-weight="700" fill="${fg}">${escXml(ch)}</text>`
      )
      .join('');
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400"><defs>${filterDef}</defs><g${rough ? ` filter="url(#${filterId})"` : ''}>${frameEl}${glyphs}</g></svg>`;
}

function renderHankoGenerator(area) {
  const saved = readStudioPref('hankoOpts', {
    text: (card.rakkanText || '箔印').slice(0, 4),
    shape: 'square',
    mode: 'shubun',
    ink: '#b82025',
    borderW: 10,
    rough: true,
  });

  area.innerHTML =
    '<div class="hanko-lab-grid">' +
    '<div class="hanko-lab-stage"><div id="hankoLivePreview" class="hanko-preview-box"></div>' +
    '<div class="labTools">' +
    '<button id="btnHankoApplyCard" class="primary">Apply to Card Rakkan</button>' +
    '<button id="btnHankoApplyCrest">Apply as Sticker Crest</button>' +
    '<button id="btnHankoDownloadSvg">Download SVG</button>' +
    '</div></div>' +
    '<div class="hanko-lab-form">' +
    '<h3>Personal Hanko Generator</h3>' +
    '<p>Carve a 1–4 character Japanese studio seal in traditional Shu-bun (red ink) or Haku-bun (carved white) style.</p>' +
    '<label>Seal text (1–4 chars) <input id="inpHankoText" maxlength="4" value="' +
    escXml(saved.text) +
    '"></label>' +
    '<label>Shape <select id="selHankoShape">' +
    '<option value="square">Square (Kaku-in)</option>' +
    '<option value="rounded">Rounded Square</option>' +
    '<option value="circle">Circle (Maru-in)</option>' +
    '<option value="oval">Oval (Koban)</option>' +
    '<option value="gourd">Gourd (Hyōtan)</option>' +
    '</select></label>' +
    '<label>Carving style <select id="selHankoMode">' +
    '<option value="shubun">Shu-bun (Red ink on clear)</option>' +
    '<option value="hakubun">Haku-bun (White text on solid seal)</option>' +
    '</select></label>' +
    '<label>Seal ink <input id="inpHankoInk" type="color" value="' +
    escXml(saved.ink) +
    '"></label>' +
    '<label>Border weight <input id="rngHankoBorder" type="range" min="4" max="20" value="' +
    Number(saved.borderW || 10) +
    '"></label>' +
    '<label class="hanko-check-row"><input id="chkHankoRough" type="checkbox"' +
    (saved.rough ? ' checked' : '') +
    '> Hand-carved stone edge texture</label>' +
    '</div></div>';

  labEl('selHankoShape').value = saved.shape || 'square';
  labEl('selHankoMode').value = saved.mode || 'shubun';

  function currentOpts() {
    return {
      text: labEl('inpHankoText').value,
      shape: labEl('selHankoShape').value,
      mode: labEl('selHankoMode').value,
      ink: labEl('inpHankoInk').value,
      borderW: Number(labEl('rngHankoBorder').value),
      rough: labEl('chkHankoRough').checked,
    };
  }

  for (const [id, key] of [['selHankoShape','shape'], ['selHankoMode','mode']]) {
    mountLabSamples(labEl(id), opt => {
      const img = new Image();
      img.alt = '';
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
        buildPersonalHankoSvg({...currentOpts(), [key]:opt.value}));
      return img;
    });
  }

  function redraw() {
    const opts = currentOpts();
    writeStudioPref('hankoOpts', opts);
    labEl('hankoLivePreview').innerHTML = buildPersonalHankoSvg(opts);
  }

  ['inpHankoText', 'selHankoShape', 'selHankoMode', 'inpHankoInk', 'rngHankoBorder', 'chkHankoRough'].forEach((id) => {
    const el = labEl(id);
    el.oninput = el.onchange = redraw;
  });

  labEl('btnHankoApplyCard').onclick = () => {
    const opts = currentOpts();
    const svg = buildPersonalHankoSvg(opts);
    const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    card.showRakkan = true;
    card.rakkanText = opts.text || '箔';
    card.rakkanCustomAssetId = registerArtAsset(dataUrl);
    labSave('Applied custom Hanko to card back');
  };

  labEl('btnHankoApplyCrest').onclick = () => {
    const opts = currentOpts();
    const svg = buildPersonalHankoSvg(opts);
    const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    const s = stickers[ui.activeIdx];
    s.crestMode = 'custom';
    s.crestCustomAssetId = registerArtAsset(dataUrl);
    labSave('Applied custom Hanko as sticker crest');
  };

  labEl('btnHankoDownloadSvg').onclick = () => {
    const opts = currentOpts();
    const svg = buildPersonalHankoSvg(opts);
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), 'Haku_Hanko_Seal.svg');
  };

  redraw();
}


// Load only visible project covers. Never insert a saved SVG into the editor DOM.
async function renderProjectCover(host,step) {
  const output = host.querySelector('output');
  const buttons = host.querySelectorAll('.project-proof-nav button[data-step]');
  buttons.forEach(b=>b.disabled=true);
  try {
    const data = await idbGetKey(host.dataset.slot);
    if (!host.isConnected) return;
    const length = data.stickers.length;
    const index = ((Number(host.dataset.index)||0)+step+length)%length;
    const st = data.stickers[index];
    const previous = artAssets;
    let svg;
    // Only the synchronous renderer needs access to this project's image store.
    try {
      artAssets = data.artAssets || {};
      svg = renderStickerSVG(st,'projcover-',{
        includeArt:true,includeBackdrop:true,widthAttr:520,heightAttr:520
      });
    } finally { artAssets=previous; }
    const img = new Image();
    img.alt = st.titleText || st.badgeNum || '';
    img.src = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    await img.decode();
    if (!host.isConnected) return;
    host.querySelector('.project-thumb').replaceChildren(img);
    host.dataset.index = index;
    output.textContent = (index+1)+' / '+length+' · '+img.alt;
    output.title = output.textContent;
    buttons.forEach(b=>{
      b.disabled = length<2;
      b.onclick = () => renderProjectCover(host,Number(b.dataset.step));
    });
  } catch {
    output.textContent = pickEnJa('Preview unavailable','プレビュー不可');
  }
}


// Project folders & Collection Wall overview (v40.58)
function getProjectFoldersMap() {
  const raw = readStudioPref('projectFolders', {});
  return raw && typeof raw === 'object' ? raw : {};
}

function getCustomProjectFolders72() {
  const raw = readStudioPref('projectCustomFolders72', []);
  return Array.isArray(raw) ? raw.map((x) => String(x || '').trim().slice(0, 24)).filter(Boolean) : [];
}

function addCustomProjectFolder72(folderName) {
  const clean = String(folderName || '').trim().slice(0, 24);
  if (!clean) return '';
  const list = getCustomProjectFolders72();
  if (!list.includes(clean)) {
    list.push(clean);
    list.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    writeStudioPref('projectCustomFolders72', list);
  }
  return clean;
}

function removeCustomProjectFolder72(folderName) {
  const clean = String(folderName || '').trim();
  if (!clean) return;
  const next = getCustomProjectFolders72().filter((f) => f !== clean);
  writeStudioPref('projectCustomFolders72', next);
  const map = getProjectFoldersMap();
  let changed = false;
  for (const [pid, f] of Object.entries(map)) {
    if (f === clean) {
      delete map[pid];
      changed = true;
    }
  }
  if (changed) writeStudioPref('projectFolders', map);
}

function setProjectFolder(pid, folderName) {
  const map = getProjectFoldersMap();
  const clean = String(folderName || '').trim().slice(0, 24);
  if (clean) {
    map[pid] = clean;
    addCustomProjectFolder72(clean);
  } else {
    delete map[pid];
  }
  writeStudioPref('projectFolders', map);
}

let _wallFaceMode = 'front';
let _wallQuery = '';
let _wallFaction = 'all';
let _wallRarity = 'all';
let _wallSelectMode = false;
let _wallSelected = new Set();

function buildCollectionChecklistCsv(list = stickers) {
  const esc = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const rows = [['Plate', 'Badge', 'Title', 'Faction', 'Rarity', 'Foil', 'PrintQty'].map(esc).join(',')];
  list.forEach((st, i) => {
    const faction = typeof getFactionLabel === 'function' ? getFactionLabel(st) : st.faction || '';
    const rarity = typeof getRarityLabel === 'function' ? getRarityLabel(st) : st.rarity || '';
    rows.push(
      [
        i + 1,
        (st.badgePrefix || 'No.') + (st.badgeNum || i + 1),
        st.titleText || 'Untitled',
        faction,
        rarity,
        st.foilStyle || 'prism',
        st.printQty ?? 1,
      ]
        .map(esc)
        .join(',')
    );
  });
  return rows.join('\n');
}

function renderCollectionWall(limit = 24) {
  const host = labEl('projectPaneWall');
  if (!host) return;
  const count = stickers.length;
  const brand = (card && card.brandLeft) || 'HAKU PRESS';
  const cw = (card && card.hcColorway) || '';

  // Prune stale selections
  _wallSelected = new Set([..._wallSelected].filter((i) => i >= 0 && i < count));

  const q = (_wallQuery || '').trim().toLowerCase();
  const factions = [...new Set(stickers.map((s) => (typeof getFactionLabel === 'function' ? getFactionLabel(s) : s.faction || '')).filter(Boolean))];
  const rarities = [...new Set(stickers.map((s) => (typeof getRarityLabel === 'function' ? getRarityLabel(s) : s.rarity || '')).filter(Boolean))];

  const filtered = stickers
    .map((st, idx) => ({
      st,
      idx,
      faction: typeof getFactionLabel === 'function' ? getFactionLabel(st) : st.faction || '',
      rarity: typeof getRarityLabel === 'function' ? getRarityLabel(st) : st.rarity || '',
    }))
    .filter(({ st, idx, faction, rarity }) => {
      if (_wallFaction !== 'all' && faction !== _wallFaction) return false;
      if (_wallRarity !== 'all' && rarity !== _wallRarity) return false;
      if (!q) return true;
      const hay = [
        st.titleText || '',
        (st.badgePrefix || 'No.') + (st.badgeNum || idx + 1),
        st.loreText || '',
        faction,
        rarity,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

  const shown = Math.min(filtered.length, Math.max(24, limit));
  const thumbCache = renderCollectionWall._cache || (renderCollectionWall._cache = new Map());
  if (thumbCache.size > 160) thumbCache.clear();
  const buildThumb = (st, idx) => {
    const key =
      _wallFaceMode +
      '|' +
      (ui.stickerBackStock || 'washi') +
      '|' +
      (ui.stickerBackSlit !== false ? '1' : '0') +
      '|' +
      idx +
      '|' +
      JSON.stringify([
        st.titleText,
        st.badgePrefix,
        st.badgeNum,
        st.foilStyle,
        st.borderStyle,
        st.bgPattern,
        st.artCleanAssetId,
        st.artScale,
        st.artX,
        st.artY,
        st.artRot,
        st.loreText,
      ]);
    const hit = thumbCache.get(key);
    if (hit) return hit;
    const svg =
      _wallFaceMode === 'back' && typeof renderStickerBackSVG === 'function'
        ? renderStickerBackSVG(st, `wall66b-${idx}-`, {
            stock: ui.stickerBackStock || 'washi',
            showSlit: ui.stickerBackSlit !== false,
          })
        : renderStickerSVG(st, `wall66f-${idx}-`, {
            includeBackdrop: true,
            includeGuides: false,
            includeArt: true,
          });
    thumbCache.set(key, svg);
    return svg;
  };

  const selCount = _wallSelected.size;
  const bulkBar = _wallSelectMode
    ? `<div class="wall-bulk-bar" id="wallBulkBar">
        <span class="font-mono text-[10.5px] font-semibold">${selCount} selected</span>
        <button type="button" id="btnWallSelectAll" class="ink-btn px-2 py-0.5 text-[10.5px]">Select visible (${filtered.length})</button>
        <button type="button" id="btnWallClearSel" class="ink-btn px-2 py-0.5 text-[10.5px]" ${selCount ? '' : 'disabled'}>Clear</button>
        <select id="selWallBulkFoil" class="folio-field-sm text-[10.5px]" style="width:auto">
          <option value="">Set foil…</option>
          <option value="prism">Prism Square</option>
          <option value="holo">Holo Rainbow</option>
          <option value="cracked">Cracked Ice</option>
          <option value="sparkle">Stardust Sparkle</option>
          <option value="gold">Gold Leaf</option>
          <option value="silver">Silver Chrome</option>
        </select>
        <button type="button" id="btnWallBulkRenumber" class="ink-btn px-2 py-0.5 text-[10.5px]" ${selCount ? '' : 'disabled'}>Renumber</button>
        <button type="button" id="btnWallBulkDup" class="ink-btn px-2 py-0.5 text-[10.5px]" ${selCount ? '' : 'disabled'}>Duplicate</button>
      </div>`
    : '';

  host.innerHTML = `<div class="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-brass-hair">
    <div>
      <strong class="font-serif text-sm text-sumi">${escXml(brand)} · Collection Wall (${filtered.length}/${count})</strong>
      ${cw ? `<span class="ml-2 font-mono text-[10px] px-1.5 py-0.5 rounded-[2px] bg-washi-well border border-brass-hair text-oxblood">${escXml(cw)}</span>` : ''}
    </div>
    <div class="flex flex-wrap items-center gap-1.5">
      <div class="wall-face-toggle" role="group" aria-label="Wall face view">
        <button type="button" id="btnWallViewFront" aria-pressed="${_wallFaceMode === 'front'}">Front</button>
        <button type="button" id="btnWallViewBack" aria-pressed="${_wallFaceMode === 'back'}">Back</button>
      </div>
      <button type="button" id="btnWallSelectMode" class="ink-btn px-2 py-0.5 text-[10.5px] font-semibold" aria-pressed="${_wallSelectMode}">${_wallSelectMode ? 'Done selecting' : 'Select'}</button>
      <button type="button" id="btnWallExportCsv" class="ink-btn px-2 py-0.5 text-[10.5px] font-semibold" title="Download CSV checklist of this series">Checklist CSV</button>
    </div>
  </div>
  <div class="wall-filter-bar">
    <input id="inpWallFilter" type="search" value="${escXml(_wallQuery)}" placeholder="Filter by name, number, or lore…" class="folio-field-sm text-[11px]" />
    <select id="selWallFaction" class="folio-field-sm text-[11px]" style="width:auto">
      <option value="all">All factions</option>
      ${factions.map((f) => `<option value="${escXml(f)}"${_wallFaction === f ? ' selected' : ''}>${escXml(f)}</option>`).join('')}
    </select>
    <select id="selWallRarity" class="folio-field-sm text-[11px]" style="width:auto">
      <option value="all">All rarities</option>
      ${rarities.map((r) => `<option value="${escXml(r)}"${_wallRarity === r ? ' selected' : ''}>${escXml(r)}</option>`).join('')}
    </select>
    ${q || _wallFaction !== 'all' || _wallRarity !== 'all' ? '<button type="button" id="btnWallResetFilter" class="ink-btn px-2 py-0.5 text-[10.5px]">Reset</button>' : ''}
  </div>
  ${bulkBar}
  <div class="collection-wall-grid">${filtered
    .slice(0, shown)
    .map(({ st, idx }) => {
      const isAct = idx === ui.activeIdx;
      const isSel = _wallSelected.has(idx);
      return `<button type="button" data-wall-idx="${idx}" class="wall-plate-card ${isAct ? 'is-active-wall' : ''} ${isSel ? 'is-selected-wall' : ''}">
        ${_wallSelectMode ? `<span class="wall-sel-badge" aria-hidden="true">${isSel ? '✓' : ''}</span>` : ''}
        <div class="wall-plate-thumb">${buildThumb(st, idx)}</div>
        <div class="wall-plate-meta">
          <strong>${escXml(st.titleText || 'Untitled')}</strong>
          <span>${escXml((st.badgePrefix || 'No.') + (st.badgeNum || idx + 1))}</span>
        </div>
      </button>`;
    })
    .join('')}</div>${
    shown < filtered.length
      ? `<div class="pt-2 text-center"><button type="button" id="btnWallLoadMore" class="ink-btn px-3 py-1 text-xs font-semibold">Show more (${shown} / ${filtered.length})</button></div>`
      : ''
  }`;

  const frontBtn = host.querySelector('#btnWallViewFront');
  const backBtn = host.querySelector('#btnWallViewBack');
  if (frontBtn) frontBtn.onclick = () => { _wallFaceMode = 'front'; renderCollectionWall(shown); };
  if (backBtn) backBtn.onclick = () => { _wallFaceMode = 'back'; renderCollectionWall(shown); };

  const selModeBtn = host.querySelector('#btnWallSelectMode');
  if (selModeBtn) {
    selModeBtn.onclick = () => {
      _wallSelectMode = !_wallSelectMode;
      if (!_wallSelectMode) _wallSelected.clear();
      renderCollectionWall(shown);
    };
  }

  const csvBtn = host.querySelector('#btnWallExportCsv');
  if (csvBtn) {
    csvBtn.onclick = () => {
      const csv = buildCollectionChecklistCsv(stickers);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const safeBrand = typeof sanitizeFilenameSlug === 'function'
        ? sanitizeFilenameSlug(brand, 'collection', { sep: '-', lower: true })
        : (brand.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'collection');
      downloadBlob(blob, `${safeBrand}-checklist.csv`);
      toast('Exported collection checklist CSV (' + stickers.length + ' plates)');
    };
  }

  const inpFilter = host.querySelector('#inpWallFilter');
  if (inpFilter) {
    inpFilter.oninput = () => {
      _wallQuery = inpFilter.value;
      renderCollectionWall(24);
      const nextInp = host.querySelector('#inpWallFilter');
      if (nextInp) {
        nextInp.focus();
        nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length);
      }
    };
  }
  const selFac = host.querySelector('#selWallFaction');
  if (selFac) selFac.onchange = () => { _wallFaction = selFac.value; renderCollectionWall(24); };
  const selRar = host.querySelector('#selWallRarity');
  if (selRar) selRar.onchange = () => { _wallRarity = selRar.value; renderCollectionWall(24); };
  const resetFilterBtn = host.querySelector('#btnWallResetFilter');
  if (resetFilterBtn) {
    resetFilterBtn.onclick = () => {
      _wallQuery = '';
      _wallFaction = 'all';
      _wallRarity = 'all';
      renderCollectionWall(24);
    };
  }

  const selAllBtn = host.querySelector('#btnWallSelectAll');
  if (selAllBtn) {
    selAllBtn.onclick = () => {
      filtered.forEach(({ idx }) => _wallSelected.add(idx));
      renderCollectionWall(shown);
    };
  }
  const clrSelBtn = host.querySelector('#btnWallClearSel');
  if (clrSelBtn) {
    clrSelBtn.onclick = () => {
      _wallSelected.clear();
      renderCollectionWall(shown);
    };
  }
  const bulkFoil = host.querySelector('#selWallBulkFoil');
  if (bulkFoil) {
    bulkFoil.onchange = () => {
      const val = bulkFoil.value;
      if (!val || !_wallSelected.size) return;
      _wallSelected.forEach((idx) => {
        if (stickers[idx]) stickers[idx].foilStyle = val;
      });
      commitHistoryNow();
      syncAllControls();
      renderStage();
      persistStudioState();
      renderCollectionWall(shown);
      toast('Updated foil on ' + _wallSelected.size + ' plates');
    };
  }
  const bulkRenumber = host.querySelector('#btnWallBulkRenumber');
  if (bulkRenumber) {
    bulkRenumber.onclick = () => {
      const sorted = [..._wallSelected].sort((a, b) => a - b);
      if (!sorted.length) return;
      sorted.forEach((idx, n) => {
        if (stickers[idx]) stickers[idx].badgeNum = String(n + 1).padStart(2, '0');
      });
      commitHistoryNow();
      renderSeriesStrip();
      syncAllControls();
      renderStage();
      persistStudioState();
      renderCollectionWall(shown);
      toast('Renumbered ' + sorted.length + ' selected plates');
    };
  }
  const bulkDup = host.querySelector('#btnWallBulkDup');
  if (bulkDup) {
    bulkDup.onclick = () => {
      const sorted = [..._wallSelected].sort((a, b) => a - b);
      if (!sorted.length) return;
      sorted.forEach((idx) => {
        if (stickers[idx]) {
          const clone = JSON.parse(JSON.stringify(stickers[idx]));
          clone.badgeNum = String(stickers.length + 1).padStart(2, '0');
          stickers.push(clone);
        }
      });
      commitHistoryNow();
      renderSeriesStrip();
      syncAllControls();
      renderStage();
      persistStudioState();
      renderCollectionWall(shown + sorted.length);
      toast('Duplicated ' + sorted.length + ' plates');
    };
  }

  const moreBtn = host.querySelector('#btnWallLoadMore');
  if (moreBtn) moreBtn.onclick = () => renderCollectionWall(shown + 24);

  const grid = host.querySelector('.collection-wall-grid');
  const cards = [...host.querySelectorAll('[data-wall-idx]')];
  cards.forEach((btn, pos) => {
    btn.onclick = () => {
      const i = Number(btn.dataset.wallIdx);
      if (!Number.isInteger(i) || !stickers[i]) return;
      if (_wallSelectMode) {
        if (_wallSelected.has(i)) _wallSelected.delete(i);
        else _wallSelected.add(i);
        renderCollectionWall(shown);
        return;
      }
      ui.activeIdx = i;
      syncActiveCardBinding();
      renderSeriesStrip();
      syncAllControls();
      renderStage();
      labEl('projectsModal')?.classList.add('hidden');
    };
    btn.onkeydown = (e) => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const cols = grid ? Math.max(1, Math.floor(grid.clientWidth / 146)) : 3;
      let nextPos = pos;
      if (e.key === 'ArrowRight') nextPos = Math.min(cards.length - 1, pos + 1);
      else if (e.key === 'ArrowLeft') nextPos = Math.max(0, pos - 1);
      else if (e.key === 'ArrowDown') nextPos = Math.min(cards.length - 1, pos + cols);
      else if (e.key === 'ArrowUp') nextPos = Math.max(0, pos - cols);
      else if (e.key === 'Home') nextPos = 0;
      else if (e.key === 'End') nextPos = cards.length - 1;
      cards[nextPos]?.focus();
    };
  });
}
