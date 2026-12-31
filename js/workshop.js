'use strict';
// design lab shared production helpers, print-run math, and release manifests
// keeping your 50-piece indie drop organized like a tokyo toy show booth
function pressName(s, i) {
  const joined = [s.titleText || 'TOY', s.badgeNum || i + 1, s.colourway, s.rarity]
    .filter(Boolean)
    .join('_');
  const safe = typeof sanitizeFilenameSlug === 'function'
    ? sanitizeFilenameSlug(joined, 'TOY', { maxLen: 105 })
    : joined.normalize('NFC').replace(/[^\p{L}\p{N}_-]/gu, '_').slice(0, 105);
  return String(i + 1).padStart(3, '0') + '_' + safe;
}
function pressJobs(capacity) {
  if (stickers.every((s) => s.printQty == null))
    return Array.from({ length: Math.max(capacity, stickers.length) }, (_, i) => i % stickers.length);
  return stickers.flatMap((s, i) =>
    Array(Math.min(9999, Math.max(0, parseInt(s.printQty, 10) || 0))).fill(i)
  );
}
function isPressSvg(d) {
  return /^data:image\/svg\+xml[;,]/i.test(d || '');
}
function pressResetVector(s) {
  Object.assign(s, {
    artAutoTrim: false,
    artDefringe: false,
    artRemoveIslands: false,
    artBgMode: 'none',
    artOutlineW: 0,
    artTemp: 0,
    artHue: 0,
    artContrast: 100,
    artVibrance: 100,
    artVinylFilter: 'none',
  });
}
const vectorCache = new Map();
function pressVector(src) {
  if (vectorCache.has(src)) return vectorCache.get(src);
  const invalid = () => {
    throw Error('Use a plain SVG with outlined paths, basic shapes and flat colours.');
  };
  if (src.length > 12000000) invalid();
  const data = src.slice(src.indexOf(',') + 1);
  const xml = /;base64,/i.test(src)
    ? new TextDecoder().decode(Uint8Array.from(atob(data), (c) => c.charCodeAt(0)))
    : decodeURIComponent(data);
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) invalid();
  const root = new DOMParser().parseFromString(xml, 'image/svg+xml').documentElement;
  if (root.localName !== 'svg') invalid();
  const vb = (
    root.getAttribute('viewBox') ||
    '0 0 ' + parseFloat(root.getAttribute('width')) + ' ' + parseFloat(root.getAttribute('height'))
  )
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (vb.length !== 4 || !vb.every(Number.isFinite) || Math.min(...vb.slice(2)) <= 0) invalid();
  let count = 0;
  // Rebuild a small static geometry vocabulary. Never inject uploaded DOM or CSS.
  function build(el, depth = 0) {
    if (depth > 70 || ++count > 30000) invalid();
    const tag = el.localName;
    if (['metadata', 'desc', 'title', 'namedview'].includes(tag)) return '';
    if (depth && !['g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon'].includes(tag))
      invalid();
    const props = new Map(Array.from(el.attributes, (a) => [a.name, a.value]));
    if (props.has('class') || props.has('clip-path') || props.has('mask') || props.has('filter')) invalid();
    for (const prop of (props.get('style') || '').split(';')) {
      const [k, v] = prop.split(':');
      if (v) props.set(k.trim(), v.trim());
    }
    let attrs = '';
    for (const [k, v] of props) {
      if (
        !/^(d|transform|x|y|x1|x2|y1|y2|points|width|height|rx|ry|r|cx|cy|opacity|fill|fill-rule|fill-opacity|stroke|stroke-width|stroke-linecap|stroke-linejoin|stroke-miterlimit|stroke-opacity|stroke-dasharray|stroke-dashoffset|color|display|visibility)$/.test(
          k
        )
      )
        continue;
      if (!depth && ['width', 'height', 'x', 'y'].includes(k)) continue;
      if (!/^[a-z0-9.,%#() +\s\-]*$/i.test(v) || /url/i.test(v)) invalid();
      attrs += ' ' + k + '="' + v + '"';
    }
    const t = depth ? tag : 'g';
    return (
      '<' + t + attrs + '>' + Array.from(el.children, (x) => build(x, depth + 1)).join('') + '</' + t + '>'
    );
  }
  const body = build(root);
  if (!/<(path|rect|circle|ellipse|line|polyline|polygon)\b/.test(body)) invalid();
  const place = (size) =>
    '<svg xmlns="http://www.w3.org/2000/svg" x="' +
    -size / 2 +
    '" y="' +
    -size / 2 +
    '" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="' +
    vb.join(' ') +
    '">' +
    body +
    '</svg>';
  const result = {
    place,
    data:
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(place(2048).replace(' x="-1024" y="-1024"', '')),
  };
  if (vectorCache.size >= 10) vectorCache.delete(vectorCache.keys().next().value);
  vectorCache.set(src, result);
  return result;
}
function pressSplit(art, s, prefix, layers) {
  const out = { back: '', frame: '', front: '' };
  if (!art) return out;
  const part = layers?.pressPart;
  const put = (key, v) => {
    if (!part || part === key) out[key] = v;
  };
  if (s.pressDepth !== 'paint') {
    put(['front', 'frame'].includes(s.pressDepth) ? s.pressDepth : 'back', art);
    return out;
  }
  // Both halves use the same plate-space brush path, including on white separations.
  for (const key of ['back', 'front']) {
    const id = prefix + 'pop' + key;
    const brush = (s.pressMask || [])
      .map((line) => {
        if (!/^[ML0-9 ,.-]+$/.test(line.d)) return '';
        return (
          '<path fill="none" stroke="' +
          (!!line.erase === (key === 'back') ? 'white' : 'black') +
          '" stroke-width="' +
          (Number(line.w) || 70) +
          '" stroke-linecap="round" stroke-linejoin="round" d="' +
          line.d +
          '"/>'
        );
      })
      .join('');
    put(
      key,
      '<mask id="' +
        id +
        '" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1200" height="1200"><rect x="-100" y="-100" width="1200" height="1200" fill="' +
        (key === 'back' ? 'white' : 'black') +
        '"/>' +
        brush +
        '</mask><g mask="url(#' +
        id +
        ')">' +
        art.replace('creature-art', 'creature-art-' + key) +
        '</g>'
    );
  }
  return out;
}
const extraFoils = {
  ice22: 'Fractured opal',
  lathe22: 'Spun silver',
  oil: 'Oil slick',
  scale: 'Dragon scales',
  confetti: 'Gold confetti',
  aurora: 'Aurora',
  dotfoil: 'Micro dots',
  phosphor: 'Glow in the dark',
};
function pressFoil(p, style) {
  const colours = {
    ice22: ['#383069', '#b4e6ff', '#fdb8db', '#ffedac', '#56cfc8', '#433479'],
    lathe22: ['#41425a', '#edf3fa', '#8489a2', '#faf6ee', '#807483'],
    oil: ['#170f35', '#4e207a', '#10a69b', '#15375a', '#b03190', '#271635'],
    scale: ['#102445', '#18a498', '#e9df9d', '#426e97', '#0d3452'],
    confetti: ['#8b4925', '#f6cf69', '#fff4c1', '#b58032', '#fff6a2'],
    aurora: ['#47769e', '#52f6d1', '#c7f4fc', '#b198ff', '#ffcbca', '#72d3ff'],
    dotfoil: ['#747588', '#e4eaf1', '#ad89e4', '#74e4e3', '#f8edba'],
    phosphor: ['#efffdd', '#caff91', '#73d991', '#143d37'],
  }[style];
  const id = p + 'stock';
  const stops = colours
    .map((c, i) => '<stop offset="' + i / (colours.length - 1) + '" stop-color="' + c + '"/>')
    .join('');
  const gradient =
    style === 'phosphor'
      ? '<radialGradient id="' + id + '" r=".72">' + stops + '</radialGradient>'
      : '<linearGradient id="' + id + '" x2="1" y2=".65">' + stops + '</linearGradient>';
  let texture = '',
    w = 100,
    h = 100;
  if (style === 'ice22') {
    w = h = 400;
    for (let x = 0; x < 400; x += 100)
      for (let y = 0; y < 400; y += 100) {
        const a = x + 25 + ((x * 13 + y * 17) % 51),
          b = y + 25 + ((y * 7 + x * 19) % 51);
        const corners = [
          [x, y],
          [x + 100, y],
          [x + 100, y + 100],
          [x, y + 100],
        ];
        corners.forEach(
          (pt, i) =>
            (texture +=
              '<path d="M' +
              pt +
              ' L' +
              corners[(i + 1) % 4] +
              ' ' +
              a +
              ',' +
              b +
              'Z" fill="' +
              colours[(x / 100 + (3 * y) / 100 + i) % 6] +
              '" opacity=".44" stroke="#ffffff66" stroke-width=".9"/>')
        );
      }
  } else if (style === 'lathe22') {
    w = h = 200;
    for (let r = 2; r < 144; r += 3)
      texture +=
        '<circle cx="100" cy="100" r="' +
        r +
        '" fill="none" stroke="' +
        (r % 2 ? '#fff' : '#252530') +
        '" stroke-width="1.3" opacity=".32"/>';
  } else if (style === 'scale') {
    h = 64;
    texture =
      '<path d="M-50 0 Q0 64 50 0 Q100 64 150 0 M0 32 Q50 96 100 32" fill="#082542" fill-opacity=".25" stroke="#e3ffff" stroke-width="4"/>';
  } else if (style === 'confetti') {
    w = h = 240;
    for (let i = 1; i <= 38; i++)
      texture +=
        '<rect width="' +
        (6 + (i % 13)) +
        '" height="' +
        (4 + (i % 8)) +
        '" transform="translate(' +
        ((i * 71) % 234) +
        ' ' +
        ((i * i * 23) % 232) +
        ') rotate(' +
        i * 37 +
        ')" fill="' +
        colours[i % 5] +
        '"/>';
  } else if (style === 'dotfoil') {
    w = h = 16;
    texture =
      '<circle cx="8" cy="8" r="5" fill="#fff" opacity=".7"/><circle cx="7" cy="6" r="4" fill="#223377" opacity=".36"/>';
  } else if (style === 'oil' || style === 'aurora') {
    w = h = 1000;
    for (let i = 0; i < 27; i++)
      texture +=
        '<path d="M -30 ' +
        (i * 60 - 300) +
        ' q 300 -420 530 0 t 530 0" fill="none" stroke="' +
        colours[i % 6] +
        '" opacity=".31" stroke-width="' +
        (style === 'oil' ? 12 + (i % 4) * 11 : 70) +
        '"/>';
  }
  const gloss = ['ice22', 'lathe22'].includes(style)
    ? `<svg width="1000" height="1000" overflow="hidden"><defs><linearGradient id="${id}light" x2="1" y2=".54"><stop stop-color="#061224"/><stop offset=".28" stop-color="#328dd6"/><stop offset=".42" stop-color="#f6afff"/><stop offset=".49" stop-color="#fffcdb"/><stop offset=".58" stop-color="#f18566"/><stop offset=".75" stop-color="#11484b"/><stop offset="1" stop-color="#190841"/></linearGradient></defs><rect class="foil-spectral" x="-500" y="-500" width="2000" height="2000" opacity=".26" fill="url(#${id}light)"/></svg>`
    : '';
  return (
    '<g id="' +
    p +
    'backdrop"><defs>' +
    gradient +
    '<pattern id="' +
    id +
    'tile" patternUnits="userSpaceOnUse" width="' +
    w +
    '" height="' +
    h +
    '">' +
    texture +
    '</pattern></defs><rect width="1000" height="1000" fill="url(#' +
    id +
    ')"/><rect width="1000" height="1000" fill="url(#' +
    id +
    'tile)"/>' +
    gloss +
    '</g>'
  );
}

const labEl = (id) => document.getElementById(id);
const pressPalettes = [
  ['Marble GLO flesh', 'ffc2ae', 'dd7568', 'dbff9d', '493445'],
  ['Unpainted flesh', 'ffdcc0', 'dc9374', 'fff3ce', '592d27'],
  ['Toxic sludge', 'b6ff28', '267b31', 'bf9aff', '360b53'],
  ['Funeral gold', 'ecd38a', 'ae7d39', 'd8b16e', '17151c'],
  ['Strawberry milk', 'fff4d9', 'fa91ab', 'ffcee3', 'a51138'],
  ['Rotten flesh', 'd0c657', '8b8038', 'ecb978', '502b4c'],
  ['Ghost', 'ffffff', 'a3e2ea', 'e9faf2', '315263'],
  ['Blood moon', 'ff451a', '911420', 'ffbd52', '210f16'],
  ['Funeral jade', '9bd8b8', '13615b', 'c48059', '14282a'],
  ['Oil spill', 'bf81ff', '1a87a2', '00eec3', '27133a'],
  ['Vintage vinyl', 'ff4731', 'b4232d', 'dadfe9', '143b7a'],
  ['Prototype', 'e0e0dc', '88898d', 'bcbdbe', '343435'],
].map(([name, a, b, g, d]) => ({
  name,
  style: {
    colourway: name,
    col1: '#' + a,
    col2: '#' + b,
    gold: '#' + g,
    accent: '#' + d,
    titleFill: 'gradient',
    borderFill: 'solid',
  },
}));
const PRESS_LOCKS_STORAGE_KEY = 'haku_press_locks_v1';
function loadPressLocks() {
  try {
    const raw = localStorage.getItem(PRESS_LOCKS_STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr.filter((k) => typeof k === 'string') : []);
  } catch {
    return new Set();
  }
}
function savePressLocks() {
  try {
    localStorage.setItem(PRESS_LOCKS_STORAGE_KEY, JSON.stringify([...pressLocks]));
  } catch {}
}
const pressLocks = loadPressLocks();
const labOptions = (id) => {
  const el = labEl(id);
  return el && el.options ? Array.from(el.options, (o) => ({ name: o.text, value: o.value })) : [];
};

const VINYL_SIM_PRESETS47 = {
  'Marble GLO Flesh': { enabled: true, translucency: 18, glitter: 0, glitterCol: '#fff4b8', marbleMix: 55, marbleCol: '#dd7568', gidGlow: 42, gidCol: '#dbff9d', gidDarkroom: false, sprayMode: 'top', sprayCol: '#6d2b46', sprayAmt: 24, finish: 'gloss', partsActive: true, bodyCol: '#ffc2ae', eyeCol: '#fff04d', teethCol: '#fffdf5' },
  'GID Green': { enabled: true, translucency: 14, glitter: 0, glitterCol: '#e9ffbf', marbleMix: 12, marbleCol: '#9be858', gidGlow: 85, gidCol: '#c6ff6b', gidDarkroom: true, sprayMode: 'none', sprayCol: '#1b4332', sprayAmt: 0, finish: 'gloss', partsActive: true, bodyCol: '#d9ff9c', eyeCol: '#ff2a54', teethCol: '#f4ffe0' },
  'Clear Glitter': { enabled: true, translucency: 58, glitter: 72, glitterCol: '#ffe680', marbleMix: 0, marbleCol: '#60a5fa', gidGlow: 0, gidCol: '#c6ff6b', gidDarkroom: false, sprayMode: 'bottom', sprayCol: '#ff2e63', sprayAmt: 28, finish: 'gloss', partsActive: false, bodyCol: '#e0f2fe', eyeCol: '#ffffff', teethCol: '#ffffff' },
  'Matte Kuro Spray': { enabled: true, translucency: 0, glitter: 10, glitterCol: '#cbd5e1', marbleMix: 0, marbleCol: '#1e1b24', gidGlow: 0, gidCol: '#c6ff6b', gidDarkroom: false, sprayMode: 'top', sprayCol: '#e11d48', sprayAmt: 52, finish: 'matte', partsActive: true, bodyCol: '#242028', eyeCol: '#facc15', teethCol: '#f5efe3' },
};

const FOIL_EDITOR_PRESETS48 = {
  'Bikkuri Prism': { enabled: true, cellSize: 28, angle: 0, direction: 'linear', rainbowIntensity: 72, coverageMode: 'full', lightX: 32, lightY: 26 },
  'Diagonal Rainbow': { enabled: true, cellSize: 44, angle: 45, direction: 'linear', rainbowIntensity: 88, coverageMode: 'diagonal-band', lightX: 65, lightY: 30 },
  'Border-Only Foil': { enabled: true, cellSize: 24, angle: 15, direction: 'linear', rainbowIntensity: 68, coverageMode: 'border-only', lightX: 50, lightY: 20 },
  'Spotlight Holo': { enabled: true, cellSize: 36, angle: 30, direction: 'radial', rainbowIntensity: 80, coverageMode: 'center-only', lightX: 48, lightY: 42 },
};

const VINTAGE_PRINT_PRESETS49 = {
  'Shōwa Dagashiya': { enabled: true, misreg: 28, halftone: 34, paperAge: 42, inkSpread: 22, fade: 26, wornEdges: 32, photocopy: 0 },
  '1980s Risograph': { enabled: true, misreg: 52, halftone: 48, paperAge: 24, inkSpread: 38, fade: 18, wornEdges: 16, photocopy: 0 },
  'Sun-Faded Vending': { enabled: true, misreg: 16, halftone: 22, paperAge: 68, inkSpread: 14, fade: 66, wornEdges: 58, photocopy: 0 },
  'Zine Photocopy': { enabled: true, misreg: 0, halftone: 56, paperAge: 28, inkSpread: 30, fade: 20, wornEdges: 40, photocopy: 82 },
};
function renderVintagePrintPanel(area, s) {
  const cur = {
    enabled: true,
    misreg: 0,
    halftone: 0,
    paperAge: 0,
    inkSpread: 0,
    fade: 0,
    wornEdges: 0,
    photocopy: 0,
    ...(s.vintagePrint49 || {}),
  };
  const pic = makeLabBlock(
    area,
    'Vintage Japanese Printing Effects',
    `
    <div class="labTools" id="vpPresets49"></div>
    <label><input id="vpOn49" type="checkbox"> Enable vintage print effects</label>
    <div class="lab-row"><label>Ink misregistration</label><input id="vpMisreg49" type="range" min="0" max="100" value="${cur.misreg}"><output id="vpMisregVal49">${cur.misreg}%</output></div>
    <div class="lab-row"><label>Halftone density</label><input id="vpHalftone49" type="range" min="0" max="100" value="${cur.halftone}"><output id="vpHalftoneVal49">${cur.halftone}%</output></div>
    <div class="lab-row"><label>Paper ageing</label><input id="vpAge49" type="range" min="0" max="100" value="${cur.paperAge}"><output id="vpAgeVal49">${cur.paperAge}%</output></div>
    <div class="lab-row"><label>Ink spread</label><input id="vpSpread49" type="range" min="0" max="100" value="${cur.inkSpread}"><output id="vpSpreadVal49">${cur.inkSpread}%</output></div>
    <div class="lab-row"><label>Faded colours</label><input id="vpFade49" type="range" min="0" max="100" value="${cur.fade}"><output id="vpFadeVal49">${cur.fade}%</output></div>
    <div class="lab-row"><label>Worn edges</label><input id="vpWorn49" type="range" min="0" max="100" value="${cur.wornEdges}"><output id="vpWornVal49">${cur.wornEdges}%</output></div>
    <div class="lab-row"><label>Photocopy degradation</label><input id="vpCopy49" type="range" min="0" max="100" value="${cur.photocopy}"><output id="vpCopyVal49">${cur.photocopy}%</output></div>
    <div class="labTools">
      <button type="button" id="vpApply49" class="primary">Apply to this design</button>
      <button type="button" id="vpApplyAll49">Apply to all designs</button>
      <button type="button" id="vpClear49">Reset effects</button>
    </div>`
  );
  const el = (id) => labEl(id);
  const syncInputs = (st) => {
    el('vpOn49').checked = Boolean(st.enabled);
    el('vpMisreg49').value = st.misreg;
    el('vpHalftone49').value = st.halftone;
    el('vpAge49').value = st.paperAge;
    el('vpSpread49').value = st.inkSpread;
    el('vpFade49').value = st.fade;
    el('vpWorn49').value = st.wornEdges;
    el('vpCopy49').value = st.photocopy;
  };
  const readState = () => ({
    enabled: Boolean(el('vpOn49').checked),
    misreg: Number(el('vpMisreg49').value) || 0,
    halftone: Number(el('vpHalftone49').value) || 0,
    paperAge: Number(el('vpAge49').value) || 0,
    inkSpread: Number(el('vpSpread49').value) || 0,
    fade: Number(el('vpFade49').value) || 0,
    wornEdges: Number(el('vpWorn49').value) || 0,
    photocopy: Number(el('vpCopy49').value) || 0,
  });
  const redraw = () => {
    const st = readState();
    el('vpMisregVal49').textContent = st.misreg + '%';
    el('vpHalftoneVal49').textContent = st.halftone + '%';
    el('vpAgeVal49').textContent = st.paperAge + '%';
    el('vpSpreadVal49').textContent = st.inkSpread + '%';
    el('vpFadeVal49').textContent = st.fade + '%';
    el('vpWornVal49').textContent = st.wornEdges + '%';
    el('vpCopyVal49').textContent = st.photocopy + '%';
    updateGallery(st);
  };
  const updateGallery = mountEffectGallery65(
    el('vpPresets49'), pic, s, VINTAGE_PRINT_PRESETS49,
    st => ({ ...s, vintagePrint49: st }),
    preset => { syncInputs(preset); redraw(); }
  );
  syncInputs(cur);
  area.querySelector('.lab-tools-col').oninput = redraw;
  el('vpApply49').onclick = () => {
    s.vintagePrint49 = readState();
    labSave('Applied vintage print effects');
  };
  setAllDesignsAction(el('vpApplyAll49'));
  el('vpApplyAll49').onclick = () => {
    const st = readState();
    for (const plate of stickers) plate.vintagePrint49 = { ...st };
    labSave('Applied vintage print effects to all designs');
  };
  el('vpClear49').onclick = () => {
    delete s.vintagePrint49;
    labSave('Cleared vintage print effects');
  };
  redraw();
}

function renderFoilEditorPanel(area, s) {
  const cur = {
    enabled: true,
    cellSize: 32,
    angle: 0,
    direction: 'linear',
    rainbowIntensity: 70,
    coverageMode: 'full',
    customMaskAssetId: null,
    lightX: 34,
    lightY: 28,
    ...(s.foilEditor48 || {}),
  };
  const pic = makeLabBlock(
    area,
    'Holographic Foil Editor',
    `
    <div class="labTools" id="foilPresets48"></div>
    <label><input id="feOn48" type="checkbox"> Enable holographic foil editor</label>
    <div class="lab-row"><label>Prism cell</label><input id="feCell48" type="range" min="12" max="120" value="${cur.cellSize}"><output id="feCellVal48">${cur.cellSize}px</output></div>
    <div class="lab-row"><label>Rotation</label><input id="feAngle48" type="range" min="0" max="360" value="${cur.angle}"><output id="feAngleVal48">${cur.angle}°</output></div>
    <div class="lab-row"><label>Direction</label><select id="feDir48"><option value="linear">Linear sweep</option><option value="radial">Radial burst</option></select></div>
    <div class="lab-row"><label>Rainbow</label><input id="feRain48" type="range" min="0" max="100" value="${cur.rainbowIntensity}"><output id="feRainVal48">${cur.rainbowIntensity}%</output></div>
    <div class="lab-row"><label>Coverage</label><select id="feCov48">
      <option value="full">Full surface</option>
      <option value="border-only">Border only</option>
      <option value="center-only">Center halo</option>
      <option value="vignette">Edge vignette</option>
      <option value="diagonal-band">Diagonal band</option>
      <option value="custom-mask">Custom reflective mask</option>
    </select></div>
    <label>Custom reflective mask (white = foil)<input id="feMaskFile48" type="file" accept="image/*"></label>
    <div class="foil-light-wrap48">
      <div class="lab-row"><span>Interactive light position</span><output id="feLightVal48">${cur.lightX}%, ${cur.lightY}%</output></div>
      <div id="feLightPad48" class="foil-light-pad48" role="slider" tabindex="0" aria-label="Interactive light position">
        <span id="feLightDot48" class="foil-light-dot48"></span>
      </div>
    </div>
    <div class="labTools">
      <button type="button" id="feApply48" class="primary">Apply to this design</button>
      <button type="button" id="feApplyAll48">Apply to all designs</button>
      <button type="button" id="feClear48">Reset foil editor</button>
    </div>`
  );
  const el = (id) => labEl(id);
  let customMaskAssetId = cur.customMaskAssetId || null;
  let lightX = cur.lightX;
  let lightY = cur.lightY;

  const syncInputs = (st) => {
    el('feOn48').checked = Boolean(st.enabled);
    el('feCell48').value = st.cellSize;
    el('feAngle48').value = st.angle;
    el('feDir48').value = st.direction || 'linear';
    el('feRain48').value = st.rainbowIntensity;
    el('feCov48').value = st.coverageMode || 'full';
    lightX = st.lightX != null ? st.lightX : 34;
    lightY = st.lightY != null ? st.lightY : 28;
    updateLightDot();
  };
  const updateLightDot = () => {
    const dot = el('feLightDot48');
    if (dot) {
      dot.style.left = lightX + '%';
      dot.style.top = lightY + '%';
    }
    const out = el('feLightVal48');
    if (out) out.textContent = Math.round(lightX) + '%, ' + Math.round(lightY) + '%';
  };
  const readState = () => ({
    enabled: Boolean(el('feOn48').checked),
    cellSize: Number(el('feCell48').value) || 32,
    angle: Number(el('feAngle48').value) || 0,
    direction: el('feDir48').value || 'linear',
    rainbowIntensity: Number(el('feRain48').value) || 0,
    coverageMode: el('feCov48').value || 'full',
    customMaskAssetId,
    lightX: Math.round(lightX),
    lightY: Math.round(lightY),
  });
  const redraw = () => {
    const st = readState();
    el('feCellVal48').textContent = st.cellSize + 'px';
    el('feAngleVal48').textContent = st.angle + '°';
    el('feRainVal48').textContent = st.rainbowIntensity + '%';
    updateGallery(st);
  };
  const updateGallery = mountEffectGallery65(
    el('foilPresets48'), pic, s, FOIL_EDITOR_PRESETS48,
    st => ({ ...s, backdrop: 'holo', foilEditor48: st }),
    preset => { syncInputs(preset); redraw(); }
  );

  const pad = el('feLightPad48');
  let dragging = false;
  const moveLight = (clientX, clientY) => {
    const r = pad.getBoundingClientRect();
    if (!r.width || !r.height) return;
    lightX = Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100));
    lightY = Math.max(0, Math.min(100, ((clientY - r.top) / r.height) * 100));
    updateLightDot();
    redraw();
  };
  pad.onpointerdown = (e) => {
    dragging = true;
    pad.setPointerCapture?.(e.pointerId);
    moveLight(e.clientX, e.clientY);
  };
  pad.onpointermove = (e) => {
    if (dragging) moveLight(e.clientX, e.clientY);
  };
  pad.onpointerup = () => { dragging = false; };

  el('feMaskFile48').onchange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof registerArtAsset === 'function') {
        customMaskAssetId = registerArtAsset(String(reader.result || ''));
        el('feCov48').value = 'custom-mask';
        redraw();
      }
    };
    reader.readAsDataURL(file);
  };

  syncInputs(cur);
  area.querySelector('.lab-tools-col').oninput = redraw;
  el('feApply48').onclick = () => {
    s.backdrop = 'holo';
    s.foilEditor48 = readState();
    labSave('Applied holographic foil settings');
  };
  setAllDesignsAction(el('feApplyAll48'));
  el('feApplyAll48').onclick = () => {
    const st = readState();
    for (const plate of stickers) {
      plate.backdrop = 'holo';
      plate.foilEditor48 = { ...st };
    }
    labSave('Applied holographic foil settings to all designs');
  };
  el('feClear48').onclick = () => {
    delete s.foilEditor48;
    labSave('Reset holographic foil editor');
  };
  redraw();
}

function renderVinylSimulatorPanel(area, s) {
  const cur = {
    enabled: true,
    translucency: 0,
    glitter: 0,
    glitterCol: '#fff4b8',
    marbleMix: 0,
    marbleCol: '#dd7568',
    gidGlow: 0,
    gidCol: '#c6ff6b',
    gidDarkroom: false,
    sprayMode: 'none',
    sprayCol: '#ff2e63',
    sprayAmt: 35,
    finish: 'gloss',
    partsActive: false,
    bodyCol: '#ffc2ae',
    eyeCol: '#ffef3d',
    teethCol: '#fffdf5',
    ...(s.vinylSim47 || {}),
  };
  const pic = makeLabBlock(
    area,
    'Physical Vinyl Colourway Simulator',
    `
    <div class="labTools" id="vinylPresets47"></div>
    <label><input id="vSimOn47" type="checkbox"> Enable physical vinyl simulation</label>
    <div class="lab-row"><label>Translucent</label><input id="vTrans47" type="range" min="0" max="85" value="${cur.translucency}"><output id="vTransVal47">${cur.translucency}%</output></div>
    <div class="lab-row"><label>Glitter</label><input id="vGlit47" type="range" min="0" max="100" value="${cur.glitter}"><input id="vGlitCol47" type="color" value="${cur.glitterCol}"></div>
    <div class="lab-row"><label>Marble mix</label><input id="vMarb47" type="range" min="0" max="100" value="${cur.marbleMix}"><input id="vMarbCol47" type="color" value="${cur.marbleCol}"></div>
    <div class="lab-row"><label>GID glow</label><input id="vGid47" type="range" min="0" max="100" value="${cur.gidGlow}"><input id="vGidCol47" type="color" value="${cur.gidCol}"></div>
    <label><input id="vGidDark47" type="checkbox"> Darkroom GID preview</label>
    <div class="lab-row"><label>Spray</label><select id="vSprayMode47"><option value="none">None</option><option value="top">Top fade</option><option value="bottom">Bottom fade</option><option value="split">Side split</option></select><input id="vSprayCol47" type="color" value="${cur.sprayCol}"></div>
    <div class="lab-row"><label>Spray amt</label><input id="vSprayAmt47" type="range" min="0" max="100" value="${cur.sprayAmt}"><output id="vSprayAmtVal47">${cur.sprayAmt}%</output></div>
    <div class="lab-row"><label>Finish</label><select id="vFinish47"><option value="gloss">Gloss vinyl</option><option value="satin">Satin vinyl</option><option value="matte">Matte vinyl</option></select></div>
    <label><input id="vPartsOn47" type="checkbox"> Separate body / eye / teeth colours</label>
    <div class="lab-row"><label>Body</label><input id="vBodyCol47" type="color" value="${cur.bodyCol}"><label>Eyes</label><input id="vEyeCol47" type="color" value="${cur.eyeCol}"><label>Teeth</label><input id="vTeethCol47" type="color" value="${cur.teethCol}"></div>
    <div class="labTools">
      <button type="button" id="vApply47" class="primary">Apply to this design</button>
      <button type="button" id="vClear47">Clear vinyl sim</button>
    </div>`
  );
  const el = (id) => labEl(id);
  const syncInputs = (st) => {
    el('vSimOn47').checked = Boolean(st.enabled);
    el('vTrans47').value = st.translucency;
    el('vTransVal47').textContent = st.translucency + '%';
    el('vGlit47').value = st.glitter;
    el('vGlitCol47').value = st.glitterCol;
    el('vMarb47').value = st.marbleMix;
    el('vMarbCol47').value = st.marbleCol;
    el('vGid47').value = st.gidGlow;
    el('vGidCol47').value = st.gidCol;
    el('vGidDark47').checked = Boolean(st.gidDarkroom);
    el('vSprayMode47').value = st.sprayMode;
    el('vSprayCol47').value = st.sprayCol;
    el('vSprayAmt47').value = st.sprayAmt;
    el('vSprayAmtVal47').textContent = st.sprayAmt + '%';
    el('vFinish47').value = st.finish;
    el('vPartsOn47').checked = Boolean(st.partsActive);
    el('vBodyCol47').value = st.bodyCol;
    el('vEyeCol47').value = st.eyeCol;
    el('vTeethCol47').value = st.teethCol;
  };
  const readState = () => ({
    enabled: Boolean(el('vSimOn47').checked),
    translucency: Number(el('vTrans47').value) || 0,
    glitter: Number(el('vGlit47').value) || 0,
    glitterCol: el('vGlitCol47').value,
    marbleMix: Number(el('vMarb47').value) || 0,
    marbleCol: el('vMarbCol47').value,
    gidGlow: Number(el('vGid47').value) || 0,
    gidCol: el('vGidCol47').value,
    gidDarkroom: Boolean(el('vGidDark47').checked),
    sprayMode: el('vSprayMode47').value,
    sprayCol: el('vSprayCol47').value,
    sprayAmt: Number(el('vSprayAmt47').value) || 0,
    finish: el('vFinish47').value,
    partsActive: Boolean(el('vPartsOn47').checked),
    bodyCol: el('vBodyCol47').value,
    eyeCol: el('vEyeCol47').value,
    teethCol: el('vTeethCol47').value,
  });
  const redraw = () => {
    const st = readState();
    el('vTransVal47').textContent = st.translucency + '%';
    el('vSprayAmtVal47').textContent = st.sprayAmt + '%';
    updateGallery(st);
  };
  const updateGallery = mountEffectGallery65(
    el('vinylPresets47'), pic, s, VINYL_SIM_PRESETS47,
    st => ({ ...s, vinylSim47: st }),
    preset => { syncInputs(preset); redraw(); }
  );
  syncInputs(cur);
  area.querySelector('.lab-tools-col').oninput = redraw;
  el('vApply47').onclick = () => {
    s.vinylSim47 = readState();
    labSave('Applied physical vinyl colourway');
  };
  el('vClear47').onclick = () => {
    delete s.vinylSim47;
    labSave('Cleared vinyl simulation');
  };
  redraw();
}

