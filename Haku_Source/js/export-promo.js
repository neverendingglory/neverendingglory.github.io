'use strict';

// social & promo exports: 1200px mockup, 3s webm foil shimmer clip, and series lineup
// for posting teaser drops on ig before the copper molds even finish electroforming
async function loadSvgAsImage(svgStr, w, h) {
  const blob = await svgToPngBlob(svgStr, w, h);
  const u = URL.createObjectURL(blob);
  try {
    return await new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = u;
    });
  } finally {
    URL.revokeObjectURL(u);
  }
}

function createHoloMicroTextureTile(tex, tileSize) {
  const t = Math.max(12, Math.round(tileSize || 24));
  const c = document.createElement('canvas');
  c.width = t;
  c.height = t;
  const g = c.getContext('2d');
  const s = t / 50;

  // Base subtle sheen matching styles.css .holo-micro-pattern mask
  g.fillStyle = 'rgba(255, 255, 255, 0.28)';
  g.fillRect(0, 0, t, t);
  g.fillStyle = 'rgba(255, 255, 255, 0.88)';
  g.strokeStyle = 'rgba(255, 255, 255, 0.88)';

  if (tex === 'diamond') {
    g.beginPath();
    g.moveTo(25 * s, 5 * s);
    g.lineTo(45 * s, 25 * s);
    g.lineTo(25 * s, 45 * s);
    g.lineTo(5 * s, 25 * s);
    g.closePath();
    g.fill();
  } else if (tex === 'dot') {
    g.beginPath();
    g.arc(25 * s, 25 * s, 18 * s, 0, Math.PI * 2);
    g.fill();
  } else if (tex === 'cross') {
    g.fillRect(20 * s, 5 * s, 10 * s, 40 * s);
    g.fillRect(5 * s, 20 * s, 40 * s, 10 * s);
  } else if (tex === 'ring') {
    g.lineWidth = Math.max(1.5, 8 * s);
    g.beginPath();
    g.arc(25 * s, 25 * s, 18 * s, 0, Math.PI * 2);
    g.stroke();
  } else if (tex === 'triangle') {
    g.beginPath();
    g.moveTo(25 * s, 5 * s);
    g.lineTo(45 * s, 45 * s);
    g.lineTo(5 * s, 45 * s);
    g.closePath();
    g.fill();
  } else if (tex === 'wave') {
    g.lineWidth = Math.max(1.4, 6 * s);
    g.beginPath();
    g.moveTo(0, 25 * s);
    g.quadraticCurveTo(12.5 * s, 5 * s, 25 * s, 25 * s);
    g.quadraticCurveTo(37.5 * s, 45 * s, 50 * s, 25 * s);
    g.stroke();
  } else if (tex === 'noise') {
    g.save();
    g.translate(25 * s, 25 * s);
    g.rotate(Math.PI / 4);
    g.scale(1.2, 1.2);
    g.translate(-25 * s, -25 * s);
    g.lineWidth = Math.max(1.2, 4 * s);
    [15, 25, 35].forEach((x) => {
      g.beginPath();
      g.moveTo(x * s, 0);
      g.lineTo(x * s, 50 * s);
      g.stroke();
    });
    g.restore();
  }
  return c;
}

async function exportPromoMockupPng(idx) {
  const layers = await renderLightTableLayers(idx, 1000);
  const out = createCanvas(1200);
  drawLitProofCanvas(out, layers, 0.08, { view: 0, tilt: false, fill: 0.83333 });
  return exportLitCanvasPng(out);
}

function drawPromoShimmerFrame(ctx, W, H, p, layers, withTilt, view = 0) {
  drawLitProofCanvas(ctx.canvas, layers, p, { view, tilt: withTilt, fill: view === 0 || view === 3 ? 0.75 : view === 4 ? 0.72 : 0.84 });
}

// records a 3s shimmer loop. tip: wiggle the foil in real life too, it's mandatory for sofubi.
async function exportPromoVideoWebm(idx, withTilt, view = 0) {
  if (!isVp8WebmSupported()) {
    toast('WebM is unavailable. Choose GIF instead.');
    return null;
  }
  const v = Number(view) || 0;
  return recordShimmerLoop(
    createCanvas(720),
    await renderLightTableLayers(idx, 600, v === 1 || v === 2, stickers[idx], v === 3),
    0,
    {
      view: v,
      tilt: withTilt,
      fill: v === 0 || v === 3 ? 0.76 : v === 4 ? 0.72 : 0.84,
    }
  );
}

// Pure-JS GIF89a encoder (median-cut 256-color global palette + 15-bit LUT + LZW + NETSCAPE2.0 loop)
// Works completely offline for iPhone, Reddit, Discord & LINE teasers.
function medianCutPalette(rgbaSamples, maxColors) {
  const n = rgbaSamples.length / 3;
  if (n === 0)
    return [
      [0, 0, 0],
      [255, 255, 255],
    ];
  const pixels = new Array(n);
  for (let i = 0; i < n; i++) {
    pixels[i] = [rgbaSamples[i * 3], rgbaSamples[i * 3 + 1], rgbaSamples[i * 3 + 2]];
  }
  let boxes = [pixels];
  while (boxes.length < maxColors) {
    let bestIdx = -1;
    let bestRange = 0;
    let bestChan = 0;
    for (let i = 0; i < boxes.length; i++) {
      const bx = boxes[i];
      if (bx.length < 2) continue;
      let rMin = 255,
        rMax = 0,
        gMin = 255,
        gMax = 0,
        bMin = 255,
        bMax = 0;
      for (let j = 0; j < bx.length; j++) {
        const px = bx[j];
        if (px[0] < rMin) rMin = px[0];
        if (px[0] > rMax) rMax = px[0];
        if (px[1] < gMin) gMin = px[1];
        if (px[1] > gMax) gMax = px[1];
        if (px[2] < bMin) bMin = px[2];
        if (px[2] > bMax) bMax = px[2];
      }
      const rR = rMax - rMin,
        gR = gMax - gMin,
        bR = bMax - bMin;
      const mx = Math.max(rR, gR, bR);
      if (mx > bestRange) {
        bestRange = mx;
        bestIdx = i;
        bestChan = mx === rR ? 0 : mx === gR ? 1 : 2;
      }
    }
    if (bestIdx === -1 || bestRange === 0) break;
    const target = boxes[bestIdx];
    target.sort((a, b) => a[bestChan] - b[bestChan]);
    const mid = target.length >> 1;
    boxes.splice(bestIdx, 1, target.slice(0, mid), target.slice(mid));
  }
  const palette = boxes.map((bx) => {
    let sr = 0,
      sg = 0,
      sb = 0;
    for (let i = 0; i < bx.length; i++) {
      sr += bx[i][0];
      sg += bx[i][1];
      sb += bx[i][2];
    }
    const len = Math.max(1, bx.length);
    return [Math.round(sr / len), Math.round(sg / len), Math.round(sb / len)];
  });
  while (palette.length < 256) palette.push([0, 0, 0]);
  return palette;
}

