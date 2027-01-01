'use strict';

// converts svg text (including arched, wave, and circular-arc textPaths) into raw vector outlines via opentype.js
// uses local bundled WOFF slices offline (via fetch on HTTP, data URL decoding in standalone bundle, and lazy script loaders on file://)
const _opentypeFontCache = new Map();
const _opentypeSliceCache = new Map();
let _wawoff2Promise = null;

function parseSvgFontStack(familyStr) {
  return String(familyStr || '')
    .split(',')
    .map((part) => part.trim().replace(/^['"]|['"]$/g, '').trim())
    .filter(
      (f) =>
        f &&
        !/^(?:serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-sans-serif|ui-serif|ui-monospace)$/i.test(f)
    );
}

function normalizeSvgFontWeight(w) {
  const s = String(w || '').trim().toLowerCase();
  if (!s || s === 'normal') return 400;
  if (s === 'bold') return 700;
  const n = parseInt(s, 10);
  return Number.isFinite(n) ? n : 400;
}

function parseSvgLetterSpacing(raw, fSize) {
  if (!raw) return 0;
  const s = String(raw).trim().toLowerCase();
  if (!s || s === 'normal') return 0;
  const n = parseFloat(s);
  if (!Number.isFinite(n)) return 0;
  if (s.endsWith('em')) return n * fSize;
  return n;
}

async function loadOpentypeSliceUrl(url) {
  if (!url) return null;
  if (_opentypeSliceCache.has(url)) return _opentypeSliceCache.get(url);
  try {
    let buf = null;
    if (typeof loadLocalFontBytes === 'function') {
      buf = await loadLocalFontBytes(url);
    } else {
      const resp = await fetch(url);
      if (resp.ok) buf = await resp.arrayBuffer();
    }
    if (!buf) {
      _opentypeSliceCache.set(url, null);
      return null;
    }
    const parsed = await parseOpentypeBuffer(buf);
    _opentypeSliceCache.set(url, parsed || null);
    return parsed || null;
  } catch (err) {
    console.warn('opentype.js slice load skipped for', url, err);
    _opentypeSliceCache.set(url, null);
    return null;
  }
}

function isWoff2Buffer(buf) {
  if (!buf || buf.byteLength < 4) return false;
  const b = new Uint8Array(buf, 0, 4);
  return b[0] === 0x77 && b[1] === 0x4f && b[2] === 0x46 && b[3] === 0x32; // 'wOF2'
}

function loadScriptTag(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

function ensureWawoff2Loaded() {
  if (window.Module && typeof window.Module.decompress === 'function') {
    return Promise.resolve(window.Module);
  }
  if (_wawoff2Promise) return _wawoff2Promise;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return Promise.resolve(null);
  }

  _wawoff2Promise = new Promise(async (resolve) => {
    let settled = false;
    const finish = (mod) => {
      if (settled) return;
      settled = true;
      resolve(mod || null);
    };
    const timer = setTimeout(() => finish(null), 12000);

    const prevMod = window.Module || {};
    const prevInit = prevMod.onRuntimeInitialized;
    window.Module = {
      ...prevMod,
      onRuntimeInitialized() {
        if (typeof prevInit === 'function') prevInit();
        clearTimeout(timer);
        finish(window.Module);
      },
    };

    const urls = [
      'https://cdn.jsdelivr.net/npm/wawoff2@2.0.1/build/decompress_binding.js',
      'https://unpkg.com/wawoff2@2.0.1/build/decompress_binding.js',
    ];
    for (const url of urls) {
      try {
        await loadScriptTag(url);
        if (window.Module && typeof window.Module.decompress === 'function') {
          clearTimeout(timer);
          return finish(window.Module);
        }
        return; // Wait for onRuntimeInitialized callback
      } catch (e) {
        console.warn('[js/export-outlines.js]', e);
      }
    }
    clearTimeout(timer);
    finish(null);
  });
  return _wawoff2Promise;
}

async function parseOpentypeBuffer(arrayBuf) {
  if (!arrayBuf || typeof opentype === 'undefined') return null;
  let buf = arrayBuf;
  if (isWoff2Buffer(buf)) {
    const mod = await ensureWawoff2Loaded();
    if (!mod || typeof mod.decompress !== 'function') return null;
    const out = mod.decompress(new Uint8Array(buf));
    if (!out || !out.length) return null;
    buf = out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
  }
  return opentype.parse(buf);
}

async function loadOpentypeFontSlices(familyName, sampleText, desiredWeight) {
  await ensureLib('opentype', 'vendor/opentype.min.js');
  if (typeof opentype === 'undefined') return [];
  const cleanFam = parseSvgFontStack(familyName)[0] || '';
  if (!cleanFam) return [];

  const text = sampleText || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  // Prefer user-uploaded LOCAL_FONTS first if exact match
  if (typeof LOCAL_FONTS !== 'undefined' && Array.isArray(LOCAL_FONTS)) {
    const uploaded = LOCAL_FONTS.find((f) => f && f.family === cleanFam && f.dataUrl);
    if (uploaded) {
      const parsed = await loadOpentypeSliceUrl(uploaded.dataUrl);
      if (parsed) return [parsed];
    }
  }
  // Prefer local bundled WOFF slices (covers single-file Latin & multi-slice CJK fonts completely offline)
  if (
    typeof matchFontFaceSlices === 'function' &&
    typeof localFontFaces !== 'undefined' &&
    Object.hasOwn(localFontFaces, cleanFam)
  ) {
    let rows = matchFontFaceSlices(cleanFam, text);
    if (rows.length > 1) {
      const wtNum = normalizeSvgFontWeight(desiredWeight);
      const availWeights = Array.from(new Set(rows.map(([w]) => w)));
      if (availWeights.length > 1) {
        let bestWt = availWeights[0];
        let bestDist = Math.abs(bestWt - wtNum);
        for (const w of availWeights) {
          const d = Math.abs(w - wtNum);
          if (d < bestDist || (d === bestDist && w > bestWt)) {
            bestWt = w;
            bestDist = d;
          }
        }
        const matched = rows.filter(([w]) => w === bestWt);
        if (matched.length) rows = matched;
      }
    }
    const loaded = [];
    const seenUrls = new Set();
    for (const [, url] of rows) {
      if (!url || seenUrls.has(url)) continue;
      seenUrls.add(url);
      const f = await loadOpentypeSliceUrl(url);
      if (f) loaded.push(f);
    }
    if (loaded.length) return loaded;
  }

  const single = await loadOpentypeFont(cleanFam, text);
  return single ? [single] : [];
}

async function loadOpentypeFont(familyName, sampleText) {
  await ensureLib('opentype', 'vendor/opentype.min.js');
  if (typeof opentype === 'undefined') return null;
  const cleanFam = parseSvgFontStack(familyName)[0] || '';
  if (!cleanFam) return null;

  const fontObj = findFont(cleanFam);
  const uniq = Array.from(new Set((sampleText || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789').split('')))
    .sort()
    .join('');
  const isLocal = !!(fontObj && fontObj.dataUrl);
  const cacheKey = isLocal ? `local:${cleanFam}` : `${cleanFam}|${uniq}`;
  if (_opentypeFontCache.has(cacheKey)) return _opentypeFontCache.get(cacheKey);

  try {
    let parsed = null;
    if (isLocal) {
      parsed = await loadOpentypeSliceUrl(fontObj.dataUrl);
    } else if (navigator.onLine && fontObj && fontObj.url) {
      // Request subsetted font for the exact characters on this plate (ensures CJK & Latin glyphs are in one file)
      let cssResp = await fetch(
        `https://fonts.googleapis.com/css2?family=${fontObj.url}&text=${encodeURIComponent(uniq)}&display=swap`
      );
      if (!cssResp.ok) {
        cssResp = await fetch(`https://fonts.googleapis.com/css2?family=${fontObj.url}&display=swap`);
      }
      if (cssResp.ok) {
        const cssTxt = await cssResp.text();
        const m =
          cssTxt.match(/url\((https:\/\/[^)]+\.(?:ttf|otf|woff))\)/i) ||
          cssTxt.match(/url\((https:\/\/[^)]+)\)/i);
        if (m && m[1]) {
          const fResp = await fetch(m[1]);
          if (fResp.ok) parsed = await parseOpentypeBuffer(await fResp.arrayBuffer());
        }
      }
      // Fallback for Latin fonts if WOFF2 decompression is unavailable: Fontsource WOFF1
      if (!parsed && /^[\x20-\x7E]+$/.test(uniq)) {
        const slug = cleanFam.toLowerCase().replace(/\s+/g, '-');
        const wt = fontObj.weight || 400;
        const fsResp = await fetch(
          `https://cdn.jsdelivr.net/npm/@fontsource/${slug}/files/${slug}-latin-${wt}-normal.woff`
        );
        if (fsResp.ok) parsed = await parseOpentypeBuffer(await fsResp.arrayBuffer());
      }
    }
    _opentypeFontCache.set(cacheKey, parsed || null);
    return parsed || null;
  } catch (err) {
    console.warn('opentype.js font load skipped for', cleanFam, err);
    _opentypeFontCache.set(cacheKey, null);
    return null;
  }
}

function resolveGlyphRuns(fontList, rawText) {
  const fonts = Array.isArray(fontList) ? fontList.filter(Boolean) : fontList ? [fontList] : [];
  if (!fonts.length) return null;
  const chars = Array.from(rawText || '');
  const items = [];
  for (const ch of chars) {
    let chosenFont = null;
    let chosenGlyph = null;
    for (const f of fonts) {
      const idx = typeof f.charToGlyphIndex === 'function' ? f.charToGlyphIndex(ch) : 0;
      if (idx > 0) {
        chosenFont = f;
        chosenGlyph = f.glyphs.get(idx);
        break;
      }
    }
    if (!chosenGlyph) {
      if (/\s/.test(ch)) {
        chosenFont = fonts[0];
        chosenGlyph = chosenFont.charToGlyph(ch);
      } else {
        // Never emit .notdef tofu boxes or silently substitute an unrelated font
        return null;
      }
    }
    items.push({ font: chosenFont, glyph: chosenGlyph, ch });
  }
  return items;
}

function buildStraightGlyphsPathData(items, startX, y, fSize, track) {
  const fmt = (n) => +n.toFixed(3);
  let curX = startX;
  let out = '';
  for (let i = 0; i < items.length; i++) {
    const { font, glyph } = items[i];
    const scale = fSize / font.unitsPerEm;
    const gPath = glyph.getPath(curX, y, fSize);
    for (const cmd of gPath.commands) {
      if (cmd.type === 'M') out += `M${fmt(cmd.x)} ${fmt(cmd.y)}`;
      else if (cmd.type === 'L') out += `L${fmt(cmd.x)} ${fmt(cmd.y)}`;
      else if (cmd.type === 'Q') out += `Q${fmt(cmd.x1)} ${fmt(cmd.y1)} ${fmt(cmd.x)} ${fmt(cmd.y)}`;
      else if (cmd.type === 'C')
        out += `C${fmt(cmd.x1)} ${fmt(cmd.y1)} ${fmt(cmd.x2)} ${fmt(cmd.y2)} ${fmt(cmd.x)} ${fmt(cmd.y)}`;
      else if (cmd.type === 'Z') out += 'Z';
    }
    const adv = (glyph.advanceWidth || 0) * scale;
    const kern =
      i < items.length - 1 && items[i + 1].font === font
        ? font.getKerningValue(glyph, items[i + 1].glyph) * scale
        : 0;
    curX += adv + kern + (i < items.length - 1 ? track : 0);
  }
  return out;
}

function measureGlyphRunsWidth(items, fSize, track) {
  let totalW = 0;
  for (let i = 0; i < items.length; i++) {
    const { font, glyph } = items[i];
    const scale = fSize / font.unitsPerEm;
    const adv = (glyph.advanceWidth || 0) * scale;
    const kern =
      i < items.length - 1 && items[i + 1].font === font
        ? font.getKerningValue(glyph, items[i + 1].glyph) * scale
        : 0;
    totalW += adv + kern + (i < items.length - 1 ? track : 0);
  }
  return totalW;
}

function getInheritedSvgAttr(el, attr) {
  let cur = el;
  while (cur && cur.nodeType === 1) {
    const val = cur.getAttribute(attr);
    if (val !== null && val !== '') return val;
    if (cur.tagName && cur.tagName.toLowerCase() === 'svg') break;
    cur = cur.parentElement;
  }
  return null;
}

function computeBaselineDy(font, fSize, baseline) {
  if (!font || !baseline || baseline === 'alphabetic' || baseline === 'auto') return 0;
  const asc = (font.ascender / font.unitsPerEm) * fSize;
  const desc = (font.descender / font.unitsPerEm) * fSize;
  if (baseline === 'central' || baseline === 'middle') return (asc + desc) * 0.36;
  if (baseline === 'hanging' || baseline === 'text-before-edge') return asc * 0.85;
  return 0;
}

function buildCurveSamplerFromEvaluators(evalPt, evalTan, N = 200) {
  const cumLen = new Float64Array(N + 1);
  let prev = evalPt(0);
  for (let i = 1; i <= N; i++) {
    const cur = evalPt(i / N);
    cumLen[i] = cumLen[i - 1] + Math.hypot(cur.x - prev.x, cur.y - prev.y);
    prev = cur;
  }
  const totalLen = cumLen[N];
  const p0 = evalPt(0);
  const pEnd = evalPt(1);

  const sampleAt = (s) => {
    if (s <= 0) {
      const tan = evalTan(0);
      const mag = Math.hypot(tan.x, tan.y) || 1;
      return { x: p0.x + (tan.x / mag) * s, y: p0.y + (tan.y / mag) * s, angle: Math.atan2(tan.y, tan.x) };
    }
    if (s >= totalLen) {
      const tan = evalTan(1);
      const mag = Math.hypot(tan.x, tan.y) || 1;
      const ex = s - totalLen;
      return { x: pEnd.x + (tan.x / mag) * ex, y: pEnd.y + (tan.y / mag) * ex, angle: Math.atan2(tan.y, tan.x) };
    }
    let lo = 0;
    let hi = N;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (cumLen[mid] <= s) lo = mid;
      else hi = mid;
    }
    const segLen = cumLen[hi] - cumLen[lo] || 1;
    const t = (lo + (s - cumLen[lo]) / segLen) / N;
    const pt = evalPt(t);
    const tan = evalTan(t);
    return { x: pt.x, y: pt.y, angle: Math.atan2(tan.y, tan.x) };
  };
  return { totalLen, sampleAt };
}

// Supports quadratic Bezier (M..Q..), cubic Bezier (M..C..), elliptical arc (M..A..), and straight segment (M..L..)
function parseSvgCurvePath(dStr) {
  const s = (dStr || '').trim();
  if (!s) return null;

  // 1. Quadratic Bezier: M x0,y0 Q x1,y1 x2,y2
  const mq = /^M\s*([-\d.]+)[,\s]+([-\d.]+)\s*Q\s*([-\d.]+)[,\s]+([-\d.]+)[,\s]+([-\d.]+)[,\s]+([-\d.]+)$/i.exec(
    s
  );
  if (mq) {
    const p0 = { x: parseFloat(mq[1]), y: parseFloat(mq[2]) };
    const p1 = { x: parseFloat(mq[3]), y: parseFloat(mq[4]) };
    const p2 = { x: parseFloat(mq[5]), y: parseFloat(mq[6]) };
    return buildCurveSamplerFromEvaluators(
      (t) => {
        const mt = 1 - t;
        return {
          x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
          y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
        };
      },
      (t) => ({
        x: 2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x),
        y: 2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y),
      })
    );
  }

  // 2. Cubic Bezier: M x0,y0 C x1,y1 x2,y2 x3,y3
  const mc =
    /^M\s*([-\d.]+)[,\s]+([-\d.]+)\s*C\s*([-\d.]+)[,\s]+([-\d.]+)[,\s]+([-\d.]+)[,\s]+([-\d.]+)[,\s]+([-\d.]+)[,\s]+([-\d.]+)$/i.exec(
      s
    );
  if (mc) {
    const p0 = { x: parseFloat(mc[1]), y: parseFloat(mc[2]) };
    const p1 = { x: parseFloat(mc[3]), y: parseFloat(mc[4]) };
    const p2 = { x: parseFloat(mc[5]), y: parseFloat(mc[6]) };
    const p3 = { x: parseFloat(mc[7]), y: parseFloat(mc[8]) };
    return buildCurveSamplerFromEvaluators(
      (t) => {
        const mt = 1 - t;
        return {
          x: mt * mt * mt * p0.x + 3 * mt * mt * t * p1.x + 3 * mt * t * t * p2.x + t * t * t * p3.x,
          y: mt * mt * mt * p0.y + 3 * mt * mt * t * p1.y + 3 * mt * t * t * p2.y + t * t * t * p3.y,
        };
      },
      (t) => {
        const mt = 1 - t;
        return {
          x: 3 * mt * mt * (p1.x - p0.x) + 6 * mt * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x),
          y: 3 * mt * mt * (p1.y - p0.y) + 6 * mt * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y),
        };
      }
    );
  }

  // 3. Elliptical Arc (SVG F.6.5 endpoint-to-center parameterization): M x1,y1 A rx,ry rot largeArc,sweep x2,y2
  const ma =
    /^M\s*([-\d.]+)[,\s]+([-\d.]+)\s*A\s*([-\d.]+)[,\s]+([-\d.]+)[,\s]+([-\d.]+)[,\s]+([01])[,\s]+([01])[,\s]+([-\d.]+)[,\s]+([-\d.]+)$/i.exec(
      s
    );
  if (ma) {
    const x1 = parseFloat(ma[1]);
    const y1 = parseFloat(ma[2]);
    let rx = Math.abs(parseFloat(ma[3]));
    let ry = Math.abs(parseFloat(ma[4]));
    const phi = (parseFloat(ma[5]) * Math.PI) / 180;
    const fA = parseInt(ma[6], 10);
    const fS = parseInt(ma[7], 10);
    const x2 = parseFloat(ma[8]);
    const y2 = parseFloat(ma[9]);
    if (rx === 0 || ry === 0 || (x1 === x2 && y1 === y2)) return null;

    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);
    const dx2 = (x1 - x2) / 2;
    const dy2 = (y1 - y2) / 2;
    const x1p = cosP * dx2 + sinP * dy2;
    const y1p = -sinP * dx2 + cosP * dy2;

    const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
    if (lambda > 1) {
      const sq = Math.sqrt(lambda);
      rx *= sq;
      ry *= sq;
    }

    const num = Math.max(0, rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p);
    const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p || 1;
    const coef = (fA === fS ? -1 : 1) * Math.sqrt(num / den);
    const cxp = (coef * (rx * y1p)) / ry;
    const cyp = (coef * (-ry * x1p)) / rx;
    const cx = cosP * cxp - sinP * cyp + (x1 + x2) / 2;
    const cy = sinP * cxp + cosP * cyp + (y1 + y2) / 2;

    const vecAng = (ux, uy, vx, vy) => {
      const dot = ux * vx + uy * vy;
      const len = Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1;
      const c = Math.max(-1, Math.min(1, dot / len));
      return (ux * vy - uy * vx < 0 ? -1 : 1) * Math.acos(c);
    };
    const ux = (x1p - cxp) / rx;
    const uy = (y1p - cyp) / ry;
    const vx = (-x1p - cxp) / rx;
    const vy = (-y1p - cyp) / ry;
    const theta1 = vecAng(1, 0, ux, uy);
    let dTheta = vecAng(ux, uy, vx, vy);
    if (!fS && dTheta > 0) dTheta -= Math.PI * 2;
    if (fS && dTheta < 0) dTheta += Math.PI * 2;

    return buildCurveSamplerFromEvaluators(
      (t) => {
        const th = theta1 + dTheta * t;
        const cT = Math.cos(th);
        const sT = Math.sin(th);
        return {
          x: cx + cosP * rx * cT - sinP * ry * sT,
          y: cy + sinP * rx * cT + cosP * ry * sT,
        };
      },
      (t) => {
        const th = theta1 + dTheta * t;
        const cT = Math.cos(th);
        const sT = Math.sin(th);
        return {
          x: (-cosP * rx * sT - sinP * ry * cT) * dTheta,
          y: (-sinP * rx * sT + cosP * ry * cT) * dTheta,
        };
      }
    );
  }

  // 4. Straight line segment: M x0,y0 L x1,y1
  const ml = /^M\s*([-\d.]+)[,\s]+([-\d.]+)\s*L\s*([-\d.]+)[,\s]+([-\d.]+)$/i.exec(s);
  if (ml) {
    const p0 = { x: parseFloat(ml[1]), y: parseFloat(ml[2]) };
    const p1 = { x: parseFloat(ml[3]), y: parseFloat(ml[4]) };
    return buildCurveSamplerFromEvaluators(
      (t) => ({ x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t }),
      () => ({ x: p1.x - p0.x, y: p1.y - p0.y }),
      16
    );
  }

  return null;
}

