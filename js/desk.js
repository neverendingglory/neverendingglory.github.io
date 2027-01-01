'use strict';

// Workspace preferences stay local. Neither resizing nor focusing changes the print data.
function installDeskChrome() {
  registerVisualGallery('cPattern', 'sumPatternGallery');

  labEl('btnSaveJsonMobile').onclick = () => labEl('btnSaveJson').click();
  const grip = labEl('sidebarResizer'),
    page = document.body;
  const size = (width) => {
    const max = Math.min(560, Math.floor(innerWidth * 0.45));
    const px = Math.max(320, Math.min(max, Math.round(Number(width) || 356)));
    page.style.setProperty('--inspector', px + 'px');
    grip.setAttribute('aria-valuemin', 320);
    grip.setAttribute('aria-valuemax', Math.max(320, max));
    grip.setAttribute('aria-valuenow', px);
    grip.setAttribute('aria-valuetext', px+' px');
    grip.dataset.width = px+' px';
    return px;
  };
  function defaultWidth() {
    if (innerWidth >= 1024 && page.dataset.workspace === 'Create') return 340;
    if (innerWidth < 1024 || page.dataset.workspace !== 'Studio') return 356;
    const multi = ui.mode === 'kit' || (ui.mode === 'sticker' && (ui.stickerGrid || ui.stickerCompare));
    return multi ? Math.max(356, innerWidth * .27) : innerWidth * (ui.mode === 'spread' ? .31 : .36);
  }
  const restore = () => {
    if (page.classList.contains('is-resizing-sidebar')) return;
    const old = grip.getAttribute('aria-valuenow');
    const width = size(readStudioPref('sidebarWidth', defaultWidth()));
    if (old && Number(old) !== width) scheduleAutoCenter90(true);
  };
  grip.restoreWidth = restore;
  restore();
  window.addEventListener('resize', restore);
  let dragOffset130=0;
  grip.onpointerdown = (e) => {
    if (e.button !== 0) return;
    dragOffset130=e.clientX-Number(grip.getAttribute('aria-valuenow'));
    grip.setPointerCapture(e.pointerId);
    page.classList.add('is-resizing-sidebar');
  };
  grip.onpointermove = (e) => {
    if (grip.hasPointerCapture(e.pointerId)) size(e.clientX-dragOffset130);
  };
  grip.onlostpointercapture = () => {
    page.classList.remove('is-resizing-sidebar');
    writeStudioPref('sidebarWidth', Number(grip.getAttribute('aria-valuenow')));
  };
  grip.ondblclick = () => {
    writeStudioPref('sidebarWidth', null);
    restore();
  };
  grip.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    const step = e.shiftKey ? 1 : 16;
    const width = Number(grip.getAttribute('aria-valuenow'));
    writeStudioPref(
      'sidebarWidth',
      size(e.key === 'Home' ? 320 : e.key === 'End' ? 560 : width + (e.key === 'ArrowLeft' ? -step : step))
    );
  };

  const focus = labEl('btnFocusStage');
  const mainDesk = document.querySelector('main.workbench-desk');
  let presentBar = labEl('stagePresentBar71');
  if (!presentBar && mainDesk) {
    presentBar = document.createElement('div');
    presentBar.id = 'stagePresentBar71';
    presentBar.className = 'stage-present-bar71';
    presentBar.setAttribute('role', 'toolbar');
    presentBar.setAttribute('aria-label', 'Presentation controls');
    presentBar.hidden = true;
    presentBar.innerHTML =
      '<span id="presentPlateNum71" class="plate-num71" lang="ja">第壱版</span>' +
      '<strong id="presentPlateTitle71" class="present-title71"></strong>' +
      '<span class="present-sep71" aria-hidden="true">｜</span>' +
      '<button type="button" id="btnPresentPrev71" title="Previous plate (←)"><span class="yabane prev" aria-hidden="true"></span></button>' +
      '<button type="button" id="btnPresentNext71" title="Next plate (→)"><span class="yabane" aria-hidden="true"></span></button>' +
      '<button type="button" id="btnPresentFit71" title="Fit to screen">Fit</button>' +
      '<button type="button" id="btnPresentActual71" title="Actual print size (1:1)">1:1</button>' +
      '<button type="button" id="btnPresentShowcase79" title="Open full Product Presentation Mode">Showcase</button>' +
      '<button type="button" id="btnPresentExit71" class="primary" title="Exit presentation mode (Esc)">Exit</button>';
    mainDesk.append(presentBar);
  }
  const syncPresentationBar71 = () => {
    if (!presentBar) return;
    const on = page.classList.contains('is-stage-focused');
    presentBar.hidden = !on;
    const s = stickers[ui.activeIdx];
    const ja = typeof studioLang !== 'undefined' && studioLang === 'ja';
    const numEl = labEl('presentPlateNum71');
    const titleEl = labEl('presentPlateTitle71');
    if (numEl) numEl.textContent = typeof formatPlateNumJa71 === 'function' ? formatPlateNumJa71(ui.activeIdx + 1) : '第壱版';
    if (titleEl && s) titleEl.textContent = `${s.badgeNum || ui.activeIdx + 1} · ${s.titleText || ''}`;
    const multi = stickers.length > 1;
    const prevBtn = labEl('btnPresentPrev71');
    const nextBtn = labEl('btnPresentNext71');
    if (prevBtn) prevBtn.hidden = !multi;
    if (nextBtn) nextBtn.hidden = !multi;
    const exitBtn = labEl('btnPresentExit71');
    if (exitBtn) exitBtn.textContent = ja ? '終了 (Esc)' : 'Exit (Esc)';
    const fitBtn = labEl('btnPresentFit71');
    if (fitBtn) fitBtn.textContent = ja ? '全体' : 'Fit';
  };
  window.syncPresentationBar71 = syncPresentationBar71;

  function stepPresentPlate71(delta) {
    if (stickers.length < 2) return;
    ui.activeIdx = (ui.activeIdx + delta + stickers.length) % stickers.length;
    if (typeof syncActiveCardBinding === 'function') syncActiveCardBinding();
    syncAllControls();
    renderStage();
    syncPresentationBar71();
  }
  if (presentBar) {
    labEl('btnPresentPrev71').onclick = () => stepPresentPlate71(-1);
    labEl('btnPresentNext71').onclick = () => stepPresentPlate71(1);
    labEl('btnPresentFit71').onclick = () => applyFitZoom();
    labEl('btnPresentActual71').onclick = () => labEl('btnZoomActual')?.click();
    const scBtn = labEl('btnPresentShowcase79');
    if (scBtn) scBtn.onclick = () => { setFocus(false); if (typeof openPresentationMode79 === 'function') openPresentationMode79(); };
    labEl('btnPresentExit71').onclick = () => setFocus(false);
  }
  const openPresBtn79 = labEl('btnOpenPresent79');
  if (openPresBtn79) {
    openPresBtn79.onclick = () => { if (typeof openPresentationMode79 === 'function') openPresentationMode79(); };
  }
  const benchGrp = labEl('stageBenchGroup');
  if (benchGrp && !labEl('btnCollectorDisplay42')) {
    const colDisp = document.createElement('button');
    colDisp.id = 'btnCollectorDisplay42';
    colDisp.type = 'button';
    colDisp.setAttribute('aria-pressed', 'false');
    colDisp.textContent = pickLocaleLabel(['Display', '鑑賞', '鑑賞', '鉴赏', '감상', 'แสดง']);
    colDisp.title = pickLocaleLabel([
      "Toggle collector's display framing on the desk",
      'コレクション鑑賞モードを切替',
      '切換收藏鑑賞模式',
      '切换收藏鉴赏模式',
      '컬렉터 감상 모드 전환',
      'สลับโหมดจัดแสดงสะสม',
    ]);
    colDisp.onclick = () => {
      const on = page.classList.toggle('is-collector-display42');
      colDisp.setAttribute('aria-pressed', String(on));
      renderStage();
      applyFitZoom();
    };
    const focusRef = labEl('btnFocusStage');
    if (focusRef) focusRef.before(colDisp);
    else benchGrp.append(colDisp);
  }

  function setFocus(on) {
    page.classList.toggle('is-stage-focused', on);
    focus.setAttribute('aria-pressed', String(on));
    syncPresentationBar71();
    requestAnimationFrame(() => {
      applyFitZoom();
      requestAnimationFrame(() => {
        if (typeof centerDesk === 'function') centerDesk();
      });
    });
  }
  focus.onclick = () => setFocus(!page.classList.contains('is-stage-focused'));
  document.addEventListener(
    'keydown',
    (e) => {
      if (!page.classList.contains('is-stage-focused')) return;
      if (document.querySelector('dialog[open],:popover-open')) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        setFocus(false);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepPresentPlate71(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepPresentPlate71(1);
      }
    },
    true
  );

  for (const menu of document.querySelectorAll('.header-popover')) {
    if (menu.id === 'menuSeriesPopover') continue;
    const trigger = document.querySelector('[popovertarget="' + menu.id + '"]');
    function align() {
      const rect = trigger.getBoundingClientRect();
      if (menu.id === 'uraBackPopover') {
        const sidebar = labEl('studioSidebar').getBoundingClientRect();
        const dock = innerWidth >= 1024 && sidebar.width >= 320 && sidebar.right > 0;
        const top = dock ? Math.max(8, sidebar.top + 12) : Math.max(8, Math.min(rect.bottom + 6, innerHeight - 340));
        menu.style.top = top + 'px';
        menu.style.maxHeight = (innerHeight - top - 10) + 'px';
        menu.style.left = dock ? Math.max(8, (sidebar.width - 340) / 2) + 'px' : 'auto';
        menu.style.right = dock ? 'auto' : '10px';
        return;
      }
      const width = menu.id === 'menuExportPopover' ? 510 : menu.id === 'menuFilesPopover' ? 280 : 260;
      const maxW = Math.min(width, Math.max(180, innerWidth - 16));
      menu.style.maxWidth = maxW + 'px';
      menu.style.top = Math.min(innerHeight - 120, Math.max(8, rect.bottom + 6)) + 'px';
      if (width !== 260) menu.style.maxHeight = (innerHeight - parseFloat(menu.style.top) - 10) + 'px';
      menu.style.right = Math.max(8, Math.min(innerWidth - maxW - 8, innerWidth - rect.right)) + 'px';
    }
    menu.addEventListener('beforetoggle', (e) => {
      if (e.newState === 'open') {
        if (menu.id === 'menuExportPopover') localizeOutputMenu();
        align();
      }
    });
    window.addEventListener('resize', () => {
      if (menu.matches(':popover-open')) align();
    });
    menu.addEventListener('click', (e) => {
      const item = e.target.closest('button,input');
      if (menu.id === 'uraBackPopover' || !item || item.hasAttribute('popovertarget')) return;
      if (menu.matches(':popover-open')) menu.hidePopover();
      if (item.dataset.output) labEl(item.dataset.output).click();
    });
  }
  installSidebarUx();
  installVisualGalleries();
  installStudioChoices();
  installPressOutput();
  installSeriesSelector();
  installDirectEditing();
  installAppearancePanel();
  installMobileTabletUx();
  installProjectHub();
  installVisualCraftBindings();
  const load = labEl('inpLoadJson').parentElement;
  load.tabIndex = 0;
  load.setAttribute('role', 'button');
  load.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      labEl('inpLoadJson').click();
    }
  };
}

