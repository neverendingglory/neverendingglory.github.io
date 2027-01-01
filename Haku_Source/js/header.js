'use strict';
// All dimensions are millimetres in the folded face, measured from the score.

// Interchangeable sofubi colourway label presets (v40.57)
// Curated sofubi header archetypes (visual styling only — preserves bag width, punch & staples — v40.74)
const HEADER_SHOWCASE_PRESETS = [
  {
    id: 'bullmark70s',
    label: '70s Bullmark|70年代レトロ|70年代復古|70年代复古|70년대 레트로|เรโทรยุค 70',
    patch: {
      hcDesign42: 'retro',
      hcShape: 'arched',
      hcTitleWarp: 'arch',
      hcFont42: 'Alfa Slab One',
      hcTitleStyle42: 'shadow',
      hcFrameStyle42: 'double',
      hcGroundFx42: 'sunburst',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'burst',
      hcArtKeyline42: true,
      hcRisoMode: false,
      hcAgedCard: true,
      hcStampMode: 'front',
      hcPaper42: '#f4e6c4',
      hcInk42: '#c92a22',
      hcAccent42: '#1b2b4a',
      hcBackTheme: 'washi',
    },
  },
  {
    id: 'indieRiso',
    label: 'Indie Riso Pulp|リソ風パルプ|孔版復古紙|孔版复古纸|리소 펄프|ริโซพัลป์',
    patch: {
      hcDesign42: 'scene',
      hcShape: 'notched',
      hcTitleWarp: 'wave',
      hcFont42: 'Dela Gothic One',
      hcTitleStyle42: 'keyline',
      hcFrameStyle42: 'single',
      hcGroundFx42: 'halftone',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'none',
      hcArtKeyline42: false,
      hcRisoMode: true,
      hcAgedCard: true,
      hcStampMode: 'front',
      hcPaper42: '#efe6d0',
      hcInk42: '#1d1b18',
      hcAccent42: '#d93829',
      hcBackTheme: 'washi',
    },
  },
  {
    id: 'minimalMark',
    label: 'Minimal Mark|ミニマル印|極簡品牌標|极简品牌标|미니멀 마크|มินิมอล',
    patch: {
      hcDesign42: 'mark',
      hcShape: 'rect',
      hcTitleWarp: 'none',
      hcFont42: 'Montserrat',
      hcTitleStyle42: 'clean',
      hcFrameStyle42: 'single',
      hcGroundFx42: 'none',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'none',
      hcArtKeyline42: false,
      hcRisoMode: false,
      hcAgedCard: false,
      hcStampMode: 'none',
      hcPaper42: null,
      hcBackTheme: 'white',
    },
  },
  {
    id: 'panoramicBanner',
    label: 'Panoramic|パノラマ帯|全景橫幅|全景横幅|파노라마|พาโนรามา',
    patch: {
      hcDesign42: 'panoramic',
      hcShape: 'rect',
      hcTitleWarp: 'bulge',
      hcFont42: 'Anton',
      hcTitleStyle42: 'chrome',
      hcFrameStyle42: 'double',
      hcGroundFx42: 'none',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'none',
      hcArtKeyline42: false,
      hcRisoMode: false,
      hcAgedCard: false,
      hcStampMode: 'none',
      hcPaper42: '#16161a',
      hcInk42: '#e5b83b',
      hcAccent42: '#c92c24',
      hcBackTheme: 'sumi',
    },
  },
  {
    id: 'kaijuCrest',
    label: 'Kaiju Crest|怪獣クレスト|怪獸冠飾|怪兽冠饰|괴수 크레스트|ทรงไคจู',
    patch: {
      hcDesign42: 'variant',
      hcShape: 'kaiju-crest',
      hcTitleWarp: 'arch',
      hcFont42: 'Dela Gothic One',
      hcTitleStyle42: 'gold',
      hcFrameStyle42: 'corners',
      hcGroundFx42: 'sunburst',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'circle',
      hcArtKeyline42: true,
      hcRisoMode: false,
      hcAgedCard: false,
      hcStampMode: 'front',
      hcPaper42: '#152338',
      hcInk42: '#f2c14e',
      hcAccent42: '#e03c31',
      hcBackTheme: 'match',
    },
  },
  {
    id: 'scallopedCollector',
    label: 'Scalloped|雲縁コレクター|雲邊典藏|云边典藏|스캘럽|ขอบหยัก',
    patch: {
      hcDesign42: 'variant',
      hcShape: 'scalloped',
      hcTitleWarp: 'none',
      hcFont42: 'Noto Serif JP',
      hcTitleStyle42: 'keyline',
      hcFrameStyle42: 'wagara',
      hcGroundFx42: 'halftone',
      hcTategakiBand42: 'right',
      hcArtBadge42: 'arch',
      hcArtKeyline42: false,
      hcRisoMode: true,
      hcAgedCard: false,
      hcStampMode: 'none',
      hcPaper42: '#f7efe0',
      hcInk42: '#8e1616',
      hcAccent42: '#1d1b18',
      hcBackTheme: 'washi',
    },
  },
];

function buildSafeHeaderShufflePatch(cur = card) {
  const designs = ['mark', 'scene', 'retro', 'variant', 'panoramic'];
  const shapes = ['rect', 'arched', 'scalloped', 'notched', 'kaiju-crest', 'ema-gable', 'torii-wing', 'kumo-crest', 'pill-soft'];
  const warps = ['none', 'arch', 'wave', 'bulge'];
  const titleStyles = ['auto', 'keyline', 'shadow', 'gold', 'chrome', 'sunset'];
  const frameStyles = ['auto', 'single', 'double', 'wagara', 'corners'];
  const groundFxList = ['none', 'sunburst', 'halftone', 'sashiko'];
  const artBadges = ['none', 'circle', 'burst', 'arch'];
  const backThemes = ['match', 'washi', 'white', 'sumi'];
  const palettes = [
    { hcPaper42: null },
    { hcPaper42: '#f4e6c4', hcInk42: '#c92a22', hcAccent42: '#1b2b4a' },
    { hcPaper42: '#16161a', hcInk42: '#e5b83b', hcAccent42: '#c92c24' },
    { hcPaper42: '#152338', hcInk42: '#f2c14e', hcAccent42: '#e03c31' },
    { hcPaper42: '#efe6d0', hcInk42: '#1d1b18', hcAccent42: '#8e1616' },
    { hcPaper42: '#23162b', hcInk42: '#f5d26b', hcAccent42: '#e33b6c' },
  ];
  const pickOther = (arr, currentVal) => {
    const pool = arr.filter((v) => v !== currentVal);
    return pool[Math.floor(Math.random() * pool.length)] || arr[0];
  };
  const pal = palettes[Math.floor(Math.random() * palettes.length)];
  return {
    hcDesign42: pickOther(designs, cur.hcDesign42),
    hcShape: pickOther(shapes, cur.hcShape),
    hcTitleWarp: warps[Math.floor(Math.random() * warps.length)],
    hcTitleStyle42: titleStyles[Math.floor(Math.random() * titleStyles.length)],
    hcFrameStyle42: frameStyles[Math.floor(Math.random() * frameStyles.length)],
    hcGroundFx42: groundFxList[Math.floor(Math.random() * groundFxList.length)],
    hcArtBadge42: artBadges[Math.floor(Math.random() * artBadges.length)],
    hcArtKeyline42: Math.random() < 0.45,
    hcRisoMode: Math.random() < 0.38,
    hcAgedCard: Math.random() < 0.35,
    hcBackTheme: backThemes[Math.floor(Math.random() * backThemes.length)],
    ...pal,
  };
}


// Named Header Card Template Library (v42.77) — 10 curated Japanese sofubi & print templates
// Styling-only patches: preserves physical dimensions, bag width, hang hole & staples.
const HEADER_NAMED_TEMPLATES42 = [
  {
    id: 'showa-marquee',
    group: 'showa',
    label: 'Shōwa Marquee|昭和看板|昭和看板|昭和看板|쇼와 간판|ป้ายโชวะ',
    patch: {
      hcTemplate42: 'showa-marquee',
      hcDesign42: 'retro',
      hcShape: 'arched',
      hcFont42: 'Alfa Slab One',
      hcTitleWarp: 'arch',
      hcTitleStyle42: 'shadow',
      hcTitleScale42: 112,
      hcFrameStyle42: 'double',
      hcGroundFx42: 'sunburst',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'burst',
      hcArtKeyline42: true,
      hcFlashBadge42: 'burst',
      hcFlashText42: 'NEW!',
      hcPriceTag42: '',
      hcRisoMode: false,
      hcAgedCard: true,
      hcStampMode: 'none',
      hcPaper42: '#F5E7C4',
      hcInk42: '#C92A22',
      hcAccent42: '#1A2D4A',
      hcBackTheme: 'washi',
    },
  },
  {
    id: 'tokusatsu-mag',
    group: 'showa',
    label: 'Tokusatsu Magazine|特撮見出し|特攝雜誌|特摄杂志|특촬 잡지|นิตยสารโทคุซัทสึ',
    patch: {
      hcTemplate42: 'tokusatsu-mag',
      hcDesign42: 'panoramic',
      hcShape: 'kaiju-crest',
      hcFont42: 'Dela Gothic One',
      hcTitleWarp: 'bulge',
      hcTitleStyle42: 'chrome',
      hcTitleScale42: 110,
      hcFrameStyle42: 'double',
      hcGroundFx42: 'sunburst',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'none',
      hcArtKeyline42: true,
      hcFlashBadge42: 'burst',
      hcFlashText42: '限定',
      hcPriceTag42: '¥4,800',
      hcPriceStyle42: 'lozenge',
      hcRisoMode: false,
      hcAgedCard: false,
      hcStampMode: 'none',
      hcPaper42: '#141724',
      hcInk42: '#F2C14E',
      hcAccent42: '#D92E28',
      hcBackTheme: 'sumi',
    },
  },
  {
    id: 'dagashiya-rack',
    group: 'showa',
    label: 'Dagashiya Rack|駄菓子屋台紙|雜貨店吊卡|杂货店吊卡|다가시야|แผงขนมโบราณ',
    patch: {
      hcTemplate42: 'dagashiya-rack',
      hcDesign42: 'scene',
      hcShape: 'notched',
      hcFont42: 'Anton',
      hcTitleWarp: 'wave',
      hcTitleStyle42: 'sunset',
      hcTitleScale42: 108,
      hcFrameStyle42: 'single',
      hcGroundFx42: 'halftone',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'none',
      hcArtKeyline42: true,
      hcFlashBadge42: 'ribbon',
      hcFlashText42: 'SOFUBI',
      hcPriceTag42: '¥3,500',
      hcPriceStyle42: 'circle',
      hcRisoMode: true,
      hcAgedCard: true,
      hcStampMode: 'none',
      hcPaper42: '#F7ECC4',
      hcInk42: '#D93829',
      hcAccent42: '#183066',
      hcBackTheme: 'washi',
    },
  },
  {
    id: 'kawaraban',
    group: 'traditional',
    label: 'Kawaraban Broadside|瓦版号外|瓦版號外|瓦版号外|가와라반|ใบปลิวเอโดะ',
    patch: {
      hcTemplate42: 'kawaraban',
      hcDesign42: 'retro',
      hcShape: 'rect',
      hcFont42: 'Yuji Boku',
      hcTitleWarp: 'none',
      hcTitleStyle42: 'keyline',
      hcTitleScale42: 105,
      hcFrameStyle42: 'wagara',
      hcGroundFx42: 'none',
      hcTategakiBand42: 'right',
      hcArtBadge42: 'none',
      hcArtKeyline42: false,
      hcFlashBadge42: 'seal',
      hcFlashText42: '号外',
      hcPriceTag42: '',
      hcRisoMode: false,
      hcAgedCard: true,
      hcStampMode: 'none',
      hcPaper42: '#F2E7CF',
      hcInk42: '#1C1917',
      hcAccent42: '#A9261D',
      hcBackTheme: 'washi',
    },
  },
  {
    id: 'shrine-ema',
    group: 'traditional',
    label: 'Shrine Ema Plaque|絵馬奉納|神社繪馬|神社绘马|신사 에마|ป้ายศาลเจ้าเอมะ',
    patch: {
      hcTemplate42: 'shrine-ema',
      hcDesign42: 'variant',
      hcShape: 'ema-gable',
      hcFont42: 'Noto Serif JP',
      hcTitleWarp: 'arch',
      hcTitleStyle42: 'gold',
      hcTitleScale42: 100,
      hcFrameStyle42: 'corners',
      hcGroundFx42: 'none',
      hcTategakiBand42: 'right',
      hcArtBadge42: 'arch',
      hcArtKeyline42: false,
      hcFlashBadge42: 'seal',
      hcFlashText42: '奉納',
      hcPriceTag42: '',
      hcRisoMode: false,
      hcAgedCard: true,
      hcStampMode: 'none',
      hcPaper42: '#EFE2C6',
      hcInk42: '#7A2018',
      hcAccent42: '#9E7F40',
      hcBackTheme: 'washi',
    },
  },
  {
    id: 'noren-curtain',
    group: 'traditional',
    label: 'Noren Curtain|暖簾印|暖簾印|暖帘印|노렌|ม่านโนเร็น',
    patch: {
      hcTemplate42: 'noren-curtain',
      hcDesign42: 'mark',
      hcShape: 'rect',
      hcFont42: 'Yuji Boku',
      hcTitleWarp: 'none',
      hcTitleStyle42: 'clean',
      hcTitleScale42: 104,
      hcFrameStyle42: 'double',
      hcGroundFx42: 'sashiko',
      hcTategakiBand42: 'left',
      hcArtBadge42: 'none',
      hcArtKeyline42: false,
      hcFlashBadge42: 'none',
      hcPriceTag42: '',
      hcRisoMode: false,
      hcAgedCard: true,
      hcStampMode: 'front',
      hcPaper42: '#142B44',
      hcInk42: '#F4EEE0',
      hcAccent42: '#C9A864',
      hcBackTheme: 'match',
    },
  },
  {
    id: 'wonfes-drop',
    group: 'modern',
    label: 'WonFes Drop|ワンフェス限定|展會限定|展会限定|원페스 드롭|รุ่นงานวันเฟส',
    patch: {
      hcTemplate42: 'wonfes-drop',
      hcDesign42: 'variant',
      hcShape: 'pill-soft',
      hcFont42: 'Anton',
      hcTitleWarp: 'none',
      hcTitleStyle42: 'keyline',
      hcTitleScale42: 108,
      hcFrameStyle42: 'single',
      hcGroundFx42: 'none',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'circle',
      hcArtKeyline42: true,
      hcFlashBadge42: 'ribbon',
      hcFlashText42: '1ST RUN',
      hcPriceTag42: '¥6,500',
      hcPriceStyle42: 'lozenge',
      hcRisoMode: false,
      hcAgedCard: false,
      hcStampMode: 'none',
      hcPaper42: '#18181B',
      hcInk42: '#F5EFE2',
      hcAccent42: '#C83728',
      hcBackTheme: 'sumi',
    },
  },
  {
    id: 'gallery-monograph',
    group: 'modern',
    label: 'Gallery Monograph|画廊標本|藝廊標本|画廊标本|갤러리 모노그래프|แกลเลอรี',
    patch: {
      hcTemplate42: 'gallery-monograph',
      hcDesign42: 'mark',
      hcShape: 'rect',
      hcFont42: 'Cormorant Garamond',
      hcTitleWarp: 'none',
      hcTitleStyle42: 'clean',
      hcTitleScale42: 96,
      hcFrameStyle42: 'double',
      hcGroundFx42: 'none',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'none',
      hcArtKeyline42: false,
      hcFlashBadge42: 'none',
      hcPriceTag42: '',
      hcRisoMode: false,
      hcAgedCard: false,
      hcStampMode: 'front',
      hcPaper42: '#F6F0E4',
      hcInk42: '#1D1B18',
      hcAccent42: '#9E7F40',
      hcBackTheme: 'washi',
    },
  },
  {
    id: 'zine-riso',
    group: 'modern',
    label: 'Zine Risograph|リソ豆本|孔版小誌|孔版小志|리소 진|ริโซซีน',
    patch: {
      hcTemplate42: 'zine-riso',
      hcDesign42: 'retro',
      hcShape: 'notched',
      hcFont42: 'Dela Gothic One',
      hcTitleWarp: 'wave',
      hcTitleStyle42: 'keyline',
      hcTitleScale42: 102,
      hcFrameStyle42: 'single',
      hcGroundFx42: 'halftone',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'circle',
      hcArtKeyline42: false,
      hcFlashBadge42: 'burst',
      hcFlashText42: 'GID',
      hcPriceTag42: '',
      hcRisoMode: true,
      hcAgedCard: true,
      hcStampMode: 'none',
      hcPaper42: '#F2E9D5',
      hcInk42: '#163554',
      hcAccent42: '#D93829',
      hcBackTheme: 'washi',
    },
  },
  {
    id: 'collab-split',
    group: 'modern',
    label: 'Collab Split|コラボ双頭|聯名雙標|联名双标|콜라보 스플릿|คอลแลบคู่',
    patch: {
      hcTemplate42: 'collab-split',
      hcDesign42: '',
      hcFrontLayout: 'split-banner',
      hcShape: 'scalloped',
      hcFont42: 'Montserrat',
      hcTitleWarp: 'none',
      hcTitleStyle42: 'gold',
      hcTitleScale42: 104,
      hcFrameStyle42: 'corners',
      hcGroundFx42: 'halftone',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'circle',
      hcArtKeyline42: true,
      hcFlashBadge42: 'ribbon',
      hcFlashText42: 'COLLAB ×',
      hcPriceTag42: '',
      hcRisoMode: false,
      hcAgedCard: false,
      hcStampMode: 'none',
      hcPaper42: '#1C1B22',
      hcInk42: '#E8C56E',
      hcAccent42: '#B8281D',
      hcBackTheme: 'sumi',
    },
  },
];

const HEADER_FLASH_PRESETS42 = ['NEW!', '限定', 'GID', '1ST RUN', 'SOFUBI'];
const HEADER_CUSTOM_TPL_KEYS42 = [
  'hcDesign42',
  'hcFrontLayout',
  'hcShape',
  'hcFont42',
  'hcTitleWarp',
  'hcTitleStyle42',
  'hcTitleScale42',
  'hcFrameStyle42',
  'hcGroundFx42',
  'hcTategakiBand42',
  'hcArtBadge42',
  'hcArtKeyline42',
  'hcFlashBadge42',
  'hcFlashText42',
  'hcPriceStyle42',
  'hcStockFinish42',
  'hcRisoMode',
  'hcAgedCard',
  'hcStampMode',
  'hcPaper42',
  'hcInk42',
  'hcAccent42',
  'hcBackTheme',
  'hcBackLayout',
  'hcBackStyle42',
];

function getCustomHeaderTemplates42() {
  const list = typeof readStudioPref === 'function' ? readStudioPref('customHeaderTemplates42', []) : [];
  return Array.isArray(list) ? list.filter((it) => it && typeof it.id === 'string' && it.patch) : [];
}

function saveCustomHeaderTemplate42(rawName, c = card) {
  const name = String(rawName || '').trim().slice(0, 32) || 'My Header';
  const patch = {};
  for (const k of HEADER_CUSTOM_TPL_KEYS42) {
    if (c[k] !== undefined) patch[k] = c[k];
  }
  const id = 'cust-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5);
  patch.hcTemplate42 = id;
  const next = [{ id, name, patch }, ...getCustomHeaderTemplates42()].slice(0, 24);
  if (typeof writeStudioPref === 'function') writeStudioPref('customHeaderTemplates42', next);
  return { id, name, patch };
}

function deleteCustomHeaderTemplate42(id) {
  const next = getCustomHeaderTemplates42().filter((it) => it.id !== id);
  if (typeof writeStudioPref === 'function') writeStudioPref('customHeaderTemplates42', next);
  return next;
}


const SOFUBI_COLOURWAY_PRESETS = [
  '1ST PAINTED',
  'GID · 蓄光',
  'CLEAR GLITTER',
  'MARBLED · マーブル',
  'BLANK UNPAINTED',
  'ONE-OFF · 一点物',
];

