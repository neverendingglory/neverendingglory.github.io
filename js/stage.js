'use strict';

// live proofing desk renderer, drag-to-place head art, holo shimmer, and mm rulers
// yes, staring at fake holographic shimmer for 20 minutes counts as design work
const manualFoilLight = new WeakSet();
const foilHandoffs = new WeakMap();
function readFoilPosition(box, axis) {
  return (Number(box.style.getPropertyValue('--holo-p' + axis)) + 1) / 2;
}

function paintFoilLight(box, nx, ny, strength = .22) {
  box.style.setProperty('--holo-px', (nx * 2 - 1).toFixed(3));
  box.style.setProperty('--holo-py', (ny * 2 - 1).toFixed(3));
  box.querySelectorAll('linearGradient[id$="holoSheen"]').forEach((grad) => {
    grad.setAttribute('x1', `${Math.round((1 - nx) * 40)}%`);
    grad.setAttribute('y1', `${Math.round((1 - ny) * 40)}%`);
    grad.setAttribute('x2', `${Math.round(60 + nx * 40)}%`);
    grad.setAttribute('y2', `${Math.round(60 + ny * 40)}%`);
    const stops = grad.querySelectorAll('stop');
    if (stops.length >= 4) {
      const mid1 = Math.max(15, Math.min(60, Math.round(nx * 55 + 12)));
      const mid2 = Math.max(mid1 + 12, Math.min(88, Math.round(ny * 45 + 42)));
      stops[1].setAttribute('offset', `${mid1}%`);
      stops[1].setAttribute('stop-opacity', (0.14 + nx * strength).toFixed(2));
      stops[2].setAttribute('offset', `${mid2}%`);
      stops[2].setAttribute('stop-opacity', (0.16 + ny * strength).toFixed(2));
    }
  });
}

function clearFoilLight(box) {
  foilHandoffs.delete(box);
  box.style.setProperty('--holo-px', '0');
  box.style.setProperty('--holo-py', '0');
  box.querySelectorAll('linearGradient[id$="holoSheen"]').forEach((grad) => {
    const stops = grad.querySelectorAll('stop');
    if (stops.length >= 4) {
      stops[1].setAttribute('offset','38%');
      stops[1].setAttribute('stop-opacity','0.10');
      stops[2].setAttribute('offset','68%');
      stops[2].setAttribute('stop-opacity','0.16');
    }
    grad.setAttribute('x1', '0%');
    grad.setAttribute('y1', '0%');
    grad.setAttribute('x2', '100%');
    grad.setAttribute('y2', '100%');
  });
}

function bindFoilLight(box) {
  const create = !!box.dataset.foilLight;
  const reduced = create && window.matchMedia('(prefers-reduced-motion: reduce)');
  let x, y, tx, ty, frame = 0, last = 0;
  let vx = 0, vy = 0;
  function tick(now) {
    frame = 0;
    if (!box.isConnected) return;
    // Critically damped spring, with time in seconds so high refresh rates feel the same.
    const dt = Math.max(0, Math.min((now - last) / 1000, .05));
    last = now;
    const k = 30, decay = Math.exp(-k * dt);
    const ax = vx + k * (x - tx), ay = vy + k * (y - ty);
    x = tx + (x - tx + ax * dt) * decay;
    y = ty + (y - ty + ay * dt) * decay;
    vx = (vx - k * ax * dt) * decay;
    vy = (vy - k * ay * dt) * decay;
    if (Math.hypot(x - tx, y - ty, vx / k, vy / k) < .001) {
      paintFoilLight(box, tx, ty);
      return;
    }
    paintFoilLight(box, x, y);
    frame = requestAnimationFrame(tick);
  }
  const resetShimmer = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    const manual = manualFoilLight.delete(box);
    if (!ui.autoShimmer) clearFoilLight(box);
    else if (manual && !reduced.matches) {
      foilHandoffs.set(box, { time: performance.now(), x: readFoilPosition(box, 'x'), y: readFoilPosition(box, 'y') });
    }
  };
  box.addEventListener('pointermove', (e) => {
    if (reduced.matches) return;
    const rect = box.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    if (!create) return paintFoilLight(box, nx, ny);
    manualFoilLight.add(box);
    foilHandoffs.delete(box);
    tx = nx;
    ty = ny;
    if (frame) return;
    x = readFoilPosition(box, 'x');
    y = readFoilPosition(box, 'y');
    vx = vy = 0;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  });
  box.addEventListener('pointerleave', resetShimmer);
  box.addEventListener('pointercancel', resetShimmer);
}

