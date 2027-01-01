'use strict';
// animated foil lighting and glare masks for promo previews
// simulating that exact 2am desk-lamp tilt after a fresh mail day
async function renderLightTableLayers(index, n, withCard = false, model = stickers[index], withBack = false) {
  const s = model,
    foil = s.backdrop === 'holo',
    clear = isClearSurface(s);
  const shape = `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 1000 1000">${getDieCutPathData(s, 0)}</svg>`;
  const cardWidth = Math.round(n * 0.82),
    cardHeight = Math.round((cardWidth * 88) / 63);
  const [base, cut, white, front, back] = await Promise.all([
    renderStickerCanvas(s, n, true),
    svgStringToCanvas(shape, n, n),
    foil || clear ? makeWhiteUnderbaseCanvas(index, n, ui.chokeMm, null, false, true) : null,
    withCard
      ? makeCardSvg('front', 'light28-', {
          plate26: s,
          includeBleed: false,
          showSleeve: false,
          widthAttr: cardWidth,
          heightAttr: cardHeight,
        }).then((xml) => svgStringToCanvas(xml, cardWidth, cardHeight))
      : null,
    withBack && typeof renderStickerBackSVG === 'function'
      ? svgStringToCanvas(
          renderStickerBackSVG(s, 'lightbk28-', {
            includeBleed: false,
            includeGuides: false,
            showPeelSlit: ui.stickerBackSlit !== false,
            widthAttr: n,
            heightAttr: n,
          }),
          n,
          n
        )
      : null,
  ]);
  if (white) {
    const g = white.getContext('2d');
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#fff';
    g.fillRect(0, 0, n, n);
  }
  const unblocked = createCanvas(n),
    u = unblocked.getContext('2d');
  u.drawImage(cut, 0, 0);
  if (white) {
    u.globalCompositeOperation = 'destination-out';
    u.drawImage(white, 0, 0);
  }
  const tex = s.holoTexture || 'diamond';
  const tile = foil && tex !== 'none' ? createHoloMicroTextureTile(tex, n * 0.036) : null;
  return {
    finish: s.holoStyle,
    base,
    cut,
    white,
    unblocked,
    foil,
    clear,
    front,
    back,
    n,
    tile,
    work: createCanvas(n),
    light: createCanvas(n),
    pocket: getCardPocketMetrics(),
  };
}

