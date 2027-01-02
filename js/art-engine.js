'use strict';

// head art cleanup: edge flood-fill, stray island wiper, and defringe
// way faster than lassoing around vinyl horns in photoshop at 1am
function parseHexRgb(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
  if (!m) return { r: 255, g: 255, b: 255 };
  return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) };
}

function sampleCornerBackgroundColor(d, w, h) {
  const rs = [],
    gs = [],
    bs = [];
  const patch = Math.min(6, Math.max(1, Math.floor(Math.min(w, h) / 20)));
  const corners = [
    [0, 0],
    [Math.max(0, w - patch), 0],
    [0, Math.max(0, h - patch)],
    [Math.max(0, w - patch), Math.max(0, h - patch)],
  ];
  for (const [cx, cy] of corners) {
    for (let dy = 0; dy < patch; dy++) {
      for (let dx = 0; dx < patch; dx++) {
        const p = ((cy + dy) * w + (cx + dx)) * 4;
        if (d[p + 3] > 200) {
          rs.push(d[p]);
          gs.push(d[p + 1]);
          bs.push(d[p + 2]);
        }
      }
    }
  }
  if (!rs.length) return null;
  const median = (arr) => {
    arr.sort((a, b) => a - b);
    return arr[arr.length >> 1];
  };
  return { r: median(rs), g: median(gs), b: median(bs) };
}

// Map shading to print colours without flattening highlights, ink lines or alpha.
const creatureInks = {
  aizome: ['Aizome blue','藍染',['#101529','#212663','#106c9f','#43c8df','#b4f3ed','#fffaf1']],
  kusa: ['Kusa green','草色',['#121623','#174637','#629728','#bfdc42','#e4f4a7','#fffcef']],
  shu: ['Vermilion','朱色',['#1a1023','#611638','#c62a32','#fa5334','#ffaf65','#fff6df']],
  kohaku: ['Kohaku amber','琥珀',['#21142c','#542536','#a24a20','#f09d38','#ffe097','#fff9ed']]
};
function creatureInkRamp(colours) {
  const stops = colours.map(parseHexRgb);
  const ramp = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const pos = i * (stops.length - 1) / 255;
    const low = Math.min(Math.floor(pos),stops.length - 2);
    for (const [j,k] of ['r','g','b'].entries())
      ramp[i*3+j] = stops[low][k] + (pos-low)*(stops[low+1][k]-stops[low][k]);
  }
  return ramp;
}

