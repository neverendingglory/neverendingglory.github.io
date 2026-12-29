'use strict';

// 63x88mm backing card svg generator (69x94mm with 3mm bleed) + header card & ofuda strip
// inspired by thomas w. cutler's 1880 grammar of japanese ornament (public domain goldmine)
function getCardColors(s = stickers[ui.activeIdx]) {
  if (card.palettePreset === 'sync' && s) {
    return { baseBg: '#141518', gold: s.gold, accent: s.col1, patInk: s.gold, textCol: '#f5f2ea' };
  }
  return {
    baseBg: card.baseBg,
    gold: card.gold,
    accent: card.accent,
    patInk: card.patInk,
    textCol: card.textCol,
  };
}

function buildCardFrameCorner(style, gold, accent, baseBg) {
  if (style === 'plateB') {
    return `<g fill="none" stroke="${gold}" stroke-width="0.65" stroke-linecap="round">
      <path d="M5.5,12.5 L5.5,5.5 L12.5,5.5"/>
      <path d="M6.8,11.2 C6.8,7.6 7.6,6.8 11.2,6.8"/>
      <path d="M7.6,10.2 Q9.4,7.6 11.8,9.2" stroke="${accent}" stroke-width="0.5"/>
      <circle cx="8.4" cy="8.4" r="0.65" fill="${gold}" stroke="none"/>
    </g>`;
  }
  if (style === 'raimon') {
    return `<g fill="none" stroke="${gold}" stroke-width="0.55" stroke-linecap="square">
      <rect x="5.5" y="5.5" width="5.8" height="5.8" fill="${baseBg}" stroke="${gold}" stroke-width="0.6"/>
      <path d="M6.6,10.2 V6.6 H10.2 V9.4 H7.7 V7.7 H9.1 V8.6" stroke="${accent}" stroke-width="0.48"/>
    </g>`;
  }
  if (style === 'plateC') {
    return `<g>
      <circle cx="5.5" cy="5.5" r="0.9" fill="${gold}"/>
      <path d="M6.2,6.2 L11.5,8.2 L7.8,9.2 Z" fill="${gold}"/>
      <path d="M6.2,6.2 L8.2,11.5 L9.2,7.8 Z" fill="${accent}"/>
    </g>`;
  }
  if (style === 'plateG') {
    return `<g fill="none" stroke="${gold}" stroke-width="0.55">
      <path d="M5.5,12.5 A7,7 0 0,1 12.5,5.5"/>
      <path d="M5.5,10.4 A4.9,4.9 0 0,1 10.4,5.5" stroke="${accent}"/>
      <path d="M5.5,8.3 A2.8,2.8 0 0,1 8.3,5.5"/>
    </g>`;
  }
  if (style === 'plate46') {
    return `<g>
      <path d="M5.5,5.5 L12.2,5.5 A6.7,6.7 0 0,1 5.5,12.2 Z" fill="${accent}" stroke="${gold}" stroke-width="0.55"/>
      <line x1="5.5" y1="5.5" x2="11.4" y2="7.8" stroke="${gold}" stroke-width="0.3"/>
      <line x1="5.5" y1="5.5" x2="10.0" y2="10.0" stroke="${gold}" stroke-width="0.3"/>
      <line x1="5.5" y1="5.5" x2="7.8" y2="11.4" stroke="${gold}" stroke-width="0.3"/>
    </g>`;
  }
  return '';
}

function buildCardOverlaysSVG(cols) {
  if (card.overlay === 'none') return '';
  const op = (card.ovOp / 100).toFixed(2);
  let out = '';
  if (card.overlay === 'medallions47') {
    const pts = [
      [12, 12],
      [57, 12],
      [12, 82],
      [57, 82],
      [6.5, 47],
      [62.5, 47],
    ];
    pts.forEach(([x, y]) => {
      out +=
        `<circle cx="${x}" cy="${y}" r="2.6" fill="${cols.baseBg}" stroke="${cols.gold}" stroke-width="0.35"/>` +
        buildCutlerEmblemSVG('kiku', x, y, 2.0, cols.gold, cols.accent, cols.baseBg);
    });
  } else if (card.overlay === 'blossoms56') {
    const pts = [
      [11, 14, 2.2],
      [58, 16, 1.9],
      [9, 32, 1.6],
      [60, 30, 2.1],
      [10, 76, 1.8],
      [59, 78, 2.2],
      [34.5, 86.5, 1.8],
    ];
    pts.forEach(([x, y, r]) => {
      out += buildCutlerEmblemSVG('sakura', x, y, r, cols.gold, cols.accent, cols.baseBg);
    });
  } else if (card.overlay === 'clouds6') {
    const cloud = (
      tx,
      ty,
      sc
    ) => `<g transform="translate(${tx},${ty}) scale(${sc})" fill="none" stroke="${cols.gold}" stroke-width="0.45" stroke-linecap="round">
      <path d="M-8,0 C-7,-2.5 -4,-2.5 -3,-0.8 C-1.5,-3 2.5,-3 4,-0.5 C6,-2 8.5,-1 8.5,1 C8.5,2.5 5.5,2.8 3,2.2 C1,3.2 -2.5,3 -4,1.8 C-6.5,2.4 -9,1.6 -8,0 Z"/>
    </g>`;
    out = cloud(16, 10.5, 0.9) + cloud(53, 10.5, -0.9) + cloud(16, 86.2, 0.85) + cloud(53, 86.2, -0.85);
  } else if (card.overlay === 'bambooC') {
    const spray = (tx, ty, rot) => `<g transform="translate(${tx},${ty}) rotate(${rot})" fill="${cols.gold}">
      <path d="M0,0 Q4,-3 9,-1 Q4,1 0,0 Z"/><path d="M0,0 Q3,-5 7,-6 Q4,-2 0,0 Z"/><path d="M0,0 Q5,1 8,4 Q3,2 0,0 Z"/>
    </g>`;
    out = spray(7, 29, -15) + spray(62, 65, 165);
  } else if (card.overlay === 'cranes') {
    const crane = (tx, ty, sc) => `<g transform="translate(${tx},${ty}) scale(${sc})" fill="${cols.gold}" stroke="${cols.accent}" stroke-width="0.22">
      <path d="M-7,1 Q-3,-3 1,-1 Q4,-5 8,-3 Q5,0 3,1 Q6,3 2,4 Q-1,2 -4,3 Z"/>
      <circle cx="6.2" cy="-2.5" r="0.55" fill="${cols.accent}" stroke="none"/>
    </g>`;
    out = crane(15, 13, 0.95) + crane(54, 15, -0.85) + crane(55, 82, 0.85) + crane(14, 84, -0.78);
  } else if (card.overlay === 'seigaihaCorners') {
    const waveFan = (tx, ty, sx, sy) => `<g transform="translate(${tx},${ty}) scale(${sx},${sy})" fill="none" stroke="${cols.gold}" stroke-width="0.38">
      <path d="M0,12 A12,12 0 0,1 12,0"/><path d="M0,9.5 A9.5,9.5 0 0,1 9.5,0" stroke="${cols.accent}"/>
      <path d="M0,7 A7,7 0 0,1 7,0"/><path d="M0,4.5 A4.5,4.5 0 0,1 4.5,0" stroke="${cols.accent}"/>
      <path d="M5,14 A9,9 0 0,1 14,5" opacity="0.7"/>
    </g>`;
    out = waveFan(6.5, 6.5, 1, 1) + waveFan(62.5, 6.5, -1, 1) + waveFan(6.5, 87.5, 1, -1) + waveFan(62.5, 87.5, -1, -1);
  } else if (card.overlay === 'hitodama') {
    const wisp = (tx, ty, sc) => `<g transform="translate(${tx},${ty}) scale(${sc})">
      <path d="M0,4 C-2.6,3.5 -3.4,0 -0.2,-4.4 C-0.8,-1.2 2.4,-0.8 2.4,1.8 C2.4,3.5 1.4,4.3 0,4 Z" fill="${cols.accent}" stroke="${cols.gold}" stroke-width="0.35"/>
      <circle cx="0" cy="1.8" r="1.05" fill="${cols.gold}"/>
    </g>`;
    out = wisp(10.5, 22, 1.0) + wisp(58.5, 24, 0.92) + wisp(10, 74, 0.9) + wisp(59, 76, 1.05);
  } else if (card.overlay === 'gildedDust') {
    const flakes = [
      [10, 12, 1.1], [15, 16, 0.7], [58, 13, 1.0], [53, 18, 0.65],
      [9, 34, 0.85], [60, 38, 0.9], [9.5, 56, 0.75], [59.5, 54, 0.85],
      [11, 78, 1.05], [16, 84, 0.65], [58, 80, 1.1], [52, 85, 0.7],
      [28, 9.5, 0.7], [42, 9.5, 0.8], [34.5, 86.2, 0.95],
    ];
    out = flakes
      .map(([x, y, s], idx) =>
        `<rect x="${(x - s / 2).toFixed(2)}" y="${(y - s / 2).toFixed(2)}" width="${s}" height="${s}" transform="rotate(${(idx * 29) % 75} ${x} ${y})" fill="${idx % 3 === 0 ? cols.accent : cols.gold}"/>`
      )
      .join('');
  }
  return `<g id="cutler-overlays" opacity="${op}">${out}</g>`;
}


// Full-perimeter & specialty backing card frame renderer (18 styles, scalable width — v40.71)
function buildCardFrameSVG(idPrefix, cols, style, frameWidth) {
  const st = style || 'double';
  if (st === 'none') return { defs: '', markup: '' };
  const fw = Math.max(0.5, Math.min(2.0, Number(frameWidth ?? 1.0) || 1.0));
  const sw = (v) => (v * fw).toFixed(2);
  const gold = cols.gold;
  const accent = cols.accent;
  const baseBg = cols.baseBg;

  if (st === 'hairline') {
    return {
      defs: '',
      markup: `<rect x="5.5" y="5.5" width="58" height="83" fill="none" stroke="${gold}" stroke-width="${sw(0.45)}"/>`,
    };
  }

  // Band-style frames occupy the safe margin (outer 4.8..64.2 / 4.8..89.2, inner scaled with fw up to 8.2mm)
  const bandW = +(1.7 + 0.85 * fw).toFixed(2); // ~2.12mm at 0.5x, 2.55mm at 1x, 3.4mm at 2x
  const ox = 4.8;
  const oy = 4.8;
  const ow = 69 - ox * 2;
  const oh = 94 - oy * 2;
  const ix = +(ox + bandW).toFixed(2);
  const iy = +(oy + bandW).toFixed(2);
  const iw = +(69 - ix * 2).toFixed(2);
  const ih = +(94 - iy * 2).toFixed(2);
  const frameEvenOddD = `M${ox} ${oy}H${(ox + ow).toFixed(2)}V${(oy + oh).toFixed(2)}H${ox}ZM${ix} ${iy}V${(iy + ih).toFixed(2)}H${(ix + iw).toFixed(2)}V${iy}Z`;

  if (st === 'patternBand') {
    const patKey = card.pattern && card.pattern !== 'none' ? card.pattern : 'raimon';
    const tile = parseFloat((3.6 * Math.max(0.6, Math.min(1.6, card.patScale || 1))).toFixed(2));
    const patDef = buildCutlerPatternDef(`${idPrefix}frameBandPat`, patKey, gold, accent, tile, +(0.24 * Math.sqrt(fw)).toFixed(2));
    const markup =
      `<path d="${frameEvenOddD}" fill="${baseBg}" fill-rule="evenodd" opacity="0.92"/>` +
      `<path d="${frameEvenOddD}" fill="url(#${idPrefix}frameBandPat)" fill-rule="evenodd"/>` +
      `<rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="none" stroke="${gold}" stroke-width="${sw(0.55)}"/>` +
      `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="none" stroke="${accent}" stroke-width="${sw(0.42)}"/>`;
    return { defs: patDef, markup };
  }

  if (st === 'raimonBand') {
    const patDef = buildCutlerPatternDef(`${idPrefix}raimonBandPat`, 'raimon', gold, accent, 3.2, +(0.26 * Math.sqrt(fw)).toFixed(2));
    const cs = +(bandW + 0.6).toFixed(2);
    const cornerBox = (x, y) =>
      `<rect x="${x}" y="${y}" width="${cs}" height="${cs}" fill="${baseBg}" stroke="${gold}" stroke-width="${sw(0.45)}"/>` +
      `<rect x="${(x + cs * 0.24).toFixed(2)}" y="${(y + cs * 0.24).toFixed(2)}" width="${(cs * 0.52).toFixed(2)}" height="${(cs * 0.52).toFixed(2)}" fill="none" stroke="${accent}" stroke-width="${sw(0.36)}"/>`;
    const markup =
      `<path d="${frameEvenOddD}" fill="${baseBg}" fill-rule="evenodd" opacity="0.95"/>` +
      `<path d="${frameEvenOddD}" fill="url(#${idPrefix}raimonBandPat)" fill-rule="evenodd"/>` +
      `<rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="none" stroke="${gold}" stroke-width="${sw(0.55)}"/>` +
      `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="none" stroke="${gold}" stroke-width="${sw(0.45)}"/>` +
      cornerBox(ox, oy) +
      cornerBox(+(69 - ox - cs).toFixed(2), oy) +
      cornerBox(ox, +(94 - oy - cs).toFixed(2)) +
      cornerBox(+(69 - ox - cs).toFixed(2), +(94 - oy - cs).toFixed(2));
    return { defs: patDef, markup };
  }

  if (st === 'shimenawa') {
    const rx = 5.4;
    const ry = 5.4;
    const rw = 69 - rx * 2;
    const rh = 94 - ry * 2;
    const twists = [];
    for (let x = rx + 2.5; x < rx + rw - 2; x += 2.6) {
      twists.push(
        `<line x1="${(x - 0.7).toFixed(2)}" y1="${(ry - 0.75).toFixed(2)}" x2="${(x + 0.7).toFixed(2)}" y2="${(ry + 0.75).toFixed(2)}"/>` +
          `<line x1="${(x - 0.7).toFixed(2)}" y1="${(ry + rh - 0.75).toFixed(2)}" x2="${(x + 0.7).toFixed(2)}" y2="${(ry + rh + 0.75).toFixed(2)}"/>`
      );
    }
    for (let y = ry + 2.5; y < ry + rh - 2; y += 2.6) {
      twists.push(
        `<line x1="${(rx - 0.75).toFixed(2)}" y1="${(y - 0.7).toFixed(2)}" x2="${(rx + 0.75).toFixed(2)}" y2="${(y + 0.7).toFixed(2)}"/>` +
          `<line x1="${(rx + rw - 0.75).toFixed(2)}" y1="${(y - 0.7).toFixed(2)}" x2="${(rx + rw + 0.75).toFixed(2)}" y2="${(y + 0.7).toFixed(2)}"/>`
      );
    }
    const shide = (x, y, flipX = 1, flipY = 1) =>
      `<g transform="translate(${x},${y}) scale(${flipX},${flipY})">` +
      `<path d="M0,0 L2.2,1.2 L1.2,2.6 L3.0,3.8 L1.8,5.4 L0.3,4.3 L1.1,2.9 L-0.4,1.9 Z" fill="#faf6ee" stroke="${accent}" stroke-width="0.28"/>` +
      `</g>`;
    const markup =
      `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="1.6" fill="none" stroke="${gold}" stroke-width="${sw(1.35)}"/>` +
      `<g stroke="${accent}" stroke-width="${sw(0.35)}" stroke-linecap="round">${twists.join('')}</g>` +
      `<rect x="7.3" y="7.3" width="54.4" height="79.4" fill="none" stroke="${accent}" stroke-width="${sw(0.3)}" opacity="0.8"/>` +
      shide(8.0, 5.4, 1, 1) +
      shide(61.0, 5.4, -1, 1) +
      shide(8.0, 88.6, 1, -1) +
      shide(61.0, 88.6, -1, -1);
    return { defs: '', markup };
  }

  if (st === 'edoCartouche') {
    const r = 3.6;
    const outerD = `M${5.0 + r},5.0 H${64.0 - r} A${r},${r} 0 0,0 64.0,${5.0 + r} V${89.0 - r} A${r},${r} 0 0,0 ${64.0 - r},89.0 H${5.0 + r} A${r},${r} 0 0,0 5.0,${89.0 - r} V${5.0 + r} A${r},${r} 0 0,0 ${5.0 + r},5.0 Z`;
    const r2 = 2.6;
    const innerD = `M${6.6 + r2},6.6 H${62.4 - r2} A${r2},${r2} 0 0,0 62.4,${6.6 + r2} V${87.4 - r2} A${r2},${r2} 0 0,0 ${62.4 - r2},87.4 H${6.6 + r2} A${r2},${r2} 0 0,0 6.6,${87.4 - r2} V${6.6 + r2} A${r2},${r2} 0 0,0 ${6.6 + r2},6.6 Z`;
    const diamond = (cx, cy) =>
      `<polygon points="${cx},${cy - 1.3} ${cx + 1.3},${cy} ${cx},${cy + 1.3} ${cx - 1.3},${cy}" fill="${accent}" stroke="${gold}" stroke-width="0.32"/>`;
    const markup =
      `<path d="${outerD}" fill="none" stroke="${gold}" stroke-width="${sw(0.95)}"/>` +
      `<path d="${innerD}" fill="none" stroke="${accent}" stroke-width="${sw(0.45)}"/>` +
      diamond(34.5, 5.0) +
      diamond(34.5, 89.0) +
      diamond(5.0, 47.0) +
      diamond(64.0, 47.0);
    return { defs: '', markup };
  }

  if (st === 'brassPlaque') {
    const rivet = (cx, cy) =>
      `<circle cx="${cx}" cy="${cy}" r="1.05" fill="${gold}" stroke="${accent}" stroke-width="0.32"/>` +
      `<circle cx="${(cx - 0.28).toFixed(2)}" cy="${(cy - 0.28).toFixed(2)}" r="0.32" fill="#fffaf0"/>`;
    const markup =
      `<path d="M5.2,7.8 L7.8,5.2 H61.2 L63.8,7.8 V86.2 L61.2,88.8 H7.8 L5.2,86.2 Z" fill="none" stroke="${gold}" stroke-width="${sw(0.95)}"/>` +
      `<path d="M6.8,8.7 L8.7,6.8 H60.3 L62.2,8.7 V85.3 L60.3,87.2 H8.7 L6.8,85.3 Z" fill="none" stroke="${accent}" stroke-width="${sw(0.42)}"/>` +
      `<rect x="27.5" y="4.5" width="14" height="1.5" rx="0.4" fill="${gold}" stroke="${accent}" stroke-width="0.25"/>` +
      `<rect x="27.5" y="88.0" width="14" height="1.5" rx="0.4" fill="${gold}" stroke="${accent}" stroke-width="0.25"/>` +
      rivet(7.8, 7.8) +
      rivet(61.2, 7.8) +
      rivet(7.8, 86.2) +
      rivet(61.2, 86.2);
    return { defs: '', markup };
  }

  if (st === 'mokko') {
    // Four-lobed classical Japanese Mokkō mirror frame
    const outerD =
      'M13,5.4 Q34.5,3.8 56,5.4 Q63.6,5.4 63.6,13 Q65.2,47 63.6,81 Q63.6,88.6 56,88.6 Q34.5,90.2 13,88.6 Q5.4,88.6 5.4,81 Q3.8,47 5.4,13 Q5.4,5.4 13,5.4 Z';
    const innerD =
      'M14.2,7.0 Q34.5,5.6 54.8,7.0 Q62.0,7.0 62.0,14.2 Q63.4,47 62.0,79.8 Q62.0,87.0 54.8,87.0 Q34.5,88.4 14.2,87.0 Q7.0,87.0 7.0,79.8 Q5.6,47 7.0,14.2 Q7.0,7.0 14.2,7.0 Z';
    const lobe = (cx, cy) =>
      `<circle cx="${cx}" cy="${cy}" r="1.15" fill="${accent}" stroke="${gold}" stroke-width="0.35"/>`;
    const markup =
      `<path d="${outerD}" fill="none" stroke="${gold}" stroke-width="${sw(0.85)}"/>` +
      `<path d="${innerD}" fill="none" stroke="${accent}" stroke-width="${sw(0.45)}"/>` +
      lobe(8.6, 8.6) +
      lobe(60.4, 8.6) +
      lobe(8.6, 85.4) +
      lobe(60.4, 85.4);
    return { defs: '', markup };
  }

  if (st === 'koshi') {
    const slats = [];
    for (let x = ox + 2.2; x < ox + ow - 1.5; x += 2.2) {
      slats.push(
        `<line x1="${x.toFixed(2)}" y1="${oy}" x2="${x.toFixed(2)}" y2="${iy}"/>` +
          `<line x1="${x.toFixed(2)}" y1="${(iy + ih).toFixed(2)}" x2="${x.toFixed(2)}" y2="${(oy + oh).toFixed(2)}"/>`
      );
    }
    for (let y = oy + 2.2; y < oy + oh - 1.5; y += 2.2) {
      slats.push(
        `<line x1="${ox}" y1="${y.toFixed(2)}" x2="${ix}" y2="${y.toFixed(2)}"/>` +
          `<line x1="${(ix + iw).toFixed(2)}" y1="${y.toFixed(2)}" x2="${(ox + ow).toFixed(2)}" y2="${y.toFixed(2)}"/>`
      );
    }
    const midOx = +(ox + bandW * 0.5).toFixed(2);
    const midOw = +(69 - midOx * 2).toFixed(2);
    const midOh = +(94 - midOx * 2).toFixed(2);
    const markup =
      `<path d="${frameEvenOddD}" fill="${baseBg}" fill-rule="evenodd" opacity="0.88"/>` +
      `<g stroke="${accent}" stroke-width="${sw(0.32)}">${slats.join('')}</g>` +
      `<rect x="${midOx}" y="${midOx}" width="${midOw}" height="${midOh}" fill="none" stroke="${gold}" stroke-width="${sw(0.28)}" opacity="0.85"/>` +
      `<rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="none" stroke="${gold}" stroke-width="${sw(0.65)}"/>` +
      `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="none" stroke="${gold}" stroke-width="${sw(0.5)}"/>`;
    return { defs: '', markup };
  }

  if (st === 'showaWeb') {
    const webCorner = `<g fill="none" stroke="${gold}" stroke-width="${sw(0.38)}">
      <line x1="5.0" y1="5.0" x2="14.5" y2="5.0"/>
      <line x1="5.0" y1="5.0" x2="13.8" y2="8.8"/>
      <line x1="5.0" y1="5.0" x2="11.8" y2="11.8"/>
      <line x1="5.0" y1="5.0" x2="8.8" y2="13.8"/>
      <line x1="5.0" y1="5.0" x2="5.0" y2="14.5"/>
      <path d="M5.0,8.2 Q7.2,7.2 8.2,5.0 M5.0,11.0 Q8.4,9.6 9.6,8.4 Q10.6,7.0 11.0,5.0 M5.0,13.6 Q9.5,12.0 12.0,9.5 Q13.2,7.6 13.6,5.0" stroke="${accent}" stroke-width="${sw(0.32)}"/>
    </g>`;
    const defs = `<g id="${idPrefix}cfCorner">${webCorner}</g>`;
    const markup =
      `<rect x="5.0" y="5.0" width="59" height="84" fill="none" stroke="${gold}" stroke-width="${sw(0.62)}"/>` +
      `<rect x="6.7" y="6.7" width="55.6" height="80.6" fill="none" stroke="${accent}" stroke-width="${sw(0.38)}" stroke-dasharray="2.4 1.2"/>` +
      `<use href="#${idPrefix}cfCorner"/>` +
      `<use href="#${idPrefix}cfCorner" transform="translate(69,0) scale(-1,1)"/>` +
      `<use href="#${idPrefix}cfCorner" transform="translate(0,94) scale(1,-1)"/>` +
      `<use href="#${idPrefix}cfCorner" transform="translate(69,94) scale(-1,-1)"/>`;
    return { defs, markup };
  }

  if (st === 'showaBolt') {
    const zigH = (y, amp) => {
      let d = `M7.2,${y}`;
      let sgn = 1;
      for (let x = 10.2; x <= 61.8; x += 3.6) {
        d += ` L${x.toFixed(1)},${(y + amp * sgn).toFixed(2)}`;
        sgn *= -1;
      }
      return d + ` L61.8,${y}`;
    };
    const zigV = (x, amp) => {
      let d = `M${x},7.2`;
      let sgn = 1;
      for (let y = 10.6; y <= 86.8; y += 3.8) {
        d += ` L${(x + amp * sgn).toFixed(2)},${y.toFixed(1)}`;
        sgn *= -1;
      }
      return d + ` L${x},86.8`;
    };
    const spark = (cx, cy) =>
      `<polygon points="${cx},${cy - 1.9} ${cx + 0.6},${cy - 0.6} ${cx + 1.9},${cy} ${cx + 0.6},${cy + 0.6} ${cx},${cy + 1.9} ${cx - 0.6},${cy + 0.6} ${cx - 1.9},${cy} ${cx - 0.6},${cy - 0.6}" fill="${gold}" stroke="${accent}" stroke-width="0.25"/>`;
    const amp = +(0.65 * Math.min(1.5, fw)).toFixed(2);
    const markup =
      `<path d="${zigH(5.8, amp)} ${zigH(88.2, -amp)} ${zigV(5.8, amp)} ${zigV(63.2, -amp)}" fill="none" stroke="${gold}" stroke-width="${sw(0.65)}" stroke-linejoin="miter"/>` +
      `<rect x="7.4" y="7.4" width="54.2" height="79.2" fill="none" stroke="${accent}" stroke-width="${sw(0.38)}"/>` +
      spark(5.8, 5.8) +
      spark(63.2, 5.8) +
      spark(5.8, 88.2) +
      spark(63.2, 88.2);
    return { defs: '', markup };
  }

  if (st === 'kaijuSlime') {
    const topDrip =
      'M4.8,4.8 H64.2 V10.2 Q62.4,10.2 62.2,8.4 Q61.8,6.8 59.6,7.0 Q57.6,7.2 57.2,10.8 Q56.8,12.2 55.6,12.2 Q54.4,12.2 54.0,9.6 Q53.4,7.0 49.0,7.0 Q46.2,7.0 45.6,9.2 Q45.2,10.6 44.0,10.6 Q42.8,10.6 42.4,8.6 Q41.8,6.8 36.2,6.8 Q33.2,6.8 32.6,9.8 Q32.2,11.6 30.8,11.6 Q29.4,11.6 29.0,8.8 Q28.4,7.0 22.8,7.0 Q19.4,7.0 18.8,10.2 Q18.4,11.4 17.2,11.4 Q16.0,11.4 15.6,9.2 Q15.0,7.0 9.6,7.0 Q7.0,7.0 6.8,9.8 Q6.6,11.2 4.8,11.2 Z';
    const botDrip =
      'M4.8,89.2 H64.2 V85.8 Q62.0,85.8 61.6,87.0 Q60.8,87.6 56.2,87.6 Q53.2,87.6 52.6,86.0 Q52.0,85.0 50.8,85.0 Q49.6,85.0 49.2,86.8 Q48.6,87.6 38.8,87.6 Q36.0,87.6 35.4,85.8 Q34.8,84.8 33.6,84.8 Q32.4,84.8 32.0,86.6 Q31.4,87.6 19.6,87.6 Q16.4,87.6 15.8,86.0 Q15.2,85.0 14.0,85.0 Q12.8,85.0 12.4,86.8 Q11.6,87.6 6.8,87.6 Q5.4,87.6 4.8,86.0 Z';
    const markup =
      `<path d="${topDrip}" fill="${accent}" stroke="${gold}" stroke-width="${sw(0.45)}" opacity="0.92"/>` +
      `<path d="${botDrip}" fill="${accent}" stroke="${gold}" stroke-width="${sw(0.45)}" opacity="0.92"/>` +
      `<rect x="5.4" y="5.4" width="58.2" height="83.2" rx="1.2" fill="none" stroke="${gold}" stroke-width="${sw(0.65)}"/>` +
      `<circle cx="17.2" cy="13.2" r="0.7" fill="${accent}" stroke="${gold}" stroke-width="0.28"/>` +
      `<circle cx="55.6" cy="14.0" r="0.65" fill="${accent}" stroke="${gold}" stroke-width="0.28"/>` +
      `<circle cx="30.8" cy="13.5" r="0.55" fill="${gold}"/>`;
    return { defs: '', markup };
  }

  // Original 6 classic Cutler corner & lacquer frames (double, plateB, raimon, plateC, plateG, plate46)
  const cornerDef = buildCardFrameCorner(st, gold, accent, baseBg);
  let frameSvg = `
    <rect x="5.5" y="5.5" width="58" height="83" fill="none" stroke="${gold}" stroke-width="${sw(st === 'plateC' ? 0.85 : 0.6)}"/>
    <rect x="7.1" y="7.1" width="54.8" height="79.8" fill="none" stroke="${accent}" stroke-width="${sw(0.4)}"/>`;
  if (st === 'plateC') {
    [22, 39, 56, 73].forEach((y) => {
      frameSvg += `<line x1="4.7" y1="${y}" x2="6.3" y2="${y}" stroke="${gold}" stroke-width="${sw(0.6)}"/><line x1="62.7" y1="${y}" x2="64.3" y2="${y}" stroke="${gold}" stroke-width="${sw(0.6)}"/>`;
    });
    [20, 34.5, 49].forEach((x) => {
      frameSvg += `<line x1="${x}" y1="4.7" x2="${x}" y2="6.3" stroke="${gold}" stroke-width="${sw(0.6)}"/><line x1="${x}" y1="87.7" x2="${x}" y2="89.3" stroke="${gold}" stroke-width="${sw(0.6)}"/>`;
    });
  }
  const cornersLayer = cornerDef
    ? `<use href="#${idPrefix}cfCorner"/>
       <use href="#${idPrefix}cfCorner" transform="translate(69,0) scale(-1,1)"/>
       <use href="#${idPrefix}cfCorner" transform="translate(0,94) scale(1,-1)"/>
       <use href="#${idPrefix}cfCorner" transform="translate(69,94) scale(-1,-1)"/>`
    : '';
  return {
    defs: cornerDef ? `<g id="${idPrefix}cfCorner">${cornerDef}</g>` : '',
    markup: frameSvg + cornersLayer,
  };
}

function buildCardBaseLayers(idPrefix, cols, includeBleed) {
  const vb = includeBleed ? '0 0 69 94' : '3 3 63 88';
  const patTile = parseFloat((6.0 * card.patScale).toFixed(2));
  const patDef =
    card.pattern !== 'none'
      ? buildCutlerPatternDef(`${idPrefix}diaper`, card.pattern, cols.patInk, cols.patInk, patTile, 0.24)
      : '';
  const frameObj = buildCardFrameSVG(idPrefix, cols, card.frameStyle, card.frameWidth);

  let diaperLayer = '';
  if (card.pattern !== 'none') {
    const op = (card.patOp / 100).toFixed(2);
    diaperLayer = `<g id="cutler-diaper" opacity="${op}"><rect x="0" y="0" width="69" height="94" fill="url(#${idPrefix}diaper)"/>`;
    if (card.pattern === 'blotted47') {
      diaperLayer += `<ellipse cx="18" cy="20" rx="7" ry="4.5" fill="${cols.baseBg}" opacity="0.85"/><ellipse cx="52" cy="76" rx="8" ry="5" fill="${cols.baseBg}" opacity="0.85"/>`;
    }
    diaperLayer += `</g>`;
    if (card.patMarginOnly) {
      diaperLayer += `<rect x="7.8" y="7.8" width="53.4" height="78.4" fill="${cols.baseBg}"/>`;
    }
  }

  // Ground wash & asymmetric Ma styles
  let groundDefs = '';
  let groundLayer = `<g id="card-ground"><rect x="0" y="0" width="69" height="94" fill="${cols.baseBg}"/></g>`;
  const gStyle = card.groundStyle || 'solid';
  if (gStyle === 'bokashi-top') {
    groundDefs += `<linearGradient id="${idPrefix}bokashiTop" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${cols.baseBg}"/>
      <stop offset="46%" stop-color="${cols.baseBg}" stop-opacity="0.94"/>
      <stop offset="82%" stop-color="#EFE6D2" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#EFE6D2" stop-opacity="0.52"/>
    </linearGradient>`;
    groundLayer = `<g id="card-ground"><rect x="0" y="0" width="69" height="94" fill="#EFE6D2"/><rect x="0" y="0" width="69" height="94" fill="url(#${idPrefix}bokashiTop)"/></g>`;
  } else if (gStyle === 'bokashi-vignette') {
    groundDefs += `<radialGradient id="${idPrefix}bokashiVig" cx="50%" cy="50%" r="64%">
      <stop offset="0%" stop-color="#EFE6D2" stop-opacity="0.22"/>
      <stop offset="62%" stop-color="${cols.baseBg}" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#0b0a09" stop-opacity="0.52"/>
    </radialGradient>`;
    groundLayer = `<g id="card-ground"><rect x="0" y="0" width="69" height="94" fill="${cols.baseBg}"/><rect x="0" y="0" width="69" height="94" fill="url(#${idPrefix}bokashiVig)"/></g>`;
  } else if (gStyle === 'kumo-split') {
    const splitCol = cols.baseBg.toLowerCase() === '#efe6d2' ? '#1d1b18' : '#efe6d2';
    groundLayer = `<g id="card-ground">
      <rect x="0" y="0" width="69" height="94" fill="${cols.baseBg}"/>
      <path d="M0,64 C14,58 20,68 33,61 C44,55 52,65 69,56 L69,94 L0,94 Z" fill="${splitCol}" opacity="0.22"/>
      <path d="M0,64 C14,58 20,68 33,61 C44,55 52,65 69,56" fill="none" stroke="${cols.gold}" stroke-width="0.45" opacity="0.85"/>
    </g>`;
  } else if (gStyle === 'bokashi-bottom') {
    groundDefs += `<linearGradient id="${idPrefix}bokashiBot" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="${cols.accent}" stop-opacity="0.55"/>
      <stop offset="38%" stop-color="${cols.baseBg}" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="${cols.baseBg}" stop-opacity="1"/>
    </linearGradient>`;
    groundLayer = `<g id="card-ground"><rect x="0" y="0" width="69" height="94" fill="${cols.baseBg}"/><rect x="0" y="0" width="69" height="94" fill="url(#${idPrefix}bokashiBot)"/></g>`;
  } else if (gStyle === 'sunago-glow') {
    groundDefs += `<radialGradient id="${idPrefix}sunagoGlow" cx="50%" cy="46%" r="58%">
      <stop offset="0%" stop-color="${cols.gold}" stop-opacity="0.34"/>
      <stop offset="52%" stop-color="${cols.baseBg}" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="${cols.baseBg}" stop-opacity="1"/>
    </radialGradient>`;
    groundLayer = `<g id="card-ground"><rect x="0" y="0" width="69" height="94" fill="${cols.baseBg}"/><rect x="0" y="0" width="69" height="94" fill="url(#${idPrefix}sunagoGlow)"/></g>`;
  } else if (gStyle === 'vertical-obi') {
    groundLayer = `<g id="card-ground">
      <rect x="0" y="0" width="69" height="94" fill="${cols.baseBg}"/>
      <rect x="21.5" y="0" width="26" height="94" fill="${cols.accent}" opacity="0.22"/>
      <line x1="21.5" y1="0" x2="21.5" y2="94" stroke="${cols.gold}" stroke-width="0.35" opacity="0.75"/>
      <line x1="47.5" y1="0" x2="47.5" y2="94" stroke="${cols.gold}" stroke-width="0.35" opacity="0.75"/>
    </g>`;
  } else if (gStyle === 'diagonal-slash') {
    groundLayer = `<g id="card-ground">
      <rect x="0" y="0" width="69" height="94" fill="${cols.baseBg}"/>
      <polygon points="0,0 69,0 69,36 0,68" fill="${cols.accent}" opacity="0.2"/>
      <line x1="0" y1="68" x2="69" y2="36" stroke="${cols.gold}" stroke-width="0.5" opacity="0.8"/>
    </g>`;
  }

  // Optional Offset Litho Halftone Dot Screen (Ami-ten)
  let halftoneDef = '';
  let halftoneLayer = '';
  if (card.groundHalftone) {
    halftoneDef = `<pattern id="${idPrefix}cardAmiTen" width="1.15" height="1.15" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <circle cx="0.58" cy="0.58" r="0.22" fill="${cols.patInk}"/>
    </pattern>`;
    halftoneLayer = `<rect id="${idPrefix}halftone-overlay" x="0" y="0" width="69" height="94" fill="url(#${idPrefix}cardAmiTen)" opacity="0.16" pointer-events="none"/>`;
  }

  // Optional Baren / Washi Paper Fiber Grain
  let grainDef = '';
  let grainLayer = '';
  if (card.washiGrain) {
    grainDef = `<filter id="${idPrefix}washiGrain" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.95 0.35" numOctaves="3" seed="11" result="fibers"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>`;
    grainLayer = `<rect id="${idPrefix}grain-overlay" x="0" y="0" width="69" height="94" filter="url(#${idPrefix}washiGrain)" opacity="0.11" pointer-events="none"/>`;
  }

  // Optional Nishiki-e Multi-Block Plate Misregistration (0.24mm / 0.18mm subtle hand-print shift)
  const misregAttr = card.woodblockOffset ? ' transform="translate(0.24,0.18)"' : '';

  const customGroundTex = getCardGroundTexUrl();
  const groundTexLayer = customGroundTex
    ? `<image id="${idPrefix}ground-tex" href="${customGroundTex}" x="0" y="0" width="69" height="94" preserveAspectRatio="xMidYMid slice" opacity="${((card.groundTexOp ?? 28) / 100).toFixed(2)}" pointer-events="none"/>`
    : '';

  let sashikoCardDef = '';
  let sashikoCardLayer = '';
  if (card.sashiko37 && card.sashiko37.enabled && typeof buildSashikoPatternDef37 === 'function') {
    const sCardId = `${idPrefix}cardSashiko37`;
    sashikoCardDef = buildSashikoPatternDef37(sCardId, card.sashiko37, 0.095);
    const sOp = ((card.sashiko37.opacity ?? 96) / 100).toFixed(2);
    sashikoCardLayer = `<g id="${idPrefix}card-sashiko" data-sashiko-motif="${escXml(card.sashiko37.motif)}" opacity="${sOp}"><rect x="0" y="0" width="69" height="94" fill="url(#${sCardId})"/></g>`;
  }

  return {
    vb,
    defs: `${patDef}${groundDefs}${halftoneDef}${grainDef}${sashikoCardDef}${frameObj.defs}`,
    layers: `
      ${groundLayer}
      ${groundTexLayer}
      ${halftoneLayer}
      ${sashikoCardLayer}
      <g${misregAttr}>${diaperLayer}</g>
      <g${misregAttr}>${buildCardOverlaysSVG(cols)}</g>
      <g id="cutler-frame">${frameObj.markup}</g>
      ${grainLayer}`,
  };
}