function renderLitSealFrame(l, phase, { strength = 0.76, gloss = 0.45, white = true, mask = false } = {}) {
  const { n, work, light } = l,
    g = work.getContext('2d'),
    h = light.getContext('2d');
  const a = (phase % 1) * 2 * Math.PI,
    dx = Math.sin(a),
    dy = Math.cos(a);
  g.clearRect(0, 0, n, n);
  if (l.clear && white && l.white) g.drawImage(l.white, 0, 0);
  g.drawImage(l.base, 0, 0);
  if (mask && l.white) {
    g.save();
    g.globalAlpha = 0.72;
    g.drawImage(l.white, 0, 0);
    g.restore();
    h.clearRect(0, 0, n, n);
    h.save();
    h.drawImage(l.white, 0, 0);
    h.globalCompositeOperation = 'source-in';
    h.fillStyle = '#fb2f83';
    h.fillRect(0, 0, n, n);
    h.restore();
    g.save();
    g.globalAlpha = 0.58;
    g.drawImage(light, 0, 0);
    g.restore();
    return work;
  }
  // Rotate the light direction and move its centre on a closed path.
  const reflect = (shape, amount, paint) => {
    if (!amount) return;
    h.clearRect(0, 0, n, n);
    h.save();
    h.scale(n, n);
    paint(h);
    h.restore();
    h.save();
    h.globalCompositeOperation = 'destination-in';
    h.drawImage(shape, 0, 0);
    h.restore();
    g.save();
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = amount;
    g.drawImage(light, 0, 0);
    g.restore();
  };
  if (l.foil)
    reflect(white ? l.unblocked : l.cut, strength, (ctx) => {
      const x = 0.5 + 0.57 * dx,
        y = 0.5 + 0.28 * dy,
        v = 0.21 + 0.11 * dy;
      const ramp = ctx.createLinearGradient(x - 0.39, y - v, x + 0.39, y + v);
      const colors = Object.hasOwn(FOIL_REFLECTION_PROFILES, l.finish)
        ? FOIL_REFLECTION_PROFILES[l.finish]
        : [
            '#000000',
            '#261647',
            '#604dd8',
            '#12adc2',
            '#8dea89',
            '#ffe88e',
            '#ff7077',
            '#aa36af',
            '#281957',
            '#000000',
          ];
      colors.forEach((c, i) => ramp.addColorStop(i / (colors.length - 1), c));
      ctx.fillStyle = ramp;
      ctx.fillRect(0, 0, 1, 1);
      const spot = ctx.createRadialGradient(1 - x, 1 - y, 0, 1 - x, 1 - y, 0.46);
      spot.addColorStop(0, '#faf4cb9c');
      spot.addColorStop(0.48, '#6290fa66');
      spot.addColorStop(1, '#11062800');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, 1, 1);
      if (l.tile) {
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = '#929292';
        ctx.fillRect(0, 0, 1, 1);
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.22;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = ctx.createPattern(l.tile, 'repeat');
        ctx.fillRect(0, 0, n, n);
      }
    });
  reflect(l.cut, gloss, (ctx) => {
    const x = 0.5 + 0.74 * dx,
      y = 0.5 + 0.24 * dy,
      b = 0.12 + 0.07 * dy;
    const grad = ctx.createLinearGradient(x - 0.27, y - b, x + 0.27, y + b);
    for (const [p, t] of [
      [0, 0],
      [0.27, 0.06],
      [0.39, 0.45],
      [0.43, 0.51],
      [0.45, 0.04],
      [0.53, 0.07],
      [0.54, 0.78],
      [0.58, 0.32],
      [0.82, 0.02],
      [1, 0],
    ])
      grad.addColorStop(p, 'rgba(255,253,246,' + t + ')');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1, 1);
  });
  return work;
}

