'use strict';
// seal layout clearance and overlap checks in 1000-unit space
// making sure your monster's horns don't headbutt the title text
function getSvgNodeBounds(root, node, pad = 0) {
  const b = node.getBBox(),
    m = root.getScreenCTM().inverse().multiply(node.getScreenCTM());
  if (!b.width || !b.height) return null;
  const dx = m.a * (b.x + b.width / 2) + m.c * (b.y + b.height / 2) + m.e;
  const dy = m.b * (b.x + b.width / 2) + m.d * (b.y + b.height / 2) + m.f;
  return {
    x: dx,
    y: dy,
    w: (Math.abs(m.a * b.width) + Math.abs(m.c * b.height)) / 2 + pad,
    h: (Math.abs(m.b * b.width) + Math.abs(m.d * b.height)) / 2 + pad,
  };
}
function boxesOverlap(a, b, gap) {
  return Math.abs(a.x - b.x) < a.w + b.w + gap && Math.abs(a.y - b.y) < a.h + b.h + gap;
}
function boxWithinSafeArea(shape, b, gap) {
  for (const [i, j] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ])
    if (!shape.isPointInFill(new DOMPoint(b.x + i * (b.w + gap), b.y + j * (b.h + gap)))) return false;
  return true;
}
function inspectPlateLayout(root, s, gap, t) {
  const boxes = [],
    issues = [],
    shape = root.querySelector('clipPath[id$="innerArtClip"] > *');
  const add = (node, name, key, pad = 5, index = -1) => {
    if (!node) return;
    const box = getSvgNodeBounds(root, node, pad);
    if (box && key==='art' && !s.artRot) {
      const top=getHeadVerticalExtent(s,'top'), bottom=getHeadVerticalExtent(s,'bottom');
      box.y+=(bottom-top)*box.h;
      box.h*=top+bottom;
    }
    if (box) boxes.push({ ...box, name, key, index });
  };
  add(root.querySelector('[data-fit31]'), t('Title', 'タイトル'), 'title', 12);
  for (const [suffix, en, ja] of [
    ['kanji-crest', 'Seal', '印'],
    ['number-badge', 'Number', '番号'],
    ['tategaki-daisen', 'Vertical text', '縦書き'],
    ['bottom-plate', 'Caption', '銘板'],
  ])
    add(root.querySelector('[id$="-' + suffix + '"]'), t(en, ja), suffix, 6);
  add(root.querySelector('[id*="-creature-art"]'), t('Artwork', '原画'), 'art', 0);
  root
    .querySelectorAll('[id$="-corner-ornaments"] > use')
    .forEach((n) => add(n, t('Corner', '四隅'), 'corner', 0));
  root.querySelectorAll('[data-object21]').forEach((n) => {
    const i = +n.dataset.object21,
      o = s.objects21[i];
    if (!o || getTextileIndex(o) >= 0 || +o.opacity === 0) return;
    add(n, t('Layer ', 'レイヤー ') + (i + 1) + (o.locked ? ' 🔒' : ''), 'layer', 4, i);
  });
  function warn(a, b) {
    a.hit = true;
    if (b) b.hit = true;
    issues.push([a, b]);
  }
  boxes.forEach((a, i) => {
    if (a.key !== 'corner' && !boxWithinSafeArea(shape, a, gap + 10)) warn(a);
    for (const b of boxes.slice(0, i)) {
      if (a.key === 'corner' && b.key === 'corner') continue;
      if (boxesOverlap(a, b, gap)) warn(a, b);
    }
  });
  return { boxes, issues, shape };
}
// Try nearby positions first, retaining the original artwork and offsets.
function autoPlaceLayerObject(report, s, gap, resize) {
  const fixed = [],
    moving = [];
  for (const b of report.boxes) {
    const o = s.objects21[b.index];
    (b.hit && o && !o.locked ? moving : fixed).push(b);
  }
  const priority = (b) => (s.objects21[b.index].kind === 'label' ? 1 : 0);
  moving.sort((a, b) => priority(b) - priority(a) || b.w * b.h - a.w * a.h);
  for (const b of moving) {
    const o = s.objects21[b.index];
    let best = null,
      cost = Infinity;
    const sizes = resize && o.kind === 'motif' ? [1, 0.85, 0.7, 0.55, 0.4] : [1];
    for (const scale of sizes) {
      const size = Math.round(o.size * scale);
      if (scale < 1 && size < 90) continue;
      const penalty = 400 * (1 - scale);
      if (penalty >= cost) continue;
      for (let y = 50; y <= 950; y += 25)
        for (let x = 50; x <= 950; x += 25) {
          const d = Math.hypot(x - o.x, y - o.y) + penalty;
          if (d >= cost) continue;
          const q = {
            x: x + (b.x - o.x) * scale,
            y: y + (b.y - o.y) * scale,
            w: b.w * scale + 2,
            h: b.h * scale + 2,
          };
          if (fixed.some((f) => boxesOverlap(q, f, gap)) || !boxWithinSafeArea(report.shape, q, gap + 10))
            continue;
          best = { x, y, size, q };
          cost = d;
        }
    }
    if (best) {
      Object.assign(o, { x: best.x, y: best.y, size: best.size });
      fixed.push(best.q);
    } else fixed.push(b);
  }
}
function previewBatchLayoutFix(original, view, gap, t, fix, allowArt, resize) {
    let draft = { ...original, objects21: structuredClone(objects21(original)) };
    function scan() {
      view.innerHTML = labPreview(draft);
      return inspectPlateLayout(view.querySelector('svg'), draft, gap, t);
    }
    let r = scan();
    const pairs = report => report.issues.map(pair => pair.map(b => b ? b.key + ':' + report.boxes.indexOf(b) : 'frame').join('/'));
    const title = () => Number(view.querySelector('[data-fit31]')?.dataset.fit31 || 0);
    const prior = pairs(r);
    const size = title();
    const before = r.issues.length;
    if (fix && before) {
      if (r.boxes.some((b) => b.key === 'title' && b.hit) && draft.autoTitle31 === false) {
        draft.autoTitle31 = true;
        r = scan();
      }
      // Measure the rendered glyphs, including the outline. Move only when the
      // new title clears the frame without shrinking or adding a collision.
      const heading = r.boxes.find(b=>b.key==='title');
      if (heading && r.issues.some(([a,b])=>a===heading&&!b)) {
        const previousY=draft.titleY ?? 188;
        const baseline=title();
        const distance=gap+10;
        for(let offset=1;offset<=72;offset++){
          const y=previousY+offset;
          if(y>260)break;
          const moved={...heading,y:heading.y+offset};
          if(!boxWithinSafeArea(r.shape,moved,distance))continue;
          draft.titleY=y;
          const candidate=scan();
          if(title()>=baseline && candidate.issues.length<r.issues.length &&
             pairs(candidate).every(pair=>prior.includes(pair))){
            r=candidate;
            break;
          }
          draft.titleY=previousY;
          r=scan();
          break;
        }
      }
      if (!draft.artLocked && allowArt && r.boxes.some((b) => b.key === 'art' && b.hit)) {
        const top =
          Math.max(
            260,
            +(view.querySelector('[data-room31]')?.dataset.room31 || 0),
            ...r.boxes
              .filter((b) => ['kanji-crest', 'number-badge', 'title'].includes(b.key))
              .map((b) => b.y + b.h)
          ) +
          gap +
          5;
        const labels = r.boxes.filter(
          (b) => b.index >= 0 && b.hit && draft.objects21[b.index].kind === 'label'
        );
        const reserve = Math.min(
          200,
          labels.reduce((sum, b) => sum + 2 * b.h + gap + 22, 0)
        );
        const bottom = 890 - gap - reserve;
        const rad = ((draft.artRot || 0) * Math.PI) / 180;
        draft.artScale = Math.min(
          80,
          draft.artScale || 80,
          Math.max(
            20,
            Math.floor((bottom - top) / (7.6 * (Math.abs(Math.cos(rad)) + Math.abs(Math.sin(rad)))))
          )
        );
        draft.artX = 0;
        draft.artY = Math.min(300, Math.round((bottom + top) / 2 - 500));
        r = scan();
      }
      autoPlaceLayerObject(r, draft, gap, resize);
      r = scan();
      if (r.issues.length >= before) {
        draft = { ...original, objects21: structuredClone(objects21(original)) };
        r = scan();
      }
    }
    const changes = [];
    if (draft.titleY !== original.titleY)
      changes.push(t('Title moved down', 'タイトルを下に移動')+' · Y '+draft.titleY);
    if (draft.autoTitle31 !== original.autoTitle31)
      changes.push(t('Title fit enabled', 'タイトルの自動調整'));
    if (['artX', 'artY', 'artScale'].some((k) => draft[k] !== original[k]))
      changes.push(t('Artwork centred', '原画を中央配置') + ' · ' + draft.artScale + '%');
    draft.objects21.forEach((o, i) => {
      const prev = original.objects21[i];
      if (['x', 'y', 'size'].some((k) => o[k] !== prev[k]))
        changes.push(
          t('Layer ', 'レイヤー ') +
            (i + 1) +
            ' → (' +
            o.x +
            ', ' +
            o.y +
            ')' +
            (o.size !== prev.size ? ' · ' + Math.round((100 * o.size) / prev.size) + '%' : '')
        );
    });
    const safe = title() >= size && pairs(r).every(pair => prior.includes(pair));
    return { draft, r, before, changes, safe };
}