function lzwEncodeGifIndices(indices, minCodeSize) {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const maxDictSize = 4096;
  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  // Dictionary stored as flat Int32Array keyed by (prefix << 8) | suffix via open hash table
  const hashSize = 8192;
  const hashKeys = new Int32Array(hashSize);
  const hashVals = new Int32Array(hashSize);
  const resetDict = () => {
    hashKeys.fill(-1);
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  };
  resetDict();

  const outBytes = [];
  let bitBuf = 0;
  let bitCnt = 0;
  const writeBits = (val, width) => {
    bitBuf |= val << bitCnt;
    bitCnt += width;
    while (bitCnt >= 8) {
      outBytes.push(bitBuf & 0xff);
      bitBuf >>>= 8;
      bitCnt -= 8;
    }
  };

  writeBits(clearCode, codeSize);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const ch = indices[i];
    const key = (prefix << 8) | ch;
    let slot = ((key * 2654435761) >>> 19) & (hashSize - 1);
    let found = -1;
    while (hashKeys[slot] !== -1) {
      if (hashKeys[slot] === key) {
        found = hashVals[slot];
        break;
      }
      slot = (slot + 1) & (hashSize - 1);
    }
    if (found !== -1) {
      prefix = found;
    } else {
      writeBits(prefix, codeSize);
      if (nextCode < maxDictSize) {
        if (nextCode === 1 << codeSize && codeSize < 12) codeSize++;
        hashKeys[slot] = key;
        hashVals[slot] = nextCode++;
      } else {
        writeBits(clearCode, codeSize);
        resetDict();
      }
      prefix = ch;
    }
  }
  writeBits(prefix, codeSize);
  writeBits(eoiCode, codeSize);
  if (bitCnt > 0) outBytes.push(bitBuf & 0xff);

  // Pack into GIF sub-blocks (max 255 bytes each)
  const blocks = [];
  for (let pos = 0; pos < outBytes.length; pos += 255) {
    const len = Math.min(255, outBytes.length - pos);
    blocks.push(len);
    for (let k = 0; k < len; k++) blocks.push(outBytes[pos + k]);
  }
  blocks.push(0); // block terminator
  return blocks;
}

function buildGif89aFromRgbaFrames(frames, width, height, delayCs) {
  // 1. Sample pixels across up to 4 frames to build a steady 256-color global palette
  const sampleStep = Math.max(1, Math.floor((width * height) / 4000));
  const sampleIdxs =
    frames.length <= 4
      ? frames.map((_, i) => i)
      : [
          0,
          Math.floor(frames.length * 0.25),
          Math.floor(frames.length * 0.5),
          Math.floor(frames.length * 0.75),
        ];
  const samples = [];
  for (const fi of sampleIdxs) {
    const d = frames[fi];
    for (let p = 0; p < width * height; p += sampleStep) {
      samples.push(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]);
    }
  }
  const palette = medianCutPalette(samples, 256);

  // 2. Fast 15-bit RGB -> palette index lookup cache
  const lut = new Int16Array(32768);
  lut.fill(-1);
  const nearestColor = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    const cached = lut[k];
    if (cached !== -1) return cached;
    let best = 0;
    let bestDist = 1e9;
    for (let i = 0; i < 256; i++) {
      const pr = palette[i][0],
        pg = palette[i][1],
        pb = palette[i][2];
      const dr = r - pr,
        dg = g - pg,
        db = b - pb;
      const dist = dr * dr + dg * dg + db * db;
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
        if (dist === 0) break;
      }
    }
    lut[k] = best;
    return best;
  };

  // 3. Assemble GIF89a binary bytes
  const u16le = (v) => [v & 0xff, (v >> 8) & 0xff];
  const chunks = [];
  // Header + Logical Screen Descriptor (Global Color Table, 8-bit color, 256 colors)
  chunks.push(
    new Uint8Array([
      0x47,
      0x49,
      0x46,
      0x38,
      0x39,
      0x61, // 'GIF89a'
      ...u16le(width),
      ...u16le(height),
      0xf7, // GCT flag=1, color res=7, sort=0, size=7 (2^(7+1)=256)
      0x00, // background color index
      0x00, // pixel aspect ratio
    ])
  );
  // Global Color Table (256 * 3 bytes)
  const gct = new Uint8Array(768);
  for (let i = 0; i < 256; i++) {
    gct[i * 3] = palette[i][0];
    gct[i * 3 + 1] = palette[i][1];
    gct[i * 3 + 2] = palette[i][2];
  }
  chunks.push(gct);
  // NETSCAPE2.0 Application Extension (loop infinitely)
  chunks.push(
    new Uint8Array([
      0x21, 0xff, 0x0b, 0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30, 0x03, 0x01, 0x00,
      0x00, 0x00,
    ])
  );

  const pixelCount = width * height;
  const indices = new Uint8Array(pixelCount);
  for (let fi = 0; fi < frames.length; fi++) {
    const d = frames[fi];
    for (let p = 0; p < pixelCount; p++) {
      indices[p] = nearestColor(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]);
    }
    const gce = new Uint8Array([
      0x21,
      0xf9,
      0x04,
      0x04, // dispose: do not dispose
      ...u16le(delayCs),
      0x00, // transparent index (unused)
      0x00,
    ]);
    const imgDesc = new Uint8Array([
      0x2c,
      0x00,
      0x00,
      0x00,
      0x00,
      ...u16le(width),
      ...u16le(height),
      0x00, // no local color table
      0x08, // LZW minimum code size = 8
    ]);
    const lzwBlocks = lzwEncodeGifIndices(indices, 8);
    chunks.push(gce, imgDesc, new Uint8Array(lzwBlocks));
  }
  chunks.push(new Uint8Array([0x3b])); // GIF trailer
  return new Blob(chunks, { type: 'image/gif' });
}

async function exportPromoGif(idx, withTilt, view = 0) {
  const v = Number(view) || 0;
  const layers = await renderLightTableLayers(idx, 420, v === 1 || v === 2, stickers[idx], v === 3);
  const W = 400,
    H = 400;
  const frameCount = v === 4 ? 30 : 24;
  const delayCs = 8; // 80ms/frame (~1.92s seamless loop)
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const frames = [];
  for (let i = 0; i < frameCount; i++) {
    const p = i / frameCount;
    drawPromoShimmerFrame(ctx, W, H, p, layers, withTilt, v);
    frames.push(new Uint8ClampedArray(ctx.getImageData(0, 0, W, H).data));
    if (i % 6 === 5) await new Promise((r) => setTimeout(r, 0));
  }
  return buildGif89aFromRgbaFrames(frames, W, H, delayCs);
}

