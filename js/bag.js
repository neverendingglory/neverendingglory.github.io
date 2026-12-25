'use strict';
// shared geometry for header guides, flip preview, and bagged product renders
// nothing says authentic sofubi like a crisp header card and two staples that could survive a kaiju attack
function getStaplePositions(n) {
  return Number(n) === 0 ? [] : Number(n) === 1 ? [0.5] : Number(n) === 3 ? [0.18, 0.5, 0.82] : [0.22, 0.78];
}
function computeBagLayout(model, dims, photo) {
  const w = dims.bag || dims.w,
    h = dims.h / 2,
    length = model.length;
  const cw = model.insert === 1 ? getStickerMm() : 63,
    ch = model.insert === 1 ? cw : 88;
  const hasCard = model.insert !== 2;
  const room = length - 10 - (hasCard ? ch : 0);
  const factor = photo
    ? (Math.min((w - 8) / photo.width, Math.max(0, room - 4) / photo.height) * model.scale) / 100
    : 0;
  const pw = photo ? factor * photo.width : 0,
    ph = photo ? factor * photo.height : 0;
  const warning =
    hasCard && cw > w - 4
      ? 'Allow at least 2 mm on each side of the insert. Choose a wider header or a smaller insert.'
      : hasCard && room < 0
        ? 'Increase the bag length to fit the insert.'
        : !hasCard && !photo
          ? 'Choose a figure photo for this arrangement.'
          : photo && room <= 8
            ? 'Increase the bag length to leave room for the figure.'
            : '';
  return {
    w,
    h,
    length,
    cw,
    ch,
    hasCard,
    pw,
    ph,
    warning,
    cardY: h + length - 5 - ch / 2,
    photoY: h + 5 + (room - 4) / 2,
  };
}

