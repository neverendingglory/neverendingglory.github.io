'use strict';

// Direct canvas editing: selection outlines, resize/rotate handles, dblclick zoom, lock & context menu
function installDirectEditing() {
  initCanvasToolbar();
  initQuickEdit88();
  initStageDoubleClicks();
  initStageContextMenu();

  // Keep the first touch on the artwork free of invisible resize targets.
  const mount = labEl('previewMount');
  document.addEventListener('pointerdown', event => {
    if (!phoneHeader73.matches) return;
    const art = event.target.closest('[data-drag-sticker="1"]');
    const show = event.isPrimary && art && mount.contains(art) &&
      !labEl('stageScroll').classList.contains('hand-tool');
    mount.classList.toggle('touch-selection74', Boolean(show));
  }, true);
  phoneHeader73.addEventListener('change', () => mount.classList.remove('touch-selection74'));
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
    lockBtn.textContent = pickLocaleLabel(locked ? ['Unlock','ロック解除','解鎖','解锁','잠금 해제','ปลดล็อก'] : ['Lock','固定','鎖定','锁定','잠금','ล็อก']);
    lockBtn.title = lockBtn.textContent + ' · ' + (s?.titleText || '');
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

  const snapBtn = document.createElement('button');
  snapBtn.type = 'button';
  snapBtn.id = 'btnToggleSnapGuides';
  snapBtn.className = 'desk-tool-btn';
  snapBtn.title = 'Snap to centre or thirds. Shift locks one axis. Alt bypasses snapping.';
  snapBtn.textContent = 'Snap';
  const syncSnapBtn = () => {
    const on = readStudioPref('snapToGuides', true) !== false;
    ui.snapToGuides = on;
    snapBtn.setAttribute('aria-pressed', String(on));
  };
  snapBtn.onclick = () => {
    const next = !(readStudioPref('snapToGuides', true) !== false);
    writeStudioPref('snapToGuides', next);
    syncSnapBtn();
    toast(next ? 'Magnetic snap guides on' : 'Magnetic snap guides off');
  };
  syncSnapBtn();

  focusBtn.before(boxBtn, snapBtn, lockBtn);
}

const sidebarPulses66 = new WeakMap();
function pulseTarget66(el) {
  if (!el?.getClientRects().length) return;
  el.scrollIntoView({block:'center', inline:'nearest', behavior:'instant'});
  clearTimeout(sidebarPulses66.get(el));
  el.classList.remove('jump-focus-pulse');
  void el.offsetWidth;
  el.classList.add('jump-focus-pulse');
  sidebarPulses66.set(el, setTimeout(() => el.classList.remove('jump-focus-pulse'), 1100));
}

function revealCreateControl66(id, focus = false) {
  const el = id && labEl(id);
  if (!el) return false;
  labEl('compactToolsBar')?.revealControl66?.(el);
  if (!el.getClientRects().length) return false;
  pulseTarget66(el);
  if (focus) el.focus({preventScroll:true});
  return true;
}