async function exportSeriesLineupPng(aspect, includeCard) {
  const isWide = aspect === '16:9';
  const W = isWide ? 1920 : 1080;
  const H = isWide ? 1080 : 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const bgGrad = ctx.createRadialGradient(W / 2, H * 0.42, 120, W / 2, H / 2, Math.max(W, H) * 0.72);
  bgGrad.addColorStop(0, '#F5EFE3');
  bgGrad.addColorStop(1, '#D8CCB5');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#9E7F40';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = '#C7B89C';
  ctx.lineWidth = 1;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.fillStyle = '#1D1B18';
  ctx.textAlign = 'center';
  ctx.font = '700 34px Georgia, serif';
  const titleText = `${card.brandLeft || 'SOFUBI STUDIO'}  ·  ${(stickers[0] && stickers[0].titleText) || 'SERIES'} LINEUP`;
  ctx.fillText(titleText.toUpperCase(), W / 2, 92);
  ctx.fillStyle = '#8B2320';
  ctx.font = '600 16px monospace';
  ctx.fillText(
    `${stickers.length} PRISM SEALS (${getStickerMm()}×${getStickerMm()}MM)${includeCard ? '  +  63×88MM BACKING CARD' : ''}`,
    W / 2,
    122
  );

  const drawShadowedCard = (img, x, y, w, h) => {
    ctx.save();
    ctx.shadowColor = 'rgba(29, 27, 24, 0.30)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.drawImage(img, x, y, w, h);
  };

  const drawShadowedSticker = (layer, x, y, sz) => {
    ctx.save();
    ctx.shadowColor = 'rgba(29,27,24,.30)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 12;
    ctx.drawImage(layer, x, y, sz, sz);
    ctx.restore();
  };

  const stickerLayers = [];
  for (let i = 0; i < stickers.length; i++) {
    stickerLayers.push(await renderStickerCanvas(stickers[i], 600, true));
  }

  let frontImg = null,
    backImg = null;
  if (includeCard) {
    const fSvg = await makeCardSvg('front', 'lnf-', {
      includeBleed: false,
      includeGuides: false,
      showSleeve: true,
      widthAttr: '420px',
      heightAttr: '586px',
    });
    const bSvg = await makeCardSvg('back', 'lnb-', {
      includeBleed: false,
      includeGuides: false,
      widthAttr: '420px',
      heightAttr: '586px',
    });
    frontImg = await loadSvgAsImage(fSvg, 420, 586);
    backImg = await loadSvgAsImage(bSvg, 420, 586);
  }

  if (isWide) {
    const leftReserve = includeCard ? 620 : 60;
    if (includeCard && frontImg && backImg) {
      const cw = 250,
        ch = Math.round(cw * (88 / 63));
      const cy = Math.round((H + 100 - ch) / 2);
      drawShadowedCard(frontImg, 75, cy, cw, ch);
      drawShadowedCard(backImg, 75 + cw + 28, cy, cw, ch);
    }
    const areaX = leftReserve,
      areaW = W - leftReserve - 70,
      areaY = 165,
      areaH = H - 230;
    const n = stickerLayers.length;
    const cols = n <= 3 ? n : n <= 6 ? 3 : 4;
    const rows = Math.ceil(n / cols);
    const gap = 28;
    const sz = Math.min(
      Math.floor((areaW - (cols - 1) * gap) / cols),
      Math.floor((areaH - (rows - 1) * gap) / rows),
      360
    );
    const gridW = cols * sz + (cols - 1) * gap;
    const gridH = rows * sz + (rows - 1) * gap;
    const startX = areaX + Math.floor((areaW - gridW) / 2);
    const startY = areaY + Math.floor((areaH - gridH) / 2);
    stickerLayers.forEach((layer, i) => {
      drawShadowedSticker(
        layer,
        startX + (i % cols) * (sz + gap),
        startY + Math.floor(i / cols) * (sz + gap),
        sz
      );
    });
  } else {
    const cardH = includeCard ? 360 : 0;
    const areaX = 72,
      areaW = W - 144,
      areaY = 160,
      areaH = H - 220 - (includeCard ? cardH + 36 : 0);
    const n = stickerLayers.length;
    const cols = n <= 2 ? n : n <= 4 ? 2 : 3;
    const rows = Math.ceil(n / cols);
    const gap = 26;
    const sz = Math.min(
      Math.floor((areaW - (cols - 1) * gap) / cols),
      Math.floor((areaH - (rows - 1) * gap) / rows),
      320
    );
    const gridW = cols * sz + (cols - 1) * gap;
    const gridH = rows * sz + (rows - 1) * gap;
    const startX = areaX + Math.floor((areaW - gridW) / 2);
    const startY = areaY + Math.floor((areaH - gridH) / 2);
    stickerLayers.forEach((layer, i) => {
      drawShadowedSticker(
        layer,
        startX + (i % cols) * (sz + gap),
        startY + Math.floor(i / cols) * (sz + gap),
        sz
      );
    });
    if (includeCard && frontImg && backImg) {
      const ch = cardH,
        cw = Math.round(ch * (63 / 88));
      const cy = H - 68 - ch;
      const cx = Math.round((W - (cw * 2 + 34)) / 2);
      drawShadowedCard(frontImg, cx, cy, cw, ch);
      drawShadowedCard(backImg, cx + cw + 34, cy, cw, ch);
    }
  }

  return await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Lineup PNG failed'))), 'image/png');
  });
}

// A presentation sheet is independent of the print separation and bleed switches.
async function exportFullSetMockup() {
  const index = ui.activeIdx, st = stickers[index], backing = card;
  await loadActiveFonts();
  if (st !== stickers[ui.activeIdx] || card !== backing) throw Error('Selection changed. Try again.');
  const name = pressName(st,index);
  const title = st.titleText || st.jpName29 || 'Sofubi';
  const studio = backing.headerMode==='collab'
    ? [backing.brandLeft,backing.linkRight30 ? title : backing.brandRight].filter(Boolean).join(' × ')
    : backing.brandLeft || '';
  const number = [st.badgePrefix,st.badgeNum || index+1].filter(Boolean).join(' ');
  const mm = getStickerMm();
  const ink = [st.col1,st.col2,st.accent,st.gold];
  const common = {includeBleed:false,includeGuides:false,includeCropMarks:false,plate26:st};
  // Generate the three SVGs before yielding so all use the same card and artwork.
  const [seal,front,back] = await Promise.all([
    makeStickerSvg(index,'set409s-',{...common,includeBackdrop:true,includeArt:true,widthAttr:960,heightAttr:960})
      .then(svg=>svgStringToCanvas(svg,960,960)),
    ...['front','back'].map(side=>makeCardSvg(side,'set409'+side+'-',{
      ...common,showSleeve:side==='front',widthAttr:1008,heightAttr:1408
    }).then(svg=>svgStringToCanvas(svg,1008,1408)))
  ]);
  const sheet=createCanvas(1800,1200), ctx=sheet.getContext('2d');
  const paper=ctx.createLinearGradient(0,0,1650,1200);
  paper.addColorStop(0,'#fffcf1');
  paper.addColorStop(1,'#e6dac3');
  ctx.fillStyle=paper;
  ctx.fillRect(0,0,1800,1200);
  const dark='#24231f', red='#992e20';
  const serif='"Yuji Boku", Georgia, serif', sans='"Dela Gothic One", system-ui, sans-serif';
  function label(text,x,y,w,size,colour=dark,font=sans,align='left') {
    drawReleaseLabel(ctx,String(text),x,y,w,size,colour,font,align);
  }
  function rule(y) {
    ctx.fillStyle=dark;
    ctx.fillRect(74,y,1652,3);
    ctx.fillRect(74,y+8,1652,1);
  }
  ctx.fillStyle=red;
  ctx.fillRect(74,60,122,122);
  ctx.strokeStyle='#fff4da';
  ctx.lineWidth=2;
  ctx.strokeRect(80,66,110,110);
  label(number,135,121,100,42,'#fff4da',sans,'center');
  label(title,228,125,924,85,dark,serif);
  label(studio,1726,125,500,34,red,sans,'right');
  rule(234);
  const columns=[348,916,1476];
  function mount(image,cx,w,h) {
    ctx.save();
    ctx.shadowColor='rgba(44,29,12,.32)';
    ctx.shadowBlur=28;
    ctx.shadowOffsetX=6;
    ctx.shadowOffsetY=17;
    ctx.drawImage(image,cx-w/2,637-h/2,w,h);
    ctx.restore();
  }
  mount(seal,columns[0],468,468);
  mount(front,columns[1],486,679);
  mount(back,columns[2],486,679);
  const labels=[
    pickLocaleLabel(['SEAL','シール','貼紙','贴纸','씰','ซีล']),
    pickLocaleLabel(['CARD FRONT','台紙・表','卡片正面','卡片正面','카드 앞면','ด้านหน้า']),
    pickLocaleLabel(['CARD BACK','台紙・裏','卡片背面','卡片背面','카드 뒷면','ด้านหลัง']),
  ];
  labels.forEach((text,i)=>label(text,columns[i],1037,450,24,dark,sans,'center'));
  rule(1080);
  label(mm+' × '+mm+' mm   /   63 × 88 mm',74,1137,780,23,dark,'monospace');
  ink.forEach((colour,i)=>{
    ctx.fillStyle=colour;
    ctx.fillRect(1452+i*70,1121,64,32);
  });
  downloadBlob(await exportLitCanvasPng(sheet),name+'_Full_Set_1800x1200.png');
}