let _svgMeasureCtx = null;
// real canvas measureText() because alfa slab one is built like a brick wall and broke my old guess math
function measureSvgTextWidth(text, fontFamily, fontWeight, fontSize, letterSpacing) {
  const str = String(text || '');
  if (!str) return 0;
  const chars = Array.from(str);
  const gaps = Math.max(0, chars.length - 1);
  const track = letterSpacing || 0;
  try {
    if (!_svgMeasureCtx && typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      _svgMeasureCtx = c.getContext('2d');
    }
    if (_svgMeasureCtx) {
      const refSize = 100;
      const fam = fontFamily ? `'${fontFamily}', sans-serif` : 'sans-serif';
      _svgMeasureCtx.font = `${fontWeight || 400} ${refSize}px ${fam}`;
      const rawPx = _svgMeasureCtx.measureText(str).width;
      if (rawPx > 0) {
        return (rawPx / refSize) * fontSize + gaps * track;
      }
    }
  } catch (e) {
    console.warn('[js/svg-card.js]', e);
  }
  // Fallback heuristic if canvas unavailable
  let units = 0;
  for (const ch of chars) {
    const code = ch.codePointAt(0) || 0;
    if (code >= 0x2e80) units += 1.02;
    else if (ch === ' ') units += 0.34;
    else if ("ilI1|.,!:';".includes(ch)) units += 0.38;
    else if ('MW@#%&'.includes(ch)) units += 0.96;
    else units += 0.72;
  }
  return units * fontSize + gaps * track;
}

function fitSvgTextToWidth(text, desiredSize, maxWidth, letterSpacing, minSize, fontFamily, fontWeight) {
  const est = measureSvgTextWidth(text, fontFamily, fontWeight, desiredSize, letterSpacing);
  if (est <= maxWidth || est <= 0) {
    return {
      fontSize: +desiredSize.toFixed(2),
      tracking: +(letterSpacing || 0).toFixed(2),
      textLengthAttr: '',
    };
  }
  const ratio = maxWidth / est;
  const floor = minSize || Math.max(1.25, desiredSize * 0.42);
  const nextSize = Math.max(floor, desiredSize * ratio);
  const nextTrack = (letterSpacing || 0) * Math.min(1, ratio);
  const estAfter = measureSvgTextWidth(text, fontFamily, fontWeight, nextSize, nextTrack);
  const textLengthAttr =
    estAfter > maxWidth * 1.01 ? ` textLength="${maxWidth.toFixed(1)}" lengthAdjust="spacingAndGlyphs"` : '';
  return { fontSize: +nextSize.toFixed(2), tracking: +nextTrack.toFixed(2), textLengthAttr };
}

const CARD_HEADER_CENTER_Y = 19.2;
const CARD_HEADER_MAX_BOTTOM_Y = 30.2;

function getCardHeaderBottomY(isBack) {
  const sc = Math.max(0.6, Math.min(1.5, card.headSize || 1.0));
  if (isBack && !card.mirrorHeader) {
    const hasEmb = card.backEmblem && card.backEmblem !== 'none';
    const fs = Math.min(5.2, 3.8 * sc);
    const ty = hasEmb
      ? Math.min(CARD_HEADER_MAX_BOTTOM_Y - fs * 0.55, CARD_HEADER_CENTER_Y + 4.4)
      : CARD_HEADER_CENTER_Y;
    return ty + fs * 0.6;
  }
  if (card.headerMode === 'logos') return CARD_HEADER_CENTER_Y + 9.0;
  if (card.headerMode === 'collab') return CARD_HEADER_CENTER_Y + Math.min(5.2, 4.2 * sc) * 0.65;
  const hasEmb = card.headEmblem !== 'none';
  const fs = Math.min(5.6, 4.4 * sc);
  const ty = hasEmb
    ? Math.min(CARD_HEADER_MAX_BOTTOM_Y - fs * 0.55, CARD_HEADER_CENTER_Y + 4.4)
    : CARD_HEADER_CENTER_Y;
  return ty + fs * 0.6;
}

function buildCardHeaderSVG(cols, centerY, isBack, s = stickers[ui.activeIdx]) {
  const hFont = resolveHeaderTitleFont42(card, card.hcName42 ?? s.titleText ?? '');
  const sc = Math.max(0.6, Math.min(1.5, card.headSize || 1.0));
  const maxBottomY = CARD_HEADER_MAX_BOTTOM_Y;

  if (isBack && !card.mirrorHeader) {
    const hasEmb = card.backEmblem && card.backEmblem !== 'none';
    const fit = fitSvgTextToWidth(
      card.backTitle,
      Math.min(5.2, 3.8 * sc),
      47.0,
      0.4,
      1.8,
      hFont.family,
      hFont.weight
    );
    const ty = hasEmb ? Math.min(maxBottomY - fit.fontSize * 0.55, centerY + 4.4) : centerY;
    const embY = Math.max(12.2, ty - fit.fontSize * 0.6 - 4.5);
    const embR = Math.min(4.3, Math.max(2.9, (ty - fit.fontSize * 0.55 - 8.6) * 0.52));
    const emb = hasEmb
      ? buildCutlerEmblemSVG(
          card.backEmblem,
          34.5,
          embY,
          embR,
          cols.gold,
          cols.accent,
          cols.baseBg,
          s.kanjiText,
          s.kanjiFont
        )
      : '';
    return `<g id="card-header" data-back-title="1">${emb}<text x="34.5" y="${ty.toFixed(2)}" font-family="'${hFont.family}', 'Dela Gothic One', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="${cols.gold}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fit.tracking}"${fit.textLengthAttr}>${escXml(card.backTitle)}</text></g>`;
  }

  if (card.headerMode === 'logos') {
    const logoL = getCardLogoLeftUrl();
    const logoR = getCardLogoRightUrl();
    const hasL = !!logoL;
    const hasR = !!logoR;
    if (!hasL && !hasR) {
      return `<g id="card-header"><text x="34.5" y="${centerY}" font-family="'IBM Plex Sans', 'Dela Gothic One', sans-serif" font-size="2.5" fill="#94a3b8" text-anchor="middle" dominant-baseline="central">Upload Logo in Front &amp; Art Tab</text></g>`;
    }
    if (hasL && !hasR) {
      const w = Math.min(47, 36 * card.logoLeftScale);
      const h = Math.min(18.0, 14 * card.logoLeftScale);
      return `<g id="card-header"><image href="${logoL}" x="${(34.5 - w / 2).toFixed(2)}" y="${(centerY - h / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/></g>`;
    }
    const wL = Math.min(19.5, 20 * card.logoLeftScale),
      hL = Math.min(16.0, 13 * card.logoLeftScale);
    const wR = Math.min(19.5, 20 * card.logoRightScale),
      hR = Math.min(16.0, 13 * card.logoRightScale);
    return `<g id="card-header">
      ${hasL ? `<image href="${logoL}" x="${(20.5 - wL / 2).toFixed(2)}" y="${(centerY - hL / 2).toFixed(2)}" width="${wL.toFixed(2)}" height="${hL.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>` : ''}
      <text x="34.5" y="${centerY}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="900" font-size="5.2" fill="${card.collabXCol}" text-anchor="middle" dominant-baseline="central">×</text>
      ${hasR ? `<image href="${logoR}" x="${(48.5 - wR / 2).toFixed(2)}" y="${(centerY - hR / 2).toFixed(2)}" width="${wR.toFixed(2)}" height="${hR.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>` : ''}
    </g>`;
  }

  if (card.headerMode === 'collab') {
    const rawFs = Math.min(5.2, 4.2 * sc);
    const fitL = fitSvgTextToWidth(card.brandLeft, rawFs, 19.5, 0.2, 1.6, hFont.family, hFont.weight);
    const right = card.linkRight30 ? s.titleText : card.brandRight;
    const fitR = fitSvgTextToWidth(right, rawFs, 19.5, 0.2, 1.6, hFont.family, hFont.weight);
    const sharedFs = Math.min(fitL.fontSize, fitR.fontSize);
    const xFs = Math.min(5.4, sharedFs * 1.24).toFixed(2);
    return `<g id="card-header" font-family="'${hFont.family}', 'Dela Gothic One', sans-serif" font-weight="${hFont.weight}" text-anchor="middle" dominant-baseline="central">
      <text x="20.5" y="${centerY}" font-size="${sharedFs}" fill="${cols.gold}"${fitL.textLengthAttr}>${escXml(card.brandLeft)}</text>
      <text x="34.5" y="${centerY}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="900" font-size="${xFs}" fill="${card.collabXCol}">×</text>
      <text x="48.5" y="${centerY}" font-size="${sharedFs}" fill="${cols.textCol}"${fitR.textLengthAttr}>${escXml(right)}</text>
    </g>`;
  }

  const hasEmb = card.headEmblem !== 'none';
  const fit = fitSvgTextToWidth(
    card.brandLeft,
    Math.min(5.6, 4.4 * sc),
    47.5,
    0.45,
    1.8,
    hFont.family,
    hFont.weight
  );
  const ty = hasEmb ? Math.min(maxBottomY - fit.fontSize * 0.55, centerY + 4.4) : centerY;
  const embY = Math.max(12.2, ty - fit.fontSize * 0.6 - 4.5);
  const embR = Math.min(4.3, Math.max(2.9, (ty - fit.fontSize * 0.55 - 8.6) * 0.52));
  const emb = hasEmb
    ? buildCutlerEmblemSVG(
        card.headEmblem,
        34.5,
        embY,
        embR,
        cols.gold,
        cols.accent,
        cols.baseBg,
        s.kanjiText,
        s.kanjiFont
      )
    : '';
  return `<g id="card-header">${emb}<text x="34.5" y="${ty.toFixed(2)}" font-family="'${hFont.family}', 'Dela Gothic One', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="${cols.gold}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fit.tracking}"${fit.textLengthAttr}>${escXml(card.brandLeft)}</text></g>`;
}

// Coordinates include 3 mm of bleed. Trim is x=3..66, y=3..91.
function getCardPocketMetrics(size = getStickerMm(), fit = card.fitPocket24 === true) {
  const width = fit ? size + 2 : 50;
  const cy = width === 62 ? 58.5 : 59.5;
  const x = (69 - width) / 2,
    y = cy - width / 2;
  const sx = (69 - size) / 2,
    sy = Math.min(cy - size / 2, 90 - size);
  const box = (offset = 0) =>
    `x="${+(x - offset).toFixed(2)}" y="${+(y - offset).toFixed(2)}" width="${width + 2 * offset}" height="${width + 2 * offset}"`;
  const message =
    studioLang === 'ja'
      ? size > width
        ? `${size} mmのシールは50 mmの枠に収まりません。枠をシールに合わせるか、別の袋を使用してください。`
        : width === 62
          ? '62 mmの枠は仕上がり線から左右各0.5 mmしか離れていません。安全幅57 mmを超えるため印刷会社にご確認ください。'
          : `枠の幅 ${width} mm・各辺の余白 ${(width - size) / 2} mm`
      : size > width
        ? `The ${size} mm seal extends beyond the 50 mm pocket. Choose Fit to seal or use separate packaging.`
        : width === 62
          ? 'The 62 mm frame is only 0.5 mm from trim on each side, outside the 57 mm safe width. Check registration with your printer.'
          : `${width} mm pocket · ${(width - size) / 2} mm clearance per side.`;
  return { size, width, height: width, cy, x, y, sx, sy, box, message, warning: size > width || width === 62 };
}

function buildCardGuidesSVG(showPocket, pocket = getCardPocketMetrics()) {
  return `<g id="print-guides" pointer-events="none">
    <rect x="0.2" y="0.2" width="68.6" height="93.6" fill="none" stroke="#ef4444" stroke-width="0.25" stroke-dasharray="1.6,1"/>
    <rect x="3" y="3" width="63" height="88" fill="none" stroke="#00ebff" stroke-width="0.28"/>
    <rect x="6" y="6" width="57" height="82" fill="none" stroke="#facc15" stroke-width="0.22" stroke-dasharray="1.2,0.9"/>
    ${showPocket ? `<rect ${pocket.box()} fill="none" stroke="#34d399" stroke-width="0.24" stroke-dasharray="1.2,0.8"/>` : ''}
    <rect x="3.2" y="0.55" width="56" height="2.2" rx="0.4" fill="rgba(10,10,14,0.82)"/>
    <text x="4.0" y="2.1" font-family="'Noto Sans JP', Inter, sans-serif" font-size="1.4" font-weight="700" fill="#00ebff">${escXml(tUi('TRIM 63×88mm · BLEED 3mm (RED) · SAFE 57×82mm (YELLOW)'))}</text>
  </g>`;
}

function buildCardCropMarksSVG() {
  const lines = `
    <line x1="0.2" y1="3" x2="2.4" y2="3"/><line x1="3" y1="0.2" x2="3" y2="2.4"/>
    <line x1="66.6" y1="3" x2="68.8" y2="3"/><line x1="66" y1="0.2" x2="66" y2="2.4"/>
    <line x1="0.2" y1="91" x2="2.4" y2="91"/><line x1="3" y1="91.6" x2="3" y2="93.8"/>
    <line x1="66.6" y1="91" x2="68.8" y2="91"/><line x1="66" y1="91.6" x2="66" y2="93.8"/>`;
  return `<g id="press-crop-marks" pointer-events="none" stroke-linecap="butt">
    <g stroke="#ffffff" stroke-width="0.34" opacity="0.8">${lines}</g>
    <g stroke="#000000" stroke-width="0.14">${lines}</g>
  </g>`;
}


// Dynamic seal pocket frame matching card frame or standalone selection (v40.72)
function buildCardPocketFrameSVG(pocket, cols, rawStyle, jumbo) {
  let st = rawStyle || 'match';
  if (st === 'match') {
    const cf = card.frameStyle || 'double';
    if (cf === 'none') st = 'none';
    else if (cf === 'hairline') st = 'hairline';
    else if (cf === 'raimon' || cf === 'raimonBand' || cf === 'koshi') st = 'raimon';
    else if (cf === 'mokko' || cf === 'edoCartouche') st = 'mokko';
    else if (cf === 'brassPlaque') st = 'brass';
    else if (cf === 'showaWeb' || cf === 'showaBolt' || cf === 'kaijuSlime') st = 'showaWeb';
    else if (cf === 'plateB' || cf === 'plateC' || cf === 'plateG' || cf === 'plate46' || cf === 'shimenawa') st = 'brackets';
    else st = 'double';
  }
  const x = pocket.x;
  const y = pocket.y;
  const w = pocket.width;
  const h = pocket.height;
  const bgRect = `<rect ${pocket.box()} fill="${cols.baseBg}" stroke="none"/>`;
  if (st === 'none') return bgRect;
  if (jumbo || st === 'hairline') {
    return `<rect ${pocket.box()} fill="${cols.baseBg}" stroke="${cols.gold}" stroke-width="${jumbo ? 0.22 : 0.4}"/>`;
  }
  if (st === 'brackets') {
    const L = 4.6;
    const x2 = x + w;
    const y2 = y + h;
    return (
      `${bgRect}` +
      `<rect ${pocket.box(0.5)} fill="none" stroke="${cols.accent}" stroke-width="0.26" opacity="0.85"/>` +
      `<g fill="none" stroke="${cols.gold}" stroke-width="0.7" stroke-linecap="square">` +
      `<path d="M${x},${y + L} V${y} H${x + L}"/>` +
      `<path d="M${x2 - L},${y} H${x2} V${y + L}"/>` +
      `<path d="M${x},${y2 - L} V${y2} H${x + L}"/>` +
      `<path d="M${x2 - L},${y2} H${x2} V${y2 - L}"/>` +
      `</g>`
    );
  }
  if (st === 'raimon') {
    const x2 = x + w;
    const y2 = y + h;
    const box = (bx, by) =>
      `<rect x="${bx.toFixed(2)}" y="${by.toFixed(2)}" width="3.4" height="3.4" fill="${cols.baseBg}" stroke="${cols.gold}" stroke-width="0.42"/>` +
      `<rect x="${(bx + 0.95).toFixed(2)}" y="${(by + 0.95).toFixed(2)}" width="1.5" height="1.5" fill="none" stroke="${cols.accent}" stroke-width="0.3"/>`;
    return (
      `<rect ${pocket.box()} fill="${cols.baseBg}" stroke="${cols.gold}" stroke-width="0.52"/>` +
      `<rect ${pocket.box(0.85)} fill="none" stroke="${cols.accent}" stroke-width="0.28"/>` +
      box(x - 0.3, y - 0.3) +
      box(x2 - 3.1, y - 0.3) +
      box(x - 0.3, y2 - 3.1) +
      box(x2 - 3.1, y2 - 3.1)
    );
  }
  if (st === 'mokko') {
    const x2 = x + w;
    const y2 = y + h;
    const r = 3.2;
    const d = `M${x + r},${y} H${x2 - r} A${r},${r} 0 0,0 ${x2},${y + r} V${y2 - r} A${r},${r} 0 0,0 ${x2 - r},${y2} H${x + r} A${r},${r} 0 0,0 ${x},${y2 - r} V${y + r} A${r},${r} 0 0,0 ${x + r},${y} Z`;
    return (
      `${bgRect}` +
      `<path d="${d}" fill="${cols.baseBg}" stroke="${cols.gold}" stroke-width="0.62"/>` +
      `<rect ${pocket.box(1.1)} fill="none" stroke="${cols.accent}" stroke-width="0.28"/>`
    );
  }
  if (st === 'brass') {
    const x2 = x + w;
    const y2 = y + h;
    const c = 1.6;
    const d = `M${x + c},${y} H${x2 - c} L${x2},${y + c} V${y2 - c} L${x2 - c},${y2} H${x + c} L${x},${y2 - c} V${y + c} Z`;
    const dot = (cx, cy) => `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="0.65" fill="${cols.gold}" stroke="${cols.accent}" stroke-width="0.22"/>`;
    return (
      `<path d="${d}" fill="${cols.baseBg}" stroke="${cols.gold}" stroke-width="0.6"/>` +
      `<rect ${pocket.box(0.95)} fill="none" stroke="${cols.accent}" stroke-width="0.26"/>` +
      dot(x + 1.5, y + 1.5) +
      dot(x2 - 1.5, y + 1.5) +
      dot(x + 1.5, y2 - 1.5) +
      dot(x2 - 1.5, y2 - 1.5)
    );
  }
  if (st === 'showaWeb') {
    const x2 = x + w;
    const y2 = y + h;
    const web = (cx, cy, sx, sy) =>
      `<g transform="translate(${cx.toFixed(2)},${cy.toFixed(2)}) scale(${sx},${sy})" fill="none" stroke="${cols.gold}" stroke-width="0.28">` +
      `<line x1="0" y1="0" x2="5.2" y2="5.2"/><path d="M0,3.2 Q2.2,2.2 3.2,0 M0,5.2 Q3.5,3.5 5.2,0" stroke="${cols.accent}"/>` +
      `</g>`;
    return (
      `<rect ${pocket.box()} fill="${cols.baseBg}" stroke="${cols.gold}" stroke-width="0.55"/>` +
      `<rect ${pocket.box(0.9)} fill="none" stroke="${cols.accent}" stroke-width="0.3" stroke-dasharray="1.8 0.9"/>` +
      web(x, y, 1, 1) +
      web(x2, y, -1, 1) +
      web(x, y2, 1, -1) +
      web(x2, y2, -1, -1)
    );
  }
  return (
    `<rect ${pocket.box()} fill="${cols.baseBg}" stroke="${cols.gold}" stroke-width="0.55"/>` +
    `<rect ${pocket.box(0.9)} fill="none" stroke="${cols.accent}" stroke-width="0.32"/>`
  );
}