// Leave native selectors available for keyboards and project imports.
function registerVisualGallery(id, label) {
  const source = labEl(id);
  const panel = document.createElement('details');
  panel.className = 'visual-gallery';
  panel.innerHTML = '<summary id="' + label + '"></summary><div></div>';
  source.after(panel);
  let lang;
  const grid = panel.lastElementChild;
  const filter = attachGalleryFilter(grid, source);
  function sync() {
    for (const item of grid.children) {
      item.setAttribute('aria-pressed', String(item.dataset.value === source.value));
    }
  }
  function paint() {
    if (!panel.open) return;
    lang = studioLang;
    grid.replaceChildren();
    for (const option of source.options) {
      const value = option.value;
      if (!value || value === 'none' || value === 'match') continue;
      const button = makeLabButton(option.textContent, () => {
        source.value = value;
        source.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
      });
      button.type = 'button';
      button.dataset.value = value;
      button.prepend(renderPatternQuickStrip(value));
      grid.append(button);
    }
    sync();
    filter();
    const current = grid.querySelector('[aria-pressed=true]');
    if (current) grid.scrollTop = current.offsetTop - grid.offsetTop;
  }
  panel.ontoggle = paint;
  source.addEventListener('change', sync);
  panel.refreshGallery = () => {
    if (panel.open) lang === studioLang ? sync() : paint();
  };
  return panel;
}


// Collapsible sections, per-section resets, pinned tools, and tactile feedback
function installSidebarUx() {
  initCollapsibleCards();
  installStudioRedesign88();
  installContextualControls91();
  installArtSectionNav();
  initPinnedTools();
  initDestructiveAndFeedback();
}

function initCollapsibleCards() {
  const collapsedMap = readStudioPref('collapsedCards', {});
  const old = readStudioPref('collapsedCards92', {});
  let seq = 0;
  const daiji69 = ['壱', '弐', '参', '肆', '伍', '陸', '漆', '捌', '玖', '拾'];
  const paneChapterCounts69 = new Map();
  const cards = document.querySelectorAll('#stickerPanes .folio-card, #cardPanes .folio-card');
  cards.forEach((cardEl, idx) => {
    const legacy = cardEl.querySelector(':scope > .folio-head, :scope > .folio-head-sumi, :scope > div:first-child > .folio-head, :scope > div:first-child > .folio-head-sumi');
    const head = legacy || cardEl.querySelector(':scope > .flex:first-child > :is(span,label).font-serif:first-child');
    if (head) {
      head.classList.add('folio-head');
      const ownerPane = cardEl.closest('.stab-pane, .ctab-pane')?.id || 'pane';
      const n = paneChapterCounts69.get(ownerPane) || 0;
      paneChapterCounts69.set(ownerPane, n + 1);
      if (ownerPane.startsWith('ctab-') && !head.dataset.chapter) head.dataset.chapter = daiji69[n] || String(n + 1);
    }
    if (!head || cardEl.dataset.collapsibleReady) return;
    cardEl.dataset.collapsibleReady = '1';

    const pane = cardEl.closest('.stab-pane, .ctab-pane');
    const titleText = head.textContent.trim();
    const slug = (pane ? pane.id + ':' : '') + titleText.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + idx;
    if (legacy && old?.[(pane?.id || 'pane') + ':' + titleText.slice(0,32) + ':' + seq++]) collapsedMap[slug] = 1;
    cardEl.dataset.cardKey = slug;

    const firstRow = head.parentElement === cardEl ? head : head.parentElement;
    const bodyNodes = [];
    let sibling = firstRow.nextElementSibling;
    while (sibling) {
      const next = sibling.nextElementSibling;
      bodyNodes.push(sibling);
      sibling = next;
    }
    if (!bodyNodes.length) return;

    const bodyWrap = document.createElement('div');
    bodyWrap.className = 'folio-body space-y-2';
    bodyNodes.forEach((n) => bodyWrap.append(n));
    bodyWrap.id='inspector-body-'+idx;
    cardEl.append(bodyWrap);

    const headerBar = document.createElement('div');
    headerBar.className = 'folio-bar';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'folio-collapse-btn';
    toggleBtn.setAttribute('aria-expanded', collapsedMap[slug] ? 'false' : 'true');
    toggleBtn.setAttribute('aria-controls',bodyWrap.id);
    toggleBtn.title = 'Expand or collapse ' + titleText;
    toggleBtn.innerHTML = '<svg class="folio-chev" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path fill="currentColor" stroke="none" d="M2 1H4L6 3L8 1H10L7 5V7H10L6 12L2 7H5V5Z"/></svg>';
    toggleBtn.prepend(head);
    headerBar.append(toggleBtn);

    // Keep any extra buttons/labels that lived alongside .folio-head in the first row
    if (firstRow !== head) {
      const extras = document.createElement('div');
      extras.className = 'folio-bar-extras';
      Array.from(firstRow.children).forEach((ch) => {
        if (ch !== head) extras.append(ch);
      });
      if (extras.children.length) headerBar.append(extras);
      firstRow.remove();
    }

    cardEl.prepend(headerBar);
    const secondary = cardEl.hasAttribute('data-folded') || (pane?.id === 'stab-text' && !cardEl.querySelector('#sTitleText'));
    if (collapsedMap[slug] ?? secondary) cardEl.classList.add('is-collapsed');
    toggleBtn.setAttribute('aria-expanded',String(!cardEl.classList.contains('is-collapsed')));

    toggleBtn.onclick = () => {
      const isNowCollapsed = cardEl.classList.toggle('is-collapsed');
      toggleBtn.setAttribute('aria-expanded', String(!isNowCollapsed));
      const latest = readStudioPref('collapsedCards', {});
      if (isNowCollapsed) latest[slug] = 1;
      else latest[slug] = 0;
      writeStudioPref('collapsedCards', latest);
    };
  });
  if (Object.keys(old || {}).length && writeStudioPref('collapsedCards',collapsedMap))
    writeStudioPref('collapsedCards92',{});
}

function initPinnedTools() {
  const switcher = labEl('btnSideSticker')?.parentElement;
  if (!switcher || labEl('pinnedToolsBar')) return;

  const ALL_PINNABLE = [
    'Collections',
    'Favourites',
    'Foil',
    'Compare foils',
    'Borders',
    'Crests',
    'Layers',
    'Builder',
    'Bag Studio',
    'Light table',
    'Layout check',
    'Rarity',
    'Print check',
    'Releases',
    'History',
  ];
  const DEFAULT_PINS = ['Collections', 'Foil', 'Layout check'];

  const bar = document.createElement('div');
  bar.id = 'pinnedToolsBar';
  bar.className = 'pinned-bar';
  bar.innerHTML =
    '<div class="pinned-row"><span class="pinned-lbl" title="Quick-access pinned Design Lab tools">Pinned</span><div id="pinnedChips" class="pinned-chips"></div><button type="button" id="btnEditPins" class="pinned-edit-btn" title="Pin or unpin Design Lab tools" aria-expanded="false">+ Pin</button></div><div id="pinToolsPicker" class="pinned-picker hidden"></div>';
  switcher.after(bar);
  const pins = labEl('studioPins'), tools = labEl('studioTools');
  for (const button of [pins,tools]) {
    button.onclick = () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded',String(open));
      if (button === tools && !open) {
        pins.setAttribute('aria-expanded','false');
        const filter = labEl('inpStudioFilter88');
        if (filter?.value) {
          filter.value = '';
          filter.dispatchEvent(new Event('input'));
        }
      }
      if (open) {
        if (!labEl('layerDrawer98').hidden) labEl('toggleLayers98').click();
      }
    };
  }

  const chipsEl = labEl('pinnedChips');
  const pickerEl = labEl('pinToolsPicker');
  const editBtn = labEl('btnEditPins');

  function getPins() {
    const saved = readStudioPref('pinnedTools', DEFAULT_PINS);
    return Array.isArray(saved) ? saved.filter((t) => ALL_PINNABLE.includes(t)) : DEFAULT_PINS;
  }

  function openLabTool(tabName) {
    const navBtn = document.querySelector('#pressLab nav button[data-panel="' + tabName + '"]');
    if (navBtn) navBtn.click();
    else labEl('explore')?.click();
  }

  function renderPins() {
    const pins = getPins();
    chipsEl.replaceChildren();
    if (!pins.length) {
      const empty = document.createElement('span');
      empty.className = 'pinned-empty';
      empty.textContent = 'Click + Pin to add shortcuts';
      chipsEl.append(empty);
      return;
    }
    for (const tab of pins) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pinned-chip';
      btn.textContent = tab;
      btn.title = 'Open Design Lab → ' + tab;
      btn.onclick = () => openLabTool(tab);
      chipsEl.append(btn);
    }
  }

  function renderPicker() {
    const pins = new Set(getPins());
    pickerEl.replaceChildren();
    for (const tab of ALL_PINNABLE) {
      const lbl = document.createElement('label');
      lbl.className = 'pinned-opt';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = pins.has(tab);
      cb.onchange = () => {
        const next = new Set(getPins());
        if (cb.checked) next.add(tab);
        else next.delete(tab);
        writeStudioPref('pinnedTools', ALL_PINNABLE.filter((t) => next.has(t)));
        renderPins();
      };
      lbl.append(cb, document.createTextNode(tab));
      pickerEl.append(lbl);
    }
  }

  editBtn.onclick = () => {
    const nowHidden = pickerEl.classList.toggle('hidden');
    editBtn.setAttribute('aria-expanded', String(!nowHidden));
    if (!nowHidden) renderPicker();
  };

  renderPins();
}

function initDestructiveAndFeedback() {
  // Mark destructive buttons with a consistent visual danger class
  for (const id of ['btnDelCard', 'btnResetStudio', 'btnResetPlate', 'btnResetBackingCard', 'btnClearHead', 'btnClearAllHeads', 'btnDelStylePreset', 'btnResetShortcuts41']) {
    const el = labEl(id);
    if (el) el.classList.add('btn-danger');
  }

  // Subtle tactile pulse on .folio-val readouts whenever a slider moves
  const sidebar = labEl('studioSidebar');
  if (sidebar) {
    sidebar.addEventListener('input', (e) => {
      if (!e.target || e.target.type !== 'range') return;
      const row = e.target.previousElementSibling;
      const valEl = row && row.querySelector ? row.querySelector('.folio-val') : null;
      if (!valEl) return;
      valEl.classList.remove('val-pulse');
      void valEl.offsetWidth;
      valEl.classList.add('val-pulse');
    });
  }
}