// Instagram 1:1 / 4:5 drop announcement & Japanese toy exhibition poster SVG generator (v40.61)
function renderSocialDropSvg(s = stickers[ui.activeIdx], c = card, format = 'ig-square') {
  const isPortrait = format === 'ig-portrait';
  const isPoster = format === 'exhibition';
  const W = isPoster ? 1200 : 1080;
  const H = isPoster ? 1680 : isPortrait ? 1350 : 1080;
  const bg = isPoster ? '#f5eee0' : '#1b1815';
  const fg = isPoster ? '#1d1b18' : '#faf6ee';
  const muted = isPoster ? '#5c5347' : '#c9beac';
  const accent = '#c83728';
  const gold = (s && s.gold) || '#dfb064';
  const brand = ((c && c.brandLeft) || 'HAKU PRESS').trim().toUpperCase();
  const title = ((s && s.titleText) || 'MONSTER').trim();
  const jp = ((s && s.jpName29) || (c && c.hcJP42) || '怪獣限定版').trim();
  const cw = ((c && c.hcColorway) || (s && s.colourway) || '1ST EDITION').trim();
  const ed = (c && c.editionTotal) ? `LIMITED ${c.editionTotal}` : 'LIMITED RELEASE';
  const stickerInner = renderStickerSVG(s, `soc61-${format}-`, {
    includeBackdrop: true,
    includeGuides: false,
    includeArt: true,
    widthAttr: isPoster ? '720' : isPortrait ? '640' : '560',
    heightAttr: isPoster ? '720' : isPortrait ? '640' : '560',
  });
  const stSize = isPoster ? 720 : isPortrait ? 640 : 560;
  const stX = Math.round((W - stSize) / 2);
  const stY = isPoster ? 390 : isPortrait ? 310 : 230;
  const patDef =
    typeof buildCutlerPatternDef === 'function'
      ? buildCutlerPatternDef(`soc61-pat-${format}`, (s && s.borderStyle) || 'web20', fg, 'none', 28, 1.5)
      : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <title>${escXml(title)} · ${escXml(format)}</title>
    <defs>${patDef}</defs>
    <rect x="0" y="0" width="${W}" height="${H}" fill="${bg}"/>
    ${patDef ? `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#soc61-pat-${format})" opacity="0.06"/>` : ''}
    <rect x="36" y="36" width="${W - 72}" height="${H - 72}" fill="none" stroke="${gold}" stroke-width="3" opacity="0.7"/>
    <rect x="48" y="48" width="${W - 96}" height="${H - 96}" fill="none" stroke="${fg}" stroke-width="1.5" opacity="0.35"/>

    <!-- Top Release Header -->
    <text x="${W / 2}" y="114" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="24" font-weight="700" letter-spacing="5" fill="${accent}">${escXml(isPoster ? 'SOFUBI EXHIBITION · 特別展示販売' : 'NEW RELEASE · 新作発売')}</text>
    <text x="${W / 2}" y="176" text-anchor="middle" font-family="'Cormorant Garamond', 'Anton', serif" font-size="${isPoster ? 76 : 62}" font-weight="700" letter-spacing="3" fill="${fg}">${escXml(title.slice(0, 20))}</text>
    ${isPoster ? `<text x="${W / 2}" y="244" text-anchor="middle" font-family="'Yuji Boku', serif" font-size="44" fill="${accent}">${escXml(jp.slice(0, 14))}</text>` : ''}

    <!-- Framed Sticker Centerpiece -->
    <rect x="${stX - 16}" y="${stY - 16}" width="${stSize + 32}" height="${stSize + 32}" fill="${isPoster ? '#ede3cf' : '#26211d'}" stroke="${gold}" stroke-width="2.5"/>
    <svg x="${stX}" y="${stY}" width="${stSize}" height="${stSize}" viewBox="0 0 1000 1000">${stickerInner.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</svg>

    <!-- Bottom Metadata Strip -->
    <line x1="90" y1="${H - 220}" x2="${W - 90}" y2="${H - 220}" stroke="${gold}" stroke-width="2" opacity="0.65"/>
    <text x="${W / 2}" y="${H - 154}" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="26" font-weight="700" letter-spacing="3" fill="${gold}">${escXml(cw.toUpperCase())} · ${escXml(ed)}</text>
    <text x="${W / 2}" y="${H - 96}" text-anchor="middle" font-family="'IBM Plex Sans', sans-serif" font-size="24" font-weight="600" letter-spacing="4" fill="${muted}">${escXml(brand)} · HAKU PRESS</text>
  </svg>`;
}

async function exportSocialLaunchKitZip() {
  await ensureLib('JSZip', 'vendor/jszip.min.js');
  if (typeof JSZip === 'undefined') return toast('JSZip library unavailable');
  toast('Building Social Launch Kit (.ZIP)…');
  await loadActiveFonts();
  const s = stickers[ui.activeIdx];
  const slug = pressName(s, ui.activeIdx);
  const zip = new JSZip();

  const specs = [
    ['ig-square', 1080, 1080, `${slug}_IG_Drop_1080x1080.png`],
    ['ig-portrait', 1080, 1350, `${slug}_IG_Portrait_1080x1350.png`],
    ['exhibition', 1200, 1680, `${slug}_Exhibition_Poster_1200x1680.png`],
  ];
  for (const [fmt, w, h, fname] of specs) {
    const rawSvg = renderSocialDropSvg(s, card, fmt);
    const svg = await injectEmbeddedFontsIntoSvg(rawSvg, [...getStickerFontSpecs(s), ...getCardFontSpecs(s)]);
    const pngBlob = await svgToPngBlob(svg, w, h);
    if (pngBlob) zip.file(fname, pngBlob);
  }
  const shopPng = await makeStickerPng(ui.activeIdx, 1200, false, true);
  if (shopPng) zip.file(`${slug}_Shop_Transparent_1200px.png`, shopPng);
  if (typeof makeStickerBackPng === 'function') {
    const backPng = await makeStickerBackPng(ui.activeIdx, 1200, false);
    if (backPng) zip.file(`${slug}_UraSeal_Back_1200px.png`, backPng);
  }
  if (typeof makeOfudaStripPng === 'function') {
    const ofPng = await makeOfudaStripPng(300, false);
    if (ofPng) {
      const od = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
      zip.file(`${slug}_OfudaStrip_${od.w}x${od.h}mm.png`, ofPng);
    }
  }

  const cw = (card && card.hcColorway) || (s && s.colourway) || '1st Edition';
  const brand = (card && card.brandLeft) || 'Haku Press';
  const stMm = getStickerMm();
  const caption = [
    `${s.titleText || 'New Release'} — ${cw}`,
    `By ${brand}`,
    card && card.editionTotal ? `Limited Edition of ${card.editionTotal}` : '',
    '',
    `${stMm}mm Japanese prism seal + sofubi packaging.`,
    '#sofubi #kaiju #jisakuseal #omakeseal #indietoys',
  ]
    .filter((l, i, arr) => l || (i > 0 && arr[i - 1]))
    .join('\n');
  zip.file('caption_template.txt', caption);

  downloadBlob(await zip.generateAsync({ type: 'blob' }), `${slug}_Social_Launch_Kit.zip`);
  toast('Downloaded Social Launch Kit (.ZIP)');
}


// === v41.79 — Product Presentation Mode (Full-screen showcase & social export) ===
const PRESENT_BACKDROPS79 = {
  sumi: { en: 'Sumi Gallery', ja: '墨ギャラリー', bg1: '#1c1a17', bg2: '#0f0e0c', ink: '#f6efe0', muted: '#c6bca8', accent: '#e0ba6c', dark: true },
  washi: { en: 'Washi Paper', ja: '和紙台紙', bg1: '#faf4e7', bg2: '#e7dac2', ink: '#231f1a', muted: '#64594a', accent: '#a63224', dark: false },
  aizome: { en: 'Aizome Indigo', ja: '藍染ギャラリー', bg1: '#15253d', bg2: '#0a1322', ink: '#f4eee0', muted: '#adc3df', accent: '#dfc07b', dark: true },
  shiro: { en: 'Shiro Studio', ja: '白スタジオ', bg1: '#ffffff', bg2: '#eaedf3', ink: '#171b22', muted: '#525d6d', accent: '#b52820', dark: false },
};

const PRESENT_EXPORT_FORMATS79 = {
  square: { label: '1:1 IG Square (1440×1440)', w: 1440, h: 1440 },
  portrait: { label: '4:5 IG Portrait (1440×1800)', w: 1440, h: 1800 },
  landscape: { label: '16:9 Showcase (1920×1080)', w: 1920, h: 1080 },
  story: { label: '9:16 IG Story (1080×1920)', w: 1080, h: 1920 },
};

const PRESENT_VIEWS79 = [
  { id: 'seal', en: 'Large Seal', ja: 'シール拡大' },
  { id: 'card', en: 'Card Flip', ja: '台紙フリップ' },
  { id: 'suite', en: 'Coordinated Suite', ja: 'パッケージ一式' },
  { id: 'packaging', en: 'Header & Ofuda', ja: 'ヘッダー・御札' },
];

async function exportPresentationImage79(opts = {}) {
  const idx = typeof opts.plateIdx === 'number' ? opts.plateIdx : ui.activeIdx;
  const st = stickers[idx] || stickers[0];
  if (!st) return null;
  const view = opts.view || 'seal';
  const flipped = Boolean(opts.flipped);
  const showBranding = opts.branding !== false;
  const bdKey = PRESENT_BACKDROPS79[opts.backdrop] ? opts.backdrop : 'sumi';
  const bd = PRESENT_BACKDROPS79[bdKey];
  const fmt = PRESENT_EXPORT_FORMATS79[opts.format] || PRESENT_EXPORT_FORMATS79.square;
  const W = fmt.w;
  const H = fmt.h;

  if (typeof loadActiveFonts === 'function') await loadActiveFonts();

  const common = { includeBleed: false, includeGuides: false, includeCropMarks: false, plate26: st };
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  // Studio backdrop gradient + subtle radial gallery spotlight
  const grad = ctx.createLinearGradient(0, 0, W * 0.65, H);
  grad.addColorStop(0, bd.bg1);
  grad.addColorStop(1, bd.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const spot = ctx.createRadialGradient(W * 0.5, H * 0.44, Math.min(W, H) * 0.05, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
  spot.addColorStop(0, bd.dark ? 'rgba(255,244,218,0.11)' : 'rgba(255,255,255,0.45)');
  spot.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, W, H);

  // Subtle brass exhibition border frame
  const pad = Math.round(Math.min(W, H) * 0.036);
  ctx.strokeStyle = bd.dark ? 'rgba(224,186,108,0.35)' : 'rgba(164,134,75,0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);

  // Optional Studio Branding header & footer
  const topBand = showBranding ? Math.round(H * 0.12) : pad + 20;
  const botBand = showBranding ? Math.round(H * 0.11) : pad + 20;
  const titleStr = (st.titleText || st.jpName29 || 'SOFUBI').trim();
  const jpStr = (st.jpName29 && st.jpName29 !== titleStr ? st.jpName29 : '').trim();
  const brandStr = ((card && card.brandLeft) || 'HAKU PRESS').trim();
  const seriesStr = ((card && card.seriesTitle) || '').trim();
  const numStr = [st.badgePrefix || 'No.', st.badgeNum || String(idx + 1).padStart(2, '0')].join('');

  if (showBranding) {
    // Vermilion hanko seal mark top-left
    const sealSz = Math.round(Math.min(W, H) * 0.052);
    const sx = pad + 28;
    const sy = pad + 24;
    ctx.fillStyle = '#b83a2b';
    ctx.fillRect(sx, sy, sealSz, sealSz);
    ctx.strokeStyle = 'rgba(255,245,220,0.72)';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 4, sy + 4, sealSz - 8, sealSz - 8);
    ctx.fillStyle = '#fff9ef';
    ctx.font = `700 ${Math.round(sealSz * 0.54)}px "Yuji Boku", "Shippori Mincho", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('箔', sx + sealSz / 2, sy + sealSz / 2 + 2);

    ctx.textAlign = 'left';
    ctx.fillStyle = bd.ink;
    ctx.font = `700 ${Math.round(Math.min(W, H) * 0.032)}px "Cormorant Garamond", "Shippori Mincho", Georgia, serif`;
    ctx.fillText(brandStr, sx + sealSz + 18, sy + sealSz * 0.36);

    ctx.fillStyle = bd.accent;
    ctx.font = `600 ${Math.round(Math.min(W, H) * 0.016)}px "IBM Plex Mono", monospace`;
    ctx.fillText(seriesStr || `${getStickerMm()}×${getStickerMm()}mm PRISM SEAL`, sx + sealSz + 18, sy + sealSz * 0.8);

    ctx.textAlign = 'right';
    ctx.fillStyle = bd.muted;
    ctx.font = `600 ${Math.round(Math.min(W, H) * 0.017)}px "IBM Plex Mono", monospace`;
    ctx.fillText(`${numStr} · ${titleStr}${jpStr ? ' · ' + jpStr : ''}`, W - pad - 28, sy + sealSz * 0.52);

    ctx.textAlign = 'center';
    ctx.fillStyle = bd.muted;
    ctx.font = `600 ${Math.round(Math.min(W, H) * 0.015)}px "IBM Plex Mono", monospace`;
    const cw = (st.colourway || (card && card.hcColorway) || '').trim();
    const footTxt = [brandStr, titleStr, cw, `${getStickerMm()}mm`].filter(Boolean).join('  ·  ');
    ctx.fillText(footTxt, W / 2, H - pad - 28);
  }

  const stageX = pad + 32;
  const stageY = topBand + 16;
  const stageW = W - (pad + 32) * 2;
  const stageH = H - topBand - botBand - 32;

  const drawShadowed = (img, cx, cy, dw, dh, rotRad = 0, foilGloss = false) => {
    ctx.save();
    ctx.translate(cx, cy);
    if (rotRad) ctx.rotate(rotRad);
    ctx.shadowColor = bd.dark ? 'rgba(0,0,0,0.58)' : 'rgba(24,16,8,0.28)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetX = 6;
    ctx.shadowOffsetY = 18;
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    if (foilGloss) {
      ctx.shadowColor = 'transparent';
      const sh = ctx.createLinearGradient(-dw / 2, -dh / 2, dw / 2, dh / 2);
      sh.addColorStop(0, 'rgba(255,255,255,0)');
      sh.addColorStop(0.42, 'rgba(255,250,230,0.04)');
      sh.addColorStop(0.5, 'rgba(255,255,255,0.24)');
      sh.addColorStop(0.58, 'rgba(255,250,230,0.04)');
      sh.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sh;
      ctx.fillRect(-dw / 2, -dh / 2, dw, dh);
    }
    ctx.restore();
  };

  const renderSealImg = async (isBack = false, px = 960) => {
    const svg = isBack
      ? renderStickerBackSVG(st, 'pres79sb-', {
          includeBleed: false,
          includeGuides: false,
          showPeelSlit: ui.stickerBackSlit !== false,
          stockKey: ui.stickerBackStock || 'washi',
          widthAttr: px,
          heightAttr: px,
        })
      : await makeStickerSvg(idx, 'pres79s-', { ...common, includeBackdrop: true, includeArt: true, widthAttr: px, heightAttr: px });
    return await svgStringToCanvas(svg, px, px);
  };

  const renderCardImg = async (side = 'front', pxW = 756, pxH = 1056) => {
    const svg = await makeCardSvg(side, 'pres79c' + side + '-', {
      ...common,
      showSleeve: side === 'front' && Boolean(card && card.previewSleeve),
      widthAttr: pxW,
      heightAttr: pxH,
    });
    return await svgStringToCanvas(svg, pxW, pxH);
  };

  const renderHdrImg = async () => {
    const d = typeof getHeaderCardDims === 'function' ? getHeaderCardDims() : { w: 100, h: 80 };
    const w = 900;
    const h = Math.round((w * (d.h / 2)) / d.w);
    const svg = await makeHeaderCardSvg('pres79h-', { viewMode: 'folded-front', includeGuides: false, includeBleed: false, widthAttr: w, heightAttr: h });
    return { img: await svgStringToCanvas(svg, w, h), ratio: w / h };
  };

  const renderOfImg = async () => {
    const od = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
    const w = 300;
    const h = Math.round((w * od.h) / od.w);
    const svg = await makeOfudaStripSvg('pres79o-', { includeGuides: false, includeBleed: false, widthAttr: w, heightAttr: h });
    return { img: await svgStringToCanvas(svg, w, h), ratio: w / h };
  };

  if (view === 'seal') {
    const img = await renderSealImg(flipped, 1024);
    const sz = Math.min(stageW * 0.78, stageH * 0.86);
    drawShadowed(img, W / 2, stageY + stageH / 2, sz, sz, 0, !flipped);
  } else if (view === 'card') {
    const img = await renderCardImg(flipped ? 'back' : 'front', 819, 1144);
    const ch = Math.min(stageH * 0.9, stageW * 0.85 * (88 / 63));
    const cw = ch * (63 / 88);
    drawShadowed(img, W / 2, stageY + stageH / 2, cw, ch, 0, !flipped);
  } else if (view === 'packaging') {
    const [hdr, ofu, seal] = await Promise.all([renderHdrImg(), renderOfImg(), renderSealImg(false, 720)]);
    const hdrW = Math.min(stageW * 0.56, stageH * 0.42 * hdr.ratio);
    const hdrH = hdrW / hdr.ratio;
    const ofH = Math.min(stageH * 0.78, stageW * 0.24 / ofu.ratio);
    const ofW = ofH * ofu.ratio;
    const sealSz = Math.min(stageW * 0.34, stageH * 0.44);
    drawShadowed(hdr.img, stageX + stageW * 0.36, stageY + stageH * 0.3, hdrW, hdrH, -0.025, false);
    drawShadowed(seal, stageX + stageW * 0.38, stageY + stageH * 0.7, sealSz, sealSz, 0.03, true);
    drawShadowed(ofu.img, stageX + stageW * 0.78, stageY + stageH * 0.52, ofW, ofH, 0.035, false);
  } else {
    // Coordinated suite: Backing Card Front + Back, Hero Seal, Header Card & Ofuda Strip
    const [seal, cf, cb, hdr, ofu] = await Promise.all([
      renderSealImg(false, 760),
      renderCardImg('front', 630, 880),
      renderCardImg('back', 630, 880),
      renderHdrImg(),
      renderOfImg(),
    ]);
    const cardH = Math.min(stageH * 0.68, stageW * 0.28 * (88 / 63));
    const cardW = cardH * (63 / 88);
    const sealSz = Math.min(stageH * 0.46, stageW * 0.3);
    const hdrW = Math.min(stageW * 0.4, stageH * 0.26 * hdr.ratio);
    const hdrH = hdrW / hdr.ratio;
    const ofH = Math.min(stageH * 0.66, stageW * 0.16 / ofu.ratio);
    const ofW = ofH * ofu.ratio;

    drawShadowed(cf, stageX + stageW * 0.2, stageY + stageH * 0.52, cardW, cardH, -0.04, true);
    drawShadowed(cb, stageX + stageW * 0.33, stageY + stageH * 0.56, cardW * 0.9, cardH * 0.9, 0.03, false);
    drawShadowed(hdr.img, stageX + stageW * 0.63, stageY + stageH * 0.24, hdrW, hdrH, 0.02, false);
    drawShadowed(seal, stageX + stageW * 0.58, stageY + stageH * 0.66, sealSz, sealSz, -0.02, true);
    drawShadowed(ofu.img, stageX + stageW * 0.87, stageY + stageH * 0.54, ofW, ofH, 0.04, false);
  }

  const blob = await canvasToPngBlobSafe(canvas);
  const base = typeof pressName === 'function' ? pressName(st, idx) : 'presentation';
  downloadBlob(blob, `${base}_present_${view}_${opts.format || 'square'}.png`);
  if (typeof playHankoStamp77 === 'function') playHankoStamp77('撮', pickEnJa('Exported', '書き出し完了'));
  return blob;
}

