'use strict';
// plate layer composer (0-1000 space, back to front)
// like stacking vinyl parts on a workbench, except nothing rolls under the fridge
function objects21(s) {
  return Array.isArray(s.objects21) ? s.objects21 : [];
}
function clampNumber(v, min, max, fallback = 0) {
  return Number.isFinite(+v) ? Math.max(min, Math.min(max, +v)) : fallback;
}
function resolveLayerColour(v) {
  return /^#[0-9a-f]{6}$/i.test(v) ? v : '#df302a';
}
const LAYER_BLEND_MODES82 = [
  ['normal', 'Normal', '通常'],
  ['multiply', 'Multiply', '乗算'],
  ['screen', 'Screen', 'スクリーン'],
  ['overlay', 'Overlay', 'オーバーレイ'],
  ['darken', 'Darken', '比較（暗）'],
  ['lighten', 'Lighten', '比較（明）'],
  ['color-dodge', 'Color Dodge', '覆い焼き'],
  ['hard-light', 'Hard Light', 'ハードライト'],
  ['difference', 'Difference', '差の絶対値'],
];

const LAYER_GROUP_TAGS82 = [
  { id: 'none', en: 'No Group', ja: 'グループなし', color: 'transparent' },
  { id: 'red', en: 'Vermilion', ja: '朱組', color: '#c43a2b' },
  { id: 'gold', en: 'Gold', ja: '金組', color: '#d4a644' },
  { id: 'indigo', en: 'Indigo', ja: '藍組', color: '#2b5d8c' },
  { id: 'jade', en: 'Bamboo', ja: '竹組', color: '#4c8e64' },
  { id: 'violet', en: 'Violet', ja: '紫組', color: '#7a4486' },
];

const LAYER_LABEL_FONTS82 = [
  'Montserrat',
  'Dela Gothic One',
  'Yuji Boku',
  'Anton',
  'Alfa Slab One',
  'IBM Plex Mono',
];

function buildLayerTransform(o) {
  const sx = o.flip ? -1 : 1;
  const sy = o.flipY ? -1 : 1;
  return `translate(${clampNumber(o.x, -500, 1500)} ${clampNumber(o.y, -500, 1500)}) rotate(${clampNumber(o.rotate, -360, 360)}) scale(${sx} ${sy})`;
}