function pressVariationGroups(s, foilOnly = false) {
  const sw = pickRand(DENTOSHOKU_SWATCHES);
  const borderOpts = labOptions('sBorderStyle');
  const holoOpts = labOptions('sHoloStyle').filter((o) => !['reverse', 'cosmos', 'oil', 'custom21'].includes(o.value));
  const texOpts = labOptions('sHoloTexture');
  // Pick a fresh foil stock when foilOnly is enabled (Shuffle Style and Lab Variations).
  const stocks = foilOnly
    ? holoOpts.filter(o => o.value && ![s.holoStyle, 'omamori38', 'blackprism38'].includes(o.value))
    : holoOpts;
  const bd = foilOnly ? 'holo' : pickRand(['holo', 'holo', 'transparent', 'white']);
  const usePat = bd === 'holo' && Math.random() < 0.45;
  return {
    Border: {
      borderStyle: borderOpts.length ? pickRand(borderOpts).value : s.borderStyle,
      cornerStyle: 'match',
      borderFill: pickRand(['solid', 'gold-grad', 'silver-grad', 'copper-grad', 'rainbow-grad']),
    },
    Layout: {
      layoutMode: pickRand(['band', 'rails']),
      crestShape: pickRand(['diamond', 'octagon', 'hanko', 'double-circle', 'hanko-gourd']),
    },
    Type: {
      titleFont: pickRand(
        /[ぁ-ヿ一-龯]/.test(s.titleText)
          ? TITLE_FONTS.filter((f) => ['Yuji Boku', 'Dela Gothic One', 'Noto Sans JP', 'Noto Serif JP'].includes(f.family))
          : TITLE_FONTS
      ).family,
      kanjiFont: pickRand(KANJI_FONTS).family,
      titleFill: pickRand(['gradient', 'solid', 'chrome', 'sunset', 'gold']),
    },
    Palette: { titleInk1:null, titleInk2:null, titleTrimInk:null, col1: sw.col1, col2: sw.col2, accent: sw.accent, gold: sw.gold, colourway: sw.name },
    Foil: {
      holoStyle: stocks.length ? pickRand(stocks).value : s.holoStyle,
      holoTexture: texOpts.length ? pickRand(texOpts).value : s.holoTexture,
    },
    Background: {
      backdrop: bd,
      starburstMode: 'none',
      centerFillMode: usePat ? 'pattern' : 'none',
      centerFillPattern: pickRand(['rays', 'speedlines', 'halftone', 'rings', 'stripes', 'seigaiha']),
      centerFillFoilMode: pickRand(['block', 'tint']),
      centerFillInvert: Math.random() < 0.35,
      centerFillCol: sw.accent,
      centerFillOp: usePat ? 85 : 35,
    },
  };
}
function pressVariation(s) {
  const style = {};
  const groups = pressVariationGroups(s, true);
  for (const [key, patch] of Object.entries(groups))
    if (!pressLocks.has(key) && !(s.lockStock23 && ['Foil', 'Background'].includes(key)))
      Object.assign(style, patch);
  return style;
}
function pressHeaderVariation() {
  // Visual-only header shuffle: preserves hcSize, hcCustomW/H, hcHoleType, hcStapleCount, hcShape, hcBagFinish & text.
  const different = (values, current) => {
    const alts = values.filter((v) => v !== current);
    return alts.length ? pickRand(alts) : current;
  };
  const roll = (id, current) => {
    const vals = labOptions(id).map((o) => o.value).filter(Boolean);
    return vals.length ? different(vals, current) : current;
  };
  const style = pressCardVariation();
  if (!pressLocks.has('Layout')) {
    style.hcFrontLayout = roll('hcFrontLayout', card.hcFrontLayout);
    style.hcBackLayout = roll('hcBackLayout', card.hcBackLayout);
  }
  if (!pressLocks.has('Palette')) {
    style.hcBackTheme = roll('hcBackTheme', card.hcBackTheme);
  }
  if (!pressLocks.has('Type')) {
    style.hcTitleWarp = roll('hcTitleWarp', card.hcTitleWarp);
    style.hcStampMode = roll('hcStampMode', card.hcStampMode);
  }
  if (!pressLocks.has('Background')) {
    style.hcRisoMode = Math.random() < 0.3;
    style.hcAgedCard = Math.random() < 0.4;
  }
  return style;
}
function pressOfudaVariation() {
  // Visual-only Ofuda shuffle: preserves ofudaSize, ofudaFoldPos, and all maker/talisman wording.
  const different = (values, current) => {
    const alts = values.filter((v) => v !== current);
    return alts.length ? pickRand(alts) : current;
  };
  const style = {};
  if (!pressLocks.has('Layout')) {
    style.ofudaLayout = different(['fuin', 'talisman', 'senjafuda', 'classic'], card.ofudaLayout);
  }
  if (!pressLocks.has('Background')) {
    style.ofudaStock = different(['washi', 'unryu', 'ki-washi', 'vermilion', 'sumi', 'gold', 'aizome'], card.ofudaStock);
    style.ofudaWeathered = Math.random() < 0.65;
  }
  if (!pressLocks.has('Border')) {
    style.ofudaBorder = different(['double', 'shimenawa', 'raimon', 'carved', 'senja-waku', 'cloud-corner', 'none'], card.ofudaBorder);
  }
  if (!pressLocks.has('Type')) {
    style.ofudaStampStyle = different(['shuin-center', 'shuin-dual', 'hanko-bottom', 'none'], card.ofudaStampStyle);
  }
  return style;
}
function pressStickerBackVariation(s) {
  // Visual-only Ura-seal back shuffle: preserves ui.stickerBackSlit, size, bleed, and wording.
  const stocks = typeof URA_SEAL_STOCKS !== 'undefined' ? Object.keys(URA_SEAL_STOCKS) : ['washi', 'cream', 'kraft', 'sumi', 'gold'];
  const cur = ui.stickerBackStock || 'washi';
  const alts = stocks.filter((k) => k !== cur);
  const uiStyle = {};
  if (!pressLocks.has('Background') && !s.lockStock23 && alts.length) {
    uiStyle.stickerBackStock = pickRand(alts);
  }
  const plateStyle = {};
  if (!pressLocks.has('Type')) {
    const g = pressVariationGroups(s);
    plateStyle.titleFont = g.Type.titleFont;
  }
  return { plateStyle, uiStyle };
}
function pressContextShuffle(mode = ui.mode, s = stickers[ui.activeIdx]) {
  const m = mode || 'kit';
  if (m === 'sticker') return { mode: m, label: 'Seal', plateStyle: pressVariation(s), cardStyle: {}, uiStyle: {} };
  if (m === 'sticker-back') {
    const r = pressStickerBackVariation(s);
    return { mode: m, label: 'Seal Back', plateStyle: r.plateStyle, cardStyle: {}, uiStyle: r.uiStyle };
  }
  if (m === 'card-front' || m === 'card-back' || m === 'spread') {
    return { mode: m, label: 'Backing Card', plateStyle: {}, cardStyle: pressCardVariation(), uiStyle: {} };
  }
  if (m === 'header-card') {
    return { mode: m, label: 'Header Card', plateStyle: {}, cardStyle: pressHeaderVariation(), uiStyle: {} };
  }
  if (m === 'ofuda') {
    return { mode: m, label: 'Ofuda', plateStyle: {}, cardStyle: pressOfudaVariation(), uiStyle: {} };
  }
  return { mode: 'kit', label: 'Full Kit', plateStyle: pressVariation(s), cardStyle: pressCardVariation(), uiStyle: {} };
}
function pressCardVariation() {
  if (pressLocks.has('Backing card')) return {};
  // Exclude the current value so a shuffle is visible even with the sleeve hidden.
  const different = (values, current) => {
    const alternatives = values.filter((v) => v !== current);
    return alternatives.length ? pickRand(alternatives) : current;
  };
  const roll = (id, current, exclude = []) =>
    different(
      labOptions(id)
        .map((o) => o.value)
        .filter((v) => v && !exclude.includes(v)),
      current
    );
  const palKey = different(Object.keys(CARD_PALETTES), card.palettePreset);
  const style = {};
  const groups = {
    Palette: card.palettePreset === 'sync' ? {} : { palettePreset: palKey, ...CARD_PALETTES[palKey] },
    Border: { frameStyle: roll('cFrameStyle', card.frameStyle) },
    Background: {
      pattern: roll('cPattern', card.pattern, ['none']),
      groundStyle: roll('cGroundStyle', card.groundStyle),
      overlay: roll('cOverlay', card.overlay),
      groundHalftone: Math.random() < 0.35,
      washiGrain: Math.random() < 0.45,
    },
    Type: { headFont: roll('cHeadFont', card.headFont) },
    Layout: {
      headEmblem: roll('cHeadEmblem', card.headEmblem, ['none']),
      backEmblem: roll('cBackEmblem', card.backEmblem, ['none']),
    },
  };
  for (const [key, patch] of Object.entries(groups)) if (!pressLocks.has(key)) Object.assign(style, patch);
  return style;
}
// Nested editors replace a Lab panel without going through the main room navigation.
function enterLabDetail(area, render, back) {
  const page = getComputedStyle(labEl('pressLab')).position !== 'fixed';
  const host = page ? document.scrollingElement : area;
  const saved = host.scrollTop;
  const restore = () => {
    back();
    requestAnimationFrame(() => { host.scrollTop = saved; });
  };
  area.replaceChildren();
  render(restore);
  host.scrollTop = 0;
  area.scrollTop = 0;
}

