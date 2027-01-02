'use strict';

// square prism seal svg generator (48mm classic, 52mm big seal, 60mm jumbo)
// fun fact: original lotte bikkuriman prism stickers used a square-grid foil pattern
function isClearSurface(sticker) {
  return !sticker.backdrop || ['transparent', 'checker'].includes(sticker.backdrop);
}

// Holographic Foil Editor overlay & selective reflective mask (v41.48)
function applyFoilEditor48(idPrefix, baseSvg, stickerObj) {
  const fe = stickerObj && stickerObj.foilEditor48;
  if (!baseSvg || !fe || !fe.enabled) return baseSvg;
  const fid = idPrefix + 'fe48';
  const cell = Math.max(12, Math.min(120, Number(fe.cellSize) || 36));
  const half = +(cell / 2).toFixed(1);
  const angle = Math.max(0, Math.min(360, Number(fe.angle) || 0));
  const dir = fe.direction || 'linear';
  const rainbow = Math.max(0, Math.min(100, fe.rainbowIntensity != null ? Number(fe.rainbowIntensity) : 65));
  const cov = fe.coverageMode || 'full';
  const lx = Math.max(0, Math.min(100, fe.lightX != null ? Number(fe.lightX) : 34));
  const ly = Math.max(0, Math.min(100, fe.lightY != null ? Number(fe.lightY) : 28));
  const customMaskHref = fe.customMaskAssetId && typeof getArtAsset === 'function' ? getArtAsset(fe.customMaskAssetId) : '';

  const rad = (angle * Math.PI) / 180;
  const gx1 = +(50 - Math.cos(rad) * 50).toFixed(1);
  const gy1 = +(50 - Math.sin(rad) * 50).toFixed(1);
  const gx2 = +(50 + Math.cos(rad) * 50).toFixed(1);
  const gy2 = +(50 + Math.sin(rad) * 50).toFixed(1);
  const rainOp = +(rainbow / 100 * 0.78).toFixed(2);

  const gradDef =
    dir === 'radial'
      ? `<radialGradient id="${fid}RainG" cx="${lx}%" cy="${ly}%" r="72%">
          <stop offset="0%" stop-color="#fff8d6" stop-opacity="${rainOp}"/>
          <stop offset="28%" stop-color="#ff4fd8" stop-opacity="${rainOp}"/>
          <stop offset="56%" stop-color="#38bdf8" stop-opacity="${rainOp}"/>
          <stop offset="82%" stop-color="#a3e635" stop-opacity="${rainOp}"/>
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="${rainOp}"/>
        </radialGradient>`
      : `<linearGradient id="${fid}RainG" x1="${gx1}%" y1="${gy1}%" x2="${gx2}%" y2="${gy2}%">
          <stop offset="0%" stop-color="#ff3d7f" stop-opacity="${rainOp}"/>
          <stop offset="22%" stop-color="#ffbe0b" stop-opacity="${rainOp}"/>
          <stop offset="46%" stop-color="#22d3ee" stop-opacity="${rainOp}"/>
          <stop offset="72%" stop-color="#a855f7" stop-opacity="${rainOp}"/>
          <stop offset="100%" stop-color="#ff3d7f" stop-opacity="${rainOp}"/>
        </linearGradient>`;

  let maskDef = '';
  let maskAttr = '';
  if (cov !== 'full') {
    let maskBody = '<rect width="1000" height="1000" fill="#ffffff"/>';
    if (cov === 'border-only') {
      maskBody = '<rect width="1000" height="1000" fill="#ffffff"/><rect x="135" y="135" width="730" height="730" rx="28" fill="#000000"/>';
    } else if (cov === 'center-only') {
      maskBody = '<rect width="1000" height="1000" fill="#000000"/><circle cx="500" cy="500" r="365" fill="#ffffff"/>';
    } else if (cov === 'vignette') {
      maskBody = `<radialGradient id="${fid}VigG" cx="50%" cy="50%" r="55%"><stop offset="35%" stop-color="#000000"/><stop offset="100%" stop-color="#ffffff"/></radialGradient><rect width="1000" height="1000" fill="url(#${fid}VigG)"/>`;
    } else if (cov === 'diagonal-band') {
      maskBody = `<rect width="1000" height="1000" fill="#000000"/><g transform="rotate(${angle} 500 500)"><rect x="-100" y="320" width="1200" height="360" fill="#ffffff"/></g>`;
    } else if (cov === 'custom-mask' && customMaskHref) {
      maskBody = `<rect width="1000" height="1000" fill="#000000"/><image href="${customMaskHref}" x="0" y="0" width="1000" height="1000" preserveAspectRatio="xMidYMid slice"/>`;
    }
    maskDef = `<mask id="${fid}CovMask" maskUnits="userSpaceOnUse">${maskBody}</mask>`;
    maskAttr = ` mask="url(#${fid}CovMask)"`;
  }

  return `<g class="foil-editor-layer48" data-foil-cell="${cell}" data-foil-angle="${angle}" data-foil-dir="${dir}" data-foil-rainbow="${rainbow}" data-foil-coverage="${cov}" data-foil-light="${lx},${ly}">
    <defs>
      <pattern id="${fid}PrismPat" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})">
        <polygon points="${half},0 ${cell},${half} ${half},${cell} 0,${half}" fill="#ffffff" fill-opacity="0.16" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1"/>
        <path d="M0,0 L${cell},${cell} M${cell},0 L0,${cell}" stroke="#000000" stroke-opacity="0.12" stroke-width="0.9"/>
      </pattern>
      ${gradDef}
      <radialGradient id="${fid}LightG" cx="${lx}%" cy="${ly}%" r="48%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.68"/>
        <stop offset="45%" stop-color="#fff4c4" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
      ${maskDef}
    </defs>
    ${baseSvg}
    <g${maskAttr}>
      <rect width="1000" height="1000" fill="url(#${fid}PrismPat)"/>
      <rect width="1000" height="1000" fill="url(#${fid}RainG)" style="mix-blend-mode:color-dodge"/>
      <rect width="1000" height="1000" fill="url(#${fid}LightG)" style="mix-blend-mode:screen"/>
    </g>
  </g>`;
}

function buildStickerBackdropSVG(idPrefix, backdrop, col1, holoStyle, stickerObj) {
  let rawBackdrop = buildStickerBackdropBaseSVG(idPrefix, backdrop, col1, holoStyle, stickerObj);
  const styleKey = holoStyle || 'prism';
  if (
    backdrop === 'holo' &&
    rawBackdrop &&
    stickerObj &&
    stickerObj.foilLift38 != null &&
    !Object.hasOwn(FOIL_STOCK_NAMES, styleKey)
  ) {
    const liftVal = clampNumber(stickerObj.foilLift38, 0, 100, 20);
    if (liftVal > 20) {
      const op = (((liftVal - 20) / 80) * 0.85).toFixed(3);
      rawBackdrop = `<g id="${idPrefix}backdrop-bright"><defs><radialGradient id="${idPrefix}lift42" cx=".5" cy=".54" r=".52"><stop stop-color="#fffdf3"/><stop offset=".45" stop-color="#fffdf3" stop-opacity=".9"/><stop offset="1" stop-color="#fffdf3" stop-opacity="0"/></radialGradient></defs>${rawBackdrop}<rect width="1000" height="1000" fill="url(#${idPrefix}lift42)" opacity="${op}"/></g>`;
    } else if (liftVal < 20) {
      const op = (((20 - liftVal) / 20) * 0.42).toFixed(3);
      rawBackdrop = `<g id="${idPrefix}backdrop-bright">${rawBackdrop}<rect width="1000" height="1000" fill="#0c0d11" opacity="${op}"/></g>`;
    }
  }
  if (backdrop === 'holo' && stickerObj && stickerObj.foilEditor48 && stickerObj.foilEditor48.enabled) {
    return applyFoilEditor48(idPrefix, rawBackdrop, stickerObj);
  }
  return rawBackdrop;
}
function buildStickerBackdropBaseSVG(idPrefix, backdrop, col1, holoStyle, stickerObj) {
  if (!backdrop || backdrop === 'checker' || backdrop === 'transparent') return '';
  if (backdrop === 'white')
    return `<rect id="${idPrefix}backdrop" width="1000" height="1000" fill="#ffffff"/>`;
  if (backdrop === 'black')
    return `<rect id="${idPrefix}backdrop" width="1000" height="1000" fill="#0d0e11"/>`;
  if (backdrop === 'mat') {
    return `<g id="${idPrefix}backdrop"><rect width="1000" height="1000" fill="#113a31"/><rect width="1000" height="1000" fill="url(#${idPrefix}matGrid)"/></g>`;
  }
  const style = holoStyle || 'prism';
  if (style === 'custom21' && getArtAsset(stickerObj?.foilAsset21))
    return renderCustomFoilTile(stickerObj, idPrefix);
  const hue = hexToHue(stickerObj?.foilTint30 || col1);
  if (Object.hasOwn(FOIL_STOCK_NAMES, style))
    return renderFoilStockSvg(idPrefix, style, stickerObj?.foilLift38);
  if (Object.hasOwn(extraFoils, style)) return pressFoil(idPrefix, style);

  if (style === 'cosmos') {
    let stars = '';
    let seed = 4201;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 180; i++) {
      const x = (rand() * 1000).toFixed(1);
      const y = (rand() * 1000).toFixed(1);
      const r = (1.2 + rand() * 3.8).toFixed(1);
      const sh = (hue + Math.round(rand() * 240)) % 360;
      const op = (0.35 + rand() * 0.65).toFixed(2);
      if (i % 9 === 0) {
        const s = (4 + rand() * 8).toFixed(1);
        stars += `<path d="M${x},${(+y - +s).toFixed(1)} L${x},${(+y + +s).toFixed(1)} M${(+x - +s).toFixed(1)},${y} L${(+x + +s).toFixed(1)},${y}" stroke="hsl(${sh},95%,86%)" stroke-width="1.6" opacity="${op}"/>`;
      } else {
        stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="hsl(${sh},92%,78%)" opacity="${op}"/>`;
      }
    }
    return `<g id="${idPrefix}backdrop">
      <rect width="1000" height="1000" fill="#101223"/>
      <radialGradient id="${idPrefix}cosNeb1" cx="30%" cy="32%" r="55%"><stop offset="0%" stop-color="hsl(${hue},85%,52%)" stop-opacity="0.62"/><stop offset="100%" stop-color="#101223" stop-opacity="0"/></radialGradient>
      <radialGradient id="${idPrefix}cosNeb2" cx="74%" cy="68%" r="52%"><stop offset="0%" stop-color="hsl(${(hue + 140) % 360},85%,52%)" stop-opacity="0.55"/><stop offset="100%" stop-color="#101223" stop-opacity="0"/></radialGradient>
      <rect width="1000" height="1000" fill="url(#${idPrefix}cosNeb1)"/>
      <rect width="1000" height="1000" fill="url(#${idPrefix}cosNeb2)"/>
      <g>${stars}</g>
      <rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/>
    </g>`;
  }

  if (style === 'radiant') {
    return `<g id="${idPrefix}backdrop">
      <rect width="1000" height="1000" fill="url(#${idPrefix}rainbowGrad)"/>
      <pattern id="${idPrefix}radHatch" width="22" height="22" patternUnits="userSpaceOnUse">
        <path d="M0,0 L22,22 M22,0 L0,22" stroke="rgba(255,255,255,0.42)" stroke-width="2.2"/>
        <path d="M0,11 L22,11 M11,0 L11,22" stroke="rgba(10,10,14,0.22)" stroke-width="1.2"/>
      </pattern>
      <rect width="1000" height="1000" fill="url(#${idPrefix}radHatch)"/>
      <rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/>
    </g>`;
  }

  if (style === 'reverse') {
    return `<g id="${idPrefix}backdrop">
      <rect width="1000" height="1000" fill="url(#${idPrefix}silverFoilGrad)"/>
      <rect width="1000" height="1000" fill="url(#${idPrefix}rainbowGrad)" opacity="0.32"/>
      <rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/>
    </g>`;
  }

  if (style === 'secret-gold') {
    return `<g id="${idPrefix}backdrop">
      <rect width="1000" height="1000" fill="url(#${idPrefix}goldFoilGrad)"/>
      <pattern id="${idPrefix}secGoldPat" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect x="0" y="0" width="28" height="28" fill="none" stroke="rgba(255,248,210,0.4)" stroke-width="1.6"/>
        <circle cx="14" cy="14" r="3" fill="rgba(122,82,12,0.32)"/>
      </pattern>
      <rect width="1000" height="1000" fill="url(#${idPrefix}secGoldPat)"/>
      <rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/>
    </g>`;
  }

  if (style === 'rainbow') {
    return `<g id="${idPrefix}backdrop">
      <rect width="1000" height="1000" fill="url(#${idPrefix}rainbowGrad)"/>
      <rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/>
    </g>`;
  }

  if (style === 'gold' || style === 'silver') {
    const gradId = style === 'gold' ? `${idPrefix}goldFoilGrad` : `${idPrefix}silverFoilGrad`;
    let lines = '';
    for (let y = 0; y < 1000; y += 6) {
      const op = (0.04 + ((y * 17) % 9) * 0.012).toFixed(3);
      lines += `<line x1="0" y1="${y}" x2="1000" y2="${y}" stroke="${style === 'gold' ? '#fff7d1' : '#ffffff'}" stroke-width="1.5" opacity="${op}"/>`;
    }
    return `<g id="${idPrefix}backdrop">
      <rect width="1000" height="1000" fill="url(#${gradId})"/>
      <g>${lines}</g>
      <rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/>
    </g>`;
  }

  if (style === 'cracked') {
    const cols = 6,
      rows = 6;
    const cw = 1000 / cols,
      ch = 1000 / rows;
    const pts = [];
    for (let r = 0; r <= rows; r++) {
      const row = [];
      for (let c = 0; c <= cols; c++) {
        const jitterX = c === 0 || c === cols ? 0 : (((r * 73 + c * 137) % 100) - 50) * 0.85;
        const jitterY = r === 0 || r === rows ? 0 : (((r * 191 + c * 53) % 100) - 50) * 0.85;
        row.push([+(c * cw + jitterX).toFixed(1), +(r * ch + jitterY).toFixed(1)]);
      }
      pts.push(row);
    }
    let shards = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p00 = pts[r][c],
          p10 = pts[r][c + 1],
          p01 = pts[r + 1][c],
          p11 = pts[r + 1][c + 1];
        const h1 = (hue + ((r * 41 + c * 67) % 120) - 60 + 360) % 360;
        const l1 = 36 + ((r * 7 + c * 11) % 5) * 9;
        const h2 = (hue + ((r * 83 + c * 29) % 120) - 60 + 360) % 360;
        const l2 = 34 + ((r * 5 + c * 13) % 5) * 9;
        shards += `<polygon points="${p00[0]},${p00[1]} ${p10[0]},${p10[1]} ${p11[0]},${p11[1]}" fill="hsl(${h1},82%,${l1}%)" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>`;
        shards += `<polygon points="${p00[0]},${p00[1]} ${p11[0]},${p11[1]} ${p01[0]},${p01[1]}" fill="hsl(${h2},82%,${l2}%)" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>`;
      }
    }
    return `<g id="${idPrefix}backdrop">${shards}<rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/></g>`;
  }

  if (style === 'glitter') {
    let specks = '';
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 320; i++) {
      const x = (rand() * 1000).toFixed(1);
      const y = (rand() * 1000).toFixed(1);
      const r = (1.8 + rand() * 4.2).toFixed(1);
      const h = (hue + Math.round((rand() - 0.5) * 140) + 360) % 360;
      const l = 55 + Math.round(rand() * 38);
      specks += `<circle cx="${x}" cy="${y}" r="${r}" fill="hsl(${h},90%,${l}%)" opacity="${(0.45 + rand() * 0.55).toFixed(2)}"/>`;
    }
    return `<g id="${idPrefix}backdrop">
      <rect width="1000" height="1000" fill="hsl(${hue},48%,26%)"/>
      <g>${specks}</g>
      <rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/>
    </g>`;
  }

  // Default: Classic Square Prism
  let rects = '';
  const cols = 12;
  const cell = 1000 / cols;
  for (let r = 0; r < cols; r++) {
    for (let c = 0; c < cols; c++) {
      const h = (hue + ((r * 19 + c * 29) % 55) - 25 + 360) % 360;
      const l = 32 + ((r * 3 + c * 5) % 4) * 10;
      rects += `<rect x="${(c * cell).toFixed(1)}" y="${(r * cell).toFixed(1)}" width="${(cell + 0.8).toFixed(1)}" height="${(cell + 0.8).toFixed(1)}" fill="hsl(${h},82%,${l}%)"/>`;
    }
  }
  return `<g id="${idPrefix}backdrop">${rects}<rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/></g>`;
}

// These are printed colour ramps. Keep the underlying solid inks for other layers.
const borderRamps = {
  nishiki: ['錦','Nishiki',['#a51b38','#ed7735','#f4cd67','#318575','#294073','#933d73']],
  raden: ['螺鈿','Raden',['#163c49','#7ad5c9','#f9ebd9','#ac95cc','#5088a6','#153443']],
  kinpaku: ['金箔','Kinpaku',['#946013','#eabd54','#fff3b3','#ce932e','#f6dc85','#a66b15']],
  ginpaku: ['銀箔','Ginpaku',['#656e80','#c2ccda','#ffffff','#8c99a9','#e7ecf0','#717888']],
  yuyake: ['夕焼け','Yūyake',['#a92c39','#ed5631','#f39436','#ffdf82']],
  fuji: ['藤','Fuji',['#453783','#9775b8','#e4cbee','#8b91d2','#283b72']],
  kyokko: ['極光','Kyokkō',['#fa517e','#ffdf72','#68efbd','#68c6fa','#a982f4','#f695de']],
  dohaku: ['銅箔','Dōhaku',['#8a3b1b','#e89a6b','#ffe4c2','#a9522c','#efab80']]
};
const borderDirections = [[0,0,1,0],[0,0,1,1],[0,0,0,1],[1,0,0,1]];
function borderFinish(s,key) {
  const legacy = key === 'gold' && ({'gold-grad':'kinpaku','silver-grad':'ginpaku',
    'rainbow-grad':'kyokko','copper-grad':'dohaku'})[s.borderFill];
  if (legacy && Object.hasOwn(borderRamps,legacy)) return {preset:legacy,dir:1,legacy:true};
  const value = s.borderFinishes?.[key];
  if (!value) return null;
  if (typeof value.preset === 'string' && Object.hasOwn(borderRamps,value.preset))
    return {preset:value.preset,dir:1};
  if (![value.from,value.to].every(col => typeof col === 'string' && /^#[a-f0-9]{6}$/i.test(col))) return null;
  return {from:value.from,to:value.to,dir:[0,1,2,3].includes(value.dir) ? value.dir : 1};
}
function borderStops(f) {
  return f.preset ? borderRamps[f.preset][2] : [f.from,f.to];
}
function borderPaints(s,prefix,outer,side,cornerSize,keepLegacy=false) {
  const defs = [];
  function paint(key,corner=false) {
    const f = borderFinish(s,key);
    if (!f || (f.legacy && keepLegacy)) return s[key];
    const id = prefix+'ink-'+key;
    const size = corner ? cornerSize : side-2*outer;
    const [x1,y1,x2,y2] = borderDirections[f.dir].map(n=>outer+n*size);
    const stops = borderStops(f).map((col,i,a)=>
      `<stop offset="${i/(a.length-1)}" stop-color="${col}"/>`).join('');
    defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops}</linearGradient>`);
    return `url(#${id})`;
  }
  const gold = paint('gold'), accent = paint('accent');
  const corners = {...s,cornerInk:paint('cornerInk',true),cornerInlayCol:paint('cornerInlayCol',true),
    cornerAccent:paint('cornerAccent',true)};
  return {gold,accent,corners,defs:defs.join('')};
}