function renderCardFrontSVG(idPrefix, opts) {
  const {
    includeBleed = true,
    includeGuides = false,
    includeCropMarks = false,
    includeCutContour = false,
    showSleeve = false,
    widthAttr = '100%',
    heightAttr = '100%',
  } = opts || {};
  const s = opts?.plate26 || stickers[ui.activeIdx];
  const cols = getCardColors(s);
  const base = buildCardBaseLayers(idPrefix, cols, includeBleed);

  const pocket = getCardPocketMetrics(opts?.sealSize24, opts?.fitPocket24);
  const jumbo = pocket.width === 62;
  const eggOp = (card.eggOp / 100).toFixed(2);
  const customEggHref = getCardEggCustomUrl();
  const eggSvg = `<g id="${idPrefix}pocket-easter-egg" opacity="${eggOp}">
    ${
      card.eggEmblem === 'custom-egg' && customEggHref
        ? `<image href="${customEggHref}" x="19.5" y="42.5" width="30" height="30" preserveAspectRatio="xMidYMid meet"/>`
        : buildCutlerEmblemSVG(
            card.eggEmblem,
            34.5,
            57.5,
            13.5,
            cols.gold,
            cols.accent,
            cols.baseBg,
            s.kanjiText,
            s.kanjiFont
          )
    }
    ${card.eggCaption ? `<text x="34.5" y="77.5" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="700" font-size="2.3" fill="${cols.gold}" text-anchor="middle" letter-spacing="0.35">${escXml(card.eggCaption)}</text>` : ''}
  </g>`;

  let sleeveSvg = '';
  if (showSleeve) {
    // Checkerboard is an editor aid only. Exported clear windows reveal the card.
    const check = opts?.deskPreview && !(opts.showThrough24 ?? card.showThroughClear) && isClearSurface(s);
    const { size, sx, sy } = pocket;
    const innerSticker = renderStickerSVG(s, `${idPrefix}st-`, {
      includeBackdrop: true,
      showChecker: check,
      includeGuides: false,
      includeArt: true,
      widthAttr: String(size),
      heightAttr: String(size),
    });
    sleeveSvg = `<g id="${idPrefix}sleeve-preview">
      <g transform="translate(${sx},${sy})">
        ${opts?.whitePreview25 && isClearSurface(s) ? `<image href="${escXml(opts.whitePreview25)}" width="${size}" height="${size}"/>` : ''}
        ${innerSticker}
      </g>
      <rect x="${sx - 0.7}" y="${sy - 0.7}" width="${size + 1.4}" height="${size + 1.4}" rx="0.5" fill="${check ? 'none' : 'url(#' + idPrefix + 'sheen)'}" stroke="rgba(255,255,255,0.38)" stroke-width="0.25"/>
    </g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${base.vb}" width="${widthAttr}" height="${heightAttr}">
    <defs>
      ${base.defs}
      <linearGradient id="${idPrefix}sheen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.16"/>
        <stop offset="40%" stop-color="#ffffff" stop-opacity="0.02"/>
        <stop offset="55%" stop-color="#ffffff" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0.03"/>
      </linearGradient>
    </defs>
    ${base.layers}
    <g transform="${jumbo ? 'translate(34.5 16.9) scale(.8) translate(-34.5 -19.2)' : 'translate(0 0)'}">${buildCardHeaderSVG(cols, CARD_HEADER_CENTER_Y, false, s)}</g>
    <g id="${idPrefix}sticker-pocket">
      ${buildCardPocketFrameSVG(pocket, cols, card.pocketFrameStyle, jumbo)}
      <g transform="translate(0 ${pocket.cy - 59.5})">${eggSvg}</g>
    </g>
    ${sleeveSvg}
    ${
      includeCutContour
        ? (() => {
            const cr = Math.max(0, Math.min(6, Number(card.cornerRadius ?? 2.5)));
            return `<g id="CutContour"><rect x="3" y="3" width="63" height="88"${cr > 0 ? ` rx="${cr}" ry="${cr}"` : ''} fill="none" stroke="#EC008C" stroke-width="0.2"/></g>`;
          })()
        : ''
    }
    ${includeBleed && includeCropMarks ? buildCardCropMarksSVG() : ''}
    ${includeGuides ? buildCardGuidesSVG(true, pocket) : ''}
  </svg>`;
}

// The encoder returns multiple segments for EAN. Keep them in order, including
// guard bars, instead of flattening SVG rectangles without their transforms.
function encodeBarcodeBits(value,format='CODE128') {
  const raw=String(value??'').trim();
  if (!raw || typeof JsBarcode!=='function') return null;
  if(format==='EAN13' && !/^\d{12,13}$/.test(raw)) return null;
  try {
    const result={};
    JsBarcode(result,raw,{format,displayValue:false,margin:0});
    const bits=result.encodings.map(e=>e.data).join('');
    if (!/^[01]+$/.test(bits)) return null;
    const text=format==='EAN13' ? raw[0]+result.encodings.map(e=>e.text||'').join('') : raw;
    return {bits,text};
  } catch { return null; }
}

function formatBarcodeLabel(value,format,price,width,size,isPrice=false) {
  const code=encodeBarcodeBits(value,format)?.text || '';
  const printable=String(price||'').trim();
  const limit=printable && code ? (width-1)*(isPrice ? 0.46 : 0.54) : width;
  const fit=fitSvgTextToWidth(isPrice?printable:code,size,limit,0,1.35,'IBM Plex Mono',isPrice?700:600);
  return `font-size="${fit.fontSize}"${fit.textLengthAttr}`;
}

function buildBarcodeBarsSVG(value,format,x,y,w,h) {
  const encoded=encodeBarcodeBits(value,format);
  if (!encoded) return `<text data-invalid-barcode="1" x="${x+w/2}" y="${y+h*.68}" fill="#91291c" font-size="2" text-anchor="middle">${pickEnJa('Invalid barcode','バーコードエラー')}</text>`;
  const left=format==='EAN13'?11:10, right=format==='EAN13'?7:10;
  const unit=w/(encoded.bits.length+left+right);
  const bars=[];
  for(const match of encoded.bits.matchAll(/1+/g)) {
    const start=x+(left+match.index)*unit;
    bars.push(`<rect x="${start.toFixed(5)}" y="${y}" width="${(match[0].length*unit).toFixed(5)}" height="${h}" fill="#0c0d10"/>`);
  }
  return bars.join('');
}

// Keep the full description and avoid starting a line with closing punctuation.
function wrapCardLoreLines(raw) {
  const text=raw.trim().replace(/[ \t]+/g,' ');
  const measure=line=>measureSvgTextWidth(line,'Montserrat',500,1.85,0);
  const limit=50;
  const split=text.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);
  let lines=[text];
  if (split.length>1) lines=[split[0],split.slice(1).join(' ')];
  else if(measure(text)>limit) {
    const units=typeof Intl.Segmenter==='function'
      ? Array.from(new Intl.Segmenter('ja',{granularity:'grapheme'}).segment(text),g=>g.segment)
      : Array.from(text);
    let best=Infinity;
    for(let i=1;i<units.length;i++) {
      const a=units.slice(0,i).join('').trimEnd(), b=units.slice(i).join('').trimStart();
      if (!a || !b) continue;
      const midWord=/[a-zA-Z0-9]/.test(units[i-1]) && /[a-zA-Z0-9]/.test(units[i]);
      const bad=/[「『（【〈《(]$/u.test(a)||/^[、。！？）」』】〉》.,!?ーぁぃぅぇぉっゃゅょァィゥェォッャュョ]/u.test(b);
      const score=Math.max(measure(a),measure(b))+(midWord?12:0)+(bad?100:0);
      if(score<best) { best=score;lines=[a,b]; }
    }
  }
  const widest=Math.max(...lines.map(measure));
  const size=Math.max(1.35,Math.min(1.85,1.85*limit/Math.max(widest,1)));
  return {lines,size,compressed:widest*size/1.85>limit+.1};
}

// vertical stack solver for card back so credits, lore, qr, barcode, and stamps stay out of each other's way
function computeCardBackLayout() {
  const credStartY = +Math.max(30.5, getCardHeaderBottomY(true) + 3.0).toFixed(2);
  const lineH = Math.max(3.4, card.credSize * 1.65);
  const divY = +(credStartY + Math.max(1, card.credits.length) * lineH + 1.2).toFixed(2);

  let loreLines = [], loreSize=1.85, loreCompressed=false;
  let afterLoreY = divY + 2.6;
  const isStatsMode = card.backInfoMode === 'stats';
  const loreRaw = isStatsMode ? '' : (card.backLore || '').trim();
  if (isStatsMode) {
    afterLoreY = +(divY + 12.2).toFixed(2);
  } else if (loreRaw) {
    const wrapped=wrapCardLoreLines(loreRaw);
    loreLines=wrapped.lines;
    loreSize=wrapped.size;
    loreCompressed=wrapped.compressed;
    afterLoreY = +(divY + 3.4 + loreLines.length * 2.7 + 1.4).toFixed(2);
  }

  const edBoxReserve = card.showEditionBox ? 6.2 : 0;
  const barcodeReserve = card.showBarcode ? 12.2 : 0;

  let qrY = +Math.max(afterLoreY, 44.5).toFixed(2);
  let boxSize = card.qrSize;
  let overlapWarning = '';
  if (card.showQr && card.qrUrl?.trim()) {
    const maxBottom = (card.footerText ? 81.2 : 85.0) - edBoxReserve - barcodeReserve;
    const captionH = card.qrCaption ? 4.2 : 0;
    const availableH = +(maxBottom - captionH - qrY).toFixed(2);
    if (availableH < card.qrSize) {
      boxSize = Math.max(12, availableH);
      overlapWarning =
        availableH < 16
          ? `Tight layout: ${card.credits.length} credit rows push the QR code down. Reduce credit font size, remove a row, or shrink QR.`
          : `QR auto-fit from ${card.qrSize}mm to ${boxSize.toFixed(1)}mm to avoid colliding with the footer.`;
    }
  }

  return {
    credStartY,
    lineH,
    divY,
    loreLines,loreSize,loreCompressed,
    afterLoreY,
    edBoxReserve,
    barcodeReserve,
    qrY,
    boxSize,
    overlapWarning,
  };
}

function getHexLuminance(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
  if (!m) return 0;
  const toLin = (v) => {
    const c = parseInt(v, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(m[1]) + 0.7152 * toLin(m[2]) + 0.0722 * toLin(m[3]);
}

function getQrContrastWarning() {
  const fg = card.qrFgCol || '#0c0d10';
  const bg = card.qrBgCol || '#ffffff';
  const lFg = getHexLuminance(fg);
  const lBg = getHexLuminance(bg);
  if (lFg > lBg) {
    return 'Inverted QR colors (light ink on dark background) may fail on older phone cameras.';
  }
  const ratio = (Math.max(lFg, lBg) + 0.05) / (Math.min(lFg, lBg) + 0.05);
  if (ratio < 4.5) {
    return `Low QR contrast (${ratio.toFixed(1)}:1). Aim for 4.5:1+ for reliable scanning on matte paper.`;
  }
  return '';
}

function getCardBackOverlapWarning() {
  return computeCardBackLayout().overlapWarning;
}

function renderCardBackSVG(idPrefix, opts) {
  const {
    includeBleed = true,
    includeGuides = false,
    includeCropMarks = false,
    includeCutContour = false,
    widthAttr = '100%',
    heightAttr = '100%',
  } = opts || {};
  const plate26 = opts?.plate26 || stickers[ui.activeIdx] || stickers[0];
  const cols = getCardColors(plate26);
  const base = buildCardBaseLayers(idPrefix, cols, includeBleed);
  const layout = computeCardBackLayout();
  const { credStartY, lineH, divY, loreLines, edBoxReserve, qrY, boxSize } = layout;

  // Two-column tracked credits (auto-fits per row so label & value never collide across center)
  let credSvg = `<g id="${idPrefix}credits-block" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="700">`;
  card.credits.forEach((row, i) => {
    if (row.linkedTitle20) row = { ...row, value: plate26.titleText };
    const y = +(credStartY + i * lineH).toFixed(2);
    const estL = measureSvgTextWidth(row.label, 'Montserrat', 700, card.credSize, card.credTrack);
    const estR = measureSvgTextWidth(row.value, 'Montserrat', 700, card.credSize, card.credTrack);
    const maxRowW = 43.5; // 46mm span minus 2.5mm center breathing gap
    const rowRatio = estL + estR > maxRowW && estL + estR > 0 ? maxRowW / (estL + estR) : 1;
    const rowFs = +Math.max(1.25, card.credSize * rowRatio).toFixed(2);
    const rowTr = +(card.credTrack * Math.min(1, rowRatio)).toFixed(2);
    credSvg += `<text x="11.5" y="${y}" font-size="${rowFs}" letter-spacing="${rowTr}" fill="${cols.gold}" text-anchor="start">${escXml(row.label)}</text>`;
    credSvg += `<text x="57.5" y="${y}" font-size="${rowFs}" letter-spacing="${rowTr}" fill="${cols.textCol}" text-anchor="end">${escXml(row.value)}</text>`;
  });
  credSvg += `</g>`;

  // Divider rule
  const divider = `<line x1="12" y1="${divY}" x2="57" y2="${divY}" stroke="${cols.gold}" stroke-width="0.3" opacity="0.65"/>`;

  // Optional Lore / Bio block OR Vintage Kaiju Stat Block below divider
  let loreSvg = '';
  if (card.backInfoMode === 'stats') {
    const ht = escXml((card.statHeight || '45m').trim());
    const wt = escXml((card.statWeight || '22,000t').trim());
    const orig = escXml((card.statOrigin || 'TOKYO BAY').trim());
    const metaStr = `HT ${ht} · WT ${wt} · ${orig}`;
    const mFit = fitSvgTextToWidth(metaStr, 1.7, 45.5, 0.14, 1.15, 'IBM Plex Mono', 700);
    const pwr = Math.max(10, Math.min(100, Number(card.statPower ?? 85)));
    const def = Math.max(10, Math.min(100, Number(card.statDefense ?? 70)));
    const spd = Math.max(10, Math.min(100, Number(card.statSpeed ?? 60)));
    const bars = [
      { lbl: 'PWR', val: pwr, y: +(divY + 5.2).toFixed(2) },
      { lbl: 'DEF', val: def, y: +(divY + 7.6).toFixed(2) },
      { lbl: 'SPD', val: spd, y: +(divY + 10.0).toFixed(2) },
    ];
    const barSvg = bars
      .map((b) => {
        const fillW = +((b.val / 100) * 33.5).toFixed(2);
        return `<text x="12.0" y="${b.y}" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="1.55" fill="${cols.gold}" dominant-baseline="central">${b.lbl}</text>
        <rect x="18.2" y="${(b.y - 0.85).toFixed(2)}" width="33.5" height="1.7" rx="0.35" fill="rgba(255,255,255,0.14)" stroke="${cols.gold}" stroke-width="0.18"/>
        <rect x="18.2" y="${(b.y - 0.85).toFixed(2)}" width="${fillW}" height="1.7" rx="0.35" fill="${cols.accent}"/>
        <text x="57.0" y="${b.y}" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="1.55" fill="${cols.textCol}" text-anchor="end" dominant-baseline="central">${b.val}</text>`;
      })
      .join('');
    loreSvg = `<g id="${idPrefix}kaiju-stats-block">
      <text x="34.5" y="${(divY + 2.5).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="${mFit.fontSize}" fill="${cols.textCol}" text-anchor="middle" letter-spacing="${mFit.tracking}"${mFit.textLengthAttr}>${metaStr}</text>
      ${barSvg}
    </g>`;
  } else if (loreLines.length) {
    loreSvg =
      `<g id="${idPrefix}lore-block" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="500" font-size="${layout.loreSize.toFixed(3)}" fill="${cols.textCol}" opacity="0.92" text-anchor="middle">` +
      loreLines
        .map((ln, idx) => `<text x="34.5"${fitSvgTextToWidth(ln,layout.loreSize,50,0,layout.loreSize,"Montserrat",500).textLengthAttr} y="${(divY + 3.4 + idx * 2.7).toFixed(2)}">${escXml(ln)}</text>`)
        .join('') +
      `</g>`;
  }

  // Optional Hand-Numbering Box above footer
  let editionBoxSvg = '';
  if (card.showEditionBox) {
    const boxY = card.footerText ? 76.2 : 79.4;
    const edTotal = escXml((card.editionTotal || '50').trim() || '50');
    editionBoxSvg = `<g id="${idPrefix}edition-box">
      <rect x="21.5" y="${boxY}" width="26" height="5.2" rx="0.5" fill="none" stroke="${cols.gold}" stroke-width="0.35"/>
      ${
        card.serial20
          ? `<text x="34.5" y="${boxY + 3.4}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="700" font-size="1.85" text-anchor="middle" fill="${cols.textCol}" textLength="19" lengthAdjust="spacingAndGlyphs">${escXml(card.serial20)}</text>`
          : `<text x="24.5" y="${(boxY + 3.4).toFixed(2)}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="700" font-size="1.75" fill="${cols.gold}" letter-spacing="0.2">NO.</text>
      <line x1="29.5" y1="${(boxY + 3.9).toFixed(2)}" x2="38.2" y2="${(boxY + 3.9).toFixed(2)}" stroke="${cols.textCol}" stroke-width="0.25" opacity="0.75"/>
      <text x="45.2" y="${(boxY + 3.4).toFixed(2)}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="700" font-size="1.85" fill="${cols.textCol}" text-anchor="end">/ ${edTotal}</text>`
      }
    </g>`;
  }

  // Optional Retail Barcode (JAN / Code128) above edition box / footer
  let barcodeSvg = '';
  if (card.showBarcode) {
    const bcH = 10.6;
    const bcW = 32.0;
    const bcX = +(34.5 - bcW / 2).toFixed(2);
    const bcY = +((card.footerText ? 81.2 : 85.0) - edBoxReserve - bcH - 0.8).toFixed(2);
    const bars = buildBarcodeBarsSVG(
      card.barcodeVal,
      card.barcodeFormat,
      bcX + 2.0,
      bcY + 1.1,
      bcW - 4.0,
      5.6
    );
    const valTxt = escXml(encodeBarcodeBits(card.barcodeVal,card.barcodeFormat)?.text || '');
    const priceTxt = escXml((card.barcodePrice || '').trim());
    barcodeSvg = `<g id="${idPrefix}retail-barcode">
      <rect x="${bcX}" y="${bcY}" width="${bcW}" height="${bcH}" rx="0.6" fill="#ffffff" stroke="${cols.gold}" stroke-width="0.35"/>
      ${bars}
      <text x="${(bcX + 2.0).toFixed(2)}" y="${(bcY + 9.2).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="600" ${formatBarcodeLabel(card.barcodeVal,card.barcodeFormat,card.barcodePrice,bcW-4,1.85,false)} fill="#0c0d10" text-anchor="start">${valTxt}</text>
      ${priceTxt ? `<text x="${(bcX + bcW - 2.0).toFixed(2)}" y="${(bcY + 9.2).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="700" ${formatBarcodeLabel(card.barcodeVal,card.barcodeFormat,card.barcodePrice,bcW-4,1.75,true)} fill="#8B2320" text-anchor="end">${priceTxt}</text>` : ''}
    </g>`;
  }

  // Vector QR code block (Classic / Rounded / Dots / Kaiju Ink Creatures + Center Kaiju Emblem)
  let qrSvg = '';
  if (card.showQr && card.qrUrl?.trim()) {
    const qrStyle = card.qrStyle || (card.qrRounded ? 'rounded' : 'classic');
    const qrFg = card.qrFgCol || '#0c0d10';
    const qrBg = card.qrBgCol || '#ffffff';
    const centerIcon = card.qrCenterIcon || 'kaiju';
    const effEcc = centerIcon !== 'none' ? 'H' : qrStyle === 'kaiju' && card.qrEcc === 'L' ? 'M' : card.qrEcc;
    const mat = getQrMatrix(card.qrUrl, effEcc);
    const n = mat.length;
    const pad = Math.min(card.qrPad, +(boxSize * 0.16).toFixed(2));
    const innerSize = Math.max(8, boxSize - pad * 2);
    const mod = innerSize / n;
    const qrX = +(34.5 - boxSize / 2).toFixed(2);
    const ox = qrX + pad;
    const oy = qrY + pad;

    const isFinderCell = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

    // Reserve a clean ~15% center zone when a center Kaiju/Oni/Kanji badge is enabled (safe under ECC H 30%)
    const halfSpan = centerIcon !== 'none' ? Math.max(2, Math.floor(n * 0.175)) : -1;
    const midCell = (n - 1) / 2;
    const isCenterReserved = (r, c) =>
      halfSpan > 0 && Math.abs(r - midCell) <= halfSpan && Math.abs(c - midCell) <= halfSpan;

    let modulesSvg = '';

    if (qrStyle === 'kaiju') {
      // 1. Crisp unaltered 7x7 corner finder squares so phone cameras lock on immediately
      const drawFinder = (fr, fc) => {
        const fx = +(ox + fc * mod).toFixed(3);
        const fy = +(oy + fr * mod).toFixed(3);
        const s7 = +(7 * mod).toFixed(3);
        const s5 = +(5 * mod).toFixed(3);
        const s3 = +(3 * mod).toFixed(3);
        return `<rect x="${fx}" y="${fy}" width="${s7}" height="${s7}" rx="${(mod * 0.35).toFixed(3)}" fill="${qrFg}"/>
          <rect x="${(fx + mod).toFixed(3)}" y="${(fy + mod).toFixed(3)}" width="${s5}" height="${s5}" rx="${(mod * 0.22).toFixed(3)}" fill="${qrBg}"/>
          <rect x="${(fx + mod * 2).toFixed(3)}" y="${(fy + mod * 2).toFixed(3)}" width="${s3}" height="${s3}" rx="${(mod * 0.25).toFixed(3)}" fill="${qrFg}"/>`;
      };
      modulesSvg += drawFinder(0, 0) + drawFinder(0, n - 7) + drawFinder(n - 7, 0);

      // 2. Build organic merged ink creature bodies from touching data modules
      let bodyCircles = '';
      let bodyBridges = '';
      let solidBlocks = '';
      const isDataDark = (r, c) =>
        r >= 0 && r < n && c >= 0 && c < n && mat[r][c] && !isFinderCell(r, c) && !isCenterReserved(r, c);

      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (!isDataDark(r, c)) continue;
          const cx = +(ox + (c + 0.5) * mod).toFixed(3);
          const cy = +(oy + (r + 0.5) * mod).toFixed(3);
          bodyCircles += `<circle cx="${cx}" cy="${cy}" r="${(mod * 0.52).toFixed(3)}"/>`;
          if (isDataDark(r, c + 1)) {
            bodyBridges += `M${cx},${cy} H${(cx + mod).toFixed(3)} `;
          }
          if (isDataDark(r + 1, c)) {
            bodyBridges += `M${cx},${cy} V${(cy + mod).toFixed(3)} `;
          }
          if (isDataDark(r, c + 1) && isDataDark(r + 1, c) && isDataDark(r + 1, c + 1)) {
            solidBlocks += `<rect x="${cx}" y="${cy}" width="${mod.toFixed(3)}" height="${mod.toFixed(3)}"/>`;
          }
        }
      }

      // 3. Connected-component creature detailing: white woodblock eyes, dorsal ticks & highlights
      const visited = Array.from({ length: n }, () => new Uint8Array(n));
      let whiteDetails = '';
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (!isDataDark(r, c) || visited[r][c]) continue;
          const comp = [];
          const q = [[r, c]];
          visited[r][c] = 1;
          while (q.length) {
            const [cr, cc] = q.shift();
            comp.push([cr, cc]);
            for (const [dr, dc] of dirs) {
              const nr = cr + dr,
                nc = cc + dc;
              if (isDataDark(nr, nc) && !visited[nr][nc]) {
                visited[nr][nc] = 1;
                q.push([nr, nc]);
              }
            }
          }
          if (comp.length === 1) {
            // Tiny white ink specular fleck on standalone pebble dot
            const [pr, pc] = comp[0];
            const px = ox + (pc + 0.38) * mod;
            const py = oy + (pr + 0.36) * mod;
            whiteDetails += `<circle cx="${px.toFixed(3)}" cy="${py.toFixed(3)}" r="${(mod * 0.11).toFixed(3)}" fill="${qrBg}"/>`;
          } else if (comp.length >= 3) {
            // Find an endpoint or topmost cell to act as the kaiju creature's "head"
            let head = comp[0];
            for (const cell of comp) {
              let deg = 0;
              for (const [dr, dc] of dirs) if (isDataDark(cell[0] + dr, cell[1] + dc)) deg++;
              if (deg === 1) {
                head = cell;
                break;
              }
            }
            const hx = ox + (head[1] + 0.5) * mod;
            const hy = oy + (head[0] + 0.5) * mod;
            // Crisp white eye + tiny black pupil (kept small so cell center remains >82% dark)
            whiteDetails += `<circle cx="${(hx - mod * 0.08).toFixed(3)}" cy="${(hy - mod * 0.08).toFixed(3)}" r="${(mod * 0.17).toFixed(3)}" fill="${qrBg}"/>`;
            whiteDetails += `<circle cx="${(hx - mod * 0.06).toFixed(3)}" cy="${(hy - mod * 0.08).toFixed(3)}" r="${(mod * 0.075).toFixed(3)}" fill="${qrFg}"/>`;

            // Subtle white woodblock dorsal/belly rib hatches on longer creature bodies
            if (comp.length >= 5) {
              const sw = +(mod * 0.085).toFixed(3);
              const step = Math.max(2, Math.floor(comp.length / 3));
              for (let k = step; k < comp.length; k += step) {
                const [br, bc] = comp[k];
                if (br === head[0] && bc === head[1]) continue;
                const bx = ox + (bc + 0.5) * mod;
                const by = oy + (br + 0.5) * mod;
                const horiz = isDataDark(br, bc - 1) || isDataDark(br, bc + 1);
                if (horiz) {
                  whiteDetails += `<path d="M${(bx - mod * 0.14).toFixed(3)},${(by - mod * 0.24).toFixed(3)} Q${bx.toFixed(3)},${(by - mod * 0.12).toFixed(3)} ${(bx + mod * 0.14).toFixed(3)},${(by - mod * 0.24).toFixed(3)}" fill="none" stroke="${qrBg}" stroke-width="${sw}" stroke-linecap="round"/>`;
                } else {
                  whiteDetails += `<path d="M${(bx - mod * 0.24).toFixed(3)},${(by - mod * 0.14).toFixed(3)} Q${(bx - mod * 0.12).toFixed(3)},${by.toFixed(3)} ${(bx - mod * 0.24).toFixed(3)},${(by + mod * 0.14).toFixed(3)}" fill="none" stroke="${qrBg}" stroke-width="${sw}" stroke-linecap="round"/>`;
                }
              }
            }
          }
        }
      }

      modulesSvg += `<g fill="${qrFg}">${bodyCircles}${solidBlocks}</g>`;
      if (bodyBridges) {
        modulesSvg += `<path d="${bodyBridges}" fill="none" stroke="${qrFg}" stroke-width="${(mod * 0.9).toFixed(3)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      if (whiteDetails) {
        modulesSvg += `<g>${whiteDetails}</g>`;
      }
    } else {
      const rx = qrStyle === 'rounded' ? +(mod * 0.35).toFixed(3) : 0;
      let cells = '';
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (!mat[r][c] || isCenterReserved(r, c)) continue;
          const mx = +(ox + c * mod).toFixed(3);
          const my = +(oy + r * mod).toFixed(3);
          if (qrStyle === 'dots' && !isFinderCell(r, c)) {
            cells += `<circle cx="${(mx + mod * 0.5).toFixed(3)}" cy="${(my + mod * 0.5).toFixed(3)}" r="${(mod * 0.44).toFixed(3)}"/>`;
          } else {
            cells += `<rect x="${mx}" y="${my}" width="${(mod + 0.02).toFixed(3)}" height="${(mod + 0.02).toFixed(3)}"${rx ? ` rx="${rx}"` : ''}/>`;
          }
        }
      }
      modulesSvg = `<g fill="${qrFg}">${cells}</g>`;
    }

    // Optional Center Kaiju / Oni / Kanji Emblem
    let centerBadgeSvg = '';
    if (centerIcon !== 'none' && halfSpan > 0) {
      const cx = +(ox + innerSize / 2).toFixed(2);
      const cy = +(oy + innerSize / 2).toFixed(2);
      const badgeS = +((halfSpan * 2 + 1) * mod).toFixed(2);
      const halfB = badgeS / 2;
      let iconInner = '';
      if (centerIcon === 'kaiju') {
        // Stylized Godzilla / Kaiju roaring profile silhouette with jagged dorsal plates
        const sc = badgeS / 24;
        iconInner = `<g transform="translate(${(cx - halfB).toFixed(2)},${(cy - halfB).toFixed(2)}) scale(${sc.toFixed(4)})">
          <path d="M5.2,20.5 L6.2,16.5 L4.0,15.6 L5.6,13.6 L3.6,12.2 L5.8,10.5 L4.5,8.6 L7.0,7.8 L6.8,5.6 L9.4,5.4 L11.4,4.2 L16.8,4.6 L19.6,6.8 L19.4,8.6 L15.2,9.2 L18.6,10.6 L18.0,12.4 L13.8,12.2 L15.8,15.0 L18.4,16.2 L17.6,18.0 L14.4,17.4 L15.2,20.5 Z" fill="${qrFg}"/>
          <circle cx="13.8" cy="6.6" r="0.95" fill="${qrBg}"/>
          <path d="M16.2,8.4 L17.0,9.4 L17.8,8.5 M15.6,11.4 L16.5,10.5 L17.3,11.5" fill="none" stroke="${qrBg}" stroke-width="0.65" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M8.5,12.6 Q10.8,13.0 12.2,12.2 M8.2,15.0 Q10.6,15.5 12.0,14.6 M7.9,17.4 Q10.4,17.9 11.8,17.0" fill="none" stroke="${qrBg}" stroke-width="0.6" stroke-linecap="round"/>
        </g>`;
      } else if (centerIcon === 'oni') {
        const sc = badgeS / 24;
        iconInner = `<g transform="translate(${(cx - halfB).toFixed(2)},${(cy - halfB).toFixed(2)}) scale(${sc.toFixed(4)})">
          <path d="M7.2,8.2 L5.0,3.2 L9.5,6.2 Q12,5.4 14.5,6.2 L19.0,3.2 L16.8,8.2 C19.5,10.2 19.6,14.8 17.6,17.6 C15.8,20.1 8.2,20.1 6.4,17.6 C4.4,14.8 4.5,10.2 7.2,8.2 Z" fill="${qrFg}"/>
          <path d="M7.6,11.6 L10.6,12.6 L7.8,13.6 Z M16.4,11.6 L13.4,12.6 L16.2,13.6 Z" fill="${qrBg}"/>
          <path d="M8.4,16.4 Q12,18.2 15.6,16.4" fill="none" stroke="${qrBg}" stroke-width="1.1" stroke-linecap="round"/>
          <path d="M9.6,16.7 L10.3,15.1 L11.0,16.9 M13.0,16.9 L13.7,15.1 L14.4,16.7" fill="${qrBg}"/>
        </g>`;
      } else if (centerIcon === 'kanji') {
        const s = plate26;
        const kf = findFont((s && s.kanjiFont) || 'Yuji Boku', KANJI_FONTS);
        const kTxt = escXml((s && s.kanjiText) || '首');
        iconInner = `<text x="${cx}" y="${(cy + 0.15).toFixed(2)}" font-family="'${kf.family}', serif" font-weight="${kf.weight}" font-size="${(badgeS * 0.62).toFixed(2)}" fill="${qrFg}" text-anchor="middle" dominant-baseline="central">${kTxt}</text>`;
      }
      centerBadgeSvg = `<g id="${idPrefix}qr-center-badge">
        <rect x="${(cx - halfB).toFixed(2)}" y="${(cy - halfB).toFixed(2)}" width="${badgeS}" height="${badgeS}" rx="${(mod * 0.7).toFixed(2)}" fill="${qrBg}" stroke="${qrFg}" stroke-width="${(mod * 0.28).toFixed(3)}"/>
        ${iconInner}
      </g>`;
    }

    const boxRect = card.qrWhiteBox
      ? `<rect x="${qrX}" y="${qrY}" width="${boxSize}" height="${boxSize}" rx="0.8" fill="${qrBg}" stroke="${cols.gold}" stroke-width="0.45"/>`
      : `<rect x="${qrX}" y="${qrY}" width="${boxSize}" height="${boxSize}" rx="0.8" fill="${qrBg}"/>`;

    const capY = +(qrY + boxSize + 3.6).toFixed(2);
    qrSvg = `<g id="${idPrefix}qr-code">
      ${boxRect}
      ${modulesSvg}
      ${centerBadgeSvg}
      ${
        card.qrCaption
          ? (() => {
              const qFit = fitSvgTextToWidth(card.qrCaption, 2.05, 47.5, 0.18, 1.3, 'Montserrat', 600);
              return `<text x="34.5" y="${capY}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="600" font-size="${qFit.fontSize}" fill="${cols.textCol}" text-anchor="middle" letter-spacing="${qFit.tracking}"${qFit.textLengthAttr}>${escXml(card.qrCaption)}</text>`;
            })()
          : ''
      }
    </g>`;
  }

  // Optional Vermilion Artist Rakkan Stamp (bottom-right)
  let rakkanDef = '';
  let rakkanSvg = '';
  if (card.showRakkan) {
    const customRak = getCardRakkanCustomUrl();
    if (customRak) {
      rakkanSvg = `<g id="${idPrefix}rakkan-stamp" transform="translate(56.2,79.8)">
        <image href="${customRak}" x="-3.8" y="-3.8" width="7.6" height="7.6" preserveAspectRatio="xMidYMid meet"/>
      </g>`;
    } else {
      const s = plate26;
      const kf = findFont((s && s.kanjiFont) || 'Yuji Boku', KANJI_FONTS);
      const rTxt = escXml((card.rakkanText || '首').trim() || '首');
      const rSize = rTxt.length > 1 ? 3.2 : 4.4;
      rakkanDef = `<filter id="${idPrefix}rakkanF" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="3" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="0.32" xChannelSelector="R" yChannelSelector="G"/>
      </filter>`;
      rakkanSvg = `<g id="${idPrefix}rakkan-stamp" transform="translate(56.2,79.8)" filter="url(#${idPrefix}rakkanF)">
        <rect x="-3.4" y="-3.4" width="6.8" height="6.8" rx="0.5" fill="#A9261D" stroke="#7A1811" stroke-width="0.25"/>
        <rect x="-2.8" y="-2.8" width="5.6" height="5.6" rx="0.25" fill="none" stroke="#FAF3E3" stroke-width="0.24" stroke-dasharray="3.4,0.4,2.8,0.3"/>
        <text x="0" y="0.2" font-family="'${kf.family}', serif" font-weight="${kf.weight}" font-size="${rSize}" fill="#FAF3E3" text-anchor="middle" dominant-baseline="central">${rTxt}</text>
      </g>`;
    }
  }

  // Optional Print-Shop Quality Inspection Stamp (検 · Okuzuke, bottom-left)
  let kenSvg = '';
  if (card.showKenStamp) {
    const s = plate26;
    const kf = findFont((s && s.kanjiFont) || 'Yuji Boku', KANJI_FONTS);
    kenSvg = `<g id="${idPrefix}ken-stamp" transform="translate(12.8,79.8)" opacity="0.88">
      <circle cx="0" cy="0" r="2.75" fill="none" stroke="${cols.gold}" stroke-width="0.3"/>
      <circle cx="0" cy="0" r="2.25" fill="none" stroke="${cols.gold}" stroke-width="0.14" stroke-dasharray="1.8,0.4"/>
      <text x="0" y="0.18" font-family="'${kf.family}', serif" font-weight="${kf.weight}" font-size="2.9" fill="${cols.gold}" text-anchor="middle" dominant-baseline="central">検</text>
    </g>`;
  }

  const footerMaxW = card.showRakkan || card.showKenStamp ? 34.5 : 47.0;
  const footerSvg = card.footerText
    ? (() => {
        const fFit = fitSvgTextToWidth(card.footerText, 1.65, footerMaxW, 0.32, 1.15, 'Montserrat', 700);
        return `<text id="${idPrefix}footer-line" x="34.5" y="84.4" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="700" font-size="${fFit.fontSize}" fill="${cols.gold}" opacity="0.85" text-anchor="middle" letter-spacing="${fFit.tracking}"${fFit.textLengthAttr}>${escXml(card.footerText)}</text>`;
      })()
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${base.vb}" width="${widthAttr}" height="${heightAttr}">
    <defs>${base.defs}${rakkanDef}</defs>
    ${base.layers}
    ${buildCardHeaderSVG(cols, CARD_HEADER_CENTER_Y, true, plate26)}
    ${credSvg}
    ${divider}
    ${loreSvg}
    ${qrSvg}
    ${barcodeSvg}
    ${editionBoxSvg}
    ${kenSvg}
    ${rakkanSvg}
    ${footerSvg}
    ${
      includeCutContour
        ? (() => {
            const cr = Math.max(0, Math.min(6, Number(card.cornerRadius ?? 2.5)));
            return `<g id="CutContour"><rect x="3" y="3" width="63" height="88"${cr > 0 ? ` rx="${cr}" ry="${cr}"` : ''} fill="none" stroke="#EC008C" stroke-width="0.2"/></g>`;
          })()
        : ''
    }
    ${includeBleed && includeCropMarks ? buildCardCropMarksSVG() : ''}
    ${includeGuides ? buildCardGuidesSVG(false) : ''}
  </svg>`;
}

// folded sofubi bag header card (100x80mm flat -> 100x40mm folded) & 30x110mm ofuda strip
// fun lore: vintage bullmark header cards were stapled right through the top bag lip
function buildRectCropMarksSVG(x, y, w, h, foldY) {
  const m = 2.6;
  const g = 0.6;
  let lines = `
    <line x1="${x - m}" y1="${y}" x2="${x - g}" y2="${y}"/><line x1="${x}" y1="${y - m}" x2="${x}" y2="${y - g}"/>
    <line x1="${x + w + g}" y1="${y}" x2="${x + w + m}" y2="${y}"/><line x1="${x + w}" y1="${y - m}" x2="${x + w}" y2="${y - g}"/>
    <line x1="${x - m}" y1="${y + h}" x2="${x - g}" y2="${y + h}"/><line x1="${x}" y1="${y + h + g}" x2="${x}" y2="${y + h + m}"/>
    <line x1="${x + w + g}" y1="${y + h}" x2="${x + w + m}" y2="${y + h}"/><line x1="${x + w}" y1="${y + h + g}" x2="${x + w}" y2="${y + h + m}"/>`;
  if (typeof foldY === 'number') {
    lines += `
    <line x1="${x - m}" y1="${foldY}" x2="${x - g}" y2="${foldY}" stroke-dasharray="0.8,0.5"/>
    <line x1="${x + w + g}" y1="${foldY}" x2="${x + w + m}" y2="${foldY}" stroke-dasharray="0.8,0.5"/>`;
  }
  return `<g id="press-crop-marks" pointer-events="none" stroke-linecap="butt">
    <g stroke="#ffffff" stroke-width="0.34" opacity="0.8">${lines}</g>
    <g stroke="#000000" stroke-width="0.14">${lines}</g>
  </g>`;
}

function buildHeaderHolePathD(holeType, cx, cy, diameter=6) {
  if (holeType === 'round') {
    const r = diameter/2;
    return `M ${(cx - r).toFixed(2)},${cy.toFixed(2)} A ${r},${r} 0 1,0 ${(cx + r).toFixed(2)},${cy.toFixed(2)} A ${r},${r} 0 1,0 ${(cx - r).toFixed(2)},${cy.toFixed(2)} Z`;
  }
  if (holeType === 'euro') {
    const hw = 9.0,
      rh = 1.9,
      nw = 3.2,
      nh = 2.0;
    const yTop = cy - rh,
      yBot = cy + rh;
    return [
      `M ${(cx - hw + rh).toFixed(2)},${yTop.toFixed(2)}`,
      `L ${(cx - nw).toFixed(2)},${yTop.toFixed(2)}`,
      `A ${nw},${nh} 0 0,1 ${(cx + nw).toFixed(2)},${yTop.toFixed(2)}`,
      `L ${(cx + hw - rh).toFixed(2)},${yTop.toFixed(2)}`,
      `A ${rh},${rh} 0 0,1 ${(cx + hw - rh).toFixed(2)},${yBot.toFixed(2)}`,
      `L ${(cx - hw + rh).toFixed(2)},${yBot.toFixed(2)}`,
      `A ${rh},${rh} 0 0,1 ${(cx - hw + rh).toFixed(2)},${yTop.toFixed(2)} Z`,
    ].join(' ');
  }
  return '';
}

// Die-cut folded half silhouette (y=0 is fold edge, y=halfH is bottom staple edge)
function buildHeaderHalfSilhouetteD(shape, W, halfH) {
  if (shape === 'arched') {
    const sh = Math.min(18, W * 0.17);
    const drop = Math.min(6.5, halfH * 0.16);
    const r = 3.0;
    return `M ${sh.toFixed(2)},0 L ${(W - sh).toFixed(2)},0 Q ${W.toFixed(2)},0 ${W.toFixed(2)},${drop.toFixed(2)} L ${W.toFixed(2)},${(halfH - r).toFixed(2)} Q ${W.toFixed(2)},${halfH.toFixed(2)} ${(W - r).toFixed(2)},${halfH.toFixed(2)} L ${r.toFixed(2)},${halfH.toFixed(2)} Q 0,${halfH.toFixed(2)} 0,${(halfH - r).toFixed(2)} L 0,${drop.toFixed(2)} Q 0,0 ${sh.toFixed(2)},0 Z`;
  }
  if (shape === 'scalloped') {
    const segs = 6;
    const sw = W / segs;
    const baseY = halfH - 2.6;
    let bot = `L ${W.toFixed(2)},${baseY.toFixed(2)}`;
    for (let i = segs - 1; i >= 0; i--) {
      const x1 = i * sw;
      const xm = x1 + sw / 2;
      bot += ` Q ${xm.toFixed(2)},${(halfH + 1.4).toFixed(2)} ${x1.toFixed(2)},${baseY.toFixed(2)}`;
    }
    return `M 0,0 L ${W.toFixed(2)},0 ${bot} Z`;
  }
  if (shape === 'notched') {
    const n = 4.6;
    return `M ${n},0 L ${(W - n).toFixed(2)},0 A ${n},${n} 0 0,0 ${W.toFixed(2)},${n} L ${W.toFixed(2)},${(halfH - n).toFixed(2)} A ${n},${n} 0 0,0 ${(W - n).toFixed(2)},${halfH.toFixed(2)} L ${n},${halfH.toFixed(2)} A ${n},${n} 0 0,0 0,${(halfH - n).toFixed(2)} L 0,${n} A ${n},${n} 0 0,0 ${n},0 Z`;
  }
  if (shape === 'kaiju-crest') {
    const s1 = Math.min(14, W * 0.14);
    const stepY = Math.min(6, halfH * 0.15);
    const ch = 4.0;
    return `M ${s1.toFixed(2)},0 L ${(W - s1).toFixed(2)},0 L ${(W - s1 * 0.45).toFixed(2)},${stepY.toFixed(2)} L ${W.toFixed(2)},${stepY.toFixed(2)} L ${W.toFixed(2)},${(halfH - ch).toFixed(2)} L ${(W - ch).toFixed(2)},${halfH.toFixed(2)} L ${ch.toFixed(2)},${halfH.toFixed(2)} L 0,${(halfH - ch).toFixed(2)} L 0,${stepY.toFixed(2)} L ${(s1 * 0.45).toFixed(2)},${stepY.toFixed(2)} Z`;
  }
  if (shape === 'ema-gable') {
    const rx = Math.min(26, W * 0.24);
    const py = Math.min(6.2, halfH * 0.16);
    const ch = 2.6;
    return `M ${rx.toFixed(2)},0 L ${(W - rx).toFixed(2)},0 L ${W.toFixed(2)},${py.toFixed(2)} L ${W.toFixed(2)},${(halfH - ch).toFixed(2)} L ${(W - ch).toFixed(2)},${halfH.toFixed(2)} L ${ch.toFixed(2)},${halfH.toFixed(2)} L 0,${(halfH - ch).toFixed(2)} L 0,${py.toFixed(2)} Z`;
  }
  if (shape === 'torii-wing') {
    const wx = Math.min(12, W * 0.12);
    const wy = Math.min(5.2, halfH * 0.13);
    const fl = 3.2;
    const r = 2.4;
    return `M ${wx.toFixed(2)},0 L ${(W - wx).toFixed(2)},0 Q ${(W - wx * 0.25).toFixed(2)},${(wy * 0.55).toFixed(2)} ${W.toFixed(2)},${wy.toFixed(2)} L ${(W - fl).toFixed(2)},${(wy + 3.2).toFixed(2)} L ${(W - fl).toFixed(2)},${(halfH - r).toFixed(2)} Q ${(W - fl).toFixed(2)},${halfH.toFixed(2)} ${(W - fl - r).toFixed(2)},${halfH.toFixed(2)} L ${(fl + r).toFixed(2)},${halfH.toFixed(2)} Q ${fl.toFixed(2)},${halfH.toFixed(2)} ${fl.toFixed(2)},${(halfH - r).toFixed(2)} L ${fl.toFixed(2)},${(wy + 3.2).toFixed(2)} L 0,${wy.toFixed(2)} Q ${(wx * 0.25).toFixed(2)},${(wy * 0.55).toFixed(2)} ${wx.toFixed(2)},0 Z`;
  }
  if (shape === 'kumo-crest') {
    const baseY = halfH - 3.6;
    const dipY = halfH - 2.2;
    return `M 0,0 L ${W.toFixed(2)},0 L ${W.toFixed(2)},${baseY.toFixed(2)} Q ${(W * 0.86).toFixed(2)},${(halfH + 0.6).toFixed(2)} ${(W * 0.72).toFixed(2)},${dipY.toFixed(2)} Q ${(W * 0.5).toFixed(2)},${(halfH + 1.8).toFixed(2)} ${(W * 0.28).toFixed(2)},${dipY.toFixed(2)} Q ${(W * 0.14).toFixed(2)},${(halfH + 0.6).toFixed(2)} 0,${baseY.toFixed(2)} Z`;
  }
  if (shape === 'pill-soft') {
    const rt = Math.min(4.5, halfH * 0.12);
    const rb = Math.min(8.5, halfH * 0.22);
    return `M ${rt.toFixed(2)},0 L ${(W - rt).toFixed(2)},0 Q ${W.toFixed(2)},0 ${W.toFixed(2)},${rt.toFixed(2)} L ${W.toFixed(2)},${(halfH - rb).toFixed(2)} Q ${W.toFixed(2)},${halfH.toFixed(2)} ${(W - rb).toFixed(2)},${halfH.toFixed(2)} L ${rb.toFixed(2)},${halfH.toFixed(2)} Q 0,${halfH.toFixed(2)} 0,${(halfH - rb).toFixed(2)} L 0,${rt.toFixed(2)} Q 0,0 ${rt.toFixed(2)},0 Z`;
  }
  return `M 0,0 H ${W} V ${halfH} H 0 Z`;
}

