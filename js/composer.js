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
function buildLayerTransform(o) {
  return `translate(${clampNumber(o.x, -500, 1500)} ${clampNumber(o.y, -500, 1500)}) rotate(${clampNumber(o.rotate, -360, 360)}) scale(${o.flip ? -1 : 1} 1)`;
}
function renderLayerObjectSvg(o, i, prefix) {
  const w = clampNumber(o.size, 10, 1600, 300),
    ink = resolveLayerColour(o.ink);
  if (getTextileIndex(o) >= 0)
    return `<g data-object21="${i}" opacity="${clampNumber(o.opacity, 0, 100, 100) / 100}">${renderTextileLayerSvg(o, prefix + 'weave35-' + i)}</g>`;
  let body = '';
  if (o.kind === 'motif' && cutlerOrnamentMap.has(o.motif)) {
    const a = cutlerOrnamentMap.get(o.motif);
    body = `<g transform="scale(${w / a.w}) translate(${-a.w / 2} ${-a.h / 2})"><path d="${a.d}" fill-rule="evenodd" fill="${ink}"/></g>`;
  } else if (
    o.kind === 'motif' &&
    PATTERN_CATALOG_MAP.has(o.motif) &&
    Number(PATTERN_CATALOG_MAP.get(o.motif).number) <= 28
  ) {
    body = `<g transform="translate(${-w / 2} ${-w / 2}) scale(${w / 100})">${Object.hasOwn(MOTIF_PATHS, o.motif) ? renderMotifSvg(o.motif, ink) : buildStickerCornerSVG({ bare32: true, cornerStyle: o.motif, gold: ink, accent: ink }, 0, 100, 1, 3)}</g>`;
  } else if (o.kind === 'label') {
    const text = String(o.text || '').slice(0, 70);
    body = `<text dominant-baseline="central" text-anchor="middle" fill="${ink}" font-family="Montserrat,sans-serif" font-weight="900" font-size="${w / Math.max(1.5, Array.from(text).length * 0.72)}" stroke="#120f17" stroke-width="${w / 90}" paint-order="stroke fill">${escXml(text)}</text>`;
  } else {
    const src = getArtAsset(o.asset);
    if (!src) return '';
    if (isPressSvg(src)) body = pressVector(src).place(w);
    else
      body = `<image href="${escXml(src)}" x="${-w / 2}" y="${-w / 2}" width="${w}" height="${w}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  return `<g data-object21="${i}" transform="${buildLayerTransform(o)}" opacity="${clampNumber(o.opacity, 0, 100, 100) / 100}">${body}</g>`;
}
function renderLayerStackSvg(s, zone, layers, prefix = '') {
  return objects21(s)
    .map((o, i) => {
      if (o.hidden || o.zone !== zone || layers?.pressPart) return '';
      if (layers?.onlyObject != null && layers.onlyObject !== i) return '';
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
function bindStageLayerDrag(box, s, change, select) {
  let drag = null;
  box.addEventListener('pointerdown', (e) => {
    const node = e.target.closest('[data-object21]');
    if (!node || e.button !== 0 || ui.stageSpaceDown) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    const i = Number(node.dataset.object21),
      o = objects21(s)[i];
    if (o.locked) return;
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
    syncLayerInspector(s, i, {
      x: clampNumber(Math.round(o.x + pt.x - start.x), 0, 1000),
      y: clampNumber(Math.round(o.y + pt.y - start.y), 0, 1000),
    });
    node.setAttribute('transform', buildLayerTransform(objects21(s)[i]));
  });
  function end(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const moved = drag.moved;
    drag = null;
    if (moved || select) change();
  }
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
      if (o.locked) return;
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
function renderLayersPanel(area, original) {
  const s = { ...original, objects21: structuredClone(objects21(original)) };
  let current = s.objects21.length - 1;
  area.innerHTML = `<div class="layerStudio"><div><div class="labThumb" id="layerCanvas"></div><p>Drag added layers here or on the desk. Shift + wheel resizes. Double-click the title, number or added text on the desk to edit.</p>
 <div class="layerShelf" id="layerShelf"></div></div><div class="lab-tools-col">
 <h3>Layers</h3>
 <div class="labTools"><button id="import21">Import images</button><button id="caption21">Add text</button><input hidden multiple type="file" accept="image/png,image/jpeg,image/webp,.svg" id="files21"></div>
 <div class="lab-row"><select id="motifPicker"></select><button id="add21">Add motif</button></div>
 <div class="lab-row"><select id="ornamentSelect" aria-label="Cutler">${cutlerOrnaments.map((a, i) => `<option value="${a.key}">${a.plate}${(i % 4) + 1} · ${escXml(pickLocaleLabel(a.labels))}</option>`).join('')}</select>
 <button id="add34">${pickLocaleLabel(['Add ornament', '装飾を追加', '新增裝飾', '添加装饰', '장식 추가', 'เพิ่มลายตกแต่ง'])}</button></div>
 <div id="ornamentSwatch"></div><button id="buildOrnamentPackZip">${pickLocaleLabel(['12 ornaments · SVG ZIP', '装飾12点 · SVG ZIP', '12款裝飾 · SVG ZIP', '12款装饰 · SVG ZIP', '장식 12개 · SVG ZIP', 'ลายตกแต่ง 12 แบบ · SVG ZIP'])}</button>
 ${renderTextileControls()}<div id="layerOrderList"></div><div id="layerControls"></div>
 <div class="labTools"><button id="apply21" class="primary">Apply layers</button><button id="fullscreen21">Full screen</button></div>
 <p id="message20"></p></div></div>`;
  localizePatternSelect(labEl('motifPicker'));
  const view = labEl('layerCanvas'),
    order = labEl('layerOrderList'),
    controls = labEl('layerControls'),
    shelf = labEl('layerShelf');
  const draw = () => {
    view.innerHTML = labPreview(s);
  };
  const label = (o) =>
    getTextileIndex(o) >= 0
      ? pickLocaleLabel(CUTLER_TEXTILES[getTextileIndex(o)].slice(1))
      : o.kind === 'label'
        ? o.text
        : o.kind === 'motif'
          ? cutlerOrnamentMap.has(o.motif)
            ? pickLocaleLabel(cutlerOrnamentMap.get(o.motif).labels)
            : formatPatternLabel(o.motif)
          : o.name;
  function add(o, first = false) {
    if (first) {
      s.objects21.unshift(o);
      current = 0;
      refresh();
      return;
    }
    s.objects21.push(o);
    current = s.objects21.length - 1;
    refresh();
  }
  function set(values) {
    syncLayerInspector(s, current, values);
    draw();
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
    refresh();
  }
  function refresh() {
    order.replaceChildren();
    controls.replaceChildren();
    for (const [zone, name] of [
      ['top', 'Above lettering'],
      ['middle', 'Over main head'],
      ['base', 'Behind main head'],
    ]) {
      const title = document.createElement('small');
      title.textContent = name;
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
        const b = makeLabButton((o.hidden ? '○ ' : '● ') + (o.locked ? '▣ ' : '') + label(o), () => {
          current = i;
          refresh();
        });
        b.classList.toggle('primary', i === current);
        b.classList.add('layer-drag-btn92');
        b.draggable = true;
        b.dataset.layerIdx92 = String(i);
        b.dataset.layerZone92 = zone;
        b.title = pickEnJa('Drag to reorder or move between zones', 'ドラッグで順序やゾーンを変更');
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
    if (!o) {
      controls.textContent =
        'Choose a head or saved image below the preview, add a motif, or drop files onto the seal.';
      return;
    }
    controls.innerHTML = `<div class="labTools"><button id="show21">${o.hidden ? 'Show' : 'Hide'}</button><button id="lock21">${o.locked ? 'Unlock' : 'Lock'}</button><button id="clone21">Duplicate</button></div>
  <fieldset ${o.locked ? 'disabled' : ''}>
  <div class="lab-row"><select id="zone21"><option value="base">Behind main head</option><option value="middle">Over main head</option><option value="top">Above lettering</option></select>
  <button id="up21">↑</button><button id="down21">↓</button><button id="remove21">Remove</button></div>
  ${o.kind === 'label' ? '<input id="text21" maxlength="70" aria-label="Text">' : ''}
  ${o.kind !== 'image' ? '<input id="ink21" type="color" aria-label="Ink">' : ''}
  ${getTextileIndex(o) >= 0 ? `<label>${pickLocaleLabel(['Ground', '地色', '底色', '底色', '바탕색', 'สีพื้น'])} <input type="color" id="ground3521"></label><label><input type="checkbox" id="clear3521"> ${pickLocaleLabel(['Transparent ground', '背景を透明に', '透明背景', '透明背景', '투명 배경', 'พื้นโปร่งใส'])}</label>` : ''}
  ${[getTextileIndex(o) >= 0 ? ['size', 70, 500] : ['size', 20, 1400], ...(getTextileIndex(o) >= 0 ? [['strength', 0, 100]] : []), ['rotate', -180, 180], ['opacity', 0, 100], ['x', 0, 1000], ['y', 0, 1000]].map(([k, min, max]) => `<label class="lab-row">${k === 'strength' ? pickLocaleLabel(['Pattern strength', '柄の濃さ', '圖案濃度', '图案浓度', '무늬 농도', 'ความเข้มลาย']) : k} ${makeLabRange(k + '21', min, max, o[k])}<output>${Number(o[k])}</output></label>`).join('')}
  <label><input type="checkbox" id="flip21"> Mirror</label> <label><input type="checkbox" id="white21"> Spot white</label></fieldset>`;
    labEl('show21').onclick = () => {
      set({ hidden: !o.hidden });
      refresh();
    };
    labEl('lock21').onclick = () => {
      set({ locked: !o.locked });
      refresh();
    };
    labEl('clone21').onclick = () => {
      const t = s.objects21[current];
      add({ ...t, locked: false, x: Math.min(980, t.x + 45), y: Math.min(980, t.y + 45) });
    };
    labEl('remove21').onclick = () => {
      s.objects21.splice(current, 1);
      current = Math.min(current, s.objects21.length - 1);
      refresh();
    };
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
          refresh();
        }
      };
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
      if (k === 'zone' || k === 'text') field.onchange = refresh;
    }
  }
  bindStageLayerDrag(view, s, refresh, (i) => (current = i));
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
      set({
        x: Math.round((1000 * (e.clientX - r.left)) / r.width),
        y: Math.round((1000 * (e.clientY - r.top)) / r.height),
      });
      refresh();
    }
  };
  labEl('files21').onchange = (e) => load(Array.from(e.target.files));
  labEl('import21').onclick = () => labEl('files21').click();
  labEl('caption21').onclick = () =>
    add({ ...createLayerItem('label'), text: 'LIMITED', zone: 'top', y: 825 });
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
    labSave('Layers applied');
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
async function resolveFontFaceCss(family, text) {
  const rows = matchFontFaceSlices(family, text);
  const rules = [];
  for (const [weight, url, range] of rows) {
    let srcUrl = url;
    if (url && !url.startsWith('data:')) {
      if (fontSliceDataCache.has(url)) {
        srcUrl = fontSliceDataCache.get(url);
      } else {
        try {
          const resp = await fetch(url);
          if (resp.ok) {
            const buf = await resp.arrayBuffer();
            srcUrl = 'data:font/woff;base64,' + arrayBufferToBase64(buf);
            fontSliceDataCache.set(url, srcUrl);
          }
        } catch (err) {
          console.warn('[js/composer.js]', err);
        }
      }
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
 <button id="useFoil21" class="primary">Apply to plate</button><button id="allFoil21">Apply to series</button>`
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
  labEl('allFoil21').onclick = () => apply(stickers);
  draw();
}