function labSave(msg) {
  labEl('pressLab').close();
  commitHistoryNow();
  syncAllControls();
  renderStage();
  loadActiveFonts().then(renderStage);
  persistStudioState();
  toast(msg);
  if (typeof playHankoStamp77 === 'function') playHankoStamp77('済', pickEnJa('Applied', '適用済'));
}
let pressSequence = 0;
function labPreview(s) {
  return renderStickerSVG(s, 'lab' + ++pressSequence + '-', { includeBackdrop: true, includeArt: true });
}
function installWorkshop() {
  if (labEl('pressLab')) labEl('pressLab').remove();
  for (const [key, name] of Object.entries({ ...extraFoils, ...FOIL_STOCK_NAMES })) {
    if (!labOptions('sHoloStyle').some((o) => o.value === key))
      labEl('sHoloStyle').add(new Option(name, key));
  }
  const dlg = document.createElement('dialog');
  if (!labOptions('sHoloStyle').some((o) => o.value === 'custom21'))
    labEl('sHoloStyle').add(new Option('Custom foil', 'custom21'));
  dlg.id = 'pressLab';
  dlg.innerHTML =
    '<header><strong>箔 &nbsp; <span>Design Lab</span></strong><small>HAKU PRESS</small><button id="labClose" aria-label="Back to desk">← Back to Desk</button></header><nav></nav><section></section>';
  const mainWrap = document.querySelector('#pressHeader + div');
  if (mainWrap) mainWrap.append(dlg);
  else document.body.append(dlg);
  dlg.onkeydown = (e) => {
    if (e.key === 'Escape' && dlg.querySelector(':popover-open')) { e.stopPropagation(); return; }
    if (e.key === 'Escape' && dlg.open) {
      if (railToggle.getAttribute('aria-expanded') === 'true') {
        e.preventDefault();
        e.stopPropagation();
        showRail(false);
        railToggle.focus();
        return;
      }
      const inp = document.getElementById('inpLabFilter');
      if (document.activeElement === inp && inp.value) return;
      e.preventDefault();
      dlg.close();
      return;
    }
    e.stopPropagation();
  };
  dlg.onclose = () => {
    if (dlg.open) return;
    document.body.classList.remove('is-lab-page');
    if (!dlg.open) dlg.querySelector('section').replaceChildren();
    if (typeof window._syncWorkspaceAfterLabClose === 'function') {
      window._syncWorkspaceAfterLabClose();
    }
  };
  labEl('labClose').onclick = () => dlg.close();
  // Keep these destinations for header shortcuts and project recovery.
  const directOnly = new Set(['Search', 'Recent', 'History', ...(PRODUCTION_ENABLED ? PRODUCTION_PRINT_TOOLS : [])]);
  const nav = dlg.querySelector('nav'),
    area = dlg.querySelector('section');
  const roomKeys = LAB_ROOMS.flatMap(room => room[7].split('|'));
  for (const tab of [...roomKeys, ...directOnly]) {
    const b = document.createElement('button');
    b.dataset.panel = tab;
    applyToolIcon(b,tab);
    b.textContent = tab;
    b.onclick = () => open(tab);
    nav.append(b);
  }
  labEl('explore').onclick = () => open('Variations');
  labEl('comparePocket24').onclick = () => open('Card fit');
  if (PRODUCTION_ENABLED) labEl('runSetup').onclick = () => open('Print run');
  else labEl('runSetup').remove();
  labEl('btnLayers').onclick = () => open('Layers');
  labEl('check36').onclick = () => open('Layout check');
  installLabShell(open, dlg);
  const expand = document.createElement('button');
  expand.id = 'btnExpandStage';
  expand.textContent = 'Larger preview';
  labEl('stageSubInfo').before(expand);
  expand.onclick = () => {
    const on = document.querySelector('main').classList.toggle('stage-expanded');
    expand.textContent = on ? 'Restore size' : 'Larger preview';
    translateLabDom();
    requestAnimationFrame(applyFitZoom);
  };
  const menu = document.createElement('select');
  menu.id = 'labMobileMenu';
  const homeOption = new Option('Home', 'Home');
  const previousOption = new Option('', '__back');
  menu.append(homeOption, previousOption);
  const home = makeLabButton('', () => open('Home'));
  home.id = 'labHome63';
  home.type = 'button';
  home.className = 'lab-crumb-link76';
  const LAB_TOOL_GROUPS = Object.fromEntries(LAB_ROOMS.map(room => [room[7].split('|')[0], room.slice(1,7)]));
  const railToggle = makeLabButton('', () => showRail(!dlg.classList.contains('show-tools')));
  railToggle.id = 'labToolSwitch';
  railToggle.type = 'button';
  railToggle.setAttribute('aria-controls','labNavRail');
  railToggle.setAttribute('aria-expanded','false');
  function showRail(expanded) {
    dlg.classList.toggle('show-tools', expanded);
    railToggle.setAttribute('aria-expanded', String(expanded));
    if (expanded) filter.focus();
    else if (filter.value) {
      filter.value = '';
      filter.oninput();
    }
  }
  const assetLibBtn = makeLabButton('', () => { if (typeof openAssetLibrary89 === 'function') openAssetLibrary89('artwork'); });
  assetLibBtn.type = 'button';
  assetLibBtn.id = 'btnLabHomeAssetLib89';
  assetLibBtn.className = 'lab-tool-card-btn76';
  function syncLabHeader() {
    const origin = document.body.dataset.workspace;
    const source = document.querySelector('#workspaceTabs [data-workspace="'+origin+'"]');
    const name = source?.textContent.trim() || origin;
    const close = labEl('labClose');
    close.hidden = dlg.classList.contains('lab-home') && origin === 'Production';
    close.textContent = '← ' + name;
    close.setAttribute('aria-label',pickEnJa('Return to ' + name,name + 'に戻る'));
    menu.setAttribute('aria-label', pickEnJa('Design Lab tools','デザインラボの道具'));
    railToggle.textContent = pickLocaleLabel(['Tools','道具','工具','工具','도구','เครื่องมือ']);
    assetLibBtn.innerHTML = getLabToolIconSvg76('Collections',16) + '<span>' + escXml(pickEnJa('Asset Library','素材ライブラリ')) + '</span>';
  }
  const labNavHistory = [];
  let labHomeScrollY = 0, labPanelScroll = 0, homeTool;
  const back = document.createElement('button');
  back.type = 'button';
  back.id = 'btnLabBack';
  back.hidden = true;
  back.onclick = () => {
    if (!labNavHistory.length) return;
    filter.value = '';
    filter.oninput();
    const prior = labNavHistory.pop();
    open(prior.tab, true, prior.query);
    if (back.hidden && !menu.offsetWidth) labEl('labClose').focus();
  };
  const crumb = document.createElement('nav');
  crumb.id = 'lblLabPath';
  crumb.className = 'lab-breadcrumb76';
  crumb.setAttribute('aria-label', 'Design Lab breadcrumb');
  crumb.setAttribute('aria-live', 'polite');
  const favToolBtn = document.createElement('button');
  favToolBtn.type = 'button';
  favToolBtn.id = 'btnLabFavTool76';
  favToolBtn.className = 'lab-fav-header-btn76';
  favToolBtn.hidden = true;
  favToolBtn.onclick = () => {
    const cur = menu.value;
    if (!cur || cur === 'Home') return;
    const on = typeof toggleFavLabTool76 === 'function' ? toggleFavLabTool76(cur) : false;
    syncFavToolBtn76(cur);
    toast(on ? pickEnJa('Added studio to favourites', 'お気に入り工房に追加しました') : pickEnJa('Removed studio from favourites', 'お気に入り工房から外しました'));
  };
  const syncFavToolBtn76 = (tab) => {
    const show = Boolean(tab && tab !== 'Home' && !directOnly.has(tab));
    favToolBtn.hidden = !show;
    if (!show) return;
    const isFav = typeof getFavLabTools76 === 'function' && getFavLabTools76().includes(tab);
    favToolBtn.textContent = isFav ? '★' : '☆';
    favToolBtn.setAttribute('aria-pressed', String(isFav));
    favToolBtn.title = isFav
      ? pickEnJa('Remove from favourite studios', 'お気に入り工房から外す')
      : pickEnJa('Save to favourite studios', 'お気に入り工房に登録');
  };
  const plateSel = document.createElement('select');
  plateSel.id = 'selLabPlate';
  plateSel.setAttribute('aria-label', 'Active sticker plate');
  const syncLabPlateSelect = () => {
    plateSel.innerHTML = stickers
      .map((st, idx) => `<option value="${idx}">${escXml(st.badgeNum || String(idx + 1).padStart(2, '0'))} · ${escXml(st.titleText || 'Plate')}</option>`)
      .join('');
    plateSel.value = String(ui.activeIdx);
    plateSel.hidden = stickers.length < 2;
  };
  plateSel.onchange = () => {
    const idx = parseInt(plateSel.value, 10);
    if (Number.isNaN(idx) || idx === ui.activeIdx || !stickers[idx]) return;
    ui.activeIdx = idx;
    syncAllControls();
    loadActiveFonts().then(() => {
      renderStage();
      if (dlg.open && menu.value) open(menu.value, true);
    });
  };
  labEl('labClose').before(assetLibBtn, railToggle, back, crumb, favToolBtn, plateSel);
  window._refreshOpenLabPanel = () => {
    syncLabPlateSelect();
    if (dlg.open && menu.value) open(menu.value, true);
  };
  const sections = [];
  for (const b of [...nav.children]) {
    if (directOnly.has(b.dataset.panel)) {
      b.hidden = true;
      const option = new Option(b.textContent, b.dataset.panel);
      option.hidden = true;
      menu.append(option);
      continue;
    }
    const labels = LAB_TOOL_GROUPS[b.dataset.panel];
    if (labels) {
      const head = document.createElement('strong');
      head.className = 'lab-nav-group';
      head.dataset.chapter = ['壱', '弐', '参', '肆', '伍', '陸', '漆', '捌'][sections.length] || '印';
      b.before(head);
      const group = document.createElement('optgroup');
      menu.append(group);
      sections.push({head,group,labels,buttons:[]});
    }
    const section = sections.at(-1);
    section.buttons.push(b);
    section.group.append(new Option(b.textContent,b.dataset.panel));
  }
  window.localizeLabGroups = () => {
    syncLabHeader();
    home.textContent = homeOption.text = pickLocaleLabel(['Home','ホーム','首頁','首页','홈','หน้าหลัก']);
    for (const {head,group,labels} of sections) head.textContent = group.label = pickLocaleLabel(labels);
  };
  window.localizeLabGroups();
  menu.onchange = () => {
    if (menu.value === '__back') back.click();
    else open(menu.value);
    if (menu.offsetWidth && !document.querySelector('dialog:modal')) menu.focus({preventScroll:true});
  };
  const rail = document.createElement('div');
  rail.id = 'labNavRail';
  const filter = document.createElement('input');
  filter.type = 'search';
  filter.id = 'inpLabFilter';
  filter.oninput = () => {
    const normal = v => v.normalize('NFKC').toLowerCase();
    const terms = normal(filter.value.trim()).split(/\s+/);
    const matches = text => terms.every(term => normal(text).includes(term));
    if (menu.value === 'Home') {
      for (const tile of area.querySelectorAll('[data-room]')) {
        tile.hidden = !matches(tile.textContent + ' ' + tile.dataset.room);
      }
    }
    const direct = sections.some(({buttons}) => buttons.some(b => matches(b.textContent+' '+b.dataset.panel)));
    for (const {head,buttons,labels} of sections) {
      for (const b of buttons) {
        const words = b.textContent+' '+b.dataset.panel;
        b.hidden = !matches(direct ? words : head.textContent+' '+labels[0]+' '+words);
      }
      head.hidden = buttons.every(b => b.hidden);
    }
    noResults.hidden = !!nav.querySelector('button:not([hidden])');
    noResults.textContent = pickLocaleLabel(['No matching tools','該当するツールなし','找不到工具','找不到工具','검색 결과 없음','ไม่พบเครื่องมือ']);
    renderFavLabRail76(menu.value);
    nav.scrollTop = 0;
  };
  filter.onkeydown = (e) => {
    if (e.isComposing) return;
    if (e.key === 'Escape' && filter.value) {
      e.stopPropagation();
      e.preventDefault();
      filter.value = '';
      filter.oninput();
    }
    const visible = nav.querySelectorAll('button:not([hidden])');
    if (e.key === 'Enter') visible[0]?.click();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      visible[e.key === 'ArrowDown' ? 0 : visible.length - 1]?.focus();
    }
  };
  nav.onkeydown = e => {
    if (e.isComposing || !['ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const visible = [...nav.querySelectorAll('button:not([hidden])')];
    const i = visible.indexOf(e.target);
    if (e.key === 'ArrowUp' && !i) return filter.focus();
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? visible.length-1 :
      i + (e.key === 'ArrowDown' ? 1 : -1);
    visible[next]?.focus();
  };
  nav.before(menu, rail);
  const favRailBox = document.createElement('div');
  favRailBox.id = 'labFavRail76';
  favRailBox.hidden = true;
  const renderFavLabRail76 = (activeTab) => {
    const favs = (typeof getFavLabTools76 === 'function' ? getFavLabTools76() : []).filter((t) => roomKeys.includes(t));
    const show = favs.length > 0 && !filter.value.trim();
    favRailBox.hidden = !show;
    if (!show) return;
    favRailBox.replaceChildren();
    const lbl = document.createElement('strong');
    lbl.className = 'lab-nav-group lab-fav-head76';
    lbl.textContent = pickLocaleLabel(['★ Favourites', '★ お気に入り', '★ 收藏', '★ 收藏', '★ 즐겨찾기', '★ รายการโปรด']);
    const list = document.createElement('div');
    list.className = 'lab-recent-list';
    for (const t of favs) {
      const srcBtn = nav.querySelector('button[data-panel="' + t + '"]');
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'lab-recent-chip lab-fav-chip76';
      chip.dataset.favPanel76 = t;
      chip.textContent = srcBtn ? srcBtn.textContent : t;
      chip.setAttribute('aria-pressed', String(t === activeTab));
      chip.onclick = () => open(t);
      list.append(chip);
    }
    favRailBox.append(lbl, list);
  };
  window.refreshLabRailShelves76 = () => {
    renderFavLabRail76(menu.value);
    if (dlg.open && menu.value === 'Home') renderLabHome63(area, nav, open, assetLibBtn);
  };

  const noResults = document.createElement('small');
  noResults.hidden = true;
  noResults.className = 'lab-nav-group';
  rail.append(filter, favRailBox, noResults, nav);
  dlg.addEventListener('close', () => {
    filter.value = '';
    filter.oninput();
  });
  window._resetLabNavOnProjectSwitch = () => {
    labNavHistory.length = 0;
    back.hidden = previousOption.hidden = true;
  };
  window.refreshLabHome63 = () => {
    if (dlg.open && menu.value === 'Home') {
      renderLabHome63(area, nav, open, assetLibBtn);
      filter.oninput();
    }
  };
  window.openBag42=()=>open('Bag Studio');
  const characterPanel = room => room === 'builder' ? 'Builder' : 'Character library';
  window.openCharacters84 = (room='gallery') => open(characterPanel(room), false, '', room);
  window.openArtworkLab = () => open('Artwork');
  window.openNameLettering = () => open('Lettering', false, '', 'title');
  window.openCornerOrnaments = () => open('Borders', false, '', 'corners');
  let comparisonStock;
  function open(tab, returning = false, query = '', room = null) {
    if (!PRODUCTION_ENABLED && PRODUCTION_PRINT_TOOLS.has(tab)) return;
    if (tab === 'Artwork placement' || tab === 'Name lettering' || tab === 'Corners & seals' || SEAL_EDITORS.has(tab)) return openSealEditor(tab);
    const launch = LAB_DIALOG_EDITORS.get(tab);
    if (launch) {
      // Keep the current Lab page, history and scroll position behind the editor.
      menu.value = menu.dataset.current || 'Home';
      showRail(false);
      launch();
      return;
    }
    const wasHome = dlg.open && area.classList.contains('is-home63');
    const isHome = tab === 'Home';
    if (isHome) labNavHistory.length = 0;
    if (!dlg.open) { labHomeScrollY = labPanelScroll = 0; homeTool = null; }
    if (wasHome && !isHome) {
      labHomeScrollY = window.scrollY;
      labPanelScroll = area.scrollTop;
      homeTool = document.activeElement?.closest('[data-tool]')?.dataset.tool;
    }
    const fromRail = rail.contains(document.activeElement);
    const previous = nav.querySelector('[aria-pressed=true]')?.dataset.panel;
    if (!dlg.open || tab !== 'Compare foils' || previous !== 'Foil') comparisonStock = null;
    if (!dlg.open) {
      labNavHistory.length = 0;
      if (typeof window._syncWorkspaceForLabOpen === 'function') {
        window._syncWorkspaceForLabOpen();
      }
      dlg.show();
      document.body.classList.add('is-lab-page');
    } else if (!isHome && !returning && previous && previous !== tab) {
      labNavHistory.push({tab:previous, query:labEl('inpFinderQuery')?.value || ''});
      if (labNavHistory.length > 32) labNavHistory.shift();
    }
    const printTool = PRODUCTION_PRINT_TOOLS.has(tab);
    dlg.classList.toggle('production-print', printTool);
    const owner = printTool ? 'Production' : 'Lab';
    for (const button of document.querySelectorAll('#workspaceTabs [data-workspace]'))
      button.setAttribute('aria-pressed', String(button.dataset.workspace === owner));
    menu.dataset.current = menu.value = tab;
    showRail(false);
    if (fromRail && !isHome) railToggle.focus({preventScroll:true});
    dlg.classList.toggle('lab-home', isHome);
    syncLabHeader();
    renderFavLabRail76(tab);
    syncFavToolBtn76(tab);
    syncLabPlateSelect();
    back.hidden = !labNavHistory.length;
    const prior = nav.querySelector('[data-panel="' + labNavHistory.at(-1)?.tab + '"]');
    const label = pickLocaleLabel(['Back','戻る','返回','返回','뒤로','ย้อนกลับ']);
    back.textContent = '← ' + label;
    back.title = prior ? label + ' · ' + prior.textContent : label;
    back.setAttribute('aria-label',back.title);
    previousOption.hidden = back.hidden;
    previousOption.text = back.title;
    for (const b of nav.querySelectorAll("button")) b.setAttribute('aria-pressed', String(b.dataset.panel === tab));
    const activeTool = nav.querySelector('[aria-pressed=true]');
    let activeGroupName = '';
    if (activeTool) {
      const group = sections.find(section => section.buttons.includes(activeTool));
      activeGroupName = group ? group.head.textContent : '';
      crumb.replaceChildren();
      const sep1 = document.createElement('span');
      sep1.className = 'lab-crumb-sep76';
      sep1.setAttribute('aria-hidden', 'true');
      sep1.textContent = '›';
      const catCrumb = document.createElement('span');
      catCrumb.className = 'lab-crumb-cat76';
      catCrumb.textContent = activeGroupName;
      const sep2 = document.createElement('span');
      sep2.className = 'lab-crumb-sep76';
      sep2.setAttribute('aria-hidden', 'true');
      sep2.textContent = '›';
      const curCrumb = document.createElement('strong');
      curCrumb.className = 'lab-crumb-cur76';
      curCrumb.textContent = activeTool.textContent;
      if (!printTool) crumb.append(home);
      if (activeGroupName && activeGroupName !== curCrumb.textContent) crumb.append(sep1, catCrumb);
      if (!printTool) crumb.append(sep2);
      const modes = LAB_MODE_GROUPS.find(group => group.includes(tab));
      if (modes) {
        const choices = document.createElement('div');
        choices.className = 'lab-mode-choices';
        choices.setAttribute('role','group');
        choices.setAttribute('aria-label',activeGroupName);
        for (const mode of modes) {
          const label = nav.querySelector('[data-panel="' + mode + '"]').textContent;
          const button = makeLabButton(label, () => {
            if (mode === tab) return;
            open(mode);
            crumb.querySelector('.lab-mode-choices [aria-pressed=true]')?.focus();
          });
          button.type = 'button';
          button.setAttribute('aria-pressed',String(mode === tab));
          choices.append(button);
        }
        crumb.append(choices, menu);
      } else crumb.append(curCrumb, menu);
      if (activeTool.hidden) {
        filter.value = '';
        filter.oninput();
      }
      activeTool.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    area.scrollTop = 0;
    // On narrow screens the document scrolls instead of the Lab panel.
    if (wasHome !== (tab === 'Home') || previous !== tab) {
      requestAnimationFrame(() => {
        if (!dlg.open || menu.value !== tab || getComputedStyle(dlg).position === 'fixed') return;
        window.scrollTo({ top: tab === 'Home' ? labHomeScrollY : 0, behavior: 'instant' });
      });
    }
    const s = stickers[ui.activeIdx];
    home.setAttribute('aria-pressed', String(tab === 'Home'));
    area.classList.toggle('is-home63', tab === 'Home');
    if (tab === 'Home') {
      rail.before(menu);
      crumb.replaceChildren();
      filter.value = '';
      filter.oninput();
      renderLabHome63(area, nav, open, assetLibBtn);
      area.scrollTop = labPanelScroll;
      if (homeTool) area.querySelector('.lab-tool-card-btn76[data-tool="'+homeTool+'"]')?.focus({preventScroll:true});
      return;
    }
    // Keep the character editor mounted when switching its internal views.
    crumb.querySelectorAll('.lab-heading-hidden,.lab-ctx-cancel76').forEach(el => el.remove());
    if (tab !== 'Builder' && tab !== 'Character library') area.querySelector('.characters94')?.remove();
    const heading = document.createElement('h2');
    heading.className = 'lab-heading-hidden';
    heading.textContent = activeTool?.textContent || tab;
    crumb.append(heading);
    if (tab === 'Builder' || tab === 'Character library') {
      const discard = makeLabButton(pickEnJa('Discard draft','下書きを破棄'), async () => {
        if (characterDrafts94.has(s) && !(await studioConfirm(pickEnJa('Discard the character draft?', '下書きを破棄しますか？')))) return;
        characterDrafts94.delete(s);
        dlg.close();
      });
      discard.className = 'lab-ctx-cancel76';
      crumb.append(discard);
    }
    if (tab === 'Search') return renderStudioFinder(area, open, query);
    if (['Collections', 'Favourites', 'Recent'].includes(tab)) return renderCollectionsPanel(area, s, tab);
    if (tab === 'Templates') return renderTemplatesPanel58(area, s);
    if (tab === 'Borders' && room === 'corners') return renderCornerOrnaments(area, s, () => open('Borders', true));
    if (tab === 'Series names') return renderSeriesNamesPanel(area);
    if (tab === 'Crests')
      return ensureCutlerVectorsLoaded()
        .then(() => {
          if (menu.value === tab && dlg.open) renderCrestBrowserPanel(area, s);
        })
        .catch(showLabError);
    if (tab === 'Lettering') {
      if (room === 'title') return renderTypographyStudio75(area, s, () => renderLetteringPanel(area, s));
      return renderLetteringPanel(area, s);
    }
    if (tab === 'Compare foils') return renderFoilComparePanel(area, s, comparisonStock).catch(showLabError);
    if (tab === 'Light table') return renderLightTablePanel(area, s).catch(showLabError);
    if (tab === 'Surfaces') return renderSurfacesPanel(area, s);
    if (tab === 'Vintage print') return renderVintagePrintPanel(area, s);
    if (tab === 'Card fit') return renderCardFitPanel(area);
    if (tab === 'Layout check') return renderLayoutCheckPanel(area, s).catch(showLabError);
    if (tab === 'Layers')
      return ensureCutlerVectorsLoaded('ornaments')
        .then(() => {
          if (menu.value === tab && dlg.open) renderLayersPanel(area, s);
        })
        .catch(showLabError);
    if (tab === 'Hanko') return renderHankoGenerator(area);
    if (tab === 'History') return renderHistoryPanel(area).catch(showLabError);
    if (tab === 'Builder' || tab === 'Character library') {
      const nextRoom = room || (tab === 'Builder' ? 'builder' : 'gallery');
      let host = area.querySelector('.characters94');
      if (host && host.plate94 === s) {
        host.show94(nextRoom);
        return;
      }
      host = document.createElement('div');
      host.className = 'characters94';
      host.plate94 = s;
      area.replaceChildren(host);
      host.show94 = renderCharacters84(host, s, nextRoom, selected => {
        if (host.isConnected && menu.value !== characterPanel(selected))
          open(characterPanel(selected), true, '', selected);
      });
      return;
    }
    if (tab === 'Vectors') return renderVectorPanel(area, s);
    if (tab === 'Cuts') return renderCutPanel(area, s);
    if (tab === 'Releases') return renderReleasePanel(area, s);
    if (tab === 'Sticker album') return renderStickerAlbumPanel59(area, s);
    if (tab === 'Bag Studio') return renderBagStudioPanel(area, s).catch(showLabError);
    if (tab === 'Mockups') return renderMockupPanel(area, s);
    if (tab === 'ICC proof') return renderIccProofPanel(area, s);
    if (tab === 'Print check') return renderPrintCheckPanel(area);
    if (tab === 'Print run') return pressRun(area);
    if (tab === 'Artwork') return pressArt(area, s);
    let items = [],
      desc = 'Select a look to preview it on your artwork.';
    if (tab === 'Borders')
      items = labOptions('sBorderStyle').map((o) => ({
        name: o.name,
        style: { borderStyle: o.value, cornerStyle: 'match', layoutMode: 'band' },
      }));
    if (tab === 'Kit themes') {
      items = FULL_KIT_PRESETS.map((t) => ({
        name: tUi(t.name),
        style: t.sticker,
        card: t.card,
      }));
      desc = 'Preview the seal and both sides of the backing card.';
    }
    if (tab === 'Colourways') {
      items = pressPalettes.map((p) => ({ ...p, style: { ...p.style, tint21: !!s.tint21 } }));
      desc = 'Change the frame and lettering. Optionally map the main head’s shading to the same palette.';
    }
    if (tab === 'Foil') {
      items = labOptions('sHoloStyle')
        .filter((o) => o.value !== 'custom21')
        .map((o) => ({ name: o.name, style: { holoStyle: o.value, backdrop: 'holo' } }));
      desc =
        'Select a stock, then move over your seal on the desk. Transparent exports omit the simulated stock.';
    }
    if (tab === 'Rarity') return renderRarityPanel(area, s);
    if (tab === 'Variations') {
      items = Array.from({ length: 24 }, (_, i) => {
        const groups = pressVariationGroups(s, true);
        const style = {};
        for (const [k, patch] of Object.entries(groups)) {
          if (!pressLocks.has(k) && !(s.lockStock23 && ['Foil', 'Background'].includes(k))) {
            Object.assign(style, patch);
          }
        }
        return {
          name: 'Study ' + String(i + 1).padStart(2, '0'),
          style,
          groups,
        };
      });
      desc = 'Locks persist across sessions. Select any study to compare Before/After or mix individual elements across studies.';
    }
    area.innerHTML =
      '<p>' +
      desc +
      '</p><div class="labTools"></div><div class="labActions"><span id="labChoice">Choose a design</span><button type="button" id="labReset76" disabled>' +
      escXml(pickEnJa('Reset', 'リセット')) +
      '</button><button type="button" id="labCancel76">' +
      escXml(pickEnJa('Cancel', 'キャンセル')) +
      '</button><button id="labAll" disabled>Apply to all designs</button><button id="labApply" disabled class="primary">Apply to this design</button></div><div class="labGrid"></div>';
    const tools = area.querySelector('.labTools'),
      grid = area.querySelector('.labGrid');
    labelDesignActions(labEl('labApply'), labEl('labAll'), tab === 'Kit themes');
    if (tab === 'Borders') labEl('labChoice').textContent = formatPatternLabel(s.borderStyle);
    if (tab === 'Colourways') {
      tools.innerHTML = '<label><input type="checkbox" id="tint21"> Recolour main head</label>';
      const box = labEl('tint21');
      box.checked = !!s.tint21;
      box.onchange = () =>
        items.forEach((item, i) => {
          item.style.tint21 = box.checked;
          grid.children[i].querySelector('.labThumb').innerHTML = labPreview({ ...s, ...item.style });
        });
      const jpBtn = makeLabButton(pickEnJa('Japanese Colour Atlas', '日本の伝統色アトラス'), () => {
        area.replaceChildren();
        renderJapaneseColourStudio74(area, s, () => open('Colourways', true));
      });
      jpBtn.id = 'btnJpColourStudio74';
      const vBtn = makeLabButton('Vinyl Simulator', () => {
        area.replaceChildren();
        renderVinylSimulatorPanel(area, s);
      });
      vBtn.id = 'btnVinylSim47';
      tools.append(jpBtn, vBtn);
    }
    if (tab === 'Variations') {
      for (const k of ['Border', 'Layout', 'Type', 'Palette', 'Foil', 'Background', 'Backing card']) {
        const label = document.createElement('label'),
          cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = pressLocks.has(k);
        cb.onchange = () => { cb.checked ? pressLocks.add(k) : pressLocks.delete(k); savePressLocks(); };
        label.append(cb, ' ' + k);
        tools.append(label);
      }
      const roll = document.createElement('button');
      roll.textContent = 'Roll 24';
      roll.onclick = () => open(tab);
      tools.append(roll);
      const keep = document.createElement('button');
      keep.textContent = 'Add starred as plates';
      keep.onclick = () => {
        const picks = items.filter((_, i) => grid.children[i].classList.contains('starred'));
        if (!picks.length) {
          labEl('labChoice').textContent = 'Star one or more studies first';
          return;
        }
        const custom = stickers.some((st) => st.printQty != null);
        for (const item of picks) {
          const badgeNum = String(stickers.length + 1).padStart(2, '0');
          stickers.push(
            makeSticker({
              ...s,
              ...item.style,
              badgeNum,
              name: badgeNum + ' ' + s.titleText,
              printQty: custom ? 1 : null,
            })
          );
        }
        ui.activeIdx = stickers.length - 1;
        labSave('Added ' + picks.length + ' new plates');
      };
      tools.append(keep);
      const compare = document.createElement('button');
      compare.textContent = 'Show starred';
      compare.onclick = () => {
        compare.textContent = grid.classList.toggle('starsOnly') ? 'Show all' : 'Show starred';
      };
      tools.append(compare);
    }
    if (tab === 'Foil') {
      tools.innerHTML =
        '<label>Desk reflection &nbsp; <input type="range" min="0" max="100" id="labGlare"></label>';
      tools.append(makeLabButton('Motion tilt', toggleMotionTilt));
      const own = makeLabButton('Custom foil', () => {
        area.replaceChildren();
        renderCustomFoilPanel(area, s);
      });
      own.id = 'custom21';
      tools.append(own);
      const feBtn = makeLabButton('Foil Editor', () => {
        area.replaceChildren();
        renderFoilEditorPanel(area, s);
      });
      feBtn.id = 'btnFoilEditor48';
      tools.append(feBtn);
      const bar = document.createElement('div');
      bar.className = 'labTools';
      bar.textContent = 'Reflective layers · changes spot white for all plates';
      for (const [key, title, id] of [
        ['art', 'Head', 'chkWmArt'],
        ['border', 'Border', 'chkWmBorder'],
        ['title', 'Type', 'chkWmTitle'],
        ['crestBadge', 'Badge', 'chkWmCrestBadge'],
      ]) {
        const label = document.createElement('label'),
          box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = whiteMaskLevel(ui.whiteMaskLayers[key]) === 0;
        box.onchange = () => {
          const source = labEl(id);
          if (source) {
            source.value = box.checked ? '0' : '100';
            source.dispatchEvent(new Event('change', { bubbles: true }));
          } else {
            ui.whiteMaskLayers[key] = box.checked ? 0 : 100;
            renderStage();
          }
        };
        label.append(box, ' ' + title);
        bar.append(label);
      }
      bar.classList.add('reflectiveLayers');
      tools.after(bar);
      const light = labEl('labGlare');
      light.value = 100 * (document.documentElement.style.getPropertyValue('--lab-glare') || 1);
      light.oninput = () => document.documentElement.style.setProperty('--lab-glare', light.value / 100);
    }
    const sheet = document.createElement('button');
    if (tab === 'Borders') {
      mountPatternGuide(tools);
      const sashBtn = makeLabButton(pickEnJa('Sashiko Studio', '刺し子工房'), () => {
        enterLabDetail(area, back => renderSashikoStudioPanel37(area, s, back), () => open('Borders', true));
      });
      sashBtn.id = 'btnOpenSashikoStudio37';
      const encBtn = makeLabButton(pickEnJa('Pattern Encyclopaedia', '文様図鑑'), () => {
        area.replaceChildren();
        renderPatternEncyclopaediaPanel40(area, s, () => open('Borders', true));
      });
      encBtn.id = 'btnOpenPatternEncyclopaedia40';
      tools.append(sashBtn, encBtn);
    }
    sheet.textContent = 'Contact sheet PNG';
    sheet.onclick = async () => {
      const chosen = tab === 'Borders' ? items : items.filter((_, i) => grid.children[i].classList.contains('starred'));
      sheet.disabled = true;
      try {
        const views = chosen.length ? chosen : items;
        await exportContactSheet(s, views, sheet, tab);
      } catch (e) {
        await studioAlert('Could not create contact sheet. ' + (e.message || ''), 'Contact Sheet');
      } finally {
        sheet.disabled = false;
        sheet.textContent = pickLocaleLabel(LAB_I18N_WORDS.get('Contact sheet PNG'));
      }
    };
    if (tab === 'Colourways') {
      const more = document.createElement('details');
      more.className = 'editorOptions';
      more.id = 'colourOptions';
      const summary = document.createElement('summary');
      summary.textContent = pickEnJa('Colour tools & export','色の道具と書き出し');
      const row = document.createElement('div');
      row.className = 'labTools';
      row.append(labEl('btnJpColourStudio74'),labEl('btnVinylSim47'),sheet);
      more.append(summary,row);
      tools.after(more);
      area.querySelector(':scope > p')?.remove();
    } else tools.append(sheet);
    let selected = null;
    const mixRecipe = {};
    const mixSources = {};
    let compareBar = null;
    const updateVariationCompare = () => {
      if (tab !== 'Variations' || !compareBar) return;
      const beforeThumb = compareBar.querySelector('[data-cmp="before"]');
      const afterThumb = compareBar.querySelector('[data-cmp="after"]');
      const afterLabel = compareBar.querySelector('[data-cmp="after-label"]');
      const mixInfo = compareBar.querySelector('[data-cmp="mix-info"]');
      const hasMix = Object.keys(mixRecipe).length > 0;
      const activePatch = hasMix ? mixRecipe : (selected ? selected.style : null);
      if (beforeThumb && !beforeThumb.dataset.rendered) {
        beforeThumb.innerHTML = labPreview({ ...s });
        beforeThumb.dataset.rendered = '1';
      }
      if (afterThumb) {
        afterThumb.innerHTML = activePatch ? labPreview({ ...s, ...activePatch }) : labPreview({ ...s });
      }
      if (afterLabel) {
        afterLabel.textContent = hasMix
          ? 'After · Mixed (' + Object.keys(mixSources).join(', ') + ')'
          : selected
            ? 'After · ' + selected.name
            : 'After · Select a study';
      }
      if (mixInfo) {
        mixInfo.textContent = hasMix
          ? 'Mixed from: ' + Object.entries(mixSources).map(([k, n]) => k + ' (' + n + ')').join(' · ')
          : 'Pick a study below, then click any element pill to mix parts from different studies.';
      }
      compareBar.querySelectorAll('[data-mix-group]').forEach((b) => {
        b.disabled = !selected || !selected.groups;
        b.setAttribute('aria-pressed', String(Boolean(mixSources[b.dataset.mixGroup])));
      });
      const clrBtn = compareBar.querySelector('[data-mix-clear]');
      if (clrBtn) clrBtn.disabled = !hasMix;
      if (hasMix) {
        labEl('labChoice').textContent = 'Mixed study (' + Object.keys(mixSources).length + ' parts)';
        labEl('labApply').disabled = labEl('labAll').disabled = false;
        if (labEl('labReset76')) labEl('labReset76').disabled = false;
      }
    };
    if (tab === 'Variations') {
      compareBar = document.createElement('div');
      compareBar.id = 'variationCompareBar';
      compareBar.className = 'variation-compare-bar';
      compareBar.innerHTML =
        '<div class="variation-compare-pair">' +
          '<figure><figcaption>Before (Current)</figcaption><div class="labThumb" data-cmp="before"></div></figure>' +
          '<figure><figcaption data-cmp="after-label">After · Select a study</figcaption><div class="labThumb" data-cmp="after"></div></figure>' +
        '</div>' +
        '<div class="variation-mixer-col">' +
          '<strong>Mix elements from studies</strong>' +
          '<p data-cmp="mix-info">Pick a study below, then click any element pill to mix parts from different studies.</p>' +
          '<div class="variation-mixer-pills">' +
            ['Border', 'Layout', 'Type', 'Palette', 'Foil', 'Background']
              .map((g) => '<button type="button" data-mix-group="' + g + '" disabled>+ ' + g + '</button>')
              .join('') +
            '<button type="button" data-mix-clear="1" disabled>Clear mix</button>' +
          '</div>' +
        '</div>';
      grid.before(compareBar);
      compareBar.querySelectorAll('[data-mix-group]').forEach((b) => {
        b.onclick = () => {
          if (!selected || !selected.groups) return;
          const g = b.dataset.mixGroup;
          Object.assign(mixRecipe, selected.groups[g] || {});
          mixSources[g] = selected.name;
          updateVariationCompare();
        };
      });
      compareBar.querySelector('[data-mix-clear]').onclick = () => {
        for (const k of Object.keys(mixRecipe)) delete mixRecipe[k];
        for (const k of Object.keys(mixSources)) delete mixSources[k];
        if (selected) labEl('labChoice').textContent = selected.name;
        else {
          labEl('labChoice').textContent = 'Choose a design';
          labEl('labApply').disabled = labEl('labAll').disabled = true;
        }
        updateVariationCompare();
      };
      updateVariationCompare();
    }
    let sampleBookHandle4235 = null;
    const apply = (all) => {
      const hasMix = tab === 'Variations' && Object.keys(mixRecipe).length > 0;
      const patchStyle = hasMix ? { ...mixRecipe } : (selected ? selected.style : null);
      const patchName = hasMix ? 'Mixed study' : (selected ? selected.name : '');
      if (!patchStyle) return;
      for (const target of all ? stickers : [s]) Object.assign(target, patchStyle);
      if (!hasMix && selected && selected.card) Object.assign(card, selected.card);
      if (tab === 'Foil' && patchStyle.holoStyle && typeof recordPresetRecent73 === 'function') {
        recordPresetRecent73('sHoloStyle', patchStyle.holoStyle);
      } else if (tab === 'Borders' && patchStyle.borderStyle && typeof recordPresetRecent73 === 'function') {
        recordPresetRecent73('sBorderStyle', patchStyle.borderStyle);
      }
      storeStyleEntry('recent', { name: patchName, ...extractStylePatch(patchStyle, (!hasMix && selected && selected.card) || {}) });
      labSave(
        studioLang === 'ja'
          ? patchName + (all ? ' をシリーズに適用しました' : ' をシールに適用しました')
          : patchName + ' applied to ' + (all ? 'all designs' : 'this design')
      );
    };
    labEl('labApply').onclick = () => apply(false);
    labEl('labAll').onclick = () => apply(true);
    const labCancelBtn = labEl('labCancel76');
    if (labCancelBtn) labCancelBtn.onclick = () => dlg.close();
    const labResetBtn = labEl('labReset76');
    if (labResetBtn) {
      labResetBtn.onclick = () => {
        selected = null;
        if (sampleBookHandle4235) sampleBookHandle4235.reset();
        else {
          grid.querySelector('.selected button')?.setAttribute('aria-pressed','false');
          grid.querySelector('.selected')?.classList.remove('selected');
        }
        for (const k of Object.keys(mixRecipe)) delete mixRecipe[k];
        for (const k of Object.keys(mixSources)) delete mixSources[k];
        labEl('labChoice').textContent = pickEnJa('Choose a design', 'デザインを選択');
        labEl('labApply').disabled = labEl('labAll').disabled = labResetBtn.disabled = true;
        updateVariationCompare();
      };
    }
    if ((tab === 'Borders' || tab === 'Foil') && typeof mountMaterialSampleBook4235 === 'function') {
      const isFoil = tab === 'Foil';
      // Keep browsing separate from the editors and sheet exports.
      const extras = document.createElement('details');
      extras.className = 'materialExtras';
      const summary = document.createElement('summary');
      summary.textContent = isFoil
        ? pickEnJa('Foil tools & export','箔の設定と書き出し')
        : pickEnJa('Pattern tools & export','模様の設定と書き出し');
      const row = document.createElement('div');
      row.className = 'labTools';
      extras.append(summary,row);
      tools.after(extras);
      for (const child of [...tools.children]) {
        if (isFoil ? child !== tools.firstElementChild : child.tagName === 'BUTTON') row.append(child);
      }
      if (isFoil) extras.append(area.querySelector('.reflectiveLayers'));
      else tools.remove();
      area.querySelector(':scope > p')?.remove();
      labEl('labChoice').classList.add('lab-heading-hidden');
      labEl('labChoice').setAttribute('aria-live','polite');
      sampleBookHandle4235 = mountMaterialSampleBook4235({
        bookKind: isFoil ? 'foil' : 'border',
        browserKey: isFoil ? 'sHoloStyle' : 'sBorderStyle',
        bookTitle: isFoil
          ? pickEnJa('Foil Sample Book · 箔見本帳', '箔見本帳')
          : pickEnJa('Border & Pattern Sample Book · 枠文様見本帳', '枠文様見本帳'),
        area,
        tools,
        grid,
        items,
        sticker: s,
        sheetBtn: sheet,
        onSelectRecord: (rec) => {
          selected = rec.item;
          if (isFoil) comparisonStock = selected.style.holoStyle;
          labEl('labChoice').textContent = rec.item.name;
          labEl('labApply').disabled = labEl('labAll').disabled = false;
          if (labResetBtn) labResetBtn.disabled = false;
        },
        onApplyRecord: (rec, all) => {
          selected = rec.item;
          apply(!!all);
        },
        onResetSelection: () => {
          if (isFoil) comparisonStock = null;
          selected = null;
          labEl('labChoice').textContent = pickEnJa('Choose a design', 'デザインを選択');
          labEl('labApply').disabled = labEl('labAll').disabled = true;
          if (labResetBtn) labResetBtn.disabled = true;
        },
      });
      if (!isFoil) {
        const cornerButton = makeLabButton(pickEnJa('Corner ornaments & trim','角飾りと縁取り'), () => {
          const initial = selected ? {...s,...selected.style} : s;
          enterLabDetail(area, back => renderCornerOrnaments(area, s, back, initial), () => open('Borders', true));
        });
        cornerButton.id = 'openBorderCorners';
        area.querySelector('.materialExtras').before(cornerButton);
      }
    } else {
      if (tab === 'Kit themes') grid.classList.add('kit-studies');
      items.forEach((item) => {
        const tile = document.createElement('article'),
          btn = document.createElement('button');
        const model = { ...s, ...item.style };
        if (item.style.titleFont) ensureFontLoaded(findFont(model.titleFont, TITLE_FONTS), model.titleText);
        if (item.style.kanjiFont) ensureFontLoaded(findFont(model.kanjiFont, KANJI_FONTS), model.kanjiText);
        btn.type = 'button';
        btn.setAttribute('aria-pressed','false');
        const caption = document.createElement('span');
        caption.textContent = item.name;
        if (tab === 'Kit themes') {
          btn.append(kitStudyPreview(model, item.card));
        } else {
          const art = document.createElement('span');
          art.className = 'labThumb';
          art.setAttribute('aria-hidden','true');
          art.innerHTML = labPreview(model);
          btn.append(art);
        }
        if (tab === 'Colourways') btn.append(inkStudyStrip(model));
        btn.append(caption);
        btn.onclick = () => {
          grid.querySelector('.selected button')?.setAttribute('aria-pressed','false');
          grid.querySelector('.selected')?.classList.remove('selected');
          btn.setAttribute('aria-pressed','true');
          tile.classList.add('selected');
          selected = item;
          if (tab !== 'Variations' || !Object.keys(mixRecipe).length) {
            labEl('labChoice').textContent = item.name;
          }
          labEl('labApply').disabled = labEl('labAll').disabled = false;
          if (labResetBtn) labResetBtn.disabled = false;
          updateVariationCompare();
        };
        tile.append(btn);
        grid.append(tile);
        if (tab === 'Variations') {
          const pin = document.createElement('button');
          pin.className = 'labPin';
          pin.textContent = '☆';
          pin.title = 'Star for comparison and save to Favourites';
          pin.onclick = () => {
            const on = tile.classList.toggle('starred');
            pin.textContent = on ? '★' : '☆';
            if (on) storeStyleEntry('saved', { name: item.name, ...extractStylePatch(item.style, {}) });
          };
          tile.append(pin);
        }
      });
    }
  }
}

async function exportPhysicalCalibrationSheetPdf81(st = stickers[ui.activeIdx]) {
  await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
  if (typeof PDFLib === 'undefined') throw new Error('PDF-Lib unavailable');
  const pdf = await PDFLib.PDFDocument.create();
  const u = 72 / 25.4;
  const page = pdf.addPage([210 * u, 297 * u]);
  const mm = typeof getStickerMm === 'function' ? getStickerMm() : 48;
  const prefs = typeof getPrintCalibrationPrefs81 === 'function' ? getPrintCalibrationPrefs81() : { profileKey: 'japan-coated' };
  const rgb = (r, g, b) => PDFLib.rgb(r / 255, g / 255, b / 255);
  const cmyk = (c, m, y, k) => PDFLib.cmyk(c / 100, m / 100, y / 100, k / 100);

  // Header
  page.drawText('HAKU PRESS STUDIO  /  PHYSICAL PRINT CALIBRATION & ICC TEST SHEET (A4 · 100% SCALE)', {
    x: 15 * u,
    y: 282 * u,
    size: 10.5,
    color: cmyk(0, 0, 0, 100),
  });
  page.drawText(`Target Seal: ${mm}x${mm}mm  |  Card: 63x88mm  |  Profile: ${prefs.profileKey}  |  Print at 100% (No Scaling)`, {
    x: 15 * u,
    y: 275 * u,
    size: 8.5,
    color: cmyk(0, 0, 0, 75),
  });

  // 1. 100 mm Horizontal & Vertical Vernier Calibration Bars
  const drawLine = (x1, y1, x2, y2, th = 0.5, col = cmyk(0, 0, 0, 100)) =>
    page.drawLine({ start: { x: x1 * u, y: y1 * u }, end: { x: x2 * u, y: y2 * u }, thickness: th, color: col });

  // Horizontal 100 mm bar at y=256mm, x=15..115mm
  drawLine(15, 256, 115, 256, 0.7);
  for (let i = 0; i <= 100; i += 5) {
    const tick = i % 10 === 0 ? 4.5 : 2.5;
    drawLine(15 + i, 256, 15 + i, 256 + tick, i % 10 === 0 ? 0.6 : 0.35);
    if (i % 20 === 0) page.drawText(String(i), { x: (14 + i) * u, y: 262 * u, size: 7, color: cmyk(0, 0, 0, 90) });
  }
  page.drawText('X-AXIS 100.0 mm CALIBRATION BAR', { x: 15 * u, y: 250 * u, size: 7.5, color: cmyk(0, 0, 0, 85) });

  // Vertical 100 mm bar at x=188mm, y=155..255mm
  drawLine(188, 155, 188, 255, 0.7);
  for (let i = 0; i <= 100; i += 5) {
    const tick = i % 10 === 0 ? 4.5 : 2.5;
    drawLine(188 - tick, 155 + i, 188, 155 + i, i % 10 === 0 ? 0.6 : 0.35);
    if (i % 20 === 0) page.drawText(String(i), { x: 190 * u, y: (154 + i) * u, size: 7, color: cmyk(0, 0, 0, 90) });
  }
  page.drawText('Y-AXIS 100mm', { x: 174 * u, y: 148 * u, size: 7, color: cmyk(0, 0, 0, 85) });

  // 2. True 1:1 Trim & Bleed Reference Boxes (Seal + Card)
  page.drawRectangle({ x: 15 * u, y: (236 - mm) * u, width: mm * u, height: mm * u, borderColor: cmyk(0, 100, 100, 0), borderWidth: 0.75 });
  page.drawRectangle({ x: 13 * u, y: (234 - mm) * u, width: (mm + 4) * u, height: (mm + 4) * u, borderColor: cmyk(100, 0, 0, 0), borderWidth: 0.45 });
  page.drawText(`${mm}x${mm}mm TRIM`, { x: 18 * u, y: (236 - mm / 2) * u, size: 8, color: cmyk(0, 100, 100, 0) });
  page.drawText('+2mm BLEED', { x: 18 * u, y: (230 - mm / 2) * u, size: 7, color: cmyk(100, 0, 0, 0) });

  page.drawRectangle({ x: 84 * u, y: 152 * u, width: 63 * u, height: 88 * u, borderColor: cmyk(0, 100, 100, 0), borderWidth: 0.75 });
  page.drawRectangle({ x: 81 * u, y: 149 * u, width: 69 * u, height: 94 * u, borderColor: cmyk(100, 0, 0, 0), borderWidth: 0.45 });
  page.drawText('63x88mm CARD TRIM (+3mm BLEED)', { x: 87 * u, y: 196 * u, size: 7.5, color: cmyk(0, 0, 0, 90) });

  // 3. White Underbase Choke Test Ladder (0.00 to 0.30 mm)
  page.drawText('WHITE UNDERBASE CHOKE TEST LADDER (compare halo vs. registration)', { x: 15 * u, y: 132 * u, size: 8.5, color: cmyk(0, 0, 0, 100) });
  const chokes = [0.0, 0.1, 0.15, 0.2, 0.3];
  chokes.forEach((ch, i) => {
    const bx = 15 + i * 33;
    const by = 104;
    page.drawRectangle({ x: bx * u, y: by * u, width: 26 * u, height: 22 * u, color: cmyk(10, 90, 85, 10) });
    if (ch > 0) {
      page.drawRectangle({
        x: (bx + ch * 4) * u,
        y: (by + ch * 4) * u,
        width: (26 - ch * 8) * u,
        height: (22 - ch * 8) * u,
        borderColor: rgb(255, 255, 255),
        borderWidth: 0.5,
      });
    }
    page.drawText(`${ch.toFixed(2)} mm`, { x: bx * u, y: 98 * u, size: 7.5, color: cmyk(0, 0, 0, 95) });
  });

  // 4. CMYK Process Step Wedges (20% to 100%)
  page.drawText('CMYK PROCESS STEP WEDGES (20% - 100%) & RICH-BLACK TAC PATCHES', { x: 15 * u, y: 86 * u, size: 8.5, color: cmyk(0, 0, 0, 100) });
  const wedges = [
    ['C', (v) => cmyk(v, 0, 0, 0)],
    ['M', (v) => cmyk(0, v, 0, 0)],
    ['Y', (v) => cmyk(0, 0, v, 0)],
    ['K', (v) => cmyk(0, 0, 0, v)],
  ];
  wedges.forEach(([lbl, fn], row) => {
    const ry = 76 - row * 10;
    page.drawText(lbl, { x: 15 * u, y: (ry + 2) * u, size: 8, color: cmyk(0, 0, 0, 100) });
    [20, 40, 60, 80, 100].forEach((pct, col) => {
      page.drawRectangle({ x: (22 + col * 16) * u, y: ry * u, width: 14 * u, height: 7.5 * u, color: fn(pct) });
    });
  });

  // TAC Rich-Black Patches (240%, 280%, 300%, 320%, 360%)
  const tacs = [
    [240, 50, 45, 45, 100],
    [280, 60, 60, 60, 100],
    [300, 70, 65, 65, 100],
    [320, 75, 72, 73, 100],
    [360, 90, 85, 85, 100],
  ];
  tacs.forEach(([tot, c, m, y, k], i) => {
    const tx = 112 + i * 17;
    page.drawRectangle({ x: tx * u, y: 54 * u, width: 15 * u, height: 24 * u, color: cmyk(c, m, y, k) });
    page.drawText(`${tot}%`, { x: tx * u, y: 48 * u, size: 7, color: cmyk(0, 0, 0, 95) });
  });

  // 5. Active Seal Ink Swatches
  if (st) {
    page.drawText('ACTIVE SEAL SWATCHES (compare printed card to calibrated screen)', { x: 15 * u, y: 34 * u, size: 8, color: cmyk(0, 0, 0, 100) });
    ['col1', 'col2', 'accent', 'gold'].forEach((k, i) => {
      const hex = String(st[k] || '#1C1C1C');
      const info = typeof analyzeHexForPress81 === 'function' ? analyzeHexForPress81(hex, prefs.profileKey) : { cPct: 0, mPct: 0, yPct: 0, kPct: 80, tac: 80 };
      const sx = 15 + i * 44;
      page.drawRectangle({
        x: sx * u,
        y: 19 * u,
        width: 38 * u,
        height: 12 * u,
        color: cmyk(info.cPct, info.mPct, info.yPct, info.kPct),
        borderColor: cmyk(0, 0, 0, 50),
        borderWidth: 0.4,
      });
      page.drawText(`${hex.toUpperCase()} · TAC ${info.tac}%`, { x: sx * u, y: 13 * u, size: 6.5, color: cmyk(0, 0, 0, 90) });
    });
  }

  const bytes = await pdf.save();
  downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `Haku_Press_Calibration_${mm}mm_A4.pdf`);
  return bytes;
}

// === v41.83 — Print Run & Gang-Sheet Imposition Studio ===
function computeRarityWeight83(st) {
  const r = String((st && (st.rarity || st.colourway)) || '').toLowerCase();
  if (/(secret|chase|1\/|ultra|hidden|シークレット)/.test(r)) return 1;
  if (/(head|prism|super|gold|holo|ヘッド|プリズム)/.test(r)) return 2;
  if (/(rare|foil|special|レア|箔)/.test(r)) return 3;
  return 4;
}

function computeRarityMixCounts83(multiplier = 1) {
  const mult = Math.max(1, Number(multiplier) || 1);
  return stickers.map((st) => computeRarityWeight83(st) * mult);
}

function computeImpositionPlan83(counts, opts = {}) {
  const paperKey = opts.paperKey || ui.gangPaper || 'a4';
  const paper = getGangPaperSpec(paperKey);
  const trimMm = typeof getStickerMm === 'function' ? getStickerMm() : 48;
  const bleed = typeof opts.bleed === 'boolean' ? opts.bleed : Boolean(ui.stickerBleed);
  const {cellMm, gapMm, cols, rows} = sealSheetGrid(paper, trimMm, bleed);
  const cap = cols * rows;
  const cleanCounts = stickers.map((_, i) => Math.max(0, Math.min(9999, Math.round(Number(counts?.[i]) || 0))));

  const slots = [];
  cleanCounts.forEach((qty, plateIdx) => {
    for (let copy = 1; copy <= qty; copy++) {
      slots.push({ plateIdx, copy, totalForPlate: qty });
    }
  });

  const totalSeals = slots.length;
  const sheetCount = totalSeals > 0 ? Math.ceil(totalSeals / cap) : 0;
  const sheets = [];
  for (let sh = 0; sh < sheetCount; sh++) {
    sheets.push(slots.slice(sh * cap, (sh + 1) * cap));
  }
  const spareSlots = sheetCount > 0 ? sheetCount * cap - totalSeals : cap;
  const efficiencyPct = sheetCount > 0 ? +((totalSeals / (sheetCount * cap)) * 100).toFixed(1) : 0;

  const includeWhite = typeof opts.includeWhite === 'boolean' ? opts.includeWhite : ui.gangStickerWhitePage !== false;
  const includeBack = typeof opts.includeBack === 'boolean' ? opts.includeBack : Boolean(ui.gangStickerBackPage);
  const passesPerSheet = 1 + (includeWhite ? 1 : 0) + (includeBack ? 1 : 0);
  const pdfPages = sheetCount * passesPerSheet;

  const completeSets = cleanCounts.length ? Math.min(...cleanCounts) : 0;
  const sheetCost = Math.max(0, Number(opts.sheetCost) || 0);
  const totalCost = +(sheetCount * sheetCost).toFixed(2);
  const costPerSeal = totalSeals > 0 ? +(totalCost / totalSeals).toFixed(3) : 0;

  return {
    paperKey,
    paper,
    trimMm,
    bleed,
    cellMm,
    gapMm,
    cols,
    rows,
    cap,
    counts: cleanCounts,
    totalSeals,
    sheetCount,
    sheets,
    spareSlots,
    efficiencyPct,
    includeWhite,
    includeBack,
    passesPerSheet,
    pdfPages,
    completeSets,
    sheetCost,
    totalCost,
    costPerSeal,
  };
}

function renderImpositionSheetSvg83(plan, sheetIdx = 0) {
  const { paper, cols, rows, cellMm, trimMm, bleed, gapMm, cap, sheets, sheetCount } = plan;
  const scale = 4;
  const W = Math.round(paper.w * scale);
  const H = Math.round(paper.h * scale);
  const gridW = cols * cellMm + (cols - 1) * gapMm;
  const gridH = rows * cellMm + (rows - 1) * gapMm;
  const startX = (paper.w - gridW) / 2;
  const startY = (paper.h - gridH) / 2;
  const safeIdx = Math.max(0, Math.min(Math.max(0, sheetCount - 1), sheetIdx));
  const items = sheets[safeIdx] || [];
  const bleedPad = bleed ? 2 : 0;

  let cellsSvg = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const slotPos = r * cols + c;
      const xMm = startX + c * (cellMm + gapMm);
      const yMm = startY + r * (cellMm + gapMm);
      const x = +(xMm * scale).toFixed(1);
      const y = +(yMm * scale).toFixed(1);
      const cw = +(cellMm * scale).toFixed(1);
      const ch = +(cellMm * scale).toFixed(1);
      const tx = +((xMm + bleedPad) * scale).toFixed(1);
      const ty = +((yMm + bleedPad) * scale).toFixed(1);
      const tw = +(trimMm * scale).toFixed(1);
      const th = +(trimMm * scale).toFixed(1);

      const entry = items[slotPos];
      if (!entry) {
        cellsSvg += `<g class="imp83-spare">
          <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="3" fill="rgba(164,134,75,0.06)" stroke="#b59d6c" stroke-width="1.4" stroke-dasharray="6 5"/>
          <text x="${x + cw / 2}" y="${y + ch / 2 + 4}" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="11" fill="#8b7d65">SPARE</text>
        </g>`;
        continue;
      }
      const st = stickers[entry.plateIdx] || {};
      const accent = /^#[0-9a-f]{6}$/i.test(st.col1 || '') ? st.col1 : '#a63224';
      const gold = /^#[0-9a-f]{6}$/i.test(st.gold || '') ? st.gold : '#c89b3c';
      const badge = escXml(st.badgeNum || String(entry.plateIdx + 1).padStart(2, '0'));
      const title = escXml((st.titleText || 'PLATE').slice(0, 12));
      const crop = 7;

      cellsSvg += `<g class="imp83-slot" data-plate-idx="${entry.plateIdx}">
        ${bleed ? `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="4 3"/>` : ''}
        <rect x="${tx}" y="${ty}" width="${tw}" height="${th}" fill="#fffdf7" stroke="${accent}" stroke-width="2.2"/>
        <rect x="${tx}" y="${ty}" width="${tw}" height="18" fill="${accent}"/>
        <text x="${tx + 6}" y="${ty + 13}" font-family="'IBM Plex Mono', monospace" font-size="11" font-weight="700" fill="#fffaf0">No.${badge}</text>
        <text x="${tx + tw - 6}" y="${ty + 13}" text-anchor="end" font-family="'IBM Plex Mono', monospace" font-size="10" fill="#fffaf0" opacity="0.88">#${entry.copy}</text>
        <text x="${tx + tw / 2}" y="${ty + th * 0.56}" text-anchor="middle" font-family="'IBM Plex Sans', sans-serif" font-size="13" font-weight="700" fill="#231f1a">${title}</text>
        <rect x="${tx + 12}" y="${ty + th - 16}" width="${Math.max(12, tw - 24)}" height="5" rx="2" fill="${gold}"/>
        <path d="M${tx - crop} ${ty}h${crop - 2} M${tx} ${ty - crop}v${crop - 2} M${tx + tw + 2} ${ty}h${crop - 2} M${tx + tw} ${ty - crop}v${crop - 2} M${tx - crop} ${ty + th}h${crop - 2} M${tx} ${ty + th + 2}v${crop - 2} M${tx + tw + 2} ${ty + th}h${crop - 2} M${tx + tw} ${ty + th + 2}v${crop - 2}" stroke="#4a4033" stroke-width="0.9" opacity="0.65"/>
      </g>`;
    }
  }

  const headerTxt = `HAKU PRESS · SHEET ${sheetCount ? safeIdx + 1 : 0}/${sheetCount} · ${paper.label} (${paper.w}×${paper.h}mm) · ${trimMm}mm${bleed ? ' +2mm BLEED' : ' TRIM'}`;
  const passList = ['COLOUR', ...(plan.includeWhite ? ['SPOT WHITE'] : []), ...(plan.includeBack ? ['URA-SEAL BACK'] : [])].join(' + ');
  const footerTxt = `${cols}×${rows} = ${cap}/SHEET · ${items.length}/${cap} FILLED · PASSES: ${passList}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${paper.w}mm" height="${paper.h}mm" class="imp83-sheet-svg" data-sheet-index="${safeIdx}">
    <rect width="${W}" height="${H}" fill="#fbf7ee" stroke="#9e875c" stroke-width="2.5"/>
    <rect x="14" y="14" width="${W - 28}" height="${H - 28}" fill="none" stroke="#c8b896" stroke-width="1" stroke-dasharray="6 4"/>
    <text x="24" y="28" font-family="'IBM Plex Mono', monospace" font-size="12" font-weight="700" fill="#231f1a">${escXml(headerTxt)}</text>
    ${cellsSvg}
    <text x="${W / 2}" y="${H - 20}" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="11.5" font-weight="600" fill="#625748">${escXml(footerTxt)}</text>
  </svg>`;
}