// Mirrored flat-sheet die-cut silhouette across the center fold line (y = H/2)
function buildHeaderFlatSilhouetteD(shape, W, H) {
  const halfH = H / 2;
  if (shape === 'arched') {
    const sh = Math.min(18, W * 0.17);
    const drop = Math.min(6.5, halfH * 0.16);
    const r = 3.0;
    return [
      `M ${r},0 L ${(W - r).toFixed(2)},0 Q ${W},0 ${W},${r}`,
      `L ${W},${(halfH - drop).toFixed(2)} Q ${W},${halfH} ${(W - sh).toFixed(2)},${halfH}`,
      `Q ${W},${halfH} ${W},${(halfH + drop).toFixed(2)}`,
      `L ${W},${(H - r).toFixed(2)} Q ${W},${H} ${(W - r).toFixed(2)},${H}`,
      `L ${r},${H} Q 0,${H} 0,${(H - r).toFixed(2)}`,
      `L 0,${(halfH + drop).toFixed(2)} Q 0,${halfH} ${sh.toFixed(2)},${halfH}`,
      `Q 0,${halfH} 0,${(halfH - drop).toFixed(2)}`,
      `L 0,${r} Q 0,0 ${r},0 Z`,
    ].join(' ');
  }
  if (shape === 'scalloped') {
    const segs = 6;
    const sw = W / segs;
    let topEdge = `M 0,2.6`;
    for (let i = 0; i < segs; i++) {
      const x2 = (i + 1) * sw;
      const xm = i * sw + sw / 2;
      topEdge += ` Q ${xm.toFixed(2)},-1.4 ${x2.toFixed(2)},2.6`;
    }
    let botEdge = `L ${W.toFixed(2)},${(H - 2.6).toFixed(2)}`;
    for (let i = segs - 1; i >= 0; i--) {
      const x1 = i * sw;
      const xm = x1 + sw / 2;
      botEdge += ` Q ${xm.toFixed(2)},${(H + 1.4).toFixed(2)} ${x1.toFixed(2)},${(H - 2.6).toFixed(2)}`;
    }
    return `${topEdge} ${botEdge} Z`;
  }
  if (shape === 'notched') {
    const n = 4.6;
    return [
      `M ${n},0 L ${(W - n).toFixed(2)},0 A ${n},${n} 0 0,0 ${W},${n}`,
      `L ${W},${(halfH - n).toFixed(2)} A ${n},${n} 0 0,0 ${(W - n).toFixed(2)},${halfH}`,
      `A ${n},${n} 0 0,0 ${W},${(halfH + n).toFixed(2)}`,
      `L ${W},${(H - n).toFixed(2)} A ${n},${n} 0 0,0 ${(W - n).toFixed(2)},${H}`,
      `L ${n},${H} A ${n},${n} 0 0,0 0,${(H - n).toFixed(2)}`,
      `L 0,${(halfH + n).toFixed(2)} A ${n},${n} 0 0,0 ${n},${halfH}`,
      `A ${n},${n} 0 0,0 0,${(halfH - n).toFixed(2)}`,
      `L 0,${n} A ${n},${n} 0 0,0 ${n},0 Z`,
    ].join(' ');
  }
  if (shape === 'kaiju-crest') {
    const s1 = Math.min(14, W * 0.14);
    const stepY = Math.min(6, halfH * 0.15);
    const ch = 4.0;
    return [
      `M ${ch.toFixed(2)},0 L ${(W - ch).toFixed(2)},0 L ${W.toFixed(2)},${ch.toFixed(2)}`,
      `L ${W.toFixed(2)},${(halfH - stepY).toFixed(2)} L ${(W - s1 * 0.45).toFixed(2)},${(halfH - stepY).toFixed(2)}`,
      `L ${(W - s1).toFixed(2)},${halfH.toFixed(2)} L ${(W - s1 * 0.45).toFixed(2)},${(halfH + stepY).toFixed(2)}`,
      `L ${W.toFixed(2)},${(halfH + stepY).toFixed(2)} L ${W.toFixed(2)},${(H - ch).toFixed(2)}`,
      `L ${(W - ch).toFixed(2)},${H.toFixed(2)} L ${ch.toFixed(2)},${H.toFixed(2)} L 0,${(H - ch).toFixed(2)}`,
      `L 0,${(halfH + stepY).toFixed(2)} L ${(s1 * 0.45).toFixed(2)},${(halfH + stepY).toFixed(2)}`,
      `L ${s1.toFixed(2)},${halfH.toFixed(2)} L ${(s1 * 0.45).toFixed(2)},${(halfH - stepY).toFixed(2)}`,
      `L 0,${(halfH - stepY).toFixed(2)} L 0,${ch.toFixed(2)} Z`,
    ].join(' ');
  }
  if (shape === 'ema-gable') {
    const rx = Math.min(26, W * 0.24);
    const py = Math.min(6.2, halfH * 0.16);
    const ch = 2.6;
    return [
      `M ${ch.toFixed(2)},0 L ${(W - ch).toFixed(2)},0 L ${W.toFixed(2)},${ch.toFixed(2)}`,
      `L ${W.toFixed(2)},${(halfH - py).toFixed(2)} L ${(W - rx).toFixed(2)},${halfH.toFixed(2)}`,
      `L ${W.toFixed(2)},${(halfH + py).toFixed(2)} L ${W.toFixed(2)},${(H - ch).toFixed(2)}`,
      `L ${(W - ch).toFixed(2)},${H.toFixed(2)} L ${ch.toFixed(2)},${H.toFixed(2)} L 0,${(H - ch).toFixed(2)}`,
      `L 0,${(halfH + py).toFixed(2)} L ${rx.toFixed(2)},${halfH.toFixed(2)}`,
      `L 0,${(halfH - py).toFixed(2)} L 0,${ch.toFixed(2)} Z`,
    ].join(' ');
  }
  if (shape === 'torii-wing') {
    const wx = Math.min(12, W * 0.12);
    const wy = Math.min(5.2, halfH * 0.13);
    const fl = 3.2;
    const r = 2.4;
    return [
      `M ${(fl + r).toFixed(2)},0 L ${(W - fl - r).toFixed(2)},0 Q ${(W - fl).toFixed(2)},0 ${(W - fl).toFixed(2)},${r.toFixed(2)}`,
      `L ${(W - fl).toFixed(2)},${(halfH - wy - 3.2).toFixed(2)} L ${W.toFixed(2)},${(halfH - wy).toFixed(2)}`,
      `Q ${(W - wx * 0.25).toFixed(2)},${(halfH - wy * 0.55).toFixed(2)} ${(W - wx).toFixed(2)},${halfH.toFixed(2)}`,
      `Q ${(W - wx * 0.25).toFixed(2)},${(halfH + wy * 0.55).toFixed(2)} ${W.toFixed(2)},${(halfH + wy).toFixed(2)}`,
      `L ${(W - fl).toFixed(2)},${(halfH + wy + 3.2).toFixed(2)} L ${(W - fl).toFixed(2)},${(H - r).toFixed(2)}`,
      `Q ${(W - fl).toFixed(2)},${H.toFixed(2)} ${(W - fl - r).toFixed(2)},${H.toFixed(2)} L ${(fl + r).toFixed(2)},${H.toFixed(2)}`,
      `Q ${fl.toFixed(2)},${H.toFixed(2)} ${fl.toFixed(2)},${(H - r).toFixed(2)} L ${fl.toFixed(2)},${(halfH + wy + 3.2).toFixed(2)}`,
      `L 0,${(halfH + wy).toFixed(2)} Q ${(wx * 0.25).toFixed(2)},${(halfH + wy * 0.55).toFixed(2)} ${wx.toFixed(2)},${halfH.toFixed(2)}`,
      `Q ${(wx * 0.25).toFixed(2)},${(halfH - wy * 0.55).toFixed(2)} 0,${(halfH - wy).toFixed(2)}`,
      `L ${fl.toFixed(2)},${(halfH - wy - 3.2).toFixed(2)} L ${fl.toFixed(2)},${r.toFixed(2)} Q ${fl.toFixed(2)},0 ${(fl + r).toFixed(2)},0 Z`,
    ].join(' ');
  }
  if (shape === 'kumo-crest') {
    const topBase = 3.6;
    const topDip = 2.2;
    const botBase = H - 3.6;
    const botDip = H - 2.2;
    return [
      `M 0,${topBase.toFixed(2)} Q ${(W * 0.14).toFixed(2)},-0.6 ${(W * 0.28).toFixed(2)},${topDip.toFixed(2)}`,
      `Q ${(W * 0.5).toFixed(2)},-1.8 ${(W * 0.72).toFixed(2)},${topDip.toFixed(2)}`,
      `Q ${(W * 0.86).toFixed(2)},-0.6 ${W.toFixed(2)},${topBase.toFixed(2)}`,
      `L ${W.toFixed(2)},${botBase.toFixed(2)}`,
      `Q ${(W * 0.86).toFixed(2)},${(H + 0.6).toFixed(2)} ${(W * 0.72).toFixed(2)},${botDip.toFixed(2)}`,
      `Q ${(W * 0.5).toFixed(2)},${(H + 1.8).toFixed(2)} ${(W * 0.28).toFixed(2)},${botDip.toFixed(2)}`,
      `Q ${(W * 0.14).toFixed(2)},${(H + 0.6).toFixed(2)} 0,${botBase.toFixed(2)} Z`,
    ].join(' ');
  }
  if (shape === 'pill-soft') {
    const rt = Math.min(4.5, halfH * 0.12);
    const rb = Math.min(8.5, halfH * 0.22);
    return [
      `M ${rb.toFixed(2)},0 L ${(W - rb).toFixed(2)},0 Q ${W.toFixed(2)},0 ${W.toFixed(2)},${rb.toFixed(2)}`,
      `L ${W.toFixed(2)},${(halfH - rt).toFixed(2)} Q ${W.toFixed(2)},${halfH.toFixed(2)} ${(W - rt).toFixed(2)},${halfH.toFixed(2)}`,
      `Q ${W.toFixed(2)},${halfH.toFixed(2)} ${W.toFixed(2)},${(halfH + rt).toFixed(2)}`,
      `L ${W.toFixed(2)},${(H - rb).toFixed(2)} Q ${W.toFixed(2)},${H.toFixed(2)} ${(W - rb).toFixed(2)},${H.toFixed(2)}`,
      `L ${rb.toFixed(2)},${H.toFixed(2)} Q 0,${H.toFixed(2)} 0,${(H - rb).toFixed(2)}`,
      `L 0,${(halfH + rt).toFixed(2)} Q 0,${halfH.toFixed(2)} ${rt.toFixed(2)},${halfH.toFixed(2)}`,
      `Q 0,${halfH.toFixed(2)} 0,${(halfH - rt).toFixed(2)}`,
      `L 0,${rb.toFixed(2)} Q 0,0 ${rb.toFixed(2)},0 Z`,
    ].join(' ');
  }
  return `M 0,0 H ${W} V ${H} H 0 Z`;
}


// Geometrically inset contour following each die-cut silhouette cleanly (v42.67)
function buildHeaderInsetSilhouetteD(shape, W, halfH, inset = 2.2) {
  const i = Math.max(0.8, Math.min(inset, Math.min(W, halfH) * 0.22));
  const f = (n) => +n.toFixed(2);
  if (shape === 'arched') {
    const sh = Math.min(18, W * 0.17) + i * 0.42;
    const drop = Math.min(6.5, halfH * 0.16) + i * 0.55;
    const r = Math.max(0.8, 3.0 - i * 0.62);
    return `M ${f(sh)},${f(i)} L ${f(W - sh)},${f(i)} Q ${f(W - i)},${f(i)} ${f(W - i)},${f(drop)} L ${f(W - i)},${f(halfH - i - r)} Q ${f(W - i)},${f(halfH - i)} ${f(W - i - r)},${f(halfH - i)} L ${f(i + r)},${f(halfH - i)} Q ${f(i)},${f(halfH - i)} ${f(i)},${f(halfH - i - r)} L ${f(i)},${f(drop)} Q ${f(i)},${f(i)} ${f(sh)},${f(i)} Z`;
  }
  if (shape === 'scalloped') {
    const segs = 6;
    const innerW = Math.max(10, W - 2 * i);
    const sw = innerW / segs;
    const baseY = halfH - 2.6 - i;
    const peakY = halfH + 1.4 - i;
    let bot = `L ${f(W - i)},${f(baseY)}`;
    for (let k = segs - 1; k >= 0; k--) {
      const x1 = i + k * sw;
      const xm = x1 + sw / 2;
      bot += ` Q ${f(xm)},${f(peakY)} ${f(x1)},${f(baseY)}`;
    }
    return `M ${f(i)},${f(i)} L ${f(W - i)},${f(i)} ${bot} Z`;
  }
  if (shape === 'notched') {
    const n = 4.6;
    const nr = n + i;
    const dx = Math.sqrt(Math.max(1, nr * nr - i * i));
    const maxDx = Math.min(dx, W * 0.28, halfH * 0.36);
    return `M ${f(maxDx)},${f(i)} L ${f(W - maxDx)},${f(i)} A ${f(nr)},${f(nr)} 0 0,0 ${f(W - i)},${f(maxDx)} L ${f(W - i)},${f(halfH - maxDx)} A ${f(nr)},${f(nr)} 0 0,0 ${f(W - maxDx)},${f(halfH - i)} L ${f(maxDx)},${f(halfH - i)} A ${f(nr)},${f(nr)} 0 0,0 ${f(i)},${f(halfH - maxDx)} L ${f(i)},${f(maxDx)} A ${f(nr)},${f(nr)} 0 0,0 ${f(maxDx)},${f(i)} Z`;
  }
  if (shape === 'kaiju-crest') {
    const s1 = Math.min(14, W * 0.14);
    const stepY = Math.min(6, halfH * 0.15);
    const ch = 4.0;
    const topX1 = s1 + i * 0.58;
    const topX2 = W - s1 - i * 0.58;
    const shX1 = s1 * 0.45 + i * 0.58;
    const shX2 = W - s1 * 0.45 - i * 0.58;
    const sy = stepY + i * 0.9;
    const bc = Math.max(1.2, ch - i * 0.35);
    return `M ${f(topX1)},${f(i)} L ${f(topX2)},${f(i)} L ${f(shX2)},${f(sy)} L ${f(W - i)},${f(sy)} L ${f(W - i)},${f(halfH - i - bc)} L ${f(W - i - bc)},${f(halfH - i)} L ${f(i + bc)},${f(halfH - i)} L ${f(i)},${f(halfH - i - bc)} L ${f(i)},${f(sy)} L ${f(shX1)},${f(sy)} Z`;
  }
  if (shape === 'ema-gable') {
    const rx = Math.min(26, W * 0.24) + i * 0.45;
    const py = Math.min(6.2, halfH * 0.16) + i * 0.82;
    const bc = Math.max(1.0, 2.6 - i * 0.35);
    return `M ${f(rx)},${f(i)} L ${f(W - rx)},${f(i)} L ${f(W - i)},${f(py)} L ${f(W - i)},${f(halfH - i - bc)} L ${f(W - i - bc)},${f(halfH - i)} L ${f(i + bc)},${f(halfH - i)} L ${f(i)},${f(halfH - i - bc)} L ${f(i)},${f(py)} Z`;
  }
  if (shape === 'torii-wing') {
    const wx = Math.min(12, W * 0.12) + i * 0.5;
    const wy = Math.min(5.2, halfH * 0.13) + i * 0.72;
    const fl = 3.2 + i;
    const r = Math.max(0.8, 2.4 - i * 0.45);
    return `M ${f(wx)},${f(i)} L ${f(W - wx)},${f(i)} Q ${f(W - wx * 0.3)},${f(wy * 0.6)} ${f(W - i * 0.9)},${f(wy)} L ${f(W - fl)},${f(wy + 3.0)} L ${f(W - fl)},${f(halfH - i - r)} Q ${f(W - fl)},${f(halfH - i)} ${f(W - fl - r)},${f(halfH - i)} L ${f(fl + r)},${f(halfH - i)} Q ${f(fl)},${f(halfH - i)} ${f(fl)},${f(halfH - i - r)} L ${f(fl)},${f(wy + 3.0)} L ${f(i * 0.9)},${f(wy)} Q ${f(wx * 0.3)},${f(wy * 0.6)} ${f(wx)},${f(i)} Z`;
  }
  if (shape === 'kumo-crest') {
    const baseY = halfH - 3.6 - i;
    const dipY = halfH - 2.2 - i;
    return `M ${f(i)},${f(i)} L ${f(W - i)},${f(i)} L ${f(W - i)},${f(baseY)} Q ${f(i + (W - 2 * i) * 0.86)},${f(halfH + 0.6 - i)} ${f(i + (W - 2 * i) * 0.72)},${f(dipY)} Q ${f(W * 0.5)},${f(halfH + 1.8 - i)} ${f(i + (W - 2 * i) * 0.28)},${f(dipY)} Q ${f(i + (W - 2 * i) * 0.14)},${f(halfH + 0.6 - i)} ${f(i)},${f(baseY)} Z`;
  }
  if (shape === 'pill-soft') {
    const rt = Math.max(1.0, Math.min(4.5, halfH * 0.12) - i * 0.65);
    const rb = Math.max(1.5, Math.min(8.5, halfH * 0.22) - i * 0.8);
    return `M ${f(i + rt)},${f(i)} L ${f(W - i - rt)},${f(i)} Q ${f(W - i)},${f(i)} ${f(W - i)},${f(i + rt)} L ${f(W - i)},${f(halfH - i - rb)} Q ${f(W - i)},${f(halfH - i)} ${f(W - i - rb)},${f(halfH - i)} L ${f(i + rb)},${f(halfH - i)} Q ${f(i)},${f(halfH - i)} ${f(i)},${f(halfH - i - rb)} L ${f(i)},${f(i + rt)} Q ${f(i)},${f(i)} ${f(i + rt)},${f(i)} Z`;
  }
  return `M ${f(i)},${f(i)} H ${f(W - i)} V ${f(halfH - i)} H ${f(i)} Z`;
}

function buildHeaderFrameSVG(idPrefix, shape, W, halfH, cols, frameStyle, risoOn, patternKey, defaultStyle = 'double') {
  const style = !frameStyle || frameStyle === 'auto' ? defaultStyle : frameStyle;
  if (style === 'none') return '';
  const outerD = buildHeaderInsetSilhouetteD(shape, W, halfH, 2.2);
  const innerD = buildHeaderInsetSilhouetteD(shape, W, halfH, 3.5);
  const risoEcho = risoOn
    ? `<path d="${outerD}" transform="translate(0.45,0.38)" fill="none" stroke="#00A6A6" stroke-width="0.45" opacity="0.44"/>`
    : '';
  if (style === 'single') {
    return `<g id="${idPrefix}hcFrame" data-hc-frame="single">${risoEcho}<path d="${outerD}" fill="none" stroke="${cols.gold}" stroke-width="0.62"/></g>`;
  }
  if (style === 'wagara') {
    const patKey = patternKey && patternKey !== 'none' ? patternKey : 'seigaiha';
    const patId = `${idPrefix}hcWagaraPat`;
    const clipId = `${idPrefix}hcWagaraClip`;
    const patDef =
      typeof buildCutlerPatternDef === 'function'
        ? buildCutlerPatternDef(patId, patKey, cols.gold, cols.accent, 4.2, 0.28)
        : '';
    const bandH = 3.0;
    const botY = +(halfH - (shape === 'scalloped' || shape === 'kumo-crest' ? 6.0 : 2.3) - bandH).toFixed(2);
    return `<g id="${idPrefix}hcFrame" data-hc-frame="wagara">
      <defs>${patDef}<clipPath id="${clipId}"><path d="${outerD}"/></clipPath></defs>
      ${risoEcho}
      <g clip-path="url(#${clipId})">
        <rect x="0" y="2.2" width="${W}" height="${bandH}" fill="${cols.accent}" fill-opacity="0.14"/>
        ${patDef ? `<rect x="0" y="2.2" width="${W}" height="${bandH}" fill="url(#${patId})" opacity="0.58"/>` : ''}
        <line x1="0" y1="${(2.2 + bandH).toFixed(2)}" x2="${W}" y2="${(2.2 + bandH).toFixed(2)}" stroke="${cols.gold}" stroke-width="0.32"/>
        <rect x="0" y="${botY}" width="${W}" height="${bandH}" fill="${cols.accent}" fill-opacity="0.14"/>
        ${patDef ? `<rect x="0" y="${botY}" width="${W}" height="${bandH}" fill="url(#${patId})" opacity="0.58"/>` : ''}
        <line x1="0" y1="${botY}" x2="${W}" y2="${botY}" stroke="${cols.gold}" stroke-width="0.32"/>
      </g>
      <path d="${outerD}" fill="none" stroke="${cols.gold}" stroke-width="0.65"/>
      <path d="${innerD}" fill="none" stroke="${cols.accent}" stroke-width="0.3"/>
    </g>`;
  }
  if (style === 'corners') {
    const topX = shape === 'arched' ? Math.min(18, W * 0.17) + 1.5 : shape === 'ema-gable' ? Math.min(26, W * 0.24) + 1.2 : shape === 'kaiju-crest' ? Math.min(14, W * 0.14) + 1.4 : shape === 'torii-wing' ? 8.8 : shape === 'notched' ? 7.4 : 5.6;
    const topY = shape === 'kaiju-crest' || shape === 'ema-gable' || shape === 'torii-wing' ? Math.min(6.2, halfH * 0.16) + 2.6 : shape === 'notched' ? 7.4 : 5.6;
    const botX = shape === 'torii-wing' ? 8.8 : shape === 'pill-soft' ? 8.2 : shape === 'notched' ? 7.4 : 5.6;
    const botY = halfH - (shape === 'scalloped' || shape === 'kumo-crest' ? 8.0 : shape === 'notched' || shape === 'pill-soft' ? 7.4 : 5.6);
    const pts = [
      [topX, topY],
      [W - topX, topY],
      [botX, botY],
      [W - botX, botY],
    ];
    const orn = pts
      .map(([cx, cy]) => {
        const x = +cx.toFixed(2), y = +cy.toFixed(2);
        return `<g transform="translate(${x},${y})"><polygon points="0,-2.0 2.0,0 0,2.0 -2.0,0" fill="${cols.baseBg}" stroke="${cols.gold}" stroke-width="0.36"/><polygon points="0,-1.0 1.0,0 0,1.0 -1.0,0" fill="${cols.accent}" stroke="none"/></g>`;
      })
      .join('');
    return `<g id="${idPrefix}hcFrame" data-hc-frame="corners">${risoEcho}<path d="${outerD}" fill="none" stroke="${cols.gold}" stroke-width="0.64"/><path d="${innerD}" fill="none" stroke="${cols.accent}" stroke-width="0.32"/>${orn}</g>`;
  }
  return `<g id="${idPrefix}hcFrame" data-hc-frame="double">${risoEcho}<path d="${outerD}" fill="none" stroke="${cols.gold}" stroke-width="0.64"/><path d="${innerD}" fill="none" stroke="${cols.accent}" stroke-width="0.32"/></g>`;
}

function buildHeaderGroundFxSVG(idPrefix, groundFx, W, halfH, cols, focusX, focusY, cardObj, bleedMm = 0) {
  if (!groundFx || groundFx === 'none') return '';
  const b = Math.max(0, Number(bleedMm) || 0);
  const gx = -b;
  const gw = +(W + b * 2).toFixed(2);
  const gh = +(halfH + b).toFixed(2);
  const clipId = `${idPrefix}hcGfxClip`;
  const clipDef = `<clipPath id="${clipId}"><rect x="${gx}" y="0" width="${gw}" height="${gh}"/></clipPath>`;
  if (groundFx === 'sunburst') {
    const cx = +(Number.isFinite(focusX) ? focusX : W / 2).toFixed(2);
    const cy = +(Number.isFinite(focusY) ? focusY : halfH / 2).toFixed(2);
    const rad = +Math.hypot(gw, gh).toFixed(2);
    const count = 16;
    const step = (Math.PI * 2) / count;
    let rays = '';
    for (let i = 0; i < count; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.46;
      const x1 = +(cx + Math.cos(a0) * rad).toFixed(2);
      const y1 = +(cy + Math.sin(a0) * rad).toFixed(2);
      const x2 = +(cx + Math.cos(a1) * rad).toFixed(2);
      const y2 = +(cy + Math.sin(a1) * rad).toFixed(2);
      rays += `<path d="M${cx},${cy} L${x1},${y1} L${x2},${y2} Z"/>`;
    }
    return `<g id="${idPrefix}hcGroundFx" data-hc-ground="sunburst" pointer-events="none"><defs>${clipDef}</defs><g clip-path="url(#${clipId})" fill="${cols.accent}" fill-opacity="0.16">${rays}</g></g>`;
  }
  if (groundFx === 'halftone') {
    const patId = `${idPrefix}hcHalfPat`;
    const gradId = `${idPrefix}hcHalfGrad`;
    const maskId = `${idPrefix}hcHalfMask`;
    return `<g id="${idPrefix}hcGroundFx" data-hc-ground="halftone" pointer-events="none">
      <defs>
        ${clipDef}
        <pattern id="${patId}" width="2.1" height="2.1" patternUnits="userSpaceOnUse">
          <circle cx="0.55" cy="0.55" r="0.36" fill="${cols.accent}"/>
          <circle cx="1.6" cy="1.6" r="0.36" fill="${cols.accent}"/>
        </pattern>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
          <stop offset="32%" stop-color="#ffffff" stop-opacity="0.06"/>
          <stop offset="68%" stop-color="#ffffff" stop-opacity="0.06"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0.34"/>
        </linearGradient>
        <mask id="${maskId}"><rect x="${gx}" y="0" width="${gw}" height="${gh}" fill="url(#${gradId})"/></mask>
      </defs>
      <rect x="${gx}" y="0" width="${gw}" height="${gh}" fill="url(#${patId})" mask="url(#${maskId})" clip-path="url(#${clipId})"/>
    </g>`;
  }
  if (groundFx === 'sashiko' && typeof buildSashikoPatternDef37 === 'function') {
    const patId = `${idPrefix}hcSashikoPat`;
    const srcCfg = cardObj && cardObj.sashiko37 ? cardObj.sashiko37 : null;
    const cfg = {
      enabled: true,
      motif: (srcCfg && srcCfg.motif) || 'asanoha',
      threadCol: (srcCfg && srcCfg.threadCol) || cols.gold,
      clothCol: 'transparent',
      stitchLen: (srcCfg && srcCfg.stitchLen) || 9,
      stitchGap: (srcCfg && srcCfg.stitchGap) || 5,
      thickness: (srcCfg && srcCfg.thickness) || 2.0,
      scale: (srcCfg && srcCfg.scale) || 95,
      rotation: (srcCfg && srcCfg.rotation) || 0,
      opacity: 44,
      seed: (srcCfg && srcCfg.seed) || 101,
    };
    const def = buildSashikoPatternDef37(patId, cfg, 0.085);
    return `<g id="${idPrefix}hcGroundFx" data-hc-ground="sashiko" opacity="0.44" pointer-events="none"><defs>${clipDef}${def}</defs><rect x="${gx}" y="0" width="${gw}" height="${gh}" fill="url(#${patId})" clip-path="url(#${clipId})"/></g>`;
  }
  return '';
}

function buildHeaderArtBadgeSVG(idPrefix, badgeType, cx, cy, sz, cols) {
  if (!badgeType || badgeType === 'none' || sz <= 0) return '';
  const x = +cx.toFixed(2);
  const y = +cy.toFixed(2);
  if (badgeType === 'circle') {
    const r = +(sz * 0.49).toFixed(2);
    const rIn = +(sz * 0.43).toFixed(2);
    return `<g id="${idPrefix}hcArtBadge" data-hc-badge="circle">
      <circle cx="${x}" cy="${y}" r="${r}" fill="${cols.accent}" fill-opacity="0.18" stroke="${cols.gold}" stroke-width="0.52"/>
      <circle cx="${x}" cy="${y}" r="${rIn}" fill="none" stroke="${cols.accent}" stroke-width="0.26" stroke-dasharray="1.4 0.8"/>
    </g>`;
  }
  if (badgeType === 'burst') {
    const spikes = 16;
    const rOut = sz * 0.54;
    const rIn = sz * 0.40;
    const pts = [];
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      const r = i % 2 === 0 ? rOut : rIn;
      pts.push(`${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`);
    }
    return `<g id="${idPrefix}hcArtBadge" data-hc-badge="burst">
      <polygon points="${pts.join(' ')}" fill="${cols.accent}" fill-opacity="0.22" stroke="${cols.gold}" stroke-width="0.44" stroke-linejoin="miter"/>
    </g>`;
  }
  if (badgeType === 'arch') {
    const hw = +(sz * 0.44).toFixed(2);
    const hh = +(sz * 0.48).toFixed(2);
    const topY = +(cy - hh).toFixed(2);
    const botY = +(cy + hh).toFixed(2);
    const shoulderY = +(cy - hh + hw).toFixed(2);
    const d = `M ${(cx - hw).toFixed(2)},${botY} L ${(cx - hw).toFixed(2)},${shoulderY} A ${hw},${hw} 0 0,1 ${(cx + hw).toFixed(2)},${shoulderY} L ${(cx + hw).toFixed(2)},${botY} Z`;
    return `<g id="${idPrefix}hcArtBadge" data-hc-badge="arch">
      <path d="${d}" fill="${cols.accent}" fill-opacity="0.16" stroke="${cols.gold}" stroke-width="0.5"/>
    </g>`;
  }
  return '';
}

function buildHeaderTategakiBandSVG(idPrefix, side, g, cols, rawText, kFont) {
  if (!side || side === 'none') return '';
  const clean = String(rawText || '').replace(/\s+/g, '').trim();
  if (!clean) return '';
  const chars = Array.from(clean).slice(0, 8);
  const { w, top, bottom } = g;
  const H = bottom - top;
  if (H < 12) return '';
  const bandW = 7.4;
  const bx = side === 'left' ? 4.4 : +(w - 4.4 - bandW).toFixed(2);
  const by = +(top + 0.6).toFixed(2);
  const bh = +(H - 1.2).toFixed(2);
  const cx = +(bx + bandW / 2).toFixed(2);
  const padY = 1.6;
  const availH = Math.max(4, bh - padY * 2);
  const step = availH / chars.length;
  const fs = +Math.max(2.1, Math.min(4.6, Math.min(bandW * 0.62, step * 0.84))).toFixed(2);
  const fam = (kFont && kFont.family) || 'Yuji Boku';
  const weight = (kFont && kFont.weight) || 400;
  const fontStack = `'${fam}', 'Yuji Boku', 'Noto Serif JP', serif`;
  const glyphs = chars
    .map((ch, idx) => {
      const cy = +(by + padY + step * (idx + 0.5)).toFixed(2);
      const rot = /^[ー〜―─\-]$/.test(ch) ? ` transform="rotate(90 ${cx} ${cy})"` : '';
      return `<text x="${cx}" y="${cy}"${rot} font-family="${fontStack}" font-weight="${weight}" font-size="${fs}" fill="${cols.gold}" text-anchor="middle" dominant-baseline="central">${escXml(ch)}</text>`;
    })
    .join('');
  return `<g id="${idPrefix}hcTategaki" data-hc-tategaki="${side}">
    <rect x="${bx}" y="${by}" width="${bandW}" height="${bh}" rx="0.55" fill="${cols.baseBg}" fill-opacity="0.88" stroke="${cols.gold}" stroke-width="0.42"/>
    <rect x="${(bx + 0.7).toFixed(2)}" y="${(by + 0.7).toFixed(2)}" width="${(bandW - 1.4).toFixed(2)}" height="${(bh - 1.4).toFixed(2)}" rx="0.25" fill="none" stroke="${cols.accent}" stroke-width="0.22"/>
    ${glyphs}
  </g>`;
}