// Visual themes (Washi, Sumi, Shiro, Aizome), interface density & text size
function installAppearancePanel() {
  const applyDensity = (d) => {
    const clean = ['compact', 'standard', 'comfortable'].includes(d) ? d : 'standard';
    document.documentElement.dataset.density = clean;
    document.body.dataset.density = clean;
    writeStudioPref('uiDensity', clean);
    document.querySelectorAll('.density-opt-btn').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.density === clean));
    });
  };
  const applyTextSize = (sz) => {
    const clean = ['small', 'default', 'large'].includes(sz) ? sz : 'default';
    document.documentElement.dataset.textSize = clean;
    document.body.dataset.textSize = clean;
    writeStudioPref('uiTextSize', clean);
    document.querySelectorAll('.textsize-opt-btn').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.textSize === clean));
    });
  };

  applyDensity(readStudioPref('uiDensity', 'standard'));
  applyTextSize(readStudioPref('uiTextSize', 'default'));

  const appearance = labEl('workbenchAppearance');
  if (!appearance || labEl('appearanceControlsBox')) return;
  const box = document.createElement('div');
  box.id = 'appearanceControlsBox';
  box.className = 'appearance-box';
  box.innerHTML =
    '<div class="appearance-title">Interface Theme</div>' +
    '<div class="theme-picker-grid">' +
    '<button type="button" class="theme-picker-chip" data-theme-pick="washi" title="Warm traditional handmade paper"><i style="background:linear-gradient(135deg,#fffdf7 55%,#a63224 55%);border-color:#a4864b"></i><span>Washi 和紙</span></button>' +
    '<button type="button" class="theme-picker-chip" data-theme-pick="shiro" title="Clean contemporary Japanese stationery"><i style="background:linear-gradient(135deg,#ffffff 55%,#b52820 55%);border-color:#9ca5b4"></i><span>Shiro 白</span></button>' +
    '<button type="button" class="theme-picker-chip" data-theme-pick="sumi" title="Charcoal ink, ivory lettering and antique gold"><i style="background:linear-gradient(135deg,#181715 55%,#d6b46c 55%);border-color:#d6b46c"></i><span>Sumi 墨</span></button>' +
    '<button type="button" class="theme-picker-chip" data-theme-pick="aizome" title="Deep Japanese indigo with muted brass"><i style="background:linear-gradient(135deg,#0d1829 55%,#c9a864 55%);border-color:#c9a864"></i><span>Aizome 藍染</span></button>' +
    '</div>' +
    '<div class="appearance-row"><span>Density</span><div class="appearance-seg">' +
    '<button type="button" class="density-opt-btn" data-density="compact">Compact</button>' +
    '<button type="button" class="density-opt-btn" data-density="standard">Std</button>' +
    '<button type="button" class="density-opt-btn" data-density="comfortable">Roomy</button>' +
    '</div></div>' +
    '<div class="appearance-row"><span>Text size</span><div class="appearance-seg">' +
    '<button type="button" class="textsize-opt-btn" data-text-size="small">A-</button>' +
    '<button type="button" class="textsize-opt-btn" data-text-size="default">A</button>' +
    '<button type="button" class="textsize-opt-btn" data-text-size="large">A+</button>' +
    '</div></div>';

  // Keep clicks inside the appearance controls from closing the popover prematurely
  box.addEventListener('click', (e) => e.stopPropagation());

  box.querySelectorAll('.theme-picker-chip').forEach((b) => {
    b.onclick = () => {
      setStudioTheme(b.dataset.themePick);
      toast('Theme: ' + b.textContent.trim());
    };
  });
  box.querySelectorAll('.density-opt-btn').forEach((b) => {
    b.onclick = () => applyDensity(b.dataset.density);
  });
  box.querySelectorAll('.textsize-opt-btn').forEach((b) => {
    b.onclick = () => applyTextSize(b.dataset.textSize);
  });

  appearance.append(box);
  applyStudioTheme();
  applyDensity(readStudioPref('uiDensity', 'standard'));
  applyTextSize(readStudioPref('uiTextSize', 'default'));
}


// Mobile & tablet layout: bottom nav, expandable editing sheet, fullscreen preview & touch colour bar
function installMobileTabletUx() {
  initMobileSheetHandle();
  initPhoneEditing75();
  initStageViewTools();

  initTouchColourBar();
}

// Follow the actual preview height across sheet sizes, manual zoom and rotation.
function initPhoneEditing75() {
  const sidebar=labEl('studioSidebar');
  const main=document.querySelector('main.workbench-desk');
  if (!sidebar || !main) return;
  const measure=()=>sidebar.style.setProperty('--phone-stage75',main.offsetHeight+'px');
  new ResizeObserver(measure).observe(main);
  measure();

  const viewport=window.visualViewport;
  if (!viewport) return;
  let frame=0;
  function sync() {
    frame=0;
    const field=document.activeElement;
    const editing=phoneHeader73.matches && field?.matches(
      'textarea,input:is([type=text],[type=url],[type=number],[type=search],[type=email],[type=tel],:not([type]))'
    ) && field.closest('#studioSidebar,#quick88,dialog.folio-modal,#assetLibrary89,#ink86');
    // Ignore browser UI changes and pinch magnification.
    const keyboard=editing && Math.abs(viewport.scale-1)<0.02 && innerHeight-viewport.height>=128;
    const focusedDialog=keyboard && editing.matches('dialog') ? editing : null;
    for (const dialog of document.querySelectorAll('dialog.typing82')) {
      if (dialog===focusedDialog) continue;
      dialog.classList.remove('typing82');
      dialog.style.removeProperty('--dialog-top82');
      dialog.style.removeProperty('--dialog-height82');
    }
    if (focusedDialog) {
      focusedDialog.style.setProperty('--dialog-top82',viewport.offsetTop+'px');
      focusedDialog.style.setProperty('--dialog-height82',viewport.height+'px');
      focusedDialog.classList.add('typing82');
      field.scrollIntoView({block:'nearest',behavior:'instant'});
    }
    const quick=labEl('quick88');
    const wasTyping=document.body.classList.contains('typing75');
    document.body.classList.toggle('typing75',!!keyboard && editing===sidebar);
    if (keyboard && editing===sidebar) {
      sidebar.style.setProperty('--keyboard75',(innerHeight-viewport.height)+'px');
    } else sidebar.style.removeProperty('--keyboard75');
    quick?.classList.toggle('typing75',!!keyboard && editing===quick);
    if (keyboard && editing===quick) {
      quick.style.setProperty('--keyboard-bottom75',Math.max(0,innerHeight-viewport.offsetTop-viewport.height)+'px');
      quick.style.setProperty('--keyboard-height75',viewport.height+'px');
      field.scrollIntoView({block:'nearest',behavior:'instant'});
      return;
    }
    if (quick) {
      quick.style.removeProperty('--keyboard-bottom75');
      quick.style.removeProperty('--keyboard-height75');
    }
    if (editing!==sidebar || (!keyboard && !wasTyping)) return;
    const r=field.getBoundingClientRect();
    const nav=labEl('createStepNav');
    const pinned=keyboard ? 0 : main.offsetHeight+labEl('mobileSheetHandle').offsetHeight+(nav?.offsetHeight || 0);
    const top=viewport.offsetTop+pinned+12, bottom=viewport.offsetTop+viewport.height-12;
    const delta=r.top<top ? r.top-top : Math.max(0,r.bottom-bottom);
    if (Math.abs(delta)>1) window.scrollBy({top:delta,behavior:'instant'});
  }
  function schedule() {
    if (!frame) frame=requestAnimationFrame(sync);
  }
  for (const event of ['resize','scroll']) viewport.addEventListener(event,schedule);
  document.addEventListener('focusin',schedule);
  document.addEventListener('focusout',schedule);
  phoneHeader73.addEventListener('change',schedule);
}

function initMobileSheetHandle() {
  const sidebar = labEl('studioSidebar');
  if (!sidebar || labEl('mobileSheetHandle')) return;

  const states = ['balanced', 'expanded', 'compact'];
  let curIdx = 0;

  const handle = document.createElement('button');
  handle.type = 'button';
  handle.id = 'mobileSheetHandle';
  handle.className = 'mobile-sheet-handle';
  handle.setAttribute('aria-label', 'Resize mobile editor panel');
  handle.innerHTML = '<span class="mobile-sheet-pill" aria-hidden="true"></span><span class="mobile-sheet-label">Expand editor ▴</span>';

  function applySheetState(name) {
    document.body.dataset.mobileSheet = name;
    const labels = {
      balanced: ['Expand editor ▴','編集欄を広げる ▴','展開編輯器 ▴','展开编辑器 ▴','편집기 확대 ▴','ขยายตัวแก้ไข ▴'],
      expanded: ['Show more preview ▾','プレビューを広げる ▾','放大預覽 ▾','放大预览 ▾','미리보기 확대 ▾','ขยายตัวอย่าง ▾'],
      compact: ['Balanced view ▴','標準表示 ▴','平衡檢視 ▴','平衡视图 ▴','균형 보기 ▴','มุมมองสมดุล ▴']
    };
    const label = pickLocaleLabel(labels[name]);
    handle.querySelector('.mobile-sheet-label').textContent = label;
    handle.setAttribute('aria-label', label.slice(0,-2));
    requestAnimationFrame(() => {
      if (ui.autoFit) applyFitZoom();
    });
  }

  function resizeSheet(index) {
    const main = document.querySelector('main.workbench-desk');
    if (main.classList.contains('stage-expanded')) labEl('btnExpandStage')?.click();
    curIdx = index;
    applySheetState(states[curIdx]);
  }
  handle.onclick = () => resizeSheet((curIdx + 1) % states.length);
  labEl('selStudioLang').addEventListener('change', () => {
    queueMicrotask(() => applySheetState(states[curIdx]));
  });

  // Support swipe up / down directly on the handle
  let touchStartY = null;
  handle.addEventListener('touchcancel', () => { touchStartY = null; });
  handle.addEventListener('touchstart', e => {
    touchStartY = e.touches.length === 1 ? e.touches[0].clientY : null;
  }, {passive:true});
  handle.addEventListener('touchend', e => {
    if (touchStartY === null || !e.changedTouches.length) return;
    const dy = e.changedTouches[0].clientY - touchStartY;
    touchStartY = null;
    if (Math.abs(dy) < 22) return;
    if (e.cancelable) e.preventDefault();
    resizeSheet(dy < 0 ? (curIdx === 2 ? 0 : 1) : (curIdx === 1 ? 0 : 2));
  }, {passive:false});

  // Opening a drawer releases the sticky bar. Keep it below the preview
  // even if the user opened it from deep inside an inspector.
  labEl('editTargets98').addEventListener('click', event => {
    const trigger = event.target.closest('#toggleLayers98,#studioTools');
    if (!trigger || !matchMedia('(max-width:640px) and (orientation:portrait)').matches ||
        document.body.dataset.workspace !== 'Studio' || trigger.getAttribute('aria-expanded') !== 'true') return;
    const top = document.querySelector('main.workbench-desk').getBoundingClientRect().bottom;
    const delta = handle.getBoundingClientRect().top - top;
    if (delta < -1) window.scrollBy({top:delta,behavior:'instant'});
  });
  sidebar.prepend(handle);
  applySheetState('balanced');
}

// Keep the workspace switcher on top and group secondary canvas controls on narrow desks.
function initStageViewTools() {
  const group=labEl('stageBenchGroup'), rail=labEl('stageStatusRail');
  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.id='btnStageViewMenu';
  trigger.textContent='View';
  trigger.setAttribute('popovertarget',group.id);
  rail.insertBefore(trigger,group);
  const phone = matchMedia('(max-width:760px)');
  const zoom = document.createElement('div');
  zoom.id = 'viewZoomControls';
  const controls = ['btnZoomOut','zoomLabel','btnZoomIn'].map(id => labEl(id));
  const modes = labEl('stickerViewToggle');
  modes.setAttribute('role','group');
  modes.setAttribute('aria-label',pickEnJa('Seal views','シール表示'));
  function adapt(){
    // Keep one set of buttons so listeners, pressed states and translations stay in sync.
    const compact = rail.clientWidth < 780;
    if (compact && modes.parentElement !== group) group.prepend(modes);
    if (!compact && modes.parentElement !== rail) labEl('stageZoomGroup').before(modes);
    if (phone.matches && zoom.parentElement !== group) {
      zoom.append(...controls);
      group.prepend(zoom);
    } else if (!phone.matches && zoom.parentElement) {
      labEl('panDesk').after(...controls);
      zoom.remove();
    }
    const narrow=phone.matches || rail.clientWidth<1120 || document.body.dataset.workspace === 'Create';
    trigger.hidden=!narrow;
    if(narrow)group.setAttribute('popover','auto');
    else group.removeAttribute('popover');
  }
  group.addEventListener('beforetoggle',e=>{
    if(e.newState!=='open')return;
    const rect=trigger.getBoundingClientRect();
    const above = rect.top >= innerHeight - rect.bottom;
    group.style.setProperty('--view-top', above ? 'auto' : (rect.bottom + 5) + 'px');
    group.style.setProperty('--view-bottom', above ? (innerHeight - rect.top + 5) + 'px' : 'auto');
    group.style.setProperty('--view-space', ((above ? rect.top : innerHeight - rect.bottom) - 14) + 'px');
  });
  group.addEventListener('click',e=>{
    if (!zoom.contains(e.target) && e.target.closest('button') && group.matches(':popover-open')) group.hidePopover();
  });
  phone.addEventListener('change', adapt);
  new ResizeObserver(() => requestAnimationFrame(adapt)).observe(rail);
  new MutationObserver(adapt).observe(document.body,{attributes:true,attributeFilter:['data-workspace']});
  adapt();
}