function applyBatchLayoutFix(original, draft) {
    for (const k of ['autoTitle31', 'titleY', 'artX', 'artY', 'artScale', 'objects21'])
      if (draft[k] !== undefined) original[k] = draft[k];
}

// Live collision guard (v40.65): cached SVG clearance measurement + tategaki side-strip awareness
const _guardRoomCache = new Map();
function measureGuardClearance(s) {
  const key = [
    s.titleText,
    s.subTitleText,
    s.reading29,
    s.titleFont,
    s.titleSize,
    s.titleTrack,
    s.titleY,
    s.arch,
    s.extrude,
    s.outline,
    s.outerStroke,
    s.shadowOffset,
    s.plateShift,
    s.borderW,
    s.dieCutShape,
    s.showPlate,
    s.plateText,
    s.autoTitle31,
  ].join('|');
  const hit = _guardRoomCache.get(key);
  if (hit) return hit;
  const svg = renderStickerSVG(s, 'guard50-', { includeArt: false, includeBackdrop: false });
  const res = {
    roomTop: Math.max(248, Number(svg.match(/data-room31="(\d+)"/)?.[1] || 0)),
    plateY: Number(svg.match(/id="guard50-bottom-plate"><rect [^>]*? y="(\d+)"/)?.[1] || 1000),
  };
  if (_guardRoomCache.size > 40) _guardRoomCache.clear();
  _guardRoomCache.set(key, res);
  return res;
}