// Millimetres throughout the product drawing. Shadows use device pixels.
function renderBagCanvas(m, art, view, px) {
  const out = createCanvas(px),
    g = out.getContext('2d');
  const {
    w,
    h,
    length: L,
    cw,
    ch,
    pw,
    ph,
    photoY,
    cardY,
    hasCard,
  } = computeBagLayout(m, art.dims, art.photo);
  const width = Math.max(w,art.dims.w);
  const pair = view === 0,
    S = Math.min((px * 0.84) / (pair ? width * 2.17 : width), (px * 0.86) / (L + h)),
    cut = m.surface === 3;
  const light = m.light / 100;
  if (!cut) {
    const bg = g.createLinearGradient(0, 0, px * 0.7, px);
    const tones = [
      ['#fffdf7', '#e9e1d3', '#c4baad'],
      ['#444349', '#272628', '#161519'],
      ['#f5f6f8', '#e5eced', '#afbec7'],
    ][m.surface];
    tones.forEach((v, i) => bg.addColorStop(i / 2, v));
    g.fillStyle = bg;
    g.fillRect(0, 0, px, px);
  }
  const shadow = (depth, a) => {
    g.shadowColor = 'rgba(20,13,18,' + a + ')';
    g.shadowBlur = S * depth * 1.5;
    g.shadowOffsetX = S * depth * 0.44;
    g.shadowOffsetY = S * depth;
  };
  function layer(img, cx, cy, width, height, depth, blur = false) {
    g.save();
    shadow(depth, 0.39);
    if (blur) g.filter = 'blur(' + 0.26 * S + 'px)';
    g.drawImage(img, cx - width / 2, cy - height / 2, width, height);
    g.restore();
  }
  function line(x, y, X, Y, colour, weight) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.strokeStyle = colour;
    g.lineWidth = weight;
    g.stroke();
  }
  function film() {
    g.save();
    g.translate(0, h);
    g.beginPath();
    g.rect(0, 0, w, L);
    g.clip();
    g.fillStyle = ['#deedfa0a', '#f2f5fc40', '#3b809843'][m.finish];
    g.fillRect(0, 0, w, L);
    const sheen = g.createLinearGradient(-w * 0.06, L * 0.28, w * 1.06, L * 0.42);
    for (const [p, a] of [
      [0, 0.36],
      [0.06, 0.06],
      [0.086, 0.6],
      [0.104, 0.12],
      [0.18, 0.03],
      [0.35, 0.04],
      [0.42, 0.13],
      [0.46, 0.03],
      [0.69, 0],
      [0.76, 0.23],
      [0.824, 0.04],
      [0.9, 0.33],
      [1, 0.01],
    ])
      sheen.addColorStop(p, 'rgba(255,255,255,' + a * light + ')');
    g.fillStyle = sheen;
    g.fillRect(0, 0, w, L);
    for (const mirror of [false, true]) {
      g.save();
      if (mirror) {
        g.translate(w, 0);
        g.scale(-1, 1);
      }
      const seam = g.createLinearGradient(0, 0, 2.2, 0);
      ['#29303b74', '#ffffffda', '#49505b48', '#ffffffab', '#ffffff00'].forEach((c, i) =>
        seam.addColorStop(i / 4, c)
      );
      g.fillStyle = seam;
      g.fillRect(0, 0, 2.2, L);
      for (let i = 0; i < 18; i++) {
        const a = (i * 31.37 + (mirror ? 11 : 1)) % L,
          b = a + 12 * Math.sin(i * 83 + 1),
          x = 2 + Math.abs(Math.cos(i * 101)) * Math.min(12, w * 0.13);
        const fold = g.createLinearGradient(0.7, a - 2, 0.7, a + 3);
        fold.addColorStop(0, '#16121e00');
        fold.addColorStop(0.32, '#16121e24');
        fold.addColorStop(0.45, 'rgba(255,255,255,' + light * 0.66 + ')');
        fold.addColorStop(1, '#ffffff00');
        g.beginPath();
        g.moveTo(0.7, a - 2);
        g.quadraticCurveTo(x * 0.5, a, x, b);
        g.quadraticCurveTo(x * 0.28, a, 0.7, a + 3);
        g.fillStyle = fold;
        g.fill();
      }
      g.restore();
    }
    // Subtle top-gusset compression shadow & diagonal cellophane crinkle facets (v40.56)
    const topPinch = g.createLinearGradient(0, 0, 0, Math.min(18, L * 0.14));
    topPinch.addColorStop(0, 'rgba(20, 22, 30, 0.22)');
    topPinch.addColorStop(0.45, 'rgba(255, 255, 255, ' + (0.14 * light).toFixed(3) + ')');
    topPinch.addColorStop(1, 'rgba(20, 22, 30, 0)');
    g.fillStyle = topPinch;
    g.fillRect(0, 0, w, Math.min(18, L * 0.14));
    if (light > 0.05) {
      g.save();
      for (const [x1, y1, x2, y2, a] of [
        [w * 0.12, L * 0.14, w * 0.44, L * 0.36, 0.22],
        [w * 0.86, L * 0.24, w * 0.52, L * 0.54, 0.18],
        [w * 0.18, L * 0.62, w * 0.62, L * 0.82, 0.16],
      ]) {
        const cr = g.createLinearGradient(x1, y1, x2, y2);
        cr.addColorStop(0, 'rgba(255,255,255,0)');
        cr.addColorStop(0.46, 'rgba(22,24,34,' + (0.11 * light).toFixed(3) + ')');
        cr.addColorStop(0.52, 'rgba(255,255,255,' + (a * light).toFixed(3) + ')');
        cr.addColorStop(1, 'rgba(255,255,255,0)');
        g.strokeStyle = cr;
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(x1, y1);
        g.quadraticCurveTo((x1 + x2) / 2 + 4, (y1 + y2) / 2 - 5, x2, y2);
        g.stroke();
      }
      g.restore();
    }
    for (let i = 0; i < 6; i++)
      line(0, L - 0.3 - i * 0.49, w, L - 0.3 - i * 0.49, i % 2 ? '#ffffffc9' : '#35394859', 0.24);
    for (let x = 0.4; x < w; x += 0.8) line(x, L - 0.4, x + 0.2, L - 2.5, '#ffffff6a', 0.19);
    g.restore();
  }
  function pack(back, cx) {
    g.save();
    g.translate(cx, px / 2);
    g.scale(S, S);
    g.translate(-w / 2, -(h + L) / 2);
    g.save();
    if (!cut) shadow(3, 0.48);
    g.fillStyle = cut ? '#f8f9fb14' : '#f4f2ec6b';
    g.fillRect(0, h, w, L);
    g.restore();
    const sidePhoto = back && art.photoBack ? art.photoBack : art.photo;
    if (sidePhoto) {
      g.save();
      if (back && !art.photoBack) {
        g.translate(w, 0);
        g.scale(-1, 1);
      }
      layer(sidePhoto, w / 2, photoY, pw, ph, 1.7, m.finish === 1);
      g.restore();
    }
    if (hasCard) {
      if (m.insert === 0)
        layer(
          back ? art.back : (m.white && art.frontWhite) || art.front,
          w / 2,
          cardY,
          cw,
          ch,
          0.85,
          m.finish === 1
        );
      else if (!back)
        layer((m.white && art.sealWhite) || art.seal, w / 2, cardY, cw, ch, 0.8, m.finish === 1);
      else {
        g.save();
        shadow(0.8, 0.38);
        g.fillStyle = '#f5f1e4';
        g.fillRect((w - cw) / 2, cardY - ch / 2, cw, ch);
        g.restore();
      }
    }
    film();
    layer(back ? art.headerB : art.headerF, w / 2, h / 2, art.dims.w, h, 1.25);
    const geo=geometry42(art.dims.hard || card,art.dims,m.staples);
    for (const f of geo.positions) {
      const x = w/2 + (back?-1:1)*(f-art.dims.w/2),
        y = h - geo.edge;
      g.save();
      g.lineCap = 'round';
      shadow(0.23, 0.75);
      for (const [a, b] of back
        ? [
            [-3, -0.62],
            [0.62, 3],
          ]
        : [[-3, 3]]) {
        const xA = x + (a * geo.crown) / 6;
        const xB = x + (b * geo.crown) / 6;
        // Staple puncture indentation + metallic chrome 3-pass shading (v40.56)
        g.fillStyle = 'rgba(18, 20, 26, 0.55)';
        g.beginPath();
        g.arc(xA, y + 0.06, 0.34, 0, Math.PI * 2);
        g.arc(xB, y + 0.06, 0.34, 0, Math.PI * 2);
        g.fill();
        line(xA, y + 0.14, xB, y + 0.14, 'rgba(15, 18, 24, 0.42)', 0.62);
        line(xA, y, xB, y, '#4a5360', 0.58);
        line(xA, y - 0.1, xB, y - 0.1, '#ffffff', 0.24);
      }
      g.restore();
    }
    g.restore();
  }
  if (pair) {
    pack(false, px / 2 - width * S * 0.585);
    pack(true, px / 2 + width * S * 0.585);
  } else pack(view === 2, px / 2);
  return out;
}

