'use strict';

// Workspace preferences stay local. Neither resizing nor focusing changes the print data.
function installDeskChrome() {
  registerVisualGallery('sTitleFont', 'sumFontGallery');
  registerVisualGallery('sBorderStyle', 'sumBorderGallery');
  registerVisualGallery('cPattern', 'sumPatternGallery');
  initCollapsibleFolioCards92();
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
    return px;
  };
  const restore = () => size(readStudioPref('sidebarWidth', 356));
  restore();
  window.addEventListener('resize', restore);
  grip.onpointerdown = (e) => {
    if (e.button !== 0) return;
    grip.setPointerCapture(e.pointerId);
    page.classList.add('is-resizing-sidebar');
  };
  grip.onpointermove = (e) => {
    if (grip.hasPointerCapture(e.pointerId)) size(e.clientX);
  };
  grip.onlostpointercapture = () => {
    page.classList.remove('is-resizing-sidebar');
    writeStudioPref('sidebarWidth', Number(grip.getAttribute('aria-valuenow')));
  };
  grip.ondblclick = () => writeStudioPref('sidebarWidth', size(356));
  grip.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const width = Number(grip.getAttribute('aria-valuenow'));
    writeStudioPref(
      'sidebarWidth',
      size(e.key === 'Home' ? 320 : e.key === 'End' ? 560 : width + (e.key === 'ArrowLeft' ? -16 : 16))
    );
  };

  const focus = labEl('btnFocusStage');
  function setFocus(on) {
    page.classList.toggle('is-stage-focused', on);
    focus.setAttribute('aria-pressed', String(on));
    requestAnimationFrame(applyFitZoom);
  }
  focus.onclick = () => setFocus(!page.classList.contains('is-stage-focused'));
  document.addEventListener(
    'keydown',
    (e) => {
      if (
        e.key === 'Escape' &&
        page.classList.contains('is-stage-focused') &&
        !document.querySelector('dialog[open],:popover-open')
      )
        setFocus(false);
    },
    true
  );

  for (const menu of document.querySelectorAll('.header-popover')) {
    const trigger = document.querySelector('[popovertarget="' + menu.id + '"]');
    function align() {
      const rect = trigger.getBoundingClientRect();
      const maxW = Math.min(260, Math.max(180, innerWidth - 16));
      menu.style.maxWidth = maxW + 'px';
      menu.style.top = Math.min(innerHeight - 120, Math.max(8, rect.bottom + 6)) + 'px';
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
      if (!item) return;
      menu.hidePopover();
      if (item.dataset.output) labEl(item.dataset.output).click();
    });
  }
  installSidebarUx();
  installVisualGalleries();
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
  const fonts = id === 'sTitleFont';
  const filter = attachGalleryFilter(grid, source);
  function sync() {
    for (const item of grid.children) {
      item.setAttribute('aria-pressed', String(item.dataset.value === source.value));
      if (fonts) item.firstElementChild.textContent = labEl('sTitleText').value || '箔';
    }
  }
  function paint() {
    if (!panel.open) return;
    lang = studioLang;
    grid.replaceChildren();
    for (const option of source.options) {
      const value = option.value;
      if (!value || value === 'none' || value === 'match') continue;
      if (fonts && !Object.hasOwn(localFontFaces, value) && !LOCAL_FONTS.some((f) => f.family === value))
        continue;
      const button = makeLabButton(option.textContent, () => {
        source.value = value;
        source.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
      });
      button.type = 'button';
      button.dataset.value = value;
      if (fonts) {
        const sample = document.createElement('span');
        sample.style.fontFamily = JSON.stringify(value);
        sample.style.fontWeight = findFont(value, TITLE_FONTS).weight;
        button.prepend(sample);
      } else button.prepend(renderPatternQuickStrip(value));
      grid.append(button);
    }
    sync();
    filter();
    const current = grid.querySelector('[aria-pressed=true]');
    if (current) grid.scrollTop = current.offsetTop - grid.offsetTop;
  }
  panel.ontoggle = paint;
  source.addEventListener('change', sync);
  if (fonts) labEl('sTitleText').addEventListener('input', sync);
  panel.refreshGallery = () => {
    if (panel.open) lang === studioLang ? sync() : paint();
  };
  return panel;
}


// Collapsible sections, per-section resets, pinned tools, and tactile feedback
function installSidebarUx() {
  initCollapsibleCards();
  installArtSectionNav();
  initPinnedTools();
  initDestructiveAndFeedback();
}

