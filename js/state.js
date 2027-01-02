'use strict';

const STUDIO_VERSION = '43.30';
// Keep the print workspace dormant while its navigation entry is absent.
const PRODUCTION_ENABLED = !!document.querySelector('#workspaceTabs [data-workspace="Production"]');
const DEFAULT_HEAD_SCALE = 80;

// EMBEDDED_STATE is declared inline in index.html so standalone HTML exports can inject saved heads.
// app state, undo/redo history, indexeddb autosave, and content-hashed image store
// deduplicating base64 images here saved my browser tab from eating 2gb of ram

// Single binary store keyed by content-hash ID: { [assetId]: "data:image/..." }
let artAssets = {};

function hashDataUrl(str) {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const len = str.length;
  const step = len > 4096 ? Math.floor(len / 2048) : 1;
  for (let i = 0; i < len; i += step) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
  }
  // Always fold tail characters so subtle end differences don't collide
  for (let i = Math.max(0, len - 64); i < len; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ ch, 0xc2b2ae35);
  }
  return `img_${len.toString(36)}_${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}`;
}

function registerArtAsset(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const base = hashDataUrl(dataUrl);
  let id = base,
    n = 0;
  while (artAssets[id] && artAssets[id] !== dataUrl) id = base + '_' + ++n;
  if (!artAssets[id]) artAssets[id] = dataUrl;
  return id;
}

function getArtAsset(assetId) {
  return (assetId && artAssets[assetId]) || null;
}

function getStickerArtUrl(s) {
  if (!s) return null;
  return getArtAsset(s.artCleanAssetId) || getArtAsset(s.artEditedAssetId) || getArtAsset(s.artRawAssetId);
}

function getStickerRawArtUrl(s) {
  return s ? getArtAsset(s.artRawAssetId) : null;
}

function getStickerSourceArtUrl(s) {
  if (!s) return null;
  return getArtAsset(s.artEditedAssetId) || getArtAsset(s.artRawAssetId);
}

function hasStickerArt(s) {
  return !!(
    s &&
    (getArtAsset(s.artCleanAssetId) || getArtAsset(s.artEditedAssetId) || getArtAsset(s.artRawAssetId))
  );
}

function getSlotThumbUrl(slot) {
  if (!slot) return null;
  return getArtAsset(slot.cleanAssetId) || getArtAsset(slot.editedAssetId) || getArtAsset(slot.rawAssetId);
}

function getStickerCrestUrl(s) {
  return s ? getArtAsset(s.crestCustomAssetId) : null;
}

function getCardLogoLeftUrl() {
  return getArtAsset(card.logoLeftAssetId);
}

function getCardLogoRightUrl() {
  return getArtAsset(card.logoRightAssetId);
}

function getCardEggCustomUrl() {
  return getArtAsset(card.eggCustomAssetId);
}

function getCardRakkanCustomUrl() {
  return getArtAsset(card.rakkanCustomAssetId);
}

function getCardGroundTexUrl() {
  return getArtAsset(card.groundTexAssetId);
}

function getCardHeaderArtUrl() {
  return getArtAsset(card.hcCustomArtAssetId);
}

const HEAD_ASSET_FIELDS = ['rawAssetId', 'editedAssetId', 'cleanAssetId'];
const STICKER_ASSET_FIELDS = [
  'photo27',
  'foilAsset21',
  'artRawAssetId',
  'artEditedAssetId',
  'artCleanAssetId',
  'crestCustomAssetId',
];
const CARD_ASSET_FIELDS = [
  'bagPhoto25',
  'bagPhotoBack25',
  'logoLeftAssetId',
  'logoRightAssetId',
  'eggCustomAssetId',
  'rakkanCustomAssetId',
  'groundTexAssetId',
  'hcCustomArtAssetId',
  'hcLogo42',
  'hcCollabLogo42',
  'hcFrozen42',
  'hcRear42',
];

function collectAssetIdsFromObject(targetSet, obj, fields) {
  if (!obj) return;
  if (fields === STICKER_ASSET_FIELDS) for (const o of objects21(obj)) if (o.asset) targetSet.add(o.asset);
  for (const f of fields) {
    if (obj[f]) targetSet.add(obj[f]);
  }
}

function collectAssetIdsFromList(targetSet, list, fields) {
  if (!Array.isArray(list)) return;
  for (const item of list) {
    collectAssetIdsFromObject(targetSet, item, fields);
  }
}

function projectAssetIds(heads, plates, back) {
  const used = new Set();
  collectAssetIdsFromList(used, heads, HEAD_ASSET_FIELDS);
  collectAssetIdsFromList(used, plates, STICKER_ASSET_FIELDS);
  collectAssetIdsFromObject(used, back, CARD_ASSET_FIELDS);
  for (const st of plates) collectAssetIdsFromObject(used, st.cardOverride, CARD_ASSET_FIELDS);
  return used;
}

function getReferencedArtAssets() {
  const used = projectAssetIds(headLibrary, stickers, sharedCard || card);
  collectAssetIdsFromObject(used, card, CARD_ASSET_FIELDS);
  const out = {};
  used.forEach((id) => {
    if (artAssets[id]) out[id] = artAssets[id];
  });
  return out;
}

function getArtAssetsStats() {
  const refs = getReferencedArtAssets();
  const keys = Object.keys(refs);
  let bytes = 0;
  for (const k of keys) {
    const str = refs[k] || '';
    const comma = str.indexOf(',');
    const payloadLen = comma >= 0 ? str.length - comma - 1 : str.length;
    bytes += Math.round(payloadLen * 0.75);
  }
  const sizeLabel =
    bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
      : bytes >= 1024
        ? `${Math.round(bytes / 1024)} KB`
        : `${bytes} B`;
  const count = keys.length;
  const label = tAssetStats(count, sizeLabel);
  return { count, bytes, sizeLabel, label };
}

// garbage collector for old head uploads, like clearing out shipping boxes before your partner notices
function pruneUnusedArtAssets() {
  // Each history entry owns its referenced strings, even if an imported
  // project reuses the same asset ID for different image data.
  const used = projectAssetIds(headLibrary, stickers, sharedCard || card);
  collectAssetIdsFromObject(used, card, CARD_ASSET_FIELDS);
  Object.keys(artAssets).forEach((id) => {
    if (!used.has(id)) delete artAssets[id];
  });
}