function drawLitProofCanvas(canvas, l, phase, opts = {}) {
  const g = canvas.getContext('2d'),
    W = canvas.width,
    H = canvas.height,
    view = opts.view || 0;
  const seal = renderLitSealFrame(l, phase, opts),
    a = phase * 2 * Math.PI;
  const bg = g.createRadialGradient(W * 0.29, H * 0.18, 0, W * 0.42, H * 0.46, W * 0.79);
  const colours = [
    ['#fffaf0', '#d3c5b0'],
    ['#47444a', '#121115'],
    ['#446061', '#0e2629'],
  ][opts.bg || 0];
  bg.addColorStop(0, colours[0]);
  bg.addColorStop(1, colours[1]);
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  g.imageSmoothingQuality = 'high';
  function show(onCard, cx, width) {
    const height = onCard ? (width * 88) / 63 : width;
    g.save();
    g.translate(cx, H / 2);
    if (opts.tilt) {
      // Orthographic projection of a flat print rotating about two axes.
      const yaw = 0.29 * Math.sin(a),
        pitch = 0.2 * Math.cos(a),
        roll = 0.034 * Math.sin(a);
      g.rotate(roll);
      g.transform(Math.cos(yaw), Math.sin(pitch) * Math.sin(yaw), 0, Math.cos(pitch), 0, 0);
    }
    g.translate(-width / 2, -height / 2);
    if (onCard || !l.clear) {
      g.shadowBlur = width * 0.04;
      g.shadowOffsetX = width * (0.012 - 0.017 * Math.sin(a));
      g.shadowOffsetY = width * 0.026;
      g.shadowColor = '#190f0e66';
    }
    if (onCard) {
      g.drawImage(l.front, 0, 0, width, height);
      g.shadowColor = 'transparent';
      const { sx, sy, size } = l.pocket,
        k = width / 63;
      g.scale(k, k);
      g.translate(sx - 3, sy - 3);
      g.drawImage(seal, 0, 0, size, size);
      g.strokeStyle = '#ffffff69';
      g.lineWidth = 0.21;
      g.strokeRect(-0.7, -0.7, size + 1.4, size + 1.4);
    } else g.drawImage(seal, 0, 0, width, width);
    g.restore();
  }
  if (view === 4) {
    // Blind-pack reveal animation: foil wrapper drops & slides open -> seal pops w/ sunburst rays, stars & light sweep (v40.98)
    const p = ((phase % 1) + 1) % 1;
    const cx = W / 2,
      cy = H / 2;
    const sealSz = Math.min(W, H) * (opts.fill || 0.72);
    const smooth = (t) => t * t * (3 - 2 * t);

    const rayAlpha = p < 0.16 ? 0 : p < 0.34 ? smooth((p - 0.16) / 0.18) * 0.42 : p > 0.9 ? (1 - (p - 0.9) / 0.1) * 0.42 : 0.42;
    if (rayAlpha > 0.01) {
      g.save();
      g.translate(cx, cy);
      g.rotate(p * Math.PI * 0.65);
      const rayR = Math.max(W, H) * 0.75;
      for (let i = 0; i < 16; i++) {
        const a0 = (i / 16) * Math.PI * 2;
        const a1 = a0 + Math.PI / 32;
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, rayR, a0, a1);
        g.closePath();
        g.fillStyle = `rgba(255, 224, 130, ${rayAlpha.toFixed(3)})`;
        g.fill();
      }
      g.restore();
    }

    const trayScale = p < 0.18 ? 0.92 : p < 0.36 ? 0.92 + 0.08 * smooth((p - 0.18) / 0.18) : 1;
    g.save();
    g.translate(cx, cy + sealSz * 0.04);
    g.scale(trayScale, trayScale);
    g.fillStyle = 'rgba(20, 14, 10, 0.28)';
    g.beginPath();
    if (typeof g.roundRect === 'function') {
      g.roundRect(-sealSz * 0.56, -sealSz * 0.56, sealSz * 1.12, sealSz * 1.12, sealSz * 0.05);
    } else {
      g.rect(-sealSz * 0.56, -sealSz * 0.56, sealSz * 1.12, sealSz * 1.12);
    }
    g.fill();
    g.restore();

    let sScale = 0.88;
    if (p >= 0.18 && p < 0.38) {
      const t = (p - 0.18) / 0.2;
      sScale = 0.88 + 0.17 * Math.sin(t * Math.PI * 0.72);
    } else if (p >= 0.38 && p < 0.9) {
      sScale = 1.0;
    } else if (p >= 0.9) {
      sScale = 1.0 - 0.12 * smooth((p - 0.9) / 0.1);
    }
    g.save();
    g.translate(cx, cy);
    if (opts.tilt && p >= 0.32 && p < 0.92) {
      const ta = ((p - 0.32) / 0.6) * Math.PI * 2;
      const yaw = 0.24 * Math.sin(ta),
        pitch = 0.14 * Math.cos(ta);
      g.transform(Math.cos(yaw), Math.sin(pitch) * Math.sin(yaw), 0, Math.cos(pitch), 0, 0);
    }
    g.scale(sScale, sScale);
    g.shadowBlur = sealSz * 0.045;
    g.shadowOffsetY = sealSz * 0.025;
    g.shadowColor = 'rgba(22, 12, 6, 0.45)';
    g.drawImage(seal, -sealSz / 2, -sealSz / 2, sealSz, sealSz);
    if (p >= 0.45 && p <= 0.78) {
      const sw = (p - 0.45) / 0.33;
      g.save();
      g.beginPath();
      g.rect(-sealSz / 2, -sealSz / 2, sealSz, sealSz);
      g.clip();
      g.rotate(-0.48);
      const sx = -sealSz * 1.1 + sw * sealSz * 2.2;
      const wg = g.createLinearGradient(sx - sealSz * 0.16, 0, sx + sealSz * 0.16, 0);
      wg.addColorStop(0, 'rgba(255,255,255,0)');
      wg.addColorStop(0.5, 'rgba(255,255,255,0.68)');
      wg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = wg;
      g.fillRect(sx - sealSz * 0.16, -sealSz, sealSz * 0.32, sealSz * 2);
      g.restore();
    }
    g.restore();

    if (p >= 0.28 && p <= 0.74) {
      const st = (p - 0.28) / 0.46;
      const starColors = ['#2fa6e0', '#f8e71c', '#50e3c2', '#f25371', '#ffffff', '#ff9c25', '#7ed321'];
      const starSpec = [
        [-0.46, -0.42, 0.072, 0.0],
        [0.48, -0.38, 0.082, 0.05],
        [0.52, 0.14, 0.075, 0.09],
        [-0.5, 0.22, 0.064, 0.06],
        [-0.36, 0.48, 0.056, 0.12],
        [0.38, 0.46, 0.062, 0.08],
        [0.02, -0.52, 0.058, 0.03],
      ];
      const drawStar = (x, y, rad, rot, col, alpha) => {
        g.save();
        g.translate(x, y);
        g.rotate(rot);
        g.globalAlpha = alpha;
        g.beginPath();
        for (let k = 0; k < 10; k++) {
          const rr = k % 2 ? rad * 0.44 : rad;
          const ang = (k * Math.PI) / 5 - Math.PI / 2;
          if (k === 0) g.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
          else g.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
        }
        g.closePath();
        g.fillStyle = col;
        g.fill();
        g.lineWidth = Math.max(1.5, rad * 0.12);
        g.strokeStyle = '#181412';
        g.stroke();
        g.restore();
      };
      starSpec.forEach(([ox, oy, szF, delay], idx) => {
        const lt = (st - delay) / (1 - delay);
        if (lt <= 0 || lt >= 1) return;
        const burst = smooth(Math.min(1, lt * 1.4));
        const fade = lt < 0.72 ? 1 : Math.max(0, 1 - (lt - 0.72) / 0.28);
        const rad = sealSz * szF * (0.45 + 0.75 * Math.sin(Math.min(1, lt * 1.2) * Math.PI * 0.5));
        drawStar(
          cx + ox * sealSz * (0.72 + 0.48 * burst),
          cy + oy * sealSz * (0.72 + 0.48 * burst),
          rad,
          lt * 2.4 * (idx % 2 ? 1 : -1),
          starColors[idx % starColors.length],
          fade
        );
      });
    }

    let packOffsetY = null;
    let packRot = 0;
    let packAlpha = 1;
    if (p < 0.16) {
      packOffsetY = 0;
      packRot = Math.sin(p * Math.PI * 14) * 0.032;
    } else if (p < 0.4) {
      const t = smooth((p - 0.16) / 0.24);
      packOffsetY = -H * 1.12 * t;
      packRot = -0.14 * t;
      packAlpha = 1 - t * 0.7;
    } else if (p >= 0.9) {
      const t = smooth((p - 0.9) / 0.1);
      packOffsetY = -H * 1.12 * (1 - t);
      packRot = -0.1 * (1 - t);
      packAlpha = 0.35 + 0.65 * t;
    }
    if (packOffsetY !== null) {
      const pw = sealSz * 1.18,
        ph = sealSz * 1.24;
      g.save();
      g.translate(cx, cy + packOffsetY);
      g.rotate(packRot);
      g.globalAlpha = packAlpha;
      g.shadowBlur = sealSz * 0.06;
      g.shadowOffsetY = sealSz * 0.03;
      g.shadowColor = 'rgba(15, 10, 6, 0.48)';
      const fg = g.createLinearGradient(-pw / 2, -ph / 2, pw / 2, ph / 2);
      fg.addColorStop(0, '#1f1d1b');
      fg.addColorStop(0.28, '#3b3630');
      fg.addColorStop(0.52, '#695c48');
      fg.addColorStop(0.75, '#2b2824');
      fg.addColorStop(1, '#141312');
      g.fillStyle = fg;
      g.fillRect(-pw / 2, -ph / 2, pw, ph);
      g.shadowColor = 'transparent';
      g.fillStyle = '#d4b26a';
      g.fillRect(-pw / 2, -ph / 2, pw, ph * 0.09);
      g.fillRect(-pw / 2, ph / 2 - ph * 0.09, pw, ph * 0.09);
      g.strokeStyle = 'rgba(25,18,10,0.35)';
      g.lineWidth = Math.max(1, pw * 0.006);
      for (let x = -pw / 2 + 6; x < pw / 2; x += pw / 26) {
        g.beginPath();
        g.moveTo(x, -ph / 2);
        g.lineTo(x, -ph / 2 + ph * 0.09);
        g.moveTo(x, ph / 2 - ph * 0.09);
        g.lineTo(x, ph / 2);
        g.stroke();
      }
      g.fillStyle = '#a82c1f';
      g.fillRect(-pw / 2, -ph * 0.16, pw, ph * 0.32);
      g.strokeStyle = '#f5d98a';
      g.lineWidth = Math.max(2, pw * 0.01);
      g.strokeRect(-pw / 2 + pw * 0.04, -ph * 0.14, pw * 0.92, ph * 0.28);
      g.fillStyle = '#fff8e8';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const brandLabel = String((typeof card !== 'undefined' && card?.brandLeft) || 'HAKU PRESS').slice(0, 18);
      g.font = `700 ${Math.round(pw * 0.09)}px Georgia, serif`;
      g.fillText(brandLabel, 0, -ph * 0.025, pw * 0.84);
      g.font = `600 ${Math.round(pw * 0.045)}px monospace`;
      g.fillStyle = '#f7df99';
      g.fillText('PRISM SEAL · 箔押', 0, ph * 0.075, pw * 0.84);
      const sg = g.createLinearGradient(-pw / 2, -ph / 2, pw / 2, ph / 4);
      sg.addColorStop(0, 'rgba(255,255,255,0)');
      sg.addColorStop(0.42, 'rgba(255,255,255,0.28)');
      sg.addColorStop(0.55, 'rgba(255,255,255,0.04)');
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sg;
      g.fillRect(-pw / 2, -ph / 2, pw, ph);
      g.restore();
    }
    return canvas;
  }
  if (view === 3 && l.back) {
    const size = Math.min(W, H) * (opts.fill || 0.78);
    const cosA = Math.cos(a);
    const showBack = cosA < 0;
    const scaleX = Math.max(0.03, Math.abs(cosA));
    const tiltY = opts.tilt ? 0.08 * Math.sin(a) : 0;
    g.save();
    g.translate(W / 2, H / 2);
    g.transform(scaleX, tiltY * Math.sign(cosA || 1), 0, 1, 0, 0);
    g.shadowBlur = size * 0.045;
    g.shadowOffsetX = size * 0.015 * Math.sin(a);
    g.shadowOffsetY = size * 0.028;
    g.shadowColor = '#190f0e66';
    g.drawImage(showBack ? l.back : seal, -size / 2, -size / 2, size, size);
    g.restore();
  } else if (view === 2) {
    show(false, W * 0.272, Math.min(W * 0.46, H * 0.82));
    show(true, W * 0.763, Math.min(W * 0.41, H * 0.615));
  } else show(view === 1, W / 2, Math.min(W, H) * (opts.fill || (view === 1 ? 0.61 : 0.83)));
  return canvas;
}
function exportLitCanvasPng(c) {
  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(Error('PNG export failed'))), 'image/png')
  );
}