function initCollapsibleCards() {
  const collapsedMap = readStudioPref('collapsedCards', {});
  const cards = document.querySelectorAll('#stickerPanes .folio-card, #cardPanes .folio-card');
  cards.forEach((cardEl, idx) => {
    const head = cardEl.querySelector(':scope > .folio-head, :scope > .flex > .folio-head');
    if (!head || cardEl.dataset.collapsibleReady) return;
    cardEl.dataset.collapsibleReady = '1';

    const pane = cardEl.closest('.stab-pane, .ctab-pane');
    const titleText = head.textContent.trim();
    const slug = (pane ? pane.id + ':' : '') + titleText.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + idx;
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
    cardEl.append(bodyWrap);

    const headerBar = document.createElement('div');
    headerBar.className = 'folio-bar';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'folio-collapse-btn';
    toggleBtn.setAttribute('aria-expanded', collapsedMap[slug] ? 'false' : 'true');
    toggleBtn.title = 'Expand or collapse ' + titleText;
    toggleBtn.innerHTML = '<svg class="folio-chev" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5L6 7.5L9 4.5"/></svg>';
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

    // Add a subtle per-section reset button when the section edits sticker/card fields
    const resettable = Array.from(bodyWrap.querySelectorAll('input[id], select[id], textarea[id]')).filter(
      (el) => el.type !== 'file' && el.type !== 'hidden' && el.type !== 'search' && /^(s|c|hc)[A-Z]/.test(el.id)
    );
    if (resettable.length) {
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'folio-reset-btn';
      resetBtn.title = 'Reset ' + titleText + ' to defaults';
      resetBtn.setAttribute('aria-label', 'Reset ' + titleText);
      resetBtn.textContent = '↺';
      resetBtn.onclick = (e) => {
        e.stopPropagation();
        resetSectionControls(resettable, titleText);
      };
      headerBar.append(resetBtn);
    }

    cardEl.prepend(headerBar);
    if (collapsedMap[slug]) cardEl.classList.add('is-collapsed');
    toggleBtn.setAttribute('aria-expanded',String(!collapsedMap[slug]));

    toggleBtn.onclick = () => {
      const isNowCollapsed = cardEl.classList.toggle('is-collapsed');
      toggleBtn.setAttribute('aria-expanded', String(!isNowCollapsed));
      const latest = readStudioPref('collapsedCards', {});
      if (isNowCollapsed) latest[slug] = 1;
      else delete latest[slug];
      writeStudioPref('collapsedCards', latest);
    };
  });
}