// Colour the whole band through its motif so the ramp does not restart on each tile.
function paintBorderBand(id,markup,ink,side) {
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${side}" height="${side}">${markup}</mask>
    <rect width="${side}" height="${side}" stroke="none" fill="${ink}" mask="url(#${id})"/>`;
}

// Preserve the shared motif for old projects; define extra motifs only for overridden corners.
function buildStickerCornerSVG(c, outer, b, bw, kl) {
  c = {...c, gold:c.cornerInk ?? c.gold, accent:c.cornerAccent ?? c.accent};
  const cStyle = c.cornerStyle && c.cornerStyle !== 'match' ? c.cornerStyle : c.borderStyle;
  if (cStyle === 'none') return '';
  const inlay = c.bare32
    ? ''
    : c.cornerInlay
      ? `<rect x="${outer}" y="${outer}" width="${b}" height="${b}" fill="${c.cornerInlayCol}" stroke="${c.gold}" stroke-width="${kl}"/>`
      : `<rect x="${outer}" y="${outer}" width="${b}" height="${b}" fill="#0c0d10" stroke="${c.gold}" stroke-width="${kl}"/>`;

  if (cStyle === 'blank') return inlay;
  const x0 = outer + b * 0.14;
  const y0 = outer + b * 0.14;
  const s = b * 0.72;
  const sw = Math.max(4, bw * 5.2);

  if (Object.hasOwn(MOTIF_PATHS, cStyle))
    return `${inlay}<g transform="translate(${x0} ${y0}) scale(${s / 100})">${renderMotifSvg(cStyle, c.gold)}</g>`;
  if (cStyle === 'raimon') {
    return `<g>${inlay}
      <path d="M${x0.toFixed(1)},${(y0 + s).toFixed(1)} V${y0.toFixed(1)} H${(x0 + s).toFixed(1)} V${(y0 + s * 0.82).toFixed(1)} H${(x0 + s * 0.2).toFixed(1)} V${(y0 + s * 0.2).toFixed(1)} H${(x0 + s * 0.78).toFixed(1)} V${(y0 + s * 0.62).toFixed(1)} H${(x0 + s * 0.4).toFixed(1)} V${(y0 + s * 0.42).toFixed(1)}" fill="none" stroke="${c.gold}" stroke-width="${sw.toFixed(1)}" stroke-linecap="square"/>
    </g>`;
  }

  if (cStyle === 'kikko') {
    const cx = outer + b / 2,
      cy = outer + b / 2,
      r = b * 0.36;
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return `<g>${inlay}
      <polygon points="${pts.join(' ')}" fill="none" stroke="${c.gold}" stroke-width="${sw.toFixed(1)}"/>
      <path d="M${cx},${cy} L${cx},${(cy - r).toFixed(1)} M${cx},${cy} L${(cx + r * 0.866).toFixed(1)},${(cy + r * 0.5).toFixed(1)} M${cx},${cy} L${(cx - r * 0.866).toFixed(1)},${(cy + r * 0.5).toFixed(1)}" stroke="${c.gold}" stroke-width="${(sw * 0.75).toFixed(1)}"/>
    </g>`;
  }

  if (cStyle === 'asanoha') {
    const cx = outer + b / 2,
      cy = outer + b / 2,
      r = b * 0.38;
    return `<g>${inlay}
      <polygon points="${cx},${(cy - r).toFixed(1)} ${(cx + r).toFixed(1)},${cy} ${cx},${(cy + r).toFixed(1)} ${(cx - r).toFixed(1)},${cy}" fill="none" stroke="${c.gold}" stroke-width="${(sw * 0.85).toFixed(1)}"/>
      <line x1="${cx}" y1="${(cy - r).toFixed(1)}" x2="${cx}" y2="${(cy + r).toFixed(1)}" stroke="${c.gold}" stroke-width="${(sw * 0.65).toFixed(1)}"/>
      <line x1="${(cx - r).toFixed(1)}" y1="${cy}" x2="${(cx + r).toFixed(1)}" y2="${cy}" stroke="${c.gold}" stroke-width="${(sw * 0.65).toFixed(1)}"/>
      <line x1="${(cx - r * 0.7).toFixed(1)}" y1="${(cy - r * 0.7).toFixed(1)}" x2="${(cx + r * 0.7).toFixed(1)}" y2="${(cy + r * 0.7).toFixed(1)}" stroke="${c.gold}" stroke-width="${(sw * 0.55).toFixed(1)}"/>
      <line x1="${(cx + r * 0.7).toFixed(1)}" y1="${(cy - r * 0.7).toFixed(1)}" x2="${(cx - r * 0.7).toFixed(1)}" y2="${(cy + r * 0.7).toFixed(1)}" stroke="${c.gold}" stroke-width="${(sw * 0.55).toFixed(1)}"/>
    </g>`;
  }

  if (cStyle === 'hanabishi') {
    return `<g>${inlay}${buildCutlerEmblemSVG('hanabishi', outer + b / 2, outer + b / 2, b * 0.4, c.gold, c.accent, '#0c0d10')}</g>`;
  }

  if (cStyle === 'shippo') {
    const cx = outer + b / 2,
      cy = outer + b / 2,
      r = b * 0.34;
    return `<g>${inlay}
      <circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="${c.gold}" stroke-width="${(sw * 0.85).toFixed(1)}"/>
      <path d="M${(cx - r).toFixed(1)},${cy} Q${cx},${(cy - r * 0.5).toFixed(1)} ${(cx + r).toFixed(1)},${cy} Q${cx},${(cy + r * 0.5).toFixed(1)} ${(cx - r).toFixed(1)},${cy} Z" fill="none" stroke="${c.gold}" stroke-width="${(sw * 0.65).toFixed(1)}"/>
      <path d="M${cx},${(cy - r).toFixed(1)} Q${(cx + r * 0.5).toFixed(1)},${cy} ${cx},${(cy + r).toFixed(1)} Q${(cx - r * 0.5).toFixed(1)},${cy} ${cx},${(cy - r).toFixed(1)} Z" fill="none" stroke="${c.gold}" stroke-width="${(sw * 0.65).toFixed(1)}"/>
    </g>`;
  }

  if (cStyle === 'seigaiha') {
    const x1 = outer + b,
      y1 = outer + b;
    return `<g>${inlay}
      <path d="M${outer},${(outer + b * 0.85).toFixed(1)} A${(b * 0.85).toFixed(1)},${(b * 0.85).toFixed(1)} 0 0,1 ${(outer + b * 0.85).toFixed(1)},${outer}" fill="none" stroke="${c.gold}" stroke-width="${(sw * 0.85).toFixed(1)}"/>
      <path d="M${outer},${(outer + b * 0.6).toFixed(1)} A${(b * 0.6).toFixed(1)},${(b * 0.6).toFixed(1)} 0 0,1 ${(outer + b * 0.6).toFixed(1)},${outer}" fill="none" stroke="${c.gold}" stroke-width="${(sw * 0.75).toFixed(1)}"/>
      <path d="M${outer},${(outer + b * 0.35).toFixed(1)} A${(b * 0.35).toFixed(1)},${(b * 0.35).toFixed(1)} 0 0,1 ${(outer + b * 0.35).toFixed(1)},${outer}" fill="none" stroke="${c.gold}" stroke-width="${(sw * 0.65).toFixed(1)}"/>
      <circle cx="${(x1 - b * 0.24).toFixed(1)}" cy="${(y1 - b * 0.24).toFixed(1)}" r="${(b * 0.09).toFixed(1)}" fill="${c.gold}"/>
    </g>`;
  }

  if (cStyle === 'meiji') {
    return `<g>${inlay}
      <path d="M${(outer + b * 0.14).toFixed(1)},${(outer + b * 0.88).toFixed(1)} C${(outer + b * 0.14).toFixed(1)},${(outer + b * 0.26).toFixed(1)} ${(outer + b * 0.26).toFixed(1)},${(outer + b * 0.14).toFixed(1)} ${(outer + b * 0.88).toFixed(1)},${(outer + b * 0.14).toFixed(1)}" fill="none" stroke="${c.gold}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round"/>
      <path d="M${(outer + b * 0.32).toFixed(1)},${(outer + b * 0.78).toFixed(1)} Q${(outer + b * 0.44).toFixed(1)},${(outer + b * 0.34).toFixed(1)} ${(outer + b * 0.82).toFixed(1)},${(outer + b * 0.44).toFixed(1)}" fill="none" stroke="${c.gold}" stroke-width="${(sw * 0.75).toFixed(1)}" stroke-linecap="round"/>
      <circle cx="${(outer + b * 0.42).toFixed(1)}" cy="${(outer + b * 0.42).toFixed(1)}" r="${(b * 0.09).toFixed(1)}" fill="${c.gold}"/>
    </g>`;
  }

  if (cStyle === 'tatewaku' || cStyle === 'kakutsunagi') {
    const lines =
      cStyle === 'tatewaku'
        ? 'M28 1Q-3 50 28 99M72 1Q103 50 72 99M42 1Q14 50 42 99M58 1Q86 50 58 99'
        : 'M0 33H33V0M67 0V33H100M0 67H33V100M67 100V67H100M40 40H60V60H40Z';
    return `<g>${inlay}<g transform="translate(${x0} ${y0}) scale(${s / 100})"><path d="${lines}" fill="none" stroke="${c.gold}" stroke-width="7"/>${cStyle === 'tatewaku' ? `<circle cx="50" cy="50" r="9" fill="${c.gold}"/>` : ''}</g></g>`;
  }
  // Sayagata interlocking corner
  return `<g>${inlay}
    <path d="M${(outer + b * 0.16).toFixed(1)},${(outer + b * 0.5).toFixed(1)} H${(outer + b * 0.5).toFixed(1)} V${(outer + b * 0.16).toFixed(1)} M${(outer + b * 0.5).toFixed(1)},${(outer + b * 0.84).toFixed(1)} V${(outer + b * 0.5).toFixed(1)} H${(outer + b * 0.84).toFixed(1)}" fill="none" stroke="${c.gold}" stroke-width="${sw.toFixed(1)}" stroke-linecap="square"/>
    <rect x="${(outer + b * 0.22).toFixed(1)}" y="${(outer + b * 0.22).toFixed(1)}" width="${(b * 0.16).toFixed(1)}" height="${(b * 0.16).toFixed(1)}" fill="${c.gold}"/>
    <rect x="${(outer + b * 0.62).toFixed(1)}" y="${(outer + b * 0.62).toFixed(1)}" width="${(b * 0.16).toFixed(1)}" height="${(b * 0.16).toFixed(1)}" fill="${c.gold}"/>
  </g>`;
}

function shieldPath(pad) {
  return `M ${pad + 40},${pad + 45} Q 500,${pad} ${960 - pad},${pad + 45} L ${1000 - pad},${pad + 120} L ${1000 - pad},540 Q ${1000 - pad},${825 - pad * 0.4} 500,${1000 - pad} Q ${pad},${825 - pad * 0.4} ${pad},540 L ${pad},${pad + 120} Z`;
}

// Thick strokes collide at narrow petals and tips. Fill the space between
// contours instead, keeping both rails and their keylines separate.
function shapedBorderFrame(shape, id, trim, accent, outer, width, inner, innerWidth, keyline, paintBand) {
  const contour = pad => shape === 'shield' ? shieldPath(pad)
    : 'M' + getCustomCutPoints(shape,pad).join(' ') + 'Z';
  const band = (start,end,fill) =>
    `<path fill="${fill}" fill-rule="evenodd" d="${contour(start)} ${contour(end)}"/>`;
  const edge = Math.min(keyline,(inner-outer-width)/2);
  return `<g id="${id}border-frame">
    ${band(outer-edge,outer+width+edge,accent)}
    ${band(outer,outer+width,trim)}
    ${paintBand ? paintBand(band(outer,outer+width,'url(#'+id+'bandPat)')) : ''}
    ${band(inner-edge*0.7,inner+innerWidth+edge*0.7,accent)}
    ${band(inner,inner+innerWidth,trim)}
  </g>`;
}

function getDieCutPathData(c, inset) {
  const dcShape = c.dieCutShape || 'square';
  const pad = inset || 0;
  const sz = 1000 - pad * 2;
  if (isCustomCut(dcShape))
    return `<polygon points="${getCustomCutPoints(dcShape, pad)
      .map((p) => p.join(','))
      .join(' ')}"/>`;
  if (dcShape === 'circle') {
    return `<circle cx="500" cy="500" r="${(500 - pad).toFixed(1)}"/>`;
  }
  if (dcShape === 'octagon') {
    const k = +(290 + pad * 0.414).toFixed(1);
    return `<polygon points="${k},${pad} ${(1000 - k).toFixed(1)},${pad} ${1000 - pad},${k} ${1000 - pad},${(1000 - k).toFixed(1)} ${(1000 - k).toFixed(1)},${1000 - pad} ${k},${1000 - pad} ${pad},${(1000 - k).toFixed(1)} ${pad},${k}"/>`;
  }
  if (dcShape === 'shield') {
    return `<path d="${shieldPath(pad)}"/>`;
  }
  if (dcShape === 'ema') {
    const roofY = +(pad + 220).toFixed(1);
    const bot = +(1000 - pad - 30).toFixed(1);
    return `<polygon points="500,${pad} ${1000 - pad},${roofY} ${1000 - pad},${bot} ${pad},${bot} ${pad},${roofY}"/>`;
  }
  if (dcShape === 'diamond') {
    const mid = 500;
    const p1 = +(pad + 12).toFixed(1);
    const p2 = +(1000 - p1).toFixed(1);
    return `<polygon points="${mid},${p1} ${p2},${mid} ${mid},${p2} ${p1},${mid}"/>`;
  }
  if (dcShape === 'scallop') {
    const lobes = 16;
    const rOut = 500 - pad;
    const rIn = rOut - Math.max(18, 34 - pad * 0.08);
    let d = '';
    for (let i = 0; i < lobes; i++) {
      const a0 = (i / lobes) * Math.PI * 2;
      const aMid = ((i + 0.5) / lobes) * Math.PI * 2;
      const a1 = ((i + 1) / lobes) * Math.PI * 2;
      const x0 = (500 + Math.cos(a0) * rIn).toFixed(1);
      const y0 = (500 + Math.sin(a0) * rIn).toFixed(1);
      const xm = (500 + Math.cos(aMid) * rOut).toFixed(1);
      const ym = (500 + Math.sin(aMid) * rOut).toFixed(1);
      const x1 = (500 + Math.cos(a1) * rIn).toFixed(1);
      const y1 = (500 + Math.sin(a1) * rIn).toFixed(1);
      d += (i === 0 ? `M${x0},${y0}` : '') + `Q${xm},${ym} ${x1},${y1}`;
    }
    return `<path d="${d}Z"/>`;
  }
  if (dcShape === 'stamp') {
    const r = 24;
    const p0 = pad + r * 0.5;
    const p1 = 1000 - p0;
    const n = 9;
    const step = (p1 - p0) / n;
    let d = `M${p0.toFixed(1)},${p0.toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const mx = p0 + (i + 0.5) * step;
      const ex = p0 + (i + 1) * step;
      d += `Q${mx.toFixed(1)},${(p0 + r * 0.72).toFixed(1)} ${ex.toFixed(1)},${p0.toFixed(1)}`;
    }
    for (let i = 0; i < n; i++) {
      const my = p0 + (i + 0.5) * step;
      const ey = p0 + (i + 1) * step;
      d += `Q${(p1 - r * 0.72).toFixed(1)},${my.toFixed(1)} ${p1.toFixed(1)},${ey.toFixed(1)}`;
    }
    for (let i = n - 1; i >= 0; i--) {
      const mx = p0 + (i + 0.5) * step;
      const ex = p0 + i * step;
      d += `Q${mx.toFixed(1)},${(p1 - r * 0.72).toFixed(1)} ${ex.toFixed(1)},${p1.toFixed(1)}`;
    }
    for (let i = n - 1; i >= 0; i--) {
      const my = p0 + (i + 0.5) * step;
      const ey = p0 + i * step;
      d += `Q${(p0 + r * 0.72).toFixed(1)},${my.toFixed(1)} ${p0.toFixed(1)},${ey.toFixed(1)}`;
    }
    return `<path d="${d}Z"/>`;
  }
  return `<rect x="${pad}" y="${pad}" width="${sz}" height="${sz}"${c.dieCutCorners ? ' rx="25" ry="25"' : ''}/>`;
}

// All coordinates are in the same 1000-unit space as the sticker. Keep layout
// independent of export visibility so colour, spot white and PSD layers align.
let measureTitleContext;
function measureArchedTitleBounds(text, font, size, tracking, cx, base, span, bend, stroke, depth, jitter) {
  const ctx = (measureTitleContext ??= document.createElement('canvas').getContext('2d'));
  ctx.font = `${font.weight} 100px '${font.family}', 'Dela Gothic One', sans-serif`;
  const ratio = size / 100,
    chars = Array.from(text);
  const full = ctx.measureText(text).width * ratio + tracking * chars.length;
  const pad = stroke / 2 + 4 + (jitter ? 10 : 0);
  let start = -full / 2,
    top = Infinity,
    bottom = -Infinity,
    half = full / 2;
  // Follow the same quadratic baseline as the SVG, rotating the glyph ink
  // bounds around each advance midpoint. The end caps need extra clearance.
  for (const ch of chars) {
    const m = ctx.measureText(ch),
      advance = m.width * ratio;
    if (!ch.trim() && text.trim()) {
      start += advance + tracking;
      continue;
    }
    const x = start + advance / 2;
    start += advance + tracking;
    const t = Math.min(1, Math.max(-1, x / span));
    const y = base + bend * (1.6 * t * t - 0.6);
    const angle = Math.atan((3.2 * bend * t) / span),
      cos = Math.cos(angle),
      sin = Math.sin(angle);
    const left = -(m.actualBoundingBoxLeft || 0) * ratio - advance / 2;
    const right = (m.actualBoundingBoxRight || m.width) * ratio - advance / 2;
    for (const dx of [left, right])
      for (const dy of [
        -(m.actualBoundingBoxAscent || 80) * ratio,
        (m.actualBoundingBoxDescent || 0) * ratio,
      ]) {
        top = Math.min(top, y + sin * dx + cos * dy);
        bottom = Math.max(bottom, y + sin * dx + cos * dy);
        half = Math.max(half, Math.abs(x + cos * dx - sin * dy));
      }
  }
  return { top: top - pad, bottom: bottom + pad + depth, half: half + pad };
}
function getHeadVerticalExtent(st,side) {
  const bounds=st.headBoundsCache;
  if (!st.artCleanAssetId || bounds?.id!==st.artCleanAssetId || st.artRot) return .5;
  const value=bounds[side];
  return Number.isFinite(value) && value>=.05 && value<=.5 ? value : .5;
}
function computeArchedTitleLayout(c, shape, box, cx, span, frame, size) {
  const auto = c.autoTitle31 !== false;
  const top =
    frame + Math.max(0, shape === 'circle' || shape === 'scallop' ? 64 : shape === 'diamond' ? 118 : shape === 'ema' ? 76 : isCustomCut(shape) ? 92 : shape === 'shield' ? 24 : 0);
  const rot = ((c.artRot || 0) * Math.PI) / 180;
  const radius = 3.8 * (c.artScale || DEFAULT_HEAD_SCALE) * (Math.abs(Math.cos(rot)) + Math.abs(Math.sin(rot)));
  const overlapsX = Math.abs(500 + (c.artX || 0) - cx) < radius + Math.min(box.half, span);
  const artTop = overlapsX && getStickerArtUrl(c) ? 500 + (c.artY ?? 95) - radius * 2 * getHeadVerticalExtent(c,"top") - 10 : 900;
  const h = box.bottom - box.top;
  const widthScale = Math.min(1, span / box.half);
  const scale = auto ? Math.min(widthScale, Math.max(76, artTop - top) / h) : 1;
  const y = auto ? Math.max(top, Math.min(box.top, artTop - h * scale)) : box.top;
  const dy = y - box.top * scale;
  const warning = y < top - 0.1 || y + h * scale > artTop + 0.1 || box.half * scale > span + 0.1;
  const safeHeight = Math.ceil(top + h * widthScale + 12);
  return `data-fit31="${(size * scale).toFixed(1)}" data-conflict31="${+warning}" data-room31="${safeHeight}" data-adjust31="${+(scale < 0.999 || Math.abs(dy) > 0.1)}" transform="matrix(${scale} 0 0 ${scale} ${cx * (1 - scale)} ${dy})"`;
}

// Measure this plate, even when the visible preview is a card or another sticker.
// data-room31 reserves the full width-fitted title, including its outline and subtitle.
function fitDefaultHead(s) {
  s.artX = s.artRot = 0;
  s.artScale = DEFAULT_HEAD_SCALE;
  s.artY = 85;
  if (!getStickerArtUrl(s)) return;
  const svg = renderStickerSVG(s, 'measureHead-', {includeArt:false,includeBackdrop:false});
  const top = Math.max(248,Number(svg.match(/data-room31="(\d+)"/)?.[1] || 0));
  const plateY = Number(svg.match(/id="measureHead-bottom-plate"><rect [^>]*? y="(\d+)"/)?.[1] || 1000);
  const bottom = Math.min(900,plateY-12,960-50*(s.borderW || 1));
  const above = 7.6 * getHeadVerticalExtent(s, 'top');
  const below = 7.6 * getHeadVerticalExtent(s, 'bottom');
  const hasTat = (s.tategakiSide === 'left' || s.tategakiSide === 'right') && Boolean((s.tategakiText || '').trim());
  const frameInset = Math.round(50 * (s.borderW || 1) + 40);
  const leftLimit = hasTat && s.tategakiSide === 'left' ? 198 : Math.max(96, frameInset);
  const rightLimit = hasTat && s.tategakiSide === 'right' ? 802 : Math.min(904, 1000 - frameInset);
  const hb = s.headBoundsCache && s.headBoundsCache.id === s.artCleanAssetId ? s.headBoundsCache : null;
  const rawLeft = hb && Number.isFinite(hb.left) ? hb.left : 0.5;
  const rawRight = hb && Number.isFinite(hb.right) ? hb.right : 0.5;
  const leftExt = 7.6 * (s.artFlipX ? rawRight : rawLeft);
  const rightExt = 7.6 * (s.artFlipX ? rawLeft : rawRight);
  const maxScaleH = Math.floor((bottom - top) / (above + below));
  const maxScaleW = Math.floor((rightLimit - leftLimit) / (leftExt + rightExt));
  s.artScale = Math.max(20, Math.min(DEFAULT_HEAD_SCALE, maxScaleH, maxScaleW));
  const ideal = 585 + ((above - below) * s.artScale) / 2;
  s.artY = Math.min(300, Math.ceil(Math.max(top + above * s.artScale, Math.min(ideal, bottom - below * s.artScale))) - 500);
  const cxOff = hb ? hb.centerOffsetX : 0;
  const zoneCenter = (leftLimit + rightLimit) / 2 - 500;
  let targetX = zoneCenter;
  if (Number.isFinite(cxOff) && Math.abs(cxOff) > 0.015) {
    const dir = s.artFlipX ? 1 : -1;
    targetX += Math.round(dir * cxOff * 7.6 * s.artScale);
  }
  const minX = Math.ceil(leftLimit + leftExt * s.artScale - 500);
  const maxX = Math.floor(rightLimit - rightExt * s.artScale - 500);
  s.artX = Math.max(-140, Math.min(140, maxX >= minX ? Math.max(minX, Math.min(maxX, Math.round(targetX))) : Math.round(zoneCenter)));
  if (s.dieCutShape && s.dieCutShape !== 'square') {
    fitHeadInsideCut(s,top,bottom,leftLimit,rightLimit,above,below,leftExt,rightExt);
  }
}

// Rasterise the same inner contour as the frame once per fit. Each row stores
// the uninterrupted span around the centre, including petal and burst notches.
let lastCutSpans;
function sealCutSpans(s,inset) {
  const key = s.dieCutShape+'-'+inset;
  if (lastCutSpans?.key === key) return lastCutSpans.rows;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 250;
  const ctx = canvas.getContext('2d');
  const geom = getDieCutPathData(s,inset);
  ctx.scale(.25,.25);
  if (geom.startsWith('<circle')) {
    ctx.arc(500,500,500-inset,0,Math.PI*2);
    ctx.fill();
  } else {
    const points = geom.match(/points="([^"]+)"/);
    const path = points ? 'M'+points[1]+'Z' : geom.match(/ d="([^"]+)"/)?.[1];
    if (!path) return;
    ctx.fill(new Path2D(path));
  }
  const data = ctx.getImageData(0,0,250,250).data;
  const spans = Array.from({length:250},(_,y)=>{
    const alpha = x => data[(250*y+x)*4+3];
    let l=125, r=125;
    while (l>0 && alpha(l-1)===255) l--;
    while (r<250 && alpha(r)===255) r++;
    return [l*4,r*4];
  });
  lastCutSpans = {key,rows:spans};
  return spans;
}

function fitHeadInsideCut(s,top,bottom,leftLimit,rightLimit,above,below,left,right) {
  const spans = sealCutSpans(s,Math.round(36 + 50 * (s.borderW || 1)));
  if (!spans) return;
  for (let scale=s.artScale;scale>=20;scale--) {
    const minY = Math.ceil(top+above*scale);
    const maxY = Math.min(800,Math.floor(bottom-below*scale));
    const goal = Math.min(maxY,Math.max(minY,500+s.artY));
    for (let cy=goal;cy>=minY;cy--) {
      let lo=360, hi=640;
      for (let y=Math.floor((cy-above*scale)/4);y<Math.ceil((cy+below*scale)/4);y++) {
        lo=Math.max(lo,Math.ceil(Math.max(leftLimit,spans[y][0])+left*scale));
        hi=Math.min(hi,Math.floor(Math.min(rightLimit,spans[y][1])-right*scale));
        if (lo>hi) break;
      }
      if (lo>hi) continue;
      s.artX=Math.max(lo,Math.min(hi,500+s.artX))-500;
      s.artY=cy-500;
      s.artScale=scale;
      return;
    }
  }
}


function computeProtectTitlePlan(s = stickers[ui.activeIdx], opts = {}) {
  if (!s) return { ok: true, needsFix: false, conflict: '' };
  const isNew = !!opts.isNewArtwork;
  const startScale = isNew ? DEFAULT_HEAD_SCALE : (s.artScale || DEFAULT_HEAD_SCALE);
  const startY = isNew ? 85 : (s.artY ?? 85);
  const svg = renderStickerSVG(s, 'pt4134-', { includeArt: false, includeBackdrop: false });
  const titleRoom = Number(svg.match(/data-room31="(\d+)"/)?.[1] || 0);
  const frameInset = Math.round(50 * (s.borderW || 1) + 28);
  const cornerFloor = (s.showKanji !== false || s.showBadge !== false) ? Math.max(210, frameInset + 145) : frameInset + 40;
  const top = Math.max(frameInset + 40, titleRoom, cornerFloor);
  const plateY = Number(svg.match(/id="pt4134-bottom-plate"><rect [^>]*? y="(\d+)"/)?.[1] || 1000);
  const bottom = Math.min(912, plateY - 12, 960 - 50 * (s.borderW || 1));
  const rot = ((s.artRot || 0) * Math.PI) / 180;
  const rotFactor = Math.abs(Math.cos(rot)) + Math.abs(Math.sin(rot));
  const above = 7.6 * getHeadVerticalExtent(s, 'top') * rotFactor;
  const below = 7.6 * getHeadVerticalExtent(s, 'bottom') * rotFactor;
  const availH = bottom - top;
  if (availH < 140) {
    return {
      ok: false,
      needsFix: true,
      conflict: 'No safe fit: title, corner seal, number, and border leave too little vertical room (' + Math.round(availH) + 'u).',
      top,
      bottom,
      artScale: startScale,
      artY: startY,
    };
  }
  const curTop = 500 + startY - above * startScale;
  const curBot = 500 + startY + below * startScale;
  if (curTop >= top - 1 && curBot <= bottom + 1) {
    return { ok: true, needsFix: false, conflict: '', top, bottom, artScale: startScale, artY: startY, movedDown: false, scaledDown: false };
  }
  // 1) Try moving the head down first without reducing scale
  const minCenterY = top + above * startScale;
  const maxCenterY = bottom - below * startScale;
  if (minCenterY <= maxCenterY) {
    const nextY = Math.min(300, Math.max(-300, Math.ceil(minCenterY - 500)));
    return {
      ok: true,
      needsFix: true,
      conflict: '',
      top,
      bottom,
      artScale: startScale,
      artY: nextY,
      movedDown: nextY > startY,
      scaledDown: false,
    };
  }
  // 2) Only reduce size if moving down alone cannot clear both title and bottom border
  const maxFitScale = Math.floor(availH / Math.max(1, above + below));
  if (maxFitScale < 24) {
    return {
      ok: false,
      needsFix: true,
      conflict: 'No safe fit without shrinking head below 24% — shorten title or adjust border/plate.',
      top,
      bottom,
      artScale: startScale,
      artY: startY,
    };
  }
  const nextScale = Math.max(24, Math.min(startScale, maxFitScale));
  const nextY = Math.min(300, Math.max(-300, Math.ceil(top + above * nextScale - 500)));
  return {
    ok: true,
    needsFix: true,
    conflict: '',
    top,
    bottom,
    artScale: nextScale,
    artY: nextY,
    movedDown: nextY > startY,
    scaledDown: nextScale < startScale,
  };
}

function applyProtectTitleFix(s = stickers[ui.activeIdx], opts = {}) {
  const plan = computeProtectTitlePlan(s, opts);
  if (!plan.ok || !plan.needsFix) return plan;
  s.artScale = plan.artScale;
  s.artY = plan.artY;
  return plan;
}


// Physical Sofubi Vinyl Colourway Simulator (v41.47)

// Vintage Japanese Printing Effects engine (v41.49)
function buildVintagePrintEffects49(c, idPrefix) {
  const vp = c && c.vintagePrint49;
  if (!vp || !vp.enabled) return { defs: '', filterAttr: '', overlay: '' };
  const fid = idPrefix + 'vp49';
  const misreg = Math.max(0, Math.min(100, Number(vp.misreg) || 0));
  const halftone = Math.max(0, Math.min(100, Number(vp.halftone) || 0));
  const paperAge = Math.max(0, Math.min(100, Number(vp.paperAge) || 0));
  const inkSpread = Math.max(0, Math.min(100, Number(vp.inkSpread) || 0));
  const fade = Math.max(0, Math.min(100, Number(vp.fade) || 0));
  const wornEdges = Math.max(0, Math.min(100, Number(vp.wornEdges) || 0));
  const photocopy = Math.max(0, Math.min(100, Number(vp.photocopy) || 0));

  let prims = '';
  let last = 'SourceGraphic';

  if (inkSpread > 0) {
    const blur = +(0.25 + (inkSpread / 100) * 1.65).toFixed(2);
    prims += `<feGaussianBlur in="${last}" stdDeviation="${blur}" result="vpSpread"/>`;
    last = 'vpSpread';
  }
  if (misreg > 0) {
    const dx = +(1 + (misreg / 100) * 7.5).toFixed(1);
    const dy = +(0.6 + (misreg / 100) * 4.5).toFixed(1);
    prims += `<feOffset in="${last}" dx="${dx}" dy="${(-dy).toFixed(1)}" result="vpRShift"/>`;
    prims += `<feColorMatrix in="vpRShift" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.85 0" result="vpRed"/>`;
    prims += `<feOffset in="${last}" dx="${(-dx).toFixed(1)}" dy="${dy}" result="vpCShift"/>`;
    prims += `<feColorMatrix in="vpCShift" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.85 0" result="vpCyan"/>`;
    prims += `<feBlend in="vpRed" in2="vpCyan" mode="screen" result="vpMisreg"/>`;
    prims += `<feBlend in="${last}" in2="vpMisreg" mode="multiply" result="vpMisOut"/>`;
    last = 'vpMisOut';
  }
  if (fade > 0) {
    const sat = +(1 - (fade / 100) * 0.65).toFixed(2);
    const slope = +(1 - (fade / 100) * 0.22).toFixed(2);
    const lift = +((fade / 100) * 0.14).toFixed(2);
    prims += `<feColorMatrix in="${last}" type="saturate" values="${sat}" result="vpFadeSat"/>`;
    prims += `<feComponentTransfer in="vpFadeSat" result="vpFadeOut"><feFuncR type="linear" slope="${slope}" intercept="${lift}"/><feFuncG type="linear" slope="${slope}" intercept="${lift}"/><feFuncB type="linear" slope="${slope}" intercept="${lift}"/></feComponentTransfer>`;
    last = 'vpFadeOut';
  }
  if (photocopy > 0) {
    const sat = +(1 - (photocopy / 100) * 0.96).toFixed(2);
    const slope = +(1 + (photocopy / 100) * 2.4).toFixed(2);
    const intercept = +(-(photocopy / 100) * 0.85).toFixed(2);
    prims += `<feColorMatrix in="${last}" type="saturate" values="${sat}" result="vpCopyGray"/>`;
    prims += `<feComponentTransfer in="vpCopyGray" result="vpCopyOut"><feFuncR type="linear" slope="${slope}" intercept="${intercept}"/><feFuncG type="linear" slope="${slope}" intercept="${intercept}"/><feFuncB type="linear" slope="${slope}" intercept="${intercept}"/></feComponentTransfer>`;
    last = 'vpCopyOut';
  }

  let defs = '';
  if (prims) {
    defs += `<filter id="${fid}F" x="-4%" y="-4%" width="108%" height="108%">${prims}</filter>`;
  }

  let overlay = '';
  if (halftone > 0) {
    const cell = Math.max(7, Math.round(18 - (halftone / 100) * 10));
    const r = +(cell * (0.18 + (halftone / 100) * 0.2)).toFixed(2);
    const op = +(0.12 + (halftone / 100) * 0.42).toFixed(2);
    defs += `<pattern id="${fid}HtPat" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="${(cell / 2).toFixed(1)}" cy="${(cell / 2).toFixed(1)}" r="${r}" fill="#141214"/></pattern>`;
    overlay += `<rect class="vp49-halftone" width="1000" height="1000" fill="url(#${fid}HtPat)" opacity="${op}" style="mix-blend-mode:multiply" pointer-events="none"/>`;
  }
  if (paperAge > 0) {
    const op = +(0.12 + (paperAge / 100) * 0.48).toFixed(2);
    defs += `<radialGradient id="${fid}AgeG" cx="50%" cy="50%" r="68%"><stop offset="40%" stop-color="#e8d2a6" stop-opacity="${+(op * 0.55).toFixed(2)}"/><stop offset="100%" stop-color="#9e7438" stop-opacity="${op}"/></radialGradient>`;
    overlay += `<rect class="vp49-paper-age" width="1000" height="1000" fill="url(#${fid}AgeG)" style="mix-blend-mode:multiply" pointer-events="none"/>`;
  }
  if (wornEdges > 0) {
    const op = +(0.18 + (wornEdges / 100) * 0.68).toFixed(2);
    const sw = Math.round(14 + (wornEdges / 100) * 44);
    defs += `<filter id="${fid}WornF" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="49" result="wn"/><feDisplacementMap in="SourceGraphic" in2="wn" scale="${Math.round(10 + wornEdges * 0.35)}"/></filter>`;
    overlay += `<rect class="vp49-worn-edges" x="0" y="0" width="1000" height="1000" fill="none" stroke="#f4ead5" stroke-width="${sw}" opacity="${op}" filter="url(#${fid}WornF)" pointer-events="none"/>`;
  }
  if (photocopy > 0) {
    const op = +(0.08 + (photocopy / 100) * 0.34).toFixed(2);
    defs += `<filter id="${fid}TonerF"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="2" seed="19"/><feColorMatrix type="saturate" values="0"/></filter>`;
    overlay += `<rect class="vp49-photocopy-grain" width="1000" height="1000" filter="url(#${fid}TonerF)" opacity="${op}" style="mix-blend-mode:multiply" pointer-events="none"/>`;
  }

  const wrappedOverlay = overlay
    ? `<g class="vintage-print-layer49" data-vp-misreg="${misreg}" data-vp-halftone="${halftone}" data-vp-age="${paperAge}" data-vp-spread="${inkSpread}" data-vp-fade="${fade}" data-vp-worn="${wornEdges}" data-vp-copy="${photocopy}">${overlay}</g>`
    : '';
  return {
    defs,
    filterAttr: prims ? ` filter="url(#${fid}F)"` : '',
    overlay: wrappedOverlay,
  };
}