// Authentic Japanese A6 (148x105mm) Certificate of Authenticity (発行証明書) SVG generator (v40.65)
function renderAuthenticityCertificateSVG(s = stickers[ui.activeIdx], c = card, opts = {}) {
  const paper = '#f5eee0';
  const paperWell = '#ede3cf';
  const ink = '#211d1a';
  const inkSoft = '#5e5347';
  const stamp = '#c83728';
  const rule = '#bfb29a';
  const brand = ((c && c.brandLeft) || 'HAKU PRESS').trim().toUpperCase();
  const title = ((s && s.titleText) || 'MONSTER').trim();
  const jp = (s && s.jpName29 && s.jpName29 !== title ? s.jpName29 : (c && c.hcJP42) || '').trim();
  const colorway = ((c && c.hcColorway) || (s && s.colourway) || '1ST EDITION').trim();
  const edTotal = Math.max(1, parseInt(c && c.editionTotal, 10) || 25);
  const series = ((c && c.hcSeries42) || (c && c.backTitle) || 'SOFUBI RELEASE').trim();
  const artistName = String(opts.artistName ?? (c && c.coaArtist42) ?? '').trim();
  const issueDate = String(opts.issueDate ?? (c && c.coaDate42) ?? '').trim();
  const edNumRaw = String(opts.editionNumber ?? (c && c.coaNumber42) ?? '').trim();
  const edText = edNumRaw ? `${edNumRaw} / ${edTotal}` : `____ / ${edTotal}`;
  const rakGlyph = Array.from((c && c.rakkanText) || (s && s.kanjiText) || '箔')[0] || '箔';
  const borderMotif = (s && s.borderStyle) || 'web20';
  const fitFont = (str, base, min, maxUnits) => {
    const units = Array.from(str || '').reduce((acc, ch) => acc + (/[　-鿿＀-￯]/.test(ch) ? 1.55 : 1), 0);
    if (!units || units <= maxUnits) return base;
    return Math.max(min, Math.round((base * maxUnits) / units));
  };
  const brandFs = fitFont(brand, 42, 24, 24);
  const titleFs = fitFont(title, 84, 42, 16);
  const jpFs = fitFont(jp, 38, 24, 16);
  const seriesFs = fitFont(series, 30, 18, 14);
  const cwFs = fitFont(colorway, 30, 18, 14);
  const edFs = fitFont(edText, 36, 22, 11);
  const attestFs = fitFont(`This certifies that the accompanying soft-vinyl figure is an authentic limited release produced by ${brand}.`, 24, 17, 94);
  const patDef =
    typeof buildCutlerPatternDef === 'function'
      ? buildCutlerPatternDef('coa57-pat', borderMotif, ink, 'none', 18, 1.2)
      : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1480 1050" width="148mm" height="105mm">
    <title>Certificate of Authenticity · ${escXml(title)}</title>
    <defs>${patDef}</defs>
    <rect x="0" y="0" width="1480" height="1050" fill="${paper}"/>
    <rect x="44" y="44" width="1392" height="962" fill="none" stroke="${ink}" stroke-width="6"/>
    <rect x="58" y="58" width="1364" height="934" fill="none" stroke="${ink}" stroke-width="2"/>
    ${patDef ? '<rect x="59" y="59" width="1362" height="24" fill="url(#coa57-pat)" opacity="0.22"/><line x1="58" y1="83" x2="1422" y2="83" stroke="' + ink + '" stroke-width="2"/>' : ''}
    ${patDef ? '<rect x="59" y="967" width="1362" height="24" fill="url(#coa57-pat)" opacity="0.22"/><line x1="58" y1="967" x2="1422" y2="967" stroke="' + ink + '" stroke-width="2"/>' : ''}

    <!-- Header -->
    <text x="740" y="142" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="22" font-weight="700" letter-spacing="5" fill="${stamp}">CERTIFICATE OF AUTHENTICITY · 正規発行証明書</text>
    <text x="740" y="198" text-anchor="middle" font-family="'Cormorant Garamond', serif" font-size="${brandFs}" font-weight="700" letter-spacing="4" fill="${ink}">${escXml(brand)}</text>
    <line x1="160" y1="226" x2="1320" y2="226" stroke="${ink}" stroke-width="2.5"/>

    <!-- Specimen Title -->
    <text x="740" y="330" text-anchor="middle" font-family="'Anton', 'Dela Gothic One', serif" font-size="${titleFs}" letter-spacing="3" fill="${ink}">${escXml(title.slice(0, 32))}</text>
    ${jp ? `<text x="740" y="394" text-anchor="middle" font-family="'Yuji Boku', serif" font-size="${jpFs}" fill="${stamp}">${escXml(jp.slice(0, 22))}</text>` : ''}

    <!-- Details Ledger -->
    <rect x="140" y="444" width="1200" height="210" fill="${paperWell}" stroke="${ink}" stroke-width="2.5"/>
    <line x1="540" y1="444" x2="540" y2="654" stroke="${rule}" stroke-width="2"/>
    <line x1="940" y1="444" x2="940" y2="654" stroke="${rule}" stroke-width="2"/>
    <g text-anchor="middle">
      <text x="340" y="498" font-family="'IBM Plex Mono', monospace" font-size="20" font-weight="700" fill="${inkSoft}">SERIES · シリーズ</text>
      <text x="340" y="568" font-family="'IBM Plex Sans', sans-serif" font-size="${seriesFs}" font-weight="700" fill="${ink}">${escXml(series.slice(0, 26))}</text>

      <text x="740" y="498" font-family="'IBM Plex Mono', monospace" font-size="20" font-weight="700" fill="${inkSoft}">COLOURWAY · カラー</text>
      <text x="740" y="568" font-family="'IBM Plex Sans', sans-serif" font-size="${cwFs}" font-weight="700" fill="${stamp}">${escXml(colorway.slice(0, 26))}</text>

      <text x="1140" y="498" font-family="'IBM Plex Mono', monospace" font-size="20" font-weight="700" fill="${inkSoft}">EDITION · 限定番号</text>
      <text x="1140" y="568" font-family="'IBM Plex Mono', monospace" font-size="${edFs}" font-weight="700" fill="${ink}">${escXml(edText)}</text>
    </g>

    <!-- Attestation -->
    <text x="740" y="718" text-anchor="middle" font-family="'IBM Plex Sans', sans-serif" font-size="${attestFs}" fill="${inkSoft}">This certifies that the accompanying soft-vinyl figure is an authentic limited release produced by ${escXml(brand)}.</text>

    <!-- Signature, Date & Hanko Seal -->
    ${artistName ? `<text x="340" y="848" text-anchor="middle" font-family="'Cormorant Garamond', 'Yuji Boku', serif" font-size="${fitFont(artistName, 34, 20, 18)}" font-weight="700" fill="${ink}">${escXml(artistName.slice(0, 32))}</text>` : ''}
    <line x1="140" y1="866" x2="540" y2="866" stroke="${ink}" stroke-width="2"/>
    <text x="340" y="900" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="18" fill="${inkSoft}">ARTIST SIGNATURE · 作家署名</text>

    ${issueDate ? `<text x="760" y="848" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="26" font-weight="600" fill="${ink}">${escXml(issueDate.slice(0, 20))}</text>` : ''}
    <line x1="600" y1="866" x2="920" y2="866" stroke="${ink}" stroke-width="2"/>
    <text x="760" y="900" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="18" fill="${inkSoft}">DATE · 発行日</text>

    <g transform="translate(1080,842)">
      <circle cx="0" cy="0" r="40" fill="none" stroke="${stamp}" stroke-width="3.5"/>
      <line x1="-38" y1="-12" x2="38" y2="-12" stroke="${stamp}" stroke-width="2"/>
      <line x1="-38" y1="14" x2="38" y2="14" stroke="${stamp}" stroke-width="2"/>
      <text x="0" y="-24" text-anchor="middle" dominant-baseline="central" font-family="'IBM Plex Mono', monospace" font-size="13" font-weight="700" fill="${stamp}">CERT</text>
      <text x="0" y="1" text-anchor="middle" dominant-baseline="central" font-family="'Yuji Boku', serif" font-size="26" fill="${stamp}">検</text>
      <text x="0" y="25" text-anchor="middle" dominant-baseline="central" font-family="'IBM Plex Mono', monospace" font-size="12" font-weight="700" fill="${stamp}">A6</text>
    </g>
    <g transform="translate(1235,842)">
      <rect x="-54" y="-54" width="108" height="108" rx="3" fill="none" stroke="${stamp}" stroke-width="8"/>
      <rect x="-42" y="-42" width="84" height="84" rx="1" fill="none" stroke="${stamp}" stroke-width="2"/>
      <text x="0" y="5" text-anchor="middle" dominant-baseline="central" font-family="'Yuji Boku', serif" font-size="62" fill="${stamp}">${escXml(rakGlyph)}</text>
    </g>
  </svg>`;
}

function geometry42(c = card, d = getHeaderCardDims(), count = c.hcStapleCount ?? 2) {
  const w = d.w,
    h = d.h / 2,
    num = (key, f, min, max) => Math.max(min, Math.min(max, Number(c[key]) || f));
  const bag = num('hcBagWidth42', w, 30, 280),
    offset = num('hcHoleOffset42', 6.2, 2, 40),
    diameter = num('hcDiameter42', 6, 3, 12);
  const edge = num('hcEdge42', 4.5, 1, 30),
    crown = num('hcCrown42', 6, 3, 20);
  const positions = getStaplePositions(count).map(
    (v, i) => (w * num('hcPos' + count + '_' + i, v * 100, 1, 99)) / 100
  );
  const type = c.hcHoleType || 'none',
    path = (y) => buildHeaderHolePathD(type, w / 2, y, diameter);
  const top = Math.max(
    c.hcShape === 'kaiju-crest' || c.hcShape === 'ema-gable'
      ? 7.2
      : c.hcShape === 'arched' || c.hcShape === 'torii-wing'
        ? 6.6
        : 5.4,
    type === 'none' ? 0 : offset + (type === 'euro' ? 1.9 : diameter / 2) + 1.4
  );
  const bottom = h - Math.max(
    c.hcShape === 'scalloped' || c.hcShape === 'kumo-crest'
      ? 8.0
      : c.hcShape === 'kaiju-crest' || c.hcShape === 'pill-soft'
        ? 7.4
        : 6.6,
    positions.length ? edge + 2 : 0
  );
  return {
    w,
    h,
    bag,
    offset,
    diameter,
    crown,
    edge,
    positions,
    top,
    bottom,
    punch: path(offset),
    lower: path(h + offset),
  };
}
function hardware42(g) {
  const { w, h, crown, positions, edge } = g;
  return positions
    .flatMap((x) =>
      [edge, 2 * h - edge].map(
        (y) =>
          `<rect x="${x - crown / 2 - 1}" y="${y - 1.3}" width="${crown + 2}" height="2.6" fill="#30d496" fill-opacity=".3" stroke="#15775d" stroke-width=".15"/><path stroke="#15775d" stroke-width=".4" d="M${x - crown / 2} ${y}h${crown}"/>`
      )
    )
    .join('');
}
function inks42(c, s) {
  const base = getCardColors(s);
  if (c.hcDesign42 === 'mark' && !c.hcPaper42)
    return { baseBg: '#fffaf0', textCol: '#141414', gold: '#141414', accent: '#141414', patInk: '#141414' };
  if (!c.hcPaper42) return base;
  const hex = (v, f) => (/^#[0-9a-f]{6}$/i.test(v) ? v : f);
  return {
    ...base,
    baseBg: hex(c.hcPaper42, base.baseBg),
    gold: hex(c.hcInk42, base.gold),
    textCol: hex(c.hcInk42, base.textCol),
    accent: hex(c.hcAccent42, base.accent),
    patInk: hex(c.hcInk42, base.patInk),
  };
}
function flow42(raw, width, fs) {
  if (!raw) return [];
  const lines = [];
  for (const para of raw.split(/\r?\n/)) {
    let line = '';
    for (const ch of Array.from(para)) {
      if (line && measureSvgTextWidth(line + ch, 'Noto Sans JP', 400, fs, 0.05) > width) {
        const tail = Array.from(line);
        if (tail.length > 1 && (/[、。）」』！？，．]/.test(ch) || /[（「『]/.test(tail.at(-1)))) {
          const carry = tail.pop();
          lines.push(tail.join(''));
          line = carry;
        } else {
          lines.push(line);
          line = '';
        }
      }
      line += ch;
    }
    lines.push(line);
  }
  return lines;
}
function text42(str, x, y, w, fs, colour, align = 'middle', bold = 700, fontFam = null) {
  if (!str) return '';
  const clean = String(str);
  const hasCjk = /[\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(clean);
  const fam = fontFam || (hasCjk ? 'Noto Sans JP' : 'IBM Plex Sans');
  const stack =
    fam === 'IBM Plex Mono'
      ? `'IBM Plex Mono', 'Noto Sans JP', monospace`
      : fam === 'Montserrat'
        ? `'Montserrat', 'Dela Gothic One', 'Noto Sans JP', sans-serif`
        : fam === 'IBM Plex Sans'
          ? `'IBM Plex Sans', 'Noto Sans JP', 'Dela Gothic One', sans-serif`
          : `'${fam}', 'Dela Gothic One', 'Noto Sans JP', sans-serif`;
  const f = fitSvgTextToWidth(clean, fs, w, 0, Math.min(fs, 1.6), fam, bold);
  return `<text x="${x}" y="${y}" text-anchor="${align}" font-family="${stack}" font-size="${f.fontSize}" font-weight="${bold}" fill="${colour}" dominant-baseline="central"${f.textLengthAttr}>${escXml(clean)}</text>`;
}
function error42(x, y) {
  return text42('⚠  OVERFLOW', x, y, 30, 2.6, '#d34228');
}
function image42(url, x, y, w, h, crop = false, filterAttr = '') {
  if (!url || w <= 0 || h <= 0) return '';
  const pad = filterAttr ? Math.min(2.2, Math.min(w, h) * 0.1) : 0;
  return `<svg x="${(x - pad).toFixed(2)}" y="${(y - pad).toFixed(2)}" width="${(w + pad * 2).toFixed(2)}" height="${(h + pad * 2).toFixed(2)}" overflow="hidden"><image href="${escXml(url)}" x="${pad.toFixed(2)}" y="${pad.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" preserveAspectRatio="xMidYMid ${crop ? 'slice' : 'meet'}"${filterAttr}/></svg>`;
}
function front42(c, g, ink, art, name, maker, variant, issues, idPrefix = 'f42-', hFontOpt = null, kFontOpt = null, artKeyAttr = '', tateTextOpt = '', bleedMm = 0) {
  const { w, h, top, bottom } = g,
    H = bottom - top,
    b = Math.max(0, Number(bleedMm) || 0),
    mark = c.hcDesign42 === 'mark',
    retro = c.hcDesign42 === 'retro',
    panoramic = c.hcDesign42 === 'panoramic',
    scene = c.hcDesign42 === 'scene' || panoramic;
  const logo = getArtAsset(c.hcLogo42),
    collabLogo = getArtAsset(c.hcCollabLogo42),
    collabMaker = String(c.hcCollabMaker42 || '').trim(),
    hasCollab = Boolean(collabLogo || collabMaker),
    right = c.hcAlign42 === 'right',
    gap = c.hcStampMode === 'front' ? 16 : 0;
  const tateSide = c.hcTategakiBand42 || 'none';
  const tateStr = (tateTextOpt || c.hcJP42 || name || '').trim();
  const hasTate = tateSide !== 'none' && !!tateStr && H >= 12;
  const leftPad = 6 + (hasTate && tateSide === 'left' ? 8.2 : 0);
  const rightPad = 6 + gap + (hasTate && tateSide === 'right' ? 8.2 : 0);
  const availW = Math.max(20, w - leftPad - rightPad);
  const a = !mark && art && !scene ? Math.min(availW * 0.42, H * 1.4) : 0;
  const x = leftPad + (right ? 0 : a),
    width = Math.max(14, availW - a),
    cx = x + width / 2,
    y = top + H / 2;
  const pos = Math.max(-10, Math.min(10, Number(c.hcY42) || 0));
  const scale = Math.max(0.3, Math.min(1.8, Number(c.hcScale42) / 100 || 1));
  const artDx = Math.max(-12, Math.min(12, Number(c.hcArtX42) || 0));
  const artDy = Math.max(-12, Math.min(12, Number(c.hcArtY42) || 0));
  const jp = c.hcJP42 || '',
    title = !c.hcLang42 || c.hcLang42 === 'latin' ? name : jp || name;
  const secondary = c.hcLang42 === 'both' && jp ? name : '';
  const series = c.hcSeries42 || '';
  const risoOn = !!c.hcRisoMode;
  const warpMode = c.hcTitleWarp || 'none';
  const titleStyle = c.hcTitleStyle42 && c.hcTitleStyle42 !== 'auto' ? c.hcTitleStyle42 : mark ? 'clean' : 'auto';
  const shape = c.hcShape || 'rect';
  const artFocusX = a ? (right ? w - rightPad - a / 2 : leftPad + a / 2) + artDx : cx;
  const artFocusY = y + artDy;
  let svg = '';
  if (typeof buildHeaderGroundFxSVG === 'function') {
    svg += buildHeaderGroundFxSVG(idPrefix, c.hcGroundFx42 || 'none', w, h, ink, artFocusX, artFocusY, c, b);
  }
  if (scene && art) svg += image42(art, -b + artDx, artDy, w + b * 2, h + b, c.hcCrop42, '');
  if (panoramic) {
    const panoY = top + H * 0.54;
    svg += `<rect x="${-b}" y="0" width="${(w + b * 2).toFixed(2)}" height="${(top + 2).toFixed(2)}" fill="${ink.baseBg}" opacity=".92"/>`;
    svg += `<rect x="${-b}" y="${panoY.toFixed(2)}" width="${(w + b * 2).toFixed(2)}" height="${(h + b - panoY).toFixed(2)}" fill="${ink.baseBg}" opacity=".94"/>`;
    if (risoOn)
      svg += `<line x1="${(3.4 - b).toFixed(2)}" y1="${(panoY + 0.45).toFixed(2)}" x2="${(w + b - 2.6).toFixed(2)}" y2="${(panoY + 0.45).toFixed(2)}" stroke="#00A6A6" stroke-width="0.45" opacity="0.45"/>`;
    svg += `<line x1="${(3 - b).toFixed(2)}" y1="${panoY.toFixed(2)}" x2="${(w + b - 3).toFixed(2)}" y2="${panoY.toFixed(2)}" stroke="${ink.gold}" stroke-width="0.9"/>`;
  } else if (scene) {
    if (risoOn)
      svg += `<rect x="4.4" y="${(top + H * 0.47 + 0.35).toFixed(2)}" width="${w - 8}" height="${(H * 0.53).toFixed(2)}" fill="none" stroke="#00A6A6" stroke-width="0.4" opacity="0.42"/>`;
    svg += `<rect x="4" y="${(top + H * 0.47).toFixed(2)}" width="${w - 8}" height="${(H * 0.53).toFixed(2)}" fill="${ink.baseBg}" opacity=".92"/>`;
  }
  const defaultFrame = retro ? 'double' : 'none';
  if (typeof buildHeaderFrameSVG === 'function') {
    svg += buildHeaderFrameSVG(idPrefix, shape, w, h, ink, c.hcFrameStyle42 || 'auto', risoOn, c.pattern, defaultFrame);
  } else if (retro) {
    svg += `<path d="M2 2H${w - 2}V${h - 2}H2Z" fill="none" stroke="${ink.accent}" stroke-width="1.2"/>`;
  }
  if (c.hcDesign42 === 'variant' && !c.hcBlank42 && variant) {
    const bw = Math.min(width * 0.65, 27);
    svg +=
      '<rect x="' +
      (cx - bw / 2).toFixed(2) +
      '" y="' +
      (bottom - H * 0.23).toFixed(2) +
      '" width="' +
      bw.toFixed(2) +
      '" height="' +
      (H * 0.22).toFixed(2) +
      '" rx="0.6" fill="' +
      ink.accent +
      '"/>';
    svg += text42(variant, cx, bottom - H * 0.12, bw - 1.4, Math.min(2.8, H * 0.135), '#faf4e6', 'middle', 600, 'IBM Plex Mono');
  }
  if (a) {
    const size = Math.min(a - 1, H) * scale;
    const ax = (right ? w - rightPad - a / 2 : leftPad + a / 2) + artDx;
    const ay = y + artDy;
    if (size > H + 0.1 || size > a) issues.push('art');
    if (typeof buildHeaderArtBadgeSVG === 'function') {
      svg += buildHeaderArtBadgeSVG(idPrefix, c.hcArtBadge42 || 'none', ax, ay, size, ink);
    }
    svg += image42(art, ax - size / 2, ay - size / 2, size, size, c.hcCrop42, artKeyAttr);
  }
  const t = scene ? top + H * 0.47 : top,
    span = bottom - t;
  if (span < 9 || width < 14 || Math.abs(pos) > span * (c.hcDesign42 === 'variant' ? 0.04 : 0.085))
    issues.push('space');
  if (mark && hasCollab && typeof buildHeaderCollabLockupSVG42 === 'function') {
    svg += buildHeaderCollabLockupSVG42(cx, t + span * 0.48 + pos, width, span * 0.56, ink, logo, maker, collabLogo, collabMaker);
  } else if (mark && logo) svg += image42(logo, x, t + span * 0.18, width, span * 0.62);
  else {
    const mainStr = mark ? maker : title;
    const titleFont =
      typeof resolveHeaderTitleFont42 === 'function'
        ? resolveHeaderTitleFont42(c, mainStr, hFontOpt)
        : hFontOpt || findFont(c.hcFont42 || c.headFont || 'Anton', TITLE_FONTS);
    const titleScaleMul = Math.max(0.7, Math.min(1.3, (Number(c.hcTitleScale42) || 100) / 100));
    const titleFs = Math.min(14.5, span * (scene || c.hcDesign42 === 'variant' ? 0.31 : 0.38) * titleScaleMul);
    const titleY = t + span * (warpMode === 'arch' ? 0.46 : 0.42) + pos;
    svg +=
      typeof buildHeaderTitleSVG === 'function'
        ? buildHeaderTitleSVG(`${idPrefix}f42`, mainStr, cx, titleY, width, titleFs, titleFont, ink, warpMode, risoOn, titleStyle)
        : text42(mainStr, cx, titleY, width, titleFs, ink.gold, 'middle', 900, titleFont.family);
  }
  svg += text42(series, cx, t + span * 0.08, width, Math.min(2.5, span * 0.13), ink.textCol, 'middle', 600, 'IBM Plex Mono');
  const label = c.hcBlank42 || c.hcDesign42 === 'variant' ? '' : variant;
  const makerPair = !mark && hasCollab && !collabLogo ? [maker, collabMaker].filter(Boolean).join(' × ') : mark ? '' : maker;
  const details = [secondary, makerPair, label].filter(Boolean).join('  /  ');
  const band = c.hcBlank42 ? Math.min(23, width * 0.36) : 0;
  const detY = t + span * (c.hcDesign42 === 'variant' && label === '' && !c.hcBlank42 && variant ? 0.68 : 0.84);
  if (!mark && collabLogo && typeof buildHeaderCollabLockupSVG42 === 'function') {
    svg += buildHeaderCollabLockupSVG42(cx - band / 2, detY, width - band, Math.min(4.6, span * 0.22), ink, logo, maker, collabLogo, collabMaker);
  } else {
    svg += text42(
      details,
      cx - band / 2,
      detY,
      width - band,
      Math.min(2.6, span * 0.14),
      ink.textCol,
      'middle',
      700,
      'Montserrat'
    );
  }
  if (band)
    svg += `<rect x="${x + width - band}" y="${bottom - 4}" width="${band}" height="4" fill="white" stroke="${ink.gold}" stroke-width=".18"/>`;
  if (logo && !mark && !collabLogo) svg += image42(logo, x, t, Math.min(9, width * 0.2), span * 0.18);
  if (hasTate && typeof buildHeaderTategakiBandSVG === 'function') {
    svg += buildHeaderTategakiBandSVG(idPrefix, tateSide, g, ink, tateStr, kFontOpt);
  }
  return svg;
}
const block42 = [
  'Story',
  'Sculpt',
  'Paint',
  'Illustration',
  'Manufacturer',
  'Contact',
  'Edition',
  'Origin',
  'Material',
  'AgeNote',
  'CautionBody',
];
function order42(c) {
  return [...new Set([...(Array.isArray(c.hcOrder42) ? c.hcOrder42 : []), ...block42])].filter((k) =>
    block42.includes(k)
  );
}
function headerSideInset42(shape) {
  if (shape === 'torii-wing') return 8.4;
  if (shape === 'notched' || shape === 'kaiju-crest' || shape === 'pill-soft') return 7.4;
  if (shape === 'arched' || shape === 'scalloped' || shape === 'ema-gable' || shape === 'kumo-crest') return 6.6;
  return 6.0;
}

const BLOCK_MICRO_LABELS42 = {
  Sculpt: ['SCULPT', '原型'],
  Paint: ['PAINT', '彩色'],
  Illustration: ['ILLUST', '作画'],
  Manufacturer: ['MAKER', '製造'],
  Contact: ['CONTACT', '連絡'],
  Edition: ['EDITION', '版数'],
  Origin: ['ORIGIN', '原産'],
  Material: ['MATERIAL', '材質'],
  AgeNote: ['AGE', '年齢'],
  CautionBody: ['CAUTION', '注意'],
};

function trimHeaderEcologyText42(raw, ja) {
  const clean = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const maxLen = ja ? 92 : 175;
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const stop = ja
    ? Math.max(slice.lastIndexOf('。'), slice.lastIndexOf('！'), slice.lastIndexOf('？'))
    : Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '));
  if (stop >= Math.floor(maxLen * 0.45)) return slice.slice(0, stop + 1).trim();
  const sp = ja ? maxLen - 1 : slice.lastIndexOf(' ');
  return (sp > 30 ? slice.slice(0, sp) : slice).trim().replace(/[,、;:]$/, '') + (ja ? '…' : '…');
}

function collectHeaderEcologyDraft42(st = stickers[ui.activeIdx], langOpt = null) {
  const ja = langOpt ? langOpt === 'ja' : studioLang === 'ja';
  const draft = { source: '', sourceLabel: '', story: '', origin: '', sculpt: '', paint: '', illustration: '' };
  if (!st) return draft;

  // 1. Active plate Field Guide / Monster Ecology profile
  if (st.monsterProfile43 && typeof guideLibrary48 === 'function' && typeof ecologyFor59 === 'function' && typeof ecologyText60 === 'function') {
    const profile = guideLibrary48(st.monsterProfile43);
    if (profile) {
      const baseTraits = typeof creatorTraits43 === 'function' ? creatorTraits43(st.builder20) : {};
      const traits = {
        ...(profile.observed || {}),
        ...Object.fromEntries(Object.entries(baseTraits).filter(([, v]) => v)),
        ...(profile.traits || {}),
      };
      const eco = ecologyFor59(traits, st.titleText, profile.ecology);
      const txt = ecologyText60(traits, eco, profile.power, ja);
      const firstPara = String(txt.body || '').split(/\n\s*\n/)[0] || txt.body || '';
      draft.story = trimHeaderEcologyText42(firstPara, ja);
      draft.origin = String(txt.site || txt.label || '').trim();
      draft.source = 'field-guide';
      draft.sourceLabel = ja
        ? `フィールド図鑑・生態 (${txt.label || txt.site || ''})`
        : `Field Guide ecology (${txt.label || txt.site || ''})`;
    }
  }

  // 2. Saved Character Library record with ecology or biography
  if (!draft.story && typeof getCharacterLibrarySync86 === 'function') {
    const lib = getCharacterLibrarySync86();
    const titleLow = String(st.titleText || '').trim().toLowerCase();
    const match = lib.find(
      (item) =>
        item &&
        ((titleLow && String(item.name || '').trim().toLowerCase() === titleLow) ||
          (st.jpName29 && item.jpName && item.jpName === st.jpName29))
    );
    if (match) {
      const savedEco = typeof savedEcology60 === 'function' ? savedEcology60(match) : null;
      const acc = savedEco ? savedEco[ja ? 'ja' : 'en'] : null;
      if (acc && acc.body) {
        const firstPara = String(acc.body).split(/\n\s*\n/)[0] || acc.body;
        draft.story = trimHeaderEcologyText42(firstPara, ja);
        draft.origin = String(acc.site || acc.label || '').trim();
        draft.source = 'library-ecology';
        draft.sourceLabel = ja ? `保存済み生態 (${match.name})` : `Saved ecology (${match.name})`;
      } else if (match.bio) {
        draft.story = trimHeaderEcologyText42(match.bio, ja);
        draft.origin = String(match.folder || '').trim();
        draft.source = 'library-bio';
        draft.sourceLabel = ja ? `キャラクター図鑑 (${match.name})` : `Character Library (${match.name})`;
      }
    }
  }

  // 3. Built-in Monster Encyclopaedia fallback for stock characters
  if (!draft.story && typeof buildMonsterEncyclopaediaEntries87 === 'function') {
    const entries = buildMonsterEncyclopaediaEntries87();
    const titleLow = String(st.titleText || '').trim().toLowerCase();
    const hit = entries.find(
      (e) =>
        e &&
        ((titleLow && (String(e.name || '').trim().toLowerCase() === titleLow || String(e.enName || '').trim().toLowerCase() === titleLow)) ||
          (st.jpName29 && e.jpName === st.jpName29))
    );
    if (hit) {
      const bio = ja ? hit.bioJa || hit.bioEn : hit.bioEn || hit.bioJa;
      if (bio) {
        draft.story = trimHeaderEcologyText42(bio, ja);
        draft.origin = String(ja ? hit.originJa || hit.originEn || '' : hit.originEn || hit.originJa || '').trim();
        draft.source = 'encyclopaedia';
        draft.sourceLabel = ja ? `妖怪図鑑 (${hit.jpName || hit.name})` : `Encyclopaedia (${hit.name})`;
      }
    }
  }

  // 4. Seal reverse lore / backing card story fallback
  if (!draft.story) {
    const fallbackLore = String(st.uraLore || st.uraRumor || card.backStory || '').trim();
    if (fallbackLore) {
      draft.story = trimHeaderEcologyText42(fallbackLore, ja);
      draft.origin = String(st.uraOrigin || card.statOrigin || '').trim();
      draft.source = 'seal-lore';
      draft.sourceLabel = ja ? 'シール裏面テキスト' : 'Seal reverse notes';
    }
  }

  if (!draft.origin && (st.uraOrigin || card.statOrigin)) {
    draft.origin = String(st.uraOrigin || card.statOrigin || '').trim();
  }

  // Optional credit extraction from card.credits (never overwrites user fields)
  for (const row of card.credits || []) {
    const lbl = String(row.label || '').toLowerCase();
    const val = String(row.linkedTitle20 ? st.titleText : row.value || '').trim();
    if (!val) continue;
    if (!draft.sculpt && /sculpt|原型/.test(lbl)) draft.sculpt = val;
    else if (!draft.paint && /paint|彩色/.test(lbl)) draft.paint = val;
    else if (!draft.illustration && /illust|art|作画|イラスト/.test(lbl)) draft.illustration = val;
  }

  return draft;
}

function blocks42(c, g, ink, qr, issues, opts = {}) {
  const { w, top, bottom } = g,
    H = bottom - top,
    art = getArtAsset(c.hcRear42),
    sidePad = Number.isFinite(opts.sidePad) ? opts.sidePad : headerSideInset42(c.hcShape),
    reserve = art ? Math.min(24, w * 0.25) : 0;
  const left = +(sidePad + 0.6 + reserve).toFixed(2),
    rightReserve = sidePad + 0.6 + qr + (c.hcStampMode === 'back' ? 16 : 0),
    width = +(w - left - rightReserve).toFixed(2);
  const styleMode = c.hcBackStyle42 === 'plain' ? 'plain' : 'ledger';
  const showFooter = Boolean(c.hcSign42 || c.hcBackEdition42 || c.hcBackHanko42);
  const footerH = showFooter ? 6.2 : 0;
  const limit = +(bottom - footerH).toFixed(2);

  const entries = order42(c)
    .map((k) => ({
      key: k,
      val: String(c['hc' + k + (['Material', 'AgeNote', 'CautionBody'].includes(k) ? '' : '42')] || '').trim(),
    }))
    .filter((e) => e.val);

  if (width < 15 || limit - top < 4) {
    issues.push('copy');
    return error42(w / 2, g.h / 2);
  }

  const artSvg = image42(art, +(sidePad - 0.4).toFixed(2), top, Math.max(0, reserve - 1.2), H);

  const buildFooterSvg = () => {
    if (!showFooter) return '';
    let fSvg = '';
    const fy = +(limit + 0.7).toFixed(2);
    const fh = 5.1;
    let availW = width;
    const plate = opts.plate || stickers[ui.activeIdx] || stickers[0];
    const kFont = opts.kFont || findFont((plate && plate.kanjiFont) || 'Yuji Boku', KANJI_FONTS);

    if (c.hcBackHanko42 && availW >= 9) {
      const hs = 5.1;
      const hx = +(left + availW - hs).toFixed(2);
      const customRak = typeof getCardRakkanCustomUrl === 'function' ? getCardRakkanCustomUrl() : null;
      if (customRak) {
        fSvg += `<image href="${customRak}" x="${hx}" y="${fy}" width="${hs}" height="${hs}" preserveAspectRatio="xMidYMid meet"/>`;
      } else {
        const glyph = escXml((c.rakkanText || (plate && plate.kanjiText) || '箔').trim().slice(0, 2));
        fSvg += `<g id="${opts.idPrefix || ''}hc-back-hanko" transform="translate(${(hx + hs / 2).toFixed(2)},${(fy + hs / 2).toFixed(2)})">
          <rect x="${(-hs / 2).toFixed(2)}" y="${(-hs / 2).toFixed(2)}" width="${hs}" height="${hs}" rx="0.4" fill="#A9261D" stroke="#7A1811" stroke-width="0.22"/>
          <rect x="${(-hs / 2 + 0.5).toFixed(2)}" y="${(-hs / 2 + 0.5).toFixed(2)}" width="${(hs - 1).toFixed(2)}" height="${(hs - 1).toFixed(2)}" rx="0.2" fill="none" stroke="#FAF3E3" stroke-width="0.18"/>
          <text x="0" y="0.15" font-family="'${kFont.family}', 'Yuji Boku', serif" font-weight="${kFont.weight}" font-size="2.9" fill="#FAF3E3" text-anchor="middle" dominant-baseline="central">${glyph}</text>
        </g>`;
      }
      availW = +(availW - hs - 1.6).toFixed(2);
    }

    let curX = left;
    if (c.hcBackEdition42 && availW >= 18) {
      const edW = c.hcSign42 ? +Math.min(25, availW * 0.44).toFixed(2) : +Math.min(28, availW).toFixed(2);
      const edTotal = escXml((c.editionTotal || '50').trim() || '50');
      fSvg += `<g id="${opts.idPrefix || ''}hc-blk-edition">
        <rect x="${curX}" y="${fy}" width="${edW}" height="${fh}" rx="0.4" fill="none" stroke="${ink.gold}" stroke-width="0.28"/>
        <text x="${(curX + 1.6).toFixed(2)}" y="${(fy + fh * 0.54).toFixed(2)}" font-family="'IBM Plex Mono', 'Noto Sans JP', monospace" font-weight="700" font-size="1.55" fill="${ink.gold}" dominant-baseline="central">NO.</text>
        <line x1="${(curX + 5.8).toFixed(2)}" y1="${(fy + fh * 0.72).toFixed(2)}" x2="${(curX + edW - 7.8).toFixed(2)}" y2="${(fy + fh * 0.72).toFixed(2)}" stroke="${ink.textCol}" stroke-width="0.22" opacity="0.72"/>
        <text x="${(curX + edW - 1.4).toFixed(2)}" y="${(fy + fh * 0.54).toFixed(2)}" font-family="'IBM Plex Mono', 'Noto Sans JP', monospace" font-weight="700" font-size="1.6" fill="${ink.textCol}" text-anchor="end" dominant-baseline="central">/ ${edTotal}</text>
      </g>`;
      curX = +(curX + edW + 1.8).toFixed(2);
      availW = +(availW - edW - 1.8).toFixed(2);
    }

    if (c.hcSign42 && availW >= 12) {
      fSvg += `<g id="${opts.idPrefix || ''}hc-blk-sign">
        <rect x="${curX}" y="${fy}" width="${availW.toFixed(2)}" height="${fh}" rx="0.35" fill="#ffffff" fill-opacity="0.92" stroke="${ink.gold}" stroke-width="0.22"/>
        <text x="${(curX + 1.4).toFixed(2)}" y="${(fy + 1.35).toFixed(2)}" font-family="'IBM Plex Mono', 'Noto Sans JP', monospace" font-weight="600" font-size="1.1" fill="${ink.gold}" opacity="0.75">SIGN</text>
      </g>`;
    }
    return fSvg;
  };

  if (styleMode === 'plain' || !entries.length) {
    const rows = entries.map((e) => e.val);
    let fs = 2.35,
      lines = [];
    for (; fs >= 1.45; fs -= 0.15) {
      lines = flow42(rows.join('\n'), width, fs);
      if (lines.length * fs * 1.36 <= limit - top) break;
    }
    if (fs < 1.45) {
      issues.push('copy');
      return error42(w / 2, g.h / 2);
    }
    const textSvg = lines
      .map((l, i) => text42(l, left, top + fs * (0.7 + 1.36 * i), width, fs, ink.textCol, 'start', 400))
      .join('');
    return `<g data-hc-back-style="plain">${artSvg}${textSvg}${buildFooterSvg()}</g>`;
  }

  // Collector Ledger mode: micro-labels, smart 2-column pairing for short spec rows, and crisp hairline dividers
  const microLabelFor = (key, val) => {
    const pair = BLOCK_MICRO_LABELS42[key];
    if (!pair) return '';
    const isJa = /[\u3040-\u30ff\u3400-\u9fff]/.test(val) || studioLang === 'ja';
    return isJa ? pair[1] : pair[0];
  };

  const buildLedgerPlan = (fs, compactPairs) => {
    const lineH = fs * 1.38;
    const lblFs = Math.max(1.2, fs * 0.72);
    const items = [];
    let y = top;
    let prevWasStory = false;
    let i = 0;
    while (i < entries.length) {
      const e = entries[i];
      if (e.key === 'Story') {
        const lines = flow42(e.val, width, fs);
        items.push({ kind: 'story', y, lines, fs, lineH });
        y += lines.length * lineH + 1.1;
        prevWasStory = true;
        i++;
        continue;
      }
      if (prevWasStory) {
        items.push({ kind: 'rule', y: y - 0.55 });
        y += 0.65;
        prevWasStory = false;
      }
      const next = entries[i + 1];
      const lblA = microLabelFor(e.key, e.val);
      const canPair =
        compactPairs &&
        width >= 46 &&
        next &&
        next.key !== 'Story' &&
        next.key !== 'CautionBody' &&
        e.key !== 'CautionBody' &&
        e.val.length <= 22 &&
        next.val.length <= 22;
      if (canPair) {
        const halfW = (width - 2.4) / 2;
        const lblB = microLabelFor(next.key, next.val);
        items.push({
          kind: 'pair',
          y,
          fs,
          lblFs,
          lineH,
          a: { lbl: lblA, val: e.val, x: left, w: halfW },
          b: { lbl: lblB, val: next.val, x: left + halfW + 2.4, w: halfW },
        });
        y += lineH + 0.55;
        i += 2;
        continue;
      }
      const lblW = lblA ? Math.min(width * 0.28, Math.max(8.5, measureSvgTextWidth(lblA, 'IBM Plex Mono', 700, lblFs, 0.08) + 1.6)) : 0;
      const valW = Math.max(10, width - lblW);
      const lines = flow42(e.val, valW, fs);
      items.push({ kind: 'spec', y, lbl: lblA, lblW, valW, lines, fs, lblFs, lineH, key: e.key });
      y += lines.length * lineH + 0.55;
      i++;
    }
    return { items, endY: y - 0.4, fs };
  };

  let best = null;
  for (const compactPairs of [false, true]) {
    for (let fs = 2.3; fs >= 1.45; fs = +(fs - 0.14).toFixed(2)) {
      const plan = buildLedgerPlan(fs, compactPairs);
      if (plan.endY <= limit) {
        best = plan;
        break;
      }
    }
    if (best) break;
  }

  if (!best) {
    issues.push('copy');
    return error42(w / 2, g.h / 2);
  }

  let ledgerSvg = '';
  for (let idx = 0; idx < best.items.length; idx++) {
    const it = best.items[idx];
    if (it.kind === 'rule') {
      ledgerSvg += `<line x1="${left}" y1="${it.y.toFixed(2)}" x2="${(left + width).toFixed(2)}" y2="${it.y.toFixed(2)}" stroke="${ink.gold}" stroke-width="0.22" opacity="0.45"/>`;
    } else if (it.kind === 'story') {
      ledgerSvg += it.lines
        .map((ln, li) => text42(ln, left, +(it.y + it.fs * 0.62 + li * it.lineH).toFixed(2), width, it.fs, ink.textCol, 'start', 400))
        .join('');
    } else if (it.kind === 'pair') {
      const cy = +(it.y + it.fs * 0.62).toFixed(2);
      for (const col of [it.a, it.b]) {
        const lw = Math.min(col.w * 0.4, Math.max(7.2, measureSvgTextWidth(col.lbl, 'IBM Plex Mono', 700, it.lblFs, 0.06) + 1.3));
        const lFam = /[\u3040-\u30ff\u3400-\u9fff]/.test(col.lbl) ? 'Noto Sans JP' : 'IBM Plex Mono';
        ledgerSvg += text42(col.lbl, +col.x.toFixed(2), cy, lw - 0.6, it.lblFs, ink.gold, 'start', 700, lFam);
        ledgerSvg += text42(col.val, +(col.x + lw).toFixed(2), cy, Math.max(6, col.w - lw), it.fs, ink.textCol, 'start', 500);
      }
      if (idx < best.items.length - 1) {
        const ry = +(it.y + it.lineH + 0.22).toFixed(2);
        ledgerSvg += `<line x1="${left}" y1="${ry}" x2="${(left + width).toFixed(2)}" y2="${ry}" stroke="${ink.gold}" stroke-width="0.14" opacity="0.24"/>`;
      }
    } else if (it.kind === 'spec') {
      const firstCy = +(it.y + it.fs * 0.62).toFixed(2);
      if (it.lbl) {
        const lFam = /[\u3040-\u30ff\u3400-\u9fff]/.test(it.lbl) ? 'Noto Sans JP' : 'IBM Plex Mono';
        ledgerSvg += text42(it.lbl, left, firstCy, it.lblW - 0.8, it.lblFs, ink.gold, 'start', 700, lFam);
      }
      const vx = +(left + it.lblW).toFixed(2);
      ledgerSvg += it.lines
        .map((ln, li) => text42(ln, vx, +(it.y + it.fs * 0.62 + li * it.lineH).toFixed(2), it.valW, it.fs, ink.textCol, 'start', it.key === 'AgeNote' ? 700 : 400))
        .join('');
      if (idx < best.items.length - 1) {
        const ry = +(it.y + it.lines.length * it.lineH + 0.22).toFixed(2);
        ledgerSvg += `<line x1="${left}" y1="${ry}" x2="${(left + width).toFixed(2)}" y2="${ry}" stroke="${ink.gold}" stroke-width="0.14" opacity="0.24"/>`;
      }
    }
  }

  return `<g data-hc-back-style="ledger">${artSvg}${ledgerSvg}${buildFooterSvg()}</g>`;
}

// Collector Back Layout 1: Series Checklist (auto-lists all plates in stickers[] with pen checkboxes, v42.79)
function renderHeaderLineupBack42(c, g, ink, contentX, contentW, plate, opts = {}) {
  const { top, bottom } = g;
  const H = bottom - top;
  if (contentW < 24 || H < 12) return error42(contentX + contentW / 2, top + H / 2);
  const list = Array.isArray(stickers) && stickers.length ? stickers : [plate].filter(Boolean);
  const headStr = String(c.hcSeries42 || c.backTitle || 'SERIES LINEUP').trim().toUpperCase();
  const countStr = `${list.length} ${list.length === 1 ? 'FIGURE' : 'FIGURES'}`;
  const headY = +(top + 1.4).toFixed(2);
  const ruleY = +(top + 3.4).toFixed(2);
  const footStr = [c.hcMaterial || '', c.hcCopyright || `© ${c.hcMaker42 ?? c.brandLeft ?? ''}`].map((v) => v.trim()).filter(Boolean).join('  ·  ');
  const footReserve = footStr ? 3.2 : 0.6;
  const bodyTop = ruleY + 1.2;
  const bodyH = Math.max(4, bottom - footReserve - bodyTop);
  const maxItems = Math.min(list.length, 12);
  const cols = maxItems <= 4 || contentW < 52 ? 1 : maxItems <= 8 || contentW < 92 ? 2 : 3;
  const rows = Math.ceil(maxItems / cols);
  const colGap = 2.6;
  const colW = (contentW - colGap * (cols - 1)) / cols;
  const rowH = Math.min(4.6, bodyH / Math.max(1, rows));
  const fs = +Math.max(1.45, Math.min(2.35, rowH * 0.54)).toFixed(2);
  const boxSz = +Math.max(1.5, Math.min(2.3, fs * 0.92)).toFixed(2);

  let out = `<g data-hc-back-layout="lineup">`;
  out += text42(headStr, contentX, headY, contentW - 18, 2.1, ink.gold, 'start', 700, 'IBM Plex Mono');
  out += text42(countStr, +(contentX + contentW).toFixed(2), headY, 17, 1.75, ink.accent, 'end', 700, 'IBM Plex Mono');
  out += `<line x1="${contentX}" y1="${ruleY}" x2="${(contentX + contentW).toFixed(2)}" y2="${ruleY}" stroke="${ink.gold}" stroke-width="0.28" opacity="0.65"/>`;

  for (let i = 0; i < maxItems; i++) {
    const it = list[i];
    const ci = Math.floor(i / rows);
    const ri = i % rows;
    const x = +(contentX + ci * (colW + colGap)).toFixed(2);
    const cy = +(bodyTop + ri * rowH + rowH * 0.5).toFixed(2);
    const isActive = it === plate;
    const num = String(it.badgeNum || String(i + 1).padStart(2, '0')).trim();
    const nm = String(it.titleText || `Figure ${i + 1}`).trim();
    const labelTxt = `${num}  ${nm}`;
    out += `<rect x="${x}" y="${(cy - boxSz / 2).toFixed(2)}" width="${boxSz}" height="${boxSz}" rx="0.28" fill="none" stroke="${isActive ? ink.accent : ink.gold}" stroke-width="${isActive ? '0.34' : '0.24'}"/>`;
    if (isActive) {
      out += `<circle cx="${(x + boxSz / 2).toFixed(2)}" cy="${cy}" r="${(boxSz * 0.22).toFixed(2)}" fill="${ink.accent}"/>`;
    }
    out += text42(labelTxt, +(x + boxSz + 1.2).toFixed(2), cy, Math.max(8, colW - boxSz - 1.4), fs, isActive ? ink.gold : ink.textCol, 'start', isActive ? 700 : 500);
  }
  if (list.length > maxItems) {
    out += text42(`+${list.length - maxItems} MORE`, +(contentX + contentW).toFixed(2), +(bottom - footReserve - 0.8).toFixed(2), 18, 1.4, ink.gold, 'end', 600, 'IBM Plex Mono');
  }
  if (footStr) {
    out += text42(footStr, +(contentX + contentW / 2).toFixed(2), +(bottom - 1.1).toFixed(2), contentW, 1.65, ink.gold, 'middle', 600, 'IBM Plex Mono');
  }
  out += `</g>`;
  return out;
}

// Collector Back Layout 2: Kaiju Stat Sheet (pulls seal/card metrics & power/defense/speed bars, v42.79)
function renderHeaderStatsBack42(c, g, ink, contentX, contentW, plate) {
  const { top, bottom } = g;
  const H = bottom - top;
  if (contentW < 28 || H < 14) return error42(contentX + contentW / 2, top + H / 2);
  const titleStr = String(c.hcName42 ?? (plate && plate.titleText) ?? 'MONSTER').trim();
  const jpSub = String(c.hcJP42 || (plate && plate.jpName29) || '').trim();
  const heightVal = String((plate && plate.uraHeight) || c.statHeight || '45m').trim();
  const weightVal = String((plate && plate.uraWeight) || c.statWeight || '22,000t').trim();
  const originVal = String((plate && plate.uraOrigin) || c.statOrigin || 'TOKYO BAY').trim();
  const clampStat = (v, fb) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : fb;
  };
  const pwr = clampStat(plate && plate.uraPower != null ? plate.uraPower : c.statPower, 85);
  const def = clampStat(plate && plate.uraDefense != null ? plate.uraDefense : c.statDefense, 70);
  const spd = clampStat(plate && plate.uraSpeed != null ? plate.uraSpeed : c.statSpeed, 60);

  const headY = +(top + 1.6).toFixed(2);
  const ruleY = +(top + 3.8).toFixed(2);
  const footStr = [c.hcMaterial || '', c.hcCopyright || `© ${c.hcMaker42 ?? c.brandLeft ?? ''}`].map((v) => v.trim()).filter(Boolean).join('  ·  ');
  const footReserve = footStr ? 3.0 : 0.6;
  const bodyTop = ruleY + 1.3;
  const bodyH = Math.max(6, bottom - footReserve - bodyTop);

  const leftW = +(contentW * 0.44).toFixed(2);
  const divX = +(contentX + leftW + 1.8).toFixed(2);
  const rightX = +(divX + 1.8).toFixed(2);
  const rightW = Math.max(14, +(contentX + contentW - rightX).toFixed(2));
  const rowStep = bodyH / 3;

  let out = `<g data-hc-back-layout="stats">`;
  const headTitle = jpSub && jpSub !== titleStr ? `${titleStr}  ·  ${jpSub}` : titleStr;
  out += text42(headTitle, contentX, headY, contentW - 22, 2.4, ink.gold, 'start', 700);
  out += text42('DATA · 生態', +(contentX + contentW).toFixed(2), headY, 21, 1.65, ink.accent, 'end', 700, 'IBM Plex Mono');
  out += `<line x1="${contentX}" y1="${ruleY}" x2="${(contentX + contentW).toFixed(2)}" y2="${ruleY}" stroke="${ink.gold}" stroke-width="0.3" opacity="0.7"/>`;
  out += `<line x1="${divX}" y1="${(bodyTop - 0.3).toFixed(2)}" x2="${divX}" y2="${(bottom - footReserve - 0.3).toFixed(2)}" stroke="${ink.gold}" stroke-width="0.2" opacity="0.4"/>`;

  const metrics = [
    ['HEIGHT', heightVal],
    ['WEIGHT', weightVal],
    ['ORIGIN', originVal],
  ];
  metrics.forEach(([lbl, val], idx) => {
    const cy = +(bodyTop + idx * rowStep + rowStep * 0.5).toFixed(2);
    const lblW = Math.min(leftW * 0.42, 13.5);
    out += text42(lbl, contentX, cy, lblW - 0.8, 1.55, ink.gold, 'start', 700, 'IBM Plex Mono');
    out += text42(val, +(contentX + lblW).toFixed(2), cy, Math.max(6, leftW - lblW), 2.0, ink.textCol, 'start', 600);
    if (idx < 2) {
      const ly = +(bodyTop + (idx + 1) * rowStep).toFixed(2);
      out += `<line x1="${contentX}" y1="${ly}" x2="${(contentX + leftW).toFixed(2)}" y2="${ly}" stroke="${ink.gold}" stroke-width="0.14" opacity="0.25"/>`;
    }
  });

  const bars = [
    ['PWR', pwr],
    ['DEF', def],
    ['SPD', spd],
  ];
  const barLblW = 7.4;
  const barValW = 6.2;
  const trackW = Math.max(8, rightW - barLblW - barValW - 1.2);
  const trackH = +Math.max(1.5, Math.min(2.3, rowStep * 0.42)).toFixed(2);
  bars.forEach(([lbl, val], idx) => {
    const cy = +(bodyTop + idx * rowStep + rowStep * 0.5).toFixed(2);
    const tx = +(rightX + barLblW).toFixed(2);
    const ty = +(cy - trackH / 2).toFixed(2);
    const fillW = +((trackW * val) / 100).toFixed(2);
    out += text42(lbl, rightX, cy, barLblW - 0.6, 1.65, ink.gold, 'start', 700, 'IBM Plex Mono');
    out += `<rect x="${tx}" y="${ty}" width="${trackW.toFixed(2)}" height="${trackH}" rx="0.35" fill="${ink.gold}" fill-opacity="0.18" stroke="${ink.gold}" stroke-width="0.2"/>`;
    if (fillW > 0.2) {
      out += `<rect x="${tx}" y="${ty}" width="${fillW}" height="${trackH}" rx="0.35" fill="${idx === 0 ? ink.accent : ink.gold}"/>`;
    }
    out += text42(String(val), +(rightX + rightW).toFixed(2), cy, barValW, 1.65, ink.textCol, 'end', 700, 'IBM Plex Mono');
  });

  if (footStr) {
    out += text42(footStr, +(contentX + contentW / 2).toFixed(2), +(bottom - 1.0).toFixed(2), contentW, 1.6, ink.gold, 'middle', 600, 'IBM Plex Mono');
  }
  out += `</g>`;
  return out;
}

// Collector Back Layout 3: Bilingual Columns (side-by-side EN left & JA right story + credits, v42.79)
function renderHeaderBilingualBack42(c, g, ink, contentX, contentW, plate, issues) {
  const { top, bottom } = g;
  const H = bottom - top;
  if (contentW < 30 || H < 14) {
    if (issues) issues.push('copy');
    return error42(contentX + contentW / 2, top + H / 2);
  }
  const fBrand = String(c.hcMaker42 ?? c.brandLeft ?? '').trim();
  const titleStr = String(c.hcName42 ?? (plate && plate.titleText) ?? '').trim();
  const jpTitle = String(c.hcJP42 || (plate && plate.jpName29) || '').trim();
  const enRaw = String(c.hcStoryEn42 || (!/[\u3040-\u9fff]/.test(c.hcStory42 || '') ? c.hcStory42 || '' : '') || (plate && plate.uraLore && !/[\u3040-\u9fff]/.test(plate.uraLore) ? plate.uraLore : '')).trim();
  const jaRaw = String(c.hcStoryJa42 || (/[\u3040-\u9fff]/.test(c.hcStory42 || '') ? c.hcStory42 || '' : '') || (plate && plate.uraLore && /[\u3040-\u9fff]/.test(plate.uraLore) ? plate.uraLore : '')).trim();

  const headY = +(top + 1.4).toFixed(2);
  const ruleY = +(top + 3.4).toFixed(2);
  const footStr = [c.hcSculpt42 ? `SCULPT ${c.hcSculpt42}` : '', c.hcMaterial || '', c.hcCopyright || `© ${fBrand}`].map((v) => v.trim()).filter(Boolean).join('  ·  ');
  const footReserve = footStr ? 3.0 : 0.6;
  const colTop = ruleY + 3.0;
  const colH = Math.max(4, bottom - footReserve - colTop);
  const gap = 3.2;
  const colW = +((contentW - gap) / 2).toFixed(2);
  const leftX = +contentX.toFixed(2);
  const midX = +(contentX + colW + gap / 2).toFixed(2);
  const rightX = +(contentX + colW + gap).toFixed(2);

  const fitCol = (txt) => {
    if (!txt) return { fs: 1.9, lines: [] };
    for (let fs = 2.1; fs >= 1.32; fs = +(fs - 0.13).toFixed(2)) {
      const lines = flow42(txt, colW, fs);
      if (lines.length * fs * 1.38 <= colH) return { fs, lines };
    }
    return null;
  };
  const enFit = fitCol(enRaw);
  const jaFit = fitCol(jaRaw);
  if (!enFit || !jaFit) {
    if (issues) issues.push('copy');
    return error42(contentX + contentW / 2, top + H / 2);
  }

  let out = `<g data-hc-back-layout="bilingual">`;
  out += text42(titleStr || fBrand, leftX, headY, colW, 2.2, ink.gold, 'start', 700);
  out += text42(jpTitle || fBrand, +(contentX + contentW).toFixed(2), headY, colW, 2.2, ink.gold, 'end', 700, 'Noto Sans JP');
  out += `<line x1="${leftX}" y1="${ruleY}" x2="${(contentX + contentW).toFixed(2)}" y2="${ruleY}" stroke="${ink.gold}" stroke-width="0.28" opacity="0.65"/>`;
  out += `<line x1="${midX}" y1="${(ruleY + 0.6).toFixed(2)}" x2="${midX}" y2="${(bottom - footReserve - 0.3).toFixed(2)}" stroke="${ink.gold}" stroke-width="0.18" opacity="0.38"/>`;
  out += text42('ENGLISH', leftX, +(ruleY + 1.5).toFixed(2), colW, 1.35, ink.accent, 'start', 700, 'IBM Plex Mono');
  out += text42('日本語', rightX, +(ruleY + 1.5).toFixed(2), colW, 1.35, ink.accent, 'start', 700, 'Noto Sans JP');

  enFit.lines.forEach((ln, idx) => {
    out += text42(ln, leftX, +(colTop + enFit.fs * (0.62 + idx * 1.38)).toFixed(2), colW, enFit.fs, ink.textCol, 'start', 400, 'IBM Plex Sans');
  });
  jaFit.lines.forEach((ln, idx) => {
    out += text42(ln, rightX, +(colTop + jaFit.fs * (0.62 + idx * 1.38)).toFixed(2), colW, jaFit.fs, ink.textCol, 'start', 400, 'Noto Sans JP');
  });
  if (footStr) {
    out += text42(footStr, +(contentX + contentW / 2).toFixed(2), +(bottom - 1.0).toFixed(2), contentW, 1.55, ink.gold, 'middle', 600, 'IBM Plex Mono');
  }
  out += `</g>`;
  return out;
}

const say42 = (str) => pickLocaleLabel(str.split('|'));
const faults42 = {
  copy: 'Back text overflows. Increase height or edit copy.|裏面の文章が収まりません。高さまたは文章を調整してください。|背面文字溢出|背面文字溢出|뒷면 글자 넘침|ข้อความด้านหลังล้น',
  space:
    'Increase height or check title spacing.|高さと文字位置を確認|檢查高度和字距|检查高度和字距|높이와 간격 확인|ตรวจสอบความสูง',
  punch: 'Punch crosses the fold or trim.|穴の位置を確認|檢查孔位|检查孔位|구멍 위치 확인|ตรวจตำแหน่งรู',
  staples:
    'Check staple clearance and bag width.|針位置と袋幅を確認|檢查釘位和袋寬|检查钉位和袋宽|스테이플 위치 확인|ตรวจลวดเย็บและความกว้าง',
  qr: 'Check QR link or change back layout.|QRリンクと裏面を確認|檢查連結或版面|检查链接或版面|QR 링크 확인|ตรวจลิงก์ QR',
  hidden:
    'Back hides entered copy. Choose Story or confirm omission.|裏面の非表示項目を確認|確認隱藏內容|确认隐藏内容|숨긴 내용 확인|ตรวจเนื้อหาที่ซ่อน',
  code: 'Check retail barcode and price.|バーコードと価格を確認|檢查條碼與價格|检查条码与价格|바코드 확인|ตรวจบาร์โค้ด',
  art: 'Check artwork size or upload an image.|原画とサイズを確認|檢查圖片和尺寸|检查图片和尺寸|그림 확인|ตรวจภาพ',
  stamp:
    'Move the stamp away from the code.|印とコードの重なりを確認|印章與編碼重疊|印章与编码重叠|도장 위치 확인|ตรวจตำแหน่งตรา',
};
function checkHeader42(s = stickers[ui.activeIdx]) {
  const g = geometry42(),
    issues = [],
    c = card,
    layout = c.hcBackLayout;
  if (g.bottom - g.top < 10) issues.push('space');
  if (g.punch && (g.offset <= (c.hcHoleType === 'round' ? g.diameter / 2 : 3.9) || g.offset >= g.h - 4))
    issues.push('punch');
  const minStapleX =
    c.hcShape === 'kaiju-crest'
      ? Math.max(9, Math.min(14, g.w * 0.14) * 0.55 + g.crown / 2)
      : c.hcShape === 'torii-wing'
        ? Math.max(11.5, 3.2 + g.crown / 2 + 2)
        : c.hcShape === 'pill-soft'
          ? Math.max(10.5, Math.min(8.5, g.h * 0.22) + g.crown / 2)
          : 9;
  if (
    g.positions.some(
      (x, i, a) =>
        Math.abs(x - g.w / 2) + g.crown / 2 + 1 > Math.min(g.bag, g.w) / 2 ||
        x < minStapleX ||
        x > g.w - minStapleX ||
        g.edge < (c.hcShape === 'kaiju-crest' ? 4.2 : 1.5) ||
        a.slice(0, i).some((z) => Math.abs(x - z) < g.crown + 2)
    )
  )
    issues.push('staples');
  if (
    layout === 'edition' &&
    (g.bottom - g.top < 21 || g.w - (c.hcShowBackQr ? 19 : 0) - (c.hcStampMode === 'back' ? 16 : 0) < 60)
  )
    issues.push('space');
  if (layout === 'retail' && g.bottom - g.top < 15) issues.push('space');
  if (c.hcShowBackQr) {
    try {
      const code = qrcode(0, 'M');
      code.addData(c.qrUrl);
      code.make();
      if (!/^[\x21-\x7E]+$/.test(c.qrUrl)) issues.push('qr');
    } catch {
      issues.push('qr');
    }
  }
  if (
    c.hcShowBackQr &&
    (['retail', 'repeat'].includes(layout) || !/^https?:\/\/[^\s]+$/i.test(c.qrUrl || ''))
  )
    issues.push('qr');
  if (layout === 'retail' && (!encodeBarcodeBits(c.barcodeVal, c.barcodeFormat) || g.w < 78))
    issues.push('code');
  if ((c.hcShowBackQr || layout === 'retail') && c.hcStampMode === 'back') issues.push('stamp');
  if (c.hcSource42 === 'custom' && !getCardHeaderArtUrl() && c.hcDesign42 !== 'mark') issues.push('art');
  if (
    layout !== 'blocks' &&
    !c.hcOmit42 &&
    ((layout === 'repeat' && c.hcMaterial) ||
      (layout !== 'caution' && c.hcCautionBody) ||
      (!['caution', 'retail'].includes(layout) && c.hcAgeNote) ||
      block42.some((k) => !['Material', 'AgeNote', 'CautionBody'].includes(k) && c['hc' + k + '42']) ||
      c.hcRear42 ||
      c.hcSign42)
  )
    issues.push('hidden');
  try {
    renderHeaderCardSVG('test42-', { headerIssues: issues, plate26: s, includeGuides: false });
  } catch {
    issues.push('space');
  }
  return [...new Set(issues)];
}
function requireHeader42(st) {
  const errors = checkHeader42(st);
  if (errors.length)
    throw Error(
      'Header ' +
        (st?.badgeNum || stickers[ui.activeIdx].badgeNum) +
        ' · ' +
        errors.map((e) => say42(faults42[e])).join(' ')
    );
}

function checkFoldCollisions42(c = card, g = geometry42(c), s = stickers[ui.activeIdx]) {
  const flags = [];
  const maker = (c.brandLeft || '').trim();
  const title = ((s && s.titleText) || '').trim();
  const hasLogo = Boolean(c.brandLogoUrl || c.headerMode === 'logos' || c.hcSource42 === 'custom');
  if (g.punch && (g.offset <= (c.hcHoleType === 'round' ? g.diameter / 2 : 3.9) || g.offset >= g.h - 4)) {
    flags.push({ id: 'punch', tab: 0, msg: 'Hang hole crosses the fold or trim — adjust Hole offset.' });
  }
  if (g.bottom - g.top < 14) {
    flags.push({ id: 'title-space', tab: 0, msg: 'Title/logo safe band is tight (' + (g.bottom - g.top).toFixed(1) + ' mm) — increase height or adjust hardware.' });
  }
  if (hasLogo && g.punch && g.offset < 10) {
    flags.push({ id: 'logo-hole', tab: 1, msg: 'Wide logo may collide with hang-hole zone — adjust logo or hole offset.' });
  }
  if ((maker.length > 18 || title.length > 14) && (g.w <= 95 || g.bottom - g.top < 18)) {
    flags.push({ id: 'title-long', tab: 1, msg: 'Long maker/title may crowd the fold or staple zone — review Front typography.' });
  }
  if (g.positions.some((x) => Math.abs(x - g.w / 2) + g.crown / 2 + 1 > Math.min(g.bag, g.w) / 2)) {
    flags.push({ id: 'staple-bag', tab: 0, msg: 'Staple zone extends outside selected bag width (' + g.bag + ' mm) — adjust staples or bag width.' });
  }
  return flags;
}

function renderFoldCheckOverlay42(g, side) {
  const { w, h, bag, offset, diameter, crown, edge, positions, punch } = g;
  const fs = Math.max(2.2, Math.min(3.4, w * 0.028)).toFixed(2);
  const bagInset = Math.max(0, (w - bag) / 2);
  const bagGuides =
    bag < w
      ? `<line x1="${bagInset.toFixed(2)}" y1="0" x2="${bagInset.toFixed(2)}" y2="${h}" stroke="#0284c7" stroke-width="0.35" stroke-dasharray="1.4 1.2"/>` +
        `<line x1="${(w - bagInset).toFixed(2)}" y1="0" x2="${(w - bagInset).toFixed(2)}" y2="${h}" stroke="#0284c7" stroke-width="0.35" stroke-dasharray="1.4 1.2"/>`
      : '';
  const holeGuide = punch
    ? `<g stroke="#7c3aed" fill="#7c3aed" fill-opacity="0.14" stroke-width="0.35"><path d="${punch}"/><text x="${(w / 2).toFixed(2)}" y="${Math.min(h - 3, offset + (diameter / 2) + 3.6).toFixed(2)}" font-family="sans-serif" font-size="${fs}" font-weight="700" fill="#6d28d9" stroke="none" text-anchor="middle">HANG HOLE</text></g>`
    : '';
  const stapleGuides = positions
    .map((x, idx) => {
      const sy = h - edge;
      const lbl = idx === 0 ? `<text x="${x.toFixed(2)}" y="${Math.max(4, sy - 2.2).toFixed(2)}" font-family="sans-serif" font-size="${fs}" font-weight="700" fill="#0f766e" stroke="none" text-anchor="middle">STAPLE</text>` : '';
      return `<rect x="${(x - crown / 2 - 1).toFixed(2)}" y="${(sy - 1.4).toFixed(2)}" width="${(crown + 2).toFixed(2)}" height="2.8" fill="#14b8a6" fill-opacity="0.28" stroke="#0f766e" stroke-width="0.3"/>${lbl}`;
    })
    .join('');
  return (
    `<svg class="fold-overlay42" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">` +
    `<line x1="0" y1="0.4" x2="${w}" y2="0.4" stroke="#0284c7" stroke-width="0.7" stroke-dasharray="2.2 1.2"/>` +
    `<text x="${(w / 2).toFixed(2)}" y="3.4" font-family="sans-serif" font-size="${fs}" font-weight="700" fill="#0369a1" text-anchor="middle">FOLD (${w}×${h}mm · ${side})</text>` +
    bagGuides +
    holeGuide +
    stapleGuides +
    `</svg>`
  );
}