function normalizeCardState(rawCard) {
  const next = { ...rawCard };
  if (!next.logoLeftAssetId && next.logoLeftData) next.logoLeftAssetId = registerArtAsset(next.logoLeftData);
  if (!next.logoRightAssetId && next.logoRightData)
    next.logoRightAssetId = registerArtAsset(next.logoRightData);
  if (!next.eggCustomAssetId && next.eggCustomDataUrl)
    next.eggCustomAssetId = registerArtAsset(next.eggCustomDataUrl);
  if (!next.qrStyle) next.qrStyle = next.qrRounded ? 'rounded' : 'classic';
  if (!next.qrCenterIcon) next.qrCenterIcon = 'kaiju';
  if (!next.hcSize || (next.hcSize !== 'custom' && !HEADER_CARD_SIZES[next.hcSize])) next.hcSize = '100x80';
  if (!next.hcFrontLayout) next.hcFrontLayout = 'left-art';
  if (!next.hcBackLayout) next.hcBackLayout = 'caution';
  if (!next.hcHoleType) next.hcHoleType = 'none';
  if (typeof next.hcColorway !== 'string') next.hcColorway = '1ST COLOR';
  for (const field of ['hcMaterial','hcCopyright','hcAgeNote','hcCautionBody']) {
    if (typeof next[field] !== 'string') next[field] = '';
  }
  if (typeof next.hcShowBackQr !== 'boolean') next.hcShowBackQr = false;
  if (!next.hcShape) next.hcShape = 'rect';
  if (!next.hcTitleWarp) next.hcTitleWarp = 'none';
  if (typeof next.hcFont42 !== 'string') next.hcFont42 = '';
  const validHcStyles = ['auto', 'clean', 'keyline', 'shadow', 'gold', 'chrome', 'sunset'];
  if (!validHcStyles.includes(next.hcTitleStyle42)) next.hcTitleStyle42 = 'auto';
  const validHcFrames = ['auto', 'none', 'single', 'double', 'wagara', 'corners'];
  if (!validHcFrames.includes(next.hcFrameStyle42)) next.hcFrameStyle42 = 'auto';
  const validHcGrounds = ['none', 'sunburst', 'halftone', 'sashiko'];
  if (!validHcGrounds.includes(next.hcGroundFx42)) next.hcGroundFx42 = 'none';
  const validHcTate = ['none', 'right', 'left'];
  if (!validHcTate.includes(next.hcTategakiBand42)) next.hcTategakiBand42 = 'none';
  const validHcBadges = ['none', 'circle', 'burst', 'arch'];
  if (!validHcBadges.includes(next.hcArtBadge42)) next.hcArtBadge42 = 'none';
  if (typeof next.hcArtKeyline42 !== 'boolean') next.hcArtKeyline42 = false;
  const clampHcOff = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? +Math.max(-12, Math.min(12, n)).toFixed(2) : 0;
  };
  next.hcArtX42 = clampHcOff(next.hcArtX42);
  next.hcArtY42 = clampHcOff(next.hcArtY42);
  if (!['ledger', 'plain'].includes(next.hcBackStyle42)) next.hcBackStyle42 = 'ledger';
  if (typeof next.hcBackEdition42 !== 'boolean') next.hcBackEdition42 = false;
  if (typeof next.hcBackHanko42 !== 'boolean') next.hcBackHanko42 = false;
  if (!['none', 'foil', 'white'].includes(next.hcSpotMode42)) next.hcSpotMode42 = 'none';
  if (!['a4', 'letter', 'a3'].includes(next.hcGangPaper42)) next.hcGangPaper42 = 'a4';
  if (typeof next.hcTemplate42 !== 'string') next.hcTemplate42 = '';
  if (!['none', 'burst', 'ribbon', 'seal'].includes(next.hcFlashBadge42)) next.hcFlashBadge42 = 'none';
  if (typeof next.hcFlashText42 !== 'string') next.hcFlashText42 = 'NEW!';
  if (typeof next.hcPriceTag42 !== 'string') next.hcPriceTag42 = '';
  if (!['circle', 'lozenge'].includes(next.hcPriceStyle42)) next.hcPriceStyle42 = 'circle';
  const rawTitleSc = Number(next.hcTitleScale42);
  next.hcTitleScale42 = Number.isFinite(rawTitleSc) ? Math.round(Math.max(70, Math.min(130, rawTitleSc))) : 100;
  if (typeof next.hcCollabMaker42 !== 'string') next.hcCollabMaker42 = '';
  if (next.hcCollabLogo42 === undefined) next.hcCollabLogo42 = null;
  if (typeof next.hcStoryEn42 !== 'string') next.hcStoryEn42 = '';
  if (typeof next.hcStoryJa42 !== 'string') next.hcStoryJa42 = '';
  const validHcStocks = ['none', 'washi', 'matte', 'kraft', 'silver-foil', 'holo-prism'];
  if (!validHcStocks.includes(next.hcStockFinish42)) next.hcStockFinish42 = 'none';
  if (typeof next.hcRisoMode !== 'boolean') next.hcRisoMode = false;
  if (typeof next.hcAgedCard !== 'boolean') next.hcAgedCard = false;
  if (!next.hcStampMode) next.hcStampMode = 'none';
  if (typeof next.hcStampTop !== 'string') next.hcStampTop = 'LIMITED EDITION';
  if (typeof next.hcStampBottom !== 'string') next.hcStampBottom = 'SOFT VINYL TOY';
  if (typeof next.hcStampCenter !== 'string') next.hcStampCenter = '限定';
  if (typeof next.cornerRadius !== 'number') next.cornerRadius = 2.5;
  if (typeof next.groundTexOp !== 'number') next.groundTexOp = 28;
  if (!next.backInfoMode) next.backInfoMode = 'lore';
  if (typeof next.statHeight !== 'string') next.statHeight = '45m';
  if (typeof next.statWeight !== 'string') next.statWeight = '22,000t';
  if (typeof next.statOrigin !== 'string') next.statOrigin = 'TOKYO BAY';
  if (typeof next.statPower !== 'number') next.statPower = 85;
  if (typeof next.statDefense !== 'number') next.statDefense = 70;
  if (typeof next.statSpeed !== 'number') next.statSpeed = 60;
  if (!next.qrFgCol) next.qrFgCol = '#0c0d10';
  if (!next.qrBgCol) next.qrBgCol = '#ffffff';
  if (typeof next.hcCustomW !== 'number') next.hcCustomW = 120;
  if (typeof next.hcCustomH !== 'number') next.hcCustomH = 90;
  if (!next.hcBackTheme) next.hcBackTheme = 'match';
  if (!next.hcBagFinish) next.hcBagFinish = 'clear';
  next.hcStapleCount = next.hcStapleCount != null && [0, 1, 2, 3].includes(Number(next.hcStapleCount)) ? Number(next.hcStapleCount) : 2;
  next.sashiko37 = rawCard && rawCard.sashiko37 && typeof normalizeSashikoConfig37 === 'function' ? normalizeSashikoConfig37(rawCard.sashiko37) : null;
  delete next.logoLeftData;
  delete next.logoRightData;
  delete next.eggCustomDataUrl;
  return next;
}

function normalizeHeadSlot(slot) {
  const bgMode = typeof slot.bgMode === 'string' ? slot.bgMode : slot.removeBlackBg ? 'black' : 'none';
  const next = {
    id: slot.id || `head_${Date.now().toString(36)}`,
    label: slot.label || 'Head',
    swatch: slot.swatch || '#E01B24',
    rawAssetId: slot.rawAssetId || null,
    editedAssetId: slot.editedAssetId || null,
    cleanAssetId: slot.cleanAssetId || null,
    bgMode,
    bgColor: slot.bgColor || '#ffffff',
    bgTol: typeof slot.bgTol === 'number' ? slot.bgTol : 42,
  };
  // Migrate legacy inline base64 properties automatically
  if (!next.rawAssetId && slot.rawDataUrl) next.rawAssetId = registerArtAsset(slot.rawDataUrl);
  if (!next.editedAssetId && slot.editedDataUrl) next.editedAssetId = registerArtAsset(slot.editedDataUrl);
  if (!next.cleanAssetId && slot.cleanDataUrl) next.cleanAssetId = registerArtAsset(slot.cleanDataUrl);
  return next;
}

function getStickerMm() {
  const v = Number(ui.stickerMm);
  return v === 52 || v === 60 ? v : 48;
}

const HEADER_CARD_SIZES = {
  '90x70': { w: 90, h: 70, label: '90×70mm (Mini Gacha · 35mm Folded)' },
  '100x80': { w: 100, h: 80, label: '100×80mm (Mini · 40mm Folded)' },
  '110x80': { w: 110, h: 80, label: '110×80mm (Small Sofubi · 40mm Folded)' },
  '120x90': { w: 120, h: 90, label: '120×90mm (45mm folded)' },
  '122x100': { w: 122, h: 100, label: '122×100mm (50mm folded)' },
  '140x100': { w: 140, h: 100, label: '140×100mm (Med · 50mm Folded)' },
  '150x100': { w: 150, h: 100, label: '150×100mm (22cm Kaiju · 50mm Folded)' },
  '160x110': { w: 160, h: 110, label: '160×110mm (Kaiju · 55mm Folded)' },
  '180x120': { w: 180, h: 120, label: '180×120mm (Jumbo DX · 60mm Folded)' },
};

function getHeaderCardDims() {
  if (card.hcSize === 'custom') {
    const w = Math.max(60, Math.min(220, Math.round(Number(card.hcCustomW) || 120)));
    const h = Math.max(50, Math.min(160, Math.round(Number(card.hcCustomH) || 90)));
    return { w, h, label: `${w}×${h}mm (Custom)` };
  }
  return HEADER_CARD_SIZES[card.hcSize] || HEADER_CARD_SIZES['100x80'];
}

function whiteMaskLevel(v) {
  if (v === false || v === 0 || v === '0' || v === 'foil') return 0;
  if (v === 'soft' || v === 30 || v === '30') return 30;
  if (v === true || v === 100 || v === '100' || v === 'solid' || v == null) return 100;
  const n = Number(v);
  if (!Number.isFinite(n)) return 100;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function normalizeWhiteMaskLayers(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    art: whiteMaskLevel(src.art),
    title: whiteMaskLevel(src.title),
    crestBadge: whiteMaskLevel(src.crestBadge),
    border: whiteMaskLevel(src.border),
  };
}

function getWhiteMaskSummary(layersOpt) {
  const L = normalizeWhiteMaskLayers(layersOpt || ui.whiteMaskLayers);
  const map = [
    ['art', 'Creature Art'],
    ['title', 'Title'],
    ['crestBadge', 'Crest & Badges'],
    ['border', 'Border & Center Fill'],
  ];
  const solid = [];
  const soft = [];
  const foil = [];
  map.forEach(([k, lbl]) => {
    const lv = L[k];
    if (lv >= 80) solid.push(lbl);
    else if (lv > 0) soft.push(`${lbl} (${lv}%)`);
    else foil.push(lbl);
  });
  return {
    solidKeys: map.filter(([k]) => L[k] >= 80).map(([k]) => k),
    softKeys: map.filter(([k]) => L[k] > 0 && L[k] < 80).map(([k]) => k),
    foilKeys: map.filter(([k]) => L[k] === 0).map(([k]) => k),
    solidLabel: solid.length ? solid.join(', ') : 'None',
    softLabel: soft.length ? soft.join(', ') : 'None',
    foilLabel: foil.length ? foil.join(', ') : 'None (All Underbased)',
  };
}

function getCustomUploadedFonts() {
  if (typeof LOCAL_FONTS === 'undefined' || !Array.isArray(LOCAL_FONTS)) return [];
  const seen = new Set();
  const out = [];
  for (const f of LOCAL_FONTS) {
    if (!f || f.url || !f.dataUrl || !f.family || seen.has(f.family)) continue;
    seen.add(f.family);
    out.push({
      family: f.family,
      weight: f.weight || 400,
      dataUrl: f.dataUrl,
      format: f.format || 'truetype',
    });
  }
  return out;
}