async function renderLightTablePanel(area, s) {
  const idx = ui.activeIdx,
    hasFoil = s.backdrop === 'holo',
    clear = isClearSurface(s);
  const pic = makeLabBlock(
    area,
    'Light table',
    `<p>${escXml(s.titleText)} · ${getStickerMm()} mm · ${hasFoil ? 'Foil' : clear ? 'Clear' : escXml(s.backdrop || 'Paper')}</p>
 <label>View ${makeLabSelect('view28', ['Seal', 'Sleeve', 'Side by side', 'Front ↔ Back flip', 'Pack reveal'])}</label>
 <label>Studio background ${makeLabSelect('bg28', ['Ivory', 'Graphite', 'Deep teal'])}</label>
 <label class="lab-row">Light position ${makeLabRange('phase28', 0, 360, 28)}</label>
 <label class="lab-row" ${hasFoil ? '' : 'hidden'}>Foil ${makeLabRange('strength28', 0, 100, 76)}</label>
 <label class="lab-row">Gloss ${makeLabRange('gloss28', 0, 100, 45)}</label>
 <label><input type="checkbox" id="tilt28" checked> Tilt with the light</label>
 <label ${hasFoil || clear ? '' : 'hidden'}><input type="checkbox" id="white28" checked> ${studioLang === 'ja' ? '白版のシミュレーション（縮小幅 ' + ui.chokeMm + ' mm）' : 'Simulate spot white · ' + ui.chokeMm + ' mm choke'}</label>
 <label ${hasFoil || clear ? '' : 'hidden'}><input type="checkbox" id="mask28"> Inspect spot white in pink</label>
 <div class="labTools"><button id="play28" disabled>Play</button><button id="still28" disabled>PNG</button><button class="primary" id="loop28" disabled>Loop GIF</button><button id="video28" disabled>WebM</button></div>
 <p>Drag across the preview to move the light. Both views use the same seal. The card shows through clear areas. Controls affect these previews and downloads only.</p>`
  );
  const by = (id) => area.querySelector('#' + id + '28');
  const status = labEl('message20');
  status.textContent = 'Preparing artwork…';
  by('view').selectedIndex = 2;
  pic.classList.add('renderReleasePaper', 'light28');
  const c = createCanvas(1000, 640);
  c.style.touchAction = 'none';
  c.style.cursor = 'ew-resize';
  c.setAttribute('aria-label', 'Move light across the product');
  pic.replaceChildren(c);
  const l = await renderLightTableLayers(idx, 900, true, stickers[idx], true);
  if (!pic.isConnected) return;
  const opts = () => ({
    view: by('view').selectedIndex,
    bg: by('bg').selectedIndex,
    strength: +by('strength').value / 100,
    gloss: +by('gloss').value / 100,
    tilt: by('tilt').checked,
    white: by('white').checked,
    mask: by('mask').checked,
  });
  const video = by('video');
  video.hidden = !isVp8WebmSupported();
  const play = by('play'),
    still = by('still'),
    loop = by('loop'),
    slider = by('phase');
  let phase = +slider.value / 360,
    playing = false,
    busy = false,
    time = 0;
  const alive = () => pic.isConnected && pic.closest('dialog')?.open;
  function draw() {
    const settings = opts();
    const h = settings.view === 2 ? 640 : 1000;
    if (c.height !== h) c.height = h;
    drawLitProofCanvas(c, l, phase, settings);
    if (!busy) {
      status.textContent = settings.mask
        ? 'Pink is an inspection overlay. Turn it off to export.'
        : 'PNG · ' + (settings.view === 2 ? '2500 × 1600' : '2000 × 2000') + '   /   GIF · 3 seconds';
      video.disabled = still.disabled = loop.disabled = settings.mask;
      play.disabled = settings.mask;
    }
  }
  function pause() {
    playing = false;
    play.textContent = 'Play';
  }
  function tick(now) {
    if (!playing || !alive()) return;
    if (now - time >= 40) {
      phase = (phase + (now - time) / 3000) % 1;
      time = now;
      slider.value = Math.round(phase * 360);
      draw();
    }
    requestAnimationFrame(tick);
  }
  play.onclick = () => {
    if (playing) {
      pause();
      return;
    }
    time = performance.now();
    playing = true;
    play.textContent = 'Pause';
    requestAnimationFrame(tick);
  };
  area.querySelectorAll('input,select').forEach(
    (n) =>
      (n.oninput = () => {
        if (n === slider) {
          pause();
          phase = +slider.value / 360;
        }
        if (by('mask').checked) pause();
        draw();
      })
  );
  function slide(e) {
    if (busy || !c.hasPointerCapture(e.pointerId)) return;
    pause();
    const box = c.getBoundingClientRect();
    phase = clampNumber((e.clientX - box.left) / box.width, 0, 1);
    slider.value = Math.round(phase * 360);
    draw();
  }
  c.onpointerdown = (e) => {
    if (!busy) {
      c.setPointerCapture(e.pointerId);
      slide(e);
    }
  };
  c.onpointermove = slide;
  async function save(gif) {
    pause();
    busy = true;
    const cfg = opts(),
      pair = cfg.view === 2;
    const controls = area.querySelectorAll('input,select,button');
    controls.forEach((n) => (n.disabled = true));
    const key = pressName(s, idx) + '_' + (['seal', 'sleeve', 'pair', 'flip', 'reveal'][cfg.view] || 'seal');
    try {
      if (gif === 'webm') {
        status.textContent = 'Rendering video…';
        const blob = await recordShimmerLoop(
          pair ? createCanvas(1200, 768) : createCanvas(960),
          l,
          phase,
          cfg,
          alive,
          (i) => (status.textContent = 'Rendering video · ' + i + ' / 72')
        );
        if (alive()) downloadBlob(blob, key + '.webm');
      } else if (!gif) {
        status.textContent = 'Rendering PNG…';
        const hi = await renderLightTableLayers(idx, 2000, cfg.view === 1 || cfg.view === 2, stickers[idx], cfg.view === 3);
        if (!alive()) return;
        const out = pair ? createCanvas(2500, 1600) : createCanvas(2000);
        const blob = await exportLitCanvasPng(drawLitProofCanvas(out, hi, phase, cfg));
        if (alive()) downloadBlob(blob, key + '.png');
      } else {
        const out = pair ? createCanvas(650, 416) : createCanvas(480),
          frames = [];
        const g = out.getContext('2d', { willReadFrequently: true });
        for (let j = 0; j < 30; j++) {
          if (!alive()) return;
          drawLitProofCanvas(out, l, (phase + j / 30) % 1, cfg);
          frames.push(g.getImageData(0, 0, out.width, out.height).data);
          if (j % 3 === 2) {
            status.textContent = 'Rendering frame ' + (j + 1) + ' / 30';
            await new Promise((r) => setTimeout(r, 0));
          }
        }
        if (alive()) downloadBlob(buildGif89aFromRgbaFrames(frames, out.width, out.height, 10), key + '.gif');
      }
    } catch (e) {
      if (alive()) toast(e.message);
    } finally {
      busy = false;
      if (alive()) {
        controls.forEach((n) => (n.disabled = false));
        draw();
      }
    }
  }
  video.onclick = () => save('webm');
  still.onclick = () => save(false);
  loop.onclick = () => save(true);
  draw();
}