function dieline42(proof = false) {
  const g = geometry42(),
    { w, h, lower } = g,
    H = h * 2,
    d = buildHeaderFlatSilhouetteD(card.hcShape, w, H);
  const ops = `<g stroke-width=".18" fill="none"><path id="CUT" stroke="#ec008c" d="${d}"/><g id="PUNCH" stroke="#8245c7">${lower ? `<path d="${lower}"/><path transform="translate(0 ${H}) scale(1 -1)" d="${lower}"/>` : ''}</g><line id="SCORE" x1="0" x2="${w}" y1="${h}" y2="${h}" stroke="#009abc" stroke-dasharray="2 1"/></g>`;
  if (!proof)
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${H}mm" viewBox="0 0 ${w} ${H}">${ops}</svg>`;
  const a = renderHeaderCardSVG('proof42-', { includeGuides: false, widthAttr: w, heightAttr: H });
  const panoBandY = (h + g.top + (g.bottom - g.top) * 0.54).toFixed(2);
  const panoMarks =
    card.hcDesign42 === 'panoramic'
      ? `<g id="PANORAMIC" stroke="#d49b27" stroke-width=".18" stroke-dasharray="1.5 1" fill="none"><line x1="0" x2="${w}" y1="${(h + g.top + 2).toFixed(2)}" y2="${(h + g.top + 2).toFixed(2)}"/><line x1="0" x2="${w}" y1="${panoBandY}" y2="${panoBandY}"/></g>`
      : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w + 12}mm" height="${H + 32}mm" viewBox="-6 -9 ${w + 12} ${H + 32}"><rect x="-6" y="-9" width="${w + 12}" height="${H + 32}" fill="white"/>${a}${ops}${panoMarks}${hardware42(g)}
 <g font-family="sans-serif" font-size="2.5" fill="#191919"><text y="-4">BACK · 180° / FOLD AT ${h} mm</text><text y="${H + 4}">FRONT · ${w} × ${h} mm · BAG ${g.bag} mm</text><text y="${H + 9}">PROOF ONLY · PRINT 100%</text><path d="M0 ${H + 14}h50" stroke="black" stroke-width=".3"/><text y="${H + 19}">50 mm</text></g></svg>`;
}

// Commercial Spot Foil / Spot White Underbase monochrome vector plate (v42.70)
// Pure #000000 hits on white preview ground matching trim (0 0 W H) or +3 mm bleed (-3 -3 W+6 H+6) 1:1.
function renderHeaderSpotMaskSVG42(idPrefix = 'spot42-', opts = {}) {
  const {
    spotMode = card.hcSpotMode42 === 'white' ? 'white' : 'foil',
    includeBleed = !!ui.packBleed,
    includeGuides = false,
    plate26 = null,
    widthAttr = null,
    heightAttr = null,
  } = opts || {};

  const s = plate26 || stickers[ui.activeIdx] || stickers[0];
  const dims = getHeaderCardDims();
  const W = dims.w;
  const H = dims.h;
  const halfH = H / 2;
  const cx = W / 2;
  const g = geometry42(card, dims);
  const b = includeBleed ? 3 : 0;
  const vb = includeBleed ? `-3 -3 ${W + 6} ${H + 6}` : `0 0 ${W} ${H}`;
  const outW = widthAttr || `${W + b * 2}mm`;
  const outH = heightAttr || `${H + b * 2}mm`;

  const fTitleStr = (card.hcName42 ?? (s && s.titleText) ?? '').trim();
  const fBrandStr = (card.hcMaker42 ?? card.brandLeft ?? '').trim();
  const colorwayStr = (card.hcColorway || '').trim();
  const shape = card.hcShape || 'rect';
  const warpMode = card.hcTitleWarp || 'none';
  const hFont =
    typeof resolveHeaderTitleFont42 === 'function'
      ? resolveHeaderTitleFont42(card, fTitleStr)
      : findFont(card.hcFont42 || card.headFont || 'Anton', TITLE_FONTS);
  const kFont = findFont((s && s.kanjiFont) || 'Yuji Boku', KANJI_FONTS);
  const tateSide = card.hcTategakiBand42 || 'none';
  const tateStr = (card.hcJP42 || (s && s.jpName29) || (s && s.tategakiText) || fTitleStr || '').trim();
  const monoCols = { baseBg: 'none', gold: '#000000', accent: '#000000', textCol: '#000000', patInk: '#000000' };
  const topSafe = g.top;
  const botSafe = g.bottom;
  const safeH = Math.max(1, botSafe - topSafe);
  const safeMidY = +(topSafe + safeH / 2).toFixed(2);
  const stampR = Math.min(7.4, safeH * 0.28);

  const buildFrontSpot = (sideTag) => {
    const pfx = `${idPrefix}${sideTag}`;
    let out = '';
    const hasStudioDesign = Boolean(card.hcDesign42);
    const mark = card.hcDesign42 === 'mark';
    const retro = card.hcDesign42 === 'retro';
    const panoramic = card.hcDesign42 === 'panoramic';
    const scene = card.hcDesign42 === 'scene' || panoramic;
    const right = card.hcAlign42 === 'right';
    const gap = card.hcStampMode === 'front' ? 16 : 0;
    const hasTate = tateSide !== 'none' && !!tateStr && safeH >= 12;
    const leftPad = 6 + (hasTate && tateSide === 'left' ? 8.2 : 0);
    const rightPad = 6 + gap + (hasTate && tateSide === 'right' ? 8.2 : 0);
    const availW = Math.max(20, W - leftPad - rightPad);
    const artUrl =
      card.hcSource42 === 'blank'
        ? null
        : card.hcSource42 === 'link'
          ? getStickerArtUrl(s)
          : card.hcSource42 === 'frozen'
            ? getArtAsset(card.hcFrozen42)
            : card.hcSource42 === 'custom'
              ? getCardHeaderArtUrl()
              : getCardHeaderArtUrl() || getStickerArtUrl(s);
    const a = hasStudioDesign && !mark && artUrl && !scene ? Math.min(availW * 0.42, safeH * 1.4) : 0;
    const x = leftPad + (right ? 0 : a);
    const width = Math.max(14, availW - a);
    const tcx = x + width / 2;
    const pos = Math.max(-10, Math.min(10, Number(card.hcY42) || 0));
    const artDx = Math.max(-12, Math.min(12, Number(card.hcArtX42) || 0));
    const artDy = Math.max(-12, Math.min(12, Number(card.hcArtY42) || 0));

    if (spotMode === 'white') {
      // Spot White Underbase: opaque white hit zones behind artwork, readable bands & titles (0.25mm trap choke)
      if (hasStudioDesign) {
        if (panoramic) {
          const panoY = topSafe + safeH * 0.54;
          out += `<rect x="${-b}" y="0" width="${(W + b * 2).toFixed(2)}" height="${(topSafe + 2).toFixed(2)}" fill="#000000"/>`;
          out += `<rect x="${-b}" y="${panoY.toFixed(2)}" width="${(W + b * 2).toFixed(2)}" height="${(halfH + b - panoY).toFixed(2)}" fill="#000000"/>`;
        } else if (scene) {
          out += `<rect x="4.25" y="${(topSafe + safeH * 0.47 + 0.25).toFixed(2)}" width="${(W - 8.5).toFixed(2)}" height="${Math.max(1, safeH * 0.53 - 0.5).toFixed(2)}" fill="#000000"/>`;
        }
        if (a) {
          const scale = Math.max(0.3, Math.min(1.8, Number(card.hcScale42) / 100 || 1));
          const sz = Math.max(2, Math.min(a - 1, safeH) * scale - 0.5);
          const ax = (right ? W - rightPad - a / 2 : leftPad + a / 2) + artDx;
          const ay = safeMidY + artDy;
          out += `<rect x="${(ax - sz / 2).toFixed(2)}" y="${(ay - sz / 2).toFixed(2)}" width="${sz.toFixed(2)}" height="${sz.toFixed(2)}" rx="1.6" fill="#000000"/>`;
        }
        if (card.hcDesign42 === 'variant' && !card.hcBlank42 && colorwayStr) {
          const bw = Math.min(width * 0.65, 27);
          out += `<rect x="${(tcx - bw / 2).toFixed(2)}" y="${(botSafe - safeH * 0.23).toFixed(2)}" width="${bw.toFixed(2)}" height="${(safeH * 0.22).toFixed(2)}" rx="0.6" fill="#000000"/>`;
        }
        const t = scene ? topSafe + safeH * 0.47 : topSafe;
        const span = botSafe - t;
        const mainStr = mark ? fBrandStr : fTitleStr;
        const titleFont = typeof resolveHeaderTitleFont42 === 'function' ? resolveHeaderTitleFont42(card, mainStr, hFont) : hFont;
        const titleScaleMul = Math.max(0.7, Math.min(1.3, (Number(card.hcTitleScale42) || 100) / 100));
        const titleFs = Math.min(14.5, span * (scene || card.hcDesign42 === 'variant' ? 0.31 : 0.38) * titleScaleMul);
        const titleY = t + span * (warpMode === 'arch' ? 0.46 : 0.42) + pos;
        if (mainStr && typeof buildHeaderTitleSVG === 'function') {
          out += buildHeaderTitleSVG(`${pfx}sw`, mainStr, tcx, titleY, width, titleFs, titleFont, monoCols, warpMode, false, 'clean');
        }
      } else {
        const lay = card.hcFrontLayout || 'left-art';
        if (lay === 'split-banner') {
          const artSz = Math.min(25, safeH * 0.96);
          const bandY = +(topSafe + safeH * 0.14).toFixed(2);
          const bandH = +(safeH * 0.48).toFixed(2);
          out += `<rect x="6.25" y="${(bandY + 0.25).toFixed(2)}" width="${(W - artSz - 16.5).toFixed(2)}" height="${Math.max(1, bandH - 0.5).toFixed(2)}" rx="1.0" fill="#000000"/>`;
          out += `<circle cx="${(W - 9 - artSz / 2 + artDx).toFixed(2)}" cy="${(safeMidY + artDy).toFixed(2)}" r="${Math.max(1, artSz * 0.46).toFixed(2)}" fill="#000000"/>`;
        } else if (lay === 'left-art') {
          const artSz = Math.min(26, safeH * 1.02);
          out += `<rect x="${(7.75 + artDx).toFixed(2)}" y="${(safeMidY - artSz / 2 + 0.25 + artDy).toFixed(2)}" width="${(artSz - 0.5).toFixed(2)}" height="${(artSz - 0.5).toFixed(2)}" rx="1.6" fill="#000000"/>`;
          const textLeft = 7.5 + artSz + 3;
          const textW = Math.max(30, W - 12 - textLeft);
          if (fTitleStr && typeof buildHeaderTitleSVG === 'function') {
            out += buildHeaderTitleSVG(`${pfx}sw`, fTitleStr, +(textLeft + textW / 2).toFixed(2), +(topSafe + safeH * 0.4).toFixed(2), textW, Math.min(8.8, safeH * 0.37), hFont, monoCols, warpMode, false, 'clean');
          }
        } else if (fTitleStr && typeof buildHeaderTitleSVG === 'function') {
          out += buildHeaderTitleSVG(`${pfx}sw`, fTitleStr, cx, +(g.punch ? topSafe + safeH * 0.42 : topSafe + safeH * 0.54).toFixed(2), W - 18, Math.min(10.2, safeH * 0.4), hFont, monoCols, warpMode, false, 'clean');
        }
      }
      if (hasTate) {
        const bx = tateSide === 'left' ? 4.4 : +(W - 11.8).toFixed(2);
        out += `<rect x="${bx}" y="${(topSafe + 0.6).toFixed(2)}" width="7.4" height="${(safeH - 1.2).toFixed(2)}" rx="0.55" fill="#000000"/>`;
      }
      return out;
    }

    // Spot Foil Plate: pure #000000 vector foil hits on frame, title, badge, tategaki, and stamp
    const defaultFrame = !hasStudioDesign || retro ? 'double' : 'none';
    if (typeof buildHeaderFrameSVG === 'function') {
      out += buildHeaderFrameSVG(`${pfx}fr`, shape, W, halfH, monoCols, card.hcFrameStyle42 || 'auto', false, card.pattern, defaultFrame);
    }
    if (a && typeof buildHeaderArtBadgeSVG === 'function') {
      const scale = Math.max(0.3, Math.min(1.8, Number(card.hcScale42) / 100 || 1));
      const sz = Math.min(a - 1, safeH) * scale;
      const ax = (right ? W - rightPad - a / 2 : leftPad + a / 2) + artDx;
      const ay = safeMidY + artDy;
      out += buildHeaderArtBadgeSVG(`${pfx}bd`, card.hcArtBadge42 || 'none', ax, ay, sz, monoCols);
    }
    if (hasStudioDesign) {
      const t = scene ? topSafe + safeH * 0.47 : topSafe;
      const span = botSafe - t;
      const mainStr = mark ? fBrandStr : fTitleStr;
      const titleFont = typeof resolveHeaderTitleFont42 === 'function' ? resolveHeaderTitleFont42(card, mainStr, hFont) : hFont;
      const titleScaleMul = Math.max(0.7, Math.min(1.3, (Number(card.hcTitleScale42) || 100) / 100));
      const titleFs = Math.min(14.5, span * (scene || card.hcDesign42 === 'variant' ? 0.31 : 0.38) * titleScaleMul);
      const titleY = t + span * (warpMode === 'arch' ? 0.46 : 0.42) + pos;
      if (mainStr && typeof buildHeaderTitleSVG === 'function') {
        out += buildHeaderTitleSVG(`${pfx}ft`, mainStr, tcx, titleY, width, titleFs, titleFont, monoCols, warpMode, false, 'clean');
      }
      if (panoramic) {
        const panoY = topSafe + safeH * 0.54;
        out += `<line x1="${(3 - b).toFixed(2)}" y1="${panoY.toFixed(2)}" x2="${(W + b - 3).toFixed(2)}" y2="${panoY.toFixed(2)}" stroke="#000000" stroke-width="0.9"/>`;
      }
    } else {
      const lay = card.hcFrontLayout || 'left-art';
      const titleX = lay === 'split-banner' ? +(7.5 + (W - Math.min(25, safeH * 0.96) - 20) / 2).toFixed(2) : lay === 'left-art' ? +(7.5 + Math.min(26, safeH * 1.02) + 3 + Math.max(30, W - 12 - (7.5 + Math.min(26, safeH * 1.02) + 3)) / 2).toFixed(2) : cx;
      const titleW = lay === 'split-banner' ? W - Math.min(25, safeH * 0.96) - 24 : lay === 'left-art' ? Math.max(30, W - 12 - (7.5 + Math.min(26, safeH * 1.02) + 3)) : W - 18;
      const titleY = lay === 'split-banner' ? +(topSafe + safeH * 0.38 + 0.3).toFixed(2) : lay === 'left-art' ? +(topSafe + safeH * 0.4).toFixed(2) : +(g.punch ? topSafe + safeH * 0.42 : topSafe + safeH * 0.54).toFixed(2);
      const titleFs = lay === 'split-banner' ? Math.min(8.4, safeH * 0.32) : lay === 'left-art' ? Math.min(8.8, safeH * 0.37) : Math.min(10.2, safeH * 0.4);
      if (fTitleStr && typeof buildHeaderTitleSVG === 'function') {
        out += buildHeaderTitleSVG(`${pfx}ft`, fTitleStr, titleX, titleY, titleW, titleFs, hFont, monoCols, warpMode, false, 'clean');
      }
    }
    if (hasTate && typeof buildHeaderTategakiBandSVG === 'function') {
      out += buildHeaderTategakiBandSVG(`${pfx}tt`, tateSide, g, { ...monoCols, baseBg: 'none' }, tateStr, kFont);
    }
    if (card.hcFlashBadge42 && card.hcFlashBadge42 !== 'none' && typeof buildHeaderFlashBadgeSVG === 'function') {
      out += buildHeaderFlashBadgeSVG(`${pfx}fl`, card.hcFlashBadge42, card.hcFlashText42, g, monoCols, tateSide, card.hcStampMode === 'front');
    }
    if (card.hcStampMode === 'front' && typeof buildHeaderCollectorStampSVG === 'function') {
      out += buildHeaderCollectorStampSVG(`${pfx}st`, W - stampR - 5.8, botSafe - stampR + 1.8, stampR, card.hcStampTop, card.hcStampBottom, card.hcStampCenter, '#000000', kFont);
    }
    return out;
  };

  const buildBackSpot = () => {
    const backLayout = card.hcBackLayout || 'caution';
    if (backLayout === 'repeat') return buildFrontSpot('b');
    const sidePad = typeof headerSideInset42 === 'function' ? headerSideInset42(shape) : 6.0;
    let out = '';
    if (spotMode === 'white') {
      const boxX = +(sidePad + 0.6).toFixed(2);
      const boxW = +Math.max(16, W - sidePad * 2 - 1.2).toFixed(2);
      out += `<rect x="${boxX}" y="${topSafe.toFixed(2)}" width="${boxW}" height="${safeH.toFixed(2)}" rx="0.8" fill="#000000"/>`;
      return out;
    }
    if (typeof buildHeaderFrameSVG === 'function') {
      out += buildHeaderFrameSVG(`${idPrefix}bfr`, shape, W, halfH, monoCols, card.hcFrameStyle42 === 'none' ? 'none' : 'double', false, card.pattern, 'double');
    }
    if (card.hcStampMode === 'back' && typeof buildHeaderCollectorStampSVG === 'function') {
      out += buildHeaderCollectorStampSVG(`${idPrefix}bst`, W - stampR - 6.0, topSafe + stampR - 0.5, stampR, card.hcStampTop, card.hcStampBottom, card.hcStampCenter, '#000000', kFont);
    }
    if ((backLayout === 'edition' || (backLayout === 'blocks' && card.hcBackHanko42))) {
      const hs = backLayout === 'edition' ? 7.6 : 5.1;
      const hx = +(W - sidePad - hs - 1.4).toFixed(2);
      const hy = +(botSafe - hs - 0.4).toFixed(2);
      out += `<rect x="${hx}" y="${hy}" width="${hs}" height="${hs}" rx="0.4" fill="#000000"/>`;
    }
    return out;
  };

  const layerId = spotMode === 'white' ? 'SPOT_WHITE' : 'SPOT_FOIL';
  const guideEl = includeGuides
    ? `<g pointer-events="none" fill="none"><path d="${buildHeaderFlatSilhouetteD(shape, W, H)}" stroke="#ec008c" stroke-width="0.22" stroke-dasharray="1.8 1.2"/><line x1="0" y1="${halfH}" x2="${W}" y2="${halfH}" stroke="#009abc" stroke-width="0.22" stroke-dasharray="2 1"/></g>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${outW}" height="${outH}">
    <title>${spotMode === 'white' ? 'Spot White Underbase Plate' : 'Spot Foil Stamping Plate'} · ${escXml(fTitleStr || 'Header')}</title>
    <rect x="${-b}" y="${-b}" width="${W + b * 2}" height="${H + b * 2}" fill="#ffffff"/>
    <g id="${layerId}" data-spot-mode="${spotMode}">
      <g id="${idPrefix}spot-back" transform="rotate(180 ${cx} ${halfH / 2})">${buildBackSpot()}</g>
      <g id="${idPrefix}spot-front" transform="translate(0,${halfH})">${buildFrontSpot('f')}</g>
    </g>
    ${guideEl}
  </svg>`;
}

async function makeHeaderSpotMaskSvg42(idPrefix = 'spot42-', opts = {}) {
  let out = renderHeaderSpotMaskSVG42(idPrefix, opts);
  if (ui.outlineText && typeof convertSvgTextToOutlines === 'function') {
    out = await convertSvgTextToOutlines(out);
  }
  if (/<text[\s>]/i.test(out) && typeof injectEmbeddedFontsIntoSvg === 'function') {
    out = await injectEmbeddedFontsIntoSvg(out, getCardFontSpecs(opts?.plate26));
  }
  return out;
}

async function headerZip42(zip, all, bleed) {
  const fallbackQty = stickers.some((s) => s.printQty != null) ? 0 : 1;
  const prev = ui.activeIdx,
    items = [],
    indices = all ? stickers.map((_, i) => i) : [prev];
  try {
    for (const i of indices) {
      ui.activeIdx = i;
      const st = stickers[i],
        g = geometry42();
      requireHeader42(st);
      const base = 'packaging/headers/' + (all ? 'plate-' + String(i + 1).padStart(3, '0') : 'master');
      const pad = bleed ? 6 : 0;
      const art = await makeHeaderCardSvg('art42-', {
        includeBleed: bleed,
        includeGuides: false,
        includeCropMarks: false,
        includeCutContour: false,
        includeStockSim: false,
        widthAttr: g.w + pad + 'mm',
        heightAttr: 2 * g.h + pad + 'mm',
      });
      zip.file(base + '-art.svg', ui.outlineText ? await convertSvgTextToOutlines(art) : art);
      zip.file(base + '-finishing.svg', dieline42());
      zip.file(base + '-proof.svg', await injectEmbeddedFontsIntoSvg(dieline42(true), getCardFontSpecs(st)));
      const spotMode = card.hcSpotMode42 === 'foil' || card.hcSpotMode42 === 'white' ? card.hcSpotMode42 : 'none';
      let spotFilename = null;
      if (spotMode !== 'none') {
        spotFilename = `${base}-spot-${spotMode}.svg`;
        const spotSvg = await makeHeaderSpotMaskSvg42('spz42-', {
          spotMode,
          includeBleed: bleed,
          includeGuides: false,
          plate26: st,
          widthAttr: g.w + pad + 'mm',
          heightAttr: 2 * g.h + pad + 'mm',
        });
        zip.file(spotFilename, spotSvg);
      }
      items.push({
        plate: i + 1,
        badge: st.badgeNum,
        variant: card.hcColorway,
        flatMM: [g.w, 2 * g.h],
        foldedMM: [g.w, g.h],
        bagMM: g.bag,
        bleedMM: pad / 2,
        quantity: all
          ? (st.printQty ?? fallbackQty)
          : stickers.reduce((sum, x) => sum + Number(x.printQty ?? fallbackQty), 0),
        filename: base + '-art.svg',
        ...(spotFilename ? { spotMask: spotFilename, spotMode } : {}),
      });
    }
  } finally {
    ui.activeIdx = prev;
  }
  zip.file('packaging/headers/manifest.json', JSON.stringify(items, null, 2));
  zip.file(
    'packaging/headers/README.txt',
    'Print art only. Centre the trim-sized finishing SVG on the artwork. CUT = outer edge, SCORE = fold, PUNCH = hanger. When included, *-spot-foil.svg (SPOT_FOIL) or *-spot-white.svg (SPOT_WHITE) is a pure 100% K monochrome vector separation registered to the artwork bleed/trim box. Confirm spot names, stock and die with printer. Proof at 100%, verify 50 mm, fold and assemble on a filled bag. Verify all product claims, warnings, origin and printed codes.'
  );
}
const headerName42 = () => say42('Header Studio|ヘッダー台紙|吊卡工作室|吊卡工作室|헤더 스튜디오|สตูดิโอหัวถุง');
function headerButton42() {
  const b = makeLabButton(headerName42(), () => openHeader42());
  b.className = 'launch42';
  b.type = 'button';
  return b;
}
function installHeader42() {
  labEl('hcSize').parentElement.before(headerButton42());
  labEl('hcFrontLayout').addEventListener('input', () => {
    card.hcDesign42 = '';
  });

  labEl('hcBackLayout').addEventListener('change', () => {
    card.hcOmit42 = false;
    sync42();
  });
  function sync42() {
    const retail = ['retail', 'repeat'].includes(card.hcBackLayout);
    labEl('hcShowBackQr').disabled = retail && !card.hcShowBackQr;
    labEl('hcCautionBody').parentElement.hidden = card.hcBackLayout === 'retail';
  }
  window.syncRetail42 = sync42;
  sync42();
}
// Keep the template controls together without moving the editor's scroll position.
function packagingTemplates42(head, last, id, expanded = false) {
  const panel = document.createElement('div');
  panel.id = id;
  panel.className = 'packaging-templates42';
  const contents = document.createRange();
  contents.setStartAfter(head);
  contents.setEndAfter(last);
  panel.append(contents.extractContents());
  head.after(panel);
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'template-toggle42';
  toggle.textContent = pickLocaleLabel(['Templates','テンプレート','範本','模板','템플릿','แม่แบบ']);
  toggle.setAttribute('aria-controls', id);
  const show = open => {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.onclick = () => show(panel.hidden);
  head.prepend(toggle);
  show(expanded);
}

function packagingCloseLabel42() {
  return pickLocaleLabel(['Close','閉じる','關閉','关闭','닫기','ปิด']);
}

function openHeader42() {
  if (document.getElementById('studio42')) return;
  if (historyDebounceTimer !== null) commitHistoryNow();
  let st = stickers[ui.activeIdx];
  const t = say42;
  const dlg = document.createElement('dialog');
  dlg.id = 'studio42';
  dlg.setAttribute('aria-label', headerName42());
  dlg.innerHTML =
    '<header><strong></strong><span></span><button id="done42"></button></header><div class="grid42"><div class="left42"><nav></nav><div id="art42" tabindex="0"></div><output id="sizes42"></output><div id="errors42" role="status"></div></div><div class="right42"><nav></nav><div id="controls42"></div></div></div><footer class="top42"><span role="status"></span><button id="undo42">↶</button><button id="redo44">↷</button><button id="proof42"></button><button id="zip42"></button></footer>';
  document.body.append(dlg);
  const q = (sel) => dlg.querySelector(sel);
  q('strong').textContent = headerName42();
  q('header span').textContent = st.badgeNum + ' · ' + st.titleText;
  q('#done42').textContent = packagingCloseLabel42();
  q('#proof42').textContent = t('Proof PDF|校正 PDF|校樣 PDF|校样 PDF|교정 PDF|ตัวอย่าง PDF');
  q('#zip42').textContent = t('Print ZIP|印刷 ZIP|印刷 ZIP|印刷 ZIP|인쇄 ZIP|พิมพ์ ZIP');
  const undo = q('#undo42'), redo = q('#redo44');
  function nameControl(el, text) {
    el.title = text;
    el.setAttribute('aria-label', text);
    return el;
  }
  nameControl(undo,t('Undo|元に戻す|復原|撤销|실행 취소|เลิกทำ'));
  nameControl(redo,t('Redo|やり直す|重做|重做|다시 실행|ทำซ้ำ'));
  const linkChoices={yes:t('Yes|はい|是|是|예|ใช่'),no:t('No|いいえ|否|否|아니요|ไม่')};
  const area = q('#controls42'),
    views = q('.left42 nav'),
    tabs = q('.right42 nav');
  let view = 'folded-front',
    tab = 1,
    working = false;
  function done() {
    if (working) return;
    resize.disconnect();
    clearTimeout(tileTimer);
    dlg.close();
    dlg.remove();
    syncAllControls();
    renderStage();
    persistStudioState();
  }
  dlg.onkeydown = (e) => e.stopPropagation();
  dlg.oncancel = (e) => {
    e.preventDefault();
    done();
  };
  q('#done42').onclick = done;
  function rewind(action) {
    if(working) return;
    const scroll=area.scrollTop;
    action();
    st=stickers[ui.activeIdx];
    q('header span').textContent=st.badgeNum+' · '+st.titleText;
    scope.value=isActiveCardIndependent()?'own':'shared';
    build();
    area.scrollTop=scroll;
  }
  undo.onclick=()=>rewind(performUndo);
  redo.onclick=()=>rewind(performRedo);
  const btn = (parent, label, fn) => {
    const b = makeLabButton(label, fn);
    b.type = 'button';
    parent.append(b);
    return b;
  };
  const words = [
    'Front|表面|正面|正面|앞면|ด้านหน้า',
    'Back|裏面|背面|背面|뒷면|ด้านหลัง',
    'Flat|展開図|展開|展开|전개도|แผ่นราบ',
    'On bag|袋装着時|袋裝|袋装|포장|บนถุง',
  ];
  const art=q('#art42');
  const preview=t('Preview|プレビュー|預覽|预览|미리보기|ตัวอย่าง');
  nameControl(views,preview);
  nameControl(tabs,t('Edit header|ヘッダー編集|編輯吊卡|编辑吊卡|헤더 편집|แก้ไขหัวถุง'));
  const face=nameControl(add('select','',views),preview);
  face.id='face44';
  ['folded-front','folded-back','flat'].forEach((mode,i)=>face.add(new Option(t(words[i]),mode)));
  face.add(new Option(t('Check folded header|折畳み確認|摺疊檢查|折叠检查|접기 확인|ตรวจการพับ'), 'fold-check'));
  face.add(new Option(t('Bag mockup|袋モック|袋裝模擬|袋装模拟|봉투 목업|จำลองถุง'), 'bag-mockup'));
  face.add(new Option(t('Spot plate|箔・白版プレビュー|專色版預覽|专色版预览|별색 판 미리보기|พรีวิวเพลตสปอต'), 'spot-plate'));
  let bagFlipped = false;
  let nudgeActive = false;
  let nudgeTarget = 'art';
  let tplGroup42 = 'all';
  let templatesOpen = false;
  const foldCheckBtn = btn(views, t('Check folded header|折畳み確認|摺疊檢查|折叠检查|접기 확인|ตรวจการพับ'), () => {
    nudgeActive = false;
    view = view === 'fold-check' ? 'folded-front' : 'fold-check';
    zoomTo(1);
    paint();
  });
  foldCheckBtn.id = 'btnCheckFolded42';
  const bagMockBtn = btn(views, t('Bag view|袋プレビュー|袋裝預覽|袋装预览|봉투 보기|มุมมองถุง'), () => {
    nudgeActive = false;
    view = view === 'bag-mockup' ? 'folded-front' : 'bag-mockup';
    zoomTo(1);
    paint();
  });
  bagMockBtn.id = 'btnBagMockup42';
  const nudgeBtn = btn(views, t('Nudge|位置調整|拖曳微調|拖动微调|위치 이동|เลื่อนตำแหน่ง'), () => {
    if (view !== 'folded-front') view = 'folded-front';
    nudgeActive = !nudgeActive;
    zoomTo(1);
    paint();
  });
  nudgeBtn.id = 'btnNudgeHeader42';
  nudgeBtn.title = t('Drag directly on the front preview to nudge artwork (X/Y) or title (Y)|表面プレビュー上で直接ドラッグして原画やタイトル位置を調整|在正面預覽直接拖曳以調整圖片或標題位置|在正面预览直接拖动以调整图片或标题位置|앞면 미리보기에서 드래그해 그림이나 제목 위치를 조정|ลากบนตัวอย่างด้านหน้าเพื่อขยับภาพหรือหัวเรื่อง');
  face.onchange=()=>{nudgeActive=false;view=face.value;zoomTo(1);paint()};
  const zoomOut=nameControl(btn(views,'−',()=>zoomTo(zoom/1.5)),t('Zoom out|縮小|縮小|缩小|축소|ย่อ'));
  const reset=nameControl(btn(views,'',()=>zoomTo(1)),t('Fit preview|全体表示|符合視窗|适合窗口|화면 맞춤|พอดี'));
  reset.id='reset44';
  const zoomIn=nameControl(btn(views,'+',()=>zoomTo(zoom*1.5)),t('Zoom in|拡大|放大|放大|확대|ขยาย'));
  const bag=btn(views,t(words[3]),()=>{done();window.openBag42()});
  bag.dataset.mode='bag';
  let zoom=1, dx=0, dy=0, drag=null, nudgeDrag=null;
  nameControl(art,t('Zoom in to drag or use arrow keys. Double-click to zoom or fit.|拡大後にドラッグまたは矢印キーで移動。ダブルクリックで拡大・縮小。|放大後可拖曳或使用方向鍵。雙擊縮放。|放大后可拖动或使用方向键。双击缩放。|확대 후 드래그하거나 방향키를 사용하세요. 두 번 클릭하면 확대 또는 축소됩니다.|ขยายแล้วลากหรือใช้ปุ่มลูกศร ดับเบิลคลิกเพื่อซูม'));
  function position(){
    const svg=art.firstElementChild;
    // Simulation modes (fold-check & bag-mockup) use interactive figures rather than a zoomable SVG.
    const canZoom = svg instanceof SVGSVGElement && view !== 'fold-check' && view !== 'bag-mockup';
    reset.disabled = !canZoom;
    if (!canZoom) {
      zoom = 1;
      dx = dy = 0;
      reset.textContent = '100%';
      zoomOut.disabled = zoomIn.disabled = true;
      art.classList.remove('zoom44');
      art.classList.remove('nudge42');
      return;
    }
    if (zoom > 1 && nudgeActive) {
      nudgeActive = false;
      nudgeBtn.setAttribute('aria-pressed', 'false');
      q('#nudgeBar42')?.remove();
    }
    const box=svg.viewBox.baseVal;
    const k=Math.min(svg.clientWidth/box.width,svg.clientHeight/box.height)*zoom;
    const clamp=(v,limit)=>Math.sign(v)*Math.min(Math.abs(v),Math.max(0,limit));
    dx=clamp(dx,(k*box.width-svg.clientWidth)/2);
    dy=clamp(dy,(k*box.height-svg.clientHeight)/2);
    svg.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';
    reset.textContent=zoom===1?t('Fit|全体|符合|适合|맞춤|พอดี'):Math.round(zoom*100)+'%';
    zoomOut.disabled=zoom===1;
    zoomIn.disabled=zoom===6;
    art.classList.toggle('zoom44',zoom>1);
    art.classList.toggle('nudge42', nudgeActive && zoom === 1 && view === 'folded-front');
  }
  function zoomTo(next){
    next=Math.min(6,Math.max(1,next));
    dx*=next/zoom;dy*=next/zoom;zoom=next;position();
  }
  const resize=new ResizeObserver(position);
  resize.observe(art);
  art.ondblclick=e=>{
    if (e.target && e.target.closest('#nudgeBar42,.bag-mockup42,.fold-check42')) return;
    zoomTo(zoom===1?2.25:1);
  };
  function syncNudgeFields42() {
    const setInp = (k, val) => {
      const inp = area.querySelector(`[data-key="${k}"]`);
      if (inp) inp.value = val;
    };
    setInp('hcArtX42', card.hcArtX42 ?? 0);
    setInp('hcArtY42', card.hcArtY42 ?? 0);
    setInp('hcY42', card.hcY42 ?? 0);
  }
  art.onpointerdown=e=>{
    if (e.button !== 0 || !e.isPrimary) return;
    if (e.target && e.target.closest('#nudgeBar42,.bag-mockup42,.fold-check42')) return;
    if (zoom > 1) {
      drag={id:e.pointerId,x:e.clientX-dx,y:e.clientY-dy};
      art.setPointerCapture(e.pointerId);
      return;
    }
    if (nudgeActive && view === 'folded-front') {
      const svg = art.firstElementChild;
      if (!(svg instanceof SVGSVGElement)) return;
      const rect = svg.getBoundingClientRect();
      const box = svg.viewBox.baseVal;
      const scaleMmPerPx = box.width && rect.width ? Math.max(box.width / rect.width, box.height / rect.height) : 0.25;
      nudgeDrag = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        mmPerPx: scaleMmPerPx,
        origArtX: Number(card.hcArtX42) || 0,
        origArtY: Number(card.hcArtY42) || 0,
        origTitleY: Number(card.hcY42) || 0,
        moved: false,
      };
      art.setPointerCapture(e.pointerId);
    }
  };
  art.onpointermove=e=>{
    if (drag?.id === e.pointerId) {
      dx=e.clientX-drag.x;dy=e.clientY-drag.y;position();
      return;
    }
    if (nudgeDrag?.id === e.pointerId) {
      const dMmX = (e.clientX - nudgeDrag.startX) * nudgeDrag.mmPerPx;
      const dMmY = (e.clientY - nudgeDrag.startY) * nudgeDrag.mmPerPx;
      if (Math.abs(dMmX) > 0.1 || Math.abs(dMmY) > 0.1) nudgeDrag.moved = true;
      if (nudgeTarget === 'title') {
        const nextY = +Math.max(-10, Math.min(10, Math.round((nudgeDrag.origTitleY + dMmY) * 4) / 4)).toFixed(2);
        card.hcY42 = nextY;
      } else {
        card.hcArtX42 = +Math.max(-12, Math.min(12, Math.round((nudgeDrag.origArtX + dMmX) * 2) / 2)).toFixed(2);
        card.hcArtY42 = +Math.max(-12, Math.min(12, Math.round((nudgeDrag.origArtY + dMmY) * 2) / 2)).toFixed(2);
      }
      syncNudgeFields42();
      paint();
    }
  };
  const endNudgeDrag = () => {
    if (nudgeDrag) {
      const didMove = nudgeDrag.moved;
      nudgeDrag = null;
      if (didMove) {
        commitHistoryNow();
        clearTimeout(tileTimer);
        if (tab === 1) tileTimer = setTimeout(refreshTiles, 160);
      }
    }
    drag = null;
  };
  art.onpointerup = endNudgeDrag;
  art.onlostpointercapture = endNudgeDrag;
  art.onkeydown=e=>{
    if (view === "fold-check" || view === "bag-mockup") return;
    const move={ArrowUp:[0,30],ArrowDown:[0,-30],ArrowLeft:[30,0],ArrowRight:[-30,0]}[e.key];
    if(move){dx+=move[0];dy+=move[1];position()}
    else if(e.key==='+'||e.key==='=')zoomIn.click();
    else if(e.key==='-')zoomOut.click();
    else if(e.key==='0')reset.click();
    else return;
    e.preventDefault();
  };
  const titles = ['Size|寸法|尺寸|尺寸|크기|ขนาด', words[0], words[1], 'Print|印刷|印刷|印刷|인쇄|พิมพ์'];
  function go(i) {
    tab = i;
    zoomTo(1);
    view = ['flat', 'folded-front', 'folded-back', 'flat'][i];
    build();
    area.scrollTop = 0;
  }
  titles.forEach((label, i) => btn(tabs, t(label), () => go(i)));
  function change(patch, rebuild = true, delayed = false) {
    if (patch.hcBackLayout) patch.hcOmit42 = false;
    if (!delayed && historyDebounceTimer !== null) commitHistoryNow();
    Object.assign(card, patch);
    if (Object.hasOwn(patch, 'hcColorway') && typeof activeBrandPlates === 'function') {
      activeBrandPlates().forEach((plate) => {
        plate.colourway = patch.hcColorway || '';
      });
    }
    if (delayed) scheduleHistoryCommit();
    else commitHistoryNow();
    if (Object.hasOwn(patch, 'hcFont42') && typeof loadActiveFonts === 'function') {
      loadActiveFonts().then(() => { if (dlg.open) { paint(); if (tab === 1) refreshTiles(); } });
    }
    if(rebuild)build();
    else {
      paint();
      clearTimeout(tileTimer);
      if(tab===1)tileTimer=setTimeout(refreshTiles,180);
    }
  }
  function paint() {
    const g = geometry42();
    foldCheckBtn.setAttribute('aria-pressed', String(view === 'fold-check'));
    bagMockBtn.setAttribute('aria-pressed', String(view === 'bag-mockup'));
    nudgeBtn.setAttribute('aria-pressed', String(nudgeActive && view === 'folded-front'));
    nudgeBtn.disabled = view === 'fold-check' || view === 'bag-mockup' || view === 'spot-plate' || view === 'folded-back' || view === 'flat';
    if (view === 'bag-mockup') {
      const sideMode = bagFlipped ? 'folded-back' : 'folded-front';
      const hdrSvg = renderHeaderCardSVG('bagm42-', { viewMode: sideMode, includeGuides: false });
      const fin = card.hcBagFinish || 'clear';
      const bagRatioPct = +Math.max(46, Math.min(100, (g.bag / g.w) * 100)).toFixed(1);
      const stapleBotPct = +Math.max(4, Math.min(45, (g.edge / g.h) * 100)).toFixed(1);
      const stapleWPct = +Math.max(4, Math.min(18, (g.crown / g.w) * 100)).toFixed(1);
      const staplesHtml = g.positions
        .map((px) => {
          const leftPct = +Math.max(4, Math.min(96, (px / g.w) * 100 - stapleWPct / 2)).toFixed(1);
          return `<span class="${bagFlipped ? 'hc-staple-back' : 'hc-staple-front'}" style="left:${leftPct}%;bottom:${stapleBotPct}%;width:${stapleWPct}%"></span>`;
        })
        .join('');
      const bagArtUrl = getStickerArtUrl(st);
      const finClass = fin === 'frosted' ? ' hc-poly-bag-frosted' : fin === 'tinted' ? ' hc-poly-bag-tinted' : '';
      const bagFinLabels = {
        clear: t('Clear|透明|透明|透明|투명|ใส'),
        frosted: t('Frosted|半透明|霧面|磨砂|반투명|ฝ้า'),
        tinted: t('Tinted|着色|染色|染色|틴트|สีชา'),
      };
      const finBtns = ['clear', 'frosted', 'tinted']
        .map(
          (k) =>
            `<button type="button" data-bag-fin="${k}" aria-pressed="${String(fin === k)}">${escXml(bagFinLabels[k])}</button>`
        )
        .join('');
      q('#art42').innerHTML =
        `<div class="bag-mockup42">` +
        `<div class="bag-mockup-bar42">` +
        `<button type="button" id="btnFlipBag42">${escXml(bagFlipped ? t('Show front|表面を表示|顯示正面|显示正面|앞면 보기|แสดงด้านหน้า') : t('Flip to back|裏面を見る|翻至背面|翻至背面|뒷면 보기|พลิกดูด้านหลัง'))}</button>` +
        `<div class="bag-fin-group42" role="group" aria-label="${escXml(t('Bag finish|袋の質感|袋身材質|袋身材质|봉투 질감|ผิวถุง'))}">${finBtns}</div>` +
        `<button type="button" id="btnBagStudioJump42">${escXml(t('Full Bag Studio →|袋スタジオを開く →|開啟完整袋裝室 →|打开完整袋装室 →|전체 봉투 스튜디오 →|เปิดสตูดิโอถุง →'))}</button>` +
        `</div>` +
        `<div class="bag-mockup-stage42">` +
        `<div class="bag-assembly42">` +
        `<div class="bag-header-wrap42">${hdrSvg}${staplesHtml}</div>` +
        `<div class="hc-poly-bag bag-body42${finClass}" style="width:${bagRatioPct}%">` +
        `${bagArtUrl ? `<img class="bag-toy-ghost42" src="${escXml(bagArtUrl)}" alt="" />` : ''}` +
        `</div>` +
        `</div>` +
        `</div>` +
        `<div class="bag-mockup-meta42">${escXml(`${bagFlipped ? t(words[1]) : t(words[0])} · ${g.w}×${g.h} mm · ${t('Bag|袋|袋|袋|봉투|ถุง')} ${g.bag} mm · ${g.positions.length} ${t('staples|針|釘|钉|스테이플|ลวด')}`)}</div>` +
        `</div>`;
      const flipEl = q('#btnFlipBag42');
      if (flipEl) flipEl.onclick = () => { bagFlipped = !bagFlipped; paint(); };
      const jumpEl = q('#btnBagStudioJump42');
      if (jumpEl) jumpEl.onclick = () => { done(); window.openBag42(); };
      q('.bag-fin-group42')?.querySelectorAll('[data-bag-fin]').forEach((b) => {
        b.onclick = () => change({ hcBagFinish: b.dataset.bagFin }, false);
      });
    } else if (view === 'spot-plate') {
      const mode = card.hcSpotMode42 === 'white' ? 'white' : 'foil';
      q('#art42').innerHTML = renderHeaderSpotMaskSVG42('spprev42-', {
        spotMode: mode,
        includeBleed: !!ui.packBleed,
        includeGuides: true,
        plate26: st,
        widthAttr: '100%',
        heightAttr: '100%',
      });
    } else if (view === 'fold-check') {
      const frontArt = renderHeaderCardSVG('foldf42-', { viewMode: 'folded-front', includeGuides: false });
      const backArt = renderHeaderCardSVG('foldb42-', { viewMode: 'folded-back', includeGuides: false });
      const flags = checkFoldCollisions42(card, g, st);
      q('#art42').innerHTML =
        '<div class="fold-check42">' +
        '<div class="fold-check-badge42">Simulation · Folded collector check (back is upright after folding; guides never appear in clean exports)</div>' +
        '<div class="fold-check-grid42">' +
        '<figure class="fold-check-card42"><figcaption>Front (folded · ' + g.w + '×' + g.h + ' mm · Bag ' + g.bag + ' mm)</figcaption><div class="fold-stage42">' + frontArt + renderFoldCheckOverlay42(g, 'FRONT') + '</div></figure>' +
        '<figure class="fold-check-card42"><figcaption>Back (upright after folding)</figcaption><div class="fold-stage42">' + backArt + renderFoldCheckOverlay42(g, 'BACK') + '</div></figure>' +
        '</div>' +
        '<div class="fold-check-hw42">' +
        '<label>Hole offset (mm)<input id="fcHoleOff42" type="number" min="2" max="40" step="0.5" value="' + g.offset + '"></label>' +
        '<label>Staple edge (mm)<input id="fcEdge42" type="number" min="1" max="30" step="0.5" value="' + g.edge + '"></label>' +
        '<label>Staples<select id="fcStapleCnt42"><option value="0"' + (g.positions.length === 0 ? ' selected' : '') + '>0</option><option value="1"' + (g.positions.length === 1 ? ' selected' : '') + '>1</option><option value="2"' + (g.positions.length === 2 ? ' selected' : '') + '>2</option><option value="3"' + (g.positions.length === 3 ? ' selected' : '') + '>3</option></select></label>' +
        '</div>' +
        '<div id="foldCollisions42" class="fold-check-flags42"></div>' +
        '</div>';
      const fcHole = q('#fcHoleOff42');
      const fcEdge = q('#fcEdge42');
      const fcCnt = q('#fcStapleCnt42');
      // Replacing a focused number field may fire another change during blur.
      function bindHardware(field, key, fallback) {
        if (!field) return;
        field.onchange = () => {
          field.onchange = null;
          change({ [key]: Number(field.value) || fallback }, false);
        };
      }
      bindHardware(fcHole, 'hcHoleOffset42', 6.2);
      bindHardware(fcEdge, 'hcEdge42', 4.5);
      bindHardware(fcCnt, 'hcStapleCount', 0);
      const flagBox = q('#foldCollisions42');
      if (flagBox) {
        if (!flags.length) {
          const ok = document.createElement('span');
          ok.className = 'fold-ok42';
          ok.textContent = '✓ No logo, title, hole, or staple collisions detected in simulation.';
          flagBox.append(ok);
        } else {
          flags.forEach((f) => btn(flagBox, '⚠ ' + f.msg, () => go(f.tab)));
        }
      }
    } else {
      q('#art42').innerHTML = renderHeaderCardSVG('studio42-', {
        viewMode: view,
        includeGuides: view === 'flat',
      });
      if (nudgeActive && view === 'folded-front') {
        const canTitle = Boolean(card.hcDesign42);
        if (!canTitle && nudgeTarget === 'title') nudgeTarget = 'art';
        const flags = checkFoldCollisions42(card, g, st);
        const bar = document.createElement('div');
        bar.id = 'nudgeBar42';
        bar.className = 'nudge-bar42';
        const ax = Number(card.hcArtX42) || 0;
        const ay = Number(card.hcArtY42) || 0;
        const ty = Number(card.hcY42) || 0;
        const fmtMm = (v) => (v > 0 ? '+' : '') + v.toFixed(1);
        const readout =
          nudgeTarget === 'title'
            ? `Title Y ${fmtMm(ty)} mm`
            : `Art X ${fmtMm(ax)} · Y ${fmtMm(ay)} mm`;
        bar.innerHTML =
          `<button type="button" data-nudge-target="art" aria-pressed="${String(nudgeTarget === 'art')}">${escXml(t('Drag Art|原画を移動|拖曳圖片|拖动图片|그림 이동|ลากภาพ'))}</button>` +
          `<button type="button" data-nudge-target="title" aria-pressed="${String(nudgeTarget === 'title')}"${canTitle ? '' : ' disabled'}>${escXml(t('Drag Title|タイトル上下|拖曳標題|拖动标题|제목 이동|ลากหัวเรื่อง'))}</button>` +
          `<span class="nudge-coords42">${escXml(readout)}</span>` +
          `${flags.length ? `<span class="nudge-warn42" title="${escXml(flags.map((f) => f.msg).join(' '))}">⚠ ${flags.length}</span>` : `<span class="nudge-ok42">✓</span>`}` +
          `<button type="button" id="btnNudgeReset42">${escXml(t('Reset|戻す|重設|重置|초기화|รีเซ็ต'))}</button>`;
        q('#art42').append(bar);
        bar.querySelectorAll('[data-nudge-target]').forEach((b) => {
          b.onclick = () => {
            nudgeTarget = b.dataset.nudgeTarget;
            paint();
          };
        });
        const rst = q('#btnNudgeReset42');
        if (rst) {
          rst.onclick = () => {
            change(nudgeTarget === 'title' ? { hcY42: 0 } : { hcArtX42: 0, hcArtY42: 0 }, false);
            syncNudgeFields42();
          };
        }
      }
    }
    face.value=view;
    position();
    undo.disabled=working||labEl('btnMainUndo').disabled;
    redo.disabled=working||labEl('btnMainRedo').disabled;
    q('#sizes42').textContent =
      g.w +
      ' × ' +
      g.h +
      ' mm  ·  ' +
      t(words[2]) +
      ' ' +
      g.w +
      ' × ' +
      g.h * 2 +
      ' mm  ·  ' +
      t('Bag|袋|袋|袋|봉투|ถุง') +
      ' ' +
      g.bag +
      ' mm' + (g.w===g.bag?'':'  ·  Δ '+ ((g.w-g.bag)/2)+' mm / '+t('side|片側|側|侧|쪽|ด้าน'));
    const errors = checkHeader42();
    const out = q('#errors42');
    out.replaceChildren();
    errors.forEach((e) =>
      btn(out, '⚠ ' + say42(faults42[e]), () =>
        go(['punch', 'staples', 'space'].includes(e) ? 0 : e === 'art' ? 1 : 2)
      )
    );
    q('#zip42').disabled = working || !!errors.length;
    q('footer span').textContent = errors.length
      ? t('Check the highlighted settings|設定を確認|檢查標示設定|检查标记设置|설정 확인|ตรวจการตั้งค่า')
      : card.hcRun42==='master'?t('One print master|共通原稿 1 点|一份共用稿|一份共用稿|공통 원본 1개|ต้นฉบับเดียว')
      : t('One file set per release|各版ごとに出力|各版分開輸出|各版单独输出|버전별 파일|แยกไฟล์ตามรุ่น');

    for (const [i, b] of Array.from(tabs.children).entries())
      b.setAttribute('aria-pressed', String(i === tab));
  }
  function add(tag, text, parent = area) {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  }
  const label = (txt) => add('label', txt);
  function input(key, txt, def = '', kind = 'text', min, max, step = 1) {
    const l = label(txt),
      node = document.createElement(kind === 'textarea' ? 'textarea' : 'input');
    l.append(node);
    node.dataset.key = key;
    if (kind !== 'textarea') node.type = kind;
    if (kind === 'number') {
      node.min = min;
      node.max = max;
      node.step = step;
    }
    node.value = card[key] ?? def;
    if (kind === 'checkbox') node.checked = !!card[key];
    node.oninput = () => {
      if ((kind === 'number' && !node.validity.valid) || (kind === 'number' && !node.value)) return;
      const val = kind === 'number' ? +node.value : kind === 'checkbox' ? node.checked : node.value;
      const patch = { [key]: val };
      if (['hcAgeNote', 'hcCautionBody'].includes(key)) patch.hcOmit42 = false;
      change(patch, kind === 'checkbox', kind !== 'checkbox');
    };
    if (kind === 'number') node.onchange = () => (node.value = card[key] ?? def);
    return node;
  }
  function select(key, txt, values, def, handler) {
    const el = document.createElement('select');
    el.dataset.key = key;
    el.name = key;
    label(txt).append(el);
    for (const [k, v] of Object.entries(values)) el.add(new Option(v, k));
    el.value = card[key] ?? def;
    el.onchange = () => (handler ? handler(el.value) : change({ [key]: el.value }));
    return el;
  }
  const labels44={
    hcSize:{custom:'Custom size|自由サイズ|自訂尺寸|自定尺寸|사용자 지정|กำหนดเอง'},
    hcShape:{
      rect:'Rectangle|長方形|矩形|矩形|직사각형|สี่เหลี่ยม',
      arched:'Arched shoulders|アーチ肩|拱肩|拱肩|아치형|ไหล่โค้ง',
      scalloped:'Scalloped edge|波型|波浪邊|波浪边|물결형|ขอบหยัก',
      'kaiju-crest':'Kaiju crest|怪獣紋型|怪獸紋型|怪兽纹型|괴수 문장형|ทรงตราไคจู',
      notched:'Ticket notch|切り欠き|票券切口|票券切口|티켓형|ขอบตั๋ว',
      'ema-gable':'Shrine gable|絵馬屋根型|繪馬屋簷型|绘马屋檐型|에마 지붕형|ทรงจั่วศาลเจ้า',
      'torii-wing':'Torii wing|鳥居翼型|鳥居翼型|鸟居翼型|도리이 날개형|ทรงปีกโทริอิ',
      'kumo-crest':'Cloud lip|瑞雲縁型|瑞雲邊緣|瑞云边缘|구름 가장자리|ขอบเมฆญี่ปุ่น',
      'pill-soft':'Soft pill|丸角ソフト型|柔圓角型|柔圆角型|부드러운 라운드|มุมมนร่วมสมัย'},
    hcHoleType:{
      none:'No hole|穴なし|無孔|无孔|구멍 없음|ไม่เจาะรู',
      round:'Round hole|丸穴|圓孔|圆孔|원형 구멍|รูกลม',
      euro:'Euro-slot|ユーロ穴|歐式掛孔|欧式挂孔|유로 슬롯|รูแขวนยูโร'},
    hcFrontLayout:{
      'left-art':'Art on left|左にイラスト|左側插圖|左侧插图|왼쪽 그림|ภาพด้านซ้าย',
      centered:'Centred|中央揃え|置中|居中|가운데|กึ่งกลาง',
      'split-banner':'Split banner|分割帯|分割橫幅|分割横幅|분할 배너|แถบแบ่ง'},
    hcBackLayout:{
      caution:'Maker & warnings|メーカー・注意事項|廠商與注意事項|厂商和注意事项|제조사 및 주의 사항|ผู้ผลิตและคำเตือน',
      edition:'Edition & credits|限定番号・クレジット|版號與名單|版号与名单|에디션 및 제작진|รุ่นและเครดิต',
      minimal:'Minimal|シンプル|簡約|简约|간결하게|เรียบง่าย',
      repeat:'Repeat front|表面と同じ|同正面|同正面|앞면과 동일|เหมือนด้านหน้า',
      retail:'Retail barcode|販売用バーコード|零售條碼|零售条码|판매용 바코드|บาร์โค้ดขายปลีก',
      lineup:'Series checklist|シリーズ一覧|系列清單|系列清单|시리즈 체크리스트|รายการสะสมทั้งชุด',
      stats:'Kaijū stat sheet|怪獣データ|怪獸數據|怪兽数据|괴수 능력치|ข้อมูลพลังไคจู',
      bilingual:'Bilingual columns (EN / JA)|日英二段組|雙語雙欄 (英/日)|双语双栏 (英/日)|한눈에 영/일 2단|สองภาษา (EN / JA)'},
    hcBackTheme:{
      match:'Match front|表面に合わせる|配合正面|匹配正面|앞면과 동일|ตามด้านหน้า',
      washi:'Cream washi|生成り和紙|米色和紙|米色和纸|미색 화지|วาชิสีครีม',
      white:'White|白|白色|白色|흰색|สีขาว',
      sumi:'Sumi black|墨黒|墨黑|墨黑|먹색|ดำหมึก'},
    hcTitleWarp:{
      none:'Straight|直線|直線|直线|직선|ตรง',
      arch:'Shōwa arch|昭和アーチ|昭和拱形|昭和拱形|쇼와 아치|โค้งโชวะ',
      wave:'Kaijū wave|怪獣ウェーブ|怪獸波浪|怪兽波浪|괴수 웨이브|คลื่นไคจู',
      bulge:'70s bulge|70年代バルジ|70年代凸起|70年代凸起|70년대 볼록|นูนยุค 70'},
    hcTitleStyle42:{
      auto:'Auto (paper-aware)|自動（紙色に合わせる）|自動|自动|자동|อัตโนมัติ',
      clean:'Clean ink|プレーン|純色|纯色|깔끔하게|หมึกเรียบ',
      keyline:'Keyline outline|縁取り|描邊|描边|외곽선|เส้นขอบ',
      shadow:'Shōwa shadow|昭和シャドウ|昭和陰影|昭和阴影|쇼와 그림자|เงาโชวะ',
      gold:'Gold foil|金箔グラデ|金箔漸層|金箔渐变|금박|ฟอยล์ทอง',
      chrome:'Tokusatsu chrome|特撮クロム|特攝鉻銀|特摄铬银|크롬|โครเมียม',
      sunset:'Dagashiya sunset|昭和サンセット|夕陽漸層|夕阳渐变|선셋|ซันเซ็ต'},
    hcFrameStyle42:{
      auto:'Auto (layout default)|自動（標準）|自動|自动|자동|อัตโนมัติ',
      none:'None (borderless)|枠なし|無邊框|无边框|테두리 없음|ไร้กรอบ',
      single:'Single hairline|単線枠|單線框|单线框|단선 프레임|กรอบเส้นเดี่ยว',
      double:'Double silhouette|二重輪郭枠|雙層輪廓框|双层轮廓框|이중 윤곽선|กรอบคู่ตามทรง',
      wagara:'Wagara pattern band|和柄帯枠|和紋帶框|和纹带框|와가라 띠|กรอบลายญี่ปุ่น',
      corners:'Corner medallions|四隅飾り枠|四角徽飾框|四角徽饰框|모서리 문장|กรอบมุมประดับ'},
    hcGroundFx42:{
      none:'None (plain stock)|なし（紙地のみ）|無|无|없음|ไม่มี',
      sunburst:'70s sunburst|昭和集中線|復古放射光|复古放射光|선버스트|รัศมีโชวะ',
      halftone:'Retro halftone|網点グラデ|網點漸層|网点渐变|하프톤|ฮาล์ฟโทน',
      sashiko:'Sashiko cloth|刺し子布地|刺子繡布紋|刺子绣布纹|사시코 원단|ผ้าซาชิโกะ'},
    hcTategakiBand42:{
      none:'Off|なし|關閉|关闭|끄기|ปิด',
      right:'Right vertical band|右端 縦書き帯|右側直排題簽|右侧竖排题签|오른쪽 세로띠|แถบแนวตั้งขวา',
      left:'Left vertical band|左端 縦書き帯|左側直排題簽|左侧竖排题签|왼쪽 세로띠|แถบแนวตั้งซ้าย'},
    hcArtBadge42:{
      none:'None|なし|無|无|없음|ไม่มี',
      circle:'Medallion ring|円形紋枠|圓形紋章框|圆形纹章框|원형 메달|วงกลมตรา',
      burst:'Kaijū starburst|怪獣スターバースト|怪獸星芒|怪兽星芒|괴수 스타버스트|แฉกไคจู',
      arch:'Shrine arch|鳥居アーチ|拱門窗框|拱门窗框|아치 창|ซุ้มโค้ง'},
    hcBackStyle42:{
      ledger:'Collector ledger (labeled)|標本台帳（項目見出し付）|典藏規格表（含標籤）|典藏规格表（含标签）|수집가 사양표|ตารางข้อมูลสะสม',
      plain:'Plain text lines|プレーン文章|純文字行|纯文字行|일반 텍스트|ข้อความเรียบ'},
    hcFlashBadge42:{
      none:'Off|なし|關閉|关闭|끄기|ปิด',
      burst:'Starburst flash|ギザギザ星|星芒閃標|星芒闪标|스타버스트|แฉกดาว',
      ribbon:'Corner ribbon|斜めリボン|斜角緞帶|斜角缎带|코너 리본|ริบบิ้นมุม',
      seal:'Hanko seal tag|朱印タグ|朱印小章|朱印小章|도장 태그|ตราประทับ'},
    hcPriceStyle42:{
      circle:'Vintage circle|丸型プライス|圓形價標|圆形价标|원형 가격표|วงกลมราคา',
      lozenge:'Pill lozenge|角丸帯|膠囊價標|胶囊价标|캡슐형|แถบราคา'},
    hcStockFinish42:{
      none:'Digital clean (off)|なし（フラット）|無材質模擬|无材质模拟|없음|ไม่จำลองผิว',
      washi:'Warm Washi paper|温もり和紙|溫潤和紙|温润和纸|따뜻한 화지|กระดาษวาชิ',
      matte:'Matte coated 350gsm|マットコート紙|霧面銅版紙|哑光铜版纸|무광 코팅지|กระดาษอาร์ตด้าน',
      kraft:'Kraft chipboard|クラフト厚紙|牛皮厚卡|牛皮厚卡|크라프트 보드|กระดาษคราฟท์',
      'silver-foil':'Silver foil board|銀ホイル台紙|銀箔卡紙|银箔卡纸|은박 보드|บอร์ดฟอยล์เงิน',
      'holo-prism':'Holo prism board|ホロプリズム台紙|雷射稜鏡卡|镭射棱镜卡|홀로 프리즘|บอร์ดโฮโลแกรม'},
    hcStampMode:{none:'Off|なし|關閉|关闭|끄기|ปิด',front:words[0],back:words[1]}
  };
  function original(id){
    return Object.fromEntries(Array.from(labEl(id).options,o=>{
      const key=o.value, translation=labels44[id]?.[key];
      const dimensions=id==='hcSize'&&HEADER_CARD_SIZES[key];
      return [key,translation?t(translation):dimensions?dimensions.w+' × '+dimensions.h+' mm':o.textContent.trim()];
    }));
  }
  function file(key, txt) {
    const row = add('div', '');
    row.className = 'file42';
    const l = add('label', txt, row),
      el = document.createElement('input');
    el.type = 'file';
    el.accept = 'image/png,image/jpeg,image/webp';
    l.append(el);
    el.onchange = () => {
      const dest = card;
      if(!el.files[0])return;
      readFileAsDataUrl(el.files[0], (url) => {
        if (dest === card && dlg.open)
          change({
            [key]: registerArtAsset(url),
            ...(key === 'hcCustomArtAssetId' ? { hcSource42: 'custom' } : {}),
          });
      });
    };
    if (card[key])
      btn(row, '×', () =>
        change({ [key]: null, ...(key === 'hcCustomArtAssetId' ? { hcSource42: 'link' } : {}) })
      ).title = t('Remove|削除|移除|移除|제거|ลบ');
  }
  let tileTimer;
  function refreshTiles(){
    for(const b of area.querySelectorAll('[data-design]')){
      const design=b.dataset.design, old=card;
      try{
        card={...old,hcDesign42:design};
        b.querySelector('svg')?.remove();
        b.insertAdjacentHTML('afterbegin',renderHeaderCardSVG('thumb42'+design,{viewMode:'folded-front',includeGuides:false}));
      }finally{card=old}
    }
    for (const b of area.querySelectorAll('[data-classic-layout]')) {
      const lay = b.dataset.classicLayout, old = card;
      try {
        card = { ...old, hcDesign42: '', hcFrontLayout: lay };
        b.querySelector('svg')?.remove();
        b.insertAdjacentHTML('afterbegin', renderHeaderCardSVG('thumb42c-' + lay, { viewMode: 'folded-front', includeGuides: false }));
      } finally { card = old; }
    }
    for(const b of area.querySelectorAll('[data-showcase]')){
      const preset = HEADER_SHOWCASE_PRESETS.find((x) => x.id === b.dataset.showcase);
      if (!preset) continue;
      const old = card;
      try {
        card = { ...old, ...preset.patch };
        b.querySelector('svg')?.remove();
        b.insertAdjacentHTML('afterbegin', renderHeaderCardSVG('sc42' + preset.id, { viewMode: 'folded-front', includeGuides: false }));
      } finally { card = old; }
    }
    for (const b of area.querySelectorAll('[data-named-tpl]')) {
      const tpl = HEADER_NAMED_TEMPLATES42.find((x) => x.id === b.dataset.namedTpl);
      if (!tpl) continue;
      const old = card;
      try {
        card = { ...old, ...tpl.patch };
        b.querySelector('svg')?.remove();
        b.insertAdjacentHTML('afterbegin', renderHeaderCardSVG('nt42' + tpl.id, { viewMode: 'folded-front', includeGuides: false }));
      } finally { card = old; }
    }
    const custList = getCustomHeaderTemplates42();
    for (const b of area.querySelectorAll('[data-custom-tpl]')) {
      const tpl = custList.find((x) => x.id === b.dataset.customTpl);
      if (!tpl) continue;
      const old = card;
      try {
        card = { ...old, ...tpl.patch };
        b.querySelector('svg')?.remove();
        b.insertAdjacentHTML('afterbegin', renderHeaderCardSVG('ct42' + tpl.id, { viewMode: 'folded-front', includeGuides: false }));
      } finally { card = old; }
    }
  }
  function build() {
    clearTimeout(tileTimer);
    const previousTemplates = q('#headerTemplatePanel');
    if (previousTemplates) templatesOpen = !previousTemplates.hidden;
    area.replaceChildren();
    const g = geometry42(),
      num = (k, l, d, a, b, s) => input(k, l, d, 'number', a, b, s),
      tick = (k, l) => input(k, l, false, 'checkbox');
    if (tab === 0) {
      add('h3', t('Bag & fold|袋と折り|包裝與折線|包装与折线|봉투와 접기|ถุงและรอยพับ'));
      select(
        'hcSize',
        t('Flat size|展開サイズ|展開尺寸|展开尺寸|전개 크기|ขนาดแผ่น'),
        original('hcSize'),
        '100x80',
        (v) => change({ hcSize: v, hcCustomW: g.w, hcCustomH: g.h * 2 })
      );
      if (card.hcSize === 'custom') {
        num('hcCustomW', t('Header width|ヘッダー幅|吊卡寬|吊卡宽|헤더 너비|ความกว้าง'), g.w, 60, 220);
        const folded = num(
          'height42',
          t('Folded height|折りたたみ時の高さ|折後高度|折后高度|접은 높이|ความสูงพับ'),
          g.h,
          25,
          80,
          0.5
        );
        folded.oninput = () => {
          if (folded.value && folded.validity.valid) change({ hcCustomH: +folded.value * 2 }, false, true);
        };
        folded.onchange = () => (folded.value = getHeaderCardDims().h / 2);
      }
      const link = t('Match bag to header|袋幅を連動|袋寬連動|袋宽联动|너비 연결|เชื่อมความกว้าง');
      select('bagLink42', link, linkChoices, card.hcBagWidth42 ? 'no' : 'yes', (v) =>
        change({ hcBagWidth42: v === 'yes' ? null : g.bag })
      );
      if (card.hcBagWidth42)
        num('hcBagWidth42', t('Bag opening|袋口の幅|袋口寬|袋口宽|봉투 너비|ปากถุง'), g.w, 30, 280, 0.5);
      const saved = readStudioPref('headerSize42', null);
      btn(area, t('Save these dimensions|寸法を保存|儲存尺寸|保存尺寸|크기 저장|บันทึกขนาด'), () => {
        const d = geometry42();
        writeStudioPref('headerSize42', [d.w, d.h * 2, card.hcBagWidth42]);
        build();
      });
      if (saved)
        btn(area, '↳ ' + saved[0] + ' × ' + saved[1] + ' mm', () =>
          change({ hcSize: 'custom', hcCustomW: saved[0], hcCustomH: saved[1], hcBagWidth42: saved[2] })
        );
      // Physical Toy Dimension Calculator (v40.55)
      const calcBox = add('details', '');
      calcBox.id = 'toySizeCalc42';
      calcBox.className = 'toy-calc-box';
      const calcSum = add('summary', t('Toy size calculator (mm)|ソフビ寸法から推奨サイズ計算|玩具尺寸計算器|玩具尺寸计算器|토이 크기 계산기|คำนวณขนาดถุงและหัวกระดาษ'), calcBox);
      const calcRow = add('div', '', calcBox);
      calcRow.className = 'toy-calc-grid';
      const mkCalcInp = (id, lbl, val) => {
        const wrap = add('label', lbl, calcRow);
        const inp = add('input', '', wrap);
        inp.id = id;
        inp.type = 'number';
        inp.min = 20;
        inp.max = 240;
        inp.value = val;
        return inp;
      };
      const inpToyW = mkCalcInp('inpToyCalcW', t('Toy W|幅|寬|宽|너비|กว้าง'), 80);
      const inpToyD = mkCalcInp('inpToyCalcD', t('Depth|奥行|深|深|깊이|ลึก'), 40);
      const inpToyH = mkCalcInp('inpToyCalcH', t('Height|高さ|高|高|높이|สูง'), 160);
      const calcOut = add('output', '', calcBox);
      calcOut.id = 'outToyCalc42';
      const computeToyRec = () => {
        const tw = Math.max(20, Math.min(240, Number(inpToyW.value) || 80));
        const td = Math.max(15, Math.min(200, Number(inpToyD.value) || 40));
        const th = Math.max(30, Math.min(350, Number(inpToyH.value) || 160));
        const bagW = Math.max(60, Math.min(240, Math.ceil((tw + td + 16) / 2) * 2));
        const hdrW = Math.min(220, bagW + 2);
        const foldH = Math.max(35, Math.min(60, Math.round(hdrW * 0.42)));
        const bagH = Math.ceil((th + td + 55) / 5) * 5;
        calcOut.textContent = `${t('Recommended|推奨|建議|建议|추천|แนะนำ')}: ${t('Bag|袋|袋|袋|봉투|ถุง')} ${bagW}×${bagH} mm · ${t('Header|ヘッダー|吊卡|吊卡|헤더|หัวกระดาษ')} ${hdrW}×${foldH * 2} mm (${foldH} mm ${t('folded|折|折|折|접힘|พับ')})`;
        return { bagW, hdrW, foldH };
      };
      inpToyW.oninput = inpToyD.oninput = inpToyH.oninput = computeToyRec;
      computeToyRec();
      const applyCalcBtn = btn(calcBox, t('Apply recommended size|推奨サイズを適用|套用建議尺寸|应用建议尺寸|추천 크기 적용|ใช้ขนาดแนะนำ'), () => {
        const rec = computeToyRec();
        change({ hcSize: 'custom', hcCustomW: rec.hdrW, hcCustomH: rec.foldH * 2, hcBagWidth42: rec.bagW });
      });
      applyCalcBtn.id = 'btnApplyToyCalc42';
      select('hcShape', t('Shape|形状|形狀|形状|모양|รูปทรง'), original('hcShape'), 'rect');
      select('hcHoleType', t('Hang hole|吊り穴|吊孔|吊孔|걸이 구멍|รูแขวน'), original('hcHoleType'), 'none');
      if (g.punch) {
        if (card.hcHoleType === 'round') num('hcDiameter42', 'Ø mm', 6, 3, 12, 0.1);
        num('hcHoleOffset42', t('From fold|折り線から|距折線|距折线|접힘 간격|จากรอยพับ'), 6.2, 2, 40, 0.1);
      }
      select('hcStapleCount', t('Staples|ホチキス|釘數|钉数|스테이플|ลวดเย็บ'), [0, 1, 2, 3], 2, (v) =>
        change({ hcStapleCount: +v })
      );
      if (g.positions.length) {
        num('hcCrown42', t('Crown width|針幅|釘寬|钉宽|심 너비|ความกว้างลวด'), 6, 3, 20, 0.5);
        num('hcEdge42', t('Edge inset|端から|距邊|距边|가장자리|จากขอบ'), 4.5, 1, 30, 0.5);
        g.positions.forEach((x, i) =>
          num(
            'hcPos' + g.positions.length + '_' + i,
            'X ' + (i + 1) + ' (%)',
            Math.round((x / g.w) * 100),
            1,
            99
          )
        );
      }
    } else if (tab === 1) {
      const scHead = add('div', '');
      scHead.className = 'showcase-head42';
      const shufBtn = btn(
        scHead,
        t('Shuffle look|ランダム配色|隨機風格|随机风格|스타일 셔플|สุ่มสไตล์'),
        () => {
          change(buildSafeHeaderShufflePatch(card), true, false);
          toast('Shuffled header look (size, hole & staples kept)');
        }
      );
      shufBtn.id = 'btnShuffleHeader42';
      shufBtn.className = 'shuffle-btn42';
      shufBtn.title = t('Randomizes visual layout, shape, warp & inks without changing bag size, hole punch, or staples|サイズ・穴・ホッチキスを保持したまま見た目だけランダム変更|僅隨機變更外觀，保留尺寸、吊孔與釘書針|仅随机变更外观，保留尺寸、吊孔与订书针|크기·타공·스테이플을 유지하고 디자인만 변경|สุ่มเฉพาะดีไซน์โดยคงขนาดและรูแขวน');

      const scGrid = add('div', '');
      scGrid.id = 'headerShowcase42';
      scGrid.className = 'tiles42 showcase-tiles42';
      const browse = document.createElement('div');
      browse.className = 'template-browse42';
      scGrid.before(browse);
      browse.append(catalogueButton87('headerCatalogue',()=>openPackaging87(scGrid,false)));
      const histHdrBtn = makeLabButton(
        t('Historical designs|歴史図案|歷史圖案|历史图案|역사 도안|ลวดลายย้อนยุค'),
        () => window.openHistoricalPackagingModal42?.('meiji-hikifuda', { initialSurface: 'header', triggerEl: histHdrBtn, onApplied: () => build() })
      );
      histHdrBtn.id = 'btnHeaderHistPackaging42';
      browse.append(histHdrBtn);
      for (const preset of HEADER_SHOWCASE_PRESETS) {
        const sb = btn(scGrid, t(preset.label), () => {
          change({ ...preset.patch }, true, false);
          toast(`Applied header style: ${t(preset.label)}`);
        });
        sb.dataset.showcase = preset.id;
        const isMatch =
          card.hcDesign42 === preset.patch.hcDesign42 &&
          card.hcShape === preset.patch.hcShape &&
          (card.hcPaper42 || null) === (preset.patch.hcPaper42 || null);
        sb.setAttribute('aria-pressed', String(isMatch));
      }

      add('h3', t('Named templates (10)|テンプレート集 (10)|精選版型模板 (10)|精选版型模板 (10)|추천 템플릿 (10)|เทมเพลตแนะนำ (10)'));
      const tplFilter = add('div', '');
      tplFilter.id = 'headerTplFilter42';
      tplFilter.className = 'cw-chips42';
      for (const [gk, glbl] of [
        ['all', 'All (10)|すべて (10)|全部 (10)|全部 (10)|전체 (10)|ทั้งหมด (10)'],
        ['showa', 'Shōwa|昭和|昭和|昭和|쇼와|โชวะ'],
        ['traditional', 'Traditional|伝統和風|傳統和風|传统和风|전통|ดั้งเดิม'],
        ['modern', 'Indie & Gallery|現代・展示|現代與藝廊|现代与画廊|인디·갤러리|อินดี้'],
      ]) {
        const fb = btn(tplFilter, t(glbl), () => {
          tplGroup42 = gk;
          build();
        });
        fb.dataset.tplGroup = gk;
        fb.setAttribute('aria-pressed', String(tplGroup42 === gk));
      }
      const tplGrid = add('div', '');
      tplGrid.id = 'headerTemplates42';
      tplGrid.className = 'tiles42 showcase-tiles42';
      for (const tpl of HEADER_NAMED_TEMPLATES42) {
        if (tplGroup42 !== 'all' && tpl.group !== tplGroup42) continue;
        const tb = btn(tplGrid, t(tpl.label), () => {
          change({ ...tpl.patch }, true, false);
          toast(`Applied template: ${t(tpl.label)}`);
        });
        tb.dataset.namedTpl = tpl.id;
        tb.setAttribute('aria-pressed', String(card.hcTemplate42 === tpl.id));
      }

      // Custom User Header Templates (save & reuse locally)
      const custBox = add('div', '');
      custBox.id = 'customHeaderTplBox42';
      custBox.className = 'prepress-box42';
      add('strong', t('My saved templates|保存したテンプレート|我的自訂模板|我的自定义模板|내 저장 템플릿|เทมเพลตที่บันทึกไว้'), custBox);
      const saveRow = add('div', '', custBox);
      saveRow.className = 'cust-tpl-save42';
      const inpTplName = document.createElement('input');
      inpTplName.id = 'inpCustomHeaderTplName42';
      inpTplName.type = 'text';
      inpTplName.maxLength = 32;
      inpTplName.placeholder = t('Template name…|テンプレート名…|模板名稱…|模板名称…|템플릿 이름…|ชื่อเทมเพลต…');
      inpTplName.setAttribute('aria-label', inpTplName.placeholder);
      saveRow.append(inpTplName);
      const saveTplBtn = btn(saveRow, t('Save|保存|儲存|保存|저장|บันทึก'), () => {
        const saved = saveCustomHeaderTemplate42(inpTplName.value || card.hcName42 || st.titleText || 'My Header', card);
        inpTplName.value = '';
        toast(`Saved header template: ${saved.name}`);
        build();
      });
      saveTplBtn.id = 'btnSaveCustomHeaderTpl42';
      const customTpls = getCustomHeaderTemplates42();
      if (customTpls.length) {
        const custGrid = add('div', '', custBox);
        custGrid.id = 'customHeaderTemplates42';
        custGrid.className = 'tiles42 showcase-tiles42';
        for (const ct of customTpls) {
          const wrap = add('div', '', custGrid);
          wrap.className = 'cust-tpl-card42';
          const tb = btn(wrap, ct.name, () => {
            change({ ...ct.patch }, true, false);
            toast(`Applied saved template: ${ct.name}`);
          });
          tb.dataset.customTpl = ct.id;
          tb.setAttribute('aria-pressed', String(card.hcTemplate42 === ct.id));
          const del = btn(wrap, '×', () => {
            deleteCustomHeaderTemplate42(ct.id);
            build();
          });
          del.className = 'cust-tpl-del42';
          del.dataset.delCustomTpl = ct.id;
          del.title = t('Delete template|テンプレートを削除|刪除模板|删除模板|템플릿 삭제|ลบเทมเพลต');
          del.setAttribute('aria-label', del.title + ' · ' + ct.name);
        }
      }

      packagingTemplates42(scHead, custBox, 'headerTemplatePanel', templatesOpen);
      add('h3', t('Layout archetypes|レイアウト構成|版型構成|版型构成|레이아웃 유형|โครงสร้างเลย์เอาต์'));
      const gallery = add('div', '');
      gallery.id = 'headerArchetypes42';
      gallery.className = 'tiles42';
      for (const [design, title] of Object.entries({
        mark: 'Maker mark|ロゴ|品牌|品牌|로고|โลโก้',
        scene: 'Illustrated toy|イラスト|插圖|插图|일러스트|ภาพวาด',
        retro: 'Retro kaijū|昭和怪獣|復古怪獸|复古怪兽|복고 괴수|ไคจู',
        variant: 'Colour release|限定色|配色|配色|한정색|สีพิเศษ',
        panoramic: 'Panoramic|パノラマ|全景|全景|파노라마|พาโนรามา',
      })) {
        const b = btn(gallery, t(title), () => change({ hcDesign42: design }));
        b.dataset.design = design;
        b.setAttribute('aria-pressed', String(card.hcDesign42 === design));
      }
      for (const [lay, title] of Object.entries(labels44.hcFrontLayout)) {
        const b = btn(gallery, t(title), () => change({ hcDesign42: '', hcFrontLayout: lay }));
        b.dataset.classicLayout = lay;
        b.setAttribute('aria-pressed', String(!card.hcDesign42 && (card.hcFrontLayout || 'left-art') === lay));
      }
      refreshTiles();
      input('hcMaker42', t('Maker|メーカー名|品牌|品牌|제작자|ผู้ผลิต'), card.brandLeft);
      input('hcCollabMaker42', t('Collab partner (×)|コラボ相手（×）|聯名夥伴（×）|联名伙伴（×）|콜라보 파트너 (×)|พันธมิตรคอลแลบ (×)'));
      file('hcCollabLogo42', t('Collab logo (×)|コラボロゴ（×）|聯名標誌（×）|联名标志（×）|콜라보 로고 (×)|โลโก้คอลแลบ (×)'));
      const link = t('Use sticker name|シール名を連動|使用貼紙名|使用贴纸名|스티커 이름|ใช้ชื่อสติกเกอร์');
      const linked = card.hcName42 == null;
      select('nameLink42', link, linkChoices, linked ? 'yes' : 'no', (v) =>
        change({ hcName42: v === 'yes' ? null : st.titleText })
      );
      if (!linked) input('hcName42', t('Title|名前|名稱|名称|이름|ชื่อ'));
      if (card.hcDesign42) {
        input('hcSeries42', t('Series|シリーズ名|系列|系列|시리즈|ซีรีส์'));
        input('hcJP42', t('Japanese title|日本語名|日文名|日文名|일본어 이름|ชื่อญี่ปุ่น'));
        select(
          'hcLang42',
          t('Print title|印刷名|印刷名稱|印刷名称|인쇄 이름|ชื่อพิมพ์'),
          { latin: 'ABC', jp: '日本語', both: '日本語 + ABC' },
          'latin'
        );
        num('hcY42', t('Title offset (mm)|文字位置 (mm)|標題位移 (mm)|标题偏移 (mm)|제목 위치 (mm)|ตำแหน่งชื่อ (mm)'), 0, -10, 10, 0.25);
        file('hcLogo42', t('Logo|ロゴ|標誌|标志|로고|โลโก้'));
        tick('hcBlank42', t('Blank label area|ラベル余白|標籤留白|标签留白|라벨 여백|เว้นที่ฉลาก'));
      }
      add('h3', t('Typography & finish|書体と仕上げ|字體與質感|字体与质感|서체와 마감|ตัวอักษรและผิวงาน'));
      const fontMap42 = { '': t('Match card font|台紙書体と連動|連動背卡字體|联动背卡字体|카드 서체 연동|ตามฟอนต์การ์ด') };
      for (const f of [...LOCAL_FONTS, ...TITLE_FONTS]) {
        if (f && f.family && !Object.hasOwn(fontMap42, f.family)) fontMap42[f.family] = f.family;
      }
      if (card.hcFont42 && !Object.hasOwn(fontMap42, card.hcFont42)) fontMap42[card.hcFont42] = card.hcFont42;
      select('hcFont42', t('Title font|タイトル書体|標題字體|标题字体|제목 서체|ฟอนต์หัวเรื่อง'), fontMap42, '');
      const optMap = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, t(v)]));
      num('hcTitleScale42', t('Title scale (%)|タイトル倍率 (%)|標題縮放 (%)|标题缩放 (%)|제목 크기 (%)|ขนาดหัวเรื่อง (%)'), 100, 70, 130, 5);
      select('hcTitleWarp', t('Title warp|文字ワープ|文字彎曲|文字弯曲|글자 왜곡|ดัดข้อความ'), original('hcTitleWarp'), 'none');
      select('hcTitleStyle42', t('Title treatment|タイトル装飾|標題裝飾|标题装饰|제목 장식|สไตล์หัวเรื่อง'), optMap(labels44.hcTitleStyle42), 'auto');
      select('hcFrameStyle42', t('Inner frame|飾り枠|內框樣式|内框样式|내부 프레임|กรอบด้านใน'), optMap(labels44.hcFrameStyle42), 'auto');
      select('hcGroundFx42', t('Background motif|背景表現|背景紋理|背景纹理|배경 효과|ลายพื้นหลัง'), optMap(labels44.hcGroundFx42), 'none');
      select('hcTategakiBand42', t('Vertical Japanese band|縦書き題簽|直排日文題簽|竖排日文题签|세로 일본어 띠|แถบภาษาญี่ปุ่นแนวตั้ง'), optMap(labels44.hcTategakiBand42), 'none');
      select('hcStockFinish42', t('Board stock preview|台紙素材プレビュー|紙材預覽|纸材预览|용지 질감 미리보기|จำลองวัสดุกระดาษ'), optMap(labels44.hcStockFinish42), 'none');
      tick('hcRisoMode', t('Riso / halftone|リソ・網点|孔版網點|孔版网点|리소 / 망점|ริโซ / ฮาล์ฟโทน'));
      tick('hcAgedCard', t('Aged cardstock|古紙質感|復古紙質|复古纸质|빈티지 종이|กระดาษวินเทจ'));
      add('h3', t('Packaging badges|販促バッジ・価格|包裝徽章與價標|包装徽章与价标|패키지 배지·가격|ป้ายและราคา'));
      select('hcFlashBadge42', t('Corner flash|アイキャッチ|角標閃章|角标闪章|코너 플래시|ป้ายมุม'), optMap(labels44.hcFlashBadge42), 'none');
      if (card.hcFlashBadge42 && card.hcFlashBadge42 !== 'none') {
        input('hcFlashText42', t('Flash text|バッジ文字|徽章文字|徽章文字|배지 문구|ข้อความป้าย'), 'NEW!');
        const flRow = add('div', '');
        flRow.id = 'flashChips42';
        flRow.className = 'cw-chips42';
        for (const ft of HEADER_FLASH_PRESETS42) {
          const b = btn(flRow, ft, () => change({ hcFlashText42: ft }));
          b.setAttribute('aria-pressed', String((card.hcFlashText42 || '').toUpperCase() === ft.toUpperCase()));
        }
      }
      input('hcPriceTag42', t('Price tag (optional)|価格表示（任意）|價標（選填）|价标（选填）|가격표 (선택)|ป้ายราคา (ไม่บังคับ)'));
      if (String(card.hcPriceTag42 || '').trim()) {
        select('hcPriceStyle42', t('Price style|価格枠|價標樣式|价标样式|가격표 모양|รูปแบบราคา'), optMap(labels44.hcPriceStyle42), 'circle');
      }
      input('hcColorway', t('Colourway|カラー名|配色名|配色名|색상명|ชื่อสี'));
      const cwRow = add('div', '');
      cwRow.id = 'colourwayChips42';
      cwRow.className = 'cw-chips42';
      for (const cw of SOFUBI_COLOURWAY_PRESETS) {
        const b = btn(cwRow, cw, () => change({ hcColorway: cw }));
        b.setAttribute('aria-pressed', String((card.hcColorway || '').toUpperCase() === cw.toUpperCase()));
      }
      select(
        'hcSource42',
        t('Artwork|原画|圖稿|图稿|원화|ภาพ'),
        {
          link: t('Sticker|シール|貼紙|贴纸|스티커|สติกเกอร์'),
          custom: t('Upload|入稿|上傳|上传|업로드|อัปโหลด'),
          blank: '—',
          ...(card.hcFrozen42 ? { frozen: t('Print master|共通原稿|共用稿|共用稿|공통 원본|ต้นฉบับ') } : {}),
        },
        card.hcCustomArtAssetId ? 'custom' : 'link'
      );
      file('hcCustomArtAssetId', t('Illustration|イラスト|插畫|插画|그림|ภาพวาด'));
      if (['retro', 'variant'].includes(card.hcDesign42)) {
        select('hcAlign42', t('Art side|原画位置|位置|位置|방향|ด้าน'), { left: '←', right: '→' }, 'left');
        num('hcScale42', t('Art scale (%)|イラスト倍率 (%)|插圖比例 (%)|插图比例 (%)|그림 크기 (%)|ขนาดภาพ (%)'), 100, 30, 180);
      }
      if (card.hcDesign42 !== 'mark') {
        select('hcArtBadge42', t('Art backing badge|原画ベース枠|角色襯底框|角色衬底框|그림 배경 배지|กรอบรองภาพ'), optMap(labels44.hcArtBadge42), 'none');
        tick('hcArtKeyline42', t('White die-cut outline|白フチ（抜型風）|白色貼紙外框|白色贴纸外框|흰색 칼선 테두리|ขอบตัดสีขาว'));
        num('hcArtX42', t('Art offset X (mm)|原画 X 調整 (mm)|圖片水平偏移 (mm)|图片水平偏移 (mm)|그림 X 이동 (mm)|เลื่อนภาพ X (mm)'), 0, -12, 12, 0.5);
        num('hcArtY42', t('Art offset Y (mm)|原画 Y 調整 (mm)|圖片垂直偏移 (mm)|图片垂直偏移 (mm)|그림 Y 이동 (mm)|เลื่อนภาพ Y (mm)'), 0, -12, 12, 0.5);
      }
      if (card.hcDesign42)
        tick('hcCrop42', t('Crop to fill|全面にトリミング|裁切填滿|裁切填满|채우기|ครอบภาพ'));
      const col = inks42(card, st);
      select(
        'inkLink42',
        t('Card colours|台紙の色と連動|背卡配色|背卡配色|카드 색상|สีการ์ด'),
        linkChoices,
        card.hcPaper42 ? 'no' : 'yes',
        (v) =>
          change(
            v === 'yes'
              ? { hcPaper42: null }
              : { hcPaper42: col.baseBg, hcInk42: col.gold, hcAccent42: col.accent }
          )
      );
      if (card.hcPaper42)
        for (const [k, l] of [
          ['hcPaper42', 'Paper|紙|紙|纸|종이|กระดาษ'],
          ['hcInk42', 'Ink|インク|油墨|油墨|잉크|หมึก'],
          ['hcAccent42', 'Accent|差し色|強調色|强调色|강조색|สีเน้น'],
        ])
          input(k, t(l), '#222222', 'color');
      const freeze = btn(
        area,
        t('Freeze as print master|共通原稿として固定|固定為共用稿|固定为共用稿|공통 원본 고정|ตรึงต้นฉบับ'),
        () => {
          const id =
            card.hcSource42 === 'blank'
              ? null
              : card.hcSource42 === 'frozen'
                ? card.hcFrozen42
                : card.hcSource42 === 'custom' || (!card.hcSource42 && card.hcCustomArtAssetId)
                  ? card.hcCustomArtAssetId
                  : registerArtAsset(getStickerArtUrl(st));
          change({
            hcDesign42: card.hcDesign42 || 'variant',
            hcName42: card.hcName42 ?? st.titleText,
            hcMaker42: card.hcMaker42 ?? card.brandLeft,
            hcFrozen42: id,
            hcSource42: id ? 'frozen' : 'blank',
            hcPaper42: col.baseBg,
            hcInk42: col.gold,
            hcAccent42: col.accent,
            hcRun42: 'master',
          });
        }
      );
      freeze.id = 'freeze42';
    } else if (tab === 2) {
      const labels = [
        'Story|物語|故事|故事|이야기|เรื่องราว',
        'Sculpt|原型|原型|原型|원형|ปั้น',
        'Paint|彩色|彩色|彩色|채색|ลงสี',
        'Illustration|イラスト|插畫|插画|그림|ภาพวาด',
        'Manufacturer|製造元|製造商|制造商|제조사|ผู้ผลิต',
        'Contact|連絡先|聯絡|联系|연락처|ติดต่อ',
        'Edition|版数|版次|版次|판|รุ่น',
        'Origin|原産国|原產地|原产地|원산지|แหล่งผลิต',
        'Material|材質|材質|材质|재질|วัสดุ',
        'Age|対象年齢|年齡|年龄|연령|อายุ',
        'Warnings|注意事項|注意事項|注意事项|주의|คำเตือน',
      ];
      const l = card.hcBackLayout;
      select(
        'hcBackLayout',
        t(words[1]),
        {
          ...original('hcBackLayout'),
          blocks: t('Story & credits|物語と作者|故事與作者|故事与作者|이야기와 제작진|เรื่องและเครดิต'),
          repeat: t('Repeat front|表面と同じ|重複正面|重复正面|앞면 반복|ซ้ำด้านหน้า'),
        },
        'caution',
        (v) => change({ hcBackLayout: v, hcOmit42: false })
      );
      if (l !== 'repeat')
        select('hcBackTheme', t('Paper|用紙|紙|纸|용지|กระดาษ'), original('hcBackTheme'), 'match');
      if (l === 'lineup') {
        input('hcSeries42', t('Checklist heading|一覧見出し|清單標題|清单标题|체크리스트 제목|หัวข้อรายการ'), card.backTitle || 'SERIES LINEUP');
      } else if (l === 'stats') {
        input('statHeight', t('Height|身長|身高|身高|키|ความสูง'), '45m');
        input('statWeight', t('Weight|体重|體重|体重|몸무게|น้ำหนัก'), '22,000t');
        input('statOrigin', t('Origin|出身・出没地|出沒地|出没地|출몰지|ถิ่นกำเนิด'), 'TOKYO BAY');
        num('statPower', t('Power (0–100)|攻撃力 (0–100)|攻擊力 (0–100)|攻击力 (0–100)|공격력 (0–100)|พลังโจมตี (0–100)'), 85, 0, 100, 1);
        num('statDefense', t('Defense (0–100)|防御力 (0–100)|防禦力 (0–100)|防御力 (0–100)|방어력 (0–100)|พลังป้องกัน (0–100)'), 70, 0, 100, 1);
        num('statSpeed', t('Speed (0–100)|俊敏さ (0–100)|敏捷度 (0–100)|敏捷度 (0–100)|속도 (0–100)|ความเร็ว (0–100)'), 60, 0, 100, 1);
      } else if (l === 'bilingual') {
        const biEcoBtn = btn(
          area,
          t('Pull EN + JA from Field Guide / Ecology|図鑑・生態から日英まとめて読込|從圖鑑匯入英日雙語|从图鉴导入英日双语|도감에서 영/일 가져오기|ดึงเรื่อง EN + JA จากชีวประวัติ'),
          () => {
            const enDraft = collectHeaderEcologyDraft42(st, 'en');
            const jaDraft = collectHeaderEcologyDraft42(st, 'ja');
            if (!enDraft.story && !jaDraft.story) {
              toast(t('No Field Guide or ecology notes found for this plate.|この版の図鑑・生態データが見つかりません。|找不到生態資料。|未找到生态资料。|생태 자료가 없습니다.|ไม่พบข้อมูลชีวประวัติ'));
              return;
            }
            const patch = {};
            if (enDraft.story) patch.hcStoryEn42 = enDraft.story;
            if (jaDraft.story) patch.hcStoryJa42 = jaDraft.story;
            change(patch);
            toast(t('Loaded English & Japanese ecology drafts.|日英の生態テキストを読み込みました。|已載入英日雙語草稿。|已载入英日双语草稿。|영/일 생태 초안을 불러왔습니다.|โหลดร่างสองภาษาแล้ว'));
          }
        );
        biEcoBtn.id = 'btnPullBilingualEco42';
        input('hcStoryEn42', t('English column|英文テキスト|英文欄|英文栏|영문 단락|คอลัมน์ภาษาอังกฤษ'), '', 'textarea');
        input('hcStoryJa42', t('Japanese column|日本語テキスト|日文欄|日文栏|일본어 단락|คอลัมน์ภาษาญี่ปุ่น'), '', 'textarea');
      } else if (l === 'blocks') {
        const backStyleMap = Object.fromEntries(Object.entries(labels44.hcBackStyle42).map(([k, v]) => [k, t(v)]));
        select('hcBackStyle42', t('Back typography|裏面スタイル|背面樣式|背面样式|뒷면 스타일|สไตล์ด้านหลัง'), backStyleMap, 'ledger');
        file('hcRear42', t('Back image|裏面の画像|背面圖|背面图|뒷면 그림|ภาพหลัง'));
        tick('hcSign42', t('Signature space|サイン欄|簽名欄|签名栏|서명란|ช่องลายเซ็น'));
        tick('hcBackEdition42', t('Edition number box|限定番号枠 (NO. /)|限量編號欄|限量编号栏|한정 번호칸|ช่องหมายเลขรุ่น'));
        if (card.hcBackEdition42) input('editionTotal', t('Edition size|限定数|版數|版数|한정 수량|จำนวนผลิต'));
        tick('hcBackHanko42', t('Collector hanko seal|落款スタンプ|落款印章|落款印章|낙관 도장|ตราประทับ'));

        // Opt-in Character Ecology & Field Guide Sync bar (never overwrites unless chosen)
        const ecoBox = add('div', '');
        ecoBox.id = 'headerEcologyBar42';
        ecoBox.className = 'eco-sync-box42';
        const ecoHead = add('div', '', ecoBox);
        ecoHead.className = 'eco-sync-head42';
        add('strong', t('Field Guide & Ecology|図鑑・生態データ連携|圖鑑與生態匯入|图鉴与生态导入|도감·생태 연동|ดึงข้อมูลชีวประวัติ'), ecoHead);
        const ecoLang = document.createElement('select');
        ecoLang.id = 'selEcologyLang42';
        ecoLang.setAttribute('aria-label', t('Draft language|読込言語|語言|语言|언어|ภาษา'));
        ecoLang.add(new Option('EN', 'en'));
        ecoLang.add(new Option('日本語', 'ja'));
        ecoLang.value = card.hcEcoLang42 || (studioLang === 'ja' ? 'ja' : 'en');
        ecoHead.append(ecoLang);
        const ecoHint = add('p', '', ecoBox);
        ecoHint.id = 'outEcologyHint42';
        ecoHint.className = 'eco-sync-hint42';
        const ecoBtns = add('div', '', ecoBox);
        ecoBtns.className = 'eco-sync-actions42';
        const applyEco = (replaceStory) => {
          const d = collectHeaderEcologyDraft42(st, ecoLang.value);
          if (!d.story && !d.origin && !d.sculpt && !d.paint && !d.illustration) {
            toast(t('No Field Guide or ecology notes found for this plate.|この版の図鑑・生態データが見つかりません。|找不到此版本的生態資料。|未找到此版本的生态资料。|이 판의 생태 자료가 없습니다.|ไม่พบข้อมูลชีวประวัติสำหรับแผ่นนี้'));
            return;
          }
          const patch = { hcEcoLang42: ecoLang.value };
          if (d.story && (replaceStory || !String(card.hcStory42 || '').trim())) patch.hcStory42 = d.story;
          if (d.origin && !String(card.hcOrigin42 || '').trim()) patch.hcOrigin42 = d.origin;
          if (d.sculpt && !String(card.hcSculpt42 || '').trim()) patch.hcSculpt42 = d.sculpt;
          if (d.paint && !String(card.hcPaint42 || '').trim()) patch.hcPaint42 = d.paint;
          if (d.illustration && !String(card.hcIllustration42 || '').trim()) patch.hcIllustration42 = d.illustration;
          change(patch);
          toast(
            replaceStory
              ? t('Applied ecology story to header back.|生態テキストを裏面に反映しました。|已套用生態故事至吊卡背面。|已将生态故事应用至吊卡背面。|생태 이야기를 뒷면에 적용했습니다.|นำเนื้อเรื่องชีวประวัติมาใช้แล้ว')
              : t('Filled empty header back fields from ecology.|空欄の項目を生態データから補完しました。|已從生態資料填補空白欄位。|已从生态资料补全空白字段。|비어 있는 항목을 생태 자료로 채웠습니다.|เติมช่องว่างจากข้อมูลชีวประวัติแล้ว')
          );
        };
        const btnFill = btn(ecoBtns, t('Fill empty fields|空欄のみ補完|僅補空白|仅补空白|빈칸만 채우기|เติมเฉพาะช่องว่าง'), () => applyEco(false));
        btnFill.id = 'btnPullEcologyEmpty42';
        const btnRep = btn(ecoBtns, t('Apply story draft|物語を上書き反映|套用故事草稿|应用故事草稿|이야기 덮어쓰기|ใช้ร่างเรื่องนี้'), () => applyEco(true));
        btnRep.id = 'btnPullEcologyReplace42';
        const syncEcoHint = () => {
          const d = collectHeaderEcologyDraft42(st, ecoLang.value);
          const hasAny = Boolean(d.story || d.origin || d.sculpt || d.paint || d.illustration);
          btnFill.disabled = !hasAny;
          btnRep.disabled = !d.story;
          ecoHint.textContent = hasAny
            ? `${d.sourceLabel}${d.story ? ' — ' + d.story.slice(0, 68) + (d.story.length > 68 ? '…' : '') : ''}`
            : t('No saved Field Guide / ecology notes on this character yet.|このキャラクターの生態メモはまだ未登録です。|尚無此角色的生態資料。|暂无此角色的生态资料。|이 캐릭터의 생태 메모가 아직 없습니다.|ยังไม่มีข้อมูลชีวประวัติสำหรับตัวละครนี้');
        };
        ecoLang.onchange = () => {
          card.hcEcoLang42 = ecoLang.value;
          syncEcoHint();
        };
        syncEcoHint();
      }
      const order = order42(card);
      for (const [i, k] of order.entries()) {
        if (
          l !== 'blocks' &&
          !(k === 'Material' && l !== 'repeat') &&
          !(k === 'AgeNote' && ['retail', 'caution'].includes(l)) &&
          !(k === 'CautionBody' && l === 'caution')
        )
          continue;
        const key = 'hc' + k + (['Material', 'AgeNote', 'CautionBody'].includes(k) ? '' : '42');
        const field = input(
          key,
          t(labels[block42.indexOf(k)]),
          '',
          ['Story', 'CautionBody'].includes(k) ? 'textarea' : 'text'
        );
        if (l === 'blocks' && i > 0)
          btn(field.parentElement, '↑', () => {
            [order[i - 1], order[i]] = [order[i], order[i - 1]];
            change({ hcOrder42: order });
          }).title = '↑ ' + t(labels[block42.indexOf(k)]);
      }
      if (l === 'edition') input('editionTotal', t('Edition size|限定数|版數|版数|한정 수량|จำนวนผลิต'));
      if (l !== 'blocks' && l !== 'repeat') input('hcCopyright', '©');
      if (l === 'retail') {
        select('barcodeFormat', t('Format|形式|格式|格式|형식|รูปแบบ'), original('cBarcodeFormat'), 'CODE128');
        input('barcodeVal', t('Barcode|バーコード|條碼|条码|바코드|บาร์โค้ด'));
        input('barcodePrice', t('Price|価格|價格|价格|가격|ราคา'));
      }
      if (!['repeat', 'retail'].includes(l) || card.hcShowBackQr) tick('hcShowBackQr', 'QR');
      if (card.hcShowBackQr) input('qrUrl', 'QR URL');
      if (l !== 'blocks' && (card.hcOmit42 || checkHeader42().includes('hidden')))
        tick(
          'hcOmit42',
          t(
            'Omit hidden back fields|非表示項目を印刷しない|略過隱藏欄位|略过隐藏字段|숨긴 항목 제외|ละเว้นข้อมูลที่ซ่อน'
          )
        );
      select('hcStampMode', t('Stamp|印章|印章|印章|도장|ตรา'), original('hcStampMode'), 'none');
      if (card.hcStampMode !== 'none') {
        input('hcStampTop', t('Upper arc|上段|上排|上排|위|ด้านบน'));
        input('hcStampBottom', t('Lower arc|下段|下排|下排|아래|ด้านล่าง'));
      }
      if (card.hcStampMode !== 'none')
        input('hcStampCenter', t('Seal text|印文|印文|印文|도장 글자|ข้อความตรา'));
    } else {
      add('h3', t('Print run|印刷設定|印刷設定|印刷设置|인쇄 설정|การพิมพ์'));
      select(
        'hcRun42',
        t('ZIP contents|ZIP の内容|ZIP 內容|ZIP 内容|ZIP 파일|เนื้อหา ZIP'),
        {
          all: t('Each release|各版|各版本|各版本|개별|ทุกรุ่น'),
          master: t('Active as master|現在の版を共通に|目前為母版|当前为母版|현재 마스터|รุ่นปัจจุบัน'),
        },
        'all'
      );
      const bleed = t('Bleed · 3 mm|塗り足し 3 mm|出血 3 mm|出血 3 mm|도련 3 mm|ตัดตก 3 mm');
      const pad = tick('bleed42', bleed);
      pad.checked = !!ui.packBleed;
      pad.oninput = () => {
        ui.packBleed = pad.checked;
        commitHistoryNow();
        syncAllControls();
        paint();
      };
      add(
        'p',
        t(
          'Print artwork only. Align CUT, SCORE and PUNCH to trim. Check the 50 mm line at 100% and test on a filled bag.|印刷は絵柄のみ。仕上がりに加工線を合わせ、原寸の50 mmと実物の袋を確認。|僅印圖稿。檢查原尺寸50 mm及實袋。|仅印图稿。检查原尺寸50 mm及实袋。|그림만 인쇄하고 50 mm와 봉투를 확인하세요.|พิมพ์เฉพาะภาพ ตรวจเส้น 50 mm และถุงจริง'
        )
      );
      add(
        'p',
        t(
          'Verify product details, origin, age, warnings and codes before printing.|製品情報、原産国、対象年齢、注意事項、コードを確認。|確認產品、產地、年齡、警語與編碼。|确认产品、产地、年龄、警语与编码。|제품 정보와 주의사항을 확인하세요.|ตรวจข้อมูลสินค้าและคำเตือน'
        )
      );
      btn(area, t('Check series|全版確認|檢查系列|检查系列|시리즈 확인|ตรวจชุด'), () => {
        done();
        labEl('btnPreflightCheck1').click();
      });

      // Phase 5: Gang-Run Sheet PDF imposition inside Header Studio Print tab
      const gangBox = add('div', '');
      gangBox.id = 'headerGangBox42';
      gangBox.className = 'prepress-box42';
      add('strong', t('Gang-run sheet PDF|面付け印刷 PDF|拼版印刷 PDF|拼版印刷 PDF|갱런 시트 PDF|PDF จัดหน้าพิมพ์รวม'), gangBox);
      const paperSel = document.createElement('select');
      paperSel.id = 'selGangPaperHeader42';
      paperSel.dataset.key = 'hcGangPaper42';
      const paperWrap = add('label', t('Sheet size|用紙サイズ|紙張尺寸|纸张尺寸|용지 크기|ขนาดกระดาษ'), gangBox);
      paperWrap.append(paperSel);
      for (const [pk, lbl] of [
        ['a4', 'A4 (210 × 297 mm)'],
        ['letter', 'US Letter (215.9 × 279.4 mm)'],
        ['a3', 'A3 (297 × 420 mm)'],
      ]) {
        paperSel.add(new Option(lbl, pk));
      }
      paperSel.value = card.hcGangPaper42 || ui.gangPaper || 'a4';
      const gangOut = add('output', '', gangBox);
      gangOut.id = 'outGangHeader42';
      gangOut.className = 'prepress-meta42';
      const updateGangMeta = () => {
        const pk = paperSel.value || 'a4';
        const spec = typeof getGangPaperSpec === 'function' ? getGangPaperSpec(pk) : { w: 210, h: 297, label: 'A4' };
        const bleedMm = ui.packBleed ? 3 : 0;
        const dw = g.w + bleedMm * 2;
        const dh = g.h * 2 + bleedMm * 2;
        const calc = (pw, ph) => {
          const cols = Math.max(1, Math.floor((pw - 20 + 6) / (dw + 6)));
          const rows = Math.max(1, Math.floor((ph - 20 + 6) / (dh + 6)));
          return { cols, rows, total: cols * rows };
        };
        const pFit = calc(spec.w, spec.h);
        const lFit = calc(spec.h, spec.w);
        const best = lFit.total > pFit.total ? lFit : pFit;
        gangOut.textContent = `${best.cols} × ${best.rows} = ${best.total} / ${spec.label} · 300 DPI${ui.packBleed ? ' · +3 mm bleed' : ''}`;
      };
      paperSel.onchange = () => {
        card.hcGangPaper42 = paperSel.value;
        ui.gangPaper = paperSel.value;
        commitHistoryNow();
        updateGangMeta();
      };
      updateGangMeta();
      const gangBtn = btn(gangBox, t('Export gang-run PDF|面付け PDF を保存|匯出拼版 PDF|导出拼版 PDF|갱런 PDF 내보내기|ส่งออก PDF พิมพ์รวม'), async () => {
        if (working) return;
        const origTxt = gangBtn.textContent;
        gangBtn.disabled = true;
        gangBtn.textContent = t('Preparing…|作成中…|準備中…|准备中…|준비 중…|กำลังเตรียม…');
        try {
          requireHeader42(st);
          await loadActiveFonts();
          const pk = paperSel.value || 'a4';
          const blob = await makeGangRunHeaderCardsPdfBlob(300, !!ui.packBleed, pk);
          if (blob) {
            downloadBlob(blob, `${pressName(st, ui.activeIdx)}_Header_GangRun_${pk.toUpperCase()}.pdf`);
            toast(`Exported Gang-Run Header PDF (${pk.toUpperCase()})`);
          }
        } catch (e) {
          await studioAlert(e.message || 'Gang-run export error', 'Header Studio');
        } finally {
          gangBtn.textContent = origTxt;
          gangBtn.disabled = false;
        }
      });
      gangBtn.id = 'btnExportGangHeader42';

      // Phase 5: Spot Foil / Spot White Underbase monochrome vector plate controls
      const spotBox = add('div', '');
      spotBox.id = 'headerSpotBox42';
      spotBox.className = 'prepress-box42';
      add('strong', t('Spot foil & white underbase|箔押し・白版マスク|燙金與白墨底版|烫金与白墨底版|박·백색 별색 판|เพลตฟอยล์และรองพื้นขาว'), spotBox);
      const spotSel = document.createElement('select');
      spotSel.id = 'selSpotModeHeader42';
      spotSel.dataset.key = 'hcSpotMode42';
      const spotWrap = add('label', t('Spot separation|別版プレート|專色分離|专色分离|별색 분리|แยกสีพิเศษ'), spotBox);
      spotWrap.append(spotSel);
      for (const [sk, lbl] of [
        ['none', t('Off (CMYK only)|なし（通常印刷）|關閉|关闭|끄기|ปิด')],
        ['foil', t('Hot-stamp spot foil|箔押し版 (SPOT_FOIL)|燙金專色版|烫金专色版|박 인쇄판|เพลตปั๊มฟอยล์')],
        ['white', t('Spot white underbase|白押さえ版 (SPOT_WHITE)|白墨底版|白墨底版|백색 언더베이스|เพลตรองพื้นขาว')],
      ]) {
        spotSel.add(new Option(lbl, sk));
      }
      spotSel.value = card.hcSpotMode42 || 'none';
      const spotBtns = add('div', '', spotBox);
      spotBtns.className = 'eco-sync-actions42';
      const spotPrevBtn = btn(spotBtns, t('Preview plate|版をプレビュー|預覽專色版|预览专色版|판 미리보기|ดูตัวอย่างเพลต'), () => {
        if ((card.hcSpotMode42 || 'none') === 'none') {
          card.hcSpotMode42 = 'foil';
          spotSel.value = 'foil';
          commitHistoryNow();
        }
        view = view === 'spot-plate' ? 'flat' : 'spot-plate';
        zoomTo(1);
        paint();
      });
      spotPrevBtn.id = 'btnPreviewSpotHeader42';
      const spotExpBtn = btn(spotBtns, t('Download plate (SVG)|別版 SVG を保存|下載專色 SVG|下载专色 SVG|별색 SVG 저장|ดาวน์โหลด SVG'), async () => {
        const mode = card.hcSpotMode42 === 'white' ? 'white' : 'foil';
        await loadActiveFonts();
        const pad = ui.packBleed ? 6 : 0;
        const svg = await makeHeaderSpotMaskSvg42('spexp42-', {
          spotMode: mode,
          includeBleed: !!ui.packBleed,
          includeGuides: false,
          plate26: st,
          widthAttr: g.w + pad + 'mm',
          heightAttr: g.h * 2 + pad + 'mm',
        });
        downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `${pressName(st, ui.activeIdx)}_Header_Spot_${mode.toUpperCase()}.svg`);
        toast(`Exported Header Spot ${mode === 'white' ? 'White Underbase' : 'Foil'} Plate (SVG)`);
      });
      spotExpBtn.id = 'btnExportSpotHeader42';
      spotSel.onchange = () => {
        change({ hcSpotMode42: spotSel.value }, false);
        if (spotSel.value !== 'none' && view === 'spot-plate') paint();
      };
      // Release Packaging Kit extras (v40.65): COA fields, yielding numbered edition ZIP (SVG/PNG/PDF), & Master Kit Sync
      add('h3', t('Release kit extras|限定版・証明書ツール|限定版與證書|限定版与证书|한정판·인증서|ชุดรุ่นพิเศษและใบรับรอง'));
      input('coaArtist42', t('COA artist name (optional)|証明書 作家名（任意）|證書作家名（選填）|证书作家名（选填）|인증서 작가명(선택)|ชื่อศิลปินในใบรับรอง'));
      input('coaDate42', t('COA issue date (optional)|証明書 発行日（任意）|證書日期（選填）|证书日期（选填）|발행일(선택)|วันที่ออกใบรับรอง'));
      input('coaNumber42', t('COA edition # (blank = hand-number)|証明書 限定番号（空欄＝手書き）|證書編號（留空手寫）|证书编号（留空手写）|한정 번호(비우면 수기)|หมายเลขรุ่น (เว้นว่างเพื่อเขียน)'));
      const coaBtn = btn(area, t('Authenticity certificate (A6 SVG)|発行証明書 (A6 SVG)|真品證書 (A6 SVG)|真品证书 (A6 SVG)|정품 인증서 (A6 SVG)|ใบรับรองความแท้ (A6 SVG)'), async () => {
        await loadActiveFonts();
        const raw = renderAuthenticityCertificateSVG(stickers[ui.activeIdx], card);
        const svg = await injectEmbeddedFontsIntoSvg(raw, getCardFontSpecs(stickers[ui.activeIdx]));
        downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `${pressName(stickers[ui.activeIdx], ui.activeIdx)}_COA_A6.svg`);
        toast('Exported Authenticity Certificate (A6 SVG)');
      });
      coaBtn.id = 'btnExportCoa42';

      const edFmtSel = select(
        'hcEditionFmt42',
        t('Edition batch format|連番出力形式|編號輸出格式|编号输出格式|번호 일괄 형식|รูปแบบชุดรันเลข'),
        {
          svg: 'SVG',
          png: 'SVG + 300 DPI PNG',
          pdf: 'SVG + Print PDF',
        },
        'svg'
      );
      edFmtSel.id = 'selEditionFmt42';

      const edBtn = btn(area, t('Numbered edition headers (.ZIP)|連番入りヘッダー一括 (.ZIP)|編號限定吊卡 (.ZIP)|编号限定吊卡 (.ZIP)|번호 한정 헤더 (.ZIP)|หัวกระดาษรันเลข (.ZIP)'), async () => {
        await ensureLib('JSZip', 'vendor/jszip.min.js');
        const fmt = card.hcEditionFmt42 || 'svg';
        if (fmt === 'pdf') await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
        await loadActiveFonts();
        const total = Math.max(2, Math.min(50, parseInt(card.editionTotal, 10) || 10));
        const zip = new JSZip();
        const prevEd = card.editionTotal;
        const prevCw = card.hcColorway;
        const padW = String(total).length;
        const gDim = geometry42();
        const padMm = ui.packBleed ? 6 : 0;
        const outWmm = gDim.w + padMm;
        const outHmm = gDim.h * 2 + padMm;
        const origLbl = edBtn.textContent;
        edBtn.disabled = true;
        try {
          for (let n = 1; n <= total; n++) {
            const numTag = `${String(n).padStart(padW, '0')}/${total}`;
            card.hcColorway = prevCw ? `${prevCw} · ${numTag}` : numTag;
            const rawSvg = renderHeaderCardSVG(`ed${n}-`, { includeBleed: !!ui.packBleed, includeGuides: false });
            const outSvg = ui.outlineText && typeof convertSvgTextToOutlines === 'function' ? await convertSvgTextToOutlines(rawSvg) : rawSvg;
            const baseFile = `Header_${String(n).padStart(padW, '0')}_of_${total}`;
            zip.file(`${baseFile}.svg`, outSvg);
            if (fmt === 'png' && typeof svgToPngBlob === 'function') {
              const wPx = Math.round((outWmm / 25.4) * 300);
              const hPx = Math.round((outHmm / 25.4) * 300);
              const png = await svgToPngBlob(rawSvg, wPx, hPx);
              if (png) zip.file(`${baseFile}_300dpi.png`, png);
            } else if (fmt === 'pdf' && typeof makeSinglePagePdfFromSvg === 'function') {
              const pdf = await makeSinglePagePdfFromSvg(rawSvg, outWmm, outHmm, 300, baseFile);
              if (pdf) zip.file(`${baseFile}.pdf`, pdf);
            }
            if (n % 5 === 0 || n === total) {
              edBtn.textContent = `${n} / ${total}…`;
              await new Promise((r) => setTimeout(r, 0));
            }
          }
          const blob = await zip.generateAsync({ type: 'blob' });
          downloadBlob(blob, `${pressName(stickers[ui.activeIdx], ui.activeIdx)}_Edition_1-${total}.zip`);
          toast(`Exported ${total} numbered edition headers (.ZIP)`);
        } finally {
          card.editionTotal = prevEd;
          card.hcColorway = prevCw;
          edBtn.textContent = origLbl;
          edBtn.disabled = false;
          paint();
        }
      });
      edBtn.id = 'btnExportEditionZip42';

      const syncKitBtn = btn(area, t('Sync master style to whole kit|マスター配色を全キットへ統一|將主風格套用至整套包裝|将主风格应用至整套包装|마스터 스타일 전체 적용|ใช้สไตล์หลักกับทั้งชุด'), () => {
        const s = stickers[ui.activeIdx];
        if (!s) return;
        const patch = {
          accent: s.accent || card.accent,
          gold: s.gold || card.gold,
          patInk: s.col2 || card.patInk,
        };
        if (s.borderStyle && document.querySelector(`#cPattern option[value="${s.borderStyle}"]`)) {
          patch.pattern = s.borderStyle;
        }
        // Capture live inspector edits before replacing the whole kit palette.
        if (historyDebounceTimer !== null) commitHistoryNow();
        lastHistorySnapshot = captureStudioSnapshot();
        change(patch, false, false);
        syncAllControls();
        renderStage();
        toast('Applied master sticker style to card & header');
      });
      syncKitBtn.id = 'btnSyncMasterKit42';
    }
    paint();
  }
  async function exportFiles(proof) {
    if (working) return;
    working = true;
    const trigger=q(proof?'#proof42':'#zip42');
    const title=trigger.textContent;
    trigger.textContent=t('Preparing…|作成中…|準備中…|准备中…|준비 중…|กำลังเตรียม…');
    dlg.setAttribute('aria-busy','true');
    scope.disabled = true;
    q('.grid42').inert = true;
    for (const b of dlg.querySelectorAll('footer button,header button')) b.disabled = true;
    try {
      await loadActiveFonts();
      await document.fonts.ready;
      if (proof) {
        const g = geometry42(),
          svg = await injectEmbeddedFontsIntoSvg(dieline42(true), getCardFontSpecs(st));
        const blob = await makeSinglePagePdfFromSvg(svg, g.w + 12, g.h * 2 + 32, 300, 'Assembly proof');
        if (blob) downloadBlob(blob, 'Header_proof_100pct.pdf');
      } else {
        await ensureLib('JSZip', 'vendor/jszip.min.js');
        const zip = new JSZip();
        await headerZip42(zip, card.hcRun42 !== 'master', !!ui.packBleed);
        downloadBlob(await zip.generateAsync({ type: 'blob' }), 'Header_print.zip');
      }
    } catch (e) {
      await studioAlert(e.message || 'Export error', 'Header Studio');
    } finally {
      working = false;
      trigger.textContent=title;
      dlg.removeAttribute('aria-busy');
      scope.disabled = false;
      q('.grid42').inert = false;
      for (const b of dlg.querySelectorAll('footer button,header button')) b.disabled = false;
      paint();
    }
  }
  q('#zip42').onclick = () => exportFiles(false);
  q('#proof42').onclick = () => exportFiles(true);
  const scope = add('select', '', q('header'));
  scope.id = 'scope42';
  nameControl(scope,t('Card sharing|台紙の共有|台紙共用|背卡共享|카드 공유|การแชร์การ์ด'));
  q('#done42').before(scope);
  scope.add(new Option(t('Shared card|共通台紙|共用背卡|共用背卡|공유 카드|การ์ดร่วม'), 'shared'));
  scope.add(
    new Option(
      t('Own card + header|個別台紙とヘッダー|獨立背卡和吊卡|独立背卡和吊卡|개별 카드|การ์ดแยก'),
      'own'
    )
  );
  scope.value = isActiveCardIndependent() ? 'own' : 'shared';
  scope.onchange = async () => {
    if (
      scope.value === 'shared' &&
      !(await studioConfirm(
        t(
          'Replace this card and header with the shared version?|台紙とヘッダーを共通設定に戻しますか？|改用共用版本？|改用共用版本？|공유 설정으로 변경할까요?|ใช้แบบร่วมไหม'
        ),
        headerName42()
      ))
    ) {
      scope.value = 'own';
      return;
    }
    setActiveCardIndependent(scope.value === 'own');
    build();
  };
  editorSwitch90(dlg);
  dlg.showModal();
  build();
}