function parseQuadBezierPath(dStr) {
  return parseSvgCurvePath(dStr);
}

function buildCurvedGlyphsPathData(
  fontOrList,
  rawText,
  fSize,
  track,
  curve,
  startOffsetStr,
  anchor,
  dyList,
  rotList,
  baseline,
  glyphPaths
) {
  const items = resolveGlyphRuns(fontOrList, rawText);
  if (!items || !items.length) return '';
  const glyphs = items.map((it) => it.glyph);
  const baseDy = computeBaselineDy(items[0].font, fSize, baseline);

  const widths = [];
  const steps = [];
  let totalW = 0;
  for (let i = 0; i < items.length; i++) {
    const { font, glyph } = items[i];
    const scale = fSize / font.unitsPerEm;
    const adv = (glyph.advanceWidth || 0) * scale;
    const kern =
      i < items.length - 1 && items[i + 1].font === font
        ? font.getKerningValue(glyph, items[i + 1].glyph) * scale
        : 0;
    const step = adv + kern + (i < items.length - 1 ? track : 0);
    widths.push(adv);
    steps.push(step);
    totalW += step;
  }

  let offsetS = 0;
  const offTrim = (startOffsetStr || '0').trim();
  if (offTrim.endsWith('%')) offsetS = (parseFloat(offTrim) / 100) * curve.totalLen;
  else offsetS = parseFloat(offTrim) || 0;

  let curS = offsetS;
  if (anchor === 'middle') curS -= totalW / 2;
  else if (anchor === 'end') curS -= totalW;

  const fmt = (n) => +n.toFixed(2);
  let out = '';
  let cumDy = baseDy;

  for (let i = 0; i < glyphs.length; i++) {
    if (i < dyList.length) cumDy += dyList[i];
    const extraRotDeg = i < rotList.length ? rotList[i] : 0;

    const start = out.length;
    const midS = curS + widths[i] / 2;
    const sample = curve.sampleAt(midS);
    const ang = sample.angle + (extraRotDeg * Math.PI) / 180;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);

    const gPath = glyphs[i].getPath(-widths[i] / 2, cumDy, fSize);
    const tx = (x, y) => fmt(sample.x + x * cosA - y * sinA);
    const ty = (x, y) => fmt(sample.y + x * sinA + y * cosA);

    for (const cmd of gPath.commands) {
      if (cmd.type === 'M') {
        out += `M${tx(cmd.x, cmd.y)} ${ty(cmd.x, cmd.y)}`;
      } else if (cmd.type === 'L') {
        out += `L${tx(cmd.x, cmd.y)} ${ty(cmd.x, cmd.y)}`;
      } else if (cmd.type === 'Q') {
        out += `Q${tx(cmd.x1, cmd.y1)} ${ty(cmd.x1, cmd.y1)} ${tx(cmd.x, cmd.y)} ${ty(cmd.x, cmd.y)}`;
      } else if (cmd.type === 'C') {
        out += `C${tx(cmd.x1, cmd.y1)} ${ty(cmd.x1, cmd.y1)} ${tx(cmd.x2, cmd.y2)} ${ty(cmd.x2, cmd.y2)} ${tx(cmd.x, cmd.y)} ${ty(cmd.x, cmd.y)}`;
      } else if (cmd.type === 'Z') {
        out += 'Z';
      }
    }
    if (glyphPaths) glyphPaths.push(out.slice(start));
    curS += steps[i];
  }
  return out;
}