function initTouchColourBar() {
  if (labEl('touchColourBar')) return;
  const bar = document.createElement('div');
  bar.id = 'touchColourBar';
  bar.className = 'touch-colour-bar hidden';
  const swatches = [
    '#E01B24', '#C83B2B', '#FF2A55', '#DDB241', '#E5B83B', '#15A34A',
    '#0099CC', '#26466D', '#6B3D7A', '#111114', '#FAF6EE', '#FFFFFF',
  ];
  let activeInput = null;

  bar.innerHTML =
    '<div class="touch-colour-head"><span id="lblTouchColour">Quick colour</span><button type="button" id="btnCloseTouchColour">Done</button></div>' +
    '<div class="touch-colour-swatches">' +
    swatches.map((hex) => '<button type="button" class="touch-colour-swatch" data-hex="' + hex + '" style="background:' + hex + '" aria-label="' + hex + '"></button>').join('') +
    '</div>';
  document.body.append(bar);

  const hide = () => {
    activeInput = null;
    bar.classList.add('hidden');
  };
  labEl('btnCloseTouchColour').onclick = hide;
  document.addEventListener('pointerdown',e=>{
    if (activeInput && !bar.contains(e.target) && e.target !== activeInput) hide();
  },true);
  document.addEventListener('keydown',e=>{
    if (activeInput && e.key==='Escape') hide();
  });
  bar.addEventListener('click', (e) => {
    const sw = e.target.closest('.touch-colour-swatch');
    if (!sw || !activeInput) return;
    activeInput.value = sw.dataset.hex;
    activeInput.dispatchEvent(new Event('input', { bubbles: true }));
    activeInput.dispatchEvent(new Event('change', { bubbles: true }));
  });

  // On touch / narrow screens, show quick pigment swatches when focusing any colour input
  document.addEventListener('focusin', (e) => {
    if (window.innerWidth > 1023) return;
    if (!e.target || e.target.type !== 'color') return;
    if (typeof openInkLibrary === "function") return;
    activeInput = e.target;
    const lbl = e.target.closest('label')?.textContent?.trim() || 'Quick colour';
    labEl('lblTouchColour').textContent = lbl.slice(0, 28);
    bar.classList.remove('hidden');
  });
}




function getPresetFavs73(browserKey) {
  const all = readStudioPref('presetFavs73', {});
  const arr = all && Array.isArray(all[browserKey]) ? all[browserKey] : [];
  return new Set(arr.map(String));
}

function togglePresetFav73(browserKey, val) {
  const all = readStudioPref('presetFavs73', {});
  const next = all && typeof all === 'object' ? { ...all } : {};
  const set = new Set(Array.isArray(next[browserKey]) ? next[browserKey].map(String) : []);
  const key = String(val || '');
  if (!key) return false;
  let added = false;
  if (set.has(key)) set.delete(key);
  else {
    set.add(key);
    added = true;
  }
  next[browserKey] = [...set];
  writeStudioPref('presetFavs73', next);
  return added;
}

function getPresetRecents73(browserKey) {
  const all = readStudioPref('presetRecents73', {});
  return all && Array.isArray(all[browserKey]) ? all[browserKey].map(String) : [];
}

function recordPresetRecent73(browserKey, val) {
  const key = String(val || '');
  if (!browserKey || !key) return;
  const all = readStudioPref('presetRecents73', {});
  const next = all && typeof all === 'object' ? { ...all } : {};
  const cur = Array.isArray(next[browserKey]) ? next[browserKey].map(String) : [];
  next[browserKey] = [key, ...cur.filter((v) => v !== key)].slice(0, 12);
  writeStudioPref('presetRecents73', next);
}

function inferPresetCategory73(browserKey, val, label) {
  const v = String(val || '').toLowerCase();
  const l = String(label || '').toLowerCase();
  const text = v + ' ' + l;
  if (browserKey === 'sTitleFont' || browserKey === 'sKanjiFont' || browserKey === 'sBadgeFont' || browserKey === 'cHeadFont') {
    if (/(boku|mincho|shippori|zen|dela|yusei|rampart|reggae|kaise|rocknroll|hachi|potta|stick|train|dotgothic|jp|kanji|brush|callig|和|明朝|筆)/.test(text)) return 'Japanese';
    if (/(mono|plex mono|space|courier|code|tech)/.test(text)) return 'Mono & Tech';
    if (/(garamond|serif|playfair|cinzel|baskerville|georgia|classic)/.test(text)) return 'Serif & Classic';
    return 'Display & Impact';
  }
  if (browserKey === 'sBorderStyle' || browserKey === 'cPattern') {
    if (/(seigaiha|asanoha|sayagata|uroko|shippo|kanoko|yagasuri|ichimatsu|kikko|tatewaku|kumiko|raimon|shimenawa|koshi|mokko|wagara|kumo)/.test(text)) return 'Wagara';
    if (/(web|bolt|slime|kaiju|showa|flame|lightning|hazard|burst|speed|manga|retro)/.test(text)) return 'Shōwa & Kaiju';
    if (/(sakura|leaf|bamboo|pine|chrys|kiku|wave|floral|maple|cloud|vine|peony|lotus)/.test(text)) return 'Nature & Flora';
    return 'Geometric & Classic';
  }
  if (browserKey === 'sHoloStyle') {
    if (/(gold|silver|brushed|metal|brass|copper)/.test(text)) return 'Metallic';
    if (/(glitter|cosmos|sparkle|star|galaxy|sand|confetti)/.test(text)) return 'Glitter & Sparkle';
    return 'Prism & Holo';
  }
  if (browserKey === 'sCornerStyle') {
    if (/(cloud|kumo|wave|floral|sakura|fan|scroll|ornate)/.test(text)) return 'Ornate';
    if (/(raimon|fret|shrine|edo|bamboo|kamon|seigaiha)/.test(text)) return 'Traditional';
    return 'Geometric';
  }
  if (browserKey === 'cFrameStyle') {
    if (/(showa|kaiju|bolt|web|slime)/.test(text)) return 'Shōwa & Kaiju';
    if (/(raimon|shimenawa|edo|mokko|koshi|brass)/.test(text)) return 'Edo & Shrine';
    return 'Classic';
  }
  if (browserKey === 'sKamonType' || browserKey === 'cHeadEmblem') {
    if (v.startsWith('cutler33_')) return 'Cutler 1880';
    if (/(kiku|sakura|pine|bamboo|plum|ume|maple|wave|crane|butterfly|lotus|floral)/.test(text)) return 'Nature & Flora';
    return 'Clan & Classic';
  }
  if (browserKey === 'sKitThemeSelect') {
    if (/(showa|bikkuri|candy|retro|pop|arcade)/.test(text)) return 'Shōwa & Retro';
    if (/(gold|foil|makie|lacquer|brass|royal)/.test(text)) return 'Gold & Foil';
    if (/(kaiju|dark|sumi|yokai|night|oni|horror|toxic)/.test(text)) return 'Kaiju & Dark';
    return 'Shrine & Edo';
  }
  return 'Standard';
}

function attachGalleryFilter(grid, source, opts = {}) {
  const browserKey = opts.browserKey || (source && source.id) || 'preset_' + (++_gallerySeq);
  const box = document.createElement('div');
  box.className = 'gallery-filter-box';
  box.dataset.browserKey = browserKey;
  grid.before(box);

  const bar = document.createElement('section');
  bar.className = 'gallery-filter-bar';
  const search = document.createElement('input');
  search.type = 'search';
  search.id = (source && source.id ? source.id : browserKey) + 'GallerySearch';
  const count = document.createElement('output');
  count.setAttribute('aria-live', 'polite');
  bar.append(search, count);

  const catBar = document.createElement('div');
  catBar.className = 'gallery-cat-bar73';
  catBar.setAttribute('role', 'group');
  catBar.setAttribute('aria-label', 'Filter by category');

  grid.classList.add('gallery-filter-results');
  const compact = ['sBorderStyle','sCornerStyle','sKitThemeSelect','sCrestShape'].includes(browserKey);
  if (compact) box.append(grid);
  else box.append(bar, catBar, grid);

  let activeCat = 'all';
  const fold = (v) => String(v || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  function ensureTileBadges() {
    const favs = getPresetFavs73(browserKey);
    for (const b of grid.children) {
      if (b.tagName !== 'BUTTON') continue;
      const val = String(b.dataset.value || '');
      if (!b.dataset.cat) {
        const lbl = b.dataset.label || b.textContent || '';
        b.dataset.cat = inferPresetCategory73(browserKey, val, lbl);
      }
      let star = b.querySelector('.preset-fav-star73');
      if (!star && val) {
        star = document.createElement('span');
        star.className = 'preset-fav-star73';
        star.setAttribute('role', 'button');
        star.tabIndex = 0;
        star.dataset.favVal = val;
        const doToggle = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const on = togglePresetFav73(browserKey, val);
          star.textContent = on ? '★' : '☆';
          star.classList.toggle('is-fav', on);
          star.setAttribute('aria-pressed', String(on));
          filter();
        };
        star.addEventListener('click', doToggle);
        star.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') doToggle(ev);
        });
        b.append(star);
      }
      if (star) {
        const isFav = favs.has(val);
        star.textContent = isFav ? '★' : '☆';
        star.classList.toggle('is-fav', isFav);
        star.setAttribute('aria-pressed', String(isFav));
        star.title = isFav
          ? pickEnJa('Remove from favourites', 'お気に入り解除')
          : pickEnJa('Add to favourites', 'お気に入りに追加');
      }
    }
  }

  function renderCats() {
    const favs = getPresetFavs73(browserKey);
    const recents = getPresetRecents73(browserKey);
    const cats = [];
    const seen = new Set();
    for (const b of grid.children) {
      const c = b.dataset.cat;
      if (c && !seen.has(c)) {
        seen.add(c);
        cats.push(c);
      }
    }
    const items = [
      { key: 'all', label: pickEnJa('All', 'すべて') },
      { key: '__fav__', label: `★ ${favs.size}` },
      { key: '__recent__', label: `${pickEnJa('Recent', '履歴')}${recents.length ? ' ' + recents.length : ''}` },
      ...(cats.length > 1 ? cats.map((c) => ({ key: c, label: c })) : []),
    ];
    if (activeCat !== 'all' && activeCat !== '__fav__' && activeCat !== '__recent__' && !seen.has(activeCat)) {
      activeCat = 'all';
    }
    catBar.replaceChildren();
    for (const it of items) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'gallery-cat-pill73';
      pill.dataset.gcat = it.key;
      pill.setAttribute('aria-pressed', String(activeCat === it.key));
      pill.textContent = it.label;
      pill.onclick = () => {
        activeCat = it.key;
        filter();
      };
      catBar.append(pill);
    }
  }

  grid.addEventListener('click', (e) => {
    if (e.target.closest('.preset-fav-star73')) return;
    const btn = e.target.closest('button[data-value]');
    if (!btn) return;
    recordPresetRecent73(browserKey, btn.dataset.value);
    renderCats();
  });

  function filter() {
    ensureTileBadges();
    renderCats();
    search.placeholder = pickLocaleLabel(['Search presets…', 'プリセットを検索…', '搜尋預設…', '搜索预设…', '프리셋 검색…', 'ค้นหาพรีเซ็ต…']);
    search.setAttribute('aria-label', search.placeholder);
    const query = fold(search.value);
    const favs = getPresetFavs73(browserKey);
    const recents = getPresetRecents73(browserKey);
    const recentSet = new Set(recents);
    let visible = 0;
    for (const b of grid.children) {
      if (b.tagName !== 'BUTTON') continue;
      const val = String(b.dataset.value || '');
      const textBlob = fold((b.dataset.label || b.textContent || '') + ' ' + val + ' ' + (b.dataset.cat || ''));
      const qOk = !query || textBlob.includes(query);
      let cOk = true;
      if (activeCat === '__fav__') cOk = favs.has(val);
      else if (activeCat === '__recent__') cOk = recentSet.has(val);
      else if (activeCat !== 'all') cOk = b.dataset.cat === activeCat;
      b.hidden = !(qOk && cOk);
      if (!b.hidden) visible++;
    }
    let emptyEl = box.querySelector('.gallery-empty73');
    if (visible === 0 && grid.childElementCount > 0) {
      if (!emptyEl) {
        emptyEl = document.createElement('p');
        emptyEl.className = 'gallery-empty73';
        grid.after(emptyEl);
      }
      emptyEl.textContent =
        activeCat === '__fav__'
          ? pickEnJa('No favourites yet. Click ☆ on any preset.', 'お気に入りはまだありません。☆を押して登録できます。')
          : activeCat === '__recent__'
            ? pickEnJa('No recently used presets yet.', '最近使ったプリセットはまだありません。')
            : pickEnJa('No matching presets.', '一致するプリセットがありません。');
      emptyEl.hidden = false;
    } else if (emptyEl) {
      emptyEl.hidden = true;
    }
    count.textContent = visible + ' / ' + grid.childElementCount;
    grid.scrollTop = 0;
  }

  search.oninput = filter;
  search.onkeydown = (e) => {
    if (e.isComposing) return;
    if (e.key === 'Escape' && search.value) {
      e.preventDefault();
      e.stopPropagation();
      search.value = '';
      filter();
    } else if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault();
      const hit = grid.querySelector('button:not([hidden])');
      if (e.key === 'Enter') hit?.click();
      else hit?.focus();
    }
  };
  return filter;
}