function applyLiveCollisionGuard(s, enabled = ui.autoAvoidOverlap) {
  if (!s || !enabled || s.artLocked || !getStickerArtUrl(s)) return false;
  const { roomTop, plateY } = measureGuardClearance(s);
  const frameInset = Math.round(50 * (s.borderW || 1) + 40);
  const bottomLimit = Math.min(900, plateY - 12, 1000 - frameInset);
  const hasTat = (s.tategakiSide === 'left' || s.tategakiSide === 'right') && Boolean((s.tategakiText || '').trim());
  const leftLimit = hasTat && s.tategakiSide === 'left' ? 198 : Math.max(96, frameInset);
  const rightLimit = hasTat && s.tategakiSide === 'right' ? 802 : Math.min(904, 1000 - frameInset);

  const rot = ((s.artRot || 0) * Math.PI) / 180;
  const rotFactor = Math.abs(Math.cos(rot)) + Math.abs(Math.sin(rot));
  const above = 7.6 * getHeadVerticalExtent(s, 'top') * rotFactor;
  const below = 7.6 * getHeadVerticalExtent(s, 'bottom') * rotFactor;
  const hb = s.headBoundsCache && s.headBoundsCache.id === s.artCleanAssetId && !s.artRot ? s.headBoundsCache : null;
  const rawLeft = hb && Number.isFinite(hb.left) ? hb.left : 0.5;
  const rawRight = hb && Number.isFinite(hb.right) ? hb.right : 0.5;
  const leftExt = 7.6 * (s.artFlipX ? rawRight : rawLeft) * rotFactor;
  const rightExt = 7.6 * (s.artFlipX ? rawLeft : rawRight) * rotFactor;

  let nextScale = s.artScale || DEFAULT_HEAD_SCALE;
  let nextX = s.artX ?? 0;
  let nextY = s.artY ?? 85;
  const availH = Math.max(120, bottomLimit - roomTop);
  const availW = Math.max(160, rightLimit - leftLimit);
  const needH = (above + below) * nextScale;
  const needW = (leftExt + rightExt) * nextScale;
  if (needH > availH) {
    nextScale = Math.max(35, Math.min(nextScale, Math.floor(availH / (above + below))));
  }
  if (needW > availW) {
    nextScale = Math.max(35, Math.min(nextScale, Math.floor(availW / (leftExt + rightExt))));
  }
  const minCenterY = roomTop + above * nextScale;
  const maxCenterY = bottomLimit - below * nextScale;
  const curCenterY = 500 + nextY;
  if (curCenterY < minCenterY) {
    nextY = Math.min(300, Math.ceil(minCenterY - 500));
  } else if (curCenterY > maxCenterY && maxCenterY >= minCenterY) {
    nextY = Math.max(-300, Math.floor(maxCenterY - 500));
  }
  const minCenterX = leftLimit + leftExt * nextScale;
  const maxCenterX = rightLimit - rightExt * nextScale;
  const curCenterX = 500 + nextX;
  if (curCenterX < minCenterX) {
    nextX = Math.min(300, Math.ceil(minCenterX - 500));
  } else if (curCenterX > maxCenterX && maxCenterX >= minCenterX) {
    nextX = Math.max(-300, Math.floor(maxCenterX - 500));
  }

  if (nextScale !== s.artScale || nextY !== s.artY || nextX !== s.artX) {
    s.artScale = nextScale;
    s.artX = nextX;
    s.artY = nextY;
    if (s !== stickers[ui.activeIdx]) return true;
    const scEl = document.getElementById('sArtScale');
    const scV = document.getElementById('vArtScale');
    const xEl = document.getElementById('sArtX');
    const xV = document.getElementById('vArtX');
    const yEl = document.getElementById('sArtY');
    const yV = document.getElementById('vArtY');
    if (scEl) scEl.value = nextScale;
    if (scV) scV.textContent = nextScale + '%';
    if (xEl) xEl.value = nextX;
    if (xV) xV.textContent = nextX;
    if (yEl) yEl.value = nextY;
    if (yV) yV.textContent = nextY;
    return true;
  }
  return false;
}