// ==========================================================================
// Ofuda & Senjafuda Studio Modal (v40.82)
// ==========================================================================
const OFUDA_STUDIO_TEMPLATES = [
  {
    id: 'yellow-fuin',
    label: 'Yellow Fūin|黄紙封印|黃紙封印|黄纸封印|황지 부적|ยันต์เหลือง',
    patch: {
      ofudaSize: '40x140',
      ofudaLayout: 'fuin',
      ofudaStock: 'ki-washi',
      ofudaBorder: 'double',
      ofudaStampStyle: 'shuin-center',
      ofudaWeathered: true,
      ofudaFoldPos: 0,
    },
  },
  {
    id: 'unryu-talisman',
    label: 'Unryū 3-Col|雲龍三行|雲龍三行|云龙三行|운룡 3열|กระดาษอุนริว',
    patch: {
      ofudaSize: '30x110',
      ofudaLayout: 'talisman',
      ofudaStock: 'unryu',
      ofudaBorder: 'shimenawa',
      ofudaStampStyle: 'shuin-dual',
      ofudaWeathered: true,
      ofudaFoldPos: 0,
    },
  },
  {
    id: 'edo-senjafuda',
    label: 'Edo Senjafuda|江戸千社札|江戶千社札|江户千社札|에도 센자후다|เซ็นจะฟุดะ',
    patch: {
      ofudaSize: '48x144',
      ofudaLayout: 'senjafuda',
      ofudaStock: 'washi',
      ofudaBorder: 'senja-waku',
      ofudaStampStyle: 'hanko-bottom',
      ofudaWeathered: true,
      ofudaFoldPos: 0,
    },
  },
  {
    id: 'vermilion-box',
    label: 'Vermilion Lid|朱箱封緘|朱紅盒封|朱红盒封|주홍 박스|แถบแดงปิดกล่อง',
    patch: {
      ofudaSize: '30x110',
      ofudaLayout: 'classic',
      ofudaStock: 'vermilion',
      ofudaBorder: 'raimon',
      ofudaStampStyle: 'hanko-bottom',
      ofudaWeathered: false,
      ofudaFoldPos: 35,
    },
  },
  {
    id: 'sumi-gold',
    label: 'Sumi & Gold|墨金箔|墨金典藏|墨金典藏|먹과 금박|หมึกดำทอง',
    patch: {
      ofudaSize: '30x110',
      ofudaLayout: 'talisman',
      ofudaStock: 'sumi',
      ofudaBorder: 'cloud-corner',
      ofudaStampStyle: 'shuin-center',
      ofudaWeathered: true,
      ofudaFoldPos: 0,
    },
  },
  {
    id: 'aizome-indigo',
    label: 'Aizome Scroll|藍染封印|藍染御札|蓝染御札|쪽빛 부적|ครามไอโซเมะ',
    patch: {
      ofudaSize: '40x140',
      ofudaLayout: 'fuin',
      ofudaStock: 'aizome',
      ofudaBorder: 'carved',
      ofudaStampStyle: 'shuin-dual',
      ofudaWeathered: true,
      ofudaFoldPos: 0,
    },
  },
  {
    id: 'mini-blindbox',
    label: 'Mini Box Seal|小型箱封|迷你盲盒|迷你盲盒|미니 박스|กล่องสุ่มเล็ก',
    patch: {
      ofudaSize: '25x90',
      ofudaLayout: 'classic',
      ofudaStock: 'washi',
      ofudaBorder: 'double',
      ofudaStampStyle: 'hanko-bottom',
      ofudaWeathered: true,
      ofudaFoldPos: 35,
    },
  },
  {
    id: 'gold-shrine',
    label: 'Gold Leaf|金箔御札|金箔御札|金箔御札|금박 부적|ทองคำเปลว',
    patch: {
      ofudaSize: '30x110',
      ofudaLayout: 'talisman',
      ofudaStock: 'gold',
      ofudaBorder: 'shimenawa',
      ofudaStampStyle: 'shuin-center',
      ofudaWeathered: true,
      ofudaFoldPos: 0,
    },
  },
];