function localizeOutputMenu() {
  const label = (id,values) => {labEl(id).textContent = pickLocaleLabel(values);};
  syncOutputLabels();
  const px = stickerPngPixels68(Number(labEl('selStickerRes').value) || 2048);
  const dpi = labEl('selCardDpi').value || 600;
  label('lblExportSticker',['Seal','シール','貼紙','贴纸','씰','ซีล']);
  labEl('lblExportSticker').textContent += ' · '+px+' px';
  label('lblExportCard',['Backing card','台紙','背卡','背卡','카드','การ์ด']);
  labEl('lblExportCard').textContent += ' · '+dpi+' dpi';
  label('btnQuickCardPdf',['Front + back PDF','表裏 PDF','正反面 PDF','正反面 PDF','앞뒷면 PDF','หน้าและหลัง PDF']);
  const target = activePngTarget();
  const pack = ['header-card','ofuda'].includes(target);
  labEl('quickCardFiles').hidden = !['card-front','card-back','spread'].includes(target);
  labEl('quickPackFiles').hidden = !pack;
  const faces = {
    sticker: ['Seal front','シール表','貼紙正面','贴纸正面','씰 앞면','ด้านหน้าซีล'],
    'sticker-back': ['Seal back','シール裏','貼紙背面','贴纸背面','씰 뒷면','ด้านหลังซีล'],
    pair: ['Both sides · side by side','表裏を横並び','正反面並排','正反面并排','앞뒷면 나란히','สองด้านเคียงกัน'],
    'header-card': ['Bag header','ヘッダー','吊卡','吊卡','헤더','ป้ายหัวถุง'],
    ofuda: ['Ofuda','お札','御札','御札','오후다','โอฟุดะ']
  };
  const name = faces[target] ? pickLocaleLabel(faces[target]) + ' PNG'
    : labEl(target === 'card-back' ? 'btnQuickBackPng' : 'btnQuickFrontPng').textContent;
  labEl('lblExportActive').textContent = name;
  if (pack) labEl('btnQuickExport').textContent = name;
  label('btnQuickReleaseZip',['Complete release kit…','一式を書き出す…','完整發行包…','完整发行包…','전체 출시 키트…','ชุดเผยแพร่ทั้งหมด…']);
  labEl('btnQuickReleaseZip').textContent += ' × ' + stickers.length;
}

function installArtSectionNav() {
  const card = id => labEl(id).closest('.folio-card');
  const panels = {
    'ctab-style': [
      [card('btnCardScopeShared'), 'Scope|適用範囲|範圍|范围|범위|ขอบเขต'],
      [card('cPalettePreset'), 'Palette|配色|配色|配色|색상|ชุดสี'],
      [card('cPattern'), 'Pattern|模様|圖樣|图案|패턴|ลาย'],
      [card('cFrameStyle'), 'Frame|枠|邊框|边框|테두리|กรอบ']
    ],
    'ctab-back': [
      [card('cMirrorHeader'), 'Top title|見出し|標題|标题|제목|หัวเรื่อง'],
      [card('btnAddCredit'), 'Credits|クレジット|製作資訊|制作信息|제작진|เครดิต'],
      [card('cShowQr'), 'QR|QRコード|QR 碼|二维码|QR 코드|คิวอาร์'],
      [card('cShowBarcode'), 'Barcode|バーコード|條碼|条码|바코드|บาร์โค้ด'],
      [card('cBackInfoMode'), 'Details|詳細|詳情|详情|상세|รายละเอียด'],
      [card('cFooterText'), 'Footer|フッター|頁尾|页脚|바닥글|ท้ายหน้า']
    ],
    'ctab-header': [
      [card('hcSize'), 'Format|仕様|規格|规格|형식|รูปแบบ'],
      [card('hcStampMode'), 'Stamp|印章|印章|印章|도장|ตรา'],
      [card('hcBackLayout'), 'Back|裏面|背面|背面|뒷면|ด้านหลัง'],
      [card('cOfudaStock'), 'Ofuda|お札|御札|御札|부적|ยันต์']
    ]
  };
  for (const [id, rows] of Object.entries(panels))
    installStudioSectionNav(labEl(id), rows.map(([target,names]) => [target,names.split('|')]));
  const scale = labEl('sArtScale');
  const sizes = labEl('headSizeQuickBar');
  sizes.onclick = e=>{
    if (!e.target.matches('button')) return;
    const step = +e.target.dataset.step;
    const old = scale.value;
    scale.value = step ? +old + step : DEFAULT_HEAD_SCALE;
    if (scale.value !== old) scale.dispatchEvent(new Event('input',{bubbles:true}));
  };
}

function installStudioSectionNav(pane, links) {
  const inspector = labEl('stickerPanes').parentElement;
  const scrollHost = () => pane.closest('.backing-scroll') ||
    (inspector.scrollHeight > inspector.clientHeight ? inspector : document.scrollingElement);
  const nav = document.createElement('nav');
  nav.className = 'studio-section-nav';
  nav.id = pane.id === 'stab-colors' ? 'artSectionNav' : pane.id+'-nav';
  nav.style.setProperty('--cols', links.length >= 5 ? 3 : 2);
  pane.prepend(nav);
  const [kind,key] = pane.id.split('-');
  const tab = document.querySelector('[data-'+kind+'="'+key+'"]');
  let requested = -1;
  // Compute the exposed top edge even before a sticky tab reaches its pinned position.
  function sectionInset(scroller) {
    if (scroller !== document.scrollingElement) return scroller.getBoundingClientRect().top + nav.offsetHeight;
    const tabs = tab.closest('nav') || tab.parentElement;
    const pinned = getComputedStyle(tabs).position === 'sticky';
    const stage = document.querySelector('main.workbench-desk');
    return pinned ? parseFloat(getComputedStyle(tabs).top) + tabs.offsetHeight
      : (stage && getComputedStyle(stage).position === 'sticky' ? stage.offsetHeight : 0);
  }
  function highlight(i) {
    Array.from(nav.children).forEach((b,j)=>b.setAttribute('aria-current',i===j?'location':'false'));
  }
  links.forEach(([target],i)=>{
    const b = document.createElement('button');
    b.type = 'button';
    const section = target.closest('.folio-card');
    const body = section?.querySelector(':scope > .folio-body');
    if (body?.id) b.setAttribute('aria-controls',body.id);
    b.onclick = () => {
      target.closest('.folio-card.is-collapsed')?.querySelector('.folio-collapse-btn')?.click();
      requested = i;
      const scroller = scrollHost();
      const top = sectionInset(scroller);
      scroller.scrollTop += target.getBoundingClientRect().top - top - 8;
      highlight(i);
    };
    nav.append(b);
  });

  function trackSection() {
    if (!nav.offsetWidth) return;
    const scroller = scrollHost();
    const top = sectionInset(scroller) + 12;
    let current = 0;
    links.forEach(([target],i)=>{
      if (target.offsetWidth && target.getBoundingClientRect().top <= top) current = i;
    });
    if (scroller.scrollHeight > scroller.clientHeight && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1) {
      const lastVisible = links.findLastIndex(([target]) => target.offsetWidth > 0);
      current = requested >= current ? requested : Math.max(0,lastVisible);
    }
    highlight(current);
    requested = -1;
  }
  nav.trackSection = trackSection;
  inspector.addEventListener('scroll',trackSection,{passive:true});
  window.addEventListener('scroll',trackSection,{passive:true});
  tab.addEventListener('click', () => {
    requested = -1;
    inspector.scrollTop = 0;
    highlight(0);
  });
  nav.refreshLabels = () => {
    links.forEach(([target,labels],i)=>{
      nav.children[i].textContent = pickLocaleLabel(labels);
      nav.children[i].disabled = target.closest('#artControls') !== null && labEl('artControls').classList.contains('hidden');
    });
    nav.setAttribute('aria-label',tab.textContent.trim());
  };
  highlight(0);
  nav.refreshLabels();
}


// Keep vernier range slider active-track fills synced live across sidebar & dialogs
function syncRangeTrack(el) {
  if (!el || el.type !== 'range') return;
  const min = el.min !== '' ? Number(el.min) : 0;
  const max = el.max !== '' ? Number(el.max) : 100;
  const val = Number(el.value);
  const span = max - min;
  const pct = span > 0 && Number.isFinite(val) ? Math.max(0, Math.min(100, ((val - min) / span) * 100)) : 0;
  el.style.setProperty('--range-pct', pct.toFixed(1) + '%');
}

function syncAllRangeTracks(root = document) {
  root.querySelectorAll('input[type="range"]').forEach(syncRangeTrack);
}


// Attach live copyable monospace hex readouts next to .folio-swatch color inputs
function syncColorSwatchHex(input) {
  if (!input || input.type !== 'color') return;
  const host = input.closest('.folio-swatch');
  if (!host) return;
  let wrap = input.parentElement;
  if (!wrap || !wrap.classList.contains('swatch-chip-wrap')) {
    wrap = document.createElement('span');
    wrap.className = 'swatch-chip-wrap';
    const hexBtn = document.createElement('button');
    hexBtn.type = 'button';
    hexBtn.className = 'swatch-hex-btn';
    hexBtn.title = 'Click to copy hex colour';
    hexBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const val = String(input.value || '').toUpperCase();
      if (!val) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).catch(() => {});
      }
      hexBtn.dataset.copied = '1';
      const prev = hexBtn.textContent;
      hexBtn.textContent = 'COPIED';
      setTimeout(() => {
        delete hexBtn.dataset.copied;
        hexBtn.textContent = String(input.value || prev).toUpperCase();
      }, 750);
    });
    input.parentNode.insertBefore(wrap, input);
    wrap.append(hexBtn, input);
  }
  const btn = wrap.querySelector('.swatch-hex-btn');
  if (btn && !btn.dataset.copied) {
    btn.textContent = String(input.value || '').toUpperCase();
  }
}

function syncAllColorSwatches(root = document) {
  root.querySelectorAll('.folio-swatch input[type="color"]').forEach(syncColorSwatchHex);
}

