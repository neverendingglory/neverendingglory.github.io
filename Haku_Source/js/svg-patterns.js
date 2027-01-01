'use strict';

// xml escaping, hue math, and cutler 1880 geometric pattern/emblem svg builders
// sayagata, asanoha, seigaiha, kikko - centuries of japanese pattern work in pure math
function escXml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function hexToHue(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '#E01B24');
  if (!m) return 352;
  const r = parseInt(m[1], 16) / 255;
  const g = parseInt(m[2], 16) / 255;
  const b = parseInt(m[3], 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 210;
  const d = max - min;
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return Math.round(h * 60);
}

// classic japanese diaper patterns redrawn as clean tiling svg defs. zero raster fuzz.
function buildCutlerPatternDef(id, style, strokeCol, fillCol, tile, sw) {
  const t = Number(tile) || 24;
  const w = Number(sw) || 1.2;
  const h = t / 2;
  const q = t / 4;

  if (Object.hasOwn(MOTIF_PATHS, style))
    return `<pattern id="${id}" width="${t}" height="${t}" viewBox="0 0 100 100" patternUnits="userSpaceOnUse">${renderMotifSvg(style, strokeCol)}</pattern>`;
  if (style === 'raimon') {
    return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}" stroke-linecap="square">
        <path d="M${(t * 0.1).toFixed(2)},${(t * 0.9).toFixed(2)} V${(t * 0.1).toFixed(2)} H${(t * 0.9).toFixed(2)} V${(t * 0.74).toFixed(2)} H${(t * 0.28).toFixed(2)} V${(t * 0.28).toFixed(2)} H${(t * 0.72).toFixed(2)} V${(t * 0.56).toFixed(2)} H${(t * 0.44).toFixed(2)} V${(t * 0.44).toFixed(2)}"/>
      </g>
    </pattern>`;
  }

  if (style === 'sayagata' || style === 'blotted47') {
    return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}" stroke-linecap="square">
        <path d="M0,${q.toFixed(2)} H${q.toFixed(2)} V0 M${h.toFixed(2)},0 V${h.toFixed(2)} H${t} M${(t * 0.75).toFixed(2)},${h.toFixed(2)} V${t} M0,${(t * 0.75).toFixed(2)} H${h.toFixed(2)} V${(t * 0.25).toFixed(2)} H${(t * 0.75).toFixed(2)} V${q.toFixed(2)}"/>
        <path d="M${q.toFixed(2)},${h.toFixed(2)} V${t} M${q.toFixed(2)},${(t * 0.75).toFixed(2)} H${(t * 0.75).toFixed(2)}"/>
      </g>
    </pattern>`;
  }

  if (style === 'kikko') {
    const rw = t;
    const rh = +(t * 0.866).toFixed(2);
    return `<pattern id="${id}" width="${rw}" height="${rh}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <polygon points="${(rw * 0.25).toFixed(2)},0 ${(rw * 0.75).toFixed(2)},0 ${rw},${(rh * 0.5).toFixed(2)} ${(rw * 0.75).toFixed(2)},${rh} ${(rw * 0.25).toFixed(2)},${rh} 0,${(rh * 0.5).toFixed(2)}"/>
        <path d="M${(rw * 0.5).toFixed(2)},${(rh * 0.5).toFixed(2)} L${(rw * 0.25).toFixed(2)},0 M${(rw * 0.5).toFixed(2)},${(rh * 0.5).toFixed(2)} L${rw},${(rh * 0.5).toFixed(2)} M${(rw * 0.5).toFixed(2)},${(rh * 0.5).toFixed(2)} L${(rw * 0.25).toFixed(2)},${rh}"/>
      </g>
    </pattern>`;
  }

  if (style === 'kagome') {
    const rh = +(t * 0.866).toFixed(2);
    return `<pattern id="${id}" width="${t}" height="${rh}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <line x1="0" y1="${(rh * 0.5).toFixed(2)}" x2="${t}" y2="${(rh * 0.5).toFixed(2)}"/>
        <line x1="0" y1="0" x2="${t}" y2="${rh}"/>
        <line x1="${t}" y1="0" x2="0" y2="${rh}"/>
        <line x1="${h.toFixed(2)}" y1="0" x2="0" y2="${(rh * 0.5).toFixed(2)}"/>
        <line x1="${h.toFixed(2)}" y1="0" x2="${t}" y2="${(rh * 0.5).toFixed(2)}"/>
        <line x1="0" y1="${(rh * 0.5).toFixed(2)}" x2="${h.toFixed(2)}" y2="${rh}"/>
        <line x1="${t}" y1="${(rh * 0.5).toFixed(2)}" x2="${h.toFixed(2)}" y2="${rh}"/>
      </g>
    </pattern>`;
  }

  if (style === 'asanoha') {
    return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <polygon points="${h.toFixed(2)},0 ${t},${h.toFixed(2)} ${h.toFixed(2)},${t} 0,${h.toFixed(2)}"/>
        <line x1="${h.toFixed(2)}" y1="0" x2="${h.toFixed(2)}" y2="${t}"/>
        <line x1="0" y1="${h.toFixed(2)}" x2="${t}" y2="${h.toFixed(2)}"/>
        <line x1="0" y1="0" x2="${t}" y2="${t}"/>
        <line x1="${t}" y1="0" x2="0" y2="${t}"/>
        <line x1="${h.toFixed(2)}" y1="${h.toFixed(2)}" x2="${q.toFixed(2)}" y2="${q.toFixed(2)}"/>
        <line x1="${h.toFixed(2)}" y1="${h.toFixed(2)}" x2="${(t * 0.75).toFixed(2)}" y2="${q.toFixed(2)}"/>
        <line x1="${h.toFixed(2)}" y1="${h.toFixed(2)}" x2="${q.toFixed(2)}" y2="${(t * 0.75).toFixed(2)}"/>
        <line x1="${h.toFixed(2)}" y1="${h.toFixed(2)}" x2="${(t * 0.75).toFixed(2)}" y2="${(t * 0.75).toFixed(2)}"/>
      </g>
    </pattern>`;
  }

  if (style === 'shippo') {
    return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <circle cx="${h.toFixed(2)}" cy="${h.toFixed(2)}" r="${h.toFixed(2)}"/>
        <circle cx="0" cy="0" r="${h.toFixed(2)}"/>
        <circle cx="${t}" cy="0" r="${h.toFixed(2)}"/>
        <circle cx="0" cy="${t}" r="${h.toFixed(2)}"/>
        <circle cx="${t}" cy="${t}" r="${h.toFixed(2)}"/>
      </g>
    </pattern>`;
  }

  if (style === 'tatewaku') {
    return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <path d="M${(t * 0.25).toFixed(2)},0 Q${(t * 0.05).toFixed(2)},${h.toFixed(2)} ${(t * 0.25).toFixed(2)},${t}"/>
        <path d="M${(t * 0.75).toFixed(2)},0 Q${(t * 0.95).toFixed(2)},${h.toFixed(2)} ${(t * 0.75).toFixed(2)},${t}"/>
        <path d="M${(t * 0.35).toFixed(2)},0 Q${(t * 0.18).toFixed(2)},${h.toFixed(2)} ${(t * 0.35).toFixed(2)},${t}" opacity="0.65"/>
        <path d="M${(t * 0.65).toFixed(2)},0 Q${(t * 0.82).toFixed(2)},${h.toFixed(2)} ${(t * 0.65).toFixed(2)},${t}" opacity="0.65"/>
        <circle cx="${h.toFixed(2)}" cy="${h.toFixed(2)}" r="${(t * 0.08).toFixed(2)}" fill="${fillCol}" stroke="none"/>
      </g>
    </pattern>`;
  }

  if (style === 'hanabishi') {
    return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <polygon points="${h.toFixed(2)},${(t * 0.08).toFixed(2)} ${(t * 0.92).toFixed(2)},${h.toFixed(2)} ${h.toFixed(2)},${(t * 0.92).toFixed(2)} ${(t * 0.08).toFixed(2)},${h.toFixed(2)}"/>
        <polygon points="${h.toFixed(2)},${(t * 0.26).toFixed(2)} ${(t * 0.74).toFixed(2)},${h.toFixed(2)} ${h.toFixed(2)},${(t * 0.74).toFixed(2)} ${(t * 0.26).toFixed(2)},${h.toFixed(2)}"/>
        <circle cx="${h.toFixed(2)}" cy="${h.toFixed(2)}" r="${(t * 0.09).toFixed(2)}" fill="${fillCol}" stroke="none"/>
      </g>
    </pattern>`;
  }

  if (style === 'kakutsunagi') {
    return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}" stroke-linecap="square">
        <path d="M${(t * 0.35).toFixed(2)},0 V${(t * 0.35).toFixed(2)} H0 M${(t * 0.65).toFixed(2)},0 V${(t * 0.35).toFixed(2)} H${t} M0,${(t * 0.65).toFixed(2)} H${(t * 0.35).toFixed(2)} V${t} M${t},${(t * 0.65).toFixed(2)} H${(t * 0.65).toFixed(2)} V${t}"/>
        <rect x="${(t * 0.42).toFixed(2)}" y="${(t * 0.42).toFixed(2)}" width="${(t * 0.16).toFixed(2)}" height="${(t * 0.16).toFixed(2)}" fill="${fillCol}" stroke="none"/>
      </g>
    </pattern>`;
  }

  if (style === 'seigaiha') {
    const rh = h;
    return `<pattern id="${id}" width="${t}" height="${rh}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <path d="M0,${rh} A${h},${h} 0 0,1 ${t},${rh}"/>
        <path d="M${(t * 0.16).toFixed(2)},${rh} A${(t * 0.34).toFixed(2)},${(t * 0.34).toFixed(2)} 0 0,1 ${(t * 0.84).toFixed(2)},${rh}"/>
        <path d="M${(t * 0.32).toFixed(2)},${rh} A${(t * 0.18).toFixed(2)},${(t * 0.18).toFixed(2)} 0 0,1 ${(t * 0.68).toFixed(2)},${rh}"/>
        <path d="M${(-h).toFixed(2)},${(rh * 0.5).toFixed(2)} A${h},${h} 0 0,1 ${h.toFixed(2)},${(rh * 0.5).toFixed(2)}"/>
        <path d="M${h.toFixed(2)},${(rh * 0.5).toFixed(2)} A${h},${h} 0 0,1 ${(t * 1.5).toFixed(2)},${(rh * 0.5).toFixed(2)}"/>
      </g>
    </pattern>`;
  }

  if (style === 'yoroke') {
    return `<pattern id="${id}" width="${t}" height="${(t * 0.6).toFixed(2)}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <path d="M0,${(t * 0.15).toFixed(2)} Q${q.toFixed(2)},0 ${h.toFixed(2)},${(t * 0.15).toFixed(2)} T${t},${(t * 0.15).toFixed(2)}"/>
        <path d="M0,${(t * 0.45).toFixed(2)} Q${q.toFixed(2)},${(t * 0.3).toFixed(2)} ${h.toFixed(2)},${(t * 0.45).toFixed(2)} T${t},${(t * 0.45).toFixed(2)}"/>
      </g>
    </pattern>`;
  }

  // Meiji cloud/scroll fallback
  return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
    <g fill="none" stroke="${strokeCol}" stroke-width="${w}" stroke-linecap="round">
      <path d="M0,${h.toFixed(2)} C${q.toFixed(2)},${(t * 0.15).toFixed(2)} ${(t * 0.75).toFixed(2)},${(t * 0.85).toFixed(2)} ${t},${h.toFixed(2)}"/>
      <circle cx="${h.toFixed(2)}" cy="${h.toFixed(2)}" r="${(t * 0.14).toFixed(2)}"/>
    </g>
  </pattern>`;
}