function buildPrintRunManifestCsv83(plan) {
  const escCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    ['Plate_No', 'Title', 'Japanese_Name', 'Rarity', 'Foil_Stock', 'Qty', 'Run_Share_Pct', 'Seal_Size_mm', 'Paper'].join(','),
  ];
  stickers.forEach((st, i) => {
    const qty = plan.counts[i] || 0;
    const share = plan.totalSeals > 0 ? ((qty / plan.totalSeals) * 100).toFixed(1) : '0.0';
    lines.push(
      [
        escCsv(st.badgeNum || String(i + 1).padStart(2, '0')),
        escCsv(st.titleText || ''),
        escCsv(st.jpName29 || ''),
        escCsv(st.rarity || 'Standard'),
        escCsv(st.backdrop === 'holo' ? st.holoStyle || 'prism' : st.backdrop || 'transparent'),
        qty,
        share,
        plan.trimMm,
        escCsv(plan.paper.label),
      ].join(',')
    );
  });
  lines.push(
    [
      escCsv('TOTAL'),
      escCsv(`${plan.sheetCount} sheets (${plan.pdfPages} PDF pages)`),
      escCsv(`Efficiency ${plan.efficiencyPct}%`),
      escCsv(`Spare slots: ${plan.spareSlots}`),
      escCsv(`Complete sets: ${plan.completeSets}`),
      plan.totalSeals,
      '100.0',
      plan.trimMm,
      escCsv(plan.paper.label),
    ].join(',')
  );
  return '\ufeff' + lines.join('\r\n');
}

function pressRun(area) {
  const t = pickEnJa;
  const savedCur = typeof readStudioPref === 'function' ? readStudioPref('costCurrency', 'AUD') : 'AUD';
  const curVal = ['AUD', 'USD', 'JPY', 'EUR'].includes(savedCur) ? savedCur : 'AUD';
  const savedSheetCost = typeof readStudioPref === 'function' ? readStudioPref('runSheetCost83', 4.5) : 4.5;
  let activeSheetIdx = 0;
  let lastPlan = null;

  area.innerHTML = `
    <div class="run83-wrap">
      <div class="run83-head">
        <h3 class="pressHeading64" data-seal="刷">${escXml(t('Print Run & Gang-Sheet Imposition', '印刷部数・面付けスタジオ'))}</h3>
        <div class="run83-quick-bar">
          <button type="button" data-rqty="1">1×</button>
          <button type="button" data-rqty="5">5×</button>
          <button type="button" data-rqty="10">10×</button>
          <button type="button" data-rqty="25">25×</button>
          <button type="button" id="btnRunRarityMix83" title="${escXml(t('Assign realistic blind-pack pull quantities by rarity', 'レア度に応じた封入比率を自動配分'))}">${escXml(t('Rarity Mix', 'レア度配分'))}</button>
          <button type="button" id="btnRunFillSpares83" title="${escXml(t('Top up empty slots on the last sheet to eliminate print waste', '最終シートの余白枠を埋めて印刷ロスをなくす'))}">${escXml(t('Fill Spare Slots', '余白枠を埋める'))}</button>
          <button type="button" data-rqty="0">${escXml(t('Zero', 'ゼロ'))}</button>
        </div>
      </div>

      <div class="run83-layout">
        <aside class="run83-sheet-col">
          <div class="run83-sheet-pager">
            <button type="button" id="runPrevSheet83" aria-label="Previous"><span class="yabane prev" aria-hidden="true"></span></button>
            <span id="runSheetLbl83">Sheet 1 / 1</span>
            <button type="button" id="runNextSheet83" aria-label="Next"><span class="yabane" aria-hidden="true"></span></button>
          </div>
          <div id="runSheetPreview83" class="run83-sheet-preview"></div>
          <div id="runStats83" class="run83-stats-grid"></div>
          <div id="runPackagingEstimate"></div>
          <div class="run83-settings-box">
            <div class="run83-settings-grid">
              <label>${escXml(t('Paper size', '用紙サイズ'))}
                <select id="selRunPaper83">
                  <option value="a4"${(ui.gangPaper || 'a4') === 'a4' ? ' selected' : ''}>A4 (210×297 mm)</option>
                  <option value="a3"${ui.gangPaper === 'a3' ? ' selected' : ''}>A3 (297×420 mm)</option>
                  <option value="letter"${ui.gangPaper === 'letter' ? ' selected' : ''}>US Letter (215.9×279.4 mm)</option>
                </select>
              </label>
              <label>${escXml(t('Cost / sheet', '1枚単価'))}
                <div class="run83-cost-pair">
                  <input id="inpRunSheetCost83" type="number" min="0" max="50000" step="0.25" value="${savedSheetCost}">
                  <select id="selRunCur83" aria-label="${escXml(t('Currency', '通貨'))}">
                    ${['AUD', 'USD', 'JPY', 'EUR'].map((c) => `<option value="${c}"${c === curVal ? ' selected' : ''}>${c}</option>`).join('')}
                  </select>
                </div>
              </label>
            </div>
            <div class="run83-toggles">
              <label><input type="checkbox" id="chkRunBleed83"${ui.stickerBleed ? ' checked' : ''}> ${escXml(t('+2 mm Bleed', '+2mm 塗り足し'))}</label>
              <label><input type="checkbox" id="chkRunWhite83"${ui.gangStickerWhitePage !== false ? ' checked' : ''}> ${escXml(t('Spot White page', '白版ページ出力'))}</label>
              <label><input type="checkbox" id="chkRunBack83"${ui.gangStickerBackPage ? ' checked' : ''}> ${escXml(t('Ura-Seal Back page', '裏面ページ出力'))}</label>
            </div>
          </div>
        </aside>

        <section class="run83-list-col">
          <p class="run83-intro">${escXml(t('Set exact print quantities per plate. Zero skips a design. The live gang-sheet blueprint matches your PDF output settings.', '各シールの印刷枚数を指定します（0はスキップ）。左の面付けプレビューは書き出されるPDFと同じ配置です。'))}</p>
          <div id="labRows"></div>
          <div class="labActions run83-actions">
            <span id="labTotal"></span>
            <button type="button" id="labFill">${escXml(t('Reset to automatic', '自動に戻す'))}</button>
            <button type="button" id="btnRunExportSvg83">${escXml(t('Sheet SVG', '面付け SVG'))}</button>
            <button type="button" id="btnRunExportCsv83">${escXml(t('Manifest CSV', '印刷一覧 CSV'))}</button>
            <button type="button" id="labKeep">${escXml(t('Save counts', '数量を保存'))}</button>
            <button type="button" id="labPrint" class="primary">${escXml(t('Save & export PDF', '保存してPDF出力'))}</button>
          </div>
        </section>
      </div>
    </div>`;

  const exact = stickers.some((s) => s.printQty != null);
  const shareEls = [];
  const inputs = stickers.map((s, i) => {
    const row = document.createElement('div');
    row.className = 'labRow run83-row';
    const rarityTxt = s.rarity ? String(s.rarity) : 'Standard';
    row.innerHTML =
      `<span class="labThumb">${labPreview(s)}</span>` +
      `<div class="run83-row-info"><strong>${escXml(pressName(s, i))}</strong><small>${escXml(rarityTxt)} · <span class="run83-share">0%</span></small></div>` +
      `<div class="run83-stepper">` +
        `<button type="button" class="run83-step-btn" data-step="-1" aria-label="${escXml(t('Decrease quantity', '枚数を減らす'))}">−</button>` +
        `<input type="number" min="0" max="9999" step="1" required aria-label="${escXml(pressName(s, i))}">` +
        `<button type="button" class="run83-step-btn" data-step="1" aria-label="${escXml(t('Increase quantity', '枚数を増やす'))}">+</button>` +
      `</div>`;
    const n = row.querySelector('input');
    n.value = String(s.printQty ?? (exact ? 0 : 1));
    n.oninput = update;
    row.querySelectorAll('.run83-step-btn').forEach((sb) => {
      sb.onclick = () => {
        const delta = Number(sb.dataset.step) || 0;
        n.value = String(Math.max(0, Math.min(9999, (Number(n.value) || 0) + delta)));
        update();
      };
    });
    shareEls.push(row.querySelector('.run83-share'));
    labEl('labRows').append(row);
    return n;
  });

  const fmtMoney = (amt, cur) => {
    const sym = cur === 'JPY' ? '¥' : cur === 'EUR' ? '€' : cur === 'AUD' ? 'A$' : '$';
    return cur === 'JPY' ? `${sym}${Math.round(amt).toLocaleString()}` : `${sym}${amt.toFixed(2)}`;
  };

  function update() {
    const counts = inputs.map((n) => Math.max(0, Number(n.value) || 0));
    const cur = labEl('selRunCur83').value || 'AUD';
    const plan = computeImpositionPlan83(counts, {
      paperKey: labEl('selRunPaper83').value,
      bleed: Boolean(labEl('chkRunBleed83').checked),
      includeWhite: Boolean(labEl('chkRunWhite83').checked),
      includeBack: Boolean(labEl('chkRunBack83').checked),
      sheetCost: Number(labEl('inpRunSheetCost83').value) || 0,
    });
    lastPlan = plan;

    if (activeSheetIdx >= plan.sheetCount) activeSheetIdx = Math.max(0, plan.sheetCount - 1);
    labEl('runSheetLbl83').textContent =
      plan.sheetCount > 0
        ? `${t('Sheet', 'シート')} ${activeSheetIdx + 1} / ${plan.sheetCount}`
        : t('Empty sheet', '空シート');
    labEl('runPrevSheet83').disabled = activeSheetIdx <= 0;
    labEl('runNextSheet83').disabled = activeSheetIdx >= plan.sheetCount - 1;
    labEl('runSheetPreview83').innerHTML = renderImpositionSheetSvg83(plan, activeSheetIdx);

    shareEls.forEach((el, i) => {
      if (!el) return;
      el.textContent = plan.totalSeals > 0 ? `${((counts[i] / plan.totalSeals) * 100).toFixed(0)}%` : '0%';
    });

    const cards = cardSheetGrid(plan.paper);
    const strips = ofudaSheetGrid(plan.paper, ui.packBleed).best;
    const cardSheets = Math.ceil(plan.totalSeals / (cards.cols * cards.rows));
    const stripSheets = Math.ceil(plan.totalSeals / strips.total);
    const statsHost = labEl('runStats83');
    statsHost.innerHTML =
      `<div class="run83-stat"><span>${escXml(t('Sheet efficiency', '面付け効率'))}</span><strong>${plan.efficiencyPct}%</strong></div>` +
      `<div class="run83-stat"><span>${escXml(t('Spare slots', '空き枠'))}</span><strong>${plan.sheetCount ? plan.spareSlots : plan.cap}</strong></div>` +
      `<div class="run83-stat"><span>${escXml(t('Complete sets', 'コンプ組数'))}</span><strong>${plan.completeSets}</strong></div>` +
      `<div class="run83-stat"><span>${escXml(t('Seal sheet cost', '概算印刷費'))}</span><strong>${escXml(fmtMoney(plan.totalCost, cur))}</strong></div>`;

    labEl('runPackagingEstimate').textContent = t(
      `One per seal on ${plan.paper.label} · ${cardSheets} card sheets · ${stripSheets} ofuda sheets. Excluded from seal cost.`,
      `各シールに1枚ずつ（${plan.paper.label}）・台紙 ${cardSheets} 枚・お札 ${stripSheets} 枚。シール代には含みません。`
    );
    labEl('labTotal').textContent =
      `${plan.totalSeals} ${t('seals', '枚')} · ${plan.sheetCount} × ${plan.paper.label} (${plan.cap}/${t('sheet', '枚')}) · ${plan.pdfPages} ${t('PDF pages', 'PDF頁')}`;
    const invalid = plan.totalSeals < 1 || inputs.some((n) => !n.validity.valid);
    labEl('labKeep').disabled = labEl('labPrint').disabled = invalid;
    labEl('btnRunFillSpares83').disabled = plan.sheetCount < 1 || plan.spareSlots === 0;
  }

  // Sync settings directly back to studio state so PDF export matches preview 1:1
  labEl('selRunPaper83').onchange = (e) => {
    ui.gangPaper = e.target.value;
    const s1 = document.getElementById('selGangPaperSticker');
    if (s1) s1.value = ui.gangPaper;
    commitHistoryNow();
    update();
  };
  labEl('chkRunBleed83').onchange = (e) => {
    ui.stickerBleed = Boolean(e.target.checked);
    const cb = document.getElementById('chkStickerBleed');
    if (cb) cb.checked = ui.stickerBleed;
    commitHistoryNow();
    update();
  };
  labEl('chkRunWhite83').onchange = (e) => {
    ui.gangStickerWhitePage = Boolean(e.target.checked);
    const cb = document.getElementById('chkGangStickerWhite');
    if (cb) cb.checked = ui.gangStickerWhitePage;
    commitHistoryNow();
    update();
  };
  labEl('chkRunBack83').onchange = (e) => {
    ui.gangStickerBackPage = Boolean(e.target.checked);
    const cb = document.getElementById('chkGangStickerBack');
    if (cb) cb.checked = ui.gangStickerBackPage;
    commitHistoryNow();
    update();
  };
  labEl('inpRunSheetCost83').oninput = (e) => {
    if (typeof writeStudioPref === 'function') writeStudioPref('runSheetCost83', Number(e.target.value) || 0);
    update();
  };
  labEl('selRunCur83').onchange = (e) => {
    if (typeof writeStudioPref === 'function') writeStudioPref('costCurrency', e.target.value);
    update();
  };

  labEl('runPrevSheet83').onclick = () => { activeSheetIdx = Math.max(0, activeSheetIdx - 1); update(); };
  labEl('runNextSheet83').onclick = () => { activeSheetIdx = Math.min((lastPlan?.sheetCount || 1) - 1, activeSheetIdx + 1); update(); };

  area.querySelectorAll('.run83-quick-bar [data-rqty]').forEach((b) => {
    b.onclick = () => {
      const q = String(Number(b.dataset.rqty) || 0);
      inputs.forEach((n) => (n.value = q));
      activeSheetIdx = 0;
      update();
    };
  });
  labEl('btnRunRarityMix83').onclick = () => {
    const mix = computeRarityMixCounts83(2);
    inputs.forEach((n, i) => (n.value = String(mix[i] || 1)));
    activeSheetIdx = 0;
    update();
    toast(t('Applied rarity-weighted print quantities', 'レア度に応じた印刷枚数を設定しました'));
  };
  labEl('btnRunFillSpares83').onclick = () => {
    if (!lastPlan || lastPlan.spareSlots <= 0 || !inputs.length) return;
    let rem = lastPlan.spareSlots;
    const activeIdxs = inputs.map((n, i) => ((Number(n.value) || 0) > 0 ? i : -1)).filter((i) => i >= 0);
    const pool = activeIdxs.length ? activeIdxs : inputs.map((_, i) => i);
    let cursor = 0;
    while (rem > 0) {
      const idx = pool[cursor % pool.length];
      inputs[idx].value = String((Number(inputs[idx].value) || 0) + 1);
      rem--;
      cursor++;
    }
    update();
    toast(t('Filled all spare slots for 100% sheet utilisation', '余白枠をすべて埋めて面付け効率100%にしました'));
  };

  labEl('btnRunExportSvg83').onclick = () => {
    if (!lastPlan) return;
    const svg = renderImpositionSheetSvg83(lastPlan, activeSheetIdx);
    downloadBlob(
      new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }),
      `Haku_Imposition_${lastPlan.paperKey}_Sheet${activeSheetIdx + 1}.svg`
    );
    toast(t('Exported imposition sheet SVG', '面付けシートSVGを書き出しました'));
  };
  labEl('btnRunExportCsv83').onclick = () => {
    if (!lastPlan) return;
    const csv = buildPrintRunManifestCsv83(lastPlan);
    downloadBlob(
      new Blob([csv], { type: 'text/csv;charset=utf-8' }),
      `Haku_Print_Run_Manifest_${lastPlan.paperKey}.csv`
    );
    toast(t('Exported print run manifest CSV', '印刷部数マニフェストCSVを書き出しました'));
  };

  labEl('labFill').onclick = () => {
    stickers.forEach((s) => delete s.printQty);
    labSave(t('Automatic sheet filling restored', '自動面付けに戻しました'));
  };
  labEl('labKeep').onclick = () => {
    inputs.forEach((n, i) => (stickers[i].printQty = Number(n.value)));
    labSave(t('Print quantities saved', '印刷数量を保存しました'));
  };
  labEl('labPrint').onclick = () => {
    labEl('labKeep').click();
    labEl('btnExpGangStickersPdf').click();
  };

  update();
}

// The library and Artwork accept the same files and validate SVG before preview.
async function readArtworkPreview(file) {
  if (!/\.(png|jpe?g|webp|svg)$/i.test(file.name)) throw new Error('Choose a PNG, JPEG, WebP or outlined SVG.');
  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  return isPressSvg(data) || /\.svg$/i.test(file.name) ? pressVector(data).data : data;
}

