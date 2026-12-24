'use strict';

// Workspace preferences stay local. Neither resizing nor focusing changes the print data.
function installDeskChrome() {
  registerVisualGallery('sTitleFont', 'sumFontGallery');
  registerVisualGallery('sBorderStyle', 'sumBorderGallery');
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
      if (e.newState === 'open') align();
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
      (el) => el.type !== 'file' && el.type !== 'hidden' && /^(s|c|hc)[A-Z]/.test(el.id)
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


// Visual galleries: shapes, animated foils, corners, card frames, palettes, live fonts, recents & hover zoom
let _gallerySeq = 0;

function installVisualGalleries() {
  initGalleryHoverZoom();
  initGallerySizeControls();

  // Live font previews across all remaining font selectors
  registerFontGallery('sKanjiFont', 'Preview kanji fonts', () => labEl('sKanjiText')?.value || '鬼');
  registerFontGallery('sBadgeFont', 'Preview badge fonts', () => labEl('sBadgeNum')?.value || '01');
  registerFontGallery('cHeadFont', 'Preview header fonts', () => labEl('cBrandLeft')?.value || 'HAKU PRESS');

  // Visual selectors for sticker shapes, corners, knockout effects, animated foils, card frames & card palettes
  initVisualShapeSelector();
  initCornerGallery();
  initKnockoutGallery();
  initAnimatedFoilGallery();
  initCardFrameGallery();
  initCardPaletteGallery();
  initRecentSwatches();
}

function initGalleryHoverZoom() {
  if (labEl('galleryZoomTooltip')) return;
  const tip = document.createElement('div');
  tip.id = 'galleryZoomTooltip';
  tip.className = 'gallery-zoom-tip hidden';
  tip.setAttribute('aria-hidden', 'true');
  document.body.append(tip);

  let activeBtn = null;
  function showFor(btn) {
    if (window.innerWidth < 960) return;
    const svg = btn.querySelector('svg');
    if (!svg) return;
    activeBtn = btn;
    const label = btn.querySelector('.collection-thumb-meta, span:last-child')?.textContent?.trim() || btn.textContent.trim();
    tip.innerHTML = '<div class="gallery-zoom-art">' + svg.outerHTML + '</div><div class="gallery-zoom-lbl">' + escXml(label) + '</div>';
    tip.classList.remove('hidden');
    const r = btn.getBoundingClientRect();
    const tw = 168, th = 196;
    const left = r.right + 12 + tw < window.innerWidth ? r.right + 12 : Math.max(8, r.left - tw - 12);
    const top = Math.max(8, Math.min(window.innerHeight - th - 8, r.top - 24));
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }
  function hide() {
    activeBtn = null;
    tip.classList.add('hidden');
  }
  document.addEventListener('pointerenter', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('.visual-gallery button, .visual-gallery-ext button, .collection-thumb-btn') : null;
    if (btn && btn !== activeBtn) showFor(btn);
  }, true);
  document.addEventListener('pointerleave', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('.visual-gallery button, .visual-gallery-ext button, .collection-thumb-btn') : null;
    if (btn && btn === activeBtn) hide();
  }, true);
  document.addEventListener('scroll', hide, true);
  document.addEventListener('click', hide, true);
}

function initGallerySizeControls() {
  const applySize = (sz) => {
    const clean = ['s', 'm', 'l'].includes(sz) ? sz : 'm';
    document.body.dataset.galSize = clean;
    writeStudioPref('galSize', clean);
    document.querySelectorAll('.gallery-size-btn').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.sz === clean));
    });
  };
  applySize(readStudioPref('galSize', 'm'));

  // Inject S/M/L size pills inside every .visual-gallery summary
  document.querySelectorAll('.visual-gallery > summary').forEach((sum) => attachGallerySizePills(sum, applySize));
  window._attachGallerySizePills = (sum) => attachGallerySizePills(sum, applySize);
}

function attachGallerySizePills(summaryEl, applySize) {
  if (!summaryEl || summaryEl.querySelector('.gallery-size-wrap')) return;
  const wrap = document.createElement('span');
  wrap.className = 'gallery-size-wrap';
  const cur = document.body.dataset.galSize || 'm';
  for (const sz of ['s', 'm', 'l']) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'gallery-size-btn';
    b.dataset.sz = sz;
    b.textContent = sz.toUpperCase();
    b.title = 'Thumbnail size: ' + sz.toUpperCase();
    b.setAttribute('aria-pressed', String(cur === sz));
    b.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      applySize(sz);
    };
    wrap.append(b);
  }
  summaryEl.append(wrap);
}

function createCollapsibleGallery(afterEl, summaryText, extraClass) {
  const panel = document.createElement('details');
  panel.className = 'visual-gallery visual-gallery-ext' + (extraClass ? ' ' + extraClass : '');
  const sum = document.createElement('summary');
  sum.textContent = summaryText;
  const grid = document.createElement('div');
  panel.append(sum, grid);
  afterEl.after(panel);
  if (window._attachGallerySizePills) window._attachGallerySizePills(sum);
  return { panel, grid };
}