function buildCutlerEmblemSVG(type, cx, cy, r, gold, accent, bg, kanjiText, kanjiFont) {
  if (cutlerCrestMap.has(type)) return renderCutlerCrestSvg(cutlerCrestMap.get(type), cx, cy, r, gold, bg);
  if (!type || type === 'none') return '';
  const sw = +(r * 0.1).toFixed(2);

  if (type === 'monster-egg') {
    const activeArt = getStickerArtUrl(stickers[ui.activeIdx]);
    if (!activeArt) return '';
    const sz = +(r * 2.2).toFixed(2);
    return `<g transform="translate(${cx},${cy})"><image href="${activeArt}" x="${(-sz / 2).toFixed(2)}" y="${(-sz / 2).toFixed(2)}" width="${sz}" height="${sz}" preserveAspectRatio="xMidYMid meet"/></g>`;
  }

  if (type === 'kanji') {
    const kf = findFont(kanjiFont || 'Yuji Boku', KANJI_FONTS);
    return `<g transform="translate(${cx},${cy})">
      <circle cx="0" cy="0" r="${r.toFixed(2)}" fill="${bg}" stroke="${gold}" stroke-width="${(r * 0.14).toFixed(2)}"/>
      <circle cx="0" cy="0" r="${(r * 0.82).toFixed(2)}" fill="none" stroke="${accent}" stroke-width="${(r * 0.06).toFixed(2)}"/>
      <text x="0" y="${(r * 0.04).toFixed(2)}" font-family="'${kf.family}', serif" font-weight="${kf.weight}" font-size="${(r * 1.12).toFixed(2)}" fill="${gold}" text-anchor="middle" dominant-baseline="central">${escXml(kanjiText || '首')}</text>
    </g>`;
  }

  if (type === 'kiku') {
    let petals = '';
    for (let i = 0; i < 16; i++) {
      const ang = i * 22.5;
      petals += `<ellipse cx="0" cy="${(-r * 0.56).toFixed(2)}" rx="${(r * 0.16).toFixed(2)}" ry="${(r * 0.42).toFixed(2)}" fill="${gold}" stroke="${bg}" stroke-width="${(r * 0.045).toFixed(2)}" transform="rotate(${ang})"/>`;
    }
    return `<g transform="translate(${cx},${cy})">${petals}<circle cx="0" cy="0" r="${(r * 0.24).toFixed(2)}" fill="${accent}" stroke="${gold}" stroke-width="${(r * 0.06).toFixed(2)}"/></g>`;
  }

  if (type === 'kiri') {
    return `<g transform="translate(${cx},${cy})" fill="${gold}" stroke="${bg}" stroke-width="${(r * 0.04).toFixed(2)}">
      <ellipse cx="0" cy="${(r * 0.35).toFixed(2)}" rx="${(r * 0.34).toFixed(2)}" ry="${(r * 0.44).toFixed(2)}"/>
      <ellipse cx="${(-r * 0.44).toFixed(2)}" cy="${(r * 0.18).toFixed(2)}" rx="${(r * 0.38).toFixed(2)}" ry="${(r * 0.28).toFixed(2)}" transform="rotate(-24 ${(-r * 0.44).toFixed(2)} ${(r * 0.18).toFixed(2)})"/>
      <ellipse cx="${(r * 0.44).toFixed(2)}" cy="${(r * 0.18).toFixed(2)}" rx="${(r * 0.38).toFixed(2)}" ry="${(r * 0.28).toFixed(2)}" transform="rotate(24 ${(r * 0.44).toFixed(2)} ${(r * 0.18).toFixed(2)})"/>
      <circle cx="0" cy="${(-r * 0.25).toFixed(2)}" r="${(r * 0.13).toFixed(2)}"/>
      <circle cx="0" cy="${(-r * 0.52).toFixed(2)}" r="${(r * 0.12).toFixed(2)}"/>
      <circle cx="0" cy="${(-r * 0.76).toFixed(2)}" r="${(r * 0.1).toFixed(2)}"/>
      <circle cx="${(-r * 0.42).toFixed(2)}" cy="${(-r * 0.32).toFixed(2)}" r="${(r * 0.11).toFixed(2)}"/>
      <circle cx="${(-r * 0.42).toFixed(2)}" cy="${(-r * 0.55).toFixed(2)}" r="${(r * 0.09).toFixed(2)}"/>
      <circle cx="${(r * 0.42).toFixed(2)}" cy="${(-r * 0.32).toFixed(2)}" r="${(r * 0.11).toFixed(2)}"/>
      <circle cx="${(r * 0.42).toFixed(2)}" cy="${(-r * 0.55).toFixed(2)}" r="${(r * 0.09).toFixed(2)}"/>
    </g>`;
  }

  if (type === 'crane-sun') {
    return `<g transform="translate(${cx},${cy})">
      <circle cx="0" cy="0" r="${(r * 0.92).toFixed(2)}" fill="${accent}" stroke="${gold}" stroke-width="${sw}"/>
      <path d="M${(-r * 0.86).toFixed(2)},${(r * 0.05).toFixed(2)} Q${(-r * 0.35).toFixed(2)},${(-r * 0.55).toFixed(2)} 0,${(-r * 0.15).toFixed(2)} Q${(r * 0.35).toFixed(2)},${(-r * 0.55).toFixed(2)} ${(r * 0.86).toFixed(2)},${(r * 0.05).toFixed(2)} Q${(r * 0.35).toFixed(2)},${(r * 0.22).toFixed(2)} 0,${(r * 0.12).toFixed(2)} Q${(-r * 0.35).toFixed(2)},${(r * 0.22).toFixed(2)} ${(-r * 0.86).toFixed(2)},${(r * 0.05).toFixed(2)} Z" fill="${gold}"/>
      <path d="M0,${(r * 0.08).toFixed(2)} C${(-r * 0.16).toFixed(2)},${(r * 0.52).toFixed(2)} ${(r * 0.18).toFixed(2)},${(r * 0.58).toFixed(2)} ${(r * 0.22).toFixed(2)},${(r * 0.25).toFixed(2)} L${(r * 0.46).toFixed(2)},${(r * 0.38).toFixed(2)}" fill="none" stroke="${bg}" stroke-width="${(r * 0.09).toFixed(2)}" stroke-linecap="round"/>
      <path d="M${(-r * 0.18).toFixed(2)},${(-r * 0.24).toFixed(2)} L0,${(-r * 0.58).toFixed(2)} L${(r * 0.18).toFixed(2)},${(-r * 0.24).toFixed(2)} Z" fill="${bg}"/>
    </g>`;
  }

  if (type === 'fan-crane') {
    return `<g transform="translate(${cx},${cy})">
      <path d="M0,${(r * 0.42).toFixed(2)} L${(-r * 0.9).toFixed(2)},${(-r * 0.15).toFixed(2)} A${(r * 0.95).toFixed(2)},${(r * 0.95).toFixed(2)} 0 0,1 ${(r * 0.9).toFixed(2)},${(-r * 0.15).toFixed(2)} Z" fill="${gold}" stroke="${bg}" stroke-width="${(r * 0.06).toFixed(2)}"/>
      <line x1="0" y1="${(r * 0.36).toFixed(2)}" x2="${(-r * 0.48).toFixed(2)}" y2="${(-r * 0.58).toFixed(2)}" stroke="${bg}" stroke-width="${(r * 0.05).toFixed(2)}"/>
      <line x1="0" y1="${(r * 0.36).toFixed(2)}" x2="0" y2="${(-r * 0.78).toFixed(2)}" stroke="${bg}" stroke-width="${(r * 0.05).toFixed(2)}"/>
      <line x1="0" y1="${(r * 0.36).toFixed(2)}" x2="${(r * 0.48).toFixed(2)}" y2="${(-r * 0.58).toFixed(2)}" stroke="${bg}" stroke-width="${(r * 0.05).toFixed(2)}"/>
      <path d="M0,${(r * 0.32).toFixed(2)} C${(-r * 0.12).toFixed(2)},${(r * 0.72).toFixed(2)} ${(r * 0.25).toFixed(2)},${(r * 0.76).toFixed(2)} ${(r * 0.32).toFixed(2)},${(r * 0.45).toFixed(2)} L${(r * 0.62).toFixed(2)},${(r * 0.56).toFixed(2)}" fill="none" stroke="${gold}" stroke-width="${(r * 0.12).toFixed(2)}" stroke-linecap="round"/>
    </g>`;
  }

  if (type === 'bat') {
    return `<g transform="translate(${cx},${cy})" fill="${gold}" stroke="${bg}" stroke-width="${(r * 0.04).toFixed(2)}">
      <path d="M0,${(-r * 0.35).toFixed(2)} L${(-r * 0.18).toFixed(2)},${(-r * 0.55).toFixed(2)} L${(-r * 0.26).toFixed(2)},${(-r * 0.22).toFixed(2)} C${(-r * 0.55).toFixed(2)},${(-r * 0.55).toFixed(2)} ${(-r * 0.95).toFixed(2)},${(-r * 0.22).toFixed(2)} ${(-r * 0.92).toFixed(2)},${(r * 0.18).toFixed(2)} Q${(-r * 0.62).toFixed(2)},${(r * 0.02).toFixed(2)} ${(-r * 0.42).toFixed(2)},${(r * 0.34).toFixed(2)} Q${(-r * 0.22).toFixed(2)},${(r * 0.14).toFixed(2)} 0,${(r * 0.48).toFixed(2)} Q${(r * 0.22).toFixed(2)},${(r * 0.14).toFixed(2)} ${(r * 0.42).toFixed(2)},${(r * 0.34).toFixed(2)} Q${(r * 0.62).toFixed(2)},${(r * 0.02).toFixed(2)} ${(r * 0.92).toFixed(2)},${(r * 0.18).toFixed(2)} C${(r * 0.95).toFixed(2)},${(-r * 0.22).toFixed(2)} ${(r * 0.55).toFixed(2)},${(-r * 0.55).toFixed(2)} ${(r * 0.26).toFixed(2)},${(-r * 0.22).toFixed(2)} L${(r * 0.18).toFixed(2)},${(-r * 0.55).toFixed(2)} Z"/>
    </g>`;
  }

  if (type === 'tomoe') {
    let arms = '';
    for (let i = 0; i < 3; i++) {
      arms += `<g transform="rotate(${i * 120})"><circle cx="0" cy="${(-r * 0.42).toFixed(2)}" r="${(r * 0.24).toFixed(2)}" fill="${gold}"/><path d="M0,${(-r * 0.66).toFixed(2)} A${(r * 0.66).toFixed(2)},${(r * 0.66).toFixed(2)} 0 0,1 ${(r * 0.58).toFixed(2)},${(r * 0.26).toFixed(2)} Q${(r * 0.25).toFixed(2)},${(-r * 0.08).toFixed(2)} ${(r * 0.12).toFixed(2)},${(-r * 0.35).toFixed(2)} Z" fill="${gold}"/></g>`;
    }
    return `<g transform="translate(${cx},${cy})"><circle cx="0" cy="0" r="${(r * 0.94).toFixed(2)}" fill="none" stroke="${gold}" stroke-width="${sw}"/>${arms}</g>`;
  }

  if (type === 'hanabishi') {
    return `<g transform="translate(${cx},${cy})">
      <polygon points="0,${(-r * 0.92).toFixed(2)} ${(r * 0.92).toFixed(2)},0 0,${(r * 0.92).toFixed(2)} ${(-r * 0.92).toFixed(2)},0" fill="none" stroke="${gold}" stroke-width="${(r * 0.12).toFixed(2)}"/>
      <polygon points="0,${(-r * 0.55).toFixed(2)} ${(r * 0.26).toFixed(2)},${(-r * 0.26).toFixed(2)} ${(r * 0.55).toFixed(2)},0 ${(r * 0.26).toFixed(2)},${(r * 0.26).toFixed(2)} 0,${(r * 0.55).toFixed(2)} ${(-r * 0.26).toFixed(2)},${(r * 0.26).toFixed(2)} ${(-r * 0.55).toFixed(2)},0 ${(-r * 0.26).toFixed(2)},${(-r * 0.26).toFixed(2)}" fill="${gold}"/>
      <circle cx="0" cy="0" r="${(r * 0.16).toFixed(2)}" fill="${accent}"/>
    </g>`;
  }

  if (type === 'sakura') {
    let pts = '';
    for (let i = 0; i < 5; i++) {
      pts += `<path d="M0,0 C${(-r * 0.28).toFixed(2)},${(-r * 0.35).toFixed(2)} ${(-r * 0.32).toFixed(2)},${(-r * 0.85).toFixed(2)} ${(-r * 0.08).toFixed(2)},${(-r * 0.92).toFixed(2)} L0,${(-r * 0.72).toFixed(2)} L${(r * 0.08).toFixed(2)},${(-r * 0.92).toFixed(2)} C${(r * 0.32).toFixed(2)},${(-r * 0.85).toFixed(2)} ${(r * 0.28).toFixed(2)},${(-r * 0.35).toFixed(2)} 0,0 Z" fill="${gold}" stroke="${bg}" stroke-width="${(r * 0.04).toFixed(2)}" transform="rotate(${i * 72})"/>`;
    }
    return `<g transform="translate(${cx},${cy})">${pts}<circle cx="0" cy="0" r="${(r * 0.16).toFixed(2)}" fill="${accent}"/></g>`;
  }

  if (type === 'uroko') {
    const tri = (tx, ty, s) =>
      `<polygon points="${tx},${(ty - s).toFixed(2)} ${(tx + s * 0.95).toFixed(2)},${(ty + s * 0.7).toFixed(2)} ${(tx - s * 0.95).toFixed(2)},${(ty + s * 0.7).toFixed(2)}" fill="${gold}" stroke="${bg}" stroke-width="${(r * 0.04).toFixed(2)}"/>`;
    return `<g transform="translate(${cx},${cy})">${tri(0, -r * 0.42, r * 0.42)}${tri(-r * 0.44, r * 0.34, r * 0.42)}${tri(r * 0.44, r * 0.34, r * 0.42)}</g>`;
  }

  return '';
}