function getPreferredVideoMime() {
  if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return '';
  return (
    ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((t) =>
      MediaRecorder.isTypeSupported(t)
    ) || ''
  );
}
async function captureCanvasVideo(canvas, l, phase, cfg, alive) {
  const type = getPreferredVideoMime();
  if (!type) throw Error('WebM recording is unavailable in this browser. Choose GIF instead.');
  const stream = canvas.captureStream(30),
    chunks = [];
  let recorder;
  try {
    recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6500000 });
    const done = new Promise((resolve, reject) => {
      recorder.ondataavailable = (e) => {
        if (e.data?.size) chunks.push(e.data);
      };
      recorder.onerror = (e) => reject(e.error || Error('Recording failed'));
      recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
      recorder.start();
      const start = performance.now();
      function frame() {
        if (recorder.state !== 'recording') return;
        const elapsed = performance.now() - start;
        if (elapsed >= 3000 || !alive()) {
          recorder.stop();
          return;
        }
        try {
          drawLitProofCanvas(canvas, l, phase + elapsed / 3000, cfg);
        } catch (e) {
          reject(e);
          return;
        }
        requestAnimationFrame(frame);
      }
      frame();
    });
    const file = await done;
    if (!file.size) throw Error('No video frames captured. Keep this tab visible while recording.');
    return file;
  } finally {
    if (recorder?.state === 'recording') recorder.stop();
    stream.getTracks().forEach((t) => t.stop());
  }
}