function applyVinylSimulator47(c, idPrefix, artSvg) {
  const v = c && c.vinylSim47;
  if (!artSvg || !v || !v.enabled) return artSvg;
  const fid = idPrefix + 'vsim47';
  const translucency = Math.max(0, Math.min(85, Number(v.translucency) || 0));
  const glitter = Math.max(0, Math.min(100, Number(v.glitter) || 0));
  const glitterCol = v.glitterCol || '#fff4b8';
  const marbleMix = Math.max(0, Math.min(100, Number(v.marbleMix) || 0));
  const marbleCol = v.marbleCol || '#ff5e8e';
  const gidGlow = Math.max(0, Math.min(100, Number(v.gidGlow) || 0));
  const gidCol = v.gidCol || '#c6ff6b';
  const sprayMode = v.sprayMode || 'none';
  const sprayCol = v.sprayCol || '#ff2e63';
  const sprayAmt = Math.max(0, Math.min(100, Number(v.sprayAmt) || 0));
  const finish = v.finish || 'satin';
  const partsActive = Boolean(v.partsActive);
  const bodyCol = v.bodyCol || '#f5c2a8';
  const eyeCol = v.eyeCol || '#ffef3d';
  const teethCol = v.teethCol || '#fffdf5';

  let svgOut = artSvg;
  // Separate body, eye, and teeth colour overrides for vector/character art
  if (partsActive) {
    svgOut = svgOut
      .replace(/(data-part="body"[^>]*fill=")[^"]+(")/g, `$1${bodyCol}$2`)
      .replace(/(data-part="eyes?"[^>]*fill=")[^"]+(")/g, `$1${eyeCol}$2`)
      .replace(/(data-part="teeth"[^>]*fill=")[^"]+(")/g, `$1${teethCol}$2`);
  }

  let filterPrimitives = '';
  let lastIn = 'SourceGraphic';

  if (partsActive && bodyCol) {
    // Subtle body colour wash clipped to SourceAlpha for raster heads as well
    filterPrimitives += `<feFlood flood-color="${bodyCol}" flood-opacity="0.32" result="vBodyFlood"/>`;
    filterPrimitives += `<feComposite in="vBodyFlood" in2="SourceAlpha" operator="in" result="vBodyClip"/>`;
    filterPrimitives += `<feBlend in="${lastIn}" in2="vBodyClip" mode="color" result="vBodyOut"/>`;
    lastIn = 'vBodyOut';
  }

  if (marbleMix > 0) {
    const mOp = +(marbleMix / 100 * 0.72).toFixed(2);
    filterPrimitives += `<feTurbulence type="fractalNoise" baseFrequency="0.018 0.042" numOctaves="3" seed="17" result="vMarbNoise"/>`;
    filterPrimitives += `<feColorMatrix type="matrix" in="vMarbNoise" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 -0.8 0 0 -0.5" result="vMarbMask"/>`;
    filterPrimitives += `<feFlood flood-color="${marbleCol}" flood-opacity="${mOp}" result="vMarbCol"/>`;
    filterPrimitives += `<feComposite in="vMarbCol" in2="vMarbMask" operator="in" result="vMarbSwirl"/>`;
    filterPrimitives += `<feComposite in="vMarbSwirl" in2="SourceAlpha" operator="in" result="vMarbClip"/>`;
    filterPrimitives += `<feBlend in="${lastIn}" in2="vMarbClip" mode="multiply" result="vMarbOut"/>`;
    lastIn = 'vMarbOut';
  }

  if (glitter > 0) {
    const gOp = +(glitter / 100 * 0.92).toFixed(2);
    filterPrimitives += `<feTurbulence type="turbulence" baseFrequency="0.22" numOctaves="1" seed="47" result="vGlitNoise"/>`;
    filterPrimitives += `<feComponentTransfer in="vGlitNoise" result="vGlitSparks"><feFuncA type="discrete" tableValues="0 0 0 0 0 0 0 0 0 1"/></feComponentTransfer>`;
    filterPrimitives += `<feFlood flood-color="${glitterCol}" flood-opacity="${gOp}" result="vGlitCol"/>`;
    filterPrimitives += `<feComposite in="vGlitCol" in2="vGlitSparks" operator="in" result="vGlitDots"/>`;
    filterPrimitives += `<feComposite in="vGlitDots" in2="SourceAlpha" operator="in" result="vGlitClip"/>`;
    filterPrimitives += `<feBlend in="${lastIn}" in2="vGlitClip" mode="screen" result="vGlitOut"/>`;
    lastIn = 'vGlitOut';
  }

  if (finish === 'gloss') {
    filterPrimitives += `<feGaussianBlur in="SourceAlpha" stdDeviation="4" result="vGlossBlur"/>`;
    filterPrimitives += `<feSpecularLighting in="vGlossBlur" surfaceScale="5" specularConstant="0.85" specularExponent="22" lighting-color="#ffffff" result="vGlossSpec"><fePointLight x="320" y="240" z="260"/></feSpecularLighting>`;
    filterPrimitives += `<feComposite in="vGlossSpec" in2="SourceAlpha" operator="in" result="vGlossClip"/>`;
    filterPrimitives += `<feBlend in="${lastIn}" in2="vGlossClip" mode="screen" result="vGlossOut"/>`;
    lastIn = 'vGlossOut';
  } else if (finish === 'matte') {
    filterPrimitives += `<feComponentTransfer in="${lastIn}" result="vMatteOut"><feFuncR type="linear" slope="0.92" intercept="0.04"/><feFuncG type="linear" slope="0.92" intercept="0.04"/><feFuncB type="linear" slope="0.92" intercept="0.04"/></feComponentTransfer>`;
    lastIn = 'vMatteOut';
  }

  if (gidGlow > 0) {
    const gBlur = +(4 + (gidGlow / 100) * 16).toFixed(1);
    const gOp = +(0.35 + (gidGlow / 100) * 0.6).toFixed(2);
    filterPrimitives += `<feGaussianBlur in="SourceAlpha" stdDeviation="${gBlur}" result="vGidBlur"/>`;
    filterPrimitives += `<feFlood flood-color="${gidCol}" flood-opacity="${gOp}" result="vGidFlood"/>`;
    filterPrimitives += `<feComposite in="vGidFlood" in2="vGidBlur" operator="in" result="vGidAura"/>`;
    filterPrimitives += `<feMerge result="vGidOut"><feMergeNode in="vGidAura"/><feMergeNode in="${lastIn}"/></feMerge>`;
    lastIn = 'vGidOut';
  }

  const alphaOpacity = translucency > 0 ? +(1 - (translucency / 100) * 0.65).toFixed(2) : 1;
  let sprayOverlay = '';
  let sprayDef = '';
  if (sprayMode !== 'none' && sprayAmt > 0) {
    const sOp = +(sprayAmt / 100 * 0.68).toFixed(2);
    const coords =
      sprayMode === 'bottom'
        ? 'x1="0%" y1="100%" x2="0%" y2="25%"'
        : sprayMode === 'split'
          ? 'x1="0%" y1="50%" x2="100%" y2="50%"'
          : 'x1="0%" y1="0%" x2="0%" y2="75%"';
    sprayDef = `<linearGradient id="${fid}SprayG" ${coords}><stop offset="0%" stop-color="${sprayCol}" stop-opacity="${sOp}"/><stop offset="100%" stop-color="${sprayCol}" stop-opacity="0"/></linearGradient>`;
    sprayOverlay = `<rect x="0" y="0" width="1000" height="1000" fill="url(#${fid}SprayG)" style="mix-blend-mode:multiply" pointer-events="none"/>`;
  }

  const darkroomBg = v.gidDarkroom && gidGlow > 0
    ? `<rect class="vinyl-gid-darkroom" x="0" y="0" width="1000" height="1000" fill="#090d0a" opacity="0.72" pointer-events="none"/>`
    : '';

  return `<g class="vinyl-sim-layer" data-vinyl-finish="${finish}" data-vinyl-translucency="${translucency}" data-vinyl-glitter="${glitter}" data-vinyl-marble="${marbleMix}" data-vinyl-gid="${gidGlow}" data-vinyl-spray="${sprayMode}">
    <defs>
      <filter id="${fid}F" x="-20%" y="-20%" width="140%" height="140%">${filterPrimitives}</filter>
      ${sprayDef}
    </defs>
    ${darkroomBg}
    <g filter="url(#${fid}F)" opacity="${alphaOpacity}">${svgOut}</g>
    ${sprayOverlay}
  </g>`;
}

// Older seals and unedited titles inherit the design inks. Custom lettering
// leaves the foil, frame and other printed elements on their original palette.
const comicFinishes = {
  comic:['Comic','コミック','漫畫','漫画','만화','การ์ตูน'],
  pop:['Rainbow Pop','虹ポップ','彩虹波普','彩虹波普','레인보우 팝','สีรุ้งป๊อป'],
  showa:['Shōwa','昭和','昭和','昭和','쇼와','โชวะ'],
  manga:['Manga','マンガ','日漫','日漫','망가','มังงะ']
};
// Store the centre in seal coordinates, independent of zoom and artwork transforms.
function comicSoundPosition(s, x = s.comicSoundX, y = s.comicSoundY) {
  const angle = Number.isFinite(s.comicSoundAngle) ? s.comicSoundAngle : 0;
  const radians = angle * Math.PI/180;
  const cos = Math.cos(radians), sin = Math.sin(radians);
  const length = Math.max(70,Array.from(s.comicSound || '').length*29 + 17);
  const limit = (v,min,max) => Math.max(min,Math.min(max,Math.round(v)));
  const requested = Number.isFinite(s.comicSoundScale) ? limit(s.comicSoundScale,60,150) : 100;
  const spans = s.dieCutShape && s.dieCutShape !== 'square' ? sealCutSpans(s,24) : null;
  const targetX = Number.isFinite(x) ? x : 149;
  const targetY = Number.isFinite(y) ? y : 555;
  // Test the rotated callout itself, so diagonal text can follow a sloping edge.
  for (let percent=requested;percent>=60;percent-=1) {
    const scale = percent/100;
    const w = 37*scale, h = length*scale;
    const dx = Math.ceil(w*Math.abs(cos)+h*Math.abs(sin));
    const dy = Math.ceil(h*Math.abs(cos)+w*Math.abs(sin));
    let cy = limit(targetY,55+dy,945-dy);
    if (!spans) return {x:limit(targetX,59+dx,941-dx),y:cy,angle,scale};
    const edge = [];
    function sample(u,v) { edge.push([u*cos-v*sin,u*sin+v*cos]); }
    for (let i=0,n=Math.ceil(h/2);i<=n;i++) {
      const v = h*(2*i/n-1);
      sample(-w,v); sample(w,v);
    }
    for (let i=1,n=Math.ceil(w/2);i<n;i++) {
      const u = w*(2*i/n-1);
      sample(u,-h); sample(u,h);
    }
    for (;;) {
      let lo=24+dx, hi=976-dx;
      for (const [px,py] of edge) {
        const row = spans[Math.floor((cy+py)/4)];
        lo = Math.max(lo,Math.ceil(row[0]-px));
        hi = Math.min(hi,Math.floor(row[1]-px));
        if (lo>hi) break;
      }
      if (lo<=hi) return {x:limit(targetX,lo,hi),y:cy,angle,scale};
      if (cy===500) break;
      cy += Math.sign(500-cy)*Math.min(4,Math.abs(500-cy));
    }
  }
  return {x:500,y:500,angle,scale:.6};
}

function comicSoundTransform({x,y,angle,scale=1}) {
  if (scale !== 1) return `translate(${x} ${y}) rotate(${angle}) scale(${scale}) translate(-149 -555)`;
  return 'translate('+(x-149)+' '+(y-555)+')' + (angle ? ' rotate('+angle+' 149 555)' : '');
}

// One composition per seal. Use the same 1000-unit drawing for the mask and the picker.
function drawSealBurst(key,fill,scale=1) {
  const repeat = (count,draw) => Array.from({length:count},(_,i)=>draw(i)).join('');
  const radial = (count,draw) => repeat(count,i =>
    `<path transform="rotate(${+(360*i/count).toFixed(2)})" d="${draw(i)}"/>`);
  const stars = (count,r) => repeat(count,i =>
    `<path transform="rotate(${i*360/count}) translate(0 -${r})" d="M0-29Q3-4 17 0Q3 4 0 29Q-3 4-17 0Q-3-4 0-29Z"/>`);
  const ring = (r,w) => `<circle r="${r}" fill="none" stroke="${fill}" stroke-width="${w}"/>`;
  let art;
  switch (key) {
    case 'boltBurst':
      art = radial(16,i => `M-6 -${i%2 ? 240 : 174}L-49-388 4-365-79-607 18-560-45-880H105L48-475-2-505 51-302-9-328Z`);
      break;
    case 'impactBurst':
      art = radial(24,i => `M-76-790L-26-${[212,341,265,300][i%4]} 26-415 44-295 80-790Z`) +
        radial(24,i => `M-47-477L-32-${i%2 ? 370 : 320} -23-469Z`);
      break;
    case 'inkRush':
      art = radial(96,i => {
        const inner = 166 + (i*73)%225, w = [16,3,6,2,9,4,3][i%7];
        return `M0-${inner}L-${w}-805H${w}Z`;
      });
      break;
    case 'divineLight':
      art = radial(32,i => `M-2-234L-${i%2 ? 9 : 42}-820H${i%2 ? 9 : 42}L2-234Z`) +
        ring(222,11) + ring(206,4);
      break;
    case 'risingFire':
      art = repeat(9,i => `<path transform="translate(${(i-4)*132} 520) scale(1 ${.55+Math.abs(4-i)*.21})" fill-rule="evenodd"
        d="M-85 20C-131-121 23-183-79-386Q-5-356-6-269C73-394-10-422 50-592C32-408 133-370 50-190Q97-206 101-283C153-107 31-126 86 20Z
        M-40-30Q-62-91 21-216Q4-122 32-100L11-139Q-27-88-40-30Z"/>`);
      break;
    case 'electricArc':
      art = radial(8,i => `M-92-548L-50-386-107-399-38-295-61-311-7-${i%2?221:260} 3-350 86-309 40-464 164-394 93-620 72-470-12-557 43-371-21-401-19-308-70-374-25-362Z`) + stars(8,449);
      break;
    case 'starHalo':
      art = ring(311,5)+ring(329,12)+ring(384,5)+ring(396,3)+stars(24,356)+stars(12,439);
      break;
    case 'shockwave':
      art = repeat(6,i => `<ellipse rx="${260+i*85}" ry="${133+i*51}" transform="rotate(-16)" fill="none"
        stroke="${fill}" stroke-width="${23-i*3}" stroke-dasharray="${480-i*37} 12 43 18" stroke-dashoffset="${97*i}"/>`);
      break;
  }
  const zoom = key === 'risingFire' ? 1 : Math.max(.82,Math.min(1.2,1+(scale-1)*.3));
  return `<g transform="translate(500 525) scale(${zoom})" fill="${fill}">${art}</g>`;
}

// Tile artwork is shared by the seal mask and the Create thumbnails.
// Geometry uses a 64-unit square. Keep colour and opacity in the existing mask.
const surfaceMotifs = {
  boltBurst: {burst:true,labels:['Lightning burst','稲妻','閃電爆發','闪电爆发','번개 폭발','สายฟ้าระเบิด']},
  impactBurst: {burst:true,labels:['Impact','爆発','爆發','爆发','폭발','ระเบิด']},
  inkRush: {burst:true,labels:['Ink rush','集中線・極','密集線','密集线','집중선','เส้นพุ่ง']},
  divineLight: {burst:true,labels:['Divine rays','後光','神光','神光','후광','รัศมีเทพ']},
  risingFire: {burst:true,labels:['Rising flames','炎上','烈焰','烈焰','불길','เปลวไฟพุ่ง']},
  electricArc: {burst:true,labels:['Electric arcs','電撃','電弧','电弧','전격','ประกายไฟ']},
  starHalo: {burst:true,labels:['Star halo','光輪','星環','星环','별빛 고리','วงแสงดาว']},
  shockwave: {burst:true,labels:['Shockwave','衝撃波','衝擊波','冲击波','충격파','คลื่นกระแทก']},
  sakura: {
    labels:['Sakura','桜','櫻花','樱花','벚꽃','ซากุระ'], size:185,
    art:[0,72,144,216,288].map(angle =>
      `<path transform="rotate(${angle} 32 32)" d="M32 30C21 22 20 9 28 5L32 10 36 5C44 9 43 22 32 30Z"/>`).join('') +
      '<path d="M5 3Q16 5 12 14Q3 13 5 3M50 54Q61 54 60 63Q51 63 50 54"/>'
  },
  lightning: {
    labels:['Lightning','稲妻','閃電','闪电','번개','สายฟ้า'], size:196,
    art:'<path d="M25 2L5 37H19L10 62 39 26H23L41 2ZM53 18L37 44H46L42 58 61 34H51L60 18Z"/>'
  },
  mist: {
    labels:['Smoke','煙','煙霧','烟雾','연기','ควัน'], size:265,
    art:'<path d="M0 18H10C7 5 26 1 29 13C27 5 48 1 49 18H64V23H0ZM0 48H29C26 34 44 32 45 43C48 34 60 37 59 48H64V53H0ZM7 29H37V32H7ZM39 57H58V60H39Z"/>'
  },
  flames: {
    labels:['Flames','炎','火焰','火焰','불꽃','เปลวไฟ'], size:204,
    art:'<path d="M23 62C-4 50 20 29 14 18Q24 21 23 34C37 21 22 13 41 1C34 19 58 21 44 42Q56 36 55 24C68 45 53 59 41 62C48 51 32 43 36 30C23 39 32 48 19 47Q17 55 23 62Z"/>'
  },
  ripple: {
    labels:['Wave fans','扇青海波','扇形青海波','扇形青海波','부채 파도','คลื่นพัด'], size:173,
    art:[0,32,64].map((x,i)=>`<g transform="translate(${x} ${i===1?32:64})">`+
      Array.from({length:11},(_,n)=>`<path transform="rotate(${(n-5)*16})" d="M-2 -30L0 -4 2 -30Z"/>`).join('')+
      '<circle r="3"/></g>').join('')
  },
  benday: {
    labels:['Retro dots','点描','復古網點','复古网点','복고 망점','จุดเรโทร'], size:178,
    art:Array.from({length:16},(_,i)=>`<circle cx="${8+i%4*16}" cy="${8+Math.floor(i/4)*16}" r="${[2,4.5,7,4.5][(i%4+Math.floor(i/4))%4]}"/>`).join('')
  }
};

function surfaceMotifPattern(key,id,fill,scale) {
  const motif = surfaceMotifs[key], size = motif.size * scale;
  return `<pattern id="${id}" width="${size}" height="${size}" viewBox="0 0 64 64" patternUnits="userSpaceOnUse"><g fill="${fill}">${motif.art}</g></pattern>`;
}

const comicSounds = ['ガオーッ！','ドカーン！','ギャオス！','ゴゴゴゴ','シャキーン！','ドドドド','ズドン','バキッ','ガシャーン','ニヤリ','ゾクッ','ピカッ','メラメラ',
  'カカカカカッ','ガキッ！','メメタァ','ズキュウウウン','レロレロ','グッパオン','ドォーン','ドン！！','バリン！','シェハーッ'];
const popInks = ['#ff3046','#ffdd20','#20c3ff','#ff59ae','#54e477','#ff8529'];
function letterInk(s,i) {
  const custom = s.letterInks?.[i];
  return typeof custom === 'string' && /^#[0-9a-f]{6}$/i.test(custom) ? custom : popInks[i % popInks.length];
}
function popLettering(text,s) {
  return Array.from(text,(letter,i)=>`<tspan fill="${letterInk(s,i)}">${escXml(letter)}</tspan>`).join('');
}
function sealTitleInks(s) {
  const ink = (custom, shared) => /^#[0-9a-f]{6}$/i.test(custom) ? custom : shared;
  return {titleFill:s.titleFill, col1:ink(s.titleInk1,s.col1),
    col2:ink(s.titleInk2,s.col2),gold:ink(s.titleTrimInk,Object.hasOwn(comicFinishes,s.titleFill) ? '#100e15' : s.gold)};
}

function sealTitleStops(c) {
  let gradStops = `<stop offset="0%" stop-color="${c.col1}"/><stop offset="100%" stop-color="${c.col1}"/>`;
  if (c.titleFill === 'gradient') {
    gradStops = `<stop offset="0%" stop-color="${c.col1}"/><stop offset="100%" stop-color="${c.col2}"/>`;
  } else if (c.titleFill === 'chrome') {
    gradStops = `<stop offset="0%" stop-color="#0b3b5e"/><stop offset="28%" stop-color="${c.col1}"/><stop offset="48%" stop-color="#e8fbff"/><stop offset="52%" stop-color="#0d2a42"/><stop offset="76%" stop-color="${c.col2}"/><stop offset="100%" stop-color="#e3f7c8"/>`;
  } else if (c.titleFill === 'gold') {
    gradStops = `<stop offset="0%" stop-color="#fff4b8"/><stop offset="35%" stop-color="#e5b83b"/><stop offset="65%" stop-color="#9e6d12"/><stop offset="100%" stop-color="#f7dc79"/>`;
  } else if (c.titleFill === 'sunset') {
    gradStops = `<stop offset="0%" stop-color="#ffea54"/><stop offset="45%" stop-color="#ff3b6b"/><stop offset="100%" stop-color="#5b127d"/>`;
  } else if (c.titleFill === 'rainbow') {
    gradStops = `<stop offset="0%" stop-color="#e50113"/><stop offset="17%" stop-color="#ff8c00"/><stop offset="34%" stop-color="#fff000"/><stop offset="52%" stop-color="#7ed321"/><stop offset="69%" stop-color="#00a6e9"/><stop offset="85%" stop-color="#2952cc"/><stop offset="100%" stop-color="#9013fe"/>`;
  }
  return gradStops;
}

// In the Create luminance mask, black blocks reflection and white reveals it.
// Preserve the source alpha so overlapping artwork composites in print order.
function foilCoverageSvg(markup, whiteInk) {
  if (!markup || whiteInk == null) return markup;
  return `<g style="filter:brightness(0) invert(${100 - whiteInk}%)">${markup}</g>`;
}

function renderStickerSVG(c, idPrefix, opts) {
  // Derive the treatment on a copy so switching fills restores the original lettering geometry.
  if (Object.hasOwn(comicFinishes,c.titleFill)) {
    const showa = c.titleFill === 'showa';
    c = {...c, outline:Math.max(c.outline || 0,22),outerStroke:4,extrude:4,shadow:'#100e15',
      titleJitter:showa, arch:showa ? 32 : c.arch, titleHalftone:false,
      titleEffect46:c.titleFill === 'manga' ? 'manga-impact' : 'none'};
  }
  const {
    includeBackdrop = true,
    includeGuides = false,
    includeArt = true,
    includeCutContour = false,
    includeBleed = false,
    includeCropMarks = false,
    widthAttr = '100%',
    heightAttr = '100%',
    layers = null,
  } = opts || {};
  const showArtLayer = includeArt && (!layers || layers.art !== false) && layers?.onlyObject == null;
  const extras = (zone) =>
    includeArt && (!layers || layers.whiteProof || layers.foilPreview || layers.onlyObject != null)
      ? renderLayerStackSvg(c, zone, layers, idPrefix)
      : '';
  const showBorderLayer = !layers || layers.border !== false;
  const showCrestBadgeLayer = !layers || layers.crestBadge !== false;
  const showTitleLayer = !layers || layers.title !== false;

  const bw = c.borderW || 1.0;
  const outer = 28;
  const railW = +(28 * bw).toFixed(1);
  const gap = +(11 * bw).toFixed(1);
  const innerW = +(11 * bw).toFixed(1);
  const inOff = +(outer + railW + gap).toFixed(1);
  const b = +(106 * (c.cornerScale || 1.0)).toFixed(1);
  const cut = +Math.max(railW + 2, b - 2).toFixed(1);
  const inCut = +Math.max(0, b - railW - gap - 2).toFixed(1);
  const kl = c.keyline || 3.0;
  const dcShape = c.dieCutShape || 'square';
  const getDieCutGeom = (inset) => getDieCutPathData(c, inset);
  // Title fill gradient stops
  const titleInks = sealTitleInks(c);
  const gradStops = sealTitleStops(titleInks);

  // Pattern overlay when Full Pattern Band is selected
  // Size tile to railW and render each rail in local (0,0) rotated space so all 4 sides align & wrap symmetrically
  const noFrame = c.borderStyle === 'none';
  const patterned = !noFrame && c.borderStyle !== 'blank';
  const openCorner = [0,1,2,3].some(i => {
    const key = c.cornerOverrides?.[i] || c.cornerStyle;
    return (key && key !== 'match' ? key : c.borderStyle) === 'none';
  });
  const railStart = +(outer + (openCorner ? railW : cut)).toFixed(1);
  const railLen = +(1000 - railStart * 2).toFixed(1);
  const tile = +(railW / (c.patternDens || 1.0)).toFixed(1);
  const sashCfg = c.sashiko37 && c.sashiko37.enabled && typeof buildSashikoPatternDef37 === 'function' ? c.sashiko37 : null;
  const useSashBorder = Boolean(sashCfg && sashCfg.borderEnabled);
  const frame = borderPaints(c,idPrefix,outer,1000,b,true);
  const tintBand = !useSashBorder && frame.accent !== c.accent;
  const patternInk = tintBand ? '#ffffff' : c.accent;
  const paintBand = markup => tintBand && markup
    ? paintBorderBand(idPrefix+'bandMask',markup,frame.accent,1000) : markup;
  const patDef = !patterned ? '' : useSashBorder
    ? buildSashikoPatternDef37(`${idPrefix}bandPat`, sashCfg, 0.55)
    : buildCutlerPatternDef(
        `${idPrefix}bandPat`,
        c.borderStyle,
        patternInk,
        patternInk,
        tile,
        Math.max(1.6, kl * 0.72)
      );
  const railOverlay =
    patterned && (c.layoutMode === 'band' || useSashBorder)
      ? `<g${useSashBorder ? ` id="${idPrefix}sashiko-border" data-sashiko-motif="${escXml(sashCfg.motif)}"` : ''} fill="url(#${idPrefix}bandPat)" stroke="none">
          <g transform="translate(${railStart},${outer})"><rect x="0" y="0" width="${railLen}" height="${railW}"/></g>
          <g transform="translate(${(1000 - railStart).toFixed(1)},${1000 - outer}) rotate(180)"><rect x="0" y="0" width="${railLen}" height="${railW}"/></g>
          <g transform="translate(${1000 - outer},${railStart}) rotate(90)"><rect x="0" y="0" width="${railLen}" height="${railW}"/></g>
          <g transform="translate(${outer},${(1000 - railStart).toFixed(1)}) rotate(-90)"><rect x="0" y="0" width="${railLen}" height="${railW}"/></g>
        </g>`
      : '';

  // Center fill / selective foil knockout pattern (sits below monster art, above foil)
  let centerFillDefs = '';
  let centerFillLayer = '';
  if (c.centerFillMode === 'solid') {
    centerFillLayer = `<g id="${idPrefix}center-fill" fill="${c.centerFillCol}">${getDieCutGeom(inOff)}</g>`;
  } else if (c.centerFillMode === 'wash') {
    centerFillLayer = `<g id="${idPrefix}center-fill" fill="${c.centerFillCol}" opacity="${((c.centerFillOp ?? 35) / 100).toFixed(2)}">${getDieCutGeom(inOff)}</g>`;
  } else if (c.centerFillMode === 'pattern') {
    const isTintFoil = (c.centerFillFoilMode || 'block') === 'tint';
    // In Spot White mask export (layers != null), skip tint-foil patterns so no white ink prints underneath
    if (!(layers && isTintFoil)) {
      const patType = c.centerFillPattern || 'rays';
      const patScale = Math.max(0.4, Math.min(2.2, (c.centerFillScale ?? 100) / 100));
      const inv = !!c.centerFillInvert;
      const op = ((c.centerFillOp ?? 85) / 100).toFixed(2);
      const maskId = `${idPrefix}cfPatMask`;
      const tileId = `${idPrefix}cfPatTile`;
      const bgFill = inv ? '#ffffff' : '#000000';
      const fgFill = inv ? '#000000' : '#ffffff';
      let maskShapes = '';

      if (surfaceMotifs[patType]?.burst) {
        maskShapes = drawSealBurst(patType,fgFill,patScale);
      } else if (Object.hasOwn(surfaceMotifs,patType)) {
        centerFillDefs += surfaceMotifPattern(patType,tileId,fgFill,patScale);
        maskShapes = `<rect width="1000" height="1000" fill="url(#${tileId})"/>`;
      } else if (patType === 'rays') {
        const rays = Math.max(8, Math.round(16 / Math.sqrt(patScale)));
        const step = (Math.PI * 2) / rays;
        const cx = 500,
          cy = 540,
          rOut = 820;
        for (let i = 0; i < rays; i++) {
          const a1 = i * step;
          const a2 = a1 + step * 0.48;
          const x1 = (cx + Math.cos(a1) * rOut).toFixed(1);
          const y1 = (cy + Math.sin(a1) * rOut).toFixed(1);
          const x2 = (cx + Math.cos(a2) * rOut).toFixed(1);
          const y2 = (cy + Math.sin(a2) * rOut).toFixed(1);
          maskShapes += `<polygon points="${cx},${cy} ${x1},${y1} ${x2},${y2}" fill="${fgFill}"/>`;
        }
      } else if (patType === 'speedlines') {
        const lines = Math.max(14, Math.round(28 / Math.sqrt(patScale)));
        const step = (Math.PI * 2) / lines;
        const cx = 500,
          cy = 540;
        for (let i = 0; i < lines; i++) {
          const a = i * step;
          const rIn = (i % 2 === 0 ? 220 : 290) * Math.min(1.25, Math.max(0.7, patScale * 0.9));
          const rOut = 820;
          const halfW = step * (i % 3 === 0 ? 0.34 : 0.22);
          const x0 = (cx + Math.cos(a) * rIn).toFixed(1);
          const y0 = (cy + Math.sin(a) * rIn).toFixed(1);
          const x1 = (cx + Math.cos(a - halfW) * rOut).toFixed(1);
          const y1 = (cy + Math.sin(a - halfW) * rOut).toFixed(1);
          const x2 = (cx + Math.cos(a + halfW) * rOut).toFixed(1);
          const y2 = (cy + Math.sin(a + halfW) * rOut).toFixed(1);
          maskShapes += `<polygon points="${x0},${y0} ${x1},${y1} ${x2},${y2}" fill="${fgFill}"/>`;
        }
      } else if (patType === 'rings') {
        const cx = 500,
          cy = 540;
        const gap = Math.max(36, Math.round(78 * patScale));
        const sw = Math.round(gap * 0.46);
        for (let r = gap; r < 820; r += gap) {
          maskShapes += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${fgFill}" stroke-width="${sw}"/>`;
        }
      } else if (patType === 'halftone') {
        const cell = Math.max(32, Math.round(64 * patScale));
        const r = (cell * 0.28).toFixed(1);
        const h = (cell / 2).toFixed(1);
        centerFillDefs += `<pattern id="${tileId}" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse"><circle cx="${(cell * 0.25).toFixed(1)}" cy="${(cell * 0.25).toFixed(1)}" r="${r}" fill="${fgFill}"/><circle cx="${(cell * 0.75).toFixed(1)}" cy="${(cell * 0.75).toFixed(1)}" r="${r}" fill="${fgFill}"/></pattern>`;
        maskShapes = `<rect width="1000" height="1000" fill="url(#${tileId})"/>`;
      } else if (patType === 'stripes') {
        const cell = Math.max(36, Math.round(72 * patScale));
        centerFillDefs += `<pattern id="${tileId}" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect x="0" y="0" width="${(cell * 0.5).toFixed(1)}" height="${cell}" fill="${fgFill}"/></pattern>`;
        maskShapes = `<rect width="1000" height="1000" fill="url(#${tileId})"/>`;
      } else if (patType === 'seigaiha') {
        const w = Math.max(64, Math.round(120 * patScale));
        const h = Math.round(w * 0.5);
        const r1 = (w * 0.48).toFixed(1);
        const r2 = (w * 0.3).toFixed(1);
        const r3 = (w * 0.14).toFixed(1);
        const sw = Math.max(4, Math.round(w * 0.08));
        centerFillDefs +=
          `<pattern id="${tileId}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">` +
          `<g fill="none" stroke="${fgFill}" stroke-width="${sw}">` +
          `<circle cx="0" cy="${h}" r="${r1}"/><circle cx="0" cy="${h}" r="${r2}"/><circle cx="0" cy="${h}" r="${r3}"/>` +
          `<circle cx="${w}" cy="${h}" r="${r1}"/><circle cx="${w}" cy="${h}" r="${r2}"/><circle cx="${w}" cy="${h}" r="${r3}"/>` +
          `<circle cx="${(w / 2).toFixed(1)}" cy="0" r="${r1}"/><circle cx="${(w / 2).toFixed(1)}" cy="0" r="${r2}"/><circle cx="${(w / 2).toFixed(1)}" cy="0" r="${r3}"/>` +
          `</g></pattern>`;
        maskShapes = `<rect width="1000" height="1000" fill="url(#${tileId})"/>`;
      }

      centerFillDefs += `<mask id="${maskId}" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000"><rect width="1000" height="1000" fill="${bgFill}"/>${maskShapes}</mask>`;
      const blendAttr = isTintFoil ? ' style="mix-blend-mode:multiply"' : '';
      centerFillLayer = `<g id="${idPrefix}center-fill" fill="${c.centerFillCol}" opacity="${op}" mask="url(#${maskId})"${blendAttr}>${getDieCutGeom(inOff)}</g>`;
    }
  }

  // Optional Sashiko stitched background cloth (clipped cleanly inside die-cut inner geometry)
  if (sashCfg && sashCfg.bgEnabled) {
    const sashBgId = `${idPrefix}sashikoBgPat`;
    centerFillDefs += buildSashikoPatternDef37(sashBgId, sashCfg, 1);
    const sashOp = ((sashCfg.opacity ?? 96) / 100).toFixed(2);
    centerFillLayer += `<g id="${idPrefix}sashiko-bg" data-sashiko-motif="${escXml(sashCfg.motif)}" fill="url(#${sashBgId})" opacity="${sashOp}">${getDieCutGeom(inOff)}</g>`;
  }

  // Optional Showa radial sunburst or comic speedlines behind creature art
  let starburstLayer = '';
  const burstMode = c.starburstMode || 'none';
  if (burstMode !== 'none') {
    const bCol = c.starburstCol || '#ffffff';
    const bOp = ((c.starburstOp ?? 22) / 100).toFixed(2);
    const bcx = 500,
      bcy = 560;
    let burstPaths = '';
    if (burstMode === 'rays') {
      const rays = 16;
      const step = (Math.PI * 2) / rays;
      const rOut = 780;
      for (let i = 0; i < rays; i++) {
        const a1 = i * step;
        const a2 = a1 + step * 0.45;
        const x1 = (bcx + Math.cos(a1) * rOut).toFixed(1);
        const y1 = (bcy + Math.sin(a1) * rOut).toFixed(1);
        const x2 = (bcx + Math.cos(a2) * rOut).toFixed(1);
        const y2 = (bcy + Math.sin(a2) * rOut).toFixed(1);
        burstPaths += `<polygon points="${bcx},${bcy} ${x1},${y1} ${x2},${y2}"/>`;
      }
      starburstLayer = `<g id="${idPrefix}showa-starburst" clip-path="url(#${idPrefix}innerArtClip)" fill="${bCol}" opacity="${bOp}">${burstPaths}</g>`;
    } else if (burstMode === 'speedlines') {
      const lines = 48;
      for (let i = 0; i < lines; i++) {
        const ang = (i / lines) * Math.PI * 2;
        const rIn = 230 + ((i * 53) % 110);
        const rOut = 760;
        const sw = (3.5 + ((i * 19) % 7)).toFixed(1);
        const x1 = (bcx + Math.cos(ang) * rIn).toFixed(1);
        const y1 = (bcy + Math.sin(ang) * rIn).toFixed(1);
        const x2 = (bcx + Math.cos(ang) * rOut).toFixed(1);
        const y2 = (bcy + Math.sin(ang) * rOut).toFixed(1);
        burstPaths += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${bCol}" stroke-width="${sw}" stroke-linecap="round"/>`;
      }
      starburstLayer = `<g id="${idPrefix}showa-speedlines" clip-path="url(#${idPrefix}innerArtClip)" opacity="${bOp}">${burstPaths}</g>`;
    }
  }

  // Uploaded creature art (+ optional soft drop shadow, skipped during Spot White mask generation)
  let artLayer = '';
  let artShadowDef = '';
  const artHref = showArtLayer ? getStickerArtUrl(c) : null;
  if (artHref) {
    const sz = +(760 * ((c.artScale || DEFAULT_HEAD_SCALE) / 100)).toFixed(1);
    const ax = +(500 + (c.artX || 0)).toFixed(1);
    const ay = +(500 + (c.artY ?? 95)).toFixed(1);
    const sh = !layers ? Math.max(0, Number(c.artShadow) || 0) : 0;
    let shAttr = '';
    if (sh > 0) {
      const blur = +(sh * 0.85).toFixed(1);
      const dy = +(sh * 0.55).toFixed(1);
      artShadowDef = `<filter id="${idPrefix}artShadowF" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="${dy}" stdDeviation="${blur}" flood-color="#000000" flood-opacity="0.58"/></filter>`;
      shAttr = ` filter="url(#${idPrefix}artShadowF)"`;
    }
    artLayer = `<g id="${idPrefix}creature-art" transform="translate(${ax},${ay}) rotate(${c.artRot || 0}) scale(${c.artFlipX ? -1 : 1},1)">
      <image href="${artHref}" x="${(-sz / 2).toFixed(1)}" y="${(-sz / 2).toFixed(1)}" width="${sz}" height="${sz}" preserveAspectRatio="xMidYMid meet"${shAttr}/>
    </g>`;
  }

  if (artLayer && isPressSvg(artHref)) {
    const side = 760 * ((c.artScale || DEFAULT_HEAD_SCALE) / 100);
    try {
      artLayer = artLayer.replace(/<image [^>]*\/>/, () => pressVector(artHref).place(side));
    } catch {
      artLayer = '';
    }
  }
  const ink = layers?.previewInk;
  const expose = (key, markup) => foilCoverageSvg(markup, ink?.[key]);
  const splitArt = pressSplit(artLayer, c, idPrefix, layers);
  if (c.tint21)
    for (const k of ['back', 'frame', 'front']) splitArt[k] = tint21(c, idPrefix + k, splitArt[k]);
  if (c.vinylSim47 && c.vinylSim47.enabled)
    for (const k of ['back', 'frame', 'front']) splitArt[k] = applyVinylSimulator47(c, idPrefix + k, splitArt[k]);
  // Top-left seal crest
  const cornerEdge31 = dcShape === 'square' && c.autoTitle31 !== false ? outer + b + kl + 6 : 0;
  const badgeFont31 = findFont(c.badgeFont, BADGE_FONTS);
  const prefixWidth31 = measureSvgTextWidth(
    c.badgePrefix || '',
    badgeFont31.family,
    badgeFont31.weight,
    36,
    0
  );
  const prefixSize31 = Math.min(36, (36 * 126) / Math.max(1, prefixWidth31));
  const badgeRadius31 = Math.min(
    72,
    Math.max(
      46,
      Math.max(
        prefixWidth31,
        measureSvgTextWidth(c.badgeNum || '', badgeFont31.family, badgeFont31.weight, 62, 0)
      ) /
        2 +
        8
    )
  );
  const crestX =
    (isCustomCut(dcShape) || dcShape === 'diamond'
      ? 278
      : dcShape === 'circle' || dcShape === 'scallop'
        ? 248
        : dcShape === 'ema'
          ? 224
          : dcShape === 'octagon'
            ? 226
            : dcShape === 'shield'
              ? 202
              : Math.max(186, cornerEdge31 + 80)) + (Number(c.crestOffX) || 0);
  const crestY =
    (isCustomCut(dcShape) || dcShape === 'diamond'
      ? 320
      : dcShape === 'ema'
        ? 272
        : dcShape === 'circle' || dcShape === 'scallop'
          ? 258
          : dcShape === 'octagon'
            ? 224
            : dcShape === 'shield'
              ? 206
              : 182) + (Number(c.crestOffY) || 0);
  const crestR = isCustomCut(dcShape) || dcShape === 'diamond'
    ? 52
    : dcShape === 'circle' || dcShape === 'scallop'
      ? 60
      : dcShape === 'octagon' || dcShape === 'ema'
        ? 64
        : dcShape === 'shield'
          ? 66
          : 72;
  const badgeX =
    (isCustomCut(dcShape) || dcShape === 'diamond'
      ? 722
      : dcShape === 'circle' || dcShape === 'scallop'
        ? 768
        : dcShape === 'ema'
          ? 786
          : dcShape === 'octagon'
            ? 790
            : dcShape === 'shield'
              ? 814
              : Math.min(834, 1000 - cornerEdge31 - badgeRadius31)) + (Number(c.badgeOffX) || 0);
  const badgeY =
    (isCustomCut(dcShape) || dcShape === 'diamond'
      ? 318
      : dcShape === 'ema'
        ? 270
        : dcShape === 'circle' || dcShape === 'scallop'
          ? 256
          : dcShape === 'octagon'
            ? 222
            : dcShape === 'shield'
              ? 204
              : 180) + (Number(c.badgeOffY) || 0);
  let crestFrame = '';
  if (c.crestShape === 'double-circle') {
    crestFrame = `<circle cx="${crestX}" cy="${crestY}" r="${crestR}" fill="#0a0a0c" stroke="${c.gold}" stroke-width="11"/><circle cx="${crestX}" cy="${crestY}" r="${crestR - 14}" fill="#ffffff" stroke="#0a0a0c" stroke-width="5"/>`;
  } else if (c.crestShape === 'single-circle') {
    crestFrame = `<circle cx="${crestX}" cy="${crestY}" r="${crestR - 4}" fill="#ffffff" stroke="${c.gold}" stroke-width="10"/>`;
  } else if (c.crestShape === 'octagon') {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i + Math.PI / 8;
      pts.push(`${(crestX + crestR * Math.cos(a)).toFixed(1)},${(crestY + crestR * Math.sin(a)).toFixed(1)}`);
    }
    crestFrame = `<polygon points="${pts.join(' ')}" fill="#ffffff" stroke="#0a0a0c" stroke-width="16"/><polygon points="${pts.join(' ')}" fill="none" stroke="${c.gold}" stroke-width="8"/>`;
  } else if (c.crestShape === 'square') {
    crestFrame = `<rect x="${crestX - 66}" y="${crestY - 66}" width="132" height="132" rx="18" fill="#ffffff" stroke="#0a0a0c" stroke-width="16"/><rect x="${crestX - 66}" y="${crestY - 66}" width="132" height="132" rx="18" fill="none" stroke="${c.gold}" stroke-width="8"/>`;
  } else if (c.crestShape === 'diamond') {
    crestFrame = `<polygon points="${crestX},${crestY - 76} ${crestX + 76},${crestY} ${crestX},${crestY + 76} ${crestX - 76},${crestY}" fill="#ffffff" stroke="#0a0a0c" stroke-width="15"/><polygon points="${crestX},${crestY - 76} ${crestX + 76},${crestY} ${crestX},${crestY + 76} ${crestX - 76},${crestY}" fill="none" stroke="${c.gold}" stroke-width="7"/>`;
  } else if (c.crestShape === 'hanko') {
    crestFrame = `<g filter="url(#${idPrefix}hankoFilter)"><rect x="${crestX - 66}" y="${crestY - 66}" width="132" height="132" rx="10" fill="#A9261D" stroke="#6E1610" stroke-width="6"/><rect x="${crestX - 55}" y="${crestY - 55}" width="110" height="110" rx="5" fill="none" stroke="#FAF3E3" stroke-width="5.5" stroke-dasharray="62,6,48,5"/></g>`;
  } else if (c.crestShape === 'hanko-gourd') {
    crestFrame = `<g filter="url(#${idPrefix}hankoFilter)"><path d="M${crestX},${crestY - 76} C${crestX + 38},${crestY - 76} ${crestX + 46},${crestY - 38} ${crestX + 26},${crestY - 12} C${crestX + 60},${crestY + 4} ${crestX + 64},${crestY + 74} ${crestX},${crestY + 74} C${crestX - 64},${crestY + 74} ${crestX - 60},${crestY + 4} ${crestX - 26},${crestY - 12} C${crestX - 46},${crestY - 38} ${crestX - 38},${crestY - 76} ${crestX},${crestY - 76} Z" fill="#A9261D" stroke="#6E1610" stroke-width="6"/><path d="M${crestX},${crestY - 65} C${crestX + 28},${crestY - 65} ${crestX + 34},${crestY - 36} ${crestX + 18},${crestY - 14} C${crestX + 48},${crestY + 2} ${crestX + 51},${crestY + 62} ${crestX},${crestY + 62} C${crestX - 51},${crestY + 62} ${crestX - 48},${crestY + 2} ${crestX - 18},${crestY - 14} C${crestX - 34},${crestY - 36} ${crestX - 28},${crestY - 65} ${crestX},${crestY - 65} Z" fill="none" stroke="#FAF3E3" stroke-width="4.5"/></g>`;
  }

  const isHanko = c.crestShape === 'hanko' || c.crestShape === 'hanko-gourd';
  const kFont = findFont(c.kanjiFont, KANJI_FONTS);
  let crestInner = '';
  if (c.crestMode === 'kanji') {
    const kText = escXml(c.kanjiText ?? '首');
    const kSize = (c.kanjiText || '首').length > 1 ? 116 / Array.from(c.kanjiText).length : isHanko ? 84 : 92;
    const kSw = +(c.kanjiThick || 3.5).toFixed(1);
    if (isHanko) {
      crestInner = `<text x="${crestX}" y="${crestY + (c.crestShape === 'hanko-gourd' ? 14 : 4)}" filter="url(#${idPrefix}hankoFilter)" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="${kSize}" fill="#FAF3E3" stroke="#FAF3E3" stroke-width="${Math.max(1, kSw * 0.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central">${kText}</text>`;
    } else {
      crestInner = `<text x="${crestX}" y="${crestY + 3}" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="${kSize}" fill="${c.gold}" stroke="#0a0a0c" stroke-width="${(kSw + 5).toFixed(1)}" paint-order="stroke fill" stroke-linejoin="round" text-anchor="middle" dominant-baseline="central">${kText}</text>`;
    }
  } else if (c.crestMode === 'kamon') {
    crestInner = buildCutlerEmblemSVG(
      c.kamonType || 'kiku',
      crestX,
      crestY,
      50,
      c.gold,
      c.accent,
      '#0a0a0c',
      c.kanjiText,
      c.kanjiFont
    );
  } else if (c.crestMode === 'custom' && getStickerCrestUrl(c)) {
    crestInner = `<image href="${getStickerCrestUrl(c)}" x="${crestX - 50}" y="${crestY - 50}" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>`;
  }

  // Arched extruded title: measure exact clearance from crest shape & number badge so strokes never touch
  const tFont = findFont(c.titleFont, TITLE_FONTS);
  const bFont = findFont(c.badgeFont, BADGE_FONTS);
  const minShapeTy = isCustomCut(dcShape) || dcShape === 'diamond'
    ? 316
    : dcShape === 'ema'
      ? 268
      : dcShape === 'circle' || dcShape === 'scallop'
        ? 256
        : dcShape === 'octagon'
          ? 222
          : dcShape === 'shield'
            ? 206
            : dcShape === 'stamp'
              ? 200
              : 0;
  const hasReading29 = !!(c.reading29 && String(c.reading29).trim() && ((c.titleText === c.jpName29 && c.letterMode29 === 'ja') || /[ぁ-ヿ一-龯]/.test(c.titleText || '')));
  const ty = Math.max(minShapeTy, c.titleY || 188, hasReading29 ? inOff + 160 : 0);
  const arch = c.arch ?? 18;
  const hasCrest = c.crestMode !== 'none';
  const hasBadge = !!(c.badgePrefix || c.badgeNum);

  let crestRightEdge = inOff + 24;
  if (hasCrest) {
    if (c.crestShape === 'diamond') crestRightEdge = crestX + 76 + 12;
    else if (c.crestShape === 'octagon') crestRightEdge = crestX + 72 + 10;
    else if (c.crestShape === 'square' || c.crestShape === 'hanko') crestRightEdge = crestX + 66 + 10;
    else if (c.crestShape === 'hanko-gourd') crestRightEdge = crestX + 62 + 6;
    else crestRightEdge = crestX + 72 + 7; // double-circle / single-circle
  }

  let badgeLeftEdge = 1000 - inOff - 24;
  if (hasBadge) {
    const numW = c.badgeNum
      ? Math.min(128, measureSvgTextWidth(c.badgeNum, bFont.family, bFont.weight, 62, 0))
      : 0;
    const preW = c.badgePrefix ? measureSvgTextWidth(c.badgePrefix, bFont.family, bFont.weight, 36, 0) : 0;
    const badgeHalfW = Math.max(52, Math.max(numW, Math.min(128, preW)) / 2 + 14);
    badgeLeftEdge = badgeX - badgeHalfW;
  }

  const leftSafeX = hasCrest ? crestRightEdge + 17 : Math.max(crestRightEdge, cornerEdge31);
  const rightSafeX = hasBadge ? badgeLeftEdge - 17 : Math.min(badgeLeftEdge, 1000 - cornerEdge31);
  const archCx =
    hasCrest && hasBadge && Math.abs(leftSafeX + rightSafeX - 1000) < 86
      ? 500
      : +((leftSafeX + rightSafeX) / 2).toFixed(1);
  const archHalfSpan = +Math.max(48, Math.min(archCx - leftSafeX, rightSafeX - archCx)).toFixed(1);
  const archPathD = `M ${(archCx - archHalfSpan).toFixed(1)},${ty + arch} Q ${archCx},${ty - arch * 2.2} ${(archCx + archHalfSpan).toFixed(1)},${ty + arch}`;

  const rawTitle = typeof normalizeHalfwidthKana98 === 'function' ? normalizeHalfwidthKana98(c.titleText || 'TOY') : (c.titleText || 'TOY');
  const titleEsc = escXml(rawTitle);
  const ext = Math.max(0, Math.round(c.extrude ?? 18));
  const rawOutW = c.outline || 16;
  const rawTrack = c.titleTrack ?? 6;
  const rawTitleSize =
    hasReading29 && c.autoTitle31 === false
      ? Math.min(c.titleSize || 136, Math.max(40, ty - arch * 0.6 - inOff - 56))
      : c.titleSize || 136;

  // Auto-fit arched title inside available span using real font metrics + full outer stroke width
  const maxArcW = archHalfSpan * 1.92;
  const measuredW =
    measureSvgTextWidth(rawTitle, tFont.family, tFont.weight, rawTitleSize, rawTrack) + Math.max(0, rawTrack);
  const estTitleW = measuredW + (rawOutW + 8) * 2.2;
  const titleScale = estTitleW > maxArcW && estTitleW > 0 ? maxArcW / estTitleW : 1;
  const effTitleSize = +Math.max(c.autoTitle31 === false ? 40 : 4, rawTitleSize * titleScale).toFixed(1);
  const track = +(rawTrack * Math.min(1, titleScale)).toFixed(1);
  const outW = +Math.max(4, rawOutW * Math.max(0.68, titleScale)).toFixed(1);

  // Optional per-character Showa jitter + explicit per-character positioning & rotation (v41.46)
  let jitterDx = '';
  let jitterDy = '';
  let jitterRot = '';
  const charList46 = Array.from(rawTitle);
  const customChars46 = Array.isArray(c.charTransforms46) ? c.charTransforms46 : [];
  const hasCustomChars46 = customChars46.some((t) => t && (Number(t.dx) || Number(t.dy) || Number(t.rot)));
  if ((c.titleJitter || hasCustomChars46) && charList46.length > 0) {
    const dxs = [];
    const dys = [];
    const rots = [];
    let prevX = 0;
    let prevY = 0;
    for (let k = 0; k < charList46.length; k++) {
      const code = charList46[k].codePointAt(0) || 65;
      const jitY = c.titleJitter ? (((code * 31 + k * 17) % 9) - 4) * 1.4 : 0;
      const jitR = c.titleJitter ? (((code * 13 + k * 23) % 7) - 3) * 0.85 : 0;
      const ct = customChars46[k] || {};
      const targetX = Number(ct.dx) || 0;
      const targetY = jitY + (Number(ct.dy) || 0);
      const targetR = jitR + (Number(ct.rot) || 0);
      dxs.push((targetX - prevX).toFixed(1));
      dys.push((targetY - prevY).toFixed(1));
      prevX = targetX;
      prevY = targetY;
      rots.push(targetR.toFixed(1));
    }
    if (dxs.some((v) => v !== '0.0')) jitterDx = ` dx="${dxs.join(' ')}"`;
    if (dys.some((v) => v !== '0.0')) jitterDy = ` dy="${dys.join(' ')}"`;
    if (rots.some((v) => v !== '0.0')) jitterRot = ` rotate="${rots.join(' ')}"`;
  }
  const jitterAttrs = `${jitterDx}${jitterDy}${jitterRot}`;
  const titleEffect46 = c.titleEffect46 || 'none';
  const metalRings46 = Math.max(0, Math.min(3, Number(c.titleMetalRings46) || (titleEffect46 === 'metal-rings' ? 3 : 0)));

  // Auto-contrast lettering outline when solid/gradient title ink and outline are both very dark (v40.98)
  const hexLum98 = (hex) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return 0.5;
    const n = parseInt(m[1], 16);
    const lin = (ch) => {
      const v = ch / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  };
  const isDarkTitleInk =
    (c.titleFill === 'solid' && hexLum98(titleInks.col1) < 0.14) ||
    (c.titleFill === 'gradient' && hexLum98(titleInks.col1) < 0.14 && hexLum98(titleInks.col2) < 0.14);
  const titleTrimCol = isDarkTitleInk && hexLum98(titleInks.gold) < 0.24 ? '#fffdf5' : titleInks.gold;
  const titleOuterCol = isDarkTitleInk && outW <= 0 && hexLum98(c.shadow) < 0.24 ? '#fffdf5' : c.shadow;

  // Independent outer dark stroke, angled drop shadow, and vintage offset plate shift (v40.51)
  const outerExtra = Math.max(0, Math.min(24, c.outerStroke !== undefined ? Number(c.outerStroke) : 7));
  const shadowOff = Math.max(0, Math.min(18, Number(c.shadowOffset || 0)));
  const plateShift = Math.max(0, Math.min(8, Number(c.plateShift || 0)));

  // 3D drop extrusion stack + main dark outline + advanced Japanese typography effects (v41.46)
  let darkStack = '';
  if (titleEffect46 === 'shop-sign') {
    const signW = Math.min(820, Math.max(360, measuredW * titleScale + 120));
    const signH = Math.max(96, effTitleSize * 1.38);
    const signX = archCx - signW / 2;
    const signY = ty - effTitleSize * 0.92;
    darkStack += `<g class="shop-sign-plaque">
      <rect x="${signX.toFixed(1)}" y="${signY.toFixed(1)}" width="${signW.toFixed(1)}" height="${signH.toFixed(1)}" rx="6" fill="#f7eed7" stroke="#1d1b18" stroke-width="6"/>
      <rect x="${(signX + 8).toFixed(1)}" y="${(signY + 8).toFixed(1)}" width="${(signW - 16).toFixed(1)}" height="${(signH - 16).toFixed(1)}" rx="2" fill="none" stroke="#9e7f40" stroke-width="2.5"/>
      <rect x="${(signX + signW - 38).toFixed(1)}" y="${(signY + 14).toFixed(1)}" width="22" height="22" rx="2" fill="#b52820" opacity="0.9"/>
    </g>`;
  }
  if (titleEffect46 === 'manga-impact') {
    darkStack += `<g class="manga-impact-burst" opacity="0.88">
      <text transform="translate(-7,5) skewX(-9)"${jitterAttrs} letter-spacing="${track}" fill="#141214" stroke="#141214" stroke-width="${(outW + outerExtra + 10).toFixed(1)}" stroke-linejoin="miter"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>
      <text transform="translate(5,-4) skewX(-9)"${jitterAttrs} letter-spacing="${track}" fill="none" stroke="#fffdf5" stroke-width="${(outW + outerExtra + 4).toFixed(1)}" stroke-linejoin="miter"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>
    </g>`;
  }
  if (metalRings46 > 0) {
    const ringCols = ['#181519', '#e5ecf2', '#d4af37', '#fff8dc'];
    for (let r = metalRings46; r >= 1; r--) {
      const rw = outW + outerExtra + r * 7.5;
      const rc = ringCols[r % ringCols.length];
      darkStack += `<text class="title-metal-ring"${jitterAttrs} letter-spacing="${track}" fill="none" stroke="${rc}" stroke-width="${rw.toFixed(1)}" stroke-linejoin="round"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>`;
    }
  }
  if (shadowOff > 0) {
    darkStack += `<text transform="translate(${shadowOff.toFixed(1)},${(shadowOff + ext * 0.65).toFixed(1)})"${jitterAttrs} letter-spacing="${track}" fill="${c.shadow}" stroke="${c.shadow}" stroke-width="${(outW + outerExtra).toFixed(1)}" stroke-linejoin="round" opacity="0.45"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>`;
  }
  for (let i = ext; i >= 1; i -= 2) {
    const dy = i * 1.15;
    darkStack += `<text transform="translate(0,${dy.toFixed(1)})"${jitterAttrs} letter-spacing="${track}" fill="${c.shadow}" stroke="${titleTrimCol}" stroke-width="${(outW + Math.min(4, outerExtra)).toFixed(1)}" stroke-linejoin="round" paint-order="stroke fill"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>`;
  }
  if (outerExtra > 0) {
    darkStack += `<text${jitterAttrs} letter-spacing="${track}" fill="none" stroke="${titleOuterCol}" stroke-width="${(outW + outerExtra).toFixed(1)}" stroke-linejoin="round"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>`;
  }

  let titleLayers = c.inkBleed ? `<g filter="url(#${idPrefix}inkBleedF)">${darkStack}</g>` : darkStack;
  // Subtle Shōwa offset-press CMYK plate misregistration pass
  if (plateShift > 0) {
    titleLayers += `<g class="vintage-plate-shift" opacity="0.28">
      <text transform="translate(${(-plateShift).toFixed(1)},${(plateShift * 0.5).toFixed(1)})"${jitterAttrs} letter-spacing="${track}" fill="#00a6d6"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>
      <text transform="translate(${plateShift.toFixed(1)},${(-plateShift * 0.5).toFixed(1)})"${jitterAttrs} letter-spacing="${track}" fill="#e63928"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>
    </g>`;
  }
  // Gold trim + foreground gradient fill (+ optional halftone ami-ten screen)
  const mangaSkew = titleEffect46 === 'manga-impact' ? ' transform="skewX(-9)"' : '';
  titleLayers += `<text${mangaSkew}${jitterAttrs} letter-spacing="${track}" fill="none" stroke="${titleTrimCol}" stroke-width="${outW}" stroke-linejoin="round"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>`;
  titleLayers += `<text${mangaSkew}${jitterAttrs} letter-spacing="${track}" fill="url(#${idPrefix}titleGrad)"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${c.titleFill === 'pop' ? popLettering(rawTitle,c) : titleEsc}</textPath></text>`;
  if (titleEffect46 === 'inflated') {
    titleLayers += `<text class="title-inflated-gloss" transform="translate(0,-3.2)"${jitterAttrs} letter-spacing="${track}" fill="none" stroke="#ffffff" stroke-width="${Math.max(2.5, outW * 0.34).toFixed(1)}" stroke-linejoin="round" opacity="0.62"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>`;
    titleLayers += `<text class="title-inflated-rim" transform="translate(0,2.5)"${jitterAttrs} letter-spacing="${track}" fill="none" stroke="#000000" stroke-width="${Math.max(2, outW * 0.24).toFixed(1)}" stroke-linejoin="round" opacity="0.24"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>`;
  }
  if (c.titleHalftone) {
    titleLayers += `<text${mangaSkew}${jitterAttrs} letter-spacing="${track}" fill="url(#${idPrefix}amiTenPat)" opacity="0.34"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>`;
  }

  const box31 = measureArchedTitleBounds(
    rawTitle,
    tFont,
    effTitleSize,
    track,
    archCx,
    ty,
    archHalfSpan,
    arch,
    outW + outerExtra + plateShift * 2,
    ext * 1.15 + shadowOff + plateShift,
    c.titleJitter
  );
  if (hasReading29) {
    const furiText = String(c.reading29).trim();
    const furiLen = Array.from(furiText).length;
    const furiSize = furiLen > 10 ? 22 : furiLen > 7 ? 25 : 27;
    const furiTrack = furiLen > 8 ? 2.5 : 4.5;
    const y =
      c.autoTitle31 === false ? ty - arch * 0.6 - effTitleSize * 0.93 - outW * 0.5 - 8 : box31.top - 12;
    box31.top = Math.min(box31.top, y - furiSize - 5);
    box31.half = Math.max(
      box31.half,
      measureSvgTextWidth(furiText, 'Dela Gothic One', 400, furiSize, furiTrack) / 2 + 10
    );
    if (c.furiganaArch46 && Math.abs(arch) > 4) {
      const furiArchD = `M ${(archCx - archHalfSpan * 0.78).toFixed(1)},${(y + arch * 0.55).toFixed(1)} Q ${archCx},${(y - arch * 1.15).toFixed(1)} ${(archCx + archHalfSpan * 0.78).toFixed(1)},${(y + arch * 0.55).toFixed(1)}`;
      titleLayers += `<defs><path id="${idPrefix}furiArchPath" d="${furiArchD}"/></defs><text class="furigana-ruby" font-family="'Dela Gothic One', 'Yuji Boku', sans-serif" font-size="${furiSize}" letter-spacing="${furiTrack}" fill="#181519" stroke="#fff8df" stroke-width="6" stroke-linejoin="round" paint-order="stroke fill"><textPath href="#${idPrefix}furiArchPath" startOffset="50%" text-anchor="middle">${escXml(furiText)}</textPath></text>`;
    } else {
      titleLayers += `<text class="furigana-ruby" x="${archCx}" y="${y}" text-anchor="middle" font-family="'Dela Gothic One', 'Yuji Boku', sans-serif" font-size="${furiSize}" letter-spacing="${furiTrack}" fill="#181519" stroke="#fff8df" stroke-width="6" stroke-linejoin="round" paint-order="stroke fill">${escXml(furiText)}</text>`;
    }
  }
  // Optional Secondary Arched Subtitle under the main title
  const rawSub = (c.subTitleText || '').trim();
  const subTy = +(
    c.autoTitle31 === false ? ty + effTitleSize * 0.54 + 26 : box31.bottom + 43 + Math.abs(arch) * 0.65
  ).toFixed(1);
  const subArch = +(arch * 0.65).toFixed(1);
  const subArchPathD = `M ${(archCx - archHalfSpan * 0.92).toFixed(1)},${(subTy + subArch).toFixed(1)} Q ${archCx},${(subTy - subArch * 2.0).toFixed(1)} ${(archCx + archHalfSpan * 0.92).toFixed(1)},${(subTy + subArch).toFixed(1)}`;
  let subTitleLayer = '';
  if (rawSub) {
    const subFit = fitSvgTextToWidth(rawSub, 34, archHalfSpan * 1.72, 2.5, 18, bFont.family, bFont.weight);
    const subEsc = escXml(rawSub);
    const subBox = measureArchedTitleBounds(
      rawSub,
      bFont,
      subFit.fontSize,
      subFit.tracking,
      archCx,
      subTy,
      archHalfSpan * 0.92,
      subArch,
      9,
      0,
      false
    );
    box31.half = Math.max(box31.half, subBox.half);
    box31.bottom = Math.max(box31.bottom, subBox.bottom);
    subTitleLayer = `<g id="${idPrefix}sub-title" font-family="'${bFont.family}', 'Dela Gothic One', sans-serif" font-weight="${bFont.weight}" font-size="${subFit.fontSize}" letter-spacing="${subFit.tracking}">
      <text fill="none" stroke="#0a0a0c" stroke-width="9" stroke-linejoin="round"><textPath href="#${idPrefix}subArchPath" startOffset="50%" text-anchor="middle">${subEsc}</textPath></text>
      <text fill="${c.gold}"><textPath href="#${idPrefix}subArchPath" startOffset="50%" text-anchor="middle">${subEsc}</textPath></text>
    </g>`;
  }

  const fit31 = computeArchedTitleLayout(
    c,
    dcShape,
    box31,
    archCx,
    archHalfSpan,
    inOff + innerW + kl + 11,
    effTitleSize
  );
  // Optional Vertical Japanese Tategaki Cartouche (Daisen / 題箋)
  const tategakiLayer = renderTategakiLayer(c,kFont,idPrefix);

  // Optional Hand-Cut Woodblock Border via rough.js (with pure-SVG fallback if offline)
  let roughBorderOverlay = '';
  if (c.roughBorder) {
    let paths = '';
    try {
      if (typeof rough !== 'undefined' && rough.generator) {
        const gen = rough.generator();
        const optsR = {
          roughness: 1.8,
          bowing: 1.4,
          stroke: frame.accent,
          strokeWidth: Math.max(2.5, kl * 1.15),
          seed: 1880,
        };
        const r1 = gen.rectangle(outer, outer, 1000 - outer * 2, 1000 - outer * 2, optsR);
        const r2 = gen.rectangle(inOff, inOff, 1000 - inOff * 2, 1000 - inOff * 2, {
          ...optsR,
          roughness: 1.5,
          seed: 1881,
        });
        [r1, r2].forEach((drawable) => {
          gen.toPaths(drawable).forEach((p) => {
            paths += `<path d="${p.d}" fill="none" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round"/>`;
          });
        });
      }
    } catch (e) {
      console.warn('[js/svg-sticker.js]', e);
    }
    if (!paths) {
      paths = `<rect x="${outer}" y="${outer}" width="${1000 - outer * 2}" height="${1000 - outer * 2}" fill="none" stroke="${frame.accent}" stroke-width="${(kl * 1.2).toFixed(1)}" stroke-dasharray="38,3,52,2"/>`;
    }
    roughBorderOverlay = `<g id="${idPrefix}rough-woodblock-border">${paths}</g>`;
  }

  const guidesLayer = includeGuides
    ? `<g id="${idPrefix}guides" pointer-events="none"><rect x="38.5" y="38.5" width="923" height="923" fill="none" stroke="#00ebff" stroke-width="2.5" stroke-dasharray="14,8"/><rect x="77" y="77" width="846" height="846" fill="none" stroke="#ff55c3" stroke-width="2" stroke-dasharray="10,6"/></g>`
    : '';

  const stMm = getStickerMm();
  const bleedU = includeBleed ? +(1000 * (2 / stMm)).toFixed(2) : 0;
  const vb = includeBleed
    ? `${(-bleedU).toFixed(2)} ${(-bleedU).toFixed(2)} ${(1000 + bleedU * 2).toFixed(2)} ${(1000 + bleedU * 2).toFixed(2)}`
    : '0 0 1000 1000';
  const bleedCropMarks =
    includeBleed && includeCropMarks
      ? (() => {
          const g = 10,
            m = Math.max(16, +(bleedU - 6).toFixed(1));
          const lines = `
          <line x1="${-m}" y1="0" x2="${-g}" y2="0"/><line x1="0" y1="${-m}" x2="0" y2="${-g}"/>
          <line x1="${1000 + g}" y1="0" x2="${1000 + m}" y2="0"/><line x1="1000" y1="${-m}" x2="1000" y2="${-g}"/>
          <line x1="${-m}" y1="1000" x2="${-g}" y2="1000"/><line x1="0" y1="${1000 + g}" x2="0" y2="${1000 + m}"/>
          <line x1="${1000 + g}" y1="1000" x2="${1000 + m}" y2="1000"/><line x1="1000" y1="${1000 + g}" x2="1000" y2="${1000 + m}"/>`;
          return `<g id="press-crop-marks" pointer-events="none" stroke-linecap="butt"><g stroke="#ffffff" stroke-width="5" opacity="0.8">${lines}</g><g stroke="#000000" stroke-width="2.2">${lines}</g></g>`;
        })()
      : '';
  const backdropMarkup = includeBackdrop
    ? includeBleed
      ? `<g transform="translate(${(-bleedU).toFixed(2)},${(-bleedU).toFixed(2)}) scale(${((1000 + bleedU * 2) / 1000).toFixed(4)})">${buildStickerBackdropSVG(idPrefix, c.backdrop, c.col1, c.holoStyle, c)}</g>`
      : buildStickerBackdropSVG(idPrefix, c.backdrop, c.col1, c.holoStyle, c)
    : '';

  const useClip = !includeBleed && (c.dieCutCorners || dcShape !== 'square');
  const railFill =
    c.borderFill === 'gold-grad'
      ? `url(#${idPrefix}goldFoilGrad)`
      : c.borderFill === 'silver-grad'
        ? `url(#${idPrefix}silverFoilGrad)`
        : c.borderFill === 'copper-grad'
          ? `url(#${idPrefix}copperFoilGrad)`
          : c.borderFill === 'rainbow-grad'
            ? `url(#${idPrefix}rainbowGrad)`
            : frame.gold;

  const vintage49 = buildVintagePrintEffects49(c, idPrefix);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${widthAttr}" height="${heightAttr}">
    <defs>
      <linearGradient id="${idPrefix}titleGrad" x1="0%" y1="0%" x2="${c.titleFill === 'rainbow' ? '100%' : '0%'}" y2="${c.titleFill === 'rainbow' ? '0%' : '100%'}">${gradStops}</linearGradient>
      <linearGradient id="${idPrefix}holoSheen" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fff" stop-opacity="0.22"/><stop offset="38%" stop-color="#ffeb8c" stop-opacity="0.10"/><stop offset="68%" stop-color="#78fff5" stop-opacity="0.16"/><stop offset="100%" stop-color="#fff" stop-opacity="0.20"/></linearGradient>
      <linearGradient id="${idPrefix}rainbowGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff4d6d"/><stop offset="22%" stop-color="#ffd166"/><stop offset="45%" stop-color="#06d6a0"/><stop offset="68%" stop-color="#118ab2"/><stop offset="88%" stop-color="#9b5de5"/><stop offset="100%" stop-color="#ff4d6d"/></linearGradient>
      <linearGradient id="${idPrefix}goldFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#b8861e"/><stop offset="28%" stop-color="#f3d479"/><stop offset="52%" stop-color="#c9972c"/><stop offset="78%" stop-color="#fae49e"/><stop offset="100%" stop-color="#9c6e14"/></linearGradient>
      <linearGradient id="${idPrefix}silverFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#8b949e"/><stop offset="30%" stop-color="#eef2f6"/><stop offset="54%" stop-color="#9aa3ad"/><stop offset="78%" stop-color="#f5f7fa"/><stop offset="100%" stop-color="#78818b"/></linearGradient>
      <linearGradient id="${idPrefix}copperFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#8a3b1b"/><stop offset="30%" stop-color="#e89a6b"/><stop offset="55%" stop-color="#b3542d"/><stop offset="80%" stop-color="#f2b992"/><stop offset="100%" stop-color="#6e2c12"/></linearGradient>
      <filter id="${idPrefix}hankoFilter" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="3" seed="7" result="noise"/>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="4.2" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <pattern id="${idPrefix}amiTenPat" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx="7" cy="7" r="2.7" fill="#0a0a0c"/>
      </pattern>
      <filter id="${idPrefix}inkBleedF" x="-4%" y="-4%" width="108%" height="108%">
        <feGaussianBlur stdDeviation="0.9"/>
      </filter>
      ${artShadowDef}
      <clipPath id="${idPrefix}dieCutClip">${getDieCutGeom(0)}</clipPath>
      <clipPath id="${idPrefix}innerArtClip">${getDieCutGeom(inOff)}</clipPath>
      <pattern id="${idPrefix}matGrid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50,0 L0,0 0,50" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/></pattern>
      ${frame.defs}
      ${patDef}
      ${centerFillDefs}
      <path id="${idPrefix}archPath" d="${archPathD}" fill="none"/>
      <path id="${idPrefix}subArchPath" d="${subArchPathD}" fill="none"/>
      <g id="${idPrefix}cornerMotif">${buildStickerCornerSVG(frame.corners, outer, b, bw, kl)}</g>
      ${Array.from({length:4}, (_,i) => c.cornerOverrides?.[i] ? `<g id="${idPrefix}cornerMotif${i}">${buildStickerCornerSVG({...frame.corners,cornerStyle:c.cornerOverrides[i]}, outer, b, bw, kl)}</g>` : '').join('')}
      ${vintage49.defs}
    </defs>
    <g${useClip ? ` clip-path="url(#${idPrefix}dieCutClip)"` : ''}${ink ? '' : vintage49.filterAttr}>
    ${opts?.showChecker && isClearSurface(c) ? `<defs><pattern id="${idPrefix}preview-checker" width="64" height="64" patternUnits="userSpaceOnUse"><rect width="64" height="64" fill="#efe8dc"/><path d="M0 0H32V32H0Z M32 32H64V64H32Z" fill="#dfd5c4"/></pattern></defs><rect width="1000" height="1000" fill="url(#${idPrefix}preview-checker)"/>` : ''}
    ${backdropMarkup}
    ${showBorderLayer ? expose('border', centerFillLayer) : ''}
    ${showBorderLayer ? expose('border', starburstLayer) : ''}
    ${extras('base')}
    ${expose('art', splitArt.back)}
    ${extras('middle')}
    ${expose('border',
      showBorderLayer && (!noFrame || dcShape === 'square')
        ? dcShape === 'square'
          ? `${noFrame ? '' : `<g id="${idPrefix}border-frame" fill="${railFill}" stroke="${frame.accent}" stroke-width="${kl}" stroke-linejoin="round">
      ${openCorner ? [[outer,railW],[inOff,innerW]].map(([pad,width]) =>
        `<path fill-rule="evenodd" d="M${pad} ${pad}H${1000-pad}V${1000-pad}H${pad}Z M${pad+width} ${pad+width}H${1000-pad-width}V${1000-pad-width}H${pad+width}Z"/>`).join('') : `
      <rect x="${outer + cut}" y="${outer}" width="${1000 - (outer + cut) * 2}" height="${railW}"/>
      <rect x="${outer + cut}" y="${1000 - outer - railW}" width="${1000 - (outer + cut) * 2}" height="${railW}"/>
      <rect x="${outer}" y="${outer + cut}" width="${railW}" height="${1000 - (outer + cut) * 2}"/>
      <rect x="${1000 - outer - railW}" y="${outer + cut}" width="${railW}" height="${1000 - (outer + cut) * 2}"/>
      <rect x="${outer + inCut}" y="${inOff}" width="${1000 - (outer + inCut) * 2}" height="${innerW}"/>
      <rect x="${outer + inCut}" y="${1000 - inOff - innerW}" width="${1000 - (outer + inCut) * 2}" height="${innerW}"/>
      <rect x="${inOff}" y="${outer + inCut}" width="${innerW}" height="${1000 - (outer + inCut) * 2}"/>
      <rect x="${1000 - inOff - innerW}" y="${outer + inCut}" width="${innerW}" height="${1000 - (outer + inCut) * 2}"/>
      `}
      ${paintBand(railOverlay)}
    </g>
    ${roughBorderOverlay}`}
    <g id="${idPrefix}corner-ornaments">
      ${['','translate(1000,0) scale(-1,1)','translate(0,1000) scale(1,-1)','translate(1000,1000) scale(-1,-1)'].map((transform,i) => `<use href="#${idPrefix}cornerMotif${c.cornerOverrides?.[i] ? i : ''}"${transform ? ` transform="${transform}"` : ''}/>`).join('')}
    </g>`
          : ['shield','bloom','burst','torii','scallop','fan'].includes(dcShape)
          ? shapedBorderFrame(dcShape,idPrefix,railFill,frame.accent,outer,railW,inOff,innerW,kl,patterned && c.layoutMode === 'band' ? paintBand : null)
          : `<g id="${idPrefix}border-frame" fill="none" stroke-linejoin="round">
      <g stroke="${frame.accent}" stroke-width="${(railW + kl * 2).toFixed(1)}">${getDieCutGeom(outer + railW / 2)}</g>
      <g stroke="${railFill}" stroke-width="${railW.toFixed(1)}">${getDieCutGeom(outer + railW / 2)}</g>
      ${patterned && c.layoutMode === 'band' ? paintBand(`<g fill="none" stroke="url(#${idPrefix}bandPat)" stroke-width="${railW.toFixed(1)}">${getDieCutGeom(outer + railW / 2)}</g>`) : ''}
      <g stroke="${frame.accent}" stroke-width="${(innerW + kl * 1.4).toFixed(1)}">${getDieCutGeom(inOff + innerW / 2)}</g>
      <g stroke="${railFill}" stroke-width="${innerW.toFixed(1)}">${getDieCutGeom(inOff + innerW / 2)}</g>
    </g>`
        : ''
    )}${expose('art', splitArt.frame)}
    ${expose('crestBadge', showCrestBadgeLayer && c.crestMode !== 'none' ? `<g id="${idPrefix}kanji-crest">${crestFrame}${crestInner}</g>` : '')}
    ${expose('title', showTitleLayer ? `<g ${fit31}><g id="${idPrefix}main-title" font-family="'${tFont.family}', 'Dela Gothic One', sans-serif" font-weight="${tFont.weight}" font-size="${effTitleSize}">${titleLayers}</g>${subTitleLayer}</g>` : '')}
    ${expose('art', splitArt.front)}
    ${extras('top')}
    ${expose('crestBadge',
      showCrestBadgeLayer
        ? `<g id="${idPrefix}number-badge" transform="translate(${badgeX},${badgeY})" font-family="'${bFont.family}', 'Dela Gothic One', sans-serif" font-weight="${bFont.weight}" text-anchor="middle" dominant-baseline="central" stroke-linejoin="round">
      ${c.badgePrefix ? `<text x="0" y="-26" font-size="${prefixSize31}" fill="none" stroke="#0a0a0c" stroke-width="11">${escXml(c.badgePrefix)}</text><text x="0" y="-26" font-size="${prefixSize31}" fill="#ffffff">${escXml(c.badgePrefix)}</text>` : ''}
      ${
        c.badgeNum
          ? (() => {
              const bFit = fitSvgTextToWidth(c.badgeNum, 62, 128, 0, 28, bFont.family, bFont.weight);
              return `<text x="0" y="24" font-size="${bFit.fontSize}" fill="none" stroke="#0a0a0c" stroke-width="14"${bFit.textLengthAttr}>${escXml(c.badgeNum)}</text><text x="0" y="24" font-size="${bFit.fontSize}" fill="#ffffff"${bFit.textLengthAttr}>${escXml(c.badgeNum)}</text>`;
            })()
          : ''
      }
    </g>
    ${tategakiLayer}
    ${
      c.showPlate && c.plateText
        ? (() => {
            const pFit = fitSvgTextToWidth(c.plateText, 26, 384, 0, 14, bFont.family, bFont.weight);
            const py = isCustomCut(dcShape) || dcShape === 'diamond'
              ? 755
              : dcShape === 'shield'
                ? 790
                : dcShape === 'circle' || dcShape === 'scallop'
                  ? 842
                  : dcShape === 'ema'
                    ? 852
                    : 882;
            const pw = isCustomCut(dcShape) || dcShape === 'diamond'
              ? 280
              : dcShape === 'shield'
                ? 320
                : dcShape === 'circle' || dcShape === 'scallop'
                  ? 360
                  : dcShape === 'ema'
                    ? 380
                    : 420;
            const px = 500 - pw / 2;
            return `<g id="${idPrefix}bottom-plate"><rect x="${px}" y="${py}" width="${pw}" height="52" rx="10" fill="#0a0a0c" stroke="${c.gold}" stroke-width="6.5"/><text x="500" y="${py + 27}" font-family="'${bFont.family}', 'Dela Gothic One', sans-serif" font-weight="${bFont.weight}" font-size="${pFit.fontSize}" fill="${c.gold}" text-anchor="middle" dominant-baseline="central"${pFit.textLengthAttr}>${escXml(c.plateText)}</text></g>`;
          })()
        : ''
    }`
        : ''
    )}
    ${ink ? '' : vintage49.overlay}
    </g>
    ${includeCutContour ? `<g id="CutContour" fill="none" stroke="#EC008C" stroke-width="1.5">${getDieCutGeom(0.5)}</g>` : ''}
    ${bleedCropMarks}
    ${guidesLayer}
  </svg>`;
}


// Authentic vertical Japanese (tategaki) punctuation rotation & small-kana optical nudge (v40.53)
function renderTategakiLayer(c,kFont,idPrefix) {
  let tategakiLayer = '';
  const isSound = comicSounds.includes(c.comicSound) && (!c.tategakiSide || c.tategakiSide === 'none');
  if (isSound) {
    c = {...c,tategakiSide:'left',tategakiText:c.comicSound,tategakiStyle46:'manga-callout'};
  }
  const tatSide = c.tategakiSide || 'none';
  const tatRaw = typeof normalizeHalfwidthKana98 === 'function' ? normalizeHalfwidthKana98(c.tategakiText || '') : (c.tategakiText || '');
  const tatChars = Array.from(tatRaw.trim().normalize('NFC')).slice(0, 12);
  if (tatSide !== 'none' && tatChars.length) {
    const boxW = 74;
    const charStep = Math.min(58, Math.floor(430 / tatChars.length));
    const fSize = Math.min(48, Math.max(30, charStep - 6));
    const boxH = Math.max(140, tatChars.length * charStep + 34);
    const boxX = tatSide === 'right' ? 814 : 112;
    const boxY = Math.max(264, Math.min(860 - boxH, Math.round(555 - boxH / 2)));
    const cx = boxX + boxW / 2;
    let charsSvg = '';
    tatChars.forEach((ch, idx) => {
      const cy = boxY + 24 + idx * charStep + charStep / 2 - 4;
      const turn = tategakiGlyphTransform(ch, cx, cy, fSize);
      const tfAttr = turn ? ` transform="${turn}"` : '';
      const outline = isSound ? ' stroke="#fff6df" stroke-width="5" stroke-linejoin="round" paint-order="stroke fill"' : '';
      charsSvg += `<text${outline}${tfAttr} x="${cx}" y="${cy.toFixed(1)}" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="${fSize}" fill="#1D1B18" text-anchor="middle" dominant-baseline="central">${escXml(ch)}</text>`;
    });
    const tatStyle46 = c.tategakiStyle46 || 'daisen';
    let tatFrameSvg = '';
    if (isSound) {
      // Keep a continuous drag target through the gaps between the glyphs.
      tatFrameSvg = `<rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" fill="none" pointer-events="all"/>`;
    } else if (tatStyle46 === 'nobori') {
      const notchY = boxY + boxH - 18;
      tatFrameSvg = `
        <path d="M ${boxX},${boxY} H ${boxX + boxW} V ${boxY + boxH} L ${cx},${notchY} L ${boxX},${boxY + boxH} Z" fill="#FAF5E8" stroke="#1D1B18" stroke-width="5" stroke-linejoin="round"/>
        <rect x="${boxX + 4}" y="${boxY + 4}" width="${boxW - 8}" height="22" fill="#B52820"/>
        <line x1="${boxX + 8}" y1="${boxY + 30}" x2="${boxX + boxW - 8}" y2="${boxY + 30}" stroke="${c.gold}" stroke-width="2.5"/>`;
    } else if (tatStyle46 === 'kanban') {
      tatFrameSvg = `
        <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="5" fill="#E6CFA3" stroke="#2B1E14" stroke-width="6"/>
        <rect x="${boxX + 7}" y="${boxY + 7}" width="${boxW - 14}" height="${boxH - 14}" rx="2" fill="none" stroke="#6B4C2A" stroke-width="2"/>
        <circle cx="${cx}" cy="${boxY + 14}" r="4.5" fill="#2B1E14"/>`;
    } else if (tatStyle46 === 'manga-callout') {
      tatFrameSvg = `
        <polygon points="${boxX - 4},${boxY + 6} ${boxX + boxW + 4},${boxY - 4} ${boxX + boxW + 2},${boxY + boxH + 4} ${boxX - 2},${boxY + boxH - 4}" fill="#FFFFFF" stroke="#111114" stroke-width="6" stroke-linejoin="miter"/>
        <rect x="${boxX + 6}" y="${boxY + 6}" width="${boxW - 12}" height="${boxH - 12}" fill="none" stroke="#E11D48" stroke-width="2.5" stroke-dasharray="8 4"/>`;
    } else {
      tatFrameSvg = `
        <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="2" fill="#FAF5E8" stroke="#1D1B18" stroke-width="5"/>
        <rect x="${boxX + 7}" y="${boxY + 7}" width="${boxW - 14}" height="${boxH - 14}" fill="none" stroke="${c.gold}" stroke-width="2.6"/>`;
    }
    tategakiLayer = `<g id="${idPrefix}tategaki-daisen" data-tategaki-style="${tatStyle46}"${isSound ? ` data-comic-sound="1" transform="${comicSoundTransform(comicSoundPosition(c))}"` : ''}>
      ${tatFrameSvg}
      ${charsSvg}
    </g>`;
  }

  return tategakiLayer;
}

function tategakiGlyphTransform(ch, cx, cy, fSize) {
  if ('ー－—―〜～「」『』（）【】〈〉《》〔〕［］：；＝…→←'.includes(ch)) {
    return `rotate(90 ${Number(cx).toFixed(1)} ${Number(cy).toFixed(1)})`;
  }
  if ('、。，．'.includes(ch)) {
    return `translate(${(fSize * 0.36).toFixed(1)} ${(-fSize * 0.36).toFixed(1)})`;
  }
  if ('ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ'.includes(ch)) {
    return `translate(${(fSize * 0.11).toFixed(1)} ${(-fSize * 0.11).toFixed(1)})`;
  }
  return '';
}

// Authentic Japanese 48x48mm uragaki (裏書) peel-off paper liner stocks
const URA_SEAL_STOCKS = {
  washi: {
    label: 'Washi',
    paper: '#f5eee0',
    paperWell: '#ede3cf',
    ink: '#211d1a',
    inkSoft: '#5e5347',
    stamp: '#c83728',
    rule: '#bfb29a',
    slit: 'rgba(33, 29, 26, 0.24)',
    slitHi: 'rgba(255, 252, 245, 0.65)',
  },
  showa: {
    label: 'Shōwa',
    paper: '#f6eb9c',
    paperWell: '#ede082',
    ink: '#182f68',
    inkSoft: '#3d5284',
    stamp: '#b82722',
    rule: '#b5a75b',
    slit: 'rgba(24, 47, 104, 0.24)',
    slitHi: 'rgba(255, 252, 224, 0.55)',
  },
  sky: {
    label: 'Sky',
    paper: '#dfecf2',
    paperWell: '#d1e3ec',
    ink: '#172c47',
    inkSoft: '#445d7a',
    stamp: '#b93228',
    rule: '#9bb5c4',
    slit: 'rgba(23, 44, 71, 0.24)',
    slitHi: 'rgba(255, 255, 255, 0.6)',
  },
  kraft: {
    label: 'Kraft',
    paper: '#d7c29e',
    paperWell: '#ccb48c',
    ink: '#1f1914',
    inkSoft: '#524436',
    stamp: '#a8291e',
    rule: '#9c8666',
    slit: 'rgba(31, 25, 20, 0.26)',
    slitHi: 'rgba(255, 246, 230, 0.35)',
  },
};

// Classic Japanese 48x48mm ura-seal (裏書 / peel-off paper liner back) generator
function wrapSealBack43(text, maxUnits, maxLines, stripSize = 0) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  // The main story panel has about 800 SVG units of usable width.
  // Normalise measured glyph widths to the existing 35-unit budget so
  // story generation and preflight use the same line count as the artwork.
  const ctx = stripSize || maxUnits === 35 ? document.createElement('canvas').getContext('2d') : null;
  if (ctx) ctx.font = "600 "+(stripSize || 27)+"px 'IBM Plex Sans', 'Noto Sans JP', 'Dela Gothic One', sans-serif";
  const charW = ctx ? ch => ctx.measureText(ch).width * 35 / 770 : (ch) => (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 1.75 : 1);
  const lines = [];
  let cur = '';
  let curW = 0;
  // Keep Japanese opening brackets with the next glyph and punctuation with
  // the previous one. Latin words keep their normal break opportunities.
  const tokens = clean.match(/\s+|[「『（【〈《]*(?:[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]|[^\s\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー「『（【〈《]+|.)[、。！？・」』）】〉》ぁぃぅぇぉっゃゅょァィゥェォッャュョー]*/gu) || [];
  const space = charW(' ');
  for (const tok of tokens) {
    if (!tok) continue;
    if (/^\s+$/.test(tok)) {
      if (cur && curW + space <= maxUnits) {
        cur += ' ';
        curW += space;
      }
      continue;
    }
    let tokW = 0;
    for (const ch of Array.from(tok)) tokW += charW(ch);
    if (tokW > maxUnits) {
      for (const ch of Array.from(tok)) {
        const cw = charW(ch);
        if (cur && curW + cw > maxUnits) {
          lines.push(cur.trim());
          if (lines.length >= maxLines) return lines;
          cur = ch;
          curW = cw;
        } else {
          cur += ch;
          curW += cw;
        }
      }
    } else if (cur && curW + tokW > maxUnits) {
      lines.push(cur.trim());
      if (lines.length >= maxLines) return lines;
      cur = tok;
      curW = tokW;
    } else {
      cur += tok;
      curW += tokW;
    }
  }
  if (cur.trim() && lines.length < maxLines) lines.push(cur.trim());
  return lines;
}

function shortFieldNote(text) {
  const first = text.split(/(?<=[.!?])\s+|(?<=[。！？])/u)[0];
  const lines = wrapSealBack43(first,38,Infinity);
  if (lines.length <= 2) return first;
  return lines[0] + ' ' + lines[1].slice(0,-1).trimEnd() + '…';
}

function backSections(s) {
    const mode = s?.uraInfoMode || card?.backInfoMode || 'lore';
    return s?.uraSections || {lore:mode!=='stats'||s?.uraCaption==='note',
      rumour:mode!=='stats'||s?.uraCaption!=='note',stats:mode==='stats'};
  }

  function sealBackContent(c) {
  const titleStr = ((c && c.titleText) || 'MONSTER').trim();
  const jpSub = c && c.jpName29 && c.jpName29 !== titleStr ? c.jpName29.trim() : '';
  const brandStr = ((card && card.brandLeft) || (c && c.plateText) || 'HAKU PRESS').trim();
  const filter = c?.artVinylFilter;
    const colourwayStr = filter === 'custom' ? 'Custom' : filter === 'none' ? 'Original' : creatureInks[filter]?.[0] || ((c && c.colourway) || (card && card.hcColorway) || '1ST EDITION').trim();
  const effHeight = (c && c.uraHeight && c.uraHeight.trim()) || card?.statHeight || '45m';
  const effWeight = (c && c.uraWeight && c.uraWeight.trim()) || card?.statWeight || '22,000t';
  const effOrigin = (c && c.uraOrigin && c.uraOrigin.trim()) || card?.statOrigin || 'TOKYO BAY';
  const turn = (c?.guideSeed >>> 0) % 1000000;
  const loreRaw = c?.uraLore?.trim() || card?.backLore?.trim() ||
    sealSuggestion(c || {},'lore',turn).uraLore;
  const caption = card?.eggCaption?.trim();
  const rumorText = c?.uraRumor?.trim() ||
    (caption && caption.toLowerCase() !== brandStr.toLowerCase() && caption.toUpperCase() !== 'BAD PULL TOYS' ? caption : '') ||
    sealSuggestion(c || {},'shortRumour',turn).uraRumor;
  const mode = c?.uraInfoMode || card?.backInfoMode || 'lore';
  if (c?.uraSections) {
      const {lore,rumour,stats} = backSections(c);
      const notes = c.uraLore?.trim() || c.uraFieldNote?.trim() || loreRaw;
      const rumours = c.uraRumours?.trim() || rumorText;
      const mainText = lore ? notes : rumours;
      const noteBelow = stats && lore && !rumour;
      const stripText = noteBelow ? notes : rumour && (stats || lore) ? rumours : '';
      return {mainText,noteBelow,stripText,titleStr,jpSub,brandStr,colourwayStr,effHeight,effWeight,effOrigin,loreRaw,rumorText};
    }
    const noteBelow = mode === 'rumour' || (mode === 'stats' && c?.uraCaption === 'note');
  const mainText = mode === 'rumour'
    ? c?.uraRumours?.trim() || c?.uraRumor?.trim() || sealSuggestion(c || {},'rumour',turn).uraRumours
    : loreRaw;
  const note = c?.uraFieldNote?.trim() || shortFieldNote(loreRaw);
  const stripText = noteBelow ? note : rumorText;
  return {mainText,noteBelow,stripText,titleStr,jpSub,brandStr,colourwayStr,effHeight,effWeight,effOrigin,loreRaw,rumorText};
}

// The proof, print SVG and preflight share the same visible copy and line limits.
function sealBackLayout(c,content=sealBackContent(c)) {
  const shown = backSections(c);
  const both = shown.stats && shown.lore && shown.rumour;
  const mode = c?.uraSections ? (shown.stats ? 'stats' : shown.lore ? 'lore' : 'rumour')
    : c?.uraInfoMode || card?.backInfoMode || 'lore';
  function fit(text,size,limit,notes) {
    const parts = notes ? text.split(/(?=\b(?:Known ability|Weakness)\s*:|確認された能力は|弱点は)/iu) : [text];
    if (parts.length > limit) parts.push(parts.splice(limit-1).join(''));
    if (parts.length === 3 && limit === 4) {
      const last = parts[2].split(/(?<=[.!?])\s+|(?<=。)/u);
      if (last.length > 1) parts.splice(2,1,last[0],last.slice(1).join(' '));
    }
    const wrap = () => parts.flatMap(part => wrapSealBack43(part,35,Infinity,size));
    let lines = wrap();
    while (lines.length > limit && size > 1) {
      size--;
      lines = wrap();
    }
    return {lines,size,limit};
  }
  const main = fit(both || (!shown.stats && (shown.lore || shown.rumour)) ? content.mainText : '',both ? 23 : 27,4,mode !== 'rumour');
  const strip = fit(content.stripText,22,3,content.noteBelow);
  return {shown,both,mode,main,strip};
}

function sealBackType(text,family,size,width,tracking=0,weight=700) {
  const fit = fitSvgTextToWidth(text,size,width,tracking,Math.min(size,18),family,weight);
  return `font-size="${fit.fontSize}" letter-spacing="${fit.tracking}"${fit.textLengthAttr}`;
}

function renderStickerBackSVG(c, idPrefix, opts) {
  const {
    includeBleed = false,
    includeGuides = false,
    includeCropMarks = false,
    includeCutContour = false,
    showPeelSlit = false,
    stockKey = (typeof ui !== 'undefined' && ui.stickerBackStock) || 'washi',
    widthAttr = '100%',
    heightAttr = '100%',
  } = opts || {};

  const st = URA_SEAL_STOCKS[stockKey] || URA_SEAL_STOCKS.washi;
  const stMm = getStickerMm();
  const bleedU = includeBleed ? (2 / stMm) * 1000 : 0;
  const vbMin = -bleedU;
  const vbSpan = 1000 + bleedU * 2;
  const ink = st.ink;
  const inkSoft = st.inkSoft;
  const stamp = st.stamp;
  const paper = st.paper;
  const paperWell = st.paperWell;
  const rule = st.rule;

  const numStr = `${(c && c.badgePrefix) || 'No.'}${(c && c.badgeNum) || '01'}`.trim();
  const content = sealBackContent(c);
  const {titleStr,jpSub,brandStr,colourwayStr,effHeight,effWeight,effOrigin,noteBelow,stripText} = content;
  const {shown,both,mode:effBackMode,main,strip} = sealBackLayout(c,content);
  const tategakiStr = ((c && c.tategakiText) || '怪獣標本').trim();
  const hasCjkTitle = /[ぁ-ヿ一-龯]/.test(titleStr);
  const titleFontFam = hasCjkTitle
    ? "'Dela Gothic One', 'Yuji Boku', serif"
    : `'${(c && c.titleFont) || 'Anton'}', 'Cormorant Garamond', serif`;
  const titleFace = hasCjkTitle ? 'Dela Gothic One' : c?.titleFont || 'Anton';
  const brand = brandStr.toUpperCase();
  const footer = card?.footerText || `${brandStr} COLLECTIBLE SEAL`;

  // Convert hex ink color to normalized RGB for single-ink monochrome SVG cameo filter
  const hexToRgb01 = (hex) => {
    const clean = String(hex || '#211d1a').replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    return [isNaN(r) ? 0.13 : r, isNaN(g) ? 0.11 : g, isNaN(b) ? 0.1 : b];
  };
  const [ir, ig, ib] = hexToRgb01(ink);
  const [pr, pg, pb] = hexToRgb01(paperWell);
  // Map luminance L -> ink*(1-L) + paperWell*L so white becomes paperWell and dark becomes offset ink
  const inkTintMatrix = [
    (pr - ir) * 0.299, (pr - ir) * 0.587, (pr - ir) * 0.114, 0, ir,
    (pg - ig) * 0.299, (pg - ig) * 0.587, (pg - ig) * 0.114, 0, ig,
    (pb - ib) * 0.299, (pb - ib) * 0.587, (pb - ib) * 0.114, 0, ib,
    0, 0, 0, 1, 0,
  ].map((n) => Number(n).toFixed(4)).join(' ');

  // Echo the active sticker's Cutler border motif as a quiet single-ink micro-ribbon
  const borderMotif = (c && c.borderStyle) || 'web20';
  const patId = `${idPrefix}ura-cutler`;
  const patDef =
    !['none','blank'].includes(borderMotif) && typeof buildCutlerPatternDef === 'function'
      ? buildCutlerPatternDef(patId, borderMotif, ink, 'none', 28, 1.8)
      : '';

  // Monochrome cameo of uploaded head art (or fallback Cutler kamon crest)
  const artHref = typeof getStickerArtUrl === 'function' ? getStickerArtUrl(c) : null;
  const cameoInner = artHref
    ? `<image href="${artHref}" x="668" y="178" width="168" height="168" preserveAspectRatio="xMidYMid meet" filter="url(#${idPrefix}ura-inkstamp)"/>`
    : typeof buildCutlerEmblemSVG === 'function'
      ? buildCutlerEmblemSVG(
          (card && card.headEmblem && card.headEmblem !== 'none' ? card.headEmblem : (c && c.kamonType) || 'kiku'),
          752,
          262,
          68,
          ink,
          stamp,
          paperWell,
          (c && c.kanjiText) || '箔',
          'Yuji Boku'
        )
      : '';

  // Deterministic vertical tategaki characters stacked in right margin column
  const tateChars = Array.from(tategakiStr).slice(0, 5);
  const tateStep = tateChars.length > 4 ? 36 : 42;
  const tateStartY = 262 - ((tateChars.length - 1) * tateStep) / 2;
  const tateMarkup = tateChars
    .map((ch, idx) => {
      const cy = tateStartY + idx * tateStep;
      const turn = tategakiGlyphTransform(ch, 904, cy, 30);
      const tfAttr = turn ? ` transform="${turn}"` : '';
      return `<text${tfAttr} x="904" y="${cy.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="'Yuji Boku', 'Noto Serif JP', serif" font-size="30" font-weight="400" fill="${ink}">${escXml(ch)}</text>`;
    })
    .join('');

  // Bilingual-safe word/character wrapper for 48mm lore box
  const isStatsMode = effBackMode === 'stats';
  const pwr = Math.max(0, Math.min(100, Number(c?.uraPower ?? card?.statPower ?? 85)));
  const def = Math.max(0, Math.min(100, Number(c?.uraDefense ?? card?.statDefense ?? 70)));
  const spd = Math.max(0, Math.min(100, Number(c?.uraSpeed ?? card?.statSpeed ?? 60)));

  const buildPips = (val, x0, y0, col) => {
    const filled = Math.max(1, Math.min(5, Math.round(val / 20)));
    let out = '';
    for (let i = 0; i < 5; i++) {
      const px = x0 + i * 24;
      out +=
        i < filled
          ? `<rect x="${px}" y="${y0}" width="16" height="16" fill="${col}"/>`
          : `<rect x="${px}" y="${y0}" width="16" height="16" fill="none" stroke="${inkSoft}" stroke-width="2"/>`;
    }
    return out;
  };

  let bodySection = '';
  if (isStatsMode) {
    // Authentic Shōwa kaiju zukan ledger (no rounded RPG progress bars)
    bodySection = `
      <rect x="68" y="408" width="864" height="248" fill="${paperWell}" stroke="${ink}" stroke-width="2.5"/>
      <rect x="86" y="392" width="276" height="32" fill="${paper}" stroke="${ink}" stroke-width="2"/>
      <text x="224" y="409" text-anchor="middle" dominant-baseline="central" font-family="'IBM Plex Mono', 'Noto Serif JP', 'Dela Gothic One', 'Yuji Boku', monospace" font-size="18" font-weight="700" letter-spacing="1.5" fill="${ink}">標本諸元 · SPECIMEN</text>

      <!-- Upper zukan measurements -->
      <line x1="68" y1="530" x2="932" y2="530" stroke="${ink}" stroke-width="2"/>
      <line x1="356" y1="424" x2="356" y2="656" stroke="${rule}" stroke-width="2"/>
      <line x1="644" y1="424" x2="644" y2="656" stroke="${rule}" stroke-width="2"/>

      <g text-anchor="middle">
        <text x="212" y="454" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="18" font-weight="600" fill="${inkSoft}">身長 · HT</text>
        <text x="212" y="498" font-family="'Cormorant Garamond', 'IBM Plex Sans', serif" ${sealBackType(String(effHeight),'Cormorant Garamond',38,252,0,700)} font-weight="700" fill="${ink}">${escXml(String(effHeight))}</text>

        <text x="500" y="454" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="18" font-weight="600" fill="${inkSoft}">体重 · WT</text>
        <text x="500" y="498" font-family="'Cormorant Garamond', 'IBM Plex Sans', serif" ${sealBackType(String(effWeight),'Cormorant Garamond',36,252,0,700)} font-weight="700" fill="${ink}">${escXml(String(effWeight))}</text>

        <text x="788" y="454" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="18" font-weight="600" fill="${inkSoft}">出現地 · ORIGIN</text>
        <text x="788" y="498" font-family="'IBM Plex Sans', 'Dela Gothic One', sans-serif" ${sealBackType(String(effOrigin),'IBM Plex Sans',25,252,0,700)} font-weight="700" fill="${ink}">${escXml(String(effOrigin))}</text>
      </g>

      <!-- Lower square ink-pip ratings -->
      <g>
        <text x="92" y="566" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="19" font-weight="700" fill="${inkSoft}">攻撃 PWR</text>
        <text x="332" y="566" text-anchor="end" font-family="'IBM Plex Mono', monospace" font-size="26" font-weight="700" fill="${stamp}">${pwr}</text>
        ${buildPips(pwr, 92, 594, stamp)}

        <text x="380" y="566" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="19" font-weight="700" fill="${inkSoft}">防御 DEF</text>
        <text x="620" y="566" text-anchor="end" font-family="'IBM Plex Mono', monospace" font-size="26" font-weight="700" fill="${ink}">${def}</text>
        ${buildPips(def, 380, 594, ink)}

        <text x="668" y="566" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="19" font-weight="700" fill="${inkSoft}">敏捷 SPD</text>
        <text x="908" y="566" text-anchor="end" font-family="'IBM Plex Mono', monospace" font-size="26" font-weight="700" fill="${ink}">${spd}</text>
        ${buildPips(spd, 668, 594, ink)}
      </g>`;
  } else {
    const loreLines = main.lines;
    const guideLines = [0, 1, 2, 3]
      .map((i) => `<line x1="94" y1="${486 + i * 44}" x2="906" y2="${486 + i * 44}" stroke="${rule}" stroke-width="1.2" stroke-dasharray="4 4"/>`)
      .join('');
    bodySection = `
      <rect x="68" y="408" width="864" height="248" fill="${paperWell}" stroke="${ink}" stroke-width="2.5"/>
      <rect x="86" y="392" width="256" height="32" fill="${paper}" stroke="${ink}" stroke-width="2"/>
      <text x="214" y="409" text-anchor="middle" dominant-baseline="central" font-family="'IBM Plex Mono', 'Noto Serif JP', 'Dela Gothic One', 'Yuji Boku', monospace" font-size="18" font-weight="700" letter-spacing="1.5" fill="${ink}">${effBackMode === 'rumour' ? '噂 · RUMOUR' : '記録 · FIELD NOTES'}</text>
      ${guideLines}
      ${loreLines
        .map(
          (ln, i) =>
            `<text x="98" y="${474 + i * 44}" font-family="'IBM Plex Sans', 'Noto Sans JP', 'Dela Gothic One', sans-serif" font-size="${main.size}" font-weight="600" fill="${ink}">${escXml(ln)}</text>`
        )
        .join('')}`;
  }

  if (!shown.stats && !shown.lore && !shown.rumour) bodySection = '';

    if (both) {
      // Fit the ledger and notes in the same print area, keeping the rumour strip.
      const lines = main.lines;
      bodySection = `
        <rect x="68" y="408" width="864" height="248" fill="${paperWell}" stroke="${ink}" stroke-width="2.5"/>
        <rect x="86" y="392" width="424" height="32" fill="${paper}" stroke="${ink}" stroke-width="2"/>
        <g font-family="'IBM Plex Sans','Noto Sans JP',sans-serif" font-weight="600" fill="${ink}">
          <text x="100" y="415" font-size="19">記録 · FIELD NOTES / 標本 · SPECIMEN</text>
          ${lines.map((line,i)=>`<text x="96" y="${452+i*26}" font-size="${main.size}">${escXml(line)}</text>`).join('')}
          <path d="M68 550H932 M356 550V656 M644 550V656" stroke="${rule}" stroke-width="2"/>
          ${[['HT',effHeight,'PWR',pwr],['WT',effWeight,'DEF',def],['ORIGIN',effOrigin,'SPD',spd]].map(([label,value,stat,score],i)=>
            `<g text-anchor="middle" font-size="21" transform="translate(${212+288*i} 0)">
              <text y="583" ${sealBackType(label+' · '+value,'IBM Plex Sans',21,260,0,600)}>${label} · ${escXml(String(value))}</text>
              <text y="627">${stat} · ${score}</text>
            </g>`).join('')}
        </g>`;
    }
  const {lines:rumorLines,size:stripFont} = strip;
  const motif = PATTERN_CATALOG_MAP.get(borderMotif)?.labels[1].split('(')[0] || '';
  const detail = [c?.kanjiText || '箔', stMm+'㎜角', motif].filter(Boolean).join(' · ');
  const series = card?.credits?.find(row => /series/i.test(row.label))?.value?.trim() || '';
  const imprint = '非売品 · '+stMm+'㎜角 URA-SEAL · '+(series ? series+' · ' : '')+st.label.toUpperCase();

  // Square rakkan hanko seal & optional circular 検 (inspected) press mark
  const rakUrl = card && typeof getCardRakkanCustomUrl === 'function' ? getCardRakkanCustomUrl() : null;
  const rakGlyphs = Array.from(card?.rakkanText?.trim() || c?.kanjiText?.trim() || '箔').slice(0,4);
  // Read down each column, starting at the right. Keep the single-glyph seal unchanged.
  const rakText = rakGlyphs.map((glyph,i) => {
    const single = rakGlyphs.length === 1;
    const x = rakGlyphs.length <= 2 ? 0 : i < 2 ? 16 : -16;
    const y = single ? 4 : i === 2 && rakGlyphs.length === 3 ? 1 : i%2 ? 17 : -15;
    return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="'Yuji Boku', 'Noto Serif JP', serif" font-size="${single ? 52 : 30}" font-weight="400" fill="${stamp}">${escXml(glyph)}</text>`;
  }).join('');
  const hankoMarkup = rakUrl
    ? `<image href="${rakUrl}" x="832" y="810" width="96" height="96" preserveAspectRatio="xMidYMid meet"/>`
    : `<g transform="translate(880,858)">
        <rect x="-46" y="-46" width="92" height="92" rx="3" fill="none" stroke="${stamp}" stroke-width="7"/>
        <rect x="-36" y="-36" width="72" height="72" rx="1" fill="none" stroke="${stamp}" stroke-width="2"/>
        ${rakText}
      </g>`;

  const kenMarkup = `<g transform="translate(778,858)" opacity="${card && card.showKenStamp === false ? '0.45' : '0.92'}">
      <circle cx="0" cy="0" r="32" fill="none" stroke="${stamp}" stroke-width="3.5"/>
      <line x1="-30" y1="-10" x2="30" y2="-10" stroke="${stamp}" stroke-width="2"/>
      <line x1="-30" y1="12" x2="30" y2="12" stroke="${stamp}" stroke-width="2"/>
      <text x="0" y="-20" text-anchor="middle" dominant-baseline="central" font-family="'IBM Plex Mono', monospace" font-size="11" font-weight="700" fill="${stamp}">PRESS</text>
      <text x="0" y="1" text-anchor="middle" dominant-baseline="central" font-family="'Yuji Boku', serif" font-size="22" fill="${stamp}">検</text>
      <text x="0" y="21" text-anchor="middle" dominant-baseline="central" font-family="'IBM Plex Mono', monospace" font-size="10" font-weight="700" fill="${stamp}">${escXml(String(stMm))}</text>
    </g>`;

  // Preview-only center peel-slit (裏スリット) — strictly excluded from print exports
  const peelSlitMarkup = showPeelSlit
    ? `<g id="${idPrefix}peel-slit" pointer-events="none">
        <line x1="500" y1="0" x2="500" y2="1000" stroke="${st.slit}" stroke-width="2.5"/>
        <line x1="502.5" y1="0" x2="502.5" y2="1000" stroke="${st.slitHi}" stroke-width="1.5"/>
        <polygon points="492,0 508,0 500,14" fill="${st.slit}"/>
        <polygon points="492,1000 508,1000 500,986" fill="${st.slit}"/>
      </g>`
    : '';

  const cropMarks = includeCropMarks && includeBleed
    ? `<g stroke="#111111" stroke-width="3" fill="none">
        <path d="M0,${-bleedU} V${-bleedU + 24} M1000,${-bleedU} V${-bleedU + 24} M0,${1000 + bleedU} V${1000 + bleedU - 24} M1000,${1000 + bleedU} V${1000 + bleedU - 24}"/>
        <path d="M${-bleedU},0 H${-bleedU + 24} M${1000 + bleedU},0 H${1000 + bleedU - 24} M${-bleedU},1000 H${-bleedU + 24} M${1000 + bleedU},1000 H${1000 + bleedU - 24}"/>
      </g>`
    : '';
  const guides = includeGuides
    ? `<rect x="38" y="38" width="924" height="924" fill="none" stroke="#00a8e8" stroke-width="3" stroke-dasharray="12 10"/>`
    : '';
  const cutContour = includeCutContour
    ? `<g id="CutContour" fill="none" stroke="#EC008C" stroke-width="1.5">${getDieCutPathData(c, 0.5)}</g>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vbMin.toFixed(2)} ${vbMin.toFixed(2)} ${vbSpan.toFixed(2)} ${vbSpan.toFixed(2)}" width="${widthAttr}" height="${heightAttr}">
    <title>${stMm}×${stMm}mm URA-SEAL · 裏書</title>
    <defs>
      ${patDef}
      <filter id="${idPrefix}ura-inkstamp" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values="${inkTintMatrix}"/>
        <feComponentTransfer>
          <feFuncR type="linear" slope="1.15" intercept="-0.06"/>
          <feFuncG type="linear" slope="1.15" intercept="-0.06"/>
          <feFuncB type="linear" slope="1.15" intercept="-0.06"/>
        </feComponentTransfer>
      </filter>
    </defs>

    <!-- Liner Paper Ground -->
    <rect x="${vbMin.toFixed(2)}" y="${vbMin.toFixed(2)}" width="${vbSpan.toFixed(2)}" height="${vbSpan.toFixed(2)}" fill="${paper}"/>

    <!-- Sharp Japanese Printmaker Double Frame -->
    <rect x="38" y="38" width="924" height="924" fill="none" stroke="${ink}" stroke-width="6"/>
    <rect x="50" y="50" width="900" height="900" fill="none" stroke="${ink}" stroke-width="2"/>

    <!-- Top & Bottom Cutler Pattern Micro-Ribbons (echoing front borderStyle) -->
    ${patDef ? `<rect x="51" y="51" width="898" height="22" fill="url(#${patId})" opacity="0.22"/><line x1="50" y1="73" x2="950" y2="73" stroke="${ink}" stroke-width="2"/>` : ''}
    ${patDef ? `<rect x="51" y="927" width="898" height="22" fill="url(#${patId})" opacity="0.22"/><line x1="50" y1="927" x2="950" y2="927" stroke="${ink}" stroke-width="2"/>` : ''}

    <!-- Zone 1: Top Register Band -->
    <rect x="68" y="88" width="168" height="48" fill="${ink}"/>
    <text x="152" y="113" text-anchor="middle" dominant-baseline="central" font-family="'IBM Plex Mono', monospace" ${sealBackType(numStr,'IBM Plex Mono',30,146,1,700)} font-weight="700" fill="${paper}">${escXml(numStr)}</text>
    <text x="252" y="113" dominant-baseline="central" font-family="'Cormorant Garamond', 'IBM Plex Sans', serif" ${sealBackType(brand,'Cormorant Garamond',30,594,2.5,700)} font-weight="700" fill="${ink}">${escXml(brand)}</text>
    <rect x="866" y="88" width="66" height="48" fill="none" stroke="${stamp}" stroke-width="3"/>
    <text x="899" y="113" text-anchor="middle" dominant-baseline="central" font-family="'Yuji Boku', serif" font-size="26" fill="${stamp}">裏書</text>
    <line x1="68" y1="150" x2="932" y2="150" stroke="${ink}" stroke-width="3"/>

    <!-- Zone 2: Character Identity + Monochrome Ink Cameo + Vertical Tategaki Column -->
    <text x="72" y="182" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="18" font-weight="600" letter-spacing="2" fill="${inkSoft}">標本名 · SPECIMEN</text>
    <text x="72" y="256" font-family="${titleFontFam}" ${sealBackType(titleStr,titleFace,70,550,2,700)} font-weight="700" fill="${ink}">${escXml(titleStr)}</text>
    ${
      jpSub
        ? `<text x="72" y="314" font-family="'Yuji Boku', 'Noto Serif JP', serif" ${sealBackType(jpSub,'Yuji Boku',34,550,0,400)} fill="${stamp}">${escXml(jpSub)}</text>`
        : `<text x="72" y="312" font-family="'IBM Plex Mono', monospace" ${sealBackType(colourwayStr.toUpperCase(),'IBM Plex Mono',22,550,1,600)} font-weight="600" fill="${stamp}">${escXml(colourwayStr.toUpperCase())}</text>`
    }
    <line x1="72" y1="340" x2="626" y2="340" stroke="${rule}" stroke-width="2"/>
    <text x="72" y="370" font-family="'IBM Plex Mono', 'Yuji Boku', 'Dela Gothic One', monospace" ${sealBackType(detail,'IBM Plex Mono',19,550,0,600)} font-weight="600" fill="${inkSoft}">${escXml(detail)}</text>

    <!-- Monochrome Offset Cameo Frame -->
    <rect x="650" y="166" width="204" height="196" fill="${paperWell}" stroke="${ink}" stroke-width="3"/>
    <rect x="658" y="174" width="188" height="180" fill="none" stroke="${rule}" stroke-width="1.5"/>
    ${cameoInner}

    <!-- Vertical Tategaki Classification Column -->
    <rect x="872" y="166" width="60" height="196" fill="none" stroke="${ink}" stroke-width="2"/>
    ${tateMarkup}

    <!-- Zone 3: Specimen Profile Box OR Shōwa Kaiju Ledger -->
    ${bodySection}

    <g visibility="${stripText?'visible':'hidden'}">
    <!-- Zone 4: Classic Japanese Rumor (ウワサ) Collector Strip -->
    <rect x="68" y="684" width="864" height="94" fill="none" stroke="${ink}" stroke-width="2.5"/>
    <rect x="74" y="690" width="852" height="82" fill="none" stroke="${rule}" stroke-width="1.2"/>
    <rect x="260" y="670" width="480" height="28" fill="${paper}"/>
    <text x="500" y="685" text-anchor="middle" dominant-baseline="central" font-family="'IBM Plex Mono', 'Yuji Boku', monospace" font-size="19" font-weight="700" letter-spacing="1.5" fill="${stamp}">${noteBelow ? '◆ 記録 · FIELD NOTES ◆' : '◆ 噂 · RUMOUR ◆'}</text>
    ${rumorLines
      .map(
        (ln, i) =>
          `<text x="500" y="${rumorLines.length === 1 ? 736 : rumorLines.length === 3 ? 711 + i * 23 : 722 + i * 31}" text-anchor="middle" dominant-baseline="central" font-family="'IBM Plex Sans', 'Noto Sans JP', 'Dela Gothic One', sans-serif" font-size="${stripFont}" font-weight="600" fill="${ink}">${escXml(ln)}</text>`
      )
      .join('')}

    </g>
    <!-- Zone 5: Atelier Colophon, Inspected Mark (検) & Hanko Seal (落款) -->
    <line x1="68" y1="798" x2="728" y2="798" stroke="${ink}" stroke-width="2"/>
    <text x="72" y="844" font-family="'Cormorant Garamond', 'IBM Plex Sans', serif" ${sealBackType(footer,'Cormorant Garamond',28,642,1,700)} font-weight="700" fill="${ink}">${escXml(footer)}</text>
    <text x="72" y="886" font-family="'IBM Plex Mono', 'Yuji Boku', 'Dela Gothic One', monospace" ${sealBackType(imprint,'IBM Plex Mono',20,640,0,600)} font-weight="600" fill="${inkSoft}">${escXml(imprint)}</text>
    ${kenMarkup}
    ${hankoMarkup}

    ${peelSlitMarkup}
    ${guides}
    ${cutContour}
    ${cropMarks}
  </svg>`;
}