// ============================================================================
// Procedural Sashiko Stitch Pattern Engine (刺し子工房) — v42.37
// Deterministic scalable SVG <pattern> generators for sticker backgrounds,
// sticker borders, and backing cards. Preserves all existing pattern IDs.
// ============================================================================
const SASHIKO_MOTIFS37 = [
  { id: 'seigaiha',    jp: '青海波刺し', en: 'Seigaiha',    subEn: 'Stitched ocean waves',        subJa: '幾重にも広がる波紋の刺し子' },
  { id: 'asanoha',     jp: '麻の葉刺し', en: 'Asanoha',     subEn: 'Hemp-leaf star lattice',      subJa: '六角星が連なる定番の麻の葉' },
  { id: 'shippo',      jp: '七宝繋ぎ',   en: 'Shippō',      subEn: 'Overlapping seven treasures', subJa: '円が永遠に連なる吉祥の七宝' },
  { id: 'kikko',       jp: '亀甲刺し',   en: 'Kikkō',       subEn: 'Hexagonal tortoiseshell',     subJa: '長寿を象徴する六角形の亀甲' },
  { id: 'kagome',      jp: '籠目刺し',   en: 'Kagome',      subEn: 'Tri-axial woven bamboo',      subJa: '三方向から織り成す魔除け籠目' },
  { id: 'sayagata',    jp: '紗綾形刺し', en: 'Sayagata',    subEn: 'Interlocking key fret',       subJa: '不断長久を表す卍崩しの紗綾形' },
  { id: 'tatewaku',    jp: '立涌刺し',   en: 'Tatewaku',    subEn: 'Rising steam curves',         subJa: '立ち上る雲気を表す流麗な立涌' },
  { id: 'hitomezashi', jp: '一目刺し',   en: 'Hitomezashi', subEn: 'Seeded one-stitch grid',      subJa: '縦横の針目で織りなす幾何学一目刺し' },
];

