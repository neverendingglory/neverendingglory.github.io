'use strict';

// On-demand loader for heavy export/prepress libraries (works on GitHub Pages, file://, and standalone bundle)
const _lazyLibCache = new Map();
function ensureLib(globalName, src) {
  if (typeof window !== 'undefined' && typeof window[globalName] !== 'undefined') {
    return Promise.resolve(window[globalName]);
  }
  if (_lazyLibCache.has(src)) return _lazyLibCache.get(src);
  const p = new Promise((resolve) => {
    const sc = document.createElement('script');
    sc.src = src;
    sc.async = true;
    sc.onload = () => resolve(window[globalName] || null);
    sc.onerror = (err) => {
      console.warn('[lazy-load]', src, err);
      _lazyLibCache.delete(src);
      resolve(null);
    };
    document.head.appendChild(sc);
  });
  _lazyLibCache.set(src, p);
  return p;
}

// qr matrix helper (uses cdn qrcode-generator, falls back to a tiny hash grid offline)
// if someone opens this on a flight to tokyo for wonder festival with no wifi, fallback matrix still draws
const _qrMatrixCache42 = new Map();
function getQrMatrix(text, ecc) {
  const level = ecc || 'M';
  const payload = text || 'https://example.com';
  const cacheKey = `${level}|${payload}`;
  if (typeof qrcode === 'function' && _qrMatrixCache42.has(cacheKey)) {
    return _qrMatrixCache42.get(cacheKey);
  }
  try {
    if (typeof qrcode === 'function') {
      const qr = qrcode(0, level);
      qr.addData(payload);
      qr.make();
      const n = qr.getModuleCount();
      const mat = [];
      for (let r = 0; r < n; r++) {
        const row = [];
        for (let c = 0; c < n; c++) row.push(qr.isDark(r, c));
        mat.push(row);
      }
      if (_qrMatrixCache42.size >= 64) {
        _qrMatrixCache42.delete(_qrMatrixCache42.keys().next().value);
      }
      _qrMatrixCache42.set(cacheKey, mat);
      return mat;
    }
  } catch (err) {
    console.warn('CDN qrcode failed, using fallback:', err);
  }
  // Compact deterministic fallback matrix (21x21) if offline
  const n = 21;
  const mat = Array.from({ length: n }, () => new Array(n).fill(false));
  const finder = (tr, tc) => {
    for (let dr = 0; dr < 7; dr++) {
      for (let dc = 0; dc < 7; dc++) {
        mat[tr + dr][tc + dc] =
          dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
      }
    }
  };
  finder(0, 0);
  finder(0, n - 7);
  finder(n - 7, 0);
  let h = 2166136261;
  const str = text || 'sofubi-studio';
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const inF = (r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8);
      if (!inF) {
        h = Math.imul(h ^ (r * 31 + c), 16777619);
        mat[r][c] = (h & 1) === 1;
      }
    }
  }
  return mat;
}

// font catalog + on-demand google fonts loader
// half of these are chunky display fonts because subtle typography dies on prism foil
const TITLE_FONTS = [
  { family: 'Alfa Slab One', weight: 400, url: 'Alfa+Slab+One' },
  { family: 'Dela Gothic One', weight: 400, url: 'Dela+Gothic+One' },
  { family: 'Yuji Boku', weight: 400, url: 'Yuji+Boku' },
  { family: 'Noto Sans JP', weight: 900, url: null },
  { family: 'Noto Serif JP', weight: 900, url: null },
  { family: 'Reggae One', weight: 400, url: 'Reggae+One' },
  { family: 'Ultra', weight: 400, url: 'Ultra' },
  { family: 'Bungee', weight: 400, url: 'Bungee' },
  { family: 'Black Ops One', weight: 400, url: 'Black+Ops+One' },
  { family: 'Anton', weight: 400, url: 'Anton' },
  { family: 'Rubik Mono One', weight: 400, url: 'Rubik+Mono+One' },
  { family: 'Shrikhand', weight: 400, url: 'Shrikhand' },
  { family: 'Bangers', weight: 400, url: 'Bangers' },
  { family: 'Oswald', weight: 700, url: 'Oswald:wght@700' },
  { family: 'Montserrat', weight: 900, url: 'Montserrat:wght@600;700;900' },
  { family: 'Archivo Black', weight: 400, url: 'Archivo+Black' },
  { family: 'Righteous', weight: 400, url: 'Righteous' },
  { family: 'Black Han Sans', weight: 400, url: 'Black+Han+Sans' },
  { family: 'Noto Sans TC', weight: 900, url: 'Noto+Sans+TC:wght@900' },
  { family: 'Noto Serif SC', weight: 900, url: 'Noto+Serif+SC:wght@900' },
  { family: 'Kanit', weight: 800, url: 'Kanit:wght@800' },
  { family: 'Chonburi', weight: 400, url: 'Chonburi' },
];

const KANJI_FONTS = [
  { family: 'Yuji Boku', weight: 400, url: 'Yuji+Boku' },
  { family: 'Yuji Syuku', weight: 400, url: 'Yuji+Syuku' },
  { family: 'Yuji Mai', weight: 400, url: 'Yuji+Mai' },
  { family: 'Kaisei Decol', weight: 700, url: 'Kaisei+Decol:wght@700' },
  { family: 'Kaisei Tokumin', weight: 800, url: 'Kaisei+Tokumin:wght@800' },
  { family: 'Kaisei Opti', weight: 700, url: 'Kaisei+Opti:wght@700' },
  { family: 'Dela Gothic One', weight: 400, url: 'Dela+Gothic+One' },
  { family: 'Reggae One', weight: 400, url: 'Reggae+One' },
  { family: 'Rampart One', weight: 400, url: 'Rampart+One' },
  { family: 'RocknRoll One', weight: 400, url: 'RocknRoll+One' },
  { family: 'Shippori Mincho', weight: 800, url: 'Shippori+Mincho:wght@800' },
  { family: 'Noto Sans JP', weight: 900, url: null },
  { family: 'Noto Serif JP', weight: 900, url: null },
  { family: 'Noto Serif TC', weight: 900, url: 'Noto+Serif+TC:wght@900' },
  { family: 'Noto Serif SC', weight: 900, url: 'Noto+Serif+SC:wght@900' },
  { family: 'Noto Serif KR', weight: 900, url: 'Noto+Serif+KR:wght@900' },
  { family: 'Black Han Sans', weight: 400, url: 'Black+Han+Sans' },
  { family: 'Chonburi', weight: 400, url: 'Chonburi' },
];

