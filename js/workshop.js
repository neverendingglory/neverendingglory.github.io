'use strict';
// design lab shared production helpers, print-run math, and release manifests
// keeping your 50-piece indie drop organized like a tokyo toy show booth
function pressName(s, i) {
  return (
    String(i + 1).padStart(3, '0') +
    '_' +
    [s.titleText || 'TOY', s.badgeNum || i + 1, s.colourway, s.rarity]
      .filter(Boolean)
      .join('_')
      .replace(/[^\p{L}\p{N}_-]/gu, '_')
      .slice(0, 105)
  );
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
const pressLocks = new Set();
const labOptions = (id) => Array.from(labEl(id).options, (o) => ({ name: o.text, value: o.value }));
function pressVariation(s) {
  const sw = pickRand(DENTOSHOKU_SWATCHES),
    style = {};
  const groups = {
    Border: {
      borderStyle: pickRand(labOptions('sBorderStyle')).value,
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
          ? TITLE_FONTS.filter((f) => ['Yuji Boku', 'Dela Gothic One'].includes(f.family))
          : TITLE_FONTS
      ).family,
      kanjiFont: pickRand(KANJI_FONTS).family,
      titleFill: pickRand(['gradient', 'solid', 'chrome', 'sunset', 'gold']),
    },
    Palette: { col1: sw.col1, col2: sw.col2, accent: sw.accent, gold: sw.gold, colourway: sw.name },
    Foil: {
      holoStyle: pickRand(
        labOptions('sHoloStyle').filter((o) => !['reverse', 'cosmos', 'oil', 'custom21'].includes(o.value))
      ).value,
      holoTexture: pickRand(labOptions('sHoloTexture')).value,
    },
    Background: (() => {
      const bd = pickRand(['holo', 'holo', 'transparent', 'white']);
      const usePat = bd === 'holo' && Math.random() < 0.45;
      return {
        backdrop: bd,
        starburstMode: 'none',
        centerFillMode: usePat ? 'pattern' : 'none',
        centerFillPattern: pickRand(['rays', 'speedlines', 'halftone', 'rings', 'stripes', 'seigaiha']),
        centerFillFoilMode: pickRand(['block', 'tint']),
        centerFillInvert: Math.random() < 0.35,
        centerFillCol: sw.accent,
        centerFillOp: usePat ? 85 : 35,
      };
    })(),
  };
  for (const [key, patch] of Object.entries(groups))
    if (!pressLocks.has(key) && !(s.lockStock23 && ['Foil', 'Background'].includes(key)))
      Object.assign(style, patch);
  return style;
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
function labSave(msg) {
  labEl('pressLab').close();
  commitHistoryNow();
  syncAllControls();
  renderStage();
  loadActiveFonts().then(renderStage);
  persistStudioState();
  toast(msg);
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
    '<header><strong>箔 &nbsp; <span>Design Lab</span></strong><small>HAKU PRESS</small><button id="labClose" aria-label="Close Design Lab">← Back to Desk</button></header><nav></nav><section></section>';
  const mainWrap = document.querySelector('#pressHeader + div');
  if (mainWrap) mainWrap.append(dlg);
  else document.body.append(dlg);
  dlg.onkeydown = (e) => {
    if (e.key === 'Escape' && dlg.open) {
      const inp = document.getElementById('inpLabFilter');
      if (document.activeElement === inp && inp.value) return;
      e.preventDefault();
      dlg.close();
      return;
    }
    e.stopPropagation();
  };
  dlg.onclose = () => {
    document.body.classList.remove('is-lab-page');
    if (!dlg.open) dlg.querySelector('section').replaceChildren();
    if (typeof window._syncWorkspaceAfterLabClose === 'function') {
      window._syncWorkspaceAfterLabClose();
    }
  };
  labEl('labClose').onclick = () => dlg.close();
  const tabs = [
    'Variations',
    'Collections',
    'Favourites',
    'Recent',
    'Search',
    'Layers',
    'Layout check',
    'Lettering',
    'Series names',
    'Surfaces',
    'Card fit',
    'Borders',
    'Crests',
    'Hanko',
    'Kit themes',
    'Colourways',
    'Foil',
    'Compare foils',
    'Light table',
    'Rarity',
    'Artwork',
    'Builder',
    'Vectors',
    'Cuts',
    'Bag Studio',
    'Mockups',
    'Releases',
    'Print run',
    'Print check',
    'ICC proof',
    'History',
  ];
  const nav = dlg.querySelector('nav'),
    area = dlg.querySelector('section');
  for (const tab of tabs) {
    const b = document.createElement('button');
    b.dataset.panel = tab;
    applyToolIcon(b,tab);
    b.textContent = tab;
    b.onclick = () => open(tab);
    nav.append(b);
  }
  labEl('explore').onclick = () => open(tabs[0]);
  labEl('comparePocket24').onclick = () => open('Card fit');
  labEl('runSetup').onclick = () => open('Print run');
  labEl('btnLayers').onclick = () => open('Layers');
  labEl('check36').onclick = () => open('Layout check');
  installLabShell(open, dlg);
  const expand = document.createElement('button');
  expand.id = 'btnExpandStage';
  expand.textContent = 'Expand';
  labEl('stageSubInfo').before(expand);
  expand.onclick = () => {
    const on = document.querySelector('main').classList.toggle('stage-expanded');
    expand.textContent = on ? 'Shrink' : 'Expand';
    translateLabDom();
    requestAnimationFrame(applyFitZoom);
  };
  const menu = document.createElement('select');
  menu.id = 'labMobileMenu';
  menu.setAttribute('aria-label', 'Design Lab tools');
  const LAB_TOOL_GROUPS = {
    Variations:['Explore','スタイル','探索','探索','탐색','สำรวจ'],
    Layers:['Layout','レイアウト','排版','排版','레이아웃','จัดวาง'],
    Borders:['Decoration','装飾','裝飾','装饰','장식','ตกแต่ง'],
    Colourways:['Colour & foil','色と箔','色彩與箔','色彩与箔','색상과 박','สีและฟอยล์'],
    Artwork:['Artwork','原画','圖稿','图稿','원화','ภาพต้นฉบับ'],
    'Bag Studio':['Packaging & print','包装と印刷','包裝與印刷','包装与印刷','포장 및 인쇄','บรรจุภัณฑ์และพิมพ์'],
    History:['Project','プロジェクト','專案','项目','프로젝트','โครงการ'],
  };
  const labNavHistory = [];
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
    if (back.hidden) labEl('labClose').focus();
  };
  const crumb = document.createElement('span');
  crumb.id = 'lblLabPath';
  crumb.setAttribute('aria-live','polite');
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
  labEl('labClose').before(back, crumb, plateSel);
  window._refreshOpenLabPanel = () => {
    syncLabPlateSelect();
    if (dlg.open && menu.value) open(menu.value, true);
  };
  const sections = [];
  for (const b of [...nav.children]) {
    const labels = LAB_TOOL_GROUPS[b.dataset.panel];
    if (labels) {
      const head = document.createElement('strong');
      head.className = 'lab-nav-group';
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
    for (const {head,group,labels} of sections) head.textContent = group.label = pickLocaleLabel(labels);
  };
  window.localizeLabGroups();
  menu.onchange = () => open(menu.value);
  const tools = document.createElement('div');
  tools.id = 'labNavRail';
  const filter = document.createElement('input');
  filter.type = 'search';
  filter.id = 'inpLabFilter';
  filter.oninput = () => {
    const normal = v => v.normalize('NFKC').toLowerCase();
    const terms = normal(filter.value.trim()).split(/\s+/);
    const matches = text => terms.every(term => normal(text).includes(term));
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
    renderRecentLabTools(menu.value);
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
  nav.before(menu, tools);
  const recentBox = document.createElement('div');
  recentBox.id = 'labRecentTools';
  recentBox.hidden = true;
  let recentLabTools = [];
  try {
    const savedRec = typeof readStudioPref === 'function' ? readStudioPref('recentLabTools', []) : [];
    if (Array.isArray(savedRec)) recentLabTools = savedRec.filter((t) => tabs.includes(t)).slice(0, 5);
  } catch {}
  const renderRecentLabTools = (activeTab) => {
    const show = recentLabTools.length > 0 && !filter.value.trim();
    recentBox.hidden = !show;
    if (!show) return;
    recentBox.replaceChildren();
    const lbl = document.createElement('strong');
    lbl.className = 'lab-nav-group lab-recent-head';
    lbl.textContent = pickLocaleLabel(['Recent tools', '最近使ったツール', '最近使用', '最近使用', '최근 도구', 'เครื่องมือล่าสุด']);
    const list = document.createElement('div');
    list.className = 'lab-recent-list';
    for (const t of recentLabTools) {
      const srcBtn = nav.querySelector('button[data-panel="' + t + '"]');
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'lab-recent-chip';
      chip.dataset.recentPanel = t;
      chip.textContent = srcBtn ? srcBtn.textContent : t;
      chip.setAttribute('aria-pressed', String(t === activeTab));
      chip.onclick = () => open(t);
      list.append(chip);
    }
    recentBox.append(lbl, list);
  };
  const recordRecentLabTool = (tab) => {
    if (!tab || !tabs.includes(tab) || tab === 'Search') return;
    recentLabTools = [tab, ...recentLabTools.filter((t) => t !== tab)].slice(0, 5);
    if (typeof writeStudioPref === 'function') writeStudioPref('recentLabTools', recentLabTools);
  };

  const noResults = document.createElement('small');
  noResults.hidden = true;
  noResults.className = 'lab-nav-group';
  tools.append(filter, recentBox, noResults, nav);
  dlg.addEventListener('close', () => {
    filter.value = '';
    filter.oninput();
  });
  window._resetLabNavOnProjectSwitch = () => {
    labNavHistory.length = 0;
    back.hidden = true;
    renderRecentLabTools(menu.value);
  };
  window.openBag42=()=>open('Bag Studio');
  function open(tab, returning = false, query = '') {
    const previous = nav.querySelector('[aria-pressed=true]')?.dataset.panel;
    if (!dlg.open) {
      labNavHistory.length = 0;
      dlg.show();
      document.body.classList.add('is-lab-page');
      if (typeof window._syncWorkspaceForLabOpen === 'function') {
        window._syncWorkspaceForLabOpen();
      }
    } else if (!returning && previous && previous !== tab) {
      labNavHistory.push({tab:previous, query:labEl('inpFinderQuery')?.value || ''});
      if (labNavHistory.length > 32) labNavHistory.shift();
    }
    menu.value = tab;
    recordRecentLabTool(tab);
    renderRecentLabTools(tab);
    syncLabPlateSelect();
    back.hidden = !labNavHistory.length;
    const prior = nav.querySelector('[data-panel="' + labNavHistory.at(-1)?.tab + '"]');
    const label = pickLocaleLabel(['Back','戻る','返回','返回','뒤로','ย้อนกลับ']);
    back.textContent = '← ' + label;
    back.title = prior ? label + ' · ' + prior.textContent : label;
    back.setAttribute('aria-label',back.title);
    for (const b of nav.querySelectorAll("button")) b.setAttribute('aria-pressed', String(b.dataset.panel === tab));
    const activeTool = nav.querySelector('[aria-pressed=true]');
    if (activeTool) {
      const group = sections.find(section => section.buttons.includes(activeTool));
      crumb.textContent = group.head.textContent + '  /  ' + activeTool.textContent;
      if (activeTool.hidden) {
        filter.value = '';
        filter.oninput();
      }
      activeTool.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    area.scrollTop = 0;
    const s = stickers[ui.activeIdx];
    if (tab === 'Search') return renderStudioFinder(area, open, query);
    if (['Collections', 'Favourites', 'Recent'].includes(tab)) return renderCollectionsPanel(area, s, tab);
    if (tab === 'Series names') return renderSeriesNamesPanel(area);
    if (tab === 'Crests')
      return ensureCutlerVectorsLoaded()
        .then(() => {
          if (menu.value === tab && dlg.open) renderCrestBrowserPanel(area, s);
        })
        .catch(showLabError);
    if (tab === 'Lettering') return renderLetteringPanel(area, s);
    if (tab === 'Compare foils') return renderFoilComparePanel(area, s).catch(showLabError);
    if (tab === 'Light table') return renderLightTablePanel(area, s).catch(showLabError);
    if (tab === 'Surfaces') return renderSurfacesPanel(area, s);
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
    if (tab === 'Builder') return builder20(area, s);
    if (tab === 'Vectors') return renderVectorPanel(area, s);
    if (tab === 'Cuts') return renderCutPanel(area, s);
    if (tab === 'Releases') return renderReleasePanel(area, s);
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
        name: labOptions('sKitThemeSelect').find((o) => o.value === t.id)?.name || tUi(t.name),
        style: t.sticker,
        card: t.card,
      }));
      desc = 'The seal is shown here. Applying a kit also changes the shared backing card.';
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
      items = Array.from({ length: 24 }, (_, i) => ({
        name: 'Study ' + String(i + 1).padStart(2, '0'),
        style: pressVariation(s),
      }));
      desc = 'Lock settings for the next roll and toolbar shuffle. Head artwork and wording stay fixed.';
    }
    area.innerHTML =
      '<p>' +
      desc +
      '</p><div class="labTools"></div><div class="labActions"><span id="labChoice">Choose a design</span><button id="labAll" disabled>Apply to series</button><button id="labApply" disabled class="primary">Apply to plate</button></div><div class="labGrid"></div>';
    const tools = area.querySelector('.labTools'),
      grid = area.querySelector('.labGrid');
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
    }
    if (tab === 'Variations') {
      for (const k of ['Border', 'Layout', 'Type', 'Palette', 'Foil', 'Background', 'Backing card']) {
        const label = document.createElement('label'),
          cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = pressLocks.has(k);
        cb.onchange = () => (cb.checked ? pressLocks.add(k) : pressLocks.delete(k));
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
      tools.prepend(makeLabButton(tUi('Compare foils'), () => open('Compare foils')));
      const own = makeLabButton('Custom foil', () => {
        area.replaceChildren();
        renderCustomFoilPanel(area, s);
      });
      own.id = 'custom21';
      tools.append(own);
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
      tools.after(bar);
      const light = labEl('labGlare');
      light.value = 100 * (document.documentElement.style.getPropertyValue('--lab-glare') || 1);
      light.oninput = () => document.documentElement.style.setProperty('--lab-glare', light.value / 100);
    }
    const sheet = document.createElement('button');
    if (tab === 'Borders') mountBorderSearchBar(tools, grid, items, sheet);
    sheet.textContent = 'Contact sheet PNG';
    sheet.onclick = async () => {
      const chosen = items.filter((_, i) => grid.children[i].classList.contains('starred'));
      sheet.disabled = true;
      try {
        const views =
          tab === 'Borders'
            ? items.filter((_, i) => !grid.children[i].hidden)
            : chosen.length
              ? chosen
              : items;
        await exportContactSheet(s, views, sheet, tab);
      } catch (e) {
        await studioAlert('Could not create contact sheet. ' + (e.message || ''), 'Contact Sheet');
      } finally {
        sheet.disabled = false;
        sheet.textContent = pickLocaleLabel(LAB_I18N_WORDS.get('Contact sheet PNG'));
      }
    };
    tools.append(sheet);
    let selected = null;
    const apply = (all) => {
      if (!selected) return;
      for (const target of all ? stickers : [s]) Object.assign(target, selected.style);
      if (selected.card) Object.assign(card, selected.card);
      storeStyleEntry('recent', { name: selected.name, ...extractStylePatch(selected.style, selected.card || {}) });
      labSave(
        studioLang === 'ja'
          ? selected.name + (all ? ' をシリーズに適用しました' : ' をシールに適用しました')
          : selected.name + ' applied to ' + (all ? 'series' : 'plate')
      );
    };
    labEl('labApply').onclick = () => apply(false);
    labEl('labAll').onclick = () => apply(true);
    items.forEach((item) => {
      const tile = document.createElement('article'),
        btn = document.createElement('button');
      const model = { ...s, ...item.style };
      if (item.style.titleFont) ensureFontLoaded(findFont(model.titleFont, TITLE_FONTS), model.titleText);
      if (item.style.kanjiFont) ensureFontLoaded(findFont(model.kanjiFont, KANJI_FONTS), model.kanjiText);
      btn.innerHTML =
        '<span class="labThumb">' + labPreview(model) + '</span><span>' + escXml(item.name) + '</span>';
      if (tab === 'Borders')
        btn.querySelector('.labThumb').after(renderPatternQuickStrip(item.style.borderStyle));
      btn.onclick = () => {
        grid.querySelector('.selected')?.classList.remove('selected');
        tile.classList.add('selected');
        selected = item;
        labEl('labChoice').textContent = item.name;
        labEl('labApply').disabled = labEl('labAll').disabled = false;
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
function pressRun(area) {
  area.innerHTML =
    '<p>Set exact quantities per plate. Zero skips a design. The PDF uses the paper, bleed, resolution and white ink settings in Export.</p><div class="labActions"><span id="labTotal"></span><button id="labFill">Reset to automatic</button><button id="labKeep">Save counts</button><button class="primary" id="labPrint">Save & export PDF</button></div><div id="labRows"></div>';
  const exact = stickers.some((s) => s.printQty != null);
  const inputs = stickers.map((s, i) => {
    const row = document.createElement('label');
    row.className = 'labRow';
    row.innerHTML =
      '<span class="labThumb">' +
      labPreview(s) +
      '</span><span>' +
      escXml(pressName(s, i)) +
      '</span><input type="number" min="0" max="9999" step="1" required>';
    const n = row.querySelector('input');
    n.value = s.printQty ?? (exact ? 0 : 1);
    n.oninput = update;
    labEl('labRows').append(row);
    return n;
  });
  function update() {
    const total = inputs.reduce((a, n) => a + Number(n.value), 0);
    const paper = getGangPaperSpec(),
      size = getStickerMm() + (ui.stickerBleed ? 4 : 0),
      gap = size >= 62 ? 4 : 6;
    const cap = [paper.w, paper.h].reduce((v, dim) => v * Math.floor((dim - 16 + gap) / (size + gap)), 1);
    const sheets = Math.ceil(total / cap);
    labEl('labTotal').textContent =
      total +
      ' seals · ' +
      sheets +
      ' × ' +
      paper.label +
      ' · ' +
      sheets * (ui.gangStickerWhitePage === false ? 1 : 2) +
      ' PDF pages';
    labEl('labKeep').disabled = labEl('labPrint').disabled =
      total < 1 || inputs.some((n) => !n.validity.valid);
  }
  update();
  labEl('labFill').onclick = () => {
    stickers.forEach((s) => delete s.printQty);
    labSave('Automatic sheet filling restored');
  };
  labEl('labKeep').onclick = () => {
    inputs.forEach((n, i) => (stickers[i].printQty = Number(n.value)));
    labSave('Print quantities saved');
  };
  labEl('labPrint').onclick = () => {
    labEl('labKeep').click();
    labEl('btnExpGangStickersPdf').click();
  };
}

function pressArt(area, s) {
  const draft = { ...s, pressMask: [...(s.pressMask || [])] };
  area.innerHTML = `<div class="labArt"><div id="labCanvas" class="labThumb"></div>
  <div><h3>Monster breakout</h3><p>Set the head above the frame or title. In brush mode paint the parts to bring forward. The mask stays fixed on the seal when you move the head.</p>
  <select id="labDepth"><option value="behind">Behind frame</option><option value="frame">Over frame</option><option value="front">Over frame and title</option><option value="paint">Paint foreground</option></select>
  <div id="labBrush"><label>Brush <input id="labWidth" type="range" min="10" max="240" value="85"></label> <label><input type="checkbox" id="labErase"> Erase</label>
  <button id="labUndo">Undo stroke</button><button id="labClear">Clear</button></div>
  <p><label>Head scale <input id="labScale" type="range" min="20" max="125"></label></p>
  <h3>Vector artwork</h3><p id="labInfo"></p>
  <div class="labTools"><label>Colours <select id="labColours"><option>2</option><option>3</option><option selected>4</option><option>6</option><option>8</option></select></label>
  <label>Omit tiny paths <input id="labOmit" type="range" min="0" max="80" value="8"></label></div>
  <button id="labTrace">Trace head</button><button id="labRaw">Restore original SVG</button><button id="labSvg">Save head SVG</button>
  <p id="labError" role="status"></p>
  <button class="primary" id="labUse">Apply artwork</button></div></div>`;
  const canvas = labEl('labCanvas'),
    depth = labEl('labDepth'),
    scale = labEl('labScale'),
    trace = labEl('labTrace');
  depth.value = draft.pressDepth || 'behind';
  scale.value = draft.artScale;
  function draw() {
    canvas.innerHTML = labPreview(draft);
    labEl('labBrush').hidden = depth.value !== 'paint';
    canvas.style.cursor = depth.value === 'paint' ? 'crosshair' : 'default';
    const vector = isPressSvg(getStickerArtUrl(draft));
    labEl('labInfo').textContent = !hasStickerArt(draft)
      ? 'Add a head on the desk first.'
      : vector
        ? 'Vector paths active. Pixel filters will create a raster copy.'
        : 'Trace the current head into flat colours. Preview before applying.';
    labEl('labSvg').disabled = !vector;
    labEl('labRaw').disabled = !isPressSvg(getStickerRawArtUrl(draft));
    trace.disabled = !hasStickerArt(draft);
  }
  depth.onchange = () => {
    draft.pressDepth = depth.value;
    draw();
  };
  scale.oninput = () => {
    draft.artScale = Number(scale.value);
    draw();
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
    if (depth.value !== 'paint' || !e.isPrimary) return;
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
    draft.pressMask.pop();
    draw();
  };
  labEl('labClear').onclick = () => {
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
    trace.disabled = true;
    err.textContent = 'Tracing…';
    try {
      const img = new Image();
      img.src = getStickerArtUrl(draft);
      await img.decode();
      if (!canvas.isConnected) return;
      const c = document.createElement('canvas'),
        factor = Math.min(1, 900 / Math.max(img.width, img.height));
      c.width = Math.max(1, img.width * factor);
      c.height = Math.max(1, img.height * factor);
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, c.width, c.height);
      await ensureLib('ImageTracer', 'vendor/imagetracer_v1.2.6.min.js');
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
      err.textContent = 'Trace ready. Check fine details and transparency.';
      draw();
    } catch (e) {
      err.textContent = 'Trace failed. ' + e.message;
    } finally {
      trace.disabled = false;
    }
  };
  labEl('labUse').onclick = () => {
    Object.assign(s, draft);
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
    'Print check',
    `<p>${mm} mm square · ${res} px · ${Math.round((res * 25.4) / mm)} ppi at trim</p>
 <p>${ui.exportTransparent ? 'Transparent stock areas' : 'Background included where the selected surface provides one'} · ${ui.stickerBleed ? '2 mm bleed enabled' : 'Bleed off'} · ${ui.chokeMm} mm choke</p>
 <p>${ui.exportArt ? '' : 'Artwork export is switched off. '}${stickers[idx].backdrop === 'holo' && ui.exportTransparent ? 'Foil is supplied by the stock and will be omitted from the colour file.' : ''}</p>
 <label>Inspection view ${makeLabSelect('view22', ['Colour', 'White mask', 'White overlay'])}</label>
 <p>Pink shows spot white in overlay view. Check fine teeth, lettering and edges at full size.</p>
 <button id="proof22" disabled>Registration PDF · A4</button>
 <p>Print both pages at actual size. Measure the 100 mm bars, then hold the pages together against a light to compare the crosshairs. These trim proofs exclude bleed.</p>
 <label>Measured width (mm) <input type="number" step=".1" min="1" id="measure22"></label><output id="delta22"></output>`
  );
  const button = labEl('proof22'),
    msg = labEl('message20'),
    view = labEl('view22');
  labEl('measure22').oninput = (e) => {
    const m = +e.target.value;
    labEl('delta22').textContent =
      m > 0
        ? 'Width error ' + (m - 100).toFixed(2) + '% · Expected seal ' + ((m * mm) / 100).toFixed(2) + ' mm'
        : '';
  };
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
  Variations:'M12 20L3 9a13 13 0 0 1 18 0zM12 20V5M12 20L7 6.5M12 20l5-13.5',
  Collections:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  Favourites:'M12 2l3 6.5 7 .9-5.2 5 1.4 7-6.2-3.5-6.2 3.5 1.4-7-5.2-5 7-.9z',
  Recent:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
  Search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  Layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  'Layout check':'M21 10V3H3v18h8M3 9h17M9 9v12m4-5 3 3 6-6',
  Lettering:'M4 8V4h16v4M12 4v16m-4 0h8',
  'Series names':'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h9',
  Surfaces:'M2 8q5-6 10 0t10 0M2 13q5-6 10 0t10 0M2 18q5-6 10 0t10 0',
  'Card fit':'M6 2h12v20H6zM9 12h6v6H9zM9 6h6',
  Borders:'M3 3h18v18H3zM7 11V7h4m2 0h4v4m0 2v4h-4m-2 0H7v-4',
  Crests:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6l6 6-6 6-6-6zM12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5',
  Hanko:'M4 4h16v16H4zM8 8h8m-6 0v8m4-8v8M7 12h10',
  'Kit themes':'M4 4h8v8H4zM15 4h5v16H9v-5M3 16v4h3',
  Colourways:'M18 3l3 3-9 9-4 1 1-4 9-9zM6 18c-1.5 0-3 1.2-3 3 2.5 0 4.5-1 4.5-3 0-.8-.7-1.5-1.5-1.5zM15 6l3 3',
  Foil:'M12 2l8 10-8 10-8-10zM12 2v20M4 12h16',
  'Compare foils':'M12 2v20M8 5H3v14h5m8 0h5V5h-5M6 10v4m-2-2h4m10-2v4m-2-2h4',
  'Light table':'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
  Rarity:'M12 3a8 8 0 1 0 7 12c-2 1-5 0-5-3s2-4 2-6a4 4 0 0 0-4-3zM11 8a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 1 1 0-2.4',
  Artwork:'M4 4h16M4 20h16M6 4v16h12V4M8 15l3-4 2 2 2-3 3 5M14 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  Builder:'M4 10 3 3l6 4q3-1 6 0l6-4-1 7c5 15-21 15-16 0zM7 12l2 1m8-1-2 1m-6 4h6',
  Vectors:'M4 17C4 1 20 1 20 17M2 17h4v4H2zM18 17h4v4h-4zM2 5h8m4 0h8M10 3h4v4h-4z',
  Cuts:'M10 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M10 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0M9 9l12 10M9 15 21 5',
  'Bag Studio':'M4 4h16v17H4zM4 10h16M10 7h4m-5 8h6',
  Mockups:'M3 7h5l2-3h4l2 3h5v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  Releases:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10M8 5l9 4v4',
  'Print run':'M6 9V3h12v6M6 17H2V9h20v8h-4m-12-3h12v7H6zM17 12h1',
  'Print check':'M8 5H4v16h16V5h-4M8 3h8v4H8zM8 14l3 3 5-6',
  'ICC proof':'M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0M13 15a5 5 0 1 1-10 0 5 5 0 1 1 10 0M21 15a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  History:'M3 11a9 9 0 1 1 1 6M3 5v6h6m3-4v6l4 2',
  QR:'M3 3h18v18H3zM6 6h4v4H6zM14 6h4v4h-4zM6 14h4v4H6zM14 14h4v2h-2v2h2',
  Save:'M12 3v11m-4-4 4 4 4-4M4 15v5h16v-5M7 20v-2h10v2',
  Fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M8 8h8v8H8z'
};
function applyToolIcon(button, key) {
  const path = TOOL_ICON_PATHS[key];
  if (!button || !path) return;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  button.style.setProperty('--tool-icon','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
  button.classList.add('has-tool-icon');
}