const SASHIKO_MOTIF_IDS37 = new Set(SASHIKO_MOTIFS37.map((m) => m.id));

const SASHIKO_PRESETS37 = [
  { id: 'aizome-ivory',   group: 'traditional', jp: '藍染・生成り',     en: 'Aizome & Ivory',      motif: 'asanoha',     clothCol: '#163554', threadCol: '#F4EEE0', stitchLen: 10, stitchGap: 5, thickness: 2.2, scale: 100, rotation: 0,  seed: 101 },
  { id: 'kachiiro-wave',  group: 'traditional', jp: '勝色・白波',       en: 'Kachi-iro Waves',     motif: 'seigaiha',    clothCol: '#0F2138', threadCol: '#FAF6EC', stitchLen: 8,  stitchGap: 4, thickness: 2.0, scale: 105, rotation: 0,  seed: 103 },
  { id: 'sumi-kinari',    group: 'traditional', jp: '墨染・一目刺し',   en: 'Sumi Hitomezashi',    motif: 'hitomezashi', clothCol: '#1F1D1B', threadCol: '#EAE0CA', stitchLen: 12, stitchGap: 6, thickness: 2.4, scale: 95,  rotation: 0,  seed: 42  },
  { id: 'boro-akane',     group: 'traditional', jp: '襤褸藍・茜糸',     en: 'Boro Indigo & Red',   motif: 'shippo',      clothCol: '#1B3A5C', threadCol: '#D44234', stitchLen: 9,  stitchGap: 4, thickness: 2.3, scale: 100, rotation: 0,  seed: 107 },
  { id: 'washi-ai',       group: 'traditional', jp: '生成り布・藍糸',   en: 'Ivory Cloth & Indigo',motif: 'kikko',       clothCol: '#F2EAD8', threadCol: '#1B436E', stitchLen: 10, stitchGap: 5, thickness: 2.2, scale: 100, rotation: 0,  seed: 109 },
  { id: 'kaiju-slime',    group: 'sofubi',      jp: '怪獣ネオン蓄光',   en: 'Kaiju Neon Slime',    motif: 'kagome',      clothCol: '#170E2E', threadCol: '#42F59B', stitchLen: 11, stitchGap: 5, thickness: 2.5, scale: 110, rotation: 15, seed: 211 },
  { id: 'tokusatsu-gold', group: 'sofubi',      jp: '特撮朱金・紗綾形', en: 'Tokusatsu Vermilion', motif: 'sayagata',    clothCol: '#8E1F1A', threadCol: '#F2C94C', stitchLen: 10, stitchGap: 4, thickness: 2.4, scale: 95,  rotation: 0,  seed: 307 },
  { id: 'cyber-vinyl',    group: 'sofubi',      jp: 'ソフビ蛍光桃',     en: 'Sofubi Neon Pink',    motif: 'tatewaku',    clothCol: '#131930', threadCol: '#FF4DA6', stitchLen: 9,  stitchGap: 5, thickness: 2.3, scale: 105, rotation: 0,  seed: 401 },
  { id: 'foil-knockout',  group: 'sofubi',      jp: '箔透かし白糸',     en: 'Over-Foil White',     motif: 'asanoha',     clothCol: 'transparent', threadCol: '#FFF8E7', stitchLen: 10, stitchGap: 5, thickness: 2.4, scale: 100, rotation: 0, seed: 503 },
];