// Keep only pending artwork fields when navigating away. Never roll back desk edits.
const pendingArt = new WeakMap();
function pressArt(area, s) {
  const pending = pendingArt.get(s);
  const source = getStickerArtUrl(s);
  const resume = pending && pending.source === source;
  const draft = { ...s, pressMask: [...(s.pressMask || [])], ...(resume ? pending.changes : {}) };
  // Project history may prune uncommitted assets while this editor is closed.
  if (resume) {
    for (const [key, url] of Object.entries(pending.assets)) {
      if (getArtAsset(draft[key]) !== url) draft[key] = registerArtAsset(url);
    }
  }
  if (!resume) pendingArt.delete(s);
  const undo = [], redo = [];
  const t = pickEnJa;
  area.innerHTML = `<div class="labArt art-workspace">
    <div class="art-proof">
      <div class="art-viewport" tabindex="0" aria-label="Artwork preview"><div id="labCanvas" class="labThumb"></div></div>
      <div class="art-actions">
        <button id="artFit" aria-pressed="true">${t('Fit','全体')}</button>
        <button id="artZoom" aria-pressed="false">2×</button>
        <button id="artBefore" aria-pressed="false">${t('Before','変更前')}</button>
      </div>
    </div>
    <div class="art-inspector">
      <div class="art-actions">
        <button type="button" id="artImport">${t('Import artwork','原画を読み込む')}</button>
        <button type="button" id="labTouchup">Touch-up brush</button>
        <input type="file" hidden id="artImportFile" accept="image/png,image/jpeg,image/webp,image/svg+xml">
      </div>
      <p id="artImportStatus" role="status"></p>
      <section id="labPlacement">
        <h3>Placement</h3>
        <label>Scale <input id="labScale" type="range" min="20" max="125"></label>
        <div class="art-actions" id="labScaleSteps"></div>
        <div id="labPositionFields"></div>
        <div class="art-actions"><button id="labFlip">Flip horizontally</button><button id="labPositionReset">Reset position</button></div>
        <details class="editorOptions"><summary>Title clearance</summary>
          <label><input type="checkbox" id="labAvoid"> Auto-avoid overlap</label>
          <label><input type="checkbox" id="labProtect"> Protect title</label>
          <button id="labFixOverlap">Fix overlap</button>
        </details>
      </section>
      <details class="editorOptions" id="labArtCleanup">
        <summary>${t('Clean up image','画像の調整')}</summary>
        <label>${t('Background','背景')} <select id="artBackground">
          <option value="none">${t('Keep','そのまま')}</option>
          <option value="auto">${t('Remove automatically','自動で削除')}</option>
          <option value="white">${t('Remove white','白を削除')}</option>
          <option value="black">${t('Remove black','黒を削除')}</option>
          <option value="custom">${t('Choose a colour','スタジオの指定色')}</option>
        </select></label>
        <div id="labCleanupFields"></div>
        <label><input type="checkbox" id="artTrim"> ${t('Trim transparent edges','透明な余白を切り取る')}</label>
      </details>
      <details class="editorOptions" id="labGrade"><summary>Finish &amp; colour</summary>
        <div id="labGradeFields"></div><button id="labGradeReset">Reset colours &amp; finish</button>
      </details>
      <details class="editorOptions" id="labOutline"><summary>Outline &amp; shadow</summary>
        <div id="labOutlineFields"></div><button id="labWhiteOutline">Smooth white outline</button>
      </details>
      <section><h3>${t('Artwork layering','原画の重なり')}</h3>
        <label>${t('Foreground breakout','枠飛び出し')} <select id="labDepth">
          <option value="behind">Behind frame</option><option value="frame">Over frame</option>
          <option value="front">Over frame and title</option><option value="paint">Paint foreground</option>
        </select></label>
        <div id="labBrush">
          <p>${t('Paint the parts to bring forward. The mask stays fixed on the seal when you move the head.', '前面に出す部分を塗ります。原画を移動してもマスクは固定されます。')}</p>
          <label>Brush <input id="labWidth" type="range" min="10" max="240" value="85"></label>
          <label><input type="checkbox" id="labErase"> Erase</label>
          <div class="art-actions"><button id="labUndo">Undo stroke</button><button id="labRedo">Redo</button><button id="labClear">Clear</button></div>
        </div>

      </section>
      <details class="editorOptions" id="traceOptions"><summary>${t('Trace & export SVG','トレースとSVG書き出し')}</summary><p id="labInfo"></p>
        <label>Colours <select id="labColours"><option>2</option><option>3</option><option selected>4</option><option>6</option><option>8</option></select></label>
        <label>Omit tiny paths <input id="labOmit" type="range" min="0" max="80" value="8" aria-describedby="omitHelp"></label>
        <p id="omitHelp">Higher thresholds remove more short paths and fine details.</p>
        <div class="art-actions"><button id="labTrace">Trace head</button><button id="labRaw">Restore original SVG</button><button id="labSvg" aria-describedby="labInfo">Save head SVG</button></div>
        <p id="labError" role="status"></p>
      </details>
      <p id="artDraftStatus" role="status"></p>
      <div class="art-actions"><button id="discardArt">${t('Discard changes','変更を破棄')}</button>
        <button class="primary" id="labUse">${t('Apply artwork','原画を適用')}</button></div>
    </div></div>`;
  const canvas = labEl('labCanvas'),
    depth = labEl('labDepth'),
    scale = labEl('labScale'),
    trace = labEl('labTrace');
  depth.value = draft.pressDepth || 'behind';
  scale.defaultValue = String(s.artScale);
  scale.value = draft.artScale;
  const before = labEl('artBefore');
  const viewport = canvas.parentElement;
  let original = false, tracing = false, processing = false;
  const fileInput = labEl('artImportFile'), message = labEl('artImportStatus');
  const background = labEl('artBackground'), trim = labEl('artTrim');
  const workspace = canvas.closest('.art-workspace');
  const current = () => canvas.isConnected && labEl('pressLab').open && stickers[ui.activeIdx] === s && getStickerArtUrl(s) === source;
  labEl('artImport').onclick = () => fileInput.click();
  labEl('labTouchup').onclick = () => window.openArtworkTouchup({
    model: {...draft},
    apply: model => {
      if (!current()) return;
      Object.assign(draft, model);
      draw();
    }
  });
  fileInput.onchange = async () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (!file || s.artLocked || processing || tracing) return;
    if (pendingArt.has(s) && !await studioConfirm(t('Replace this artwork draft and its foreground mask?', '編集中の原画と前景マスクを置き換えますか？'))) return;
    if (current()) await processDraft(file);
  };
  background.onchange = trim.onchange = () => processDraft(null);

  for (const sourceButton of labEl('headSizeQuickBar').querySelectorAll('button')) {
    const step = Number(sourceButton.dataset.step);
    const button = makeLabButton(sourceButton.textContent, () => {
      scale.value = step ? Number(scale.value) + step : DEFAULT_HEAD_SCALE;
      scale.dispatchEvent(new Event('input',{bubbles:true}));
    });
    button.dataset.step = sourceButton.dataset.step;
    labEl('labScaleSteps').append(button);
  }
  const controls = [];
  const avoid = labEl('labAvoid');
  avoid.checked = resume ? pending.avoid ?? ui.autoAvoidOverlap : ui.autoAvoidOverlap;
  const protect = labEl('labProtect');
  function position() {
    applyLiveCollisionGuard(draft, avoid.checked);
    draw();
  }
  function addField(host, id, key, title, raster = false) {
    const sourceField = labEl(id);
    const field = document.createElement(sourceField.localName);
    field.id = 'lab' + id.slice(1);
    for (const attr of ['type','min','max','step'])
      if (sourceField.hasAttribute(attr)) field.setAttribute(attr,sourceField.getAttribute(attr));
    if (sourceField.options) for (const opt of sourceField.options) field.add(new Option(opt.text,opt.value));
    field.setAttribute('aria-label', title);
    const label = document.createElement('label');
    label.textContent = title;
    label.append(field);
    const output = document.createElement('output');
    if (field.type === 'range') {
      label.className = 'art-range';
      label.append(output);
      field.oninput = () => { output.value = field.value; };
    }
    labEl(host).append(label);
    controls.push({field,key,output});
    const read = () => field.type === 'checkbox' ? field.checked : field.type === 'range' ? Number(field.value) : field.value;
    if (raster) field.onchange = () => processDraft(null, {[key]:read()});
    else field.addEventListener('input', () => { draft[key] = read(); position(); });
  }
  for (const [id,key,title] of [['sArtX','artX','Horizontal'],['sArtY','artY','Vertical'],['sArtRot','artRot','Rotation']])
    addField('labPositionFields',id,key,title);
  for (const [host,fields] of [
    ['labCleanupFields',[['sArtBgColor','artBgColor','Background colour'],['sArtBgTol','artBgTol','Tolerance'],['sArtDefringe','artDefringe','Remove edge fringe'],['sArtRemoveIslands','artRemoveIslands','Remove stray pixels']]],
    ['labGradeFields',[['sArtVinylFilter','artVinylFilter','Finish'],['sArtHue','artHue','Hue'],['sArtTemp','artTemp','Temperature'],['sArtVib','artVibrance','Vibrance'],['sArtCon','artContrast','Contrast']]],
    ['labOutlineFields',[['sArtOutW','artOutlineW','Outline width'],['sArtOutCol','artOutlineCol','Outline colour'],['sArtOutlineSmooth','artOutlineSmooth','Smooth outline']]]
  ]) for (const [id,key,title] of fields) addField(host,id,key,title,true);
  addField('labOutlineFields','sArtShadow','artShadow','Shadow');
  labEl('labFlip').onclick = () => { draft.artFlipX = !draft.artFlipX; position(); };
  labEl('labPositionReset').onclick = () => { fitDefaultHead(draft); draft.artFlipX = false; position(); };
  avoid.onchange = position;
  protect.onchange = () => { draft.protectTitle = protect.checked; position(); };
  labEl('labFixOverlap').onclick = () => {
    const plan = applyProtectTitleFix(draft);
    message.textContent = plan.ok ? '' : plan.conflict;
    draw();
  };
  labEl('labGradeReset').onclick = () => processDraft(null,{artHue:0,artTemp:0,artVibrance:100,artContrast:100,artVinylFilter:'none'});
  labEl('labWhiteOutline').onclick = () => processDraft(null,{artOutlineCol:'#ffffff',artOutlineW:12,artOutlineSmooth:true});

  async function processDraft(file, patch = {}) {
    if (processing || tracing || s.artLocked) return;
    processing = true;
    const focused = file ? labEl('artImport') : document.activeElement;
    workspace.inert = true;
    message.textContent = t('Preparing preview…','プレビューを準備中…');
    const next = {...draft,...patch};
    try {
      if (file) {
        const data = await readArtworkPreview(file);
        const vector = isPressSvg(data);
        const url = vector ? data : (await window.capRasterDataUrl(data)).dataUrl;
        if (!current()) return;
        pressResetVector(next);
        Object.assign(next, {
          artRawAssetId:registerArtAsset(url), artEditedAssetId:null, artCleanAssetId:null,
          artLibraryId:null, builder20:null, headBoundsCache:null, pressMask:[], pressDepth:'behind',
          artBgMode:/\.jpe?g$/i.test(file.name) ? 'auto' : 'none',
          artAutoTrim:!vector, artDefringe:!vector, artRemoveIslands:!vector
        });
      } else {
        next.artBgMode = background.value;
        next.artAutoTrim = trim.checked;
      }
      if (!await processHeadArt(next)) throw new Error(t('Could not read this image.', '画像を読み込めませんでした。'));
      if (!current()) return;
      if (file) {
        fitDefaultHead(next);
        undo.length = redo.length = 0;
        depth.value = next.pressDepth;
        scale.defaultValue = scale.value = next.artScale;
        scale.parentElement.querySelector('output').value = scale.value + '%';
        zoom(false);
      }
      Object.assign(draft,next);
      message.textContent = '';
      labEl('labError').textContent = '';
    } catch (err) {
      message.textContent = err.message || t('Could not prepare artwork.', '原画を準備できませんでした。');
    } finally {
      processing = false;
      workspace.inert = false;
      if (current()) {
        draw();
        if (workspace.contains(focused)) focused.focus({preventScroll:true});
      }
    }
  }
  const zoom = on => {
    viewport.classList.toggle('magnified', on);
    labEl('artFit').setAttribute('aria-pressed', String(!on));
    labEl('artZoom').setAttribute('aria-pressed', String(on));
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
    viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
  };
  labEl('artFit').onclick = () => zoom(false);
  labEl('artZoom').onclick = () => zoom(true);
  before.onclick = () => { original = !original; draw(true); };
  for (const [id, suffix] of [['labScale','%'],['labWidth',' / 1000'],['labOmit',' pts']]) {
    const input = labEl(id);
    const initial = input.value;
    const row = input.parentElement;
    row.classList.add('art-range');
    const value = document.createElement('output');
    value.htmlFor.add(id);
    const reset = makeLabButton('↺', () => {
      input.value = id === 'labScale' ? scale.defaultValue : initial;
      input.dispatchEvent(new Event('input', {bubbles:true}));
    });
    reset.setAttribute('aria-label', 'Reset ' + row.textContent.trim());
    const refresh = () => { value.value = input.value + suffix; };
    input.addEventListener('input', refresh);
    refresh();
    input.setAttribute('aria-label', row.textContent.trim());
    row.htmlFor = id;
    row.append(value, reset);
  }
  function draw(compare = false) {
    if (!compare) original = false;
    const changes = Object.fromEntries(Object.entries(draft).filter(([key, value]) =>
      key === 'pressMask' ? JSON.stringify(value) !== JSON.stringify(s.pressMask || []) : value !== s[key]));
    const dirty = Object.keys(changes).length > 0 || avoid.checked !== !!ui.autoAvoidOverlap;
    if (dirty) {
      const assets = {};
      for (const key of ['artRawAssetId','artEditedAssetId','artCleanAssetId']) {
        if (changes[key]) assets[key] = getArtAsset(changes[key]);
      }
      pendingArt.set(s, {source, changes, assets, avoid:avoid.checked});
    } else pendingArt.delete(s);
    labEl('artDraftStatus').textContent = dirty
      ? t('Draft held until you reload or replace the artwork. Apply to save it to this seal.', '再読み込みまたは原画の変更まで下書きを保持します。適用して保存してください。') : '';
    before.setAttribute('aria-pressed', String(original));
    canvas.innerHTML = labPreview(original ? s : draft);
    canvas.style.touchAction = depth.value === 'paint' && !original ? 'none' : 'auto';
    labEl('labUndo').disabled = !undo.length;
    labEl('labRedo').disabled = !redo.length;
    labEl('labClear').disabled = !draft.pressMask.length;
    labEl('labBrush').hidden = depth.value !== 'paint' || !hasStickerArt(draft) || !!s.artLocked;
    canvas.style.cursor = depth.value === 'paint' ? 'crosshair' : 'default';
    const vector = isPressSvg(getStickerArtUrl(draft));
    const hasArt = hasStickerArt(draft);
    const locked = !!s.artLocked;
    if (locked) message.textContent = t('Unlock the artwork on the desk to edit it.', '作業台で原画のロックを解除してください。');
    labEl('artImport').disabled = locked || tracing;
    labEl('labTouchup').disabled = locked || tracing || !hasArt;
    labEl('labArtCleanup').hidden = !hasArt || isPressSvg(getStickerSourceArtUrl(draft));
    labEl('labArtCleanup').inert = locked || tracing;
    background.value = draft.artBgMode || 'none';
    trim.checked = !!draft.artAutoTrim;
    for (const id of ['labPlacement','labGrade','labOutline']) {
      labEl(id).hidden = !hasArt;
      labEl(id).inert = locked || tracing;
    }
    for (const {field,key,output} of controls) {
      if (field.type === 'checkbox') field.checked = !!draft[key];
      else field.value = draft[key];
      if (field.type === 'range') output.value = field.value;
      if (key === 'artBgColor') field.parentElement.hidden = background.value !== 'custom';
      if (key === 'artBgTol') field.parentElement.hidden = background.value === 'none';
    }
    protect.checked = !!draft.protectTitle;
    labEl('labFlip').setAttribute('aria-pressed',String(!!draft.artFlipX));
    scale.value = draft.artScale;
    scale.parentElement.querySelector('output').value = scale.value + '%';
    depth.disabled = scale.disabled = locked || !hasArt || tracing;
    scale.parentElement.querySelector('button').disabled = scale.disabled;
    labEl('discardArt').disabled = tracing;
    labEl('labColours').disabled = labEl('labOmit').disabled = locked || tracing || !hasArt;
    labEl('labOmit').parentElement.querySelector('button').disabled = labEl('labOmit').disabled;
    labEl('labInfo').textContent = !hasArt
      ? t('Import artwork before tracing or saving an SVG.', 'トレースやSVG保存の前に原画を読み込んでください。')
      : vector
        ? t('Save the current vector, or trace it again with fewer colours.', '現在のベクターを保存するか、色数を減らして再トレースできます。')
        : t('Trace this image to enable SVG download. Check the preview before applying.', 'トレース後にSVGを保存できます。適用前にプレビューを確認してください。');
    labEl('labSvg').disabled = !vector || tracing;
    labEl('labRaw').disabled = locked || tracing;
    labEl('labRaw').hidden = !isPressSvg(getStickerRawArtUrl(draft)) ||
      getStickerArtUrl(draft) === getStickerRawArtUrl(draft);
    labEl('discardArt').hidden = !dirty;
    before.disabled = !dirty;
    trace.disabled = locked || tracing || !hasArt;
    labEl('labUse').disabled = locked || tracing || !dirty;
  }
  depth.onchange = () => {
    draft.pressDepth = depth.value;
    draw();
  };
  scale.oninput = () => {
    draft.artScale = Number(scale.value);
    position();
  };
  let stroke;
  function point(e) {
    const r = canvas.getBoundingClientRect();
    return (
      Math.round(((e.clientX - r.left) * 1000) / r.width) +
      ' ' +
      Math.round(((e.clientY - r.top) * 1000) / r.height)
    );
  }
  canvas.onpointerdown = (e) => {
    if (s.artLocked || original || depth.value !== 'paint' || !e.isPrimary) return;
    undo.push(draft.pressMask.slice());
    redo.length = 0;
    canvas.setPointerCapture(e.pointerId);
    stroke = {
      d: 'M' + point(e) + 'L' + point(e),
      erase: labEl('labErase').checked,
      w: Number(labEl('labWidth').value),
    };
    draft.pressMask.push(stroke);
    draw();
  };
  canvas.onpointermove = (e) => {
    if (!stroke || !e.isPrimary) return;
    stroke.d += 'L' + point(e);
    canvas.querySelectorAll('mask[id*="pop"]').forEach((m) => m.lastElementChild.setAttribute('d', stroke.d));
  };
  canvas.onlostpointercapture = () => (stroke = null);
  labEl('labUndo').onclick = () => {
    if (!undo.length) return;
    redo.push(draft.pressMask);
    draft.pressMask = undo.pop();
    draw();
  };
  labEl('labRedo').onclick = () => {
    if (!redo.length) return;
    undo.push(draft.pressMask);
    draft.pressMask = redo.pop();
    draw();
  };
  labEl('labClear').onclick = () => {
    undo.push(draft.pressMask);
    redo.length = 0;
    draft.pressMask = [];
    draw();
  };
  labEl('labRaw').onclick = () => {
    draft.artEditedAssetId = null;
    draft.artCleanAssetId = draft.artRawAssetId;
    pressResetVector(draft);
    draw();
  };
  labEl('labSvg').onclick = () =>
    downloadBlob(
      new Blob([decodeURIComponent(pressVector(getStickerArtUrl(draft)).data.split(',')[1])], {
        type: 'image/svg+xml',
      }),
      pressName(s, ui.activeIdx) + '.svg'
    );
  trace.onclick = async () => {
    const err = labEl('labError');
    tracing = true;
    draw();
    err.textContent = t('Tracing…','トレース中…');
    try {
      const img = new Image();
      img.src = getStickerArtUrl(draft);
      await img.decode();
      if (!current()) return;
      const c = document.createElement('canvas'),
        factor = Math.min(1, 900 / Math.max(img.width, img.height));
      c.width = Math.max(1, img.width * factor);
      c.height = Math.max(1, img.height * factor);
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, c.width, c.height);
      await ensureLib('ImageTracer', 'vendor/imagetracer_v1.2.6.min.js');
      if (!current()) return;
      const xml = ImageTracer.imagedataToSVG(ctx.getImageData(0, 0, c.width, c.height), {
        numberofcolors: Number(labEl('labColours').value),
        pathomit: Number(labEl('labOmit').value),
        viewbox: true,
        strokewidth: 0,
        roundcoords: 2,
      });
      const url = pressVector('data:image/svg+xml,' + encodeURIComponent(xml)).data;
      draft.artEditedAssetId = draft.artCleanAssetId = registerArtAsset(url);
      pressResetVector(draft);
      err.textContent = t('Trace ready. Check fine details and transparency.', 'トレース完了。細部と透明部分を確認してください。');
    } catch (e) {
      err.textContent = 'Trace failed. ' + e.message;
    } finally {
      tracing = false;
      if (current()) draw();
    }
  };
  labEl('discardArt').onclick = async () => {
    if (pendingArt.has(s) && !(await studioConfirm(t('Discard artwork changes?', '原画の変更を破棄しますか？')))) return;
    pendingArt.delete(s);
    labEl('pressLab').close();
  };
  labEl('labUse').onclick = () => {
    if (s.artLocked || processing || tracing) return;
    if (!current()) {
      message.textContent = t('Artwork changed on the desk. Reopen Artwork to refresh.', '原画が変更されました。再度開いてください。');
      return;
    }
    const changes = pendingArt.get(s)?.changes;
    Object.assign(s, changes);
    if (changes?.artEditedAssetId && s.artLibraryId && !isPressSvg(getStickerArtUrl(s))) {
      const slot = headLibrary.find(h => h.id === s.artLibraryId);
      if (slot) Object.assign(slot, {editedAssetId:s.artEditedAssetId,cleanAssetId:s.artCleanAssetId,bgMode:s.artBgMode});
    }
    ui.autoAvoidOverlap = avoid.checked;
    pendingArt.delete(s);
    labSave('Artwork applied');
  };
  draw();
}

// Registration proof uses the same trim resolution and choke as individual exports.
function renderPrintCheckPanel(area) {
  const idx = ui.activeIdx,
    mm = getStickerMm(),
    res = +labEl('selStickerRes').value || 2048;
  const pic = makeLabBlock(
    area,
    pickEnJa('White ink & registration','白版と見当合わせ'),
    `<p>${mm} mm square · ${res} px · ${Math.round((res * 25.4) / mm)} ppi at trim</p>
 <p>${ui.exportTransparent ? 'Transparent stock areas' : 'Background included where the selected surface provides one'} · ${ui.stickerBleed ? '2 mm bleed enabled' : 'Bleed off'} · ${ui.chokeMm} mm choke</p>
 <p>${ui.exportArt ? '' : 'Artwork export is switched off. '}${stickers[idx].backdrop === 'holo' && ui.exportTransparent ? 'Foil is supplied by the stock and will be omitted from the colour file.' : ''}</p>
 <label>Inspection view ${makeLabSelect('view22', ['Colour', 'White mask', 'White overlay'])}</label>
 <p>Pink shows spot white in overlay view. Check fine teeth, lettering and edges at full size.</p>
 <div class="labTools">
   <button id="proof22" disabled>Registration PDF · A4</button>
   <button type="button" id="btnCalibSheet81" class="primary">${escXml(pickEnJa('Calibration & Choke Ladder PDF · A4', '実寸・白版チョーク校正PDF（A4）'))}</button>
   <button type="button" id="btnOpenScreenCal81">${escXml(pickEnJa('1:1 Screen Calibrate…', '画面1:1実寸補正…'))}</button>
   <button type="button" id="btnPrintCheckEdu41">${escXml(pickEnJa('Interactive Print Guide →', '印刷の仕組みガイド →'))}</button>
 </div>
 <p>${escXml(pickEnJa('Print at 100% scale (no fit-to-page). Measure both 100 mm calibration bars with a ruler to record your printer’s exact X/Y scale compensation.', '100%実寸で印刷し、縦横100mmバーを定規で測定すると、プリンタの伸縮誤差と補正係数を計算・保存できます。'))}</p>
 <div class="cal81-measure-grid">
   <label>${escXml(pickEnJa('Measured width X (mm)', '実測幅 X（mm）'))} <input type="number" step=".1" min="1" id="measure22" value="${typeof getPrintCalibrationPrefs81 === 'function' ? getPrintCalibrationPrefs81().measuredX : 100}"></label>
   <label>${escXml(pickEnJa('Measured height Y (mm)', '実測高 Y（mm）'))} <input type="number" step=".1" min="1" id="measureY81" value="${typeof getPrintCalibrationPrefs81 === 'function' ? getPrintCalibrationPrefs81().measuredY : 100}"></label>
 </div>
 <div class="cal81-delta-row"><output id="delta22"></output><button type="button" id="btnResetPrintCal81">${escXml(pickEnJa('Reset 100%', '100%に戻す'))}</button></div>`
  );
  const button = labEl('proof22'),
    msg = labEl('message20'),
    view = labEl('view22');
  const updateCalDelta81 = () => {
    const mx = +labEl('measure22').value;
    const my = +labEl('measureY81').value;
    const parts = [];
    if (mx > 0) {
      const compX = (10000 / mx).toFixed(2);
      parts.push(`X ${(mx - 100).toFixed(2)}% (set ${compX}% · seal ${((mx * mm) / 100).toFixed(2)} mm)`);
    }
    if (my > 0) {
      const compY = (10000 / my).toFixed(2);
      parts.push(`Y ${(my - 100).toFixed(2)}% (set ${compY}%)`);
    }
    labEl('delta22').textContent = parts.join('  ·  ');
    if (mx > 10 && my > 10 && typeof savePrintCalibrationPrefs81 === 'function') {
      savePrintCalibrationPrefs81({ measuredX: mx, measuredY: my, scaleX: 100 / mx, scaleY: 100 / my });
    }
  };
  labEl('measure22').oninput = updateCalDelta81;
  labEl('measureY81').oninput = updateCalDelta81;
  labEl('btnResetPrintCal81').onclick = () => {
    labEl('measure22').value = '100';
    labEl('measureY81').value = '100';
    updateCalDelta81();
    toast(pickEnJa('Reset physical print calibration to 100%', '物理印刷補正を100%にリセットしました'));
  };
  if (labEl('btnPrintCheckEdu41')) {
    labEl('btnPrintCheckEdu41').onclick = () =>
      window.openPrintEducationStudio41?.('white-underbase', labEl('btnPrintCheckEdu41'));
  }
  labEl('btnOpenScreenCal81').onclick = () => {
    labEl('pressLab')?.close();
    window.openCalibrateModal();
  };
  labEl('btnCalibSheet81').onclick = async () => {
    const b = labEl('btnCalibSheet81');
    b.disabled = true;
    try {
      await exportPhysicalCalibrationSheetPdf81(stickers[idx]);
      toast(pickEnJa('Exported A4 Physical Calibration & Choke Ladder PDF', 'A4実寸・白版チョーク校正PDFを書き出しました'));
      if (typeof playHankoStamp77 === 'function') playHankoStamp77('寸', pickEnJa('Calib PDF', '校正PDF'));
    } catch (err) {
      showLabError(err);
    } finally {
      b.disabled = false;
    }
  };
  updateCalDelta81();
  msg.textContent = 'Rendering separations…';
  (async () => {
    const colour = await makeStickerPng(idx, res, false);
    if (!button.isConnected) return;
    const mask = await makeWhiteUnderbaseCanvas(idx, res, ui.chokeMm, null, false);
    const ink = await createImageBitmap(colour),
      canvas = createCanvas(ink.width, ink.height),
      ctx = canvas.getContext('2d');
    const pixels = mask.getContext('2d').getImageData(0, 0, mask.width, mask.height).data;
    let count = 0;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) count++;
    msg.textContent = count
      ? 'Spot white covers ' + ((count * 100) / (pixels.length / 4)).toFixed(1) + '% of the trim square.'
      : 'White mask is empty. Check layer settings.';
    pic.replaceChildren(canvas);
    canvas.style.width = '100%';
    view.onchange = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (view.selectedIndex !== 1) ctx.drawImage(ink, 0, 0);
      if (view.selectedIndex === 1) ctx.drawImage(mask, 0, 0);
      if (view.selectedIndex === 2) {
        const tint = createCanvas(mask.width, mask.height),
          g = tint.getContext('2d');
        g.drawImage(mask, 0, 0);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = '#ff008899';
        g.fillRect(0, 0, tint.width, tint.height);
        ctx.drawImage(tint, 0, 0);
      }
    };
    view.onchange();
    button.disabled = false;
    button.onclick = async () => {
      button.disabled = true;
      try {
        await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
        const pdf = await PDFLib.PDFDocument.create(),
          u = 72 / 25.4;
        for (const white of [false, true]) {
          const page = pdf.addPage([210 * u, 297 * u]);
          const img = await pdf.embedPng(white ? mask.toDataURL() : await colour.arrayBuffer());
          page.drawImage(img, {
            x: (105 - mm / 2) * u,
            y: (149 - mm / 2) * u,
            width: mm * u,
            height: mm * u,
          });
          const line = (x, y, a, b) =>
            page.drawLine({ start: { x: x * u, y: y * u }, end: { x: a * u, y: b * u }, thickness: 0.45 });
          for (const x of [55, 155])
            for (const y of [99, 199]) {
              line(x - 3, y, x + 3, y);
              line(x, y - 3, x, y + 3);
            }
          line(55, 60, 155, 60);
          line(30, 99, 30, 199);
          for (let i = 0; i <= 10; i++) {
            line(55 + i * 10, 58, 55 + i * 10, 62);
            line(28, 99 + i * 10, 32, 99 + i * 10);
          }
          page.drawText(
            'HAKU PRESS   /   ' +
              (white ? '02   SPOT WHITE IN BLACK' : '01   COLOUR') +
              '   /   ' +
              mm +
              ' mm',
            { x: 55 * u, y: 238 * u, size: 13 }
          );
          page.drawText('100 mm on each axis    /    Print at 100%    /    Trim proof only', {
            x: 55 * u,
            y: 50 * u,
            size: 10,
          });
        }
        downloadBlob(
          new Blob([await pdf.save()], { type: 'application/pdf' }),
          'Registration_' + mm + 'mm.pdf'
        );
      } catch (e) {
        showLabError(e);
      } finally {
        button.disabled = false;
      }
    };
  })().catch(showLabError);
}

function extractPlateSurface(st) {
  const base = {
    backdrop: isClearSurface(st) ? 'transparent' : st.backdrop,
    starburstMode: st.starburstMode || 'none',
    starburstCol: st.starburstCol || '#ffffff',
    starburstOp: st.starburstOp ?? 22,
    centerFillMode: st.centerFillMode || 'none',
    centerFillCol: st.centerFillCol || '#111114',
    centerFillOp: st.centerFillOp ?? 35,
    foilTint30: null,
  };
  if (st.centerFillMode === 'pattern') {
    Object.assign(base, {
      centerFillPattern: st.centerFillPattern || 'rays',
      centerFillScale: st.centerFillScale ?? 100,
      centerFillInvert: !!st.centerFillInvert,
      centerFillFoilMode: st.centerFillFoilMode || 'block',
    });
  }
  if (st.backdrop === 'holo') {
    Object.assign(base, {
      foilLift38: st.foilLift38 ?? null,
      holoStyle: st.holoStyle || 'prism',
      holoTexture: st.holoTexture || 'diamond',
      foilTint30: st.foilTint30 || st.col1,
    });
    if (st.holoStyle === 'custom21')
      Object.assign(base, { foilAsset21: st.foilAsset21, tile21: st.tile21 || 250 });
  }
  return base;
}
function renderSurfacesPanel(area, s) {
  const index = ui.activeIdx,
    mm = getStickerMm();
  const label = (st) =>
    isClearSurface(st)
      ? 'Clear'
      : st.backdrop === 'holo'
        ? 'Foil · ' +
          (labOptions('sHoloStyle').find((o) => o.value === (st.holoStyle || 'prism'))?.name || st.holoStyle)
        : st.backdrop;
  const ja = studioLang === 'ja';
  const stock = extractPlateSurface;
  const matches = stickers.filter((t) => JSON.stringify(stock(t)) === JSON.stringify(stock(s))).length;
  const prefix = 'surface' + ++pressSequence + '-';
  area.innerHTML = `<h3>${escXml(s.titleText)} · ${mm} mm · ${escXml(label(s))}</h3>
 <div class="surfaceCompare">
 <figure><figcaption>Sticker</figcaption>${renderStickerSVG(s, prefix + 'desk-', { includeBackdrop: true, includeArt: true, showChecker: true })}</figure>
 <figure><figcaption>Card sleeve</figcaption>${renderCardFrontSVG(prefix + 'card-', { showSleeve: true, includeBleed: false, deskPreview: true })}</figure>
 <figure><figcaption>PNG at trim</figcaption><canvas class="stage-checker" id="out23" width="640" height="640"></canvas></figure>
 </div>
 <p id="note23" role="status"></p>
 <div class="labTools"><label><input id="transparent23" type="checkbox"> Omit background in print exports</label>
 <label><input id="lock23" type="checkbox"> Keep this surface during Shuffle and Variations</label></div>
 <label ${s.backdrop !== 'holo' ? 'hidden' : ''}><input id="tint30" type="checkbox" ${s.foilTint30 ? 'checked' : ''}> ${ja ? '箔の色をインクの色から独立させる' : 'Keep foil tint independent of ink colours'}</label>
 <p>Checks indicate transparency. Sleeve lighting and moving reflections are preview effects. ${ui.exportArt ? '' : 'Artwork export is off.'}</p>
 ${getCardPocketMetrics().warning ? '<p class="surface-warn">' + getCardPocketMetrics().message + '</p>' : ''}
 <p>${ja ? `全${stickers.length}枚中${matches}枚の背景設定が一致しています。背景、集中線、内側の塗り、箔の色と質感をまとめてコピーします。文字や枠のインク色は変わりません。` : `${matches} of ${stickers.length} plates match. Copying includes the centre fill, burst, foil tint and texture. Title and frame ink colours stay separate.`}</p>
 <div class="labTools"><button class="primary" id="save23">Save settings</button><button id="series23">Copy surface and lock setting to series</button></div>`;
  const canvas = labEl('out23'),
    box = labEl('transparent23'),
    lock = labEl('lock23'),
    note = labEl('note23');
  lock.onchange = () => {
    if (lock.checked) labEl('tint30').checked = true;
  };
  labEl('tint30').onchange = (e) => {
    if (!e.target.checked) lock.checked = false;
  };
  lock.checked = !!s.lockStock23;
  box.checked = ui.exportTransparent;
  let seq = 0;
  async function refresh() {
    const token = ++seq,
      clear = box.checked;
    note.textContent = ja ? 'PNGを生成中…' : 'Rendering PNG…';
    try {
      const img = await createImageBitmap(await makeStickerPng(index, 640, false, clear));
      if (canvas.isConnected && token === seq) {
        const g = canvas.getContext('2d');
        g.clearRect(0, 0, 640, 640);
        g.drawImage(img, 0, 0);
        const pixels = g.getImageData(0, 0, 640, 640).data;
        let n = 0;
        for (let i = 3; i < pixels.length; i += 4) if (pixels[i] === 0) n++;
        note.textContent = ja
          ? `完全に透明な部分は${((100 * n) / 409600).toFixed(1)}%です。${clear && !isClearSurface(s) ? 'プレビューの背景はPNGに含まれません。' : ''}`
          : ((100 * n) / 409600).toFixed(1) +
            '% fully transparent pixels at preview resolution. ' +
            (clear && !isClearSurface(s) ? 'Your preview stock is excluded from the PNG.' : '');
      }
      img.close();
    } catch (e) {
      if (token === seq) note.textContent = e.message;
    }
  }
  box.onchange = refresh;
  refresh();
  function save(all) {
    ui.exportTransparent = box.checked;
    const patch = stock(s);
    if (all) for (const t of stickers) Object.assign(t, patch, { lockStock23: lock.checked });
    else {
      s.lockStock23 = lock.checked;
      s.foilTint30 = lock.checked || labEl('tint30').checked ? patch.foilTint30 : null;
    }
    labSave(
      ja
        ? all
          ? 'シリーズの背景を統一しました'
          : '背景設定を保存しました'
        : all
          ? 'Series surfaces matched'
          : 'Surface settings saved'
    );
  }
  labEl('save23').onclick = () => save(false);
  labEl('series23').onclick = () => save(true);

  // Sashiko Pattern category (刺し子工房) right inside Surfaces pattern tools
  if (typeof SASHIKO_MOTIFS37 !== 'undefined' && typeof renderSashikoStudioPanel37 === 'function') {
    const sashCard = document.createElement('div');
    sashCard.id = 'surfaceSashikoCategory37';
    sashCard.className = 'surface-sashiko-strip37';
    sashCard.innerHTML =
      '<div class="sash37-strip-head">' +
        '<div><strong>' + escXml(pickEnJa('Sashiko Patterns · 刺し子', '刺し子模様カテゴリー')) + '</strong>' +
        '<small>' + escXml(pickEnJa('8 procedural stitched motifs for seal backgrounds, borders & backing cards', 'シール背景・枠・台紙に使える8種の刺し子幾何学模様')) + '</small></div>' +
        '<button type="button" id="btnOpenSashikoFromSurfaces37" class="primary">' + escXml(pickEnJa('Open Sashiko Studio', '刺し子工房を開く')) + '</button>' +
      '</div>' +
      '<div class="sash37-mini-row">' +
        SASHIKO_MOTIFS37.map((m) =>
          '<button type="button" class="sash37-mini-btn" data-sashiko-motif="' + m.id + '">' +
            '<span class="sash37-mini-sw">' + buildSashikoSwatchSvg37({ ...SASHIKO_DEFAULTS37, enabled: true, motif: m.id, scale: 95 }, 'sashm-' + m.id + '-') + '</span>' +
            '<span>' + escXml(ja ? m.jp : m.en) + '</span>' +
          '</button>'
        ).join('') +
      '</div>';
    area.append(sashCard);
    sashCard.querySelector('#btnOpenSashikoFromSurfaces37').onclick = () => {
      enterLabDetail(area, back => renderSashikoStudioPanel37(area, s, back), () => open('Surfaces', true));
    };
    sashCard.querySelectorAll('[data-sashiko-motif]').forEach((btn) => {
      btn.onclick = () => {
        enterLabDetail(area, back => renderSashikoStudioPanel37(area, s, back, btn.dataset.sashikoMotif), () => open('Surfaces', true));
      };
    });
  }

  // Reusable Pattern Sample Book (地模様・和柄見本帳) mounted cleanly inside Surfaces
  if (typeof mountMaterialSampleBook4235 === 'function') {
    const det = document.createElement('details');
    det.id = 'surfacePatternBook4235';
    det.className = 'surface-pattern-book4235';
    const sum = document.createElement('summary');
    sum.textContent = pickEnJa('Pattern Sample Book · 地模様見本帳 (34)', '地模様・和柄見本帳を開く (34)');
    const wrap = document.createElement('div');
    wrap.className = 'sb-embedded-wrap4235';
    const pTools = document.createElement('div');
    pTools.className = 'labTools';
    const pActs = document.createElement('div');
    pActs.className = 'labActions';
    const pChoice = document.createElement('span');
    pChoice.className = 'sb-pat-choice4235';
    pChoice.textContent = pickEnJa('Choose a pattern specimen', '模様見本を選択');
    const pCancel = makeLabButton(pickEnJa('Reset preview', '試着リセット'), () => {
      patSelected = null;
      pApply.disabled = true;
      pChoice.textContent = pickEnJa('Choose a pattern specimen', '模様見本を選択');
      if (patHandle) patHandle.reset();
    });
    const pApply = makeLabButton(pickEnJa('Apply pattern', '模様を適用'), () => {
      if (!patSelected) return;
      Object.assign(s, patSelected.item.style);
      if (patSelected.item.card) Object.assign(card, patSelected.item.card);
      if (typeof recordPresetRecent73 === 'function') recordPresetRecent73('sCenterFillPattern', patSelected.key);
      labSave(patSelected.primaryName + (ja ? ' を適用しました' : ' applied'));
    });
    pApply.id = 'btnApplyPatternBook4235';
    pApply.className = 'primary';
    pApply.disabled = true;
    const pEncBtn = makeLabButton(pickEnJa('Pattern Encyclopaedia · 和柄図鑑', '和柄・文様図鑑'), () => {
      area.replaceChildren();
      renderPatternEncyclopaediaPanel40(area, s, () => open('Surfaces', true));
    });
    pEncBtn.id = 'btnOpenPatternEncyclopaediaFromSurfaces40';
    pActs.append(pChoice, pCancel, pEncBtn, pApply);
    const pGrid = document.createElement('div');
    pGrid.className = 'sample-book-grid4235 sb-pattern-grid4235';
    wrap.append(pTools, pActs, pGrid);
    det.append(sum, wrap);
    area.append(det);

    let patSelected = null;
    let patHandle = null;
    det.addEventListener('toggle', () => {
      if (!det.open || patHandle) return;
      patHandle = mountMaterialSampleBook4235({
        bookKind: 'pattern',
        browserKey: 'sCenterFillPattern',
        bookTitle: pickEnJa('Pattern Sample Book · 地模様見本帳', '地模様見本帳'),
        area,
        tools: pTools,
        grid: pGrid,
        items: [],
        sticker: s,
        onSelectRecord: (rec) => {
          patSelected = rec;
          pChoice.textContent = rec.catCode + ' · ' + rec.primaryName;
          pApply.disabled = false;
        },
        onApplyRecord: (rec) => {
          patSelected = rec;
          pApply.click();
        },
        onResetSelection: () => {
          patSelected = null;
          pChoice.textContent = pickEnJa('Choose a pattern specimen', '模様見本を選択');
          pApply.disabled = true;
        },
      });
    });
  }
}