// capped at 2048px so 3000px sticker exports stay crisp without melting integrated graphics
// A pending raster upload returns the full-size canvas without registering assets.
function processHeadArt(sticker, previewOnly = false, uploadSource = null) {
  return new Promise((resolve) => {
    const src = uploadSource || getStickerSourceArtUrl(sticker);
    if (
      isPressSvg(src) &&
      sticker.artBgMode === 'none' &&
      !sticker.artOutlineW &&
      !sticker.artHue &&
      !sticker.artTemp &&
      sticker.artVibrance === 100 &&
      sticker.artContrast === 100 &&
      sticker.artVinylFilter === 'none' &&
      !sticker.artAutoTrim &&
      !sticker.artDefringe &&
      !sticker.artRemoveIslands
    ) {
      if (!previewOnly) sticker.artCleanAssetId = registerArtAsset(src);
      return resolve(src);
    }
    if (!src) {
      sticker.artCleanAssetId = null;
      return resolve(null);
    }
    const img = new Image();
    img.onload = () => {
      try {
        const MAX_DIM = previewOnly ? 192 : 2048;
        const scale = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));

        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);

        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const n = w * h;

        // 1. Universal Outer-Edge BFS Flood-Fill (Auto-Corners, Black, White, or Custom Color) + Defringe
        const bgMode = sticker.artBgMode || 'none';
        if (bgMode !== 'none') {
          let targetBg = null;
          if (bgMode === 'black') targetBg = { r: 0, g: 0, b: 0 };
          else if (bgMode === 'white') targetBg = { r: 255, g: 255, b: 255 };
          else if (bgMode === 'custom') targetBg = parseHexRgb(sticker.artBgColor || '#ffffff');
          else if (bgMode === 'auto') targetBg = sampleCornerBackgroundColor(d, w, h);

          if (targetBg) {
            const { r: tr, g: tg, b: tb } = targetBg;
            const tol = sticker.artBgTol ?? 42;
            const maxChanTol = tol * 1.25;
            const rmsSqMax = tol * tol * 3;
            const visited = new Uint8Array(n);
            const removed = new Uint8Array(n);
            const queue = new Int32Array(n);
            let qHead = 0,
              qTail = 0;

            const isBgPixel = (idx) => {
              const p = idx * 4;
              if (d[p + 3] < 15) return true;
              const dr = d[p] - tr;
              const dg = d[p + 1] - tg;
              const db = d[p + 2] - tb;
              const maxDiff = Math.max(Math.abs(dr), Math.abs(dg), Math.abs(db));
              if (maxDiff > maxChanTol) return false;
              return dr * dr + dg * dg + db * db <= rmsSqMax;
            };

            const pushSeed = (idx) => {
              if (!visited[idx] && isBgPixel(idx)) {
                visited[idx] = 1;
                queue[qTail++] = idx;
              }
            };

            for (let x = 0; x < w; x++) {
              pushSeed(x);
              pushSeed((h - 1) * w + x);
            }
            for (let y = 0; y < h; y++) {
              pushSeed(y * w);
              pushSeed(y * w + (w - 1));
            }

            while (qHead < qTail) {
              const idx = queue[qHead++];
              removed[idx] = 1;
              d[idx * 4 + 3] = 0;
              const x = idx % w;
              const y = (idx - x) / w;
              if (x > 0) pushSeed(idx - 1);
              if (x < w - 1) pushSeed(idx + 1);
              if (y > 0) pushSeed(idx - w);
              if (y < h - 1) pushSeed(idx + w);
            }

            // Edge defringing & halo feathering on pixels bordering the removed background
            if (sticker.artDefringe !== false) {
              const boundary = new Uint8Array(n);
              const bList = [];
              for (let y = 1; y < h - 1; y++) {
                const row = y * w;
                for (let x = 1; x < w - 1; x++) {
                  const idx = row + x;
                  if (removed[idx] || d[idx * 4 + 3] === 0) continue;
                  if (removed[idx - 1] || removed[idx + 1] || removed[idx - w] || removed[idx + w]) {
                    boundary[idx] = 1;
                    bList.push(idx);
                  }
                }
              }

              const featherHi = tol * 1.7;
              const featherLo = tol * 0.65;
              const featherSpan = Math.max(1, featherHi - featherLo);
              for (let i = 0; i < bList.length; i++) {
                const idx = bList[i];
                const p = idx * 4;
                const dr = d[p] - tr;
                const dg = d[p + 1] - tg;
                const db = d[p + 2] - tb;
                const rms = Math.sqrt((dr * dr + dg * dg + db * db) / 3);
                if (rms < featherHi) {
                  const frac = Math.max(0.18, Math.min(1, (rms - featherLo) / featherSpan));
                  d[p + 3] = Math.round(d[p + 3] * frac);

                  // Decontaminate edge halo RGB toward adjacent opaque interior neighbors
                  const x = idx % w;
                  const y = (idx - x) / w;
                  let sr = 0,
                    sg = 0,
                    sb = 0,
                    cnt = 0;
                  for (let dy = -1; dy <= 1; dy++) {
                    const ny = y + dy;
                    if (ny < 0 || ny >= h) continue;
                    const nrow = ny * w;
                    for (let dx = -1; dx <= 1; dx++) {
                      const nx = x + dx;
                      if (nx < 0 || nx >= w || (dx === 0 && dy === 0)) continue;
                      const nIdx = nrow + nx;
                      if (!removed[nIdx] && !boundary[nIdx] && d[nIdx * 4 + 3] > 200) {
                        const np = nIdx * 4;
                        sr += d[np];
                        sg += d[np + 1];
                        sb += d[np + 2];
                        cnt++;
                      }
                    }
                  }
                  if (cnt > 0) {
                    const blend = 0.65 * (1 - frac * 0.5);
                    d[p] = Math.round(d[p] * (1 - blend) + (sr / cnt) * blend);
                    d[p + 1] = Math.round(d[p + 1] * (1 - blend) + (sg / cnt) * blend);
                    d[p + 2] = Math.round(d[p + 2] * (1 - blend) + (sb / cnt) * blend);
                  }
                }
              }
            }
          }
        }

        // 2. Connected-Components Stray Island Removal (wipes detached specks & Blue Head far-right floating hair bit)
        if (sticker.artRemoveIslands) {
          const labels = new Int32Array(n);
          const counts = [0];
          const q = new Int32Array(n);
          let curLabel = 0;
          let maxCount = 0;

          for (let i = 0; i < n; i++) {
            if (labels[i] !== 0 || d[i * 4 + 3] <= 20) continue;
            curLabel++;
            let qh = 0,
              qt = 0;
            labels[i] = curLabel;
            q[qt++] = i;
            while (qh < qt) {
              const idx = q[qh++];
              const x = idx % w;
              const y = (idx - x) / w;
              if (x > 0 && labels[idx - 1] === 0 && d[(idx - 1) * 4 + 3] > 20) {
                labels[idx - 1] = curLabel;
                q[qt++] = idx - 1;
              }
              if (x < w - 1 && labels[idx + 1] === 0 && d[(idx + 1) * 4 + 3] > 20) {
                labels[idx + 1] = curLabel;
                q[qt++] = idx + 1;
              }
              if (y > 0 && labels[idx - w] === 0 && d[(idx - w) * 4 + 3] > 20) {
                labels[idx - w] = curLabel;
                q[qt++] = idx - w;
              }
              if (y < h - 1 && labels[idx + w] === 0 && d[(idx + w) * 4 + 3] > 20) {
                labels[idx + w] = curLabel;
                q[qt++] = idx + w;
              }
            }
            counts[curLabel] = qt;
            if (qt > maxCount) maxCount = qt;
          }

          const minKeep = Math.max(80, Math.floor(maxCount * 0.035));
          for (let i = 0; i < n; i++) {
            const lbl = labels[i];
            if (lbl > 0 && counts[lbl] < minKeep) d[i * 4 + 3] = 0;
          }
        }

        if (uploadSource) {
          let offset = 3;
          while (offset < d.length && d[offset] <= 8) offset += 4;
          if (offset >= d.length) return resolve(null);
        }
        ctx.putImageData(imgData, 0, 0);

        // 3. Auto-Trim transparent bounds
        let minX = 0,
          minY = 0,
          maxX = w - 1,
          maxY = h - 1;
        if (sticker.artAutoTrim) {
          minX = w;
          minY = h;
          maxX = 0;
          maxY = 0;
          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              if (d[(y * w + x) * 4 + 3] > 18) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }
          if (minX > maxX || minY > maxY) {
            minX = 0;
            minY = 0;
            maxX = w - 1;
            maxY = h - 1;
          }
        }

        const cropW = maxX - minX + 1;
        const cropH = maxY - minY + 1;
        const outW = Math.max(0, Number(sticker.artOutlineW) || 0);
        const smoothOut = sticker.artOutlineSmooth !== false;
        const blurExtra = smoothOut && outW >= 3 ? Math.ceil(outW * 0.3) + 2 : 0;
        const pad = Math.ceil(outW) + blurExtra + 6;
        const outColHex = sticker.artOutlineCol || '#ffffff';
        const outRgb = parseHexRgb(outColHex);

        const outC = document.createElement('canvas');
        outC.width = cropW + pad * 2;
        outC.height = cropH + pad * 2;
        const octx = outC.getContext('2d');

        // 4. Optional Smooth Auto Die-Cut Sticker Outline (multi-ring dilation + alpha-rounded pass)
        if (outW > 0) {
          const silC = document.createElement('canvas');
          silC.width = cropW;
          silC.height = cropH;
          const sctx = silC.getContext('2d');
          sctx.drawImage(c, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
          sctx.globalCompositeOperation = 'source-in';
          sctx.fillStyle = outColHex;
          sctx.fillRect(0, 0, cropW, cropH);

          const maskC = document.createElement('canvas');
          maskC.width = outC.width;
          maskC.height = outC.height;
          const mctx = maskC.getContext('2d', { willReadFrequently: true });

          const steps = smoothOut
            ? Math.max(24, Math.min(56, Math.ceil(outW * 2.5)))
            : Math.max(16, Math.min(32, Math.ceil(outW * 1.5)));
          const rings = smoothOut && outW > 6 ? [outW, outW * 0.55] : [outW];
          for (const rad of rings) {
            for (let i = 0; i < steps; i++) {
              const ang = (Math.PI * 2 * i) / steps;
              mctx.drawImage(silC, pad + Math.cos(ang) * rad, pad + Math.sin(ang) * rad);
            }
          }
          mctx.drawImage(silC, pad, pad);

          if (smoothOut && outW >= 3) {
            const blurC = document.createElement('canvas');
            blurC.width = maskC.width;
            blurC.height = maskC.height;
            const bctx = blurC.getContext('2d', { willReadFrequently: true });
            const blurPx = Math.max(1, outW * 0.22);
            bctx.filter = `blur(${blurPx.toFixed(1)}px)`;
            bctx.drawImage(maskC, 0, 0);
            bctx.filter = 'none';
            const bImg = bctx.getImageData(0, 0, blurC.width, blurC.height);
            const bd = bImg.data;
            for (let p = 0; p < bd.length; p += 4) {
              const a = bd[p + 3];
              if (a <= 72) {
                bd[p + 3] = 0;
              } else if (a < 118) {
                bd[p] = outRgb.r;
                bd[p + 1] = outRgb.g;
                bd[p + 2] = outRgb.b;
                bd[p + 3] = Math.round(((a - 72) / 46) * 255);
              } else {
                bd[p] = outRgb.r;
                bd[p + 1] = outRgb.g;
                bd[p + 2] = outRgb.b;
                bd[p + 3] = 255;
              }
            }
            bctx.putImageData(bImg, 0, 0);
            octx.drawImage(blurC, 0, 0);
          } else {
            octx.drawImage(maskC, 0, 0);
          }
        }

        // 5. Per-head Color Grading (Hue / Saturation / Contrast / Temp) + Vinyl Material Filter
        // Applied to an isolated cropped canvas so the die-cut outline stays crisp and untinted
        const vib = sticker.artVibrance ?? 100;
        const con = sticker.artContrast ?? 100;
        const hue = Number(sticker.artHue) || 0;
        const temp = Number(sticker.artTemp) || 0;
        const vinyl = sticker.artVinylFilter || 'none';

        const gradeC = document.createElement('canvas');
        gradeC.width = cropW;
        gradeC.height = cropH;
        const gctx = gradeC.getContext('2d', { willReadFrequently: true });
        if (vib !== 100 || con !== 100 || hue !== 0) {
          gctx.filter = `hue-rotate(${hue}deg) saturate(${vib}%) contrast(${con}%)`;
        }
        gctx.drawImage(c, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
        gctx.filter = 'none';

        if (temp !== 0 || vinyl !== 'none') {
          const gImg = gctx.getImageData(0, 0, cropW, cropH);
          const gd = gImg.data;
          const custom = sticker.artCustomInks;
          const ramp = vinyl === 'custom' && Array.isArray(custom) && custom.length === 6 && custom.every(c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c))
            ? creatureInkRamp(custom) : Object.hasOwn(creatureInks,vinyl) ? creatureInkRamp(creatureInks[vinyl][2]) : null;
          const original20 = ['etching', 'manga', 'riso', 'catalogue', 'woodprint'].includes(vinyl)
            ? gd.slice()
            : null;
          const tNorm = Math.max(-1, Math.min(1, temp / 100));
          const cell = Math.max(5, Math.round(Math.max(cropW, cropH) / 140));
          const invCell = 1 / cell;
          const cos45 = 0.70710678;
          const sin45 = 0.70710678;

          for (let y = 0; y < cropH; y++) {
            const rowBase = y * cropW * 4;
            for (let x = 0; x < cropW; x++) {
              const p = rowBase + x * 4;
              const a = gd[p + 3];
              if (a <= 4) continue;
              let r = gd[p];
              let g = gd[p + 1];
              let b = gd[p + 2];

              if (tNorm !== 0) {
                if (tNorm > 0) {
                  r += tNorm * 38;
                  g += tNorm * 10;
                  b -= tNorm * 34;
                } else {
                  r += tNorm * 28;
                  g -= tNorm * 6;
                  b -= tNorm * 38;
                }
                r = r < 0 ? 0 : r > 255 ? 255 : r;
                g = g < 0 ? 0 : g > 255 ? 255 : g;
                b = b < 0 ? 0 : b > 255 ? 255 : b;
              }

              if (ramp) {
                // Keep bright yellow details such as eyes and teeth distinct from the body.
                const detail = Math.max(0, Math.min(1, (Math.min(r,g)-b-55)/75, (g-95)/60));
                const idx = 3 * Math.round(0.299*r + 0.587*g + 0.114*b);
                r = ramp[idx] + detail * (r-ramp[idx]);
                g = ramp[idx+1] + detail * (g-ramp[idx+1]);
                b = ramp[idx+2] + detail * (b-ramp[idx+2]);
              } else if (original20) {
                const grey = (i) => 0.3 * original20[i] + 0.59 * original20[i + 1] + 0.11 * original20[i + 2];
                const l = grey(p),
                  edge = Math.abs(l - grey(x ? p - 4 : p)) + Math.abs(l - grey(y ? p - cropW * 4 : p));
                const grain = ((((x * 73856093) ^ (y * 19349663)) >>> 0) % 47) - 23;
                const step = Math.max(4, Math.round(cropW / 105));
                if (vinyl === 'manga')
                  [r, g, b] =
                    l < 94 || edge > 44 ? [12, 10, 20] : l < 168 ? [178, 176, 183] : [255, 253, 246];
                if (vinyl === 'etching')
                  [r, g, b] =
                    edge > 43 ||
                    ((x + y) % step) / step < 1 - l / 255 ||
                    (l < 106 && (x + cropH - y) % step < step * 0.34)
                      ? [48, 36, 26]
                      : [244, 226, 195];
                if (vinyl === 'riso') {
                  const m = (255 - l + grain) / 255,
                    t = (255 - grey(x >= step ? p - 4 * step : p) - grain) / 255;
                  [r, g, b] = [255 - 206 * m, 240 - 138 * t - 76 * m, 214 - 134 * t + 10 * m];
                }
                if (vinyl === 'catalogue')
                  [r, g, b] = [l * 0.79 + 53 + grain, l * 0.72 + 43 + grain, l * 0.63 + 31 + grain];
                if (vinyl === 'woodprint')
                  [r, g, b] =
                    edge > 35 || l < 72
                      ? [32, 40, 50]
                      : l + grain < 142
                        ? [42, 108, 130]
                        : l < 190
                          ? [201, 80, 46]
                          : [240, 214, 170];
              } else if (vinyl === 'stamp' || vinyl === 'stencil') {
                if (0.299 * r + 0.587 * g + 0.114 * b > 150) gd[p + 3] = 0;
                [r, g, b] = vinyl === 'stamp' ? [171, 36, 23] : [16, 15, 18];
              } else if (vinyl === 'screen') {
                const light = 0.299 * r + 0.587 * g + 0.114 * b;
                [r, g, b] = light < 88 ? [28, 23, 43] : light < 176 ? [209, 57, 37] : [255, 225, 155];
              } else if (vinyl === 'negative') {
                [r, g, b] = [255 - r, 255 - g, 255 - b];
              } else if (vinyl === 'gid') {
                // Glow-in-the-Dark (Chikou) phosphor ramp: deep moss -> bright glowing lime-mint
                const lum = Math.pow((0.299 * r + 0.587 * g + 0.114 * b) / 255, 0.85);
                if (lum < 0.5) {
                  const k = lum * 2;
                  r = 26 + (146 - 26) * k;
                  g = 56 + (232 - 56) * k;
                  b = 36 + (134 - 36) * k;
                } else {
                  const k = (lum - 0.5) * 2;
                  r = 146 + (228 - 146) * k;
                  g = 232 + (255 - 232) * k;
                  b = 134 + (212 - 134) * k;
                }
              } else if (vinyl === 'clear') {
                // Clear Translucent Vinyl: crisp ink edges + frosty midtone transparency over foil
                const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
                r = Math.min(255, r * 0.9 + 20);
                g = Math.min(255, g * 0.96 + 24);
                b = Math.min(255, b * 1.04 + 28);
                let alphaMult = 0.62;
                if (lum < 0.22) alphaMult = 0.9;
                else if (lum > 0.84) alphaMult = 0.95;
                gd[p + 3] = Math.round(a * alphaMult);
              } else if (vinyl === 'blank') {
                // Unpainted Blank / Ivory soft vinyl clay test pull
                let lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
                lum = Math.max(0, Math.min(1, (lum - 0.5) * 1.08 + 0.54));
                if (lum < 0.5) {
                  const k = lum * 2;
                  r = 78 + (218 - 78) * k;
                  g = 69 + (206 - 69) * k;
                  b = 60 + (189 - 60) * k;
                } else {
                  const k = (lum - 0.5) * 2;
                  r = 218 + (248 - 218) * k;
                  g = 206 + (244 - 206) * k;
                  b = 189 + (235 - 189) * k;
                }
              } else if (vinyl === 'halftone') {
                // Manga / Woodblock 45-degree screen-tone dots preserving alpha
                const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
                const rx = (x * cos45 - y * sin45) * invCell;
                const ry = (x * sin45 + y * cos45) * invCell;
                const fx = rx - Math.floor(rx) - 0.5;
                const fy = ry - Math.floor(ry) - 0.5;
                const dist = Math.sqrt(fx * fx + fy * fy);
                const dark = Math.max(0, Math.min(1, 1 - lum));
                const dotR = Math.sqrt(dark) * 0.56;
                const edge = Math.max(0, Math.min(1, (dotR - dist) / 0.06));
                r = 246 + (22 - 246) * edge;
                g = 240 + (20 - 240) * edge;
                b = 226 + (18 - 226) * edge;
              }

              gd[p] = Math.round(r);
              gd[p + 1] = Math.round(g);
              gd[p + 2] = Math.round(b);
            }
          }
          gctx.putImageData(gImg, 0, 0);
        }

        octx.drawImage(gradeC, pad, pad);

        if (uploadSource) return resolve(outC);
        const cleanedPng = outC.toDataURL('image/png');
        if (previewOnly) return resolve(cleanedPng);
        sticker.artCleanAssetId = registerArtAsset(cleanedPng);
        measureHeadBounds(sticker,outC);
        resolve(cleanedPng);
      } catch (err) {
        console.error('Head art filter error:', err);
        if (uploadSource) return resolve(null);
        if (!previewOnly) sticker.artCleanAssetId = registerArtAsset(src);
        resolve(src);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// pulls dominant pigments off the toy photo so you don't have to eyeball hex codes
function samplePaletteFromHead(dataUrl, includeRamp = false) {
  return new Promise((resolve) => {
    if (!dataUrl) return resolve(null);
    const img = new Image();
    img.onload = () => {
      try {
        const sz = 96;
        const c = document.createElement('canvas');
        c.width = sz;
        c.height = sz;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, sz, sz);
        const d = ctx.getImageData(0, 0, sz, sz).data;

        const buckets = new Map();
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 160) continue;
          const r = d[i],
            g = d[i + 1],
            b = d[i + 2];
          const mx = Math.max(r, g, b),
            mn = Math.min(r, g, b);
          const sat = mx === 0 ? 0 : (mx - mn) / mx;
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          // Skip near-black ink outlines and near-white highlights
          if (mx < 56 || lum < 42 || (mx > 240 && sat < 0.14) || sat < 0.22) continue;
          const qr = (r >> 4) << 4;
          const qg = (g >> 4) << 4;
          const qb = (b >> 4) << 4;
          const key = (qr << 16) | (qg << 8) | qb;
          const cur = buckets.get(key) || { w: 0, r: 0, g: 0, b: 0 };
          const weight = 0.4 + sat * 1.8;
          cur.w += weight;
          cur.r += r * weight;
          cur.g += g * weight;
          cur.b += b * weight;
          buckets.set(key, cur);
        }

        const sorted = Array.from(buckets.values())
          .sort((a, b) => b.w - a.w)
          .map((v) => {
            const r = Math.round(v.r / v.w);
            const g = Math.round(v.g / v.w);
            const b = Math.round(v.b / v.w);
            const mx = Math.max(r, g, b),
              mn = Math.min(r, g, b);
            return {
              r,
              g,
              b,
              sat: mx === 0 ? 0 : (mx - mn) / mx,
              lum: 0.299 * r + 0.587 * g + 0.114 * b,
            };
          });

        if (!sorted.length) return resolve(null);

        const toHex = (r, g, b) =>
          '#' +
          [r, g, b]
            .map((v) =>
              Math.max(0, Math.min(255, Math.round(v)))
                .toString(16)
                .padStart(2, '0')
            )
            .join('');
        const dist = (a, b) => Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);

        let c1 = sorted[0];
        let c2 = sorted.find((c) => dist(c, c1) > 75 && c.lum >= 55);
        if (!c2) {
          c2 = {
            r: c1.r * 0.62,
            g: c1.g * 0.62,
            b: c1.b * 0.62,
            sat: c1.sat,
            lum: c1.lum * 0.62,
          };
        }
        // Keep the brighter color in col1 (top of title / main fill) and deeper color in col2
        if (c2.lum > c1.lum + 15) {
          const tmp = c1;
          c1 = c2;
          c2 = tmp;
        }
        // Pick a bright, saturated highlight for gold/border trim so motifs never turn dark
        let gold = sorted.find((c) => c.lum >= 145 && c.sat >= 0.42 && dist(c, c1) > 55);
        if (gold) {
          const lift = gold.lum < 175 ? 175 / Math.max(1, gold.lum) : 1;
          gold = {
            r: Math.min(255, gold.r * lift),
            g: Math.min(255, gold.g * lift),
            b: Math.min(255, gold.b * lift),
          };
        } else {
          gold = {
            r: Math.min(255, c1.r * 0.45 + 150),
            g: Math.min(255, c1.g * 0.45 + 122),
            b: Math.min(255, c1.b * 0.35 + 48),
          };
        }
        const deep = c2.lum < c1.lum ? c2 : c1;
        const accent = {
          r: Math.max(24, deep.r * 0.52),
          g: Math.max(18, deep.g * 0.46),
          b: Math.max(24, deep.b * 0.52),
        };
        const ramp = includeRamp ? sorted.slice(0,24).sort((a,b)=>a.lum-b.lum) : [];
        resolve({
          ...(includeRamp && {inks:Array.from({length:6},(_,i)=>{
            const c = ramp[Math.round(i*(ramp.length-1)/5)];
            return toHex(c.r,c.g,c.b);
          })}),
          col1: toHex(c1.r, c1.g, c1.b),
          col2: toHex(c2.r, c2.g, c2.b),
          accent: toHex(accent.r, accent.g, accent.b),
          gold: toHex(gold.r, gold.g, gold.b),
        });
      } catch (err) {
        console.warn('Palette sample failed:', err);
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

// Generate 4 curated colourway suggestions from sampled artwork pigments (v40.52)
async function samplePaletteSuggestionsFromHead(dataUrl) {
  const base = await samplePaletteFromHead(dataUrl);
  if (!base) return [];
  const shiftHex = (hex, deg, lumMul = 1, satMul = 1) => {
    const rgb = parseHexRgb(hex);
    if (!rgb) return hex;
    let r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    h = (h + deg / 360 + 1) % 1;
    s = Math.max(0.08, Math.min(0.95, s * satMul));
    l = Math.max(0.12, Math.min(0.88, l * lumMul));
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue2rgb = (t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const toH = (v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0');
    return `#${toH(hue2rgb(h + 1 / 3))}${toH(hue2rgb(h))}${toH(hue2rgb(h - 1 / 3))}`;
  };
  return [
    { id: 'matched', label: 'Matched', col1: base.col1, col2: base.col2, accent: base.accent, gold: base.gold },
    {
      id: 'complement',
      label: 'Contrast',
      col1: shiftHex(base.col1, 180, 1.02, 1.08),
      col2: shiftHex(base.col2, 165, 0.96, 1.05),
      accent: shiftHex(base.accent, 180, 0.85, 1.0),
      gold: base.gold,
    },
    {
      id: 'showa',
      label: 'Shōwa',
      col1: '#d93829',
      col2: shiftHex(base.col1, 35, 1.12, 1.05),
      accent: '#2a1614',
      gold: '#f2c96b',
    },
    {
      id: 'midnight',
      label: 'Midnight',
      col1: shiftHex(base.col1, -25, 0.62, 0.9),
      col2: shiftHex(base.col2, 20, 0.45, 0.85),
      accent: '#141722',
      gold: '#e7d39a',
    },
  ];
}

// touch-up modal (brush, eraser, restore, wand, eyedropper)
// basically mini-ms-paint for fixing hair tips and paint rub
function initArtEditorModal() {
  const edModal = document.getElementById('artEditorModal');
  const edViewport = document.getElementById('edCanvasViewport');
  const edCanvas = document.getElementById('artEditorCanvas');
  const edCursor = document.getElementById('edBrushCursor');
  const edCtx = edCanvas.getContext('2d', { willReadFrequently: true });

  let edTool = 'brush';
  let edDrawing = false;
  let edLast = null;
  let edUndoStack = [];
  let edZoom = 1;
  let edFitMode = true;
  let edSpaceDown = false;
  let edPanning = false;
  let edPanStart = null;
  let edRawPattern = null;
  let edSoftBrush = false;
  let edDarkChecker = false;
  let edLassoPts = [];
  let edLassoBase = null;

  const cancelEdLasso = () => {
    if (edLassoBase) {
      edCtx.putImageData(edLassoBase, 0, 0);
      edLassoBase = null;
    }
    edLassoPts = [];
    edDrawing = false;
  };

  const redo23 = [];
  const sync23 = () => {
    document.getElementById('btnEdUndo').disabled = !edUndoStack.length;
    document.getElementById('btnEdRedo').disabled = !redo23.length;
  };
  const matte = document.getElementById('matte23');
  matte.onchange = () => (edCanvas.style.background = matte.value);
  const pushEdUndo = () => {
    redo23.length = 0;
    const cap = Math.max(1, Math.min(20, Math.floor(100663296 / (edCanvas.width * edCanvas.height * 4))));
    while (edUndoStack.length >= cap) edUndoStack.shift();
    edUndoStack.push(edCtx.getImageData(0, 0, edCanvas.width, edCanvas.height));
    sync23();
  };

  const applyEdZoomDisplay = () => {
    if (!edCanvas.width || !edCanvas.height) return;
    if (edFitMode) {
      const vw = Math.max(240, edViewport.clientWidth - 40);
      const vh = Math.max(220, edViewport.clientHeight - 40);
      edZoom = Math.min(1.5, Math.min(vw / edCanvas.width, vh / edCanvas.height));
      edCanvas.style.width = Math.round(edCanvas.width * edZoom) + 'px';
      edCanvas.style.height = Math.round(edCanvas.height * edZoom) + 'px';
      document.getElementById('edZoomLabel').textContent = 'Fit';
    } else {
      edZoom = Math.max(0.25, Math.min(6, edZoom));
      edCanvas.style.width = Math.round(edCanvas.width * edZoom) + 'px';
      edCanvas.style.height = Math.round(edCanvas.height * edZoom) + 'px';
      document.getElementById('edZoomLabel').textContent = Math.round(edZoom * 100) + '%';
    }
  };

  const updateBrushCursor = (e) => {
    if (!edCursor) return;
    const showCircle =
      !edSpaceDown && !edPanning && (edTool === 'brush' || edTool === 'eraser' || edTool === 'restore');
    if (!showCircle || !e) {
      edCursor.style.display = 'none';
      edCanvas.style.cursor = edSpaceDown || edPanning ? 'grab' : 'crosshair';
      return;
    }
    const rect = edCanvas.getBoundingClientRect();
    const scale = rect.width / Math.max(1, edCanvas.width);
    const sz = parseInt(document.getElementById('edSize').value, 10) || 18;
    const dia = Math.max(4, sz * scale);
    edCursor.style.width = dia + 'px';
    edCursor.style.height = dia + 'px';
    edCursor.style.left = e.clientX + 'px';
    edCursor.style.top = e.clientY + 'px';
    edCursor.style.borderColor =
      edTool === 'eraser' ? '#8B2320' : edTool === 'restore' ? '#15A34A' : '#1D1B18';
    edCursor.style.display = 'block';
    edCanvas.style.cursor = 'none';
  };

  const magicWandErase = (sx, sy) => {
    const w = edCanvas.width;
    const h = edCanvas.height;
    const x0 = Math.max(0, Math.min(w - 1, Math.floor(sx)));
    const y0 = Math.max(0, Math.min(h - 1, Math.floor(sy)));
    const imgData = edCtx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const startP = (y0 * w + x0) * 4;
    if (d[startP + 3] <= 10) return toast('That spot is already transparent');

    pushEdUndo();
    const r0 = d[startP],
      g0 = d[startP + 1],
      b0 = d[startP + 2];
    const tol = parseInt(document.getElementById('edWandTol').value, 10) || 34;
    const n = w * h;
    const all = document.getElementById('edAll23').checked;
    const visited = all ? null : new Uint8Array(n);
    const queue = all ? null : new Int32Array(n);
    let qh = 0,
      qt = 0,
      cleared = 0;

    const matches = (idx) => {
      const p = idx * 4;
      if (d[p + 3] <= 10) return false;
      return Math.abs(d[p] - r0) <= tol && Math.abs(d[p + 1] - g0) <= tol && Math.abs(d[p + 2] - b0) <= tol;
    };

    if (all) {
      for (let i = 0; i < n; i++)
        if (matches(i)) {
          d[4 * i + 3] = 0;
          cleared++;
        }
      edCtx.putImageData(imgData, 0, 0);
      toast('Cleared ' + cleared.toLocaleString() + ' matching pixels');
      return;
    }
    const seed = y0 * w + x0;
    visited[seed] = 1;
    queue[qt++] = seed;

    while (qh < qt) {
      const idx = queue[qh++];
      d[idx * 4 + 3] = 0;
      cleared++;
      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0 && !visited[idx - 1] && matches(idx - 1)) {
        visited[idx - 1] = 1;
        queue[qt++] = idx - 1;
      }
      if (x < w - 1 && !visited[idx + 1] && matches(idx + 1)) {
        visited[idx + 1] = 1;
        queue[qt++] = idx + 1;
      }
      if (y > 0 && !visited[idx - w] && matches(idx - w)) {
        visited[idx - w] = 1;
        queue[qt++] = idx - w;
      }
      if (y < h - 1 && !visited[idx + w] && matches(idx + w)) {
        visited[idx + w] = 1;
        queue[qt++] = idx + w;
      }
    }

    edCtx.putImageData(imgData, 0, 0);
    toast(`Magic Wand cleared ${cleared.toLocaleString()} px`);
  };

  const prepareRawRestorePattern = (s, w, h) => {
    edRawPattern = null;
    const rawSrc = getStickerRawArtUrl(s);
    if (!rawSrc) return;
    const rawImg = new Image();
    rawImg.onload = () => {
      const rc = document.createElement('canvas');
      rc.width = w;
      rc.height = h;
      rc.getContext('2d').drawImage(rawImg, 0, 0, w, h);
      edRawPattern = edCtx.createPattern(rc, 'no-repeat');
    };
    rawImg.src = rawSrc;
  };

  let session = null;
  const openArtEditor = (draftSession = null) => {
    session = draftSession;
    const s = session?.model || stickers[ui.activeIdx];
    const src = getStickerArtUrl(s);
    if (!src) return toast('Upload a head image first');
    const img = new Image();
    img.onload = () => {
      edCanvas.width = img.width;
      edCanvas.height = img.height;
      edCtx.clearRect(0, 0, edCanvas.width, edCanvas.height);
      edCtx.drawImage(img, 0, 0);
      prepareRawRestorePattern(s, img.width, img.height);
      edLassoPts = [];
      edLassoBase = null;
      edUndoStack = [];
      redo23.length = 0;
      sync23();
      edFitMode = true;
      edModal.classList.remove('hidden');
      requestAnimationFrame(applyEdZoomDisplay);
    };
    img.src = src;
  };

  window.openArtworkTouchup = openArtEditor;
  document.getElementById('btnOpenArtEditor').addEventListener('click', () => openArtEditor());
  document.getElementById('btnCloseArtEditor').addEventListener('click', () => {
    cancelEdLasso();
    session = null;
    edModal.classList.add('hidden');
    if (edCursor) edCursor.style.display = 'none';
  });

  document.querySelectorAll('.ed-tool').forEach((btn) => {
    btn.addEventListener('click', () => {
      cancelEdLasso();
      edTool = btn.dataset.tool;
      document.querySelectorAll('.ed-tool').forEach((b) => {
        const on = b.dataset.tool === edTool;
        b.className = on
          ? 'ed-tool px-2.5 py-1 rounded-[1px] font-semibold bg-sumi text-washi-sheet'
          : 'ed-tool px-2.5 py-1 rounded-[1px] font-medium text-sumi-soft hover:text-sumi';
      });
      document.getElementById('edWandWrap').classList.toggle('hidden', edTool !== 'wand');
      document
        .getElementById('edSizeWrap')
        .classList.toggle('hidden', edTool === 'wand' || edTool === 'eyedropper' || edTool === 'lasso');
      if (edCursor) edCursor.style.display = 'none';
    });
  });

  document.getElementById('edSize').addEventListener('input', (e) => {
    document.getElementById('vEdSize').textContent = e.target.value;
  });
  document.getElementById('edWandTol').addEventListener('input', (e) => {
    document.getElementById('vEdWandTol').textContent = e.target.value;
  });

  document.getElementById('btnEdZoomOut').addEventListener('click', () => {
    edFitMode = false;
    edZoom /= 1.25;
    applyEdZoomDisplay();
  });
  document.getElementById('btnEdZoomIn').addEventListener('click', () => {
    edFitMode = false;
    edZoom *= 1.25;
    applyEdZoomDisplay();
  });
  document.getElementById('btnEdZoomFit').addEventListener('click', () => {
    edFitMode = true;
    applyEdZoomDisplay();
  });
  document.getElementById('btnEdZoom100').addEventListener('click', () => {
    edFitMode = false;
    edZoom = 1;
    applyEdZoomDisplay();
  });
  const btnSoft = document.getElementById('btnEdSoftBrush');
  if (btnSoft) {
    btnSoft.addEventListener('click', () => {
      edSoftBrush = !edSoftBrush;
      btnSoft.dataset.active = edSoftBrush ? '1' : '0';
      btnSoft.textContent = tUi(edSoftBrush ? 'Soft Edge' : 'Hard Edge');
      btnSoft.className = edSoftBrush
        ? 'px-2 py-1 rounded-[2px] text-[10.5px] font-mono font-semibold bg-sumi text-washi-sheet border border-sumi'
        : 'ink-btn px-2 py-1 text-[10.5px] font-mono font-semibold text-sumi';
    });
  }
  const btnChk = document.getElementById('btnEdToggleChecker');
  if (btnChk) {
    btnChk.addEventListener('click', () => {
      matte.value = '';
      matte.onchange();
      edDarkChecker = !edDarkChecker;
      edCanvas.classList.toggle('stage-checker', !edDarkChecker);
      edCanvas.classList.toggle('stage-checker-dark', edDarkChecker);
      btnChk.dataset.active = edDarkChecker ? '1' : '0';
      btnChk.textContent = tUi(edDarkChecker ? 'Light BG' : 'Dark BG');
      btnChk.className = edDarkChecker
        ? 'px-2 py-1 rounded-[2px] text-[10.5px] font-mono font-semibold bg-sumi text-washi-sheet border border-sumi'
        : 'ink-btn px-2 py-1 text-[10.5px] font-mono font-semibold text-sumi';
    });
  }

  edViewport.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      edFitMode = false;
      edZoom = Math.max(0.25, Math.min(6, edZoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
      applyEdZoomDisplay();
      updateBrushCursor(e);
    },
    { passive: false }
  );

  window.addEventListener('keydown', (e) => {
    if (edModal.classList.contains('hidden')) return;
    if (
      e.code === 'Space' &&
      !e.repeat &&
      (!document.activeElement || document.activeElement.tagName !== 'INPUT')
    ) {
      e.preventDefault();
      edSpaceDown = true;
      edViewport.classList.add('is-panning');
      if (edCursor) edCursor.style.display = 'none';
    } else if ((e.ctrlKey || e.metaKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      document.getElementById(e.shiftKey || e.key.toLowerCase() === 'y' ? 'btnEdRedo' : 'btnEdUndo').click();
    } else if (
      (e.key === '[' || e.key === ']') &&
      (!document.activeElement || document.activeElement.tagName !== 'INPUT')
    ) {
      e.preventDefault();
      const rng = document.getElementById('edSize');
      if (rng) {
        const cur = parseInt(rng.value, 10) || 18;
        const next = Math.max(2, Math.min(70, cur + (e.key === ']' ? 4 : -4)));
        rng.value = String(next);
        document.getElementById('vEdSize').textContent = String(next);
      }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
      edSpaceDown = false;
      edPanning = false;
      edViewport.classList.remove('is-panning');
    }
  });

  edViewport.addEventListener('pointerdown', (e) => {
    if (edSpaceDown || e.button === 1) {
      e.preventDefault();
      edPanning = true;
      edPanStart = { x: e.clientX, y: e.clientY, sl: edViewport.scrollLeft, st: edViewport.scrollTop };
      edViewport.setPointerCapture(e.pointerId);
    }
  });
  edViewport.addEventListener('pointermove', (e) => {
    if (!edPanning || !edPanStart) return;
    edViewport.scrollLeft = edPanStart.sl - (e.clientX - edPanStart.x);
    edViewport.scrollTop = edPanStart.st - (e.clientY - edPanStart.y);
  });
  const stopPan = () => {
    edPanning = false;
    edPanStart = null;
  };
  edViewport.addEventListener('pointerup', stopPan);
  edViewport.addEventListener('pointercancel', stopPan);

  const getEdPos = (e) => {
    const rect = edCanvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * edCanvas.width,
      y: ((e.clientY - rect.top) / rect.height) * edCanvas.height,
    };
  };

  edCanvas.addEventListener('pointerenter', updateBrushCursor);
  edCanvas.addEventListener('pointerleave', () => {
    if (edCursor) edCursor.style.display = 'none';
  });

  edCanvas.addEventListener('pointerdown', (e) => {
    if (edSpaceDown || e.button === 1) return;
    edCanvas.setPointerCapture(e.pointerId);
    const pos = getEdPos(e);
    if (edTool === 'eyedropper') {
      const px = edCtx.getImageData(Math.floor(pos.x), Math.floor(pos.y), 1, 1).data;
      const hex = '#' + [px[0], px[1], px[2]].map((v) => v.toString(16).padStart(2, '0')).join('');
      document.getElementById('edColor').value = hex;
      edTool = 'brush';
      document.querySelector('.ed-tool[data-tool="brush"]').click();
      toast(`Picked color ${hex}`);
      return;
    }
    if (edTool === 'wand') {
      magicWandErase(pos.x, pos.y);
      return;
    }
    if (edTool === 'lasso') {
      edLassoBase = edCtx.getImageData(0, 0, edCanvas.width, edCanvas.height);
      edLassoPts = [pos];
      edDrawing = true;
      return;
    }
    if (edTool === 'restore' && !edRawPattern) {
      return toast('Original image not available for Restore brush');
    }
    pushEdUndo();
    edDrawing = true;
    edLast = pos;
    const sz = parseInt(document.getElementById('edSize').value, 10) || 18;
    const brushColor = document.getElementById('edColor').value;
    edCtx.save();
    edCtx.globalCompositeOperation = edTool === 'eraser' ? 'destination-out' : 'source-over';
    const useSoft = edSoftBrush && edTool !== 'restore';
    if (useSoft) {
      edCtx.shadowBlur = Math.max(2, sz * 0.45);
      edCtx.shadowColor = edTool === 'eraser' ? '#000000' : brushColor;
    }
    edCtx.fillStyle = edTool === 'restore' ? edRawPattern : brushColor;
    edCtx.beginPath();
    edCtx.arc(pos.x, pos.y, useSoft ? Math.max(1, sz * 0.38) : sz / 2, 0, Math.PI * 2);
    edCtx.fill();
    edCtx.restore();
  });

  edCanvas.addEventListener('pointermove', (e) => {
    updateBrushCursor(e);
    if (!edDrawing || edSpaceDown) return;
    const pos = getEdPos(e);
    if (edTool === 'lasso' && edLassoBase) {
      const prev = edLassoPts[edLassoPts.length - 1];
      if (!prev || Math.hypot(pos.x - prev.x, pos.y - prev.y) >= 2) {
        edLassoPts.push(pos);
      }
      edCtx.putImageData(edLassoBase, 0, 0);
      if (edLassoPts.length >= 2) {
        const invZ = Math.max(1, 1.5 / Math.max(0.25, edZoom));
        edCtx.save();
        edCtx.beginPath();
        edCtx.moveTo(edLassoPts[0].x, edLassoPts[0].y);
        for (let i = 1; i < edLassoPts.length; i++) edCtx.lineTo(edLassoPts[i].x, edLassoPts[i].y);
        edCtx.closePath();
        edCtx.fillStyle = 'rgba(139, 35, 32, 0.14)';
        edCtx.fill();
        edCtx.strokeStyle = '#ffffff';
        edCtx.lineWidth = invZ * 1.4;
        edCtx.stroke();
        edCtx.setLineDash([invZ * 4, invZ * 3]);
        edCtx.strokeStyle = '#8B2320';
        edCtx.lineWidth = invZ;
        edCtx.stroke();
        edCtx.restore();
      }
      return;
    }
    if (!edLast) return;
    const sz = parseInt(document.getElementById('edSize').value, 10) || 18;
    const brushColor = document.getElementById('edColor').value;
    edCtx.save();
    edCtx.globalCompositeOperation = edTool === 'eraser' ? 'destination-out' : 'source-over';
    const useSoft = edSoftBrush && edTool !== 'restore';
    if (useSoft) {
      edCtx.shadowBlur = Math.max(2, sz * 0.45);
      edCtx.shadowColor = edTool === 'eraser' ? '#000000' : brushColor;
    }
    edCtx.strokeStyle = edTool === 'restore' ? edRawPattern : brushColor;
    edCtx.lineWidth = useSoft ? Math.max(1, sz * 0.76) : sz;
    edCtx.lineCap = 'round';
    edCtx.lineJoin = 'round';
    edCtx.beginPath();
    edCtx.moveTo(edLast.x, edLast.y);
    edCtx.lineTo(pos.x, pos.y);
    edCtx.stroke();
    edCtx.restore();
    edLast = pos;
  });

  const stopEdDraw = (e) => {
    if (edTool === 'lasso' && edLassoBase) {
      edCtx.putImageData(edLassoBase, 0, 0);
      const pts = edLassoPts;
      edLassoBase = null;
      edLassoPts = [];
      edDrawing = false;
      if ((!e || e.type === 'pointerup') && pts.length >= 3) {
        pushEdUndo();
        edCtx.save();
        edCtx.beginPath();
        edCtx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) edCtx.lineTo(pts[i].x, pts[i].y);
        edCtx.closePath();
        edCtx.globalCompositeOperation = 'destination-out';
        edCtx.fill();
        edCtx.restore();
        toast('Lasso erased selected region');
      }
      return;
    }
    edDrawing = false;
    edLast = null;
  };
  edCanvas.addEventListener('pointerup', stopEdDraw);
  edCanvas.addEventListener('pointercancel', stopEdDraw);

  // Hold to Compare Original (uncleaned raw image)
  let edCompareSaved = null;
  const cmpBtn = document.getElementById('btnEdCompareOrig');
  const startCompare = () => {
    const s = session?.model || stickers[ui.activeIdx];
    const rawSrc = getStickerRawArtUrl(s);
    if (!rawSrc || edCompareSaved) return;
    edCompareSaved = edCtx.getImageData(0, 0, edCanvas.width, edCanvas.height);
    const rawImg = new Image();
    rawImg.onload = () => {
      if (!edCompareSaved) return;
      edCtx.clearRect(0, 0, edCanvas.width, edCanvas.height);
      edCtx.drawImage(rawImg, 0, 0, edCanvas.width, edCanvas.height);
    };
    rawImg.src = rawSrc;
  };
  const stopCompare = () => {
    if (!edCompareSaved) return;
    edCtx.putImageData(edCompareSaved, 0, 0);
    edCompareSaved = null;
  };
  if (cmpBtn) {
    cmpBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      startCompare();
    });
    cmpBtn.addEventListener('pointerup', stopCompare);
    cmpBtn.addEventListener('pointerleave', stopCompare);
    cmpBtn.addEventListener('pointercancel', stopCompare);
  }

  function rewind23(from, to) {
    stopCompare();
    cancelEdLasso();
    if (!from.length) return;
    to.push(edCtx.getImageData(0, 0, edCanvas.width, edCanvas.height));
    edCtx.putImageData(from.pop(), 0, 0);
    sync23();
  }
  document.getElementById('btnEdUndo').onclick = () => rewind23(edUndoStack, redo23);
  document.getElementById('btnEdRedo').onclick = () => rewind23(redo23, edUndoStack);
  document.getElementById('btnEdReset').onclick = () => {
    stopCompare();
    cancelEdLasso();
    if (!edRawPattern) return toast('Original image unavailable');
    pushEdUndo();
    edCtx.save();
    edCtx.clearRect(0, 0, edCanvas.width, edCanvas.height);
    edCtx.fillStyle = edRawPattern;
    edCtx.fillRect(0, 0, edCanvas.width, edCanvas.height);
    edCtx.restore();
    toast('Original restored on the canvas. Apply to keep changes.');
  };
  document.getElementById('btnEdDownload').addEventListener('click', () => {
    edCanvas.toBlob((blob) => {
      if (blob)
        downloadBlob(
          blob,
          `${stickers[ui.activeIdx].titleText}_${stickers[ui.activeIdx].badgeNum}_edited_head.png`
        );
    }, 'image/png');
  });
  document.getElementById('btnEdApply').addEventListener('click', async () => {
    cancelEdLasso();
    const editing = session;
    const s = editing?.model || stickers[ui.activeIdx];
    s.artEditedAssetId = registerArtAsset(edCanvas.toDataURL('image/png'));
    const hadEffects =
      (Number(s.artOutlineW) || 0) > 0 ||
      (Number(s.artHue) || 0) !== 0 ||
      (Number(s.artTemp) || 0) !== 0 ||
      (s.artVinylFilter || 'none') !== 'none' ||
      (s.artVibrance ?? 100) !== 100 ||
      (s.artContrast ?? 100) !== 100;
    s.artBgMode = 'none';
    if (hadEffects) {
      s.artHue = 0;
      s.artTemp = 0;
      s.artVibrance = 100;
      s.artContrast = 100;
      s.artVinylFilter = 'none';
      s.artOutlineW = 0;
    }
    await processHeadArt(s);
    if (editing) {
      if (editing !== session) return;
      session = null;
      edModal.classList.add('hidden');
      if (edCursor) edCursor.style.display = 'none';
      editing.apply(s);
      return;
    }
    if (s.artLibraryId) {
      const slot = headLibrary.find((h) => h.id === s.artLibraryId);
      if (slot) {
        slot.editedAssetId = s.artEditedAssetId;
        slot.cleanAssetId = s.artCleanAssetId;
        slot.bgMode = 'none';
      }
    }
    edModal.classList.add('hidden');
    if (edCursor) edCursor.style.display = 'none';
    commitHistoryNow();
    syncAllControls();
    renderStage();
    persistStudioState();
    toast('Applied touch-up edits to card & picker!');
  });
}


// Measure in the same square used by SVG's xMidYMid meet. Retain a safety
// margin around the faint edges of thin horns, hair and outlines.
function measureHeadBounds(st,source) {
  const size = 384;
  const width=source.naturalWidth || source.width, height=source.naturalHeight || source.height;
  if (!width || !height || !st.artCleanAssetId) return;
  const ratio=size/Math.max(width,height);
  const c=createCanvas(size);
  const ctx=c.getContext('2d');
  ctx.drawImage(source,(size-width*ratio)/2,(size-height*ratio)/2,width*ratio,height*ratio);
  const rgba=ctx.getImageData(0,0,size,size).data;
  let first = size, last = -1, left = size, right = -1;
  let sumX = 0, mass = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const a = rgba[4 * (y * size + x) + 3];
      if (a > 8) {
        if (y < first) first = y;
        if (y > last) last = y;
        if (x < left) left = x;
        if (x > right) right = x;
        sumX += x * a;
        mass += a;
      }
    }
  }
  if (last < first || right < left) return;
  const boxCenter = (left + right) / (2 * size);
  const massCenter = mass > 0 ? sumX / (mass * size) : boxCenter;
  const visualCenter = 0.65 * boxCenter + 0.35 * massCenter;
  st.headBoundsCache = {
    id: st.artCleanAssetId,
    top: Math.min(0.5, Math.max(0.05, 0.5 - (first - 3) / size)),
    bottom: Math.min(0.5, Math.max(0.05, (last + 4) / size - 0.5)),
    left: Math.min(0.5, Math.max(0.05, 0.5 - (left - 3) / size)),
    right: Math.min(0.5, Math.max(0.05, (right + 4) / size - 0.5)),
    centerOffsetX: Math.max(-0.18, Math.min(0.18, visualCenter - 0.5)),
  };
}

async function refreshHeadBounds(st) {
  const id=st.artCleanAssetId;
  const url=getArtAsset(id);
  if(!url || isPressSvg(url) || st.headBoundsCache?.id===id) return;
  try {
    const img=new Image();
    img.src=url;
    await img.decode();
    if(st.artCleanAssetId===id) measureHeadBounds(st,img);
  } catch { /* Retain square clearance if the browser cannot read this image. */ }
}


// Asset memory summary for Diagnostics panel (v40.62)
function getAssetMemorySummary() {
  let count = 0;
  let bytes = 0;
  if (typeof artAssets !== 'undefined' && artAssets && typeof artAssets === 'object') {
    for (const v of Object.values(artAssets)) {
      if (typeof v === 'string' && v.length) {
        count++;
        bytes += v.length;
      }
    }
  }
  return { count, bytes, mb: +(bytes / (1024 * 1024)).toFixed(2) };
}