function bagDimensions42(backing=card){
  const prior=card;
  try{
    card=backing;
    const dims={...getHeaderCardDims(),bag:geometry42().bag};
    return Object.defineProperty(dims,'hard',{value:backing});
  }finally{card=prior}
}
async function renderBagStudioPanel(area, s) {
  const dims = bagDimensions42(),
    idx = ui.activeIdx,
    prev = card.bag25 || {};
  const finishes = ['clear', 'frosted', 'tinted'];
  const pic = makeLabBlock(
    area,
    'Bag Studio',
    `<p>${dims.bag} mm bag width · ${dims.w} × ${dims.h / 2} mm folded header</p>
 <label>View ${makeLabSelect('view25', ['Front and back', 'Front', 'Back'])}</label>
 <label>Insert ${makeLabSelect('insert25', ['Card with seal', 'Loose seal', 'Figure only'])}</label>
 <label id="under25">Clear stock ${makeLabSelect('white25', ['No white ink', 'Spot white mask'])}</label>
 <label>Finish ${makeLabSelect('finish25', ['Clear cello', 'Frosted matte', 'Tinted vinyl'])}</label>
 <label>Staples ${makeLabSelect('staples25', ['1 · Centre', '2 · Sides', '3 · Wide','0 · None'])}</label>
 <label>Background ${makeLabSelect('surface25', ['Warm paper', 'Charcoal', 'Cool grey', 'Transparent'])}</label>
 <label>Visible bag length <output id="mm25"></output> ${makeLabRange('length25', 80, 300, 110)}</label>
 <label>Reflections ${makeLabRange('light25', 0, 100, 64)}</label>
 <label>Front toy photo <input id="photo25" type="file" accept="image/png,image/webp,image/jpeg"></label>
 <label>Back toy photo (optional) <input id="photoBack25" type="file" accept="image/png,image/webp,image/jpeg"></label>
 <label>Photo size ${makeLabRange('scale25', 20, 100, 94)}</label>
 <div class="labTools"><button id="btnRemoveBagPhoto">Remove front photo</button><button id="btnRemoveBagPhotoBack" disabled>Remove back photo</button></div>
 <p id="info25" role="status">Rendering the artwork…</p>
 <div class="labTools"><button id="btnBagFlip3d" type="button" aria-pressed="false">3D Flip</button><button id="png25" class="primary" disabled>PNG · 2400 px</button>
 <button id="zip25" disabled>All views ZIP</button><button id="save25" disabled>Save setup</button></div>
 <p>Save setup keeps your front and optional back toy photos in the project and updates the header finish and staple count. Without a back photo, the back mirrors the front figure. Bag sizing is a flat visual estimate.</p>`
  );
  const el = (id) => area.querySelector('#' + id + '25');
  const controls = ['view', 'insert', 'white', 'finish', 'staples', 'surface', 'length', 'light', 'scale'];
  for (const k of controls) {
    const node = el(k);
    if (node.tagName === 'SELECT')
      node.selectedIndex = clampNumber(Math.round(prev[k] || 0), 0, node.options.length - 1);
    else if (prev[k] != null) node.value = prev[k];
  }
  pic.parentNode.classList.add('bag-studio');
  const editHeader=makeLabButton(headerName42(),()=>{labEl('labClose').click();openHeader42()});
  area.querySelector('.lab-tools-col')?.prepend(editHeader);
  const preview = document.createElement('div');
  preview.className = 'photo-proof-thumb';
  const picker = document.createElement('select');
  picker.id = 'plate27';
  picker.setAttribute('aria-label', 'Preview and export plate');
  stickers.forEach((st, i) =>
    picker.add(
      new Option(
        String(i + 1).padStart(2, '0') + ' · ' + (st.titleText || 'Untitled') + ' · No. ' + st.badgeNum,
        i
      )
    )
  );
  picker.value = String(idx);
  pic.replaceWith(preview);
  const label = document.createElement('label');
  label.textContent = 'Preview and export plate';
  label.append(picker);
  preview.append(label, pic);
  let clear = isClearSurface(s);
  el('under').hidden = !clear;
  if (prev.white == null) el('white').selectedIndex = 1;
  el('staples').selectedIndex = ((card.hcStapleCount??2)+3)%4;
  el('finish').selectedIndex = Math.max(0, finishes.indexOf(card.hcBagFinish));
  let source = getArtAsset(card.bagPhoto25),
    sourceBack = getArtAsset(card.bagPhotoBack25),
    revision = 0,
    ready = false,
    loading = false,
    busy = false,
    flip3dMode = false,
    flip3dBack = false;
  const model = () =>
    Object.fromEntries(
      controls.map((k) => {
        const node = el(k);
        return [k, node.tagName === 'SELECT' ? (k==='staples'?(node.selectedIndex+1)%4:node.selectedIndex) : +node.value];
      })
    );
  let shared = null,
    sharedBack = null,
    individual = null;
  const original = { dims };
  let art = original,
    shown = idx;
  const flipBtn = area.querySelector('#btnBagFlip3d');
  const remBackBtn = area.querySelector('#btnRemoveBagPhotoBack');
  function draw() {
    if (!pic.isConnected) return;
    art.photo = individual || shared;
    art.photoBack = sharedBack || null;
    const m = model(),
      plan = computeBagLayout(m, art.dims, art.photo);
    el('under').hidden = !clear || m.insert === 2;
    el('mm').textContent = m.length + ' mm';
    el('scale').disabled = !art.photo && !art.photoBack;
    picker.disabled = !ready || busy || loading;
    area.querySelector('#btnRemoveBagPhoto').disabled = !shared || busy || loading;
    if (remBackBtn) remBackBtn.disabled = !sharedBack || busy || loading;
    el('photo').disabled = !ready || busy;
    if (el('photoBack')) el('photoBack').disabled = !ready || busy;
    if (plan.warning && flip3dMode) {
      flip3dMode = false;
      flip3dBack = false;
    }
    if (flipBtn) {
      flipBtn.disabled = !ready || busy || loading || !!plan.warning;
      flipBtn.setAttribute('aria-pressed', String(flip3dMode));
    }
    for (const id of ['png', 'zip', 'save']) el(id).disabled = !ready || busy || loading || !!plan.warning;
    if (!ready || busy || loading) return;
    el('info').textContent =
      plan.warning ||
      [
        m.insert === 0
          ? '63 × 88 mm card · ' + getStickerMm() + ' mm seal'
          : m.insert === 1
            ? getStickerMm() + ' mm seal'
            : '',
        art.photo
          ? (individual ? 'Plate photo · ' : 'Shared photo · ') +
            Math.round(plan.pw) +
            ' × ' +
            Math.round(plan.ph) +
            ' mm photo'
          : '',
        m.insert === 0 && getCardPocketMetrics().warning ? getCardPocketMetrics().message : '',
      ]
        .filter(Boolean)
        .join(' · ');
    el('info').classList.toggle('surface-warn', !!plan.warning);
    if (plan.warning) {
      pic.replaceChildren();
      return;
    }
    if (flip3dMode) {
      const scene = document.createElement('div');
      scene.className = 'bag-flip-scene';
      const card3d = document.createElement('div');
      card3d.className = 'bag-flip-card' + (flip3dBack ? ' is-flipped' : '');
      const frontCanvas = renderBagCanvas(m, art, 1, 900);
      const backCanvas = renderBagCanvas(m, art, 2, 900);
      const ratio = frontCanvas.width && frontCanvas.height ? frontCanvas.width / frontCanvas.height : 1;
      card3d.style.aspectRatio = String(Math.max(0.55, Math.min(1.85, ratio)));
      const fFace = document.createElement('div');
      fFace.className = 'bag-flip-face bag-flip-front';
      fFace.append(frontCanvas);
      const bFace = document.createElement('div');
      bFace.className = 'bag-flip-face bag-flip-back';
      bFace.append(backCanvas);
      card3d.append(fFace, bFace);
      const toggleFlip = () => {
        flip3dBack = !flip3dBack;
        card3d.classList.toggle('is-flipped', flip3dBack);
        flipNowBtn.textContent = flip3dBack ? '↻ Show Front' : '↻ Flip to Back';
      };
      card3d.onclick = toggleFlip;
      const flipNowBtn = document.createElement('button');
      flipNowBtn.type = 'button';
      flipNowBtn.id = 'btnFlipBagNow';
      flipNowBtn.className = 'bag-flip-now-btn';
      flipNowBtn.textContent = flip3dBack ? '↻ Show Front' : '↻ Flip to Back';
      flipNowBtn.onclick = toggleFlip;
      scene.append(card3d, flipNowBtn);
      pic.replaceChildren(scene);
    } else {
      pic.replaceChildren(renderBagCanvas(m, art, m.view, 1100));
    }
  }
  for (const k of controls) el(k).oninput = draw;
  el('photo').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const token = ++revision;
    loading = true;
    draw();
    try {
      const data = await readLayerImageFile(file),
        photo = await loadImageElement(data);
      if (pic.isConnected && token === revision) {
        source = data;
        shared = photo;
        if (+el('length').value <= 110) el('length').value = 180;
        labEl('message20').textContent = '';
      }
    } catch (e) {
      if (pic.isConnected) showLabError(e);
    } finally {
      if (token === revision) {
        loading = false;
        draw();
      }
    }
  };
  if (el('photoBack')) {
    el('photoBack').onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const token = ++revision;
      loading = true;
      draw();
      try {
        const data = await readLayerImageFile(file),
          photo = await loadImageElement(data);
        if (pic.isConnected && token === revision) {
          sourceBack = data;
          sharedBack = photo;
          if (+el('length').value <= 110) el('length').value = 180;
          labEl('message20').textContent = '';
        }
      } catch (e) {
        if (pic.isConnected) showLabError(e);
      } finally {
        if (token === revision) {
          loading = false;
          draw();
        }
      }
    };
  }
  area.querySelector('#btnRemoveBagPhoto').onclick = () => {
    revision++;
    loading = false;
    shared = null;
    source = null;
    el('photo').value = '';
    draw();
  };
  if (remBackBtn) {
    remBackBtn.onclick = () => {
      revision++;
      loading = false;
      sharedBack = null;
      sourceBack = null;
      if (el('photoBack')) el('photoBack').value = '';
      draw();
    };
  }
  if (flipBtn) {
    flipBtn.onclick = () => {
      flip3dMode = !flip3dMode;
      if (!flip3dMode) flip3dBack = false;
      draw();
    };
  }
  el('save').onclick = () => {
    const m = model();
    Object.assign(card, {
      bag25: m,
      bagPhoto25: source ? registerArtAsset(source) : null,
      bagPhotoBack25: sourceBack ? registerArtAsset(sourceBack) : null,
      hcBagFinish: finishes[m.finish],
      hcStapleCount: m.staples,
    });
    labSave('Bag setup saved');
  };
  async function exportViews(all) {
    if (all) await ensureLib('JSZip', 'vendor/jszip.min.js');
    const m = model(),
      name = pressName(stickers[shown], shown) + '_bag_',
      zip = all ? new JSZip() : null;
    busy = true;
    draw();
    for (const node of area.querySelectorAll('input,select,#btnRemoveBagPhoto')) node.disabled = true;
    try {
      for (const i of all ? [0, 1, 2] : [m.view]) {
        if (!pic.isConnected) return;
        const filename = name + ['pair', 'front', 'back'][i] + '.png';
        const blob = await new Promise((resolve) =>
          renderBagCanvas(m, art, i, 2400).toBlob(resolve, 'image/png')
        );
        if (!blob) throw Error('PNG export failed');
        if (zip) zip.file(filename, blob);
        else downloadBlob(blob, filename);
      }
      if (zip) downloadBlob(await zip.generateAsync({ type: 'blob' }), name + 'views.zip');
    } catch (e) {
      showLabError(e);
    } finally {
      if (pic.isConnected) {
        busy = false;
        for (const node of area.querySelectorAll('input,select')) node.disabled = false;
        draw();
      }
    }
  }
  el('png').onclick = () => exportViews(false);
  el('zip').onclick = () => exportViews(true);
  draw();
  const token = revision;
  const own = getArtAsset(s.photo27);
  const [assets, photo, photoBack, platePhoto] = await Promise.all([
    renderBagArtAssets(idx, dims),
    source ? loadImageElement(source).catch(() => null) : null,
    sourceBack ? loadImageElement(sourceBack).catch(() => null) : null,
    own ? loadImageElement(own) : null,
  ]);
  if (!pic.isConnected) return;
  Object.assign(art, assets);
  if (revision === token) {
    shared = photo;
    sharedBack = photoBack;
  }
  individual = platePhoto;
  if (!prev.length && stickers.some((t) => t.photo27)) el('length').value = 180;
  ready = true;
  picker.onchange = async () => {
    const i = Number(picker.value),
      plate = stickers[i];
    if (i === shown || !plate) return;
    loading = true;
    draw();
    el('info').textContent = 'Preparing ' + plate.titleText + '…';
    try {
      const data = getArtAsset(plate.photo27);
      const [next, figure] = await Promise.all([
        i === idx ? original : renderBagArtAssets(i, bagDimensions42(plate.cardOverride||sharedCard)),
        data ? loadImageElement(data) : null,
      ]);
      if (!pic.isConnected) return;
      art = next;
      shown = i;
      individual = figure;
      clear = isClearSurface(plate);
      labEl('message20').textContent = '';
    } catch (e) {
      picker.value = String(shown);
      if (pic.isConnected) showLabError(e);
    } finally {
      loading = false;
      draw();
    }
  };
  mountSeriesBagExporter(
    area,
    model,
    original,
    idx,
    () => busy || loading,
    (v) => {
      busy = v;
      draw();
    },
    () => shared,
    (next, added, changeActive) => {
      if (changeActive) individual = next;
      if (added && +el('length').value <= 110) el('length').value = 180;
      draw();
    },
    () => shown
  );
  draw();
}