function bindInteractiveStageFeatures(mount) {
  const meta = mount.querySelector('[data-fit31]'),
    info = document.getElementById('fitInfo31'),
    room = document.getElementById('room31');
  if (info && room) {
    const ja = studioLang === 'ja',
      st = stickers[ui.activeIdx];
    room.hidden = true;
    info.textContent = '';
    if (meta) {
      const d = meta.dataset,
        bad = d.conflict31 === '1',
        adjust = d.adjust31 === '1',
        mm = ((Number(d.fit31) * getStickerMm()) / 1000).toFixed(1);
      info.textContent = bad
        ? ja
          ? '重なりの可能性があります。'
          : 'Possible overlap. '
        : adjust
          ? ja
            ? '自動調整後 ' + mm + ' mm'
            : 'Fitted to ' + mm + ' mm'
          : '';
      info.style.color = bad ? '#af3523' : '';
      room.hidden = !(
        getStickerArtUrl(st) &&
        (bad || Number(d.fit31) < st.titleSize * 0.8) &&
        Number(d.room31) >
          500 +
            (st.artY ?? 95) -
            3.8 *
              st.artScale *
              (Math.abs(Math.cos(((st.artRot || 0) * Math.PI) / 180)) +
                Math.abs(Math.sin(((st.artRot || 0) * Math.PI) / 180)))
      );
      room.dataset.top = d.room31;
      room.textContent = ja ? '絵を縮小して余白を確保' : 'Shrink art to make room';
    }
  }
  const s = stickers[ui.activeIdx];
  if (document.body.dataset.workspace !== 'Finish' && ui.autoAvoidOverlap && typeof applyLiveCollisionGuard === 'function' && !mount?.querySelector('.is-dragging-art')) {
    applyLiveCollisionGuard(s);
  }

  mount.querySelectorAll('[data-holo-interactive="1"]').forEach(bindFoilLight);

  // 1B. Interactive Before/After CMYK & Matte Proof Split Divider
  mount.querySelectorAll('[data-proof-split="1"]').forEach((wrap) => {
    const line = wrap.querySelector('.proof-split-line');
    const right = wrap.querySelector('.proof-split-right');
    if (!line || !right) return;
    let draggingSplit = false;
    const updateSplit = (clientX) => {
      const rect = wrap.getBoundingClientRect();
      const pct = Math.max(5, Math.min(95, ((clientX - rect.left) / Math.max(1, rect.width)) * 100));
      ui.proofSplitPct = Math.round(pct);
      line.style.left = `${pct.toFixed(1)}%`;
      right.style.clipPath = `inset(0 0 0 ${pct.toFixed(1)}%)`;
    };
    line.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      draggingSplit = true;
      line.setPointerCapture(e.pointerId);
    });
    line.addEventListener('pointermove', (e) => {
      if (!draggingSplit) return;
      updateSplit(e.clientX);
    });
    const endSplit = () => {
      draggingSplit = false;
    };
    line.addEventListener('pointerup', endSplit);
    line.addEventListener('pointercancel', endSplit);
  });

  if (typeof enhanceStageDirectEdit === 'function') enhanceStageDirectEdit(mount);
  // 2. Direct Drag to Position & Shift+Wheel to Scale Monster Head
  mount.querySelectorAll('[data-drag-sticker="1"]').forEach((box) => {
    bindStageLayerDrag(box, s, () => {
      commitHistoryNow();
      renderStage();
    });
    bindInlineTitleEdit(box, s);
    box.addEventListener('pointerdown', (e) => {
      if (e.target.closest('g[id$="-main-title"],g[id$="-number-badge"],input')) e.stopImmediatePropagation();
    });
    if (!hasStickerArt(s)) return;
    box.classList.add('cursor-grab');
    let dragging = false, movedArt = false;
    let startX = 0,
      startY = 0,
      origX = 0,
      origY = 0;

    box.addEventListener('pointerdown', (e) => {
      if (ui.stageSpaceDown || e.button !== 0 || !e.isPrimary || e.target.closest('button, .art-edit-handle, [data-object21]')) return;
      if (s.artLocked) return;
      e.preventDefault();
      box.setPointerCapture(e.pointerId);
      movedArt = false;
      dragging = true;
      box.classList.remove('cursor-grab');
      box.classList.add('cursor-grabbing', 'is-dragging-art');
      startX = e.clientX;
      startY = e.clientY;
      origX = s.artX || 0;
      origY = s.artY ?? 95;
    });

    const SNAP_STOPS = [
      { val: 0, pct: '50%', label: 'CENTER', isThird: false },
      { val: -167, pct: '33.333%', label: '1/3', isThird: true },
      { val: 167, pct: '66.667%', label: '2/3', isThird: true },
    ];
    const findSnapStop = (v,limit) => SNAP_STOPS.find((st) => Math.abs(v - st.val) <= limit) || null;

    const setSnapGuides = (snapX, snapY, curX, curY, showPill) => {
      let vLine = box.querySelector('.stage-snap-v');
      let hLine = box.querySelector('.stage-snap-h');
      let pill = box.querySelector('.stage-snap-pill');
      if (snapX) {
        if (!vLine) {
          vLine = document.createElement('div');
          vLine.className = 'stage-snap-v pointer-events-none absolute top-0 bottom-0 -translate-x-1/2 w-[1.5px] z-30';
          vLine.style.background = '#EC008C';
          vLine.style.boxShadow = '0 0 4px rgba(255, 255, 255, 0.72)';
          box.appendChild(vLine);
        }
        vLine.style.left = snapX.pct;
        vLine.classList.toggle('is-third', !!snapX.isThird);
      } else if (vLine) {
        vLine.remove();
      }
      if (snapY) {
        if (!hLine) {
          hLine = document.createElement('div');
          hLine.className = 'stage-snap-h pointer-events-none absolute left-0 right-0 -translate-y-1/2 h-[1.5px] z-30';
          hLine.style.background = '#EC008C';
          hLine.style.boxShadow = '0 0 4px rgba(255, 255, 255, 0.72)';
          box.appendChild(hLine);
        }
        hLine.style.top = snapY.pct;
        hLine.classList.toggle('is-third', !!snapY.isThird);
      } else if (hLine) {
        hLine.remove();
      }
      if (showPill) {
        if (!pill) {
          pill = document.createElement('div');
          pill.className = 'stage-snap-pill pointer-events-none';
          box.appendChild(pill);
        }
        const xPart = snapX ? `${snapX.label} X=${curX}` : `X=${curX}`;
        const yPart = snapY ? `${snapY.label} Y=${curY}` : `Y=${curY}`;
        pill.textContent = `${xPart} · ${yPart}`;
        pill.classList.toggle('is-snapped', !!(snapX || snapY));
      } else if (pill) {
        pill.remove();
      }
    };

    box.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      if (!movedArt && Math.hypot(e.clientX-startX,e.clientY-startY)<5) return;
      movedArt = true;
      const rect = box.getBoundingClientRect();
      const factor = 1000 / Math.max(1, rect.width);
      let nx = Math.max(-300, Math.min(300, Math.round(origX + (e.clientX - startX) * factor)));
      let ny = Math.max(-300, Math.min(300, Math.round(origY + (e.clientY - startY) * factor)));
      let snappedX = null;
      let snappedY = null;
      const snapEnabled = ui.snapToGuides !== false && !e.altKey;
      const lockY = e.shiftKey && Math.abs(nx-origX)>=Math.abs(ny-origY);
      const lockX = e.shiftKey && !lockY;
      if (lockY) ny=origY;
      if (lockX) nx=origX;
      const limit=Math.min(24,Math.max(5,(document.body.dataset.createStep==='creature' ? 8 : 5)*factor));
      if (snapEnabled) {
        snappedX = !lockX && findSnapStop(nx,limit);
        if (snappedX) nx = snappedX.val;
        snappedY = !lockY && findSnapStop(ny,limit);
        if (snappedY) ny = snappedY.val;
      }
      setSnapGuides(snappedX, snappedY, nx, ny, true);
      if (e.shiftKey) box.querySelector('.stage-snap-pill').textContent += lockX ? '  ↕' : '  ↔';
      s.artX = nx;
      s.artY = ny;
      const selection = box.querySelector('.art-selection-box');
      if (selection) {
        selection.style.left = (50 + nx/10) + '%';
        selection.style.top = (50 + ny/10) + '%';
      }
      for (const artG of box.querySelectorAll(
        'g[id$="creature-art"],g[id$="creature-art-back"],g[id$="creature-art-front"]'
      )) {
        artG.setAttribute(
          'transform',
          `translate(${(500 + nx).toFixed(1)},${(500 + ny).toFixed(1)}) rotate(${s.artRot || 0}) scale(${s.artFlipX ? -1 : 1},1)`
        );
      }
      const elX = document.getElementById('sArtX');
      const elY = document.getElementById('sArtY');
      if (elX) elX.value = nx;
      if (elY) elY.value = ny;
      const vX = document.getElementById('vArtX');
      const vY = document.getElementById('vArtY');
      if (vX) vX.textContent = nx;
      if (vY) vY.textContent = ny;
    });

    const endDrag = (event) => {
      if (!dragging) return;
      dragging = false;
      setSnapGuides(false, false, 0, 0, false);
      box.classList.remove('cursor-grabbing', 'is-dragging-art');
      box.classList.add('cursor-grab');
      if (!movedArt) return;
      if (event.type === 'pointercancel') {
        s.artX = origX;
        s.artY = origY;
        for (const [axis, value] of [['X', origX], ['Y', origY]]) {
          labEl('sArt' + axis).value = value;
          labEl('vArt' + axis).textContent = value;
        }
        syncDesignControls('sArtX');
      } else commitHistoryNow();
      renderStage();
    };
    box.addEventListener('pointerup', endDrag);
    box.addEventListener('pointercancel', endDrag);

    box.addEventListener(
      'wheel',
      (e) => {
        if (!e.shiftKey || e.ctrlKey || e.metaKey || s.artLocked) return;
        e.preventDefault();
        const delta = e.deltaY < 0 ? 2 : -2;
        s.artScale = Math.max(20, Math.min(125, Math.round((s.artScale || DEFAULT_HEAD_SCALE) + delta)));
        const elS = document.getElementById('sArtScale');
        const vS = document.getElementById('vArtScale');
        if (elS) elS.value = s.artScale;
        if (vS) vS.textContent = s.artScale + '%';
        renderStage();
        scheduleHistoryCommit();
      },
      { passive: false }
    );
  });
}

let _whiteMaskPreviewToken = 0;
async function applyWhiteMaskPreviewOverlay(mount) {
  mount.querySelectorAll('.white-mask-preview-img').forEach((n) => n.remove());
  if (!ui.previewWhiteMask) return;
  const targets = mount.querySelectorAll('[data-drag-sticker="1"],[data-finish-proof]');
  if (!targets.length || typeof makeWhiteUnderbaseCanvas !== 'function') return;
  const token = ++_whiteMaskPreviewToken;
  try {
    const canvas = await makeWhiteUnderbaseCanvas(ui.activeIdx, 512, ui.chokeMm, null, !!ui.stickerBleed);
    if (token !== _whiteMaskPreviewToken) return;
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = 'rgba(230, 0, 160, 0.52)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/png');
    targets.forEach((box) => {
      const img = document.createElement('img');
      img.src = dataUrl;
      img.alt = 'Spot White Choke Preview';
      img.className = 'white-mask-preview-img absolute inset-0 z-20 w-full h-full pointer-events-none';
      box.appendChild(img);
    });
  } catch (err) {
    console.warn('White mask preview skipped:', err);
  }
}

let _shimmerRaf = null;
// gentle sine wave shimmer so the foil breathes like you're tilting it under a nakano broadway display case
function startAutoShimmerLoop() {
  if (_shimmerRaf) return;
  const tick = (t) => {
    const mount = document.getElementById('previewMount');
    if (!ui.autoShimmer) {
      _shimmerRaf = null;
      if (mount) {
        mount.querySelectorAll('[data-holo-interactive="1"]').forEach((box) => {
          box.classList.remove('is-shimmering');
          if (!manualFoilLight.has(box)) clearFoilLight(box);
        });
      }
      return;
    }
    if (
      document.hidden ||
      document.body.classList.contains('is-lab-page') ||
      document.querySelector('#presentMode79[open]')
    ) {
      _shimmerRaf = requestAnimationFrame(tick);
      return;
    }
    const phase = (t % 3600) / 3600;
    const nx = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2);
    const ny = 0.5 + 0.5 * Math.cos(phase * Math.PI * 2);
    if (mount) {
      mount.querySelectorAll('[data-holo-interactive="1"]').forEach((box) => {
        box.classList.add('is-shimmering');
        if (manualFoilLight.has(box)) return;
        const from = foilHandoffs.get(box);
        if (from) {
          // Blend into the moving light without restarting its cycle.
          const t01 = Math.max(0, Math.min(1, (t - from.time) / 220));
          const mix = t01 * t01 * (3 - 2 * t01);
          paintFoilLight(box, from.x + (nx - from.x) * mix, from.y + (ny - from.y) * mix, .22 + .02 * mix);
          if (t01 === 1) foilHandoffs.delete(box);
        } else {
          paintFoilLight(box, nx, ny, .24);
        }
      });
    }
    _shimmerRaf = requestAnimationFrame(tick);
  };
  _shimmerRaf = requestAnimationFrame(tick);
}