// Compare sizes without changing the project until the user applies a choice.
function renderCardFitPanel(area) {
  const ja = studioLang === 'ja';
  const sizes = [48, 52, 60],
    index = ui.activeIdx;
  let selected = getStickerMm();
  area.innerHTML = `<h3>${ja ? '台紙合わせ' : 'Card fit'} · ${escXml(stickers[index].titleText)}</h3>
 <div class="labTools">
 <label><input type="checkbox" id="adapt24"> Fit pocket to seal</label>
 <label><input type="checkbox" id="sleeve24" checked> Show seal</label>
 <label id="clearView24"><input type="checkbox" id="through24"> Show card through clear areas</label>
 <label><input type="checkbox" id="guides24"> Print guides</label>
 </div>
 <div id="cardFitSizes"></div>
 <p id="status24" role="status"></p>
 <div class="labTools"><button id="use24" class="primary"></button>
 <button id="pdf24">A4 fitting sheet · all sizes</button></div>
 <p>${ja ? 'サイズと枠の設定はシリーズ全体に適用されます。台紙は63 × 88 mmのままです。自動調整では印刷枠の内側に各辺1 mmの余白を設けます。実際の袋の大きさは変わりません。' : 'The size and pocket setting apply to the whole project. Cards stay 63 × 88 mm. Fit adjusts the printed frame and leaves 1 mm around the seal. It does not change the physical sleeve.'}</p>
 <p>${ja ? 'A4横・倍率100%で印刷し、100 mmの目盛りを確認してください。見本を切り分けて対応する台紙に重ねます。見本は素材を模擬したもので、塗り足しは含みません。' : 'Print the sheet at 100% on landscape A4. Measure the 100 mm bar, cut out the separate samples and place each seal over its matching card. The samples show the simulated stock and omit bleed.'}</p>`;
  const fit = labEl('adapt24'),
    sleeve = labEl('sleeve24'),
    guides = labEl('guides24'),
    grid = labEl('cardFitSizes');
  const apply = labEl('use24'),
    pdf = labEl('pdf24'),
    status = labEl('status24');
  const through = labEl('through24');
  through.checked = !!card.showThroughClear;
  labEl('clearView24').hidden = !isClearSurface(stickers[index]);
  fit.checked = !!card.fitPocket24;
  function choose(mm) {
    selected = mm;
    Array.from(grid.children).forEach((b, i) => b.setAttribute('aria-pressed', String(sizes[i] === mm)));
    const pocket = getCardPocketMetrics(mm, fit.checked);
    apply.textContent = ja
      ? `シール ${mm} mm・枠 ${pocket.width} mm を適用`
      : 'Apply ' + mm + ' mm seal · ' + pocket.width + ' mm pocket';
    status.textContent = pocket.message;
    status.classList.toggle('surface-warn', pocket.warning);
  }
  function draw() {
    through.disabled = !sleeve.checked;
    grid.replaceChildren();
    for (const mm of sizes) {
      const pocket = getCardPocketMetrics(mm, fit.checked);
      const tile = makeLabButton('', () => choose(mm));
      tile.innerHTML =
        '<strong>' +
        mm +
        (ja ? ' mm シール' : ' mm seal') +
        '</strong>' +
        renderCardFrontSVG('compare' + mm + '-', {
          includeBleed: false,
          deskPreview: true,
          showThrough24: through.checked,
          showSleeve: sleeve.checked,
          sealSize24: mm,
          fitPocket24: fit.checked,
          includeGuides: guides.checked,
        }) +
        '<span>' +
        pocket.width +
        (ja ? ' mm 枠' : ' mm pocket') +
        (pocket.warning ? (ja ? '・要確認' : ' · Check fit') : '') +
        '</span>';
      grid.append(tile);
    }
    choose(selected);
  }
  fit.onchange = through.onchange = sleeve.onchange = guides.onchange = draw;
  apply.onclick = () => {
    ui.stickerMm = selected;
    card.fitPocket24 = fit.checked;
    card.showThroughClear = through.checked;
    labSave(ja ? '台紙の設定を保存しました' : 'Card fit saved for the series');
  };
  pdf.onclick = async () => {
    const fitted = fit.checked;
    pdf.disabled = apply.disabled = fit.disabled = true;
    pdf.textContent = 'Rendering samples…';
    try {
      await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
      const doc = await PDFLib.PDFDocument.create(),
        u = 72 / 25.4,
        page = doc.addPage([297 * u, 210 * u]);
      const line = (x, y, a, b) =>
        page.drawLine({ start: { x: x * u, y: y * u }, end: { x: a * u, y: b * u }, thickness: 0.42 });
      const text = (t, x, y, size = 9) => page.drawText(t, { x: x * u, y: y * u, size });
      const sample = await doc.embedPng(await (await makeStickerPng(index, 900, false, false)).arrayBuffer());
      if (!ui.exportArt) throw Error('Enable artwork export to include the head in fitting samples.');
      for (const [i, mm] of sizes.entries()) {
        if (!pdf.isConnected) return;
        const x = 56.5 + 92 * i,
          pocket = getCardPocketMetrics(mm, fitted);
        const svg = await makeCardSvg('front', 'fit' + mm + '-', {
          includeBleed: false,
          showSleeve: false,
          sealSize24: mm,
          fitPocket24: fitted,
          widthAttr: '945px',
          heightAttr: '1320px',
        });
        const front = await doc.embedPng(await (await svgToPngBlob(svg, 945, 1320)).arrayBuffer());
        const draw = (img, w, h, cy) => {
          const left = x - w / 2,
            bottom = cy - h / 2;
          page.drawImage(img, { x: left * u, y: bottom * u, width: w * u, height: h * u });
          for (const dx of [-1, 1])
            for (const dy of [-1, 1]) {
              const a = x + (dx * w) / 2,
                b = cy + (dy * h) / 2;
              line(a + 0.4 * dx, b, a + 2 * dx, b);
              line(a, b + 0.4 * dy, a, b + 2 * dy);
            }
        };
        draw(front, 63, 88, 146);
        draw(sample, mm, mm, 61);
        text(
          mm + ' mm seal   /   ' + pocket.width + ' mm pocket' + (pocket.warning ? '   /   CHECK FIT' : ''),
          x - 31.5,
          195,
          10
        );
      }
      line(17, 16, 117, 16);
      for (let i = 0; i <= 10; i++) line(17 + i * 10, 14, 17 + i * 10, i % 5 ? 17 : 19);
      text('100 mm     /     HAKU PRESS     /     A4 at actual size     /     Trim samples only', 125, 15);
      downloadBlob(
        new Blob([await doc.save()], { type: 'application/pdf' }),
        'Haku_Fit_' + (fitted ? 'adaptive' : 'classic') + '.pdf'
      );
    } catch (e) {
      status.textContent = e.message;
    } finally {
      pdf.disabled = apply.disabled = fit.disabled = false;
      pdf.textContent = 'A4 fitting sheet · all sizes';
    }
  };
  draw();
}

// Small interface illustrations. Kept outside the artwork SVGs and export pipeline.
const TOOL_ICON_PATHS = {
  Undo:'M4 10H14Q21 10 21 18L18 15M4 10l6-6-1 6 1 6z',
  Redo:'M20 10H10Q3 10 3 18L6 15M20 10l-6-6 1 6-1 6z',
  Upload:'M12 16V3M7 8l5-5 5 5M3 15v5h18v-5M6 20v2m12-2v2',
  Panel:'M3 4h18v16H3zM10 4v16M3 9h7M3 15h7',
  Shuffle:'M3 6h3c6 0 6 12 12 12h3M3 18h3q2 0 4-3M14 9q2-3 4-3h3M17 3l4 3-4 3M17 15l4 3-4 3',
  Menu:'M3 5h18M5 12h14M3 19h18',
  Pan:'M7 12V6a1.6 1.6 0 0 1 3.2 0v5-7a1.6 1.6 0 0 1 3.2 0v7-5a1.6 1.6 0 0 1 3.2 0v6-3a1.6 1.6 0 0 1 3.2 0v5l-3 7H9l-6-8q-1-4 4-1Z',
  Fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M12 7l5 5-5 5-5-5z',
  Variations:'M12 20L3 9a13 13 0 0 1 18 0zM12 20V5M12 20L7 6.5M12 20l5-13.5',
  Collections:'M12 2l4 4-4 4-4-4zM6 8l4 4-4 4-4-4zM18 8l4 4-4 4-4-4zM12 14l4 4-4 4-4-4z',
  Favourites:'M12 8C4-1 1 10 8 11 0 14 7 23 11 16 10 25 21 21 16 15 25 17 23 6 16 10 22 3 11-1 12 8ZM12 12h.1',
  Recent:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
  Search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M6.5 10a3.5 3.5 0 0 1 3.5-3.5M15 15l6 6M15 18l3-3M18 21l3-3',
  Layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5M9 7h6',
  'Layout check':'M21 10V3H3v18h8M3 9h17M9 9v12m4-5 3 3 6-6',
  Lettering:'M4 20l2-5L18 3l3 3L9 18zM14 7l3 3M3 22q6-2 10-1h8',
  'Series names':'M5 3h14v18H5zM15 3v18M9 7h2M9 11h2M9 15h2',
  'Vintage print':'M4 4h16v16H4zM8 8h2v2H8zM14 8h2v2h-2zM8 14h2v2H8zM14 14h2v2h-2zM11 11h2v2h-2z',
  Surfaces:'M2 8q5-6 10 0t10 0M2 13q5-6 10 0t10 0M2 18q5-6 10 0t10 0',
  'Card fit':'M6 2h12v20H6zM9 12h6v6H9zM9 6h6',
  Borders:'M3 3h18v18H3zM7 11V7h4m2 0h4v4m0 2v4h-4m-2 0H7v-4',
  Crests:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6l6 6-6 6-6-6zM12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5',
  Hanko:'M4 4h16v16H4zM8 8h8m-6 0v8m4-8v8M7 12h10',
  Templates:'M3 4h18v16H3zM10 4v16M3 12h7M14 8h3M14 12h3M14 16h3',
  'Kit themes':'M4 4h8v8H4zM15 4h5v16H9v-5M3 16v4h3',
  Colourways:'M18 3l3 3-9 9-4 1 1-4 9-9zM6 18c-1.5 0-3 1.2-3 3 2.5 0 4.5-1 4.5-3 0-.8-.7-1.5-1.5-1.5zM15 6l3 3',
  Foil:'M12 2l8 10-8 10-8-10zM12 2v20M4 12h16',
  'Compare foils':'M12 2v20M8 5H3v14h5m8 0h5V5h-5M6 10v4m-2-2h4m10-2v4m-2-2h4',
  'Light table':'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
  Rarity:'M12 3a8 8 0 1 0 7 12c-2 1-5 0-5-3s2-4 2-6a4 4 0 0 0-4-3zM11 8a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 1 1 0-2.4',
  Artwork:'M4 4h16M4 20h16M6 4v16h12V4M8 15l3-4 2 2 2-3 3 5M14 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  'Character library':'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16M5 9h1M17 9h1',
  Builder:'M4 10 3 3l6 4q3-1 6 0l6-4-1 7c5 15-21 15-16 0zM7 12l2 1m8-1-2 1m-6 4h6',
  Vectors:'M4 17C4 1 20 1 20 17M2 17h4v4H2zM18 17h4v4h-4zM2 5h8m4 0h8M10 3h4v4h-4z',
  'Backing cards':'M3 6h12v16H3zM7 6V2h13v16h-5M6 10h6M6 17h6',
  'Header cards':'M2 5h20v14H2zM2 12h20M10 8h4',
  'Ofuda & Senjafuda':'M7 2h10v20H7zM10 6h4M12 6v10M10 13h4',
  'Box dielines':'M8 3h8v5h5v8h-5v5H8v-5H3V8h5zM8 8h8v8H8z',
  Cuts:'M10 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M10 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0M9 9l12 10M9 15 21 5',
  'Bag Studio':'M4 4h16v17H4zM4 10h16M10 7h4m-5 8h6',
  'Sticker album':'M4 4h12a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3V4zm3 4h8M7 12h8M7 16h5',
  Mockups:'M3 7h5l2-3h4l2 3h5v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  Releases:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10M8 5l9 4v4',
  'Print run':'M6 9V3h12v6M6 17H2V9h20v8h-4m-12-3h12v7H6zM17 12h1',
  'Print check':'M8 5H4v16h16V5h-4M8 3h8v4H8zM8 14l3 3 5-6',
  'ICC proof':'M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0M13 15a5 5 0 1 1-10 0 5 5 0 1 1 10 0M21 15a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  History:'M4 9a9 9 0 1 1 0 7M3 4l1 6 6-2M12 7v5l4 3',
  QR:'M3 3h18v18H3zM6 6h4v4H6zM14 6h4v4h-4zM6 14h4v4H6zM14 14h4v2h-2v2h2',
  Save:'M12 2v13M7 10l5 5 5-5M3 15v5h18v-5M6 20v2m12-2v2',
  Fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M8 8h8v8H8z'
};
// Share the same engraved motifs in the toolbar, tool lists and Design Lab.
function studioIconMask(key) {
  const path = TOOL_ICON_PATHS[key];
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
}
for (const [id, key] of Object.entries({
  btnLabSearch:'Search', btnLayers:'Layers', toggleLayers98:'Layers', explore:'Variations',
  btnMainUndo:'Undo', btnMainRedo:'Redo', btnHeaderExport:'Save', btnToggleSidebar:'Panel',
  btnShuffleStyle:'Shuffle', btnFocusStage:'Fit', panDesk:'Pan', btnHeaderMenu:'Menu'
})) {
  document.getElementById(id)?.style.setProperty('--chrome-ico', studioIconMask(key));
}
function applyToolIcon(button, key) {
  if (!button || !TOOL_ICON_PATHS[key]) return;
  button.style.setProperty('--tool-icon',studioIconMask(key));
  button.classList.add('has-tool-icon');
}