function renderBagArtAssets(idx, dims) {
  const prior=card;
  try{
    card=dims.hard||card;
    return renderBagPlate42(idx,dims);
  }finally{card=prior}
}
async function renderBagPlate42(idx, dims) {
  const backing=dims.hard||card;
  const s = stickers[idx],
    clear = isClearSurface(s),
    art = { dims };
  const hh = Math.round((1500 * dims.h) / dims.w / 2);
  async function header(side) {
    const img = await svgStringToCanvas(
      await makeHeaderCardSvg('bagH' + side + '-', {
        plate26: s,
        viewMode: 'folded-' + side,
        includeGuides: false,
        widthAttr: 1500,
        heightAttr: hh,
      }),
      1500,
      hh
    );
    if (backing.hcHoleType && backing.hcHoleType !== 'none') {
      const ctx = img.getContext('2d');
      ctx.save();
      ctx.scale(1500 / dims.w, hh / (dims.h / 2));
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fill(new Path2D(geometry42(backing,dims).punch));
      ctx.restore();
    }
    return img;
  }
  async function insert(side, whitePreview25) {
    return svgStringToCanvas(
      await makeCardSvg(side, 'bagC' + side + '-', {
        plate26: s,
        includeBleed: false,
        whitePreview25,
        showSleeve: side === 'front',
        includeGuides: false,
        widthAttr: 1008,
        heightAttr: 1408,
      }),
      1008,
      1408
    );
  }
  const [headerF, headerB, front, back, seal] = await Promise.all([
    header('front'),
    header('back'),
    insert('front'),
    insert('back'),
    renderStickerCanvas(s, 1100, true),
  ]);

  Object.assign(art, { headerF, headerB, front, back, seal });
  if (clear) {
    const white = await makeWhiteUnderbaseCanvas(idx, 1100, ui.chokeMm, null, false, true);
    const ctx = white.getContext('2d');
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 1100, 1100);
    art.frontWhite = await insert('front', white.toDataURL());
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(seal, 0, 0);
    art.sealWhite = white;
  }
  return art;
}