function installVisualCraftBindings() {
  if (document.body.dataset.craftUiWired) return;
  document.body.dataset.craftUiWired = '1';
  syncAllRangeTracks();
  syncAllColorSwatches();
  const onCraftControl = (e) => {
    const t = e.target;
    if (!t) return;
    if (t.type === 'range') syncRangeTrack(t);
    else if (t.type === 'color') syncColorSwatchHex(t);
  };
  document.addEventListener('input', onCraftControl, true);
  document.addEventListener('change', onCraftControl, true);
  const mo = new MutationObserver((muts) => {
    for (const m of muts) {
      for (const n of m.addedNodes) {
        if (n.nodeType !== 1) continue;
        if (n.matches && n.matches('input[type="range"]')) syncRangeTrack(n);
        else if (n.matches && n.matches('input[type="color"]')) syncColorSwatchHex(n);
        else if (n.querySelectorAll) {
          n.querySelectorAll('input[type="range"]').forEach(syncRangeTrack);
          n.querySelectorAll('.folio-swatch input[type="color"]').forEach(syncColorSwatchHex);
        }
      }
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });
}


// Compare model fields, never the first option in a menu or a saved user's artwork.
function installInspector129() {
  const resetMark = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="currentColor"><path d="M8 2 1 7l7 4-1-3c5-1 9 1 9 5 0 2-2 4-5 5 5 0 8-2 8-6 0-6-7-8-12-7Z"/></svg>';
  const defaults = {seal: makeSticker(), card: createDefaultCard()};
  const groups = [];
  const controls = document.querySelectorAll('#stickerPanes input[type=range],#cardPanes input[type=range]');
  const special = {sStarburstMode:'starburstMode',sCenterFillMode:'centerFillMode',
    cHeaderMode:'headerMode',cEggEmblem:'eggEmblem',hcSize:'hcSize',hcBackLayout:'hcBackLayout',cOfudaSize:'ofudaSize'};
  for (const [id,prop] of Object.entries(special)) {
    const el = labEl(id);
    if (el) el.inspector129 = {scope:id.startsWith('s')?'seal':'card',prop};
  }
  const model = el => el.inspector129.scope==='seal' ? stickers[ui.activeIdx] : card;
  const base = el => defaults[el.inspector129.scope][el.inspector129.prop];
  function differs(el) {
    const current = model(el)?.[el.inspector129.prop];
    return current != null && String(current).toLowerCase() !== String(base(el)).toLowerCase();
  }
  for (const range of controls) {
    const info = range.inspector129;
    const value = labEl(info?.valId || 'v'+range.id.slice(1));
    if (!value) continue;
    if (info && Number.isFinite(base(range))) range.dataset.defaultVal = String(base(range));
    value.classList.add('exact129');
    value.tabIndex = 0;
    value.setAttribute('role','button');
    value.setAttribute('aria-haspopup','dialog');
    const caption = value.closest(".folio-range-row")?.firstElementChild;
    if (caption && caption !== value && !range.hasAttribute("aria-label")) {
      caption.id ||= "caption129-"+range.id;
      range.setAttribute("aria-labelledby",caption.id);
      value.setAttribute("aria-labelledby",caption.id+" "+value.id);
    }
    value.title = pickEnJa('Enter an exact value','数値を入力');
    const edit = () => {
      if (!range.disabled) exactValue129(range,value);
    };
    value.onclick = edit;
    value.onkeydown = event => {
      if (['Enter',' '].includes(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        edit();
      }
    };
  }
  for (const section of document.querySelectorAll('.folio-card[data-card-key]')) {
    const bar = section.querySelector(':scope > .folio-bar');
    if (!bar) continue;
    const fields = [...section.querySelectorAll('input,select')].filter(el=>
      el.inspector129 && el.closest('.folio-card')===section &&
      ['range','number','color','checkbox','select-one'].includes(el.type) &&
      ['number','boolean','string'].includes(typeof base(el)));
    if (!fields.length) continue;
    const reset = document.createElement('button');
    reset.type='button';
    reset.className='folio-reset-btn reset129';
    reset.innerHTML='<span></span>' + resetMark;
    bar.append(reset);
    groups.push({bar,fields,reset});
    reset.onclick=()=>{
      const changed=fields.filter(differs);
      if (!changed.length) return;
      if (historyDebounceTimer!==null) commitHistoryNow();
      for (const el of changed) {
        model(el)[el.inspector129.prop]=base(el);
        userEditedFields.delete(el.inspector129.prop);
      }
      commitHistoryNow();
      syncAllControls();
      renderStage();
      loadActiveFonts().then(renderStage);
      toast(pickEnJa('Settings reset · Undo to restore','設定をリセットしました'));
    };
  }
  // v41.91 — Individual per-control reset buttons (only visible when that control differs from default)
  const ctrlResets91 = new Map();
  for (const { fields } of groups) {
    for (const el of fields) {
      if (ctrlResets91.has(el)) continue;
      const anchor = labEl(el.inspector129.valId) || (el.type === 'checkbox' ? null : el);
      if (!anchor || !anchor.parentElement) continue;
      const rb = document.createElement('button');
      rb.type = 'button';
      rb.className = 'ctrl-reset91';
      rb.hidden = true;
      rb.innerHTML = resetMark;
      rb.title = pickEnJa('Reset this setting to default', 'この項目を初期値に戻す');
      rb.setAttribute('aria-label', rb.title);
      rb.onclick = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (historyDebounceTimer !== null) commitHistoryNow();
        model(el)[el.inspector129.prop] = base(el);
        userEditedFields.delete(el.inspector129.prop);
        commitHistoryNow();
        syncAllControls();
        renderStage();
        loadActiveFonts().then(renderStage);
        toast(pickEnJa('Setting reset · Undo to restore', '項目を初期値に戻しました'));
      };
      anchor.after(rb);
      ctrlResets91.set(el, rb);
    }
  }

  function refresh() {
    for (const {bar,fields,reset} of groups) {
      let count=0;
      for (const el of fields) {
        const changed=differs(el);
        if (changed) count++;
        const output=labEl(el.inspector129.valId);
        (output || el).classList.toggle('changed129',changed);
        const rb = ctrlResets91.get(el);
        if (rb) rb.hidden = !changed;
      }
      reset.disabled=!count;
      reset.firstChild.textContent=count || '';
      const label=bar.querySelector('.folio-head').textContent.trim();
      reset.title=pickEnJa('Reset changed settings','変更した設定をリセット')+' · '+label+' ('+count+')';
      reset.setAttribute('aria-label',reset.title);
    }
    if (typeof window.syncContextualControls91 === 'function') window.syncContextualControls91();
  }
  window.refreshInspector129 = refresh;
  for (const id of ['stickerPanes','cardPanes']) {
    const pane=labEl(id);
    for(const type of ['input','change']) pane.addEventListener(type,refresh);
  }
  refresh();
}

function exactValue129(range,readout) {
  if (labEl('exact129')) return;
  const t=pickEnJa;
  const dialog=document.createElement('dialog');
  dialog.id='exact129';
  dialog.setAttribute('aria-labelledby','exactTitle129');
  dialog.innerHTML='<form><h3 id="exactTitle129"></h3><div><button type="button">−</button><input type="number" required aria-labelledby="exactTitle129" aria-describedby="bounds129"><button type="button">+</button></div><small id="bounds129"></small><footer><button type="button"></button><button type="button"></button><button type="submit"></button></footer></form>';
  const [minus,plus,reset,cancel,apply]=dialog.querySelectorAll('button');
  const input=dialog.querySelector('input');
  const name=readout.closest('.folio-range-row')?.firstElementChild?.textContent.trim() || range.getAttribute('aria-label') || range.id;
  dialog.querySelector('h3').textContent=name+' · '+readout.textContent;
  input.min=range.min||'0';
  input.max=range.max||'100';
  input.step=range.step||'1';
  input.value=range.value;
  dialog.querySelector('small').textContent=input.min+' – '+input.max+'   ·   '+t('Step','刻み')+' '+input.step;
  minus.onclick=()=>input.stepDown();
  plus.onclick=()=>input.stepUp();
  reset.textContent=t('Default','初期値');
  reset.onclick=()=>{input.value=range.dataset.defaultVal};
  cancel.textContent=t('Cancel','取消');
  cancel.onclick=()=>dialog.close();
  apply.textContent=t('Apply','適用');
  dialog.onkeydown=e=>e.stopPropagation();
  dialog.onclose=()=>dialog.remove();
  dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    dialog.close();
    if (+input.value===+range.value) return;
    if (historyDebounceTimer!==null) commitHistoryNow();
    range.value=input.value;
    range.dispatchEvent(new Event('input',{bubbles:true}));
    range.dispatchEvent(new Event('change',{bubbles:true}));
    if (historyDebounceTimer!==null) commitHistoryNow();
  };
  document.body.append(dialog);
  dialog.showModal();
  input.focus();
  input.select();
}