// Character desk shares the Design Lab shell, editor and upload pipeline.
function renderCharacters84(area, seal, initial, onRoom) {
  const viewport = area.parentElement;
  const t = pickEnJa;
  area.innerHTML = `<div class="folio84">
    <div class="bar84" role="group" aria-label="${t('Character tools','キャラクターツール')}">
      <button data-room84="gallery">${t('Library','キャラクター庫')}</button>
      <button data-room84="zukan">${t('Encyclopaedia','妖怪図鑑')}</button>
      <button data-room84="builder">${pickLocaleLabel(['Builder','作成','建立角色','创建角色','만들기','สร้างตัวละคร'])}</button>
      <button data-room84="upload">${t('Upload artwork','原画を追加')}</button>
      <span></span>
    </div>
    <div id="gallery84">
      <div class="filter84"><input type="search" placeholder="${t('Search name, Japanese, tags, bio or folder…','名前・和名・タグ・設定・フォルダを検索…')}" aria-label="${t('Search characters','キャラクターを検索')}">
      <button type="button" aria-pressed="false">${t('Saved only','保存済みのみ')}</button></div>
      <div id="charLibToolbar86" class="lib-bar86">
        <div class="lib-scope86" role="group" aria-label="${t('Filter character source','種類で絞り込み')}">
          <button type="button" data-cscope86="all" aria-pressed="true">${t('All','すべて')}</button>
          <button type="button" data-cscope86="fav" aria-pressed="false">${t('★ Favourites','★ お気に入り')}</button>
          <button type="button" data-cscope86="generated" aria-pressed="false">${t('Generated','生成キャラ')}</button>
          <button type="button" data-cscope86="uploaded" aria-pressed="false">${t('Uploaded','読込画像')}</button>
        </div>
        <select id="selCharSort86" aria-label="${t('Sort characters','並び替え')}">
          <option value="recent">${t('Recently edited','更新順')}</option>
          <option value="fav">${t('Favourites first','お気に入り優先')}</option>
          <option value="name">${t('Name A–Z','名前順')}</option>
        </select>
        <div class="lib-actions86">
          <button type="button" id="btnCharSaveActive86" title="${t('Save the active seal’s character artwork and name into your Character Library','現在のシールの原画と名前をライブラリに保存')}">${t('+ Save Active','+ 現在を保存')}</button>
          <details><summary>${pickLocaleLabel(['Backup & restore','バックアップと復元','備份與還原','备份与恢复','백업 및 복원','สำรองและกู้คืน'])}</summary>
          <button type="button" id="btnCharBackupExp86" title="${t('Download all saved characters, profiles & folders as a portable .JSON backup','全キャラクター・プロフィールを .JSON でバックアップ')}">${t('Backup .JSON','バックアップ')}</button>
          <button type="button" id="btnCharBackupImp86" title="${t('Restore or merge characters from a .JSON backup file','バックアップ .JSON から復元・統合')}">${t('Restore…','復元…')}</button>
          </details>
          <input type="file" id="inpCharBackup86" accept=".json,application/json" hidden>
        </div>
      </div>
      <div id="charFolderBar86" class="char-folder-bar86"></div>
      <section id="charProfileDrawer86" class="char-profile-drawer86" hidden aria-label="${t('Character profile editor','キャラクタープロフィール編集')}"></section>
      <p role="status"></p><div class="tiles84"></div>
    </div>
    <div id="zukan87" hidden>
      <div class="zukan-head-row40">
        <h3 class="pressHeading64" data-seal="鑑">${t('Monster Encyclopaedia','妖怪・怪獣図鑑')}</h3>
        <button type="button" id="btnSwitchToPatternEncyclopaedia40">${t('Pattern Encyclopaedia · 和柄図鑑 →','和柄・文様図鑑へ →')}</button>
      </div>
      <div class="zukan-bar87">
        <input type="search" id="inpZukanSearch87" placeholder="${t('Search number, name, Japanese, biography or origin…','番号・名前・和名・解説・出身地を検索…')}" aria-label="${t('Search encyclopaedia','図鑑を検索')}">
        <select id="selZukanSource87" aria-label="${t('Filter source','収録元')}">
          <option value="all">${t('All Entries','全収録')}</option>
          <option value="builtin">${t('Archive (13)','公式図録 (13)')}</option>
          <option value="saved">${t('My Saved','保存済みのみ')}</option>
          <option value="profiles">${t('Saved with ecology','生態ありの保存済み')}</option>
          <option value="missing">${t('Saved without ecology','生態なしの保存済み')}</option>
        </select>
        <output id="outZukanCount87" aria-live="polite"></output>
        <button type="button" id="zukanCollection64" hidden disabled></button>
      </div>
      <div id="zukanClassPills87" class="zukan-pills87" role="group" aria-label="${t('Filter by classification','分類フィルター')}"></div>
      <section id="zukanDetail87" class="zukan-detail87" hidden aria-label="${t('Character encyclopaedia entry','図鑑詳細シート')}"></section>
      <div id="zukanGrid87" class="zukan-grid87"></div>
    </div>
    <div id="builder84" hidden></div>
    <div id="upload84" hidden>
      <label class="drop84"><img alt="" hidden><strong>${t('Drop a character here or choose a file','ここに画像をドロップ、またはファイルを選択')}</strong>
      <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"></label>
      <label class="upload-destination86">${pickLocaleLabel(['Destination','保存先','儲存位置','保存位置','저장 위치','ปลายทาง'])}
        <select id="uploadDestination86">
          <option value="both">${pickLocaleLabel(['Seal and library','シールとライブラリ','貼紙與素材庫','贴纸和素材库','스티커 및 보관함','สติกเกอร์และคลัง'])}</option>
          <option value="seal">${pickLocaleLabel(['Seal only','シールのみ','僅貼紙','仅贴纸','스티커만','สติกเกอร์เท่านั้น'])}</option>
          <option value="library">${pickLocaleLabel(['Library only','ライブラリのみ','僅素材庫','仅素材库','보관함만','คลังเท่านั้น'])}</option>
        </select>
      </label>
      <div class="upload-profile86">
        <label>${t('Character name','キャラクター名')} <input type="text" id="uploadName86" maxlength="40" placeholder="${t('e.g. Kubi Oni','例：首鬼')}"></label>
        <label>${t('Japanese name','和名（任意）')} <input type="text" id="uploadJpName86" maxlength="24" placeholder="${t('e.g. 首鬼','例：首鬼')}"></label>
        <label>${t('Folder','フォルダ')} <input type="text" id="uploadFolder86" maxlength="24" placeholder="${t('e.g. Wave 1','例：第1弾')}"></label>
      </div>
      <p role="status">${t('PNG, JPEG, WebP or SVG. Preview before replacing the active artwork.','PNG・JPEG・WebP・SVG。適用前に原画を確認できます。')}</p>
      <button type="button" class="primary" disabled>${t('Apply to seal','シールに適用')}</button>
    </div></div>`;

  const q = (sel) => area.querySelector(sel);
  const patEncJump = q('#btnSwitchToPatternEncyclopaedia40');
  if (patEncJump && typeof renderPatternEncyclopaediaPanel40 === 'function') {
    patEncJump.onclick = () => {
      const labSection = area.closest('#pressLab > section') || area;
      labSection.replaceChildren();
      renderPatternEncyclopaediaPanel40(labSection, s, () => {
        labSection.replaceChildren();
        const host = document.createElement('div');
        host.className = 'characters94';
        host.plate94 = s;
        labSection.append(host);
        host.show94 = renderCharacters84(host, s, 'zukan', onRoomChange);
      });
    };
  }
  const gallery = q('#gallery84'),
    zukan = q('#zukan87'),
    builder = q('#builder84'),
    upload = q('#upload84');
  const filter = q('.filter84 input'),
    savedOnly = q('.filter84 button');
  const folderBar = q('#charFolderBar86'),
    profileDrawer = q('#charProfileDrawer86'),
    sortSel = q('#selCharSort86');
  const buttons = area.querySelectorAll('[data-room84]');
  const presets = characterPresets84();
  const charMem92 = (window._workspaceMemory92 && window._workspaceMemory92.characters) || {};
  let edit, file, previewDataUrl = '', sequence = 0, busy = false;
  let activeScope86 = charMem92.scope || 'all';
  let activeFolder86 = charMem92.folder || '';
  let activeProfileId86 = '';
  if (filter && charMem92.search) filter.value = charMem92.search;
  if (savedOnly && charMem92.savedOnly) savedOnly.setAttribute('aria-pressed', 'true');
  if (sortSel && charMem92.sort) sortSel.value = charMem92.sort;
  const zSearchInit92 = q('#inpZukanSearch87');
  const zSrcInit92 = q('#selZukanSource87');
  if (zSearchInit92 && charMem92.zukanSearch) zSearchInit92.value = charMem92.zukanSearch;
  if (zSrcInit92 && charMem92.zukanSource) zSrcInit92.value = charMem92.zukanSource;
  const syncCharMem92 = () => {
    charMem92.search = filter ? filter.value : '';
    charMem92.savedOnly = savedOnly ? savedOnly.getAttribute('aria-pressed') === 'true' : false;
    charMem92.scope = activeScope86;
    charMem92.folder = activeFolder86;
    charMem92.sort = sortSel ? sortSel.value : 'recent';
    charMem92.zukanSearch = zSearchInit92 ? zSearchInit92.value : '';
    charMem92.zukanSource = zSrcInit92 ? zSrcInit92.value : 'all';
    charMem92.zukanClass = zukanClass87;
    charMem92.scrollTop = viewport.scrollTop;
    window.saveWorkspaceMemory92?.();
  };


  q('.bar84 span').textContent = [seal.badgeNum, seal.titleText].filter(Boolean).join(' · ');

  let zukanClass87 = charMem92.zukanClass || 'all';
  let zukanSelectedId87 = '';
  let readingLanguage61 = null;
  function show(room) {
    if (busy) return;
    gallery.hidden = room !== 'gallery';
    if (zukan) zukan.hidden = room !== 'zukan';
    builder.hidden = room !== 'builder';
    upload.hidden = room !== 'upload';
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.room84 === room));
    if (!builder.hidden && !edit) {
      edit = builder20(builder, seal);
      const use = q('#useMonster20');
      const applyModel = use.onclick;
      use.onclick = () => {
        if (seal !== stickers[ui.activeIdx]) return;
        if (seal.artLocked) return toast(t('Unlock the artwork on the desk first.', '編集画面で原画のロックを解除してください。'));
        applyModel();
      };
    }
    if (room === 'upload' && !file) {
      q('#uploadFolder86').value = activeFolder86 === '__uncat__' ? '' : activeFolder86;
    }
    if (!gallery.hidden) {
      populate();
      loadCharacterLibrary86().then(() => {
        if (gallery.isConnected && !gallery.hidden) populate();
      });
    }
    if (zukan && !zukan.hidden) {
      renderZukan87();
      loadCharacterLibrary86().then(() => {
        if (zukan.isConnected && !zukan.hidden) renderZukan87();
      });
    }
    viewport.scrollTop = 0;
    onRoom(room);
  }
  for (const b of buttons) b.onclick = () => show(b.dataset.room84);

  function renderProfileDrawer86(item) {
    if (!profileDrawer) return;
    if (!item) {
      activeProfileId86 = '';
      profileDrawer.hidden = true;
      profileDrawer.replaceChildren();
      return;
    }
    activeProfileId86 = item.id;
    const thumbSrc = item.kind === 'uploaded' ? item.dataUrl : svgToDataUrl(buildMonsterSvg(item.model));
    const folderList = getCharLibFolders86();
    profileDrawer.hidden = false;
    profileDrawer.innerHTML = `
      <div class="char-prof-head86">
        <strong>${escXml(t('Character Profile', 'キャラクタープロフィール'))} · ${escXml(item.kind === 'uploaded' ? t('Uploaded', '読込画像') : t('Generated', '生成キャラ'))}</strong>
        <button type="button" id="btnCloseCharProf86" aria-label="${escXml(t('Close profile', '閉じる'))}">×</button>
      </div>
      <div class="char-prof-body86">
        <div class="char-prof-thumb86">
          <img src="${escXml(thumbSrc)}" alt="${escXml(item.name)}">
          <label class="char-prof-fav86"><input type="checkbox" id="chkProfFav86"${item.favourite ? ' checked' : ''}> ${escXml(t('★ Favourite', '★ お気に入り'))}</label>
        </div>
        <div class="char-prof-fields86">
          <div class="char-prof-grid2">
            <label>${escXml(t('Name', 'キャラクター名'))} <input type="text" id="inpProfName86" maxlength="40" value="${escXml(item.name)}"></label>
            <label>${escXml(t('Japanese name', '和名'))} <input type="text" id="inpProfJp86" maxlength="24" value="${escXml(item.jpName || '')}"></label>
          </div>
          <div class="char-prof-grid2">
            <label>${escXml(t('Classification', '分類'))}
              <select id="selProfClass86">
                ${CHAR_CLASSIFICATIONS86.map(([en, ja]) => `<option value="${escXml(en)}"${(item.classification || 'Yōkai') === en ? ' selected' : ''}>${escXml(t(en, ja))}</option>`).join('')}
              </select>
            </label>
            <label>${escXml(t('Folder', 'フォルダ'))}
              <input type="text" id="inpProfFolder86" list="charFolderDatalist86" maxlength="24" value="${escXml(item.folder || '')}" placeholder="${escXml(t('e.g. Wave 1', '例：第1弾'))}">
              <datalist id="charFolderDatalist86">${folderList.map((f) => `<option value="${escXml(f)}">`).join('')}</datalist>
            </label>
          </div>
          <label>${escXml(t('Tags (comma-separated)', 'タグ（カンマ区切り）'))} <input type="text" id="inpProfTags86" maxlength="100" value="${escXml((item.tags || []).join(', '))}" placeholder="${escXml(t('e.g. oni, chase, gold', '例：鬼, シークレット, 金'))}"></label>
          <label>${escXml(t('Biography / Ura-Seal Lore', '設定・裏面解説'))} <textarea id="txtProfBio86" rows="2" maxlength="240" placeholder="${escXml(t('Short backstory printed on ura-seal back…', 'シール裏面に載せる解説や設定…'))}">${escXml(item.bio || '')}</textarea></label>
          ${guideDetails48(item)}
          <label class="char-prof-sync86"><input type="checkbox" id="chkProfApplyMeta86" checked> ${escXml(t('Apply names, lore and saved Field Guide settings', '図鑑設定と名前・和名・解説も反映'))}</label>
          <div class="char-prof-actions86">
            <button type="button" id="btnProfSave86">${escXml(t('Save Profile', 'プロフィール保存'))}</button>
            <button type="button" id="btnProfApplySeal86" class="primary">${escXml(t('Apply to Seal', 'シールに適用'))}</button>
            ${item.kind === 'generated' ? `<button type="button" id="btnProfEditBuilder86">${escXml(t('Edit in Builder', 'ビルダーで編集'))}</button>` : ''}
            <button type="button" id="btnProfDup86">${escXml(t('Duplicate', '複製'))}</button>
            <button type="button" id="btnProfDel86" class="btn-danger">${escXml(t('Delete', '削除'))}</button>
          </div>
        </div>
      </div>`;

    const readProfileForm = () => ({
      ...item,
      name: q('#inpProfName86').value.trim() || item.name,
      jpName: q('#inpProfJp86').value.trim(),
      classification: q('#selProfClass86').value,
      folder: q('#inpProfFolder86').value.trim(),
      tags: q('#inpProfTags86').value.split(',').map((x) => x.trim()).filter(Boolean),
      bio: q('#txtProfBio86').value.trim(),
      favourite: Boolean(q('#chkProfFav86').checked),
    });

    q('#btnCloseCharProf86').onclick = () => renderProfileDrawer86(null);
    q('#btnProfSave86').onclick = async () => {
      const savedItem = await upsertCharacterLibraryItem86(readProfileForm());
      if (savedItem) {
        renderProfileDrawer86(savedItem);
        populate();
        toast(t(`Saved profile "${savedItem.name}"`, `「${savedItem.name}」のプロフィールを保存しました`));
        if (typeof playHankoStamp77 === 'function') playHankoStamp77('保', t('Saved', '保存済'));
      }
    };
    q('#btnProfApplySeal86').onclick = async () => {
      const updated = await upsertCharacterLibraryItem86(readProfileForm());
      const ok = await applyCharacterLibraryItemToSeal86(updated || item, stickers[ui.activeIdx], {
        applyProfile: Boolean(q('#chkProfApplyMeta86')?.checked),
      });
      if (ok) {
        toast(t(`Applied "${(updated || item).name}" to seal`, `「${(updated || item).name}」をシールに適用しました`));
        if (typeof playHankoStamp77 === 'function') playHankoStamp77('済', t('Applied', '適用済'));
        labEl('pressLab')?.close();
      }
    };
    const editB = q('#btnProfEditBuilder86');
    if (editB) {
      editB.onclick = () => {
        show('builder');
        edit(item.model, null);
        labEl('ccCustomName56').value = item.name;
        q('[data-room84="builder"]').focus({ preventScroll: true });
      };
    }
    q('#btnProfDup86').onclick = async () => {
      const form = readProfileForm();
      const copy = await upsertCharacterLibraryItem86({
        ...form,
        id: undefined,
        name: `${form.name} (Copy)`,
      });
      if (copy) {
        renderProfileDrawer86(copy);
        populate();
        toast(t(`Duplicated "${copy.name}"`, `「${copy.name}」として複製しました`));
      }
    };
    q('#btnProfDel86').onclick = async () => {
      if (!(await studioConfirm(t(`Delete "${item.name}" from Character Library?`, `「${item.name}」をライブラリから削除しますか？`), t('Delete Character', 'キャラクター削除')))) return;
      await deleteCharacterLibraryItem86(item.id);
      renderProfileDrawer86(null);
      populate();
      toast(t('Deleted character from library', 'キャラクターを削除しました'));
    };
  }

  function renderFolders86(savedList) {
    if (!folderBar) return;
    const customFolders = getCharLibFolders86();
    const counts = new Map();
    for (const f of customFolders) counts.set(f, 0);
    let uncat = 0;
    for (const item of savedList) {
      if (item.folder) counts.set(item.folder, (counts.get(item.folder) || 0) + 1);
      else uncat++;
    }
    const folderNames = [...counts.keys()].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    if (activeFolder86 && activeFolder86 !== '__uncat__' && !folderNames.includes(activeFolder86)) activeFolder86 = '';
    if (activeFolder86 === '__uncat__' && !uncat) activeFolder86 = '';

    folderBar.replaceChildren();
    const lbl = document.createElement('span');
    lbl.className = 'char-folder-lbl86';
    lbl.textContent = t('Folders:', 'フォルダ:');
    folderBar.append(lbl);

    const pills = [
      { key: '', label: `${t('All', 'すべて')} (${savedList.length})` },
      ...folderNames.map((f) => ({ key: f, label: `${f} (${counts.get(f)})` })),
      ...(uncat && folderNames.length ? [{ key: '__uncat__', label: `${t('Uncategorised', '未分類')} (${uncat})` }] : []),
    ];
    for (const item of pills) {
      const fb = document.createElement('button');
      fb.type = 'button';
      fb.className = 'folder-pill';
      fb.dataset.cfolder86 = item.key;
      fb.setAttribute('aria-pressed', String(activeFolder86 === item.key));
      fb.textContent = item.label;
      fb.onclick = () => {
        activeFolder86 = item.key;
        syncCharMem92();
        populate();
      };
      folderBar.append(fb);
    }

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.id = 'btnAddCharFolder86';
    addBtn.className = 'folder-pill folder-pill-add72';
    addBtn.textContent = t('+ New Folder', '+ フォルダ作成');
    addBtn.onclick = async () => {
      const next = await studioPrompt(
        t('New character folder name (e.g. Wave 1, Kaiju, Custom):', '新しいキャラクターフォルダ名:'),
        '',
        t('Create Character Folder', 'フォルダ作成')
      );
      if (next && next.trim()) {
        const added = addCharLibFolder86(next.trim());
        activeFolder86 = added;
        syncCharMem92();
        populate();
        toast(t(`Created folder "${added}"`, `フォルダ「${added}」を作成しました`));
      }
    };
    folderBar.append(addBtn);
  }

  function populate() {
    const tiles = q('.tiles84');
    tiles.replaceChildren();
    const needle = filter.value.trim().toLowerCase();
    const saved = getCharacterLibrarySync86().slice();
    const onlySaved = savedOnly.getAttribute('aria-pressed') === 'true' || activeScope86 !== 'all' || Boolean(activeFolder86);

    const sortMode = sortSel ? sortSel.value : 'recent';
    saved.sort((a, b) => {
      if (sortMode === 'fav') return Number(b.favourite) - Number(a.favourite) || (b.updatedAt - a.updatedAt);
      if (sortMode === 'name') return a.name.localeCompare(b.name, undefined, { numeric: true });
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });

    renderFolders86(saved);

    // Sync scope pill counts
    q('#charLibToolbar86')?.querySelectorAll('[data-cscope86]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.cscope86 === activeScope86));
    });

    const filteredSaved = saved.filter((item) => {
      if (activeScope86 === 'fav' && !item.favourite) return false;
      if (activeScope86 === 'generated' && item.kind !== 'generated') return false;
      if (activeScope86 === 'uploaded' && item.kind !== 'uploaded') return false;
      if (activeFolder86 === '__uncat__' && item.folder) return false;
      if (activeFolder86 && activeFolder86 !== '__uncat__' && item.folder !== activeFolder86) return false;
      const hay = [item.name, item.jpName, item.classification, item.folder, item.bio, ...(item.tags || []), item.kind].join(' ').toLowerCase();
      return !needle || hay.includes(needle);
    });

    function addSavedTile(item) {
      const wrap = document.createElement('div');
      wrap.className = 'tile-wrap86' + (item.favourite ? ' is-fav86' : '') + (activeProfileId86 === item.id ? ' is-editing86' : '');
      wrap.dataset.charId86 = item.id;

      const tile = document.createElement('button');
      tile.type = 'button';
      const img = document.createElement('img');
      img.alt = '';
      img.loading = 'lazy';
      img.src = item.kind === 'uploaded' ? item.dataUrl : svgToDataUrl(buildMonsterSvg(item.model));
      const name = document.createElement('strong');
      name.textContent = item.name;
      const metaParts = [
        item.jpName || (item.kind === 'uploaded' ? t('Uploaded', '読込画像') : t('Saved', '保存済み')),
        item.folder || item.classification,
      ].filter(Boolean);
      const note = document.createElement('span');
      note.textContent = metaParts.join(' · ');
      tile.append(img, name, note);
      tile.onclick = () => {
        if (item.kind === 'generated' && item.model) {
          show('builder');
          edit(item.model, null);
          labEl('ccCustomName56').value = item.name;
          q('[data-room84="builder"]').focus({ preventScroll: true });
        } else {
          renderProfileDrawer86(item);
        }
      };

      const star = document.createElement('span');
      star.className = 'tile-act86 tile-fav86' + (item.favourite ? ' is-fav' : '');
      star.setAttribute('role', 'button');
      star.tabIndex = 0;
      star.setAttribute('aria-pressed', String(item.favourite));
      star.title = item.favourite ? t('Remove favourite', 'お気に入り解除') : t('Add favourite', 'お気に入り登録');
      star.textContent = item.favourite ? '★' : '☆';
      const doStar = async (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const upd = await upsertCharacterLibraryItem86({ ...item, favourite: !item.favourite });
        if (upd && activeProfileId86 === item.id) renderProfileDrawer86(upd);
        populate();
      };
      star.onclick = doStar;
      star.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') doStar(ev); };

      const editBadge = document.createElement('span');
      editBadge.className = 'tile-act86 tile-edit86';
      editBadge.setAttribute('role', 'button');
      editBadge.tabIndex = 0;
      editBadge.title = t('Edit character profile, folder & apply', 'プロフィール・フォルダ編集と適用');
      editBadge.textContent = '✎';
      const doEdit = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        renderProfileDrawer86(item);
      };
      editBadge.onclick = doEdit;
      editBadge.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') doEdit(ev); };

      wrap.append(tile, star, editBadge);
      tiles.append(wrap);
    }

    function addPresetTile(model, title, subtitle, index, aliases = '') {
      if (![title, subtitle, aliases].join(' ').toLowerCase().includes(needle)) return;
      const tile = document.createElement('button');
      tile.type = 'button';
      const img = document.createElement('img');
      img.alt = '';
      img.loading = 'lazy';
      img.src = svgToDataUrl(buildMonsterSvg(model));
      const name = document.createElement('strong'),
        note = document.createElement('span');
      name.textContent = title;
      note.textContent = subtitle;
      tile.append(img, name, note);
      tile.onclick = () => {
        show('builder');
        edit(model, index);
        labEl('ccCustomName56').value = '';
        q('[data-room84="builder"]').focus({ preventScroll: true });
      };
      tiles.append(tile);
    }

    filteredSaved.forEach(addSavedTile);
    if (!onlySaved) {
      presets.forEach(({ model, labels }, i) =>
        addPresetTile(model, pickLocaleLabel(labels), String(i + 1).padStart(2, '0') + ' · ' + t(labels[1], labels[0]), i, labels.join(' '))
      );
    }

    q('#gallery84 p').textContent = tiles.childElementCount
      ? t('Choose a character to edit, or click ✎ on saved characters to edit profiles, folders & apply.', 'キャラクターを選んで編集するか、保存済みカードの✎でプロフィール編集・適用ができます。')
      : onlySaved && !saved.length
        ? t('Save a character in Builder, upload artwork, or click + Save Active above.', '作成画面でプリセット保存、原画アップロード、または上の「+ 現在を保存」から登録できます。')
        : t('No matching characters.', '該当するキャラクターはありません。');
  }

  filter.oninput = () => { syncCharMem92(); populate(); };
  savedOnly.onclick = () => {
    savedOnly.setAttribute('aria-pressed', String(savedOnly.getAttribute('aria-pressed') !== 'true'));
    syncCharMem92();
    populate();
  };
  if (sortSel) sortSel.onchange = () => { syncCharMem92(); populate(); };
  q('#charLibToolbar86')?.querySelectorAll('[data-cscope86]').forEach((b) => {
    b.onclick = () => {
      activeScope86 = b.dataset.cscope86 || 'all';
      syncCharMem92();
      populate();
    };
  });

  // Save Active Seal Character directly into Character Library
  q('#btnCharSaveActive86').onclick = async () => {
    const st = stickers[ui.activeIdx];
    if (!st) return;
    const baseName = (st.titleText || '').trim() || `Seal ${st.badgeNum || ui.activeIdx + 1}`;
    const jpName = (st.jpName29 || st.kanjiText || '').trim();
    const bio = (st.uraLore || '').trim();
    const profile = guideLibrary48(st.monsterProfile43);
    if (profile && staleGuide55(st,st.monsterProfile43)) profile.observed = {};
    const guideBack48 = profile ? guideSealFields48(st) : {};
    const kind = st.builder20 ? 'generated' : 'uploaded';
    const entries = await loadCharacterLibrary86();
    const previous = entries.find(x=>x.kind===kind && x.name.toLowerCase()===baseName.slice(0,40).toLowerCase());
    if (previous && !(await studioConfirm(t('Update the saved artwork and profile for this character?', '保存済みの原画とプロフィールを更新しますか？')))) return;
    const meta = {
      ...previous, monsterProfile43:profile, guideBack48,
      folder: activeFolder86 && activeFolder86 !== '__uncat__' ? activeFolder86 : previous?.folder || ''
    };
    let savedItem = null;
    if (st.builder20) {
      savedItem = await upsertCharacterLibraryItem86({
        ...meta,
        kind: 'generated',
        name: baseName,
        jpName,
        bio,
        model: structuredClone(st.builder20),
      });
    } else {
      const url = typeof getStickerArtUrl === 'function' ? getStickerArtUrl(st) : '';
      if (!url) {
        toast(t('Upload artwork or build a character on the active seal first.', '現在のシールに原画または生成キャラを設定してください。'));
        return;
      }
      savedItem = await upsertCharacterLibraryItem86({
        ...meta,
        kind: 'uploaded',
        name: baseName,
        jpName,
        bio,
        dataUrl: url,
      });
    }
    if (savedItem) {
      renderProfileDrawer86(savedItem);
      populate();
      toast(t(`Saved "${savedItem.name}" to Character Library`, `「${savedItem.name}」をライブラリに保存しました`));
      if (typeof playHankoStamp77 === 'function') playHankoStamp77('保', t('Saved', '保存済'));
    }
  };

  // Backup Export & Import
  q('#btnCharBackupExp86').onclick = async () => {
    const list = await loadCharacterLibrary86();
    const json = buildCharacterLibraryBackupJson86(list);
    downloadBlob(new Blob([json], { type: 'application/json;charset=utf-8' }), 'Haku_Character_Library_Backup.json');
    toast(t(`Exported ${list.length} character(s) backup JSON`, `${list.length}体のバックアップJSONを書き出しました`));
    if (typeof playHankoStamp77 === 'function') playHankoStamp77('保', t('Backup Saved', 'バックアップ済'));
  };
  const backupInp = q('#inpCharBackup86');
  q('#btnCharBackupImp86').onclick = () => backupInp.click();
  backupInp.onchange = async () => {
    const f = backupInp.files && backupInp.files[0];
    backupInp.value = '';
    if (!f) return;
    try {
      const text = await f.text();
      const res = await importCharacterLibraryBackup86(text);
      populate();
      toast(t(`Restored ${res.added} new & ${res.updated} updated character(s)`, `${res.added}件を追加・${res.updated}件を更新しました`));
      if (typeof playHankoStamp77 === 'function') playHankoStamp77('済', t('Restored', '復元完了'));
    } catch (err) {
      toast((err && err.message) || t('Invalid character backup JSON.', '無効なバックアップJSONです。'));
    }
  };

  // All upload destinations share one decoded preview.
  const drop = q('.drop84'),
    input = q('.drop84 input'),
    img = q('.drop84 img');
  const apply = q('#upload84 button'),
    status = q('#upload84 p');
  const destination = q('#uploadDestination86');
  function syncDestination() {
    q('.upload-profile86').hidden = destination.value === 'seal';
    apply.textContent = destination.value === 'library'
      ? pickLocaleLabel(['Save to library','ライブラリに保存','儲存到素材庫','保存到素材库','보관함에 저장','บันทึกในคลัง']) : t('Apply to seal','シールに適用');
  }
  destination.onchange = syncDestination;
  if (seal.artLocked) destination.value = 'library';
  syncDestination();
  async function preview(candidate) {
    if (!candidate || busy) return;
    const id = ++sequence;
    apply.disabled = true;
    file = null;
    previewDataUrl = '';
    img.hidden = true;
    status.textContent = t('Reading artwork…', '読み込み中…');
    try {
      const readyUrl = await readArtworkPreview(candidate);
      if (id !== sequence) return;
      img.src = readyUrl;
      await img.decode();
      if (id !== sequence) return;
      img.hidden = false;
      previewDataUrl = readyUrl;
      const nameInp = q('#uploadName86');
      if (nameInp && !nameInp.value.trim()) {
        nameInp.value = candidate.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 40);
      }
      status.textContent = candidate.name + ' · ' + img.naturalWidth + ' × ' + img.naturalHeight;
      file = candidate;
      apply.disabled = false;
    } catch {
      if (id === sequence)
        status.textContent = t('Choose a valid PNG, JPEG, WebP or outlined SVG.', 'PNG・JPEG・WebP・アウトライン化したSVGを選択してください。');
    }
  }
  input.onchange = () => preview(input.files[0]);
  drop.ondragover = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };
  drop.ondrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    input.value = '';
    preview(e.dataTransfer.files[0]);
  };
  apply.onclick = async () => {
    const libraryOnly = destination.value === 'library';
    if (!file || busy || (!libraryOnly && stickers[ui.activeIdx] !== seal)) return;
    if (!libraryOnly && seal.artLocked) {
      status.textContent = t('Unlock the artwork on the desk first.', '先に作業台で原画のロックを解除してください。');
      return;
    }
    busy = destination.disabled = input.disabled = apply.disabled = true;
    let entry, applied = false;
    try {
      const name = q('#uploadName86').value.trim() || file.name.replace(/\.[^.]+$/, '');
      const jpName = q('#uploadJpName86').value.trim();
      const folder = q('#uploadFolder86').value.trim();
      if (!libraryOnly) {
        applied = await window.importCharacter84(file);
        if (!applied) {
          status.textContent = t('Could not import artwork.', '原画を読み込めませんでした。');
          return;
        }
      }
      if (destination.value !== 'seal') {
        const dataUrl = isPressSvg(previewDataUrl) || typeof capRasterDataUrl !== 'function'
          ? previewDataUrl : (await capRasterDataUrl(previewDataUrl, 1024)).dataUrl;
        entry = await upsertCharacterLibraryItem86({kind:'uploaded',name,jpName,folder,dataUrl});
        if (!entry) throw new Error('Library save failed');
      }
    } catch {
      if (applied) {
        destination.value = 'library';
        syncDestination();
      }
      status.textContent = applied
        ? t('Applied to seal. Try saving to the library again.', 'シールに適用しました。ライブラリへの保存を再試行してください。')
        : t('Could not save artwork.', '原画を保存できませんでした。');
      return;
    } finally {
      busy = destination.disabled = input.disabled = apply.disabled = false;
    }
    if (!upload.isConnected) return;
    if (libraryOnly) {
      file = null;
      previewDataUrl = input.value = '';
      img.hidden = true;
      img.removeAttribute('src');
      apply.disabled = true;
      q('#uploadName86').value = q('#uploadJpName86').value = '';
      status.textContent = t('Choose another file to save.', '次に保存するファイルを選んでください。');
      show('gallery');
      renderProfileDrawer86(entry);
      q('[data-room84="gallery"]').focus();
      toast(t('Saved to creature library','ライブラリに保存しました'));
    } else labEl('pressLab').close();
  };

  // Monster Encyclopaedia (v41.87)
  function renderZukanDetail87(entry, visibleList) {
    const host = q('#zukanDetail87');
    if (!host) return;
    if (!entry) {
      zukanSelectedId87 = '';
      host.hidden = true;
      host.replaceChildren();
      return;
    }
    zukanSelectedId87 = entry.id;
    const idx = visibleList.findIndex((e) => e.id === entry.id);
    const thumbSrc = entry.kind === 'uploaded' ? entry.dataUrl : svgToDataUrl(buildMonsterSvg(entry.model));
    const ja = typeof studioLang !== 'undefined' && studioLang === 'ja';
    const bioTxt = ja ? entry.bioJa : entry.bioEn;
    const originTxt = ja ? entry.originJa : entry.originEn;
    const language=readingLanguage61 || (ja?'ja':'en');
    const account=entry.ecology?.[language];
    const traits = ja ? entry.traitsJa : entry.traitsEn;
    const clsPair = CHAR_CLASSIFICATIONS86.find(([en]) => en === entry.classification);
    const clsLabel = clsPair ? t(clsPair[0], clsPair[1]) : entry.classification;

    host.hidden = false;
    host.innerHTML = `
      <div class="zukan-det-head87">
        <div class="zukan-det-num87">
          <span class="plate-num71" lang="ja">${escXml(entry.daiji)}</span>
          <strong>${escXml(entry.numLabel)}</strong>
          <span class="zukan-rank87" lang="ja" title="${escXml(t('Archive rarity rank', '図鑑ランク'))}">${escXml(entry.rank)}</span>
        </div>
        <div class="zukan-det-nav87">
          <button type="button" id="btnZukanPrev87"${idx <= 0 ? ' disabled' : ''}>◀ ${escXml(t('Prev', '前'))}</button>
          <button type="button" id="btnZukanNext87"${idx < 0 || idx >= visibleList.length - 1 ? ' disabled' : ''}>${escXml(t('Next', '次'))} ▶</button>
          <button type="button" id="btnZukanClose87" aria-label="${escXml(t('Close entry', '閉じる'))}">×</button>
        </div>
      </div>
      <div class="zukan-det-body87">
        <div class="zukan-det-portrait87">
          <img src="${escXml(thumbSrc)}" alt="${escXml(entry.name)}">
        </div>
        <div class="zukan-det-info87">
          <div class="zukan-det-title87">
            <h4>${escXml(entry.name)}</h4>
            <span lang="ja">${escXml(entry.jpName)}</span>
          </div>
          <div class="zukan-det-meta87">
            <span class="zukan-cls-badge87">${escXml(clsLabel)}</span>
            <span class="zukan-origin87">${escXml(t('Origin', '出身'))}: <span id="zukanOrigin61" lang="${account ? language : ja ? 'ja' : 'en'}">${escXml(account?.label || originTxt)}</span></span>
            ${entry.source === 'saved' ? `<span class="zukan-saved-badge87">${escXml(t('Saved', '保存済'))}</span>` : ''}
          </div>
          ${account ? `<div class="zukan-account60">
            <div class="zukan-det-actions87">
              <label>${escXml(t('Biography','伝記'))}
                <select id="zukanLanguage61" class="folio-field-sm">
                  <option lang="en" value="en">English</option>
                  <option lang="ja" value="ja">日本語</option>
                </select>
              </label>
              <button type="button" id="zukanDownload62">${escXml(t('Download both languages (.txt)','両言語を保存 (.txt)'))}</button>
            </div>
            <strong>${escXml(t('Habitat','生息地'))} · <span id="zukanSite61"></span></strong>
            <p class="zukan-det-bio87" id="zukanBody61"></p>
          </div>` : ''}
          ${!account || entry.savedItem?.bio ? `<p class="zukan-det-bio87">${account ? escXml(t('Seal notes','シール解説'))+' · ' : ''}${escXml(bioTxt)}</p>` : ''}
          ${entry.savedItem ? guideDetails48(entry.savedItem) : ''}
          <div class="zukan-traits87">${traits.map((tr) => `<span>${escXml(tr)}</span>`).join('')}</div>
          <div class="zukan-det-actions87">
            <button type="button" id="btnZukanApply87" class="primary">${escXml(t('Apply to Seal (with Bio)', '解説付きでシールに適用'))}</button>
            ${entry.kind === 'generated' ? `<button type="button" id="btnZukanEdit87">${escXml(t('Open in Builder', 'ビルダーで編集'))}</button>` : ''}
            ${entry.savedItem ? `<button type="button" id="editEcology65">${account ? t('Edit ecology','生態を編集') : t('Add ecology','生態を追加')}</button>` : ''}
            ${entry.savedItem ? `<button type="button" id="btnZukanProfile87">${escXml(t('Edit Profile', 'プロフィール編集'))}</button>` : ''}
          </div>
        </div>
      </div>`;

    if (account) {
      const select=q('#zukanLanguage61');
      const showAccount=code=>{
        const data=entry.ecology[code];
        for (const [id,value] of [['#zukanOrigin61',data.label],['#zukanSite61',data.site],['#zukanBody61',data.body]]) {
          const el=q(id);
          el.lang=code;
          el.textContent=value;
        }
      };
      select.value=language;
      showAccount(language);
      select.onchange=()=>{
        readingLanguage61=select.value;
        showAccount(readingLanguage61);
      };
      q('#zukanDownload62').onclick=()=>{
        const file=new Blob([biographyText62(entry)],{type:'text/plain;charset=utf-8'});
        downloadBlob(file,`Haku_Biography_${entry.numLabel}_EN_JA.txt`);
      };
    }
    q('#btnZukanClose87').onclick = () => {
      renderZukanDetail87(null, visibleList);
      q('#zukanGrid87')?.querySelectorAll('.is-selected87').forEach((el) => el.classList.remove('is-selected87'));
    };
    q('#btnZukanPrev87').onclick = () => {
      if (idx > 0) {
        renderZukanDetail87(visibleList[idx - 1], visibleList);
        syncZukanSelected87();
      }
    };
    q('#btnZukanNext87').onclick = () => {
      if (idx >= 0 && idx < visibleList.length - 1) {
        renderZukanDetail87(visibleList[idx + 1], visibleList);
        syncZukanSelected87();
      }
    };
    q('#btnZukanApply87').onclick = async () => {
      const targetItem = entry.savedItem || {
        kind: 'generated',
        name: entry.enName,
        jpName: entry.jpName,
        bio: bioTxt,
        model: entry.model,
      };
      const ok = await applyCharacterLibraryItemToSeal86(targetItem, stickers[ui.activeIdx], { applyProfile: true });
      if (ok) {
        toast(t(`Applied ${entry.numLabel} ${entry.name} to seal`, `${entry.numLabel}「${entry.name}」をシールに適用しました`));
        if (typeof playHankoStamp77 === 'function') playHankoStamp77('鑑', t('Applied', '適用済'));
        labEl('pressLab')?.close();
      }
    };
    const editBtn = q('#btnZukanEdit87');
    if (editBtn) {
      editBtn.onclick = () => {
        show('builder');
        edit(entry.model, entry.presetIdx);
        labEl('ccCustomName56').value = entry.savedItem ? entry.name : '';
        q('[data-room84="builder"]').focus({ preventScroll: true });
      };
    }
    if (entry.savedItem) q('#editEcology65').onclick=()=>{
      editLibraryEcology65(entry.savedItem,language,code=>{
        readingLanguage61=code;
        renderZukan87();
        toast(t('Ecology saved to Character Library','生態をライブラリに保存しました'));
        (q('#editEcology65') || q('#selZukanSource87')).focus({preventScroll:true});
      });
    };
    const profBtn = q('#btnZukanProfile87');
    if (profBtn && entry.savedItem) {
      profBtn.onclick = () => {
        show('gallery');
        renderProfileDrawer86(entry.savedItem);
      };
    }
  }

  function syncZukanSelected87() {
    q('#zukanGrid87')?.querySelectorAll('.zukan-card87').forEach((cardEl) => {
      cardEl.classList.toggle('is-selected87', cardEl.dataset.zukanId87 === zukanSelectedId87);
    });
  }

  function renderZukan87() {
    const grid = q('#zukanGrid87');
    const pillsHost = q('#zukanClassPills87');
    const out = q('#outZukanCount87');
    if (!grid || !pillsHost) return;
    const allEntries = buildMonsterEncyclopaediaEntries87();
    const term = String(q('#inpZukanSearch87')?.value || '').trim().toLowerCase();
    const srcFilter = q('#selZukanSource87')?.value || 'all';
    const ja = typeof studioLang !== 'undefined' && studioLang === 'ja';

    const matches = allEntries.filter((e) => {
      if (srcFilter === 'builtin' && e.source !== 'builtin') return false;
      if (srcFilter === 'saved' && e.source !== 'saved') return false;
      if (srcFilter === 'profiles' && !e.ecology) return false;
      if (srcFilter === 'missing' && (e.source !== 'saved' || e.ecology)) return false;
      if (!term) return true;
      const hay = [e.numLabel, e.daiji, e.name, e.enName, e.jpName, e.classification, e.originEn, e.originJa, e.bioEn, e.bioJa, e.ecology?.en.site, e.ecology?.ja.site, e.ecology?.en.habit, e.ecology?.ja.habit, e.ecology?.en.body, e.ecology?.ja.body, ...(e.tags || [])].join(' ').toLowerCase();
      return hay.includes(term);
    });

    pillsHost.replaceChildren();
    const classItems = [
      { id: 'all', label: `${t('All', 'すべて')} (${matches.length})` },
      ...CHAR_CLASSIFICATIONS86.map(([en, jp]) => {
        const cnt = matches.filter((e) => e.classification === en).length;
        return { id: en, label: `${t(en, jp)} (${cnt})` };
      }),
    ];
    for (const ci of classItems) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'zukan-pill87';
      b.dataset.zclass87 = ci.id;
      b.setAttribute('aria-pressed', String(zukanClass87 === ci.id));
      b.textContent = ci.label;
      b.onclick = () => {
        zukanClass87 = ci.id;
        renderZukan87();
      };
      pillsHost.append(b);
    }

    const visible = matches.filter(e => zukanClass87 === 'all' || e.classification === zukanClass87);
    const profiles = visible.filter(e => e.ecology);
    const download = q('#zukanCollection64');
    download.hidden = !allEntries.some(e => e.ecology);
    download.disabled = !profiles.length;
    download.textContent = t(`Download biographies (${profiles.length})`, `伝記を保存（${profiles.length}件）`);
    download.title = t('Matching ecology profiles in English and Japanese (.txt)', '表示中の生態付き項目を英語と日本語で保存 (.txt)');
    download.onclick = () => {
      if (!profiles.length) return;
      const text = profiles.map(biographyText62).join('\n\n');
      downloadBlob(new Blob([text], {type:'text/plain;charset=utf-8'}), `Haku_Biographies_${profiles.length}_EN_JA.txt`);
    };
    if (out) out.textContent = `${visible.length} / ${allEntries.length}`;
    grid.replaceChildren();

    if (!visible.length) {
      grid.innerHTML = `<p class="zukan-empty87">${escXml(t('No encyclopaedia entries match this filter.', '条件に一致する図鑑項目がありません。'))}</p>`;
      renderZukanDetail87(null, visible);
      return;
    }

    const frag = document.createDocumentFragment();
    for (const entry of visible) {
      const cardBtn = document.createElement('button');
      cardBtn.type = 'button';
      cardBtn.className = 'zukan-card87' + (entry.id === zukanSelectedId87 ? ' is-selected87' : '');
      cardBtn.dataset.zukanId87 = entry.id;
      cardBtn.dataset.zclass87 = entry.classification;
      const thumbSrc = entry.kind === 'uploaded' ? entry.dataUrl : svgToDataUrl(buildMonsterSvg(entry.model));
      const clsPair = CHAR_CLASSIFICATIONS86.find(([en]) => en === entry.classification);
      const clsLabel = clsPair ? t(clsPair[0], clsPair[1]) : entry.classification;
      const bioTxt = entry.ecology?.[ja?'ja':'en']?.body || (ja ? entry.bioJa : entry.bioEn);
      cardBtn.innerHTML =
        `<div class="zukan-card-top87">` +
          `<span class="zukan-no87">${escXml(entry.numLabel)}</span>` +
          `<span class="zukan-daiji87" lang="ja">${escXml(entry.daiji)}</span>` +
          `<span class="zukan-rank87" lang="ja">${escXml(entry.rank)}</span>` +
        `</div>` +
        `<div class="zukan-portrait87"><img src="${escXml(thumbSrc)}" alt="" loading="lazy"></div>` +
        `<div class="zukan-card-body87">` +
          `<strong>${escXml(entry.name)}</strong>` +
          `<div class="zukan-subrow87"><span lang="ja">${escXml(entry.jpName)}</span><span class="zukan-cls-badge87">${escXml(clsLabel)}</span></div>` +
          `<p class="zukan-bio-excerpt87">${escXml(bioTxt)}</p>` +
        `</div>`;
      cardBtn.onclick = () => {
        renderZukanDetail87(entry, visible);
        syncZukanSelected87();
        q('#zukanDetail87')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      frag.append(cardBtn);
    }
    grid.append(frag);

    if (zukanSelectedId87) {
      const stillThere = visible.find((e) => e.id === zukanSelectedId87);
      renderZukanDetail87(stillThere || null, visible);
    }
  }

  if (q('#inpZukanSearch87')) q('#inpZukanSearch87').oninput = () => { syncCharMem92(); renderZukan87(); };
  if (q('#selZukanSource87')) q('#selZukanSource87').onchange = () => { syncCharMem92(); renderZukan87(); };

  show(initial);
  return room => {
    if (q('[data-room84][aria-pressed=true]')?.dataset.room84 !== room) show(room);
  };
}