async function renderLayoutCheckPanel(area, original) {
  const t = (en, ja) => (studioLang === 'ja' ? ja : en);
  area.innerHTML = `<div class="layerStudio"><div><div id="proof36" class="labThumb"></div>
 <label><input type="checkbox" id="overlay36" checked> ${t('Show guides', 'ガイドを表示')}</label></div>
 <div class="lab-tools-col"><h3>${t('Layout check', '配置チェック')}</h3>
 <label class="lab-row">${t('Gap', '間隔')} ${makeLabRange('gap36', 0, 15, 4)} <output id="mm36"></output></label>
 <label><input type="checkbox" id="resize36" checked> ${t('Allow smaller ornaments', '装飾の縮小を許可')}</label>
 <label><input type="checkbox" id="art36"> ${t('Allow shrinking and centring the main artwork', '原画の縮小と中央揃えを許可')}</label>
 <label><input type="checkbox" id="guard36" ${ui.autoAvoidOverlap ? 'checked' : ''}> ${t('Auto-avoid overlap (live collision guard)', '重なり自動回避（リアルタイム保護）')}</label>
 <p>${t('Checks rectangular bounds, including clear pixels. Red marks possible overlaps or frame risks. Intentional overlaps can stay.', '透明部分を含む矩形で判定します。赤は重なりや枠への接近です。意図した重なりはそのままにできます。')}</p>
 <div class="labTools"><button id="fix36">${t('Preview fixes', '修正をプレビュー')}</button><button id="reset36">${t('Reset', '元に戻す')}</button><button class="primary" disabled id="apply36">${t('Apply fixes', '修正を適用')}</button></div>
 <strong id="result36" aria-live="polite"></strong><div id="issues36"></div><p id="diff36"></p></div></div>`;
  const el = (id) => area.querySelector('#' + id + '36'),
    view = el('proof'),
    apply = el('apply');
  el('fix').disabled = true;
  el('art').disabled = !!original.artLocked;
  await loadActiveFonts();
  await document.fonts.ready;
  if (!view.isConnected) return;
  let draft;
  function refresh(fix = false) {
    const gap = (+el('gap').value * 100) / getStickerMm();
    el('mm').textContent = (+el('gap').value / 10).toFixed(1) + ' mm';
    const preview = previewBatchLayoutFix(original, view, gap, t, fix, el('art').checked, el('resize').checked);
    draft = preview.draft;
    const { r, before, changes } = preview;
    const improved = r.issues.length < before;
    apply.disabled = !improved;
    el('result').textContent =
      (improved ? before + ' → ' : '') + r.issues.length + t(' possible conflicts', ' 件の要確認箇所');
    el('diff').textContent =
      changes.join(' / ') ||
      (fix && before
        ? t(
            'No improvement found. Try editing Layers or allowing artwork adjustments.',
            '改善できませんでした。レイヤーや原画の設定をご確認ください。'
          )
        : '');
    const list = el('issues');
    list.replaceChildren();
    for (const [i, [a, b]] of r.issues.entries()) {
      const line = document.createElement('div');
      line.textContent = i + 1 + '. ' + a.name + ' × ' + (b?.name || t('Frame', '枠'));
      list.append(line);
    }
    const svg = view.querySelector('svg');
    svg.insertAdjacentHTML(
      'beforeend',
      '<g id="marks36">' +
        r.boxes
          .map(
            (b) =>
              `<rect x="${b.x - b.w}" y="${b.y - b.h}" width="${2 * b.w}" height="${2 * b.h}" fill="${b.hit ? '#ff3050' : 'none'}" fill-opacity=".15" stroke="${b.hit ? '#ff3050' : '#27e4cb'}" stroke-width="${b.hit ? 6 : 3}" stroke-dasharray="${b.hit ? 'none' : '12 6'}"/>`
          )
          .join('') +
        '</g>'
    );
    el('overlay').onchange();
  }
  el('overlay').onchange = () => {
    el('marks').style.display = el('overlay').checked ? '' : 'none';
  };
  el('fix').disabled = false;
  el('fix').onclick = () => refresh(true);
  el('reset').onclick = () => refresh();
  for (const k of ['resize', 'gap', 'art']) el(k).oninput = () => refresh();
  const guardChk = el('guard');
  if (guardChk) {
    guardChk.onchange = () => {
      ui.autoAvoidOverlap = guardChk.checked;
      if (ui.autoAvoidOverlap) applyLiveCollisionGuard(original);
      syncAllControls();
      renderStage();
      scheduleAutosave();
      refresh();
    };
  }
  apply.onclick = () => {
    applyBatchLayoutFix(original, draft);
    labSave(t('Layout updated', '配置を更新しました'));
  };
  refresh();
}