function diagnoseUnoutlinedSvgText(doc) {
  const warnings = [];
  if (!doc) return warnings;
  const seen = new Set();
  const textEls = Array.from(doc.getElementsByTagNameNS('*', 'text')).filter((el) => (el.textContent || '').trim());
  for (const tEl of textEls) {
    const rawText = (tEl.textContent || '').trim();
    const stack = parseSvgFontStack(getInheritedSvgAttr(tEl, 'font-family') || '');
    const tpEl = tEl.querySelector('textPath');
    if (tpEl) {
      const href = tpEl.getAttribute('href') || tpEl.getAttribute('xlink:href') || '';
      const refId = href.replace(/^#/, '');
      const refPath = refId ? doc.getElementById(refId) : null;
      if (!refPath || !parseSvgCurvePath(refPath.getAttribute('d'))) {
        const msg = `Unsupported textPath geometry for "${rawText.slice(0, 24)}"`;
        if (!seen.has(msg)) {
          seen.add(msg);
          warnings.push(msg);
        }
        continue;
      }
    }
    if (!stack.length) {
      const msg = `Generic or missing font-family for "${rawText.slice(0, 24)}"`;
      if (!seen.has(msg)) {
        seen.add(msg);
        warnings.push(msg);
      }
      continue;
    }
    const hasLocal = stack.some(
      (fam) =>
        (typeof localFontFaces !== 'undefined' && Object.hasOwn(localFontFaces, fam)) ||
        (typeof LOCAL_FONTS !== 'undefined' && Array.isArray(LOCAL_FONTS) && LOCAL_FONTS.some((f) => f && f.family === fam))
    );
    const msg = hasLocal
      ? `Unresolved glyph(s) in ${stack.join(', ')} for "${rawText.slice(0, 24)}"`
      : `Font not bundled offline: ${stack.join(', ')}`;
    if (!seen.has(msg)) {
      seen.add(msg);
      warnings.push(msg);
    }
  }
  return warnings;
}

async function convertSvgTextToOutlines(svgStr, options = {}) {
  if ((!ui.outlineText && !options?.creatorCallout) || typeof DOMParser === 'undefined') return svgStr;
  await ensureLib('opentype', 'vendor/opentype.min.js');
  if (typeof opentype === 'undefined') return svgStr;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgStr, 'image/svg+xml');
    const svgEl = doc.documentElement;
    if (!svgEl || svgEl.querySelector('parsererror')) return svgStr;

    const textEls = Array.from(svgEl.querySelectorAll('text'));
    if (!textEls.length) return svgStr;

    // Pre-collect all characters per (font family, weight) across the full declared fallback stack
    const charsByKey = new Map();
    for (const tEl of textEls) {
      const rawText = (tEl.textContent || '').trim();
      if (!rawText) continue;
      const stack = parseSvgFontStack(getInheritedSvgAttr(tEl, 'font-family') || '');
      const wt = String(normalizeSvgFontWeight(getInheritedSvgAttr(tEl, 'font-weight')));
      for (const fam of stack) {
        const key = `${fam}|${wt}`;
        charsByKey.set(key, (charsByKey.get(key) || '') + rawText);
      }
    }

    const fontMap = new Map();
    for (const [key, chars] of charsByKey.entries()) {
      const sep = key.lastIndexOf('|');
      const cleanFam = key.slice(0, sep);
      const wt = key.slice(sep + 1);
      const slices = await loadOpentypeFontSlices(cleanFam, chars, wt);
      if (slices && slices.length) fontMap.set(key, slices);
    }

    const curveCache = new Map();
    const copyAttrs = [
      'id',
      'class',
      'fill',
      'fill-opacity',
      'stroke',
      'stroke-opacity',
      'stroke-width',
      'stroke-linejoin',
      'stroke-linecap',
      'stroke-miterlimit',
      'stroke-dasharray',
      'paint-order',
      'opacity',
      'transform',
      'filter',
      'clip-path',
      'mask',
    ];

    for (const tEl of textEls) {
      const rawText = (tEl.textContent || '').trim();
      if (!rawText) continue;

      const stack = parseSvgFontStack(getInheritedSvgAttr(tEl, 'font-family') || '');
      const fSize = parseFloat(getInheritedSvgAttr(tEl, 'font-size') || '16');
      if (!stack.length || !fSize || isNaN(fSize)) continue;

      const wt = String(normalizeSvgFontWeight(getInheritedSvgAttr(tEl, 'font-weight')));
      const stackFonts = [];
      for (const fam of stack) {
        const slices = fontMap.get(`${fam}|${wt}`);
        if (slices && slices.length) stackFonts.push(...slices);
      }
      if (!stackFonts.length) continue;

      const track = parseSvgLetterSpacing(getInheritedSvgAttr(tEl, 'letter-spacing'), fSize);
      const baseline = getInheritedSvgAttr(tEl, 'dominant-baseline') || 'alphabetic';
      const tpEl = tEl.querySelector('textPath');
      let dStr = '';
      const spans = tpEl ? Array.from(tpEl.querySelectorAll('tspan[fill]')) : [];
      const glyphPaths = spans.length ? [] : null;
      let extraTransform = '';

      if (tpEl) {
        const href = tpEl.getAttribute('href') || tpEl.getAttribute('xlink:href') || '';
        const refId = href.replace(/^#/, '');
        if (!refId) continue;
        let curve = curveCache.get(refId);
        if (curve === undefined) {
          const refPath = doc.getElementById(refId);
          curve = refPath ? parseSvgCurvePath(refPath.getAttribute('d')) : null;
          curveCache.set(refId, curve);
        }
        if (!curve) continue;
        const tpAnchor =
          tpEl.getAttribute('text-anchor') || getInheritedSvgAttr(tEl, 'text-anchor') || 'start';
        const startOffset = tpEl.getAttribute('startOffset') || '0';
        const dyList = (tEl.getAttribute('dy') || '')
          .trim()
          .split(/[\s,]+/)
          .filter(Boolean)
          .map(Number);
        const rotList = (tEl.getAttribute('rotate') || '')
          .trim()
          .split(/[\s,]+/)
          .filter(Boolean)
          .map(Number);
        dStr = buildCurvedGlyphsPathData(
          stackFonts,
          rawText,
          fSize,
          track,
          curve,
          startOffset,
          tpAnchor,
          dyList,
          rotList,
          baseline,
          glyphPaths
        );
      } else {
        const items = resolveGlyphRuns(stackFonts, rawText);
        if (!items || !items.length) continue;

        const anchor = getInheritedSvgAttr(tEl, 'text-anchor') || 'start';
        const origX = parseFloat(tEl.getAttribute('x') || '0') || 0;
        let x = origX;
        let y = parseFloat(tEl.getAttribute('y') || '0') || 0;
        const rawDy = (tEl.getAttribute('dy') || '').trim().split(/[\s,]+/)[0];
        if (rawDy) {
          const dyNum = parseFloat(rawDy);
          if (!isNaN(dyNum)) y += rawDy.endsWith('em') ? dyNum * fSize : dyNum;
        }

        const advW = measureGlyphRunsWidth(items, fSize, track);
        if (anchor === 'middle') x -= advW / 2;
        else if (anchor === 'end') x -= advW;

        const targetLen = parseFloat(tEl.getAttribute('textLength') || '0') || 0;
        if (targetLen > 0 && advW > targetLen) {
          const sx = +(targetLen / advW).toFixed(4);
          extraTransform = `translate(${origX.toFixed(2)},0) scale(${sx},1) translate(${(-origX).toFixed(2)},0)`;
        }

        y += computeBaselineDy(items[0].font, fSize, baseline);
        dStr = buildStraightGlyphsPathData(items, x, y, fSize, track);
      }

      if (!dStr) continue;
      const coloured = glyphPaths && glyphPaths.length === spans.length;
      const pEl = doc.createElementNS(svgEl.namespaceURI, coloured ? 'g' : 'path');
      if (coloured) {
        glyphPaths.forEach((d,i) => {
          if (!d) return;
          const glyph = doc.createElementNS(svgEl.namespaceURI,'path');
          glyph.setAttribute('d',d);
          glyph.setAttribute('fill',spans[i].getAttribute('fill'));
          pEl.appendChild(glyph);
        });
      } else pEl.setAttribute('d', dStr);
      copyAttrs.forEach((attr) => {
        const v = tEl.getAttribute(attr);
        if (v !== null) pEl.setAttribute(attr, v);
      });
      if (extraTransform) {
        const prevTx = pEl.getAttribute('transform') || '';
        pEl.setAttribute('transform', prevTx ? `${prevTx} ${extraTransform}` : extraTransform);
      }
      tEl.parentNode.replaceChild(pEl, tEl);
    }

    return new XMLSerializer().serializeToString(svgEl);
  } catch (err) {
    console.warn('Text outline conversion fell back to standard SVG:', err);
    return svgStr;
  }
}