function registerFontGallery(selectId, summaryText, sampleFn) {
  const source = labEl(selectId);
  if (!source || source.dataset.fontGalleryReady) return;
  source.dataset.fontGalleryReady = '1';
  const { panel, grid } = createCollapsibleGallery(source, summaryText, 'font-gallery');
  function sync() {
    const txt = (sampleFn() || '箔').slice(0, 14);
    for (const item of grid.children) {
      item.setAttribute('aria-pressed', String(item.dataset.value === source.value));
      if (item.firstElementChild) item.firstElementChild.textContent = txt;
    }
  }
  function paint() {
    if (!panel.open) return;
    grid.replaceChildren();
    for (const opt of source.options) {
      const val = opt.value;
      if (!val) continue;
      const btn = makeLabButton(opt.textContent, () => {
        source.value = val;
        source.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
      });
      btn.type = 'button';
      btn.dataset.value = val;
      const sample = document.createElement('span');
      sample.className = 'font-sample-preview';
      sample.style.fontFamily = JSON.stringify(val);
      const fObj = findFont(val, [...TITLE_FONTS, ...KANJI_FONTS, ...BADGE_FONTS]);
      if (fObj && fObj.weight) sample.style.fontWeight = fObj.weight;
      btn.prepend(sample);
      grid.append(btn);
    }
    sync();
  }
  panel.ontoggle = paint;
  source.addEventListener('change', sync);
  ['sTitleText', 'sKanjiText', 'sBadgeNum', 'cBrandLeft'].forEach((id) => {
    const inp = labEl(id);
    if (inp) inp.addEventListener('input', () => { if (panel.open) sync(); });
  });
}

function initVisualShapeSelector() {
  const source = labEl('sDieCutShape');
  if (!source || labEl('shapeVisualTiles')) return;
  const wrap = document.createElement('div');
  wrap.id = 'shapeVisualTiles';
  wrap.className = 'visual-strip';
  const shapes = {
    square: '<rect x="8" y="8" width="48" height="48" rx="4"/>',
    circle: '<circle cx="32" cy="32" r="24"/>',
    octagon: '<polygon points="21,8 43,8 56,21 56,43 43,56 21,56 8,43 8,21"/>',
    shield: '<path d="M12,10 H52 V34 C52,46 32,56 32,56 C32,56 12,46 12,34 Z"/>',
  };
  function sync() {
    for (const b of wrap.children) {
      b.setAttribute('aria-pressed', String(b.dataset.value === source.value));
    }
  }
  for (const opt of source.options) {
    const val = opt.value;
    if (!shapes[val]) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.value = val;
    btn.title = opt.textContent;
    btn.innerHTML =
      '<svg viewBox="0 0 64 64" fill="rgba(183,155,103,0.18)" stroke="currentColor" stroke-width="3.2" aria-hidden="true">' +
      shapes[val] +
      '</svg><span>' +
      escXml(opt.textContent.replace(/\s*(Seal|Die-Cut|Showa)\s*/g, ' ').trim()) +
      '</span>';
    btn.onclick = () => {
      source.value = val;
      source.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
    };
    wrap.append(btn);
  }
  source.after(wrap);
  source.addEventListener('change', sync);
  sync();
}

function initCornerGallery() {
  const source = labEl('sCornerStyle');
  if (!source || source.dataset.cornerGalleryReady) return;
  source.dataset.cornerGalleryReady = '1';
  const { panel, grid } = createCollapsibleGallery(source, 'Browse corners', 'corner-gallery');
  function sync() {
    for (const b of grid.children) {
      b.setAttribute('aria-pressed', String(b.dataset.value === source.value));
    }
  }
  function paint() {
    if (!panel.open) return;
    grid.replaceChildren();
    const s = stickers[ui.activeIdx];
    for (const opt of source.options) {
      const val = opt.value;
      if (!val || val === 'match') continue;
      const btn = makeLabButton(opt.textContent, () => {
        source.value = val;
        source.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
      });
      btn.type = 'button';
      btn.dataset.value = val;
      const fake = { ...s, cornerStyle: val, borderStyle: val === 'none' ? s.borderStyle : val };
      const cornerMarkup = buildStickerCornerSVG(fake, 24, 150, 74, 6);
      btn.prepend(
        createSvgNode(
          '<svg viewBox="0 0 210 210" aria-hidden="true"><rect width="210" height="210" fill="#faf6ee"/>' +
            cornerMarkup +
            '</svg>'
        )
      );
      grid.append(btn);
    }
    sync();
  }
  panel.ontoggle = paint;
  source.addEventListener('change', sync);
}