function buildSafeOfudaShufflePatch(cur = card) {
  const layouts = ['fuin', 'talisman', 'senjafuda', 'classic'];
  const stocks = ['washi', 'unryu', 'ki-washi', 'vermilion', 'sumi', 'gold', 'aizome'];
  const borders = ['double', 'shimenawa', 'raimon', 'carved', 'senja-waku', 'cloud-corner', 'none'];
  const stamps = ['shuin-center', 'shuin-dual', 'hanko-bottom'];
  const pickOther = (arr, val) => {
    const pool = arr.filter((x) => x !== val);
    return pool[Math.floor(Math.random() * pool.length)] || arr[0];
  };
  return {
    ofudaLayout: pickOther(layouts, cur.ofudaLayout),
    ofudaStock: pickOther(stocks, cur.ofudaStock),
    ofudaBorder: pickOther(borders, cur.ofudaBorder),
    ofudaStampStyle: pickOther(stamps, cur.ofudaStampStyle),
    ofudaWeathered: Math.random() < 0.78,
  };
}

function openOfudaStudio() {
  const t = (s) => pickLocaleLabel(s.split('|'));
  const previous = labEl('ofudaStudioModal');
  if (previous?.open) return;
  previous?.remove();
  const dlg = document.createElement('dialog');
  dlg.id = 'ofudaStudioModal';
  dlg.innerHTML =
    '<header><strong>' +
    escXml(t('Ofuda & Senjafuda Studio|お札・千社札スタジオ|御札與千社札工作室|御札与千社札工作室|부적 · 센자후다 스튜디오|สตูดิโอโอฟุดะและเซ็นจะฟุดะ')) +
    '</strong><span id="ofudaStudioMeta"></span><button type="button" id="ofudaDoneBtn">' +
    escXml(packagingCloseLabel42()) +
    '</button></header>' +
    '<div class="grid42 ofuda-grid42">' +
    '<div class="left42 ofuda-left42">' +
    '<div class="ofuda-preview-bar">' +
    '<label><input type="checkbox" id="ofudaShowGuides" checked> ' +
    escXml(t('Guides & fold|ガイド・折線|輔助線與折線|辅助线与折线|가이드·접선|เส้นไกด์และรอยพับ')) +
    '</label>' +
    '<label><input type="checkbox" id="ofudaShowBleed"> ' +
    escXml(t('3mm bleed|塗足3mm|出血3mm|出血3mm|여백 3mm|ตัดตก 3mm')) +
    '</label>' +
    '<button type="button" id="ofudaViewOnDeskBtn">' +
    escXml(t('View on Desk|デスクで表示|在工作台檢視|在工作台查看|데스크에서 보기|ดูบนโต๊ะ')) +
    '</button>' +
    '</div>' +
    '<div id="ofudaPreviewStage"></div>' +
    '<div id="ofudaSizeReadout"></div>' +
    '</div>' +
    '<div class="right42 ofuda-right42">' +
    '<div id="ofudaStudioBody" class="ofuda-studio-body"></div>' +
    '</div>' +
    '</div>' +
    '<footer>' +
    '<span id="ofudaStudioStatus"></span>' +
    '<button type="button" id="ofudaExportToggle" popovertarget="ofudaFormats" hidden>' +
    escXml(t('Export|書き出し|匯出|导出|내보내기|ส่งออก')) + '</button>' +
    '<div id="ofudaFormats">' +
    '<button type="button" id="ofudaExpPngBtn">PNG</button>' +
    '<button type="button" id="ofudaExpSvgBtn">SVG</button>' +
    '<button type="button" id="ofudaExpPdfBtn">1:1 PDF</button>' +
    '<button type="button" id="ofudaExpPsdBtn">PSD</button>' +
    '<button type="button" id="ofudaExpGangBtn" class="primary-ofuda-btn">' +
    escXml(t('Gang-Run PDF|ギャングラン PDF|拼版 PDF|拼版 PDF|모아찍기 PDF|PDF พิมพ์รวม')) +
    '</button></div>' +
    '</footer>';
  document.body.append(dlg);

  const q = (sel) => dlg.querySelector(sel);
  const stageEl = q('#ofudaPreviewStage');
  const bodyEl = q('#ofudaStudioBody');
  const metaEl = q('#ofudaStudioMeta');
  const readoutEl = q('#ofudaSizeReadout');
  const statusEl = q('#ofudaStudioStatus');
  const guidesChk = q('#ofudaShowGuides');
  const bleedChk = q('#ofudaShowBleed');
  bleedChk.checked = !!ui.packBleed;

  const paintPreview = () => {
    const dims = typeof getOfudaDims === 'function' ? getOfudaDims(card) : { w: 30, h: 110 };
    const useBleed = bleedChk.checked;
    const outW = useBleed ? dims.w + 6 : dims.w;
    const outH = useBleed ? dims.h + 6 : dims.h;
    const foldPct = Math.max(0, Math.min(75, Number(card.ofudaFoldPos) || 0));
    metaEl.textContent = `${dims.w}×${dims.h} mm · ${card.ofudaLayout || 'fuin'}`;
    readoutEl.textContent = useBleed
      ? `${outW}×${outH} mm (${dims.w}×${dims.h} mm trim + 3 mm bleed)${foldPct ? ` · Fold ${foldPct}%` : ''}`
      : `${dims.w}×${dims.h} mm trim${foldPct ? ` · Box-lid fold at ${Math.round((dims.h * foldPct) / 100)} mm (${foldPct}%)` : ''}`;
    stageEl.innerHTML = renderOfudaStripSVG('ofst-', {
      includeGuides: guidesChk.checked,
      includeBleed: useBleed,
      includeCropMarks: useBleed && ui.cropMarks,
    });
    if (typeof inspectOfudaPreflight === 'function') {
      const check = inspectOfudaPreflight(card, stickers[ui.activeIdx] || stickers[0]);
      statusEl.textContent = check.findings.length
        ? '⚠ ' + check.findings[0].text
        : t('Ready for press · Print at 100% scale|印刷準備OK · 100%等倍印刷|可送印 · 100% 原寸列印|可送印 · 100% 原寸打印|인쇄 준비 완료 · 100% 출력|พร้อมพิมพ์ที่สเกล 100%');
    }
  };

  const applyChange = (patch, commit = true, rebuildThumbs = false) => {
    Object.assign(card, patch);
    if (commit) commitHistoryNow();
    syncAllControls();
    renderStage();
    paintPreview();
    if (rebuildThumbs) refreshShowcaseThumbs();
    syncShowcasePressed();
  };

  const syncShowcasePressed = () => {
    for (const b of bodyEl.querySelectorAll('button[data-ofuda-tpl]')) {
      const tpl = OFUDA_STUDIO_TEMPLATES.find((x) => x.id === b.dataset.ofudaTpl);
      if (!tpl) continue;
      const match =
        card.ofudaLayout === tpl.patch.ofudaLayout &&
        card.ofudaStock === tpl.patch.ofudaStock &&
        card.ofudaBorder === tpl.patch.ofudaBorder;
      b.setAttribute('aria-pressed', String(match));
    }
  };

  const refreshShowcaseThumbs = () => {
    for (const b of bodyEl.querySelectorAll('button[data-ofuda-tpl]')) {
      const tpl = OFUDA_STUDIO_TEMPLATES.find((x) => x.id === b.dataset.ofudaTpl);
      if (!tpl) continue;
      const prev = card;
      try {
        card = { ...prev, ...tpl.patch, ofudaWeathered: false };
        b.querySelector('svg')?.remove();
        b.insertAdjacentHTML(
          'afterbegin',
          renderOfudaStripSVG('oftpl-' + tpl.id + '-', { includeGuides: false, includeBleed: false })
        );
      } finally {
        card = prev;
      }
    }
  };

  const buildControls = () => {
    bodyEl.innerHTML =
      '<div class="showcase-head42">' +
      '<button type="button" id="btnShuffleOfudaStudio" class="shuffle-btn42" title="' +
      escXml(t('Randomizes layout, stock, border & stamp while keeping your strip size and box-lid fold|サイズと折り目位置を保持したまま見た目だけランダム変更|僅隨機變更外觀，保留尺寸與折線|仅随机变更外观，保留尺寸与折线|크기와 접선을 유지하고 스타일만 변경|สุ่มเฉพาะดีไซน์โดยคงขนาดและรอยพับ')) +
      '">' +
      escXml(t('Shuffle look|ランダム変更|隨機風格|随机风格|스타일 셔플|สุ่มสไตล์')) +
      '</button>' +
      '</div>' +
      '<div class="template-browse42"><button type="button" id="btnOfudaHistPackaging42">' +
      escXml(t('Historical designs|歴史図案|歷史圖案|历史图案|역사 도안|ลวดลายย้อนยุค')) +
      '</button></div>' +
      '<div id="ofudaShowcaseGrid" class="ofuda-showcase-grid"></div>' +
      '<h3>' +
      escXml(t('Format, paper & stamp|サイズ・用紙・朱印|尺寸・紙張與朱印|尺寸・纸张与朱印|규격 · 용지 · 주인|ขนาด กระดาษ และตรา')) +
      '</h3>' +
      '<div class="ofuda-form-grid">' +
      '<label>' +
      escXml(t('Strip format|帯サイズ|封條尺寸|封条尺寸|띠 규격|ขนาดแถบ')) +
      '<select id="osSize">' +
      '<option value="25x90">25×90mm (Mini Box)</option>' +
      '<option value="30x110">30×110mm (Standard)</option>' +
      '<option value="40x140">40×140mm (Tall Fūin)</option>' +
      '<option value="48x144">48×144mm (Senjafuda)</option>' +
      '</select></label>' +
      '<label>' +
      escXml(t('Layout|様式|版型|版型|양식|เลย์เอาต์')) +
      '<select id="osLayout">' +
      '<option value="fuin">Yōkai Fūin-Fuda (封印)</option>' +
      '<option value="talisman">Classic 3-Column Ofuda</option>' +
      '<option value="senjafuda">Edo Senjafuda Cartouche</option>' +
      '<option value="classic">Minimal Sealing Strip</option>' +
      '</select></label>' +
      '<label>' +
      escXml(t('Paper stock|用紙|紙張|纸张|용지|กระดาษ')) +
      '<select id="osStock">' +
      '<option value="washi">Aged Washi</option>' +
      '<option value="unryu">Unryū Fiber Paper</option>' +
      '<option value="ki-washi">Yellow Fūin Paper</option>' +
      '<option value="vermilion">Shrine Vermilion</option>' +
      '<option value="sumi">Sumi Black</option>' +
      '<option value="gold">Gold Leaf</option>' +
      '<option value="aizome">Indigo Aizome</option>' +
      '</select></label>' +
      '<label>' +
      escXml(t('Border|枠|框線|边框|테두리|กรอบ')) +
      '<select id="osBorder">' +
      '<option value="double">Double Shrine Line</option>' +
      '<option value="shimenawa">Shimenawa Rope</option>' +
      '<option value="raimon">Raimon Fret Band</option>' +
      '<option value="carved">Carved Corners</option>' +
      '<option value="senja-waku">Senjafuda Heavy Frame</option>' +
      '<option value="cloud-corner">Kumo Cloud Corners</option>' +
      '<option value="none">Borderless</option>' +
      '</select></label>' +
      '<label>' +
      escXml(t('Vermilion stamp|朱印|朱印|朱印|주인|ตราประทับ')) +
      '<select id="osStampStyle">' +
      '<option value="shuin-center">Overlapping Shuin (Center)</option>' +
      '<option value="shuin-dual">Dual Shrine Stamps</option>' +
      '<option value="hanko-bottom">Bottom Hanko Box</option>' +
      '<option value="none">No Stamp</option>' +
      '</select></label>' +
      '<label>' +
      escXml(t('Box-lid fold|箱蓋折線|盒蓋折線|盒盖折线|박스 접선|รอยพับฝากล่อง')) +
      '<select id="osFoldPos">' +
      '<option value="0">Off (Flat Strip)</option>' +
      '<option value="35">Top Lid Crease (35%)</option>' +
      '<option value="50">Center Fold (50%)</option>' +
      '<option value="65">Lower Lip Fold (65%)</option>' +
      '</select></label>' +
      '</div>' +
      '<label class="ofuda-check-row"><input type="checkbox" id="osWeathered"> ' +
      escXml(t('Washi fiber & weathered shuin ink|和紙繊維・朱印かすれ質感|和紙纖維與朱印質感|和纸纤维与朱印质感|화지 질감 · 주인 번짐|พื้นผิววาชิและหมึกโบราณ')) +
      '</label>' +
      '<h3>' +
      escXml(t('Inscriptions & stamp glyph|文字・落款|文字與落款|文字与落款|문구 · 낙관|ข้อความและอักษรตรา')) +
      '</h3>' +
      '<div class="ofuda-form-grid">' +
      '<label>' +
      escXml(t('Main spine text|中央縦書き|中央主文字|中央主文字|중앙 세로 문구|ข้อความหลัก')) +
      '<input type="text" id="osText" maxlength="12" placeholder="Blank = seal tategaki"></label>' +
      '<label>' +
      escXml(t('Shuin / Hanko glyph|朱印・落款文字|朱印文字|朱印文字|도장 글자|อักษรตรา')) +
      '<input type="text" id="osStamp" maxlength="2" placeholder="箔"></label>' +
      '<label>' +
      escXml(t('Right column / Daimei|右脇書き・題名|右側小字／題名|右侧小字／题名|우측 보조문구|คอลัมน์ขวา')) +
      '<input type="text" id="osRightText" maxlength="14" placeholder="限定特製"></label>' +
      '<label>' +
      escXml(t('Left column / Maker|左脇書き・工房名|左側小字／作者|左侧小字／作者|좌측 제작자|คอลัมน์ซ้าย')) +
      '<input type="text" id="osLeftText" maxlength="14" placeholder="BAD PULL TOYS"></label>' +
      '<label id="osMakerWarn" style="display:none;grid-column:1/-1;color:var(--shu,#a32c22)">' +
      escXml(t('Maker name is tight here. Optional short Ofuda display name (saved brand unchanged):|工房名が長いため縮小されます。お札用の短縮表示名（元のブランド名は変更しません）：|品牌名偏長，可選填御札短名稱（不改動原品牌名）：|品牌名偏长，可选填御札短名称（不改动原品牌名）：|제작자명이 길어 축소됩니다. 오후다용 짧은 표시명(원본 유지):|ชื่อผู้ผลิตยาวเกินไป ชื่อย่อสำหรับโอฟุดะ (ไม่แก้ชื่อแบรนด์เดิม):')) +
      '<input type="text" id="osBrandShort" maxlength="24" placeholder=""></label>' +
      '</div>';

    const histOfBtn = bodyEl.querySelector('#btnOfudaHistPackaging42');
    if (histOfBtn) {
      histOfBtn.onclick = () =>
        window.openHistoricalPackagingModal42?.('meiji-hikifuda', {
          initialSurface: 'ofuda',
          triggerEl: histOfBtn,
          onApplied: () => {
            syncFormValues();
            paintPreview();
            syncShowcasePressed();
          },
        });
    }
    const grid = bodyEl.querySelector('#ofudaShowcaseGrid');
    const historyRow = bodyEl.querySelector('.template-browse42');
    historyRow.prepend(catalogueButton87('ofudaCatalogue',()=>openPackaging87(grid,true)));
    packagingTemplates42(bodyEl.querySelector('.showcase-head42'), grid, 'ofudaTemplatePanel');
    for (const tpl of OFUDA_STUDIO_TEMPLATES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ofuda-tpl-card';
      b.dataset.ofudaTpl = tpl.id;
      const cap = document.createElement('span');
      cap.textContent = t(tpl.label);
      b.append(cap);
      b.onclick = () => {
        applyChange({ ...tpl.patch }, true, false);
        syncFormValues();
        toast(`Applied Ofuda template: ${t(tpl.label)}`);
      };
      grid.append(b);
    }

    const syncFormValues = () => {
      bodyEl.querySelector('#osSize').value = card.ofudaSize || '30x110';
      bodyEl.querySelector('#osLayout').value = card.ofudaLayout || 'fuin';
      bodyEl.querySelector('#osStock').value = card.ofudaStock || 'washi';
      bodyEl.querySelector('#osBorder').value = card.ofudaBorder || 'double';
      bodyEl.querySelector('#osStampStyle').value = card.ofudaStampStyle || 'shuin-center';
      bodyEl.querySelector('#osFoldPos').value = String(card.ofudaFoldPos || 0);
      bodyEl.querySelector('#osWeathered').checked = card.ofudaWeathered !== false;
      bodyEl.querySelector('#osText').value = card.ofudaText || '';
      bodyEl.querySelector('#osStamp').value = card.ofudaStamp || '';
      bodyEl.querySelector('#osRightText').value = card.ofudaRightText || '';
      bodyEl.querySelector('#osLeftText').value = card.ofudaLeftText || '';
      const osShort = bodyEl.querySelector('#osBrandShort');
      if (osShort) osShort.value = card.ofudaBrandShort || '';
      const osWarn = bodyEl.querySelector('#osMakerWarn');
      if (osWarn && typeof getOfudaMakerFitStatus === 'function') {
        const fitSt = getOfudaMakerFitStatus(card);
        osWarn.style.display = (fitSt.tight || fitSt.usingShort) ? '' : 'none';
      }
      syncShowcasePressed();
    };

    bodyEl.querySelector('#btnShuffleOfudaStudio').onclick = () => {
      applyChange(buildSafeOfudaShufflePatch(card), true, false);
      syncFormValues();
      toast('Shuffled Ofuda look (size & fold kept)');
    };

    const bindSel = (id, key, parseFn) => {
      bodyEl.querySelector('#' + id).onchange = (e) => {
        const val = parseFn ? parseFn(e.target.value) : e.target.value;
        applyChange({ [key]: val }, true, false);
      };
    };
    bindSel('osSize', 'ofudaSize');
    bindSel('osLayout', 'ofudaLayout');
    bindSel('osStock', 'ofudaStock');
    bindSel('osBorder', 'ofudaBorder');
    bindSel('osStampStyle', 'ofudaStampStyle');
    bindSel('osFoldPos', 'ofudaFoldPos', (v) => parseInt(v, 10) || 0);
    bodyEl.querySelector('#osWeathered').onchange = (e) => {
      applyChange({ ofudaWeathered: e.target.checked }, true, false);
    };

    const bindTxt = (id, key) => {
      const inp = bodyEl.querySelector('#' + id);
      inp.oninput = (e) => {
        card[key] = e.target.value;
        syncAllControls();
        renderStage();
        paintPreview();
      };
      inp.onchange = () => {
        commitHistoryNow();
        refreshShowcaseThumbs();
      };
    };
    bindTxt('osText', 'ofudaText');
    bindTxt('osStamp', 'ofudaStamp');
    bindTxt('osRightText', 'ofudaRightText');
    bindTxt('osLeftText', 'ofudaLeftText');
    bindTxt('osBrandShort', 'ofudaBrandShort');

    syncFormValues();
    refreshShowcaseThumbs();
  };

  guidesChk.onchange = paintPreview;
  bleedChk.onchange = () => {
    ui.packBleed = bleedChk.checked;
    commitHistoryNow();
    syncAllControls();
    paintPreview();
    renderStage();
  };
  // Closing already reveals the Ofuda proof when it was opened from that face.
  q('#ofudaViewOnDeskBtn').hidden = ui.mode === 'ofuda' || labEl('pressLab')?.open;
  q('#ofudaViewOnDeskBtn').onclick = () => {
    dlg.close();
    labEl('btnModeOfuda')?.click();
    if (ui.autoFit) applyFitZoom();
  };
  q('#ofudaDoneBtn').onclick = () => dlg.close();
  const formats = q('#ofudaFormats');
  const exportToggle = q('#ofudaExportToggle');
  const narrow = matchMedia('(max-width: 760px)');
  function arrangeExports() {
    exportToggle.hidden = !narrow.matches;
    if (narrow.matches) formats.setAttribute('popover','auto');
    else formats.removeAttribute('popover');
  }
  arrangeExports();
  narrow.addEventListener('change', arrangeExports);
  formats.addEventListener('click', event => {
    if (event.target.closest('button') && formats.matches(':popover-open')) formats.hidePopover();
  }, true);
  q('#ofudaExpPngBtn').onclick = () => labEl('btnExpOfudaPng')?.click();
  q('#ofudaExpSvgBtn').onclick = () => labEl('btnExpOfudaSvg')?.click();
  q('#ofudaExpPdfBtn').onclick = () => labEl('btnExpOfudaPdf')?.click();
  q('#ofudaExpPsdBtn').onclick = () => labEl('btnExpOfudaPsd')?.click();
  q('#ofudaExpGangBtn').onclick = () => labEl('btnExpGangOfudaPdf')?.click();
  dlg.onclose = () => {
    narrow.removeEventListener('change', arrangeExports);
    dlg.remove();
    renderStage();
  };

  buildControls();
  editorSwitch90(dlg);
  dlg.showModal();
  paintPreview();
}