// Toy-packaging corner flash / starburst badge (v42.77) — clears hang hole, staples & tategaki band
function buildHeaderFlashBadgeSVG(idPrefix, badgeMode, rawText, g, cols, tateSide = 'none', hasStampFront = false) {
  if (!badgeMode || badgeMode === 'none') return '';
  const txt = String(rawText || 'NEW!').trim().slice(0, 14);
  if (!txt) return '';
  const { w, top, bottom } = g;
  const H = bottom - top;
  if (H < 10) return '';
  const onLeft = tateSide === 'right';
  const r = +Math.min(5.6, Math.max(3.8, H * 0.21)).toFixed(2);
  const cx = +(onLeft ? 5.6 + r : w - 5.6 - r).toFixed(2);
  const cy = +(top + r * 0.72).toFixed(2);
  const hasCjk = /[\u3000-\u30ff\u3400-\u9fff]/.test(txt);
  const fontFam = hasCjk ? 'Noto Sans JP' : 'IBM Plex Mono';
  const fontStack = hasCjk ? `'Noto Sans JP', 'Dela Gothic One', sans-serif` : `'IBM Plex Mono', 'Noto Sans JP', monospace`;
  const fillBg = cols.accent === 'none' ? '#000000' : cols.accent;
  const strokeCol = cols.gold === 'none' ? '#000000' : cols.gold;
  const textCol = fillBg === '#000000' ? '#ffffff' : '#faf4e6';

  if (badgeMode === 'burst') {
    const spikes = 14;
    const rOut = r * 1.12;
    const rIn = r * 0.78;
    const pts = [];
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      const rad = i % 2 === 0 ? rOut : rIn;
      pts.push(`${(Math.cos(a) * rad).toFixed(2)},${(Math.sin(a) * rad).toFixed(2)}`);
    }
    const fit = fitSvgTextToWidth(txt, Math.min(2.3, r * 0.44), rIn * 1.65, 0.06, 1.25, fontFam, 700);
    return `<g id="${idPrefix}hcFlash" data-hc-flash="burst" transform="translate(${cx},${cy}) rotate(${onLeft ? -11 : 11})">
      <polygon points="${pts.join(' ')}" fill="${fillBg}" stroke="${strokeCol}" stroke-width="0.32" stroke-linejoin="miter"/>
      <text x="0" y="0.1" font-family="${fontStack}" font-weight="700" font-size="${fit.fontSize}" fill="${textCol}" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${escXml(txt)}</text>
    </g>`;
  }

  if (badgeMode === 'ribbon') {
    const rw = +Math.min(22, Math.max(12, r * 3.1)).toFixed(2);
    const rh = +Math.min(4.6, Math.max(3.4, r * 0.78)).toFixed(2);
    const rx = +(onLeft ? 5.2 : w - 5.2 - rw).toFixed(2);
    const ry = +(top + 0.6).toFixed(2);
    const fit = fitSvgTextToWidth(txt, Math.min(2.15, rh * 0.56), rw - 2.2, 0.08, 1.2, fontFam, 700);
    return `<g id="${idPrefix}hcFlash" data-hc-flash="ribbon" transform="rotate(${onLeft ? -4 : 4} ${(rx + rw / 2).toFixed(2)} ${(ry + rh / 2).toFixed(2)})">
      <rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="0.55" fill="${fillBg}" stroke="${strokeCol}" stroke-width="0.28"/>
      <text x="${(rx + rw / 2).toFixed(2)}" y="${(ry + rh / 2 + 0.1).toFixed(2)}" font-family="${fontStack}" font-weight="700" font-size="${fit.fontSize}" fill="${textCol}" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${escXml(txt)}</text>
    </g>`;
  }

  // 'seal' — compact square Japanese hanko-style flash badge
  const sz = +(r * 1.45).toFixed(2);
  const fit = fitSvgTextToWidth(txt, Math.min(2.6, sz * 0.42), sz - 1.4, 0.04, 1.2, fontFam, 700);
  return `<g id="${idPrefix}hcFlash" data-hc-flash="seal" transform="translate(${cx},${cy}) rotate(${onLeft ? -6 : 6})">
    <rect x="${(-sz / 2).toFixed(2)}" y="${(-sz / 2).toFixed(2)}" width="${sz}" height="${sz}" rx="0.6" fill="#A9261D" stroke="#FAF3E3" stroke-width="0.32"/>
    <rect x="${(-sz / 2 + 0.65).toFixed(2)}" y="${(-sz / 2 + 0.65).toFixed(2)}" width="${(sz - 1.3).toFixed(2)}" height="${(sz - 1.3).toFixed(2)}" rx="0.3" fill="none" stroke="#FAF3E3" stroke-width="0.2"/>
    <text x="0" y="0.1" font-family="${fontStack}" font-weight="700" font-size="${fit.fontSize}" fill="#FAF3E3" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${escXml(txt)}</text>
  </g>`;
}

// Vintage Japanese toy-shop price circle or lozenge (v42.77)
function buildHeaderPriceTagSVG(idPrefix, rawPrice, styleMode, g, cols, hasStampFront = false, tateSide = 'none') {
  const txt = String(rawPrice || '').trim().slice(0, 16);
  if (!txt) return '';
  const { w, top, bottom } = g;
  const H = bottom - top;
  if (H < 10) return '';
  const onLeft = hasStampFront || tateSide === 'right';
  const hasCjk = /[\u3000-\u30ff\u3400-\u9fff]/.test(txt);
  const fontFam = hasCjk ? 'Noto Sans JP' : 'IBM Plex Mono';
  const fontStack = hasCjk ? `'Noto Sans JP', 'IBM Plex Mono', sans-serif` : `'IBM Plex Mono', 'Noto Sans JP', monospace`;
  const bg = cols.baseBg && cols.baseBg !== 'none' ? cols.baseBg : '#faf4e6';
  const strokeCol = cols.gold || '#1d1b18';
  const textCol = cols.textCol || '#1d1b18';

  if (styleMode === 'lozenge') {
    const pw = +Math.min(22, Math.max(12.5, txt.length * 1.45 + 4.2)).toFixed(2);
    const ph = 4.4;
    const px = +(onLeft ? 5.6 : w - 5.6 - pw).toFixed(2);
    const py = +(bottom - ph - 0.6).toFixed(2);
    const fit = fitSvgTextToWidth(txt, 2.05, pw - 2.4, 0.06, 1.2, fontFam, 700);
    return `<g id="${idPrefix}hcPrice" data-hc-price="lozenge">
      <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="${(ph / 2).toFixed(2)}" fill="${bg}" stroke="${strokeCol}" stroke-width="0.34"/>
      <text x="${(px + pw / 2).toFixed(2)}" y="${(py + ph / 2 + 0.1).toFixed(2)}" font-family="${fontStack}" font-weight="700" font-size="${fit.fontSize}" fill="${textCol}" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${escXml(txt)}</text>
    </g>`;
  }

  const r = +Math.min(4.8, Math.max(3.6, H * 0.18)).toFixed(2);
  const cx = +(onLeft ? 5.8 + r : w - 5.8 - r).toFixed(2);
  const cy = +(bottom - r - 0.4).toFixed(2);
  const fit = fitSvgTextToWidth(txt, Math.min(2.1, r * 0.46), r * 1.68, 0.04, 1.15, fontFam, 700);
  return `<g id="${idPrefix}hcPrice" data-hc-price="circle">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}" stroke="${strokeCol}" stroke-width="0.36"/>
    <circle cx="${cx}" cy="${cy}" r="${(r - 0.65).toFixed(2)}" fill="none" stroke="${cols.accent || strokeCol}" stroke-width="0.2" stroke-dasharray="1.1 0.6"/>
    <text x="${cx}" y="${(cy + 0.1).toFixed(2)}" font-family="${fontStack}" font-weight="700" font-size="${fit.fontSize}" fill="${textCol}" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${escXml(txt)}</text>
  </g>`;
}


// Dual-brand Collab Split lockup (Brand A × Brand B logos or names, v42.78)
function buildHeaderCollabLockupSVG42(cx, cy, maxW, maxH, cols, logoA, makerA, logoB, makerB) {
  if (!logoB && !String(makerB || '').trim()) return '';
  const halfW = Math.max(8, (maxW - 5.2) / 2);
  const xSym = `<text x="${cx.toFixed(2)}" y="${cy.toFixed(2)}" font-family="'Montserrat', 'Noto Sans JP', sans-serif" font-weight="800" font-size="${Math.min(3.4, maxH * 0.72).toFixed(2)}" fill="${cols.accent || cols.gold}" text-anchor="middle" dominant-baseline="central">×</text>`;
  const renderSide = (logoUrl, nameStr, leftX, sideW, anchor) => {
    if (logoUrl) {
      return `<svg x="${leftX.toFixed(2)}" y="${(cy - maxH / 2).toFixed(2)}" width="${sideW.toFixed(2)}" height="${maxH.toFixed(2)}" overflow="hidden"><image href="${escXml(logoUrl)}" width="${sideW.toFixed(2)}" height="${maxH.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/></svg>`;
    }
    const clean = String(nameStr || '').trim();
    if (!clean) return '';
    const fit = fitSvgTextToWidth(clean, Math.min(3.0, maxH * 0.62), sideW - 1, 0.2, 1.35, 'Montserrat', 700);
    const tx = anchor === 'end' ? leftX + sideW - 0.6 : anchor === 'start' ? leftX + 0.6 : leftX + sideW / 2;
    return `<text x="${tx.toFixed(2)}" y="${cy.toFixed(2)}" font-family="'Montserrat', 'Dela Gothic One', 'Noto Sans JP', sans-serif" font-weight="700" font-size="${fit.fontSize}" fill="${cols.textCol}" text-anchor="${anchor}" dominant-baseline="central" letter-spacing="${fit.tracking}"${fit.textLengthAttr}>${escXml(clean)}</text>`;
  };
  const leftSide = renderSide(logoA, makerA, cx - 2.6 - halfW, halfW, logoA ? 'middle' : 'end');
  const rightSide = renderSide(logoB, makerB, cx + 2.6, halfW, logoB ? 'middle' : 'start');
  return `<g data-hc-collab="1">${leftSide}${xSym}${rightSide}</g>`;
}

// Weathered circular collector / studio rubber stamp (pure SVG curved arcs + ink distress)
function buildHeaderCollectorStampSVG(idPrefix, cx, cy, r, topText, botText, centerText, inkCol, kFont) {
  const topStr = escXml((topText || 'LIMITED EDITION').trim().toUpperCase());
  const botStr = escXml((botText || 'SOFT VINYL TOY').trim().toUpperCase());
  const ctrStr = escXml((centerText || '限定').trim());
  const arcR = +(r * 0.72).toFixed(2);
  const innerR = +(r * 0.52).toFixed(2);
  const topD = `M ${(cx - arcR).toFixed(2)},${cy.toFixed(2)} A ${arcR},${arcR} 0 1,1 ${(cx + arcR).toFixed(2)},${cy.toFixed(2)}`;
  const botD = `M ${(cx - arcR).toFixed(2)},${cy.toFixed(2)} A ${arcR},${arcR} 0 1,0 ${(cx + arcR).toFixed(2)},${cy.toFixed(2)}`;
  const ringFs = +(r * 0.21).toFixed(2);
  const ctrFs = +(ctrStr.length > 2 ? r * 0.34 : r * 0.54).toFixed(2);
  return `<g id="${idPrefix}collector-stamp" transform="rotate(-11 ${cx.toFixed(2)} ${cy.toFixed(2)})" filter="url(#${idPrefix}hcStampF)" opacity="0.88">
    <defs>
      <path id="${idPrefix}stTopArc" d="${topD}" fill="none"/>
      <path id="${idPrefix}stBotArc" d="${botD}" fill="none"/>
    </defs>
    <circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}" fill="rgba(169,38,29,0.08)" stroke="${inkCol}" stroke-width="0.52" stroke-dasharray="11,0.4,7,0.3"/>
    <circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(r - 0.85).toFixed(2)}" fill="none" stroke="${inkCol}" stroke-width="0.22"/>
    <circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${innerR}" fill="none" stroke="${inkCol}" stroke-width="0.28"/>
    <circle cx="${(cx - arcR).toFixed(2)}" cy="${cy.toFixed(2)}" r="0.38" fill="${inkCol}"/>
    <circle cx="${(cx + arcR).toFixed(2)}" cy="${cy.toFixed(2)}" r="0.38" fill="${inkCol}"/>
    <text font-family="IBM Plex Mono, Montserrat, sans-serif" font-weight="700" font-size="${ringFs}" fill="${inkCol}" letter-spacing="0.25"><textPath href="#${idPrefix}stTopArc" startOffset="50%" text-anchor="middle">${topStr}</textPath></text>
    <text font-family="IBM Plex Mono, Montserrat, sans-serif" font-weight="700" font-size="${ringFs}" fill="${inkCol}" letter-spacing="0.22"><textPath href="#${idPrefix}stBotArc" startOffset="50%" text-anchor="middle">${botStr}</textPath></text>
    <text x="${cx.toFixed(2)}" y="${(cy + 0.25).toFixed(2)}" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="${ctrFs}" fill="${inkCol}" text-anchor="middle" dominant-baseline="central">${ctrStr}</text>
  </g>`;
}

// Showa Kaiju Title Warper (Straight / Showa Arch / Kaiju Wave / 70s Hero Bulge) + optional Riso misregistration
function headerColorLum42(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) return 0.5;
  const n = parseInt(m[1], 16);
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}