const SASHIKO_DEFAULTS37 = {
  enabled: false,
  motif: 'asanoha',
  bgEnabled: true,
  borderEnabled: false,
  stitchLen: 10,
  stitchGap: 5,
  thickness: 2.2,
  scale: 100,
  threadCol: '#F4EEE0',
  clothCol: '#163554',
  rotation: 0,
  opacity: 96,
  seed: 101,
};

function normalizeSashikoConfig37(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const clamp = (v, lo, hi, fb) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fb;
  };
  const cleanHex = (v, fb, allowTrans = false) => {
    const s = String(v || '').trim();
    if (allowTrans && s.toLowerCase() === 'transparent') return 'transparent';
    return /^#[0-9a-f]{6}$/i.test(s) ? s.toUpperCase() : fb;
  };
  const motif = SASHIKO_MOTIF_IDS37.has(raw.motif) ? raw.motif : SASHIKO_DEFAULTS37.motif;
  return {
    enabled: Boolean(raw.enabled),
    motif,
    bgEnabled: raw.bgEnabled !== undefined ? Boolean(raw.bgEnabled) : true,
    borderEnabled: Boolean(raw.borderEnabled),
    stitchLen: +clamp(raw.stitchLen, 3, 28, SASHIKO_DEFAULTS37.stitchLen).toFixed(1),
    stitchGap: +clamp(raw.stitchGap, 1.5, 22, SASHIKO_DEFAULTS37.stitchGap).toFixed(1),
    thickness: +clamp(raw.thickness, 0.6, 6.5, SASHIKO_DEFAULTS37.thickness).toFixed(2),
    scale: Math.round(clamp(raw.scale, 40, 220, SASHIKO_DEFAULTS37.scale)),
    threadCol: cleanHex(raw.threadCol, SASHIKO_DEFAULTS37.threadCol, false),
    clothCol: cleanHex(raw.clothCol, SASHIKO_DEFAULTS37.clothCol, true),
    rotation: Math.round(clamp(raw.rotation, 0, 180, SASHIKO_DEFAULTS37.rotation)),
    opacity: Math.round(clamp(raw.opacity, 15, 100, SASHIKO_DEFAULTS37.opacity)),
    seed: Math.round(clamp(raw.seed, 1, 9999, SASHIKO_DEFAULTS37.seed)),
  };
}