function initKnockoutGallery() {
  const source = labEl('sCenterFillPattern');
  if (!source || labEl('knockoutVisualTiles')) return;
  const wrap = document.createElement('div');
  wrap.id = 'knockoutVisualTiles';
  wrap.className = 'visual-strip visual-strip-3col';
  const icons = {
    rays: '<polygon points="32,32 0,0 18,0"/><polygon points="32,32 46,0 64,0"/><polygon points="32,32 64,24 64,44"/><polygon points="32,32 46,64 26,64"/><polygon points="32,32 0,44 0,24"/>',
    speedlines: '<polygon points="32,20 8,0 16,0"/><polygon points="38,24 54,0 62,0"/><polygon points="44,32 64,26 64,38"/><polygon points="38,42 60,64 50,64"/><polygon points="24,42 12,64 4,64"/><polygon points="20,32 0,38 0,26"/>',
    halftone: '<circle cx="12" cy="12" r="6"/><circle cx="32" cy="12" r="6"/><circle cx="52" cy="12" r="6"/><circle cx="22" cy="32" r="6"/><circle cx="42" cy="32" r="6"/><circle cx="12" cy="52" r="6"/><circle cx="32" cy="52" r="6"/><circle cx="52" cy="52" r="6"/>',
    rings: '<circle cx="32" cy="32" r="8" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" stroke-width="5"/>',
    stripes: '<path d="M-8,16 L16,-8 M-8,38 L38,-8 M-8,60 L60,-8 M10,64 L64,10 M32,64 L64,32" stroke="currentColor" stroke-width="8"/>',
    seigaiha: '<g fill="none" stroke="currentColor" stroke-width="3"><circle cx="16" cy="32" r="15"/><circle cx="16" cy="32" r="9"/><circle cx="48" cy="32" r="15"/><circle cx="48" cy="32" r="9"/><circle cx="32" cy="56" r="15"/><circle cx="32" cy="56" r="9"/></g>',
  };
  function sync() {
    for (const b of wrap.children) {
      b.setAttribute('aria-pressed', String(b.dataset.value === source.value));
    }
  }
  for (const opt of source.options) {
    const val = opt.value;
    if (!icons[val]) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.value = val;
    btn.title = opt.textContent;
    btn.innerHTML =
      '<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">' +
      icons[val] +
      '</svg><span>' +
      escXml(opt.textContent.split(' ')[0]) +
      '</span>';
    btn.onclick = () => {
      source.value = val;
      source.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
    };
    wrap.append(btn);
  }
  source.parentElement.after(wrap);
  source.addEventListener('change', sync);
  sync();
}

function initAnimatedFoilGallery() {
  const holoSel = labEl('sHoloStyle');
  const anchor = labEl('sCenterFillMode');
  if (!holoSel || !anchor || labEl('foilVisualGallery')) return;
  const { panel, grid } = createCollapsibleGallery(anchor, 'Browse holographic foils', 'foil-gallery');
  panel.id = 'foilVisualGallery';

  function sync() {
    const s = stickers[ui.activeIdx];
    for (const b of grid.children) {
      b.setAttribute('aria-pressed', String(s.backdrop === 'holo' && b.dataset.value === (s.holoStyle || 'prism')));
    }
  }
  function paint() {
    if (!panel.open) return;
    grid.replaceChildren();
    const s = stickers[ui.activeIdx];
    for (const opt of holoSel.options) {
      const val = opt.value;
      if (!val || val === 'custom21') continue;
      const btn = makeLabButton(opt.textContent, () => {
        stickers[ui.activeIdx].backdrop = 'holo';
        holoSel.value = val;
        holoSel.dispatchEvent(new Event('change', { bubbles: true }));
        recordRecentMaterial('foil', val, opt.textContent);
        sync();
      });
      btn.type = 'button';
      btn.dataset.value = val;
      btn.className = 'foil-swatch-btn';
      const pid = 'foilsample-' + (++_gallerySeq) + '-';
      const bd = buildStickerBackdropSVG(pid, 'holo', s.col1 || '#e01b24', val, { ...s, backdrop: 'holo', holoStyle: val });
      btn.prepend(
        createSvgNode(
          '<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
            bd +
            '</svg>'
        )
      );
      grid.append(btn);
    }
    sync();
  }
  panel.ontoggle = paint;
  holoSel.addEventListener('change', sync);
}