// WebP's lossy VP8 frame is also a complete WebM keyframe. Timestamping
// independent frames here removes real-time capture jitter on slow devices.
function isVp8WebmSupported() {
  return createCanvas(1).toDataURL('image/webp').startsWith('data:image/webp')
    ? 'webp'
    : getPreferredVideoMime();
}
async function encodeVp8CanvasFrame(canvas) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.92));
  if (!blob || blob.type !== 'image/webp') return null;
  const data = new Uint8Array(await blob.arrayBuffer()),
    v = new DataView(data.buffer);
  for (let p = 12; p + 8 <= data.length;) {
    const n = v.getUint32(p + 4, true);
    if (v.getUint32(p) === 0x56503820 && p + 8 + n <= data.length) return data.subarray(p + 8, p + 8 + n);
    p += 8 + n + (n % 2);
  }
  return null;
}
function muxWebmFrames(frames, w, h) {
  const text = (t) => new TextEncoder().encode(t);
  const u = (n) => {
    const a = [n & 255];
    while ((n = Math.floor(n / 256)) > 0) a.unshift(n & 255);
    return Uint8Array.from(a);
  };
  function tag(id, ...parts) {
    const body = new Blob(parts),
      size = body.size;
    let n = 1;
    while (size >= 2 ** (7 * n) - 1) n++;
    return new Blob([u(id), u(2 ** (7 * n) + size), body]);
  }
  const num = (id, n) => tag(id, u(n));
  const header = tag(
    0x1a45dfa3,
    num(0x4286, 1),
    num(0x42f7, 1),
    num(0x42f2, 4),
    num(0x42f3, 8),
    tag(0x4282, text('webm')),
    num(0x4287, 2),
    num(0x4285, 2)
  );
  const duration = new ArrayBuffer(8);
  new DataView(duration).setFloat64(0, 3000);
  const app = text('Haku Press');
  const info = tag(
    0x1549a966,
    num(0x2ad7b1, 1000000),
    tag(0x4489, duration),
    tag(0x4d80, app),
    tag(0x5741, app)
  );
  const tracks = tag(
    0x1654ae6b,
    tag(
      0xae,
      num(0xd7, 1),
      num(0x73c5, 1),
      num(0x83, 1),
      num(0x9c, 0),
      num(0x23e383, Math.round(3e9 / frames.length)),
      tag(0x86, text('V_VP8')),
      tag(0xe0, num(0xb0, w), num(0xba, h))
    )
  );
  const blocks = frames.map((data, i) => {
    const t = Math.round((3000 * i) / frames.length);
    return tag(0xa3, Uint8Array.of(0x81, t >> 8, t & 255, 0x80), data);
  });
  const cluster = tag(0x1f43b675, num(0xe7, 0), ...blocks);
  return new Blob([header, tag(0x18538067, info, tracks, cluster)], { type: 'video/webm' });
}
async function recordShimmerLoop(canvas, l, phase, cfg, alive = () => true, progress = () => {}) {
  if (isVp8WebmSupported() !== 'webp') return captureCanvasVideo(canvas, l, phase, cfg, alive);
  const frames = [];
  for (let i = 0; i < 72; i++) {
    if (!alive()) return null;
    progress(i + 1);
    drawLitProofCanvas(canvas, l, (phase + i / 72) % 1, cfg);
    const frame = await encodeVp8CanvasFrame(canvas);
    if (!frame) return captureCanvasVideo(canvas, l, phase, cfg, alive);
    frames.push(frame);
  }
  return muxWebmFrames(frames, canvas.width, canvas.height);
}