// === v41.88 — Studio Redesign (Design Lab styling, illustrated category banners, collapsible controls & quick filter) ===
const STUDIO_CATEGORY_META88 = {
  'stab-border': {
    seal: '枠',
    ink: '#203f52',
    gold: '#eacb84',
    title: ["Seal Border & Frame", "シール枠・形状", "貼紙外框與形狀", "贴纸边框与形状", "스티커 테두리와 모양", "กรอบและรูปทรงสติกเกอร์"],
    subtitle: ["Die-cut silhouette, traditional patterns & corner ornaments", "型抜き形状・和柄フレーム・角飾り", "模切輪廓、和風圖案和角飾", "模切轮廓、日式图案和角饰", "칼선, 전통 문양, 모서리 장식", "เส้นไดคัต ลายญี่ปุ่น และลายมุม"],
    art: '<rect x="16" y="10" width="68" height="44" rx="4"/><rect x="23" y="16" width="54" height="32" rx="2"/><circle cx="23" cy="16" r="3"/><circle cx="77" cy="16" r="3"/><circle cx="23" cy="48" r="3"/><circle cx="77" cy="48" r="3"/>',
  },
  'stab-text': {
    seal: '字',
    ink: '#415c43',
    gold: '#f5d595',
    title: ["Typography & Crests", "文字組み・紋章", "文字與家紋", "文字与家纹", "글자와 가문 문장", "ตัวอักษรและตราตระกูล"],
    subtitle: ["Arched title, Japanese lettering, badge number & Kamon crest", "アーチ文字・和文表記・番号バッジ・家紋", "弧形標題、日文、編號和家紋", "弧形标题、日文、编号和家纹", "곡선 제목, 일본어, 번호, 가문 문장", "ชื่อโค้ง อักษรญี่ปุ่น หมายเลข และตราตระกูล"],
    art: '<path d="M22 44 Q50 14 78 44"/><path d="M34 30h32M50 18v28"/><circle cx="26" cy="22" r="7"/>',
  },
  'stab-colors': {
    seal: '画',
    ink: '#943724',
    gold: '#f7c274',
    title: ["Artwork, Foil & Inks", "原画・箔・配色", "圖稿、箔與油墨", "图稿、箔与油墨", "그림, 박, 잉크", "ภาพ ฟอยล์ และหมึก"],
    subtitle: ["Character art cleanup, Dentōshoku pigments & foil knockout", "原画切り抜き・日本の伝統色・ホロ箔抜き", "清理圖稿、傳統色和留空區域", "清理图稿、传统色和留空区域", "그림 정리, 전통색, 박 제외 영역", "ปรับภาพ สีดั้งเดิม และส่วนเว้นฟอยล์"],
    art: '<circle cx="44" cy="32" r="18"/><path d="M36 28l5 3-5 3M52 28l-5 3 5 3M38 40q6 4 12 0"/><circle cx="72" cy="22" r="6"/><circle cx="76" cy="40" r="8"/>',
  },
  'ctab-style': {
    seal: '装',
    ink: '#583952',
    gold: '#f0bb95',
    title: ["Card Palette & Stock", "台紙配色・地紋", "背卡配色與紙材", "背卡配色与纸材", "카드 색상과 용지", "สีและกระดาษของการ์ด"],
    subtitle: ["Backing card colourways, Japanese patterns, frames & paper grain", "台紙パレット・和柄地紋・額縁・和紙質感", "配色、和風圖案、邊框和紙紋", "配色、日式图案、边框和纸纹", "색상, 일본 문양, 테두리, 종이 질감", "ชุดสี ลายญี่ปุ่น กรอบ และผิวกระดาษ"],
    art: '<rect x="22" y="10" width="24" height="44" rx="2"/><rect x="42" y="12" width="24" height="44" rx="2" transform="rotate(8 54 34)"/><circle cx="74" cy="24" r="7"/>',
  },
  'ctab-front': {
    seal: '表',
    ink: '#295959',
    gold: '#efda9f',
    title: ["Card Front & Pocket", "台紙表面・ポケット", "背卡正面與貼紙袋", "背卡正面与贴纸袋", "카드 앞면과 포켓", "ด้านหน้าการ์ดและช่องใส่สติกเกอร์"],
    subtitle: ["Header, logos, sleeve preview & sticker pocket", "ブランドヘッダー・ロゴ・スリーブ・シール枠", "標題、標誌和貼紙袋", "标题、标志和贴纸袋", "제목, 로고, 스티커 포켓", "ชื่อ โลโก้ และช่องใส่สติกเกอร์"],
    art: '<rect x="28" y="8" width="44" height="48" rx="3"/><path d="M34 16h32"/><rect x="37" y="23" width="26" height="26" rx="2"/>',
  },
  'ctab-back': {
    seal: '裏',
    ink: '#413d56',
    gold: '#f0c697',
    title: ["Card Back, Lore & QR", "台紙裏面・解説・QR", "背卡背面、故事與 QR 碼", "背卡背面、故事与二维码", "카드 뒷면, 이야기, QR 코드", "ด้านหลังการ์ด เรื่องราว และคิวอาร์โค้ด"],
    subtitle: ["Credits table, ura-seal biography, QR code & edition stamp", "クレジット・キャラクター解説・QRコード・印", "製作資訊、簡介、QR 碼和版次章", "制作信息、简介、二维码和版次章", "제작 정보, 소개, QR 코드, 판본 도장", "เครดิต ประวัติ คิวอาร์โค้ด และตรารุ่น"],
    art: '<rect x="28" y="8" width="44" height="48" rx="3"/><path d="M35 18h30M35 25h30M35 32h18"/><rect x="52" y="36" width="13" height="13"/>',
  },
  'ctab-header': {
    seal: '袋',
    ink: '#87512a',
    gold: '#ffe1a1',
    title: ["Header Card & Ofuda", "ヘッダー・御札帯", "袋頭卡與御札", "袋头卡与御札", "헤더 카드와 부적", "ป้ายหัวถุงและยันต์"],
    subtitle: ["Folded sofubi bag headers, die-cut silhouettes & Ofuda strips", "ソフビ袋ヘッダー・型抜き・封印御札ストリップ", "摺疊袋頭卡、模切形狀和御札", "折叠袋头卡、模切形状和御札", "접이식 헤더, 칼선, 부적", "ป้ายหัวถุงแบบพับ รูปทรงไดคัต และยันต์"],
    art: '<rect x="16" y="12" width="46" height="22" rx="2"/><path d="M33 18h12"/><rect x="24" y="34" width="30" height="20"/><rect x="70" y="10" width="14" height="44" rx="1"/>',
  },
};

function installStudioRedesign88() {
  const scrollBody = labEl('cardPanes')?.parentElement;
  if (!scrollBody || labEl('studioCategoryBanner88')) return;

  const banner = document.createElement('section');
  banner.id = 'studioCategoryBanner88';
  banner.className = 'studio-cat-banner88';
  banner.setAttribute('aria-labelledby', 'studioCatTitle88');
  banner.innerHTML =
    '<div class="studio-cat-hero88">' +
      '<div class="studio-cat-art88" aria-hidden="true"></div>' +
      '<div class="studio-cat-copy88">' +
        '<div class="studio-cat-title-row88"><span class="studio-cat-seal88" lang="ja" aria-hidden="true">枠</span><strong id="studioCatTitle88"></strong><span id="studioCatCount88" class="studio-cat-count88" aria-live="polite"></span></div>' +
        '<p id="studioCatSub88"></p>' +
      '</div>' +
    '</div>' +
    '<div class="studio-cat-tools88">' +
      '<input type="search" id="inpStudioFilter88" placeholder="Filter settings…" aria-label="Filter Studio settings">' +
      '<button type="button" id="btnStudioAssetLib89" title="Open unified Asset Library for this category">Assets</button>' +
      '<button type="button" id="btnStudioAdv91" aria-pressed="false" title="Show or hide advanced setting groups in this tab">Advanced</button>' +
      '<button type="button" id="btnStudioExpandAll88" title="Expand all setting groups in this tab">Expand</button>' +
      '<button type="button" id="btnStudioCollapseAll88" title="Collapse all setting groups in this tab">Collapse</button>' +
    '</div>';

  const options = banner.querySelector('.studio-cat-tools88');
  options.id = 'studioOptions';
  options.append(labEl('studioPins'));
  labEl('editTargets98').append(options);
  scrollBody.prepend(banner);

  const filterInp = labEl('inpStudioFilter88');
  const expandBtn = labEl('btnStudioExpandAll88');
  const collapseBtn = labEl('btnStudioCollapseAll88');

  const getActivePane88 = () => {
    const isCard = ui.sidebarPanel === 'card';
    const host = labEl(isCard ? 'cardPanes' : 'stickerPanes');
    if (!host) return null;
    return host.querySelector(isCard ? '.ctab-pane:not(.hidden)' : '.stab-pane:not(.hidden)');
  };

  // A search temporarily reveals matching controls without changing panel preferences.
  const revealed = new Set();
  let previousTerm = '';
  const applyStudioFilter88 = () => {
    const pane = getActivePane88();
    if (!pane) return;
    const term = String(filterInp?.value || '').trim().toLowerCase();
    const newSearch = term && term !== previousTerm;
    previousTerm = term;
    if (!term && revealed.size) {
      const collapsed = readStudioPref('collapsedCards', {});
      for (const card of revealed) {
        const closed = !!collapsed[card.dataset.cardKey];
        card.classList.toggle('is-collapsed', closed);
        card.querySelector('.folio-collapse-btn')?.setAttribute('aria-expanded', String(!closed));
      }
      revealed.clear();
    }
    const cards = [...pane.querySelectorAll(':scope > .folio-card')];
    let shown = 0;
    for (const c of cards) {
      const match = !term || c.textContent.toLowerCase().includes(term);
      c.classList.toggle('studio-filter-hide88', !match);
      if (match) {
        shown++;
        if (newSearch && c.classList.contains('is-collapsed')) {
          revealed.add(c);
          c.classList.remove('is-collapsed');
          c.querySelector('.folio-collapse-btn')?.setAttribute('aria-expanded', 'true');
        }
      }
    }

    const cntEl = labEl('studioCatCount88');
    if (cntEl) cntEl.textContent = term ? `${shown}/${cards.length}` : '';
    for (const link of pane.querySelectorAll('.studio-section-nav button[aria-controls]')) {
      const section = labEl(link.getAttribute('aria-controls'))?.closest('.folio-card');
      link.hidden = !!section?.classList.contains('studio-filter-hide88');
    }
  };

  const syncStudioCategoryBanner88 = () => {
    const pane = getActivePane88();
    if (!pane) return;
    const meta = STUDIO_CATEGORY_META88[pane.id] || STUDIO_CATEGORY_META88['stab-border'];
    banner.hidden = pane.id.startsWith('stab-');
    banner.dataset.activePane = pane.id;
    banner.style.setProperty('--studio-cat-ink', meta.ink);
    const sealEl = banner.querySelector('.studio-cat-seal88');
    if (sealEl) sealEl.textContent = meta.seal;
    const titleEl = labEl('studioCatTitle88');
    if (titleEl) titleEl.textContent = pickLocaleLabel(meta.title);
    const subEl = labEl('studioCatSub88');
    if (subEl) subEl.textContent = pickLocaleLabel(meta.subtitle);
    if (ui.mode === 'sticker-back' && pane.id === 'ctab-back' && subEl) {
      subEl.textContent = pickLocaleLabel([
        'Card defaults · Use Edit Seal Back for this seal', '台紙の設定です。個別の設定は「裏面編集」へ',
        '背卡預設值 · 此貼紙請用「編輯背面」', '背卡默认值 · 此贴纸请用「编辑背面」',
        '카드 기본값 · 이 씰은 뒷면 편집에서 수정', 'ค่าเริ่มต้นของการ์ด · เลือกแก้ไขด้านหลังเพื่อแก้สติกเกอร์นี้'
      ]);
    }
    const artEl = banner.querySelector('.studio-cat-art88');
    if (artEl) {
      artEl.innerHTML =
        `<svg viewBox="0 0 100 64" fill="none" stroke="${meta.gold}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">` +
        `<circle cx="50" cy="32" r="27" fill="${meta.gold}" fill-opacity="0.12" stroke="none"/>` +
        meta.art +
        '</svg>';
    }
    if (filterInp) {
      filterInp.placeholder = pickLocaleLabel(['Filter…', '絞り込み…', '篩選…', '筛选…', '필터…', 'กรอง…']);
      filterInp.setAttribute('aria-label', pickLocaleLabel([
        'Filter Studio settings', 'スタジオの設定を絞り込む', '篩選工作室設定',
        '筛选工作室设置', '스튜디오 설정 필터링', 'กรองการตั้งค่าสตูดิโอ'
      ]));
    }
    labEl('studioPins').textContent = pickLocaleLabel(['Pins','ピン留め','釘選','固定','고정','ปักหมุด']);
    labEl('studioTools').textContent = pickLocaleLabel(['Tools','道具','工具','工具','도구','เครื่องมือ']);
    if (pane.id === 'ctab-front' && subEl) {
      const mm = getStickerMm(), pocket = getCardPocketMetrics().width;
      subEl.textContent = pickLocaleLabel([
        `${mm} mm sticker · ${pocket} mm pocket`, `シール ${mm} mm · ポケット ${pocket} mm`,
        `貼紙 ${mm} mm · 貼紙袋 ${pocket} mm`, `贴纸 ${mm} mm · 贴纸袋 ${pocket} mm`,
        `스티커 ${mm} mm · 포켓 ${pocket} mm`, `สติกเกอร์ ${mm} มม. · ช่อง ${pocket} มม.`
      ]);
    }
    const assetsBtn = labEl('btnStudioAssetLib89');
    assetsBtn.textContent = pickLocaleLabel(['Assets','素材集','素材','素材','소재','คลังภาพ']);
    expandBtn.textContent = pickLocaleLabel(['Expand','展開','展開','展开','펼치기','ขยาย']);
    collapseBtn.textContent = pickLocaleLabel(['Collapse','折畳','收合','折叠','접기','ย่อ']);
    applyStudioFilter88();
  };
  window.syncStudioCategoryBanner88 = syncStudioCategoryBanner88;

  const setAllCardsCollapsed88 = (collapse) => {
    const pane = getActivePane88();
    if (!pane) return;
    const latest = readStudioPref('collapsedCards', {});
    pane.querySelectorAll(':scope > .folio-card').forEach((cardEl) => {
      cardEl.classList.toggle('is-collapsed', collapse);
      cardEl.querySelector('.folio-collapse-btn')?.setAttribute('aria-expanded', String(!collapse));
      const slug = cardEl.dataset.cardKey;
      if (slug) {
        if (collapse) latest[slug] = 1;
        else latest[slug] = 0;
      }
    });
    writeStudioPref('collapsedCards', latest);
    applyStudioFilter88();
  };

  const studioAssetsBtn89 = labEl('btnStudioAssetLib89');
  if (studioAssetsBtn89) {
    const paneToAssetTab = {
      'stab-border': 'borders',
      'stab-text': 'crests',
      'stab-colors': 'artwork',
      'stab-background': 'materials',
      'stab-shape': 'borders',
      'ctab-style': 'patterns',
      'ctab-front': 'logos',
      'ctab-back': 'palettes',
      'ctab-header': 'materials',
    };
    studioAssetsBtn89.onclick = () => {
      const pane = getActivePane88();
      const tab = (pane && paneToAssetTab[pane.id]) || 'artwork';
      if (typeof openAssetLibrary89 === 'function') openAssetLibrary89(tab);
    };
  }
  const menuAssetBtn89 = labEl('btnMenuAssetLib89');
  if (menuAssetBtn89) {
    menuAssetBtn89.onclick = () => {
      labEl('menuFilesPopover')?.hidePopover?.();
      if (typeof openAssetLibrary89 === 'function') openAssetLibrary89('artwork');
    };
  }
  if (expandBtn) expandBtn.onclick = () => setAllCardsCollapsed88(false);
  if (collapseBtn) collapseBtn.onclick = () => setAllCardsCollapsed88(true);
  if (filterInp) {
    filterInp.oninput = applyStudioFilter88;
    filterInp.onkeydown = (e) => {
      if (e.key === 'Escape' && filterInp.value) {
        e.preventDefault();
        e.stopPropagation();
        filterInp.value = '';
        applyStudioFilter88();
      }
    };
  }

  // Keep banner synced when switching tabs, Seal/Card target, or toggling individual cards
  document.querySelectorAll('#stickerTabsNav .stab-btn, #cardTabsNav .ctab-btn, #btnSideSticker, #btnSideCard').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      if (filterInp && filterInp.value) filterInp.value = '';
      requestAnimationFrame(() => {
        syncStudioCategoryBanner88();
        // Leave programmatic jumps to a specific setting in control of scrolling.
        if (!event.isTrusted || !phoneHeader73.matches || !btn.matches('.stab-btn,.ctab-btn')) return;
        const top = labEl('mobileSheetHandle').getBoundingClientRect().bottom;
        const delta = scrollBody.getBoundingClientRect().top - top - btn.parentElement.offsetHeight;
        if (delta < 0) window.scrollBy(0, delta);
      });
    });
  });
  scrollBody.addEventListener('click', (e) => {
    if (e.target.closest('.folio-collapse-btn')) requestAnimationFrame(applyStudioFilter88);
  });

  syncStudioCategoryBanner88();
  syncStudioHints(Math.max(0, STUDIO_LANGS.indexOf(studioLang)));
}