function initCardFrameGallery() {
  const source = labEl('cFrameStyle');
  if (!source || source.dataset.frameGalleryReady) return;
  source.dataset.frameGalleryReady = '1';
  const { panel, grid } = createCollapsibleGallery(source, 'Browse card frames', 'frame-gallery');
  const frameIcons = {
    double: '<rect x="6" y="6" width="51" height="76" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="11" y="11" width="41" height="66" fill="none" stroke="currentColor" stroke-width="1.2"/>',
    plateB: '<rect x="6" y="6" width="51" height="76" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6,18 H18 V6 M45,6 V18 H57 M6,70 H18 V82 M45,82 V70 H57" fill="none" stroke="#8e1616" stroke-width="2.5"/>',
    raimon: '<rect x="6" y="6" width="51" height="76" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9,17 V9 H17 V14 H12 M54,17 V9 H46 V14 H51 M9,71 V79 H17 V74 H12 M54,71 V79 H46 V74 H51" fill="none" stroke="#8e1616" stroke-width="2.2"/>',
    plateC: '<rect x="7" y="7" width="49" height="74" rx="2" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="14 3"/>',
    plateG: '<rect x="6" y="6" width="51" height="76" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12,14 Q19,8 26,14 T40,14 T52,14 M12,74 Q19,80 26,74 T40,74 T52,74" fill="none" stroke="#8e1616" stroke-width="2"/>',
    plate46: '<rect x="6" y="6" width="51" height="76" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6,20 A14,14 0 0,0 20,6 M43,6 A14,14 0 0,0 57,20 M6,68 A14,14 0 0,1 20,82 M43,82 A14,14 0 0,1 57,68" fill="rgba(183,155,103,0.45)" stroke="#8e1616" stroke-width="2"/>',
  };
  function sync() {
    for (const b of grid.children) {
      b.setAttribute('aria-pressed', String(b.dataset.value === source.value));
    }
  }
  function paint() {
    if (!panel.open) return;
    grid.replaceChildren();
    for (const opt of source.options) {
      const val = opt.value;
      const btn = makeLabButton(opt.textContent, () => {
        source.value = val;
        source.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
      });
      btn.type = 'button';
      btn.dataset.value = val;
      btn.prepend(
        createSvgNode(
          '<svg viewBox="0 0 63 88" aria-hidden="true"><rect width="63" height="88" fill="#faf6ee"/>' +
            (frameIcons[val] || frameIcons.double) +
            '</svg>'
        )
      );
      grid.append(btn);
    }
    sync();
  }
  panel.ontoggle = paint;
  source.addEventListener('change', sync);
}

function initCardPaletteGallery() {
  const source = labEl('cPalettePreset');
  if (!source || labEl('cardPaletteVisualGrid')) return;
  const wrap = document.createElement('div');
  wrap.id = 'cardPaletteVisualGrid';
  wrap.className = 'palette-visual-grid';
  function sync() {
    for (const b of wrap.children) {
      b.setAttribute('aria-pressed', String(b.dataset.value === source.value));
    }
  }
  for (const [key, pal] of Object.entries(CARD_PALETTES)) {
    const opt = Array.from(source.options).find((o) => o.value === key);
    if (!opt) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.value = key;
    btn.className = 'palette-visual-card';
    btn.title = opt.textContent;
    btn.innerHTML =
      '<span class="palette-visual-dots" aria-hidden="true">' +
      [pal.baseBg, pal.gold, pal.accent, pal.textCol]
        .map((hex) => '<i style="background:' + hex + '"></i>')
        .join('') +
      '</span><span class="palette-visual-lbl">' +
      escXml(key.replace(/([a-z])(\d)/g, '$1 $2')) +
      '</span>';
    btn.onclick = () => {
      source.value = key;
      source.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
    };
    wrap.append(btn);
  }
  source.after(wrap);
  source.addEventListener('change', sync);
  sync();
}

function recordRecentMaterial(kind, val, label) {
  if (!val) return;
  const key = kind === 'foil' ? 'recentFoils' : 'recentColours';
  const max = kind === 'foil' ? 6 : 8;
  const list = readStudioPref(key, []);
  const next = [{ val, label: label || val }, ...list.filter((x) => x && x.val !== val)].slice(0, max);
  writeStudioPref(key, next);
  if (window._renderRecentMaterials) window._renderRecentMaterials();
}

function initRecentSwatches() {
  const colInput = labEl('sCol1');
  if (!colInput || labEl('recentMaterialsTray')) return;
  const hostCard = colInput.closest('.folio-card');
  if (!hostCard) return;

  const tray = document.createElement('div');
  tray.id = 'recentMaterialsTray';
  tray.className = 'recent-materials-tray hidden';
  tray.innerHTML = '<div class="recent-materials-row"><span>Recent colours</span><div id="recentColourDots" class="recent-colour-dots"></div></div><div class="recent-materials-row"><span>Recent foils</span><div id="recentFoilChips" class="recent-foil-chips"></div></div>';
  const body = hostCard.querySelector('.folio-body') || hostCard;
  body.append(tray);

  function renderRecents() {
    const cols = readStudioPref('recentColours', []);
    const foils = readStudioPref('recentFoils', []);
    tray.classList.toggle('hidden', !cols.length && !foils.length);
    const colBox = labEl('recentColourDots');
    const foilBox = labEl('recentFoilChips');
    colBox.parentElement.classList.toggle('hidden', !cols.length);
    foilBox.parentElement.classList.toggle('hidden', !foils.length);

    colBox.replaceChildren();
    for (const item of cols) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'recent-colour-dot';
      b.style.background = sanitizeHexColor(item.val);
      b.title = 'Apply ' + item.val + ' to primary color';
      b.onclick = () => {
        colInput.value = item.val;
        colInput.dispatchEvent(new Event('input', { bubbles: true }));
        colInput.dispatchEvent(new Event('change', { bubbles: true }));
      };
      colBox.append(b);
    }

    foilBox.replaceChildren();
    const holoSel = labEl('sHoloStyle');
    for (const item of foils) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'recent-foil-chip';
      b.textContent = item.label.replace(/^\d+\.\s*/, '').slice(0, 14);
      b.title = 'Apply foil: ' + item.label;
      b.onclick = () => {
        if (!holoSel) return;
        stickers[ui.activeIdx].backdrop = 'holo';
        holoSel.value = item.val;
        holoSel.dispatchEvent(new Event('change', { bubbles: true }));
      };
      foilBox.append(b);
    }
  }
  window._renderRecentMaterials = renderRecents;

  // Track color & foil picks automatically
  ['sCol1', 'sCol2', 'sGold', 'sAccent', 'sCenterFillCol'].forEach((id) => {
    const el = labEl(id);
    if (el) el.addEventListener('change', () => recordRecentMaterial('colour', el.value));
  });
  const holoSel = labEl('sHoloStyle');
  if (holoSel) {
    holoSel.addEventListener('change', () => {
      if (holoSel.value && holoSel.value !== 'custom21') {
        recordRecentMaterial('foil', holoSel.value, holoSel.selectedOptions[0]?.textContent || holoSel.value);
      }
    });
  }
  renderRecents();
}