function resetSectionControls(controls, sectionLabel) {
  let changed = 0;
  for (const el of controls) {
    if (el.type === 'checkbox') {
      if (el.checked !== el.defaultChecked) {
        el.checked = el.defaultChecked;
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed++;
      }
    } else if (el.tagName === 'SELECT') {
      const defOpt = Array.from(el.options).find((o) => o.defaultSelected) || el.options[0];
      if (defOpt && el.value !== defOpt.value) {
        el.value = defOpt.value;
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed++;
      }
    } else {
      const defVal = el.dataset.defaultVal !== undefined ? el.dataset.defaultVal : el.defaultValue;
      if (defVal !== undefined && el.value !== defVal) {
        el.value = defVal;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed++;
      }
    }
  }
  if (changed > 0) {
    commitHistoryNow();
    toast('Reset ' + sectionLabel);
  } else {
    toast(sectionLabel + ' already at defaults');
  }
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
  const DEFAULT_PINS = ['Collections', 'Foil', 'Layers', 'Layout check'];

  const bar = document.createElement('div');
  bar.id = 'pinnedToolsBar';
  bar.className = 'pinned-bar';
  bar.innerHTML =
    '<div class="pinned-row"><span class="pinned-lbl" title="Quick-access pinned Design Lab tools">Pinned</span><div id="pinnedChips" class="pinned-chips"></div><button type="button" id="btnEditPins" class="pinned-edit-btn" title="Pin or unpin Design Lab tools" aria-expanded="false">+ Pin</button></div><div id="pinToolsPicker" class="pinned-picker hidden"></div>';
  switcher.after(bar);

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
  for (const id of ['btnDelCard', 'btnResetStudio', 'btnResetPlate', 'btnResetBackingCard', 'btnClearHead', 'btnClearAllHeads']) {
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

  const menu = labEl('menuFilesPopover');
  const toggleBtn = labEl('btnToggleTheme');
  if (!menu || !toggleBtn || labEl('appearanceControlsBox')) return;

  const box = document.createElement('div');
  box.id = 'appearanceControlsBox';
  box.className = 'appearance-box';
  box.innerHTML =
    '<div class="appearance-title">Interface Theme</div>' +
    '<div class="theme-picker-grid">' +
    '<button type="button" class="theme-picker-chip" data-theme-pick="washi"><i style="background:#f5efe3;border-color:#9e3023"></i><span>Washi 和紙</span></button>' +
    '<button type="button" class="theme-picker-chip" data-theme-pick="sumi"><i style="background:#1b1a18;border-color:#d6a842"></i><span>Sumi 墨</span></button>' +
    '<button type="button" class="theme-picker-chip" data-theme-pick="shiro"><i style="background:#ffffff;border-color:#b52820"></i><span>Shiro 白</span></button>' +
    '<button type="button" class="theme-picker-chip" data-theme-pick="aizome"><i style="background:#132238;border-color:#8eb2db"></i><span>Aizome 藍染</span></button>' +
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

  toggleBtn.after(box);
  applyStudioTheme();
  applyDensity(readStudioPref('uiDensity', 'standard'));
  applyTextSize(readStudioPref('uiTextSize', 'default'));
}


// Mobile & tablet layout: bottom nav, expandable editing sheet, fullscreen preview & touch colour bar
function installMobileTabletUx() {
  initMobileSheetHandle();
  initStageViewTools();

  initTouchColourBar();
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
    const lbl = handle.querySelector('.mobile-sheet-label');
    if (lbl) {
      lbl.textContent =
        name === 'expanded'
          ? 'Show more preview ▾'
          : name === 'compact'
            ? 'Balanced view ▴'
            : 'Expand editor ▴';
    }
    translateLabDom();
    requestAnimationFrame(() => {
      if (ui.autoFit) applyFitZoom();
    });
  }

  handle.onclick = () => {
    curIdx = (curIdx + 1) % states.length;
    applySheetState(states[curIdx]);
  };

  // Support swipe up / down directly on the handle
  let touchStartY = null;
  handle.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 1) touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );
  handle.addEventListener(
    'touchend',
    (e) => {
      if (touchStartY === null || !e.changedTouches.length) return;
      const dy = e.changedTouches[0].clientY - touchStartY;
      touchStartY = null;
      if (Math.abs(dy) < 22) return;
      if (dy < 0) curIdx = 1; // swipe up -> expand editor
      else curIdx = curIdx === 1 ? 0 : 2; // swipe down -> balanced then compact
      applySheetState(states[curIdx]);
    },
    { passive: true }
  );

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
  function adapt(){
    const narrow=rail.clientWidth<830;
    trigger.hidden=!narrow;
    if(narrow)group.setAttribute('popover','auto');
    else group.removeAttribute('popover');
  }
  group.addEventListener('beforetoggle',e=>{
    if(e.newState!=='open')return;
    const rect=trigger.getBoundingClientRect();
    group.style.setProperty('--view-bottom', Math.max(8,innerHeight-rect.top+5)+'px');
  });
  group.addEventListener('click',e=>{
    if(e.target.closest('button')&&group.matches(':popover-open'))group.hidePopover();
  });
  new ResizeObserver(adapt).observe(rail);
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