function resolveHeaderTitleFont42(c, titleStr, fallbackFont) {
  const str = String(titleStr || '');
  const hasCjk = /[\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(str);
  const reqFam = (c && c.hcFont42) || (fallbackFont && fallbackFont.family) || (c && c.headFont) || 'Anton';
  const baseObj = findFont(reqFam, [...TITLE_FONTS, ...KANJI_FONTS]);
  const cjkFamilies = new Set(KANJI_FONTS.map((f) => f.family));
  cjkFamilies.add('Noto Sans JP');
  cjkFamilies.add('Noto Serif JP');
  cjkFamilies.add('Dela Gothic One');
  cjkFamilies.add('Yuji Boku');
  const isCustomLocal = Array.isArray(LOCAL_FONTS) && LOCAL_FONTS.some((f) => f && f.family === baseObj.family);
  if (hasCjk && !isCustomLocal && !cjkFamilies.has(baseObj.family) && !/(JP|TC|SC|KR|Han)/i.test(baseObj.family)) {
    const isSerif = /Slab|Ultra|Garamond|Serif|Mincho/i.test(baseObj.family);
    const isScript = /Shrikhand|Brush|Yuji/i.test(baseObj.family);
    const jpFam = isScript ? 'Yuji Boku' : isSerif ? 'Noto Serif JP' : 'Dela Gothic One';
    return findFont(jpFam, [...TITLE_FONTS, ...KANJI_FONTS]);
  }
  return baseObj;
}

function buildHeaderTitleSVG(idPrefix, titleStr, cx, cy, maxW, desiredFs, hFont, cols, warpMode, risoOn, titleStyle = 'auto') {
  if (!String(titleStr || '').trim()) return '';
  const fontObj = hFont && hFont.family ? hFont : { family: 'Anton', weight: 400 };
  const fontStack = `'${fontObj.family}', 'Dela Gothic One', 'Noto Sans JP', sans-serif`;
  const fit = fitSvgTextToWidth(titleStr, desiredFs, maxW, 0.2, 2.2, fontObj.family, fontObj.weight || 700);
  const esc = escXml(titleStr);
  const inkLum = headerColorLum42(cols.gold);
  const bgLum = headerColorLum42(cols.baseBg);
  const darkInkOnLight = inkLum < 0.34 && bgLum > 0.45;
  const resolvedStyle =
    titleStyle && titleStyle !== 'auto'
      ? titleStyle
      : darkInkOnLight
        ? 'keyline'
        : 'shadow';

  const gradId = `${idPrefix}hcTitleGrad`;
  let gradDef = '';
  let mainFill = cols.gold;
  if (resolvedStyle === 'gold') {
    gradDef = `<linearGradient id="${gradId}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#fff4b8"/><stop offset="38%" stop-color="#e5b83b"/><stop offset="70%" stop-color="#9e6d12"/><stop offset="100%" stop-color="#f7dc79"/></linearGradient>`;
    mainFill = `url(#${gradId})`;
  } else if (resolvedStyle === 'chrome') {
    gradDef = `<linearGradient id="${gradId}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#133a5c"/><stop offset="32%" stop-color="#8dd4f2"/><stop offset="48%" stop-color="#f5fcff"/><stop offset="52%" stop-color="#182436"/><stop offset="82%" stop-color="#e5c372"/><stop offset="100%" stop-color="#fff4cc"/></linearGradient>`;
    mainFill = `url(#${gradId})`;
  } else if (resolvedStyle === 'sunset') {
    gradDef = `<linearGradient id="${gradId}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#fff066"/><stop offset="48%" stop-color="#ff6b35"/><stop offset="100%" stop-color="#c9184a"/></linearGradient>`;
    mainFill = `url(#${gradId})`;
  }

  const isGradient = resolvedStyle === 'gold' || resolvedStyle === 'chrome' || resolvedStyle === 'sunset';
  const useKeyline = resolvedStyle !== 'clean';
  const useShadow = resolvedStyle === 'shadow' || isGradient || warpMode === 'arch' || warpMode === 'wave' || warpMode === 'bulge';
  const keyStroke = darkInkOnLight && !isGradient ? '#fffaf0' : '#0a0a0c';
  const keyW = darkInkOnLight && !isGradient ? '0.42' : isGradient ? '0.58' : '0.50';
  const shCol = darkInkOnLight && !isGradient ? cols.accent : '#0a0a0c';
  const shOp = darkInkOnLight && !isGradient ? '0.36' : '0.88';
  const shStrokeW = darkInkOnLight && !isGradient ? '0.45' : '0.92';
  const mainStrokeAttr = useKeyline ? ` stroke="${keyStroke}" stroke-width="${keyW}" paint-order="stroke fill" stroke-linejoin="round"` : '';
  const risoCol = warpMode === 'wave' ? '#00A6A6' : '#E12553';

  if (warpMode === 'arch') {
    const hw = +(maxW * 0.52).toFixed(2);
    const lift = +Math.min(4.8, fit.fontSize * 0.5).toFixed(2);
    const pathId = `${idPrefix}hcTitleArc`;
    const d = `M ${(cx - hw).toFixed(2)},${(cy + lift * 0.42).toFixed(2)} Q ${cx.toFixed(2)},${(cy - lift).toFixed(2)} ${(cx + hw).toFixed(2)},${(cy + lift * 0.42).toFixed(2)}`;
    const risoArc = risoOn
      ? `<text transform="translate(0.52,0.42)" font-family="${fontStack}" font-weight="${fontObj.weight}" font-size="${fit.fontSize}" fill="${risoCol}" opacity="0.46"><textPath href="#${pathId}" startOffset="50%" text-anchor="middle">${esc}</textPath></text>`
      : '';
    const shArc =
      useShadow && resolvedStyle !== 'clean'
        ? `<text transform="translate(0,0.72)" font-family="${fontStack}" font-weight="${fontObj.weight}" font-size="${fit.fontSize}" fill="${shCol}" opacity="${shOp}" stroke="${shCol}" stroke-width="${shStrokeW}" stroke-linejoin="round"><textPath href="#${pathId}" startOffset="50%" text-anchor="middle">${esc}</textPath></text>`
        : '';
    return `<defs>${gradDef}<path id="${pathId}" d="${d}" fill="none"/></defs>
      ${risoArc}${shArc}
      <text font-family="${fontStack}" font-weight="${fontObj.weight}" font-size="${fit.fontSize}" fill="${mainFill}"${mainStrokeAttr}><textPath href="#${pathId}" startOffset="50%" text-anchor="middle">${esc}</textPath></text>`;
  }

  if (warpMode === 'wave') {
    const hw = +(maxW * 0.52).toFixed(2);
    const amp = +Math.min(3.4, fit.fontSize * 0.38).toFixed(2);
    const pathId = `${idPrefix}hcTitleWave`;
    const d = `M ${(cx - hw).toFixed(2)},${(cy + amp * 0.28).toFixed(2)} C ${(cx - hw * 0.35).toFixed(2)},${(cy - amp).toFixed(2)} ${(cx + hw * 0.35).toFixed(2)},${(cy + amp).toFixed(2)} ${(cx + hw).toFixed(2)},${(cy - amp * 0.28).toFixed(2)}`;
    const risoWave = risoOn
      ? `<text transform="translate(0.52,0.42)" font-family="${fontStack}" font-weight="${fontObj.weight}" font-size="${fit.fontSize}" fill="${risoCol}" opacity="0.46"><textPath href="#${pathId}" startOffset="50%" text-anchor="middle">${esc}</textPath></text>`
      : '';
    const shWave =
      useShadow && resolvedStyle !== 'clean'
        ? `<text transform="translate(0.38,0.68)" font-family="${fontStack}" font-weight="${fontObj.weight}" font-size="${fit.fontSize}" fill="${shCol}" opacity="${shOp}" stroke="${shCol}" stroke-width="${shStrokeW}" stroke-linejoin="round"><textPath href="#${pathId}" startOffset="50%" text-anchor="middle">${esc}</textPath></text>`
        : '';
    return `<defs>${gradDef}<path id="${pathId}" d="${d}" fill="none"/></defs>
      ${risoWave}${shWave}
      <text font-family="${fontStack}" font-weight="${fontObj.weight}" font-size="${fit.fontSize}" fill="${mainFill}"${mainStrokeAttr}><textPath href="#${pathId}" startOffset="50%" text-anchor="middle">${esc}</textPath></text>`;
  }

  if (warpMode === 'bulge') {
    return `${gradDef ? `<defs>${gradDef}</defs>` : ''}<g transform="translate(${cx.toFixed(2)},${cy.toFixed(2)}) skewX(-8) scale(1.02,1.10)">
      ${risoOn ? `<text x="0.6" y="0.45" font-family="${fontStack}" font-weight="${fontObj.weight}" font-size="${fit.fontSize}" fill="${risoCol}" opacity="0.48" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${esc}</text>` : ''}
      ${resolvedStyle !== 'clean' ? `<text x="0.48" y="0.95" font-family="${fontStack}" font-weight="${fontObj.weight}" font-size="${fit.fontSize}" fill="${shCol}" opacity="${shOp}" stroke="${shCol}" stroke-width="${shStrokeW}" stroke-linejoin="round" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${esc}</text>` : ''}
      ${resolvedStyle !== 'clean' ? `<text x="0.24" y="0.48" font-family="${fontStack}" font-weight="${fontObj.weight}" font-size="${fit.fontSize}" fill="${cols.accent}" opacity="0.72" stroke="${cols.accent}" stroke-width="0.55" stroke-linejoin="round" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${esc}</text>` : ''}
      <text x="0" y="0" font-family="${fontStack}" font-weight="${fontObj.weight}" font-size="${fit.fontSize}" fill="${mainFill}"${mainStrokeAttr} text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${esc}</text>
    </g>`;
  }

  const risoGhost = risoOn
    ? `<text x="${(cx + 0.52).toFixed(2)}" y="${(cy + 0.42).toFixed(2)}" font-family="${fontStack}" font-weight="${fontObj.weight}" font-size="${fit.fontSize}" fill="${risoCol}" opacity="0.46" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${esc}</text>`
    : '';
  const straightShadow =
    useShadow && resolvedStyle !== 'clean'
      ? `<text x="${(cx + 0.38).toFixed(2)}" y="${(cy + 0.68).toFixed(2)}" font-family="${fontStack}" font-weight="${fontObj.weight}" font-size="${fit.fontSize}" fill="${shCol}" opacity="${shOp}" stroke="${shCol}" stroke-width="${shStrokeW}" stroke-linejoin="round" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${esc}</text>`
      : '';
  return `${gradDef ? `<defs>${gradDef}</defs>` : ''}${risoGhost}${straightShadow}<text x="${cx.toFixed(2)}" y="${cy.toFixed(2)}" font-family="${fontStack}" font-weight="${fontObj.weight}" font-size="${fit.fontSize}" fill="${mainFill}"${mainStrokeAttr} text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${esc}</text>`;
}

function wrapTextToLines(str, maxWidthMm, fontFamily, fontWeight, fontSize, maxLines) {
  const clean = String(str || '').trim();
  if (!clean) return [];
  const hasSpaces = /\s/.test(clean) && !/[\u3040-\u9fff]/.test(clean);
  const tokens = hasSpaces ? clean.split(/\s+/) : Array.from(clean);
  const joiner = hasSpaces ? ' ' : '';
  const lines = [];
  let cur = '';
  for (const tok of tokens) {
    const test = cur ? cur + joiner + tok : tok;
    const w = measureSvgTextWidth(test, fontFamily, fontWeight, fontSize, 0.05);
    if (w > maxWidthMm && cur) {
      lines.push(cur);
      cur = tok;
      if (lines.length >= maxLines) break;
    } else {
      cur = test;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}


// Cardstock & Foil Board preview simulation (v42.80) — preview-only, omitted from clean print-art exports
function buildHeaderStockFinishDefs42(idPrefix, stockKey) {
  if (!stockKey || stockKey === 'none') return '';
  if (stockKey === 'washi') {
    return `<pattern id="${idPrefix}hcStkWashi" width="12" height="12" patternUnits="userSpaceOnUse">
      <path d="M0,3 Q4,2 9,4 M2,8 Q7,9 12,7 M4,0 Q5,6 3,12" fill="none" stroke="#c4aa7a" stroke-width="0.16" opacity="0.34"/>
      <circle cx="2.4" cy="5.1" r="0.18" fill="#8b6f47" opacity="0.22"/><circle cx="9.2" cy="2.6" r="0.16" fill="#8b6f47" opacity="0.18"/>
    </pattern>`;
  }
  if (stockKey === 'matte') {
    return `<linearGradient id="${idPrefix}hcStkMatte" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.12"/>
      <stop offset="50%" stop-color="#f4efe6" stop-opacity="0.03"/>
      <stop offset="100%" stop-color="#1d1b18" stop-opacity="0.08"/>
    </linearGradient>`;
  }
  if (stockKey === 'kraft') {
    return `<pattern id="${idPrefix}hcStkKraft" width="9" height="9" patternUnits="userSpaceOnUse">
      <rect width="9" height="9" fill="#9c7548" fill-opacity="0.18"/>
      <circle cx="1.6" cy="2.1" r="0.26" fill="#4f351a" opacity="0.32"/>
      <circle cx="6.4" cy="4.8" r="0.22" fill="#3a2510" opacity="0.28"/>
      <circle cx="3.8" cy="7.3" r="0.18" fill="#d9c2a3" opacity="0.30"/>
      <path d="M0,6.2 L3.4,5.9 M5.2,1.8 L8.6,2.2" stroke="#5b3e20" stroke-width="0.18" opacity="0.25"/>
    </pattern>`;
  }
  if (stockKey === 'silver-foil') {
    return `<linearGradient id="${idPrefix}hcStkSilver" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
      <stop offset="26%" stop-color="#cbd5e1" stop-opacity="0.10"/>
      <stop offset="50%" stop-color="#ffffff" stop-opacity="0.44"/>
      <stop offset="74%" stop-color="#94a3b8" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#f8fafc" stop-opacity="0.30"/>
    </linearGradient>`;
  }
  if (stockKey === 'holo-prism') {
    return `<linearGradient id="${idPrefix}hcStkHolo" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ff6b9d" stop-opacity="0.22"/>
      <stop offset="22%" stop-color="#ffd166" stop-opacity="0.24"/>
      <stop offset="44%" stop-color="#4ce0b3" stop-opacity="0.24"/>
      <stop offset="68%" stop-color="#5ec2ff" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#c77dff" stop-opacity="0.24"/>
    </linearGradient>
    <pattern id="${idPrefix}hcStkPrism" width="5.5" height="5.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <path d="M0,0 H5.5 V5.5 H0 Z" fill="none" stroke="#ffffff" stroke-width="0.18" opacity="0.32"/>
      <path d="M0,0 L5.5,5.5" stroke="#ffffff" stroke-width="0.14" opacity="0.22"/>
    </pattern>`;
  }
  return '';
}

function buildHeaderStockFinishOverlay42(idPrefix, stockKey, ox, oy, ow, oh) {
  if (!stockKey || stockKey === 'none') return '';
  if (stockKey === 'washi') {
    return `<g data-hc-stock="washi" pointer-events="none"><rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="#f5e9d0" fill-opacity="0.10"/><rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="url(#${idPrefix}hcStkWashi)"/></g>`;
  }
  if (stockKey === 'matte') {
    return `<g data-hc-stock="matte" pointer-events="none"><rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="url(#${idPrefix}hcStkMatte)"/></g>`;
  }
  if (stockKey === 'kraft') {
    return `<g data-hc-stock="kraft" pointer-events="none"><rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="url(#${idPrefix}hcStkKraft)"/></g>`;
  }
  if (stockKey === 'silver-foil') {
    return `<g data-hc-stock="silver-foil" pointer-events="none"><rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="url(#${idPrefix}hcStkSilver)" style="mix-blend-mode:screen"/></g>`;
  }
  if (stockKey === 'holo-prism') {
    return `<g data-hc-stock="holo-prism" pointer-events="none"><rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="url(#${idPrefix}hcStkHolo)" style="mix-blend-mode:screen"/><rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="url(#${idPrefix}hcStkPrism)"/></g>`;
  }
  return '';
}

function renderHeaderCardSVG(idPrefix, opts) {
  const {
    includeGuides = true,
    foldedOnly = false,
    viewMode = null,
    includeBleed = false,
    includeCropMarks = false,
    includeCutContour = false,
    includeStockSim = true,
    layers = null,
    widthAttr = '100%',
    heightAttr = '100%',
  } = opts || {};

  const mode = viewMode || (foldedOnly ? 'folded-front' : 'flat');
  const isFlat = mode === 'flat';
  const showBackLayer = !layers || layers.back !== false;
  const showFrontLayer = !layers || layers.front !== false;

  const dims = getHeaderCardDims();
  const W = dims.w;
  const H = dims.h;
  const halfH = H / 2;
  const cx = W / 2;

  const geo = geometry42(card,dims);
  const issues = opts?.headerIssues || [];
  const cols = inks42(card,opts?.plate26);
  const backTheme = card.hcBackTheme || 'match';
  const bCols =
    backTheme === 'washi'
      ? { baseBg: '#F4ECDC', gold: '#8B2320', accent: '#B8862D', patInk: '#B89B66', textCol: '#1D1B18' }
      : backTheme === 'white'
        ? { baseBg: '#FFFFFF', gold: '#1D1B18', accent: '#8B2320', patInk: '#CBD5E1', textCol: '#111114' }
        : backTheme === 'sumi'
          ? { baseBg: '#111114', gold: '#D6A842', accent: '#B82025', patInk: '#D6A842', textCol: '#F5F2EA' }
          : cols;
  const s = opts?.plate26 || stickers[ui.activeIdx] || stickers[0];
  const hFont = findFont(card.headFont, TITLE_FONTS);
  const kFont = findFont(s.kanjiFont || 'Yuji Boku', KANJI_FONTS);
  const patTile = parseFloat((5.5 * card.patScale).toFixed(2));
  const patDef =
    card.hcDesign42!=='mark' && card.pattern !== 'none'
      ? buildCutlerPatternDef(`${idPrefix}hcPat`, card.pattern, cols.patInk, cols.patInk, patTile, 0.22)
      : '';
  const op = (card.patOp / 100).toFixed(2);
  const useBleed = !!includeBleed && isFlat;
  const bgX = useBleed ? -3 : 0;
  const bgY = useBleed ? -3 : 0;
  const bgW = useBleed ? W + 6 : W;
  const bgH = useBleed ? H + 6 : H;

  const holeType = card.hcHoleType || 'none';
  const hasHole = holeType !== 'none';
  const holeDist = geo.offset;
  const shape = card.hcShape || 'rect';
  const warpMode = card.hcTitleWarp || 'none';
  const risoOn = !!card.hcRisoMode;
  const agedOn = !!card.hcAgedCard;
  const stampMode = card.hcStampMode || 'none';

  const topSafe = geo.top;
  const botSafe = geo.bottom;
  const safeH = Math.max(1, botSafe - topSafe);
  const safeMidY = +(topSafe + safeH / 2).toFixed(2);

  const frontLayout = card.hcFrontLayout || 'left-art';
  const backLayout = card.hcBackLayout || 'caution';
  const fTitleStr = (card.hcName42 ?? s.titleText ?? '').trim();
  const fBrandStr = (card.hcMaker42 ?? card.brandLeft ?? '').trim();
  const collabLogoUrl = typeof getArtAsset === 'function' ? getArtAsset(card.hcCollabLogo42) : null;
  const primaryLogoUrl = typeof getArtAsset === 'function' ? getArtAsset(card.hcLogo42) : null;
  const collabMakerStr = String(card.hcCollabMaker42 || '').trim();
  const hasCollab = Boolean(collabLogoUrl || collabMakerStr);
  const colorwayStr = (card.hcColorway || '').trim();
  const matStr = (card.hcMaterial ?? '').trim();
  const copyStr = (card.hcCopyright || `© ${fBrandStr}`).trim();
  const ageStr = (card.hcAgeNote ?? '').trim();
  const cautionBody = (card.hcCautionBody || '').trim();

  const wornFilterAttr = agedOn ? ` filter="url(#${idPrefix}hcWornF)"` : '';

  const halfSilD = buildHeaderHalfSilhouetteD(shape, W, halfH);
  const flatSilD = buildHeaderFlatSilhouetteD(shape, W, H);
  const extraDefs = `
    <clipPath id="${idPrefix}hcHalfClip"><path d="${halfSilD}"/></clipPath>
    <clipPath id="${idPrefix}hcFlatClip"><path d="${flatSilD}"/></clipPath>
    <filter id="${idPrefix}hcStampF" x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="2" seed="11" result="stN"/>
      <feDisplacementMap in="SourceGraphic" in2="stN" scale="0.42" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    ${
      agedOn
        ? `<filter id="${idPrefix}hcWornF" x="-4%" y="-4%" width="108%" height="108%">
      <feTurbulence type="fractalNoise" baseFrequency="0.32" numOctaves="2" seed="19" result="wN"/>
      <feDisplacementMap in="SourceGraphic" in2="wN" scale="0.28" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="${idPrefix}hcPaperGrainF">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="42" result="gN"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.86  0 0 0 0 0.78  0 0 0 0 0.62  0 0 0 0.16 0"/>
    </filter>`
        : ''
    }
    ${
      risoOn
        ? `<pattern id="${idPrefix}hcRisoDots" width="1.65" height="1.65" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <circle cx="0.82" cy="0.82" r="0.34" fill="#0c0d10" opacity="0.28"/>
    </pattern>`
        : ''
    }
    ${
      card.hcArtKeyline42
        ? `<filter id="${idPrefix}hcKeylineF" x="-16%" y="-16%" width="132%" height="132%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="0.65" result="dil"/>
      <feFlood flood-color="#fffdf8" flood-opacity="0.96" result="fl"/>
      <feComposite in="fl" in2="dil" operator="in" result="ol"/>
      <feMerge><feMergeNode in="ol"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>`
        : ''
    }
    ${includeStockSim ? buildHeaderStockFinishDefs42(idPrefix, card.hcStockFinish42 || 'none') : ''}
  `;

  const stampR = Math.min(7.4, safeH * 0.28);
  const backStampSvg =
    stampMode === 'back'
      ? buildHeaderCollectorStampSVG(
          `${idPrefix}b`,
          W - stampR - 6.0,
          topSafe + stampR - 0.5,
          stampR,
          card.hcStampTop,
          card.hcStampBottom,
          card.hcStampCenter,
          '#A9261D',
          kFont
        )
      : '';

  const hcArtHref = card.hcSource42==='blank'?null:card.hcSource42==='link'?getStickerArtUrl(s):card.hcSource42==='frozen'?getArtAsset(card.hcFrozen42):card.hcSource42==='custom'?getCardHeaderArtUrl():getCardHeaderArtUrl() || getStickerArtUrl(s);
  const artKeyAttr = card.hcArtKeyline42 ? ` filter="url(#${idPrefix}hcKeylineF)"` : '';
  const tateText = (card.hcJP42 || (s && s.jpName29) || (s && s.tategakiText) || fTitleStr || '').trim();
  const halfBleedMm = useBleed ? 3 : 0;
  const titleScaleMul = Math.max(0.7, Math.min(1.3, (Number(card.hcTitleScale42) || 100) / 100));
  const buildFrontContent = (sideTag = 'f') => {
    const fPrefix = `${idPrefix}${sideTag}`;
    const frontStampSvg =
      stampMode === 'front'
        ? buildHeaderCollectorStampSVG(
            fPrefix,
            W - stampR - 5.8,
            botSafe - stampR + 1.8,
            stampR,
            card.hcStampTop,
            card.hcStampBottom,
            card.hcStampCenter,
            '#A9261D',
            kFont
          )
        : '';
    const tateSide = card.hcTategakiBand42 || 'none';
    const flashSvg = buildHeaderFlashBadgeSVG(fPrefix, card.hcFlashBadge42 || 'none', card.hcFlashText42, geo, cols, tateSide, stampMode === 'front');
    const priceSvg = buildHeaderPriceTagSVG(fPrefix, card.hcPriceTag42 || '', card.hcPriceStyle42 || 'circle', geo, cols, stampMode === 'front', tateSide);
    if (card.hcDesign42)
      return `<g${wornFilterAttr}>${front42(card, geo, cols, hcArtHref, fTitleStr, fBrandStr, colorwayStr, issues, fPrefix, hFont, kFont, artKeyAttr, tateText, halfBleedMm)}${flashSvg}${priceSvg}</g>${frontStampSvg}`;
    const groundFx = buildHeaderGroundFxSVG(fPrefix, card.hcGroundFx42 || 'none', W, halfH, cols, cx, safeMidY, card, halfBleedMm);
    const frame = buildHeaderFrameSVG(fPrefix, shape, W, halfH, cols, card.hcFrameStyle42 || 'auto', risoOn, card.pattern, 'double');
    const tateBand = buildHeaderTategakiBandSVG(fPrefix, tateSide, geo, cols, tateText, kFont);

    let colorwayPill = '';
    if (colorwayStr) {
      const cwFit = fitSvgTextToWidth(
        colorwayStr,
        2.2,
        Math.min(26, W * 0.25),
        0.18,
        1.4,
        'IBM Plex Mono',
        700
      );
      const pw = Math.min(
        28,
        Math.max(
          14,
          measureSvgTextWidth(colorwayStr, 'IBM Plex Mono', 700, cwFit.fontSize, cwFit.tracking) + 3.6
        )
      );
      const px = +(W - 6.2 - pw).toFixed(2);
      const py = 5.6;
      colorwayPill = `<g id="${idPrefix}hc-colorway">
        <rect x="${px}" y="${py}" width="${pw.toFixed(2)}" height="4.4" rx="0.7" fill="${cols.accent}" stroke="${cols.gold}" stroke-width="0.28"/>
        <text x="${(px + pw / 2).toFixed(2)}" y="${(py + 2.3).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="${cwFit.fontSize}" fill="#FAF4E6" text-anchor="middle" dominant-baseline="central" letter-spacing="${cwFit.tracking}"${cwFit.textLengthAttr}>${escXml(colorwayStr)}</text>
      </g>`;
    }

    if (frontLayout === 'centered') {
      const titleMaxW = W - 18;
      const titleBase = Math.min(12.5, safeH * 0.4 * titleScaleMul);
      const fBrand = fitSvgTextToWidth(
        fBrandStr,
        Math.min(3.1, safeH * 0.14),
        titleMaxW - 8,
        0.35,
        1.5,
        'Montserrat',
        700
      );
      const titleY = +(hasHole ? topSafe + safeH * 0.42 : topSafe + safeH * 0.54).toFixed(2);
      const brandY = +Math.min(botSafe - 1.4, titleY + titleBase * 0.65 + 2.6).toFixed(2);
      const titleSvg = buildHeaderTitleSVG(
        `${fPrefix}fc`,
        fTitleStr,
        cx,
        titleY,
        titleMaxW,
        titleBase,
        hFont,
        cols,
        warpMode,
        risoOn,
        card.hcTitleStyle42 || 'auto'
      );
      const flank = hasHole
        ? `${buildCutlerEmblemSVG(card.headEmblem || 'kiku', 12.5, 9.2, 3.2, cols.gold, cols.accent, cols.baseBg, s.kanjiText, s.kanjiFont)}
           ${!colorwayStr ? `<text x="${(W - 11.5).toFixed(1)}" y="9.8" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="5.4" fill="${cols.accent}" text-anchor="middle" dominant-baseline="central">${escXml(s.kanjiText || '首')}</text>` : ''}`
        : buildCutlerEmblemSVG(
            card.headEmblem || 'kiku',
            cx,
            topSafe + 3.4,
            3.4,
            cols.gold,
            cols.accent,
            cols.baseBg,
            s.kanjiText,
            s.kanjiFont
          );
      const brandRow = hasCollab
        ? buildHeaderCollabLockupSVG42(cx, brandY, titleMaxW - 6, 4.4, cols, primaryLogoUrl, fBrandStr, collabLogoUrl, collabMakerStr)
        : `<text x="${cx}" y="${brandY}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="700" font-size="${fBrand.fontSize}" fill="${cols.textCol}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fBrand.tracking}"${fBrand.textLengthAttr}>${escXml(fBrandStr)}</text>`;
      return `<g${wornFilterAttr}>${groundFx}${frame}${flank}${colorwayPill}${titleSvg}
        ${brandRow}${tateBand}${flashSvg}${priceSvg}</g>${frontStampSvg}`;
    }

    if (frontLayout === 'split-banner') {
      const artSz = Math.min(25, safeH * 0.96);
      const artCx = +(W - 9 - artSz / 2).toFixed(2);
      const artCy = safeMidY;
      const bandY = +(topSafe + safeH * 0.14).toFixed(2);
      const bandH = +(safeH * 0.48).toFixed(2);
      const textAreaW = W - artSz - 20;
      const textCx = +(7.5 + textAreaW / 2).toFixed(2);
      const titleSvg = buildHeaderTitleSVG(
        `${fPrefix}fs`,
        fTitleStr,
        textCx,
        bandY + bandH / 2 + 0.3,
        textAreaW - 4,
        Math.min(10.5, bandH * 0.66 * titleScaleMul),
        hFont,
        cols,
        warpMode,
        risoOn,
        card.hcTitleStyle42 || 'auto'
      );
      const fBrand = fitSvgTextToWidth(fBrandStr, 2.6, textAreaW - 2, 0.3, 1.4, 'Montserrat', 700);
      const artDx = Math.max(-12, Math.min(12, Number(card.hcArtX42) || 0));
      const artDy = Math.max(-12, Math.min(12, Number(card.hcArtY42) || 0));
      const medArt = hcArtHref
        ? `<image href="${hcArtHref}" x="${(artCx - artSz / 2 + artDx).toFixed(2)}" y="${(artCy - artSz / 2 + artDy).toFixed(2)}" width="${artSz.toFixed(2)}" height="${artSz.toFixed(2)}" preserveAspectRatio="xMidYMid meet"${artKeyAttr}/>`
        : buildCutlerEmblemSVG(
            card.headEmblem || 'kiku',
            artCx,
            artCy,
            artSz * 0.42,
            cols.gold,
            cols.accent,
            cols.baseBg,
            s.kanjiText,
            s.kanjiFont
          );
      return `<g${wornFilterAttr}>${groundFx}${frame}
        <rect x="6" y="${bandY}" width="${(W - artSz - 16).toFixed(2)}" height="${bandH}" rx="1.2" fill="${cols.accent}" fill-opacity="0.88" stroke="${cols.gold}" stroke-width="0.4"/>
        ${titleSvg}
        ${hasCollab ? buildHeaderCollabLockupSVG42(textCx, Math.min(botSafe - 1.5, bandY + bandH + 3.4), textAreaW - 2, 4.4, cols, primaryLogoUrl, fBrandStr, collabLogoUrl, collabMakerStr) : `<text x="${textCx}" y="${Math.min(botSafe - 1.5, bandY + bandH + 3.4).toFixed(2)}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="700" font-size="${fBrand.fontSize}" fill="${cols.textCol}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fBrand.tracking}"${fBrand.textLengthAttr}>${escXml(fBrandStr)}</text>`}
        <circle cx="${(artCx + artDx).toFixed(2)}" cy="${(artCy + artDy).toFixed(2)}" r="${(artSz * 0.48).toFixed(2)}" fill="${cols.baseBg}" stroke="${cols.gold}" stroke-width="0.45"/>
        ${medArt}${colorwayPill}${tateBand}${flashSvg}${priceSvg}</g>${frontStampSvg}`;
    }

    const artSz = Math.min(26, safeH * 1.02);
    const artDx = Math.max(-12, Math.min(12, Number(card.hcArtX42) || 0));
    const artDy = Math.max(-12, Math.min(12, Number(card.hcArtY42) || 0));
    const artX = +(7.5 + artDx).toFixed(2);
    const artY = +(safeMidY - artSz / 2 + artDy).toFixed(2);
    const artBadge = buildHeaderArtBadgeSVG(fPrefix, card.hcArtBadge42 || 'none', artX + artSz / 2, artY + artSz / 2, artSz, cols);
    const artEl = hcArtHref
      ? `${artBadge}<image href="${hcArtHref}" x="${artX}" y="${artY}" width="${artSz.toFixed(2)}" height="${artSz.toFixed(2)}" preserveAspectRatio="xMidYMid meet"${artKeyAttr}/>`
      : buildCutlerEmblemSVG(
          card.headEmblem || 'kiku',
          artX + artSz / 2,
          safeMidY,
          artSz * 0.4,
          cols.gold,
          cols.accent,
          cols.baseBg,
          s.kanjiText,
          s.kanjiFont
        );
    const rightReserve = 12;
    const textLeft = artX + artSz + 3;
    const textRight = W - rightReserve;
    const textW = Math.max(30, textRight - textLeft);
    const textCx = +(textLeft + textW / 2).toFixed(2);
    const titleBase = Math.min(11.4, safeH * 0.37 * titleScaleMul);
    const titleY = +(topSafe + safeH * 0.4).toFixed(2);
    const brandY = +Math.min(botSafe - 1.4, titleY + titleBase * 0.66 + 2.4).toFixed(2);
    const titleSvg = buildHeaderTitleSVG(
      `${fPrefix}fl`,
      fTitleStr,
      textCx,
      titleY,
      textW,
      titleBase,
      hFont,
      cols,
      warpMode,
      risoOn,
      card.hcTitleStyle42 || 'auto'
    );
    const fBrand = fitSvgTextToWidth(
      fBrandStr,
      Math.min(2.9, safeH * 0.13),
      textW,
      0.32,
      1.5,
      'Montserrat',
      700
    );
    const leftBrandRow = hasCollab
      ? buildHeaderCollabLockupSVG42(textCx, brandY, textW, 4.2, cols, primaryLogoUrl, fBrandStr, collabLogoUrl, collabMakerStr)
      : `<text x="${textCx}" y="${brandY}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="700" font-size="${fBrand.fontSize}" fill="${cols.textCol}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fBrand.tracking}"${fBrand.textLengthAttr}>${escXml(fBrandStr)}</text>`;
    return `<g${wornFilterAttr}>${groundFx}${frame}${artEl}${colorwayPill}${titleSvg}
      ${leftBrandRow}
      ${tateSide === 'right' ? '' : `<text x="${(W - 9.2).toFixed(1)}" y="${(colorwayStr ? safeMidY + 3.2 : safeMidY).toFixed(1)}" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="5.6" fill="${cols.accent}" text-anchor="middle" dominant-baseline="central">${escXml(s.kanjiText || '首')}</text>`}${tateBand}${flashSvg}${priceSvg}</g>${frontStampSvg}`;
  };

  const buildBackContent = () => {
    const frame = buildHeaderFrameSVG(`${idPrefix}bk`, shape, W, halfH, bCols, card.hcFrameStyle42 === 'none' ? 'none' : 'double', risoOn, card.pattern, 'double');

    if(backLayout==='repeat') return buildFrontContent('b');
    const sidePad = typeof headerSideInset42 === 'function' ? headerSideInset42(shape) : 6.0;
    let miniQrSvg = '';
    let qrRightReserve = 0;
    if (card.hcShowBackQr && card.qrUrl?.trim() && backLayout !== 'retail') {
      const qSz = Math.min(15.5, safeH * 0.72, Math.max(9.5, W * 0.21));
      qrRightReserve = qSz + 3.2;
      const qx = +(W - sidePad - 0.8 - qSz).toFixed(2);
      const qy = +(safeMidY - qSz / 2).toFixed(2);
      const mat = getQrMatrix(card.qrUrl, 'M');
      const n = mat.length;
      const qPad = 4*qSz/(n+8);
      const mod = (qSz - qPad * 2) / n;
      let cells = '';
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (mat[r][c]) {
            cells += `<rect x="${(qx + qPad + c * mod).toFixed(3)}" y="${(qy + qPad + r * mod).toFixed(3)}" width="${(mod).toFixed(3)}" height="${(mod).toFixed(3)}"/>`;
          }
        }
      }
      miniQrSvg = `<g id="${idPrefix}hc-back-qr"><rect x="${qx}" y="${qy}" width="${qSz.toFixed(2)}" height="${qSz.toFixed(2)}" fill="#ffffff"/><g fill="#0c0d10">${cells}</g></g>`;
    }

    if (backLayout === 'blocks') {
      const blkSvg = blocks42(card, geo, bCols, qrRightReserve, issues, {
        idPrefix: `${idPrefix}blk-`,
        plate: s,
        kFont,
        sidePad,
      });
      return `<g${wornFilterAttr}>${frame}${blkSvg}</g>${miniQrSvg}${backStampSvg}`;
    }
    if(card.hcStampMode==='back'&&backLayout!=='retail')qrRightReserve+=16;
    const contentW = Math.max(18, W - sidePad * 2 - 2.0 - qrRightReserve);
    const contentCx = +(sidePad + 1.0 + contentW / 2).toFixed(2);
    const contentX = +(sidePad + 1.0).toFixed(2);

    if (backLayout === 'lineup' && typeof renderHeaderLineupBack42 === 'function') {
      return `<g${wornFilterAttr}>${frame}${renderHeaderLineupBack42(card, geo, bCols, contentX, contentW, s)}</g>${miniQrSvg}${backStampSvg}`;
    }
    if (backLayout === 'stats' && typeof renderHeaderStatsBack42 === 'function') {
      return `<g${wornFilterAttr}>${frame}${renderHeaderStatsBack42(card, geo, bCols, contentX, contentW, s)}</g>${miniQrSvg}${backStampSvg}`;
    }
    if (backLayout === 'bilingual' && typeof renderHeaderBilingualBack42 === 'function') {
      return `<g${wornFilterAttr}>${frame}${renderHeaderBilingualBack42(card, geo, bCols, contentX, contentW, s, issues)}</g>${miniQrSvg}${backStampSvg}`;
    }

    if (backLayout === 'minimal'||(backLayout==='caution'&&!ageStr&&!cautionBody)) {
      const fBrand = fitSvgTextToWidth(
        fBrandStr,
        Math.min(5.2, safeH * 0.24),
        contentW - 4,
        0.35,
        2.0,
        hFont.family,
        hFont.weight
      );
      const fCopy = fitSvgTextToWidth(copyStr, 2.0, contentW - 4, 0.2, 1.3, 'Montserrat', 600);
      const fMat = fitSvgTextToWidth(matStr, 1.75, contentW - 4, 0.18, 1.2, 'IBM Plex Mono', 600);
      const emb = !hasHole && safeH>=19
        ? buildCutlerEmblemSVG(
            card.backEmblem || card.headEmblem || 'kiku',
            contentCx,
            topSafe + 3.4,
            3.2,
            bCols.gold,
            bCols.accent,
            bCols.baseBg,
            s.kanjiText,
            s.kanjiFont
          )
        : '';
      const brandY = +(topSafe + safeH*(emb ? .48 : .28)).toFixed(2);
      return `<g${wornFilterAttr}>${frame}${emb}${miniQrSvg}
        <text x="${contentCx}" y="${brandY}" font-family="'${hFont.family}', 'Dela Gothic One', sans-serif" font-weight="${hFont.weight}" font-size="${fBrand.fontSize}" fill="${bCols.gold}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fBrand.tracking}"${fBrand.textLengthAttr}>${escXml(fBrandStr)}</text>
        <text x="${contentCx}" y="${(brandY + Math.min(5.6,safeH*.31)).toFixed(2)}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="600" font-size="${fCopy.fontSize}" fill="${bCols.textCol}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fCopy.tracking}"${fCopy.textLengthAttr}>${escXml(copyStr)}</text>
        <text x="${contentCx}" y="${(botSafe - 1.2).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="${fMat.fontSize}" fill="${bCols.gold}" opacity="0.88" text-anchor="middle" dominant-baseline="central" letter-spacing="${fMat.tracking}"${fMat.textLengthAttr}>${escXml(matStr)}</text></g>${backStampSvg}`;
    }

    if (backLayout === 'edition') {
      const edTotal = escXml((card.editionTotal || '50').trim() || '50');
      const credStartX = +(sidePad + 1.4).toFixed(2);
      const rakR = +Math.min(3.8, Math.max(2.7, safeH * 0.16)).toFixed(2);
      const rakX = +(W - sidePad - rakR - 1.4 - qrRightReserve).toFixed(2);
      const rakY = +(safeMidY + 0.6).toFixed(2);
      const credW = Math.max(24, +(rakX - rakR - credStartX - 2.2).toFixed(2));
      const fBrand = fitSvgTextToWidth(fBrandStr, 4.0, credW, 0.3, 1.9, hFont.family, hFont.weight);
      const fMat = fitSvgTextToWidth(matStr, 1.65, credW, 0.14, 1.15, 'IBM Plex Mono', 600);
      const credRows = (card.credits || []).slice(0, 2);
      let credHtml = '';
      credRows.forEach((row, idx) => {
        const ry = +(topSafe + 6.4 + idx * 3.4).toFixed(2);
        const lineStr = `${row.label} ${row.linkedTitle20 ? s.titleText : row.value}`.trim();
        const rf = fitSvgTextToWidth(lineStr, 1.95, credW, 0.14, 1.25, 'Montserrat', 700);
        credHtml += `<text x="${credStartX}" y="${ry}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="700" font-size="${rf.fontSize}" fill="${bCols.textCol}" text-anchor="start" letter-spacing="${rf.tracking}"${rf.textLengthAttr}>${escXml(lineStr)}</text>`;
      });
      const edBoxY = +(botSafe - 8.4).toFixed(2);
      const edBoxW = +Math.min(26, Math.max(18, credW)).toFixed(2);
      const customRak = getCardRakkanCustomUrl();
      const rakEl = customRak
        ? `<image href="${customRak}" x="${(rakX - rakR - 0.3).toFixed(2)}" y="${(rakY - rakR - 0.3).toFixed(2)}" width="${(rakR * 2 + 0.6).toFixed(2)}" height="${(rakR * 2 + 0.6).toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>`
        : `<g transform="translate(${rakX},${rakY})">
            <rect x="${(-rakR).toFixed(2)}" y="${(-rakR).toFixed(2)}" width="${(rakR * 2).toFixed(2)}" height="${(rakR * 2).toFixed(2)}" rx="0.5" fill="#A9261D" stroke="#7A1811" stroke-width="0.25"/>
            <rect x="${(-(rakR - 0.65)).toFixed(2)}" y="${(-(rakR - 0.65)).toFixed(2)}" width="${((rakR - 0.65) * 2).toFixed(2)}" height="${((rakR - 0.65) * 2).toFixed(2)}" rx="0.25" fill="none" stroke="#FAF3E3" stroke-width="0.24"/>
            <text x="0" y="0.2" font-family="'${kFont.family}', 'Yuji Boku', serif" font-weight="${kFont.weight}" font-size="${(rakR * 1.14).toFixed(2)}" fill="#FAF3E3" text-anchor="middle" dominant-baseline="central">${escXml((card.rakkanText || s.kanjiText || '首').trim())}</text>
          </g>`;
      return `<g${wornFilterAttr}>${frame}${miniQrSvg}
        <text x="${credStartX}" y="${(topSafe + 2.2).toFixed(2)}" font-family="'${hFont.family}', 'Dela Gothic One', sans-serif" font-weight="${hFont.weight}" font-size="${fBrand.fontSize}" fill="${bCols.gold}" text-anchor="start" dominant-baseline="central" letter-spacing="${fBrand.tracking}"${fBrand.textLengthAttr}>${escXml(fBrandStr)}</text>
        ${credHtml}
        <g id="${idPrefix}hc-edition-box">
          <rect x="${credStartX}" y="${edBoxY}" width="${edBoxW}" height="4.8" rx="0.45" fill="none" stroke="${bCols.gold}" stroke-width="0.32"/>
          <text x="${(credStartX + 2.0).toFixed(2)}" y="${(edBoxY + 3.1).toFixed(2)}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="700" font-size="1.65" fill="${bCols.gold}">NO.</text>
          <line x1="${(credStartX + 6.8).toFixed(2)}" y1="${(edBoxY + 3.6).toFixed(2)}" x2="${(credStartX + edBoxW - 9.2).toFixed(2)}" y2="${(edBoxY + 3.6).toFixed(2)}" stroke="${bCols.textCol}" stroke-width="0.25" opacity="0.75"/>
          <text x="${(credStartX + edBoxW - 1.8).toFixed(2)}" y="${(edBoxY + 3.1).toFixed(2)}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="700" font-size="1.75" fill="${bCols.textCol}" text-anchor="end">/ ${edTotal}</text>
        </g>
        ${rakEl}
        <text x="${credStartX}" y="${(botSafe - 0.8).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="${fMat.fontSize}" fill="${bCols.gold}" opacity="0.88" text-anchor="start" letter-spacing="${fMat.tracking}"${fMat.textLengthAttr}>${escXml(matStr)}</text></g>${backStampSvg}`;
    }

    if (backLayout === 'retail') {
      const bcW = +Math.min(34, Math.max(22, W * 0.34)).toFixed(2);
      const bcH = 11.2;
      const bcX = +(W - sidePad - 0.8 - bcW).toFixed(2);
      const bcY = +(safeMidY - bcH / 2).toFixed(2);
      const leftX = +(sidePad + 1.2).toFixed(2);
      const leftW = Math.max(22, +(bcX - leftX - 2.4).toFixed(2));
      const fBrand = fitSvgTextToWidth(fBrandStr, 3.8, leftW, 0.25, 1.8, hFont.family, hFont.weight);
      const fAge = fitSvgTextToWidth(ageStr, 1.75, leftW, 0.08, 1.15, 'Noto Sans JP', 700);
      const fMat = fitSvgTextToWidth(matStr, 1.6, leftW, 0.12, 1.1, 'IBM Plex Mono', 600);
      const fCopy = fitSvgTextToWidth(copyStr, 1.55, leftW, 0.12, 1.1, 'Montserrat', 600);
      const bars = buildBarcodeBarsSVG(
        card.barcodeVal,
        card.barcodeFormat,
        bcX + 1.8,
        bcY + 1.1,
        bcW - 3.6,
        5.8
      );
      const valTxt = escXml(encodeBarcodeBits(card.barcodeVal,card.barcodeFormat)?.text || '');
      const priceTxt = escXml((card.barcodePrice || '').trim());
      return `<g${wornFilterAttr}>${frame}
        <text x="${leftX}" y="${(topSafe + 2.4).toFixed(2)}" font-family="'${hFont.family}', 'Dela Gothic One', sans-serif" font-weight="${hFont.weight}" font-size="${fBrand.fontSize}" fill="${bCols.gold}" text-anchor="start" dominant-baseline="central"${fBrand.textLengthAttr}>${escXml(fBrandStr)}</text>
        <text x="${leftX}" y="${(topSafe + 7.2).toFixed(2)}" font-family="'Noto Sans JP', Montserrat, 'Dela Gothic One', sans-serif" font-weight="700" font-size="${fAge.fontSize}" fill="${bCols.textCol}" text-anchor="start"${fAge.textLengthAttr}>${escXml(ageStr)}</text>
        <text x="${leftX}" y="${(botSafe - 4.2).toFixed(2)}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="600" font-size="${fCopy.fontSize}" fill="${bCols.textCol}" opacity="0.88" text-anchor="start"${fCopy.textLengthAttr}>${escXml(copyStr)}</text>
        <text x="${leftX}" y="${(botSafe - 1.0).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="${fMat.fontSize}" fill="${bCols.gold}" opacity="0.88" text-anchor="start"${fMat.textLengthAttr}>${escXml(matStr)}</text>
        <g id="${idPrefix}hc-retail-barcode">
          <rect x="${bcX}" y="${bcY}" width="${bcW.toFixed(2)}" height="${bcH}" rx="0.6" fill="#ffffff" stroke="${bCols.gold}" stroke-width="0.35"/>
          ${bars}
          <text x="${(bcX + 1.8).toFixed(2)}" y="${(bcY + 9.6).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="600" ${formatBarcodeLabel(card.barcodeVal,card.barcodeFormat,card.barcodePrice,bcW-3.6,1.75,false)} fill="#0c0d10" text-anchor="start">${valTxt}</text>
          ${priceTxt ? `<text x="${(bcX + bcW - 1.8).toFixed(2)}" y="${(bcY + 9.6).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="700" ${formatBarcodeLabel(card.barcodeVal,card.barcodeFormat,card.barcodePrice,bcW-3.6,1.65,true)} fill="#8B2320" text-anchor="end">${priceTxt}</text>` : ''}
        </g></g>${backStampSvg}`;
    }

    const boxX = +(sidePad + 0.8).toFixed(2);
    const boxW = +Math.max(16, contentW - 0.4).toFixed(2);
    const fBrand = fitSvgTextToWidth(`${fBrandStr}  ·  ${copyStr}`, 2.4, boxW, 0.2, 1.35, 'Montserrat', 700);
    const boxY = +(topSafe + 4.4).toFixed(2);
    const boxH = +Math.max(1, botSafe - boxY - (matStr?3.8:0)).toFixed(2);
    const fAge = fitSvgTextToWidth(ageStr, 1.85, boxW - 6.8, 0.08, 1.15, 'Montserrat', 700);
    const bodyFs = boxH >= 14 ? 1.55 : 1.35;

    const bodyLines = flow42(cautionBody,boxW-4,bodyFs);
    const bodyStartY = +(boxY + (ageStr?6.4:2.6)).toFixed(2);
    const bodyLineH = +(bodyFs * 1.42).toFixed(2);
    const fits = boxH >= (ageStr?4.4:0) && (!bodyLines.length || bodyStartY+(bodyLines.length-1)*bodyLineH+1<=boxY+boxH);
    if (!fits) issues.push('copy');
    if(!fits) return frame+miniQrSvg+error42(contentCx,safeMidY);
    const bodySvg = bodyLines
      .map(
        (ln, idx) =>
          `<text x="${(boxX + 2.0).toFixed(2)}" y="${(bodyStartY + idx * bodyLineH).toFixed(2)}" font-family="'Noto Sans JP', 'IBM Plex Sans', 'Dela Gothic One', sans-serif" font-weight="400" font-size="${bodyFs}" fill="${bCols.textCol}" opacity="0.92">${escXml(ln)}</text>`
      )
      .join('');
    const fMat = fitSvgTextToWidth(matStr, 1.75, boxW, 0.16, 1.2, 'IBM Plex Mono', 600);

    return `<g${wornFilterAttr}>${frame}${miniQrSvg}
      <text x="${contentCx}" y="${(topSafe + 1.8).toFixed(2)}" font-family="Montserrat, 'Dela Gothic One', sans-serif" font-weight="700" font-size="${fBrand.fontSize}" fill="${bCols.gold}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fBrand.tracking}"${fBrand.textLengthAttr}>${escXml(`${fBrandStr}  ·  ${copyStr}`)}</text>
      <g id="${idPrefix}hc-caution-box">
        <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="0.6" fill="${backTheme === 'washi' || backTheme === 'white' ? 'rgba(29,27,24,0.05)' : 'rgba(0,0,0,0.22)'}" stroke="${bCols.gold}" stroke-width="0.3"/>
        ${ageStr ? `<g transform="translate(${(boxX + 2.2).toFixed(2)},${(boxY + 1.55).toFixed(2)})" aria-hidden="true"><path d="M1.15,0.05 L2.25,2.05 L0.05,2.05 Z" fill="none" stroke="${bCols.gold}" stroke-width="0.24" stroke-linejoin="round"/><line x1="1.15" y1="0.72" x2="1.15" y2="1.38" stroke="${bCols.gold}" stroke-width="0.22" stroke-linecap="round"/><circle cx="1.15" cy="1.74" r="0.14" fill="${bCols.gold}"/></g><text x="${(contentCx + 1.1).toFixed(2)}" y="${(boxY + 2.6).toFixed(2)}" font-family="'Noto Sans JP', Montserrat, 'Dela Gothic One', sans-serif" font-weight="700" font-size="${fAge.fontSize}" fill="${bCols.gold}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fAge.tracking}"${fAge.textLengthAttr}>${escXml(ageStr)}</text>` : ''}
        <line opacity="${ageStr ? .55 : 0}" x1="${(boxX + 1.8).toFixed(2)}" y1="${(boxY + 4.2).toFixed(2)}" x2="${(boxX + boxW - 1.8).toFixed(2)}" y2="${(boxY + 4.2).toFixed(2)}" stroke="${bCols.gold}" stroke-width="0.18"/>
        ${bodySvg}
      </g>
      <text x="${contentCx}" y="${(botSafe - 0.9).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="${fMat.fontSize}" fill="${bCols.gold}" opacity="0.88" text-anchor="middle" dominant-baseline="central" letter-spacing="${fMat.tracking}"${fMat.textLengthAttr}>${escXml(matStr)}</text></g>${backStampSvg}`;
  };

  const holeTopD = geo.lower;
  const holeBotD = geo.lower;
  const holeSingleD = geo.punch;

  const showGuides = includeGuides && (!layers || layers.guides !== false);
  const guidesSvg =
    showGuides && isFlat
      ? `<g id="${idPrefix}hc-guides" pointer-events="none">
        ${useBleed ? `<rect x="-2.8" y="-2.8" width="${W + 5.6}" height="${H + 5.6}" fill="none" stroke="#ef4444" stroke-width="0.24" stroke-dasharray="1.6,1"/>` : ''}
        <path d="${flatSilD}" fill="none" stroke="#00ebff" stroke-width="0.3"/>
        <line x1="0" y1="${halfH}" x2="${W}" y2="${halfH}" stroke="#00ebff" stroke-width="0.35" stroke-dasharray="2,1.2"/>
        <rect x="${(cx - 28).toFixed(1)}" y="${(halfH - 2.6).toFixed(1)}" width="56" height="2.2" rx="0.4" fill="rgba(10,10,14,0.82)"/>
        <text x="${cx}" y="${(halfH - 1.0).toFixed(1)}" font-family="'Noto Sans JP', IBM Plex Mono, monospace" font-size="1.6" fill="#00ebff" text-anchor="middle">${escXml(`${tUi('FOLD LINE')} (${W}×${halfH}mm ${tUi('FOLDED')}${useBleed ? ' · ' + tUi('3mm BLEED') : ''})`)}</text>
        ${hasHole ? `<path transform="translate(0 ${H}) scale(1 -1)" d="${holeTopD}" fill="none" stroke="#facc15" stroke-width="0.28" stroke-dasharray="1,0.8"/><path d="${holeBotD}" fill="none" stroke="#facc15" stroke-width="0.28" stroke-dasharray="1,0.8"/>` : ''}
        ${hardware42(geo)}
      </g>`
      : '';

  const cutContourSvg =
    includeCutContour && isFlat
      ? `<g id="CutContour">
        <path id="CUT" d="${flatSilD}" fill="none" stroke="#EC008C" stroke-width="0.22"/>
        ${hasHole ? `<path transform="translate(0 ${H}) scale(1 -1)" d="${holeTopD}" fill="none" stroke="#EC008C" stroke-width="0.22"/><path d="${holeBotD}" fill="none" stroke="#EC008C" stroke-width="0.22"/>` : ''}
        <line id="SCORE" x1="0" y1="${halfH}" x2="${W}" y2="${halfH}" stroke="#00AEEF" stroke-width="0.22" stroke-dasharray="1.8,1.2"/>
      </g>`
      : '';

  const finishOverlays = (ox, oy, ow, oh) => {
    let ov = '';
    if (includeStockSim && card.hcStockFinish42 && card.hcStockFinish42 !== 'none') {
      ov += buildHeaderStockFinishOverlay42(idPrefix, card.hcStockFinish42, ox, oy, ow, oh);
    }
    if (risoOn)
      ov += `<rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="url(#${idPrefix}hcRisoDots)" pointer-events="none"/>`;
    if (agedOn)
      ov += `<rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" filter="url(#${idPrefix}hcPaperGrainF)" opacity="0.9" pointer-events="none"/>`;
    return ov;
  };

  if (!isFlat) {
    const isBackView = mode === 'folded-back';
    const holePunchPreview = hasHole
      ? `<path d="${holeSingleD}" fill="#EFE7D8" stroke="${cols.gold}" stroke-width="0.25" opacity="0.95"/>`
      : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${halfH}" width="${widthAttr}" height="${heightAttr}">
      <defs>${patDef}${extraDefs}</defs>
      <g${shape !== 'rect' ? ` clip-path="url(#${idPrefix}hcHalfClip)"` : ''}>
        <rect x="0" y="0" width="${W}" height="${halfH}" fill="${isBackView ? bCols.baseBg : cols.baseBg}"/>
        ${card.hcDesign42!=='mark' && card.pattern !== 'none' ? `<rect x="0" y="0" width="${W}" height="${halfH}" fill="url(#${idPrefix}hcPat)" opacity="${op}"/>` : ''}
        <g>${isBackView ? buildBackContent() : buildFrontContent()}</g>
        ${finishOverlays(0, 0, W, halfH)}
      </g>
      ${shape !== 'rect' ? `<path d="${halfSilD}" fill="none" stroke="${cols.gold}" stroke-width="0.35" opacity="0.8"/>` : ''}
      ${holePunchPreview}
    </svg>`;
  }

  const vb = useBleed ? `-3 -3 ${W + 6} ${H + 6}` : `0 0 ${W} ${H}`;
  const clipFlatAttr = !useBleed && shape !== 'rect' ? ` clip-path="url(#${idPrefix}hcFlatClip)"` : '';
  const bgLayer =
    showBackLayer || showFrontLayer
      ? `<rect x="${bgX}" y="${bgY}" width="${bgW}" height="${bgH}" fill="${cols.baseBg}"/>
       ${card.hcDesign42!=='mark' && card.pattern !== 'none' ? `<rect x="${bgX}" y="${bgY}" width="${bgW}" height="${bgH}" fill="url(#${idPrefix}hcPat)" opacity="${op}"/>` : ''}`
      : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${widthAttr}" height="${heightAttr}">
    <defs>${patDef}${extraDefs}</defs>
    <g${clipFlatAttr}>
      ${layers ? '' : bgLayer}
      ${showBackLayer ? `<g id="${idPrefix}hc-back" transform="rotate(180 ${cx} ${halfH / 2})">${layers || backTheme !== 'match' ? `<rect x="${bgX}" y="0" width="${bgW}" height="${halfH + (useBleed ? 3 : 0)}" fill="${bCols.baseBg}"/>${card.hcDesign42!=='mark' && card.pattern !== 'none' ? `<rect x="${bgX}" y="0" width="${bgW}" height="${halfH + (useBleed ? 3 : 0)}" fill="url(#${idPrefix}hcPat)" opacity="${backTheme === 'white' ? '0.08' : op}"/>` : ''}` : ''}${buildBackContent()}</g>` : ''}
      ${showFrontLayer ? `<g id="${idPrefix}hc-front" transform="translate(0,${halfH})">${layers ? `<rect x="${bgX}" y="0" width="${bgW}" height="${halfH + (useBleed ? 3 : 0)}" fill="${cols.baseBg}"/>${card.hcDesign42!=='mark' && card.pattern !== 'none' ? `<rect x="${bgX}" y="0" width="${bgW}" height="${halfH + (useBleed ? 3 : 0)}" fill="url(#${idPrefix}hcPat)" opacity="${op}"/>` : ''}` : ''}${buildFrontContent()}</g>` : ''}
      ${layers ? '' : finishOverlays(bgX, bgY, bgW, bgH)}
    </g>
    ${cutContourSvg}
    ${useBleed && includeCropMarks ? buildRectCropMarksSVG(0, 0, W, H, halfH) : ''}
    ${guidesSvg}
  </svg>`;
}

const OFUDA_SIZE_PRESETS = {
  '25x90': { w: 25, h: 90, label: '25×90mm (Mini Blind-Box)' },
  '30x110': { w: 30, h: 110, label: '30×110mm (Standard Strip)' },
  '40x140': { w: 40, h: 140, label: '40×140mm (Tall Fūin Talisman)' },
  '48x144': { w: 48, h: 144, label: '48×144mm (Edo Senjafuda Slip)' },
};

function getOfudaDims(c = card) {
  const key = (c && c.ofudaSize) || '30x110';
  return OFUDA_SIZE_PRESETS[key] || OFUDA_SIZE_PRESETS['30x110'];
}

const OFUDA_STOCK_THEMES = {
  washi: { bg: '#FAF4E6', ink: '#1D1B18', accent: '#8B2320', pat: '#9E7F40', stampBg: '#B8281D', stampFg: '#FAF4E6', light: true },
  unryu: { bg: '#F6EFE0', ink: '#1F1B17', accent: '#9E2A20', pat: '#B0925A', stampBg: '#BE2B1F', stampFg: '#FAF4E6', light: true, fibers: true },
  'ki-washi': { bg: '#EED27B', ink: '#1C1712', accent: '#B42318', pat: '#9A6F18', stampBg: '#BA2419', stampFg: '#FDF5D9', light: true },
  vermilion: { bg: '#B52A1E', ink: '#FFF5DC', accent: '#E8C56E', pat: '#F6DF9B', stampBg: '#1D1B18', stampFg: '#F6DF9B', light: false },
  sumi: { bg: '#1B1917', ink: '#F5EFE2', accent: '#D6A842', pat: '#D6A842', stampBg: '#C42E22', stampFg: '#FAF4E6', light: false },
  gold: { bg: '#E6C875', ink: '#1D1915', accent: '#8B2320', pat: '#7A5B1A', stampBg: '#B2251B', stampFg: '#FAF4E6', light: true },
  aizome: { bg: '#17273E', ink: '#F4EFE4', accent: '#DFB064', pat: '#7EA5D6', stampBg: '#C43225', stampFg: '#FAF4E6', light: false },
};

const OFUDA_SHOWCASE_PRESETS = {
  fuin: {
    ofudaSize: '40x140',
    ofudaLayout: 'fuin',
    ofudaStock: 'ki-washi',
    ofudaBorder: 'double',
    ofudaStampStyle: 'shuin-center',
    ofudaWeathered: true,
    ofudaFoldPos: 0,
  },
  talisman: {
    ofudaSize: '30x110',
    ofudaLayout: 'talisman',
    ofudaStock: 'unryu',
    ofudaBorder: 'shimenawa',
    ofudaStampStyle: 'shuin-dual',
    ofudaWeathered: true,
    ofudaFoldPos: 0,
  },
  senjafuda: {
    ofudaSize: '48x144',
    ofudaLayout: 'senjafuda',
    ofudaStock: 'washi',
    ofudaBorder: 'senja-waku',
    ofudaStampStyle: 'hanko-bottom',
    ofudaWeathered: true,
    ofudaFoldPos: 0,
  },
  boxseal: {
    ofudaSize: '30x110',
    ofudaLayout: 'classic',
    ofudaStock: 'vermilion',
    ofudaBorder: 'raimon',
    ofudaStampStyle: 'hanko-bottom',
    ofudaWeathered: false,
    ofudaFoldPos: 35,
  },
};

function getOfudaMakerFitStatus(c = card) {
  const layout = (c && c.ofudaLayout) || 'fuin';
  const brandClean = ((c && c.brandLeft) || 'HAKU PRESS').trim();
  const shortClean = ((c && c.ofudaBrandShort) || '').trim();
  const makerText = shortClean || brandClean;
  const dims = typeof getOfudaDims === 'function' ? getOfudaDims(c) : { w: 48, h: 144 };
  const W = dims.w;
  const H = dims.h;
  const u = W / 42;
  const sy = H / 120;
  const kFont = findFont((c && c.kanjiFont) || 'yuji', KANJI_FONTS);
  const stampStyle = (c && c.ofudaStampStyle) || 'shuin-center';
  if (layout === 'talisman' && !((c && c.ofudaLeftText) || '').trim()) {
    const colTop = 23.5 * sy;
    const colBot = stampStyle === 'hanko-bottom' ? H - 20.5 * sy : H - 9.5 * sy;
    const span = Math.max(10, (colBot - 2 * sy) - (colTop + 10 * sy));
    const count = Math.max(1, Array.from(makerText.normalize('NFC')).length);
    const step = Math.min(2.85 * u * 1.28, span / count);
    const fs = Math.min(2.85 * u, step * 0.86);
    const tight = fs < 1.65 * u;
    return { tight, layout, text: makerText, fontSize: +fs.toFixed(2), usingShort: !!shortClean };
  }
  if (layout === 'senjafuda' && !((c && c.ofudaRightText) || '').trim()) {
    const cartW = W - 10.8 * u;
    const fit = fitSvgTextToWidth(makerText, 4.2 * u, cartW - 3 * u, 0.35 * u, 2.0 * u, kFont.family, 700);
    const tight = Boolean(fit.textLengthAttr) || fit.fontSize <= 2.05 * u;
    return { tight, layout, text: makerText, fontSize: fit.fontSize, usingShort: !!shortClean };
  }
  return { tight: false, layout, text: makerText, fontSize: 0, usingShort: !!shortClean };
}

function renderOfudaStripSVG(idPrefix, opts) {
  const {
    includeGuides = true,
    includeBleed = false,
    includeCropMarks = false,
    includeCutContour = false,
    layers = null,
    widthAttr = '100%',
    heightAttr = '100%',
  } = opts || {};
  const showPaper = !layers || layers.paper !== false;
  const showInk = !layers || layers.ink !== false;
  const showStamp = !layers || layers.stamp !== false;
  const s = opts?.plate26 || stickers[ui.activeIdx] || stickers[0];
  const kFont = findFont(s.kanjiFont || 'Yuji Boku', KANJI_FONTS);
  const dims = getOfudaDims(card);
  const W = dims.w;
  const H = dims.h;
  const cx = W / 2;
  const sx = W / 30;
  const sy = H / 110;
  const u = Math.min(sx, sy);

  const theme = OFUDA_STOCK_THEMES[card.ofudaStock || 'washi'] || OFUDA_STOCK_THEMES.washi;
  const layout = card.ofudaLayout || 'fuin';
  const bStyle = card.ofudaBorder || 'double';
  const stampStyle = card.ofudaStampStyle || 'shuin-center';
  const weathered = card.ofudaWeathered !== false;
  const foldPos = Math.max(0, Math.min(75, Number(card.ofudaFoldPos) || 0));
  const foldY = foldPos > 0 ? +((H * foldPos) / 100).toFixed(2) : null;

  const patTile = parseFloat((4.5 * card.patScale * u).toFixed(2));
  const patDef =
    card.pattern !== 'none'
      ? buildCutlerPatternDef(`${idPrefix}ofPat`, card.pattern, theme.pat, theme.pat, patTile, +(0.16 * u).toFixed(2))
      : '';
  const useBleed = !!includeBleed;
  const bgX = useBleed ? -3 : 0;
  const bgY = useBleed ? -3 : 0;
  const bgW = useBleed ? W + 6 : W;
  const bgH = useBleed ? H + 6 : H;

  const weatherDefs = weathered
    ? `<filter id="${idPrefix}ofShuinF" x="-12%" y="-12%" width="124%" height="124%">
        <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" seed="19" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="${(0.55 * u).toFixed(2)}" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <filter id="${idPrefix}ofPaperF" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.8 0.25" numOctaves="3" seed="7" result="fib"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>`
    : '';

  // Swirling kozo mulberry fibers for Unryū paper stock
  let unryuLayer = '';
  if (theme.fibers) {
    const strands = [
      `M${(W * 0.08).toFixed(1)},${(H * 0.12).toFixed(1)} Q${(W * 0.42).toFixed(1)},${(H * 0.08).toFixed(1)} ${(W * 0.78).toFixed(1)},${(H * 0.17).toFixed(1)}`,
      `M${(W * 0.88).toFixed(1)},${(H * 0.34).toFixed(1)} Q${(W * 0.55).toFixed(1)},${(H * 0.41).toFixed(1)} ${(W * 0.14).toFixed(1)},${(H * 0.38).toFixed(1)}`,
      `M${(W * 0.12).toFixed(1)},${(H * 0.62).toFixed(1)} Q${(W * 0.48).toFixed(1)},${(H * 0.57).toFixed(1)} ${(W * 0.86).toFixed(1)},${(H * 0.68).toFixed(1)}`,
      `M${(W * 0.82).toFixed(1)},${(H * 0.84).toFixed(1)} Q${(W * 0.45).toFixed(1)},${(H * 0.89).toFixed(1)} ${(W * 0.12).toFixed(1)},${(H * 0.82).toFixed(1)}`,
    ];
    unryuLayer = `<g fill="none" stroke="#FFFFFF" stroke-width="${(0.32 * u).toFixed(2)}" opacity="0.55" stroke-linecap="round">${strands
      .map((d) => `<path d="${d}"/>`)
      .join('')}</g>`;
  }

  const drawVerticalCol = (str, x, yTop, yBot, maxFs, col, maxChars = 12, bold = false) => {
    const clean = String(str || '').trim();
    if (!clean) return '';
    const allChars = Array.from(clean.normalize('NFC'));
    const chars = maxChars && maxChars > 0 && Number.isFinite(maxChars) ? allChars.slice(0, maxChars) : allChars;
    const span = Math.max(10, yBot - yTop);
    const step = Math.min(maxFs * 1.28, span / Math.max(1, chars.length));
    const fs = Math.min(maxFs, step * 0.86);
    const startY = yTop + (span - (chars.length - 1) * step) / 2;
    return chars
      .map((ch, i) => {
        const cy = startY + i * step;
        const tf =
          typeof tategakiGlyphTransform === 'function'
            ? tategakiGlyphTransform(ch, x, cy, fs)
            : 'ー「」『』（）【】〜…－—'.includes(ch)
              ? `rotate(90 ${x.toFixed(2)} ${cy.toFixed(2)})`
              : '';
        const rot = tf ? ` transform="${tf}"` : '';
        return `<text${rot} x="${x.toFixed(2)}" y="${cy.toFixed(2)}" font-family="'${kFont.family}', 'Noto Serif JP', serif" font-weight="${bold ? 700 : kFont.weight}" font-size="${fs.toFixed(2)}" fill="${col}" text-anchor="middle" dominant-baseline="central">${escXml(ch)}</text>`;
      })
      .join('');
  };

  // Perimeter border styles (scaled to dynamic W × H)
  const m1 = +(2.1 * u).toFixed(2);
  const m2 = +(3.4 * u).toFixed(2);
  let ofudaFrameDefs = '';
  let ofudaFrameSvg = '';
  if (bStyle === 'double') {
    ofudaFrameSvg =
      `<rect x="${m1}" y="${m1}" width="${(W - m1 * 2).toFixed(2)}" height="${(H - m1 * 2).toFixed(2)}" fill="none" stroke="${theme.ink}" stroke-width="${(0.65 * u).toFixed(2)}"/>` +
      `<rect x="${m2}" y="${m2}" width="${(W - m2 * 2).toFixed(2)}" height="${(H - m2 * 2).toFixed(2)}" fill="none" stroke="${theme.accent}" stroke-width="${(0.32 * u).toFixed(2)}"/>`;
  } else if (bStyle === 'shimenawa') {
    const ticks = [];
    const stepT = 3.2 * u;
    for (let y = m1 + 2.5 * u; y <= H - m1 - 2.5 * u; y += stepT) {
      ticks.push(
        `<line x1="${(m1 - 0.55 * u).toFixed(2)}" y1="${(y - 0.55 * u).toFixed(2)}" x2="${(m1 + 0.55 * u).toFixed(2)}" y2="${(y + 0.55 * u).toFixed(2)}"/>` +
          `<line x1="${(W - m1 - 0.55 * u).toFixed(2)}" y1="${(y - 0.55 * u).toFixed(2)}" x2="${(W - m1 + 0.55 * u).toFixed(2)}" y2="${(y + 0.55 * u).toFixed(2)}"/>`
      );
    }
    ofudaFrameSvg =
      `<rect x="${m1}" y="${m1}" width="${(W - m1 * 2).toFixed(2)}" height="${(H - m1 * 2).toFixed(2)}" rx="${(1.2 * u).toFixed(2)}" fill="none" stroke="${theme.accent}" stroke-width="${(1.05 * u).toFixed(2)}"/>` +
      `<g stroke="${theme.ink}" stroke-width="${(0.28 * u).toFixed(2)}">${ticks.join('')}</g>` +
      `<rect x="${(m2 + 0.3 * u).toFixed(2)}" y="${(m2 + 0.3 * u).toFixed(2)}" width="${(W - (m2 + 0.3 * u) * 2).toFixed(2)}" height="${(H - (m2 + 0.3 * u) * 2).toFixed(2)}" fill="none" stroke="${theme.ink}" stroke-width="${(0.28 * u).toFixed(2)}"/>`;
  } else if (bStyle === 'raimon') {
    const b1 = +(1.7 * u).toFixed(2);
    const b2 = +(3.9 * u).toFixed(2);
    ofudaFrameDefs = buildCutlerPatternDef(`${idPrefix}ofRaimon`, 'raimon', theme.accent, theme.ink, +(2.8 * u).toFixed(2), +(0.22 * u).toFixed(2));
    const bandD = `M${b1} ${b1}H${(W - b1).toFixed(2)}V${(H - b1).toFixed(2)}H${b1}ZM${b2} ${b2}V${(H - b2).toFixed(2)}H${(W - b2).toFixed(2)}V${b2}Z`;
    ofudaFrameSvg =
      `<path d="${bandD}" fill="url(#${idPrefix}ofRaimon)" fill-rule="evenodd"/>` +
      `<rect x="${b1}" y="${b1}" width="${(W - b1 * 2).toFixed(2)}" height="${(H - b1 * 2).toFixed(2)}" fill="none" stroke="${theme.ink}" stroke-width="${(0.45 * u).toFixed(2)}"/>` +
      `<rect x="${b2}" y="${b2}" width="${(W - b2 * 2).toFixed(2)}" height="${(H - b2 * 2).toFixed(2)}" fill="none" stroke="${theme.accent}" stroke-width="${(0.35 * u).toFixed(2)}"/>`;
  } else if (bStyle === 'carved') {
    const r = +(2.6 * u).toFixed(2);
    const d = `M${(m1 + r).toFixed(2)},${m1} H${(W - m1 - r).toFixed(2)} A${r},${r} 0 0,0 ${(W - m1).toFixed(2)},${(m1 + r).toFixed(2)} V${(H - m1 - r).toFixed(2)} A${r},${r} 0 0,0 ${(W - m1 - r).toFixed(2)},${(H - m1).toFixed(2)} H${(m1 + r).toFixed(2)} A${r},${r} 0 0,0 ${m1},${(H - m1 - r).toFixed(2)} V${(m1 + r).toFixed(2)} A${r},${r} 0 0,0 ${(m1 + r).toFixed(2)},${m1} Z`;
    ofudaFrameSvg =
      `<path d="${d}" fill="none" stroke="${theme.ink}" stroke-width="${(0.72 * u).toFixed(2)}"/>` +
      `<rect x="${(m2 + 0.4 * u).toFixed(2)}" y="${(m2 + 0.4 * u).toFixed(2)}" width="${(W - (m2 + 0.4 * u) * 2).toFixed(2)}" height="${(H - (m2 + 0.4 * u) * 2).toFixed(2)}" fill="none" stroke="${theme.accent}" stroke-width="${(0.32 * u).toFixed(2)}"/>`;
  } else if (bStyle === 'senja-waku') {
    // Heavy Edo Senjafuda woodblock frame (子持ち枠: thick outer sumi + fine inner rule)
    const w1 = +(2.4 * u).toFixed(2);
    const w2 = +(4.1 * u).toFixed(2);
    ofudaFrameSvg =
      `<rect x="${w1}" y="${w1}" width="${(W - w1 * 2).toFixed(2)}" height="${(H - w1 * 2).toFixed(2)}" fill="none" stroke="${theme.ink}" stroke-width="${(1.45 * u).toFixed(2)}"/>` +
      `<rect x="${w2}" y="${w2}" width="${(W - w2 * 2).toFixed(2)}" height="${(H - w2 * 2).toFixed(2)}" fill="none" stroke="${theme.ink}" stroke-width="${(0.32 * u).toFixed(2)}"/>`;
  } else if (bStyle === 'cloud-corner') {
    const corner = (tx, ty, fx, fy) =>
      `<g transform="translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${(fx * u).toFixed(2)},${(fy * u).toFixed(2)})" fill="none" stroke="${theme.accent}" stroke-width="0.48" stroke-linecap="round">` +
      `<path d="M0,5.2 Q0,1.4 2.4,1.4 Q3.4,1.4 3.4,2.4 Q3.4,3.3 2.5,3.3 Q1.8,3.3 1.8,2.6"/>` +
      `<path d="M5.2,0 Q1.4,0 1.4,2.4"/>` +
      `</g>`;
    ofudaFrameSvg =
      `<rect x="${m1}" y="${m1}" width="${(W - m1 * 2).toFixed(2)}" height="${(H - m1 * 2).toFixed(2)}" fill="none" stroke="${theme.ink}" stroke-width="${(0.55 * u).toFixed(2)}"/>` +
      corner(m1 + 0.6 * u, m1 + 0.6 * u, 1, 1) +
      corner(W - m1 - 0.6 * u, m1 + 0.6 * u, -1, 1) +
      corner(m1 + 0.6 * u, H - m1 - 0.6 * u, 1, -1) +
      corner(W - m1 - 0.6 * u, H - m1 - 0.6 * u, -1, -1);
  }

  // Inscriptions & flanking columns
  const _nk = (v) => (typeof normalizeHalfwidthKana98 === 'function' ? normalizeHalfwidthKana98(v || '') : (v || '')).trim();
  const mainText = _nk(card.ofudaText) || _nk(s.tategakiText) || _nk(s.kanjiText) || '怪獣封印';
  const rightText = (card.ofudaRightText || '').trim();
  const leftText = (card.ofudaLeftText || '').trim();
  const brandClean = (card.brandLeft || 'HAKU PRESS').trim();
  const ofudaMakerText = (card.ofudaBrandShort || '').trim() || brandClean;
  const cwClean = (card.hcColorway || s.colourway || '限定特製').trim();
  const stampGlyphs = Array.from(((card.ofudaStamp || '').trim() || (card.rakkanText || '').trim() || (s.kanjiText || '').trim() || '箔').normalize('NFC'));
  const stampChar1 = stampGlyphs[0] || '箔';
  const stampChar2 = stampGlyphs[1] || '';

  // Layout body composition
  let bodySvg = '';
  let shuinY = H * 0.48;

  if (layout === 'fuin') {
    // Yōkai Fūin-Fuda: Command crest header, dense brush spine, mystic sealing glyph at foot
    const cmdY = 12.2 * sy;
    bodySvg +=
      `<g fill="none" stroke="${theme.accent}" stroke-width="${(0.45 * u).toFixed(2)}">` +
      `<line x1="${(W * 0.22).toFixed(2)}" y1="${(cmdY - 4.4 * u).toFixed(2)}" x2="${(W * 0.78).toFixed(2)}" y2="${(cmdY - 4.4 * u).toFixed(2)}"/>` +
      `<path d="M${(cx - 5.2 * u).toFixed(2)},${(cmdY - 1.5 * u).toFixed(2)} Q${cx.toFixed(2)},${(cmdY - 4.8 * u).toFixed(2)} ${(cx + 5.2 * u).toFixed(2)},${(cmdY - 1.5 * u).toFixed(2)}"/>` +
      `<circle cx="${cx.toFixed(2)}" cy="${(cmdY - 2.3 * u).toFixed(2)}" r="${(1.1 * u).toFixed(2)}" fill="${theme.accent}" stroke="none"/>` +
      `</g>` +
      `<text x="${cx.toFixed(2)}" y="${(cmdY + 2.4 * u).toFixed(2)}" font-family="'${kFont.family}', serif" font-weight="700" font-size="${(5.4 * u).toFixed(2)}" fill="${theme.ink}" text-anchor="middle" dominant-baseline="central" letter-spacing="${(1.2 * u).toFixed(2)}">勅令</text>` +
      `<line x1="${(W * 0.2).toFixed(2)}" y1="${(cmdY + 6.4 * u).toFixed(2)}" x2="${(W * 0.8).toFixed(2)}" y2="${(cmdY + 6.4 * u).toFixed(2)}" stroke="${theme.ink}" stroke-width="${(0.38 * u).toFixed(2)}"/>`;

    const spineTop = cmdY + 10.5 * sy;
    const spineBot = stampStyle === 'hanko-bottom' ? H - 22 * sy : H - 18.5 * sy;
    bodySvg += drawVerticalCol(mainText, cx, spineTop, spineBot, 8.6 * u, theme.ink, 10, true);
    if (rightText) bodySvg += drawVerticalCol(rightText, W - 7.0 * u, spineTop + 4 * sy, spineBot - 8 * sy, 3.0 * u, theme.accent, 14);
    if (leftText) bodySvg += drawVerticalCol(leftText, 7.0 * u, spineTop + 8 * sy, spineBot - 4 * sy, 3.0 * u, theme.ink, 14);

    // Traditional sweeping brush sigil (kaō / fūin flourish) at base
    const sigY = stampStyle === 'hanko-bottom' ? H - 24 * sy : H - 10.5 * sy;
    bodySvg += `<g fill="none" stroke="${theme.ink}" stroke-width="${(0.55 * u).toFixed(2)}" stroke-linecap="round" opacity="0.88">
      <path d="M${(cx - 5.2 * u).toFixed(2)},${(sigY - 2.2 * u).toFixed(2)} Q${cx.toFixed(2)},${(sigY - 4.4 * u).toFixed(2)} ${(cx + 5.2 * u).toFixed(2)},${(sigY - 2.2 * u).toFixed(2)}"/>
      <path d="M${(cx - 4.0 * u).toFixed(2)},${sigY.toFixed(2)} H${(cx + 4.0 * u).toFixed(2)} M${cx.toFixed(2)},${(sigY - 3.6 * u).toFixed(2)} V${(sigY + 3.4 * u).toFixed(2)}"/>
      <path d="M${(cx - 3.6 * u).toFixed(2)},${(sigY + 2.2 * u).toFixed(2)} Q${cx.toFixed(2)},${(sigY + 4.4 * u).toFixed(2)} ${(cx + 4.4 * u).toFixed(2)},${(sigY + 1.4 * u).toFixed(2)}"/>
    </g>`;
    shuinY = H * 0.44;
  } else if (layout === 'talisman') {
    // Classic 3-Column Talisman: emblem top + bold center column + flanking right & left vertical annotations
    bodySvg +=
      buildCutlerEmblemSVG(card.headEmblem || 'kiku', cx, 12.2 * sy, 4.4 * u, theme.accent, theme.ink, theme.bg, s.kanjiText, s.kanjiFont) +
      `<line x1="${(W * 0.18).toFixed(2)}" y1="${(19.2 * sy).toFixed(2)}" x2="${(W * 0.82).toFixed(2)}" y2="${(19.2 * sy).toFixed(2)}" stroke="${theme.ink}" stroke-width="${(0.32 * u).toFixed(2)}" opacity="0.75"/>`;

    const colTop = 23.5 * sy;
    const colBot = stampStyle === 'hanko-bottom' ? H - 20.5 * sy : H - 9.5 * sy;
    const rCol = rightText || cwClean.slice(0, 10);
    const lCol = leftText || ofudaMakerText;
    const lColLimit = leftText ? 14 : Infinity;
    bodySvg += drawVerticalCol(mainText, cx, colTop, colBot, 8.0 * u, theme.ink, 10, true);
    bodySvg += drawVerticalCol(rCol, W - 6.8 * u, colTop + 2 * sy, colBot - 10 * sy, 2.85 * u, theme.accent, 14);
    bodySvg += drawVerticalCol(lCol, 6.8 * u, colTop + 10 * sy, colBot - 2 * sy, 2.85 * u, theme.ink, lColLimit);
    shuinY = H * 0.49;
  } else if (layout === 'senjafuda') {
    // Edo Senjafuda Collector Slip: bold top daimei cartouche + large centered Edo lettering + decorative base band
    const cartX = 5.4 * u;
    const cartY = 5.8 * u;
    const cartW = W - cartX * 2;
    const cartH = 12.5 * sy;
    const topTitle = rightText || ofudaMakerText;
    const daimeiFit = fitSvgTextToWidth(topTitle, 4.2 * u, cartW - 3 * u, 0.35 * u, 2.0 * u, kFont.family, 700);
    const daimeiTrackAttr = daimeiFit.tracking > 0 ? ` letter-spacing="${daimeiFit.tracking.toFixed(2)}"` : '';
    bodySvg +=
      `<rect x="${cartX.toFixed(2)}" y="${cartY.toFixed(2)}" width="${cartW.toFixed(2)}" height="${cartH.toFixed(2)}" fill="${theme.accent}" stroke="${theme.ink}" stroke-width="${(0.6 * u).toFixed(2)}"/>` +
      `<rect x="${(cartX + 1.0 * u).toFixed(2)}" y="${(cartY + 1.0 * u).toFixed(2)}" width="${(cartW - 2.0 * u).toFixed(2)}" height="${(cartH - 2.0 * u).toFixed(2)}" fill="none" stroke="${theme.bg}" stroke-width="${(0.28 * u).toFixed(2)}"/>` +
      `<text x="${cx.toFixed(2)}" y="${(cartY + cartH / 2 + 0.2).toFixed(2)}" font-family="'${kFont.family}', 'Dela Gothic One', serif" font-weight="700" font-size="${daimeiFit.fontSize.toFixed(2)}" fill="${theme.bg}" text-anchor="middle" dominant-baseline="central"${daimeiTrackAttr}${daimeiFit.textLengthAttr}>${escXml(topTitle)}</text>`;

    const bodyTop = cartY + cartH + 4.5 * sy;
    const bodyBot = stampStyle === 'hanko-bottom' ? H - 22 * sy : H - 12 * sy;
    bodySvg += drawVerticalCol(mainText, cx, bodyTop, bodyBot, 10.2 * u, theme.ink, 8, true);
    if (leftText) {
      const subBoxW = 5.2 * u;
      const subBoxH = Math.min(bodyBot - bodyTop - 6 * sy, 36 * sy);
      const subX = 5.4 * u;
      const subY = bodyBot - subBoxH;
      bodySvg +=
        `<rect x="${subX.toFixed(2)}" y="${subY.toFixed(2)}" width="${subBoxW.toFixed(2)}" height="${subBoxH.toFixed(2)}" fill="${theme.bg}" stroke="${theme.ink}" stroke-width="${(0.42 * u).toFixed(2)}"/>` +
        drawVerticalCol(leftText, subX + subBoxW / 2, subY + 2 * u, subY + subBoxH - 2 * u, 2.7 * u, theme.accent, 10);
    }
    shuinY = H * 0.56;
  } else {
    // Classic Minimal Sealing Strip
    bodySvg +=
      buildCutlerEmblemSVG(card.headEmblem || 'kiku', cx, 13.5 * sy, 5.0 * u, theme.accent, theme.ink, theme.bg, s.kanjiText, s.kanjiFont) +
      `<line x1="${(W * 0.2).toFixed(2)}" y1="${(21.5 * sy).toFixed(2)}" x2="${(W * 0.8).toFixed(2)}" y2="${(21.5 * sy).toFixed(2)}" stroke="${theme.ink}" stroke-width="${(0.32 * u).toFixed(2)}" opacity="0.8"/>`;
    const cTop = 25 * sy;
    const cBot = stampStyle === 'hanko-bottom' ? H - 20 * sy : H - 10 * sy;
    bodySvg += drawVerticalCol(mainText, cx, cTop, cBot, 8.4 * u, theme.ink, 12, false);
    if (rightText) bodySvg += drawVerticalCol(rightText, W - 6.5 * u, cTop + 4 * sy, cBot - 8 * sy, 2.8 * u, theme.accent, 12);
    if (leftText) bodySvg += drawVerticalCol(leftText, 6.5 * u, cTop + 8 * sy, cBot - 4 * sy, 2.8 * u, theme.ink, 12);
    shuinY = H * 0.5;
  }

  // Vermilion Shuin / Hanko stamp rendering (organic weathered over-print or clean bottom hanko)
  const filterAttr = weathered ? ` filter="url(#${idPrefix}ofShuinF)"` : '';
  const blendAttr = theme.light ? ' style="mix-blend-mode:multiply"' : '';
  const drawBigShuin = (yPos) => {
    const half = +(Math.min(W * 0.34, 11.2 * u)).toFixed(2);
    const inH = +(half - 1.15 * u).toFixed(2);
    const glyphMarkup = stampChar2
      ? `<line x1="0" y1="${(-inH).toFixed(2)}" x2="0" y2="${inH.toFixed(2)}" stroke="${theme.stampBg}" stroke-width="${(0.35 * u).toFixed(2)}" opacity="0.7"/>` +
        `<text x="${(inH * 0.46).toFixed(2)}" y="0.3" font-family="'${kFont.family}', serif" font-weight="700" font-size="${(half * 0.82).toFixed(2)}" fill="${theme.stampBg}" text-anchor="middle" dominant-baseline="central">${escXml(stampChar1)}</text>` +
        `<text x="${(-inH * 0.46).toFixed(2)}" y="0.3" font-family="'${kFont.family}', serif" font-weight="700" font-size="${(half * 0.82).toFixed(2)}" fill="${theme.stampBg}" text-anchor="middle" dominant-baseline="central">${escXml(stampChar2)}</text>`
      : `<text x="0" y="0.4" font-family="'${kFont.family}', serif" font-weight="700" font-size="${(half * 1.28).toFixed(2)}" fill="${theme.stampBg}" text-anchor="middle" dominant-baseline="central">${escXml(stampChar1)}</text>`;
    return `<g id="${idPrefix}of-shuin" transform="translate(${cx.toFixed(2)},${yPos.toFixed(2)}) rotate(-2.5)" opacity="${weathered ? '0.82' : '0.9'}"${blendAttr}${filterAttr}>
      <rect x="${(-half).toFixed(2)}" y="${(-half).toFixed(2)}" width="${(half * 2).toFixed(2)}" height="${(half * 2).toFixed(2)}" rx="${(0.9 * u).toFixed(2)}" fill="none" stroke="${theme.stampBg}" stroke-width="${(1.15 * u).toFixed(2)}"/>
      <rect x="${(-inH).toFixed(2)}" y="${(-inH).toFixed(2)}" width="${(inH * 2).toFixed(2)}" height="${(inH * 2).toFixed(2)}" fill="none" stroke="${theme.stampBg}" stroke-width="${(0.32 * u).toFixed(2)}"/>
      ${glyphMarkup}
    </g>`;
  };

  let stampSvg = '';
  if (stampStyle === 'shuin-center') {
    stampSvg = drawBigShuin(shuinY);
  } else if (stampStyle === 'shuin-dual') {
    const topSealY = layout === 'senjafuda' ? 24 * sy : 26.5 * sy;
    const rx = +(3.4 * u).toFixed(2);
    const ry = +(5.0 * u).toFixed(2);
    stampSvg =
      `<g transform="translate(${cx.toFixed(2)},${topSealY.toFixed(2)}) rotate(2)" opacity="${weathered ? '0.78' : '0.88'}"${blendAttr}${filterAttr}>
        <ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="none" stroke="${theme.stampBg}" stroke-width="${(0.75 * u).toFixed(2)}"/>
        <text x="0" y="0.2" font-family="'${kFont.family}', serif" font-weight="700" font-size="${(3.8 * u).toFixed(2)}" fill="${theme.stampBg}" text-anchor="middle" dominant-baseline="central">${escXml(stampChar1)}</text>
      </g>` + drawBigShuin(H * 0.58);
  } else if (stampStyle === 'hanko-bottom') {
    const hHalf = +(4.5 * u).toFixed(2);
    const hIn = +(3.7 * u).toFixed(2);
    const hy = H - 12.2 * sy;
    stampSvg = `<g id="${idPrefix}of-hanko" transform="translate(${cx.toFixed(2)},${hy.toFixed(2)})"${filterAttr}>
      <rect x="${(-hHalf).toFixed(2)}" y="${(-hHalf).toFixed(2)}" width="${(hHalf * 2).toFixed(2)}" height="${(hHalf * 2).toFixed(2)}" rx="${(0.8 * u).toFixed(2)}" fill="${theme.stampBg}"/>
      <rect x="${(-hIn).toFixed(2)}" y="${(-hIn).toFixed(2)}" width="${(hIn * 2).toFixed(2)}" height="${(hIn * 2).toFixed(2)}" fill="none" stroke="${theme.stampFg}" stroke-width="${(0.3 * u).toFixed(2)}"/>
      <text x="0" y="0.3" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="${(5.2 * u).toFixed(2)}" fill="${theme.stampFg}" text-anchor="middle" dominant-baseline="central">${escXml(stampChar1)}</text>
    </g>`;
  }

  const paperGrainLayer = weathered
    ? `<rect x="${bgX}" y="${bgY}" width="${bgW}" height="${bgH}" filter="url(#${idPrefix}ofPaperF)" opacity="0.09" pointer-events="none"/>`
    : '';

  const foldGuideSvg =
    includeGuides && foldY !== null
      ? `<g id="${idPrefix}of-fold-guide" pointer-events="none">
          <line x1="${bgX}" y1="${foldY}" x2="${bgX + bgW}" y2="${foldY}" stroke="#d97706" stroke-width="0.45" stroke-dasharray="1.8,1.0"/>
          <rect x="${(cx - 10.5).toFixed(2)}" y="${(foldY - 2.3).toFixed(2)}" width="21" height="4.6" rx="0.8" fill="#1d1b18" opacity="0.86"/>
          <text x="${cx.toFixed(2)}" y="${(foldY + 0.1).toFixed(2)}" font-family="'IBM Plex Mono', monospace" font-size="2.0" font-weight="700" fill="#fde68a" text-anchor="middle" dominant-baseline="central">FOLD · ${Math.round(foldY)}mm</text>
        </g>`
      : '';

  const guidesSvg = includeGuides
    ? `<g id="${idPrefix}of-guides" pointer-events="none">
        ${useBleed ? `<rect x="-2.8" y="-2.8" width="${W + 5.6}" height="${H + 5.6}" fill="none" stroke="#ef4444" stroke-width="0.22" stroke-dasharray="1.4,0.9"/>` : ''}
        <rect x="0.2" y="0.2" width="${(W - 0.4).toFixed(1)}" height="${(H - 0.4).toFixed(1)}" fill="none" stroke="#00ebff" stroke-width="0.25" stroke-dasharray="1.5,1"/>
      </g>${foldGuideSvg}`
    : '';

  const cutContourSvg = includeCutContour
    ? `<g id="CutContour"><rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="#EC008C" stroke-width="0.2"/></g>`
    : '';

  const vb = useBleed ? `-3 -3 ${W + 6} ${H + 6}` : `0 0 ${W} ${H}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${widthAttr}" height="${heightAttr}">
    <defs>${patDef}${ofudaFrameDefs}${weatherDefs}</defs>
    ${showPaper ? `<rect x="${bgX}" y="${bgY}" width="${bgW}" height="${bgH}" fill="${theme.bg}"/>${unryuLayer}${card.pattern !== 'none' ? `<rect x="${bgX}" y="${bgY}" width="${bgW}" height="${bgH}" fill="url(#${idPrefix}ofPat)" opacity="0.14"/>` : ''}${paperGrainLayer}` : ''}
    ${showInk ? `${ofudaFrameSvg}${bodySvg}` : ''}
    ${showStamp ? stampSvg : ''}
    ${cutContourSvg}
    ${useBleed && includeCropMarks ? buildRectCropMarksSVG(0, 0, W, H, foldY) : ''}
    ${guidesSvg}
  </svg>`;
}


// ==========================================================================
// Tuck-Box & Blind-Box Flat Dieline + 3D Isometric Preview Renderer (v40.99)
// ==========================================================================
const TUCK_BOX_PRESETS99 = {
  cube100: { w: 100, d: 100, h: 100, label: '100×100×100mm (Sofubi Cube)' },
  mini70: { w: 70, d: 70, h: 70, label: '70×70×70mm (Mini Blind-Box)' },
  tall80: { w: 80, d: 80, h: 100, label: '80×80×100mm (Tall Display)' },
  tall90: { w: 90, d: 90, h: 120, label: '90×90×120mm (Collector Box)' },
};

function getTuckBoxDims99(c = card) {
  const preset = (c && c.boxPreset99) || 'cube100';
  const clampMm = (v, fb) => Math.max(40, Math.min(160, Math.round(Number(v) || fb)));
  if (preset !== 'custom' && TUCK_BOX_PRESETS99[preset]) {
    const p = TUCK_BOX_PRESETS99[preset];
    return { preset, w: p.w, d: p.d, h: p.h, label: p.label };
  }
  const w = clampMm(c?.boxW99, 100);
  const d = clampMm(c?.boxD99, 100);
  const h = clampMm(c?.boxH99, 100);
  return { preset: 'custom', w, d, h, label: `${w}×${d}×${h}mm (Custom)` };
}

function getTuckBoxTheme99(c = card, s = stickers[ui.activeIdx] || stickers[0]) {
  const key = (c && c.boxStock99) || 'washi';
  if (key === 'match') {
    const cc = typeof getCardColors === 'function' ? getCardColors(s) : null;
    if (cc) {
      return {
        bg: cc.baseBg || '#f2e7d2',
        panelBg: cc.panelBg || cc.baseBg || '#faf5ea',
        ink: cc.textCol || '#1d1b18',
        accent: cc.accent || '#a82c1f',
        gold: cc.gold || '#b8944a',
        pat: cc.patInk || '#7a6952',
      };
    }
  }
  const map = {
    washi: { bg: '#f2e7d2', panelBg: '#faf5ea', ink: '#1d1b18', accent: '#a82c1f', gold: '#b8944a', pat: '#8f7958' },
    kraft: { bg: '#c8b087', panelBg: '#d8c39d', ink: '#221a12', accent: '#992a1e', gold: '#7a5926', pat: '#5e4628' },
    sumi: { bg: '#1b1a18', panelBg: '#262421', ink: '#f6efdf', accent: '#d9483b', gold: '#e0b868', pat: '#6b6254' },
    vermilion: { bg: '#a82c1f', panelBg: '#8c2218', ink: '#fff7e6', accent: '#f5d98a', gold: '#f5d98a', pat: '#5c140e' },
    aizome: { bg: '#1c3554', panelBg: '#142842', ink: '#f4f0e4', accent: '#e0b868', gold: '#e0b868', pat: '#466a94' },
  };
  return map[key] || map.washi;
}

function getTuckBoxFlatMetrics99(c = card) {
  const dims = getTuckBoxDims99(c);
  const W = dims.w;
  const D = dims.d;
  const H = dims.h;
  const glue = 14;
  const tuck = Math.max(14, Math.min(20, Math.round(D * 0.2)));
  const dust = Math.max(22, Math.min(Math.round(D * 0.62), Math.round(W * 0.46)));
  const xGlue = 0;
  const xLeft = glue;
  const xFront = glue + D;
  const xRight = glue + D + W;
  const xBack = glue + 2 * D + W;
  const flatW = glue + 2 * D + 2 * W;
  const yTopTuck = 0;
  const yTopLid = tuck;
  const yBody = tuck + D;
  const yBotLid = yBody + H;
  const yBotTuck = yBotLid + D;
  const flatH = yBotTuck + tuck;
  return { ...dims, glue, tuck, dust, xGlue, xLeft, xFront, xRight, xBack, yTopTuck, yTopLid, yBody, yBotLid, yBotTuck, flatW, flatH };
}

function buildTuckBoxQrSvg99(url, x, y, size, fg, bg) {
  if (!url || typeof getQrMatrix !== 'function') return '';
  try {
    const mat = getQrMatrix(url, 'M');
    const n = mat.length;
    const pad = +(size * 0.08).toFixed(2);
    const cell = (size - pad * 2) / n;
    let d = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (mat[r][c]) {
          const rx = (x + pad + c * cell).toFixed(2);
          const ry = (y + pad + r * cell).toFixed(2);
          const cw = (cell + 0.04).toFixed(2);
          d += `M${rx},${ry}h${cw}v${cw}h-${cw}z`;
        }
      }
    }
    return `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" rx="1.2" fill="${bg}"/><path d="${d}" fill="${fg}"/>`;
  } catch {
    return '';
  }
}