function restoreCustomFontsFromPayload(list) {
  if (!Array.isArray(list) || !list.length || typeof LOCAL_FONTS === 'undefined') return;
  const tasks = [];
  for (const f of list) {
    if (!f || !f.family || typeof f.dataUrl !== 'string' || !f.dataUrl.startsWith('data:')) continue;
    const exists = LOCAL_FONTS.some((x) => x.family === f.family);
    if (!exists) {
      LOCAL_FONTS.unshift({
        family: f.family,
        weight: f.weight || 400,
        url: null,
        dataUrl: f.dataUrl,
        format: f.format || 'truetype',
      });
    }
    try {
      const comma = f.dataUrl.indexOf(',');
      if (comma < 0) continue;
      const bin = atob(f.dataUrl.slice(comma + 1));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const face = new FontFace(f.family, bytes.buffer);
      tasks.push(
        face
          .load()
          .then((loaded) => {
            document.fonts.add(loaded);
          })
          .catch(() => {})
      );
    } catch (err) {
      console.warn('Could not restore custom font:', f.family, err);
    }
  }
  if (typeof populateFontDropdowns === 'function') populateFontDropdowns();
  if (tasks.length) {
    Promise.all(tasks).then(() => {
      if (typeof syncAllControls === 'function') syncAllControls();
      if (typeof renderStage === 'function') renderStage();
    });
  }
}

function cloneCardState(src) {
  const base = src || sharedCard || card;
  return {
    ...base,
    credits: Array.isArray(base.credits) ? base.credits.map((c) => ({ ...c })) : [],
  };
}

// Full project replacements start from the original controls' defaults.
// Partial restores inherit omitted settings from the active design.
const EXPORT_DEFAULTS = {
  exportArt: true,
  exportTransparent: true,
  embedFonts: true,
  outlineText: false,
  cutContour: false,
  cropMarks: false,
  stickerMm: 48,
  stickerBleed: false,
  gangStickerWhitePage: true,
  gangStickerBackPage: false,
  gangPaper: 'a4',
  proofPaper: 'a4',
  packBleed: false,
  chokeMm: 0.2,
  whiteMaskLayers: { art: 100, title: 100, crestBadge: 100, border: 100 },
  printShopPreset: 'stickerapp',
  kitPerCardBacking: false,
  deskSurface: 'washi',
  stickerBackStock: 'washi',
  psdCmyk: true,
  stickerBackSlit: true,
  autoAvoidOverlap: false,
  stickerRes: '2048',
  cardDpi: '600',
  cardBleed: true,
};
const EXPORT_CHOICES = {
  stickerRes: ['1024', '2048', '3000'],
  cardDpi: ['300', '600'],
  gangPaper: ['a4', 'a3', 'letter'],
  proofPaper: ['a4', 'letter'],
  stickerBackStock: ['washi', 'showa', 'sky', 'kraft'],
  deskSurface: ['washi', 'yakisugi', 'hinoki', 'mat'],
};

function normalizeExportPrefs(raw, fallback = EXPORT_DEFAULTS) {
  const result = {};
  for (const [key, initial] of Object.entries(EXPORT_DEFAULTS)) {
    const value = raw[key];
    result[key] = fallback[key] ?? initial;
    if (typeof initial === 'boolean' && typeof value === 'boolean') result[key] = value;
    if (EXPORT_CHOICES[key] && ['number', 'string'].includes(typeof value) &&
        EXPORT_CHOICES[key].includes(String(value))) result[key] = String(value);
  }
  if (typeof raw.printShopPreset === 'string' && typeof PRINT_SHOP_PRESETS !== 'undefined' &&
      Object.hasOwn(PRINT_SHOP_PRESETS, raw.printShopPreset)) result.printShopPreset = raw.printShopPreset;
  if ([48, 52, 60].includes(Number(raw.stickerMm))) result.stickerMm = Number(raw.stickerMm);
  if (Number.isFinite(raw.chokeMm)) result.chokeMm = Math.max(0, Math.min(0.5, raw.chokeMm));
  result.whiteMaskLayers = normalizeWhiteMaskLayers(raw.whiteMaskLayers ?? result.whiteMaskLayers);
  return result;
}

function buildSerializedStudioPayload() {
  return {
    version: 5,
    artAssets: getReferencedArtAssets(),
    customFonts: getCustomUploadedFonts(),
    headLibrary: headLibrary.map((h) => ({ ...h })),
    stickers: structuredClone(stickers),
    card: cloneCardState(sharedCard || card),
    stylePresets,
    projectFolders: typeof getProjectFoldersMap === 'function' ? getProjectFoldersMap() : {},
    activeIdx: ui.activeIdx,
    exportPrefs: normalizeExportPrefs(ui),
  };
}

function prepareStudioProject(saved, replaceAssets) {
  const record = value => value && typeof value === 'object' && !Array.isArray(value);
  const known = makeSticker({});
  if (!record(saved) || !Array.isArray(saved.stickers) || !saved.stickers.length ||
      !saved.stickers.every(st => record(st) && Object.keys(st).some(key => Object.hasOwn(known, key) || key === 'artDataUrl') &&
        (st.titleText == null || typeof st.titleText === 'string') &&
        (st.cardOverride == null || record(st.cardOverride))) ||
      (saved.card != null && !record(saved.card)) ||
      (saved.stylePresets != null && (!Array.isArray(saved.stylePresets) || !saved.stylePresets.every(record))) ||
      (saved.exportPrefs != null && !record(saved.exportPrefs)) ||
      (saved.headLibrary != null && (!Array.isArray(saved.headLibrary) || !saved.headLibrary.every(record))) ||
      (saved.artAssets != null && (!record(saved.artAssets) ||
        !Object.values(saved.artAssets).every(value => typeof value === 'string'))) ||
      (saved.activeIdx != null && !Number.isInteger(saved.activeIdx))) return null;

  // Legacy normalizers register inline images synchronously. Isolate their writes
  // until every plate, head and card has been prepared successfully.
  const previous = artAssets;
  try {
    artAssets = { ...(replaceAssets ? {} : previous), ...saved.artAssets };
    const heads = saved.headLibrary ? saved.headLibrary.map(normalizeHeadSlot) : replaceAssets ? [] : headLibrary;
    const plates = saved.stickers.map(makeSticker);
    const base = replaceAssets ? createDefaultCard() : sharedCard || card;
    const back = saved.card ? normalizeCardState({
      ...Object.fromEntries(Object.entries(base).filter(([key]) => !/^hc(.*42$|Pos)/.test(key))),
      bagPhoto25: null,
      bagPhotoBack25: null,
      bag25: null,
      ...saved.card,
      fitPocket24: saved.card.fitPocket24 === true,
    }) : base;
    if (replaceAssets) {
      const ids = projectAssetIds(heads, plates, back);
      for (const id of ids) if (!Object.hasOwn(artAssets, id) || !artAssets[id]) return null;
    }
    return { heads, plates, back, assets: artAssets };
  } catch {
    return null;
  } finally {
    artAssets = previous;
  }
}

function applyLoadedStudioState(saved, opts) {
  const replaceAssets = !!opts?.replaceAssets;
  const prepared = prepareStudioProject(saved, replaceAssets);
  if (!prepared) return false;
  if (replaceAssets && historyDebounceTimer !== null) commitHistoryNow();
  artAssets = prepared.assets;
  headLibrary = prepared.heads;
  stickers = prepared.plates;
  sharedCard = prepared.back;
  if (Array.isArray(saved.customFonts) && saved.customFonts.length) {
    restoreCustomFontsFromPayload(saved.customFonts);
  }
  if (Array.isArray(saved.stylePresets)) {
    if (saved.stylePresets.length || replaceAssets) {
      stylePresets = saved.stylePresets;
      saveStylePresetsToLocal();
    }
  }
  if (saved.projectFolders && typeof saved.projectFolders === 'object' && typeof writeStudioPref === 'function') {
    const existingFolders = typeof getProjectFoldersMap === 'function' ? getProjectFoldersMap() : {};
    const mergedFolders = replaceAssets ? { ...saved.projectFolders } : { ...existingFolders, ...saved.projectFolders };
    writeStudioPref('projectFolders', mergedFolders);
  }
  if (typeof saved.activeIdx === 'number') {
    ui.activeIdx = Math.max(0, Math.min(stickers.length - 1, saved.activeIdx));
  } else if (replaceAssets) {
    ui.activeIdx = 0;
  }
  syncActiveCardBinding();
  Object.assign(ui, normalizeExportPrefs(saved.exportPrefs || {}, replaceAssets ? EXPORT_DEFAULTS : ui));
  syncPrintSettings();
  restoreProjectVectors(stickers, card);
  pruneUnusedArtAssets();
  return true;
}

function seedDefaultSampleAssets() {
  const samples = typeof DEFAULT_SAMPLE_HEADS !== 'undefined' ? DEFAULT_SAMPLE_HEADS : {};
  const shared = samples.defaultHead || samples.wanyudo || null;
  const sharedId = shared ? registerArtAsset(shared) : null;
  return {
    wanyudoId: sharedId,
    ouniId: sharedId,
    tenguId: sharedId,
  };
}