function attachGalleryFilter(grid, source) {
  const box = document.createElement('div');
  box.className = 'gallery-filter-box';
  grid.before(box);
  const bar = document.createElement('section');
  bar.className = 'gallery-filter-bar';
  const search = document.createElement('input');
  search.type = 'search';
  search.id = source.id + 'GallerySearch';
  const count = document.createElement('output');
  count.setAttribute('aria-live','polite');
  bar.append(search,count);
  grid.classList.add('gallery-filter-results');
  box.append(bar,grid);
  const fold = v => v.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  function filter() {
    search.placeholder = pickLocaleLabel(['Filter previews','プレビューを検索','篩選預覽','筛选预览','미리보기 검색','ค้นหาตัวอย่าง']);
    search.setAttribute('aria-label',search.placeholder);
    const query = fold(search.value);
    let visible = 0;
    for (const b of grid.children) {
      const label = b.lastChild?.textContent || '';
      b.hidden = !fold(label+' '+b.dataset.value).includes(query);
      if (!b.hidden) visible++;
    }
    count.textContent = visible+' / '+grid.childElementCount;
    grid.scrollTop = 0;
  }
  search.oninput = filter;
  search.onkeydown = e => {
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
  const px = labEl('selStickerRes').value || 2048;
  const dpi = labEl('selCardDpi').value || 600;
  label('lblExportSticker',['Seal','シール','貼紙','贴纸','씰','ซีล']);
  labEl('lblExportSticker').textContent += ' · '+px+' px';
  label('lblExportCard',['Backing card','台紙','背卡','背卡','카드','การ์ด']);
  labEl('lblExportCard').textContent += ' · '+dpi+' dpi';
  label('lblExportSeries',['Series','シリーズ','系列','系列','시리즈','ซีรีส์']);
  labEl('lblExportSeries').textContent += ' × '+stickers.length;
  label('btnQuickStickerSvg',['Seal SVG','シール SVG','貼紙 SVG','贴纸 SVG','씰 SVG','ซีล SVG']);
  label('btnQuickCardPdf',['Front + back PDF','表裏 PDF','正反面 PDF','正反面 PDF','앞뒷면 PDF','หน้าและหลัง PDF']);
  const ids = {sticker:'btnQuickStickerPng','card-back':'btnQuickBackPng'};
  const outputMode = ui.mode==='sticker' && ui.stickerCompare && ui.selCompareFace
    ? (ui.selCompareFace===2 ? 'card-back' : 'card-front') : ui.mode;
  const name = ui.mode==='sticker-back' ? pickEnJa('Seal Back PNG','シール裏面 PNG')
    : ui.mode==='header-card' ? pickEnJa('Bag header PNG','ヘッダー PNG')
    : ui.mode==='ofuda' ? pickEnJa('Ofuda PNG','お札 PNG')
    : labEl(ids[outputMode] || 'btnQuickFrontPng').textContent;
  labEl('lblExportActive').textContent = name;
  labEl('btnQuickExport').hidden = !['header-card','ofuda'].includes(ui.mode);
}

function installArtSectionNav() {
  const pane = labEl('stab-colors');
  const links = [
    [pane.querySelector('.folio-card'), ['Inks','配色','配色','配色','색상','สี']],
    [labEl('artDropZone').closest('.folio-card'), ['Heads','原画','頭像','头像','머리','หัว']],
    [labEl('headPlacementCard'), ['Position','配置','位置','位置','배치','ตำแหน่ง']],
    [labEl('artControls').querySelector('#sArtBgTol').closest('.folio-subbox'), ['Cleanup','切り抜き','去背','去背','배경 제거','ลบพื้นหลัง']],
    [labEl('sArtVinylFilter').closest('.folio-subbox'), ['Finish','質感','質感','质感','마감','พื้นผิว']],
    [labEl('sCenterFillMode').closest('.folio-card'), ['Background','背景','背景','背景','배경','พื้นหลัง']]
  ];
  installStudioSectionNav(pane, links);
  const card = id => labEl(id).closest('.folio-card');
  const panels = {
    'stab-border': [
      [card('sKitThemeSelect'), 'Themes|テーマ|主題|主题|테마|ธีม'],
      [card('sStylePresetName'), 'Presets|プリセット|預設|预设|프리셋|ค่าที่ตั้งไว้'],
      [card('sBorderStyle'), 'Borders|枠|邊框|边框|테두리|กรอบ'],
      [labEl('sDieCutShape').parentElement.parentElement, 'Shape|形状|形狀|形状|모양|รูปทรง'],
      [labEl('sCornerStyle').parentElement, 'Corners|四隅|角飾|角饰|모서리|มุม'],
      [labEl('sBorderW').parentElement.parentElement, 'Width|太さ|寬度|宽度|너비|ความกว้าง']
    ],
    'stab-text': [
      [card('sTitleText'), 'Name|名前|名稱|名称|이름|ชื่อ'],
      [labEl('sArch').parentElement.parentElement, 'Spacing|字間・位置|字距|字距|간격|ระยะห่าง'],
      [card('sCrestMode'), 'Crest|紋|紋章|纹章|문장|ตรา'],
      [card('sBadgeNum'), 'Number|番号|編號|编号|번호|หมายเลข'],
      [labEl('sShowPlate').closest('label') || labEl('sShowPlate').parentElement, 'Caption|銘板|標牌|铭牌|명판|ป้ายชื่อ'],
      [card('inpLocalFont'), 'Load font|書体追加|載入字型|加载字体|글꼴 추가|เพิ่มฟอนต์']
    ],
    'ctab-style': [
      [card('btnCardScopeShared'), 'Scope|適用範囲|範圍|范围|범위|ขอบเขต'],
      [card('cPalettePreset'), 'Palette|配色|配色|配色|색상|ชุดสี'],
      [card('cPattern'), 'Pattern|模様|圖樣|图案|패턴|ลาย'],
      [card('cFrameStyle'), 'Frame|枠|邊框|边框|테두리|กรอบ']
    ],
    'ctab-front': [
      [card('cHeaderMode'), 'Header|見出し|標題|标题|제목|หัวเรื่อง'],
      [card('fitPocket24'), 'Pocket|貼付位置|貼紙位置|贴纸位置|스티커 위치|ตำแหน่งสติกเกอร์']
    ],
    'ctab-back': [
      [card('cMirrorHeader'), 'Header|見出し|標題|标题|제목|หัวเรื่อง'],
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
      [card('cOfudaStock'), 'Ofuda|お札|御札|御札|부적|ยันต์'],
      [card('btnExpHeaderPng2'), 'Export|書き出し|匯出|导出|내보내기|ส่งออก']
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
  const scrollHost = () => inspector.scrollHeight > inspector.clientHeight ? inspector : document.scrollingElement;
  const nav = document.createElement('nav');
  nav.className = 'studio-section-nav';
  nav.id = pane.id === 'stab-colors' ? 'artSectionNav' : pane.id+'-nav';
  nav.style.setProperty('--cols', links.length===6 ? 3 : 2);
  pane.prepend(nav);
  const [kind,key] = pane.id.split('-');
  const tab = document.querySelector('[data-'+kind+'="'+key+'"]');
  let requested = -1;
  function highlight(i) {
    Array.from(nav.children).forEach((b,j)=>b.setAttribute('aria-current',i===j?'location':'false'));
  }
  links.forEach(([target],i)=>{
    const b = document.createElement('button');
    b.type = 'button';
    b.onclick = () => {
      target.closest('.folio-card.is-collapsed')?.querySelector('.folio-collapse-btn')?.click();
      requested = i;
      const scroller = scrollHost();
      const top = scroller === inspector ? inspector.getBoundingClientRect().top : 0;
      scroller.scrollTop += target.getBoundingClientRect().top - top - nav.offsetHeight - 8;
      highlight(i);
    };
    nav.append(b);
  });

  function trackSection() {
    if (!pane.offsetWidth) return;
    const scroller = scrollHost();
    const top = nav.getBoundingClientRect().bottom + 12;
    let current = 0;
    links.forEach(([target],i)=>{
      if (target.offsetWidth && target.getBoundingClientRect().top <= top) current = i;
    });
    if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1)
      current = requested >= current ? requested : links.length - 1;
    highlight(current);
    requested = -1;
  }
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


// Collapsible Studio tool groups with persisted workspace preferences (v40.92)
function initCollapsibleFolioCards92() {
  const savedRaw = readStudioPref('collapsedCards92', {});
  const collapsedMap = savedRaw && typeof savedRaw === 'object' ? { ...savedRaw } : {};
  const panes = document.querySelectorAll('#stickerPanes .folio-card, #cardPanes .folio-card');
  let seq = 0;
  panes.forEach((cardEl) => {
    const head = cardEl.querySelector(':scope > .folio-head, :scope > .folio-head-sumi, :scope > div:first-child > .folio-head, :scope > div:first-child > .folio-head-sumi');
    if (!head || head.dataset.collapseBound92) return;
    head.dataset.collapseBound92 = '1';
    const paneId = cardEl.closest('.stab-pane, .ctab-pane')?.id || 'pane';
    const key = paneId + ':' + (head.textContent || '').trim().slice(0, 32) + ':' + seq++;
    cardEl.dataset.cardKey92 = key;
    head.classList.add('folio-head-collapsible92');
    head.setAttribute('role', 'button');
    head.setAttribute('tabindex', '0');
    const apply = (isCollapsed) => {
      cardEl.classList.toggle('is-collapsed92', !!isCollapsed);
      head.setAttribute('aria-expanded', String(!isCollapsed));
    };
    apply(!!collapsedMap[key]);
    const toggle = (e) => {
      if (e.target.closest('button, select, input, a')) return;
      const next = !cardEl.classList.contains('is-collapsed92');
      apply(next);
      if (next) collapsedMap[key] = true;
      else delete collapsedMap[key];
      writeStudioPref('collapsedCards92', collapsedMap);
    };
    head.addEventListener('click', toggle);
    head.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle(e);
      }
    });
  });
}