function renderTuckBoxDielineSVG(idPrefix, opts = {}) {
  const {
    includeGuides = true,
    includeBleed = false,
    includeCutContour = true,
    widthAttr = '100%',
    heightAttr = '100%',
    plate26 = null,
  } = opts;
  const s = plate26 || stickers[ui.activeIdx] || stickers[0];
  const m = getTuckBoxFlatMetrics99(card);
  const th = getTuckBoxTheme99(card, s);
  const { w: W, d: D, h: H, glue, tuck, dust, xLeft, xFront, xRight, xBack, yTopLid, yBody, yBotLid, flatW, flatH } = m;
  const useBleed = !!includeBleed;
  const b = useBleed ? 3 : 0;
  const pad = includeGuides ? 12 : b;
  const vbX = -pad;
  const vbY = -pad;
  const vbW = flatW + pad * 2;
  const vbH = flatH + pad * 2;

  const _nk = (v) => (typeof normalizeHalfwidthKana98 === 'function' ? normalizeHalfwidthKana98(v || '') : (v || '')).trim();
  const titleStr = _nk(s?.titleText || 'KUBI');
  const jpStr = _nk(s?.jpName29 || s?.tategakiText || s?.kanjiText || '首');
  const kanjiGlyph = Array.from((s?.kanjiText || '首').trim())[0] || '首';
  const brandStr = _nk(card.brandLeft || 'BAD PULL TOYS');
  const badgeStr = `${s?.badgePrefix || 'No.'}${s?.badgeNum || '01'}`;
  const artUrl = typeof getStickerArtUrl === 'function' ? getStickerArtUrl(s) : '';

  const tFont = findFont(s?.titleFont || 'Anton', TITLE_FONTS);
  const kFont = findFont(s?.kanjiFont || 'Yuji Boku', KANJI_FONTS);
  const hFont = findFont(card.headFont || 'Anton', TITLE_FONTS);

  const patDef =
    card.boxPattern99 !== false && card.pattern && card.pattern !== 'none'
      ? buildCutlerPatternDef(`${idPrefix}boxPat`, card.pattern, th.pat, 'none', 14, 0.9)
      : '';

  // Outer reverse-tuck-end dieline path (clockwise from top-left of glue flap)
  const gTap = 3;
  const dTap = Math.min(7, dust * 0.2);
  const rT = Math.min(6, tuck * 0.42);
  const dustTopY = yBody - dust;
  const dustBotY = yBody + H + dust;
  const cutPath = [
    // Glue flap left edge -> up to left dust flap
    `M 0,${yBody + gTap}`,
    `L ${xLeft},${yBody}`,
    // Left top dust flap
    `L ${xLeft + dTap},${dustTopY}`,
    `L ${xFront - dTap},${dustTopY}`,
    `L ${xFront},${yBody}`,
    // Front top edge (with subtle 12mm thumb-notch arc in center)
    `L ${xFront + W / 2 - 6},${yBody}`,
    `A 6,4 0 0 0 ${xFront + W / 2 + 6},${yBody}`,
    `L ${xRight},${yBody}`,
    // Right top dust flap
    `L ${xRight + dTap},${dustTopY}`,
    `L ${xBack - dTap},${dustTopY}`,
    `L ${xBack},${yBody}`,
    // Back top lid + top tuck flap
    `L ${xBack},${yTopLid}`,
    `L ${xBack},${rT}`,
    `Q ${xBack},0 ${xBack + rT},0`,
    `L ${flatW - rT},0`,
    `Q ${flatW},0 ${flatW},${rT}`,
    `L ${flatW},${yTopLid}`,
    // Right outer edge of Back panel down to bottom
    `L ${flatW},${yBody + H}`,
    // Back bottom edge left to Right Side
    `L ${xBack},${yBody + H}`,
    // Right bottom dust flap
    `L ${xBack - dTap},${dustBotY}`,
    `L ${xRight + dTap},${dustBotY}`,
    `L ${xRight},${yBody + H}`,
    // Front bottom lid + bottom tuck flap
    `L ${xRight},${yBotLid + D}`,
    `L ${xRight},${flatH - rT}`,
    `Q ${xRight},${flatH} ${xRight - rT},${flatH}`,
    `L ${xFront + rT},${flatH}`,
    `Q ${xFront},${flatH} ${xFront},${flatH - rT}`,
    `L ${xFront},${yBody + H}`,
    // Left bottom dust flap
    `L ${xFront - dTap},${dustBotY}`,
    `L ${xLeft + dTap},${dustBotY}`,
    `L ${xLeft},${yBody + H}`,
    // Glue flap bottom taper back to start
    `L 0,${yBody + H - gTap}`,
    'Z',
  ].join(' ');

  // Cyan score / crease fold lines
  const scoreLines = [
    // Vertical body folds
    `M ${xLeft},${yBody} V ${yBody + H}`,
    `M ${xFront},${yBody} V ${yBody + H}`,
    `M ${xRight},${yBody} V ${yBody + H}`,
    `M ${xBack},${yBody} V ${yBody + H}`,
    // Top folds (dust flaps + top lid + top tuck)
    `M ${xLeft},${yBody} H ${xFront}`,
    `M ${xRight},${yBody} H ${flatW}`,
    `M ${xBack},${yTopLid} H ${flatW}`,
    // Bottom folds (dust flaps + bottom lid + bottom tuck)
    `M ${xLeft},${yBody + H} H ${xBack}`,
    `M ${xFront},${yBotLid + D} H ${xRight}`,
  ].join(' ');

  // Clip path for panel artwork (extends by 3mm if bleed is enabled)
  const bgRect = useBleed
    ? `<rect x="${-b}" y="${-b}" width="${flatW + b * 2}" height="${flatH + b * 2}" fill="${th.bg}"/>`
    : `<path d="${cutPath}" fill="${th.bg}"/>`;

  const patOverlay = patDef
    ? useBleed
      ? `<rect x="${-b}" y="${-b}" width="${flatW + b * 2}" height="${flatH + b * 2}" fill="url(#${idPrefix}boxPat)" opacity="0.16"/>`
      : `<path d="${cutPath}" fill="url(#${idPrefix}boxPat)" opacity="0.16"/>`
    : '';

  // Front panel artwork (xFront, yBody, W, H)
  const fPad = Math.max(5, Math.min(8, W * 0.075));
  const winW = +(W - fPad * 2).toFixed(2);
  const winH = +(H * 0.56).toFixed(2);
  const winX = +(xFront + fPad).toFixed(2);
  const winY = +(yBody + H * 0.24).toFixed(2);
  const showWindow = !!card.boxWindow99;
  const frontCenterSvg = showWindow
    ? `<rect x="${winX}" y="${winY}" width="${winW}" height="${winH}" rx="4" fill="#ffffff" fill-opacity="0.72" stroke="#EC008C" stroke-width="0.4"/>
       <text x="${(xFront + W / 2).toFixed(2)}" y="${(winY + winH / 2).toFixed(2)}" font-family="'IBM Plex Mono', monospace" font-size="3.2" font-weight="700" fill="#EC008C" text-anchor="middle" dominant-baseline="central">DIE-CUT WINDOW</text>`
    : `<rect x="${winX}" y="${winY}" width="${winW}" height="${winH}" rx="2.5" fill="${th.panelBg}" stroke="${th.gold}" stroke-width="0.6"/>
       ${artUrl ? `<image href="${escXml(artUrl)}" x="${(winX + 3).toFixed(2)}" y="${(winY + 3).toFixed(2)}" width="${(winW - 6).toFixed(2)}" height="${(winH - 6).toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>` : ''}`;

  const frontTitleFs = Math.min(11, Math.max(5.5, (W * 0.78) / Math.max(4, titleStr.length * 0.62)));
  const frontPanelSvg = `
    <g id="${idPrefix}panel-front">
      <rect x="${(xFront + 3.2).toFixed(2)}" y="${(yBody + 3.2).toFixed(2)}" width="${(W - 6.4).toFixed(2)}" height="${(H - 6.4).toFixed(2)}" fill="none" stroke="${th.gold}" stroke-width="0.55"/>
      <text x="${(xFront + W / 2).toFixed(2)}" y="${(yBody + 10.5).toFixed(2)}" font-family="'${hFont.family}', 'Dela Gothic One', sans-serif" font-weight="${hFont.weight}" font-size="${Math.min(4.6, W * 0.052).toFixed(2)}" fill="${th.accent}" text-anchor="middle" letter-spacing="0.45">${escXml(brandStr)}</text>
      <text x="${(xFront + W / 2).toFixed(2)}" y="${(yBody + 19.5).toFixed(2)}" font-family="'${tFont.family}', 'Dela Gothic One', sans-serif" font-weight="${tFont.weight}" font-size="${frontTitleFs.toFixed(2)}" fill="${th.ink}" text-anchor="middle" letter-spacing="0.3">${escXml(titleStr)}</text>
      ${frontCenterSvg}
      <rect x="${(xFront + fPad).toFixed(2)}" y="${(yBody + H - 14.5).toFixed(2)}" width="${(W - fPad * 2).toFixed(2)}" height="8.5" rx="1.2" fill="${th.accent}"/>
      <text x="${(xFront + W / 2).toFixed(2)}" y="${(yBody + H - 10.2).toFixed(2)}" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="3.4" font-weight="700" fill="#fffaf0" text-anchor="middle" dominant-baseline="central" letter-spacing="0.35">${escXml(badgeStr)} · ${escXml(jpStr.slice(0, 8))}</text>
    </g>`;

  // Side panels (Left & Right) — Vertical Japanese tategaki spine + vermilion hanko stamp
  const buildSidePanel = (sx, sideTag) => {
    const chars = Array.from(jpStr.normalize('NFC')).slice(0, 7);
    const fs = Math.min(8.5, Math.max(4.5, (H * 0.52) / Math.max(3, chars.length)));
    const startY = yBody + H * 0.24;
    const step = (H * 0.48) / Math.max(1, chars.length);
    const colSvg = chars
      .map((ch, idx) => {
        const cy = startY + idx * step;
        const tf = typeof tategakiGlyphTransform === 'function' ? tategakiGlyphTransform(ch, sx + D / 2, cy, fs) : '';
        return `<text${tf ? ` transform="${tf}"` : ''} x="${(sx + D / 2).toFixed(2)}" y="${cy.toFixed(2)}" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="${fs.toFixed(2)}" fill="${th.ink}" text-anchor="middle" dominant-baseline="central">${escXml(ch)}</text>`;
      })
      .join('');
    return `<g id="${idPrefix}panel-${sideTag}">
      <rect x="${(sx + 3.5).toFixed(2)}" y="${(yBody + 3.5).toFixed(2)}" width="${(D - 7).toFixed(2)}" height="${(H - 7).toFixed(2)}" fill="none" stroke="${th.gold}" stroke-width="0.45" opacity="0.8"/>
      <text x="${(sx + D / 2).toFixed(2)}" y="${(yBody + 10.5).toFixed(2)}" font-family="'IBM Plex Mono', monospace" font-size="2.9" font-weight="700" fill="${th.accent}" text-anchor="middle" letter-spacing="0.3">${escXml(badgeStr)}</text>
      ${colSvg}
      <rect x="${(sx + D / 2 - 5.5).toFixed(2)}" y="${(yBody + H - 18).toFixed(2)}" width="11" height="11" rx="1.4" fill="${th.accent}"/>
      <text x="${(sx + D / 2).toFixed(2)}" y="${(yBody + H - 12.5).toFixed(2)}" font-family="'${kFont.family}', serif" font-size="6.4" font-weight="700" fill="#fffaf0" text-anchor="middle" dominant-baseline="central">${escXml(kanjiGlyph)}</text>
    </g>`;
  };

  // Back panel (xBack, yBody, W, H) — Title, lore snippet, vector QR, and footer
  const loreRaw = (card.backLore || '').trim() || (s?.uraLore || '').trim() || `${titleStr} — Official Sofubi Collector Release by ${brandStr}.`;
  const loreWords = loreRaw.replace(/\s+/g, ' ').trim();
  const maxC = Math.max(18, Math.round(W * 0.34));
  const bLines = [];
  for (let pos = 0; pos < loreWords.length && bLines.length < 4; pos += maxC) {
    bLines.push(loreWords.slice(pos, pos + maxC).trim());
  }
  const qrSz = Math.min(24, W * 0.34, H * 0.3);
  const backQrSvg =
    card.showQr && card.qrUrl?.trim()
      ? buildTuckBoxQrSvg99(card.qrUrl.trim(), xBack + (W - qrSz) / 2, yBody + H - qrSz - 14, qrSz, card.qrFgCol || '#0c0d10', card.qrBgCol || '#ffffff')
      : '';
  const backPanelSvg = `
    <g id="${idPrefix}panel-back">
      <rect x="${(xBack + 3.2).toFixed(2)}" y="${(yBody + 3.2).toFixed(2)}" width="${(W - 6.4).toFixed(2)}" height="${(H - 6.4).toFixed(2)}" fill="none" stroke="${th.gold}" stroke-width="0.5"/>
      <text x="${(xBack + W / 2).toFixed(2)}" y="${(yBody + 11).toFixed(2)}" font-family="'${hFont.family}', 'Dela Gothic One', sans-serif" font-weight="${hFont.weight}" font-size="${Math.min(5, W * 0.056).toFixed(2)}" fill="${th.ink}" text-anchor="middle" letter-spacing="0.4">${escXml(brandStr)}</text>
      <line x1="${(xBack + 8).toFixed(2)}" y1="${(yBody + 14.5).toFixed(2)}" x2="${(xBack + W - 8).toFixed(2)}" y2="${(yBody + 14.5).toFixed(2)}" stroke="${th.gold}" stroke-width="0.4"/>
      ${bLines
        .map(
          (ln, i) =>
            `<text x="${(xBack + W / 2).toFixed(2)}" y="${(yBody + 21 + i * 4.4).toFixed(2)}" font-family="'IBM Plex Sans', 'Dela Gothic One', sans-serif" font-size="2.9" fill="${th.ink}" text-anchor="middle" opacity="0.88">${escXml(ln)}</text>`
        )
        .join('')}
      ${backQrSvg}
      <text x="${(xBack + W / 2).toFixed(2)}" y="${(yBody + H - 6.5).toFixed(2)}" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="2.4" fill="${th.ink}" text-anchor="middle" opacity="0.72">${escXml((card.footerText || brandStr).slice(0, 36))}</text>
    </g>`;

  // Top Lid (xBack, yTopLid, W, D) + optional Ofuda Sealing Strip alignment zone
  const od = typeof getOfudaDims === 'function' ? getOfudaDims(card) : { w: 30, h: 110 };
  const ofStripW = Math.min(W - 8, od.w);
  const ofTopZone =
    card.boxOfudaGuide99 !== false && includeGuides
      ? `<rect x="${(xBack + (W - ofStripW) / 2).toFixed(2)}" y="${(yTopLid + 2).toFixed(2)}" width="${ofStripW.toFixed(2)}" height="${(D - 4).toFixed(2)}" fill="rgba(200,55,40,0.08)" stroke="#c83728" stroke-width="0.35" stroke-dasharray="1.8,1.2"/>
         <text x="${(xBack + W / 2).toFixed(2)}" y="${(yTopLid + 6.5).toFixed(2)}" font-family="'IBM Plex Mono', 'Dela Gothic One', monospace" font-size="2.3" font-weight="700" fill="#c83728" text-anchor="middle">OFUDA ZONE (${od.w}mm)</text>`
      : '';
  const topLidSvg = `
    <g id="${idPrefix}panel-top">
      <rect x="${(xBack + 3.5).toFixed(2)}" y="${(yTopLid + 3.5).toFixed(2)}" width="${(W - 7).toFixed(2)}" height="${(D - 7).toFixed(2)}" fill="none" stroke="${th.gold}" stroke-width="0.45"/>
      <g transform="rotate(180 ${(xBack + W / 2).toFixed(2)} ${(yTopLid + D / 2).toFixed(2)})">
        <text x="${(xBack + W / 2).toFixed(2)}" y="${(yTopLid + D / 2 - 4).toFixed(2)}" font-family="'${hFont.family}', 'Dela Gothic One', sans-serif" font-weight="${hFont.weight}" font-size="${Math.min(6.2, W * 0.068).toFixed(2)}" fill="${th.ink}" text-anchor="middle">${escXml(brandStr)}</text>
        <text x="${(xBack + W / 2).toFixed(2)}" y="${(yTopLid + D / 2 + 5.5).toFixed(2)}" font-family="'${kFont.family}', serif" font-size="6.8" font-weight="700" fill="${th.accent}" text-anchor="middle">${escXml(kanjiGlyph)}</text>
      </g>
      ${ofTopZone}
    </g>`;

  // Bottom Lid (xFront, yBotLid, W, D)
  const botLidSvg = `
    <g id="${idPrefix}panel-bottom">
      <text x="${(xFront + W / 2).toFixed(2)}" y="${(yBotLid + D / 2 - 2).toFixed(2)}" font-family="'IBM Plex Mono', monospace" font-size="2.8" font-weight="700" fill="${th.ink}" text-anchor="middle" opacity="0.72">${escXml(brandStr)}</text>
      <text x="${(xFront + W / 2).toFixed(2)}" y="${(yBotLid + D / 2 + 3.5).toFixed(2)}" font-family="'IBM Plex Mono', monospace" font-size="2.4" fill="${th.ink}" text-anchor="middle" opacity="0.58">${W}×${D}×${H} mm · ${escXml(card.hcColorway || '1ST COLOR')}</text>
    </g>`;

  const guidesLayer = includeGuides
    ? `<g id="${idPrefix}dieline-guides" font-family="'IBM Plex Mono', monospace" font-size="2.8" font-weight="700" text-anchor="middle">
        <text x="${(glue / 2).toFixed(1)}" y="${(yBody + H / 2).toFixed(1)}" transform="rotate(-90 ${(glue / 2).toFixed(1)} ${(yBody + H / 2).toFixed(1)})" fill="#00a6d6">GLUE FLAP (${glue}mm)</text>
        <text x="${(xFront + W / 2).toFixed(1)}" y="${(yBody - 2.2).toFixed(1)}" fill="#1d1b18">FRONT (${W}×${H}mm)</text>
        <text x="${(xBack + W / 2).toFixed(1)}" y="${(-3.2).toFixed(1)}" fill="#1d1b18">TOP TUCK (${tuck}mm) + LID (${W}×${D}mm)</text>
        <text x="${(flatW / 2).toFixed(1)}" y="${(flatH + 8.5).toFixed(1)}" fill="#5c5347">FLAT SHEET: ${flatW} × ${flatH} mm${useBleed ? ` (+3mm bleed = ${flatW + 6}×${flatH + 6}mm)` : ''} · MAGENTA = CUT · CYAN = SCORE</text>
      </g>`
    : '';

  const cutAndScoreSvg = includeCutContour
    ? `<g id="${idPrefix}score-lines" fill="none" stroke="#00A6D6" stroke-width="0.35" stroke-dasharray="2.4,1.6"><path d="${scoreLines}"/></g>
       <g id="${idPrefix}cut-contour" fill="none" stroke="#EC008C" stroke-width="0.45"><path d="${cutPath}"/></g>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vbX} ${vbY} ${vbW} ${vbH}" width="${widthAttr}" height="${heightAttr}">
    <defs>${patDef}</defs>
    ${includeGuides ? `<rect x="${vbX}" y="${vbY}" width="${vbW}" height="${vbH}" fill="#ffffff"/>` : ''}
    ${bgRect}
    ${patOverlay}
    ${topLidSvg}
    ${buildSidePanel(xLeft, 'left')}
    ${frontPanelSvg}
    ${buildSidePanel(xRight, 'right')}
    ${backPanelSvg}
    ${botLidSvg}
    ${cutAndScoreSvg}
    ${guidesLayer}
  </svg>`;
}