let _stageRenderRaf = null;
let _stagePendingWhenHidden = false;
window._studioPerf = window._studioPerf || {
  renders: 0,
  skippedHidden: 0,
  lastRenderMs: 0,
  totalRenderMs: 0,
  samples: [],
  errors: [],
};
window.resetStudioPerf = () => {
  const p = window._studioPerf;
  p.renders = 0;
  p.skippedHidden = 0;
  p.lastRenderMs = 0;
  p.totalRenderMs = 0;
  p.samples = [];
  p.errors = [];
};
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && _stagePendingWhenHidden) {
    _stagePendingWhenHidden = false;
    renderStage();
  }
});
function renderStage() {
  if (document.hidden) {
    _stagePendingWhenHidden = true;
    window._studioPerf.skippedHidden++;
    return;
  }
  if (_stageRenderRaf) return;
  _stageRenderRaf = requestAnimationFrame(paintPendingStage);
}
// Replace the old proof on discrete product changes. Slider edits stay batched.
function flushPlateView() {
  if (!_stageRenderRaf) return;
  cancelAnimationFrame(_stageRenderRaf);
  paintPendingStage();
  centerDesk();
}

function paintPendingStage() {
  _stageRenderRaf = null;
  const t0 = performance.now();
  renderStageNow();
  const dt = performance.now() - t0;
  window._studioPerf.renders++;
  window._studioPerf.lastRenderMs = +dt.toFixed(2);
  window._studioPerf.samples.push(dt);
  if (window._studioPerf.samples.length > 60) window._studioPerf.samples.shift();
  window._studioPerf.totalRenderMs = window._studioPerf.samples.reduce((a, b) => a + b, 0);
}