// ==========================================================================
// Tuck-Box & Blind-Box Dieline Studio Modal (v40.99)
// ==========================================================================
function openBoxStudio99() {
  const t = (str) => pickLocaleLabel(str.split('|'));
  let dlg = labEl('boxStudioModal99');
  if (dlg) dlg.remove();
  dlg = document.createElement('dialog');
  dlg.id = 'boxStudioModal99';
  dlg.innerHTML =
    '<header>' +
    '<span class="studio-dialog-seal" aria-hidden="true">箱</span>' +
    '<strong>' +
    escXml(t('Tuck-Box & Blind-Box Dieline Studio|箱ダイライン・展開図スタジオ|盲盒展開圖工作室|盲盒展开图工作室|박스 다이선 스튜디오|สตูดิโอแบบกล่อง')) +
    '</strong>' +
    '<span id="boxStudioMeta99"></span>' +
    '<button type="button" id="boxDoneBtn99">' +
    escXml(t('Done|完了|完成|完成|완료|เสร็จสิ้น')) +
    '</button>' +
    '</header>' +
    '<div class="grid42 ofuda-grid42 box-grid99">' +
    '<div class="left42 ofuda-left42">' +
    '<div class="ofuda-preview-bar">' +
    '<button type="button" id="boxViewFlat99" aria-pressed="true">' + escXml(t('Flat Dieline (1:1 mm)|展開図 (1:1 mm)|平面刀模圖|平面刀模图|전개도 (1:1 mm)|แบบกาง 1:1 mm')) + '</button>' +
    '<button type="button" id="boxView3d99" aria-pressed="false">' + escXml(t('3D Folded Preview|3D 組立プレビュー|3D 折疊預覽|3D 折叠预览|3D 조립 미리보기|ตัวอย่าง 3D')) + '</button>' +
    '<label><input type="checkbox" id="boxGuidesChk99" checked> ' + escXml(t('CutContour & Score|カット・折線|刀線與折線|刀线与折线|칼선·접선|เส้นตัดและพับ')) + '</label>' +
    '<label><input type="checkbox" id="boxBleedChk99"> ' + escXml(t('3mm Bleed|塗足 3mm|出血 3mm|出血 3mm|여백 3mm|ตัดตก 3mm')) + '</label>' +
    '</div>' +
    '<div id="boxPreviewStage99"></div>' +
    '<div id="boxSizeReadout99"></div>' +
    '</div>' +
    '<div class="right42 ofuda-right42">' +
    '<div id="boxStudioBody99" class="ofuda-studio-body"></div>' +
    '</div>' +
    '</div>' +
    '<footer>' +
    '<span id="boxStudioStatus99"></span>' +
    '<button type="button" id="boxExpSvg99">' + escXml(t('Dieline SVG (mm)|展開図 SVG (mm)|刀模 SVG (mm)|刀模 SVG (mm)|전개도 SVG (mm)|SVG (mm)')) + '</button>' +
    '<button type="button" id="boxExpPng99">300 DPI PNG</button>' +
    '<button type="button" id="boxExpPdf99" class="primary-ofuda-btn">' + escXml(t('1:1 Press PDF|1:1 印刷用 PDF|1:1 印刷 PDF|1:1 印刷 PDF|1:1 인쇄 PDF|PDF 1:1')) + '</button>' +
    '</footer>';
  document.body.append(dlg);

  const q = (sel) => dlg.querySelector(sel);
  const stageEl = q('#boxPreviewStage99');
  const bodyEl = q('#boxStudioBody99');
  const metaEl = q('#boxStudioMeta99');
  const readoutEl = q('#boxSizeReadout99');
  const statusEl = q('#boxStudioStatus99');
  const flatBtn = q('#boxViewFlat99');
  const view3dBtn = q('#boxView3d99');
  const guidesChk = q('#boxGuidesChk99');
  const bleedChk = q('#boxBleedChk99');
  bleedChk.checked = !!ui.packBleed;

  let viewMode = 'flat';

  const paintPreview = () => {
    const m = getTuckBoxFlatMetrics99(card);
    const useBleed = bleedChk.checked;
    const outW = useBleed ? m.flatW + 6 : m.flatW;
    const outH = useBleed ? m.flatH + 6 : m.flatH;
    const fitsA3 = (outW <= 297 && outH <= 420) || (outW <= 420 && outH <= 297);
    const fitsSra3 = (outW <= 320 && outH <= 450) || (outW <= 450 && outH <= 320);
    const sheetNote = fitsA3 ? 'Fits A3 press sheet' : fitsSra3 ? 'Fits SRA3 press sheet' : 'Fits A2 / B2 press sheet';
    metaEl.textContent = `${m.w}×${m.d}×${m.h} mm · ${sheetNote}`;
    readoutEl.textContent = `Flat net: ${outW} × ${outH} mm (${m.w}×${m.d}×${m.h} mm box${useBleed ? ' + 3mm bleed' : ''}) · ${sheetNote}`;
    statusEl.textContent = t(
      'Magenta #EC008C = CutContour · Cyan dashed = Score fold · 350–400 gsm board|マゼンタ #EC008C = カット線 · シアン破線 = 折り筋 · 350〜400gsm厚紙推奨|洋紅 #EC008C = 刀線 · 青色虛線 = 壓痕折線|洋红 #EC008C = 刀线 · 青色虚线 = 压痕折线|마젠타 #EC008C = 칼선 · 시안 점선 = 접선|สีชมพู = เส้นตัด · สีฟ้า = เส้นพับ'
    );
    if (viewMode === '3d') {
      stageEl.innerHTML = renderTuckBox3dPreviewSVG('bx3d99-', card, stickers[ui.activeIdx] || stickers[0]);
    } else {
      stageEl.innerHTML = renderTuckBoxDielineSVG('bxflat99-', {
        includeGuides: guidesChk.checked,
        includeBleed: useBleed,
        includeCutContour: guidesChk.checked,
      });
    }
  };

  bodyEl.innerHTML =
    '<h3>' + escXml(t('Box dimensions|箱サイズ・規格|盒型尺寸|盒型尺寸|박스 규격|ขนาดกล่อง')) + '</h3>' +
    '<div class="ofuda-form-grid">' +
    '<label>' + escXml(t('Box preset|プリセット|預設尺寸|预设尺寸|프리셋|ขนาดมาตรฐาน')) +
    '<select id="bxPreset99">' +
    Object.entries(TUCK_BOX_PRESETS99).map(([k, v]) => `<option value="${k}">${escXml(v.label)}</option>`).join('') +
    '<option value="custom">Custom W × D × H (mm)</option>' +
    '</select></label>' +
    '<label>' + escXml(t('Box cardstock|用紙・カラー|紙張配色|纸张配色|용지·색상|สีกระดาษ')) +
    '<select id="bxStock99">' +
    '<option value="washi">Warm Washi Paper</option>' +
    '<option value="kraft">Natural Kraft Board</option>' +
    '<option value="sumi">Sumi Matte Black</option>' +
    '<option value="vermilion">Shrine Vermilion</option>' +
    '<option value="aizome">Indigo Aizome</option>' +
    '<option value="match">Match Backing Card</option>' +
    '</select></label>' +
    '</div>' +
    '<div id="bxCustomDims99" class="box-custom-grid99">' +
    '<label>W (mm)<input type="number" id="bxW99" min="40" max="160" step="1"></label>' +
    '<label>D (mm)<input type="number" id="bxD99" min="40" max="160" step="1"></label>' +
    '<label>H (mm)<input type="number" id="bxH99" min="40" max="160" step="1"></label>' +
    '</div>' +
    '<h3>' + escXml(t('Finish & packaging extras|仕上げ・オプション|加工與選項|加工与选项|마감 · 옵션|ตัวเลือกเพิ่มเติม')) + '</h3>' +
    '<label class="ofuda-check-row"><input type="checkbox" id="bxWindow99"> ' + escXml(t('Die-cut front display window (CutContour)|前面ディスプレイ窓抜き (CutContour)|正面開窗展示刀模|正面开窗展示刀模|전면 디스플레이 창문 칼선|เจาะหน้าต่างด้านหน้า')) + '</label>' +
    '<label class="ofuda-check-row"><input type="checkbox" id="bxOfudaGuide99"> ' + escXml(t('Show Ofuda sealing strip placement guide on top lid|天面の御札封緘帯ガイドを表示|在頂蓋顯示御札封條對位區|在顶盖显示御札封条对位区|상단 뚜껑 부적 봉인띠 가이드 표시|แสดงแนวติดแถบยันต์บนฝากล่อง')) + '</label>' +
    '<label class="ofuda-check-row"><input type="checkbox" id="bxPattern99"> ' + escXml(t('Subtle Cutler Japanese pattern on panels|和柄パターンを箱面に適用|套用傳統和紋底紋|套用传统和纹底纹|패널에 전통 일본 무늬 적용|ใส่ลายญี่ปุ่นบนกล่อง')) + '</label>' +
    '<div class="box-tip-card99">' +
    escXml(t('Front panel uses your active seal artwork, title, and number. Back panel pulls your backing card lore, vector QR code, and footer automatically.|前面には選択中シールの原画・タイトル・番号、背面には台紙の説明文・QRコード・フッターが自動反映されます。|正面自動套用目前貼紙原畫與名稱，背面套用背卡簡介與 QR Code。|正面自动套用当前贴纸原画与名称，背面套用背卡简介与 QR Code。|전면은 현재 씰 아트워크와 제목을, 후면은 설명과 QR 코드를 자동 반영합니다.|ด้านหน้าใช้ภาพและชื่อซีลปัจจุบัน ด้านหลังดึงคำอธิบายและ QR อัตโนมัติ')) +
    '</div>';

  const presetSel = bodyEl.querySelector('#bxPreset99');
  const stockSel = bodyEl.querySelector('#bxStock99');
  const wInp = bodyEl.querySelector('#bxW99');
  const dInp = bodyEl.querySelector('#bxD99');
  const hInp = bodyEl.querySelector('#bxH99');
  const customWrap = bodyEl.querySelector('#bxCustomDims99');
  const winChk = bodyEl.querySelector('#bxWindow99');
  const ofChk = bodyEl.querySelector('#bxOfudaGuide99');
  const patChk = bodyEl.querySelector('#bxPattern99');

  const syncForm = () => {
    const dims = getTuckBoxDims99(card);
    presetSel.value = dims.preset;
    stockSel.value = card.boxStock99 || 'washi';
    wInp.value = dims.w;
    dInp.value = dims.d;
    hInp.value = dims.h;
    customWrap.hidden = dims.preset !== 'custom';
    winChk.checked = !!card.boxWindow99;
    ofChk.checked = card.boxOfudaGuide99 !== false;
    patChk.checked = card.boxPattern99 !== false;
  };

  const commit = () => {
    commitHistoryNow();
    scheduleAutosave();
    paintPreview();
  };

  presetSel.onchange = () => {
    card.boxPreset99 = presetSel.value;
    if (TUCK_BOX_PRESETS99[presetSel.value]) {
      const p = TUCK_BOX_PRESETS99[presetSel.value];
      card.boxW99 = p.w;
      card.boxD99 = p.d;
      card.boxH99 = p.h;
    }
    syncForm();
    commit();
  };
  stockSel.onchange = () => {
    card.boxStock99 = stockSel.value;
    commit();
  };
  [
    [wInp, 'boxW99'],
    [dInp, 'boxD99'],
    [hInp, 'boxH99'],
  ].forEach(([inp, key]) => {
    inp.oninput = () => {
      card.boxPreset99 = 'custom';
      card[key] = Math.max(40, Math.min(160, Math.round(Number(inp.value) || 100)));
      paintPreview();
    };
    inp.onchange = commit;
  });
  winChk.onchange = () => {
    card.boxWindow99 = winChk.checked;
    commit();
  };
  ofChk.onchange = () => {
    card.boxOfudaGuide99 = ofChk.checked;
    commit();
  };
  patChk.onchange = () => {
    card.boxPattern99 = patChk.checked;
    commit();
  };

  flatBtn.onclick = () => {
    viewMode = 'flat';
    flatBtn.setAttribute('aria-pressed', 'true');
    view3dBtn.setAttribute('aria-pressed', 'false');
    paintPreview();
  };
  view3dBtn.onclick = () => {
    viewMode = '3d';
    flatBtn.setAttribute('aria-pressed', 'false');
    view3dBtn.setAttribute('aria-pressed', 'true');
    paintPreview();
  };
  guidesChk.onchange = paintPreview;
  bleedChk.onchange = () => {
    ui.packBleed = bleedChk.checked;
    commitHistoryNow();
    syncAllControls();
    paintPreview();
  };

  const buildExportSvg = async () => {
    const m = getTuckBoxFlatMetrics99(card);
    const useBleed = bleedChk.checked;
    const outW = useBleed ? m.flatW + 6 : m.flatW;
    const outH = useBleed ? m.flatH + 6 : m.flatH;
    const raw = renderTuckBoxDielineSVG('bxexp99-', {
      includeGuides: false,
      includeBleed: useBleed,
      includeCutContour: guidesChk.checked,
      widthAttr: `${outW}mm`,
      heightAttr: `${outH}mm`,
    });
    const svg = await injectEmbeddedFontsIntoSvg(raw, [...getCardFontSpecs(), ...getStickerFontSpecs(stickers[ui.activeIdx] || stickers[0])]);
    return { svg, m, outW, outH, useBleed };
  };

  q('#boxExpSvg99').onclick = async () => {
    const { svg, m, useBleed } = await buildExportSvg();
    const slug = sanitizeFilenameSlug(card.brandLeft, 'SOFUBI');
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${slug}_BoxDieline_${m.w}x${m.d}x${m.h}mm${useBleed ? '_bleed' : ''}.svg`);
    toast('Downloaded Tuck-Box Dieline SVG (mm)');
  };
  q('#boxExpPng99').onclick = async () => {
    toast('Rendering 300 DPI Tuck-Box Dieline PNG…');
    const { svg, m, outW, outH, useBleed } = await buildExportSvg();
    const pxW = Math.round((outW / 25.4) * 300);
    const pxH = Math.round((outH / 25.4) * 300);
    const pngBlob = await svgToPngBlob(svg, pxW, pxH);
    const slug = sanitizeFilenameSlug(card.brandLeft, 'SOFUBI');
    downloadBlob(pngBlob, `${slug}_BoxDieline_${m.w}x${m.d}x${m.h}mm_300dpi${useBleed ? '_bleed' : ''}.png`);
    toast('Downloaded 300 DPI Tuck-Box PNG');
  };
  q('#boxExpPdf99').onclick = async () => {
    toast('Building 1:1 Tuck-Box Press PDF…');
    const { svg, m, outW, outH, useBleed } = await buildExportSvg();
    const pdfBlob = await makeSinglePagePdfFromSvg(svg, outW, outH, 300, `${card.brandLeft || 'Haku Press'} — Box Dieline ${m.w}×${m.d}×${m.h}mm`, useBleed ? 3 : 0);
    if (pdfBlob) {
      const slug = sanitizeFilenameSlug(card.brandLeft, 'SOFUBI');
      downloadBlob(pdfBlob, `${slug}_BoxDieline_${m.w}x${m.d}x${m.h}mm_1to1${useBleed ? '_bleed' : ''}.pdf`);
      toast('Downloaded 1:1 Tuck-Box Press PDF');
    }
  };

  q('#boxDoneBtn99').onclick = () => dlg.close();
  dlg.onclose = () => dlg.remove();
  if (typeof editorSwitch90 === 'function') editorSwitch90(dlg);
  syncForm();
  dlg.showModal();
  paintPreview();
}