function renderSashikoStudioPanel37(area, s, onBack, initialMotif) {
  const t = pickEnJa;
  const baseSeal = normalizeSashikoConfig37(s && s.sashiko37) || { ...SASHIKO_DEFAULTS37 };
  const baseCard = normalizeSashikoConfig37(typeof card !== 'undefined' && card && card.sashiko37);
  const draft = {
    ...baseSeal,
    enabled: true,
    motif: initialMotif && SASHIKO_MOTIF_IDS37.has(initialMotif) ? initialMotif : baseSeal.motif,
  };
  let targetBg = baseSeal.enabled ? baseSeal.bgEnabled : true;
  let targetBorder = baseSeal.enabled ? baseSeal.borderEnabled : false;
  let targetCard = Boolean(baseCard && baseCard.enabled);
  let previewAnim = false;

  area.innerHTML = `
    <div class="sash37-wrap">
      <div class="sash37-head">
        <h3 class="pressHeading64" data-seal="刺">${escXml(t('Sashiko Pattern Studio · 刺し子工房', '刺し子工房'))}</h3>
        <div class="sash37-head-actions">
          ${onBack ? `<button type="button" id="btnSashBack37">← ${escXml(t('Back', '戻る'))}</button>` : ''}
        </div>
      </div>

      <div class="sash37-layout">
        <aside class="sash37-stage-col">
          <div class="sash37-preview-trio" id="sashPreviewStage37">
            <figure><figcaption>${escXml(t('Cloth Swatch', '布見本'))}</figcaption><div id="sashSwatchPrev37" class="sash37-prev-box"></div></figure>
            <figure><figcaption>${escXml(t('Seal Preview', 'シール試刷'))}</figcaption><div id="sashSealPrev37" class="sash37-prev-box"></div></figure>
            <figure><figcaption>${escXml(t('Backing Card', '台紙試刷'))}</figcaption><div id="sashCardPrev37" class="sash37-prev-box sash37-prev-card"></div></figure>
          </div>
          <div class="sash37-targets">
            <strong class="sash37-subhead">${escXml(t('Apply Targets', '適用先'))}</strong>
            <label class="sash37-check"><input type="checkbox" id="sashTargetBg37" ${targetBg ? 'checked' : ''}> ${escXml(t('Sticker background cloth', 'シール背景（布地）'))}</label>
            <label class="sash37-check"><input type="checkbox" id="sashTargetBorder37" ${targetBorder ? 'checked' : ''}> ${escXml(t('Sticker border band', 'シール飾り枠帯'))}</label>
            <label class="sash37-check"><input type="checkbox" id="sashTargetCard37" ${targetCard ? 'checked' : ''}> ${escXml(t('Backing card cloth', '台紙の刺し子地'))}</label>
            <label class="sash37-check"><input type="checkbox" id="sashAnim37"> ${escXml(t('Animate stitch rhythm (preview only)', '運針アニメーション（プレビュー専用）'))}</label>
          </div>
          <div class="sash37-actions">
            <button type="button" id="btnSashApply37" class="primary">${escXml(t('Apply to this design', 'このシールに適用'))}</button>
            <button type="button" id="btnSashApplyAll37">${escXml(t('Apply to all designs', 'シリーズ全版に適用'))}</button>
            <button type="button" id="btnSashClear37">${escXml(t('Clear Sashiko', '刺し子を解除'))}</button>
          </div>
        </aside>

        <section class="sash37-controls-col">
          <div class="sash37-card">
            <strong class="sash37-subhead">${escXml(t('1. Traditional Sashiko Motifs (8)', '壱・伝統刺し子文様 (8種)'))}</strong>
            <div id="sashMotifGrid37" class="sash37-motif-grid"></div>
          </div>

          <div class="sash37-card">
            <strong class="sash37-subhead">${escXml(t('2. Indigo & Ivory + Sofubi Presets', '弐・藍白伝統＆ソフビ配色プリセット'))}</strong>
            <div id="sashPresets37" class="sash37-presets-grid"></div>
          </div>

          <div class="sash37-card">
            <strong class="sash37-subhead">${escXml(t('3. Stitch & Cloth Parameters', '参・針目・糸・布の調整'))}</strong>
            <div class="sash37-sliders">
              <div class="lab-row"><label for="sashLen37">${escXml(t('Stitch length', '針目の長さ'))}</label><input id="sashLen37" type="range" min="3" max="28" step="0.5" value="${draft.stitchLen}"><output id="sashLenVal37">${draft.stitchLen}</output></div>
              <div class="lab-row"><label for="sashGap37">${escXml(t('Stitch spacing', '針目の間隔'))}</label><input id="sashGap37" type="range" min="1.5" max="22" step="0.5" value="${draft.stitchGap}"><output id="sashGapVal37">${draft.stitchGap}</output></div>
              <div class="lab-row"><label for="sashThick37">${escXml(t('Thread thickness', '糸の太さ'))}</label><input id="sashThick37" type="range" min="0.6" max="6.5" step="0.2" value="${draft.thickness}"><output id="sashThickVal37">${draft.thickness}</output></div>
              <div class="lab-row"><label for="sashScale37">${escXml(t('Pattern scale', '模様の大きさ'))}</label><input id="sashScale37" type="range" min="40" max="220" step="5" value="${draft.scale}"><output id="sashScaleVal37">${draft.scale}%</output></div>
              <div class="lab-row"><label for="sashRot37">${escXml(t('Rotation', '角度'))}</label><input id="sashRot37" type="range" min="0" max="180" step="5" value="${draft.rotation}"><output id="sashRotVal37">${draft.rotation}°</output></div>
              <div class="lab-row"><label for="sashOp37">${escXml(t('Opacity', '不透明度'))}</label><input id="sashOp37" type="range" min="20" max="100" step="2" value="${draft.opacity}"><output id="sashOpVal37">${draft.opacity}%</output></div>
              <div class="lab-row" id="sashSeedRow37"><label for="sashSeed37">${escXml(t('Hitomezashi seed', '一目刺しシード'))}</label><input id="sashSeed37" type="number" min="1" max="9999" value="${draft.seed}"><button type="button" id="btnSashRollSeed37">${escXml(t('Next pattern', '別パターン'))}</button></div>
            </div>
            <div class="sash37-colours">
              <label class="sash37-col-field"><span>${escXml(t('Thread colour', '刺し糸の色'))}</span><input id="sashThread37" type="color" value="${draft.threadCol}"><code id="sashThreadHex37">${draft.threadCol}</code></label>
              <label class="sash37-col-field"><span>${escXml(t('Cloth colour', '布地の色'))}</span><input id="sashCloth37" type="color" value="${draft.clothCol === 'transparent' ? '#163554' : draft.clothCol}"><code id="sashClothHex37">${draft.clothCol}</code></label>
              <label class="sash37-check"><input type="checkbox" id="sashClothTransparent37" ${draft.clothCol === 'transparent' ? 'checked' : ''}> ${escXml(t('Transparent cloth (show foil underneath)', '布地を透過（下の箔を見せる）'))}</label>
            </div>
          </div>
        </section>
      </div>
    </div>`;

  const el = (id) => labEl(id);

  const buildCurrentConfig = () =>
    normalizeSashikoConfig37({
      ...draft,
      enabled: Boolean(targetBg || targetBorder || targetCard),
      bgEnabled: targetBg,
      borderEnabled: targetBorder,
    });

  const renderPreviews = () => {
    const cfg = buildCurrentConfig();
    const stageWrap = el('sashPreviewStage37');
    if (stageWrap) stageWrap.classList.toggle('is-sashiko-preview-anim37', previewAnim);

    const swatchHost = el('sashSwatchPrev37');
    if (swatchHost) {
      swatchHost.innerHTML = buildSashikoSwatchSvg37({ ...cfg, enabled: true }, 'sashprev-sw-');
    }
    const sealHost = el('sashSealPrev37');
    if (sealHost) {
      const sealDraft = {
        ...s,
        sashiko37: targetBg || targetBorder ? { ...cfg, enabled: true, bgEnabled: targetBg, borderEnabled: targetBorder } : null,
      };
      sealHost.innerHTML = renderStickerSVG(sealDraft, 'sashprev-s-', {
        includeBackdrop: true,
        includeGuides: false,
        includeArt: true,
      });
    }
    const cardHost = el('sashCardPrev37');
    if (cardHost && typeof renderCardFrontSVG === 'function') {
      const prevCardSash = card.sashiko37;
      try {
        card.sashiko37 = targetCard ? { ...cfg, enabled: true } : null;
        const sealDraft = {
          ...s,
          sashiko37: targetBg || targetBorder ? { ...cfg, enabled: true, bgEnabled: targetBg, borderEnabled: targetBorder } : null,
        };
        cardHost.innerHTML = renderCardFrontSVG('sashprev-c-', {
          plate26: sealDraft,
          includeBleed: false,
          includeGuides: false,
          showSleeve: false,
        });
      } finally {
        card.sashiko37 = prevCardSash;
      }
    }
    const seedRow = el('sashSeedRow37');
    if (seedRow) seedRow.hidden = draft.motif !== 'hitomezashi';
  };

  const syncControlValues = () => {
    el('sashLen37').value = draft.stitchLen;
    el('sashLenVal37').textContent = draft.stitchLen;
    el('sashGap37').value = draft.stitchGap;
    el('sashGapVal37').textContent = draft.stitchGap;
    el('sashThick37').value = draft.thickness;
    el('sashThickVal37').textContent = draft.thickness;
    el('sashScale37').value = draft.scale;
    el('sashScaleVal37').textContent = draft.scale + '%';
    el('sashRot37').value = draft.rotation;
    el('sashRotVal37').textContent = draft.rotation + '°';
    el('sashOp37').value = draft.opacity;
    el('sashOpVal37').textContent = draft.opacity + '%';
    el('sashSeed37').value = draft.seed;
    el('sashThread37').value = draft.threadCol;
    el('sashThreadHex37').textContent = draft.threadCol;
    const isTrans = draft.clothCol === 'transparent';
    el('sashClothTransparent37').checked = isTrans;
    if (!isTrans) el('sashCloth37').value = draft.clothCol;
    el('sashCloth37').disabled = isTrans;
    el('sashClothHex37').textContent = isTrans ? t('Transparent', '透過') : draft.clothCol;
    el('sashTargetBg37').checked = targetBg;
    el('sashTargetBorder37').checked = targetBorder;
    el('sashTargetCard37').checked = targetCard;
    area.querySelectorAll('#sashMotifGrid37 button').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.motif === draft.motif))
    );
  };

  const renderMotifs = () => {
    const grid = el('sashMotifGrid37');
    if (!grid) return;
    grid.replaceChildren();
    for (const m of SASHIKO_MOTIFS37) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sash37-motif-btn';
      btn.dataset.motif = m.id;
      btn.setAttribute('aria-pressed', String(m.id === draft.motif));
      btn.innerHTML =
        `<span class="sash37-motif-sw">${buildSashikoSwatchSvg37({ ...SASHIKO_DEFAULTS37, enabled: true, motif: m.id, clothCol: draft.clothCol, threadCol: draft.threadCol }, 'sashcard-' + m.id + '-')}</span>` +
        `<strong lang="ja">${escXml(t(m.en, m.jp))}</strong>` +
        `<small>${escXml(t(m.jp, m.en))}</small>`;
      btn.onclick = () => {
        draft.motif = m.id;
        syncControlValues();
        renderPreviews();
      };
      grid.append(btn);
    }
  };

  const renderPresets = () => {
    const host = el('sashPresets37');
    if (!host) return;
    host.replaceChildren();
    for (const p of SASHIKO_PRESETS37) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sash37-preset-btn';
      btn.dataset.sashPreset = p.id;
      const chipBg = p.clothCol === 'transparent' ? 'linear-gradient(135deg,#48d0ed,#fff7b5,#ffabb8)' : p.clothCol;
      btn.innerHTML =
        `<span class="sash37-preset-chip" style="background:${chipBg}"><i style="background:${p.threadCol}"></i></span>` +
        `<span class="sash37-preset-txt"><strong>${escXml(t(p.en, p.jp))}</strong><small>${escXml(p.group === 'sofubi' ? t('Sofubi', 'ソフビ') : t('Traditional', '伝統'))} · ${escXml(p.motif)}</small></span>`;
      btn.onclick = () => {
        Object.assign(draft, {
          motif: p.motif,
          clothCol: p.clothCol,
          threadCol: p.threadCol,
          stitchLen: p.stitchLen,
          stitchGap: p.stitchGap,
          thickness: p.thickness,
          scale: p.scale,
          rotation: p.rotation,
          seed: p.seed,
        });
        syncControlValues();
        renderMotifs();
        renderPreviews();
      };
      host.append(btn);
    }
  };

  if (onBack && el('btnSashBack37')) el('btnSashBack37').onclick = onBack;

  el('sashLen37').oninput = (e) => { draft.stitchLen = +e.target.value; el('sashLenVal37').textContent = draft.stitchLen; renderPreviews(); };
  el('sashGap37').oninput = (e) => { draft.stitchGap = +e.target.value; el('sashGapVal37').textContent = draft.stitchGap; renderPreviews(); };
  el('sashThick37').oninput = (e) => { draft.thickness = +e.target.value; el('sashThickVal37').textContent = draft.thickness; renderPreviews(); };
  el('sashScale37').oninput = (e) => { draft.scale = +e.target.value; el('sashScaleVal37').textContent = draft.scale + '%'; renderPreviews(); };
  el('sashRot37').oninput = (e) => { draft.rotation = +e.target.value; el('sashRotVal37').textContent = draft.rotation + '°'; renderPreviews(); };
  el('sashOp37').oninput = (e) => { draft.opacity = +e.target.value; el('sashOpVal37').textContent = draft.opacity + '%'; renderPreviews(); };
  el('sashSeed37').oninput = (e) => { draft.seed = Math.max(1, Math.min(9999, parseInt(e.target.value, 10) || 1)); renderPreviews(); };
  el('btnSashRollSeed37').onclick = () => { draft.seed = ((draft.seed * 7 + 31) % 997) + 1; el('sashSeed37').value = draft.seed; renderPreviews(); };
  el('sashThread37').oninput = (e) => { draft.threadCol = e.target.value.toUpperCase(); el('sashThreadHex37').textContent = draft.threadCol; renderMotifs(); renderPreviews(); };
  el('sashCloth37').oninput = (e) => { draft.clothCol = e.target.value.toUpperCase(); el('sashClothHex37').textContent = draft.clothCol; renderMotifs(); renderPreviews(); };
  el('sashClothTransparent37').onchange = (e) => {
    draft.clothCol = e.target.checked ? 'transparent' : el('sashCloth37').value.toUpperCase();
    syncControlValues();
    renderMotifs();
    renderPreviews();
  };
  el('sashTargetBg37').onchange = (e) => { targetBg = e.target.checked; renderPreviews(); };
  el('sashTargetBorder37').onchange = (e) => { targetBorder = e.target.checked; renderPreviews(); };
  el('sashTargetCard37').onchange = (e) => { targetCard = e.target.checked; renderPreviews(); };
  el('sashAnim37').onchange = (e) => { previewAnim = e.target.checked; renderPreviews(); };

  const applySashiko = (allPlates) => {
    const cfg = buildCurrentConfig();
    const sealVal = targetBg || targetBorder ? { ...cfg, enabled: true, bgEnabled: targetBg, borderEnabled: targetBorder } : null;
    for (const st of allPlates ? stickers : [s]) {
      st.sashiko37 = sealVal ? normalizeSashikoConfig37(sealVal) : null;
    }
    if (typeof card !== 'undefined' && card) {
      card.sashiko37 = targetCard ? normalizeSashikoConfig37({ ...cfg, enabled: true }) : null;
    }
    labSave(
      t(
        `Sashiko (${cfg.motif}) applied to ${allPlates ? 'all designs' : 'this design'}`,
        `刺し子（${cfg.motif}）を${allPlates ? 'シリーズ全版' : 'シール'}に適用しました`
      )
    );
  };

  el('btnSashApply37').onclick = () => applySashiko(false);
  setAllDesignsAction(el('btnSashApplyAll37'));
  el('btnSashApplyAll37').onclick = () => applySashiko(true);
  el('btnSashClear37').onclick = () => {
    s.sashiko37 = null;
    if (typeof card !== 'undefined' && card) card.sashiko37 = null;
    targetBg = false;
    targetBorder = false;
    targetCard = false;
    syncControlValues();
    renderPreviews();
    labSave(t('Cleared Sashiko pattern', '刺し子模様を解除しました'));
  };

  renderMotifs();
  renderPresets();
  syncControlValues();
  renderPreviews();
}


function renderPatternEncyclopaediaPanel40(area, s, onBack, initialKey) {
  const t = pickEnJa;
  const entries = getAllPatternEncyclopaediaEntries40();
  if (!entries.length) return;

  let activeOrigin = 'all'; // 'all' | 'featured' | 'historical-jp' | 'ornament-plate' | 'haku-original'
  let activeKey =
    initialKey && PATTERN_ENCYCLOPAEDIA40[initialKey]
      ? initialKey
      : PATTERN_ENCYCLOPAEDIA40[s && s.borderStyle]
        ? s.borderStyle
        : 'asanoha';
  let previewPalette = null;

  area.innerHTML = `
    <div class="patenc40-wrap">
      <div class="patenc40-head">
        <h3 class="pressHeading64" data-seal="紋">${escXml(t('Japanese Pattern Encyclopaedia · 和柄図鑑', '和柄・文様図鑑'))}</h3>
        <div class="patenc40-head-actions">
          ${onBack ? `<button type="button" id="btnPatEncBack40">← ${escXml(t('Back', '戻る'))}</button>` : ''}
        </div>
      </div>

      <p class="patenc40-provenance-banner">
        ${escXml(t(
          'Offline cultural reference grounded in museum & library records (Tokyo National Museum, Kyoto National Museum, National Diet Library, Met Museum, V&A, Cutler 1880). Historical Japanese motifs are strictly distinguished from 19th-century ornament-plate adaptations and original Haku Press modern kaiju designs. Western/modern comic centre fills (rays, speedlines, halftone, rings, stripes) live in Surfaces and are never presented as traditional wagara.',
          '東京国立博物館・京都国立博物館・国立国会図書館・メトロポリタン美術館・V&A・カトラー図譜等の資料に基づくオフライン図鑑です。伝統和柄、明治期図案集意匠、Haku Pressオリジナルの昭和怪奇文様を明確に区別して収録しています。集中線や網点などの現代コミック効果は「素材」内の機能であり、伝統和柄には含めていません。'
        ))}
      </p>

      <div class="patenc40-bar">
        <input id="inpPatEncSearch40" type="search" placeholder="${escXml(t('Search kanji, romaji, English, symbolism or number…', '漢字・よみ・英語・意味・番号で検索…'))}" aria-label="${escXml(t('Search pattern encyclopaedia', '和柄図鑑を検索'))}">
        <div class="patenc40-filter-pills" id="patEncOriginPills40" role="tablist" aria-label="${escXml(t('Filter by provenance', '由来分類で絞り込み'))}">
          <button type="button" data-porigin="all" aria-pressed="true">${escXml(t('All (30)', '全収録 (30)'))}</button>
          <button type="button" data-porigin="featured" aria-pressed="false">${escXml(t('Essential 7', '代表7文様'))}</button>
          <button type="button" data-porigin="historical-jp" aria-pressed="false">${escXml(t('Historical Japanese (18)', '伝統和柄 (18)'))}</button>
          <button type="button" data-porigin="ornament-plate" aria-pressed="false">${escXml(t('19th-C. Plates (2)', '図案集意匠 (2)'))}</button>
          <button type="button" data-porigin="haku-original" aria-pressed="false">${escXml(t('Haku Original (10)', 'オリジナル (10)'))}</button>
        </div>
        <output id="outPatEncCount40" aria-live="polite"></output>
      </div>

      <div class="patenc40-layout">
        <aside id="patEncDetail40" class="patenc40-detail" aria-label="${escXml(t('Pattern encyclopaedia specimen sheet', '文様図鑑 詳細シート'))}"></aside>
        <section class="patenc40-grid-col">
          <div id="patEncGrid40" class="patenc40-grid"></div>
        </section>
      </div>
    </div>`;

  const el = (id) => labEl(id);
  const norm = (str) =>
    String(str || '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

  const getVisibleEntries = () => {
    const q = norm(el('inpPatEncSearch40')?.value || '');
    return entries.filter((item) => {
      if (activeOrigin === 'featured' && !item.featured) return false;
      if (activeOrigin !== 'all' && activeOrigin !== 'featured' && item.origin !== activeOrigin) return false;
      if (!q) return true;
      const hay = norm(
        `${item.number} ${item.key} ${item.kanji} ${item.kana} ${item.romaji} ${item.enName} ${item.contextEn} ${item.contextJa} ${item.symbolismEn} ${item.symbolismJa} ${item.origin}`
      );
      return hay.includes(q);
    });
  };

  const renderDetail = () => {
    const host = el('patEncDetail40');
    if (!host) return;
    const item = getPatternEncyclopaediaEntry40(activeKey) || entries[0];
    if (!item) return;

    const prov = PATTERN_PROVENANCE_LABELS40[item.origin] || PATTERN_PROVENANCE_LABELS40['historical-jp'];
    const pal = previewPalette || (item.palettes && item.palettes[0]) || null;
    const sampleModel = {
      ...s,
      ...(pal ? { col1: pal.col1, col2: pal.col2, accent: pal.accent, gold: pal.gold } : {}),
      ...(item.cardOnly ? {} : { borderStyle: item.key, cornerStyle: 'match', layoutMode: 'band' }),
    };

    const swatchSvg = buildPatternSwatchSvg4235(item.key, false, sampleModel);
    const sealSvg = labPreview(sampleModel);
    let cardSvg = '';
    if (typeof renderCardFrontSVG === 'function') {
      const snap = { pattern: card.pattern, baseBg: card.baseBg, gold: card.gold, accent: card.accent, patInk: card.patInk, palettePreset: card.palettePreset };
      try {
        card.pattern = item.key;
        if (pal) {
          card.palettePreset = 'sync';
          card.baseBg = pal.cardBg || '#1C1C1C';
          card.gold = pal.gold;
          card.accent = pal.col1;
          card.patInk = pal.gold;
        }
        cardSvg = renderCardFrontSVG('patenc40c-', { plate26: sampleModel, includeBleed: false, includeGuides: false, showSleeve: false });
      } finally {
        Object.assign(card, snap);
      }
    }

    const relatedButtons = (item.related || [])
      .map((rk) => getPatternEncyclopaediaEntry40(rk))
      .filter(Boolean)
      .map(
        (rel) =>
          `<button type="button" class="patenc40-rel-chip" data-rel-key="${escXml(rel.key)}"><span lang="ja">${escXml(rel.kanji)}</span> · ${escXml(rel.romaji)}</button>`
      )
      .join('');

    const palButtons = (item.palettes || [])
      .map(
        (p, idx) =>
          `<button type="button" class="patenc40-pal-btn" data-pal-idx="${idx}" aria-pressed="${String(previewPalette === p)}">` +
            `<span class="patenc40-pal-dots">${[p.col1, p.col2, p.accent, p.gold].map((h) => `<i style="background:${h}"></i>`).join('')}</span>` +
            `<span>${escXml(t(p.en, p.jp))}</span>` +
          `</button>`
      )
      .join('');

    host.dataset.patternKey = item.key;
    host.dataset.patternOrigin = item.origin;
    host.innerHTML = `
      <div class="patenc40-detail-head">
        <div class="patenc40-detail-kicker">
          <span class="patenc40-no">No.${escXml(item.number)}</span>
          <span class="patenc40-prov-badge" data-origin="${escXml(item.origin)}">${escXml(t(prov.en, prov.ja))}</span>
          ${item.cardOnly ? `<span class="patenc40-cardonly-badge">${escXml(t('Card ground', '台紙専用'))}</span>` : ''}
        </div>
        <h4 class="patenc40-detail-title">
          <span class="patenc40-kanji" lang="ja">${escXml(item.kanji)}</span>
          ${item.kana ? `<span class="patenc40-kana" lang="ja">（${escXml(item.kana)}）</span>` : ''}
        </h4>
        <div class="patenc40-detail-romaji"><strong>${escXml(item.romaji)}</strong> · ${escXml(item.enName)}</div>
        <small class="patenc40-era">${escXml(t(item.eraEn, item.eraJa))}</small>
      </div>

      <div class="patenc40-preview-trio">
        <figure><figcaption>${escXml(t('Enlarged Pattern', '拡大見本'))}</figcaption><div class="patenc40-prev-box">${swatchSvg}</div></figure>
        <figure><figcaption>${escXml(t('On Seal', 'シール試刷'))}</figcaption><div class="patenc40-prev-box">${sealSvg}</div></figure>
        <figure><figcaption>${escXml(t('On Card', '台紙試刷'))}</figcaption><div class="patenc40-prev-box patenc40-prev-card">${cardSvg}</div></figure>
      </div>

      <div class="patenc40-copy-block">
        <strong>${escXml(t('Historical & Cultural Context', '歴史・文化的背景'))}</strong>
        <p>${escXml(t(item.contextEn, item.contextJa))}</p>
      </div>

      <div class="patenc40-copy-block">
        <strong>${escXml(t('Documented Symbolism & Notes', '記録された意味・由来'))}</strong>
        <p>${escXml(t(item.symbolismEn, item.symbolismJa))}</p>
      </div>

      ${relatedButtons ? `<div class="patenc40-copy-block"><strong>${escXml(t('Related Patterns', '関連文様'))}</strong><div class="patenc40-rel-row">${relatedButtons}</div></div>` : ''}

      ${palButtons ? `<div class="patenc40-copy-block"><strong>${escXml(t('Suggested Colour Combinations', 'おすすめ伝統配色'))}</strong><div class="patenc40-pal-row">${palButtons}</div></div>` : ''}

      <div class="patenc40-sources-line">
        <small>${escXml(t('References: ', '出典：'))}${escXml((item.sources || []).join(' · '))}</small>
      </div>

      <div class="patenc40-apply-bar">
        ${!item.cardOnly ? `<button type="button" id="btnPatEncApplySeal40" class="primary">${escXml(t('Apply to Seal Border', 'シール枠に適用'))}</button>` : ''}
        <button type="button" id="btnPatEncApplyCard40" class="${item.cardOnly ? 'primary' : ''}">${escXml(t('Apply to Backing Card', '台紙地模様に適用'))}</button>
        <button type="button" id="btnPatEncApplyKit40">${escXml(t('Apply Pattern + Palette', '文様と配色を一括適用'))}</button>
      </div>`;

    host.querySelectorAll('[data-rel-key]').forEach((btn) => {
      btn.onclick = () => {
        activeKey = btn.dataset.relKey;
        previewPalette = null;
        renderDetail();
        renderGrid();
      };
    });
    host.querySelectorAll('[data-pal-idx]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.palIdx);
        const chosen = item.palettes[idx];
        previewPalette = previewPalette === chosen ? null : chosen;
        renderDetail();
      };
    });

    const applySealBtn = host.querySelector('#btnPatEncApplySeal40');
    if (applySealBtn) {
      applySealBtn.onclick = () => {
        Object.assign(s, { borderStyle: item.key, cornerStyle: 'match', layoutMode: 'band' });
        if (typeof recordPresetRecent73 === 'function') recordPresetRecent73('sBorderStyle', item.key);
        labSave(t(`Applied ${item.romaji} to seal border`, `${item.kanji}をシール枠に適用しました`));
      };
    }
    const applyCardBtn = host.querySelector('#btnPatEncApplyCard40');
    if (applyCardBtn) {
      applyCardBtn.onclick = () => {
        card.pattern = item.key;
        if (typeof recordPresetRecent73 === 'function') recordPresetRecent73('cPattern', item.key);
        labSave(t(`Applied ${item.romaji} to backing card`, `${item.kanji}を台紙地模様に適用しました`));
      };
    }
    const applyKitBtn = host.querySelector('#btnPatEncApplyKit40');
    if (applyKitBtn) {
      applyKitBtn.onclick = () => {
        if (!item.cardOnly) {
          Object.assign(s, { borderStyle: item.key, cornerStyle: 'match', layoutMode: 'band' });
        }
        card.pattern = item.key;
        const chosenPal = previewPalette || (item.palettes && item.palettes[0]);
        if (chosenPal && typeof applyJapanesePaletteToKit74 === 'function') {
          applyJapanesePaletteToKit74(chosenPal, { fullKit: true });
        }
        if (typeof recordPresetRecent73 === 'function' && !item.cardOnly) recordPresetRecent73('sBorderStyle', item.key);
        labSave(t(`Applied ${item.romaji} with coordinated palette`, `${item.kanji}と伝統配色を適用しました`));
      };
    }
  };

  const renderGrid = () => {
    const grid = el('patEncGrid40');
    const out = el('outPatEncCount40');
    if (!grid) return;
    const list = getVisibleEntries();
    if (out) out.textContent = `${list.length} / ${entries.length}`;
    grid.replaceChildren();
    if (!list.length) {
      grid.innerHTML = `<p class="patenc40-empty">${escXml(t('No matching patterns in the encyclopaedia.', '該当する文様が見つかりません。'))}</p>`;
      return;
    }
    const frag = document.createDocumentFragment();
    for (const item of list) {
      const prov = PATTERN_PROVENANCE_LABELS40[item.origin] || PATTERN_PROVENANCE_LABELS40['historical-jp'];
      const cardBtn = document.createElement('button');
      cardBtn.type = 'button';
      cardBtn.className = 'patenc40-card' + (item.featured ? ' is-featured40' : '');
      cardBtn.dataset.patternKey = item.key;
      cardBtn.dataset.patternOrigin = item.origin;
      cardBtn.setAttribute('aria-pressed', String(item.key === activeKey));
      cardBtn.innerHTML =
        `<div class="patenc40-card-top">` +
          `<span class="patenc40-no">No.${escXml(item.number)}</span>` +
          `<span class="patenc40-prov-badge" data-origin="${escXml(item.origin)}">${escXml(t(prov.shortEn, prov.shortJa))}</span>` +
        `</div>` +
        `<div class="patenc40-card-swatch">${buildPatternSwatchSvg4235(item.key, false, s)}</div>` +
        `<strong class="patenc40-card-kanji" lang="ja">${escXml(item.kanji)}</strong>` +
        `<span class="patenc40-card-romaji">${escXml(item.romaji)} · ${escXml(item.enName)}</span>` +
        `<small class="patenc40-card-excerpt">${escXml(t(item.symbolismEn, item.symbolismJa))}</small>`;
      cardBtn.onclick = () => {
        activeKey = item.key;
        previewPalette = null;
        renderDetail();
        renderGrid();
      };
      frag.append(cardBtn);
    }
    grid.append(frag);
  };

  if (onBack && el('btnPatEncBack40')) el('btnPatEncBack40').onclick = onBack;
  el('inpPatEncSearch40').oninput = renderGrid;
  area.querySelectorAll('#patEncOriginPills40 button').forEach((b) => {
    b.onclick = () => {
      activeOrigin = b.dataset.porigin;
      area.querySelectorAll('#patEncOriginPills40 button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const vis = getVisibleEntries();
      if (vis.length && !vis.some((e) => e.key === activeKey)) {
        activeKey = vis[0].key;
        previewPalette = null;
      }
      renderDetail();
      renderGrid();
    };
  });

  renderDetail();
  renderGrid();
}