function openPresentationMode79(initialView = 'seal') {
  const existing = document.getElementById('presentMode79');
  if (existing && existing.open) return;
  if (existing) existing.remove();

  const t = pickEnJa;
  let activeView = PRESENT_VIEWS79.some((v) => v.id === initialView) ? initialView : 'seal';
  let activeBackdrop = (ui.theme === 'washi' || ui.theme === 'shiro' || ui.theme === 'aizome') ? ui.theme : 'sumi';
  let isFlipped = false;
  let showBranding = readStudioPref('presentBranding79', true) !== false;
  let autoTilt = false;
  let tiltRaf = 0;

  const dlg = document.createElement('dialog');
  dlg.id = 'presentMode79';
  dlg.className = 'present-mode79';
  dlg.dataset.backdrop = activeBackdrop;
  dlg.setAttribute('aria-label', t('Product Presentation Mode', '作品プレゼンテーションモード'));
  dlg.innerHTML = `
    <div class="pres79-shell">
      <header class="pres79-topbar">
        <div class="pres79-brand-bar" id="presBrandBar79">
          <span class="pres79-hanko" lang="ja" aria-hidden="true">箔</span>
          <div class="pres79-brand-meta">
            <strong id="presBrandName79"></strong>
            <small id="presSeriesSub79"></small>
          </div>
        </div>
        <nav class="pres79-view-tabs" id="presViewTabs79" role="tablist" aria-label="${escXml(t('Product view', '表示製品'))}">
          ${PRESENT_VIEWS79.map(
            (v) => `<button type="button" data-pview="${v.id}" aria-pressed="${v.id === activeView}">${escXml(t(v.en, v.ja))}</button>`
          ).join('')}
        </nav>
        <div class="pres79-top-actions">
          <button type="button" id="btnPresFullscreen79" title="${escXml(t('Toggle browser fullscreen', '全画面表示を切替'))}">${escXml(t('Fullscreen', '全画面'))}</button>
          <button type="button" id="btnPresClose79" class="primary" title="${escXml(t('Close presentation (Esc)', 'プレゼンを終了 (Esc)'))}">${escXml(t('Exit', '終了'))} ×</button>
        </div>
      </header>

      <div class="pres79-stage-wrap">
        <button type="button" id="btnPresPrev79" class="pres79-char-nav pres79-prev" aria-label="${escXml(t('Previous character', '前のキャラクター'))}" title="${escXml(t('Previous character (←)', '前のキャラクター (←)'))}"><span class="yabane prev" aria-hidden="true"></span></button>
        <div id="presStage79" class="pres79-stage" data-view="${activeView}"></div>
        <button type="button" id="btnPresNext79" class="pres79-char-nav pres79-next" aria-label="${escXml(t('Next character', '次のキャラクター'))}" title="${escXml(t('Next character (→)', '次のキャラクター (→)'))}"><span class="yabane" aria-hidden="true"></span></button>
      </div>

      <footer class="pres79-dock">
        <div class="pres79-char-caption">
          <span id="presPlateDaiji79" class="plate-num71" lang="ja">第壱版</span>
          <strong id="presCharTitle79"></strong>
          <small id="presCharCounter79"></small>
        </div>

        <div class="pres79-controls">
          <button type="button" id="btnPresFlip79" title="${escXml(t('Flip front & back (Space / F)', '表裏を反転 (Space / F)'))}">${escXml(t('Flip Front ↔ Back', '表裏フリップ'))}</button>
          <button type="button" id="btnPresAutoTilt79" aria-pressed="false" title="${escXml(t('Animate foil tilt automatically', '箔の傾きを自動再生'))}">${escXml(t('Auto Foil Tilt', '自動箔チルト'))}</button>
          <select id="selPresBackdrop79" aria-label="${escXml(t('Showcase backdrop', '背景'))}">
            ${Object.entries(PRESENT_BACKDROPS79).map(([k, v]) => `<option value="${k}"${k === activeBackdrop ? ' selected' : ''}>${escXml(t(v.en, v.ja))}</option>`).join('')}
          </select>
          <label class="pres79-brand-toggle">
            <input type="checkbox" id="chkPresBrand79" ${showBranding ? 'checked' : ''}>
            <span>${escXml(t('Studio branding', 'ブランド表記'))}</span>
          </label>
          <div class="pres79-export-group">
            <select id="selPresExportFmt79" aria-label="${escXml(t('Export format', '書き出し比率'))}">
              ${Object.entries(PRESENT_EXPORT_FORMATS79).map(([k, v]) => `<option value="${k}">${escXml(v.label)}</option>`).join('')}
            </select>
            <button type="button" id="btnPresExport79" class="primary">${escXml(t('Export PNG', 'PNG書き出し'))}</button>
          </div>
        </div>
      </footer>
    </div>`;

  document.body.append(dlg);
  const q = (id) => dlg.querySelector('#' + id);
  const stageEl = q('presStage79');

  const stopAutoTilt = () => {
    if (tiltRaf) {
      cancelAnimationFrame(tiltRaf);
      tiltRaf = 0;
    }
  };

  const applyTiltToNodes = (rx, ry, px, py) => {
    stageEl.querySelectorAll('.pres79-tilt-target').forEach((node) => {
      node.style.setProperty('--pres-rx', rx.toFixed(2) + 'deg');
      node.style.setProperty('--pres-ry', ry.toFixed(2) + 'deg');
      node.style.setProperty('--pres-gx', px.toFixed(1) + '%');
      node.style.setProperty('--pres-gy', py.toFixed(1) + '%');
      node.classList.add('is-tilting79');
    });
  };

  const resetTiltNodes = () => {
    stageEl.querySelectorAll('.pres79-tilt-target').forEach((node) => {
      node.style.setProperty('--pres-rx', '0deg');
      node.style.setProperty('--pres-ry', '0deg');
      node.style.setProperty('--pres-gx', '50%');
      node.style.setProperty('--pres-gy', '50%');
      node.classList.remove('is-tilting79');
    });
  };

  const startAutoTiltLoop = () => {
    stopAutoTilt();
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const t0 = performance.now();
    const step = (now) => {
      if (!dlg.open || !autoTilt) return;
      const a = (now - t0) / 1000;
      const ry = Math.sin(a * 1.45) * 14;
      const rx = Math.cos(a * 1.1) * 8;
      const gx = 50 + Math.sin(a * 1.45) * 34;
      const gy = 50 + Math.cos(a * 1.1) * 28;
      applyTiltToNodes(rx, ry, gx, gy);
      tiltRaf = requestAnimationFrame(step);
    };
    tiltRaf = requestAnimationFrame(step);
  };

  const syncBrandingAndMeta = () => {
    const s = stickers[ui.activeIdx] || stickers[0];
    const brandBar = q('presBrandBar79');
    if (brandBar) brandBar.hidden = !showBranding;
    const bName = q('presBrandName79');
    const bSub = q('presSeriesSub79');
    if (bName) bName.textContent = (card && card.brandLeft) || 'HAKU PRESS';
    if (bSub) bSub.textContent = (card && card.seriesTitle) || `${getStickerMm()}×${getStickerMm()}mm Collectible Release`;
    const daijiEl = q('presPlateDaiji79');
    if (daijiEl) daijiEl.textContent = typeof formatPlateNumJa71 === 'function' ? formatPlateNumJa71(ui.activeIdx + 1) : '第壱版';
    const titleEl = q('presCharTitle79');
    if (titleEl && s) {
      const jp = s.jpName29 && s.jpName29 !== s.titleText ? ` · ${s.jpName29}` : '';
      titleEl.textContent = `${s.badgeNum || String(ui.activeIdx + 1).padStart(2, '0')} · ${s.titleText || 'UNTITLED'}${jp}`;
    }
    const cntEl = q('presCharCounter79');
    if (cntEl) cntEl.textContent = `${ui.activeIdx + 1} / ${stickers.length}`;
    const multi = stickers.length > 1;
    q('btnPresPrev79').hidden = !multi;
    q('btnPresNext79').hidden = !multi;

    const flipBtn = q('btnPresFlip79');
    const canFlip = activeView === 'card' || activeView === 'seal';
    flipBtn.hidden = !canFlip;
    flipBtn.setAttribute('aria-pressed', String(isFlipped));
    if (activeView === 'seal') {
      flipBtn.textContent = isFlipped ? t('Show Seal Front', '表面を表示') : t('Flip to Ura-Seal', '裏面へフリップ');
    } else {
      flipBtn.textContent = isFlipped ? t('Show Card Front', '台紙・表を表示') : t('Flip Card Front ↔ Back', '台紙を表裏フリップ');
    }
  };

  const renderShowcase = () => {
    const s = stickers[ui.activeIdx] || stickers[0];
    if (!s) return;
    dlg.dataset.backdrop = activeBackdrop;
    stageEl.dataset.view = activeView;
    syncBrandingAndMeta();

    const sealFront = renderStickerSVG(s, 'pres79sf-', { includeBackdrop: true, includeGuides: false, includeArt: true });
    const sealBack = renderStickerBackSVG(s, 'pres79sb-', {
      includeBleed: false,
      includeGuides: false,
      showPeelSlit: ui.stickerBackSlit !== false,
      stockKey: ui.stickerBackStock || 'washi',
    });
    const cardFront = renderCardFrontSVG('pres79cf-', {
      plate26: s,
      includeBleed: false,
      includeGuides: false,
      includeCropMarks: false,
      showSleeve: Boolean(card && card.previewSleeve),
      deskPreview: true,
    });
    const cardBack = renderCardBackSVG('pres79cb-', {
      plate26: s,
      includeBleed: false,
      includeGuides: false,
      includeCropMarks: false,
    });

    if (activeView === 'seal') {
      stageEl.innerHTML = `
        <div class="pres79-hero-scene">
          <div class="pres79-flip-card pres79-seal-hero pres79-tilt-target${isFlipped ? ' is-flipped79' : ''}" data-click-flip="1" title="${escXml(t('Move pointer for foil tilt · Click to flip', 'ポインターで箔チルト・クリックで表裏反転'))}">
            <div class="pres79-flip-inner">
              <div class="pres79-face pres79-front">
                ${sealFront}
                <div class="pres79-foil-glare" aria-hidden="true"></div>
              </div>
              <div class="pres79-face pres79-back">
                ${sealBack}
              </div>
            </div>
          </div>
          <p class="pres79-hint">${escXml(t('Move cursor across the seal for holographic foil tilt · Click to flip front ↔ ura-seal back', 'シール上でカーソルを動かすと箔が輝きます・クリックで表裏を反転'))}</p>
        </div>`;
    } else if (activeView === 'card') {
      stageEl.innerHTML = `
        <div class="pres79-hero-scene">
          <div class="pres79-flip-card pres79-card-hero pres79-tilt-target${isFlipped ? ' is-flipped79' : ''}" data-click-flip="1" title="${escXml(t('Click card to flip Front ↔ Back', 'クリックで台紙の表裏を反転'))}">
            <div class="pres79-flip-inner">
              <div class="pres79-face pres79-front">
                ${cardFront}
                <div class="pres79-foil-glare" aria-hidden="true"></div>
              </div>
              <div class="pres79-face pres79-back">
                ${cardBack}
              </div>
            </div>
          </div>
          <p class="pres79-hint">${escXml(t('Click card or press Space to flip Front ↔ Back · Move cursor for sleeve gloss', 'クリックまたは Space で表裏反転・カーソルでスリーブ光沢'))}</p>
        </div>`;
    } else if (activeView === 'packaging') {
      const hdrSvg = renderHeaderCardSVG('pres79h-', { viewMode: 'folded-front', includeGuides: false, includeBleed: false });
      const ofSvg = renderOfudaStripSVG('pres79o-', { includeGuides: false, includeBleed: false });
      stageEl.innerHTML = `
        <div class="pres79-pack-grid">
          <figure class="pres79-pack-item pres79-pack-header">
            <div class="pres79-specimen pres79-tilt-target">${hdrSvg}<div class="pres79-foil-glare" aria-hidden="true"></div></div>
            <figcaption>${escXml(t('Folded Bag Header Card', '袋入りヘッダーカード'))}</figcaption>
          </figure>
          <figure class="pres79-pack-item pres79-pack-seal">
            <div class="pres79-specimen pres79-tilt-target">${sealFront}<div class="pres79-foil-glare" aria-hidden="true"></div></div>
            <figcaption>${escXml(t('Companion Prism Seal', '付属プリズムシール'))}</figcaption>
          </figure>
          <figure class="pres79-pack-item pres79-pack-ofuda">
            <div class="pres79-specimen pres79-tilt-target">${ofSvg}</div>
            <figcaption>${escXml(t('Ofuda Sealing Strip', '御札・封印帯'))}</figcaption>
          </figure>
        </div>`;
    } else {
      const hdrSvg = renderHeaderCardSVG('pres79sh-', { viewMode: 'folded-front', includeGuides: false, includeBleed: false });
      const ofSvg = renderOfudaStripSVG('pres79so-', { includeGuides: false, includeBleed: false });
      stageEl.innerHTML = `
        <div class="pres79-suite-grid">
          <figure class="pres79-suite-item pres79-suite-seal">
            <div class="pres79-specimen pres79-tilt-target">${sealFront}<div class="pres79-foil-glare" aria-hidden="true"></div></div>
            <figcaption><span class="plate-num71" lang="ja">第壱版</span> ${escXml(t('Seal Front', 'シール表'))}</figcaption>
          </figure>
          <figure class="pres79-suite-item pres79-suite-card">
            <div class="pres79-specimen pres79-tilt-target">${cardFront}<div class="pres79-foil-glare" aria-hidden="true"></div></div>
            <figcaption><span class="plate-num71" lang="ja">第弐版</span> ${escXml(t('Card Front', '台紙表'))}</figcaption>
          </figure>
          <figure class="pres79-suite-item pres79-suite-cardback">
            <div class="pres79-specimen pres79-tilt-target">${cardBack}</div>
            <figcaption><span class="plate-num71" lang="ja">第参版</span> ${escXml(t('Card Back', '台紙裏'))}</figcaption>
          </figure>
          <figure class="pres79-suite-item pres79-suite-header">
            <div class="pres79-specimen pres79-tilt-target">${hdrSvg}</div>
            <figcaption><span class="plate-num71" lang="ja">第肆版</span> ${escXml(t('Header Card', 'ヘッダー'))}</figcaption>
          </figure>
          <figure class="pres79-suite-item pres79-suite-ofuda">
            <div class="pres79-specimen pres79-tilt-target">${ofSvg}</div>
            <figcaption><span class="plate-num71" lang="ja">第伍版</span> ${escXml(t('Ofuda Strip', '御札帯'))}</figcaption>
          </figure>
        </div>`;
    }

    const clickFlip = stageEl.querySelector('[data-click-flip="1"]');
    if (clickFlip) {
      clickFlip.onclick = () => {
        isFlipped = !isFlipped;
        clickFlip.classList.toggle('is-flipped79', isFlipped);
        syncBrandingAndMeta();
      };
    }

    if (autoTilt) startAutoTiltLoop();
  };

  const stepCharacter = (delta) => {
    if (stickers.length < 2) return;
    ui.activeIdx = (ui.activeIdx + delta + stickers.length) % stickers.length;
    if (typeof syncActiveCardBinding === 'function') syncActiveCardBinding();
    isFlipped = false;
    renderShowcase();
  };

  // Interactive foil tilt on pointer move over showcase stage
  stageEl.addEventListener('pointermove', (e) => {
    if (autoTilt) return;
    const rect = stageEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const ry = (nx - 0.5) * 24;
    const rx = (0.5 - ny) * 18;
    applyTiltToNodes(rx, ry, nx * 100, ny * 100);
  });
  stageEl.addEventListener('pointerleave', () => {
    if (!autoTilt) resetTiltNodes();
  });

  q('presViewTabs79').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-pview]');
    if (!btn) return;
    activeView = btn.dataset.pview;
    isFlipped = false;
    q('presViewTabs79').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    renderShowcase();
  });

  q('btnPresPrev79').onclick = () => stepCharacter(-1);
  q('btnPresNext79').onclick = () => stepCharacter(1);

  q('btnPresFlip79').onclick = () => {
    if (activeView !== 'card' && activeView !== 'seal') return;
    isFlipped = !isFlipped;
    const cardNode = stageEl.querySelector('.pres79-flip-card');
    if (cardNode) cardNode.classList.toggle('is-flipped79', isFlipped);
    syncBrandingAndMeta();
  };

  q('btnPresAutoTilt79').onclick = () => {
    autoTilt = !autoTilt;
    q('btnPresAutoTilt79').setAttribute('aria-pressed', String(autoTilt));
    if (autoTilt) startAutoTiltLoop();
    else {
      stopAutoTilt();
      resetTiltNodes();
    }
  };

  q('selPresBackdrop79').onchange = (e) => {
    activeBackdrop = e.target.value;
    dlg.dataset.backdrop = activeBackdrop;
  };

  q('chkPresBrand79').onchange = (e) => {
    showBranding = e.target.checked;
    writeStudioPref('presentBranding79', showBranding);
    syncBrandingAndMeta();
  };

  q('btnPresExport79').onclick = async () => {
    const btn = q('btnPresExport79');
    btn.disabled = true;
    try {
      await exportPresentationImage79({
        plateIdx: ui.activeIdx,
        view: activeView,
        flipped: isFlipped,
        branding: showBranding,
        backdrop: activeBackdrop,
        format: q('selPresExportFmt79').value,
      });
      toast(t('Exported presentation PNG', 'プレゼン画像をPNGで書き出しました'));
    } catch (err) {
      toast(t('Presentation export failed', '書き出しに失敗しました') + ': ' + ((err && err.message) || 'error'));
    } finally {
      btn.disabled = false;
    }
  };

  q('btnPresFullscreen79').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (dlg.requestFullscreen) await dlg.requestFullscreen();
    } catch {}
  };

  q('btnPresClose79').onclick = () => dlg.close();

  dlg.addEventListener('keydown', (e) => {
    e.stopPropagation();
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepCharacter(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepCharacter(1);
    } else if ((e.key === ' ' || e.key === 'f' || e.key === 'F') && (activeView === 'card' || activeView === 'seal')) {
      e.preventDefault();
      q('btnPresFlip79').click();
    }
  });

  dlg.onclose = () => {
    stopAutoTilt();
    if (document.fullscreenElement === dlg) {
      try { document.exitFullscreen(); } catch {}
    }
    dlg.remove();
    if (typeof syncAllControls === 'function') syncAllControls();
    if (typeof renderStage === 'function') renderStage();
  };

  dlg.showModal();
  renderShowcase();
}