const BADGE_FONTS = [
  { family: 'Montserrat', weight: 900, url: 'Montserrat:wght@600;700;900' },
  { family: 'Outfit', weight: 800, url: 'Outfit:wght@800' },
  { family: 'Space Grotesk', weight: 700, url: 'Space+Grotesk:wght@700' },
  { family: 'Oswald', weight: 700, url: 'Oswald:wght@700' },
  { family: 'Rubik', weight: 800, url: 'Rubik:wght@800' },
  { family: 'Anton', weight: 400, url: 'Anton' },
];

const LOCAL_FONTS = [];
const loadedUrls = new Set();
const fontEmbedCssCache = new Map();

function arrayBufferToBase64(buf) {
  const bytes = new Uint8Array(buf);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

async function fetchEmbeddedFontFaceCss(fontObj, sampleText) {
  if (!fontObj) return '';
  if (Object.hasOwn(localFontFaces, fontObj.family) && !LOCAL_FONTS.includes(fontObj))
    return await resolveFontFaceCss(fontObj.family, sampleText);
  if (fontObj.dataUrl) {
    const fmt = fontObj.format || 'truetype';
    return `@font-face{font-family:'${fontObj.family}';font-weight:${fontObj.weight || 400};font-style:normal;src:url('${fontObj.dataUrl}') format('${fmt}');}`;
  }
  if (!fontObj.url || !navigator.onLine) return '';
  const uniq = Array.from(new Set((sampleText || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-×•首').split('')))
    .sort()
    .join('');
  const cacheKey = `${fontObj.url}|${uniq}`;
  if (fontEmbedCssCache.has(cacheKey)) return fontEmbedCssCache.get(cacheKey);
  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=${fontObj.url}&text=${encodeURIComponent(uniq)}&display=swap`;
    let resp = await fetch(cssUrl);
    if (!resp.ok) {
      resp = await fetch(`https://fonts.googleapis.com/css2?family=${fontObj.url}&display=swap`);
    }
    if (!resp.ok) return '';
    let css = await resp.text();
    const urlMatches = [...css.matchAll(/url\(([^)]+)\)/g)];
    const uniqueUrls = Array.from(new Set(urlMatches.map((m) => m[1].replace(/^['"]|['"]$/g, ''))));
    for (const rawUrl of uniqueUrls) {
      if (!/^https?:\/\//i.test(rawUrl)) continue;
      try {
        const fResp = await fetch(rawUrl);
        if (!fResp.ok) continue;
        const fBuf = await fResp.arrayBuffer();
        const mime = fResp.headers.get('content-type') || 'font/woff2';
        const dataUri = `data:${mime};base64,${arrayBufferToBase64(fBuf)}`;
        css = css.split(rawUrl).join(dataUri);
      } catch (e) {
        console.warn('[js/catalog.js]', e);
      }
    }
    fontEmbedCssCache.set(cacheKey, css);
    return css;
  } catch (err) {
    console.warn('Font embed skipped:', fontObj.family, err);
    return '';
  }
}

async function injectEmbeddedFontsIntoSvg(svgStr, fontSpecs) {
  if (!ui.embedFonts || !fontSpecs || !fontSpecs.length) return svgStr;
  const blocks = await Promise.all(
    fontSpecs.map((sp) => fetchEmbeddedFontFaceCss(findFont(sp.family, sp.list), sp.text))
  );
  const css = blocks.filter(Boolean).join('\n').replace(/</g, '');
  if (!css) return svgStr;
  const styleTag = `<style>\n${css}\n</style>`;
  if (svgStr.includes('<defs>')) return svgStr.replace('<defs>', `<defs>${styleTag}`);
  return svgStr.replace(/(<svg[^>]*>)/, `$1<defs>${styleTag}</defs>`);
}

function collectFallbackFonts(parts) {
  const text = parts
    .join('')
    .match(/[　-ヿ㐀-鿿＀-￯]/gu)
    ?.join('');
  return text ? [{ family: 'Dela Gothic One', list: TITLE_FONTS, text }] : [];
}
function getStickerFontSpecs(s) {
  return [
    ...collectFallbackFonts([
      s.titleText,
      s.subTitleText,
      s.plateText,
      s.reading29,
      s.tategakiText,
      s.kanjiText,
      s.uraLore,
      s.uraRumor,
      s.uraOrigin,
    ]),
    { family: s.titleFont, list: TITLE_FONTS, text: (s.titleText || 'TOY') + ' ' },
    {
      family: s.kanjiFont,
      list: KANJI_FONTS,
      text: `${s.kanjiText || '箔'}${s.tategakiText || ''}${s.uraLore || ''}${s.uraRumor || ''} `,
    },
    {
      family: s.badgeFont,
      list: BADGE_FONTS,
      text: `${s.badgePrefix || ''}${s.badgeNum || ''}${s.plateText || ''}0123456789`,
    },
  ];
}

function getCardFontSpecs(s = stickers[ui.activeIdx] || stickers[0]) {
  const credText = card.credits.map((c) => `${c.label}${c.linkedTitle20 ? s.titleText : c.value}`).join('');
  return [
    ...collectFallbackFonts([
      credText,
      s?.titleText,
      ...Object.values(card).filter((v) => typeof v === 'string' && v.length < 2000),
    ]),
    {
      family: card.headFont,
      list: TITLE_FONTS,
      text: `${card.brandLeft || ''}${card.brandRight || ''}${card.backTitle || ''}${s?.titleText || ''}${card.hcName42 || ''}${card.hcMaker42 || ''}×`,
    },
    ...(card.hcFont42 && card.hcFont42 !== card.headFont
      ? [
          {
            family: card.hcFont42,
            list: TITLE_FONTS,
            text: `${card.hcName42 ?? s?.titleText ?? ''}${card.hcJP42 || ''}${card.hcMaker42 ?? card.brandLeft ?? ''}${card.hcSeries42 || ''}×`,
          },
        ]
      : []),
    {
      family: s ? s.kanjiFont : 'Yuji Boku',
      list: KANJI_FONTS,
      text: `勅令${(s && s.kanjiText) || '箔'}${card.rakkanText || ''}${card.ofudaText || ''}${card.ofudaRightText || ''}${card.ofudaLeftText || ''}${card.ofudaStamp || ''}`,
    },
    {
      family: 'Montserrat',
      list: BADGE_FONTS,
      text: `${credText}${card.eggCaption || ''}${card.qrCaption || ''}${card.footerText || ''}×0123456789`,
    },
  ];
}

function findFont(family, list) {
  return (
    LOCAL_FONTS.find((f) => f.family === family) ||
    (list && list.find((f) => f.family === family)) ||
    TITLE_FONTS.find((f) => f.family === family) ||
    KANJI_FONTS.find((f) => f.family === family) ||
    BADGE_FONTS.find((f) => f.family === family) || { family: family || 'sans-serif', weight: 400, url: null }
  );
}

async function ensureFontLoaded(fontObj, sampleText) {
  if (!fontObj) return;
  const badge = document.getElementById('fontStatusBadge');
  if (badge) {
    badge.dataset.loading = '1';
    badge.textContent = tUi('Loading…');
    badge.className =
      'font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] bg-oxblood-wash text-oxblood border border-oxblood/40';
  }
  try {
    const hasLocalFace =
      (typeof localFontFaces === 'object' && localFontFaces && Object.hasOwn(localFontFaces, fontObj.family)) ||
      !!fontObj.dataUrl;
    if (!hasLocalFace && navigator.onLine && fontObj.url && !loadedUrls.has(fontObj.url)) {
      loadedUrls.add(fontObj.url);
      await new Promise((resolve) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.dataset.dynFont = '1';
        link.href = `https://fonts.googleapis.com/css2?family=${fontObj.url}&display=swap`;
        link.onload = () => resolve();
        link.onerror = () => resolve();
        document.head.appendChild(link);
      });
    }
    const probe = document.getElementById('fontProbe');
    if (probe) {
      probe.style.fontFamily = `'${fontObj.family}', sans-serif`;
      probe.style.fontWeight = String(fontObj.weight || 400);
      probe.textContent = sampleText || '首鬼怪獣魔龍TOY01';
    }
    if (document.fonts && document.fonts.load) {
      await document.fonts.load(`${fontObj.weight || 400} 48px "${fontObj.family}"`, sampleText || '首TOY');
    }
  } catch (err) {
    console.warn('Font load warning:', err);
  }
  if (badge) {
    badge.dataset.loading = '0';
    badge.textContent = tUi('Ready');
    badge.className =
      'font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] bg-brass-wash text-brass-dark border border-brass';
  }
}

// cutler 1880 palettes + dentoshoku traditional pigments
const CUTLER_EMBLEMS = [
  { id: 'kanji', label: 'Kanji Seal Crest (首 / Custom)' },
  { id: 'monster-egg', label: 'Active Artwork (Behind Seal)' },
  { id: 'custom-egg', label: 'Custom Uploaded PNG / SVG' },
  { id: 'kiku', label: 'Kiku-mon (16-Petal Chrysanthemum — p. xi)' },
  { id: 'kiri', label: 'Kiri-mon (Paulownia Crest — p. xi)' },
  { id: 'crane-sun', label: 'Title-Page Crane in Sun Disk (1880)' },
  { id: 'fan-crane', label: 'Page 31 Conventionalized Fan-Crane' },
  { id: 'bat', label: 'Page 25 Flying Bat Crest (Plate 22)' },
  { id: 'tomoe', label: 'Mitsudomoe (Triple Swirl — Plate A)' },
  { id: 'hanabishi', label: 'Hanabishi (Floral Diamond — Plate A)' },
  { id: 'sakura', label: 'Sakura-mon (5-Petal Blossom — Pl. 51)' },
  { id: 'uroko', label: 'Mitsu-uroko (Three Dragon Scales — Pl. 51)' },
  { id: 'none', label: 'None' },
];

const CARD_PALETTES = {
  makie: { baseBg: '#111114', gold: '#d6a842', accent: '#b82025', patInk: '#d6a842', textCol: '#f5f2ea' },
  plate47: { baseBg: '#241710', gold: '#e2b651', accent: '#c93b2b', patInk: '#9e762b', textCol: '#f5ebd6' },
  cover1880: { baseBg: '#5a1b18', gold: '#c89b3c', accent: '#ede3cc', patInk: '#c89b3c', textCol: '#ede3cc' },
  plate32: { baseBg: '#111b2e', gold: '#d8ab46', accent: '#cfd8e3', patInk: '#cfd8e3', textCol: '#eef3f9' },
  aiiro: { baseBg: '#1b2d45', gold: '#c89b3c', accent: '#b83227', patInk: '#e8dfc9', textCol: '#f3ede0' },
  shuiro: { baseBg: '#9e2a22', gold: '#d4a847', accent: '#1c1a17', patInk: '#f4eee1', textCol: '#f4eee1' },
  uguisu: { baseBg: '#3b3a28', gold: '#d4a847', accent: '#b5442a', patInk: '#c9b98b', textCol: '#f2ebdc' },
  washi: { baseBg: '#efe6d2', gold: '#9c7c3b', accent: '#a82820', patInk: '#5c5243', textCol: '#1e1c19' },
};

const DENTOSHOKU_SWATCHES = [
  {
    id: 'kuchinashi',
    name: 'Kuchinashi',
    jp: '梔',
    col1: '#E5A93B',
    col2: '#9E6216',
    accent: '#4F2D0A',
    gold: '#F5D576',
  },
  {
    id: 'benikaba',
    name: 'Benikaba',
    jp: '樺',
    col1: '#B5442A',
    col2: '#6B2214',
    accent: '#2D110C',
    gold: '#E3B664',
  },
  {
    id: 'asagi',
    name: 'Asagi',
    jp: '浅',
    col1: '#3B8EA5',
    col2: '#1C5266',
    accent: '#0E2934',
    gold: '#E4C373',
  },
  {
    id: 'wakakusa',
    name: 'Wakakusa',
    jp: '若',
    col1: '#8CA843',
    col2: '#4B611E',
    accent: '#24300E',
    gold: '#E7CB6E',
  },
  {
    id: 'shuiro',
    name: 'Shu-iro',
    jp: '朱',
    col1: '#C83B2B',
    col2: '#7F1D18',
    accent: '#6B1713',
    gold: '#D6A842',
  },
  {
    id: 'aiiro',
    name: 'Ai-iro',
    jp: '藍',
    col1: '#26466D',
    col2: '#13263E',
    accent: '#102036',
    gold: '#D2A647',
  },
  {
    id: 'uguisu',
    name: 'Uguisu',
    jp: '鶯',
    col1: '#6D7A3F',
    col2: '#3B4521',
    accent: '#2E3619',
    gold: '#D4A847',
  },
  {
    id: 'kitsune',
    name: 'Kitsune',
    jp: '狐',
    col1: '#C87D2F',
    col2: '#7C4314',
    accent: '#5E310D',
    gold: '#E2BA59',
  },
  {
    id: 'fuji',
    name: 'Edo-Murasaki',
    jp: '紫',
    col1: '#6B3D7A',
    col2: '#391C45',
    accent: '#2C1436',
    gold: '#D4A847',
  },
  {
    id: 'sumi',
    name: 'Sumi-cha',
    jp: '墨',
    col1: '#4A433B',
    col2: '#1E1B18',
    accent: '#8B2320',
    gold: '#C89B3C',
  },
];

const KASANE_SETS = [
  {
    id: 'momiji',
    name: 'Momiji (Autumn Maple)',
    plates: [
      { col1: '#C83B2B', col2: '#7F1D18', accent: '#6B1713', gold: '#D6A842' },
      { col1: '#D47B2A', col2: '#8B4310', accent: '#6B3008', gold: '#E2BA59' },
      { col1: '#6D7A3F', col2: '#3B4521', accent: '#2E3619', gold: '#D4A847' },
      { col1: '#8E2832', col2: '#4E1119', accent: '#3B0C12', gold: '#D6A842' },
      { col1: '#C69A32', col2: '#7A5912', accent: '#5E420B', gold: '#EFE2B8' },
    ],
  },
  {
    id: 'shobu',
    name: 'Shōbu (Edo Iris)',
    plates: [
      { col1: '#6B3D7A', col2: '#391C45', accent: '#2C1436', gold: '#D4A847' },
      { col1: '#26466D', col2: '#13263E', accent: '#102036', gold: '#D2A647' },
      { col1: '#3E6B5C', col2: '#1D3C32', accent: '#162E26', gold: '#D4A847' },
      { col1: '#9C5C8E', col2: '#5A2B52', accent: '#421D3C', gold: '#E2BA59' },
      { col1: '#4A433B', col2: '#1E1B18', accent: '#6B3D7A', gold: '#C89B3C' },
    ],
  },
  {
    id: 'sakura',
    name: 'Sakura-gasane (Spring)',
    plates: [
      { col1: '#D87A86', col2: '#8E3846', accent: '#6E2632', gold: '#D6A842' },
      { col1: '#C83B2B', col2: '#7A1C16', accent: '#5E130F', gold: '#E2BA59' },
      { col1: '#7E9158', col2: '#46542B', accent: '#333E1E', gold: '#D4A847' },
      { col1: '#526B84', col2: '#293A4D', accent: '#1E2B3A', gold: '#D4A847' },
      { col1: '#B56348', col2: '#6E3220', accent: '#542314', gold: '#DFB654' },
    ],
  },
  {
    id: 'yokai',
    name: 'Hyakki Yagyō (Night Parade)',
    plates: [
      { col1: '#A9261D', col2: '#5A110C', accent: '#420B08', gold: '#D6A842' },
      { col1: '#1E3A5F', col2: '#0D1C30', accent: '#091322', gold: '#CFD8E3' },
      { col1: '#2E6B4E', col2: '#143827', accent: '#0D261A', gold: '#D4A847' },
      { col1: '#5C2C6D', col2: '#2E1138', accent: '#210B29', gold: '#E0B44A' },
      { col1: '#3B3630', col2: '#141210', accent: '#8B2320', gold: '#C89B3C' },
    ],
  },
];

const FULL_KIT_PRESETS = [
  {
    id: 'showa-bikkuri',
    name: 'Showa Prism (Classic Foil)',
    sticker: {
      borderStyle: 'raimon',
      layoutMode: 'rails',
      titleFill: 'gradient',
      col1: '#E01B24',
      col2: '#990C15',
      gold: '#DDB241',
      accent: '#8E1616',
      backdrop: 'holo',
      holoStyle: 'prism',
      holoTexture: 'diamond',
      crestShape: 'double-circle',
      roughBorder: false,
      titleHalftone: false,
    },
    card: {
      palettePreset: 'makie',
      baseBg: '#111114',
      gold: '#d6a842',
      accent: '#b82025',
      patInk: '#d6a842',
      textCol: '#f5f2ea',
      pattern: 'sayagata',
      patOp: 16,
      frameStyle: 'plateB',
      overlay: 'none',
      groundStyle: 'solid',
      groundHalftone: false,
      washiGrain: false,
      woodblockOffset: false,
    },
  },
  {
    id: 'edo-makie',
    name: 'Edo Maki-e Lacquer & Gold',
    sticker: {
      borderStyle: 'meiji',
      layoutMode: 'band',
      titleFill: 'gold',
      col1: '#D6A842',
      col2: '#7A5612',
      gold: '#E5B83B',
      accent: '#5A1B18',
      backdrop: 'holo',
      holoStyle: 'gold',
      holoTexture: 'cross',
      crestShape: 'octagon',
      roughBorder: false,
      titleHalftone: false,
    },
    card: {
      palettePreset: 'makie',
      baseBg: '#12100E',
      gold: '#E2B651',
      accent: '#A82820',
      patInk: '#C89B3C',
      textCol: '#F5EBD6',
      pattern: 'blotted47',
      patOp: 22,
      frameStyle: 'plate46',
      overlay: 'medallions47',
      groundStyle: 'bokashi-vignette',
      groundHalftone: false,
      washiGrain: true,
      woodblockOffset: false,
    },
  },
  {
    id: 'cloisonne-indigo',
    name: 'Cloisonné Indigo & Cosmos',
    sticker: {
      borderStyle: 'seigaiha',
      layoutMode: 'band',
      titleFill: 'chrome',
      col1: '#0099CC',
      col2: '#15B3B8',
      gold: '#D8AB46',
      accent: '#111B2E',
      backdrop: 'holo',
      holoStyle: 'cosmos',
      holoTexture: 'dot',
      crestShape: 'double-circle',
      roughBorder: false,
      titleHalftone: false,
    },
    card: {
      palettePreset: 'plate32',
      baseBg: '#111b2e',
      gold: '#d8ab46',
      accent: '#cfd8e3',
      patInk: '#cfd8e3',
      textCol: '#eef3f9',
      pattern: 'seigaiha',
      patOp: 20,
      frameStyle: 'plateG',
      overlay: 'clouds6',
      groundStyle: 'bokashi-vignette',
      groundHalftone: false,
      washiGrain: false,
      woodblockOffset: false,
    },
  },
  {
    id: 'washi-woodblock',
    name: 'Washi Woodblock & Vermilion',
    sticker: {
      borderStyle: 'kikko',
      layoutMode: 'rails',
      titleFill: 'solid',
      col1: '#A9261D',
      col2: '#6B1713',
      gold: '#C89B3C',
      accent: '#1D1B18',
      backdrop: 'white',
      holoStyle: 'silver',
      holoTexture: 'none',
      crestShape: 'hanko',
      roughBorder: true,
      titleHalftone: true,
    },
    card: {
      palettePreset: 'washi',
      baseBg: '#efe6d2',
      gold: '#9c7c3b',
      accent: '#a82820',
      patInk: '#5c5243',
      textCol: '#1e1c19',
      pattern: 'kikko',
      patOp: 18,
      frameStyle: 'plateC',
      overlay: 'bambooC',
      groundStyle: 'kumo-split',
      groundHalftone: true,
      washiGrain: true,
      woodblockOffset: true,
    },
  },
  {
    id: 'cyber-prism',
    name: 'Neo-Tokyo Cyber Prism',
    sticker: {
      borderStyle: 'asanoha',
      layoutMode: 'band',
      titleFill: 'sunset',
      col1: '#FF2A55',
      col2: '#5B127D',
      gold: '#E5B83B',
      accent: '#0D1B2A',
      backdrop: 'holo',
      holoStyle: 'radiant',
      holoTexture: 'triangle',
      crestShape: 'diamond',
      roughBorder: false,
      titleHalftone: true,
    },
    card: {
      palettePreset: 'makie',
      baseBg: '#0E0D14',
      gold: '#E5B83B',
      accent: '#FF2A55',
      patInk: '#9B5DE5',
      textCol: '#F5F2EA',
      pattern: 'kagome',
      patOp: 20,
      frameStyle: 'raimon',
      overlay: 'none',
      groundStyle: 'solid',
      groundHalftone: true,
      washiGrain: false,
      woodblockOffset: false,
    },
  },
  {
    id: 'aventurine-autumn',
    name: 'Plate 47 Aventurine Autumn',
    sticker: {
      borderStyle: 'hanabishi',
      layoutMode: 'rails',
      titleFill: 'gradient',
      col1: '#D47B2A',
      col2: '#8B2320',
      gold: '#E2B651',
      accent: '#4E1119',
      backdrop: 'holo',
      holoStyle: 'secret-gold',
      holoTexture: 'ring',
      crestShape: 'hanko-gourd',
      roughBorder: false,
      titleHalftone: false,
    },
    card: {
      palettePreset: 'plate47',
      baseBg: '#241710',
      gold: '#e2b651',
      accent: '#c93b2b',
      patInk: '#9e762b',
      textCol: '#f5ebd6',
      pattern: 'shippo',
      patOp: 20,
      frameStyle: 'plateB',
      overlay: 'blossoms56',
      groundStyle: 'bokashi-top',
      groundHalftone: false,
      washiGrain: true,
      woodblockOffset: false,
    },
  },
];

const KANJI_CHIPS = ['首', '鬼', '怪', '獣', '魔', '龍', '妖', '魂', '毒', '呪', '牙', '頭'];

// random sofubi store & kaiju name generator
// marusan kicked off soft vinyl kaiju in 1966 and we are still naming things -gon and -ra
const SOFUBI_STORE_PREFIX = [
  'NAKANO',
  'GRAVEYARD',
  'SECRET',
  'LULUBELL',
  'KOENJI',
  'SHOWA',
  'MARUSAN',
  'BULLMARK',
  'T-BASE',
  'ONE-UP',
  'HARAJUKU',
  'MANDARA',
  'KAIDAN',
  'SUPERFEST',
  'SHIMOKITA',
  'GARGAMEL',
  'RAMPAGE',
  'MEDICOM',
  'KAIJU',
  'BIKKURI',
];
const SOFUBI_STORE_SUFFIX = [
  'TOYS',
  'GALLERY',
  'BASE',
  'FOUNDRY',
  'GARAGE',
  'WORKS',
  'SOFT VINYL',
  'PRESS',
  'PARADISE',
  'DEPT.',
  'SALON',
  'WORKSHOP',
  'VINYL LAB',
  'CLUB',
  'MART',
];
const SOFUBI_TOY_PREFIX = [
  'MARU',
  'BULL',
  'LULU',
  'MANDA',
  'GARO',
  'KAI',
  'ONI',
  'DOKU',
  'BAKE',
  'SHIN',
  'BIKKU',
  'ZET',
  'MOGU',
  'GYAO',
  'KORO',
  'TENGU',
];
const SOFUBI_TOY_SUFFIX = ['GON', 'RA', 'MON', 'ZAN', 'BO', 'DON', 'RON', 'KAI', 'JIN', 'MARU', 'ZOR'];
const SOFUBI_LOCATIONS = ['JAPAN'];

function pickRand(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const LOCALIZED_SOFUBI_DATA = {
  en: {
    titleFont: 'Alfa Slab One',
    kanjiFont: 'Yuji Boku',
    creditsLabels: { toy: 'TOY:', char: 'CHARACTER:', series: 'SERIES:' },
    seriesVal: 'PRISM SEAL 01',
    footerText: 'EDITION OF ___',
    hcColorway: '1ST COLOR',
    hcMaterial: 'PVC / SOFT VINYL',
    hcAgeNote: '対象年齢15歳以上 / FOR ADULT COLLECTORS AGES 15+',
    hcCautionBody:
      'Small parts. Keep away from young children. Avoid direct sunlight and high heat to prevent soft vinyl warping.',
    hcStampTop: 'LIMITED EDITION',
    hcStampBottom: 'SOFT VINYL TOY',
    hcStampCenter: '限定',
  },
  ja: {
    studios: [
      'マルサン工房',
      '中野トイベース',
      '昭和ソフビ堂',
      '怪獣製作所',
      '高円寺トイラボ',
      '下北沢ビニル堂',
      '墓場トイ工房',
    ],
    toys: ['マルゴン', 'バケドン', 'ドクラ', 'ガロモン', 'オニザン', 'ギヤオロン', 'マンダモン', 'テング丸'],
    titleFont: 'Dela Gothic One',
    kanjiFont: 'Yuji Boku',
    creditsLabels: { toy: '製作:', char: '怪獣名:', series: 'シリーズ:' },
    seriesVal: 'プリズムシール 01',
    footerText: '限定 ___ 体',
    hcColorway: '1期カラー',
    hcMaterial: 'ソフビ製 (PVC)',
    hcAgeNote: '対象年齢15歳以上 / ADULT COLLECTORS 15+',
    hcCautionBody:
      '小さな部品があります。誤飲・窒息の危険がありますので小さなお子様には与えないでください。高温多湿・直射日光を避けて保管してください。',
    hcStampTop: 'LIMITED EDITION',
    hcStampBottom: 'ソフビ',
    hcStampCenter: '限定',
  },
  'zh-TW': {
    studios: ['台北軟膠工房', '怪獸製造所', '昭和玩具堂', '九龍軟膠社', '玩具基地', '暗黑軟膠館'],
    toys: ['丸獸王', '鬼牙獸', '毒龍丸', '怪獸ドン', '魔神丸', '牙龍獸', '赤鬼丸'],
    titleFont: 'Noto Sans TC',
    kanjiFont: 'Noto Serif TC',
    creditsLabels: { toy: '品牌:', char: '角色:', series: '系列:' },
    seriesVal: '閃卡貼紙 01',
    footerText: '限量 ___ 體',
    hcColorway: '初版配色',
    hcMaterial: '軟膠 (PVC)',
    hcAgeNote: '適用年齡15歲以上 / ADULT COLLECTORS 15+',
    hcCautionBody: '本產品含細小零件，請勿讓幼童放入口中以免誤食。請避免陽光直射與高溫環境，以防軟膠變形。',
    hcStampTop: 'LIMITED EDITION',
    hcStampBottom: '原創軟膠玩具',
    hcStampCenter: '限定',
  },
  'zh-CN': {
    studios: ['上海软胶工坊', '怪兽制造所', '昭和玩具堂', '胶玩研究所', '暗黑软胶馆', '东京胶玩社'],
    toys: ['丸兽王', '鬼牙兽', '毒龙丸', '怪兽王', '魔神丸', '牙龙兽', '赤鬼丸'],
    titleFont: 'Noto Serif SC',
    kanjiFont: 'Noto Serif SC',
    creditsLabels: { toy: '品牌:', char: '角色:', series: '系列:' },
    seriesVal: '闪卡贴纸 01',
    footerText: '限量 ___ 体',
    hcColorway: '初版配色',
    hcMaterial: '软胶 (PVC)',
    hcAgeNote: '适用年龄15岁以上 / ADULT COLLECTORS 15+',
    hcCautionBody: '本产品含细小零件，请勿让幼童放入口中以免误食。请避免阳光直射与高温环境，以防软胶变形。',
    hcStampTop: 'LIMITED EDITION',
    hcStampBottom: '原创软胶玩具',
    hcStampCenter: '限定',
  },
  ko: {
    studios: ['서울 소프비 공방', '괴수 제작소', '쇼와 토이 랩', '홍대 비닐 클럽', '도쿄 소프비'],
    toys: ['마루곤', '바케돈', '도쿠라', '오니잔', '괴수몬', '갸오론', '만다몬'],
    titleFont: 'Black Han Sans',
    kanjiFont: 'Noto Serif KR',
    creditsLabels: { toy: '제작:', char: '캐릭터:', series: '시리즈:' },
    seriesVal: '프리즘 씰 01',
    footerText: '한정 ___ 체',
    hcColorway: '1기 컬러',
    hcMaterial: '소프비 (PVC)',
    hcAgeNote: '사용연령 15세 이상 / ADULT COLLECTORS 15+',
    hcCautionBody:
      '작은 부품이 포함되어 있으므로 어린이의 손이 닿지 않는 곳에 보관하세요. 직사광선과 고온을 피해 보관하세요.',
    hcStampTop: 'LIMITED EDITION',
    hcStampBottom: '소프비 아트토이',
    hcStampCenter: '한정',
  },
  th: {
    studios: ['บางกอก ซอฟบี', 'ไคจู สตูดิโอ', 'โรงงานไวนิล', 'โชวะ ทอยส์', 'โตเกียว ซอฟบี'],
    toys: ['มารุกอน', 'บาเคดอน', 'โอนิซัน', 'ไคจูมอน', 'โดคุระ', 'มันดามอน'],
    titleFont: 'Kanit',
    kanjiFont: 'Chonburi',
    creditsLabels: { toy: 'สตูดิโอ:', char: 'ตัวละคร:', series: 'ซีรีส์:' },
    seriesVal: 'สติกเกอร์โฮโล 01',
    footerText: 'จำนวนจำกัด ___',
    hcColorway: 'สีรุ่นแรก',
    hcMaterial: 'ซอฟบี (PVC)',
    hcAgeNote: 'สำหรับนักสะสมอายุ 15 ปีขึ้นไป / AGES 15+',
    hcCautionBody: 'มีชิ้นส่วนขนาดเล็ก ควรเก็บให้พ้นมือเด็กเล็ก หลีกเลี่ยงแสงแดดและความร้อนสูงเพื่อป้องกันซอฟบีเสียรูป',
    hcStampTop: 'LIMITED EDITION',
    hcStampBottom: 'ซอฟบี อาร์ตทอย',
    hcStampCenter: 'พิเศษ',
  },
};

function generateSofubiIdentity(langOpt) {
  const lang = langOpt || (typeof studioLang !== 'undefined' ? studioLang : 'en');
  const locData = LOCALIZED_SOFUBI_DATA[lang] || LOCALIZED_SOFUBI_DATA.en;

  let studioName = '';
  let toyName = '';

  if (lang === 'en' || !locData.studios) {
    let pre = pickRand(SOFUBI_STORE_PREFIX);
    let suf = pickRand(SOFUBI_STORE_SUFFIX);
    let guard = 0;
    while (
      guard++ < 15 &&
      ((pre.includes('BASE') && suf.includes('BASE')) ||
        (pre === 'KAIJU' && suf === 'SOFT VINYL') ||
        (pre === 'SECRET' && suf === 'BASE'))
    ) {
      pre = pickRand(SOFUBI_STORE_PREFIX);
      suf = pickRand(SOFUBI_STORE_SUFFIX);
    }
    studioName = `${pre} ${suf}`;

    let tPre = pickRand(SOFUBI_TOY_PREFIX);
    let tSuf = pickRand(SOFUBI_TOY_SUFFIX);
    guard = 0;
    while (
      guard++ < 15 &&
      (tPre === tSuf ||
        tPre.endsWith(tSuf[0]) ||
        (tPre === 'TENGU' && tSuf.length > 2) ||
        (tPre + tSuf).length > 8)
    ) {
      tPre = pickRand(SOFUBI_TOY_PREFIX);
      tSuf = pickRand(SOFUBI_TOY_SUFFIX);
    }
    toyName = `${tPre}${tSuf}`;
  } else {
    studioName = pickRand(locData.studios);
    toyName = pickRand(locData.toys);
  }

  return {
    lang,
    studioName,
    toyName,
    titleFont: locData.titleFont,
    kanjiFont: locData.kanjiFont,
    creditsLabels: locData.creditsLabels,
    seriesVal: locData.seriesVal,
    qrUrl: 'https://instagram.com/',
    qrCaption: '',
    eggCaption: `${studioName} • ${locData.seriesVal}`,
    footerText: locData.footerText,
    hcColorway: locData.hcColorway,
    hcMaterial: locData.hcMaterial,
    hcAgeNote: locData.hcAgeNote,
    hcCautionBody: locData.hcCautionBody,
    hcStampTop: locData.hcStampTop,
    hcStampBottom: locData.hcStampBottom,
    hcStampCenter: locData.hcStampCenter,
  };
}

const INITIAL_IDENTITY = {
  ...LOCALIZED_SOFUBI_DATA.en,
  lang: 'en',
  studioName: 'BAD PULL TOYS',
  toyName: 'KUBI',
  eggCaption: 'BAD PULL TOYS',
  qrUrl: 'https://www.instagram.com/badpulltoys/',
  qrCaption: '@badpulltoys',
};

const NEUTRAL_IDENTITY = {
  ...LOCALIZED_SOFUBI_DATA.en,
  lang: 'en',
  studioName: 'YOUR STUDIO',
  toyName: 'SEAL 01',
  eggCaption: '',
  qrUrl: 'https://instagram.com/',
  qrCaption: '',
};

// Default sample monster head
const DEFAULT_SAMPLE_HEAD_URI = 'data:image/png;base64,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Jtf37m3coaFfZ9ihW2dVKMyb2tXl5jdOY+fh6ms1lmhuyKrr49bz8AIDHnv6+92SmdBh3KKoqLcuxqfv5ecmTrCOYLL9tgD//4XstUOWe1+fjrElTq1nystgaNVklT2TeLGVzSsrWKzx5PvgJTFonHH7sX//f7KyshrP30gcNAD/AGj1rPOq83l5ee/STjeQrq2v2wAA/39//3O0rWf0qW7f8IvvuwD/eHS5///1pRWx/5gLPP9/////fwB/fwB//x+0tBP5lp1hsL2tz/8AAP8A/9qt2NWx2QCqVbEumrNIpq5YsplmzJitr4Gopbya0P8AVf9/f/+qqv//M+Hat9KNkQAAABIKN8Zcje7u7qI1apkzZ/7lBnAmWdaSkTAWRK+zx+skTYstYk0bTMxkkPL281v3pXqEohkROrlThvo3/VIkUs14kBXF3iUSPK1Gev7+/i8mTPfaD3J4l2T7rIEqXrVNgZNEdacYPXM1ZUhHazI1V2ZpilVWeOi3T6mtw/DIMv7zA1E3VZKXrhfJ4SYMOrV5g5ZldISLpxwYQeOZmDEmM60bQt2jb4labtmces/98PlG/G5JY/fTJfusCMfI00/0nfz+/aWnutQhSs+3E4/9yfsr/eGqZ/v9/FVGLKpzfHhTaWlXKS0JSHeBnejKDmVEW/DX8a2YGfdX+9LU20c5ME4SPCjH5FAXbA/T5Kz92HAUO4t2JXdlJvdn+vb9+7P77pAZQzw7YvaH+f22BfHH8/O39FXXmPn+/F1ihPd3+vj+/BAGQVDIkSlHVlrrofSn9vWW96Rsedrb4tH+/ZyhuLzB0fT9+5IXPBwlREy3irqkFm8YQ7b//3IkjZmFHLyBh/HDRTNnZM0z2FfkncSrFdvDD0iog4WFmzd3bFpdgTuGckU7ZZQmp03X7GQzXcgeRnAah0KYe6gpuDwxMCxWXC654uOtW6WLG9L+0jLV7dH67jKn1d2XbUsAAAEAdFJOU//x//3+/v/8//////+h/P////z1/xT//ghh/wL//v//oP//BQH8//7//v///v7/ZP//DQID/v8BlAgC//8NAQIEcaKbAwMHA/8CAgICAxgFpwIFZKYDIVGFBXCiYwMCAwX//gD///7////////+//////7+/////////v//Bf///v7////////////////////+///////////////6///////6Lf////3//07///////////7///7///3//vv/////rvz//////v/+jv//bv////7////+Bv//zv///v//BP////////7////////////9//////////7//wb+0P65WD0dAAEAAElEQVR42uz9eXQU57k3ioo4kEDA4NjO9rQdD7GTk+Rk58veJ3uf6a7vW9931vruOWvddde9/937x12rVU0PVXJ3tVJFydUDLTUtgSw1SLJmWQqTFNDgoBDADkNAibPhbKZs7JjRYQiDOTiBYPuzvb3v+zzv+9bQXd1d3WohgalEWLSE1FX1q2f8Pb+nqnruH49Wb9y4f3nN2j9sevfhgUgksnHjRvLqY7FY9f3jXj2q5v5bjFVvjax/f82l77949ODlyxuSyd0HBv5uK0DzPjLv43IWYfn4+pXzv3+wNglHLTk2bNiQPLD7mUMElU/eh+Z9XM4WLGu+feYyReTlywSdAFCCzZGRefsPV9+3mvdxOSux5XtbHz6IqDx47UZT5+n4sdsEm7VoNpPJF96ObCSo/GyGkBmLvfMZO955553Y/QfgPi45Mv6n6v9MUHj56I1LnQI7lI+J+axlx7yBzzfOiD8nkHws+7UnSa51H5z3cQkWa8m8DckXmwT70XT7IEfmhgcHnnl8K/nWdyr6az+D/2w8fPjxw4+Tg/wHDvza34PlvA+cL7gfj0UerE0eI0bSCkvyl9OXzjB3XruhdoQkQRtJJBqbPh5j32Kfbj10aMm8gd27R+ixe/eBgciSJYcOHeLf+4/3TecXGJf/4w6CvGxzicjsPHb9KLeZG5Iju0/GMEsq+/ifYu/9H/zz/SfnASKNaAFKALW1ScDnwOcnT57caAHyfXB+8XAZqz45j6DiNANjNxw6hSUYUKXp+pnLxzFVJ0nQyJJY2Sbz0dhjDGaPRcBIQsZPfir86OPHj9fWshIVojMJ6IxEDnNMfnYfmV88XEZeIJk4TXm6r7QGyDE8Mapb/Lpy7MWjzKMnBw5tLadqFPsMYtPY1q2PRw7sNmxkkmRb125cv3Ts2LGPL12/feboweO8gIqI3T1AHPvWrVDg/9F9o/mFs5fJ2uQZBKFypTVBYJkItLae3feRzas/wtKgDSMDW0v15bHY30M0efhxEkyOoEEE43j84JnrHx+zBbXSD44RdGJ5n8e1JHo4EPkc86H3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';
const DEFAULT_SAMPLE_HEADS = {
  defaultHead: DEFAULT_SAMPLE_HEAD_URI,
  wanyudo: DEFAULT_SAMPLE_HEAD_URI,
  ouni: DEFAULT_SAMPLE_HEAD_URI,
  tengu: DEFAULT_SAMPLE_HEAD_URI,
};