function buildFoilSampleSvg97(stickerObj, idPrefix) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="100%" height="100%" class="absolute inset-0">
    <defs>
      <linearGradient id="${idPrefix}holoSheen" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fff" stop-opacity="0.22"/><stop offset="38%" stop-color="#ffeb8c" stop-opacity="0.10"/><stop offset="68%" stop-color="#78fff5" stop-opacity="0.16"/><stop offset="100%" stop-color="#fff" stop-opacity="0.20"/></linearGradient>
      <linearGradient id="${idPrefix}rainbowGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff4d6d"/><stop offset="22%" stop-color="#ffd166"/><stop offset="45%" stop-color="#06d6a0"/><stop offset="68%" stop-color="#118ab2"/><stop offset="88%" stop-color="#9b5de5"/><stop offset="100%" stop-color="#ff4d6d"/></linearGradient>
      <linearGradient id="${idPrefix}goldFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#b8861e"/><stop offset="28%" stop-color="#f3d479"/><stop offset="52%" stop-color="#c9972c"/><stop offset="78%" stop-color="#fae49e"/><stop offset="100%" stop-color="#9c6e14"/></linearGradient>
      <linearGradient id="${idPrefix}silverFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#8b949e"/><stop offset="30%" stop-color="#eef2f6"/><stop offset="54%" stop-color="#9aa3ad"/><stop offset="78%" stop-color="#f5f7fa"/><stop offset="100%" stop-color="#78818b"/></linearGradient>
    </defs>
    ${buildStickerBackdropSVG(idPrefix, 'holo', stickerObj.col1, stickerObj.holoStyle, stickerObj)}
  </svg>`;
}
function buildHoloUnderHtml(stickerObj, idPrefix, preview = false) {
  const stock = stickerObj.holoStyle || 'prism';
  const optics = !preview ? '' : stock === 'cosmos'
    ? '<div class="foil-optics"><i></i><i></i><i></i></div>'
    : ['prism','diamond38','grid38','radiant','emboss38','secret-gold'].includes(stock)
      ? '<div class="foil-optics"></div>' : '';
  const tex = stickerObj.holoTexture || 'diamond';
  const texLayer = tex !== 'none' ? `<div class="holo-micro-pattern holo-tex-${escXml(tex)}"></div>` : '';
  const foilSvg = buildFoilSampleSvg97(stickerObj, idPrefix);
  return `<div class="holo-fx-under stock-${escXml(stickerObj.holoStyle || 'prism')}" aria-hidden="true">
    ${foilSvg}
    <div class="holo-refraction holo-refraction-1"></div>
    <div class="holo-refraction holo-refraction-2"></div>
    ${texLayer}${optics}
  </div>`;
}

function buildHoloOverHtml() {
  return `<div class="holo-fx-over" aria-hidden="true">
    <div class="holo-spotlight"></div>
    <div class="holo-glare"></div>
  </div>`;
}

let _lastRulerKey = '';
function renderStageRulerLabels(pxPerMm) {
  const sc = document.getElementById('stageScroll');
  const rTop = document.getElementById('stageRulerTop');
  const rLeft = document.getElementById('stageRulerLeft');
  if (!sc || !rTop || !rLeft) return;
  if (!ui.showRulers) return;

  const w = sc.clientWidth;
  const h = sc.clientHeight;
  const key = `${pxPerMm.toFixed(2)}|${w}|${h}`;
  if (key === _lastRulerKey) return;
  _lastRulerKey = key;

  const stepMm = pxPerMm * 10 >= 28 ? 10 : pxPerMm * 20 >= 28 ? 20 : 50;
  const maxXMm = Math.ceil(Math.max(0, w - 18) / pxPerMm);
  const maxYMm = Math.ceil(Math.max(0, h - 18) / pxPerMm);

  let topHtml = '<span class="ruler-origin">mm</span>';
  for (let mm = 0; mm <= maxXMm; mm += stepMm) {
    const leftPx = (18 + mm * pxPerMm).toFixed(1);
    topHtml += `<span class="ruler-lbl-top" style="left:${leftPx}px">${mm}</span>`;
  }
  rTop.style.minWidth = `${w}px`;
  rTop.innerHTML = topHtml;

  let leftHtml = '';
  for (let mm = 0; mm <= maxYMm; mm += stepMm) {
    const topPx = (mm * pxPerMm + 2).toFixed(1);
    leftHtml += `<span class="ruler-lbl-left" style="top:${topPx}px">${mm}</span>`;
  }
  rLeft.style.height = `${Math.max(0, h - 18)}px`;
  rLeft.innerHTML = leftHtml;
}

function getStagePxPerMm(scale) {
  const stMm = getStickerMm();
  const production = document.body.dataset.workspace === 'Production';
  if (ui.mode === 'kit') return production ? productionKitMetrics().unit * scale : (440 * scale) / stMm;
  const displayedMm = stMm + (production && ui.stickerBleed ? 4 : 0);
  if (ui.mode === 'sticker') {
    if (ui.stickerCompare) return (330 * scale) / (ui.selCompareFace ? 69 : displayedMm);
    if (ui.stickerGrid) return Math.max(100, (580 * scale - 16) / 2) / stMm;
    return (440 * scale) / displayedMm;
  }
  if (ui.mode === 'sticker-back') return (440 * scale) / displayedMm;
  if (ui.mode === 'card-front' || ui.mode === 'card-back') return (350 * scale) / 69;
  if (ui.mode === 'spread') return (305 * scale) / 69;
  if (ui.mode === 'header-card') {
    const d = getHeaderCardDims();
    const flat = (ui.headerView || 'flat') === 'flat';
    return (460 * scale) / (flat && ui.packBleed ? d.w + 6 : d.w);
  }
  if (ui.mode === 'ofuda') {
    const od = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
    const ofBasePx = Math.round(165 * (od.w / 30));
    return (ofBasePx * scale) / (ui.packBleed ? od.w + 6 : od.w);
  }
  return (440 * scale) / displayedMm;
}

function syncStageRulerScale(scale) {
  const sc = document.getElementById('deskFrame');
  if (!sc) return;
  const pxPerMm = getStagePxPerMm(scale);
  sc.style.setProperty('--px-per-mm', `${pxPerMm.toFixed(3)}px`);
  sc.style.setProperty('--mm-minor', `${pxPerMm.toFixed(3)}px`);
  sc.style.setProperty('--mm-mid', `${(pxPerMm * 5).toFixed(3)}px`);
  sc.style.setProperty('--mm-major', `${(pxPerMm * 10).toFixed(3)}px`);
  renderStageRulerLabels(pxPerMm);
  requestAnimationFrame(() => renderStageRulerLabels(getStagePxPerMm(ui.zoom / 100)));
}

function syncCardBackOverlapWarningUI() {
  const warnEl = document.getElementById('cardBackOverlapWarn');
  if (warnEl) {
    const warning = getCardBackOverlapWarning();
    warnEl.textContent = warning;
    warnEl.classList.toggle('hidden', !warning);
  }
  const qEl = document.getElementById('qrContrastWarn');
  if (qEl) {
    const qMsg = getQrContrastWarning();
    qEl.textContent = qMsg;
    qEl.classList.toggle('hidden', !qMsg);
  }
}

function getStickerBackdropClass(backdrop) {
  if (!backdrop || backdrop === 'transparent' || backdrop === 'checker') return 'stage-checker';
  if (backdrop === 'mat') return 'cutting-mat';
  if (backdrop === 'white') return 'bg-white';
  return 'bg-black';
}

const _shineMaskCache42 = new Map();
function createFoilLight(stock) {
  if (['gold','leaf38','secret-gold','emboss38','confetti','satinGold','kirikane'].includes(stock)) return 'gold';
  if (['silver','silver38','angel38','lathe22','satinSilver'].includes(stock)) return 'silver';
  if (['pearl38','omamori38','custom21','phosphor','raden'].includes(stock)) return 'soft';
  return 'prism';
}
function buildStickerStageCardHtml(stickerObj, idPrefix, opts) {
  const {
    sizeStyle = '',
    draggable = false,
    includeGuides = false,
    overlayHtml = '',
    cmykCls = '',
  } = opts || {};
  const isHolo = stickerObj.backdrop === 'holo';
  const light = isHolo && document.body.dataset.workspace === 'Create'
    ? ` data-foil-light="${createFoilLight(stickerObj.holoStyle)}"` : '';
  const holoAttr = isHolo ? 'data-holo-interactive="1"' + light : '';
  const proof = document.body.dataset.workspace === 'Finish';
  const dragAttr = proof ? 'data-finish-proof="1"' : draggable ? 'data-drag-sticker="1"' : '';
  const touchCls = draggable && !proof ? 'touch-none' : '';
  const holoCardCls = isHolo
    ? `holo-3d-card holo-style-${escXml(stickerObj.holoStyle || 'prism')}${ui.holo3dTilt ? ' holo-tilt-on' : ''}${ui.autoShimmer ? ' is-shimmering' : ''}`
    : '';
  const bgCls = getStickerBackdropClass(stickerObj.backdrop);
  const isCreateWs42 = ['Create','Finish'].includes(document.body.dataset.workspace);
  const showBleed42 = !!ui.stickerBleed && !isCreateWs42;
  const svg = renderStickerSVG(stickerObj, idPrefix, {
    includeBackdrop: !isHolo,
    includeGuides: includeGuides && !isCreateWs42,
    includeArt: true,
    includeBleed: showBleed42,
  });
  const underHtml = isHolo ? buildHoloUnderHtml(stickerObj, `${idPrefix}foil-`, !!light) : '';
  let overHtml = isHolo ? buildHoloOverHtml() : '';
  if (isHolo && ui.whiteMaskLayers) {
    const ink = normalizeWhiteMaskLayers(ui.whiteMaskLayers);
    const shiny = Object.fromEntries(Object.entries(ink).map(([k, lv]) => [k, lv < 100]));
    if (Object.values(shiny).some(Boolean) || objects21(stickerObj).some((o) => !o.hidden && o.white === false)) {
      const cacheKey = JSON.stringify([stickerObj, showBleed42, light ? ink : shiny, getStickerMm()], (_k, v) =>
        typeof v === 'string' && v.length > 256 ? v.length + ':' + v.slice(0, 32) + v.slice(-16) : v
      );
      let mask = _shineMaskCache42.get(cacheKey);
      if (!mask) {
        const alpha = renderStickerSVG(stickerObj, 'shine20-', {
          includeBackdrop: false,
          includeArt: true,
          includeBleed: showBleed42,
          // Opaque ink still needs to cover reflective layers underneath it.
          layers: light ? { foilPreview: true, previewInk: ink } : { ...shiny, foilPreview: true },
          widthAttr: 900,
          heightAttr: 900,
        });
        mask = svgToDataUrl(alpha).replaceAll("'", '%27');
        if (_shineMaskCache42.size >= 16) {
          _shineMaskCache42.delete(_shineMaskCache42.keys().next().value);
        }
        _shineMaskCache42.set(cacheKey, mask);
      }
      overHtml += '<div class="foil-reflect-on" style="mask-image:url(&quot;' + mask + '&quot;)"></div>';
    }
  }
  const dcShape = stickerObj.dieCutShape || 'square';
  const cssClip = !showBleed42
    ? isCustomCut(dcShape)
      ? getCustomCutClipPath(dcShape)
      : dcShape === 'circle'
        ? 'clip-path:circle(50% at 50% 50%);'
        : dcShape === 'octagon'
          ? 'clip-path:polygon(29% 0%, 71% 0%, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0% 71%, 0% 29%);'
          : dcShape === 'shield'
            ? 'clip-path:polygon(4% 4.5%,50% 2.25%,96% 4.5%,100% 12%,100% 54%,96.875% 67.5625%,87.5% 79.75%,71.875% 90.5625%,50% 100%,28.125% 90.5625%,12.5% 79.75%,3.125% 67.5625%,0% 54%,0% 12%);' +
              'clip-path:shape(from 4% 4.5%,curve to 96% 4.5% with 50% 0%,line to 100% 12%,line to 100% 54%,curve to 50% 100% with 100% 82.5%,curve to 0% 54% with 0% 82.5%,line to 0% 12%,close);'
            : dcShape === 'ema'
              ? 'clip-path:polygon(50% 0%, 100% 22%, 100% 97%, 0% 97%, 0% 22%);'
              : dcShape === 'diamond'
                ? 'clip-path:polygon(50% 1%, 99% 50%, 50% 99%, 1% 50%);'
                : dcShape === 'scallop'
                  ? 'clip-path:circle(50% at 50% 50%);'
                  : stickerObj.dieCutCorners
              ? 'border-radius:2.5%;'
              : ''
    : '';
  const borderCls = !showBleed42 && dcShape !== 'square' ? '' : 'border border-brass-hair';
  const combinedStyle = `${sizeStyle}${cssClip}`;
  const styleAttr = combinedStyle ? `style="${combinedStyle}"` : '';
  let bleedHtml = '';
  if (showBleed42) {
    const mm = getStickerMm();
    const insetPct = ((2 / (mm + 4)) * 100).toFixed(2);
    bleedHtml = `<div class="pointer-events-none absolute inset-0 z-[25]" aria-hidden="true">
      <div class="absolute inset-0 border border-dashed border-[#ef4444]"></div>
      <div class="absolute border border-[#00ebff]" style="inset:${insetPct}%"></div>
      ${document.body.dataset.workspace === 'Production' ? '' : '<span class="absolute top-0.5 right-1 px-1 rounded-[1px] bg-sumi/80 text-[#00ebff] font-mono text-[8px] leading-tight">2mm BLEED</span>'}
    </div>`;
  }
  return `<div ${dragAttr} ${holoAttr} ${styleAttr} class="relative aspect-square overflow-hidden ${borderCls} ${touchCls} ${bgCls} ${holoCardCls}">${underHtml}<div class="holo-svg-layer ${cmykCls}">${svg}</div>${overHtml}${bleedHtml}${overlayHtml}</div>`;
}


// v41.71 — Polished Japanese plate captions & subtle selected-product highlighting
const PLATE_DAIJI71 = ['壱', '弐', '参', '肆', '伍', '陸', '漆', '捌', '玖', '拾'];

function formatPlateNumJa71(num) {
  const n = Math.max(1, Number(num) || 1);
  return '第' + (PLATE_DAIJI71[n - 1] || String(n)) + '版';
}

function buildPlateCaptionHtml71(plateIndex, titleText, extraHtml = '') {
  const numJa = formatPlateNumJa71(plateIndex);
  return `<span class="plate-caption71 font-serif text-[11px] font-bold uppercase tracking-[0.12em] text-sumi"><span class="plate-num71" lang="ja">${numJa}</span><span class="plate-title71">${escXml(titleText)}</span>${extraHtml}</span>`;
}

function syncSelectedProductHighlight71(mount) {
  if (!mount) return;
  const mounts = Array.from(mount.querySelectorAll('.specimen-mount[data-product-kind]'));
  if (!mounts.length) return;
  const singleProduct = mounts.length === 1;
  let activeKind = ui.selectedProduct71 || '';
  if (!activeKind || !mounts.some((m) => m.dataset.productKind === activeKind)) {
    if (ui.mode === 'kit' && !['Create','Studio'].includes(document.body.dataset.workspace)) {
      activeKind = ui.sidebarPanel === 'card' ? 'card-front' : 'sticker';
    } else if (ui.mode === 'spread') {
      const backActive = document.querySelector('.ctab-btn[data-ctab="back"].border-oxblood');
      activeKind = backActive ? 'card-back' : 'card-front';
    } else {
      activeKind = mounts[0].dataset.productKind || '';
    }
  }
  mounts.forEach((m) => {
    const isSel = !singleProduct && m.dataset.productKind === activeKind;
    m.classList.toggle('is-selected-product71', isSel);
    const col = m.closest('.specimen-col71');
    if (col) col.classList.toggle('is-selected-col71', isSel);
  });
}

function bindProductSelect71(mount) {
  if (!mount) return;
  const mounts = mount.querySelectorAll('.specimen-mount[data-product-kind]');
  if (mounts.length > 1) {
    mounts.forEach((m) => {
      m.addEventListener('pointerdown', () => {
        const kind = m.dataset.productKind;
        if (!kind) return;
        if (document.body.dataset.workspace === 'Studio' && ui.mode === 'spread') {
          const side = kind === 'card-back' ? 'back' : 'front';
          document.querySelector('.ctab-btn[data-ctab="'+side+'"]')?.click();
        }
        ui.selectedProduct71 = kind;
        syncSelectedProductHighlight71(mount);
      });
      const cap = m.closest('.specimen-col71')?.querySelector('.plate-caption71, .card-pair-label');
      if (cap && !cap.dataset.syncBound90) {
        cap.dataset.syncBound90 = '1';
        cap.classList.add('is-clickable-caption90');
        cap.title = pickEnJa('Click to focus this product in the sidebar', 'クリックしてこの製品の編集パネルを表示');
        cap.addEventListener('click', () => {
          const kind = m.dataset.productKind;
          if (!kind) return;
          ui.selectedProduct71 = kind;
          if (kind === 'sticker') {
            ui.sidebarPanel = 'sticker';
            syncModeUI();
          } else if (kind === 'card-front' || kind === 'card-back') {
            ui.sidebarPanel = 'card';
            syncModeUI();
            const ctab = document.querySelector(`.ctab-btn[data-ctab="${kind === 'card-back' ? 'back' : 'front'}"]`);
            if (ctab && !ctab.classList.contains('border-oxblood')) ctab.click();
          }
          syncSelectedProductHighlight71(mount);
        });
      }
    });
  }
  syncSelectedProductHighlight71(mount);
  window.syncPresentationBar71?.();
}

function renderStageNow() {
  const stageSc = document.getElementById('stageScroll');
  const prevScrollLeft = stageSc ? stageSc.scrollLeft : 0;
  const prevScrollTop = stageSc ? stageSc.scrollTop : 0;
  const hadScrollOffset = prevScrollLeft > 1 || prevScrollTop > 1;
  try {
    const editor = document.getElementById('sealBackStudio') || document.getElementById('backingStudio');
    if (editor?.open) editor.refreshProof();
    else renderStageNowBody();
  } finally {
    if (stageSc) {
      if (hadScrollOffset) {
        stageSc.scrollLeft = prevScrollLeft;
        stageSc.scrollTop = prevScrollTop;
      }
      requestAnimationFrame(() => {
        if (!stageSc.isConnected) return;
        if (hadScrollOffset && stageSc.scrollLeft === 0 && stageSc.scrollTop === 0) {
          stageSc.scrollLeft = prevScrollLeft;
          stageSc.scrollTop = prevScrollTop;
        } else if (
          !hadScrollOffset &&
          ui.autoFit &&
          typeof centerDesk === 'function' &&
          stageSc.scrollLeft === 0 &&
          stageSc.scrollTop === 0
        ) {
          centerDesk();
        }
      });
    }
  }
}

function renderStageNowBody() {
  window.scheduleFeaturedLooksRefresh?.();
  const mount = document.getElementById('previewMount');
  const info = document.getElementById('stageInfo');
  const sub = document.getElementById('stageSubInfo');
  const s = stickers[ui.activeIdx];
  const isCreateWs42 = ['Create','Finish'].includes(document.body.dataset.workspace);
  const showMarks =
    !document.body.classList.contains('is-stage-focused') &&
    !document.body.classList.contains('is-collector-display42') &&
    !isCreateWs42;
  const compactLabels = document.getElementById('stageScroll').clientWidth < 820;
  const locale = Math.max(0, STUDIO_LANGS.indexOf(studioLang));
  const shortLabel = [
    ['Seal', 'シール', '貼紙', '贴纸', '씰', 'ซีล'],
    ['Card front', 'カード表', '卡片正面', '卡片正面', '카드 앞면', 'ด้านหน้า'],
    ['Card back', 'カード裏', '卡片背面', '卡片背面', '카드 뒷면', 'ด้านหลัง'],
  ].map((row) => row[locale]);
  if (ui.stickerCompare && stickers.length < 2) {
    document.getElementById('btnStickerSingle').click();
    return;
  }
  const face = document.getElementById('selCompareFace');
  face.hidden = !(ui.mode==='sticker' && ui.stickerCompare);
  if (!face.hidden) {
    if (face.lang !== studioLang || !face.options.length) {
      face.replaceChildren(...shortLabel.map((name,i)=>new Option(name,i)));
      face.lang = studioLang;
      face.setAttribute('aria-label',pickLocaleLabel(['Compare view','比較表示','比較檢視','比较视图','비교 보기','มุมมองเปรียบเทียบ']));
    }
    face.value = String(ui.selCompareFace || 0);
  }
  const scale = ui.zoom / 100;
  // The scrollable desk handles enlarged seals. A viewport cap stalls manual zoom.
  const maxW = scale <= 1 && !phoneSealView74() ? 'max-width:calc(100vw - 2.5rem);' : '';
  const px = (base) => `width:${Math.round(base * scale)}px;${maxW}`;
  const sleeveFoil = card.previewSleeve && s.backdrop === 'holo';
  const isCard3d = sleeveFoil && ui.holo3dTilt;
  const cardFrontCls = isCard3d ? `holo-3d-card holo-tilt-on${ui.autoShimmer ? ' is-shimmering' : ''}` : '';
  const cardOverHtml = sleeveFoil ? buildHoloOverHtml() : '';
  const sleeveHoloAttr = sleeveFoil ? 'data-holo-interactive="1"' : '';
  const splitOn = !!(ui.proofSplit && (ui.cmykProof || ui.matteProof));
  const cmykCls = !splitOn && ui.cmykProof ? 'cmyk-soft-proof' : '';
  const matteCls = !splitOn
    ? [ui.matteProof ? 'matte-proof-sim' : '', cmykCls].filter(Boolean).join(' ')
    : '';
  const proofFilterCls = [ui.matteProof ? 'matte-proof-sim' : '', ui.cmykProof ? 'cmyk-soft-proof' : '']
    .filter(Boolean)
    .join(' ');
  const cardCornerRadiusPx = ui.cardRoundedCorners
    ? Math.round(Math.max(0, Math.min(6, Number(card.cornerRadius ?? 2.5))) * 4.2)
    : 0;
  const cardCornerStyle = cardCornerRadiusPx > 0 ? `border-radius:${cardCornerRadiusPx}px;` : '';
  const cardCornerCls = '';
  const pocketNoteHtml =
    getStickerMm() > getCardPocketMetrics().width
      ? `<span class="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 z-20 px-1.5 py-0.5 rounded-[2px] bg-sumi/85 text-[#facc15] font-mono text-[8.5px] whitespace-nowrap">${tStageInfoText('pocketNote', { mm: getStickerMm() })}</span>`
      : '';
  const wrapProofSplit = (innerHtml) => {
    if (!splitOn) return innerHtml;
    const pct = Math.max(5, Math.min(95, ui.proofSplitPct || 50));
    return `<div class="relative w-full h-full" data-proof-split="1">
      <div class="w-full h-full">${innerHtml}</div>
      <div class="proof-split-right absolute inset-0 ${proofFilterCls} pointer-events-none" style="clip-path:inset(0 0 0 ${pct}%)">${innerHtml}</div>
      <div class="proof-split-line absolute top-0 bottom-0 z-30 w-[2px] bg-oxblood cursor-ew-resize" style="left:${pct}%">
        <span class="absolute top-1.5 right-1.5 px-1 rounded-[1px] bg-sumi/85 text-washi-sheet font-mono text-[8px] pointer-events-none">RGB</span>
        <span class="absolute top-1.5 left-1.5 px-1 rounded-[1px] bg-oxblood/90 text-washi-sheet font-mono text-[8px] pointer-events-none">${escXml(tUi('PROOF'))}</span>
      </div>
    </div>`;
  };

  syncStageRulerScale(scale);
  syncCardBackOverlapWarningUI();

  const prevView42 = mount.dataset.view;
  mount.dataset.view = ui.mode;
  mount.style.transform = '';
  if (prevView42 && prevView42 !== ui.mode) {
    mount.classList.remove('view-enter42');
    void mount.offsetWidth;
    mount.classList.add('view-enter42');
  }
  sub.textContent = `${s.badgePrefix || ''} ${s.badgeNum || ''} · ${s.titleText || ''}`;
  const proofSlug = document.getElementById('deskProofSlug');
  if (proofSlug) {
    const sm = getStickerMm();
    const slugMap = {
      kit: document.body.dataset.workspace === 'Studio' ? `表裏 · ${sm}㎜` : `試刷 · ${sm}㎜＋台紙`,
      sticker: `箔押試刷 · ${sm}㎜`,
      'sticker-back': `裏面試刷 · ${sm}㎜`,
      'card-front': '台紙表面 · 63×88㎜',
      'card-back': '台紙裏面 · 63×88㎜',
      spread: '台紙見開 · 63×88㎜',
      'header-card': '袋頭台紙 · 試刷',
      ofuda: `御札帯 · ${(typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 }).w}×${(typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 }).h}㎜`,
    };
    proofSlug.textContent = slugMap[ui.mode] || `試刷 · ${sm}㎜`;
  }

  const emptyArtOverlay = document.body.dataset.workspace !== 'Finish' && !hasStickerArt(s)
    ? `<button type="button" class="btn-drop-head-prompt absolute bottom-[16%] left-1/2 -translate-x-1/2 max-w-[90%] truncate px-2 sm:px-3 py-1 sm:py-1.5 rounded-[2px] bg-washi-sheet/95 hover:bg-oxblood text-sumi hover:text-washi-sheet border border-dashed border-oxblood text-[10px] sm:text-[11px] font-semibold shadow-[2px_2px_0_rgba(29,27,24,0.25)] transition">
         ${escXml(tUi('+ Click or Drop Artwork'))}
       </button>`
    : '';

  const stMm = getStickerMm();
  const _bgLocMap = {
    transparent: 'Transparent (Clear)',
    white: 'White',
    black: 'Black',
    holo: 'Foil',
    mat: 'Mat',
  };
  const _locBg = (b) => tUi(_bgLocMap[b] || b);
  const _ts = (k, v) => tStageInfoText(k, v);

  const productionSet = ui.mode === 'kit' && document.body.dataset.workspace === 'Production';
  const measure = productionSet ? productionKitMetrics() : null;
  if (measure) mount.dataset.plates = String(measure.columns);
  else delete mount.dataset.plates;
  if (ui.mode === 'kit') {
    const bgLabel = _locBg(s.backdrop || 'transparent');
    info.textContent = _ts(
      'kit',
      { mm: stMm, bg: bgLabel },
      `Full Release Kit · ${stMm}×${stMm} Prism Seal (${bgLabel}) + 63×88 Backing Card Front & Back`
    );
    const plateWidth = mm => 'width:' + (mm * measure.unit * scale).toFixed(2) + 'px;';
    const stickerBox = buildStickerStageCardHtml(s, 'kitst-', {
      sizeStyle: measure ? plateWidth(measure.seal) : px(440),
      draggable: true,
      includeGuides: showMarks && ui.stickerGuides,
      overlayHtml: emptyArtOverlay,
      cmykCls,
    });
    if (!productionSet) {
      info.textContent = stMm + ' × ' + stMm + ' mm · ' + document.getElementById('btnModeKit').textContent.trim();
      const back = renderStickerBackSVG(s, 'pairback-', {showPeelSlit:showPeelPreview()});
      const side = (kind, label, html) => `
        <div class="specimen-col71 pair-side">
          <span class="pair-label">${escXml(document.getElementById(label).textContent.trim())}</span>
          <div class="specimen-mount${kind === 'sticker' ? ' holo-3d-scene' : ''}" data-product-kind="${kind}" data-enlarge-mode="${kind}">${html}</div>
        </div>`;
      mount.innerHTML = side('sticker','lblStickerModeBtn',stickerBox) +
        side('sticker-back','btnModeStickerBack',`<div style="${px(440)}aspect-ratio:1">${back}</div>`);
      mount.querySelectorAll('.btn-drop-head-prompt').forEach(btn => btn.onclick = () => document.getElementById('inpArtFile').click());
      bindInteractiveStageFeatures(mount);
      bindProductSelect71(mount);
      return;
    }
    const fSvg = renderCardFrontSVG('kitcf-', {
      includeBleed: true,
      includeGuides: showMarks && card.showGuides,
      includeCropMarks: showMarks && ui.cropMarks,
      showSleeve: card.previewSleeve,
      deskPreview: true,
    });
    const bSvg = renderCardBackSVG('kitcb-', {
      includeBleed: true,
      includeGuides: showMarks && card.showGuides,
      includeCropMarks: showMarks && ui.cropMarks,
    });
    const backSvg = renderStickerBackSVG(s, 'kitback-', {
      includeBleed: !!ui.stickerBleed,
      includeGuides: showMarks && ui.stickerGuides,
      includeCropMarks: showMarks && ui.cropMarks,
      showPeelSlit: showPeelPreview(),
      stockKey: ui.stickerBackStock || 'washi',
    });
    const sealWidth = plateWidth(measure.seal);
    const cardWidth = plateWidth(measure.cardWidth);
    const boundary = ui.stickerBleed ? ' style="--trim-inset:' + (200/measure.seal) + '%"' : '';
    const sealName = stMm+' × '+stMm+' mm';
    const cardName = '63 × 88 mm';
    const plate = (kind, label, dims, content) => `
      <div class="specimen-col71 productionPlate">
        <button type="button" data-open-plate="${kind}">${escXml(label)}<small>${dims}</small></button>
        <div class="specimen-mount holo-3d-scene" data-product-kind="${kind}" data-enlarge-mode="${kind}">${content}</div>
      </div>`;
    info.textContent = pickEnJa('Sticker and card · both sides','シールと台紙・両面');
    mount.innerHTML =
      plate('sticker',pickEnJa('Seal front','シール表'),sealName,stickerBox) +
      plate('sticker-back',pickEnJa('Seal back','シール裏'),sealName,
        `<div class="productionBack ${cmykCls}" style="${sealWidth}">${backSvg}${boundary ? '<i aria-hidden="true"'+boundary+'></i>' : ''}</div>`) +
      plate('card-front',pickEnJa('Card front','台紙表'),cardName,
        `<div ${sleeveHoloAttr} style="${cardWidth}${cardCornerStyle}" class="relative aspect-[69/94] overflow-hidden border border-brass-hair ${cardCornerCls} ${matteCls} ${cardFrontCls}">${wrapProofSplit(fSvg)}${cardOverHtml}${pocketNoteHtml}</div>`) +
      plate('card-back',pickEnJa('Card back','台紙裏'),cardName,
        `<div style="${cardWidth}${cardCornerStyle}" class="relative aspect-[69/94] overflow-hidden border border-brass-hair ${cardCornerCls} ${matteCls}">${wrapProofSplit(bSvg)}</div>`);
    for (const caption of mount.querySelectorAll('[data-open-plate]')) {
      caption.onclick = () => document.querySelector('.mode-btn[data-mode="'+caption.dataset.openPlate+'"]')?.click();
    }
    mount.querySelectorAll('.btn-drop-head-prompt').forEach((btn) => {
      btn.addEventListener('click', () => document.getElementById('inpArtFile').click());
    });
    bindInteractiveStageFeatures(mount);
    applyWhiteMaskPreviewOverlay(mount);
    bindProductSelect71(mount);
    return;
  }

  if (ui.mode === 'sticker') {
    if (ui.stickerCompare) {
      if (ui.compareIdx >= stickers.length || ui.compareIdx === ui.activeIdx) {
        ui.compareIdx = (ui.activeIdx + 1) % stickers.length;
      }
      const other = stickers[ui.compareIdx] || s;
      function proof(item, prefix, active) {
        if (!ui.selCompareFace) return buildStickerStageCardHtml(item,prefix,{
          sizeStyle:px(330),draggable:active,includeGuides:showMarks && ui.stickerGuides,
          overlayHtml:active ? emptyArtOverlay : '',cmykCls,
        });
        const previous = card;
        try {
          card = item.cardOverride || sharedCard;
          const draw = ui.selCompareFace === 1 ? renderCardFrontSVG : renderCardBackSVG;
          const svg = draw(prefix,{
            plate26:item, includeBleed:true, includeGuides:showMarks && card.showGuides,
            includeCropMarks:showMarks && ui.cropMarks,showSleeve:card.previewSleeve,deskPreview:true,
          });
          return `<div class="card-compare-mount" style="${px(330)}">${svg}</div>`;
        } finally { card = previous; }
      }
      const boxA = proof(s,'cmpA-',true);
      const boxB = proof(other,'cmpB-',false);
      const optsHtml = stickers.map((it,idx)=>
        `<option value="${idx}"${idx===ui.compareIdx?' selected':''}${idx===ui.activeIdx?' disabled':''}>${escXml(it.badgeNum || idx+1)} · ${escXml(it.titleText)}</option>`
      ).join('');
      info.textContent = _ts(
        'compare',
        { a: s.badgeNum, b: other.badgeNum },
        `Compare Mode · ${s.badgeNum} vs ${other.badgeNum}`
      );
      mount.innerHTML = `
        <div class="compare-column" style="${px(330)}">
          <div class="compare-column-header"><span>${escXml(s.badgeNum)} · ${escXml(s.titleText)}</span>
          <button type="button" id="btnSwapCompare" aria-label="${pickLocaleLabel(['Swap designs','左右を入れ替え','交換設計','交换设计','디자인 전환','สลับแบบ'])}" ${stickers.length<2?'disabled':''}>⇄</button></div>
          <div class="specimen-mount holo-3d-scene">${boxA}</div>
        </div>
        <div class="compare-column" style="${px(330)}">
          <div class="compare-column-header"><select id="selComparePlate" aria-label="${escXml(tUi('Compare:'))}">${optsHtml}</select><button type="button" id="btnExitCompare" title="${pickLocaleLabel(['Exit Compare (Esc)','比較を終了 (Esc)','結束比較 (Esc)','结束比较 (Esc)','비교 종료 (Esc)','ออกจากการเปรียบเทียบ (Esc)'])}" aria-label="Exit Compare">×</button></div>
          <div class="specimen-mount holo-3d-scene">${boxB}</div>
        </div>`;
      document.getElementById('btnSwapCompare').onclick = () => {
        const left = ui.activeIdx;
        ui.activeIdx = ui.compareIdx;
        ui.compareIdx = left;
        syncAllControls();
        renderStage();
        loadActiveFonts().then(renderStage);
      };
      const selCmp = document.getElementById('selComparePlate');
      if (selCmp) {
        selCmp.addEventListener('change', (e) => {
          ui.compareIdx = parseInt(e.target.value, 10) || 0;
          renderStage();
        });
      }
      const exitCmp = document.getElementById('btnExitCompare');
      if (exitCmp) {
        exitCmp.onclick = () => document.getElementById('btnStickerSingle')?.click();
      }
      mount.querySelectorAll('.btn-drop-head-prompt').forEach((btn) => {
        btn.addEventListener('click', () => document.getElementById('inpArtFile').click());
      });
      bindInteractiveStageFeatures(mount);
      applyWhiteMaskPreviewOverlay(mount);
      return;
    }
    if (ui.stickerGrid) {
      info.textContent = _ts(
        'grid',
        { mm: stMm },
        `${stMm}×${stMm}mm Seal Series Sheet — Click any plate to edit`
      );
      let html = `<div style="${px(580)}" class="grid grid-cols-2 gap-4">`;
      stickers.forEach((item, idx) => {
        const frame =
          idx === ui.activeIdx
            ? 'border-2 border-oxblood shadow-[3px_3px_0_rgba(139,35,32,0.28)]'
            : 'border border-brass shadow-[2px_2px_0_rgba(29,27,24,0.12)]';
        const tileBox = buildStickerStageCardHtml(item, `g${idx}-`, {
          draggable: false,
          includeGuides: false,
          cmykCls,
        });
        html += `<button aria-label="${escXml(item.badgeNum)} · ${escXml(item.titleText)}" aria-pressed="${idx===ui.activeIdx}" data-gidx="${idx}" class="p-1 bg-washi-sheet rounded-[2px] ${frame} holo-3d-scene transition hover:border-sumi">${tileBox}</button>`;
      });
      html += '</div>';
      mount.innerHTML = html;
      mount.querySelectorAll('button[data-gidx]').forEach((b) => {
        b.addEventListener('click', () => {
          ui.activeIdx = parseInt(b.dataset.gidx, 10);
          syncAllControls();
          loadActiveFonts().then(renderStage);
        });
      });
      bindInteractiveStageFeatures(mount);
    } else {
      const bgLabel = _locBg(s.backdrop || 'transparent');
      info.textContent = _ts(
        'sticker',
        { mm: stMm, bg: bgLabel },
        `${stMm}×${stMm}mm Japanese Prism Seal · ${bgLabel}`
      );
      const stickerBox = buildStickerStageCardHtml(s, 'st-', {
        sizeStyle: px(440),
        draggable: true,
        includeGuides: showMarks && ui.stickerGuides,
        overlayHtml: emptyArtOverlay,
        cmykCls,
      });
      mount.innerHTML = `<div class="specimen-mount holo-3d-scene shrink-0" data-product-kind="sticker">${stickerBox}</div>`;
      mount.querySelectorAll('.btn-drop-head-prompt').forEach((btn) => {
        btn.addEventListener('click', () => document.getElementById('inpArtFile').click());
      });
      bindInteractiveStageFeatures(mount);
      applyWhiteMaskPreviewOverlay(mount);
      bindProductSelect71(mount);
    }
    return;
  }

  if (ui.mode === 'sticker-back') {
    const stMm = getStickerMm();
    info.textContent = `${s.badgeNum || ui.activeIdx + 1} · ${s.titleText || ''} · ${stMm}×${stMm}mm ${tUi('Seal back')}`;
    const svg = renderStickerBackSVG(s, 'stback-', {
      includeBleed: !!ui.stickerBleed,
      includeGuides: showMarks && ui.stickerGuides,
      includeCropMarks: showMarks && ui.cropMarks,
      showPeelSlit: showPeelPreview(),
      stockKey: ui.stickerBackStock || 'washi',
    });
    mount.innerHTML = `<div class="specimen-mount${cmykCls}" data-product-kind="sticker-back" style="${px(440)}">${svg}</div>`;
    bindProductSelect71(mount);
    return;
  }

  if (ui.mode === 'card-front') {
    info.textContent = _ts('cardFront', {}, '63×88mm Trading Card Backing — FRONT (with 3mm Press Bleed)');
    const svg = renderCardFrontSVG('cf-', {
      includeBleed: true,
      includeGuides: showMarks && card.showGuides,
      includeCropMarks: showMarks && ui.cropMarks,
      showSleeve: card.previewSleeve,
      deskPreview: true,
    });
    mount.innerHTML = `<div class="specimen-mount holo-3d-scene shrink-0" data-product-kind="card-front"><div ${sleeveHoloAttr} style="${px(350)}${cardCornerStyle}" class="relative aspect-[69/94] overflow-hidden border border-brass-hair ${cardCornerCls} ${matteCls} ${cardFrontCls}">${wrapProofSplit(svg)}${cardOverHtml}${pocketNoteHtml}</div></div>`;
    bindInteractiveStageFeatures(mount);
    bindProductSelect71(mount);
    return;
  }

  if (ui.mode === 'card-back') {
    info.textContent = _ts('cardBack', {}, '63×88mm Trading Card Backing — BACK (Vector QR + Credits)');
    const svg = renderCardBackSVG('cb-', {
      includeBleed: true,
      includeGuides: showMarks && card.showGuides,
      includeCropMarks: showMarks && ui.cropMarks,
    });
    mount.innerHTML = `<div class="specimen-mount shrink-0" data-product-kind="card-back"><div style="${px(350)}${cardCornerStyle}" class="relative aspect-[69/94] overflow-hidden border border-brass-hair ${cardCornerCls} ${matteCls}">${wrapProofSplit(svg)}</div></div>`;
    bindInteractiveStageFeatures(mount);
    bindProductSelect71(mount);
    return;
  }

  if (ui.mode === 'header-card') {
    const d = getHeaderCardDims();
    const halfH = d.h / 2;
    const hView = ui.headerView || (ui.headerFolded ? 'folded-front' : 'flat');

    if (hView === 'flip-3d') {
      info.textContent = _ts(
        'hc3d',
        { w: d.w, halfH },
        `${d.w}×${halfH}mm Interactive 3D Bagged Header Card`
      );
      const frontSvg = renderHeaderCardSVG('hc3df-', { includeGuides: false, viewMode: 'folded-front' });
      const backSvg = renderHeaderCardSVG('hc3db-', { includeGuides: false, viewMode: 'folded-back' });
      const artHref = getCardHeaderArtUrl() || getStickerArtUrl(s);
      const bagFinish = card.hcBagFinish || 'clear';
      const bagFinishCls =
        bagFinish === 'frosted' ? 'hc-poly-bag-frosted' : bagFinish === 'tinted' ? 'hc-poly-bag-tinted' : '';
      const bagArtHtml = artHref
        ? `<img src="${artHref}" alt="Bagged Toy" class="w-[62%] h-[68%] object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.22)] ${bagFinish === 'frosted' ? 'opacity-75' : 'opacity-90'} select-none pointer-events-none"/>`
        : `<span class="font-serif text-xs uppercase tracking-[0.18em] text-sumi/35 select-none">${escXml(tUi('Sofubi Poly Bag'))}</span>`;
      const geo42=geometry42();
      const stPositions=geo42.positions;
      const stapleStyle42=x=>'left:'+100*(x-geo42.crown/2)/d.w+'%;width:'+100*geo42.crown/d.w+'%;bottom:'+100*geo42.edge/geo42.h+'%';
      const staplesFrontHtml = stPositions
        .map((lp) => `<span class="hc-staple-front" style="${stapleStyle42(lp)}"></span>`)
        .join('');
      const staplesBackHtml = stPositions
        .map((lp) => `<span class="hc-staple-back" style="${stapleStyle42(d.w-lp)}"></span>`)
        .join('');
      const bagH = Math.round(230 * scale);
      const flippedCls = ui.headerFlipped3d ? ' is-flipped' : '';
      mount.innerHTML = `<div class="flex flex-col items-center gap-2 shrink-0">
        <div class="flex items-center gap-2">
          <span class="font-serif text-[11px] font-bold uppercase tracking-[0.12em] text-sumi">${escXml(_ts('hc3dLbl', { w: d.w, halfH }, `3D Bagged Header · ${d.w}×${halfH}mm`))}</span>
          <button id="btnFlip3dHeader" type="button" class="ink-btn-oxblood px-2 py-0.5 text-[10px] font-mono font-semibold">${escXml(tUi('↻ Flip Front / Back'))}</button>
        </div>
        <div class="hc-3d-scene flex flex-col items-center">
          <div id="hc3dFlipper" class="hc-3d-flipper${flippedCls}" style="${px(380)}">
            <div class="hc-3d-face">
              <div style="aspect-ratio:${d.w}/${halfH};" class="relative overflow-hidden drop-shadow-[0_6px_12px_rgba(29,27,24,0.28)] ${matteCls}">
                ${frontSvg}
                ${staplesFrontHtml}
              </div>
              <div class="hc-poly-bag ${bagFinishCls} flex items-center justify-center" style="width:${100*geo42.bag/d.w}%;margin-left:${50*(1-geo42.bag/d.w)}%;height:${bagH}px;">${bagArtHtml}</div>
            </div>
            <div class="hc-3d-face hc-3d-face-back">
              <div style="aspect-ratio:${d.w}/${halfH};" class="relative overflow-hidden drop-shadow-[0_6px_12px_rgba(29,27,24,0.28)] ${matteCls}">
                ${backSvg}
                ${staplesBackHtml}
              </div>
              <div class="hc-poly-bag ${bagFinishCls} flex items-center justify-center" style="width:${100*geo42.bag/d.w}%;margin-left:${50*(1-geo42.bag/d.w)}%;height:${bagH}px;">${bagArtHtml}</div>
            </div>
          </div>
        </div>
      </div>`;
      const doFlip = () => {
        ui.headerFlipped3d = !ui.headerFlipped3d;
        const fl = document.getElementById('hc3dFlipper');
        if (fl) fl.classList.toggle('is-flipped', ui.headerFlipped3d);
      };
      const flipEl = document.getElementById('hc3dFlipper');
      const flipBtn = document.getElementById('btnFlip3dHeader');
      if (flipEl) flipEl.addEventListener('click', doFlip);
      if (flipBtn) flipBtn.addEventListener('click', doFlip);
      return;
    }

    const isFlat = hView === 'flat';
    const useBleed = isFlat && !!ui.packBleed;
    const outW = useBleed ? d.w + 6 : d.w;
    const outH = isFlat ? (useBleed ? d.h + 6 : d.h) : halfH;
    info.textContent =
      hView === 'folded-front'
        ? _ts('hcFront', { w: d.w, halfH }, `${d.w}×${halfH}mm Folded Sofubi Header Card — Front Preview`)
        : hView === 'folded-back'
          ? _ts(
              'hcBack',
              { w: d.w, halfH },
              `${d.w}×${halfH}mm Folded Sofubi Header Card — Back Preview (Upright)`
            )
          : _ts('hcFlat', { outW, outH, bleed: useBleed }, `${outW}×${outH}mm Sofubi Header Card`);
    const hcSvg = renderHeaderCardSVG('hc-', {
      includeGuides: showMarks && card.showGuides && isFlat,
      viewMode: hView,
      includeBleed: useBleed,
      includeCropMarks: showMarks && ui.cropMarks,
    });
    const labelTxt =
      hView === 'folded-front'
        ? _ts('hcFront', { w: d.w, halfH }, `Sofubi Header Card · ${d.w}×${halfH}mm Folded Front`)
        : hView === 'folded-back'
          ? _ts('hcBack', { w: d.w, halfH }, `Sofubi Header Card · ${d.w}×${halfH}mm Folded Back (Upright)`)
          : _ts('hcFlat', { outW, outH, bleed: useBleed }, `Sofubi Header Card · ${outW}×${outH}mm`);
    const borderCls = (card.hcShape || 'rect') === 'rect' || useBleed ? 'border border-brass-hair' : '';
    mount.innerHTML = `<div class="specimen-col71 flex flex-col items-center gap-2 shrink-0">
      ${buildPlateCaptionHtml71(ui.activeIdx + 1, labelTxt)}
      <div class="specimen-mount" data-product-kind="header-card"><div style="${px(460)}aspect-ratio:${outW}/${outH};" class="relative overflow-hidden ${borderCls} ${matteCls}">${wrapProofSplit(hcSvg)}</div></div>
    </div>`;
    bindInteractiveStageFeatures(mount);
    bindProductSelect71(mount);
    return;
  }

  if (ui.mode === 'ofuda') {
    const useBleed = !!ui.packBleed;
    const od = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
    const outW = useBleed ? od.w + 6 : od.w;
    const outH = useBleed ? od.h + 6 : od.h;
    const ofBasePx = Math.round(165 * (od.w / 30));
    info.textContent = _ts(
      'ofudaInfo',
      { bleed: useBleed, w: od.w, h: od.h, outW, outH },
      useBleed
        ? `${outW}×${outH}mm Ofuda Sealing Strip (${od.w}×${od.h}mm Trim + 3mm Bleed)`
        : `${od.w}×${od.h}mm Vertical Paper Ofuda Sealing Strip`
    );
    const ofSvg = renderOfudaStripSVG('of-', {
      includeGuides: showMarks && card.showGuides,
      includeBleed: useBleed,
      includeCropMarks: showMarks && ui.cropMarks,
    });
    const labelTxt = _ts(
      'ofuda',
      { bleed: useBleed, w: od.w, h: od.h, outW, outH },
      useBleed ? `Ofuda Sealing Strip · ${outW}×${outH}mm (3mm Bleed)` : `Ofuda Sealing Strip · ${od.w}×${od.h}mm`
    );
    mount.innerHTML = `<div class="specimen-col71 flex flex-col items-center gap-2 shrink-0">
      ${buildPlateCaptionHtml71(ui.activeIdx + 1, labelTxt)}
      <div class="specimen-mount" data-product-kind="ofuda"><div style="${px(ofBasePx)}aspect-ratio:${outW}/${outH};" class="overflow-hidden border border-brass-hair ${matteCls}">${ofSvg}</div></div>
    </div>`;
    bindProductSelect71(mount);
    return;
  }

  // Keep the print captions in Production and the shorter face labels in Studio.
  const studioPair = document.body.dataset.workspace === 'Studio';
  const cardLabel = (id,mark) => `<button type="button" class="card-pair-label pair-label"><span lang="ja" aria-hidden="true">${mark}</span> ${escXml(document.getElementById(id).textContent)}</button>`;
  // Front & Back Spread
  info.textContent = _ts('spread', {}, '63×88mm Trading Card Backing — FRONT & BACK SPREAD (3mm Bleed)');
  const fSvg = renderCardFrontSVG('spf-', {
    includeBleed: true,
    includeGuides: showMarks && card.showGuides,
    includeCropMarks: showMarks && ui.cropMarks,
    showSleeve: card.previewSleeve,
    deskPreview: true,
  });
  const bSvg = renderCardBackSVG('spb-', {
    includeBleed: true,
    includeGuides: showMarks && card.showGuides,
    includeCropMarks: showMarks && ui.cropMarks,
  });
  mount.innerHTML = `
    <div class="specimen-col71 flex flex-col items-center gap-2 shrink-0">
      ${studioPair ? cardLabel('btnModeCardFront','表') : buildPlateCaptionHtml71(1, compactLabels ? shortLabel[1] : _ts('recto', {}, 'Recto · Front (50×50mm Pocket)').replace('50×50', getCardPocketMetrics().width + '×' + getCardPocketMetrics().width))}
      <div class="specimen-mount holo-3d-scene" data-product-kind="card-front"><div ${sleeveHoloAttr} style="${px(305)}${cardCornerStyle}" class="relative aspect-[69/94] overflow-hidden border border-brass-hair ${cardCornerCls} ${matteCls} ${cardFrontCls}">${wrapProofSplit(fSvg)}${cardOverHtml}${pocketNoteHtml}</div></div>
    </div>
    <div class="specimen-col71 flex flex-col items-center gap-2 shrink-0">
      ${studioPair ? cardLabel('btnModeCardBack','裏') : buildPlateCaptionHtml71(2, compactLabels ? shortLabel[2] : _ts('verso', {}, 'Verso · Back (Credits + Vector QR)'))}
      <div class="specimen-mount" data-product-kind="card-back"><div style="${px(305)}${cardCornerStyle}" class="relative aspect-[69/94] overflow-hidden border border-brass-hair ${cardCornerCls} ${matteCls}">${wrapProofSplit(bSvg)}</div></div>
    </div>`;
  bindInteractiveStageFeatures(mount);
  bindProductSelect71(mount);
}