function jumpToSidebarControl(side, tab, inputId) {
  if (side === 'sticker' && labEl(inputId)?.closest('#artControls') && inputId !== 'btnSampleHeadColors') return window.openArtworkLab();
  if (side === 'sticker' && labEl(inputId)?.closest('#legacyCornerControls')) return window.openCornerOrnaments();
  if (ui.sidebarCollapsed) labEl('btnToggleSidebar')?.click();
  if (document.body.dataset.workspace === 'Create') {
    const createMap = { sTitleText:'simpleTitle20', sBadgeNum:'inpCreateBadgeNum',
      cBrandLeft:'inpStudioBrand', cQrUrl:'inpCreateQrUrl' };
    if (revealCreateControl66(createMap[inputId], true)) return;
    const studioBtn = document.querySelector('#workspaceTabs [data-workspace="Studio"]');
    if (studioBtn) studioBtn.click();
  } else if (document.body.dataset.workspace === 'Production') {
    const studioBtn = document.querySelector('#workspaceTabs [data-workspace="Studio"]');
    if (studioBtn) studioBtn.click();
  }
  const owner = inputId && labEl(inputId)?.closest('.stab-pane,.ctab-pane');
  if (owner) tab = owner.id.slice(5);
  if (side === 'card' && tab !== 'header') openBackingCardStudio(tab);
  else {
    labEl(side === 'card' ? 'btnModeHeader' : 'btnSideSticker').click();
    const attr = side === 'card' ? 'ctab' : 'stab';
    document.querySelector('[data-' + attr + '="' + tab + '"]')?.click();
  }
  if (!inputId) return;
  requestAnimationFrame(() => {
    const el = document.querySelector('[data-choice-for="'+CSS.escape(inputId)+'"]') || labEl(inputId);
    if (!el) return;
    for (let a = el.parentElement; a; a = a.parentElement) {
      if (a.tagName === 'DETAILS') a.open = true;
      if (a.classList && a.classList.contains('is-collapsed')) {
        const tog = a.querySelector('.folio-collapse-btn');
        if (tog) tog.click();
        else a.classList.remove('is-collapsed');
      }
    }
    pulseTarget66(el);
  });
}

function bindComicSoundDrag(box, s) {
  const node = box.querySelector('[data-comic-sound]');
  if (!node) return;
  node.addEventListener('pointerdown',e => {
    if (!document.body.dataset.createStep || !e.isPrimary || e.button !== 0 || ui.stageSpaceDown ||
        box.closest('.hand-tool')) return;
    e.stopPropagation();
    e.preventDefault();
    const inverse = node.parentNode.getScreenCTM().inverse();
    const local = ev => new DOMPoint(ev.clientX,ev.clientY).matrixTransform(inverse);
    const start = local(e), origin = comicSoundPosition(s);
    let next = origin, moved = false;
    node.setPointerCapture(e.pointerId);
    const move = ev => {
      if (ev.pointerId !== e.pointerId) return;
      if (!moved && Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<4) return;
      moved = true;
      const point = local(ev);
      let dx=point.x-start.x, dy=point.y-start.y;
      if (ev.shiftKey) {
        if (Math.abs(dx)>=Math.abs(dy)) dy=0;
        else dx=0;
      }
      next = comicSoundPosition(s,origin.x+dx,origin.y+dy);
      node.setAttribute('transform',comicSoundTransform(next));
    };
    const end = ev => {
      if (ev.pointerId !== e.pointerId) return;
      node.removeEventListener('pointermove',move);
      node.removeEventListener('pointerup',end);
      node.removeEventListener('lostpointercapture',end);
      if (ev.type !== 'pointerup' || s !== stickers[ui.activeIdx]) {
        node.setAttribute('transform',comicSoundTransform(origin));
        return;
      }
      move(ev);
      if (!moved) {
        labEl('compactToolsBar')?.openCreateSound?.();
        return;
      }
      if (next.x === origin.x && next.y === origin.y) return;
      if (historyDebounceTimer !== null) commitHistoryNow();
      s.comicSoundX = next.x;
      s.comicSoundY = next.y;
      renderStage();
      commitHistoryNow();
    };
    node.addEventListener('pointermove',move);
    node.addEventListener('pointerup',end);
    node.addEventListener('lostpointercapture',end);
  });
}