function renderBagContactSheet(pageNo, total, model, dims, count) {
  const c = createCanvas(1680, 2376),
    g = c.getContext('2d');
  const paper = '#faf6eb',
    ink = '#241e18',
    red = '#90281d',
    rule = '#bbab8d';
  const type = (text, x, y, font, color = ink, max = 1460, align = 'left') => {
    g.font = font;
    g.fillStyle = color;
    g.textAlign = align;
    g.fillText(text, x, y, max);
  };
  const bar = (y) => {
    g.fillStyle = rule;
    g.fillRect(80, y, 1520, 2);
  };
  g.fillStyle = paper;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = red;
  g.fillRect(80, 76, 94, 94);
  type('箔', 127, 148, 'bold 66px "Yuji Boku",serif', paper, 85, 'center');
  type('HAKU PRESS    /    PACKAGING PROOFS', 201, 99, 'bold 23px monospace', red);
  type(card.brandLeft || 'Sofubi series', 198, 165, 'bold 62px Georgia,serif', ink, 1060);
  type(
    String(pageNo).padStart(2, '0') + '   /   ' + String(total).padStart(2, '0'),
    1600,
    155,
    '32px monospace',
    ink,
    260,
    'right'
  );
  bar(207);
  bar(2245);
  type(
    dims.w +
      ' × ' +
      model.length +
      ' mm  /  ' +
      ['CLEAR', 'FROSTED', 'TINTED'][model.finish] +
      '  /  ' +
      ['CARD + SEAL', 'LOOSE SEAL', 'FIGURE'][model.insert],
    80,
    2306,
    'bold 25px monospace'
  );
  type('VISUAL PROOF  ·  NOT TO SCALE', 1600, 2306, '23px monospace', red, 600, 'right');
  return {
    c,
    add(img, row, k, seal) {
      const num = String(row.plate).padStart(2, '0');
      if (count <= 3) {
        const pitch = 1980 / count,
          side = Math.min(1070, pitch - 46),
          y = 242 + k * pitch + (pitch - side) / 2;
        const x = 80 + side + 56,
          available = 1600 - x;
        g.drawImage(img, 80, y, side, side);
        const detail = model.insert !== 2;
        const top = y + (detail ? 20 : side * 0.33);
        type(
          'PLATE ' + num + '    /    NO. ' + row.badge,
          x,
          top + 24,
          'bold 24px monospace',
          red,
          available
        );
        type(row.title, x, top + 94, 'bold 56px Georgia,serif', ink, available);
        type(row.caption, x, top + 140, '26px monospace', '#604e38', available);
        if (detail) {
          const d = Math.min(side - 216, available);
          g.drawImage(seal, x, top + 174, d, d);
        }
        if (k + 1 < count) bar(242 + (k + 1) * pitch);
        return;
      }
      const pitch = count === 4 ? 985 : 665,
        d = count === 4 ? 740 : 542;
      const x = 80 + (k % 2) * 780,
        y = 252 + Math.floor(k / 2) * pitch + (count === 4 ? 45 : 0);
      g.drawImage(img, x + (740 - d) / 2, y, d, d);
      g.fillStyle = red;
      g.fillRect(x, y + d + 16, 77, 48);
      type(num, x + 38, y + d + 50, 'bold 27px monospace', paper, 68, 'center');
      type(row.title, x + 94, y + d + 52, 'bold 35px Georgia,serif', ink, 480);
      type('No. ' + row.badge, x + 740, y + d + 52, 'bold 24px monospace', red, 150, 'right');
      type(row.caption, x + 94, y + d + 86, '22px monospace', '#604e38', 638);
    },
  };
}
function mountSeriesBagExporter(
  area,
  getModel,
  activeArt,
  activeIdx,
  isBusy,
  setBusy,
  getShared,
  updatePhoto,
  getShown
) {
  const kit = document.createElement('details');
  kit.id = 'seriesBagSection';
  kit.innerHTML = `<summary>Series export · ${stickers.length} plates</summary>
 <p>Plate photos override the shared photo. Assignments are saved with the project. Use × to return to the shared photo.</p>
 <div class="labTools"><button id="all26">All</button><button id="none26">None</button><span id="count26"></span></div>
 <div class="labTools"><label class="photo-import-btn">Match photos by filename<input id="bulk27" type="file" multiple accept="image/png,image/jpeg,image/webp"></label></div>
 <div id="photo-review-box" hidden></div>
 <div id="seriesBagRows"></div>
 <div class="labTools"><label>PNG views ${makeLabSelect('views26', ['Front and back together', 'Front only', 'Back only', 'All three views'])}</label>
 <label>Pixels ${makeLabSelect('px26', ['1200', '2400'])}</label></div>
 <div class="labTools"><button id="sheet26">A4 contact sheet</button><button class="primary" id="zip26">Series ZIP</button>
 <button id="stop26" hidden>Cancel</button></div>
 <progress id="meter26" value="0" hidden></progress><p id="report26" role="status"></p>
 <p>The ZIP includes the selected views, a paired proof sheet and a JSON list of files. The proof sheet shows up to six packages per page. Choose smaller batches for large series.</p>`;
  area.querySelector('.lab-tools-col').append(kit);
  const by = (id) => kit.querySelector('#' + id + '26');
  const rows = stickers.map((s, i) => {
    const line = document.createElement('div');
    line.innerHTML = `<label><input type="checkbox" checked><span>${escXml(s.titleText || 'Untitled')}<small>Plate ${i + 1} · No. ${escXml(String(s.badgeNum || ''))}</small></span></label>
   <label class="photo-pick-btn"><img alt=""><span></span><input type="file" accept="image/png,image/jpeg,image/webp" aria-label="Photo for plate ${i + 1}"></label><button title="Use shared photo" aria-label="Clear photo for plate ${i + 1}">×</button>`;
    const [check, file] = line.querySelectorAll('input');
    line.dataset.photoRow = i;
    check.onchange = sync;
    kit.querySelector('#seriesBagRows').append(line);
    return { check, file, i, s, line };
  });
  function sync() {
    const n = rows.filter((r) => r.check.checked).length;
    by('count').textContent = n + ' selected';
    by('sheet').disabled = by('zip').disabled = !n;
  }
  for (const id of ['all', 'none'])
    by(id).onclick = () => {
      rows.forEach((r) => (r.check.checked = id === 'all'));
      sync();
    };
  sync();
  wireSeriesPhotoMatcher(kit, rows, getShown, isBusy, setBusy, updatePhoto);
  kit.ontoggle = () => {
    if (kit.open) kit.scrollIntoView({ block: 'nearest' });
  };
  let cancel = false;
  by('stop').onclick = () => {
    cancel = true;
    by('report').textContent = 'Stopping after the current render…';
  };
  by('sheet').onclick = () => run(false);
  by('zip').onclick = () => run(true);
  async function run(withZip) {
    const report = by('report'),
      meter = by('meter'),
      stop = by('stop');
    if (isBusy()) {
      report.textContent = 'Wait for the current image or download to finish.';
      return;
    }
    const selected = rows.filter((r) => r.check.checked),
      m = getModel(),
      dim = activeArt.dims;
    if (!selected.length) return;
    const px = Number(by('px').value),
      mode = by('views').selectedIndex;
    const views = mode === 3 ? [0, 1, 2] : [mode],
      labels = ['pair', 'front', 'back'];
    const restore = Array.from(area.querySelectorAll('button,input,select')).filter(
      (n) => !n.disabled && n !== stop
    );
    cancel = false;
    setBusy(true);
    restore.forEach((n) => (n.disabled = true));
    stop.hidden = false;
    meter.max = selected.length;
    meter.value = 0;
    meter.hidden = false;
    const stopped = () => cancel || !kit.isConnected || !kit.closest('dialog')?.open;
    const blob = (c, kind = 'image/png') =>
      new Promise((resolve, reject) =>
        c.toBlob((b) => (b ? resolve(b) : reject(Error('Image encoding failed'))), kind, 0.95)
      );
    try {
      await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
      if (withZip) await ensureLib('JSZip', 'vendor/jszip.min.js');
      const doc = await PDFLib.PDFDocument.create(),
        zip = withZip ? new JSZip() : null,
        manifest = [];
      let sheet;
      for (const [j, { s, i }] of selected.entries()) {
        if (stopped()) return;
        report.textContent = 'Rendering ' + (j + 1) + ' / ' + selected.length + ' · ' + s.titleText;
        const saved = getArtAsset(s.photo27);
        if (s.photo27 && !saved) throw Error('Missing photo for plate ' + (i + 1) + '. Replace or clear it.');
        const photo = saved ? await loadImageElement(saved) : getShared();
        const plateDims=bagDimensions42(s.cardOverride||sharedCard);
        const plan = computeBagLayout(m, plateDims, photo);
        if (plan.warning) throw Error('Plate ' + (i + 1) + ' · ' + plan.warning);
        const stock = isClearSurface(s)
          ? 'Clear'
          : s.backdrop === 'holo'
            ? 'Foil · ' +
              (labOptions('sHoloStyle').find((o) => o.value === (s.holoStyle || 'prism'))?.name ||
                s.holoStyle)
            : s.backdrop.charAt(0).toUpperCase() + s.backdrop.slice(1);
        const row = {
          header: plateDims,
          plate: i + 1,
          title: String(s.titleText || 'Untitled'),
          badge: String(s.badgeNum || ''),
          stock,
          caption:
            m.insert === 2
              ? 'Figure only'
              : getStickerMm() + ' mm  /  ' + stock + (m.white && isClearSurface(s) ? '  /  Spot white' : ''),
          photo: saved ? 'individual' : photo ? 'shared' : 'none',
          files: [],
        };
        const asset = i === activeIdx ? { ...activeArt } : await renderBagArtAssets(i, plateDims);
        asset.photo = photo;
        if (stopped()) return;
        if (j % 6 === 0)
          sheet = renderBagContactSheet(
            Math.floor(j / 6) + 1,
            Math.ceil(selected.length / 6),
            m,
            dim,
            Math.min(6, selected.length - j)
          );
        sheet.add(renderBagCanvas(m, asset, 0, 1100), row, j % 6, (m.white && asset.sealWhite) || asset.seal);
        if (zip)
          for (const view of views) {
            if (stopped()) return;
            const filename = pressName(s, i) + '/' + labels[view] + '.png';
            const c = renderBagCanvas(m, asset, view, px);
            zip.file(filename, await blob(c));
            row.files.push(filename);
            c.width = c.height = 1;
          }
        manifest.push(row);
        if (j % 6 === 5 || j === selected.length - 1) {
          const page = doc.addPage([(210 * 72) / 25.4, (297 * 72) / 25.4]);
          const jpeg = await doc.embedJpg(await (await blob(sheet.c, 'image/jpeg')).arrayBuffer());
          page.drawImage(jpeg, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() });
          sheet = null;
        }
        meter.value = j + 1;
        await new Promise((r) => setTimeout(r, 0));
      }
      if (stopped()) return;
      report.textContent = 'Preparing download…';
      const pdf = await doc.save();
      if (zip) {
        zip.file('Contact_sheet.pdf', pdf);
        zip.file(
          'Series.json',
          JSON.stringify(
            {
              resolution: px,
              sealMm: getStickerMm(),
              pocketMm: getCardPocketMetrics().width,
              header: dim,
              bag: m,
              plates: manifest,
            },
            null,
            2
          )
        );
      }
      const data = zip
        ? await zip.generateAsync({ type: 'blob' })
        : new Blob([pdf], { type: 'application/pdf' });
      if (stopped()) return;
      downloadBlob(data, zip ? 'Haku_Bag_Series.zip' : 'Haku_Contact_Sheet.pdf');
      report.textContent = 'Exported ' + manifest.length + ' plates · ' + doc.getPageCount() + ' proof pages';
    } catch (e) {
      report.textContent = e.message;
    } finally {
      if (kit.isConnected) {
        if (cancel) report.textContent = 'Cancelled. No files downloaded.';
        stop.hidden = meter.hidden = true;
        restore.forEach((n) => (n.disabled = false));
        setBusy(false);
        sync();
      }
    }
  }
}