function renderLayerObjectSvg(o, i, prefix = '') {
  const w = clampNumber(o.size, 10, 1600, 300),
    ink = resolveLayerColour(o.ink);
  const blend = o.blendMode && o.blendMode !== 'normal' && LAYER_BLEND_MODES82.some(([k]) => k === o.blendMode)
    ? o.blendMode
    : '';
  const styleAttr = blend ? ` style="mix-blend-mode:${blend}"` : '';
  const opVal = clampNumber(o.opacity, 0, 100, 100) / 100;
  if (getTextileIndex(o) >= 0)
    return `<g data-object21="${i}" opacity="${opVal}"${styleAttr}>${renderTextileLayerSvg(o, prefix + 'weave35-' + i)}</g>`;
  let body = '';
  const outW = clampNumber(o.outlineW, 0, 30, 0);
  const outCol = o.outlineCol ? resolveLayerColour(o.outlineCol) : '#120f17';
  const shAmt = clampNumber(o.shadow82, 0, 30, 0);
  const shadowAttr = shAmt > 0
    ? ` filter="drop-shadow(0 ${(shAmt * 0.55).toFixed(1)}px ${(shAmt * 0.85).toFixed(1)}px rgba(14,10,8,0.52))"`
    : '';
  if (o.kind === 'motif' && cutlerOrnamentMap.has(o.motif)) {
    const a = cutlerOrnamentMap.get(o.motif);
    const strokeAttrs = outW > 0
      ? ` stroke="${outCol}" stroke-width="${((outW * a.w) / Math.max(10, w)).toFixed(2)}" stroke-linejoin="round" paint-order="stroke fill"`
      : '';
    body = `<g transform="scale(${w / a.w}) translate(${-a.w / 2} ${-a.h / 2})"><path d="${a.d}" fill-rule="evenodd" fill="${ink}"${strokeAttrs}/></g>`;
  } else if (
    o.kind === 'motif' &&
    PATTERN_CATALOG_MAP.has(o.motif) &&
    Number(PATTERN_CATALOG_MAP.get(o.motif).number) <= 28
  ) {
    body = `<g transform="translate(${-w / 2} ${-w / 2}) scale(${w / 100})">${Object.hasOwn(MOTIF_PATHS, o.motif) ? renderMotifSvg(o.motif, ink) : buildStickerCornerSVG({ bare32: true, cornerStyle: o.motif, gold: ink, accent: ink }, 0, 100, 1, 3)}</g>`;
  } else if (o.kind === 'label') {
    const text = String(o.text || '').slice(0, 70);
    const font = LAYER_LABEL_FONTS82.includes(o.fontFamily) ? o.fontFamily : 'Montserrat';
    const track = clampNumber(o.letterSpacing, -4, 30, 0);
    const sw = outW > 0 ? outW : w / 90;
    const sc = o.outlineCol ? outCol : '#120f17';
    body = `<text dominant-baseline="central" text-anchor="middle" fill="${ink}" font-family="'${escXml(font)}',sans-serif" font-weight="900" font-size="${w / Math.max(1.5, Array.from(text).length * 0.72)}"${track ? ` letter-spacing="${track}"` : ''} stroke="${sc}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke fill">${escXml(text)}</text>`;
  } else {
    const src = getArtAsset(o.asset);
    if (!src) return '';
    if (isPressSvg(src)) body = pressVector(src).place(w);
    else
      body = `<image href="${escXml(src)}" x="${-w / 2}" y="${-w / 2}" width="${w}" height="${w}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  return `<g data-object21="${i}" transform="${buildLayerTransform(o)}" opacity="${opVal}"${styleAttr}${shadowAttr}>${body}</g>`;
}
function renderLayerStackSvg(s, zone, layers, prefix = '') {
  return objects21(s)
    .map((o, i) => {
      if (o.hidden || o.zone !== zone || layers?.pressPart) return '';
      if (layers?.onlyObject != null && layers.onlyObject !== i) return '';
      if (layers?.previewInk) return foilCoverageSvg(renderLayerObjectSvg(o, i, prefix), o.white === false ? 0 : 100);
      if (layers?.foilPreview && o.white !== false) return '';
      if (layers?.whiteProof && o.white === false) return '';
      return renderLayerObjectSvg(o, i, prefix);
    })
    .join('');
}
function createLayerItem(kind) {
  return {
    kind,
    zone: 'middle',
    x: 500,
    y: 540,
    size: 380,
    rotate: 0,
    opacity: 100,
    ink: '#ffb837',
    white: true,
    blendMode: 'normal',
    flipY: false,
    shadow82: 0,
    outlineW: 0,
    outlineCol: '#120f17',
    groupTag: 'none',
    customName: '',
  };
}
function syncLayerInspector(s, i, delta) {
  s.objects21 = objects21(s).map((o, j) => (j === i ? { ...o, ...delta } : o));
}
function readLayerImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(Error('Could not read image'));
    reader.onload = async () => {
      try {
        let url = reader.result;
        if (isPressSvg(url) || /\.svg$/i.test(file.name)) url = pressVector(url).data;
        else if (!/^data:image\/(jpeg|webp|png);/i.test(url))
          throw Error('Choose PNG, JPEG, WebP or a flat SVG.');
        await loadImageElement(url);
        resolve(url);
      } catch (e) {
        reject(e);
      }
    };
    reader.readAsDataURL(file);
  });
}

function snapLayerCoord82(val, enabled = true, threshold = 16) {
  if (!enabled) return { val: Math.round(val), snapped: null };
  const anchors = [150, 333, 500, 667, 850];
  for (const a of anchors) {
    if (Math.abs(val - a) <= threshold) return { val: a, snapped: a };
  }
  return { val: Math.round(val), snapped: null };
}

function bindStageLayerDrag(box, s, change, select, opts = {}) {
  let drag = null;
  const setGuideOverlay = (sx, sy) => {
    if (!opts.onSnapGuide) return;
    opts.onSnapGuide(sx, sy);
  };
  box.addEventListener('pointerdown', (e) => {
    const node = e.target.closest('[data-object21]');
    if (!node || e.button !== 0 || ui.stageSpaceDown) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    const i = Number(node.dataset.object21),
      o = objects21(s)[i];
    if (!o || o.locked) return;
    const inv = node.parentNode.getScreenCTM().inverse();
    drag = {
      i,
      o,
      node,
      inv,
      start: new DOMPoint(e.clientX, e.clientY).matrixTransform(inv),
      id: e.pointerId,
    };
    box.setPointerCapture(e.pointerId);
    select?.(i);
  });
  box.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const { i, o, node, start, inv } = drag,
      pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(inv);
    if (!drag.moved && Math.hypot(pt.x - start.x, pt.y - start.y) < 1) return;
    drag.moved = true;
    const rawX = clampNumber(o.x + pt.x - start.x, 0, 1000);
    const rawY = clampNumber(o.y + pt.y - start.y, 0, 1000);
    const snapOn = typeof opts.isSnapEnabled === 'function' ? opts.isSnapEnabled() : false;
    const sx = snapLayerCoord82(rawX, snapOn && !e.altKey);
    const sy = snapLayerCoord82(rawY, snapOn && !e.altKey);
    setGuideOverlay(sx.snapped, sy.snapped);
    syncLayerInspector(s, i, { x: sx.val, y: sy.val });
    node.setAttribute('transform', buildLayerTransform(objects21(s)[i]));
  });
  function end(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const moved = drag.moved;
    drag = null;
    setGuideOverlay(null, null);
    if (moved || select) change();
  }
  box.addEventListener('pointercancel', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const {i, o, moved, node} = drag;
    drag = null;
    setGuideOverlay(null, null);
    if (moved) {
      syncLayerInspector(s, i, {x:o.x, y:o.y});
      node.setAttribute('transform', buildLayerTransform(o));
    }
  });
  box.addEventListener('lostpointercapture', end);
  box.addEventListener(
    'wheel',
    (e) => {
      const node = e.target.closest('[data-object21]');
      if (!node || !e.shiftKey) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      const i = Number(node.dataset.object21),
        o = objects21(s)[i];
      if (!o || o.locked) return;
      syncLayerInspector(s, i, { size: clampNumber(o.size + (e.deltaY < 0 ? 15 : -15), 20, 1400) });
      select?.(i);
      change();
    },
    { passive: false }
  );
}
function bindInlineTitleEdit(box, s) {
  box.addEventListener('dblclick', (e) => {
    const el = e.target.closest('g[id$="-main-title"],g[id$="-number-badge"],[data-object21]');
    if (!el) return;
    const i = Number(el.dataset.object21),
      layer = objects21(s)[i];
    if (layer && (layer.locked || layer.kind !== 'label')) return;
    const prop = el.id.endsWith('number-badge') ? 'badgeNum' : 'titleText';
    const input = document.createElement('input');
    input.className = 'inline-title-editor';
    input.maxLength = layer ? 70 : prop === 'titleText' ? 20 : 6;
    input.value = layer ? layer.text : s[prop];
    input.setAttribute('aria-label', 'Edit lettering');
    input.onpointerdown = (ev) => ev.stopPropagation();
    input.onkeydown = (ev) => {
      ev.stopPropagation();
      if (ev.key === 'Escape') {
        input.onblur = null;
        input.remove();
      }
      if (ev.key === 'Enter') input.blur();
    };
    input.onblur = () => {
      if (layer) syncLayerInspector(s, i, { text: input.value });
      else s[prop] = input.value;
      input.remove();
      commitHistoryNow();
      syncAllControls();
      loadActiveFonts().then(renderStage);
    };
    box.append(input);
    input.focus();
    input.select();
  });
}
function alignLayerObject82(o, edge) {
  if (!o || o.locked) return o;
  const half = Math.min(340, Math.round((Number(o.size) || 240) / 2));
  const inset = Math.max(140, Math.min(260, 100 + Math.round(half * 0.45)));
  if (edge === 'left') o.x = inset;
  else if (edge === 'center-x') o.x = 500;
  else if (edge === 'right') o.x = 1000 - inset;
  else if (edge === 'top') o.y = inset;
  else if (edge === 'center-y') o.y = 500;
  else if (edge === 'bottom') o.y = 1000 - inset;
  else if (edge === 'center-both') {
    o.x = 500;
    o.y = 500;
  }
  return o;
}

function distributeLayers82(list, indices, axis = 'x') {
  const movable = (indices || [])
    .map((idx) => ({ idx, o: list[idx] }))
    .filter((item) => item.o && !item.o.locked && !item.o.hidden);
  if (movable.length < 3) return false;
  movable.sort((a, b) => Number(a.o[axis] || 500) - Number(b.o[axis] || 500));
  const first = Number(movable[0].o[axis] || 180);
  const last = Number(movable[movable.length - 1].o[axis] || 820);
  const span = Math.abs(last - first) < 20 ? 640 : last - first;
  const start = Math.abs(last - first) < 20 ? 180 : first;
  const step = span / (movable.length - 1);
  movable.forEach((item, n) => {
    item.o[axis] = clampNumber(Math.round(start + n * step), 0, 1000);
  });
  return true;
}

function renderLayersPanel(area, original) {
  const t = pickEnJa;
  const draftStore92 = window._workspaceMemory92 && window._workspaceMemory92.drafts ? window._workspaceMemory92.drafts.layers : null;
  const draftKey92 = String(ui.activeIdx);
  const restoredDraft92 = draftStore92 && Array.isArray(draftStore92[draftKey92]) ? draftStore92[draftKey92] : null;
  const s = { ...original, objects21: structuredClone(restoredDraft92 || objects21(original)) };
  let current = s.objects21.length - 1;
  let snapEnabled82 = true;
  let soloIdx82 = -1;
  const hist82 = [structuredClone(s.objects21)];
  let histIdx82 = 0;

  const pushLayerHist82 = () => {
    const snap = JSON.stringify(s.objects21);
    if (draftStore92) draftStore92[draftKey92] = structuredClone(s.objects21);
    if (JSON.stringify(hist82[histIdx82]) === snap) return;
    hist82.splice(histIdx82 + 1);
    hist82.push(structuredClone(s.objects21));
    if (hist82.length > 40) hist82.shift();
    histIdx82 = hist82.length - 1;
    syncHistBtns82();
  };

  area.innerHTML = `<div class="layerStudio"><div>
   <div class="layer-canvas-wrap82">
     <div class="labThumb" id="layerCanvas"></div>
     <svg id="layerSnapGuides82" class="layer-snap-guides82" viewBox="0 0 1000 1000" aria-hidden="true"></svg>
   </div>
   <div class="layer-canvas-bar82">
     <label class="layer-snap-chk82"><input type="checkbox" id="chkLayerSnap82" checked> ${escXml(t('Snap guides (Alt bypass)', 'スナップガイド'))}</label>
     <div class="layer-hist-btns82">
       <button type="button" id="btnLayerUndo82" disabled title="${escXml(t('Undo layer edit', 'レイヤー操作を戻す'))}">↶</button>
       <button type="button" id="btnLayerRedo82" disabled title="${escXml(t('Redo layer edit', 'レイヤー操作をやり直す'))}">↷</button>
       <button type="button" id="btnLayerShowAll82" title="${escXml(t('Show all hidden layers', '非表示レイヤーをすべて表示'))}">${escXml(t('Show All', '全表示'))}</button>
       <button type="button" id="btnLayerClearAll82" class="btn-danger" title="${escXml(t('Remove all added layers', '追加レイヤーを全削除'))}">${escXml(t('Clear', '全削除'))}</button>
     </div>
   </div>
   <p class="layer-tip82">${escXml(t('Drag added layers here or on the desk. Shift + wheel resizes. Arrow keys nudge (Shift for 20u).', '追加レイヤーはプレビュー上でドラッグ配置できます。Shift＋ホイールで拡大縮小、矢印キーで微調整。'))}</p>
   <div class="layerShelf" id="layerShelf"></div>
  </div><div class="lab-tools-col">
   <h3 class="pressHeading64" data-seal="層">${escXml(t('Layers & Arrangement', 'レイヤー構成・整列'))}</h3>
   <div class="labTools"><button id="import21">${escXml(t('Import images', '画像を追加'))}</button><button id="caption21">${escXml(t('Add text', 'テキスト追加'))}</button><input hidden multiple type="file" accept="image/png,image/jpeg,image/webp,.svg" id="files21"></div>
   <div class="lab-row"><select id="motifPicker"></select><button id="add21">${escXml(t('Add motif', '模様を追加'))}</button></div>
   <div class="lab-row"><select id="ornamentSelect" aria-label="Cutler">${cutlerOrnaments.map((a, i) => `<option value="${a.key}">${a.plate}${(i % 4) + 1} · ${escXml(pickLocaleLabel(a.labels))}</option>`).join('')}</select>
   <button id="add34">${pickLocaleLabel(['Add ornament', '装飾を追加', '新增裝飾', '添加装饰', '장식 추가', 'เพิ่มลายตกแต่ง'])}</button></div>
   <div id="ornamentSwatch"></div><button id="buildOrnamentPackZip">${pickLocaleLabel(['12 ornaments · SVG ZIP', '装飾12点 · SVG ZIP', '12款裝飾 · SVG ZIP', '12款装饰 · SVG ZIP', '장식 12개 · SVG ZIP', 'ลายตกแต่ง 12 แบบ · SVG ZIP'])}</button>
   ${renderTextileControls()}
   <div id="layerOrderList"></div>
   <div id="layerControls"></div>
   <div class="labTools"><button id="apply21" class="primary">${escXml(t('Apply layers', 'レイヤーを適用'))}</button><button id="fullscreen21">${escXml(t('Full screen', 'ワイド表示'))}</button></div>
   <p id="message20"></p></div></div>`;

  localizePatternSelect(labEl('motifPicker'));
  const view = labEl('layerCanvas'),
    snapSvg = labEl('layerSnapGuides82'),
    order = labEl('layerOrderList'),
    controls = labEl('layerControls'),
    shelf = labEl('layerShelf');

  const syncHistBtns82 = () => {
    const u = labEl('btnLayerUndo82');
    const r = labEl('btnLayerRedo82');
    if (u) u.disabled = histIdx82 <= 0;
    if (r) r.disabled = histIdx82 >= hist82.length - 1;
  };

  const renderSnapLines82 = (sx, sy) => {
    if (!snapSvg) return;
    let markup = '';
    if (sx != null) {
      markup += `<line x1="${sx}" y1="0" x2="${sx}" y2="1000" stroke="${sx === 500 ? '#c43a2b' : '#c9a04c'}" stroke-width="3" stroke-dasharray="14 10"/>`;
    }
    if (sy != null) {
      markup += `<line x1="0" y1="${sy}" x2="1000" y2="${sy}" stroke="${sy === 500 ? '#c43a2b' : '#c9a04c'}" stroke-width="3" stroke-dasharray="14 10"/>`;
    }
    snapSvg.innerHTML = markup;
  };

  const draw = () => {
    if (soloIdx82 >= 0 && s.objects21[soloIdx82]) {
      const soloModel = {
        ...s,
        objects21: s.objects21.map((item, idx) => (idx === soloIdx82 ? { ...item, hidden: false } : { ...item, hidden: true })),
      };
      view.innerHTML = labPreview(soloModel);
    } else {
      view.innerHTML = labPreview(s);
    }
  };

  const label = (o) =>
    (o.customName && String(o.customName).trim()) ||
    (getTextileIndex(o) >= 0
      ? pickLocaleLabel(CUTLER_TEXTILES[getTextileIndex(o)].slice(1))
      : o.kind === 'label'
        ? o.text
        : o.kind === 'motif'
          ? cutlerOrnamentMap.has(o.motif)
            ? pickLocaleLabel(cutlerOrnamentMap.get(o.motif).labels)
            : formatPatternLabel(o.motif)
          : o.name);

  function add(o, first = false) {
    soloIdx82 = -1;
    if (first) {
      s.objects21.unshift(o);
      current = 0;
    } else {
      s.objects21.push(o);
      current = s.objects21.length - 1;
    }
    pushLayerHist82();
    refresh();
  }

  function set(values, recordHist = false) {
    syncLayerInspector(s, current, values);
    draw();
    if (recordHist) pushLayerHist82();
  }

  let dragLayerIdx92 = -1;
  function moveLayer92(fromIdx, toIdx, targetZone) {
    if (fromIdx < 0 || fromIdx >= s.objects21.length) return;
    const [moved] = s.objects21.splice(fromIdx, 1);
    if (targetZone) moved.zone = targetZone;
    let insertAt = typeof toIdx === 'number' ? toIdx : s.objects21.length;
    if (typeof toIdx === 'number' && fromIdx < toIdx) insertAt = Math.max(0, insertAt - 1);
    insertAt = Math.max(0, Math.min(s.objects21.length, insertAt));
    s.objects21.splice(insertAt, 0, moved);
    current = insertAt;
    pushLayerHist82();
    refresh();
  }

  function moveLayerExtreme82(toTop) {
    const o = s.objects21[current];
    if (!o) return;
    const zone = o.zone;
    const [moved] = s.objects21.splice(current, 1);
    if (toTop) {
      s.objects21.push(moved);
      current = s.objects21.length - 1;
    } else {
      const firstInZone = s.objects21.findIndex((item) => item.zone === zone);
      const pos = firstInZone >= 0 ? firstInZone : 0;
      s.objects21.splice(pos, 0, moved);
      current = pos;
    }
    pushLayerHist82();
    refresh();
  }

  function refresh() {
    if (soloIdx82 >= s.objects21.length) soloIdx82 = -1;
    if (current >= s.objects21.length) current = s.objects21.length - 1;
    order.replaceChildren();
    controls.replaceChildren();
    const clearAllBtn = labEl('btnLayerClearAll82');
    const showAllBtn = labEl('btnLayerShowAll82');
    if (clearAllBtn) clearAllBtn.disabled = !s.objects21.length;
    if (showAllBtn) showAllBtn.disabled = !s.objects21.some((x) => x.hidden) && soloIdx82 < 0;

    for (const [zone, name] of [
      ['top', t('Above lettering', '文字より手前')],
      ['middle', t('Over main head', '原画の上')],
      ['base', t('Behind main head', '原画の後ろ')],
    ]) {
      const zoneItems = s.objects21.filter((item) => item.zone === zone);
      const title = document.createElement('small');
      title.textContent = `${name} (${zoneItems.length})`;
      title.dataset.dropZone92 = zone;
      title.ondragover = (e) => {
        if (dragLayerIdx92 < 0) return;
        e.preventDefault();
        title.classList.add('is-drag-over92');
      };
      title.ondragleave = () => title.classList.remove('is-drag-over92');
      title.ondrop = (e) => {
        e.preventDefault();
        title.classList.remove('is-drag-over92');
        const from = dragLayerIdx92;
        dragLayerIdx92 = -1;
        if (from >= 0) moveLayer92(from, s.objects21.length, zone);
      };
      order.append(title);
      s.objects21.forEach((o, i) => {
        if (o.zone !== zone) return;
        const grp = LAYER_GROUP_TAGS82.find((g) => g.id === (o.groupTag || 'none'));
        const kindTag = o.kind === 'label' ? 'T' : o.kind === 'motif' ? '紋' : '画';
        const blendMark = o.blendMode && o.blendMode !== 'normal' ? ` · ${o.blendMode}` : '';
        const soloMark = soloIdx82 === i ? ' [SOLO]' : '';
        const b = makeLabButton('', () => {
          current = i;
          refresh();
        });
        b.classList.toggle('primary', i === current);
        b.classList.add('layer-drag-btn92');
        b.draggable = true;
        b.dataset.layerIdx92 = String(i);
        b.dataset.layerZone92 = zone;
        b.title = t('Drag to reorder or move between zones', 'ドラッグで順序やゾーンを変更');
        b.innerHTML =
          `<span class="layer-row-dot82" style="background:${grp && grp.id !== 'none' ? grp.color : 'transparent'};border-color:${grp && grp.id !== 'none' ? grp.color : 'currentColor'}"></span>` +
          `<span class="layer-kind-badge82">${kindTag}</span>` +
          `<span class="layer-row-name82">${o.hidden ? '○ ' : '● '}${o.locked ? '▣ ' : ''}${escXml(label(o))}${escXml(blendMark + soloMark)}</span>` +
          `<span class="layer-row-meta82">${Number(o.opacity ?? 100)}%</span>`;
        b.ondragstart = (e) => {
          dragLayerIdx92 = i;
          b.classList.add('is-dragging92');
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', String(i));
        };
        b.ondragend = () => {
          dragLayerIdx92 = -1;
          b.classList.remove('is-dragging92');
          order.querySelectorAll('.is-drag-over92').forEach((n) => n.classList.remove('is-drag-over92'));
        };
        b.ondragover = (e) => {
          if (dragLayerIdx92 < 0 || dragLayerIdx92 === i) return;
          e.preventDefault();
          b.classList.add('is-drag-over92');
        };
        b.ondragleave = () => b.classList.remove('is-drag-over92');
        b.ondrop = (e) => {
          e.preventDefault();
          b.classList.remove('is-drag-over92');
          const from = dragLayerIdx92;
          dragLayerIdx92 = -1;
          if (from >= 0 && from !== i) moveLayer92(from, i + 1, zone);
        };
        title.after(b);
      });
    }

    const o = s.objects21[current];
    draw();
    syncHistBtns82();
    if (!o) {
      controls.textContent = t(
        'Choose a head or saved image below the preview, add a motif, or drop files onto the seal.',
        'プレビュー下の原画や模様を選ぶか、画像ファイルをドラッグ＆ドロップしてレイヤーを追加してください。'
      );
      return;
    }

    const sameZoneIdxs = s.objects21.map((item, idx) => (item.zone === o.zone ? idx : -1)).filter((idx) => idx >= 0);
    const grpIdxs = o.groupTag && o.groupTag !== 'none'
      ? s.objects21.map((item, idx) => (item.groupTag === o.groupTag ? idx : -1)).filter((idx) => idx >= 0)
      : [];
    const distTargets = grpIdxs.length >= 3 ? grpIdxs : sameZoneIdxs;
    const canDist = distTargets.filter((idx) => !s.objects21[idx].locked && !s.objects21[idx].hidden).length >= 3;

    controls.innerHTML = `<div class="labTools">
      <button id="show21">${o.hidden ? t('Show', '表示') : t('Hide', '非表示')}</button>
      <button id="lock21">${o.locked ? t('Unlock', 'ロック解除') : t('Lock', 'ロック')}</button>
      <button type="button" id="btnLayerSolo82" aria-pressed="${soloIdx82 === current}" title="${escXml(t('Solo this layer', 'このレイヤーのみ表示'))}">${escXml(t('Solo', '単独'))}</button>
      <button id="clone21">${escXml(t('Duplicate', '複製'))}</button>
      <button type="button" id="btnLayerMirrorCopy82" title="${escXml(t('Create horizontally mirrored twin across centre axis', '中央軸で左右対称の複製を作成'))}">${escXml(t('Mirror Twin', '対称複製'))}</button>
    </div>
    <fieldset ${o.locked ? 'disabled' : ''}>
      <div class="layer-name-group82">
        <input id="customName82" type="text" maxlength="28" value="${escXml(o.customName || '')}" placeholder="${escXml(t('Layer name (optional)', 'レイヤー名（任意）'))}" aria-label="${escXml(t('Layer name', 'レイヤー名'))}">
        <select id="groupTag82" aria-label="${escXml(t('Layer group', 'グループ色'))}">
          ${LAYER_GROUP_TAGS82.map((g) => `<option value="${g.id}"${(o.groupTag || 'none') === g.id ? ' selected' : ''}>${escXml(t(g.en, g.ja))}</option>`).join('')}
        </select>
      </div>
      ${grpIdxs.length >= 2 ? `<div class="layer-group-ops82"><small>${escXml(t(`Group (${grpIdxs.length} layers):`, `グループ (${grpIdxs.length}層):`))}</small><button type="button" id="btnGrpToggleVis82">${escXml(t('Toggle Vis', '表示切替'))}</button><button type="button" id="btnGrpCenter82">${escXml(t('Centre Group', '中央揃え'))}</button></div>` : ''}
      <div class="lab-row">
        <select id="zone21"><option value="base">${escXml(t('Behind main head', '原画の後ろ'))}</option><option value="middle">${escXml(t('Over main head', '原画の上'))}</option><option value="top">${escXml(t('Above lettering', '文字より手前'))}</option></select>
        <button type="button" id="btnLayerFront82" title="${escXml(t('Bring to front of zone', '最前面へ'))}">⤒</button>
        <button id="up21" title="${escXml(t('Move up one step', '1つ前面へ'))}">↑</button>
        <button id="down21" title="${escXml(t('Move down one step', '1つ背面へ'))}">↓</button>
        <button type="button" id="btnLayerBack82" title="${escXml(t('Send to back of zone', '最背面へ'))}">⤓</button>
        <button id="remove21" class="btn-danger">${escXml(t('Remove', '削除'))}</button>
      </div>
      <div id="layerArrangeBar82" class="layer-arrange-bar82" role="group" aria-label="${escXml(t('Align & distribute', '整列と均等配置'))}">
        <button type="button" data-align82="left" title="${escXml(t('Align left safe edge', '左揃え'))}">⇤</button>
        <button type="button" data-align82="center-x" title="${escXml(t('Centre horizontally', '左右中央'))}">⇿</button>
        <button type="button" data-align82="right" title="${escXml(t('Align right safe edge', '右揃え'))}">⇥</button>
        <button type="button" data-align82="top" title="${escXml(t('Align top safe edge', '上揃え'))}">⤒</button>
        <button type="button" data-align82="center-y" title="${escXml(t('Centre vertically', '上下中央'))}">↕</button>
        <button type="button" data-align82="bottom" title="${escXml(t('Align bottom safe edge', '下揃え'))}">⤓</button>
        <button type="button" data-align82="center-both" title="${escXml(t('Centre on canvas (500, 500)', '中央 (500, 500)'))}">◎</button>
        <button type="button" id="btnLayerDistH82" ${canDist ? '' : 'disabled'} title="${escXml(t('Distribute 3+ layers horizontally', '水平均等配置（3層以上）'))}">${escXml(t('Dist H', '水平均等'))}</button>
        <button type="button" id="btnLayerDistV82" ${canDist ? '' : 'disabled'} title="${escXml(t('Distribute 3+ layers vertically', '垂直均等配置（3層以上）'))}">${escXml(t('Dist V', '垂直均等'))}</button>
      </div>
      <div class="layer-style-row82">
        <label>${escXml(t('Blend', '合成'))}
          <select id="blendMode82">
            ${LAYER_BLEND_MODES82.map(([id, en, ja]) => `<option value="${id}"${(o.blendMode || 'normal') === id ? ' selected' : ''}>${escXml(t(en, ja))}</option>`).join('')}
          </select>
        </label>
        ${o.kind !== 'image' ? `<label>${escXml(t('Ink', '色'))} <input id="ink21" type="color" aria-label="Ink"></label>` : ''}
        ${o.kind !== 'image' && getTextileIndex(o) < 0 ? `<label>${escXml(t('Outline', '縁色'))} <input id="outlineCol82" type="color" value="${escXml(o.outlineCol || '#120f17')}"></label>` : ''}
      </div>
      ${o.kind === 'label' ? `<div class="layer-label-row82">
        <input id="text21" maxlength="70" aria-label="Text">
        <select id="fontFamily82" aria-label="${escXml(t('Label font', '書体'))}">
          ${LAYER_LABEL_FONTS82.map((f) => `<option value="${f}"${(o.fontFamily || 'Montserrat') === f ? ' selected' : ''}>${f}</option>`).join('')}
        </select>
      </div>` : ''}
      ${getTextileIndex(o) >= 0 ? `<label>${pickLocaleLabel(['Ground', '地色', '底色', '底色', '바탕색', 'สีพื้น'])} <input type="color" id="ground3521"></label><label><input type="checkbox" id="clear3521"> ${pickLocaleLabel(['Transparent ground', '背景を透明に', '透明背景', '透明背景', '투명 배경', 'พื้นโปร่งใส'])}</label>` : ''}
      ${[
        getTextileIndex(o) >= 0 ? ['size', 70, 500] : ['size', 20, 1400],
        ...(getTextileIndex(o) >= 0 ? [['strength', 0, 100]] : []),
        ['rotate', -180, 180],
        ['opacity', 0, 100],
        ['x', 0, 1000],
        ['y', 0, 1000],
        ...(getTextileIndex(o) < 0 ? [['shadow82', 0, 30]] : []),
        ...(o.kind !== 'image' && getTextileIndex(o) < 0 ? [['outlineW', 0, 28]] : []),
        ...(o.kind === 'label' ? [['letterSpacing', -4, 28]] : []),
      ]
        .map(([k, min, max]) => {
          const val = Number(o[k] ?? 0);
          const lbl =
            k === 'strength'
              ? pickLocaleLabel(['Pattern strength', '柄の濃さ', '圖案濃度', '图案浓度', '무늬 농도', 'ความเข้มลาย'])
              : k === 'shadow82'
                ? t('Shadow', '影')
                : k === 'outlineW'
                  ? t('Outline', '縁幅')
                  : k === 'letterSpacing'
                    ? t('Tracking', '字間')
                    : k;
          const idAttr = ['shadow82', 'outlineW', 'letterSpacing'].includes(k) ? k + '_82' : k + '21';
          return `<label class="lab-row">${escXml(lbl)} ${makeLabRange(idAttr, min, max, val)}<output>${val}</output></label>`;
        })
        .join('')}
      <div class="layer-checks82">
        <label><input type="checkbox" id="flip21"> ${escXml(t('Flip H', '左右反転'))}</label>
        <label><input type="checkbox" id="flipY82"${o.flipY ? ' checked' : ''}> ${escXml(t('Flip V', '上下反転'))}</label>
        <label><input type="checkbox" id="white21"> ${escXml(t('Spot white', '白版あり'))}</label>
      </div>
    </fieldset>`;

    labEl('show21').onclick = () => {
      set({ hidden: !o.hidden }, true);
      refresh();
    };
    labEl('lock21').onclick = () => {
      set({ locked: !o.locked }, true);
      refresh();
    };
    labEl('btnLayerSolo82').onclick = () => {
      soloIdx82 = soloIdx82 === current ? -1 : current;
      refresh();
    };
    labEl('clone21').onclick = () => {
      const curObj = s.objects21[current];
      add({ ...structuredClone(curObj), locked: false, x: Math.min(980, curObj.x + 45), y: Math.min(980, curObj.y + 45) });
    };
    labEl('btnLayerMirrorCopy82').onclick = () => {
      const curObj = s.objects21[current];
      add({
        ...structuredClone(curObj),
        locked: false,
        x: clampNumber(1000 - Number(curObj.x || 500), 0, 1000),
        flip: !curObj.flip,
        rotate: -Number(curObj.rotate || 0),
        customName: (curObj.customName ? curObj.customName + ' ' : '') + t('(Mirror)', '（対称）'),
      });
    };
    labEl('remove21').onclick = () => {
      s.objects21.splice(current, 1);
      current = Math.min(current, s.objects21.length - 1);
      pushLayerHist82();
      refresh();
    };
    labEl('btnLayerFront82').onclick = () => moveLayerExtreme82(true);
    labEl('btnLayerBack82').onclick = () => moveLayerExtreme82(false);
    for (const [id, dir] of [
      ['up21', 1],
      ['down21', -1],
    ])
      labEl(id).onclick = () => {
        let j = current + dir;
        while (s.objects21[j] && s.objects21[j].zone !== o.zone) j += dir;
        if (s.objects21[j]) {
          const arr = s.objects21;
          [arr[current], arr[j]] = [arr[j], arr[current]];
          current = j;
          pushLayerHist82();
          refresh();
        }
      };

    // Alignment & Distribution actions
    controls.querySelectorAll('[data-align82]').forEach((ab) => {
      ab.onclick = () => {
        alignLayerObject82(s.objects21[current], ab.dataset.align82);
        pushLayerHist82();
        refresh();
      };
    });
    const distH = labEl('btnLayerDistH82');
    const distV = labEl('btnLayerDistV82');
    if (distH) {
      distH.onclick = () => {
        if (distributeLayers82(s.objects21, distTargets, 'x')) {
          pushLayerHist82();
          refresh();
        }
      };
    }
    if (distV) {
      distV.onclick = () => {
        if (distributeLayers82(s.objects21, distTargets, 'y')) {
          pushLayerHist82();
          refresh();
        }
      };
    }
    const grpVis = labEl('btnGrpToggleVis82');
    if (grpVis) {
      grpVis.onclick = () => {
        const anyShown = grpIdxs.some((idx) => !s.objects21[idx].hidden);
        for (const idx of grpIdxs) s.objects21[idx].hidden = anyShown;
        pushLayerHist82();
        refresh();
      };
    }
    const grpCtr = labEl('btnGrpCenter82');
    if (grpCtr) {
      grpCtr.onclick = () => {
        const movable = grpIdxs.filter((idx) => !s.objects21[idx].locked);
        if (!movable.length) return;
        const avgX = movable.reduce((acc, idx) => acc + Number(s.objects21[idx].x || 500), 0) / movable.length;
        const avgY = movable.reduce((acc, idx) => acc + Number(s.objects21[idx].y || 500), 0) / movable.length;
        const dx = Math.round(500 - avgX);
        const dy = Math.round(500 - avgY);
        for (const idx of movable) {
          s.objects21[idx].x = clampNumber(Math.round(Number(s.objects21[idx].x || 500) + dx), 0, 1000);
          s.objects21[idx].y = clampNumber(Math.round(Number(s.objects21[idx].y || 500) + dy), 0, 1000);
        }
        pushLayerHist82();
        refresh();
      };
    }

    // Legacy 21 bindings + new 82 property bindings
    for (const k of [
      'x',
      'y',
      'rotate',
      'size',
      'strength',
      'opacity',
      'text',
      'ink',
      'clear35',
      'ground35',
      'zone',
      'flip',
      'white',
    ]) {
      const field = controls.querySelector('#' + k + '21');
      if (!field) continue;
      if (field.type === 'checkbox') field.checked = !!o[k];
      else field.value = o[k];
      field.oninput = () => {
        set({
          [k]:
            field.type === 'checkbox' ? field.checked : field.type === 'range' ? +field.value : field.value,
        });
        if (field.type === 'range') field.nextElementSibling.value = field.value;
      };
      field.onchange = () => {
        pushLayerHist82();
        if (k === 'zone' || k === 'text') refresh();
      };
    }

    for (const [id, prop] of [
      ['customName82', 'customName'],
      ['groupTag82', 'groupTag'],
      ['blendMode82', 'blendMode'],
      ['outlineCol82', 'outlineCol'],
      ['fontFamily82', 'fontFamily'],
      ['flipY82', 'flipY'],
      ['shadow82_82', 'shadow82'],
      ['outlineW_82', 'outlineW'],
      ['letterSpacing_82', 'letterSpacing'],
    ]) {
      const field = controls.querySelector('#' + id);
      if (!field) continue;
      field.oninput = () => {
        const val = field.type === 'checkbox' ? field.checked : field.type === 'range' ? +field.value : field.value;
        set({ [prop]: val });
        if (field.type === 'range') field.nextElementSibling.value = field.value;
      };
      field.onchange = () => {
        pushLayerHist82();
        if (['customName', 'groupTag', 'blendMode'].includes(prop)) refresh();
      };
    }
  }

  // Undo / Redo / Snap / Show All / Clear All bindings
  labEl('chkLayerSnap82').onchange = (e) => {
    snapEnabled82 = Boolean(e.target.checked);
    if (!snapEnabled82) renderSnapLines82(null, null);
  };
  labEl('btnLayerUndo82').onclick = () => {
    if (histIdx82 <= 0) return;
    histIdx82--;
    s.objects21 = structuredClone(hist82[histIdx82]);
    current = Math.min(current, s.objects21.length - 1);
    refresh();
  };
  labEl('btnLayerRedo82').onclick = () => {
    if (histIdx82 >= hist82.length - 1) return;
    histIdx82++;
    s.objects21 = structuredClone(hist82[histIdx82]);
    current = Math.min(current, s.objects21.length - 1);
    refresh();
  };
  labEl('btnLayerShowAll82').onclick = () => {
    soloIdx82 = -1;
    for (const item of s.objects21) item.hidden = false;
    pushLayerHist82();
    refresh();
  };
  labEl('btnLayerClearAll82').onclick = () => {
    if (!s.objects21.length) return;
    soloIdx82 = -1;
    s.objects21 = [];
    current = -1;
    pushLayerHist82();
    refresh();
  };

  // Keyboard arrow-nudge inside Layer Studio
  area.onkeydown = (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const o = s.objects21[current];
    if (!o || o.locked) return;
    const step = e.shiftKey ? 20 : 4;
    if (e.key === 'ArrowLeft') { e.preventDefault(); set({ x: clampNumber(o.x - step, 0, 1000) }, true); refresh(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); set({ x: clampNumber(o.x + step, 0, 1000) }, true); refresh(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); set({ y: clampNumber(o.y - step, 0, 1000) }, true); refresh(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); set({ y: clampNumber(o.y + step, 0, 1000) }, true); refresh(); }
  };

  bindStageLayerDrag(
    view,
    s,
    () => {
      pushLayerHist82();
      refresh();
    },
    (i) => (current = i),
    {
      isSnapEnabled: () => snapEnabled82,
      onSnapGuide: renderSnapLines82,
    }
  );
  const addImage = (asset, name) => add({ ...createLayerItem('image'), asset, name });
  const used = new Set();
  function thumb(asset, name) {
    if (!asset || !getArtAsset(asset) || used.has(asset)) return;
    used.add(asset);
    const b = makeLabButton('', () => addImage(asset, name));
    b.title = name;
    const im = new Image();
    im.src = getArtAsset(asset);
    im.alt = name;
    im.draggable = true;
    im.ondragstart = (e) => e.dataTransfer.setData('application/x-haku', asset);
    b.append(im);
    shelf.append(b);
  }
  headLibrary.forEach((h) => thumb(h.cleanAssetId || h.rawAssetId, h.label));
  stickers.forEach((st) => {
    thumb(st.artCleanAssetId || st.artRawAssetId, st.titleText);
    objects21(st).forEach((o) => thumb(o.asset, o.name));
  });
  async function load(files) {
    try {
      for (const f of files) {
        const url = await readLayerImageFile(f);
        if (!view.isConnected) return;
        const id = registerArtAsset(url);
        thumb(id, f.name);
        addImage(id, f.name);
      }
    } catch (e) {
      showLabError(e);
    }
  }
  view.ondragover = (e) => e.preventDefault();
  view.ondrop = (e) => {
    e.preventDefault();
    const asset = e.dataTransfer.getData('application/x-haku');
    if (used.has(asset)) addImage(asset, 'Artwork');
    else load(e.dataTransfer.files);
    if (used.has(asset)) {
      const r = view.getBoundingClientRect();
      set(
        {
          x: Math.round((1000 * (e.clientX - r.left)) / r.width),
          y: Math.round((1000 * (e.clientY - r.top)) / r.height),
        },
        true
      );
      refresh();
    }
  };
  labEl('files21').onchange = (e) => load(Array.from(e.target.files));
  labEl('import21').onclick = () => labEl('files21').click();
  labEl('caption21').onclick = () =>
    add({ ...createLayerItem('label'), text: 'LIMITED', zone: 'top', y: 825, fontFamily: 'Montserrat' });
  wireTextilePanel(add);
  const ornament = labEl('ornamentSelect');
  ornament.onchange = () => {
    const a = cutlerOrnamentMap.get(ornament.value);
    labEl('ornamentSwatch').innerHTML =
      `<svg viewBox="0 0 ${a.w} ${a.h}"><path d="${a.d}" fill="#39241d" fill-rule="evenodd"/></svg><small>Cutler · ${a.plate} · PDF p. ${a.page}</small>`;
  };
  ornament.onchange();
  labEl('buildOrnamentPackZip').onclick = async () =>
    downloadBlob(await buildOrnamentPackZip(), 'Cutler_Ornaments_12.zip');
  labEl('add34').onclick = () =>
    add({
      ...createLayerItem('motif'),
      motif: ornament.value,
      size: ornament.selectedIndex < 4 ? 275 : ornament.selectedIndex >= 8 ? 370 : 580,
      y: 730,
      ink: s.gold || '#dbad42',
      zone: 'middle',
    });
  labEl('add21').onclick = () =>
    add({ ...createLayerItem('motif'), size: 155, motif: labEl('motifPicker').value });
  labEl('apply21').onclick = () => {
    original.objects21 = s.objects21;
    if (draftStore92) delete draftStore92[draftKey92];
    labSave(t('Layers applied', 'レイヤーを適用しました'));
  };
  labEl('fullscreen21').onclick = () => labEl('pressLab').classList.toggle('lab-wide');
  refresh();
}

const fontSliceDataCache = new Map();
function matchFontFaceSlices(family, text) {
  const chars = Array.from(text || '', (ch) => ch.codePointAt(0));
  return (localFontFaces[family] || []).filter(
    ([, url, range]) =>
      !range ||
      !text ||
      range.split(',').some((span) => {
        const [start, end] = span
          .trim()
          .slice(2)
          .split('-')
          .map((h) => parseInt(h, 16));
        return chars.some((n) => n >= start && n <= (end ?? start));
      })
  );
}
function buildFontFaceCss(family, text) {
  return matchFontFaceSlices(family, text)
    .map(
      ([weight, url, range]) =>
        `@font-face{font-family:'${family}';font-weight:${weight};src:url('${url}') format('woff');${range ? 'unicode-range:' + range + ';' : ''}}`
    )
    .join('\n');
}
const _fontSliceScriptPromises = new Map();
function decodeBase64ToArrayBuffer(b64) {
  if (!b64) return null;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}
function loadLocalFontScriptBase64(url) {
  if (!url || !/^fonts\/[^/]+\.woff$/i.test(url)) return Promise.resolve(null);
  if (typeof window !== 'undefined' && window.__hakuFontB64 && window.__hakuFontB64[url]) {
    return Promise.resolve(window.__hakuFontB64[url]);
  }
  if (_fontSliceScriptPromises.has(url)) return _fontSliceScriptPromises.get(url);
  const scriptSrc = url.replace(/^fonts\//i, 'fonts/b64/').replace(/\.woff$/i, '.js');
  const p = new Promise((resolve) => {
    if (typeof document === 'undefined') return resolve(null);
    const sc = document.createElement('script');
    sc.src = scriptSrc;
    sc.async = true;
    sc.onload = () => resolve((window.__hakuFontB64 && window.__hakuFontB64[url]) || null);
    sc.onerror = () => resolve(null);
    document.head.appendChild(sc);
  });
  _fontSliceScriptPromises.set(url, p);
  return p;
}
async function loadLocalFontBase64(url) {
  if (!url) return null;
  if (url.startsWith('data:')) {
    const idx = url.indexOf(',');
    if (idx === -1) return null;
    const meta = url.slice(0, idx);
    const payload = url.slice(idx + 1);
    return /;base64/i.test(meta) ? payload : null;
  }
  if (fontSliceDataCache.has(url)) {
    const cached = fontSliceDataCache.get(url);
    const idx = cached.indexOf(',');
    return idx !== -1 ? cached.slice(idx + 1) : null;
  }
  if (typeof window !== 'undefined' && window.__hakuFontB64 && window.__hakuFontB64[url]) {
    const b64 = window.__hakuFontB64[url];
    fontSliceDataCache.set(url, 'data:font/woff;base64,' + b64);
    return b64;
  }
  const isFileProto = typeof location !== 'undefined' && location.protocol === 'file:';
  if (!isFileProto) {
    try {
      const resp = await fetch(url);
      if (resp.ok) {
        const b64 = arrayBufferToBase64(await resp.arrayBuffer());
        fontSliceDataCache.set(url, 'data:font/woff;base64,' + b64);
        return b64;
      }
    } catch (err) {
      console.warn('[js/composer.js]', err);
    }
  }
  const scriptB64 = await loadLocalFontScriptBase64(url);
  if (scriptB64) {
    fontSliceDataCache.set(url, 'data:font/woff;base64,' + scriptB64);
    return scriptB64;
  }
  return null;
}
async function loadLocalFontBytes(url) {
  if (!url) return null;
  if (url.startsWith('data:')) {
    const idx = url.indexOf(',');
    if (idx === -1) return null;
    const meta = url.slice(0, idx);
    const payload = url.slice(idx + 1);
    if (/;base64/i.test(meta)) return decodeBase64ToArrayBuffer(payload);
    try {
      const resp = await fetch(url);
      return resp.ok ? await resp.arrayBuffer() : null;
    } catch {
      return null;
    }
  }
  if (fontSliceDataCache.has(url)) {
    const cached = fontSliceDataCache.get(url);
    const idx = cached.indexOf(',');
    if (idx !== -1) return decodeBase64ToArrayBuffer(cached.slice(idx + 1));
  }
  const isFileProto = typeof location !== 'undefined' && location.protocol === 'file:';
  if (!isFileProto) {
    try {
      const resp = await fetch(url);
      if (resp.ok) return await resp.arrayBuffer();
    } catch (err) {
      console.warn('[js/composer.js]', err);
    }
  }
  const b64 = await loadLocalFontScriptBase64(url);
  if (b64) {
    fontSliceDataCache.set(url, 'data:font/woff;base64,' + b64);
    return decodeBase64ToArrayBuffer(b64);
  }
  return null;
}
async function resolveFontFaceCss(family, text) {
  const rows = matchFontFaceSlices(family, text);
  const rules = [];
  for (const [weight, url, range] of rows) {
    let srcUrl = url;
    if (url && !url.startsWith('data:')) {
      const b64 = await loadLocalFontBase64(url);
      if (b64) srcUrl = 'data:font/woff;base64,' + b64;
    }
    rules.push(
      `@font-face{font-family:'${family}';font-weight:${weight};src:url('${srcUrl}') format('woff');${range ? 'unicode-range:' + range + ';' : ''}}`
    );
  }
  return rules.join('\n');
}
function initLocalFontFaces() {
  if (!labEl('faces21')) {
    const style = document.createElement('style');
    style.id = 'faces21';
    style.textContent = Object.keys(localFontFaces)
      .map((f) => buildFontFaceCss(f))
      .join('\n');
    document.head.append(style);
  }
  for (const f of [...TITLE_FONTS, ...BADGE_FONTS, ...KANJI_FONTS]) {
    const rows = localFontFaces[f.family];
    if (!rows) continue;
    f.url = null;
    if (!rows[0][2]) {
      f.dataUrl = (rows.find((row) => row[0] === f.weight) || rows.at(-1))[1];
      f.format = 'woff';
    }
  }
}
function bindVectorCurveEditor(host, original, live, geometry, redraw) {
  if (!live || live.localName !== 'path') return;
  const path = svgpath21(original.getAttribute('d')).abs().unshort().unarc();
  if (path.err || path.segments.length > 700) return;
  let x = 0,
    y = 0,
    mx = 0,
    my = 0;
  path.segments.forEach((s, i) => {
    if (s[0] === 'H') path.segments[i] = s = ['L', s[1], y];
    if (s[0] === 'V') path.segments[i] = s = ['L', x, s[1]];
    if (s[0] === 'M') {
      mx = s[1];
      my = s[2];
    }
    if (s[0] === 'Z') {
      x = mx;
      y = my;
    } else {
      x = s.at(-2);
      y = s.at(-1);
    }
  });
  const ns = 'http://www.w3.org/2000/svg',
    overlay = document.createElementNS(ns, 'g');
  overlay.setAttribute('transform', live.getAttribute('transform') || '');
  overlay.style.pointerEvents = 'all';
  live.parentElement.append(overlay);
  const units = (live.getBBox().width + live.getBBox().height) / 120 || 2;
  const handles = [],
    lines = [];
  function add(tag, attrs) {
    const node = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    overlay.append(node);
    return node;
  }
  function paint() {
    for (const [node, s, i] of handles) {
      node.setAttribute('cx', s[i]);
      node.setAttribute('cy', s[i + 1]);
    }
    for (const [line, a, ai, b, bi] of lines) {
      for (const [k, v] of Object.entries({ x1: a[ai], y1: a[ai + 1], x2: b[bi], y2: b[bi + 1] }))
        line.setAttribute(k, v);
    }
  }
  let prev;
  for (const seg of path.segments) {
    if (seg[0] === 'Z') {
      prev = null;
      continue;
    }
    const end = seg.length - 2;
    if (end > 1 && prev) {
      for (const [a, ai, b, bi] of [
        [prev, prev.length - 2, seg, 1],
        [seg, end - 2, seg, end],
      ]) {
        const line = add('line', {
          stroke: '#177593',
          'stroke-width': units * 0.44,
          'pointer-events': 'none',
        });
        lines.push([line, a, ai, b, bi]);
      }
    }
    for (let i = 1; i <= end; i += 2) {
      const node = add('circle', {
        r: units * (i === end ? 1.25 : 1.05),
        fill: i === end ? '#fff' : '#ffbb31',
        stroke: '#123b57',
        'stroke-width': 0.5 * units,
      });
      handles.push([node, seg, i]);
      node.onpointerdown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        node.setPointerCapture(e.pointerId);
      };
      node.onpointermove = (e) => {
        if (!node.hasPointerCapture(e.pointerId)) return;
        const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(live.getScreenCTM().inverse());
        seg[i] = +pt.x.toFixed(2);
        seg[i + 1] = +pt.y.toFixed(2);
        const d = path.toString();
        geometry.value = d;
        original.setAttribute('d', d);
        live.setAttribute('d', d);
        paint();
      };
      node.style.cursor = 'move';
    }
    prev = seg;
  }
  paint();
}
function SNAPSHOT_DB_KEY(id = activeProjectId) {
  return 'revisions21:' + (id || 'autosave');
}
let snapshotSaveQueue = Promise.resolve();
function saveStudioSnapshot(payload, id, force = false) {
  const key = SNAPSHOT_DB_KEY(id);
  const job = snapshotSaveQueue.then(async () => {
    const items = (await idbGetKey(key)) || [],
      now = Date.now();
    if (!force && items[0] && now - items[0].ts < 90000) return;
    const hash = hashDataUrl(JSON.stringify({ ...payload, artAssets: Object.keys(payload.artAssets) }));
    if (items[0]?.hash === hash) return;
    await idbPutKey(key, [{ ts: now, hash, payload }, ...items].slice(0, 8));
  });
  snapshotSaveQueue = job.catch(() => {});
  return job;
}
// Single-strip TIFF, separated CMYK and one unassociated alpha channel.
function encodeCmykTiff(bytes, profile, w, h, mm) {
  const tags = [
    [256, 4, 1, w],
    [257, 4, 1, h],
    [258, 3, 5, 0],
    [259, 3, 1, 1],
    [262, 3, 1, 5],
    [273, 4, 1, 0],
    [277, 3, 1, 5],
    [278, 4, 1, h],
    [279, 4, 1, bytes.length],
    [282, 5, 1, 0],
    [283, 5, 1, 0],
    [284, 3, 1, 1],
    [296, 3, 1, 2],
    [332, 3, 1, 1],
    [338, 3, 1, 2],
    [34675, 7, profile.length, 0],
  ];
  const offset = 8 + 2 + tags.length * 12 + 4,
    icc = offset + 26,
    start = icc + profile.length + (profile.length % 2);
  const head = new Uint8Array(start),
    v = new DataView(head.buffer);
  const short = (i, n) => v.setUint16(i, n, true),
    long = (i, n) => v.setUint32(i, n, true);
  short(0, 0x4949);
  short(2, 42);
  long(4, 8);
  short(8, tags.length);
  for (let i = 0; i < 5; i++) short(offset + i * 2, 8);
  for (const i of [offset + 10, offset + 18]) {
    long(i, Math.round((w * 25400) / mm));
    long(i + 4, 1000);
  }
  const ptr = { 258: offset, 273: start, 282: offset + 10, 283: offset + 18, 34675: icc };
  tags.forEach(([id, type, count, val], j) => {
    const i = 10 + j * 12;
    short(i, id);
    short(i + 2, type);
    long(i + 4, count);
    long(i + 8, ptr[id] ?? val);
  });
  head.set(profile, icc);
  return new Blob([head, bytes], { type: 'image/tiff' });
}
async function exportCmykTiffBlob(s) {
  const file = labEl('icc20').files[0],
    cms = await loadIccProfile(file);
  try {
    const size = +labEl('selStickerRes').value || 2048,
      bleed = !!ui.stickerBleed,
      mm = getStickerMm() + (bleed ? 4 : 0);
    const bitmap = await createImageBitmap(await makeStickerPng(stickers.indexOf(s), size, bleed));
    const c = createCanvas(bitmap.width, bitmap.height);
    c.getContext('2d').drawImage(bitmap, 0, 0);
    bitmap.close();
    const bytes = new Uint8Array(c.width * c.height * 5);
    cms.convert(c, 400, 0, bytes);
    downloadBlob(
      encodeCmykTiff(bytes, new Uint8Array(await file.arrayBuffer()), c.width, c.height, mm),
      pressName(s, ui.activeIdx) + '_CMYK.tif'
    );
    labEl('message20').textContent =
      'CMYK TIFF with ICC and alpha exported. Supply spot white and cut paths separately.';
  } finally {
    cms.close();
  }
}

// Recolour at render time so switching palettes never changes the source pixels.
function tint21(c, prefix, art) {
  if (!c.tint21 || !art) return art;
  const palette = ['#14111b', c.accent, c.col2, c.col1, c.gold, '#fff8db'].map(resolveLayerColour);
  const table = (i) => palette.map((col) => parseInt(col.slice(1 + i * 2, 3 + i * 2), 16) / 255).join(' ');
  return `<defs><filter id="${prefix}tint21" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues="${table(0)}"/><feFuncG type="table" tableValues="${table(1)}"/><feFuncB type="table" tableValues="${table(2)}"/></feComponentTransfer></filter></defs><g filter="url(#${prefix}tint21)">${art}</g>`;
}
function renderCustomFoilTile(st, prefix) {
  const url = getArtAsset(st?.foilAsset21);
  if (!url) return '';
  const tile = clampNumber(st.tile21, 60, 1000, 250);
  return `<g id="${prefix}backdrop"><defs><pattern id="${prefix}ownStock" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse"><image href="${escXml(url)}" width="${tile}" height="${tile}" preserveAspectRatio="xMidYMid slice"/></pattern></defs><rect width="1000" height="1000" fill="${resolveLayerColour(st.foilTint30 || st.col1)}"/><rect width="1000" height="1000" fill="url(#${prefix}ownStock)"/></g>`;
}
function renderCustomFoilPanel(area, s) {
  const model = { ...s, backdrop: 'holo', holoStyle: 'custom21' };
  const pic = makeLabBlock(
    area,
    'Custom foil',
    `<p>Drop in a square texture or a photo of your stock. Adjust the repeat before applying. The simulation stays out of transparent print exports.</p><input id="tileFile21" type="file" accept="image/jpeg,image/png,image/webp,.svg">
 <label>Tile width ${makeLabRange('tileSize21', 60, 1000, s.tile21 || 250)}</label>
 <button id="useFoil21" class="primary">Apply to this design</button><button id="allFoil21">Apply to all designs</button>`
  );
  function draw() {
    const ready = !!getArtAsset(model.foilAsset21);
    pic.innerHTML = labPreview(ready ? model : s);
    labEl('useFoil21').disabled = labEl('allFoil21').disabled = !ready;
  }
  async function load(f) {
    if (!f) return;
    try {
      model.foilAsset21 = registerArtAsset(await readLayerImageFile(f));
      if (pic.isConnected) draw();
    } catch (e) {
      showLabError(e);
    }
  }
  labEl('tileFile21').onchange = (e) => load(e.target.files[0]);
  pic.ondragover = (e) => e.preventDefault();
  pic.ondrop = (e) => {
    e.preventDefault();
    load(e.dataTransfer.files[0]);
  };
  labEl('tileSize21').oninput = (e) => {
    model.tile21 = +e.target.value;
    draw();
  };
  function apply(targets) {
    for (const st of targets)
      Object.assign(st, {
        backdrop: 'holo',
        holoStyle: 'custom21',
        tile21: model.tile21,
        foilAsset21: model.foilAsset21,
      });
    labSave('Custom stock applied');
  }
  labEl('useFoil21').onclick = () => apply([s]);
  setAllDesignsAction(labEl('allFoil21'));
  labEl('allFoil21').onclick = () => apply(stickers);
  draw();
}