function enhanceStageDirectEdit(mount) {
  if (window._syncArtLockButton) window._syncArtLockButton();
  const s = stickers[ui.activeIdx];
  if (!s) return;

  mount.querySelectorAll('[data-drag-sticker="1"]').forEach((box) => {
    bindComicSoundDrag(box, s);
    // Vertical drag on the arched title to adjust titleY directly (a click opens quick edit)
    const titleGroup = box.querySelector('g[id$="-main-title"]');
    if (titleGroup && !titleGroup.dataset.titleDragBound) {
      titleGroup.dataset.titleDragBound = '1';
      titleGroup.style.cursor = 'ns-resize';
      titleGroup.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || ui.stageSpaceDown) return;
        const startY = e.clientY;
        const origTitleY = s.titleY ?? 188;
        let movedTitle = false;
        const rect = box.getBoundingClientRect();
        const factor = rect.height > 0 ? 1000 / rect.height : 2;
        const onMove = (ev) => {
          if (ev.pointerId !== e.pointerId) return;
          const dy = ev.clientY - startY;
          if (!movedTitle && Math.abs(dy) < 5) return;
          movedTitle = true;
          const nextY = Math.max(120, Math.min(310, Math.round(origTitleY + dy * factor)));
          if (nextY !== s.titleY) {
            s.titleY = nextY;
            const rng = labEl('sTitleY');
            if (rng) rng.value = nextY;
            const lbl = labEl('vTitleY');
            if (lbl) lbl.textContent = String(nextY);
            renderStage();
          }
        };
        const onUp = (ev) => {
          if (ev.pointerId !== e.pointerId) return;
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          if (movedTitle && ev.type === 'pointercancel') {
            s.titleY = origTitleY;
            labEl('sTitleY').value = origTitleY;
            labEl('vTitleY').textContent = origTitleY;
            renderStage();
          } else if (movedTitle) {
            commitHistoryNow();
          }
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });
    }

    // Direct drag for Crest & Number Badge (a click opens quick edit)
    for (const [sel, kx, ky] of [
      ['g[id$="-kanji-crest"]', 'crestOffX', 'crestOffY'],
      ['g[id$="-number-badge"]', 'badgeOffX', 'badgeOffY'],
    ]) {
      const grp = box.querySelector(sel);
      if (!grp || grp.dataset.elemDragBound) continue;
      grp.dataset.elemDragBound = '1';
      grp.style.cursor = 'move';
      grp.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || ui.stageSpaceDown) return;
        e.stopPropagation();
        const startX = e.clientX;
        const startY = e.clientY;
        const origX = Number(s[kx]) || 0;
        const origY = Number(s[ky]) || 0;
        let moved = false;
        const rect = box.getBoundingClientRect();
        const fx = rect.width > 0 ? 1000 / rect.width : 2;
        const fy = rect.height > 0 ? 1000 / rect.height : 2;
        const onMove = (ev) => {
          if (ev.pointerId !== e.pointerId) return;
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (!moved && Math.hypot(dx, dy) < 5) return;
          moved = true;
          let nx = Math.max(-220, Math.min(220, Math.round(origX + dx * fx)));
          let ny = Math.max(-220, Math.min(220, Math.round(origY + dy * fy)));
          if (!ev.altKey) {
            if (Math.abs(nx) <= 8) nx = 0;
            if (Math.abs(ny) <= 8) ny = 0;
          }
          if (nx !== s[kx] || ny !== s[ky]) {
            s[kx] = nx;
            s[ky] = ny;
            renderStage();
          }
        };
        const onUp = (ev) => {
          if (ev.pointerId !== e.pointerId) return;
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          if (moved && ev.type === 'pointercancel') {
            s[kx] = origX;
            s[ky] = origY;
            renderStage();
          } else if (moved) commitHistoryNow();
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });
    }

    if (!hasStickerArt(s) || !getShowSelectionBoxes()) return;
    const oldBox = box.querySelector('.art-selection-box');
    if (oldBox) oldBox.remove();

    const bbox = document.createElement('div');
    bbox.className = 'art-selection-box' + (s.artLocked ? ' is-art-locked' : '');

    function positionBbox() {
      const sc = (s.artScale || DEFAULT_HEAD_SCALE) / 100;
      const sizePct = 76 * sc;
      const leftPct = 50 + ((s.artX || 0) / 1000) * 100;
      const topPct = 50 + ((s.artY ?? 95) / 1000) * 100;
      bbox.style.width = sizePct.toFixed(1) + '%';
      bbox.style.height = sizePct.toFixed(1) + '%';
      bbox.style.left = leftPct.toFixed(1) + '%';
      bbox.style.top = topPct.toFixed(1) + '%';
      bbox.style.transform = 'translate(-50%, -50%) rotate(' + (s.artRot || 0) + 'deg)';
    }
    positionBbox();

    if (!s.artLocked) {
      const shaped = document.body.dataset.createStep === 'creature' && s.dieCutShape && s.dieCutShape !== 'square';
      for (const corner of shaped ? ['w','e','s'] : ['nw', 'ne', 'sw', 'se']) {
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
          const cy = rect.top + rect.height * (0.5 + (s.artY ?? 95) / 1000);
          const startDist = Math.max(12, Math.hypot(e.clientX - cx, e.clientY - cy));
          const origScale = s.artScale || DEFAULT_HEAD_SCALE;
          const onMove = (ev) => {
            if (ev.pointerId !== e.pointerId) return;
            const dist = Math.max(12, Math.hypot(ev.clientX - cx, ev.clientY - cy));
            const nextScale = Math.max(20, Math.min(125, Math.round(origScale * (dist / startDist))));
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
          const onUp = (ev) => {
            if (ev.pointerId !== e.pointerId) return;
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            if (ev.type === 'pointercancel') {
              s.artScale = origScale;
              labEl('sArtScale').value = origScale;
              labEl('vArtScale').textContent = origScale + '%';
              renderStage();
            } else commitHistoryNow();
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
          window.addEventListener('pointercancel', onUp);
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
        const cy = rect.top + rect.height * (0.5 + (s.artY ?? 95) / 1000);
        const startAngle = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);
        const origRot = s.artRot || 0;
        const onMove = (ev) => {
          if (ev.pointerId !== e.pointerId) return;
          const curAngle = Math.atan2(ev.clientY - cy, ev.clientX - cx) * (180 / Math.PI);
          let nextRot = Math.round(origRot + (curAngle - startAngle));
          while (nextRot > 180) nextRot -= 360;
          while (nextRot < -180) nextRot += 360;
          if (ev.shiftKey) nextRot = Math.round(nextRot / 15) * 15;
          else if (!ev.altKey && Math.abs(nextRot - Math.round(nextRot/90)*90) <= 4)
            nextRot = Math.round(nextRot/90)*90;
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
        const onUp = (ev) => {
          if (ev.pointerId !== e.pointerId) return;
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          if (ev.type === 'pointercancel') {
            s.artRot = origRot;
            labEl('sArtRot').value = origRot;
            labEl('vArtRot').textContent = origRot + '°';
            renderStage();
          } else commitHistoryNow();
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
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
      }
      return;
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
    const proof = document.body.dataset.workspace === 'Finish';
    if (proof) {
      const back = (enlargeMode || ui.mode) === 'sticker-back';
      for (const id of [back ? 'createBackPng' : 'btnDownloadSticker','createPairZip','createRefine']) {
        const button = labEl(id);
        if (button) items.push([button.textContent, () => button.click()]);
      }
    } else if (isStickerMount) {
      items.push(['Edit title text', () => {
        jumpToSidebarControl('sticker', 'text', 'sTitleText');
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
        items.push(['Reset artwork placement', () => {
          fitDefaultHead(s);
          syncAllControls();
          renderStage();
          commitHistoryNow();
          toast('Reset artwork placement');
        }]);
        items.push([s.artLocked ? 'Unlock artwork' : 'Lock artwork', () => {
          labEl('btnLockArtwork')?.click();
        }]);
      }
      if (s.crestOffX || s.crestOffY || s.badgeOffX || s.badgeOffY) {
        items.push(['Reset crest & badge position', () => {
          s.crestOffX = 0;
          s.crestOffY = 0;
          s.badgeOffX = 0;
          s.badgeOffY = 0;
          renderStage();
          commitHistoryNow();
          toast('Reset crest & badge position');
        }]);
      }
      items.push(['Open Artwork settings', () => jumpToSidebarControl('sticker', 'colors', 'sArtScale')]);
      items.push(['Open Border settings', () => window.openCornerOrnaments()]);
    } else if (ui.mode === 'ofuda') {
      items.push(['Open Ofuda Studio', () => {
        if (typeof openOfudaStudio === 'function') openOfudaStudio();
        else jumpToSidebarControl('card', 'header', 'cOfudaSize');
      }]);
      items.push(['Cycle Ofuda layout', () => {
        const order = ['fuin', 'talisman', 'senjafuda', 'classic'];
        const next = order[(order.indexOf(card.ofudaLayout || 'fuin') + 1) % order.length];
        card.ofudaLayout = next;
        commitHistoryNow();
        syncAllControls();
        renderStage();
        toast(`Ofuda layout: ${next}`);
      }]);
      items.push([Number(card.ofudaFoldPos) > 0 ? 'Hide box-lid fold guide' : 'Add box-lid fold guide (35%)', () => {
        card.ofudaFoldPos = Number(card.ofudaFoldPos) > 0 ? 0 : 35;
        commitHistoryNow();
        syncAllControls();
        renderStage();
      }]);
      items.push(['Export Ofuda PNG', () => labEl('btnExpOfudaPng')?.click()]);
      items.push(['Export Ofuda Gang-Run PDF', () => labEl('btnExpGangOfudaPdf')?.click()]);
      items.push(['Export Ofuda Layered PSD', () => labEl('btnExpOfudaPsd')?.click()]);
    } else if (ui.mode === 'sticker-back') {
      items.push(['Edit Seal Back', () => {
        if (document.body.dataset.workspace === 'Create') return labEl('createStepNav').querySelector('[data-step="2"]').click();
        if (!labEl('reverseInspector').hidden) return labEl('sUraInfoMode').focus();
        const pop = labEl('uraBackPopover');
        if (pop && typeof pop.showPopover === 'function') pop.showPopover();
        else labEl('btnEditUraCopy')?.click();
      }]);
      if (document.body.dataset.workspace !== 'Create') {
      items.push(['Cycle liner stock', () => {
        const stocks = ['washi', 'showa', 'sky', 'kraft'];
        ui.stickerBackStock = stocks[(stocks.indexOf(ui.stickerBackStock || 'washi') + 1) % stocks.length];
        syncAllControls();
        renderStage();
        commitHistoryNow();
      }]);
      items.push([!showPeelPreview() ? 'Show peel slit preview' : 'Hide peel slit preview', () => {
        labEl('btnTogglePeelSlit')?.click();
      }]);
      }
      items.push(['Export Seal Back PNG', () => labEl('btnExpStickerBackPng')?.click()]);
      items.push(['Export Mirrored Backs PDF', () => labEl('btnExpGangStickerBacksPdf')?.click()]);
    } else if (ui.mode === 'header-card') {
      items.push(['Open Header Studio', () => {
        if (typeof openHeaderStudio === 'function') openHeaderStudio();
        else jumpToSidebarControl('card', 'header', 'hcSize');
      }]);
      items.push(['Shuffle header look', () => {
        if (typeof buildSafeHeaderShufflePatch === 'function') {
          Object.assign(card, buildSafeHeaderShufflePatch(card));
          commitHistoryNow();
          syncAllControls();
          renderStage();
          toast('Shuffled header look (size, hole & staples kept)');
        }
      }]);
      items.push([ui.headerFolded ? 'Show flat header sheet' : 'Show folded bag header', () => {
        labEl(ui.headerFolded ? 'btnHcViewFlat' : 'btnHcViewFront')?.click();
      }]);
      items.push(['Export Header PNG', () => labEl('btnExpHeaderPng')?.click()]);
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

    if (!proof) items.push([getShowSelectionBoxes() ? 'Hide selection handles' : 'Show selection handles', () => {
      labEl('btnToggleHandles')?.click();
    }]);
    if (!proof && document.body.dataset.workspace !== 'Production') items.push(['Duplicate current design', () => labEl('btnDupCard')?.click()]);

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