function renderTuckBox3dPreviewSVG(idPrefix, c = card, s = stickers[ui.activeIdx] || stickers[0]) {
  const dims = getTuckBoxDims99(c);
  const th = getTuckBoxTheme99(c, s);
  const scale = 2.15 / (Math.max(dims.w, dims.d, dims.h) / 100);
  const bw = dims.w * scale;
  const bh = dims.h * scale;
  const dx = dims.d * scale * 0.44;
  const dy = -dims.d * scale * 0.34;
  const bx = 250 - (bw + dx) / 2;
  const by = 275 - (bh + dy) / 2;

  const _nk = (v) => (typeof normalizeHalfwidthKana98 === 'function' ? normalizeHalfwidthKana98(v || '') : (v || '')).trim();
  const titleStr = _nk(s?.titleText || 'KUBI');
  const brandStr = _nk(c.brandLeft || 'BAD PULL TOYS');
  const kanjiGlyph = Array.from((s?.kanjiText || '首').trim())[0] || '首';
  const artUrl = typeof getStickerArtUrl === 'function' ? getStickerArtUrl(s) : '';

  const topPts = `${bx},${by} ${bx + dx},${by + dy} ${bx + bw + dx},${by + dy} ${bx + bw},${by}`;
  const sidePts = `${bx + bw},${by} ${bx + bw + dx},${by + dy} ${bx + bw + dx},${by + bh + dy} ${bx + bw},${by + bh}`;
  const shadowPts = `${bx + 14},${by + bh + 16} ${bx + bw + 14},${by + bh + 16} ${bx + bw + dx + 26},${by + bh + dy + 16} ${bx + dx + 14},${by + bh + dy + 16}`;

  const ofDims = typeof getOfudaDims === 'function' ? getOfudaDims(c) : { w: 30, h: 110 };
  const ofW = Math.min(bw * 0.38, Math.max(36, (ofDims.w / dims.w) * bw));
  const ofX = bx + (bw - ofW) / 2;
  const ofTopPts = `${ofX},${by} ${ofX + dx * 0.62},${by + dy * 0.62} ${ofX + ofW + dx * 0.62},${by + dy * 0.62} ${ofX + ofW},${by}`;
  const ofudaWrap =
    c.boxOfudaGuide99 !== false
      ? `<g opacity="0.96">
          <polygon points="${ofTopPts}" fill="#f5ecd6" stroke="#1d1b18" stroke-width="1.4"/>
          <rect x="${ofX.toFixed(1)}" y="${by.toFixed(1)}" width="${ofW.toFixed(1)}" height="${(bh * 0.56).toFixed(1)}" fill="#faf3e0" stroke="#1d1b18" stroke-width="1.6"/>
          <rect x="${(ofX + 4).toFixed(1)}" y="${(by + 4).toFixed(1)}" width="${(ofW - 8).toFixed(1)}" height="${(bh * 0.56 - 8).toFixed(1)}" fill="none" stroke="#c83728" stroke-width="1"/>
          <circle cx="${(ofX + ofW / 2).toFixed(1)}" cy="${(by + bh * 0.28).toFixed(1)}" r="${Math.min(18, ofW * 0.3).toFixed(1)}" fill="#c83728" opacity="0.85"/>
          <text x="${(ofX + ofW / 2).toFixed(1)}" y="${(by + bh * 0.28 + 1).toFixed(1)}" font-family="serif" font-size="${Math.min(18, ofW * 0.36).toFixed(1)}" font-weight="700" fill="#fffaf0" text-anchor="middle" dominant-baseline="central">${escXml(kanjiGlyph)}</text>
        </g>`
      : '';

  const frontInner = c.boxWindow99
    ? `<rect x="${(bx + 18).toFixed(1)}" y="${(by + bh * 0.24).toFixed(1)}" width="${(bw - 36).toFixed(1)}" height="${(bh * 0.54).toFixed(1)}" rx="10" fill="#e9eef5" stroke="#1d1b18" stroke-width="2"/>
       ${artUrl ? `<image href="${escXml(artUrl)}" x="${(bx + 26).toFixed(1)}" y="${(by + bh * 0.27).toFixed(1)}" width="${(bw - 52).toFixed(1)}" height="${(bh * 0.48).toFixed(1)}" preserveAspectRatio="xMidYMid meet" opacity="0.88"/>` : ''}
       <path d="M${(bx + 24).toFixed(1)},${(by + bh * 0.28).toFixed(1)} L${(bx + 54).toFixed(1)},${(by + bh * 0.28).toFixed(1)} L${(bx + 24).toFixed(1)},${(by + bh * 0.5).toFixed(1)} Z" fill="#ffffff" opacity="0.45"/>`
    : `<rect x="${(bx + 16).toFixed(1)}" y="${(by + bh * 0.24).toFixed(1)}" width="${(bw - 32).toFixed(1)}" height="${(bh * 0.54).toFixed(1)}" rx="5" fill="${th.panelBg}" stroke="${th.gold}" stroke-width="1.6"/>
       ${artUrl ? `<image href="${escXml(artUrl)}" x="${(bx + 22).toFixed(1)}" y="${(by + bh * 0.27).toFixed(1)}" width="${(bw - 44).toFixed(1)}" height="${(bh * 0.48).toFixed(1)}" preserveAspectRatio="xMidYMid meet"/>` : ''}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="100%" height="100%">
    <polygon points="${shadowPts}" fill="rgba(20,12,6,0.22)"/>
    <polygon points="${topPts}" fill="${shadeHex20(th.bg, 0.08)}" stroke="${th.ink}" stroke-width="2"/>
    <polygon points="${sidePts}" fill="${shadeHex20(th.bg, -0.14)}" stroke="${th.ink}" stroke-width="2"/>
    <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="${th.bg}" stroke="${th.ink}" stroke-width="2"/>
    <rect x="${(bx + 7).toFixed(1)}" y="${(by + 7).toFixed(1)}" width="${(bw - 14).toFixed(1)}" height="${(bh - 14).toFixed(1)}" fill="none" stroke="${th.gold}" stroke-width="1.2"/>
    <text x="${(bx + bw / 2).toFixed(1)}" y="${(by + 24).toFixed(1)}" font-family="sans-serif" font-weight="700" font-size="11" fill="${th.accent}" text-anchor="middle" letter-spacing="1.2">${escXml(brandStr)}</text>
    <text x="${(bx + bw / 2).toFixed(1)}" y="${(by + 44).toFixed(1)}" font-family="Georgia, serif" font-weight="700" font-size="19" fill="${th.ink}" text-anchor="middle">${escXml(titleStr)}</text>
    ${frontInner}
    <rect x="${(bx + 16).toFixed(1)}" y="${(by + bh - 30).toFixed(1)}" width="${(bw - 32).toFixed(1)}" height="18" rx="3" fill="${th.accent}"/>
    <text x="${(bx + bw / 2).toFixed(1)}" y="${(by + bh - 20.5).toFixed(1)}" font-family="monospace" font-size="9" font-weight="700" fill="#fffaf0" text-anchor="middle" dominant-baseline="central">${dims.w}×${dims.d}×${dims.h} mm</text>
    ${ofudaWrap}
  </svg>`;
}