function createSvgNode(markup) {
  const span = document.createElement('span');
  span.className = 'gallery-svg-wrap';
  span.innerHTML = markup;
  return span.firstElementChild || span;
}


// Direct canvas editing: selection outlines, resize/rotate handles, dblclick zoom, lock & context menu
function installDirectEditing() {
  initCanvasToolbar();
  initStageDoubleClicks();
  initStageContextMenu();
}

function getShowSelectionBoxes() {
  return readStudioPref('showSelectionBoxes', true) !== false;
}

function initCanvasToolbar() {
  const focusBtn = labEl('btnFocusStage');
  if (!focusBtn || labEl('btnToggleHandles')) return;

  const boxBtn = document.createElement('button');
  boxBtn.type = 'button';
  boxBtn.id = 'btnToggleHandles';
  boxBtn.className = 'desk-tool-btn';
  boxBtn.title = 'Toggle direct-edit selection outlines & resize/rotate handles';
  boxBtn.textContent = 'Handles';
  const syncBoxBtn = () => {
    const on = getShowSelectionBoxes();
    boxBtn.setAttribute('aria-pressed', String(on));
    document.body.classList.toggle('hide-edit-handles', !on);
  };
  boxBtn.onclick = () => {
    writeStudioPref('showSelectionBoxes', !getShowSelectionBoxes());
    syncBoxBtn();
    renderStage();
  };
  syncBoxBtn();

  const lockBtn = document.createElement('button');
  lockBtn.type = 'button';
  lockBtn.id = 'btnLockArtwork';
  lockBtn.className = 'desk-tool-btn';
  lockBtn.title = 'Lock active monster artwork against accidental dragging or arrow-key nudges';
  const syncLockBtn = () => {
    const s = stickers[ui.activeIdx];
    const locked = !!(s && s.artLocked);
    lockBtn.setAttribute('aria-pressed', String(locked));
    lockBtn.textContent = locked ? '🔒 Locked' : '🔓 Unlock';
  };
  lockBtn.onclick = () => {
    const s = stickers[ui.activeIdx];
    if (!s) return;
    s.artLocked = !s.artLocked;
    syncLockBtn();
    renderStage();
    commitHistoryNow();
    toast(s.artLocked ? 'Artwork locked' : 'Artwork unlocked');
  };
  window._syncArtLockButton = syncLockBtn;
  syncLockBtn();

  focusBtn.before(boxBtn, lockBtn);
}