function buildSashikoPatternDef37(id, rawCfg, unitScale = 1) {
  const cfg = normalizeSashikoConfig37(rawCfg) || { ...SASHIKO_DEFAULTS37, enabled: true };
  const sc = (cfg.scale / 100) * (Number(unitScale) || 1);
  const f = (n) => +(n * sc).toFixed(3);
  const sw = Math.max(0.12, +(cfg.thickness * (Number(unitScale) || 1)).toFixed(3));
  const dashLen = Math.max(0.3, +(cfg.stitchLen * sc).toFixed(3));
  const dashGap = Math.max(0.2, +(cfg.stitchGap * sc).toFixed(3));
  const dashAttr = `stroke-dasharray="${dashLen} ${dashGap}" stroke-linecap="round" stroke-linejoin="round"`;
  const rotAttr = cfg.rotation ? ` patternTransform="rotate(${cfg.rotation})"` : '';
  const clothRect = (w, h) =>
    cfg.clothCol && cfg.clothCol !== 'transparent'
      ? `<rect width="${w}" height="${h}" fill="${cfg.clothCol}"/>`
      : '';

  let pw = f(96);
  let ph = f(96);
  let paths = '';

  if (cfg.motif === 'seigaiha') {
    pw = f(96);
    ph = f(48);
    const r1 = f(44), r2 = f(30), r3 = f(16);
    const hw = f(48);
    paths =
      `<circle cx="0" cy="${ph}" r="${r1}"/><circle cx="0" cy="${ph}" r="${r2}"/><circle cx="0" cy="${ph}" r="${r3}"/>` +
      `<circle cx="${pw}" cy="${ph}" r="${r1}"/><circle cx="${pw}" cy="${ph}" r="${r2}"/><circle cx="${pw}" cy="${ph}" r="${r3}"/>` +
      `<circle cx="${hw}" cy="0" r="${r1}"/><circle cx="${hw}" cy="0" r="${r2}"/><circle cx="${hw}" cy="0" r="${r3}"/>`;
  } else if (cfg.motif === 'asanoha') {
    pw = f(96);
    ph = f(83.14);
    const hw = f(48), hh = f(41.57), q1 = f(24), q3 = f(72);
    paths =
      `<path d="M0,${hh} L${hw},0 L${pw},${hh} L${hw},${ph} Z"/>` +
      `<path d="M${hw},0 L${hw},${ph} M0,${hh} L${pw},${hh}"/>` +
      `<path d="M0,0 L${pw},${ph} M${pw},0 L0,${ph}"/>` +
      `<path d="M${q1},${f(20.78)} L${hw},${hh} L${q3},${f(20.78)} M${q1},${f(62.35)} L${hw},${hh} L${q3},${f(62.35)}"/>`;
  } else if (cfg.motif === 'shippo') {
    pw = f(84);
    ph = f(84);
    const r = f(42);
    paths =
      `<circle cx="0" cy="0" r="${r}"/><circle cx="${pw}" cy="0" r="${r}"/>` +
      `<circle cx="0" cy="${ph}" r="${r}"/><circle cx="${pw}" cy="${ph}" r="${r}"/>` +
      `<circle cx="${r}" cy="${r}" r="${r}"/>`;
  } else if (cfg.motif === 'kikko') {
    pw = f(90);
    ph = f(77.94);
    const x1 = f(22.5), x2 = f(67.5), cx = f(45), cy = f(38.97);
    paths =
      `<polygon points="${x1},0 ${x2},0 ${pw},${cy} ${x2},${ph} ${x1},${ph} 0,${cy}"/>` +
      `<path d="M${cx},${cy} L${x1},0 M${cx},${cy} L${pw},${cy} M${cx},${cy} L${x1},${ph}"/>`;
  } else if (cfg.motif === 'kagome') {
    pw = f(84);
    ph = f(72.75);
    const hw = f(42), hh = f(36.37);
    paths =
      `<path d="M0,${hh} L${pw},${hh} M0,0 L${pw},${ph} M${pw},0 L0,${ph}"/>` +
      `<path d="M${hw},0 L0,${hh} L${hw},${ph} L${pw},${hh} Z"/>`;
  } else if (cfg.motif === 'sayagata') {
    pw = f(88);
    ph = f(88);
    const q = f(22), h = f(44), t3 = f(66);
    paths =
      `<path d="M0,${q} H${q} V0 M${h},0 V${h} H${pw} M${t3},${h} V${ph} M0,${t3} H${h} V${q} H${t3} V${q}"/>` +
      `<path d="M${q},${h} V${ph} M${q},${t3} H${t3}"/>`;
  } else if (cfg.motif === 'tatewaku') {
    pw = f(72);
    ph = f(108);
    paths =
      `<path d="M${f(18)},0 C${f(6)},${f(27)} ${f(6)},${f(81)} ${f(18)},${ph}"/>` +
      `<path d="M${f(54)},0 C${f(66)},${f(27)} ${f(66)},${f(81)} ${f(54)},${ph}"/>` +
      `<path d="M0,${f(54)} C${f(12)},${f(27)} ${f(12)},${f(81)} 0,${ph}"/>` +
      `<path d="M${pw},0 C${f(60)},${f(27)} ${f(60)},${f(81)} ${pw},${ph}"/>`;
  } else {
    // Hitomezashi (一目刺し): deterministic seeded binary running-stitch grid
    const cols = 6;
    const rows = 6;
    const cell = 18;
    pw = f(cols * cell);
    ph = f(rows * cell);
    let seed = (cfg.seed * 16807) % 2147483647;
    const nextBit = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed & 1) === 1 ? 1 : 0;
    };
    const rowBits = Array.from({ length: rows }, () => nextBit());
    const colBits = Array.from({ length: cols }, () => nextBit());
    // Ensure non-degenerate rhythmic rows/cols
    if (rowBits.every((b) => b === rowBits[0])) rowBits[1] = 1 - rowBits[0];
    if (colBits.every((b) => b === colBits[0])) colBits[2] = 1 - colBits[0];
    const pad = Math.min(cell * 0.24, Math.max(1.2, cfg.stitchGap * 0.35));
    const segs = [];
    for (let r = 0; r < rows; r++) {
      const y = f(r * cell + cell * 0.5);
      for (let c = 0; c < cols; c++) {
        if ((c + rowBits[r]) % 2 === 0) {
          segs.push(`M${f(c * cell + pad)},${y} H${f((c + 1) * cell - pad)}`);
        }
      }
    }
    for (let c = 0; c < cols; c++) {
      const x = f(c * cell + cell * 0.5);
      for (let r = 0; r < rows; r++) {
        if ((r + colBits[c]) % 2 === 0) {
          segs.push(`M${x},${f(r * cell + pad)} V${f((r + 1) * cell - pad)}`);
        }
      }
    }
    return `<pattern id="${id}" width="${pw}" height="${ph}" patternUnits="userSpaceOnUse"${rotAttr}>${clothRect(pw, ph)}<g fill="none" stroke="${cfg.threadCol}" stroke-width="${sw}" stroke-linecap="round"><path d="${segs.join(' ')}"/></g></pattern>`;
  }

  return `<pattern id="${id}" width="${pw}" height="${ph}" patternUnits="userSpaceOnUse"${rotAttr}>${clothRect(pw, ph)}<g fill="none" stroke="${cfg.threadCol}" stroke-width="${sw}" ${dashAttr}>${paths}</g></pattern>`;
}

function buildSashikoSwatchSvg37(rawCfg, idPrefix = 'sashsw-') {
  const cfg = normalizeSashikoConfig37(rawCfg) || { ...SASHIKO_DEFAULTS37, enabled: true };
  const pid = `${idPrefix}pat37`;
  const def = buildSashikoPatternDef37(pid, cfg, 0.45);
  const bgFallback = cfg.clothCol === 'transparent'
    ? `<defs><pattern id="${idPrefix}chk37" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#253447"/><rect width="8" height="8" fill="#1a2636"/><rect x="8" y="8" width="8" height="8" fill="#1a2636"/></pattern></defs><rect width="220" height="220" fill="url(#${idPrefix}chk37)"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220" width="100%" height="100%" data-sashiko-motif="${escXml(cfg.motif)}"><defs>${def}</defs>${bgFallback}<rect width="220" height="220" fill="url(#${pid})"/></svg>`;
}