// === v41.91 — Contextual Controls (relevant settings, collapsed advanced groups & per-control resets) ===
const ADVANCED_CARD_TITLES91 = [
  'named style presets',
  'spot white underbase',
  'social & promo exports',
  'optional footer edition line',
  '1:1 home scissor proof sheet',
  'tuck-box / blind-box dieline',
  'quick header card exports',
];

function installContextualControls91() {
  const savedCollapsed = readStudioPref('collapsedCards', {});
  const seenAdv = readStudioPref('advancedCardsInit91', {});
  let changedInit = false;

  document.querySelectorAll('#stickerPanes .folio-card[data-card-key], #cardPanes .folio-card[data-card-key]').forEach((cardEl) => {
    const head = cardEl.querySelector(':scope > .folio-bar .folio-head');
    if (!head) return;
    const lower = head.textContent.trim().toLowerCase();
    const isAdv = ADVANCED_CARD_TITLES91.some((k) => lower.includes(k));
    if (!isAdv) return;
    cardEl.dataset.advanced91 = '1';
    if (!head.querySelector('.adv-tag91')) {
      const tag = document.createElement('span');
      tag.className = 'adv-tag91';
      tag.textContent = pickEnJa('Advanced', '詳細');
      head.append(tag);
    }
    const slug = cardEl.dataset.cardKey;
    if (slug && !seenAdv[slug]) {
      seenAdv[slug] = 1;
      changedInit = true;
      if (!Object.prototype.hasOwnProperty.call(savedCollapsed, slug)) {
        savedCollapsed[slug] = 1;
        cardEl.classList.add('is-collapsed');
        cardEl.querySelector('.folio-collapse-btn')?.setAttribute('aria-expanded', 'false');
      }
    }
  });
  if (changedInit && writeStudioPref('collapsedCards', savedCollapsed)) {
    writeStudioPref('advancedCardsInit91', seenAdv);
  }

  const advBtn = labEl('btnStudioAdv91');
  const getActivePane91 = () => {
    const isCard = ui.sidebarPanel === 'card';
    const host = labEl(isCard ? 'cardPanes' : 'stickerPanes');
    return host ? host.querySelector(isCard ? '.ctab-pane:not(.hidden)' : '.stab-pane:not(.hidden)') : null;
  };

  const syncAdvBtn91 = () => {
    if (!advBtn) return;
    const pane = getActivePane91();
    const advCards = pane ? [...pane.querySelectorAll(':scope > .folio-card[data-advanced91="1"]')] : [];
    advBtn.hidden = !advCards.length;
    if (!advCards.length) return;
    const anyOpen = advCards.some((c) => !c.classList.contains('is-collapsed'));
    advBtn.setAttribute('aria-pressed', String(anyOpen));
    advBtn.textContent = pickLocaleLabel(['Advanced','詳細','進階','高级','고급','ขั้นสูง']) + (anyOpen ? ' ✓' : '');
  };

  if (advBtn) {
    advBtn.onclick = () => {
      const pane = getActivePane91();
      if (!pane) return;
      const advCards = [...pane.querySelectorAll(':scope > .folio-card[data-advanced91="1"]')];
      if (!advCards.length) return;
      const shouldOpen = advCards.every((c) => c.classList.contains('is-collapsed'));
      const latest = readStudioPref('collapsedCards', {});
      advCards.forEach((c) => {
        c.classList.toggle('is-collapsed', !shouldOpen);
        c.querySelector('.folio-collapse-btn')?.setAttribute('aria-expanded', String(shouldOpen));
        const slug = c.dataset.cardKey;
        if (slug) {
          if (shouldOpen) delete latest[slug];
          else latest[slug] = 1;
        }
      });
      writeStudioPref('collapsedCards', latest);
      syncAdvBtn91();
      window.syncStudioCategoryBanner88?.();
    };
  }

  // Contextual visibility for mode/state-dependent controls
  function syncContextualControls91() {
    const s = stickers[ui.activeIdx];
    const isHolo = Boolean(s && s.backdrop === 'holo');
    const foilCard = labEl('sWhiteFoilKnockout')?.closest('.folio-card');
    if (foilCard) foilCard.dataset.contextMuted91 = String(!isHolo);

    const qrOn = Boolean(card && card.showQr);
    for (const id of ['cQrStyle', 'cQrSize', 'cQrUrl']) {
      const row = labEl(id)?.closest('div, label');
      if (row && id !== 'cQrUrl') row.classList.toggle('ctx-dim91', !qrOn);
    }
    syncAdvBtn91();
  }
  window.syncContextualControls91 = syncContextualControls91;

  document.querySelectorAll('#stickerTabsNav .stab-btn, #cardTabsNav .ctab-btn, #btnSideSticker, #btnSideCard').forEach((b) => {
    b.addEventListener('click', () => requestAnimationFrame(syncContextualControls91));
  });
  syncContextualControls91();
}

function renderSeriesChoices(manage) {
  const list = labEl('seriesChoices');
  const focused = list.contains(document.activeElement);
  const production = document.body.dataset.workspace === 'Production';
  labEl('seriesStudioActions').hidden = production;
  labEl('seriesPrintActions').hidden = !production;
  list.replaceChildren(...stickers.map((st, i) => seriesDesignButton(st, i, manage ? 'order' : 'choice')));
  if (manage) {
    labEl('seriesEarlier').disabled = ui.activeIdx === 0;
    labEl('seriesLater').disabled = ui.activeIdx === stickers.length - 1;
    for (const id of ['btnComparePair', 'btnSyncAllCards', 'btnDelCard'])
      labEl(id).disabled = stickers.length < 2;
    const syncStyle = labEl('btnSyncAllCards');
    syncStyle.hidden = stickers.length < 2;
    syncStyle.textContent = pickLocaleLabel(I18N_ID_MAP.btnSyncAllCards) + ' (' + (stickers.length - 1) + ')';
    const active = list.children[ui.activeIdx];
    if (focused) active.focus();
    active.scrollIntoView({block:'nearest'});
  }
}

function installSeriesSelector() {
  const menu = labEl('menuSeriesPopover'), trigger = labEl('btnSeriesMenu');
  const manager = labEl('seriesManager'), list = labEl('seriesChoices');
  enableSeriesOrdering(list);
  enableSeriesOrdering(labEl('seriesStrip'));
  function align() {
    const rect = trigger.getBoundingClientRect();
    const below = innerHeight - rect.bottom - 14, above = rect.top - 14;
    const up = below < 320 && above > below;
    menu.style.maxHeight = Math.max(0, up ? above : below) + 'px';
    menu.style.top = up ? 'auto' : rect.bottom + 6 + 'px';
    menu.style.bottom = up ? innerHeight - rect.top + 6 + 'px' : 'auto';
    menu.style.left = Math.max(8, Math.min(rect.left, innerWidth - 8 - Math.min(340, innerWidth - 16))) + 'px';
  }
  menu.addEventListener('beforetoggle', e => {
    if (e.newState !== 'open') return;
    renderSeriesChoices(false);
    align();
  });
  menu.addEventListener('toggle', () => {
    if (menu.matches(':popover-open')) list.children[ui.activeIdx]?.focus();
    else if (!manager.open) list.replaceChildren();
  });
  function realign() {
    if (menu.matches(':popover-open')) align();
  }
  window.addEventListener('resize', realign);
  labEl('menuFilesPopover').addEventListener('scroll', realign);
  list.addEventListener('keydown', e => {
    const i = Number(e.target.closest('[data-sidx]')?.dataset.sidx);
    const dest = {ArrowDown:i+1, ArrowUp:i-1, Home:0, End:stickers.length-1}[e.key];
    if (!Number.isInteger(dest)) return;
    e.preventDefault();
    e.stopPropagation();
    list.children[Math.max(0, Math.min(stickers.length-1, dest))].focus();
  });
  menu.addEventListener('click', e => {
    if (!e.target.closest('button')) return;
    menu.hidePopover();
    if (trigger.closest('#phoneTools73')) {
      labEl('menuFilesPopover').hidePopover();
      labEl('btnHeaderMenu').focus();
    } else trigger.focus();
  }, true);
  labEl('btnManageSeries').onclick = () => {
    labEl('seriesOrder').append(list);
    list.setAttribute('aria-labelledby','seriesHeading');
    manager.showModal();
    renderSeriesChoices(true);
    list.children[ui.activeIdx].focus();
  };
  function restoreList() {
    if (!manager.contains(list)) return;
    list.replaceChildren();
    labEl('lblSeriesPlates').after(list);
    list.setAttribute('aria-labelledby','lblSeriesPlates');
  }
  manager.addEventListener('close', restoreList);
  manager.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || button.closest('#savedSealStyles') || list.contains(button) || ['seriesEarlier','seriesLater'].includes(button.id)) return;
    manager.close();
    restoreList();
  }, true);
  labEl('seriesEarlier').onclick = () => moveSeriesDesign(ui.activeIdx, ui.activeIdx - 1);
  labEl('seriesLater').onclick = () => moveSeriesDesign(ui.activeIdx, ui.activeIdx + 1);
  labEl('seriesRun').onclick = () => labEl('btnProdPrintRun').click();
  labEl('seriesSheets').onclick = () => openPressOutput('sheets');
  labEl('seriesKit').onclick = () => openPressOutput('kit');
}