function jumpToSidebarControl(side, tab, inputId) {
  if (document.body.dataset.workspace === 'Create') return;
  const sideBtn = labEl(side === 'card' ? 'btnSideCard' : 'btnSideSticker');
  if (sideBtn) sideBtn.click();
  const attr = side === 'card' ? 'ctab' : 'stab';
  const tabBtn = document.querySelector('[data-' + attr + '="' + tab + '"]');
  if (tabBtn) tabBtn.click();
  if (!inputId) return;
  requestAnimationFrame(() => {
    const el = labEl(inputId);
    if (!el) return;
    for (let a = el.parentElement; a; a = a.parentElement) {
      if (a.classList && a.classList.contains('is-collapsed')) {
        a.classList.remove('is-collapsed');
        const tog = a.querySelector('.folio-collapse-btn');
        if (tog) tog.setAttribute('aria-expanded', 'true');
      }
    }
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
}

function enhanceStageDirectEdit(mount) {
  if (window._syncArtLockButton) window._syncArtLockButton();
  const s = stickers[ui.activeIdx];
  if (!s) return;

  mount.querySelectorAll('[data-drag-sticker="1"]').forEach((box) => {
    let downPt = null;
    box.addEventListener('pointerdown', (e) => {
      downPt = { x: e.clientX, y: e.clientY, target: e.target };
    });
    box.addEventListener('pointerup', (e) => {
      if (!downPt || e.button !== 0) return;
      const moved = Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y);
      const tgt = downPt.target;
      downPt = null;
      if (moved > 5 || tgt.closest('button, input, .art-edit-handle')) return;
      if (tgt.closest('g[id$="-kanji-crest"]')) {
        jumpToSidebarControl('sticker', 'text', 'sCrestMode');
      } else if (tgt.closest('g[id$="-border-frame"], g[id$="-corner-ornaments"]')) {
        jumpToSidebarControl('sticker', 'border', 'sBorderStyle');
      } else if (tgt.closest('g[id$="-main-title"], g[id$="-number-badge"]')) {
        jumpToSidebarControl('sticker', 'text', 'sTitleText');
      } else if (hasStickerArt(s)) {
        jumpToSidebarControl('sticker', 'colors', 'sArtScale');
      }
    });

    if (!hasStickerArt(s) || !getShowSelectionBoxes()) return;
    const oldBox = box.querySelector('.art-selection-box');
    if (oldBox) oldBox.remove();

    const bbox = document.createElement('div');
    bbox.className = 'art-selection-box' + (s.artLocked ? ' is-art-locked' : '');

    function positionBbox() {
      const sc = Math.max(25, Math.min(260, s.artScale || 100)) / 100;
      const sizePct = Math.min(92, Math.max(24, 58 * sc));
      const leftPct = 50 + ((s.artX || 0) / 1000) * 100;
      const topPct = 54 + ((s.artY || 0) / 1000) * 100;
      bbox.style.width = sizePct.toFixed(1) + '%';
      bbox.style.height = sizePct.toFixed(1) + '%';
      bbox.style.left = leftPct.toFixed(1) + '%';
      bbox.style.top = topPct.toFixed(1) + '%';
      bbox.style.transform = 'translate(-50%, -50%) rotate(' + (s.artRot || 0) + 'deg)';
    }
    positionBbox();

    if (!s.artLocked) {
      for (const corner of ['nw', 'ne', 'sw', 'se']) {
        const h = document.createElement('button');
        h.type = 'button';
        h.className = 'art-edit-handle art-h-' + corner;
        h.title = 'Drag to resize monster artwork';
        h.setAttribute('aria-label', 'Resize artwork');
        h.onpointerdown = (e) => {
          e.preventDefault();
          e.stopPropagation();
          h.setPointerCapture(e.pointerId);
          const rect = box.getBoundingClientRect();
          const cx = rect.left + rect.width * (0.5 + (s.artX || 0) / 1000);
          const cy = rect.top + rect.height * (0.54 + (s.artY || 0) / 1000);
          const startDist = Math.max(12, Math.hypot(e.clientX - cx, e.clientY - cy));
          const origScale = s.artScale || 100;
          const onMove = (ev) => {
            const dist = Math.max(12, Math.hypot(ev.clientX - cx, ev.clientY - cy));
            const nextScale = Math.max(25, Math.min(240, Math.round(origScale * (dist / startDist))));
            if (nextScale !== s.artScale) {
              s.artScale = nextScale;
              const rng = labEl('sArtScale');
              if (rng) rng.value = nextScale;
              const lbl = labEl('vArtScale');
              if (lbl) lbl.textContent = nextScale + '%';
              positionBbox();
              renderStage();
            }
          };
          const onUp = () => {
            h.removeEventListener('pointermove', onMove);
            h.removeEventListener('pointerup', onUp);
            h.removeEventListener('pointercancel', onUp);
            commitHistoryNow();
          };
          h.addEventListener('pointermove', onMove);
          h.addEventListener('pointerup', onUp);
          h.addEventListener('pointercancel', onUp);
        };
        bbox.append(h);
      }

      const rotH = document.createElement('button');
      rotH.type = 'button';
      rotH.className = 'art-edit-handle art-h-rot';
      rotH.title = 'Drag to rotate artwork (hold Shift for 15° steps)';
      rotH.setAttribute('aria-label', 'Rotate artwork');
      rotH.textContent = '↻';
      rotH.onpointerdown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        rotH.setPointerCapture(e.pointerId);
        const rect = box.getBoundingClientRect();
        const cx = rect.left + rect.width * (0.5 + (s.artX || 0) / 1000);
        const cy = rect.top + rect.height * (0.54 + (s.artY || 0) / 1000);
        const startAngle = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);
        const origRot = s.artRot || 0;
        const onMove = (ev) => {
          const curAngle = Math.atan2(ev.clientY - cy, ev.clientX - cx) * (180 / Math.PI);
          let nextRot = Math.round(origRot + (curAngle - startAngle));
          while (nextRot > 180) nextRot -= 360;
          while (nextRot < -180) nextRot += 360;
          if (ev.shiftKey) nextRot = Math.round(nextRot / 15) * 15;
          else if (Math.abs(nextRot) <= 4) nextRot = 0;
          else if (Math.abs(nextRot - 90) <= 4) nextRot = 90;
          else if (Math.abs(nextRot + 90) <= 4) nextRot = -90;
          if (nextRot !== s.artRot) {
            s.artRot = nextRot;
            const rng = labEl('sArtRot');
            if (rng) rng.value = nextRot;
            const lbl = labEl('vArtRot');
            if (lbl) lbl.textContent = nextRot + '°';
            positionBbox();
            renderStage();
          }
        };
        const onUp = () => {
          rotH.removeEventListener('pointermove', onMove);
          rotH.removeEventListener('pointerup', onUp);
          rotH.removeEventListener('pointercancel', onUp);
          commitHistoryNow();
        };
        rotH.addEventListener('pointermove', onMove);
        rotH.addEventListener('pointerup', onUp);
        rotH.addEventListener('pointercancel', onUp);
      };
      bbox.append(rotH);
    }

    box.append(bbox);
  });
}