let headLibrary = createDefaultHeadLibrary();
let pendingSlotUploadIdx = null;
const STYLE_PRESET_KEYS = [
  'borderStyle',
  'cornerStyle',
  'cornerOverrides',
  'layoutMode',
  'borderW',
  'cornerScale',
  'patternDens',
  'keyline',
  'cornerInlay',
  'cornerInlayCol',
  'cornerInk',
  'cornerAccent',
  'roughBorder',
  'titleFont',
  'arch',
  'titleSize',
  'titleTrack',
  'titleY',
  'extrude',
  'outline',
  'outerStroke',
  'shadowOffset',
  'plateShift',
  'titleHalftone',
  'titleJitter',
  'dieCutCorners',
  'inkBleed',
  'crestMode',
  'kanjiFont',
  'kanjiThick',
  'kamonType',
  'crestShape',
  'badgePrefix',
  'badgeFont',
  'showPlate',
  'tategakiSide',
  'tategakiText',
  'titleFill', 'letterInks', 'comicSound', 'comicSoundX', 'comicSoundY', 'comicSoundAngle', 'comicSoundScale', 'titleInk1', 'titleInk2', 'titleTrimInk',
  'centerFillMode',
  'centerFillCol',
  'centerFillOp',
  'centerFillPattern',
  'centerFillScale',
  'centerFillInvert',
  'centerFillFoilMode',
  'sashiko37',
  'borderFill',
  'borderFinishes',
];
const SYNC_CARD_EXTRA_KEYS = ['plateText', 'artScale', 'artX', 'artY', 'artRot', 'artFlipX', 'artShadow'];
const STYLE_SHARE_SCHEMA_KEYS = Array.from(
  new Set([
    'col1',
    'col2',
    'accent',
    'gold',
    'shadow',
    'backdrop',
    'holoStyle',
    'holoTexture',
    'foilLift38',
    ...STYLE_PRESET_KEYS,
  ].filter(key => key !== 'tategakiText' && key !== 'badgePrefix'))
);

function clearStyleUrlHash() {
  try {
    if (typeof window !== 'undefined' && window.location && /^#style=/.test(window.location.hash || '')) {
      window.history.replaceState(null, '', window.location.href.split('#')[0]);
    }
  } catch {}
}
let stylePresets = [];
try {
  const _rawPresets = localStorage.getItem('prism_seal_style_presets_v1');
  if (_rawPresets) {
    const _parsed = JSON.parse(_rawPresets);
    if (Array.isArray(_parsed)) stylePresets = _parsed;
  }
} catch (e) {
  console.warn('[js/state.js]', e);
}

function saveStylePresetsToLocal() {
  try {
    localStorage.setItem('prism_seal_style_presets_v1', JSON.stringify(stylePresets));
  } catch (e) {
    console.warn('[js/state.js]', e);
  }
}

function openStudioDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('No IndexedDB'));
    const req = indexedDB.open('HakuPressStudioDB_v1', 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains('state')) {
        req.result.createObjectStore('state');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const ACTIVE_PROJECT_LS_KEY = 'haku_press_active_project_id_v1';
let activeProjectId = null;
try {
  activeProjectId = localStorage.getItem(ACTIVE_PROJECT_LS_KEY) || null;
} catch (e) {
  console.warn('[js/state.js]', e);
}

function setActiveProjectId(id) {
  activeProjectId = id || null;
  if (id) writeStudioPref("opened90", [id, ...recentIds90().filter(value => value !== id)].slice(0, 12));
  try {
    if (activeProjectId) localStorage.setItem(ACTIVE_PROJECT_LS_KEY, activeProjectId);
    else localStorage.removeItem(ACTIVE_PROJECT_LS_KEY);
  } catch (e) {
    console.warn('[js/state.js]', e);
  }
}

async function idbGetKey(key) {
  const db = await openStudioDB();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('state', 'readonly');
      const req = tx.objectStore('state').get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

async function idbPutKey(key, val) {
  const db = await openStudioDB();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction('state', 'readwrite');
      tx.objectStore('state').put(val, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

async function idbDeleteKey(key) {
  const db = await openStudioDB();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction('state', 'readwrite');
      tx.objectStore('state').delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

async function listSavedProjects() {
  try {
    const idx = await idbGetKey('projects_index');
    return Array.isArray(idx) ? idx : [];
  } catch (err) {
    return [];
  }
}

async function updateProjectIndexEntry(id, nameOverride) {
  const list = await listSavedProjects();
  const now = Date.now();
  const existing = list.find((p) => p.id === id);
  const meta = {
    id,
    name: (nameOverride || (existing && existing.name) || card.brandLeft || 'Untitled Project').trim(),
    studioName: (card.brandLeft || 'Studio').trim(),
    plateCount: stickers.length,
    stickerNames: stickers.map(st => String(st.titleText || "")),
    updatedAt: now,
    openedAt: now,
  };
  const next = [meta, ...list.filter((p) => p.id !== id)];
  await idbPutKey('projects_index', next);
  return meta;
}

async function persistStudioState() {
  if (typeof window._setAutosaveBadge === 'function') window._setAutosaveBadge('saving');
  try {
    const payload = buildSerializedStudioPayload();
    const slot = activeProjectId;
    const db = await openStudioDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('state', 'readwrite');
      const store = tx.objectStore('state');
      store.put(payload, 'autosave');
      if (slot) store.put(payload, slot);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    saveStudioSnapshot(payload, slot).catch(() =>
      toast('Snapshot storage unavailable. Save JSON to keep a copy.')
    );
    if (activeProjectId === slot && slot) {
      await updateProjectIndexEntry(activeProjectId, null);
    }
    if (typeof window._setAutosaveBadge === 'function') window._setAutosaveBadge('saved');
  } catch (err) {
    console.warn('[js/state.js]', err);
    if (typeof window._setAutosaveBadge === 'function') window._setAutosaveBadge('error');
  }
}

async function saveCurrentAsNewProject(rawName) {
  const name = String(rawName || '').trim() || card.brandLeft || 'Untitled Toy Line';
  const id = `proj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const payload = buildSerializedStudioPayload();
  await idbPutKey(id, payload);
  await idbPutKey('autosave', payload);
  setActiveProjectId(id);
  return await updateProjectIndexEntry(id, name);
}

async function loadSavedProjectById(id) {
  if (!id) return false;
  // Save outgoing active slot before switching
  await persistStudioState();
  const saved = await idbGetKey(id);
  if (!saved) return false;
  if (!applyLoadedStudioState(saved, { replaceAssets: true })) return false;
  await idbPutKey('autosave', buildSerializedStudioPayload());
  setActiveProjectId(id);
  clearStyleUrlHash();
  window._resetLabNavOnProjectSwitch?.();
  historyPast.length = 0;
  historyFuture.length = 0;
  lastHistorySnapshot = captureStudioSnapshot();
  syncHistoryButtons();
  syncAllControls();
  await loadActiveFonts();
  if (ui.autoFit) applyFitZoom();
  else renderStage();
  return true;
}

async function renameSavedProject(id, newName) {
  const clean = String(newName || '').trim();
  if (!id || !clean) return false;
  const list = await listSavedProjects();
  const target = list.find((p) => p.id === id);
  if (!target) return false;
  target.name = clean;
  target.updatedAt = Date.now();
  await idbPutKey('projects_index', list);
  return true;
}

// Build a detached colourway so a failed write cannot recolour the source.
async function cloneColourwayProject(colourway, sourceId = null) {
  const cw = colourway.trim();
  if (!cw) return null;
  if (historyDebounceTimer !== null) commitHistoryNow();
  const current = !sourceId || sourceId === activeProjectId;
  const data = current ? buildSerializedStudioPayload() : await idbGetKey(sourceId);
  if (!data?.card || !prepareStudioProject(data, true)) return null;
  const base = data.card.brandLeft || data.stickers[0].titleText || 'Release';
  data.card.hcColorway = cw;
  for (const plate of data.stickers) {
    plate.colourway = cw;
    if (plate.cardOverride) plate.cardOverride.hcColorway = cw;
  }
  const id = 'proj_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  const now = Date.now();
  const db = await openStudioDB();
  let meta;
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction('state', 'readwrite');
      const store = tx.objectStore('state');
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error || new Error('Colourway save cancelled'));
      const request = store.get('projects_index');
      request.onsuccess = () => {
        const list = request.result || [];
        const source = sourceId && list.find(item => item.id === sourceId);
        meta = {
          id, name: (source?.name || base) + ' — ' + cw, studioName: data.card.brandLeft || 'Studio',
          plateCount: data.stickers.length, stickerNames: data.stickers.map(st => String(st.titleText || '')),
          updatedAt: now, openedAt: now,
        };
        store.add(data, id);
        store.put([meta, ...list], 'projects_index');
      };
    });
  } finally {
    db.close();
  }
  return await loadSavedProjectById(id) ? meta : null;
}

async function duplicateSavedProject(id) {
  const list = await listSavedProjects();
  const srcMeta = list.find((p) => p.id === id);
  const srcData = await idbGetKey(id);
  if (!srcMeta || !srcData) return null;
  const copyId = `proj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  await idbPutKey(copyId, srcData);
  const copyMeta = {
    ...srcMeta,
    id: copyId,
    name: `${srcMeta.name} (Copy)`,
    updatedAt: Date.now(),
  };
  await idbPutKey('projects_index', [copyMeta, ...list]);
  return copyMeta;
}

async function deleteSavedProject(id) {
  const list = await listSavedProjects();
  const next = list.filter((p) => p.id !== id);
  await snapshotSaveQueue;
  await updateVersions89(id, 'clear');
  const pinned=projectPins89();
  if(pinned.delete(id)) writeStudioPref('projectPins89',[...pinned]);
  await idbDeleteKey(SNAPSHOT_DB_KEY(id));
  await idbDeleteKey(id);
  await idbPutKey('projects_index', next);
  if (activeProjectId === id) setActiveProjectId(null);
}

let autosaveTimer = null;
function scheduleAutosave() {
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => {
    persistStudioState();
  }, 420);
  syncHistoryButtons();
}

async function loadPersistedStudioState() {
  try {
    if (activeProjectId) {
      const list = await listSavedProjects();
      if (list.some((p) => p.id === activeProjectId)) {
        const projData = await idbGetKey(activeProjectId);
        if (projData?.stickers?.length) return projData;
        const versions = await idbGetKey(SNAPSHOT_DB_KEY(activeProjectId));
        const good = versions?.find((v) => v.payload?.stickers?.length);
        if (good) return good.payload;
        setActiveProjectId(null);
      } else {
        setActiveProjectId(null);
      }
    }
    const last = await idbGetKey('autosave');
    if (last?.stickers?.length) return last;
    if (last) {
      const backup = await idbGetKey(SNAPSHOT_DB_KEY(null));
      return backup?.find((item) => item.payload?.stickers?.length)?.payload || null;
    }
    return null;
  } catch (err) {
    return null;
  }
}

async function clearPersistedStudioState() {
  clearTimeout(autosaveTimer);
  setActiveProjectId(null);
  try {
    await idbDeleteKey('autosave');
  } catch (err) {
    console.warn('[js/state.js]', err);
  }
}

function createDefaultHeadLibrary() {
  const ids = seedDefaultSampleAssets();
  return [
    {
      id: 'sample',
      label: '01 Sample Art',
      swatch: '#E01B24',
      rawAssetId: ids.wanyudoId,
      editedAssetId: null,
      cleanAssetId: ids.wanyudoId,
      bgMode: 'none',
      bgColor: '#ffffff',
      bgTol: 42,
    },
  ];
}

// New seals start on classic square foil. Keep the demo and legacy load fallback intact.
const NEW_SEAL_FOIL = 'prism';
function createWaveStickers(idObj, firstFoil = 'star38') {
  const id = idObj || INITIAL_IDENTITY;
  const ids = seedDefaultSampleAssets();
  return [
    makeSticker({
      name: `No. 01 ${id.toyName || 'KUBI'}`,
      badgeNum: '01',
      titleText: id.toyName,
      kanjiText: id.toyName === 'KUBI' ? '首' : id.toyName === 'WANYUDO' ? '輪' : '箔',
      colourway: 'Vermilion',
      plateText: id.studioName,
      borderStyle: 'web20',
      layoutMode: 'band',
      col1: '#ff9c25',
      col2: '#c51428',
      gold: '#dfb064',
      accent: '#111114',
      titleFont: 'Anton',
      titleFill: 'sunset',
      crestShape: 'hanko',
      roughBorder: true,
      titleHalftone: true,
      backdrop: 'holo',
      holoStyle: firstFoil,
      starburstCol: '#ff9c25',
      starburstOp: 23,
      artLibraryId: ids.wanyudoId ? 'sample' : null,
      artRawAssetId: ids.wanyudoId,
      artCleanAssetId: ids.wanyudoId,
      artScale: DEFAULT_HEAD_SCALE,
      artY: 85,
    }),
    makeSticker({
      name: 'No. 02 Ouni',
      badgeNum: '02',
      titleText: 'OUNI',
      kanjiText: '妖',
      colourway: 'Jade',
      plateText: id.studioName,
      borderStyle: 'kikko',
      col1: '#15A34A',
      col2: '#09632B',
      gold: '#DDB241',
      accent: '#0A6B30',
      artLibraryId: ids.ouniId ? 'sample' : null,
      artRawAssetId: ids.ouniId,
      artCleanAssetId: ids.ouniId,
      artScale: DEFAULT_HEAD_SCALE,
      artY: 85,
    }),
    makeSticker({
      name: 'No. 03 Tengu',
      badgeNum: '03',
      titleText: 'TENGU',
      kanjiText: '天',
      colourway: 'Azure',
      plateText: id.studioName,
      borderStyle: 'asanoha',
      titleFill: 'chrome',
      col1: '#0099CC',
      col2: '#15B3B8',
      gold: '#C99824',
      accent: '#0B3B5E',
      artLibraryId: ids.tenguId ? 'sample' : null,
      artRawAssetId: ids.tenguId,
      artCleanAssetId: ids.tenguId,
      artScale: DEFAULT_HEAD_SCALE,
      artY: 85,
    }),
    makeSticker({
      name: 'No. 04 Oni • Plum',
      artLibraryId: ids.ouniId ? 'sample' : null,
      artRawAssetId: ids.ouniId,
      artCleanAssetId: ids.ouniId,
      artFlipX: true,
      artScale: DEFAULT_HEAD_SCALE,
      artY: 85,
      badgeNum: '04',
      titleText: 'ONIBI',
      kanjiText: '鬼',
      colourway: 'Plum',
      plateText: id.studioName,
      borderStyle: 'hanabishi',
      col1: '#E31888',
      col2: '#6D1168',
      gold: '#C99B2E',
      accent: '#531166',
      cornerInlay: true,
      cornerInlayCol: '#531166',
    }),
    makeSticker({
      name: 'No. 05 Kaiju • Red',
      artLibraryId: ids.tenguId ? 'sample' : null,
      artRawAssetId: ids.tenguId,
      artCleanAssetId: ids.tenguId,
      artFlipX: true,
      artScale: DEFAULT_HEAD_SCALE,
      artY: 85,
      badgeNum: '05',
      titleText: 'KAIJIN',
      kanjiText: '怪',
      colourway: 'Scarlet',
      plateText: id.studioName,
      borderStyle: 'sayagata',
      titleFill: 'sunset',
      col1: '#FF2A55',
      col2: '#8B0B2A',
      gold: '#E5B83B',
      accent: '#6B0D22',
      cornerInlay: true,
      cornerInlayCol: '#4a0818',
    }),
  ];
}

function createDefaultStickers(idObj) {
  return createWaveStickers(idObj, NEW_SEAL_FOIL).slice(0, 1);
}

function createDefaultCard(idObj) {
  const id = idObj || INITIAL_IDENTITY;
  return {
    palettePreset: 'makie',
    baseBg: '#111114',
    gold: '#d6a842',
    accent: '#b82025',
    patInk: '#d6a842',
    textCol: '#f5f2ea',

    pattern: 'web20',
    patOp: 16,
    patScale: 1.0,
    patMarginOnly: false,

    groundStyle: 'bokashi-vignette',
    groundHalftone: false,
    washiGrain: false,
    woodblockOffset: false,
    frameStyle: 'plateB',
    frameWidth: 1.0,
    pocketFrameStyle: 'match',
    overlay: 'clouds6',
    ovOp: 45,
    showGuides: true,

    headerMode: 'brand',
    brandLeft: id.studioName,
    brandRight: id.toyName,
    collabXCol: '#e01b24',
    headEmblem: 'kiku',
    headFont: 'Anton',
    headSize: 1.0,
    logoLeftAssetId: null,
    logoRightAssetId: null,
    logoLeftScale: 1.0,
    logoRightScale: 1.0,

    fitPocket24: false,
    previewSleeve: true,
    showThroughClear: false,
    eggEmblem: 'crane-sun',
    eggCustomAssetId: null,
    eggCaption: id.eggCaption,
    eggOp: 26,

    mirrorHeader: true,
    backEmblem: 'kiri',
    backTitle: id.studioName,

    credits: [
      { label: 'TOY:', value: id.studioName },
      { label: 'CHARACTER:', value: id.toyName, linkedTitle20: true },
      { label: 'SERIES:', value: 'PRISM SEAL 01' },
    ],
    credSize: 2.2,
    credTrack: 0.25,

    showQr: true,
    qrUrl: id.qrUrl || 'https://instagram.com/',
    qrCaption: id.qrCaption,
    qrSize: 27,
    qrPad: 2.5,
    qrEcc: 'M',
    qrStyle: 'classic',
    qrCenterIcon: 'kaiju',
    qrRounded: false,
    qrWhiteBox: true,

    backLore: '',
    showEditionBox: false,
    editionTotal: '',
    showRakkan: false,
    rakkanText: '箔',
    rakkanCustomAssetId: null,
    showKenStamp: false,
    showBarcode: false,
    barcodeFormat: 'CODE128',
    barcodeVal: '',
    barcodePrice: '',
    footerText: '',
    hcSize: '100x80',
    hcFrontLayout: 'left-art',
    hcBackLayout: 'caution',
    hcHoleType: 'none',
    hcColorway: '1ST COLOR',
    hcMaterial: '',
    hcCopyright: '',
    hcAgeNote: '',
    hcCautionBody: '',
    hcShowBackQr: false,
    hcShape: 'rect',
    hcTitleWarp: 'none',
    hcFont42: '',
    hcTitleStyle42: 'auto',
    hcFrameStyle42: 'auto',
    hcGroundFx42: 'none',
    hcTategakiBand42: 'none',
    hcArtBadge42: 'none',
    hcArtKeyline42: false,
    hcArtX42: 0,
    hcArtY42: 0,
    hcBackStyle42: 'ledger',
    hcBackEdition42: false,
    hcBackHanko42: false,
    hcSpotMode42: 'none',
    hcGangPaper42: 'a4',
    hcTemplate42: '',
    hcFlashBadge42: 'none',
    hcFlashText42: 'NEW!',
    hcPriceTag42: '',
    hcPriceStyle42: 'circle',
    hcTitleScale42: 100,
    hcCollabMaker42: '',
    hcCollabLogo42: null,
    hcStoryEn42: '',
    hcStoryJa42: '',
    hcStockFinish42: 'none',
    hcRisoMode: false,
    hcAgedCard: false,
    hcStampMode: 'none',
    hcStampTop: 'LIMITED EDITION',
    hcStampBottom: 'SOFT VINYL TOY',
    hcStampCenter: '限定',
    cornerRadius: 2.5,
    groundTexAssetId: null,
    groundTexOp: 28,
    backInfoMode: 'lore',
    statHeight: '45m',
    statWeight: '22,000t',
    statOrigin: 'TOKYO BAY',
    statPower: 85,
    statDefense: 70,
    statSpeed: 60,
    qrFgCol: '#0c0d10',
    qrBgCol: '#ffffff',
    hcCustomW: 120,
    hcCustomH: 90,
    hcCustomArtAssetId: null,
    hcBackTheme: 'match',
    hcBagFinish: 'clear',
    hcStapleCount: 2,
    ofudaSize: '30x110',
    ofudaLayout: 'fuin',
    ofudaStock: 'washi',
    ofudaBorder: 'double',
    ofudaStampStyle: 'shuin-center',
    ofudaWeathered: true,
    ofudaText: '',
    ofudaRightText: '',
    ofudaLeftText: '',
    ofudaBrandShort: '',
    ofudaStamp: '',
    ofudaFoldPos: 0,
    boxPreset99: 'cube100',
    boxW99: 100,
    boxD99: 100,
    boxH99: 100,
    boxStock99: 'washi',
    boxWindow99: false,
    boxOfudaGuide99: true,
    boxPattern99: true,
    bagPhoto25: null,
    bagPhotoBack25: null,
    bag25: null,
  };
}

function getSavedDefaultBrandProfile() {
  if (typeof readStudioPref !== 'function') return null;
  const list = readStudioPref('brandProfiles', []);
  return Array.isArray(list) && list.length ? list[0] : null;
}

function getFreshProjectIdentity(profOpt) {
  const base = typeof NEUTRAL_IDENTITY !== 'undefined' ? NEUTRAL_IDENTITY : INITIAL_IDENTITY;
  const prof = profOpt !== undefined ? profOpt : getSavedDefaultBrandProfile();
  if (!prof) return { ...base };
  const studio = (prof.brandLeft || '').trim() || base.studioName;
  return {
    ...base,
    studioName: studio,
    eggCaption: studio,
    qrUrl: (prof.qrUrl || '').trim() || base.qrUrl,
    qrCaption: '',
    hcMaterial: prof.hcMaterial || base.hcMaterial,
  };
}

function applyLastSealMetadata(target) {
  const brand = readStudioPref('lastSealBrand', null);
  const series = readStudioPref('lastSealSeries', null);
  if (typeof brand === 'string') {
    const maker = target.credits?.[0];
    if (maker && !maker.linkedTitle20 && maker.value === target.brandLeft) maker.value = brand;
    if (target.backTitle === target.brandLeft) target.backTitle = brand;
    target.brandLeft = brand;
  }
  if (typeof series === 'string') {
    const row = target.credits.find(r => /series/i.test(r.label));
    if (row) row.value = series;
    else target.credits.push({label:'SERIES:',value:series});
  }
}

function applySavedBrandProfileToCard(targetCard, prof) {
  if (!targetCard || !prof) return;
  if (prof.brandLeft) targetCard.brandLeft = prof.brandLeft;
  if (prof.backTitle || prof.brandLeft) targetCard.backTitle = prof.backTitle || prof.brandLeft;
  if (prof.headerMode) targetCard.headerMode = prof.headerMode;
  targetCard.qrUrl = prof.qrUrl || targetCard.qrUrl;
  targetCard.showQr = !!prof.showQr;
  if (prof.qrStyle) targetCard.qrStyle = prof.qrStyle;
  if (prof.qrCenterIcon) targetCard.qrCenterIcon = prof.qrCenterIcon;
  if (prof.hcMaterial) targetCard.hcMaterial = prof.hcMaterial;
  targetCard.showRakkan = !!prof.showRakkan;
  if (prof.rakkanText) targetCard.rakkanText = prof.rakkanText;
  if (prof.logoDataUrl) targetCard.logoLeftAssetId = registerArtAsset(prof.logoDataUrl);
  if (prof.rakkanDataUrl) targetCard.rakkanCustomAssetId = registerArtAsset(prof.rakkanDataUrl);
  if (Array.isArray(targetCard.credits) && targetCard.credits[0] && !targetCard.credits[0].linkedTitle20) {
    targetCard.credits[0].value = targetCard.brandLeft;
  }
}

// nuke the current session and start fresh (uses neutral placeholder or saved Brand Profile, never the built-in demo brand)
async function resetStudioProject() {
  const prof = getSavedDefaultBrandProfile();
  const freshId = getFreshProjectIdentity(prof);
  artAssets = {};
  headLibrary = createDefaultHeadLibrary();
  stickers = createDefaultStickers(freshId);
  stickers.forEach((st) => {
    st.artLibraryId = null;
    st.artRawAssetId = null;
    st.artCleanAssetId = null;
    st.artEditedAssetId = null;
  });
  sharedCard = createDefaultCard(freshId);
  applySavedBrandProfileToCard(sharedCard, prof);
  applyLastSealMetadata(sharedCard);
  card = sharedCard;
  ui.activeIdx = 0;
  ui.exportArt = ui.exportTransparent = true;
  ui.stickerMm = 48;
  ui.stickerBleed = false;
  ui.gangStickerWhitePage = true;
  ui.gangStickerBackPage = false;
  ui.packBleed = false;
  ui.chokeMm = 0.2;
  ui.whiteMaskLayers = { art: 100, title: 100, crestBadge: 100, border: 100 };
  setActiveProjectId(null);
  clearStyleUrlHash();
  window._resetLabNavOnProjectSwitch?.();
  historyPast.length = 0;
  historyFuture.length = 0;
  lastHistorySnapshot = captureStudioSnapshot();
  await clearPersistedStudioState();
  syncHistoryButtons();
  syncAllControls();
  loadActiveFonts().then(() => (ui.autoFit ? applyFitZoom() : renderStage()));
  toast(prof ? `Started fresh project using brand profile: ${prof.name}` : `Started fresh project: ${freshId.studioName}`);
}

async function startProjectFromTemplate(templateId) {
  const prof = getSavedDefaultBrandProfile();
  const freshId = getFreshProjectIdentity(prof);
  artAssets = {};
  headLibrary = createDefaultHeadLibrary();
  if (templateId === 'wave') {
    stickers = createWaveStickers({ ...freshId, toyName: INITIAL_IDENTITY.toyName });
    applyDemoMonsterNames({ ...freshId, toyName: INITIAL_IDENTITY.toyName });
  } else {
    stickers = createDefaultStickers(freshId);
  }
  sharedCard = createDefaultCard(freshId);
  applySavedBrandProfileToCard(sharedCard, prof);
  applyLastSealMetadata(sharedCard);
  card = sharedCard;
  ui.activeIdx = 0;
  ui.exportArt = ui.exportTransparent = true;
  ui.stickerMm = 48;
  ui.stickerBleed = false;
  ui.gangStickerWhitePage = true;
  ui.gangStickerBackPage = false;
  ui.packBleed = false;
  ui.chokeMm = 0.2;
  ui.whiteMaskLayers = { art: 100, title: 100, crestBadge: 100, border: 100 };

  let targetMode = window.innerWidth < 1024 ? 'sticker' : 'kit';
  let label = '5-Seal Wave';
  if (templateId === 'single') {
    stickers = stickers.slice(0, 1);
    label = 'Single Seal + Card';
  } else if (templateId === 'header') {
    stickers = stickers.slice(0, 1);
    targetMode = 'header-card';
    label = 'Bag Header + Ofuda';
  }

  setActiveProjectId(null);
  clearStyleUrlHash();
  window._resetLabNavOnProjectSwitch?.();
  historyPast.length = 0;
  historyFuture.length = 0;
  lastHistorySnapshot = captureStudioSnapshot();
  await clearPersistedStudioState();
  syncHistoryButtons();
  syncAllControls();
  const modeBtn = document.querySelector(`.mode-btn[data-mode="${targetMode}"]`);
  if (modeBtn) modeBtn.click();
  loadActiveFonts().then(() => (ui.autoFit ? applyFitZoom() : renderStage()));
  toast(`Started template: ${label}`);
}

function resetActiveSticker() {
  const cur = stickers[ui.activeIdx];
  const fresh = makeSticker({
    holoStyle: NEW_SEAL_FOIL,
    name: cur.name,
    badgePrefix: cur.badgePrefix,
    badgeNum: cur.badgeNum,
    titleText: cur.titleText,
    plateText: cur.plateText,
    photo27: cur.photo27,
    cardOverride: cur.cardOverride,
    artLibraryId: cur.artLibraryId,
    artRawAssetId: cur.artRawAssetId,
    artEditedAssetId: cur.artEditedAssetId,
    artCleanAssetId: cur.artCleanAssetId,
    artBgMode: cur.artBgMode,
    artBgColor: cur.artBgColor,
    artBgTol: cur.artBgTol,
    artDefringe: cur.artDefringe,
  });
  stickers[ui.activeIdx] = fresh;
  syncActiveCardBinding();
  fitDefaultHead(fresh);
  commitHistoryNow();
  syncAllControls();
  loadActiveFonts().then(renderStage);
  toast(`Reset style on Plate ${cur.badgeNum || ui.activeIdx + 1}`);
}

function resetBackingCard() {
  const keepId = {
    studioName: card.brandLeft || INITIAL_IDENTITY.studioName,
    toyName: card.brandRight || INITIAL_IDENTITY.toyName,
    eggCaption: card.eggCaption || INITIAL_IDENTITY.eggCaption,
    qrUrl: card.qrUrl || INITIAL_IDENTITY.qrUrl,
    qrCaption: card.qrCaption || INITIAL_IDENTITY.qrCaption,
    footerText: card.footerText || '',
  };
  const fresh = createDefaultCard(keepId);
  const activeSt = stickers[ui.activeIdx];
  if (activeSt && activeSt.cardOverride) {
    activeSt.cardOverride = fresh;
    card = fresh;
  } else {
    sharedCard = fresh;
    card = sharedCard;
  }
  commitHistoryNow();
  syncAllControls();
  loadActiveFonts().then(renderStage);
  toast(activeSt && activeSt.cardOverride ? 'Reset custom backing card on this plate' : 'Reset shared Backing Card to defaults');
}

function makeSticker(o) {
  const src = o || {};
  const st = {
    name: 'No. 01 Shōwa Horror',
    borderStyle: 'web20',
    cornerStyle: 'match',
    cornerOverrides: null, // Optional TL, TR, BL, BR overrides; null inherits the linked style.
    borderFill: 'solid',
    borderFinishes: null,
    dieCutShape: 'square',
    layoutMode: 'band',
    borderW: 1.0,
    cornerScale: 1.0,
    patternDens: 1.0,
    keyline: 3.0,
    cornerInlay: false,
    cornerInlayCol: '#531166',
    roughBorder: true,

    titleText: INITIAL_IDENTITY.toyName,
    subTitleText: '',
    titleFont: 'Anton',
    arch: 18,
    titleSize: 136,
    titleTrack: 6,
    titleY: 188,
    extrude: 18,
    outline: 16,
    outerStroke: 7,
    shadowOffset: 0,
    plateShift: 0,
    colourway: '',
    titleHalftone: true,
    titleJitter: false,
    dieCutCorners: false,
    inkBleed: false,

    crestMode: 'kanji',
    kanjiText: '怪',
    kanjiFont: 'Yuji Boku',
    kanjiThick: 3.5,
    kamonType: 'kiku',
    crestCustomAssetId: null,
    crestShape: 'hanko',

    badgePrefix: 'No.',
    badgeNum: '01',
    badgeFont: 'Montserrat',
    showPlate: false,
    plateText: INITIAL_IDENTITY.studioName,
    comicSound: '', comicSoundX: null, comicSoundY: null, comicSoundAngle: 0, comicSoundScale: 100,
    tategakiSide: 'none',
    tategakiText: '怪獣標本',
    uraInfoMode: '',
    guideSeed: Math.floor(Math.random()*1000000),
    uraLore: '',
    uraLoreDraft: '',
    uraRumor: '', uraRumours: '', uraFieldNote: '', uraCaption: '',
    uraHeight: '',
    uraWeight: '',
    uraOrigin: '',
    uraPower: null,
    uraDefense: null,
    uraSpeed: null,

    titleFill: 'sunset',
    titleInk1: null, titleInk2: null, titleTrimInk: null,
    col1: '#ff9c25',
    col2: '#c51428',
    gold: '#dfb064',
    accent: '#111114',
    shadow: '#0a0a0c',
    backdrop: 'holo',
    holoStyle: 'star38',
    holoTexture: 'diamond',
    foilLift38: null,
    centerFillMode: 'none',
    centerFillCol: '#111114',
    centerFillOp: 85,
    centerFillPattern: 'rays',
    centerFillScale: 100,
    centerFillInvert: false,
    centerFillFoilMode: 'block',
    sashiko37: null,
    starburstMode: 'none',
    starburstCol: '#ff9c25',
    starburstOp: 23,

    artLibraryId: null,
    artRawAssetId: null,
    artEditedAssetId: null,
    artCleanAssetId: null,
    artBgMode: 'none',
    artBgColor: '#ffffff',
    artBgTol: 42,
    artDefringe: true,
    artRemoveIslands: true,
    artAutoTrim: true,
    artVibrance: 100,
    artContrast: 100,
    artHue: 0,
    artTemp: 0,
    artVinylFilter: 'none',
    artCustomInks: null,
    artOutlineW: 0,
    artOutlineCol: '#ffffff',
    artOutlineSmooth: true,
    artShadow: 0,
    artScale: DEFAULT_HEAD_SCALE,
    artX: 0,
    artY: 85,
    protectTitle: false,
    artRot: 0,
    artLocked: false,
    crestOffX: 0,
    crestOffY: 0,
    badgeOffX: 0,
    badgeOffY: 0,
    artFlipX: false,
    ...src,
    sashiko37: src.sashiko37 && typeof normalizeSashikoConfig37 === 'function' ? normalizeSashikoConfig37(src.sashiko37) : null,
    cardOverride: src.cardOverride ? normalizeCardState(src.cardOverride) : null,
  };

  // Older seals used the frame inks. Copy them once so subsequent edits are independent.
  st.cornerInk ??= st.gold;
  st.cornerAccent ??= st.accent;

  st.objects21 = structuredClone(objects21(st)).filter(
    (o) => o && ['image', 'label', 'motif'].includes(o.kind) && ['base', 'middle', 'top'].includes(o.zone)
  );
  // Migrate legacy inline base64 properties into deduplicated artAssets store
  if (!st.artRawAssetId && st.artRawDataUrl) st.artRawAssetId = registerArtAsset(st.artRawDataUrl);
  if (!st.artEditedAssetId && st.artEditedDataUrl)
    st.artEditedAssetId = registerArtAsset(st.artEditedDataUrl);
  if (!st.artCleanAssetId && st.artDataUrl) st.artCleanAssetId = registerArtAsset(st.artDataUrl);
  if (!st.crestCustomAssetId && st.crestCustomDataUrl)
    st.crestCustomAssetId = registerArtAsset(st.crestCustomDataUrl);
  // Migrate legacy black-only BG removal properties
  if (!src.artBgMode && typeof src.artRemoveBlackBg === 'boolean') {
    st.artBgMode = src.artRemoveBlackBg ? 'black' : 'none';
  }
  if (typeof src.artBgTol !== 'number' && typeof src.artBlackTol === 'number') {
    st.artBgTol = src.artBlackTol;
  }
  delete st.artRemoveBlackBg;
  delete st.artBlackTol;
  delete st.artRawDataUrl;
  delete st.artEditedDataUrl;
  delete st.artDataUrl;
  delete st.crestCustomDataUrl;
  st.cornerOverrides = Array.isArray(st.cornerOverrides) ? Array.from({length:4}, (_,i) => typeof st.cornerOverrides[i] === 'string' && st.cornerOverrides[i] ? st.cornerOverrides[i] : null) : null;
  return st;
}

let stickers = createDefaultStickers(INITIAL_IDENTITY);
function applyDemoMonsterNames(idObj) {
  const lead = (idObj && idObj.toyName) || INITIAL_IDENTITY.toyName || 'KUBI';
  const leadKanji = lead === 'KUBI' ? '首' : lead === 'WANYUDO' ? '輪' : '箔';
  const names = [lead, 'OUNI', 'TENGU', 'ONIBI', 'KAIJIN'];
  const kanjis = [leadKanji, '妖', '天', '鬼', '怪'];
  const cws = ['Vermilion', 'Jade', 'Azure', 'Plum', 'Scarlet'];
  stickers.forEach((st, i) => {
    if (i < names.length) {
      st.titleText = names[i];
      st.kanjiText = kanjis[i];
      st.colourway = cws[i];
    }
  });
}
applyDemoMonsterNames();
let card = createDefaultCard(INITIAL_IDENTITY);
let sharedCard = card;

function syncActiveCardBinding() {
  const st = typeof stickers !== 'undefined' ? stickers[ui._activeIdx] : null;
  card = st && st.cardOverride ? st.cardOverride : sharedCard;
  if (st && card) {
    if (st.cardOverride && st.colourway && !card.hcColorway) {
      card.hcColorway = st.colourway;
    } else if (!st.colourway && card.hcColorway) {
      st.colourway = card.hcColorway;
    }
  }
}

function activeBrandPlates() {
  return isActiveCardIndependent() ? [stickers[ui.activeIdx]] : stickers.filter(st => !st.cardOverride);
}

function isActiveCardIndependent() {
  const st = stickers[ui.activeIdx];
  return !!(st && st.cardOverride);
}

function setActiveCardIndependent(enabled) {
  if (enabled === isActiveCardIndependent()) return;
  if (historyDebounceTimer !== null) commitHistoryNow();
  const st = stickers[ui.activeIdx];
  if (!st) return;
  if (enabled) {
    if (!st.cardOverride) st.cardOverride = cloneCardState(sharedCard);
    card = st.cardOverride;
  } else {
    st.cardOverride = null;
    card = sharedCard;
  }
  commitHistoryNow();
  syncAllControls();
  loadActiveFonts().then(renderStage);
  toast(enabled ? `Plate ${st.badgeNum || ui.activeIdx + 1} now has its own backing card` : 'Plate rejoined the shared series backing card');
}

function copyActiveCardToShared() {
  if (historyDebounceTimer !== null) commitHistoryNow();
  const st = stickers[ui.activeIdx];
  if (!st || !st.cardOverride) return;
  sharedCard = cloneCardState(st.cardOverride);
  st.cardOverride = null;
  card = sharedCard;
  commitHistoryNow();
  syncAllControls();
  loadActiveFonts().then(renderStage);
  toast('Copied custom card style to the shared series card');
}

const ui = {
  mode: window.innerWidth < 1024 ? 'sticker' : 'kit',
  sidebarPanel: 'sticker',
  stickerGrid: false,
  stickerCompare: false,
  compareIdx: 1,
  _activeIdx: 0,
  get activeIdx() {
    return this._activeIdx;
  },
  set activeIdx(v) {
    const n = Number(v);
    this._activeIdx = Number.isFinite(n) && n >= 0 ? n : 0;
    syncActiveCardBinding();
  },
  zoom: 100,
  autoFit: true,
  stickerGuides: false,
  ...normalizeExportPrefs({}),
  previewWhiteMask: false,
  autoShimmer: false,
  holo3dTilt: true,
  matteProof: false,
  cmykProof: false,
  proofSplit: false,
  proofSplitPct: 50,
  cardRoundedCorners: false,
  showRulers: window.innerWidth >= 1024,
  headerFolded: false,
  headerView: 'flat',
  headerFlipped3d: false,
  sidebarCollapsed: false,
  darkMode: false,
  theme: 'washi',
};

// 4a. main studio 30-step undo / redo history stack (lightweight id snapshots)
const historyPast = [];
const historyFuture = [];
let lastHistorySnapshot = null;
let historyDebounceTimer = null;

function captureStudioSnapshot() {
  // Workspace and editing preferences stay put when a design edit is undone.
  const { deskSurface, autoAvoidOverlap, ...printSettings } = normalizeExportPrefs(ui);
  return {
    // Keep references to immutable strings, including across project swaps.
    artAssets: getReferencedArtAssets(),
    printSettings,
    activeIdx: ui.activeIdx,
    headLibrary: headLibrary.map((h) => ({ ...h })),
    stickers: structuredClone(stickers),
    card: cloneCardState(sharedCard || card),
  };
}

function syncHistoryButtons() {
  window._refreshProdSpecSummary?.();
  const uBtn = document.getElementById('btnMainUndo');
  const rBtn = document.getElementById('btnMainRedo');
  if (uBtn) uBtn.disabled = historyPast.length === 0 && historyDebounceTimer === null;
  if (rBtn) rBtn.disabled = historyFuture.length === 0 || historyDebounceTimer !== null;
}

function commitHistoryNow({ autosave = true } = {}) {
  window.refreshInspector129?.();
  clearTimeout(historyDebounceTimer);
  historyDebounceTimer = null;
  if (lastHistorySnapshot) {
    historyPast.push(lastHistorySnapshot);
    if (historyPast.length > 30) historyPast.shift();
    historyFuture.length = 0;
  }
  lastHistorySnapshot = captureStudioSnapshot();
  pruneUnusedArtAssets();
  syncHistoryButtons();
  if (autosave) scheduleAutosave();
}

function scheduleHistoryCommit() {
  scheduleAutosave();
  clearTimeout(historyDebounceTimer);
  historyDebounceTimer = setTimeout(() => {
    commitHistoryNow();
  }, 420);
  syncHistoryButtons();
}

function restoreSnapshot(snap) {
  if (!snap) return;
  if (snap.printSettings) Object.assign(ui, normalizeExportPrefs(snap.printSettings, ui));
  if (snap.artAssets) artAssets = { ...snap.artAssets };
  if (Array.isArray(snap.headLibrary)) {
    headLibrary = snap.headLibrary.map((h) => ({ ...h }));
  }
  stickers = structuredClone(snap.stickers);
  sharedCard = cloneCardState(snap.card);
  ui.activeIdx = Math.max(0, Math.min(stickers.length - 1, snap.activeIdx || 0));
  syncActiveCardBinding();
  lastHistorySnapshot = captureStudioSnapshot();
  syncHistoryButtons();
  syncAllControls();
  loadActiveFonts().then(renderStage);
  scheduleAutosave();
}

function performUndo() {
  if (historyDebounceTimer !== null) commitHistoryNow();
  if (!historyPast.length) return;
  historyFuture.push(captureStudioSnapshot());
  const prev = historyPast.pop();
  restoreSnapshot(prev);
  if (typeof window._refreshOpenLabPanel === 'function') window._refreshOpenLabPanel();
  toast('Undid change');
}

function performRedo() {
  if (historyDebounceTimer !== null) return;
  if (!historyFuture.length) return;
  historyPast.push(captureStudioSnapshot());
  const next = historyFuture.pop();
  restoreSnapshot(next);
  if (typeof window._refreshOpenLabPanel === 'function') window._refreshOpenLabPanel();
  toast('Redid change');
}

const userEditedFields = new Set();

function applySofubiIdentity(idObj, silent, respectUserEdits) {
  const canEdit = (key) => !respectUserEdits || !userEditedFields.has(key);
  if (!respectUserEdits) userEditedFields.clear();

  stickers.forEach((st) => {
    if (canEdit('titleText')) {
      st.titleText = idObj.toyName;
      delete st.reading29;
      delete st.jpName29;
      delete st.roman29;
      delete st.letterMode29;
    }
    if (canEdit('plateText')) st.plateText = idObj.studioName;
    if (idObj.titleFont && canEdit('titleFont')) st.titleFont = idObj.titleFont;
    if (idObj.kanjiFont && canEdit('kanjiFont')) st.kanjiFont = idObj.kanjiFont;
  });

  if (canEdit('brandLeft')) card.brandLeft = idObj.studioName;
  if (canEdit('brandRight')) card.brandRight = idObj.toyName;
  if (canEdit('backTitle')) card.backTitle = idObj.studioName;
  if (idObj.titleFont && canEdit('headFont')) card.headFont = idObj.titleFont;
  if (canEdit('eggCaption')) card.eggCaption = idObj.eggCaption;
  if (canEdit('footerText')) card.footerText = '';
  if (idObj.hcColorway && canEdit('hcColorway')) card.hcColorway = idObj.hcColorway;
  if (idObj.hcAgeNote && canEdit('hcAgeNote')) card.hcAgeNote = idObj.hcAgeNote;
  if (idObj.hcCautionBody && canEdit('hcCautionBody')) card.hcCautionBody = idObj.hcCautionBody;
  if (idObj.hcStampTop && canEdit('hcStampTop')) card.hcStampTop = idObj.hcStampTop;
  if (idObj.hcStampBottom && canEdit('hcStampBottom')) card.hcStampBottom = idObj.hcStampBottom;
  if (idObj.hcStampCenter && canEdit('hcStampCenter')) card.hcStampCenter = idObj.hcStampCenter;

  if (canEdit('credits') && Array.isArray(card.credits)) {
    const lbls = idObj.creditsLabels || { toy: 'TOY:', char: 'CHARACTER:', series: 'SERIES:' };
    card.credits = card.credits.map((row, idx) => {
      if (idx === 0)
        return { label: lbls.toy, value: canEdit('brandLeft') ? idObj.studioName : card.brandLeft };
      if (idx === 1)
        return {
          label: lbls.char,
          linkedTitle20: row.linkedTitle20,
          value: canEdit('titleText')
            ? idObj.toyName
            : stickers[ui.activeIdx]
              ? stickers[ui.activeIdx].titleText
              : idObj.toyName,
        };
      if (idx === 2) return { label: lbls.series, value: idObj.seriesVal || row.value };
      return row;
    });
  }

  if (!silent) {
    commitHistoryNow();
    syncAllControls();
    loadActiveFonts().then(renderStage);
    toast(`Rolled: ${idObj.studioName} — "${idObj.toyName}"`);
  }
}

try {
  const _savedTheme = localStorage.getItem('haku_press_theme_v1') || 'washi';
  ui.theme = _savedTheme === 'night' ? 'sumi' : ['washi', 'sumi', 'shiro', 'aizome'].includes(_savedTheme) ? _savedTheme : 'washi';
  ui.darkMode = ui.theme === 'sumi' || ui.theme === 'aizome';
} catch (e) {
  console.warn('[js/state.js]', e);
}