function initStageDoubleClicks() {
  const sc = labEl('stageScroll');
  if (!sc || sc.dataset.dblclickBound) return;
  sc.dataset.dblclickBound = '1';

  sc.addEventListener('dblclick', (e) => {
    if (e.target.closest('button, input, select, textarea, .art-edit-handle, g[id$="-main-title"], g[id$="-number-badge"]')) {
      return;
    }
    const enlargeEl = e.target.closest('[data-enlarge-mode]');
    if (enlargeEl && ui.mode === 'kit') {
      const targetMode = enlargeEl.dataset.enlargeMode;
      const modeBtn = document.querySelector('.mode-btn[data-mode="' + targetMode + '"]');
      if (modeBtn) {
        modeBtn.click();
        requestAnimationFrame(applyFitZoom);
      }
      return;
    }
    if (!e.target.closest('.specimen-mount') && ui.mode !== 'kit') {
      const kitBtn = labEl('btnModeKit');
      if (kitBtn) {
        kitBtn.click();
        requestAnimationFrame(applyFitZoom);
      }
    }
  });
}

function initStageContextMenu() {
  const sc = labEl('stageScroll');
  if (!sc || labEl('stageContextMenu')) return;

  const menu = document.createElement('div');
  menu.id = 'stageContextMenu';
  menu.className = 'stage-context-menu hidden';
  menu.setAttribute('role', 'menu');
  document.body.append(menu);

  const hideMenu = () => menu.classList.add('hidden');

  sc.addEventListener('contextmenu', (e) => {
    const mount = e.target.closest('.specimen-mount');
    if (!mount) return;
    e.preventDefault();

    const s = stickers[ui.activeIdx];
    const enlargeMode = mount.dataset.enlargeMode;
    const isStickerMount = !!mount.querySelector('[data-drag-sticker="1"]');

    const items = [];
    if (isStickerMount) {
      items.push(['Edit title text', () => {
        const titleEl = mount.querySelector('g[id$="-main-title"]');
        if (titleEl) titleEl.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        else jumpToSidebarControl('sticker', 'text', 'sTitleText');
      }]);
      if (hasStickerArt(s)) {
        items.push(['Center artwork (X=0, Y=0)', () => {
          s.artX = 0;
          s.artY = 0;
          syncAllControls();
          renderStage();
          commitHistoryNow();
          toast('Centered artwork');
        }]);
        items.push(['Reset scale & rotation', () => {
          s.artScale = 100;
          s.artRot = 0;
          syncAllControls();
          renderStage();
          commitHistoryNow();
          toast('Reset scale & rotation');
        }]);
        items.push([s.artLocked ? 'Unlock artwork' : 'Lock artwork', () => {
          labEl('btnLockArtwork')?.click();
        }]);
      }
      items.push(['Open Art & BG settings', () => jumpToSidebarControl('sticker', 'colors', 'sArtScale')]);
      items.push(['Open Border settings', () => jumpToSidebarControl('sticker', 'border', 'sBorderStyle')]);
    } else if (enlargeMode === 'card-back' || ui.mode === 'card-back') {
      items.push(['Open Card Back settings', () => jumpToSidebarControl('card', 'back', 'cBackTitle')]);
    } else {
      items.push(['Open Card Front settings', () => jumpToSidebarControl('card', 'front', 'cBrandLeft')]);
    }

    if (enlargeMode && ui.mode === 'kit') {
      items.push(['Enlarge this plate', () => {
        document.querySelector('.mode-btn[data-mode="' + enlargeMode + '"]')?.click();
        requestAnimationFrame(applyFitZoom);
      }]);
    } else if (ui.mode !== 'kit') {
      items.push(['Restore Full Kit view', () => {
        labEl('btnModeKit')?.click();
        requestAnimationFrame(applyFitZoom);
      }]);
    }

    items.push([getShowSelectionBoxes() ? 'Hide selection handles' : 'Show selection handles', () => {
      labEl('btnToggleHandles')?.click();
    }]);
    items.push(['Duplicate active plate', () => labEl('btnDupCard')?.click()]);

    menu.replaceChildren();
    for (const [label, fn] of items) {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.textContent = label;
      b.onclick = () => {
        hideMenu();
        fn();
      };
      menu.append(b);
    }

    menu.classList.remove('hidden');
    const mw = menu.offsetWidth || 195;
    const mh = menu.offsetHeight || 220;
    menu.style.left = Math.max(8, Math.min(window.innerWidth - mw - 8, e.clientX)) + 'px';
    menu.style.top = Math.max(8, Math.min(window.innerHeight - mh - 8, e.clientY)) + 'px';
  });

  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) hideMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideMenu();
  });
  sc.addEventListener('scroll', hideMenu, { passive: true });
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
  initMobileBottomNav();
  initMobileFullscreen();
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

function initMobileFullscreen() {
  if (labEl('mobileFullscreenBar')) return;
  const bar = document.createElement('div');
  bar.id = 'mobileFullscreenBar';
  bar.className = 'mobile-fullscreen-bar hidden';
  bar.innerHTML =
    '<button type="button" id="btnMobileFsFit">Fit</button><button type="button" id="btnMobileFsExit">Done ×</button>';
  document.body.append(bar);

  function setFullscreen(on) {
    document.body.classList.toggle('is-mobile-fullscreen', on);
    bar.classList.toggle('hidden', !on);
    const navBtn = document.querySelector('#mobileBottomNav [data-mnav="full"]');
    if (navBtn) navBtn.setAttribute('aria-pressed', String(on));
    requestAnimationFrame(applyFitZoom);
  }
  window.setMobileFullscreen = setFullscreen;

  labEl('btnMobileFsFit').onclick = () => applyFitZoom();
  labEl('btnMobileFsExit').onclick = () => setFullscreen(false);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('is-mobile-fullscreen')) {
      setFullscreen(false);
    }
  });
}

function initMobileBottomNav() {
  if (labEl('mobileBottomNav')) return;
  const nav = document.createElement('nav');
  nav.id = 'mobileBottomNav';
  nav.className = 'mobile-bottom-nav';
  nav.setAttribute('aria-label', 'Mobile navigation');
  nav.innerHTML =
    '<button type="button" data-mnav="Create"><span>✦</span><small>Create</small></button>' +
    '<button type="button" data-mnav="Studio"><span>⚙</span><small>Studio</small></button>' +
    '<button type="button" data-mnav="lab"><span>箔</span><small>Lab</small></button>' +
    '<button type="button" data-mnav="full"><span>⤢</span><small>Preview</small></button>' +
    '<button type="button" data-mnav="export"><span>↓</span><small>Export</small></button>';
  document.body.append(nav);

  function syncNav() {
    const ws = document.body.dataset.workspace || 'Create';
    nav.querySelectorAll('button').forEach((b) => {
      const k = b.dataset.mnav;
      if (k === 'Create' || k === 'Studio') {
        b.setAttribute('aria-pressed', String(ws === k));
      }
    });
  }

  nav.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-mnav]');
    if (!btn) return;
    const act = btn.dataset.mnav;
    if (act === 'Create' || act === 'Studio') {
      if (window.setMobileFullscreen) window.setMobileFullscreen(false);
      const tab = document.querySelector('#workspaceTabs button[data-workspace="' + act + '"]');
      if (tab) tab.click();
      syncNav();
    } else if (act === 'lab') {
      if (window.setMobileFullscreen) window.setMobileFullscreen(false);
      labEl('explore')?.click();
    } else if (act === 'full') {
      const isOn = document.body.classList.contains('is-mobile-fullscreen');
      if (window.setMobileFullscreen) window.setMobileFullscreen(!isOn);
    } else if (act === 'export') {
      if (window.setMobileFullscreen) window.setMobileFullscreen(false);
      labEl('btnHeaderExport')?.click();
    }
  });

  const wsTabs = labEl('workspaceTabs');
  if (wsTabs) wsTabs.addEventListener('click', () => requestAnimationFrame(syncNav));
  syncNav();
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
    activeInput = e.target;
    const lbl = e.target.closest('label')?.textContent?.trim() || 'Quick colour';
    labEl('lblTouchColour').textContent = lbl.slice(0, 28);
    bar.classList.remove('hidden');
  });
}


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

  window._setAutosaveBadge = (state) => {
    if (!badge) return;
    badge.classList.remove('is-autosaving', 'is-autosave-error');
    if (state === 'saving') {
      badge.classList.add('is-autosaving');
      badge.textContent = '◌ Saving…';
    } else if (state === 'error') {
      badge.classList.add('is-autosave-error');
      badge.textContent = '⚠ Save failed';
    } else {
      const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      badge.textContent = '● Saved ' + t;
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
  }

  tabsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-ptab]');
    if (btn) showTab(btn.dataset.ptab);
  });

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
    for (const st of stickers) st.plateText = card.brandLeft;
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
    '<input id="inpBrandProfileName" type="text" maxlength="40" placeholder="Profile name (e.g. Bad Pull Toys)" value="' +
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
