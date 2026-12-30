'use strict';
// traditional japanese motifs, colourways, and design lab helpers
// if godzilla can have 30+ suit variations, your sofubi line can have a few chase colours
const MOTIF_PATHS = {
  uroko: ['M0 100 50 0 100 100Z M25 50H75L50 100Z'],
  ichimatsu: ['M0 0H50V50H0Z M50 50H100V100H50Z', true],
  yagasuri: ['M0 0 50 30 100 0V35L50 65 0 35Z M50 0V100'],
  kagome: ['M50 2 96 76H4Z M4 24H96L50 98Z'],
  ajiro: [
    'M0 10H50M0 26H50M0 42H50M10 50V100M26 50V100M42 50V100M60 0V50M76 0V50M92 0V50M50 60H100M50 76H100M50 92H100',
  ],
  karakusa: [
    'M0 50Q30 50 35 25C40 0 4 5 15 25Q22 33 24 20M100 50Q70 50 65 75C60 100 96 95 85 75Q78 67 76 80M0 50H100M40 50Q40 10 80 14Q77 39 40 50Z',
  ],
  koiji: ['M0 0H100V100H0ZM0 50H100M25 0V50M75 50V100'],
  kumo: ['M5 70H78C103 70 96 40 75 48C86 19 41 7 37 36C7 24 0 49 27 50H58M25 83H91'],
  eye20: ['M3 50Q50 -12 97 50Q50 112 3 50ZM31 50A19 19 0 1 0 69 50A19 19 0 1 0 31 50M50 39V61'],
  teeth20: ['M5 6H45L22 80ZM55 6H95L78 80ZM28 94H72L50 36Z'],
  bone20: ['M19 43C-9 40 13 2 25 27C45 12 48 42 37 42L72 65C96 46 105 84 82 81C80 106 52 91 58 74Z'],
  web20: [
    'M0 0 100 100M0 100 100 0M50 0V100M0 50H100M50 10Q50 50 90 50Q50 50 50 90Q50 50 10 50Q50 50 50 10ZM0 0Q50 20 100 0Q80 50 100 100Q50 80 0 100Q20 50 0 0',
  ],
  ooze20: ['M0 10H100V41Q85 30 83 61C81 105 57 104 58 62C59 16 45 18 42 53Q31 101 19 55Q16 32 0 40Z'],
  fire20: [
    'M50 96C0 90 11 39 26 31Q26 62 41 54Q32 31 61 4Q52 27 76 42C113 84 63 95 50 96ZM43 91Q25 76 53 60Q50 65 62 76Q71 88 54 94',
  ],
  tentacle20: [
    'M4 97C35 -38 116 -3 90 49C80 73 54 62 57 40Q68 55 74 38C80 14 35 24 44 97ZM19 77L34 81M24 60L37 65',
  ],
  bolt20: ['M43 2H86L56 39H81L14 98L36 57H10Z', true],
  skull20: [
    'M27 69C-10 58 3 6 50 6C97 6 110 58 73 69V92H27ZM41 78V92M59 78V92M19 37 40 45 33 58 19 53ZM81 37 60 45 67 58 81 53ZM50 58 46 66H54Z',
  ],
  bat20: [
    'M50 40Q28 8 3 16Q19 32 8 61Q31 52 34 76Q45 68 50 91Q55 68 66 76Q69 52 92 61Q81 32 97 16Q72 8 50 40Z',
    true,
  ],
};
function renderMotifSvg(k, col) {
  const [d, solid] = MOTIF_PATHS[k];
  return `<path d="${d}" stroke="${col}" stroke-width="5" stroke-linejoin="round" fill="${solid ? col : 'none'}"/>`;
}
const CUSTOM_CUT_SHAPES = {
  bloom: 'Chrysanthemum',
  burst: 'Manga burst',
  scallop: 'Scalloped seal',
  hex: 'Hexagon',
  coffin: 'Coffin',
  arch: 'Arch',
  fan: 'Fan',
  torii: 'Shrine gate',
  torn: 'Torn paper',
};
function getCustomCutPoints(k, pad = 0) {
  let a = {
    hex: [
      [200, 0],
      [800, 0],
      [1000, 500],
      [800, 1000],
      [200, 1000],
      [0, 500],
    ],
    coffin: [
      [215, 0],
      [785, 0],
      [1000, 265],
      [787, 1000],
      [213, 1000],
      [0, 265],
    ],
    torii: [
      [0, 0],
      [500, 55],
      [1000, 0],
      [960, 145],
      [900, 145],
      [900, 245],
      [980, 245],
      [980, 330],
      [910, 330],
      [950, 1000],
      [50, 1000],
      [90, 330],
      [20, 330],
      [20, 245],
      [100, 245],
      [100, 145],
      [40, 145],
    ],
    fan: [
      [0, 240],
      [130, 100],
      [300, 28],
      [500, 0],
      [700, 28],
      [870, 100],
      [1000, 240],
      [705, 935],
      [500, 1000],
      [295, 935],
    ],
  }[k];
  if (k === 'arch')
    a = [
      [0, 1000],
      ...Array.from({ length: 81 }, (_, i) => [
        500 - 500 * Math.cos((i * Math.PI) / 80),
        410 - 410 * Math.sin((i * Math.PI) / 80),
      ]),
      [1000, 1000],
    ];
  if (k === 'torn')
    a = Array.from({ length: 100 }, (_, i) => {
      const d = (i % 25) * 40,
        j = 12 + 11 * Math.sin(441 * i);
      return [
        [d, j],
        [1000 - j, d],
        [1000 - d, 1000 - j],
        [j, 1000 - d],
      ][Math.floor(i / 25)];
    });
  if (!a)
    a = Array.from({ length: 320 }, (_, i) => {
      const t = (i * Math.PI) / 160,
        r =
          k === 'burst'
            ? i % 10 === 0
              ? 500
              : 418 + Math.abs(5 - (i % 10)) * 16
            : k === 'bloom'
              ? 455 + 42 * Math.cos(16 * t)
              : 470 + 28 * Math.cos(12 * t);
      return [500 + r * Math.cos(t), 500 + r * Math.sin(t)];
    });
  return a.map((pair) => pair.map((n) => +(pad + n * (1 - pad / 500)).toFixed(2)));
}
function isCustomCut(k) {
  return Object.hasOwn(CUSTOM_CUT_SHAPES, k);
}
function getCustomCutClipPath(k) {
  return (
    'clip-path:polygon(' +
    getCustomCutPoints(k)
      .map(([x, y]) => x / 10 + '% ' + y / 10 + '%')
      .join(',') +
    ');'
  );
}
const getActiveStickerArt = (s, size = 900) =>
  svgStringToCanvas(
    renderStickerSVG(s, 'proof20-' + ++pressSequence + '-', {
      includeBackdrop: true,
      widthAttr: size,
      heightAttr: size,
    }),
    size,
    size
  );
function svgToDataUrl(xml) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
}
function parseSvgString(body, box = '0 0 1000 1000') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="1000" height="1000">${body}</svg>`;
}
function serializeSvgNode(xml, name) {
  downloadBlob(new Blob([xml], { type: 'image/svg+xml' }), name + '.svg');
}
function loadImageElement(src) {
  const im = new Image();
  im.src = src;
  return im.decode().then(() => im);
}
function createCanvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
function downloadCanvasPng(c, name) {
  if (typeof canvasToPngBlobSafe === 'function') {
    canvasToPngBlobSafe(c).then(
      (blob) => downloadBlob(blob, name + '.png'),
      (err) => toast('PNG export failed: ' + ((err && err.message) || 'unknown'))
    );
    return;
  }
  c.toBlob((blob) => {
    if (blob) downloadBlob(blob, name + '.png');
  });
}
function makeLabButton(name, fn) {
  const b = document.createElement('button');
  if (name === '‹' || name === '›') {
    const arrow = document.createElement('span');
    arrow.className = name === '‹' ? 'yabane prev' : 'yabane';
    arrow.setAttribute('aria-hidden','true');
    b.append(arrow);
  } else b.textContent = name;
  b.onclick = fn;
  return b;
}
function showLabError(e) {
  const a = labEl('message20');
  if (a) a.textContent = e.message || String(e);
  else toast(String(e));
}
const LAB_HEADING_SEALS69 = [
  [/letter|和文|文字/i, '字'],
  [/foil|holograph|箔/i, '箔'],
  [/vintage|レトロ|印刷|print|icc|proof|校正/i, '刷'],
  [/vinyl|colour|color|色/i, '色'],
  [/cut|型抜/i, '型'],
  [/vector|ベクター/i, '線'],
  [/bag|袋/i, '袋'],
  [/light|透過|光/i, '光'],
  [/release|発行|制作/i, '発'],
  [/photo|mockup|撮影|見本/i, '撮'],
  [/character|builder|キャラ|妖怪/i, '妖'],
];
function resolveLabSeal69(title, explicitSeal) {
  if (explicitSeal) return String(explicitSeal).slice(0, 2);
  const raw = String(title || '');
  for (const [re, ch] of LAB_HEADING_SEALS69) {
    if (re.test(raw)) return ch;
  }
  return '印';
}
function makeLabBlock(area, title, html, seal) {
  const ch = resolveLabSeal69(title, seal);
  area.innerHTML = `<div class="labArt"><div id="labPreviewBox" class="labThumb"></div><div class="lab-tools-col"><h3 class="pressHeading64" data-seal="${escXml(ch)}">${title}</h3>${html}<p role="status" id="message20"></p></div></div>`;
  return labEl('labPreviewBox');
}
// Keep the working preview and its actions together as controls scroll.
function mountBench67(pic, seal, actions) {
  const root = pic.closest('.labArt');
  root.classList.add('bench67');
  const title = root.querySelector('.lab-tools-col > h3');
  title.classList.add('pressHeading64');
  title.dataset.seal = seal;
  const preview = document.createElement('div');
  preview.className = 'proof67';
  pic.before(preview);
  preview.append(pic, root.querySelector(actions));
  return root;
}

function makeLabSelect(id, options) {
  return (
    '<select id="' +
    id +
    '">' +
    options.map((k) => '<option value="' + escXml(k) + '">' + escXml(k) + '</option>').join('') +
    '</select>'
  );
}
function makeLabRange(id, min, max, value) {
  return `<input id="${id}" type="range" min="${min}" max="${max}" value="${value}">`;
}
// Only Creator badges need outlining. Keep the static SVG allowlist and export preferences intact.
async function creatorVector50(model) {
  const xml = buildMonsterSvg(model);
  const paths = xml.includes('<text') ? await convertSvgTextToOutlines(xml, {creatorCallout:true}) : xml;
  return pressVector(svgToDataUrl(paths));
}

function applyBuilderHeadToSticker(s, assetId, builder) {
  s.artRawAssetId = s.artCleanAssetId = assetId;
  s.artEditedAssetId = s.artLibraryId = null;
  s.pressDepth = 'behind';
  s.pressMask = [];
  s.builder20 = builder;
  pressResetVector(s);
  fitDefaultHead(s);
}

function applyCustomArt(s, xml, builder = null) {
  const data = pressVector(svgToDataUrl(xml)).data;
  applyBuilderHeadToSticker(s, registerArtAsset(data), builder);
  labSave('Vector head applied');
}
const MONSTER_PARTS = {
  Head: ['Oni Mask', 'Daruma Round', 'Tengu Mask', 'Kitsune Fox', 'Kappa Dome', 'Hannya Demon', 'Karasu Crow', 'Mecha Kaiju', 'Noppera Ghost', 'Kokeshi Doll'],
  Body: ['Head Only', 'Happi Festival Coat', 'Samurai Armor', 'Monk Kesā Robe', 'Oni Tiger Vest', 'Yōkai Cloud Tail', 'Mecha Chassis', 'Shrine Miko Robe', 'Festival Yukata'],
  Horns: ['Hannya Horns', 'Tokin Cap', 'Kabuto Crest', 'Kappa Dish', 'Single Oni Horn', 'None', 'Mecha Antenna', 'Fox Mask Side', 'Kasa Straw Hat'],
  Eyes: ['Kabuki Glare', 'Daruma Staring', 'Kitsune Slit', 'Hitotsume (One-Eye)', 'Three-Eye Yōkai', 'Fierce Crescent', 'Mecha Visor', 'Spiral Hypno', 'X-Scarred Eyes'],
  Nose: ['Oni Snout', 'Tengu Long Nose', 'Karasu Beak', 'Kitsune Snout', 'None', 'Skull Nasal', 'Mecha Vent'],
  Mouth: ['Hannya Fangs', 'Daruma Scowl', 'Kabuki Grin', 'Kitsune Smirk', 'Fierce Roar', 'Mecha Grill', 'Stitched Grin', 'Tusked Underbite'],
  Skin: ['Kumadori Lines', 'Forehead Ofuda', 'Gold Scales', 'Yōkai Markings', 'Plain', 'Cracked Porcelain', 'Circuit Lines', 'Lightning Scars'],
  Hair: ['Kaen Flame Mane', 'Daruma Brows & Beard', 'Kabuki Lion Mane', 'Chōnmage Topknot', 'Bare', 'Spiky Kaiju Crest', 'Twin Buns', 'Hime Cut'],
  Accessories: ['None', 'Round Glasses', 'Eyepatch', 'Bandage Cross', 'Kitsune Cheek Bells', 'Ninja Mask', 'Gold Monocle'],
  PropLeft: ['None', 'Kanabō Iron Club', 'Uchiwa Fan', 'Chōchin Lantern', 'Ofuda Staff', 'Sake Gourd', 'Shuriken Star', 'Naginata Glaive', 'Sofubi Spray Can'],
  PropRight: ['None', 'Katana Blade', 'Paper Talisman', 'Gold Koban Coin', 'Daruma Bell', 'Fireball Wisp', 'Kusarigama Chain', 'Kokeshi Mini', 'Bikkuri Seal'],
  Extras: ['Raijin Drum Halo', 'Juzu Prayer Beads', 'Kitsune Ears', 'Hitodama Wisps', 'Pointed Oni Ears', 'None', 'Bat Wings', 'Mecha Thrusters', 'Kitsune Nine-Tails'],
  Aura: ['None', 'Shimenawa Rope', 'Happi Collar', 'Sakura Petals', 'Lightning Bolts', 'Sunburst Rays', 'Torii Gate', 'Kamon Crest Halo', 'Seigaiha Wave'],
  Callout: ['None', '参上! (Arrived)', '妖怪 (Yōkai)', 'ゴゴゴ (Rumble)', 'ドーン! (Boom)', '限定 (Limited)', '封印 (Sealed)', '秘 (Secret)', '極 (Ultimate)'],
};

const MONSTER_PART_GROUPS95 = [
  { id: 'chr', label: 'Character|キャラ|角色|角色|캐릭터|ตัวละคร', cats: ['Head', 'Body', 'Eyes', 'Nose', 'Mouth', 'Skin'] },
  { id: 'gear', label: 'Gear & FX|装備・演出|裝備與特效|装备与特效|장비·효과|อุปกรณ์และเอฟเฟกต์', cats: ['Horns', 'Hair', 'Accessories', 'PropLeft', 'PropRight', 'Extras', 'Aura', 'Callout'] },
];

const MONSTER_NONE_INDEX95 = {
  Body: 0,
  Horns: 5,
  Nose: 4,
  Skin: 4,
  Hair: 4,
  Accessories: 0,
  PropLeft: 0,
  PropRight: 0,
  Extras: 5,
  Aura: 0,
  Callout: 0,
};

const CUSTOM_CHARS_STORAGE_KEY56 = 'haku_custom_characters_v1';
function loadCustomCharacters56() {
  try {
    const raw = localStorage.getItem(CUSTOM_CHARS_STORAGE_KEY56);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((x) => x && x.name && x.model) : [];
  } catch {
    return [];
  }
}
function saveCustomCharacters56(list) {
  try {
    localStorage.setItem(CUSTOM_CHARS_STORAGE_KEY56, JSON.stringify((list || []).slice(0, 32)));
  } catch {}
}

// === v41.86 — Character Library (uploaded & generated characters, profiles, favourites, folders, backup) ===
const CHAR_LIBRARY_DB_KEY86 = 'character_library_v86';
const CHAR_CLASSIFICATIONS86 = [
  ['Yōkai', '妖怪'],
  ['Kaiju', '怪獣'],
  ['Mecha', 'メカ'],
  ['Shrine Spirit', '神霊'],
  ['Hero', 'ヒーロー'],
  ['Original', 'オリジナル'],
];

let _charLibCache86 = null;
let _charLibHydrated86 = false;

function normalizeCharEntry86(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const kind = raw.kind === 'uploaded' || (raw.dataUrl && !raw.model) ? 'uploaded' : 'generated';
  if (kind === 'generated' && (!raw.model || typeof raw.model !== 'object')) return null;
  if (kind === 'uploaded' && (typeof raw.dataUrl !== 'string' || !raw.dataUrl.startsWith('data:'))) return null;
  const name = String(raw.name || '').trim().slice(0, 40) || 'Untitled Character';
  const tags = Array.isArray(raw.tags)
    ? raw.tags.map((x) => String(x || '').trim().slice(0, 20)).filter(Boolean).slice(0, 12)
    : typeof raw.tags === 'string'
      ? raw.tags.split(',').map((x) => x.trim().slice(0, 20)).filter(Boolean).slice(0, 12)
      : [];
  const now = Date.now();
  return {
    id: String(raw.id || `chr86_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`),
    kind,
    name,
    jpName: String(raw.jpName || '').trim().slice(0, 24),
    classification: String(raw.classification || 'Yōkai').trim().slice(0, 28) || 'Yōkai',
    monsterProfile43: guideLibrary48(raw.monsterProfile43),
    guideBack48: guideSealFields48(raw.guideBack48 || {}),
    bio: String(raw.bio || '').trim().slice(0, 240),
    tags,
    folder: String(raw.folder || '').trim().slice(0, 24),
    favourite: Boolean(raw.favourite),
    model: kind === 'generated' ? structuredClone(raw.model) : null,
    dataUrl: kind === 'uploaded' ? raw.dataUrl : '',
    createdAt: Number(raw.createdAt || raw.savedAt) || now,
    updatedAt: Number(raw.updatedAt || raw.savedAt) || now,
  };
}

function getCharLibFolders86() {
  const raw = typeof readStudioPref === 'function' ? readStudioPref('charLibFolders86', []) : [];
  return Array.isArray(raw) ? raw.map((x) => String(x || '').trim().slice(0, 24)).filter(Boolean) : [];
}

function addCharLibFolder86(folderName) {
  const clean = String(folderName || '').trim().slice(0, 24);
  if (!clean) return '';
  const list = getCharLibFolders86();
  if (!list.includes(clean)) {
    list.push(clean);
    list.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    if (typeof writeStudioPref === 'function') writeStudioPref('charLibFolders86', list);
  }
  return clean;
}

function mergeLegacyCustomChars86(baseList) {
  const list = Array.isArray(baseList) ? baseList.map(normalizeCharEntry86).filter(Boolean) : [];
  const legacy = loadCustomCharacters56();
  for (const leg of legacy) {
    const exists = list.some(
      (item) => item.kind === 'generated' && item.name.toLowerCase() === String(leg.name || '').trim().toLowerCase()
    );
    if (!exists) {
      const entry = normalizeCharEntry86({
        id: 'chr86_leg_' + String(leg.savedAt || Date.now()) + '_' + Math.random().toString(36).slice(2, 5),
        kind: 'generated',
        name: leg.name,
        model: leg.model,
        createdAt: leg.savedAt,
        updatedAt: leg.savedAt,
      });
      if (entry) list.push(entry);
    }
  }
  return list;
}

function getCharacterLibrarySync86() {
  if (!_charLibCache86) _charLibCache86 = mergeLegacyCustomChars86([]);
  else _charLibCache86 = mergeLegacyCustomChars86(_charLibCache86);
  return _charLibCache86;
}

async function loadCharacterLibrary86(force = false) {
  if (_charLibHydrated86 && !force && _charLibCache86) {
    return getCharacterLibrarySync86();
  }
  let stored = [];
  try {
    if (typeof idbGetKey === 'function') {
      const raw = await idbGetKey(CHAR_LIBRARY_DB_KEY86);
      if (Array.isArray(raw)) stored = raw;
    }
  } catch {}
  _charLibCache86 = mergeLegacyCustomChars86(stored);
  _charLibHydrated86 = true;
  return _charLibCache86;
}

async function persistCharacterLibrary86(list) {
  const clean = (Array.isArray(list) ? list : []).map(normalizeCharEntry86).filter(Boolean).slice(0, 120);
  _charLibCache86 = clean;
  _charLibHydrated86 = true;
  // Mirror generated characters to legacy Builder storage for full backward compatibility
  const genMirror = clean
    .filter((x) => x.kind === 'generated' && x.model)
    .map((x) => ({ name: x.name, model: x.model, savedAt: x.updatedAt }));
  saveCustomCharacters56(genMirror);
  for (const item of clean) {
    if (item.folder) addCharLibFolder86(item.folder);
  }
  try {
    if (typeof idbPutKey === 'function') {
      await idbPutKey(CHAR_LIBRARY_DB_KEY86, clean);
    }
  } catch {}
  return clean;
}

async function upsertCharacterLibraryItem86(rawItem) {
  const list = await loadCharacterLibrary86();
  const existingIdx = rawItem && rawItem.id ? list.findIndex((x) => x.id === rawItem.id) : -1;
  const merged = normalizeCharEntry86({
    ...(existingIdx >= 0 ? list[existingIdx] : {}),
    ...rawItem,
    updatedAt: Date.now(),
  });
  if (!merged) return null;
  if (merged.folder) addCharLibFolder86(merged.folder);
  const next =
    existingIdx >= 0
      ? list.map((x, i) => (i === existingIdx ? merged : x))
      : [merged, ...list.filter((x) => !(x.kind === merged.kind && x.name.toLowerCase() === merged.name.toLowerCase()))];
  await persistCharacterLibrary86(next);
  return merged;
}

async function deleteCharacterLibraryItem86(id) {
  const list = await loadCharacterLibrary86();
  const next = list.filter((x) => x.id !== id);
  await persistCharacterLibrary86(next);
  return next;
}

function buildCharacterLibraryBackupJson86(listOpt) {
  const characters = Array.isArray(listOpt) ? listOpt : getCharacterLibrarySync86();
  return JSON.stringify(
    {
      format: 'haku-character-library-v1',
      version: '41.86',
      exportedAt: new Date().toISOString(),
      folders: getCharLibFolders86(),
      characters,
    },
    null,
    2
  );
}

async function importCharacterLibraryBackup86(jsonText) {
  const parsed = JSON.parse(String(jsonText || '{}'));
  const incoming = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed.characters)
      ? parsed.characters
      : [];
  if (!incoming.length) throw new Error('No characters found in backup file.');
  if (Array.isArray(parsed.folders)) {
    for (const f of parsed.folders) addCharLibFolder86(f);
  }
  const current = await loadCharacterLibrary86();
  const byId = new Map(current.map((c) => [c.id, c]));
  let added = 0;
  let updated = 0;
  for (const raw of incoming) {
    const entry = normalizeCharEntry86(raw);
    if (!entry) continue;
    if (entry.folder) addCharLibFolder86(entry.folder);
    if (byId.has(entry.id)) updated++;
    else added++;
    byId.set(entry.id, entry);
  }
  const merged = [...byId.values()].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  await persistCharacterLibrary86(merged);
  return { added, updated, total: merged.length };
}

// === v41.87 — Monster Encyclopaedia (妖怪図鑑) ===
const MONSTER_ENCYCLOPAEDIA_DATA87 = {
  Oni: {
    classification: 'Yōkai',
    originEn: 'Mount Ōe',
    originJa: '大江山',
    rank: '極',
    bioEn: 'A thunder-voiced mountain ogre crowned with lacquered horns, guarding iron gates and festival drums.',
    bioJa: '漆黒の角を戴き、雷鳴の如き咆哮で山門と祭太鼓を守護する古の大鬼。',
    traitsEn: ['Iron Club', 'Thunder Roar'],
    traitsJa: ['金棒', '雷鳴咆哮'],
  },
  Tengu: {
    classification: 'Shrine Spirit',
    originEn: 'Kurama Peak',
    originJa: '鞍馬山',
    rank: '優',
    bioEn: 'A proud cedar-forest guardian whose crimson mask and feather fan summon sudden mountain gales.',
    bioJa: '朱色の面と羽団扇で深山の烈風を呼び起こす、誇り高き杉林の守護者。',
    traitsEn: ['Gale Fan', 'Cloud Stride'],
    traitsJa: ['羽団扇', '雲歩'],
  },
  Kitsune: {
    classification: 'Shrine Spirit',
    originEn: 'Inari Torii',
    originJa: '稲荷社',
    rank: '極',
    bioEn: 'A clever fox spirit of harvest lanterns and foxfire, shifting between festival mask and mist.',
    bioJa: '狐火と提灯の灯に紛れ、祭面と霧のあいだを自在に行き来する霊狐。',
    traitsEn: ['Foxfire', 'Illusion Veil'],
    traitsJa: ['狐火', '幻惑'],
  },
  Daruma: {
    classification: 'Hero',
    originEn: 'Takasaki Kiln',
    originJa: '高崎工房',
    rank: '良',
    bioEn: 'An unyielding papier-mâché talisman whose fierce stare grants perseverance through seven falls.',
    bioJa: '七転び八起きの気迫を宿し、鋭い眼差しで願掛けを叶える不屈の張子達磨。',
    traitsEn: ['Unbreakable', 'Lucky Gaze'],
    traitsJa: ['七転八起', '必勝祈願'],
  },
  Kappa: {
    classification: 'Yōkai',
    originEn: 'Sumida Shallows',
    originJa: '隅田川',
    rank: '良',
    bioEn: 'A mischievous river imp with a water-filled dish crown, fond of sumo bouts and crisp cucumbers.',
    bioJa: '頭の皿に水を湛え、相撲と胡瓜をこよなく愛する粋な川辺の妖怪。',
    traitsEn: ['River Sumo', 'Water Crown'],
    traitsJa: ['川相撲', '水の皿'],
  },
  Hannya: {
    classification: 'Yōkai',
    originEn: 'Noh Stage',
    originJa: '能舞台',
    rank: '秘',
    bioEn: 'A gilded theatrical demon mask forged from fierce devotion, glowing beneath stage lantern light.',
    bioJa: '烈しい執念と祈りから彫り出され、舞台の灯に金泥が輝く鬼女面。',
    traitsEn: ['Gilded Fangs', 'Stage Echo'],
    traitsJa: ['金泥牙', '舞台残響'],
  },
  'Ofuda Oni': {
    classification: 'Yōkai',
    originEn: 'Sealed Reliquary',
    originJa: '封印堂',
    rank: '秘',
    bioEn: 'An ancient turquoise spirit bound by a vermilion shrine talisman that hums with prism energy.',
    bioJa: '朱印の御札によって封じられながらも、箔の輝きと共に脈打つ青緑の古鬼。',
    traitsEn: ['Shrine Seal', 'Prism Ward'],
    traitsJa: ['封印札', 'プリズム結界'],
  },
  Bakeneko: {
    classification: 'Yōkai',
    originEn: 'Old Lantern Alley',
    originJa: '古提灯横丁',
    rank: '優',
    bioEn: 'A golden-furred alley cat that danced past midnight and awakened as a twin-tailed trickster.',
    bioJa: '真夜中の路地で踊り続け、二股の尾と妖力を得た金毛の化け猫。',
    traitsEn: ['Night Dance', 'Ember Claws'],
    traitsJa: ['夜踊り', '火爪'],
  },
  Shishimai: {
    classification: 'Hero',
    originEn: 'New Year Shrine',
    originJa: '初詣境内',
    rank: '優',
    bioEn: 'A celebratory crimson lion dancer that snaps away misfortune with a clack of lacquered jaws.',
    bioJa: '朱塗りの顎を打ち鳴らして厄を噛み砕き、福を招く祝祭の獅子舞。',
    traitsEn: ['Ward Bite', 'Festival Beat'],
    traitsJa: ['厄除け噛み', '祭囃子'],
  },
  'Mecha Kaiju': {
    classification: 'Mecha',
    originEn: 'Tokyo Bay Foundry',
    originJa: '東京湾工廠',
    rank: '極',
    bioEn: 'A retro-steel vinyl colossus powered by a glowing neon visor and twin dorsal prism coils.',
    bioJa: 'ネオンバイザーと背部のプリズム炉で起動する、昭和鋼鉄ソフビ怪獣。',
    traitsEn: ['Prism Reactor', 'Steel Jaw'],
    traitsJa: ['プリズム炉', '鋼鉄顎'],
  },
  'Karasu Tengu': {
    classification: 'Shrine Spirit',
    originEn: 'Cedar Ridge',
    originJa: '黒杉尾根',
    rank: '優',
    bioEn: 'A jet-black crow-beaked martial master who patrols misty peaks at dusk.',
    bioJa: '夕霧の尾根を駆ける漆黒の烏天狗。鋭い嘴と修験の技で山を守る。',
    traitsEn: ['Obsidian Wings', 'Peak Patrol'],
    traitsJa: ['黒翼', '修験剣'],
  },
  Gashadokuro: {
    classification: 'Kaiju',
    originEn: 'Midnight Moor',
    originJa: '夜更けの野原',
    rank: '秘',
    bioEn: 'A towering ivory skull apparition heralded by a distant ringing chime in the dark.',
    bioJa: '闇夜に響く鈴の音と共に現れる、白骨の巨大妖怪。圧倒的な存在感を放つ。',
    traitsEn: ['Bone Rattler', 'Midnight Bell'],
    traitsJa: ['巨大骸骨', '真夜中の鈴'],
  },
  'Kokeshi Spirit': {
    classification: 'Original',
    originEn: 'Tōhoku Lathe',
    originJa: '東北木地工房',
    rank: '良',
    bioEn: 'A hand-turned wooden doll spirit painted in vermilion lacquer, carrying quiet hearth blessings.',
    bioJa: '轆轤で挽かれ朱漆で彩られた木地の精霊。静かな温もりと幸運をもたらす。',
    traitsEn: ['Lacquer Grain', 'Hearth Charm'],
    traitsJa: ['朱漆木目', '家内安全'],
  },
};

function formatZukanDaiji87(num) {
  const d = ['壱', '弐', '参', '肆', '伍', '陸', '漆', '捌', '玖', '拾'];
  const n = Math.max(1, Number(num) || 1);
  if (n <= 10) return '第' + d[n - 1] + '番';
  if (n < 20) return '第拾' + d[n - 11] + '番';
  return '第' + String(n).padStart(2, '0') + '番';
}

function buildMonsterEncyclopaediaEntries87() {
  const presets = characterPresets84();
  const entries = [];
  presets.forEach(({ model, labels }, i) => {
    const enName = labels[0] || `Character ${i + 1}`;
    const jpName = labels[1] || enName;
    const meta = MONSTER_ENCYCLOPAEDIA_DATA87[enName] || {
      classification: 'Yōkai',
      originEn: 'Haku Press Archive',
      originJa: '箔プレス図録',
      rank: '良',
      bioEn: 'A classic Japanese sofubi & seal character from the Haku Press archive.',
      bioJa: '箔プレス図録に収められた伝統的な自作シール・ソフビキャラクター。',
      traitsEn: ['Classic Sculpt'],
      traitsJa: ['定番造形'],
    };
    entries.push({
      id: 'preset87_' + i,
      num: i + 1,
      numLabel: 'No.' + String(i + 1).padStart(2, '0'),
      daiji: formatZukanDaiji87(i + 1),
      source: 'builtin',
      kind: 'generated',
      presetIdx: i,
      name: pickLocaleLabel(labels),
      enName,
      jpName,
      classification: meta.classification,
      originEn: meta.originEn,
      originJa: meta.originJa,
      rank: meta.rank,
      bioEn: meta.bioEn,
      bioJa: meta.bioJa,
      traitsEn: meta.traitsEn,
      traitsJa: meta.traitsJa,
      tags: [...meta.traitsEn, ...meta.traitsJa, meta.classification],
      folder: '',
      favourite: false,
      model,
      dataUrl: '',
      savedItem: null,
    });
  });

  const saved = getCharacterLibrarySync86();
  saved.forEach((item, idx) => {
    const n = presets.length + idx + 1;
    const ecology=savedEcology60(item);
    entries.push({
      id: item.id,
      num: n,
      numLabel: 'No.' + String(n).padStart(2, '0'),
      daiji: formatZukanDaiji87(n),
      source: 'saved',
      kind: item.kind,
      presetIdx: null,
      name: item.name,
      enName: item.name,
      jpName: item.jpName || item.name,
      classification: item.classification || 'Original',
      ecology,
      originEn: ecology?.en.label || item.folder || 'Custom Library',
      originJa: ecology?.ja.label || item.folder || 'マイライブラリ',
      rank: item.favourite ? '秘' : '優',
      bioEn: item.bio || 'Custom character saved in your local Haku Press Character Library.',
      bioJa: item.bio || 'ローカルのキャラクターライブラリに保存されたオリジナルキャラクター。',
      traitsEn: item.tags && item.tags.length ? item.tags : [item.kind === 'uploaded' ? 'Uploaded Art' : 'Custom Sculpt'],
      traitsJa: item.tags && item.tags.length ? item.tags : [item.kind === 'uploaded' ? '読込原画' : 'カスタム造形'],
      tags: [...(item.tags || []), item.classification || '', item.folder || ''],
      folder: item.folder || '',
      favourite: Boolean(item.favourite),
      model: item.model,
      dataUrl: item.dataUrl,
      savedItem: item,
    });
  });
  return entries;
}

function ensurePartModel(obj) {
  Object.keys(MONSTER_PARTS).forEach((key) => {
    obj[key] ??= { n: 0, x: 0, y: 0, scale: 100, rot: 0, hue: 0, sat: 0 };
    obj[key].n = Math.max(0, Math.min(MONSTER_PARTS[key].length - 1, Number(obj[key].n) || 0));
    obj[key].x = Number(obj[key].x) || 0;
    obj[key].y = Number(obj[key].y) || 0;
    obj[key].scale = Number(obj[key].scale) || 100;
    obj[key].rot = Number(obj[key].rot) || 0;
    obj[key].hue = Number(obj[key].hue) || 0;
    obj[key].sat = Number(obj[key].sat) || 0;
    obj[key].flipX = !!obj[key].flipX;
  });
}
async function applyCharacterLibraryItemToSeal86(item, seal = stickers[ui.activeIdx], opts = {}) {
  if (!item || !seal) return false;
  if (seal.artLocked) {
    toast(pickEnJa('Unlock the artwork on the desk first.', '編集画面で原画のロックを解除してください。'));
    return false;
  }
  const profile48 = opts.applyProfile && guideLibrary48(item.monsterProfile43);
  const fields48 = profile48 ? guideSealFields48(item.guideBack48 || {}) : {};
  if (opts.applyProfile) {
    const conflict = (item.bio && seal.uraLore && seal.uraLore !== item.bio) ||
      Object.entries(fields48).some(([k,v]) => seal[k] != null && seal[k] !== '' && seal[k] !== v);
    if (conflict && !(await studioConfirm(pickEnJa('Replace the current seal’s conflicting notes or stats with the saved profile?', '現在の解説や能力値を保存した設定で置き換えますか？')))) return false;
  }
  if (typeof historyDebounceTimer !== 'undefined' && historyDebounceTimer !== null) commitHistoryNow();
  if (item.kind === 'generated' && item.model) {
    const model = structuredClone(item.model);
    ensurePartModel(model);
    const data = (await creatorVector50(model)).data;
    applyBuilderHeadToSticker(seal, registerArtAsset(data), model);
  } else if (item.kind === 'uploaded' && item.dataUrl) {
    const d = isPressSvg(item.dataUrl) ? pressVector(item.dataUrl).data : item.dataUrl;
    const rawId = registerArtAsset(d);
    seal.artRawAssetId = rawId;
    seal.artEditedAssetId = null;
    seal.artLibraryId = null;
    seal.builder20 = null;
    seal.pressDepth = 'behind';
    seal.pressMask = [];
    seal.artBgMode = 'none';
    seal.artAutoTrim = true;
    if (isPressSvg(d)) pressResetVector(seal);
    if (typeof processHeadArt === 'function') await processHeadArt(seal);
    else seal.artCleanAssetId = rawId;
    if (!seal.artLocked && typeof fitDefaultHead === 'function') fitDefaultHead(seal);
  } else {
    return false;
  }
  if (opts.applyProfile) {
    if (item.name) seal.titleText = item.name.slice(0, 20);
    if (item.jpName) {
      seal.jpName29 = item.jpName.slice(0, 16);
      seal.kanjiText = item.jpName.slice(0, 4);
    }
    if (profile48) {
      seal.monsterProfile43 = { ...profile48, visualSource:guideVisualSource55(seal), source:seal.artRawAssetId || seal.artCleanAssetId || '' };
      Object.assign(seal, fields48);
    }
    if (item.bio) seal.uraLore = item.bio.slice(0, 180);
  }
  if (typeof commitHistoryNow === 'function') commitHistoryNow();
  if (typeof syncAllControls === 'function') syncAllControls();
  if (typeof loadActiveFonts === 'function') await loadActiveFonts();
  if (typeof renderStage === 'function') renderStage();
  if (typeof persistStudioState === 'function') persistStudioState();
  return true;
}

function shadeHex20(hex, delta) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) return hex || '#221935';
  const n = parseInt(m[1], 16);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((n >> 16) & 255) + 255 * delta);
  const g = clamp(((n >> 8) & 255) + 255 * delta);
  const b = clamp((n & 255) + 255 * delta);
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}

// Pure-vector RGB <-> HSL shift for per-part Hue (-180..180) & Saturation (-100..100)
function shiftHexHsl95(hex, hueDeg = 0, satDelta = 0) {
  if (!hueDeg && !satDelta) return hex;
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  let r = ((n >> 16) & 255) / 255;
  let g = ((n >> 8) & 255) / 255;
  let b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  h = (h + (Number(hueDeg) || 0) + 720) % 360;
  s = Math.max(0, Math.min(1, s + (Number(satDelta) || 0) / 100));
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m0 = l - c / 2;
  let r1 = 0, g1 = 0, b1 = 0;
  if (h < 60) [r1, g1, b1] = [c, x, 0];
  else if (h < 120) [r1, g1, b1] = [x, c, 0];
  else if (h < 180) [r1, g1, b1] = [0, c, x];
  else if (h < 240) [r1, g1, b1] = [0, x, c];
  else if (h < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  const toHex = (v) => Math.max(0, Math.min(255, Math.round((v + m0) * 255))).toString(16).padStart(2, '0');
  return '#' + toHex(r1) + toHex(g1) + toHex(b1);
}

function buildMonsterSvg(d, opts = {}) {
  const cols = Array.isArray(d.colours) && d.colours.length >= 4 ? d.colours : ['#d93829', '#1e1624', '#fff1cc', '#f5b82e'];
  const [skin, ink, light, hot] = cols;
  const skinShade = shadeHex20(skin, -0.2);
  const skinHi = shadeHex20(skin, 0.22);
  const hotShade = shadeHex20(hot, -0.2);
  const pick = (k) => {
    const arr = MONSTER_PARTS[k] || [];
    const raw = Number(d[k]?.n) || 0;
    return Math.max(0, Math.min(arr.length - 1, raw));
  };
  const path = (v, c = skin, extra = '') => `<path d="${v}" fill="${c}"${extra}/>`;
  const strokePath = (v, sw = 10, c = ink) => `<path d="${v}" fill="none" stroke="${c}" stroke-width="${sw}"/>`;
  const oval = (x, y, r, h, c, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}"${extra}/>`;
  const pair = (g) => g + `<g transform="translate(1000 0) scale(-1 1)">${g}</g>`;

  // Traditional cel-shaded jisaku seal eyes
  const kabukiEye = (x, y, r) =>
    path(
      `M${x - r * 1.15} ${y - r * 0.35}Q${x - r * 0.1} ${y - r * 0.95} ${x + r * 0.98} ${y + r * 0.05}Q${x + r * 0.08} ${y + r * 0.92} ${x - r * 1.15} ${y - r * 0.35}Z`,
      light
    ) +
    oval(x + r * 0.04, y + r * 0.04, r * 0.48, r * 0.52, hot, ` stroke-width="10"`) +
    oval(x + r * 0.06, y + r * 0.04, r * 0.24, r * 0.3, ink, ` stroke="none"`) +
    oval(x - r * 0.16, y - r * 0.18, r * 0.16, r * 0.16, light, ` stroke="none"`) +
    oval(x + r * 0.22, y + r * 0.18, r * 0.08, r * 0.08, light, ` stroke="none"`) +
    path(
      `M${x - r * 1.38} ${y - r * 0.88}Q${x - r * 0.15} ${y - r * 1.25} ${x + r * 1.18} ${y - r * 0.06}L${x + r * 0.85} ${y - r * 0.02}Q${x - r * 0.18} ${y - r * 0.68} ${x - r * 1.38} ${y - r * 0.88}Z`,
      ink
    );

  const darumaEye = (x, y, r) =>
    oval(x, y, r, r * 0.96, light) +
    oval(x, y, r * 0.72, r * 0.68, hot, ` stroke-width="9"`) +
    oval(x, y, r * 0.42, r * 0.42, ink, ` stroke="none"`) +
    oval(x - r * 0.24, y - r * 0.26, r * 0.19, r * 0.19, light, ` stroke="none"`) +
    oval(x + r * 0.2, y + r * 0.22, r * 0.09, r * 0.09, light, ` stroke="none"`);

  const kitsuneEye = (x, y) =>
    path(`M${x - 122} ${y - 24}Q${x - 10} ${y - 62} ${x + 92} ${y + 22}Q${x - 8} ${y + 52} ${x - 122} ${y - 24}Z`, light) +
    path(`M${x - 134} ${y - 36}Q${x - 32} ${y - 74} ${x + 98} ${y + 18}L${x + 68} ${y + 8}Q${x - 28} ${y - 46} ${x - 134} ${y - 36}Z`, hot, ` stroke-width="8"`) +
    oval(x - 12, y - 4, 24, 34, hot, ` stroke-width="8"`) +
    oval(x - 12, y - 4, 9, 26, ink, ` stroke="none"`) +
    oval(x - 22, y - 14, 9, 9, light, ` stroke="none"`);

  const facePaths = [
    // 0: Oni Mask — broad-jawed Noh/sofubi oni silhouette
    'M500 142C300 132 184 226 164 434L126 570C122 700 206 764 268 796C328 914 422 924 500 916C578 924 672 914 732 796C794 764 878 700 874 570L836 434C816 226 700 132 500 142Z',
    // 1: Daruma Round — chunky roly-poly chibi sphere
    'M500 120C248 120 124 274 124 522C124 768 256 914 500 914C744 914 876 768 876 522C876 274 752 120 500 120Z',
    // 2: Tengu Mask — proud mountain spirit mask with chiseled cheekbones
    'M500 124C320 124 196 224 176 410L158 552L236 694C294 824 388 922 500 924C612 922 706 824 764 694L842 552L824 410C804 224 680 124 500 124Z',
    // 3: Kitsune Fox — graceful tapered Japanese fox mask
    'M500 166C326 166 198 280 160 472C146 574 220 676 312 764L500 922L688 764C780 676 854 574 840 472C802 280 674 166 500 166Z',
    // 4: Kappa Dome — wide river-imp dome with plump cheeks
    'M500 164C290 164 186 254 168 432C112 560 124 748 258 830C342 894 426 912 500 912C574 912 658 894 742 830C876 748 888 560 832 432C814 254 710 164 500 164Z',
    // 5: Hannya Demon — angular sculpted Noh demon mask
    'M500 132C334 132 222 216 192 386L152 518L226 606L218 726C282 848 390 928 500 928C610 928 718 848 782 726L774 606L848 518L808 386C778 216 666 132 500 132Z',
    // 6: Karasu Crow — sharp feathered tengu-crow skull
    'M500 128C326 128 206 232 178 408L142 544L228 666L318 812L500 916L682 812L772 666L858 544L822 408C794 232 674 128 500 128Z',
    // 7: Mecha Kaiju — armored octagonal super-robot kaiju helmet
    'M300 144H700L844 294V632L718 874L500 918L282 874L156 632V294Z',
    // 8: Noppera Ghost — smooth elongated Edo phantom silhouette
    'M500 126C314 126 202 252 198 468C194 696 296 908 500 926C704 908 806 696 802 468C798 252 686 126 500 126Z',
    // 9: Kokeshi Doll — classic lathe-turned wooden folk-doll head
    'M500 138C284 138 160 274 164 494C168 712 288 878 500 886C712 878 832 712 836 494C840 274 716 138 500 138Z',
  ];

  const headIdx = pick('Head');
  const headCelShadow =
    headIdx === 1
      ? path('M500 226C312 226 218 332 218 510C218 696 318 796 500 796C682 796 782 696 782 510C782 332 688 226 500 226Z', light, ` stroke-width="10"`) +
        path('M676 232C786 314 844 452 820 622C794 786 672 886 500 894C642 842 742 732 762 568C778 436 742 314 676 232Z', skinShade, ` stroke="none" opacity="0.72"`) +
        path('M224 268Q292 174 432 162Q322 204 262 288Z', skinHi, ` stroke="none" opacity="0.65"`)
      : path(
          'M720 218C814 328 842 486 802 652C762 796 648 886 498 902C628 846 720 744 748 594C774 452 762 324 720 218Z',
          skinShade,
          ` stroke="none" opacity="0.68"`
        ) +
        path('M246 276Q328 178 468 176Q352 216 284 304Z', skinHi, ` stroke="none" opacity="0.6"`) +
        oval(246, 548, 22, 14, light, ` stroke="none" opacity="0.45"`);

  // Tomoe drum helper for Raijin Halo
  const tomoeDrum = (cx, cy, rot) =>
    `<g transform="translate(${cx} ${cy}) rotate(${rot})">` +
    oval(0, 0, 74, 74, light, ` stroke-width="14"`) +
    oval(0, 0, 58, 58, 'none', ` stroke="${hot}" stroke-width="6"`) +
    `<g fill="${ink}" stroke="none">` +
    `<circle cx="0" cy="-22" r="13"/><path d="M0 -35A26 26 0 0 1 24 -8A16 16 0 0 0 4 -12Z"/>` +
    `<g transform="rotate(120)"><circle cx="0" cy="-22" r="13"/><path d="M0 -35A26 26 0 0 1 24 -8A16 16 0 0 0 4 -12Z"/></g>` +
    `<g transform="rotate(240)"><circle cx="0" cy="-22" r="13"/><path d="M0 -35A26 26 0 0 1 24 -8A16 16 0 0 0 4 -12Z"/></g>` +
    `</g></g>`;

  const groups = {
    Aura: [
      // 0: None
      '',
      // 1: Shimenawa Rope (braided shrine rope + white zigzag shide paper streamers framing bottom)
      `<g>` +
        path('M98 730Q500 946 902 730Q894 824 500 974Q106 824 98 730Z', hot) +
        strokePath('M192 806L236 862M322 868L364 926M482 900L518 958M678 868L636 926M808 806L764 862', 11, ink) +
        path('M246 820L214 878L252 894L224 962L276 942L292 882L264 864Z', light, ` stroke-width="10"`) +
        path('M500 896L470 950L504 964L486 994L532 978L536 936L514 924Z', light, ` stroke-width="10"`) +
        path('M754 820L786 878L748 894L776 962L724 942L708 882L736 864Z', light, ` stroke-width="10"`) +
        `</g>`,
      // 2: Happi Collar (bold festival kimono V-collar framing lower bust like classic Bikkuriman seals)
      `<g>` +
        path('M116 742L276 686L500 908L724 686L884 742L934 976H66Z', ink) +
        path('M244 700L500 936L756 700L810 730L500 980L190 730Z', hot, ` stroke-width="13"`) +
        path('M286 734L500 924L714 734', 'none', ` stroke="${light}" stroke-width="12"`) +
        `</g>`,
      // 3: Sakura Petals (asymmetrical swirling cherry blossom petals around mask)
      `<g>` +
        path('M118 196Q166 140 202 206Q152 246 118 196Z', light, ` stroke-width="10"`) +
        path('M820 156Q886 124 892 198Q832 222 820 156Z', hot, ` stroke-width="10"`) +
        path('M72 642Q138 610 154 682Q96 706 72 642Z', hot, ` stroke-width="10"`) +
        path('M856 672Q922 640 936 712Q874 736 856 672Z', light, ` stroke-width="10"`) +
        path('M188 864Q252 848 258 914Q202 924 188 864Z', light, ` stroke-width="10"`) +
        path('M766 856Q826 832 838 898Q782 912 766 856Z', hot, ` stroke-width="10"`) +
        `</g>`,
      // 4: Lightning Bolts (jagged golden raijin bolts behind silhouette)
      pair(
        path('M186 116L62 296L156 296L42 520L242 308L148 308L252 152Z', hot, ` stroke-width="12"`) +
          path('M170 154L92 276L164 276L94 422L204 316L142 316Z', light, ` stroke="none" opacity="0.6"`)
      ),
      // 5: Sunburst Rays (classic Shōwa radiating energy spokes behind bust)
      `<g>` +
        Array.from({ length: 12 }, (_, i) => {
          const a1 = ((i * 30 - 7) * Math.PI) / 180;
          const a2 = ((i * 30 + 7) * Math.PI) / 180;
          const x1 = (500 + Math.cos(a1) * 476).toFixed(1);
          const y1 = (500 + Math.sin(a1) * 476).toFixed(1);
          const x2 = (500 + Math.cos(a2) * 476).toFixed(1);
          const y2 = (500 + Math.sin(a2) * 476).toFixed(1);
          return path(`M500 500L${x1} ${y1}L${x2} ${y2}Z`, i % 2 ? hot : light, ` stroke-width="8"`);
        }).join('') +
        `</g>`,
      // 6: Torii Gate (vermilion shrine torii arch framing the yōkai)
      `<g>` +
        path('M74 176Q500 226 926 176L902 254Q500 294 98 254Z', hot, ` stroke-width="14"`) +
        `<rect x="136" y="302" width="728" height="44" rx="6" fill="${hot}" stroke="${ink}" stroke-width="13"/>` +
        `<rect x="206" y="254" width="64" height="670" rx="8" fill="${hot}" stroke="${ink}" stroke-width="14"/>` +
        `<rect x="730" y="254" width="64" height="670" rx="8" fill="${hot}" stroke="${ink}" stroke-width="14"/>` +
        `<rect x="466" y="256" width="68" height="72" rx="4" fill="${ink}" stroke="${ink}" stroke-width="10"/>` +
        `</g>`,
      // 7: Kamon Crest Halo (double brass ring with cardinal diamond studs)
      `<g>` +
        `<circle cx="500" cy="500" r="434" fill="none" stroke="${hot}" stroke-width="24"/>` +
        `<circle cx="500" cy="500" r="392" fill="none" stroke="${light}" stroke-width="10" stroke-dasharray="28 18"/>` +
        path('M500 32L534 74L500 116L466 74Z', light, ` stroke-width="10"`) +
        path('M500 884L534 926L500 968L466 926Z', light, ` stroke-width="10"`) +
        path('M32 500L74 466L116 500L74 534Z', light, ` stroke-width="10"`) +
        path('M884 500L926 466L968 500L926 534Z', light, ` stroke-width="10"`) +
        `</g>`,
      // 8: Seigaiha Wave (layered Edo ocean crest backdrop)
      `<g>` +
        oval(240, 820, 190, 150, hot, ` stroke-width="12"`) +
        oval(760, 820, 190, 150, hot, ` stroke-width="12"`) +
        oval(500, 840, 220, 168, light, ` stroke-width="12"`) +
        oval(500, 856, 156, 118, hot, ` stroke-width="10"`) +
        oval(500, 876, 92, 68, light, ` stroke-width="10"`) +
        `</g>`,
    ][pick('Aura')],

    Extras: [
      // 0: Raijin Drum Halo (5 taiko drums with mitsudomoe on golden thunder ring)
      `<circle cx="500" cy="480" r="408" fill="none" stroke="${hot}" stroke-width="20"/>` +
        `<circle cx="500" cy="480" r="408" fill="none" stroke="${ink}" stroke-width="6"/>` +
        tomoeDrum(500, 78, 0) +
        tomoeDrum(164, 240, -52) +
        tomoeDrum(836, 240, 52) +
        tomoeDrum(106, 558, -108) +
        tomoeDrum(894, 558, 108),
      // 1: Juzu Prayer Beads (chunky wooden/crimson Buddhist prayer beads framing lower jaw)
      Array.from({ length: 9 }, (_, i) => {
        const ang = (Math.PI * (0.14 + (i / 8) * 0.72));
        const bx = 500 + Math.cos(ang) * 388;
        const by = 528 + Math.sin(ang) * 392;
        const isMain = i === 4;
        const r = isMain ? 62 : 48;
        return (
          oval(bx, by, r, r, isMain ? hot : light, ` stroke-width="14"`) +
          oval(bx - r * 0.26, by - r * 0.26, r * 0.22, r * 0.18, '#ffffff', ` stroke="none" opacity="0.65"`)
        );
      }).join(''),
      // 2: Kitsune Ears (tall shrine-fox ears with crimson inner fur tufts)
      `<g>` +
        path('M240 310L116 44Q254 88 378 214Z', skin) +
        path('M224 274L154 102Q244 134 324 218Z', hot, ` stroke-width="10"`) +
        path('M760 310L894 56Q756 96 626 216Z', skin) +
        path('M776 274L854 110Q764 138 680 220Z', hot, ` stroke-width="10"`) +
        `</g>`,
      // 3: Hitodama Wisps (asymmetrical floating ghostly yōkai flames)
      `<g>` +
        path('M112 520C42 464 50 326 118 256C98 334 152 344 158 418C164 484 146 534 112 520Z', hot) +
        oval(114, 444, 24, 34, light, ` stroke="none"`) +
        path('M878 396C952 346 958 206 882 126C904 206 842 222 838 296C834 358 848 408 878 396Z', hot) +
        oval(878, 322, 26, 36, light, ` stroke="none"`) +
        oval(88, 594, 16, 16, light, ` stroke-width="10"`) +
        oval(914, 464, 14, 14, light, ` stroke-width="10"`) +
        `</g>`,
      // 4: Pointed Oni Ears with gold ear rings
      pair(
        path('M194 434L54 318L92 522Q144 592 206 588Z', skin) +
          path('M178 468L102 400L122 504Z', skinShade, ` stroke-width="8"`) +
          `<circle cx="112" cy="574" r="34" fill="none" stroke="${hot}" stroke-width="16"/>` +
          `<circle cx="112" cy="574" r="34" fill="none" stroke="${ink}" stroke-width="6"/>`
      ),
      // 5: None
      '',
      // 6: Bat Wings
      pair(
        path('M216 424L44 268L92 438L38 524L138 564L108 666L238 584Z', ink) +
          path('M204 452L86 334L124 462L88 518L178 546Z', hot, ` stroke="none" opacity="0.72"`)
      ),
      // 7: Mecha Thrusters
      pair(
        path('M186 364L74 316L58 534L168 568Z', hot, ` stroke-width="13"`) +
          `<rect x="86" y="366" width="56" height="28" rx="4" fill="${light}" stroke="${ink}" stroke-width="8"/>` +
          path('M82 544L46 668L116 616L148 672L144 562Z', light, ` stroke-width="10"`)
      ),
      // 8: Kitsune Nine-Tails Fan
      pair(
        path('M230 620C96 588 32 456 76 322C136 376 176 444 224 518Z', light, ` stroke-width="13"`) +
          path('M76 322C116 346 144 378 162 414C118 418 86 394 76 322Z', hot, ` stroke="none"`) +
          path('M244 712C114 736 44 648 62 528C128 560 182 608 238 664Z', light, ` stroke-width="13"`)
      ),
    ][pick('Extras')],

    Head: path(facePaths[headIdx], skin) + headCelShadow + path(facePaths[headIdx], 'none', ` stroke-width="18"`),

    Skin: [
      // 0: Kumadori Lines (Kabuki flame-swept cheek & temple stripes)
      pair(
        path('M192 478Q254 532 362 518Q284 574 184 534Z', hot, ` stroke-width="8"`) +
          path('M210 610Q288 648 370 618Q304 686 218 666Z', hot, ` stroke-width="8"`) +
          path('M248 258Q324 274 398 232Q338 308 242 296Z', hot, ` stroke-width="8"`)
      ),
      // 1: Forehead Ofuda (slightly tilted yellow paper talisman pasted on forehead)
      `<g transform="translate(500 256) rotate(-7)">` +
        `<rect x="-66" y="-114" width="132" height="224" rx="6" fill="${light}" stroke="${ink}" stroke-width="12"/>` +
        `<rect x="-50" y="-98" width="100" height="192" fill="none" stroke="${hot}" stroke-width="5"/>` +
        `<path d="M-28 -56H28M0 -76V-28M-22 -28H22M-24 2H24M-20 34H22M0 2V62M-28 62H28" fill="none" stroke="${hot}" stroke-width="10" stroke-linecap="round"/>` +
        `</g>`,
      // 2: Gold Scales (layered Edo uroko dragon scales on cheeks & temples)
      pair(
        Array.from({ length: 4 }, (_, i) =>
          path(
            `M${196 + i * 16} ${498 + i * 42}Q${232 + i * 16} ${558 + i * 42} ${268 + i * 16} ${498 + i * 42}Q${232 + i * 16} ${588 + i * 42} ${196 + i * 16} ${498 + i * 42}Z`,
            i % 2 ? hot : light,
            ` stroke-width="8"`
          )
        ).join('')
      ),
      // 3: Yōkai Markings (shrine-fox crimson cheek swirls + forehead sacred jewel)
      pair(
        path('M226 514Q276 544 338 518Q292 574 222 552Z', hot, ` stroke-width="7"`) +
          path('M264 598Q316 618 358 594Q322 642 266 626Z', hot, ` stroke-width="7"`)
      ) +
        path('M500 184L526 234L500 284L474 234Z', hot, ` stroke-width="9"`) +
        oval(500, 234, 8, 12, light, ` stroke="none"`),
      // 4: Plain
      '',
      // 5: Cracked Porcelain
      strokePath('M320 210L366 304L332 378M686 244L632 326L672 412L634 476M248 620L314 662L284 734', 9, ink),
      // 6: Circuit Lines
      pair(
        strokePath('M236 330H312L346 364M224 590H298L334 626', 8, light) +
          oval(346, 364, 12, 12, hot, ` stroke-width="7"`) +
          oval(334, 626, 12, 12, hot, ` stroke-width="7"`)
      ),
      // 7: Lightning Scars
      path('M356 206L306 320L358 334L296 474', 'none', ` stroke="${hot}" stroke-width="14"`) +
        path('M668 524L626 618L668 632L616 742', 'none', ` stroke="${hot}" stroke-width="12"`),
    ][pick('Skin')],

    Hair: [
      // 0: Kaen Flame Mane (billowing Fudō Myō-ō temple flames behind crown)
      path(
        'M186 356C136 226 208 112 314 148C294 64 388 18 468 92C498 16 588 12 602 98C690 36 786 98 742 190C834 176 870 282 814 358Q734 218 500 218Q266 218 186 356Z',
        hot
      ) +
        path(
          'M272 246Q312 146 410 174Q462 96 534 156Q618 102 664 188Q716 168 730 248Q604 198 500 202Q396 198 272 246Z',
          light,
          ` stroke-width="8"`
        ),
      // 1: Daruma Brows & Beard (iconic crane-wing eyebrows & tortoise-tail beard)
      pair(
        path('M232 324Q336 238 474 316L446 346Q336 296 244 364L276 312Z', ink) +
          path('M244 720Q346 842 486 816Q394 904 282 848Q240 806 244 720Z', ink) +
          strokePath('M286 784Q354 834 426 832', 7, light)
      ) +
        path('M420 824Q500 946 580 824Q500 866 420 824Z', ink),
      // 2: Kabuki Lion Mane (dramatic sweeping white/ink renjishi side locks)
      path(
        'M142 426C128 214 274 74 500 78C726 74 872 214 858 426L786 322L774 440L704 268Q500 210 296 268L226 440L214 322Z',
        light
      ) +
        pair(
          path('M174 378Q218 184 420 158Q290 214 234 352Z', hot, ` stroke-width="8"`)
        ),
      // 3: Chōnmage Topknot (Edo samurai topknot + crimson cord + side locks)
      path('M444 164L430 62Q500 22 570 62L556 164Z', ink) +
        `<rect x="436" y="102" width="128" height="32" rx="10" fill="${hot}" stroke="${ink}" stroke-width="10"/>` +
        path('M190 326Q224 144 500 162Q776 144 810 326Q640 202 500 264Q360 202 190 326Z', ink) +
        pair(strokePath('M276 226Q372 182 464 214', 8, light)),
      // 4: Bare
      '',
      // 5: Spiky Kaiju Crest
      path('M216 286L262 114L356 208L438 56L500 182L562 56L644 208L738 114L784 286Q500 202 216 286Z', hot, ` stroke-width="14"`) +
        path('M328 214L438 96L500 198L562 96L672 214Q500 182 328 214Z', light, ` stroke="none" opacity="0.5"`),
      // 6: Twin Buns
      pair(
        oval(248, 174, 88, 84, ink, ` stroke-width="14"`) +
          path('M182 222Q248 258 314 222', 'none', ` stroke="${hot}" stroke-width="18"`) +
          oval(224, 148, 22, 14, light, ` stroke="none" opacity="0.45"`)
      ) + path('M224 276Q500 176 776 276Q646 218 500 226Q354 218 224 276Z', ink),
      // 7: Hime Cut
      path('M176 312C184 152 316 116 500 116C684 116 816 152 824 312L856 644H758L746 312Q624 242 500 246Q376 242 254 312L242 644H144Z', ink) +
        strokePath('M286 244H714', 10, hot),
    ][pick('Hair')],

    Horns: [
      // 0: Hannya Horns (curved golden/ivory demon horns with engraved ridges)
      pair(
        path('M244 264Q126 130 204 22Q222 140 354 198Z', light) +
          path('M244 264Q180 176 204 22Q218 134 304 216Z', hotShade, ` stroke="none" opacity="0.35"`) +
          strokePath('M192 152L248 118M212 196L288 156M238 236L322 192', 9, ink) +
          path('M244 264Q126 130 204 22Q222 140 354 198Z', 'none', ` stroke-width="16"`)
      ),
      // 1: Tokin Cap (iconic hexagonal black yamabushi/tengu cap with crimson cord)
      `<g>` +
        path('M418 184L432 82L500 54L568 82L582 184Z', ink) +
        path('M442 104L500 78L558 104L548 164H452Z', shadeHex20(ink, 0.14), ` stroke="none"`) +
        strokePath('M352 214Q500 172 648 214', 18, hot) +
        strokePath('M352 214Q500 172 648 214', 6, ink) +
        oval(500, 184, 24, 18, hot, ` stroke-width="10"`) +
        `</g>`,
      // 2: Kabuto Crest (samurai crescent-moon kuwagata crest + sun disc)
      path('M226 76Q328 212 500 206Q672 212 774 76Q674 278 500 264Q326 278 226 76Z', hot) +
        oval(500, 188, 52, 52, light, ` stroke-width="12"`) +
        oval(500, 188, 28, 28, skin, ` stroke="none"`),
      // 3: Kappa Dish (water-holding sara dish on top of dome with liquid sheen)
      oval(500, 194, 178, 56, light, ` stroke-width="14"`) +
        oval(500, 198, 134, 34, '#6ec8d6', ` stroke-width="8"`) +
        path('M418 192Q464 176 520 184', 'none', ` stroke="#ffffff" stroke-width="8"`),
      // 4: Single Oni Horn (central spiral horn with ridges)
      path('M432 216Q442 96 500 20Q558 96 568 216Q500 242 432 216Z', light) +
        strokePath('M454 172Q500 156 546 172M468 124Q500 112 532 124M482 82Q500 74 518 82', 9, ink),
      // 5: None
      '',
      // 6: Mecha Antenna V-Fin
      path('M500 218L226 68L264 158L456 234H544L736 158L774 68Z', hot, ` stroke-width="13"`) +
        path('M500 144L542 204L500 262L458 204Z', light, ` stroke-width="11"`),
      // 7: Fox Mask Side
      `<g transform="translate(706 164) rotate(22)">` +
        path('M0 -110L-68 -18L-56 76L0 114L56 76L68 -18Z', light, ` stroke-width="12"`) +
        path('M-56 -28L-76 -118L-14 -72Z', light, ` stroke-width="11"`) +
        path('M56 -28L76 -118L14 -72Z', light, ` stroke-width="11"`) +
        strokePath('M-34 8Q-18 -8 -4 10M34 8Q18 -8 4 10', 8, hot) +
        `</g>`,
      // 8: Kasa Straw Hat
      path('M64 268Q500 44 936 268Q500 326 64 268Z', hot, ` stroke-width="15"`) +
        strokePath('M162 246Q500 132 838 246M268 206Q500 124 732 206', 8, ink) +
        oval(500, 152, 54, 24, light, ` stroke-width="10"`),
    ][pick('Horns')],

    Eyes: [
      // 0: Kabuki Glare
      pair(kabukiEye(344, 418, 92)),
      // 1: Daruma Staring
      pair(darumaEye(346, 424, 96)),
      // 2: Kitsune Slit
      pair(kitsuneEye(354, 434)),
      // 3: Hitotsume (One-Eye folklore cyclops)
      oval(500, 412, 166, 132, light) +
        oval(500, 412, 92, 92, hot, ` stroke-width="12"`) +
        oval(500, 412, 46, 56, ink, ` stroke="none"`) +
        oval(466, 376, 26, 26, light, ` stroke="none"`) +
        oval(536, 444, 12, 12, light, ` stroke="none"`) +
        path('M286 286Q500 218 714 286Q500 278 286 286Z', ink),
      // 4: Three-Eye Yōkai
      pair(kabukiEye(336, 442, 76)) +
        path('M500 206Q558 278 500 352Q442 278 500 206Z', light, ` stroke-width="12"`) +
        oval(500, 279, 24, 34, hot, ` stroke-width="8"`) +
        oval(500, 279, 10, 22, ink, ` stroke="none"`) +
        oval(492, 268, 7, 7, light, ` stroke="none"`),
      // 5: Fierce Crescent (Noh/fox laughing crescent eyes)
      pair(
        path('M226 418Q346 332 454 434Q346 392 226 418Z', hot, ` stroke-width="12"`) +
          path('M248 416Q346 368 432 426Q346 404 248 416Z', ink, ` stroke="none"`)
      ),
      // 6: Mecha Visor
      path('M196 362H804L766 476H234Z', ink, ` stroke-width="14"`) +
        path('M232 384H768L742 454H258Z', hot, ` stroke="none"`) +
        path('M268 394H462L420 444H256Z', light, ` stroke="none" opacity="0.62"`),
      // 7: Spiral Hypno
      pair(
        oval(346, 422, 86, 86, light, ` stroke-width="13"`) +
          `<circle cx="346" cy="422" r="56" fill="none" stroke="${ink}" stroke-width="11"/>` +
          `<circle cx="346" cy="422" r="28" fill="none" stroke="${hot}" stroke-width="11"/>` +
          oval(346, 422, 10, 10, ink, ` stroke="none"`)
      ),
      // 8: X-Scarred Eyes
      pair(
        oval(346, 422, 76, 76, light, ` stroke-width="13"`) +
          strokePath('M302 378L390 466M390 378L302 466', 18, ink)
      ),
    ][pick('Eyes')],

    Nose: [
      // 0: Oni Snout
      path('M406 544Q432 468 500 486Q568 468 594 544Q566 606 500 582Q434 606 406 544Z', skinShade, ` stroke-width="13"`) +
        pair(oval(464, 548, 16, 22, ink, ` stroke="none"`)) +
        oval(500, 512, 18, 10, skinHi, ` stroke="none"`),
      // 1: Tengu Long Nose (iconic bold protruding tengu nose with slight 3/4 drop)
      path('M444 484Q500 448 556 484L572 644Q500 710 428 644Z', skin, ` stroke-width="15"`) +
        path('M502 478L554 494L566 638Q532 674 498 674Z', skinShade, ` stroke="none" opacity="0.6"`) +
        oval(476, 616, 18, 28, skinHi, ` stroke="none" opacity="0.72"`) +
        path('M444 484Q500 448 556 484L572 644Q500 710 428 644Z', 'none', ` stroke-width="15"`),
      // 2: Karasu Beak (sharp crow-tengu / kappa hooked beak)
      path('M408 532Q500 442 592 532Q544 636 500 662Q456 636 408 532Z', hot, ` stroke-width="14"`) +
        strokePath('M432 548Q500 594 568 548', 10, ink) +
        oval(478, 514, 18, 10, light, ` stroke="none" opacity="0.7"`),
      // 3: Kitsune Snout (dainty pointed fox nose)
      path('M462 536Q500 518 538 536L500 586Z', ink) +
        oval(490, 544, 9, 6, light, ` stroke="none" opacity="0.75"`),
      // 4: None
      '',
      // 5: Skull Nasal
      path('M500 478L452 574Q476 594 500 564Q524 594 548 574Z', ink),
      // 6: Mecha Vent
      `<rect x="444" y="492" width="112" height="74" rx="10" fill="${light}" stroke="${ink}" stroke-width="11"/>` +
        strokePath('M464 514H536M464 532H536M464 550H536', 8, ink),
    ][pick('Nose')],

    Mouth: [
      // 0: Hannya Fangs (wide Noh grimace with curved upper & lower fangs)
      path('M216 626Q500 732 784 626Q796 846 500 842Q204 846 216 626Z', ink) +
        oval(500, 774, 134, 48, hot, ` stroke-width="8"`) +
        pair(
          path('M264 652L292 786L344 676Z', light, ` stroke-width="10"`) +
            path('M348 676L382 744L418 688Z', light, ` stroke-width="10"`) +
            path('M422 688L460 742L500 692Z', light, ` stroke-width="10"`) +
            path('M308 810L334 736L370 818Z', light, ` stroke-width="10"`)
        ),
      // 1: Daruma Scowl (stoic determined downturn mouth)
      path('M324 726Q500 634 676 726Q500 696 324 726Z', ink) +
        strokePath('M388 766Q500 740 612 766', 10, ink),
      // 2: Kabuki Grin (bold mischievous smile with sharp corner canines)
      path('M226 628Q500 778 774 628Q716 862 500 854Q284 862 226 628Z', light) +
        strokePath('M258 688Q500 806 742 688', 11, ink) +
        pair(strokePath('M348 692L342 796M424 716L422 824', 9, ink)),
      // 3: Kitsune Smirk (sly asymmetrical fox grin with peeking fang)
      strokePath('M326 688Q412 752 500 694Q588 752 674 684', 15, ink) +
        path('M574 718L594 786L626 708Z', light, ` stroke-width="10"`),
      // 4: Fierce Roar (classic kaiju/komainu open roar)
      path('M178 588Q500 710 822 588Q836 884 500 878Q164 884 178 588Z', hot) +
        path('M210 622Q500 732 790 622Q772 848 500 842Q228 848 210 622Z', ink) +
        oval(500, 788, 128, 48, hot, ` stroke-width="8"`) +
        pair(
          path('M236 632L276 774L324 662Z', light, ` stroke-width="10"`) +
            path('M334 664L368 742L404 680Z', light, ` stroke-width="10"`) +
            path('M414 682L456 744L498 690Z', light, ` stroke-width="10"`) +
            path('M286 814L318 726L358 824Z', light, ` stroke-width="10"`) +
            path('M378 828L410 758L446 832Z', light, ` stroke-width="10"`)
        ),
      // 5: Mecha Grill
      `<rect x="286" y="644" width="428" height="148" rx="22" fill="${ink}" stroke="${ink}" stroke-width="12"/>` +
        `<rect x="312" y="666" width="376" height="104" rx="12" fill="${light}" stroke="${ink}" stroke-width="8"/>` +
        strokePath('M384 666V770M462 666V770M538 666V770M616 666V770M312 718H688', 10, ink),
      // 6: Stitched Grin
      strokePath('M258 686Q500 792 742 686', 16, ink) +
        strokePath('M324 686V756M412 708V778M500 716V786M588 708V778M676 686V756', 12, ink),
      // 7: Tusked Underbite
      path('M248 674Q500 746 752 674Q742 824 500 828Q258 824 248 674Z', ink) +
        pair(path('M286 792L318 614L386 782Z', light, ` stroke-width="12"`)),
    ][pick('Mouth')],

    Accessories: [
      // 0: None
      '',
      // 1: Round Glasses
      pair(`<circle cx="346" cy="422" r="102" fill="none" stroke="${ink}" stroke-width="16"/>`) +
        strokePath('M448 422H552', 14, ink),
      // 2: Eyepatch
      strokePath('M192 292L808 518', 16, ink) +
        path('M244 348H446V458Q345 532 244 458Z', ink, ` stroke-width="12"`) +
        strokePath('M286 382L404 452', 8, hot),
      // 3: Bandage Cross
      `<g transform="translate(658 312) rotate(18)">` +
        `<rect x="-64" y="-22" width="128" height="44" rx="14" fill="${light}" stroke="${ink}" stroke-width="10"/>` +
        `<rect x="-22" y="-64" width="44" height="128" rx="14" fill="${light}" stroke="${ink}" stroke-width="10"/>` +
        `</g>`,
      // 4: Kitsune Cheek Bells
      pair(
        oval(246, 566, 32, 32, hot, ` stroke-width="10"`) +
          strokePath('M220 572Q246 588 272 572', 7, ink)
      ),
      // 5: Ninja Mask
      path('M178 548Q500 624 822 548L768 814Q500 924 232 814Z', ink, ` stroke-width="14"`) +
        strokePath('M256 648Q500 714 744 648M278 726Q500 788 722 726', 9, hot),
      // 6: Gold Monocle
      `<circle cx="654" cy="422" r="102" fill="${light}" fill-opacity="0.22" stroke="${hot}" stroke-width="16"/>` +
        strokePath('M754 444Q814 556 766 726', 9, hot),
    ][pick('Accessories')],
  };

  // Chibi Bikkuriman-style bodies (bound back + front collar layers) & left/right held props (v40.95)
  const bodyIdx = pick('Body');
  const bodyBackParts = [
    '',
    // 1: Happi Festival Coat
    `<g>` +
      path('M328 574L216 660L256 768L334 736L318 898H682L666 736L744 768L784 660L672 574Z', hot) +
      path('M318 898L344 958H456L466 898Z', light, ` stroke-width="12"`) +
      path('M534 898L544 958H656L682 898Z', light, ` stroke-width="12"`) +
      `<rect x="318" y="772" width="364" height="58" rx="14" fill="${ink}" stroke="${ink}" stroke-width="10"/>` +
      `<rect x="442" y="758" width="116" height="84" rx="14" fill="${light}" stroke="${ink}" stroke-width="12"/>` +
      path('M332 828L304 898H696L668 828Z', shadeHex20(hot, -0.16), ` stroke="none" opacity="0.45"`) +
      `</g>`,
    // 2: Samurai Armor
    `<g>` +
      path('M286 588L172 640L198 760L314 734Z', hot) +
      path('M714 588L828 640L802 760L686 734Z', hot) +
      pair(strokePath('M196 672L300 648M204 714L306 692', 9, light)) +
      path('M324 588H676L706 882H294Z', ink) +
      `<rect x="352" y="656" width="296" height="108" rx="14" fill="${hot}" stroke="${ink}" stroke-width="12"/>` +
      strokePath('M368 692H632M368 728H632', 8, light) +
      path('M316 792H486L474 912H302Z', light, ` stroke-width="12"`) +
      path('M514 792H684L698 912H526Z', light, ` stroke-width="12"`) +
      oval(390, 940, 56, 32, ink) +
      oval(610, 940, 56, 32, ink) +
      `</g>`,
    // 3: Monk Kesā Robe
    `<g>` +
      path('M324 576L164 678L206 830L334 786L324 934H676L666 786L794 830L836 678L676 576Z', light) +
      path('M318 614L684 854L644 920L292 692Z', hot, ` stroke-width="12"`) +
      path('M378 656L626 818', 'none', ` stroke="${light}" stroke-width="8" stroke-dasharray="22 14"`) +
      oval(406, 946, 52, 28, ink) +
      oval(594, 946, 52, 28, ink) +
      `</g>`,
    // 4: Oni Tiger Vest
    `<g>` +
      path('M316 588L210 666L262 762L332 728L340 886H660L668 728L738 762L790 666L684 588Z', skin) +
      path('M332 764H668L690 896Q500 940 310 896Z', hot) +
      strokePath('M378 784L412 832L368 874M482 778L524 830L478 886M612 784L576 834L620 878', 12, ink) +
      oval(396, 938, 56, 34, skinShade) +
      oval(604, 938, 56, 34, skinShade) +
      `</g>`,
    // 5: Yōkai Cloud Tail
    `<g>` +
      path('M332 586L218 670L264 766L364 734C386 842 426 914 552 968C642 938 696 878 648 824C616 786 644 748 660 734L736 766L782 670L668 586Z', light) +
      path('M426 832Q512 912 612 868Q558 954 452 916Z', hot, ` stroke="none" opacity="0.55"`) +
      oval(286, 858, 36, 22, light, ` stroke-width="10"`) +
      oval(718, 818, 30, 18, light, ` stroke-width="10"`) +
      `</g>`,
    // 6: Mecha Chassis
    `<g>` +
      path('M312 574L198 648L244 776L334 742L318 938H468L482 848H518L532 938H682L666 742L756 776L802 648L688 574Z', hot, ` stroke-width="14"`) +
      `<rect x="378" y="662" width="244" height="122" rx="14" fill="${ink}" stroke="${ink}" stroke-width="10"/>` +
      oval(500, 722, 42, 42, light, ` stroke-width="10"`) +
      `</g>`,
    // 7: Shrine Miko Robe
    `<g>` +
      path('M328 574L214 662L252 778L334 744L306 942H694L666 744L748 778L786 662L672 574Z', light, ` stroke-width="14"`) +
      path('M334 736H666L694 942H306Z', hot, ` stroke-width="13"`) +
      strokePath('M418 736V942M500 736V942M582 736V942', 8, ink) +
      `</g>`,
    // 8: Festival Yukata
    `<g>` +
      path('M326 574L214 656L248 766L336 736L318 942H682L664 736L752 766L786 656L674 574Z', skin, ` stroke-width="14"`) +
      `<rect x="334" y="742" width="332" height="62" rx="8" fill="${hot}" stroke="${ink}" stroke-width="12"/>` +
      strokePath('M334 773H666', 10, light) +
      `</g>`,
  ];
  const bodyFrontParts = [
    '',
    path('M356 566L500 714L644 566L686 600L500 762L314 600Z', light, ` stroke-width="12"`) +
      path('M388 574L500 688L612 574', 'none', ` stroke="${ink}" stroke-width="9"`),
    path('M354 574Q500 668 646 574L622 632Q500 706 378 632Z', light, ` stroke-width="12"`),
    path('M368 568L500 686L632 568L658 602L500 726L342 602Z', hot, ` stroke-width="11"`),
    path('M364 584Q500 668 636 584', 'none', ` stroke="${hot}" stroke-width="22"`) +
      path('M364 584Q500 668 636 584', 'none', ` stroke="${ink}" stroke-width="6"`) +
      path('M474 624L500 692L526 624Z', light, ` stroke-width="10"`),
    path('M362 572L500 692L638 572L668 602L500 732L332 602Z', hot, ` stroke-width="11"`),
    path('M352 572H648L624 636H376Z', light, ` stroke-width="12"`),
    path('M356 568L500 704L644 568L678 600L500 746L322 600Z', hot, ` stroke-width="11"`),
    path('M358 568L500 698L642 568L674 600L500 742L326 600Z', light, ` stroke-width="11"`),
  ];

  const propLeftParts = [
    '',
    `<g transform="translate(178 654) rotate(-24)">` +
      path('M-26 190L-44 -176Q0 -224 44 -176L26 190Z', ink) +
      path('M-20 184L-32 -164Q0 -198 16 -168L8 184Z', shadeHex20(ink, 0.2), ` stroke="none"`) +
      oval(-26, -120, 14, 10, light, ` stroke-width="8"`) +
      oval(26, -90, 14, 10, light, ` stroke-width="8"`) +
      oval(-22, -32, 14, 10, light, ` stroke-width="8"`) +
      oval(22, 6, 14, 10, light, ` stroke-width="8"`) +
      oval(-18, 66, 14, 10, light, ` stroke-width="8"`) +
      `<rect x="-24" y="168" width="48" height="44" rx="10" fill="${hot}" stroke="${ink}" stroke-width="10"/>` +
      `</g>`,
    `<g transform="translate(176 664) rotate(-20)">` +
      `<rect x="-14" y="80" width="28" height="140" rx="8" fill="${hot}" stroke="${ink}" stroke-width="12"/>` +
      oval(0, -18, 118, 126, light, ` stroke-width="14"`) +
      oval(0, -18, 56, 56, hot, ` stroke-width="10"`) +
      strokePath('M-64 68L-26 112M0 82V120M64 68L26 112', 8, ink) +
      `</g>`,
    `<g transform="translate(172 674) rotate(-8)">` +
      strokePath('M0 -180V-108', 12, ink) +
      `<rect x="-46" y="-114" width="92" height="28" rx="6" fill="${ink}"/>` +
      oval(0, 6, 78, 104, hot, ` stroke-width="14"`) +
      strokePath('M-72 -32Q0 -14 72 -32M-76 12Q0 30 76 12M-66 56Q0 72 66 56', 8, ink) +
      oval(0, 6, 26, 36, light, ` stroke="none" opacity="0.55"`) +
      `<rect x="-44" y="96" width="88" height="26" rx="6" fill="${ink}"/>` +
      `</g>`,
    `<g transform="translate(178 656) rotate(-18)">` +
      `<rect x="-12" y="-150" width="24" height="360" rx="6" fill="${hot}" stroke="${ink}" stroke-width="12"/>` +
      path('M-16 -124L-98 -96L-58 -58L-104 -18L-46 22L-16 -38Z', light, ` stroke-width="11"`) +
      path('M16 -124L98 -96L58 -58L104 -18L46 22L16 -38Z', light, ` stroke-width="11"`) +
      `</g>`,
    `<g transform="translate(182 694) rotate(-14)">` +
      oval(0, 64, 72, 82, hot, ` stroke-width="14"`) +
      oval(0, -48, 46, 52, hot, ` stroke-width="14"`) +
      `<rect x="-24" y="-116" width="48" height="26" rx="8" fill="${light}" stroke="${ink}" stroke-width="10"/>` +
      strokePath('M-44 -4Q0 18 44 -4', 14, light) +
      oval(-22, 48, 16, 26, light, ` stroke="none" opacity="0.55"`) +
      `</g>`,
    // 6: Shuriken Star
    `<g transform="translate(174 662) rotate(-18)">` +
      path('M0 -116L32 -32L116 0L32 32L0 116L-32 32L-116 0L-32 -32Z', light, ` stroke-width="13"`) +
      oval(0, 0, 26, 26, ink, ` stroke-width="8"`) +
      `</g>`,
    // 7: Naginata Glaive
    `<g transform="translate(172 642) rotate(-20)">` +
      `<rect x="-12" y="-76" width="24" height="296" rx="6" fill="${ink}"/>` +
      path('M-16 -76Q-42 -184 22 -254Q52 -176 18 -76Z', light, ` stroke-width="13"`) +
      `<rect x="-24" y="-82" width="48" height="20" rx="5" fill="${hot}" stroke="${ink}" stroke-width="9"/>` +
      `</g>`,
    // 8: Sofubi Spray Can
    `<g transform="translate(178 684) rotate(-14)">` +
      `<rect x="-54" y="-74" width="108" height="174" rx="14" fill="${hot}" stroke="${ink}" stroke-width="13"/>` +
      `<rect x="-54" y="-12" width="108" height="62" fill="${light}" stroke="${ink}" stroke-width="10"/>` +
      path('M-44 -74Q0 -122 44 -74Z', light, ` stroke-width="11"`) +
      `<rect x="-18" y="-134" width="36" height="32" rx="6" fill="${light}" stroke="${ink}" stroke-width="9"/>` +
      `</g>`,
  ];

  const propRightParts = [
    '',
    `<g transform="translate(822 642) rotate(24)">` +
      path('M-14 82Q-28 -80 8 -238Q32 -184 22 82Z', light, ` stroke-width="13"`) +
      path('M6 -208Q20 -116 14 76H2Q8 -110 6 -208Z', shadeHex20(light, -0.22), ` stroke="none"`) +
      oval(2, 86, 44, 16, hot, ` stroke-width="11"`) +
      `<rect x="-16" y="96" width="36" height="120" rx="8" fill="${ink}"/>` +
      strokePath('M-12 122L16 140M16 122L-12 140M-12 158L16 176M16 158L-12 176', 7, hot) +
      `</g>`,
    `<g transform="translate(826 672) rotate(14)">` +
      `<rect x="-56" y="-128" width="112" height="236" rx="8" fill="${light}" stroke="${ink}" stroke-width="13"/>` +
      `<rect x="-40" y="-110" width="80" height="200" fill="none" stroke="${hot}" stroke-width="6"/>` +
      strokePath('M-22 -64H22M0 -84V-36M-20 -14H20M0 -14V58M-24 22H24', 10, hot) +
      oval(0, 68, 22, 22, hot, ` stroke="none" opacity="0.7"`) +
      `</g>`,
    `<g transform="translate(824 686) rotate(12)">` +
      oval(0, 0, 76, 118, hot, ` stroke-width="14"`) +
      oval(0, 0, 56, 94, 'none', ` stroke="${light}" stroke-width="6"`) +
      strokePath('M-34 -34H34M-38 0H38M-34 34H34M0 -56V56', 9, ink) +
      `</g>`,
    `<g transform="translate(822 680) rotate(10)">` +
      oval(0, -18, 76, 72, hot, ` stroke-width="14"`) +
      strokePath('M-68 -6Q0 22 68 -6', 12, ink) +
      oval(0, 8, 20, 20, ink, ` stroke="none"`) +
      oval(-26, -42, 18, 12, light, ` stroke="none" opacity="0.75"`) +
      path('M-18 54L-44 152H44L18 54Z', skin, ` stroke-width="11"`) +
      `</g>`,
    `<g transform="translate(826 664)">` +
      path('M0 -146C72 -76 112 24 68 96C26 144 -36 142 -74 92C-112 30 -64 -62 -18 -114C-10 -66 24 -76 0 -146Z', hot, ` stroke-width="13"`) +
      oval(0, 38, 42, 54, light, ` stroke="none"`) +
      `</g>`,
    // 6: Kusarigama Chain
    `<g transform="translate(824 662) rotate(14)">` +
      `<rect x="-14" y="-44" width="28" height="196" rx="8" fill="${ink}"/>` +
      path('M10 -44Q96 -112 128 -18Q64 -44 10 -10Z', light, ` stroke-width="12"`) +
      strokePath('M0 152Q-66 196 -74 112', 10, ink) +
      oval(-74, 96, 34, 34, hot, ` stroke-width="11"`) +
      `</g>`,
    // 7: Kokeshi Mini
    `<g transform="translate(828 686) rotate(10)">` +
      path('M-34 8H34L44 128H-44Z', hot, ` stroke-width="12"`) +
      oval(0, -34, 48, 46, light, ` stroke-width="12"`) +
      path('M-48 -38Q0 -96 48 -38Q0 -58 -48 -38Z', ink) +
      `</g>`,
    // 8: Bikkuri Seal
    `<g transform="translate(826 672) rotate(12)">` +
      `<rect x="-74" y="-74" width="148" height="148" rx="10" fill="${hot}" stroke="${ink}" stroke-width="13"/>` +
      `<rect x="-56" y="-56" width="112" height="112" fill="none" stroke="${light}" stroke-width="7"/>` +
      path('M0 -34L12 -8L38 0L12 8L0 34L-12 8L-38 0L-12 -8Z', light, ` stroke-width="8"`) +
      `</g>`,
  ];

  const calloutBadge = (txt, burst = true) =>
    burst
      ? `<g transform="translate(808 196) rotate(9)">` +
        path(
          'M0 -116L26 -64L84 -88L68 -30L128 -14L76 26L114 78L48 68L36 122L-8 76L-68 108L-56 46L-118 36L-70 -10L-104 -66L-40 -54Z',
          light,
          ` stroke-width="12"`
        ) +
        `<text x="0" y="12" font-family="'Dela Gothic One', 'Yuji Boku', serif" font-weight="900" font-size="${txt.length > 2 ? 44 : 58}" fill="${hot}" stroke="${ink}" stroke-width="6" paint-order="stroke" text-anchor="middle" dominant-baseline="central">${escXml(txt)}</text></g>`
      : `<g transform="translate(816 206) rotate(7)">` +
        `<rect x="-98" y="-56" width="196" height="112" rx="14" fill="${hot}" stroke="${ink}" stroke-width="13"/>` +
        `<rect x="-82" y="-42" width="164" height="84" rx="8" fill="none" stroke="${light}" stroke-width="5"/>` +
        `<text x="0" y="6" font-family="'Dela Gothic One', 'Yuji Boku', serif" font-weight="900" font-size="${txt.length > 2 ? 42 : 56}" fill="${light}" stroke="${ink}" stroke-width="5" paint-order="stroke" text-anchor="middle" dominant-baseline="central">${escXml(txt)}</text></g>`;

  const calloutParts = [
    '',
    calloutBadge('参上!', true),
    calloutBadge('妖怪', false),
    calloutBadge('ゴゴゴ', true),
    calloutBadge('ドーン!', true),
    calloutBadge('限定', false),
    calloutBadge('封印', false),
    calloutBadge('秘', false),
    calloutBadge('極', true),
  ];

  groups.Body = bodyBackParts[bodyIdx] || '';
  const bodyFrontSvg = bodyFrontParts[bodyIdx] || '';
  groups.PropLeft = propLeftParts[pick('PropLeft')] || '';
  groups.PropRight = propRightParts[pick('PropRight')] || '';
  groups.Callout = calloutParts[pick('Callout')] || '';

  const applyPartPalette95 = (svgStr, p) => {
    if (!svgStr || (!Number(p?.hue) && !Number(p?.sat))) return svgStr;
    const h = Number(p.hue) || 0;
    const st = Number(p.sat) || 0;
    const map = [
      [skin, shiftHexHsl95(skin, h, st)],
      [skinShade, shiftHexHsl95(skinShade, h, st)],
      [skinHi, shiftHexHsl95(skinHi, h, st)],
      [hot, shiftHexHsl95(hot, h, st)],
      [hotShade, shiftHexHsl95(hotShade, h, st)],
      [light, shiftHexHsl95(light, h, st)],
    ];
    let out = svgStr;
    map.forEach(([from, to], idx) => {
      if (from && to && from.toLowerCase() !== to.toLowerCase()) {
        out = out.split(from).join(`__CC95_${idx}__`);
      }
    });
    map.forEach(([from, to], idx) => {
      out = out.split(`__CC95_${idx}__`).join(to);
    });
    return out;
  };

  const wrapPart = (key, content, isHeadChild = false) => {
    if (!content) return '';
    const p = d[key] || { x: 0, y: 0, scale: 100, rot: 0, hue: 0, sat: 0 };
    const shifted = applyPartPalette95(content, p);
    const popCls = opts.popPart === key ? ' class="cc95-part-pop"' : '';
    const tx = 500 + Number(p.x || 0);
    const ty = 500 + Number(p.y || 0);
    const rot = Number(p.rot || 0);
    const sc = Number(p.scale || 100) / 100;
    const fx = p.flipX ? -sc : sc;
    return `<g data-cc-part="${key}"${isHeadChild ? ' data-cc-head="1"' : ''} transform="translate(${tx} ${ty}) rotate(${rot}) scale(${fx} ${sc}) translate(-500 -500)"><g${popCls}>${shifted}</g></g>`;
  };

  if (opts.onlyPart) {
    const k = opts.onlyPart;
    const faceGhost = ['Eyes', 'Nose', 'Mouth', 'Skin', 'Horns', 'Hair', 'Accessories'].includes(k)
      ? `<path d="${facePaths[headIdx]}" fill="${skin}" opacity="0.22" stroke="${ink}" stroke-width="10" stroke-opacity="0.25"/>`
      : '';
    const raw = k === 'Body' ? (groups.Body + bodyFrontSvg) : (groups[k] || '');
    return parseSvgString(
      `<g stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="16">${faceGhost}${applyPartPalette95(raw, d[k])}</g>`
    );
  }

  const headKeys = ['Extras', 'Head', 'Skin', 'Hair', 'Horns', 'Eyes', 'Nose', 'Mouth', 'Accessories'];
  const headGroupInner = headKeys.map((k) => wrapPart(k, groups[k], true)).join('');
  const isChibi = bodyIdx > 0;
  const headAssembly = isChibi
    ? `<g transform="translate(500 356) scale(0.67) translate(-500 -500)">${headGroupInner}</g>`
    : headGroupInner;

  return parseSvgString(
    `<g stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="16">` +
      wrapPart('Aura', groups.Aura) +
      wrapPart('Body', groups.Body) +
      headAssembly +
      (bodyFrontSvg ? wrapPart('Body', bodyFrontSvg) : '') +
      wrapPart('PropLeft', groups.PropLeft) +
      wrapPart('PropRight', groups.PropRight) +
      wrapPart('Callout', groups.Callout) +
      '</g>'
  );
}

function characterPresets84() {
  const basePresets = typeof buildStarterHeads === 'function' ? buildStarterHeads() : [];
  const baseKeys9 = ['Head', 'Horns', 'Eyes', 'Nose', 'Mouth', 'Skin', 'Hair', 'Extras', 'Aura'];
  const mkExtraPreset = (labels, indices, colours) => {
    const model = { colours };
    baseKeys9.forEach((part, i) => {
      model[part] = { n: indices[i] ?? 0, x: 0, y: 0, scale: 100, rot: 0, hue: 0, sat: 0 };
    });
    return { labels, model };
  };
  return [
    ...basePresets,
    mkExtraPreset(['Bakeneko', '化け猫', '化貓', '化猫', '바케네코', 'แมวปีศาจ'], [3, 5, 2, 3, 3, 3, 4, 2, 3], ['#f3c669', '#24182b', '#fff5d6', '#e03c31']),
    mkExtraPreset(['Shishimai', '獅子舞', '舞獅', '舞狮', '사자춤', 'สิงโตชิชิ'], [0, 2, 1, 0, 4, 2, 2, 4, 2], ['#c92420', '#18141c', '#fff6dc', '#e8b339']),
    mkExtraPreset(['Mecha Kaiju', 'メカ怪獣', '機甲怪獸', '机甲怪兽', '메카 괴수', 'ไคจูหุ่นยนต์'], [7, 6, 6, 6, 5, 6, 5, 7, 4], ['#475569', '#0f172a', '#e2f8ff', '#ff2e63']),
    mkExtraPreset(['Karasu Tengu', '烏天狗', '烏天狗', '乌天狗', '카라스 텐구', 'คาราสุเทนงุ'], [6, 1, 0, 2, 4, 0, 5, 6, 7], ['#27272a', '#09090b', '#fef3c7', '#dc2626']),
    mkExtraPreset(['Gashadokuro', 'がしゃどくろ', '餓者髑髏', '饿者骷髅', '가샤도쿠로', 'กะโหลกยักษ์'], [8, 5, 8, 5, 6, 5, 4, 3, 7], ['#f5efe3', '#181519', '#fffdf5', '#b52820']),
    mkExtraPreset(['Kokeshi Spirit', 'こけし霊', '木芥子靈', '木芥子灵', '코케시 영혼', 'วิญญาณโคเคชิ'], [9, 7, 5, 4, 3, 5, 7, 3, 8], ['#f4d6b5', '#21181c', '#fff8e8', '#d93829']),
  ];
}

// Retain uncommitted character edits only for this plate and its current artwork.
const characterDrafts94 = new WeakMap();
function builder20(area, s) {
  const draft94 = characterDrafts94.get(s);
  const resume94 = draft94 && draft94.source === s.artRawAssetId && draft94.recipe === s.builder20;
  const d = structuredClone((resume94 && draft94.model) || s.builder20 || { colours: ['#d93829', '#1e1624', '#fff1cc', '#f5b82e'] });
  const keys = Object.keys(MONSTER_PARTS);
  ensurePartModel(d);
  let defaultModel = structuredClone(d);

  const t = (str) => pickLocaleLabel(str.split('|'));
  const catLabels95 = {
    Head: 'Head|輪郭・顔|臉型|脸型|얼굴|หน้า',
    Body: 'Body|体・衣装|身體服裝|身体服装|몸·의상|ตัวและชุด',
    Eyes: 'Eyes|目|眼睛|眼睛|눈|ตา',
    Nose: 'Nose|鼻|鼻子|鼻子|코|จมูก',
    Mouth: 'Mouth|口|嘴巴|嘴巴|입|ปาก',
    Skin: 'Markings|模様・隈取|紋飾|纹饰|무늬|ลวดลาย',
    Horns: 'Headgear|角・兜|角與頭飾|角与头饰|뿔·투구|เขาและหมวก',
    Hair: 'Hair|髪・鬣|髮型|发型|머리|ผม',
    Accessories: 'Accessories|小物・眼鏡|飾品|饰品|액세서리|เครื่องประดับ',
    PropLeft: 'Left Item|左アイテム|左手道具|左手道具|왼손 소품|ไอเทมซ้าย',
    PropRight: 'Right Item|右アイテム|右手道具|右手道具|오른손 소품|ไอเทมขวา',
    Extras: 'Extras|装飾|裝飾|装饰|장식|ของเสริม',
    Aura: 'Aura|背景・オーラ|氣場背景|气场背景|오라|ออร่า',
    Callout: 'SFX Stamp|セリフ・擬音|台詞特效|台词特效|효과음|คำโปรย',
  };
  const chibiBundles95 = [
    { Body: 4, PropLeft: 1, PropRight: 5 },
    { Body: 3, PropLeft: 2, PropRight: 2 },
    { Body: 5, PropLeft: 3, PropRight: 2 },
    { Body: 1, PropLeft: 5, PropRight: 4 },
    { Body: 1, PropLeft: 5, PropRight: 3 },
    { Body: 2, PropLeft: 1, PropRight: 5 },
    { Body: 3, PropLeft: 4, PropRight: 2 },
    { Body: 5, PropLeft: 3, PropRight: 4 },
    { Body: 1, PropLeft: 2, PropRight: 3 },
    { Body: 6, PropLeft: 6, PropRight: 8 },
    { Body: 2, PropLeft: 7, PropRight: 6 },
    { Body: 7, PropLeft: 3, PropRight: 2 },
    { Body: 8, PropLeft: 8, PropRight: 7 },
  ];
  const presets = characterPresets84();
  let activePresetIdx = 0;

  const presetHtml = presets.length
    ? '<div id="yokaiArchetypeRow" class="yokai-archetype-row">' +
      presets
        .map((pr, idx) => {
          const thumbModel = structuredClone(pr.model);
          ensurePartModel(thumbModel);
          return `<button type="button" class="yokai-archetype-chip" data-archetype="${idx}"><span class="cc95-arch-ico" aria-hidden="true">${buildMonsterSvg(thumbModel)}</span><span>${escXml(pickLocaleLabel(pr.labels))}</span></button>`;
        })
        .join('') +
      '</div>'
    : '';

  const quickPalettes95 = [
    ['Shōwa Oni', ['#d93829', '#1e1624', '#fff1cc', '#f5b82e']],
    ['Edo Indigo', ['#26466d', '#111824', '#f7f1df', '#d9483b']],
    ['Shrine Fox', ['#f7f0de', '#231826', '#ffde8a', '#c92c24']],
    ['Moss Kappa', ['#5eb568', '#142e30', '#f4f7d5', '#f59e31']],
    ['Gold Lacquer', ['#2b2320', '#110e0d', '#f6dc8c', '#c83728']],
    ['Toxic Kaiju', ['#7a3eb1', '#16111f', '#e7ff7a', '#ff3b77']],
    ['Marble GLO', ['#ffc2ae', '#382534', '#dbff9d', '#dd7568']],
    ['Sofubi Unpainted', ['#f4d5b8', '#2c1e18', '#fff4e6', '#d97757']],
    ['Neon Tokyo', ['#1b1e36', '#090a14', '#5ef2ff', '#ff2a85']],
    ['Shrine Gold', ['#b52820', '#1a1210', '#ffe38c', '#e6a817']],
  ];

  const hiddenSyncHtml =
    '<div id="ccHiddenSync95" hidden>' +
    keys
      .map(
        (k) =>
          `<span data-sync-wrap="${k}">${makeLabSelect('piece' + k, MONSTER_PARTS[k])}<label class="cc95-lock-lbl"><input type="checkbox" id="pin${k}"> ${escXml(t('Lock|固定|鎖定|锁定|잠금|ล็อก'))}</label></span>`
      )
      .join('') +
    '</div>';

  const pic = makeLabBlock(
    area,
    t('Character creator|キャラクター作成|角色製作|角色制作|캐릭터 제작|สร้างตัวละคร'),
    '<div class="cc95-top-actions">' +
      '<label class="cc95-seal-toggle"><input type="checkbox" id="chkCcSealPreview95"> ' +
      escXml(t('Preview in seal|シール内で確認|在貼紙中預覽|在贴纸中预览|씰 안에서 미리보기|ดูตัวอย่างในซีล')) +
      '</label>' +
      '<button type="button" id="btnCcChibiToggle95">' +
      escXml(t('Full-Body Chibi|全身デフォルメ|全身Q版|全身Q版|전신 치비|ตัวเต็มแบบจิบิ')) +
      '</button>' +
      '</div>' +
      presetHtml +
      '<div id="ccModeBar95" class="cc95-mode-bar" role="tablist">' +
      `<button type="button" data-cc-mode="parts" aria-pressed="true">${escXml(t('Parts|パーツ|零件|部件|파츠|ชิ้นส่วน'))}</button>` +
      `<button type="button" data-cc-mode="move" aria-pressed="false">${escXml(t('Move & Size|位置・サイズ|位置與大小|位置与大小|위치·크기|ตำแหน่งและขนาด'))}</button>` +
      `<button type="button" data-cc-mode="color" aria-pressed="false">${escXml(t('Part Colour|パーツ色|零件色彩|部件颜色|파츠 색상|สีชิ้นส่วน'))}</button>` +
      '</div>' +
      '<div id="ccPaneParts95" class="cc95-pane">' +
      '<div id="ccGroupBar95" class="cc95-group-bar">' +
      MONSTER_PART_GROUPS95.map(
        (g, idx) =>
          `<button type="button" data-cc-group="${g.id}" aria-pressed="${idx === 0}">${escXml(t(g.label))}</button>`
      ).join('') +
      '</div>' +
      '<div id="ccCatBar95" class="cc95-cat-bar"></div>' +
      '<div id="ccActivePartRow95" class="cc95-active-row"></div>' +
      '<div id="ccThumbGrid95" class="cc95-thumb-grid"></div>' +
      '</div>' +
      '<div id="ccPaneMove95" class="cc95-pane" hidden>' +
      '<div class="cc95-move-head"><label>' +
      escXml(t('Selected part|選択パーツ|已選零件|已选部件|선택 파츠|ชิ้นส่วนที่เลือก')) +
      ' ' +
      makeLabSelect('adjust20', keys) +
      '</label><button type="button" id="ccResetPart95">' +
      escXml(t('Reset part|リセット|重設|重置|초기화|รีเซ็ต')) +
      '</button></div>' +
      '<div class="cc95-dpad-wrap">' +
      '<div class="cc95-dpad">' +
      '<button type="button" id="ccDpadUp95" aria-label="Move up">▲</button>' +
      '<button type="button" id="ccDpadLeft95" aria-label="Move left">◀</button>' +
      '<span class="cc95-dpad-center" aria-hidden="true">❖</span>' +
      '<button type="button" id="ccDpadRight95" aria-label="Move right">▶</button>' +
      '<button type="button" id="ccDpadDown95" aria-label="Move down">▼</button>' +
      '</div>' +
      '<div class="cc95-size-btns">' +
      '<button type="button" id="ccZoomIn95">' + escXml(t('Bigger +|大きく +|放大 +|放大 +|크게 +|ใหญ่ขึ้น +')) + '</button>' +
      '<button type="button" id="ccZoomOut95">' + escXml(t('Smaller -|小さく -|縮小 -|缩小 -|작게 -|เล็กลง -')) + '</button>' +
      '<button type="button" id="ccFlipPart95" aria-pressed="false">' + escXml(t('Flip ⇄|左右反転 ⇄|水平翻轉 ⇄|水平翻转 ⇄|좌우 반전 ⇄|กลับด้าน ⇄')) + '</button>' +
      '</div>' +
      '</div>' +
      ['x', 'y', 'scale', 'rot']
        .map(
          (k, i) =>
            `<label class="lab-row">${['X', 'Y', 'Size', 'Rotation'][i]} ${makeLabRange('p20' + k, k === 'scale' ? 30 : -160, 160, 0)}<output id="v20${k}"></output></label>`
        )
        .join('') +
      '</div>' +
      '<div id="ccPaneColor95" class="cc95-pane" hidden>' +
      '<div class="cc95-move-head"><strong id="ccColorPartLbl95"></strong><button type="button" id="ccResetColor95">' +
      escXml(t('Reset colour|色を戻す|重設色彩|重置颜色|색상 초기화|รีเซ็ตสี')) +
      '</button></div>' +
      `<label class="lab-row">${escXml(t('Hue|色合い|色相|色相|색조|เฉดสี'))} ${makeLabRange('ccPartHue95', -180, 180, 0)}<output id="vCcHue95">0°</output></label>` +
      `<label class="lab-row">${escXml(t('Saturation|鮮やかさ|飽和度|饱和度|채도|ความอิ่มตัว'))} ${makeLabRange('ccPartSat95', -100, 100, 0)}<output id="vCcSat95">0%</output></label>` +
      '<div class="cc95-pal-swatches">' +
      quickPalettes95
        .map(
          ([lbl, cols], idx) =>
            `<button type="button" class="cc95-pal-btn" data-cc-pal="${idx}" title="${escXml(lbl)}"><span style="background:linear-gradient(90deg,${cols[0]} 25%,${cols[1]} 25% 50%,${cols[2]} 50% 75%,${cols[3]} 75%)"></span><small>${escXml(lbl)}</small></button>`
        )
        .join('') +
      '</div>' +
      '</div>' +
      hiddenSyncHtml +
      '<details class="editorOptions"><summary>' + escXml(pickEnJa('Character colours','キャラクターの配色')) + '</summary>' +
      '<div class="cc95-palette-bar">' +
      '<div class="ink-preview-chip">' +
      d.colours.map((c, i) => `<input type="color" aria-label="Ink ${i + 1}" value="${escXml(c)}">`).join('') +
      '</div>' +
      '<div class="yokai-sync-row"><button type="button" id="btnYokaiPullSeal">Pull Seal Colours</button><button type="button" id="btnYokaiPushSeal">Push to Seal</button></div>' +
      '</div>' +
      '</details>' +
      '<details id="ccOutput" class="editorOptions"><summary>' + escXml(pickEnJa('Variants & SVG export','バリエーションとSVG書き出し')) + '</summary><div class="labTools">' +
      '<button type="button" id="ccBatch4Btn56" title="Generate 4 unlocked character variants as new plates in the series">Add 4 Variants</button>' +
      '<button type="button" id="saveMonster20">Save Character SVG</button>' +
      '</div></details>' +
      '<div class="cc56-saved-box">' +
      '<div class="cc56-saved-head">' +
      '<strong>Saved Custom Characters</strong>' +
      '<div class="cc56-saved-tools">' +
      '<button type="button" id="ccUndo56" disabled title="Undo character edit">↶</button>' +
      '<button type="button" id="ccRedo56" disabled title="Redo character edit">↷</button>' +
      '<button type="button" id="ccCopyRecipe56" title="Copy character recipe JSON">Copy JSON</button>' +
      '<button type="button" id="ccImportRecipe56" title="Import character recipe JSON">Import JSON</button>' +
      '</div></div>' +
      '<div class="cc56-save-row">' +
      '<input id="ccCustomName56" class="folio-field" maxlength="28" placeholder="Character name (e.g. Kubi Oni)">' +
      '<button type="button" id="ccSaveCustom56">Save Preset</button>' +
      '</div>' +
      '<div id="ccSavedList56" class="cc56-saved-list"></div>' +
      '</div>' +
      '<div class="cc95-footer-actions">' +
      '<button type="button" id="mutate20">Mutate</button>' +
      '<button type="button" class="primary" id="useMonster20">Apply to seal</button>' +
      '</div>'
  );

  const bench = mountBench67(pic, '顔', '.cc95-footer-actions');
  const starters = bench.querySelector('#yokaiArchetypeRow');
  if (starters) {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'starters67';
    toggle.setAttribute('aria-controls', starters.id);
    const expand = on => {
      starters.classList.toggle('expanded67', on);
      toggle.setAttribute('aria-expanded', String(on));
      toggle.textContent = on ? pickEnJa('Show fewer', '閉じる') :
        pickEnJa('More characters', 'ほかのキャラクター');
    };
    toggle.onclick = () => expand(!starters.classList.contains('expanded67'));
    expand(false);
    starters.before(toggle);
  }
  const history = bench.querySelector('.cc95-top-actions');
  history.append(labEl('ccUndo56'), labEl('ccRedo56'));
  labEl('ccCustomName56').setAttribute('aria-label',pickEnJa('Preset name','プリセット名'));
  labEl('ccModeBar95').setAttribute('role','group');
  labEl('ccModeBar95').setAttribute('aria-label',pickEnJa('Editing mode','編集モード'));

  let activeMode = 'parts';
  let activeGroup = 'chr';
  let activeCat = 'Head';
  let popPartKey = null;

  const part = labEl('adjust20');
  const syncHolder = labEl('ccHiddenSync95');
  const activeRowEl = labEl('ccActivePartRow95');
  const catBarEl = labEl('ccCatBar95');
  const thumbGridEl = labEl('ccThumbGrid95');
  const sealPreviewChk = labEl('chkCcSealPreview95');
  const chibiBtn = labEl('btnCcChibiToggle95');
  const colorInputs = area.querySelectorAll('.ink-preview-chip input');

  const syncChibiBtn = () => {
    const on = d.Body.n > 0;
    chibiBtn.setAttribute('aria-pressed', String(on));
    chibiBtn.textContent = on
      ? t('Full-Body Chibi ✓|全身デフォルメ ✓|全身Q版 ✓|全身Q版 ✓|전신 치비 ✓|ตัวเต็มแบบจิบิ ✓')
      : t('Full-Body Chibi|全身デフォルメ|全身Q版|全身Q版|전신 치비|ตัวเต็มแบบจิบิ');
  };

  let hoverPreviewModel96 = null;
  const partThumbCache96 = new Map();
  let previewVersion50 = 0;
  const draw = async () => {
    const current = ++previewVersion50;
    const srcModel = hoverPreviewModel96 || d;
    const svgXml = buildMonsterSvg(srcModel, { popPart: hoverPreviewModel96 ? null : popPartKey });
    popPartKey = null;
    if (sealPreviewChk.checked) {
      const draft = structuredClone(s);
      let tmpId;
      do {
        tmpId = 'ccprev95-' + ++pressSequence;
      } while (Object.hasOwn(artAssets, tmpId));
      try {
        const vector = await creatorVector50(srcModel);
        if (current !== previewVersion50 || !area.isConnected) return;
        artAssets[tmpId] = vector.data;
        applyBuilderHeadToSticker(draft, tmpId, structuredClone(d));
        pic.innerHTML = labPreview(draft);
      } finally {
        delete artAssets[tmpId];
      }
    } else {
      pic.innerHTML = svgXml;
    }
    syncChibiBtn();
  };

  const syncMoveAndColor = () => {
    const k = part.value;
    const item = d[k];
    if (!item) return;
    ['x', 'y', 'scale', 'rot'].forEach((prop) => {
      const el = labEl('p20' + prop);
      const out = labEl('v20' + prop);
      el.value = item[prop];
      if (out) out.textContent = prop === 'scale' ? item[prop] + '%' : prop === 'rot' ? item[prop] + '°' : String(item[prop]);
      el.oninput = () => {
        item[prop] = Number(el.value);
        if (out) out.textContent = prop === 'scale' ? item[prop] + '%' : prop === 'rot' ? item[prop] + '°' : String(item[prop]);
        draw();
      };
    });
    const hueEl = labEl('ccPartHue95');
    const satEl = labEl('ccPartSat95');
    const hueOut = labEl('vCcHue95');
    const satOut = labEl('vCcSat95');
    const colLbl = labEl('ccColorPartLbl95');
    const flipBtn = labEl('ccFlipPart95');
    if (flipBtn) flipBtn.setAttribute('aria-pressed', String(!!item.flipX));
    if (colLbl) colLbl.textContent = t(catLabels95[k] || k) + ' · ' + (MONSTER_PARTS[k]?.[item.n] || '');
    if (hueEl) {
      hueEl.value = item.hue || 0;
      if (hueOut) hueOut.textContent = (item.hue || 0) + '°';
      hueEl.oninput = () => {
        item.hue = Number(hueEl.value) || 0;
        if (hueOut) hueOut.textContent = item.hue + '°';
        draw();
      };
    }
    if (satEl) {
      satEl.value = item.sat || 0;
      if (satOut) satOut.textContent = (item.sat || 0) + '%';
      satEl.oninput = () => {
        item.sat = Number(satEl.value) || 0;
        if (satOut) satOut.textContent = item.sat + '%';
        draw();
      };
    }
  };

  const renderCategoryThumbs = () => {
    const opts = MONSTER_PARTS[activeCat] || [];
    const noneIdx = Object.hasOwn(MONSTER_NONE_INDEX95, activeCat) ? MONSTER_NONE_INDEX95[activeCat] : -1;
    for (const oldWrap of activeRowEl.querySelectorAll('[data-sync-wrap]')) {
      syncHolder.append(oldWrap);
    }
    const wrap = area.querySelector(`[data-sync-wrap="${activeCat}"]`);
    if (wrap) activeRowEl.append(wrap);

    thumbGridEl.replaceChildren();
    opts.forEach((name, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cc95-thumb-btn';
      btn.dataset.ccPartOpt = String(idx);
      btn.setAttribute('aria-pressed', String(d[activeCat].n === idx));
      btn.title = name;
      const previewSpan = document.createElement('span');
      previewSpan.className = 'cc95-thumb-svg';
      previewSpan.setAttribute('aria-hidden', 'true');
      if (idx === noneIdx) {
        previewSpan.innerHTML = '<span class="cc95-none-glyph">—</span>';
      } else {
        const cKey = [d.colours.join(','), d.Head.n, activeCat, idx, d[activeCat].hue || 0, d[activeCat].sat || 0].join('|');
        let cached = partThumbCache96.get(cKey);
        if (!cached) {
          const snap = structuredClone(d);
          snap[activeCat].n = idx;
          cached = buildMonsterSvg(snap, { onlyPart: activeCat });
          if (partThumbCache96.size > 160) partThumbCache96.clear();
          partThumbCache96.set(cKey, cached);
        }
        previewSpan.innerHTML = cached;
      }
      const cap = document.createElement('small');
      cap.textContent = name;
      btn.append(previewSpan, cap);
      btn.onpointerenter = (e) => {
        if (e.pointerType === 'touch' || d[activeCat].n === idx || labEl('pin' + activeCat)?.checked) return;
        const previewDraft = structuredClone(d);
        previewDraft[activeCat].n = idx;
        hoverPreviewModel96 = previewDraft;
        draw();
      };
      btn.onpointerleave = () => {
        if (!hoverPreviewModel96) return;
        hoverPreviewModel96 = null;
        draw();
      };
      btn.onclick = () => {
        hoverPreviewModel96 = null;
        if (labEl('pin' + activeCat)?.checked) {
          toast(t('Part is locked — uncheck Lock to change it|このパーツは固定中です|此零件已鎖定|此部件已锁定|잠겨 있는 파츠입니다|ชิ้นส่วนนี้ถูกล็อกไว้'));
          return;
        }
        const nextIdx = d[activeCat].n === idx && noneIdx >= 0 && idx !== noneIdx ? noneIdx : idx;
        d[activeCat].n = nextIdx;
        const sel = labEl('piece' + activeCat);
        if (sel) sel.selectedIndex = nextIdx;
        part.value = activeCat;
        popPartKey = activeCat;
        syncMoveAndColor();
        renderCatTabs();
        renderCategoryThumbs();
        draw();
      };
      thumbGridEl.append(btn);
    });
  };

  const renderCatTabs = () => {
    const grp = MONSTER_PART_GROUPS95.find((g) => g.id === activeGroup) || MONSTER_PART_GROUPS95[0];
    if (!grp.cats.includes(activeCat)) activeCat = grp.cats[0];
    for (const b of area.querySelectorAll('#ccGroupBar95 button')) {
      b.setAttribute('aria-pressed', String(b.dataset.ccGroup === activeGroup));
    }
    catBarEl.replaceChildren();
    grp.cats.forEach((catKey) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.ccCat = catKey;
      b.setAttribute('aria-pressed', String(catKey === activeCat));
      const noneIdx = Object.hasOwn(MONSTER_NONE_INDEX95, catKey) ? MONSTER_NONE_INDEX95[catKey] : -1;
      const isEquipped = noneIdx >= 0 && d[catKey].n !== noneIdx;
      b.classList.toggle('has-part95', isEquipped);
      b.textContent = t(catLabels95[catKey] || catKey);
      b.onclick = () => {
        activeCat = catKey;
        part.value = catKey;
        syncMoveAndColor();
        renderCatTabs();
        renderCategoryThumbs();
      };
      catBarEl.append(b);
    });
  };

  const switchMode = (mode) => {
    activeMode = mode;
    for (const b of area.querySelectorAll('#ccModeBar95 button')) {
      b.setAttribute('aria-pressed', String(b.dataset.ccMode === mode));
    }
    labEl('ccPaneParts95').hidden = mode !== 'parts';
    labEl('ccPaneMove95').hidden = mode !== 'move';
    labEl('ccPaneColor95').hidden = mode !== 'color';
    if (mode !== 'parts') syncMoveAndColor();
  };

  for (const b of area.querySelectorAll('#ccModeBar95 button')) {
    b.onclick = () => switchMode(b.dataset.ccMode);
  }
  for (const b of area.querySelectorAll('#ccGroupBar95 button')) {
    b.onclick = () => {
      activeGroup = b.dataset.ccGroup;
      const grp = MONSTER_PART_GROUPS95.find((g) => g.id === activeGroup) || MONSTER_PART_GROUPS95[0];
      activeCat = grp.cats[0];
      part.value = activeCat;
      syncMoveAndColor();
      renderCatTabs();
      renderCategoryThumbs();
    };
  }

  pic.classList.add('cc95-preview');
  pic.closest('.labArt')?.classList.add('cc95-lab-art');
  pic.style.touchAction = 'none';
  let drag;
  pic.onpointerdown = (e) => {
    if (sealPreviewChk.checked || drag) return;
    const hitGroup = e.target.closest?.('[data-cc-part]');
    if (hitGroup && hitGroup.dataset.ccPart && MONSTER_PARTS[hitGroup.dataset.ccPart]) {
      const hitKey = hitGroup.dataset.ccPart;
      part.value = hitKey;
      activeCat = hitKey;
      const ownerGrp = MONSTER_PART_GROUPS95.find((g) => g.cats.includes(hitKey));
      if (ownerGrp) activeGroup = ownerGrp.id;
      syncMoveAndColor();
      renderCatTabs();
      renderCategoryThumbs();
    }
    const key = part.value;
    if (labEl('pin' + key)?.checked) return;
    const svgEl = pic.querySelector('svg');
    if (!svgEl || !svgEl.getScreenCTM) return;
    const g = svgEl.getScreenCTM().inverse();
    drag = {
      id: e.pointerId,
      g,
      key,
      start: new DOMPoint(e.clientX, e.clientY).matrixTransform(g),
      x: d[key].x,
      y: d[key].y,
    };
    pic.setPointerCapture(e.pointerId);
  };
  pic.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(drag.g);
    for (const k of ['x', 'y'])
      d[drag.key][k] = clampNumber(Math.round(drag[k] + pt[k] - drag.start[k]), -160, 160);
    syncMoveAndColor();
    draw();
  };
  pic.onlostpointercapture = () => (drag = null);

  part.onchange = () => {
    activeCat = part.value;
    const ownerGrp = MONSTER_PART_GROUPS95.find((g) => g.cats.includes(activeCat));
    if (ownerGrp) activeGroup = ownerGrp.id;
    syncMoveAndColor();
    renderCatTabs();
    renderCategoryThumbs();
  };

  const nudge = (prop, delta, minV, maxV) => {
    const k = part.value;
    if (labEl('pin' + k)?.checked) return;
    d[k][prop] = clampNumber((Number(d[k][prop]) || 0) + delta, minV, maxV);
    syncMoveAndColor();
    draw();
  };
  labEl('ccDpadUp95').onclick = () => nudge('y', -12, -160, 160);
  labEl('ccDpadDown95').onclick = () => nudge('y', 12, -160, 160);
  labEl('ccDpadLeft95').onclick = () => nudge('x', -12, -160, 160);
  labEl('ccDpadRight95').onclick = () => nudge('x', 12, -160, 160);
  labEl('ccZoomIn95').onclick = () => nudge('scale', 10, 30, 160);
  labEl('ccZoomOut95').onclick = () => nudge('scale', -10, 30, 160);
  labEl('ccFlipPart95').onclick = () => {
    const k = part.value;
    if (labEl('pin' + k)?.checked) return;
    d[k].flipX = !d[k].flipX;
    syncMoveAndColor();
    draw();
  };
  labEl('ccResetPart95').onclick = () => {
    const k = part.value;
    const def = defaultModel[k] || { x: 0, y: 0, scale: 100, rot: 0, flipX: false };
    Object.assign(d[k], { x: def.x || 0, y: def.y || 0, scale: def.scale || 100, rot: def.rot || 0, flipX: !!def.flipX });
    syncMoveAndColor();
    draw();
  };
  labEl('ccResetColor95').onclick = () => {
    const k = part.value;
    d[k].hue = 0;
    d[k].sat = 0;
    syncMoveAndColor();
    draw();
  };

  colorInputs.forEach((el, i) => {
    el.oninput = () => {
      d.colours[i] = el.value;
      draw();
      renderCategoryThumbs();
    };
  });
  area.querySelectorAll('.cc95-pal-btn').forEach((btn) => {
    btn.onclick = () => {
      const entry = quickPalettes95[Number(btn.dataset.ccPal)];
      if (!entry) return;
      d.colours = entry[1].slice();
      colorInputs.forEach((inp, i) => {
        if (d.colours[i]) inp.value = d.colours[i];
      });
      draw();
      renderCategoryThumbs();
    };
  });

  keys.forEach((key) => {
    const el = labEl('piece' + key);
    el.selectedIndex = d[key].n;
    el.onchange = () => {
      d[key].n = el.selectedIndex;
      part.value = key;
      activeCat = key;
      popPartKey = key;
      syncMoveAndColor();
      renderCatTabs();
      renderCategoryThumbs();
      draw();
    };
  });

  area.querySelectorAll('.yokai-archetype-chip').forEach((btn) => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.archetype);
      const pr = presets[idx];
      if (!pr || !pr.model) return;
      activePresetIdx = idx;
      const keepChibi = d.Body.n > 0;
      d.colours = pr.model.colours.slice();
      colorInputs.forEach((inp, i) => {
        if (d.colours[i]) inp.value = d.colours[i];
      });
      keys.forEach((key) => {
        if (labEl('pin' + key)?.checked) return;
        if (pr.model[key]) {
          d[key] = { hue: 0, sat: 0, ...structuredClone(pr.model[key]) };
        } else if (keepChibi && chibiBundles95[idx]?.[key] != null) {
          d[key] = { n: chibiBundles95[idx][key], x: 0, y: 0, scale: 100, rot: 0, hue: 0, sat: 0 };
        } else {
          d[key] = { n: 0, x: 0, y: 0, scale: 100, rot: 0, hue: 0, sat: 0 };
        }
        const sel = labEl('piece' + key);
        if (sel) sel.selectedIndex = d[key].n;
      });
      defaultModel = structuredClone(d);
      syncMoveAndColor();
      renderCatTabs();
      renderCategoryThumbs();
      draw();
    };
  });

  chibiBtn.onclick = () => {
    const turningOn = d.Body.n === 0;
    const bundle = chibiBundles95[activePresetIdx] || chibiBundles95[0];
    for (const k of ['Body', 'PropLeft', 'PropRight']) {
      if (labEl('pin' + k)?.checked) continue;
      d[k].n = turningOn ? bundle[k] || 0 : 0;
      const sel = labEl('piece' + k);
      if (sel) sel.selectedIndex = d[k].n;
    }
    popPartKey = 'Body';
    syncMoveAndColor();
    renderCatTabs();
    renderCategoryThumbs();
    draw();
  };

  sealPreviewChk.onchange = draw;

  labEl('btnYokaiPullSeal').onclick = () => {
    d.colours = [s.col1 || '#d93829', s.accent || '#1e1624', s.gold || '#fff1cc', s.col2 || '#f5b82e'];
    colorInputs.forEach((inp, i) => {
      if (d.colours[i]) inp.value = d.colours[i];
    });
    draw();
    renderCategoryThumbs();
    toast('Pulled active seal colours into Character Creator');
  };
  labEl('btnYokaiPushSeal').onclick = () => {
    const [cSkin, cInk, cLight, cHot] = d.colours;
    Object.assign(s, { col1: cSkin, col2: cHot, gold: cLight, accent: cInk });
    commitHistoryNow();
    syncAllControls();
    renderStage();
    toast('Applied character palette to active seal');
  };
  labEl('mutate20').onclick = () => {
    for (const k of keys) {
      if (labEl('pin' + k)?.checked) continue;
      if (k === 'Body' && d.Body.n === 0) continue;
      const next = k === 'Body' ? 1 + Math.floor(Math.random() * (MONSTER_PARTS.Body.length - 1)) : Math.floor(Math.random() * MONSTER_PARTS[k].length);
      d[k].n = next;
      const sel = labEl('piece' + k);
      if (sel) sel.selectedIndex = next;
    }
    syncMoveAndColor();
    renderCatTabs();
    renderCategoryThumbs();
    draw();
  };
  labEl('saveMonster20').onclick = async () =>
    serializeSvgNode(
      (await creatorVector50(d))
        .place(1000)
        .replace(' x="-500" y="-500"', ''),
      pressName(s, ui.activeIdx) + '_character'
    );
  characterDrafts94.set(s, {source:s.artRawAssetId, recipe:s.builder20, model:d});
  labEl('useMonster20').onclick = async () => {
    const model = structuredClone(d);
    const data = (await creatorVector50(model)).data;
    if (!stickers.includes(s) || !area.isConnected) return;
    applyBuilderHeadToSticker(s, registerArtAsset(data), model);
    labSave('Applied original character');
    characterDrafts94.delete(s);
  };

  // Character Creator Undo/Redo, Saved Custom Characters, Recipe JSON & 4-Variant Batch (v41.56)
  const ccHist56 = [structuredClone(d)];
  let ccHistIdx56 = 0;
  let ccApplyingHist56 = false;
  const syncCcHistBtns56 = () => {
    const u = labEl('ccUndo56');
    const r = labEl('ccRedo56');
    if (u) u.disabled = ccHistIdx56 <= 0;
    if (r) r.disabled = ccHistIdx56 >= ccHist56.length - 1;
  };
  const pushCcHist56 = () => {
    if (ccApplyingHist56) return;
    const snap = JSON.stringify(d);
    if (JSON.stringify(ccHist56[ccHistIdx56]) === snap) return;
    ccHist56.splice(ccHistIdx56 + 1);
    ccHist56.push(structuredClone(d));
    if (ccHist56.length > 40) ccHist56.shift();
    ccHistIdx56 = ccHist56.length - 1;
    syncCcHistBtns56();
  };
  const applyModelToCreator56 = (model) => {
    ccApplyingHist56 = true;
    try {
      const next = structuredClone(model);
      ensurePartModel(next);
      d.colours = Array.isArray(next.colours) && next.colours.length >= 4 ? next.colours.slice(0, 4) : d.colours;
      colorInputs.forEach((inp, i) => {
        if (d.colours[i]) inp.value = d.colours[i];
      });
      keys.forEach((k) => {
        d[k] = structuredClone(next[k]);
        const sel = labEl('piece' + k);
        if (sel) sel.selectedIndex = d[k].n;
      });
      syncMoveAndColor();
      renderCatTabs();
      renderCategoryThumbs();
      draw();
    } finally {
      ccApplyingHist56 = false;
    }
    syncCcHistBtns56();
  };

  area.addEventListener('click', () => setTimeout(pushCcHist56, 0));
  area.addEventListener('change', () => setTimeout(pushCcHist56, 0));

  labEl('ccUndo56').onclick = () => {
    if (ccHistIdx56 <= 0) return;
    ccHistIdx56--;
    applyModelToCreator56(ccHist56[ccHistIdx56]);
  };
  labEl('ccRedo56').onclick = () => {
    if (ccHistIdx56 >= ccHist56.length - 1) return;
    ccHistIdx56++;
    applyModelToCreator56(ccHist56[ccHistIdx56]);
  };

  const renderSavedChars56 = () => {
    const listEl = labEl('ccSavedList56');
    if (!listEl) return;
    const list = loadCustomCharacters56();
    listEl.replaceChildren();
    if (!list.length) {
      listEl.innerHTML = '<small class="cc56-empty">No saved custom characters yet.</small>';
      return;
    }
    list.forEach((entry, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'cc56-saved-chip';
      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.textContent = entry.name;
      loadBtn.onclick = () => {
        applyModelToCreator56(entry.model);
        pushCcHist56();
        toast('Loaded character "' + entry.name + '"');
      };
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'cc56-del-btn';
      delBtn.textContent = '×';
      delBtn.title = 'Delete saved character';
      delBtn.onclick = () => {
        const nextList = loadCustomCharacters56();
        nextList.splice(idx, 1);
        saveCustomCharacters56(nextList);
        renderSavedChars56();
      };
      wrap.append(loadBtn, delBtn);
      listEl.append(wrap);
    });
  };
  labEl('ccSaveCustom56').onclick = () => {
    const inp = labEl('ccCustomName56');
    const name = (inp && inp.value ? inp.value : '').trim() || ('Custom ' + (loadCustomCharacters56().length + 1));
    const list = loadCustomCharacters56().filter((x) => x.name.toLowerCase() !== name.toLowerCase());
    list.unshift({ name, model: structuredClone(d), savedAt: Date.now() });
    saveCustomCharacters56(list);
    if (typeof upsertCharacterLibraryItem86 === 'function') {
      upsertCharacterLibraryItem86({ kind: 'generated', name, model: structuredClone(d) });
    }
    if (inp) inp.value = '';
    renderSavedChars56();
    toast('Saved custom character "' + name + '"');
    if (typeof playHankoStamp77 === 'function') playHankoStamp77('保', pickEnJa('Saved', '保存済'));
  };
  labEl('ccCopyRecipe56').onclick = async () => {
    const json = JSON.stringify(d, null, 2);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(json);
        toast('Copied character recipe JSON');
        return;
      }
    } catch {}
    downloadBlob(new Blob([json], { type: 'application/json;charset=utf-8' }), pressName(s, ui.activeIdx) + '_character_recipe.json');
    toast('Downloaded character recipe JSON');
  };
  labEl('ccImportRecipe56').onclick = () => {
    const raw = window.prompt('Paste a Haku Press Character Creator JSON recipe:');
    if (!raw || !raw.trim()) return;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON');
      applyModelToCreator56(parsed);
      pushCcHist56();
      toast('Imported character recipe');
    } catch {
      toast('Could not parse character recipe JSON');
    }
  };
  labEl('ccBatch4Btn56').onclick = async event => {
    const button = event.currentTarget;
    const variants = [];
    const keepBodyOff = d.Body.n === 0;
    const customQty = stickers.some((st) => st.printQty != null);
    for (let v = 0; v < 4; v++) {
      const variant = structuredClone(d);
      for (const k of keys) {
        if (labEl('pin' + k)?.checked) continue;
        if (k === 'Body' && keepBodyOff) continue;
        variant[k].n = k === 'Body'
          ? 1 + Math.floor(Math.random() * (MONSTER_PARTS.Body.length - 1))
          : Math.floor(Math.random() * MONSTER_PARTS[k].length);
      }
      variants.push(variant);
    }
    button.disabled = true;
    let vectors;
    try {
      // Validate every SVG before registering artwork or adding any plate.
      vectors = await Promise.all(variants.map(creatorVector50));
    } catch {
      toast(pickEnJa('Could not prepare all four variants. No seals added.', '原画を準備できません。シールは追加されませんでした。'));
      return;
    } finally {
      button.disabled = false;
    }
    if (!button.isConnected || !labEl('pressLab').open || stickers[ui.activeIdx] !== s) return;
    const plates = variants.map((variant,i) => {
      const assetId = registerArtAsset(vectors[i].data);
      const badgeNum = String(stickers.length + i + 1).padStart(2, '0');
      const plate = makeSticker({
        ...s,
        badgeNum,
        name: badgeNum + ' ' + (s.titleText || 'CHARACTER'),
        printQty: customQty ? 1 : null,
      });
      // A different part recipe is a new character, not just another colourway.
      if (guideFamily49(s) !== guideFamily49({ ...plate, builder20:variant })) {
        Object.assign(plate, {
          monsterProfile43:null, uraInfoMode:'', uraLore:'', uraRumor:'',
          uraHeight:'', uraWeight:'', uraOrigin:'', uraPower:null, uraDefense:null, uraSpeed:null
        });
      }
      applyBuilderHeadToSticker(plate, assetId, variant);
      return plate;
    });
    stickers.push(...plates);
    ui.activeIdx = stickers.length - 1;
    labSave('Added 4 character variants to series');
  };
  renderSavedChars56();
  syncCcHistBtns56();

  part.value = activeCat;
  syncMoveAndColor();
  renderCatTabs();
  renderCategoryThumbs();
  draw();
  return (model, presetIndex) => {
    if (presetIndex != null) area.querySelector('[data-archetype="'+presetIndex+'"]').click();
    else applyModelToCreator56(model);
    pushCcHist56();
  };
}
function renderVectorPanel(area, s) {
  const url = getStickerArtUrl(s);
  if (!isPressSvg(url)) {
    area.innerHTML =
      '<p>Import an SVG with Add Artwork, use Yōkai builder or trace a bitmap in Artwork first.</p>';
    return;
  }
  const root = new DOMParser().parseFromString(
    decodeURIComponent(pressVector(url).data.split(',')[1]),
    'image/svg+xml'
  ).documentElement;
  const pieces = Array.from(root.querySelectorAll('path,circle,ellipse,rect,polygon,polyline,line'));
  const pic = makeLabBlock(
    area,
    'Vector editor',
    '<p>Select a shape on the head or choose its number. Replacement colours affect matching flat fills and strokes.</p><div class="ink-preview-chip" id="inks20"></div><label>Shape <input type="number" min="1" max="' +
      pieces.length +
      '" id="node20" value="1"> / ' +
      pieces.length +
      '</label><div class="lab-row">Fill <input id="fill20" type="color"> Stroke <input id="stroke20" type="color"><label>Width <input type="number" min="0" max="150" step="0.5" id="width20"></label></div><label class="lab-row">X ' +
      makeLabRange('vx20', -250, 250, 0) +
      '</label><label class="lab-row">Y ' +
      makeLabRange('vy20', -250, 250, 0) +
      '</label><label class="lab-row">Scale ' +
      makeLabRange('vs20', 10, 250, 100) +
      '</label><label class="lab-row">Rotation ' +
      makeLabRange('vr20', -180, 180, 0) +
      '</label><button id="hide20">Hide / show</button><button id="reset20">Reset</button><button id="download20">Head SVG</button><button id="apply20" class="primary">Apply artwork</button>'
  );
  const xml = () => new XMLSerializer().serializeToString(root);
  const c = createCanvas(1).getContext('2d');
  function colour(v) {
    c.fillStyle = '#000000';
    c.fillStyle = v || '#000000';
    return c.fillStyle;
  }
  const styles = new Map();
  for (const node of root.querySelectorAll('[fill],[stroke]'))
    for (const k of ['fill', 'stroke']) {
      const v = node.getAttribute(k);
      if (!v || v === 'none') continue;
      const key = colour(v);
      if (!styles.has(key)) styles.set(key, []);
      styles.get(key).push([node, k]);
    }
  const moves = pieces.map((n) => ({ pre: n.getAttribute('transform') || '', vx: 0, vy: 0, vs: 100, vr: 0 }));
  let i = 0;
  const geometry = document.createElement('textarea');
  geometry.setAttribute('aria-label', 'Path coordinates');
  geometry.rows = 3;
  const change = makeLabButton('Update path', () => {
    const d = geometry.value.trim();
    if (!/^[Mm][MmLlHhVvCcSsQqTtAaZzEe0-9.,+\s-]+$/.test(d))
      return showLabError(Error('Enter SVG path data starting with M.'));
    try {
      new Path2D(d);
      pieces[i].setAttribute('d', d);
      choose(i);
    } catch (e) {
      showLabError(e);
    }
  });
  labEl('hide20').before(geometry, change);
  const sel = 'path,circle,ellipse,rect,polygon,polyline,line';
  function draw() {
    pic.innerHTML = xml();
    const live = pic.querySelectorAll(sel);
    live[i]?.setAttribute('style', 'filter:drop-shadow(0px 0px 4px #fa0)');
    bindVectorCurveEditor(pic, pieces[i], live[i], geometry, draw);
    pic.onclick = (e) => {
      const j = Array.prototype.indexOf.call(live, e.target);
      if (j >= 0) choose(j);
    };
  }
  function choose(j) {
    i = j;
    labEl('node20').value = j + 1;
    draw();
    geometry.hidden = change.hidden = pieces[i].localName !== 'path';
    geometry.value = pieces[i].getAttribute('d') || '';
    const el = pieces[i],
      m = moves[i],
      shown = pic.querySelectorAll(sel)[i],
      css = getComputedStyle(shown);
    for (const k of ['fill', 'stroke']) {
      const input = labEl(k + '20');
      input.value = colour(css[k]);
      input.oninput = () => {
        el.setAttribute(k, input.value);
        draw();
      };
    }
    const w = labEl('width20');
    w.value = parseFloat(css.strokeWidth);
    w.oninput = () => {
      el.setAttribute('stroke-width', Number(w.value));
      draw();
    };
    const r = shown.getBBox(),
      cx = r.x + r.width / 2,
      cy = r.y + r.height / 2;
    for (const k of ['vx', 'vy', 'vs', 'vr']) {
      const input = labEl(k + '20');
      input.value = m[k];
      input.oninput = () => {
        m[k] = Number(input.value);
        el.setAttribute(
          'transform',
          `${m.pre} translate(${cx + m.vx} ${cy + m.vy}) rotate(${m.vr}) scale(${m.vs / 100}) translate(${-cx} ${-cy})`
        );
        draw();
      };
    }
  }
  pic.classList.add('vector-preview');
  for (const [colour, nodes] of styles) {
    const input = document.createElement('input');
    input.type = 'color';
    input.value = colour;
    input.title = 'Replace ' + colour;
    input.oninput = () => {
      for (const [n, k] of nodes) n.setAttribute(k, input.value);
      choose(i);
    };
    labEl('inks20').append(input);
  }
  labEl('node20').onchange = (e) =>
    choose(Math.max(0, Math.min(pieces.length - 1, (parseInt(e.target.value) || 1) - 1)));
  labEl('hide20').onclick = () => {
    const el = pieces[i];
    el.getAttribute('display') === 'none'
      ? el.removeAttribute('display')
      : el.setAttribute('display', 'none');
    draw();
  };
  labEl('reset20').onclick = () => renderVectorPanel(area, s);
  labEl('download20').onclick = () => serializeSvgNode(xml(), pressName(s, ui.activeIdx) + '_vector');
  labEl('apply20').onclick = () => applyCustomArt(s, xml());
  choose(0);
}
// Directed grid edges form loops around the alpha silhouette. Ignore interior holes.
function traceAlphaOutline(data, n, padding) {
  const mask = new Uint8Array(n * n),
    edges = new Map();
  for (let i = 0; i < n * n; i++)
    if (data[i * 4 + 3] >= 65) {
      const x = i % n,
        y = Math.floor(i / n);
      for (let j = -padding; j <= padding; j++) {
        const span = Math.floor(Math.sqrt(padding * padding - j * j));
        mask.fill(1, (y + j) * n + x - span, (y + j) * n + x + span + 1);
      }
    }
  const add = (i, j) => {
    if (!edges.has(i)) edges.set(i, []);
    edges.get(i).push(j);
  };
  for (let i = n; i < mask.length - n; i++)
    if (mask[i]) {
      if (!mask[i - n]) add(i, i + 1);
      if (!mask[i + 1]) add(i + 1, i + n + 1);
      if (!mask[i + n]) add(i + 1 + n, i + n);
      if (!mask[i - 1]) add(i + n, i);
    }
  const loops = [];
  while (edges.size) {
    const start = edges.keys().next().value,
      pts = [];
    let i = start,
      area = 0;
    do {
      const list = edges.get(i);
      if (!list) break;
      const j = list.pop();
      if (!list.length) edges.delete(i);
      pts.push([i % n, Math.floor(i / n)]);
      area += (i % n) * Math.floor(j / n) - (j % n) * Math.floor(i / n);
      i = j;
    } while (i !== start);
    if (area > 40) loops.push(pts);
  }
  if (!loops.length) throw Error('No opaque silhouette found.');
  return loops
    .map((a) => {
      const points = a.filter((_, i) => i % 4 === 0);
      const mid = (i) =>
        points[i].map((v, j) => (((v + points[(i + 1) % points.length][j]) * 500) / n).toFixed(2)).join(' ');
      return (
        'M' +
        mid(points.length - 1) +
        points
          .map(
            ([x, y], i) =>
              'Q' + ((x * 1000) / n).toFixed(2) + ' ' + ((y * 1000) / n).toFixed(2) + ' ' + mid(i)
          )
          .join('') +
        'Z'
      );
    })
    .join(' ');
}
function renderCutPanel(area, s) {
  const pic = makeLabBlock(
    area,
    'Contour cut',
    '<p>Standalone die-cut seal. Trace the transparent edge or load a separate flat SVG silhouette. Each disconnected island gets its own cut. Inspect small details before printing.</p><label>Cut margin in mm <input id="pad20" type="number" min="0" max="4" value="1" step=".25"></label><p>Optional cut silhouette</p><input type="file" id="shape20" accept=".svg"><button id="buildCut20">Preview cut</button><button id="cut20" class="primary" disabled>CutContour SVG</button><button id="line20" disabled>Cut only</button>'
  );
  let svg = '',
    line = '';
  async function trace() {
    const source = getStickerArtUrl(s);
    if (!source) throw Error('Add head artwork first.');
    const n = 512,
      mm = getStickerMm(),
      pad = Math.round((n * Math.min(4, Math.max(0, Number(labEl('pad20').value)))) / mm);
    const file = labEl('shape20').files[0],
      im = await loadImageElement(file ? pressVector(svgToDataUrl(await file.text())).data : source);
    const ctx = createCanvas(n).getContext('2d'),
      scale = (n - 2 * pad - 10) / Math.max(im.width, im.height);
    ctx.drawImage(
      im,
      (n - im.width * scale) / 2,
      (n - im.height * scale) / 2,
      im.width * scale,
      im.height * scale
    );
    const d = traceAlphaOutline(ctx.getImageData(0, 0, n, n).data, n, pad),
      side = (1000 * (n - 2 * pad - 10)) / n;
    const body = isPressSvg(source)
      ? pressVector(source).place(side)
      : `<image href="${escXml(source)}" width="${side}" height="${side}" x="${-side / 2}" y="${-side / 2}"/>`;
    const path = `<path id="CutContour" d="${d}" fill="none" stroke="#EC008C" stroke-width="1.5"/>`;
    const wrap = (g) =>
      parseSvgString(g + path).replace('width="1000" height="1000"', `width="${mm}mm" height="${mm}mm"`);
    line = wrap('');
    svg = wrap(`<g transform="translate(500 500)">${body}</g>`);
    pic.innerHTML = svg;
    labEl('message20').textContent = d.split('Z').length - 1 + ' contours · ' + mm + ' mm';
    labEl('cut20').disabled = labEl('line20').disabled = false;
  }
  function refresh() {
    labEl('cut20').disabled = labEl('line20').disabled = true;
    trace().catch(showLabError);
  }
  labEl('pad20').onchange = labEl('shape20').onchange = labEl('buildCut20').onclick = refresh;
  labEl('cut20').onclick = () => serializeSvgNode(svg, pressName(s, ui.activeIdx) + '_die');
  labEl('line20').onclick = () => serializeSvgNode(line, pressName(s, ui.activeIdx) + '_cut');
  refresh();
}

function serial20(n, total, prefix) {
  const pad = Math.max(3, String(total).length);
  return (prefix ? prefix + ' ' : '') + String(n).padStart(pad, '0') + '/' + String(total).padStart(pad, '0');
}
function makeNumberedSticker(s, tag) {
  return { ...s, showPlate: true, plateText: tag };
}
async function renderStickerCanvas(s, size = 800, proof = false) {
  const t = s;
  const raw = renderStickerSVG(t, 'out' + ++pressSequence + '-', {
    includeBackdrop: proof || !ui.exportTransparent,
    includeArt: proof || ui.exportArt,
    widthAttr: size,
    heightAttr: size,
  });
  return svgStringToCanvas(await injectEmbeddedFontsIntoSvg(raw, getStickerFontSpecs(t)), size, size);
}
function drawReleaseLabel(ctx, text, x, y, w, size, col = '#211920', font = 'Georgia', align = 'center') {
  ctx.save();
  ctx.fillStyle = col;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.font = 'bold ' + size + 'px ' + font;
  ctx.fillText(text, x, y, w);
  ctx.restore();
}
function drawCanvasQr(ctx, link, x, y, w) {
  const q = qrcode(0, 'M');
  q.addData(link);
  q.make();
  const count = q.getModuleCount(),
    u = w / (count + 8);
  ctx.fillStyle = 'white';
  ctx.fillRect(x, y, w, w);
  ctx.fillStyle = 'black';
  for (let r = 0; r < count; r++)
    for (let c = 0; c < count; c++)
      if (q.isDark(r, c)) ctx.fillRect(x + (c + 4) * u, y + (r + 4) * u, u + 0.07, u + 0.07);
}
const RELEASE_PRODUCTS = {
  Certificate: [148, 105],
  'Numbered card back': [63, 88],
  'Numbered seal': [0, 0],
  'Collector checklist': [210, 297],
  'Toy catalogue': [210, 297],
  'Toy passport': [126, 88],
  'Hang tag': [50, 85],
  'Thank-you card': [90, 55],
  'Business card': [90, 55],
  'Capsule insert': [110, 65],
  'Lottery ticket': [140, 55],
  'Instruction leaflet': [180, 90],
  'Blind box': [0, 0],
  'Authenticity seal': [38, 38],
};
async function renderReleasePaper(kind, s, opts) {
  const { tag, link, note, page, secret, box } = opts;
  const [w, h, depth] = box;
  const dims =
    kind === 'Blind box'
      ? [2 * (w + depth) + 12, h + 2 * (depth + 12)]
      : kind === 'Numbered seal'
        ? [getStickerMm(), getStickerMm()]
        : RELEASE_PRODUCTS[kind];
  const [W, H] = dims;
  if (kind === 'Numbered card back') {
    const previous = card;
    let raw;
    try {
      card = {
        ...previous,
        footerText: (previous.footerText || '').replace(/\s*[·•-]?\s*EDITION OF\s*_+\s*$/i, ''),
        showEditionBox: true,
        serial20: tag,
        showQr: !!link,
        qrUrl: link,
        qrCaption: link ? 'Edition ' + tag : '',
        qrCenterIcon: 'none',
      };
      raw = renderCardBackSVG('serial-', {
        includeBleed: false,
        includeGuides: false,
        widthAttr: 1488,
        heightAttr: 2079,
      });
    } finally {
      card = previous;
    }
    const svg = await injectEmbeddedFontsIntoSvg(raw, getCardFontSpecs());
    return { c: await svgStringToCanvas(svg, 1488, 2079), dims };
  }
  if (kind === 'Numbered seal')
    return {
      c: await renderStickerCanvas(makeNumberedSticker(s, tag), Number(labEl('selStickerRes').value) || 1024),
      dims,
    };
  const scale = Math.min(300 / 25.4, 4300 / Math.max(W, H)),
    c = createCanvas(Math.round(W * scale), Math.round(H * scale)),
    g = c.getContext('2d');
  g.scale(c.width / W, c.height / H);
  const dark = '#211b20',
    red = '#8f251e',
    cream = '#faf1dc',
    gold = '#ba914d';
  const text = (v, x, y, width, size, ink = dark, font = 'Georgia') =>
    drawReleaseLabel(g, v, x, y, width, size, ink, font);
  function rect(x, y, w, h, fill) {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  }
  function line(x, y, x2, y2, fold = false) {
    g.save();
    g.strokeStyle = fold ? '#3279ad' : '#bf245e';
    g.lineWidth = 0.2;
    g.setLineDash(fold ? [2, 1] : []);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x2, y2);
    g.stroke();
    g.restore();
  }
  function panel(x, y, w, h) {
    rect(x, y, w, h, cream);
    g.strokeStyle = gold;
    g.lineWidth = 0.5;
    g.strokeRect(x + 2, y + 2, w - 4, h - 4);
    rect(x + 3, y + 3, w - 6, Math.min(h * 0.18, 12), dark);
  }
  const brand = card.brandLeft || 'HAKU PRESS',
    name = s.titleText || 'SEAL';
  const seal = await renderStickerCanvas(s, 800, true);
  const stamp = (x, y, k) => g.drawImage(seal, x, y, k, k);
  if (kind === 'Collector checklist' || kind === 'Toy catalogue') {
    panel(0, 0, W, H);
    text(brand, 105, 9, 182, 6, cream);
    text(kind.toUpperCase(), 105, 26, 185, 10, red);
    const list = kind === 'Collector checklist',
      cols = list ? 4 : 2,
      rows = list ? 5 : 3,
      cap = cols * rows,
      tw = 192 / cols,
      th = 244 / rows;
    const slice = stickers.slice(page * cap, (page + 1) * cap);
    for (const [i, st] of slice.entries()) {
      const x = 9 + (i % cols) * tw,
        y = 36 + Math.floor(i / cols) * th,
        k = list ? 31 : 56,
        hide = secret && ['Secret', 'One of one'].includes(st.rarity);
      const art = await renderStickerCanvas(st, 640, true);
      if (hide) {
        rect(x + (tw - k) / 2, y, k, k, dark);
        text('?', x + tw / 2, y + k / 2, k, 16, cream);
      } else g.drawImage(art, x + (tw - k) / 2, y, k, k);
      if (list) {
        g.strokeStyle = dark;
        g.strokeRect(x + 1, y + k + 3, 4, 4);
      }
      text(
        (st.badgeNum || i + 1) + '  ' + (hide ? '???' : st.titleText),
        x + tw / 2 + 2,
        y + k + 5,
        tw - 12,
        list ? 3.6 : 5,
        red
      );
      text(
        [hide ? '' : st.colourway, hide ? '' : getFactionLabel(st), getRarityLabel(st)]
          .filter(Boolean)
          .join(' / '),
        x + tw / 2,
        y + k + 11,
        tw - 4,
        3.1
      );
      if (!list) text(hide ? '' : st.plateText, x + tw / 2, y + k + 17, tw - 5, 3);
    }
    text(
      (note || brand) + '   •   ' + (page + 1) + ' / ' + Math.ceil(stickers.length / cap),
      105,
      287,
      180,
      4
    );
  } else if (kind === 'Blind box') {
    const y = depth + 12;
    let x = 0;
    [w, depth, w, depth].forEach((pw, i) => {
      panel(x, y, pw, h);
      text(i % 2 ? brand : name, x + pw / 2, y + 3 + Math.min(h * 0.18, 12) / 2, pw - 9, 4, cream);
      const size = Math.min(pw - 10, h - 32);
      if (i === 0) stamp(x + 5 + (pw - 10 - size) / 2, y + (h - size) / 2, size);
      if (i === 2) {
        if (link) drawCanvasQr(g, link, x + pw / 2 - 10, y + h / 2 - 10, 20);
        text(note, x + pw / 2, y + h - 21, pw - 6, 3);
      }
      if (i % 2) text(i === 1 ? 'SOFUBI' : s.colourway || name, x + pw / 2, y + h / 2, pw - 5, 4, red);
      text(tag, x + pw / 2, y + h - 9, pw - 8, 3.5);
      if (i) line(x, y, x, y + h, true);
      for (const sign of [-1, 1]) {
        const b = sign < 0 ? y : y + h,
          main = (i === 0 && sign < 0) || (i === 2 && sign > 0);
        const ext = main ? depth : i % 2 ? Math.min(w / 2 - 1, depth) : 0;
        line(x, b, x + pw, b, !!ext);
        if (ext) {
          const end = b + sign * ext;
          line(x, b, x + 1, end);
          line(x + pw, b, x + pw - 1, end);
          line(x + 1, end, x + pw - 1, end, main);
          if (main) {
            line(x + 1, end, x + 4, end + sign * 12);
            line(x + 4, end + sign * 12, x + pw - 4, end + sign * 12);
            line(x + pw - 4, end + sign * 12, x + pw - 1, end);
          }
        }
      }
      x += pw;
    });
    line(0, y, 0, y + h);
    line(x, y, x, y + h, true);
    line(x, y, x + 12, y + 5);
    line(x + 12, y + 5, x + 12, y + h - 5);
    line(x + 12, y + h - 5, x, y + h);
  } else if (kind === 'Authenticity seal') {
    g.fillStyle = dark;
    g.beginPath();
    g.arc(19, 19, 18.9, 0, 7);
    g.fill();
    stamp(9, 6, 20);
    text(brand, 19, 28, 28, 2.4, cream);
    text(tag, 19, 31.5, 20, 2.4, '#ffe17d');
  } else if (kind === 'Hang tag') {
    panel(0, 0, W, H);
    g.fillStyle = 'white';
    g.beginPath();
    g.arc(25, 8, 2.5, 0, 7);
    g.fill();
    text(brand, 25, 20, 42, 4);
    stamp(6, 25, 38);
    text(name, 25, 68, 40, 4, red);
    text(tag, 25, 76, 41, 3);
  } else if (kind === 'Toy passport' || kind === 'Instruction leaflet') {
    const cols = kind === 'Toy passport' ? 2 : 3,
      pw = W / cols;
    for (let i = 0; i < cols; i++) {
      panel(i * pw, 0, pw, H);
      if (i) line(i * pw, 0, i * pw, H, true);
      text(
        [brand, kind === 'Toy passport' ? 'TOY PASSPORT' : 'CARE', 'CONTACT'][i],
        pw * (i + 0.5),
        9,
        pw - 9,
        4,
        cream
      );
    }
    stamp(8, 21, pw - 16);
    text(name, pw / 2, H - 14, pw - 8, 4, red);
    text(tag, pw / 2, H - 8, pw - 6, 3);
    const copy =
      kind === 'Toy passport'
        ? [
            'Sculpt  /  ' + name,
            'Paint  /  ' + (s.colourway || '________'),
            'Maker  /  ' + brand,
            'Edition  /  ' + tag,
            'Date  /  __________',
            note,
          ]
        : [note || 'Care instructions'].flatMap((str) => str.match(/.{1,25}/gu) || []);
    copy.slice(0, 7).forEach((str, i) => text(str, pw * 1.5, 24 + i * 8, pw - 10, 3.2));
    if (cols === 3) {
      if (link) drawCanvasQr(g, link, pw * 2 + 12, 28, 36);
      text(brand, pw * 2.5, 73, pw - 10, 4);
    }
  } else {
    panel(0, 0, W, H);
    const cert = kind === 'Certificate',
      ticket = kind === 'Lottery ticket',
      k = cert ? 55 : H * 0.54;
    text(brand, W / 2, 3 + Math.min(H * 0.18, 12) / 2, W - 12, cert ? 6 : 4, cream);
    stamp(6, cert ? 27 : 17, k);
    const x = (W + 6 + k) / 2,
      room = W - k - 14;
    const heading = {
      Certificate: 'CERTIFICATE OF AUTHENTICITY',
      'Thank-you card': 'THANK YOU',
      'Capsule insert': 'CAPSULE SERIES',
      'Business card': brand,
      'Lottery ticket': 'LOTTERY TICKET',
    }[kind];
    text(heading, x, cert ? 27 : 19, room, cert ? 5 : 3.5, red);
    text(name, x, cert ? 39 : 26, room, cert ? 7 : 4);
    text(kind === 'Business card' ? note : tag, x, cert ? 49 : 33, room, cert ? 5 : 3.5);
    if (cert) {
      text(note, x, 58, room, 3.4);
      text('________________________', x, 73, room, 4);
      text('Artist signature', x, 79, room, 3);
      text(s.colourway || brand, 34, 91, 54, 4, red);
      if (link) drawCanvasQr(g, link, W - 24, H - 23, 18);
    } else {
      text(kind === 'Business card' ? link : note, x, H - 11, room, 3.1);
      if (ticket) {
        line(W - 28, 15, W - 28, H, true);
        text(tag, W - 15, 38, 21, 2.7, red);
      }
    }
  }
  return { c, dims };
}

function renderCoordinatedSuitePanel50(area, s) {
  area.innerHTML = `
    <div class="coord-suite-wrap50">
      <div class="coord-suite-head50">
        <div>
          <h3 class="pressHeading64" data-seal="包">${pickLocaleLabel(['Coordinated Packaging Generator', '一括パッケージ作成', '成套包裝產生器', '成套包装生成器', '일괄 패키지 생성', 'สร้างชุดบรรจุภัณฑ์'])}</h3>
          <p>Generate a complete matching release from one character: sticker &amp; reverse, backing card, header card, Ofuda, certificate of authenticity, collector checklist, edition label, and promotional artwork.</p>
        </div>
        <button type="button" id="btnBackRelease50">← Release Desk</button>
      </div>
      <div class="labTools coord-suite-controls50">
        <label>Colourway <input id="csCol50" class="folio-field" value="${escXml(s.colourway || card.hcColorway || '1ST EDITION')}"></label>
        <label>Serial <input id="csSerial50" type="number" min="1" value="1" style="width:68px"></label>
        <label>Edition <input id="csTotal50" type="number" min="1" value="${Number(s.printQty) || 50}" style="width:74px"></label>
        <label>Prefix <input id="csPrefix50" maxlength="10" placeholder="AP" style="width:70px"></label>
        <label><input id="csSync50" type="checkbox" checked> Sync card, header &amp; Ofuda palette</label>
        <label><input id="csSecrets50" type="checkbox" checked> Hide secret plates on checklist</label>
      </div>
      <div class="labTools">
        <button type="button" id="btnGenSuite50" class="primary">Generate Matching Suite</button>
        <button type="button" id="btnCommitSuite50">Sync Packaging to Studio</button>
        <button type="button" id="btnZipSuite50" class="primary">Export Full Suite ZIP</button>
      </div>
      <div id="coordSuiteGrid50" class="coord-suite-grid50"></div>
    </div>`;
  const readOpts = (commitSync = false) => ({
    colourway: labEl('csCol50').value.trim(),
    serial: Math.max(1, Number(labEl('csSerial50').value) || 1),
    editionTotal: Math.max(1, Number(labEl('csTotal50').value) || 50),
    prefix: labEl('csPrefix50').value.trim(),
    syncPackaging: Boolean(labEl('csSync50').checked),
    hideSecrets: Boolean(labEl('csSecrets50').checked),
    commitSync,
  });
  const renderGrid = () => {
    const suite = generateCoordinatedReleaseSuite50(s, readOpts(false));
    const grid = labEl('coordSuiteGrid50');
    grid.replaceChildren();
    for (const item of suite.items) {
      const cardEl = document.createElement('article');
      cardEl.className = 'coord-suite-card50';
      cardEl.innerHTML =
        '<div class="coord-suite-thumb50">' + item.svg + '</div>' +
        '<div class="coord-suite-meta50"><span>' + escXml(item.label) + '</span><button type="button">SVG</button></div>';
      cardEl.querySelector('button').onclick = () => {
        downloadBlob(new Blob([item.svg], { type: 'image/svg+xml;charset=utf-8' }), item.filename);
      };
      grid.append(cardEl);
    }
  };
  labEl('btnBackRelease50').onclick = () => {
    area.replaceChildren();
    renderReleasePanel(area, s);
  };
  labEl('btnGenSuite50').onclick = renderGrid;
  labEl('btnCommitSuite50').onclick = () => {
    syncCoordinatedPackaging50(s, readOpts(true));
    labSave('Synced backing card, header card & Ofuda to ' + (s.titleText || 'character'));
  };
  labEl('btnZipSuite50').onclick = () => exportCoordinatedReleaseZip50(s, readOpts(false));
  renderGrid();
}

function renderReleasePanel(area, s) {
  const pic = makeLabBlock(
    area,
    'Release desk',
    `<label>Product ${makeLabSelect('product20', Object.keys(RELEASE_PRODUCTS))}</label><div id="serials20"><div class="lab-row"><label>First <input id="first20" type="number" value="1" min="1"></label><label>Last <input id="last20" type="number" value="1" min="1"></label><label>Edition <input id="total20" type="number" value="${Number(s.printQty) || 50}" min="1"></label></div><label>Prefix <input id="prefix20" maxlength="12" placeholder="AP"></label></div>
 <label>Message <textarea id="note20" maxlength="160" placeholder="Artist, release or care details"></textarea></label>
 <label>QR link <input type="url" id="url20" placeholder="https://example.org/{n}"></label>
 <div id="box20" hidden>Inside dimensions in mm<div class="lab-row">${['Width', 'Height', 'Depth'].map((k, i) => `<label>${k} <input type="number" id="box${i}" min="45" max="240" value="${[90, 110, 90][i]}"></label>`).join('')}</div>Pink cut lines · blue folds. Prototype at 100% before production.</div>
 <label id="secrets20"><input type="checkbox" checked id="secret20"> Hide secrets</label><p id="paperSize20"></p>
 <button id="refresh20">Preview</button><button id="pagePNG20">PNG</button><button id="pdf20" class="primary">PDF</button><button id="zip20">Serial ZIP</button><button type="button" id="btnOpenCoordSuite50" class="primary">Coordinated Suite (All 8)</button>`
  );
  pic.classList.add('renderReleasePaper');
  const kind = labEl('product20'),
    size = labEl('paperSize20'),
    status = labEl('message20'),
    btns = area.querySelectorAll('button');
  function sync() {
    const k = kind.value,
      list = ['Collector checklist', 'Toy catalogue'].includes(k);
    labEl('secrets20').hidden = !list;
    labEl('serials20').hidden = list;
    labEl('box20').hidden = k !== 'Blind box';
    labEl('zip20').hidden = !k.startsWith('Numbered');
    labEl('url20').parentElement.hidden = ![
      'Numbered card back',
      'Certificate',
      'Blind box',
      'Instruction leaflet',
      'Business card',
    ].includes(k);
  }
  async function run(mode) {
    const k = kind.value,
      first = +labEl('first20').value,
      last = +labEl('last20').value,
      total = +labEl('total20').value;
    const cap = k === 'Collector checklist' ? 20 : k === 'Toy catalogue' ? 6 : 0;
    const count = cap ? Math.ceil(stickers.length / cap) : last - first + 1;
    if (!cap && (![first, last, total].every(Number.isSafeInteger) || first < 1 || count < 1 || last > total))
      throw Error('Check the first, last and edition numbers.');
    const note = labEl('note20').value,
      link = labEl('url20').parentElement.hidden ? '' : labEl('url20').value.trim(),
      secret = labEl('secret20').checked,
      prefix = labEl('prefix20').value.trim();
    const box = [0, 1, 2].map((i) => Math.max(45, Math.min(240, Number(labEl('box' + i).value))));
    if (link && !/^https?:\/\/\S+$/i.test(link)) throw Error('Use a full web address.');
    const filename = pressName(s, ui.activeIdx) + '_' + k.replaceAll(' ', '_');
    if (mode === 'pdf') await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
    if (mode === 'zip') await ensureLib('JSZip', 'vendor/jszip.min.js');
    const pdf = mode === 'pdf' ? await PDFLib.PDFDocument.create() : null,
      zip = mode === 'zip' ? new JSZip() : null;
    const pages = pdf || zip ? count : 1;
    for (let i = 0; i < pages; i++) {
      if (!pic.isConnected) return;
      const tag = serial20(first + i, total, prefix);
      status.textContent = i + 1 + ' / ' + pages;
      const { c, dims } = await renderReleasePaper(k, s, {
        tag,
        link: link.replaceAll('{n}', String(first + i)),
        note,
        page: i,
        secret,
        box,
      });
      if (!i) {
        pic.replaceChildren(c);
        size.textContent =
          dims.join(' × ') + ' mm · ' + count + ' pages · ' + c.width + ' × ' + c.height + ' px';
      }
      if (mode === 'png') downloadCanvasPng(c, filename);
      if (pdf || zip) {
        const blob = await new Promise((r) => c.toBlob(r));
        if (!blob) throw Error('Image conversion failed.');
        if (zip) zip.file(filename + '_' + String(first + i).padStart(4, '0') + '.png', blob);
        if (pdf) {
          const [width, height] = dims.map((mm) => (mm * 72) / 25.4);
          const img = await pdf.embedPng(await blob.arrayBuffer());
          pdf.addPage([width, height]).drawImage(img, { x: 0, y: 0, width, height });
        }
      }
    }
    if (pdf) downloadBlob(new Blob([await pdf.save()], { type: 'application/pdf' }), filename + '.pdf');
    if (zip) downloadBlob(await zip.generateAsync({ type: 'blob' }), filename + '.zip');
    status.textContent = cap
      ? 'Preview shows the first page. PDF includes all pages.'
      : k === 'Numbered seal'
        ? 'Serial appears on the bottom nameplate. Preview and PNG show the first number.'
        : 'Preview and PNG show the first page. PDF includes the selected run.';
  }
  function go(mode) {
    btns.forEach((b) => (b.disabled = true));
    kind.disabled = true;
    run(mode)
      .catch(showLabError)
      .finally(() => {
        btns.forEach((b) => (b.disabled = false));
        kind.disabled = false;
      });
  }
  kind.onchange = () => {
    sync();
    go('view');
  };
  for (const [id, mode] of Object.entries({
    refresh20: 'view',
    pagePNG20: 'png',
    pdf20: 'pdf',
    zip20: 'zip',
  }))
    labEl(id).onclick = () => go(mode);
  labEl('btnOpenCoordSuite50').onclick = () => { enterLabDetail(area, back => {
    renderCoordinatedSuitePanel50(area, s);
    labEl('btnBackRelease50').onclick = back;
  }, () => { area.replaceChildren(); renderReleasePanel(area, s); }); };
  sync();
  go('view');
}

function installLabShell(open, dlg) {
  const add = (id, map) => {
    const el = labEl(id);
    for (const [k, label] of Object.entries(map))
      if (!Array.from(el.options).some((o) => o.value === k)) el.add(new Option(label, k));
  };
  syncAllPatternMenus();
  add('sDieCutShape', CUSTOM_CUT_SHAPES);
  const sidebar = labEl('studioSidebar'),
    mode = labEl('selWorkspace');
  labEl('compactToolsBar')?.remove();
  const box = document.createElement('section');
  box.id = 'compactToolsBar';
  sidebar.append(box);
  const pref = readStudioPref('workspace', 'Create');
  mode.value = ['Create', 'Studio', 'Production'].includes(pref) ? pref : 'Create';
  labEl('btnLabSearch').onclick = () => open('Search');
  const layerDrawer = labEl('layerDrawer98');
  const layerToggle = labEl('toggleLayers98');
  function expandLayers98(show) {
    if (show) {
      for (const id of ['studioPins','studioTools']) if (labEl(id).getAttribute('aria-expanded') === 'true') labEl(id).click();
    }
    layerDrawer.hidden = !show;
    layerToggle.setAttribute('aria-expanded', String(show));
  }
  layerToggle.onclick = () => expandLayers98(layerDrawer.hidden);
  layerDrawer.onkeydown = e => {
    if (e.key === 'Escape') {
      expandLayers98(false);
      layerToggle.focus();
      e.stopPropagation();
    }
  };
  for (const [id, tab, field] of [
    ['layerTitle98','text','sTitleText'], ['layerArt98','colors','sArtScale'],
    ['layerBorder98','border','sBorderStyle']
  ]) labEl(id).onclick = () => jumpToSidebarControl('sticker', tab, field);
  labEl('addPlate98').onclick = () => labEl('btnAddCard').click();
  // Reparent the original controls so shortcuts and listeners stay attached.
  const phoneTools = labEl('phoneTools73');
  function arrangeTools98(inLab = dlg.open) {
    const search = labEl('btnLabSearch'), layers = labEl('btnLayers'), variations = labEl('explore');
    const shelf = labEl('shelf90'), shuffle = labEl('btnShuffleStyle'), series = labEl('btnSeriesMenu');
    const create = mode.value === 'Create';
    shelf.hidden = create;
    phoneTools.hidden = !phoneHeader73.matches;
    if (phoneHeader73.matches) {
      phoneTools.append(search);
      layerDrawer.append(layers);
      phoneTools.append(variations, shuffle, series, shelf);
    } else {
      labEl('headerViewModes').before(series);
      labEl('headerModeStrip').append(shelf, shuffle);
      if (create) {
        labEl('headerLabGroup').append(variations);
        layerDrawer.append(layers);
        labEl('btnHeaderMenu').before(search);
      }
      else {
        labEl('btnHeaderMenu').before(search);
        shuffle.before(variations);
        layerDrawer.append(layers);
      }
    }
    if (mode.value !== 'Studio') expandLayers98(false);
  }
  phoneHeader73.addEventListener('change', () => {
    for (const menu of document.querySelectorAll('#pressHeader :popover-open')) menu.hidePopover();
    arrangeTools98();
    applyStudioLanguage();
    if (ui.autoFit) requestAnimationFrame(applyFitZoom);
  });
  const tabs = labEl('workspaceTabs').querySelectorAll('button');
  let lastDeskWorkspace = mode.value;
  const deskScroll = new Map();
  const studioPane = labEl('cardPanes').parentElement;
  // Portrait phones use the document for the editor and its sticky preview.
  const scrollHost = name => phoneHeader73.matches ? document.scrollingElement :
    (name === 'Studio' ? studioPane : box);
  const scrollKey75 = name => phoneHeader73.matches ? 'phone-' + name : name;
  let mountedDesk = null;
  let labReturnPos76 = null;
  window._syncWorkspaceForLabOpen = () => {
    arrangeTools98(true);
    if (['Create', 'Studio', 'Production'].includes(mode.value)) {
      lastDeskWorkspace = mode.value;
    }
    const sc = labEl('stageScroll');
    const sidebarScroll = scrollHost(mode.value);
    const activeEl = document.activeElement;
    labReturnPos76 = {
      workspace: mode.value,
      sidebarTop: sidebarScroll ? sidebarScroll.scrollTop : 0,
      stageLeft: sc ? sc.scrollLeft : 0,
      stageTop: sc ? sc.scrollTop : 0,
      autoFit: Boolean(ui.autoFit),
      focusEl: activeEl && activeEl !== document.body && !dlg.contains(activeEl) ? activeEl : null,
    };
    window._lastLabReturnPos76 = labReturnPos76;
    for (const button of tabs)
      button.setAttribute('aria-pressed', String(button.dataset.workspace === 'Lab'));
  };
  window._syncWorkspaceAfterLabClose = () => {
    arrangeTools98(false);
    for (const button of tabs)
      button.setAttribute('aria-pressed', String(button.dataset.workspace === mode.value));
    const snap = labReturnPos76;
    requestAnimationFrame(() => {
      if (dlg.open) return;
      if (snap && snap.workspace === mode.value) {
        const sidebarScroll = scrollHost(mode.value);
        if (sidebarScroll && typeof snap.sidebarTop === 'number') {
          sidebarScroll.scrollTop = snap.sidebarTop;
        }
        const sc = labEl('stageScroll');
        if (sc && !ui.autoFit) {
          sc.scrollLeft = snap.stageLeft || 0;
          sc.scrollTop = snap.stageTop || 0;
        } else if (ui.autoFit) {
          applyFitZoom();
        }
        if (snap.focusEl && snap.focusEl.isConnected && snap.focusEl.offsetParent !== null) {
          try {
            snap.focusEl.focus({ preventScroll: true });
          } catch {}
        }
      } else if (ui.autoFit) {
        applyFitZoom();
      }
    });
  };
  for (const button of tabs)
    button.onclick = () => {
      if (button.dataset.workspace === 'Lab') {
        if (dlg.open && !dlg.classList.contains('production-print')) {
          dlg.close();
        } else {
          open('Home');
        }
        return;
      }
      if (dlg.open) dlg.close();
      if (mode.value !== button.dataset.workspace) {
        mode.value = button.dataset.workspace;
        lastDeskWorkspace = mode.value;
        update();
      }
      if (ui.sidebarCollapsed) labEl('btnToggleSidebar').click();
    };
  // v41.92 — Workspace Memory (zoom, pan position, selections, filters, scroll positions & unsaved drafts)
  const wsMem92 = (window._workspaceMemory92 = window._workspaceMemory92 || {
    desks: {},
    characters: { search: '', savedOnly: false, scope: 'all', folder: '', sort: 'recent', zukanSearch: '', zukanSource: 'all', zukanClass: 'all', scrollTop: 0 },
    assetLib: { tab: 'artwork', search: '', favOnly: false, scrollTop: 0 },
    drafts: { layers: {}, builder: null },
  });
  try {
    const savedSess = sessionStorage.getItem('haku_ws_mem_v92');
    if (savedSess) {
      const parsed = JSON.parse(savedSess);
      if (parsed?.createView) wsMem92.createView = parsed.createView;
      if (parsed && parsed.desks) Object.assign(wsMem92.desks, parsed.desks);
      if (parsed && parsed.characters) Object.assign(wsMem92.characters, parsed.characters);
      if (parsed && parsed.assetLib) Object.assign(wsMem92.assetLib, parsed.assetLib);
    }
  } catch {}
  const saveWsMemSession92 = () => {
    try {
      sessionStorage.setItem(
        'haku_ws_mem_v92',
        JSON.stringify({ desks: wsMem92.desks, characters: wsMem92.characters, assetLib: wsMem92.assetLib, createView: wsMem92.createView })
      );
    } catch {}
  };
  window.saveWorkspaceMemory92 = saveWsMemSession92;

  function captureDeskMemory92(name) {
    if (!name) return;
    const sc = labEl('stageScroll');
    const studioFilter = labEl('inpStudioFilter88');
    const top = scrollHost(name)?.scrollTop || 0;
    deskScroll.set(scrollKey75(name), top);
    wsMem92.desks[name] = {
      scrollTop: top,
      zoom: ui.zoom,
      autoFit: Boolean(ui.autoFit),
      actualZoom: Boolean(ui.actualZoom),
      stageLeft: sc ? sc.scrollLeft : 0,
      stageTop: sc ? sc.scrollTop : 0,
      selectedProduct71: ui.selectedProduct71 || '',
      studioFilter: name === 'Studio' && studioFilter ? studioFilter.value : wsMem92.desks[name]?.studioFilter || '',
    };
    saveWsMemSession92();
  }

  function restoreDeskMemory92(name) {
    const snap = wsMem92.desks[name];
    if (name === 'Studio') {
      const sf = labEl('inpStudioFilter88');
      if (sf && snap && typeof snap.studioFilter === 'string' && sf.value !== snap.studioFilter) {
        sf.value = snap.studioFilter;
        sf.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    if (snap && snap.selectedProduct71) {
      ui.selectedProduct71 = snap.selectedProduct71;
      if (typeof syncSelectedProductHighlight71 === 'function') {
        syncSelectedProductHighlight71(labEl('previewMount'));
      }
    }
    requestAnimationFrame(() => {
      if (snap && !snap.autoFit && Number.isFinite(snap.zoom)) {
        ui.autoFit = false;
        ui.actualZoom = Boolean(snap.actualZoom);
        updateZoom(snap.zoom, false);
        requestAnimationFrame(() => {
          const sc = labEl('stageScroll');
          if (sc) {
            sc.scrollLeft = snap.stageLeft || 0;
            sc.scrollTop = snap.stageTop || 0;
          }
        });
      } else if (ui.autoFit) {
        applyFitZoom();
      }
    });
  }

  function update() {
    // Save before replaceChildren() resets the shared Create/Production scroller.
    if (mountedDesk) captureDeskMemory92(mountedDesk);
    mountedDesk = mode.value;
    renderDesk();
    scrollHost(mountedDesk).scrollTop = deskScroll.get(scrollKey75(mountedDesk)) || 0;
    restoreDeskMemory92(mountedDesk);
  }
  function renderDesk() {
    if (['Create', 'Studio', 'Production'].includes(mode.value)) {
      lastDeskWorkspace = mode.value;
    }
    for (const button of tabs)
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.workspace === (dlg.open ? (dlg.classList.contains('production-print') ? 'Production' : 'Lab') : mode.value))
      );
    box.teardownCreateSteps?.();
    box.replaceChildren();
    const prevWorkspace42 = document.body.dataset.workspace;
    sidebar.classList.toggle('compactToolsBar', mode.value !== 'Studio');
    document.body.dataset.workspace = mode.value;
    document.getElementById('sidebarResizer')?.restoreWidth?.();
    arrangeTools98();
    if (mode.value === 'Studio' && prevWorkspace42 === 'Create') {
      ui.mode = 'kit';
      ui.sidebarPanel = 'sticker';
      ui.selectedProduct71 = 'sticker';
    }
    if (mode.value === 'Create' && prevWorkspace42 !== 'Create') {
      ui.mode = box.dataset.lastStep === '2' ? 'sticker-back' : createPreviewMode();
      ui.selectedProduct71 = 'sticker';
      ui.stickerGrid = ui.stickerCompare = false;
    }
    syncModeUI();
    renderStage();
    writeStudioPref('workspace', mode.value);
    if (prevWorkspace42 && prevWorkspace42 !== mode.value && (prevWorkspace42 === 'Create' || mode.value === 'Create')) {
      if (ui.stickerBleed || ui.stickerGuides || card.showGuides || ui.cropMarks) renderStage();
      if (mode.value !== 'Create' && ui.showRulers && typeof syncStageRulerScale === 'function') {
        requestAnimationFrame(() => syncStageRulerScale(ui.zoom / 100));
      }
    }
    if (mode.value === 'Studio') return;
    if (mode.value === 'Create') {
      mountCreateSidebar(box, open);
      return;
    }
    box.innerHTML = '';
    const head = document.createElement('h3');
    head.textContent = 'Production';
    head.className = 'productionTitle64';
    const guide = makeLabButton(pickEnJa('Guided export','書き出しガイド'), () => window.openExportWizard94());
    guide.insertAdjacentHTML('beforeend', ' <span class="yabane" aria-hidden="true"></span>');
    guide.id = 'btnProdExportWizard';
    guide.className = 'prod-primary-btn';
    box.append(head, guide);

    const spec = document.createElement('div');
    spec.id = 'prodSpecSummary';
    spec.className = 'prod-spec-card';
    const fillProdSpec = () => {
      const el = document.getElementById('prodSpecSummary');
      if (!el) return;
      const stMm = typeof getStickerMm === 'function' ? getStickerMm() : 48;
      const choke = typeof ui.chokeMm === 'number' ? ui.chokeMm.toFixed(2) : '0.20';
      const shop = ui.printShopPreset && ui.printShopPreset !== 'custom' ? ui.printShopPreset : 'Standard';
      const hcD = typeof getHeaderCardDims === 'function' ? getHeaderCardDims() : { w: 100, h: 80 };
      const ofD = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
      const bxD = typeof getTuckBoxDims99 === 'function' ? getTuckBoxDims99(card) : { w: 100, d: 100, h: 100 };
      el.innerHTML = `
        <div class="prod-spec-row"><span>${escXml(tUi('Plates'))}</span><strong>${stickers.length} × ${stMm}mm</strong></div>
        <div class="prod-spec-row"><span>${escXml(tUi('Bleed / Choke'))}</span><strong>${ui.stickerBleed ? '2mm' : tUi('Trim')} · ${choke}mm</strong></div>
        <div class="prod-spec-row"><span>${escXml(tUi('Packaging'))}</span><strong>${tUi('Hdr')} ${hcD.w}×${hcD.h} · ${tUi('Ofuda')} ${ofD.w}×${ofD.h} · ${tUi('Box')} ${bxD.w}×${bxD.d}×${bxD.h}mm</strong></div>
        <div class="prod-spec-row"><span>${escXml(tUi('Profile'))}</span><strong>${escXml(shop)}</strong></div>
      `;
      if (typeof window._refreshProdCostEstimator === 'function') window._refreshProdCostEstimator();
    };
    window._refreshProdSpecSummary = fillProdSpec;
    box.append(spec);
    fillProdSpec();

    // Quick Prepress Layer Inspection toggles (v40.60)
    const layerBar = document.createElement('div');
    layerBar.id = 'prodLayerInspectBar';
    layerBar.className = 'prod-layer-bar';
    // Delegate to the Studio checkbox so every entry point has identical history.
    const mkLayerToggle = (id, source, key) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = id;
      button.className = 'prod-layer-pill';
      button.textContent = I18N_ID_MAP[id] ? pickLocaleLabel(I18N_ID_MAP[id]) : 'CutContour';
      button.setAttribute('aria-pressed', String(!!ui[key]));
      button.onclick = () => {
        const control = document.getElementById(source);
        control.checked = !ui[key];
        control.dispatchEvent(new Event('change', { bubbles: true }));
        syncAllControls();
      };
      return button;
    };
    layerBar.append(
      mkLayerToggle('btnProdLayerWhite', 'chkPreviewWhiteMask', 'previewWhiteMask'),
      mkLayerToggle('btnProdLayerCut', 'chkCutContourSticker', 'cutContour'),
      mkLayerToggle('btnProdLayerCrops', 'chkCardCropMarks', 'cropMarks')
    );
    box.append(layerBar);

    // Compact collapsible Commercial Print Guide (v42.41 — read-only educational previews)
    const eduDet = document.createElement('details');
    eduDet.id = 'prodPrintEduCard41';
    eduDet.className = 'prod-edu-card41';
    eduDet.innerHTML =
      `<summary>${escXml(pickEnJa('Print Guide · 印刷の仕組み (10)', '印刷の仕組みガイド (10項目)'))}</summary>` +
      `<div class="prod-edu-body41">` +
        `<p class="prod-edu-intro41">${escXml(pickEnJa(
          'Visual prepress demos on your active seal. Previews are approximate and never alter your production settings.',
          '現在のシールを使って白版・塗り足し・カット線などを視覚的に確認できます（設定は変更されません）。'
        ))}</p>` +
        `<div class="prod-edu-chips41">` +
          [
            ['bleed-trim', 'Bleed & Trim', '塗り足し'],
            ['safe-area', 'Safe Area', '安全領域'],
            ['white-underbase', 'White Ink', '白版'],
            ['choke', 'Choke', 'チョーク'],
            ['foil-knockout', 'Foil Knockout', '箔抜き'],
            ['cut-contour', 'CutContour', 'カット線'],
            ['registration', 'Registration', '版ズレ'],
            ['transparent-opaque', 'Opaque vs Clear', '透過・不透明'],
          ]
            .map(([tid, en, ja]) => `<button type="button" class="prod-edu-chip41" data-edu-topic="${tid}">${escXml(pickEnJa(en, ja))}</button>`)
            .join('') +
        `</div>` +
        `<button type="button" id="btnOpenPrintGuide41" class="prod-edu-open41">${escXml(pickEnJa('Open Interactive Print Guide (10)', '印刷ガイドを開く（全10項目）'))} <span class="yabane" aria-hidden="true"></span></button>` +
      `</div>`;
    eduDet.querySelectorAll('[data-edu-topic]').forEach((btn) => {
      btn.onclick = () => window.openPrintEducationStudio41?.(btn.dataset.eduTopic, btn);
    });
    const eduOpenBtn = eduDet.querySelector('#btnOpenPrintGuide41');
    if (eduOpenBtn) eduOpenBtn.onclick = () => window.openPrintEducationStudio41?.('bleed-trim', eduOpenBtn);
    box.append(eduDet);

    // Quick Paper Usage & Print Cost Estimator with live currency & plate reactivity (v40.65)
    const costDet = document.createElement('details');
    costDet.id = 'prodCostEstimator';
    costDet.className = 'prod-cost-card';
    costDet.innerHTML = `<summary>Sheet &amp; Cost Estimator</summary>
      <div class="prod-cost-grid prod-cost-grid-3">
        <label>Qty / plate <input id="inpCostQty" type="number" min="1" max="5000" value="50"></label>
        <label>Sheet cost <input id="inpCostSheet" type="number" min="0.1" max="50000" step="0.25" value="4.50"></label>
        <label>Currency <select id="selCostCurrency"><option value="AUD">AUD $</option><option value="USD">USD $</option><option value="JPY">JPY ¥</option><option value="EUR">EUR €</option></select></label>
      </div>
      <output id="outProdCost" aria-live="polite"></output>`;
    const curSel = costDet.querySelector('#selCostCurrency');
    const savedCur = typeof readStudioPref === 'function' ? readStudioPref('costCurrency', 'AUD') : 'AUD';
    if (curSel && ['AUD', 'USD', 'JPY', 'EUR'].includes(savedCur)) curSel.value = savedCur;
    const fmtMoney = (amt, cur) => {
      const sym = cur === 'JPY' ? '¥' : cur === 'EUR' ? '€' : cur === 'AUD' ? 'A$' : '$';
      return cur === 'JPY' ? `${sym}${Math.round(amt).toLocaleString()}` : `${sym}${amt.toFixed(2)}`;
    };
    const updateCostEst = () => {
      const qty = Math.max(1, parseInt(costDet.querySelector('#inpCostQty').value, 10) || 50);
      const sheetCost = Math.max(0, parseFloat(costDet.querySelector('#inpCostSheet').value) || 0);
      const cur = (curSel && curSel.value) || 'AUD';
      const stMm = typeof getStickerMm === 'function' ? getStickerMm() : 48;
      const perA4 = stMm >= 60 ? 12 : stMm >= 52 ? 15 : 20;
      const totalStickers = qty * stickers.length;
      const sheets = Math.ceil(totalStickers / perA4);
      const totalCost = sheets * sheetCost;
      const perUnit = totalCost / Math.max(1, totalStickers);
      const cardSheets = Math.ceil(totalStickers / 9);
      const ofD = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
      const fitOf = (pw, ph) =>
        Math.max(1, Math.floor((pw - 18 + 5) / (ofD.w + 5))) * Math.max(1, Math.floor((ph - 18 + 5) / (ofD.h + 5)));
      const ofPerA4 = Math.max(fitOf(210, 297), fitOf(297, 210));
      const ofSheets = Math.ceil(totalStickers / ofPerA4);
      const amount = fmtMoney(totalCost, cur), unit = fmtMoney(perUnit, cur);
      costDet.querySelector('#outProdCost').textContent = pickLocaleLabel([
        `${totalStickers} seals (${stickers.length} plates × ${qty}) → ${sheets} A4 sheets (${perA4}/sheet) · Est. ${fmtMoney(totalCost, cur)} (${fmtMoney(perUnit, cur)}/ea) · Cards: ${cardSheets} A4 · Ofuda: ${ofSheets} A4 (${ofPerA4}/sheet)`,
        `シール${totalStickers}枚（${stickers.length}種×${qty}枚）→ A4用紙${sheets}枚（各${perA4}面）・概算${amount}（1枚${unit}）・台紙 A4 ${cardSheets}枚・お札 A4 ${ofSheets}枚（各${ofPerA4}面）`,
        `貼紙 ${totalStickers} 張（${stickers.length} 款 × ${qty}）→ A4 ${sheets} 張（每張 ${perA4} 枚）· 估算 ${amount}（每枚 ${unit}）· 背卡 A4 ${cardSheets} 張 · 御札 A4 ${ofSheets} 張（每張 ${ofPerA4} 枚）`,
        `贴纸 ${totalStickers} 张（${stickers.length} 款 × ${qty}）→ A4 ${sheets} 张（每张 ${perA4} 枚）· 估算 ${amount}（每枚 ${unit}）· 背卡 A4 ${cardSheets} 张 · 御札 A4 ${ofSheets} 张（每张 ${ofPerA4} 枚）`,
        `스티커 ${totalStickers}개 (${stickers.length}종 × ${qty}) → A4 ${sheets}장 (장당 ${perA4}개) · 예상 ${amount} (개당 ${unit}) · 카드 A4 ${cardSheets}장 · 부적 A4 ${ofSheets}장 (장당 ${ofPerA4}개)`,
        `สติกเกอร์ ${totalStickers} ดวง (${stickers.length} แบบ × ${qty}) → A4 ${sheets} แผ่น (${perA4} ดวง/แผ่น) · ประมาณ ${amount} (${unit}/ดวง) · การ์ด A4 ${cardSheets} แผ่น · ยันต์ A4 ${ofSheets} แผ่น (${ofPerA4} ชิ้น/แผ่น)`
      ]);
    };
    costDet.querySelector('#inpCostQty').oninput = updateCostEst;
    costDet.querySelector('#inpCostSheet').oninput = updateCostEst;
    if (curSel) {
      curSel.onchange = () => {
        if (typeof writeStudioPref === 'function') writeStudioPref('costCurrency', curSel.value);
        updateCostEst();
      };
    }
    window._refreshProdCostEstimator = updateCostEst;
    updateCostEst();
    box.append(costDet);

    let chapter = 0;
    const addGroup = (title, items) => {
      const grp = document.createElement('div');
      grp.className = 'prod-group';
      const lbl = document.createElement('span');
      lbl.className = 'prod-group-lbl';
      lbl.dataset.chapter = ['壱', '弐', '参', '肆'][chapter++] || '印';
      lbl.textContent = title;
      const grid = document.createElement('div');
      grid.className = 'prod-group-grid';
      for (const el of items) grid.append(el);
      grp.append(lbl, grid);
      box.append(grp);
    };

    const btnRelease = makeLabButton('Release ZIP', () => labEl('btnExpReleaseKit2').click());
    const btnSocialKit = Object.assign(makeLabButton('Social Launch Kit', () => exportSocialLaunchKitZip()), { id: 'btnProdSocialKit' });
    btnRelease.classList.add('prod-primary-btn');

    addGroup('Pre-Flight & Proofing', [
      makeLabButton('Preflight', () => labEl('btnPreflightCheck2').click()),
      Object.assign(makeLabButton('Print check', () => open('Print check')), { id: 'btnProdPrintCheck' }),
      Object.assign(makeLabButton('ICC proof', () => open('ICC proof')), { id: 'btnProdPrintProof' }),
      Object.assign(makeLabButton('Calibrate 1:1', () => window.openCalibrateModal?.()), { id: 'btnOpenCalibrate11' }),
      makeLabButton('History', () => open('History')),
    ]);
    addGroup('Cut & Print Files', [
      Object.assign(makeLabButton('Print run', () => open('Print run')), { id: 'btnProdPrintRun' }),
      makeLabButton('Cuts', () => open('Cuts')),
      Object.assign(makeLabButton('Box Dieline Studio', () => window.openBoxStudio99?.()), { id: 'btnProdBoxStudio' }),
      Object.assign(makeLabButton('Ofuda Gang PDF', () => labEl('btnExpGangOfudaPdf')?.click()), { id: 'btnProdGangOfuda' }),
      Object.assign(makeLabButton('Mirrored Backs PDF', () => labEl('btnExpGangStickerBacksPdf')?.click()), { id: 'btnProdGangBacks' }),
      makeLabButton('Releases', () => open('Releases')),
      btnRelease,
    ]);
    addGroup('Launch & Sharing', [btnSocialKit, Object.assign(makeLabButton('Copy Style Link', () => labEl('btnCopyStyleLink')?.click()), { id: 'btnProdStyleLink' })]);
    addGroup(
      'Export Shortcuts',
      [
        ['Seal exports', '[data-stab="export"]'],
        ['Card exports', '[data-ctab="cexport"]'],
        ['Ofuda & Header', '[data-ctab="header"]'],
      ].map(([name, id]) =>
        makeLabButton(name, () => {
          mode.value = 'Studio';
          update();
          labEl(name.startsWith('Seal') ? 'btnSideSticker' : 'btnSideCard').click();
          document.querySelector(id).click();
        })
      )
    );
  }
  mode.onchange = update;
  update();
  document.querySelector('#sDieCutShape').after(makeLabButton('Contour cut', () => open('Cuts')));
  observeLabLocale(dlg);
}
let motionTiltHandler = null;
async function toggleMotionTilt() {
  if (motionTiltHandler) {
    window.removeEventListener('deviceorientation', motionTiltHandler);
    motionTiltHandler = null;
    document.querySelectorAll('.toggleMotionTilt').forEach((el) => {
      el.classList.remove('toggleMotionTilt');
      el.style.removeProperty('--holo-px');
      el.style.removeProperty('--holo-py');
    });
    labEl('labChoice').textContent = 'Motion off';
    return;
  }
  try {
    if (!window.isSecureContext || !window.DeviceOrientationEvent)
      throw Error('Use HTTPS on a phone with motion sensors.');
    if (
      DeviceOrientationEvent.requestPermission &&
      (await DeviceOrientationEvent.requestPermission()) !== 'granted'
    )
      throw Error('Motion access declined');
    let base;
    motionTiltHandler = (e) => {
      if (e.beta == null || e.gamma == null) return;
      base ??= e.beta;
      document.querySelectorAll('#previewMount [data-holo-interactive]').forEach((el) => {
        el.classList.add('toggleMotionTilt');
        for (const [k, n] of [
          ['x', e.gamma],
          ['y', e.beta - base],
        ])
          el.style.setProperty('--holo-p' + k, Math.min(1, Math.max(-1, n / 35)));
      });
    };
    window.addEventListener('deviceorientation', motionTiltHandler);
    labEl('labChoice').textContent =
      'Motion on · choose a stock and tilt your phone. Tap Motion tilt again to stop.';
  } catch (e) {
    labEl('labChoice').textContent = e.message;
  }
}
// === v41.81 — Physical Print Calibration & ICC Colour Management ===
const BUILT_IN_PRESS_PROFILES81 = {
  'japan-coated': {
    id: 'japan-coated',
    en: 'Japan Color 2001 Coated (Offset / Gloss)',
    ja: 'Japan Color 2001 Coated（コート紙・光沢）',
    tacLimit: 320,
    dotGain: 0.14,
    gcr: 0.72,
    chroma: 0.92,
    paperWhite: [251, 249, 244],
    dmax: 14,
  },
  'japan-uncoated': {
    id: 'japan-uncoated',
    en: 'Japan Color Uncoated / Washi Stock',
    ja: 'Japan Color 非塗工・和紙用紙',
    tacLimit: 260,
    dotGain: 0.21,
    gcr: 0.82,
    chroma: 0.78,
    paperWhite: [246, 239, 224],
    dmax: 32,
  },
  fogra39: {
    id: 'fogra39',
    en: 'ISO Coated v2 (FOGRA39 · EU Offset)',
    ja: 'ISO Coated v2（FOGRA39・欧州コート）',
    tacLimit: 330,
    dotGain: 0.13,
    gcr: 0.70,
    chroma: 0.93,
    paperWhite: [252, 251, 248],
    dmax: 12,
  },
  'swop-v2': {
    id: 'swop-v2',
    en: 'US Web Coated SWOP v2 (Sticker Shops)',
    ja: 'US Web Coated SWOP v2（海外シール印刷）',
    tacLimit: 300,
    dotGain: 0.16,
    gcr: 0.75,
    chroma: 0.88,
    paperWhite: [249, 247, 242],
    dmax: 18,
  },
  'uv-foil': {
    id: 'uv-foil',
    en: 'UV LED Digital on Foil + White Base',
    ja: 'UVデジタル印刷（ホロ箔＋白版）',
    tacLimit: 280,
    dotGain: 0.10,
    gcr: 0.68,
    chroma: 0.96,
    paperWhite: [253, 253, 252],
    dmax: 16,
  },
};

const ICC_RENDERING_INTENTS81 = [
  { id: 0, key: 'perceptual', en: 'Perceptual (Photographic)', ja: '知覚的（写真・グラデ向け）' },
  { id: 1, key: 'relative', en: 'Relative Colorimetric (Print Match)', ja: '相対的な色域を維持（標準校正）' },
  { id: 2, key: 'saturation', en: 'Saturation (Vivid Graphics)', ja: '彩度優先（グラフィック向け）' },
  { id: 3, key: 'absolute', en: 'Absolute Colorimetric (Paper White)', ja: '絶対的な色域を維持（紙白再現）' },
];

function getPrintCalibrationPrefs81() {
  const def = {
    profileKey: 'japan-coated',
    intent: 1,
    bpc: true,
    measuredX: 100,
    measuredY: 100,
    scaleX: 1,
    scaleY: 1,
  };
  const saved = typeof readStudioPref === 'function' ? readStudioPref('printCal81', null) : null;
  if (!saved || typeof saved !== 'object') return def;
  return {
    profileKey: BUILT_IN_PRESS_PROFILES81[saved.profileKey] ? saved.profileKey : def.profileKey,
    intent: [0, 1, 2, 3].includes(Number(saved.intent)) ? Number(saved.intent) : def.intent,
    bpc: saved.bpc !== false,
    measuredX: Number(saved.measuredX) > 10 ? Number(saved.measuredX) : 100,
    measuredY: Number(saved.measuredY) > 10 ? Number(saved.measuredY) : 100,
    scaleX: Number(saved.scaleX) > 0.5 && Number(saved.scaleX) < 1.5 ? Number(saved.scaleX) : 1,
    scaleY: Number(saved.scaleY) > 0.5 && Number(saved.scaleY) < 1.5 ? Number(saved.scaleY) : 1,
  };
}

function savePrintCalibrationPrefs81(patch) {
  const next = { ...getPrintCalibrationPrefs81(), ...(patch || {}) };
  if (typeof writeStudioPref === 'function') writeStudioPref('printCal81', next);
  return next;
}

function rgbToProfileCmyk81(r, g, b, profile, intent = 1, bpc = true) {
  const p = profile || BUILT_IN_PRESS_PROFILES81['japan-coated'];
  let rn = r / 255;
  let gn = g / 255;
  let bn = b / 255;

  // Apply intent-driven chroma compression before separation
  const lum = 0.299 * rn + 0.587 * gn + 0.114 * bn;
  const intentChroma =
    intent === 0 ? p.chroma * 0.96 : intent === 2 ? Math.min(0.99, p.chroma * 1.05) : p.chroma;
  rn = Math.max(0, Math.min(1, lum + (rn - lum) * intentChroma));
  gn = Math.max(0, Math.min(1, lum + (gn - lum) * intentChroma));
  bn = Math.max(0, Math.min(1, lum + (bn - lum) * intentChroma));

  // Neon cyan / electric blue / bright green CMYK gamut roll-off
  const mx = Math.max(rn, gn, bn);
  const mn = Math.min(rn, gn, bn);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  if (sat > 0.68) {
    const excess = (sat - 0.68) * (1 - p.chroma * 0.65);
    rn = rn + (lum - rn) * excess;
    gn = gn + (lum - gn) * excess;
    bn = bn + (lum - bn) * excess;
  }

  let c = 1 - rn;
  let m = 1 - gn;
  let y = 1 - bn;
  const kRaw = Math.min(c, m, y);
  const k = Math.max(0, Math.min(1, Math.pow(kRaw, 1.15) * p.gcr));
  const denom = 1 - kRaw * p.gcr;
  if (denom > 0.001) {
    c = Math.max(0, Math.min(1, (c - kRaw * p.gcr) / denom));
    m = Math.max(0, Math.min(1, (m - kRaw * p.gcr) / denom));
    y = Math.max(0, Math.min(1, (y - kRaw * p.gcr) / denom));
  } else {
    c = m = y = 0;
  }

  // Enforce profile TAC ceiling gently when separating
  const tac = (c + m + y + k) * 100;
  const maxAllowed = p.tacLimit + 18;
  if (tac > maxAllowed) {
    const scale = (maxAllowed - k * 100) / Math.max(1, (c + m + y) * 100);
    c = Math.max(0, Math.min(1, c * scale));
    m = Math.max(0, Math.min(1, m * scale));
    y = Math.max(0, Math.min(1, y * scale));
  }

  // Simulate reverse CMYK -> sRGB proof with paper dot gain & substrate white
  const gain = (v) => Math.max(0, Math.min(1, v + p.dotGain * v * (1 - v)));
  const cg = gain(c);
  const mg = gain(m);
  const yg = gain(y);
  const kg = gain(k);

  const pw = intent === 3 ? p.paperWhite : [255, 255, 255];
  const floor = bpc ? p.dmax * 0.65 : p.dmax;
  const pr = Math.round(floor + (pw[0] - floor) * (1 - cg * 0.94) * (1 - kg * 0.95));
  const pg = Math.round(floor + (pw[1] - floor) * (1 - mg * 0.92 - cg * 0.08) * (1 - kg * 0.95));
  const pb = Math.round(floor + (pw[2] - floor) * (1 - yg * 0.9 - mg * 0.08) * (1 - kg * 0.95));

  return {
    c: Math.round(c * 255),
    m: Math.round(m * 255),
    y: Math.round(y * 255),
    k: Math.round(k * 255),
    cPct: Math.round(c * 100),
    mPct: Math.round(m * 100),
    yPct: Math.round(y * 100),
    kPct: Math.round(k * 100),
    tac: Math.round((c + m + y + k) * 100),
    proofR: Math.max(0, Math.min(255, pr)),
    proofG: Math.max(0, Math.min(255, pg)),
    proofB: Math.max(0, Math.min(255, pb)),
  };
}

function analyzeHexForPress81(hex, profileKey = 'japan-coated', intent = 1, bpc = true) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  const p = BUILT_IN_PRESS_PROFILES81[profileKey] || BUILT_IN_PRESS_PROFILES81['japan-coated'];
  if (!m) return { hex: '#1C1C1C', proofHex: '#1C1C1C', cPct: 0, mPct: 0, yPct: 0, kPct: 90, tac: 90, delta: 0, status: 'ok' };
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const res = rgbToProfileCmyk81(r, g, b, p, intent, bpc);
  const delta = Math.round(Math.sqrt((r - res.proofR) ** 2 + (g - res.proofG) ** 2 + (b - res.proofB) ** 2) / 4.41);
  const toH = (v) => v.toString(16).padStart(2, '0');
  const proofHex = `#${toH(res.proofR)}${toH(res.proofG)}${toH(res.proofB)}`.toUpperCase();
  const overTac = res.tac > p.tacLimit;
  const outGamut = delta > 14;
  return {
    hex: '#' + m[1].toUpperCase(),
    proofHex,
    cPct: res.cPct,
    mPct: res.mPct,
    yPct: res.yPct,
    kPct: res.kPct,
    tac: res.tac,
    delta,
    overTac,
    outGamut,
    status: overTac || outGamut ? 'warn' : 'ok',
  };
}

function createBuiltInPressCms81(profileKey = 'japan-coated', intent = 1, bpc = true) {
  const profile = BUILT_IN_PRESS_PROFILES81[profileKey] || BUILT_IN_PRESS_PROFILES81['japan-coated'];
  return {
    name: profile.en,
    convert(c, limit, overlay, output, channelView = 'composite') {
      const g = c.getContext('2d', { willReadFrequently: true });
      const pixels = g.getImageData(0, 0, c.width, c.height);
      const a = pixels.data;
      let max = 0;
      let over = 0;
      let total = 0;
      let shift = 0;
      for (let pos = 0; pos < a.length; pos += 4) {
        if (!a[pos + 3]) continue;
        const r = a[pos];
        const gr = a[pos + 1];
        const bl = a[pos + 2];
        const sep = rgbToProfileCmyk81(r, gr, bl, profile, intent, bpc);
        if (output) {
          const k = (pos / 4) * 5;
          output[k] = sep.c;
          output[k + 1] = sep.m;
          output[k + 2] = sep.y;
          output[k + 3] = sep.k;
          output[k + 4] = a[pos + 3];
        }
        total++;
        max = Math.max(sep.tac, max);
        if (sep.tac > limit) over++;
        const delta = Math.max(Math.abs(r - sep.proofR), Math.abs(gr - sep.proofG), Math.abs(bl - sep.proofB));
        if (delta > 30) shift++;

        if (channelView === 'c') {
          a[pos] = 255 - sep.c;
          a[pos + 1] = 255;
          a[pos + 2] = 255;
        } else if (channelView === 'm') {
          a[pos] = 255;
          a[pos + 1] = 255 - sep.m;
          a[pos + 2] = 255;
        } else if (channelView === 'y') {
          a[pos] = 255;
          a[pos + 1] = 255;
          a[pos + 2] = 255 - sep.y;
        } else if (channelView === 'k') {
          const kv = 255 - sep.k;
          a[pos] = kv;
          a[pos + 1] = kv;
          a[pos + 2] = kv;
        } else if (channelView === 'tac') {
          const ratio = Math.min(1, sep.tac / Math.max(100, limit));
          if (sep.tac > limit) {
            a[pos] = 255;
            a[pos + 1] = 0;
            a[pos + 2] = 150;
          } else {
            a[pos] = Math.round(40 + ratio * 210);
            a[pos + 1] = Math.round(200 - ratio * 150);
            a[pos + 2] = Math.round(220 - ratio * 190);
          }
        } else if (overlay === 1 && sep.tac > limit) {
          a[pos] = 255;
          a[pos + 1] = 0;
          a[pos + 2] = 160;
        } else if (overlay === 2 && delta > 30) {
          a[pos] = 0;
          a[pos + 1] = 245;
          a[pos + 2] = 255;
        } else {
          a[pos] = sep.proofR;
          a[pos + 1] = sep.proofG;
          a[pos + 2] = sep.proofB;
        }
      }
      g.putImageData(pixels, 0, 0);
      return {
        maxInkPercent: +max.toFixed(1),
        overLimitPixels: over,
        shiftedPixels: shift,
        printedPixels: total,
      };
    },
    close() {},
  };
}

async function loadIccProfile(file, intent = 1, bpc = true) {
  if (!file) throw Error('Choose a CMYK printer profile first.');
  const data = new Uint8Array(await file.arrayBuffer());
  if (
    data.length < 128 ||
    String.fromCharCode(...data.slice(16, 20)) !== 'CMYK' ||
    String.fromCharCode(...data.slice(36, 40)) !== 'acsp'
  )
    throw Error('Choose a CMYK ICC or ICM output profile.');
  await ensureLib('loadColourEngine', 'js/colour-engine.js');
  const { engine: m, rgb, cmyk } = await window.loadColourEngine();
  const ptr = m._malloc(data.length);
  if (!ptr) throw Error('Not enough memory for this profile.');
  m.HEAPU8.set(data, ptr);
  const profile = m._cmsOpenProfileFromMem(ptr, data.length),
    srgb = m.cmsCreate_sRGBProfile();
  m._free(ptr);
  if (!profile) throw Error('Cannot read this ICC profile.');
  const flags = bpc ? 0x2000 : 0; // cmsFLAGS_BLACKPOINTCOMPENSATION
  const safeIntent = [0, 1, 2, 3].includes(Number(intent)) ? Number(intent) : 1;
  const forward = m.cmsCreateTransform(srgb, rgb, profile, cmyk, safeIntent, flags),
    back = m.cmsCreateTransform(profile, cmyk, srgb, rgb, safeIntent, flags);
  if (!forward || !back) throw Error('This profile needs both RGB to CMYK and reverse transforms.');
  return {
    name: file.name,
    convert(c, limit, overlay, output, channelView = 'composite') {
      const g = c.getContext('2d'),
        pixels = g.getImageData(0, 0, c.width, c.height),
        a = pixels.data;
      let max = 0,
        over = 0,
        total = 0,
        shift = 0;
      for (let j = 0; j < a.length; j += 4 * 65536) {
        const n = Math.min(65536, (a.length - j) / 4),
          input = new Uint8Array(n * 3);
        for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) input[3 * i + k] = a[j + 4 * i + k];
        const out = m.cmsDoTransform(forward, input, n),
          proof = m.cmsDoTransform(back, out, n);
        for (let i = 0; i < n; i++) {
          const pos = j + i * 4;
          const cv = out[4 * i], mv = out[4 * i + 1], yv = out[4 * i + 2], kv = out[4 * i + 3];
          if (output) {
            const k = (pos / 4) * 5;
            output.set(out.subarray(i * 4, i * 4 + 4), k);
            output[k + 4] = a[pos + 3];
          }
          if (!a[pos + 3]) continue;
          const tac = ((cv + mv + yv + kv) * 100) / 255;
          total++;
          max = Math.max(tac, max);
          if (tac > limit) over++;
          const delta = Math.max(...[0, 1, 2].map((k) => Math.abs(input[3 * i + k] - proof[3 * i + k])));
          if (delta > 30) shift++;
          if (channelView === 'c') {
            a[pos] = 255 - cv; a[pos + 1] = 255; a[pos + 2] = 255;
          } else if (channelView === 'm') {
            a[pos] = 255; a[pos + 1] = 255 - mv; a[pos + 2] = 255;
          } else if (channelView === 'y') {
            a[pos] = 255; a[pos + 1] = 255; a[pos + 2] = 255 - yv;
          } else if (channelView === 'k') {
            const gVal = 255 - kv;
            a[pos] = gVal; a[pos + 1] = gVal; a[pos + 2] = gVal;
          } else if (channelView === 'tac') {
            const ratio = Math.min(1, tac / Math.max(100, limit));
            if (tac > limit) { a[pos] = 255; a[pos + 1] = 0; a[pos + 2] = 150; }
            else { a[pos] = Math.round(40 + ratio * 210); a[pos + 1] = Math.round(200 - ratio * 150); a[pos + 2] = Math.round(220 - ratio * 190); }
          } else {
            for (let k = 0; k < 3; k++)
              a[pos + k] =
                overlay === 1 && tac > limit
                  ? [255, 0, 160][k]
                  : overlay === 2 && delta > 30
                    ? [0, 245, 255][k]
                    : proof[3 * i + k];
          }
        }
      }
      g.putImageData(pixels, 0, 0);
      return {
        maxInkPercent: +max.toFixed(1),
        overLimitPixels: over,
        shiftedPixels: shift,
        printedPixels: total,
      };
    },
    close() {
      m.cmsDeleteTransform(forward);
      m.cmsDeleteTransform(back);
      m.cmsCloseProfile(profile);
      m.cmsCloseProfile(srgb);
    },
  };
}

function renderIccProofPanel(area, s) {
  const t = pickEnJa;
  const prefs = getPrintCalibrationPrefs81();
  const activeProf = BUILT_IN_PRESS_PROFILES81[prefs.profileKey] || BUILT_IN_PRESS_PROFILES81['japan-coated'];

  const pic = makeLabBlock(
    area,
    t('ICC proof & Colour Management', 'ICC 校正・印刷カラー管理'),
    `<p>${escXml(t('Use a built-in press CMYK profile instantly offline, or load your print shop’s custom .icc / .icm profile for LittleCMS round-trip proofing and CMYK TIFF export.', '内蔵の標準印刷プロファイルで即座にオフライン校正するか、印刷会社の .icc / .icm ファイルを読み込んで校正・CMYK TIFF書き出しを行えます。'))}</p>
    <div class="icc81-grid">
      <label>${escXml(t('Press profile', '印刷プロファイル'))}
        <select id="iccPreset81">
          ${Object.values(BUILT_IN_PRESS_PROFILES81)
            .map((pr) => `<option value="${pr.id}"${pr.id === prefs.profileKey ? ' selected' : ''}>${escXml(t(pr.en, pr.ja))}</option>`)
            .join('')}
          <option value="custom">${escXml(t('Custom .ICC / .ICM file…', 'カスタム .ICC / .ICM ファイル…'))}</option>
        </select>
      </label>
      <label>${escXml(t('Rendering intent', 'マッチング方法'))}
        <select id="iccIntent81">
          ${ICC_RENDERING_INTENTS81.map((it) => `<option value="${it.id}"${it.id === prefs.intent ? ' selected' : ''}>${escXml(t(it.en, it.ja))}</option>`).join('')}
        </select>
      </label>
    </div>
    <div class="icc81-grid">
      <label>${escXml(t('Custom ICC file', 'カスタムICC読込'))} <input type="file" accept=".icc,.icm" id="icc20"></label>
      <label>${escXml(t('Ink limit (TAC %)', '総インキ量上限 %'))} <input type="number" id="limit20" min="1" max="400" value="${activeProf.tacLimit}"></label>
    </div>
    <div class="icc81-grid">
      <label>${escXml(t('Proof overlay', '確認モード'))} ${makeLabSelect('overlay20', ['Soft proof', 'Pink · over ink limit', 'Cyan · channel shift >30/255'])}</label>
      <label>${escXml(t('Separation plate', '分版プレビュー'))}
        <select id="iccPlate81">
          <option value="composite">${escXml(t('Composite CMYK', 'カラー合成 (CMYK)'))}</option>
          <option value="c">${escXml(t('Cyan (C) plate', 'シアン (C) 版'))}</option>
          <option value="m">${escXml(t('Magenta (M) plate', 'マゼンタ (M) 版'))}</option>
          <option value="y">${escXml(t('Yellow (Y) plate', 'イエロー (Y) 版'))}</option>
          <option value="k">${escXml(t('Black (K) plate', '墨 (K) 版'))}</option>
          <option value="tac">${escXml(t('Total Ink (TAC) heatmap', '総インキ量ヒートマップ'))}</option>
        </select>
      </label>
    </div>
    <div class="icc81-row-opts">
      <label class="icc81-check"><input type="checkbox" id="chkIccBpc81"${prefs.bpc ? ' checked' : ''}> ${escXml(t('Black Point Compensation (BPC)', '黒点の補正 (BPC)'))}</label>
      <label class="icc81-split-lbl">${escXml(t('RGB | CMYK Split', 'RGB｜CMYK 分割'))} <input type="range" id="rngIccSplit81" min="0" max="100" value="0"> <output id="outIccSplit81">CMYK</output></label>
    </div>
    <div class="icc81-swatches-box">
      <div class="icc81-swatches-head">
        <strong>${escXml(t('Active Seal Ink Gamut & TAC Check', '現在のシール配色・CMYK変換チェック'))}</strong>
        <button type="button" id="btnAutoFitGamut81">${escXml(t('Auto-Fit to Press Gamut', '印刷色域に自動補正'))}</button>
      </div>
      <div id="iccInkSwatches81" class="icc81-swatches-grid"></div>
    </div>
    <div class="labTools icc81-actions">
      <button id="check20" class="primary">${escXml(t('Proof plate', 'この版を校正'))}</button>
      <button id="series20">${escXml(t('Check series', '全版を確認'))}</button>
      <button id="cmyk21">${escXml(t('CMYK TIFF', 'CMYK TIFF出力'))}</button>
      <button disabled id="proofPNG20">${escXml(t('Proof PNG', '校正 PNG'))}</button>
      <button disabled id="report20">${escXml(t('Report JSON', '報告 JSON'))}</button>
    </div>
    <pre id="iccReportText"></pre>`
  );
  pic.innerHTML = labPreview(s);

  const presetSel = labEl('iccPreset81');
  const intentSel = labEl('iccIntent81');
  const bpcChk = labEl('chkIccBpc81');
  const fileInp = labEl('icc20');
  const limitInp = labEl('limit20');
  const plateSel = labEl('iccPlate81');
  const splitRng = labEl('rngIccSplit81');
  const splitOut = labEl('outIccSplit81');
  const tif = labEl('cmyk21');
  const report = labEl('iccReportText');
  const btn = labEl('proofPNG20');
  const download = labEl('report20');

  let lastOrigCanvas = null;
  let lastProofCanvas = null;

  const drawSplitComparison = () => {
    if (!lastOrigCanvas || !lastProofCanvas) return;
    const pct = Number(splitRng.value) || 0;
    splitOut.textContent = pct <= 0 ? 'CMYK' : pct >= 100 ? 'RGB' : `${pct}% RGB`;
    const view = createCanvas(lastProofCanvas.width, lastProofCanvas.height);
    const ctx = view.getContext('2d');
    ctx.drawImage(lastProofCanvas, 0, 0);
    if (pct > 0) {
      const cutX = Math.round((view.width * pct) / 100);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, cutX, view.height);
      ctx.clip();
      ctx.drawImage(lastOrigCanvas, 0, 0);
      ctx.restore();
      ctx.fillStyle = '#e0ba6c';
      ctx.fillRect(Math.max(0, cutX - 2), 0, 4, view.height);
    }
    pic.replaceChildren(view);
  };

  const renderInkAuditSwatches = () => {
    const host = labEl('iccInkSwatches81');
    if (!host) return;
    const pk = BUILT_IN_PRESS_PROFILES81[presetSel.value] ? presetSel.value : 'japan-coated';
    const intent = Number(intentSel.value) || 1;
    const bpc = Boolean(bpcChk.checked);
    const slots = [
      ['col1', t('Primary', '主色')],
      ['col2', t('Secondary', '副色')],
      ['accent', t('Accent', '差し色')],
      ['gold', t('Gold', '金色')],
    ];
    host.innerHTML = slots
      .map(([k, lbl]) => {
        const info = analyzeHexForPress81(s[k] || '#1C1C1C', pk, intent, bpc);
        return `<div class="icc81-swatch-card" data-status="${info.status}">
          <div class="icc81-swatch-pair">
            <span style="background:${info.hex}" title="RGB ${info.hex}">RGB</span>
            <span style="background:${info.proofHex}" title="Proof ${info.proofHex}">CMYK</span>
          </div>
          <strong>${escXml(lbl)} · TAC ${info.tac}%</strong>
          <small>C${info.cPct} M${info.mPct} Y${info.yPct} K${info.kPct} · Δ${info.delta}</small>
        </div>`;
      })
      .join('');
  };

  presetSel.onchange = () => {
    if (BUILT_IN_PRESS_PROFILES81[presetSel.value]) {
      limitInp.value = String(BUILT_IN_PRESS_PROFILES81[presetSel.value].tacLimit);
      savePrintCalibrationPrefs81({ profileKey: presetSel.value });
    }
    renderInkAuditSwatches();
  };
  intentSel.onchange = () => {
    savePrintCalibrationPrefs81({ intent: Number(intentSel.value) || 1 });
    renderInkAuditSwatches();
  };
  bpcChk.onchange = () => {
    savePrintCalibrationPrefs81({ bpc: Boolean(bpcChk.checked) });
    renderInkAuditSwatches();
  };
  fileInp.onchange = () => {
    if (fileInp.files && fileInp.files[0]) presetSel.value = 'custom';
  };
  splitRng.oninput = drawSplitComparison;

  labEl('btnAutoFitGamut81').onclick = () => {
    const pk = BUILT_IN_PRESS_PROFILES81[presetSel.value] ? presetSel.value : 'japan-coated';
    const intent = Number(intentSel.value) || 1;
    const bpc = Boolean(bpcChk.checked);
    let adjusted = 0;
    for (const k of ['col1', 'col2', 'accent', 'gold']) {
      const info = analyzeHexForPress81(s[k], pk, intent, bpc);
      if (info.status === 'warn' && info.proofHex) {
        s[k] = info.proofHex;
        adjusted++;
      }
    }
    if (adjusted) {
      if (typeof commitHistoryNow === 'function') commitHistoryNow();
      if (typeof syncAllControls === 'function') syncAllControls();
      if (typeof renderStage === 'function') renderStage();
      if (typeof persistStudioState === 'function') persistStudioState();
      renderInkAuditSwatches();
      pic.innerHTML = labPreview(s);
      toast(t(`Fitted ${adjusted} seal colour(s) into safe press gamut`, `${adjusted}色を印刷安全色域に補正しました`));
    } else {
      toast(t('All 4 seal colours are already within safe press gamut', 'すべての色が安全な印刷色域内です'));
    }
  };

  tif.onclick = () => {
    tif.disabled = true;
    exportCmykTiffBlob(s)
      .catch(showLabError)
      .finally(() => (tif.disabled = false));
  };

  async function go(all) {
    const file = fileInp.files[0];
    const useCustom = presetSel.value === 'custom' || Boolean(file);
    const limit = Number(limitInp.value);
    const overlay = labEl('overlay20').selectedIndex;
    const intent = Number(intentSel.value) || 1;
    const bpc = Boolean(bpcChk.checked);
    const plate = plateSel.value || 'composite';
    if (!limit || limit < 1 || limit > 400) throw Error('Use a limit between 1 and 400%.');
    report.textContent = t('Preparing proof…', '校正をレンダリング中…');
    labEl('message20').textContent = '';

    const cms = useCustom
      ? await loadIccProfile(file, intent, bpc)
      : createBuiltInPressCms81(presetSel.value, intent, bpc);
    const profileLabel = useCustom && file ? file.name : (BUILT_IN_PRESS_PROFILES81[presetSel.value]?.en || 'Japan Color 2001 Coated');
    const rows = [];
    try {
      for (const st of all ? stickers : [s]) {
        if (!pic.isConnected) return;
        const size = Math.min(1024, Number(labEl('selStickerRes').value) || 1024);
        const c = await renderStickerCanvas(st, size);
        if (st === s) {
          lastOrigCanvas = createCanvas(c.width, c.height);
          lastOrigCanvas.getContext('2d').drawImage(c, 0, 0);
        }
        const result = cms.convert(c, limit, overlay, null, plate);
        const name = pressName(st, stickers.indexOf(st));
        rows.push({ name, size, plate, ...result });
        if (st === s) {
          lastProofCanvas = c;
          drawSplitComparison();
          btn.disabled = false;
          btn.onclick = () => downloadCanvasPng(lastProofCanvas, `${name}_proof_${plate}`);
        }
        report.textContent =
          `[${profileLabel} · ${ICC_RENDERING_INTENTS81[intent]?.key || 'relative'} · ${plate.toUpperCase()}]\n` +
          rows
            .map(
              (r) =>
                r.name +
                ' · ' +
                r.maxInkPercent +
                '% peak · ' +
                r.overLimitPixels +
                ' over · ' +
                r.shiftedPixels +
                ' shifted'
            )
            .join('\n');
      }
      download.disabled = false;
      download.onclick = () =>
        downloadBlob(
          new Blob([JSON.stringify({ profile: profileLabel, intent, bpc, plate, limit, rows }, null, 2)], {
            type: 'application/json',
          }),
          'ICC_report.json'
        );
    } finally {
      cms.close();
    }
  }

  for (const [id, all] of [
    ['check20', false],
    ['series20', true],
  ])
    labEl(id).onclick = () => {
      area.querySelectorAll('#check20,#series20,#cmyk21').forEach((b) => (b.disabled = true));
      go(all)
        .catch((e) => {
          report.textContent = e.message;
        })
        .finally(() =>
          area.querySelectorAll('#check20,#series20,#cmyk21').forEach((b) => (b.disabled = false))
        );
    };

  renderInkAuditSwatches();
}

const PHOTO_STUDIO_BACKDROPS57 = {
  hinoki: { label: 'Hinoki Wood', base: '#b99364', wall: '#d6ba92', floor: '#a57e50', grain: 'wood', dark: false },
  yakisugi: { label: 'Yakisugi Cedar', base: '#211c19', wall: '#161311', floor: '#26201c', grain: 'wood', dark: true },
  cyclorama: { label: 'Seamless Sweep', base: '#e9e2d6', wall: '#f4efe6', floor: '#ddd3c4', grain: 'sweep', dark: false },
  concrete: { label: 'Gallery Concrete', base: '#7f8286', wall: '#66696e', floor: '#8d9094', grain: 'concrete', dark: false },
  neon: { label: 'Neon Acrylic', base: '#0e111a', wall: '#090b12', floor: '#131826', grain: 'acrylic', dark: true },
  slate: { label: 'Shrine Slate', base: '#2d312e', wall: '#1e221f', floor: '#353a36', grain: 'concrete', dark: true },
};

const PHOTO_STUDIO_LIGHTS57 = {
  softbox: { label: 'Softbox Daylight', key: 'rgba(255,252,245,0.42)', rimL: 'rgba(220,238,255,0.18)', rimR: 'rgba(255,244,220,0.18)', ambient: 0.12, gid: false },
  dramatic: { label: 'Dramatic Rim', key: 'rgba(255,246,232,0.52)', rimL: 'rgba(255,205,140,0.34)', rimR: 'rgba(130,190,255,0.28)', ambient: 0.45, gid: false },
  tungsten: { label: 'Warm Tungsten', key: 'rgba(255,212,150,0.52)', rimL: 'rgba(255,170,96,0.28)', rimR: 'rgba(255,230,188,0.2)', ambient: 0.28, gid: false },
  neon: { label: 'Tokyo Neon Gels', key: 'rgba(255,240,255,0.34)', rimL: 'rgba(0,235,255,0.44)', rimR: 'rgba(255,42,138,0.44)', ambient: 0.52, gid: false },
  gallery: { label: 'Museum Spot', key: 'rgba(255,250,240,0.58)', rimL: 'rgba(255,245,220,0.12)', rimR: 'rgba(255,245,220,0.12)', ambient: 0.36, gid: false },
  darkroom: { label: 'Darkroom GID', key: 'rgba(198,255,107,0.32)', rimL: 'rgba(140,255,90,0.25)', rimR: 'rgba(120,255,180,0.25)', ambient: 0.72, gid: true },
};

const PHOTO_STUDIO_ASPECTS57 = {
  square: { label: '1:1 Square (1800×1800)', w: 1800, h: 1800 },
  portrait: { label: '4:5 IG Portrait (1440×1800)', w: 1440, h: 1800 },
  landscape: { label: '16:9 Banner (1920×1080)', w: 1920, h: 1080 },
  story: { label: '9:16 Story (1080×1920)', w: 1080, h: 1920 },
};

function renderStudioBackdrop57(g, W, H, backdropKey, customHex, lightKey, angleDeg, lightAmt) {
  const bd = PHOTO_STUDIO_BACKDROPS57[backdropKey] || PHOTO_STUDIO_BACKDROPS57.hinoki;
  const rig = PHOTO_STUDIO_LIGHTS57[lightKey] || PHOTO_STUDIO_LIGHTS57.softbox;
  const horizonY = Math.round(H * 0.62);
  const baseCol = backdropKey === 'cyclorama' ? customHex : bd.base;
  const wallCol = backdropKey === 'cyclorama' ? shadeHex20(customHex, 0.08) : bd.wall;
  const floorCol = backdropKey === 'cyclorama' ? shadeHex20(customHex, -0.06) : bd.floor;

  // Wall + horizon sweep + tabletop floor
  const sweep = g.createLinearGradient(0, 0, 0, H);
  sweep.addColorStop(0, wallCol);
  sweep.addColorStop(0.56, baseCol);
  sweep.addColorStop(0.64, shadeHex20(floorCol, -0.08));
  sweep.addColorStop(1, floorCol);
  g.fillStyle = sweep;
  g.fillRect(0, 0, W, H);

  if (bd.grain === 'wood') {
    g.save();
    for (let j = -20; j < H + 40; j += 4) {
      const a = bd.dark ? 0.03 + 0.04 * (1 + Math.sin(j * 91)) : 0.02 + 0.045 * (1 + Math.sin(j * 99));
      g.strokeStyle = bd.dark ? `rgba(255,235,210,${a.toFixed(3)})` : `rgba(41,21,12,${a.toFixed(3)})`;
      g.lineWidth = 1 + Math.abs(Math.sin(j * 17));
      g.beginPath();
      g.moveTo(0, j);
      g.bezierCurveTo(W * 0.35, j + 26 * Math.cos(j / 120), W * 0.68, j - 40, W, j + 12 * Math.cos(j / 73));
      g.stroke();
    }
    // Subtle tabletop plank seam at horizon
    g.fillStyle = 'rgba(0,0,0,0.16)';
    g.fillRect(0, horizonY - 2, W, 5);
    g.restore();
  } else if (bd.grain === 'concrete') {
    g.save();
    for (let i = 0; i < 420; i++) {
      const rx = ((i * 397) % 997) / 997 * W;
      const ry = ((i * 613) % 991) / 991 * H;
      const r = 12 + (i % 48);
      g.fillStyle = i % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.035)';
      g.beginPath();
      g.arc(rx, ry, r, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(0,0,0,0.14)';
    g.fillRect(0, horizonY - 2, W, 4);
    g.restore();
  } else if (bd.grain === 'acrylic') {
    g.save();
    const horizonGlow = g.createLinearGradient(0, horizonY - 90, 0, horizonY + 90);
    horizonGlow.addColorStop(0, 'rgba(0,0,0,0)');
    horizonGlow.addColorStop(0.5, 'rgba(130,210,255,0.18)');
    horizonGlow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = horizonGlow;
    g.fillRect(0, horizonY - 90, W, 180);
    g.restore();
  }

  // Directional key spotlight shifted by angleDeg
  const keyX = W * (0.5 + (angleDeg / 90) * 0.34);
  const keyY = H * 0.24;
  const keyGrad = g.createRadialGradient(keyX, keyY, W * 0.04, keyX, keyY + H * 0.22, Math.max(W, H) * 0.82);
  keyGrad.addColorStop(0, rig.key);
  keyGrad.addColorStop(1, 'rgba(0,0,0,0)');
  g.save();
  g.globalAlpha = Math.max(0.25, lightAmt * 1.25);
  g.fillStyle = keyGrad;
  g.fillRect(0, 0, W, H);

  // Left & Right rim gels
  const rimL = g.createRadialGradient(0, H * 0.42, 0, 0, H * 0.42, W * 0.65);
  rimL.addColorStop(0, rig.rimL);
  rimL.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rimL;
  g.fillRect(0, 0, W, H);

  const rimR = g.createRadialGradient(W, H * 0.42, 0, W, H * 0.42, W * 0.65);
  rimR.addColorStop(0, rig.rimR);
  rimR.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rimR;
  g.fillRect(0, 0, W, H);
  g.restore();

  // Studio vignette
  const vig = g.createRadialGradient(W * 0.5, H * 0.46, Math.min(W, H) * 0.22, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, `rgba(8,6,12,${(rig.ambient + 0.16).toFixed(2)})`);
  g.fillStyle = vig;
  g.fillRect(0, 0, W, H);
  return { horizonY, rig, bd };
}

function applyPhotoGrade57(g, W, H, gradeKey) {
  if (!gradeKey || gradeKey === 'clean') return;
  g.save();
  if (gradeKey === 'portra') {
    g.fillStyle = 'rgba(255, 224, 182, 0.09)';
    g.globalCompositeOperation = 'soft-light';
    g.fillRect(0, 0, W, H);
  } else if (gradeKey === 'showa') {
    g.fillStyle = 'rgba(222, 186, 128, 0.14)';
    g.globalCompositeOperation = 'multiply';
    g.fillRect(0, 0, W, H);
    // Subtle 35mm film grain specks
    g.globalCompositeOperation = 'overlay';
    for (let i = 0; i < 650; i++) {
      const gx = ((i * 733) % 1999) / 1999 * W;
      const gy = ((i * 1217) % 1997) / 1997 * H;
      g.fillStyle = i % 2 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
      g.fillRect(gx, gy, 2.5, 2.5);
    }
  } else if (gradeKey === 'editorial') {
    g.fillStyle = 'rgba(18, 22, 34, 0.14)';
    g.globalCompositeOperation = 'soft-light';
    g.fillRect(0, 0, W, H);
  }
  g.restore();
}

async function renderMockupPanel(area, s) {
  const sceneList = [
    'Bag and header',
    'Figure and seal',
    'Collector binder',
    'Scatter',
    'Stack',
    'Display stand',
    'Box & Ofuda strip',
    'Seal front + back',
    'Complete release flat-lay',
    'Studio Pedestal Hero',
    'Bagged Header Hero (Studio)',
    'Gallery Shelf Lineup',
  ];
  const t = pickEnJa;
  const field = (label,id,options) => `<label>${label}<select id="${id}">${Object.entries(options)
    .map(([key,v])=>`<option value="${key}">${escXml(v.label)}</option>`).join('')}</select></label>`;
  const slider = (label,id,min,max,value,unit) =>
    `<label class="adjust67">${label}${makeLabRange(id,min,max,value)}<output for="${id}" data-unit="${unit}"></output></label>`;
  const pic = makeLabBlock(area, t('Sofubi photo studio','ソフビ撮影室'), `
    <div class="pair67">
      <label>${t('Scene','シーン')}${makeLabSelect('scene20',sceneList)}</label>
      ${field(t('Format','画面比率'),'aspect57',PHOTO_STUDIO_ASPECTS57)}
    </div>
    <label class="upload67">${t('Toy photo (optional)','ソフビ写真（任意）')}
      <input type="file" id="photo20" disabled accept="image/png,image/jpeg,image/webp">
      <span>${t('Uses your seal artwork until you choose a photo.','写真を選ぶまでシールの原画を使用します。')}</span>
    </label>
    <button id="resetToy67" type="button" hidden>${t('Use seal artwork','シールの原画に戻す')}</button>
    <div class="pair67">
      ${field(t('Backdrop','背景'),'backdrop57',PHOTO_STUDIO_BACKDROPS57)}
      <label id="sweep67" hidden>${t('Sweep colour','背景色')}<input id="desk20" type="color" value="#96734f"></label>
    </div>
    <div class="surfaces67" role="group" aria-label="${t('Backdrop samples','背景見本')}"></div>
    <div class="pair67">
      ${field(t('Lighting','照明'),'lightRig57',PHOTO_STUDIO_LIGHTS57)}
      ${field(t('Film grade','色調'),'grade57',{clean:{label:'Clean Digital'},portra:{label:'35mm Portra Warm'},showa:{label:'Shōwa Film Grain'},editorial:{label:'Editorial Contrast'}})}
    </div>
    <div class="sliders67">
      ${slider(t('Key angle','照射角度'),'angle57',-90,90,-28,'°')}
      ${slider(t('Light','光量'),'light20',0,100,62,'%')}
      ${slider(t('Reflection','反射'),'reflect57',0,80,28,'%')}
      ${slider(t('Toy size','サイズ'),'toy20',35,150,100,'%')}
      ${slider(t('Toy height','縦位置'),'toyY20',-220,220,0,'')}
    </div>
    <div class="labTools">
      <button id="savePhoto20" class="primary" disabled>${t('Export studio PNG','PNGを書き出す')}</button>
      <button id="btnDropShootZip57" type="button" disabled>${t('Export 4 shots (ZIP)','4枚を書き出す（ZIP）')}</button>
    </div>`);
  const bench = mountBench67(pic,'写','.labTools');
  bench.classList.add('photo67');
  const backdrop = labEl('backdrop57');
  const samples = bench.querySelector('.surfaces67');
  const names = ['檜','焼杉','無地','コンクリート','ネオン','石板'];
  for (const [i,opt] of Array.from(backdrop.options).entries()) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.dataset.surface = opt.value;
    const sample = createCanvas(300,90);
    sample.setAttribute('aria-hidden','true');
    tile.append(sample,t(opt.text,names[i]));
    tile.onclick = () => {
      backdrop.value = opt.value;
      backdrop.dispatchEvent(new Event('input',{bubbles:true}));
      backdrop.dispatchEvent(new Event('change',{bubbles:true}));
    };
    samples.append(tile);
  }
  let lastLighting;
  function syncProof67() {
    const lighting = [labEl('desk20').value,labEl('lightRig57').value,+labEl('angle57').value,+labEl('light20').value/100];
    const signature = lighting.join('/');
    for (const tile of samples.children) {
      tile.setAttribute('aria-pressed',String(tile.dataset.surface===backdrop.value));
      const c = tile.firstChild;
      if (signature!==lastLighting) renderStudioBackdrop57(c.getContext('2d'),c.width,c.height,tile.dataset.surface,...lighting);
    }
    lastLighting = signature;
    labEl('sweep67').hidden = backdrop.value!=='cyclorama';
    for(const output of bench.querySelectorAll('.adjust67 output'))
      output.value = labEl(output.htmlFor[0]).value + output.dataset.unit;
  }
  syncProof67();
  bench.addEventListener('input',syncProof67);
  try {
    const canvas = createCanvas(1800, 1800);
    const g = canvas.getContext('2d');
    pic.replaceChildren(canvas);
    const src = getStickerArtUrl(s),
      dims = getHeaderCardDims(),
      hh = (1100 * dims.h) / dims.w / 2;
    const header = await svgStringToCanvas(
      await makeHeaderCardSvg('mockH-', {
        viewMode: 'folded-front',
        includeGuides: false,
        widthAttr: 1100,
        heightAttr: Math.round(hh),
      }),
      1100,
      Math.round(hh)
    );
    const seals = await Promise.all(stickers.slice(0, 9).map((st) => renderStickerCanvas(st, 650, true)));
    const active = await renderStickerCanvas(s, 1000, true);
    const activeBack =
      typeof renderStickerBackSVG === 'function'
        ? await svgStringToCanvas(
            renderStickerBackSVG(s, 'mockB-', {
              includeBleed: false,
              includeGuides: false,
              showPeelSlit: ui.stickerBackSlit !== false,
              widthAttr: 1000,
              heightAttr: 1000,
            }),
            1000,
            1000
          )
        : active;
    const ofDims = typeof getOfudaDims === 'function' ? getOfudaDims() : { w: 30, h: 110 };
    const ofPxW = 360,
      ofPxH = Math.round((360 * ofDims.h) / ofDims.w);
    const ofudaImg = await svgStringToCanvas(
      await makeOfudaStripSvg('mockOf-', {
        includeGuides: false,
        includeBleed: false,
        widthAttr: ofPxW,
        heightAttr: ofPxH,
      }),
      ofPxW,
      ofPxH
    );
    const cardFrontImg = await svgStringToCanvas(
      await makeCardSvg('front', 'mockCF-', {
        plate26: s,
        includeBleed: false,
        includeGuides: false,
        showSleeve: true,
        widthAttr: 630,
        heightAttr: 880,
      }),
      630,
      880
    );
    let toy = src ? await loadImageElement(src) : active;
    if (!pic.isConnected) return;

    const originalToy = toy;
    function drawScene(overrideSceneIdx = null) {
      const aspectKey = labEl('aspect57')?.value || 'square';
      const aspect = PHOTO_STUDIO_ASPECTS57[aspectKey] || PHOTO_STUDIO_ASPECTS57.square;
      if (canvas.width !== aspect.w || canvas.height !== aspect.h) {
        canvas.width = aspect.w;
        canvas.height = aspect.h;
      }
      const W = canvas.width;
      const H = canvas.height;
      const light = +labEl('light20').value / 100;
      const scene = overrideSceneIdx != null ? overrideSceneIdx : labEl('scene20').selectedIndex;
      const backdropKey = labEl('backdrop57')?.value || 'hinoki';
      const lightRigKey = labEl('lightRig57')?.value || 'softbox';
      const gradeKey = labEl('grade57')?.value || 'clean';
      const angleDeg = Number(labEl('angle57')?.value || -28);
      const reflectAmt = Number(labEl('reflect57')?.value || 28) / 100;
      const customDesk = labEl('desk20').value;

      const { horizonY, rig, bd } = renderStudioBackdrop57(g, W, H, backdropKey, customDesk, lightRigKey, angleDeg, light);

      // Compute uniform virtual 1800×1800 transform centered inside any aspect ratio
      const sc = Math.min(W, H) / 1800;
      const ox = (W - 1800 * sc) / 2;
      const oy = (H - 1800 * sc) / 2;
      const shadowDirX = (-angleDeg / 90) * 1.35;

      function shine(x, y, w, h, amount) {
        const grad = g.createLinearGradient(x, y, x + w, y + h * 0.32);
        for (const [pos, a] of [
          [0, 0.2],
          [0.04, 0.7],
          [0.055, 0.08],
          [0.32, 0],
          [0.53, 0.06],
          [0.67, 0.62],
          [0.72, 0.28],
          [0.9, 0.03],
          [0.98, 0.58],
          [1, 0],
        ])
          grad.addColorStop(pos, 'rgba(255,255,255,' + a * amount + ')');
        g.fillStyle = grad;
        g.fillRect(x, y, w, h);
      }

      function drawContactShadow(cx, cy, rx, ry, alpha = 0.45) {
        g.save();
        const shGrad = g.createRadialGradient(cx + shadowDirX * 18, cy, rx * 0.1, cx + shadowDirX * 26, cy, rx);
        shGrad.addColorStop(0, `rgba(10,6,4,${alpha.toFixed(2)})`);
        shGrad.addColorStop(0.6, `rgba(10,6,4,${(alpha * 0.42).toFixed(2)})`);
        shGrad.addColorStop(1, 'rgba(10,6,4,0)');
        g.fillStyle = shGrad;
        g.beginPath();
        g.ellipse(cx + shadowDirX * 22, cy, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }

      function drawReflection(im, cx, bottomY, w, h, alpha = 0.26) {
        if (alpha <= 0.01) return;
        g.save();
        g.translate(cx, bottomY);
        g.scale(1, -0.45);
        g.globalAlpha = Math.min(0.45, alpha);
        g.filter = 'blur(4px)';
        g.drawImage(im, -w / 2, -h, w, h);
        g.restore();
        // Fade bottom of reflection into floor
        g.save();
        const fade = g.createLinearGradient(0, bottomY, 0, bottomY + h * 0.45);
        fade.addColorStop(0, 'rgba(0,0,0,0)');
        fade.addColorStop(1, bd.floor);
        g.fillStyle = fade;
        g.fillRect(cx - w / 2 - 20, bottomY, w + 40, h * 0.48);
        g.restore();
      }

      function place(im, x, y, w, h, r = 0, shadow = 20) {
        g.save();
        g.translate(x, y);
        g.rotate(r);
        if (rig.gid) {
          g.shadowColor = 'rgba(182, 255, 96, 0.72)';
          g.shadowBlur = shadow * 2.4;
          g.shadowOffsetY = 0;
          g.shadowOffsetX = 0;
        } else {
          g.shadowColor = 'rgba(14,8,4,.54)';
          g.shadowBlur = shadow * 1.9;
          g.shadowOffsetY = shadow;
          g.shadowOffsetX = shadow * shadowDirX;
        }
        g.drawImage(im, -w / 2, -h / 2, w, h);
        g.restore();
      }

      function figure(x, y, w, h, withReflection = false) {
        const k = (Math.min(w / toy.width, h / toy.height) * labEl('toy20').value) / 100;
        const fw = k * toy.width;
        const fh = k * toy.height;
        const fy = y + Number(labEl('toyY20').value);
        if (withReflection) {
          drawReflection(toy, x, fy + fh / 2 + 4, fw, fh, reflectAmt * (bd.dark ? 0.55 : 0.32));
          drawContactShadow(x, fy + fh / 2 + 4, fw * 0.44, Math.max(24, fh * 0.08), 0.56);
        }
        place(toy, x, fy, fw, fh, 0, 34);
      }

      g.save();
      g.translate(ox, oy);
      g.scale(sc, sc);

      if (scene === 0) {
        g.save();
        g.translate(900, 900);
        g.rotate(-0.055);
        g.translate(-900, -900);
        const height = Math.min(610, hh),
          width = (height / hh) * 1100,
          x = (1800 - width) / 2,
          y = 128 + height;
        g.fillStyle = '#ffffff25';
        g.fillRect(x, y, width, 1660 - y);
        g.strokeStyle = '#ffffff85';
        g.lineWidth = 3;
        g.strokeRect(x, y, width, 1660 - y);
        g.save();
        g.beginPath();
        g.rect(x, y, width, 1660 - y);
        g.clip();
        figure(885, (y + 1660) / 2 - 40, width * 0.8, 1510 - y);
        place(active, x + width * 0.78, 1410, width * 0.36, width * 0.36, 0.15);
        shine(x, y, width, 1660 - y, light);
        for (let j = 0; j < 40; j++) {
          const left = j % 2 ? x : x + width,
            sign = j % 2 ? 1 : -1,
            top = y + ((j * 227) % (1640 - y));
          g.beginPath();
          g.moveTo(left, top);
          g.lineTo(left + sign * (15 + j * 3), top - 75);
          g.lineTo(left, top + 22);
          g.fillStyle = 'rgba(255,255,255,' + light * 0.13 + ')';
          g.fill();
        }
        g.restore();
        place(header, 900, 128 + height / 2, width, height, 0, 10);
        for (const xx of [x + 110, x + width - 170]) {
          g.fillStyle = '#333';
          g.fillRect(xx, y - 42, 60, 7);
          g.fillStyle = '#eee';
          g.fillRect(xx, y - 44, 60, 4);
        }
        g.restore();
      } else if (scene === 1) {
        figure(600, 900, 970, 1430, true);
        place(active, 1350, 1100, 655, 655, 0.16, 25);
      } else if (scene === 2) {
        g.fillStyle = '#211f24';
        g.fillRect(99, 87, 1602, 1626);
        seals.forEach((im, i) =>
          place(im, 380 + (i % 3) * 520, 380 + Math.floor(i / 3) * 520, 460, 460, 0.013 * Math.sin(i * 87))
        );
        for (let i = 0; i < 9; i++) {
          const x = 125 + (i % 3) * 520,
            y = 125 + Math.floor(i / 3) * 520;
          g.lineWidth = 4;
          g.strokeStyle = '#ccc9';
          g.strokeRect(x, y, 510, 510);
          shine(x, y, 510, 510, light * 0.61);
        }
      } else if (scene === 3) {
        for (let i = 0; i < 8; i++)
          place(
            seals[i % seals.length],
            900 + 680 * Math.cos(i * 0.785),
            900 + 630 * Math.sin(i * 0.785),
            510,
            510,
            i * 1.6 - 0.35,
            16
          );
        place(active, 900, 900, 720, 720, -0.14, 35);
      } else if (scene === 4) {
        for (let i = 18; i >= 0; i--)
          place(
            i ? seals[i % seals.length] : active,
            880 + i * 3,
            830 + i * 9,
            1050,
            1050,
            0.11 + Math.sin(i) * 0.02,
            4
          );
      } else if (scene === 5) {
        g.fillStyle = '#2b2024';
        g.fillRect(132, 220, 1536, 1300);
        drawReleaseLabel(g, card.brandLeft, 900, 381, 1390, 80, '#f7db8c');
        seals
          .slice(0, 6)
          .forEach((im, i) => place(im, 440 + (i % 3) * 460, 710 + Math.floor(i / 3) * 490, 412, 412, 0, 13));
        g.fillStyle = '#b48956';
        g.fillRect(55, 1480, 1690, 96);
        g.fillRect(120, 931, 1560, 37);
      } else if (scene === 6) {
        const bx = 260,
          by = 590,
          bw = 760,
          bh = 760,
          dx = 260,
          dy = -195;
        g.save();
        g.fillStyle = 'rgba(18,10,5,0.42)';
        g.beginPath();
        g.moveTo(bx + 30, by + bh + 25);
        g.lineTo(bx + bw + 30, by + bh + 25);
        g.lineTo(bx + bw + dx + 60, by + bh + dy + 25);
        g.lineTo(bx + dx + 30, by + bh + dy + 25);
        g.closePath();
        g.filter = 'blur(26px)';
        g.fill();
        g.restore();

        g.fillStyle = '#d9c5a0';
        g.beginPath();
        g.moveTo(bx, by);
        g.lineTo(bx + dx, by + dy);
        g.lineTo(bx + bw + dx, by + dy);
        g.lineTo(bx + bw, by);
        g.closePath();
        g.fill();
        g.strokeStyle = 'rgba(30,22,14,0.22)';
        g.lineWidth = 3;
        g.stroke();

        g.fillStyle = '#a89068';
        g.beginPath();
        g.moveTo(bx + bw, by);
        g.lineTo(bx + bw + dx, by + dy);
        g.lineTo(bx + bw + dx, by + bh + dy);
        g.lineTo(bx + bw, by + bh);
        g.closePath();
        g.fill();
        g.stroke();

        g.fillStyle = '#c8b087';
        g.fillRect(bx, by, bw, bh);
        g.strokeRect(bx, by, bw, bh);
        g.strokeStyle = 'rgba(30,22,14,0.28)';
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(bx, by + 18);
        g.lineTo(bx + bw, by + 18);
        g.stroke();
        drawReleaseLabel(g, card.brandLeft || 'HAKU PRESS', bx + 205, by + bh - 84, 340, 38, '#2b2016');

        const foldRatio = Math.max(0.24, Math.min(0.65, (Number(card.ofudaFoldPos) || 35) / 100));
        const stripW = Math.round(bw * Math.min(0.38, Math.max(0.24, (ofDims.w / 100) * 0.92)));
        const sx0 = bx + (bw - stripW) / 2;
        const srcSplitY = Math.round(ofudaImg.height * foldRatio);
        const frontH = Math.min(bh - 70, Math.round((stripW * ofudaImg.height * (1 - foldRatio)) / ofudaImg.width));

        g.save();
        const topDepth = Math.min(0.88, Math.max(0.45, foldRatio * 1.45));
        g.transform(1, 0, dx / (-dy), 1, sx0, by);
        g.shadowColor = 'rgba(20,12,6,0.22)';
        g.shadowBlur = 8;
        g.drawImage(ofudaImg, 0, 0, ofudaImg.width, srcSplitY, 0, dy * topDepth, stripW, -dy * topDepth);
        g.restore();

        g.save();
        g.shadowColor = 'rgba(20,12,6,0.34)';
        g.shadowBlur = 14;
        g.shadowOffsetY = 8;
        g.drawImage(ofudaImg, 0, srcSplitY, ofudaImg.width, ofudaImg.height - srcSplitY, sx0, by, stripW, frontH);
        g.fillStyle = 'rgba(255,255,255,0.28)';
        g.fillRect(sx0, by - 2, stripW, 5);
        g.restore();

        place(active, 1410, 1210, 560, 560, 0.09, 28);
        shine(1130, 930, 560, 560, light * 0.52);
      } else if (scene === 7) {
        place(active, 555, 910, 740, 740, -0.055, 30);
        g.save();
        g.translate(555, 910);
        g.rotate(-0.055);
        shine(-370, -370, 740, 740, light * 0.6);
        g.restore();
        place(activeBack, 1265, 920, 740, 740, 0.055, 28);
        drawReleaseLabel(g, (card.brandLeft || 'HAKU PRESS') + '  ·  FRONT & URA-SEAL', 900, 1590, 1480, 44, '#faf4e6');
      } else if (scene === 8) {
        const hdrW = 680;
        const hdrH = Math.min(340, Math.round((hdrW * dims.h) / dims.w / 2));
        place(cardFrontImg, 470, 880, 610, 852, -0.045, 28);
        place(header, 1210, 390, hdrW, hdrH, 0.03, 22);
        const ofW = Math.min(280, Math.round((ofDims.w / ofDims.h) * 840));
        const ofH = Math.round((ofW * ofDims.h) / ofDims.w);
        place(ofudaImg, 1510, 1080, ofW, Math.min(860, ofH), 0.05, 22);
        place(active, 995, 980, 490, 490, -0.03, 26);
        g.save();
        g.translate(995, 980);
        g.rotate(-0.03);
        shine(-245, -245, 490, 490, light * 0.55);
        g.restore();
        place(activeBack, 1045, 1425, 410, 410, 0.07, 20);
        drawReleaseLabel(g, (card.brandLeft || 'HAKU PRESS') + '  ·  COMPLETE RELEASE KIT', 900, 1720, 1520, 42, '#faf4e6');
      } else if (scene === 9) {
        // Scene 9: Studio Pedestal Hero (v41.57)
        const pedX = 900, pedY = 1360, pedW = 920, pedH = 210;
        drawContactShadow(pedX, pedY + pedH * 0.58, pedW * 0.62, 66, 0.52);
        // Cylindrical / acrylic studio plinth
        const plinthGrad = g.createLinearGradient(pedX - pedW / 2, pedY, pedX + pedW / 2, pedY);
        plinthGrad.addColorStop(0, bd.dark ? '#1b1d24' : '#c9c1b4');
        plinthGrad.addColorStop(0.35, bd.dark ? '#313644' : '#f2ece1');
        plinthGrad.addColorStop(0.75, bd.dark ? '#232732' : '#d8cfc0');
        plinthGrad.addColorStop(1, bd.dark ? '#14161c' : '#b2a898');
        g.fillStyle = plinthGrad;
        g.fillRect(pedX - pedW / 2, pedY - pedH / 2, pedW, pedH);
        g.fillStyle = bd.dark ? '#3a4052' : '#fbf7ef';
        g.beginPath();
        g.ellipse(pedX, pedY - pedH / 2, pedW / 2, 48, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.28)';
        g.lineWidth = 3;
        g.stroke();

        // Subtle standing backing card behind left
        place(cardFrontImg, 540, 860, 470, 656, -0.07, 26);
        // Hero sofubi figure on plinth with floor reflection & contact shadow
        figure(920, 830, 840, 1020, true);
        // Companion prism seal leaning against right front of pedestal
        drawContactShadow(1330, 1430, 260, 42, 0.45);
        place(active, 1320, 1170, 490, 490, 0.08, 24);
        g.save();
        g.translate(1320, 1170);
        g.rotate(0.08);
        shine(-245, -245, 490, 490, light * 0.62);
        g.restore();
      } else if (scene === 10) {
        // Scene 10: Bagged Header Hero (Studio) (v41.57)
        const height = Math.min(480, hh),
          width = Math.min(920, (height / hh) * 1100),
          x = 680 - width / 2,
          y = 210 + height;
        drawContactShadow(680, 1590, width * 0.56, 54, 0.55);
        // Bag body with crisp polyethylene edge highlight
        g.fillStyle = 'rgba(255,255,255,0.16)';
        g.fillRect(x, y, width, 1570 - y);
        g.strokeStyle = 'rgba(255,255,255,0.58)';
        g.lineWidth = 4;
        g.strokeRect(x, y, width, 1570 - y);
        g.save();
        g.beginPath();
        g.rect(x, y, width, 1570 - y);
        g.clip();
        figure(680, (y + 1570) / 2 - 20, width * 0.84, 1440 - y, false);
        shine(x, y, width, 1570 - y, light * 1.15);
        g.restore();
        place(header, 680, 210 + height / 2, width, height, 0, 14);
        for (const xx of [x + 95, x + width - 155]) {
          g.fillStyle = '#262626';
          g.fillRect(xx, y - 36, 56, 7);
          g.fillStyle = '#f1f5f9';
          g.fillRect(xx, y - 38, 56, 4);
        }
        // Standing seal + Ofuda accent beside bagged toy
        const ofW = Math.min(220, Math.round((ofDims.w / ofDims.h) * 760));
        const ofH = Math.min(760, Math.round((ofW * ofDims.h) / ofDims.w));
        place(ofudaImg, 1455, 860, ofW, ofH, 0.05, 22);
        drawReflection(active, 1340, 1545, 510, 510, reflectAmt * 0.35);
        drawContactShadow(1340, 1545, 240, 38, 0.48);
        place(active, 1340, 1285, 510, 510, -0.05, 26);
        g.save();
        g.translate(1340, 1285);
        g.rotate(-0.05);
        shine(-255, -255, 510, 510, light * 0.6);
        g.restore();
      } else {
        // Scene 11: Gallery Shelf Lineup (v41.57)
        // Floating gallery wood shelf
        g.save();
        g.shadowColor = 'rgba(0,0,0,0.48)';
        g.shadowBlur = 42;
        g.shadowOffsetY = 26;
        g.fillStyle = bd.dark ? '#2d241d' : '#a88154';
        g.fillRect(90, 1350, 1620, 96);
        g.fillStyle = bd.dark ? '#3d3128' : '#c69e6e';
        g.fillRect(90, 1332, 1620, 22);
        g.restore();

        // Backing card on left, Hero sofubi center, Seal & Ofuda right
        drawContactShadow(400, 1345, 230, 34, 0.48);
        place(cardFrontImg, 400, 920, 520, 726, -0.04, 24);
        figure(920, 860, 740, 940, true);
        drawContactShadow(1410, 1345, 210, 32, 0.46);
        place(active, 1410, 1085, 480, 480, 0.05, 24);
        g.save();
        g.translate(1410, 1085);
        g.rotate(0.05);
        shine(-240, -240, 480, 480, light * 0.65);
        g.restore();
        drawReleaseLabel(
          g,
          `${card.brandLeft || 'HAKU PRESS'}  ·  ${s.titleText || 'RELEASE'}`,
          900,
          1595,
          1500,
          46,
          bd.dark ? '#faf4e6' : '#241c14'
        );
      }

      g.restore();
      applyPhotoGrade57(g, W, H, gradeKey);
    }

    const draw = () => drawScene(null);
    for (const el of bench.querySelectorAll('input:not([type=file]),select')) el.oninput = draw;
    const upload = labEl('photo20'), reset = labEl('resetToy67');
    upload.disabled = false;
    reset.onclick = () => {
      toy = originalToy;
      upload.value = '';
      reset.hidden = true;
      draw();
      upload.focus();
    };
    upload.onchange = async () => {
      const f = upload.files[0];
      if (!f) return;
      const url = URL.createObjectURL(f);
      upload.disabled = reset.disabled = true;
      try {
        toy = await loadImageElement(url);
        reset.hidden = false;
        if (pic.isConnected) draw();
      } catch (err) {
        upload.value = '';
        if (pic.isConnected) showLabError(err);
      } finally {
        upload.disabled = reset.disabled = false;
        URL.revokeObjectURL(url);
      }
    };
    labEl('savePhoto20').disabled = false;
    labEl('savePhoto20').onclick = () => {
      const aspectKey = labEl('aspect57')?.value || 'square';
      downloadCanvasPng(canvas, `${pressName(s, ui.activeIdx)}_studio_${aspectKey}`);
    };
    const dropBtn = labEl('btnDropShootZip57');
    dropBtn.disabled = false;
    dropBtn.onclick = async () => {
      dropBtn.disabled = true;
      try {
        await ensureLib('JSZip', 'vendor/jszip.min.js');
        if (typeof JSZip === 'undefined') throw new Error('JSZip unavailable');
        const zip = new JSZip();
        const used = new Set();
        const shots = [
          [9, '01_Studio_Pedestal_Hero'],
          [10, '02_Bagged_Header_Hero'],
          [8, '03_Complete_Release_FlatLay'],
          [7, '04_Seal_Front_and_Back'],
        ];
        const base = pressName(s, ui.activeIdx);
        for (const [idx, suffix] of shots) {
          drawScene(idx);
          const blob = await canvasToPngBlobSafe(canvas);
          const path = makeUniqueZipPath(used, `${base}_${suffix}.png`);
          zip.file(path, blob);
        }
        draw(); // restore selected scene
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        downloadBlob(zipBlob, `${base}_Sofubi_Drop_Shoot.zip`);
        toast('Exported 4-shot Sofubi Drop Shoot ZIP');
      } catch (err) {
        showLabError(err);
      } finally {
        dropBtn.disabled = false;
      }
    };
    draw();
  } catch (err) {
    showLabError(err);
  }
}

const LAB_I18N_WORDS = new Map(
  `Layers|レイヤー|圖層|图层|레이어|เลเยอร์
History|履歴|歷史|历史|기록|ประวัติ
← Back to Desk|← 編集に戻る|← 返回編輯|← 返回编辑|← 편집으로|← กลับไปแก้ไข
Character library|キャラクター庫|角色庫|角色库|캐릭터 보관함|คลังตัวละคร
Design Lab|デザインラボ|設計工房|设计工坊|디자인 랩|ห้องออกแบบ
Variations|バリエーション|變化|变化|변형|รูปแบบ
Borders|枠|框線|边框|테두리|กรอบ
Kit themes|セットテーマ|套組主題|套装主题|세트 테마|ธีมชุด
Colourways|配色|配色|配色|배색|ชุดสี
Foil|箔|箔膜|箔膜|박|ฟอยล์
Rarity|レア度|稀有度|稀有度|희귀도|ความหายาก
Artwork|原画|圖稿|图稿|원화|งานภาพ
Builder|キャラ作成|角色製作|角色制作|캐릭터 제작|ตัวสร้างตัวละคร
Vectors|ベクター|向量|矢量|벡터|เวกเตอร์
Cuts|型抜き|模切|模切|칼선|ไดคัท
Mockups|商品見本|商品模擬|商品模拟|목업|ภาพจำลอง
Releases|商品制作|發行製作|发行制作|발매 제작|ผลิตสินค้า
Print run|印刷部数|印量|印量|인쇄 수량|จำนวนพิมพ์
ICC proof|ICC 校正|ICC 校樣|ICC 校样|ICC 교정|ปรู๊ฟ ICC
Close ×|閉じる ×|關閉 ×|关闭 ×|닫기 ×|ปิด ×
Choose a design|デザインを選択|選擇設計|选择设计|디자인 선택|เลือกแบบ
Apply to series|全シリーズに適用|套用至系列|应用到系列|시리즈에 적용|ใช้ทั้งชุด
Apply to plate|この版に適用|套用至本版|应用到本版|현재 판에 적용|ใช้กับแผ่นนี้
Roll 24|24案を生成|產生24款|生成24款|24개 생성|สุ่ม 24 แบบ
Show starred|お気に入り|顯示收藏|显示收藏|즐겨찾기|แสดงรายการโปรด
Show all|すべて表示|顯示全部|显示全部|모두 표시|แสดงทั้งหมด
Add starred as plates|お気に入りを追加|新增收藏版|添加收藏版|즐겨찾기 추가|เพิ่มแบบที่ติดดาว
Contact sheet PNG|一覧 PNG|一覽 PNG|一览 PNG|모음 PNG|แผ่นรวม PNG
Backing card|台紙|背卡|背卡|배경카드|การ์ดรอง
Border|枠|框線|边框|테두리|กรอบ
Layout|配置|版面|布局|배치|เค้าโครง
Type|書体|字體|字体|서체|ตัวอักษร
Palette|色見本|色盤|调色板|팔레트|จานสี
Background|背景|背景|背景|배경|พื้นหลัง
Desk reflection|反射光|反光|反光|반사광|แสงสะท้อน
Motion tilt|端末の傾き|裝置傾斜|设备倾斜|기울기|การเอียง
Yōkai builder|妖怪メーカー|妖怪製作器|妖怪制作器|요괴 만들기|สร้างโยไค
Head|頭|頭部|头部|머리|หัว
Horns|角|角|角|뿔|เขา
Eyes|目|眼睛|眼睛|눈|ตา
Nose|鼻|鼻子|鼻子|코|จมูก
Mouth|口|嘴|嘴|입|ปาก
Extras|装飾|裝飾|装饰|장식|ส่วนเสริม
Aura|背景・襟|背景與衣領|背景与衣领|배경·옷깃|ออร่าและปกเสื้อ
Pull Seal Colours|シールの色を取込|套用貼紙配色|套用贴纸配色|씰 색상 가져오기|ดึงสีจากซีล
Push to Seal|シールへ配色適用|推送至貼紙|推送至贴纸|씰에 색상 적용|ส่งสีไปยังซีล
Lock|固定|鎖定|锁定|잠금|ล็อก
Mutate|変異|變異|变异|변이|สุ่มเปลี่ยน
Adjust|調整|調整|调整|조정|ปรับ
Size|サイズ|大小|大小|크기|ขนาด
Rotation|回転|旋轉|旋转|회전|หมุน
Save Yōkai SVG|妖怪 SVG保存|儲存妖怪 SVG|保存妖怪 SVG|요괴 SVG 저장|บันทึก SVG โยไค
Apply to seal|シールに適用|套用至貼紙|应用到贴纸|씰에 적용|ใช้กับซีล
Monster breakout|枠の飛び出し|突破邊框|突破边框|프레임 돌출|ภาพทะลุกรอบ
Behind frame|枠の後ろ|框後|框后|프레임 뒤|หลังกรอบ
Over frame|枠の前|框前|框前|프레임 앞|หน้ากรอบ
Over frame and title|枠と題名の前|框與標題前|框与标题前|제목과 틀 앞|หน้ากรอบและชื่อ
Paint foreground|前景を描く|繪製前景|绘制前景|전경 칠하기|ระบายด้านหน้า
Brush|ブラシ|筆刷|画笔|브러시|แปรง
Erase|消しゴム|擦除|擦除|지우기|ลบ
Undo stroke|一筆戻す|復原筆畫|撤销笔画|획 취소|ย้อนเส้น
Clear|消去|清除|清除|지우기|ล้าง
Head scale|頭部サイズ|頭部比例|头部比例|머리 크기|ขนาดหัว
Vector artwork|ベクター原画|向量圖稿|矢量图稿|벡터 원화|ภาพเวกเตอร์
Colours|色数|色數|色数|색상 수|จำนวนสี
Omit tiny paths|細部を省略|省略微小路徑|省略微小路径|작은 경로 생략|ละเส้นเล็ก
Trace head|トレース|描圖|描摹|추적|ลอกเส้น
Restore original SVG|元のSVGに戻す|還原SVG|恢复SVG|원본 SVG 복원|คืนค่า SVG
Save head SVG|頭部SVGを保存|儲存頭部SVG|保存头部SVG|머리 SVG 저장|บันทึกหัว SVG
Vector editor|ベクター編集|向量編輯|矢量编辑|벡터 편집|แก้ไขเวกเตอร์
Shape|図形|形狀|形状|도형|รูปทรง
Stroke|線|筆畫|描边|선|เส้น
Fill|塗り|填色|填色|채우기|สีพื้น
Width|幅|寬|宽|너비|ความกว้าง
Height|高さ|高|高|높이|ความสูง
Depth|奥行き|深度|深度|깊이|ความลึก
Scale|倍率|比例|比例|배율|มาตราส่วน
Hide / show|表示切替|隱藏或顯示|隐藏或显示|표시 전환|ซ่อนหรือแสดง
Reset|初期化|重設|重置|초기화|รีเซ็ต
Contour cut|輪郭カット|輪廓切割|轮廓切割|윤곽 자르기|ตัดตามขอบ
Cut margin in mm|余白 mm|邊距 mm|边距 mm|여백 mm|ระยะขอบ มม.
Preview cut|カット確認|預覽切線|预览切线|칼선 미리보기|ดูแนวตัด
Cut only|カット線のみ|僅切線|仅切线|칼선만|เฉพาะเส้นตัด
Product mockups|商品見本|商品模擬|商品模拟|상품 목업|ภาพจำลองสินค้า
Box & Ofuda strip|箱＋お札帯|盲盒與御札|盲盒与御札|박스·부적 띠|กล่องและแถบยันต์
Seal front + back|シール表＋裏|貼紙正反面|贴纸正反面|씰 앞·뒷면|ซีลหน้าและหลัง
Complete release flat-lay|全パッケージ一覧|完整包裝平拍|完整包装平拍|전체 패키지 플랫레이|ภาพรวมแพ็กเกจครบชุด
Scene|場面|場景|场景|장면|ฉาก
Surface|台面|桌面|桌面|표면|พื้นผิว
Toy size|玩具サイズ|玩具尺寸|玩具尺寸|장난감 크기|ขนาดของเล่น
Toy height|縦位置|垂直位置|垂直位置|세로 위치|ตำแหน่งแนวตั้ง
Light|光|光線|光线|조명|แสง
Release desk|商品制作|發行製作|发行制作|상품 제작|ผลิตสินค้า
Product|商品|商品|商品|상품|สินค้า
First|開始|起始|起始|시작|เริ่ม
Last|終了|結束|结束|끝|สิ้นสุด
Edition|限定数|總量|总量|총수량|ทั้งรุ่น
Prefix|接頭辞|前綴|前缀|접두어|คำนำหน้า
Message|メッセージ|訊息|信息|메시지|ข้อความ
QR link|QRリンク|QR連結|QR链接|QR 링크|ลิงก์ QR
Hide secrets|シークレットを隠す|隱藏隱藏款|隐藏隐藏款|시크릿 숨기기|ซ่อนแบบลับ
Preview|プレビュー|預覽|预览|미리보기|ดูตัวอย่าง
Serial ZIP|連番 ZIP|序號 ZIP|序号 ZIP|일련번호 ZIP|เลขชุด ZIP
Numbered card back|連番カード裏|編號卡背|编号卡背|번호 카드 뒷면|หลังการ์ดมีหมายเลข
Certificate|証明書|證書|证书|인증서|ใบรับรอง
Numbered seal|連番シール|編號貼紙|编号贴纸|번호 스티커|สติกเกอร์มีหมายเลข
Collector checklist|収集リスト|收藏清單|收藏清单|수집 목록|รายการสะสม
Toy catalogue|玩具カタログ|玩具目錄|玩具目录|완구 목록|แค็ตตาล็อก
Toy passport|玩具パスポート|玩具護照|玩具护照|완구 여권|พาสปอร์ตของเล่น
Hang tag|下げ札|吊牌|吊牌|행택|ป้ายแขวน
Thank-you card|お礼状|感謝卡|感谢卡|감사 카드|การ์ดขอบคุณ
Business card|名刺|名片|名片|명함|นามบัตร
Capsule insert|カプセル台紙|扭蛋插卡|扭蛋插卡|캡슐 카드|การ์ดแคปซูล
Lottery ticket|抽選券|抽獎券|抽奖券|추첨권|บัตรจับรางวัล
Instruction leaflet|説明書|說明書|说明书|설명서|ใบแนะนำ
Blind box|ブラインド箱|盲盒|盲盒|랜덤 상자|กล่องสุ่ม
Authenticity seal|認証シール|認證貼紙|认证贴纸|정품 스티커|สติกเกอร์รับรอง
Save counts|数量を保存|儲存數量|保存数量|수량 저장|บันทึกจำนวน
Save & export PDF|保存してPDF出力|儲存並匯出PDF|保存并导出PDF|저장 및 PDF 출력|บันทึกและส่งออก PDF
Reset to automatic|自動に戻す|恢復自動|恢复自动|자동으로 복귀|คืนค่าอัตโนมัติ
Proof plate|この版を校正|校樣本版|校样本版|현재 판 교정|ปรู๊ฟแผ่น
Check series|全版を確認|檢查系列|检查系列|시리즈 검사|ตรวจทั้งชุด
Proof PNG|校正 PNG|校樣 PNG|校样 PNG|교정 PNG|ปรู๊ฟ PNG
Report JSON|報告 JSON|報告 JSON|报告 JSON|보고서 JSON|รายงาน JSON
Ink limit %|総インキ量 %|總墨量 %|总墨量 %|잉크 한도 %|จำกัดหมึก %
Make a sticker|シールを作る|製作貼紙|制作贴纸|스티커 만들기|สร้างสติกเกอร์
Quick guide|使い方|快速指南|快速指南|빠른 안내|คู่มือย่อ
Try a sample above or upload your artwork. Name the character, pick a collection and save your sticker. Switch to Studio for detailed editing or Production for printing.|上の見本か自分の画像を選び、名前とデザインを決めて保存します。細かい調整は編集、印刷は印刷準備へ。|選擇範例或上傳圖片，輸入名稱，挑選系列並儲存。進階編輯請選工作室，印刷請選印刷準備。|选择示例或上传图片，输入名称，挑选系列并保存。高级编辑请选择工作室，印刷请选择印刷准备。|샘플이나 그림을 고르고 이름과 디자인을 선택한 뒤 저장하세요. 편집은 스튜디오에서, 인쇄는 제작에서 하세요.|เลือกตัวอย่างหรืออัปโหลดภาพ ตั้งชื่อ เลือกชุดและบันทึก แก้ไขในสตูดิโอหรือเตรียมพิมพ์ในโหมดผลิต
Upload artwork, choose a look and export. Plate edits affect one sticker. Series edits affect shared cards.|原画を選び、デザインを決めて書き出します。「個別」はこのシールのみ、「共通」は共通台紙に反映されます。|上傳圖片，選擇風格並匯出。單張僅更改目前貼紙，共用會更改共用背卡。|上传图片，选择风格并导出。单张仅更改当前贴纸，共用会更改共用背卡。|그림을 올리고 스타일을 고른 뒤 내보내세요. 개별은 현재 스티커에만, 공통은 공유 카드에 적용됩니다.|อัปโหลดภาพ เลือกสไตล์แล้วส่งออก แบบเดี่ยวใช้กับสติกเกอร์นี้ แบบรวมใช้กับการ์ดที่ใช้ร่วมกัน
01　Artwork & identity|01　原画と名前|01　圖案與名稱|01　图案与名称|01　그림과 이름|01　ภาพและชื่อ
03　Details & QR|03　詳細とQRコード|03　連結與 QR 碼|03　链接与二维码|03　링크 및 QR|03　ลิงก์และ QR
04　Save & export|04　保存と書き出し|04　儲存與匯出|04　保存与导出|04　저장 및 내보내기|04　บันทึกและส่งออก
Plate|個別|單張|单张|개별|เดี่ยว
Series|共通|共用|共用|공통|รวม
Sticker No.|シール番号|貼紙編號|贴纸编号|스티커 번호|เลขสติกเกอร์
Japanese name / Kanji (optional)|日本語名・漢字（任意）|日文名稱／漢字（選填）|日文名称／汉字（选填）|일본어 이름 / 한자 (선택)|ชื่อญี่ปุ่น / คันจิ (ไม่บังคับ)
Store / brand|店名・ブランド|店名／品牌|店名／品牌|상점 / 브랜드|ร้าน / แบรนด์
Series name|シリーズ名|系列名稱|系列名称|시리즈 이름|ชื่อชุด
Customise|カスタマイズ|自訂|自定义|맞춤 설정|ปรับแต่ง
Foil stock|箔の種類|箔材|箔材|박 종류|ชนิดฟอยล์
Show QR on card back|台紙裏にQRコードを表示|在背面顯示 QR 碼|在背面显示二维码|뒷면에 QR 표시|แสดง QR ด้านหลัง
Save complete sticker & card kit (.ZIP)|シールと台紙一式を保存（ZIP）|儲存貼紙與背卡套組（ZIP）|保存贴纸与背卡套装（ZIP）|스티커 및 카드 세트 저장 (ZIP)|บันทึกชุดสติกเกอร์และการ์ด (ZIP)
Handles|ハンドル|控制點|控制点|조절점|จุดปรับ
View|表示|顯示|显示|보기|มุมมอง
Expand|拡大|放大|放大|확대|ขยาย
Shrink|縮小|縮小|缩小|축소|ย่อ
Expand editor ▴|編集欄を広げる ▴|展開編輯區 ▴|展开编辑区 ▴|편집 영역 확장 ▴|ขยายตัวแก้ไข ▴
Show more preview ▾|プレビューを広げる ▾|放大預覽 ▾|放大预览 ▾|미리보기 확장 ▾|ขยายตัวอย่าง ▾
Balanced view ▴|標準表示 ▴|標準檢視 ▴|标准视图 ▴|기본 보기 ▴|มุมมองปกติ ▴
01　Artwork & name|01　画像と名前|01　圖案與名稱|01　图案和名称|01　그림과 이름|01　ภาพและชื่อ
02　Choose a look|02　デザイン|02　選擇風格|02　选择风格|02　스타일 선택|02　เลือกสไตล์
03　Save your sticker|03　シールを保存|03　儲存貼紙|03　保存贴纸|03　스티커 저장|03　บันทึกสติกเกอร์
Upload artwork|画像を選択|上傳圖片|上传图片|이미지 올리기|อัปโหลดภาพ
Browse all 15 collections|全15コレクションを見る|瀏覽全部 15 個系列|浏览全部 15 个系列|컬렉션 15개 모두 보기|ดูทั้ง 15 คอลเลกชัน
Surprise me|おまかせ|隨機搭配|随机搭配|무작위 조합|สุ่มชุด
★ Save style|★ スタイル保存|★ 儲存風格|★ 保存风格|★ 스타일 저장|★ บันทึกสไตล์
Download sticker PNG|シールPNGを保存|下載貼紙 PNG|下载贴纸 PNG|스티커 PNG 저장|ดาวน์โหลด PNG
Store / business name|店名・屋号|商店／公司名稱|店铺／公司名称|상점 / 업체명|ชื่อร้าน / ธุรกิจ
Character name|キャラクター名|角色名稱|角色名称|캐릭터 이름|ชื่อตัวละคร
Pan|手のひら|平移|平移|이동|เลื่อน
Create|作成|建立|创建|만들기|สร้าง
Collections|コレクション|系列|系列|컬렉션|คอลเลกชัน
Favourites|お気に入り|我的最愛|收藏|즐겨찾기|รายการโปรด
Recent|最近使ったスタイル|最近使用|最近使用|최근 사용|ล่าสุด
Search|検索|搜尋|搜索|검색|ค้นหา
Simple|簡易|簡易|简易|간단|แบบง่าย
Studio|編集|工作室|工作室|스튜디오|สตูดิโอ
Production|印刷準備|印刷準備|印刷准备|제작|การผลิต
Add head|頭部を追加|新增頭部|添加头部|머리 추가|เพิ่มหัว
Preflight|印刷前確認|印前檢查|印前检查|인쇄 전 검사|ตรวจงาน
Sticker exports|シール出力|匯出貼紙|导出贴纸|스티커 출력|ส่งออกสติกเกอร์
Card exports|カード出力|匯出卡片|导出卡片|카드 출력|ส่งออกการ์ด
Compare foils|箔を比較|對比箔膜|对比箔膜|포일 비교|เทียบฟอยล์
Bag Studio|袋入り見本|袋裝模擬|袋装模拟|봉투 스튜디오|จำลองถุง
Light table|透過・光沢確認|燈箱檢視|灯箱检视|라이트 테이블|โต๊ะไฟตรวจงาน
Card fit|台紙合わせ|背卡對位|背卡对位|카드 맞춤|เช็คขนาดการ์ด
Surfaces|表面加工|表面材質|表面材质|표면 마감|ผิววัสดุ
Lettering|和文レタリング|日文字體|日文字体|일본어 레터링|จัดอักษรญี่ปุ่น
Series names|シリーズ名簿|系列名稱|系列名称|시리즈 이름|รายชื่อชุด
Print check|印刷チェック|印刷檢查|印刷检查|인쇄 검사|ตรวจก่อนพิมพ์
Layout check|配置チェック|版面檢查|版面检查|레이아웃 검사|ตรวจเลย์เอาต์
Hanko|落款・はんこ|印章產生器|印章生成器|도장 생성기|สร้างตราประทับ`
    .split('\n')
    .map((line) => {
      const a = line.split('|');
      return [a[0], a];
    })
);
const labOrigTextMap = new WeakMap();
function translateLabDom() {
  if (typeof _applyingPhraseBreaks4234 !== 'undefined' && _applyingPhraseBreaks4234) return;
  const idx = Math.max(0, STUDIO_LANGS.indexOf(studioLang));
  const targets = document.querySelectorAll(
    '#pressLab,#compactToolsBar,#btnLabSearch,#explore,#workspaceTabs,#panDesk,#selWorkspace,#btnLayers,#btnExpandStage,#btnToggleHandles,#mobileSheetHandle,#btnStageViewMenu'
  );
  for (const el of targets) {
    if (typeof stripNaturalPhraseBreaks4234 === 'function') stripNaturalPhraseBreaks4234(el);
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (n.parentElement.closest('svg,article,pre,#labRows,textarea')) continue;
      const word = n.data.trim(),
        key = labOrigTextMap.get(n) || word,
        row = LAB_I18N_WORDS.get(key);
      if (!row) continue;
      labOrigTextMap.set(n, key);
      if (word !== row[idx]) n.data = n.data.replace(word, row[idx]);
    }
  }
  if (typeof applyNaturalPhraseBreaks4234 === 'function' && ['ja', 'zh-TW', 'zh-CN', 'th'].includes(studioLang)) {
    applyNaturalPhraseBreaks4234([labEl('pressLab'), labEl('compactToolsBar')]);
  }
}
function observeLabLocale(dlg) {
  // Rebuilding phrase breaks changes child nodes in the observed panels.
  // Consume those synchronous mutations so they cannot trigger another pass.
  const observer = new MutationObserver(() => {
    translateLabDom();
    observer.takeRecords();
  });
  for (const el of [dlg, labEl('compactToolsBar')]) observer.observe(el, { childList: true, subtree: true });
  translateLabDom();
  observer.takeRecords();
}

for (const [key, label] of Object.entries({
  'Front and back': '表と裏',
  Front: '表',
  Back: '裏',
  Insert: '封入物',
  'Card with seal': 'シール付き台紙',
  'Loose seal': 'シールのみ',
  'Figure only': 'フィギュアのみ',
  'Clear stock': '透明素材',
  'No white ink': '白インクなし',
  'Spot white mask': '白版',
  Finish: '仕上げ',
  'Clear cello': '透明フィルム',
  'Frosted matte': '半透明マット',
  'Tinted vinyl': '色付きビニール',
  Staples: 'ホチキス留め',
  '1 · Centre': '中央1か所',
  '2 · Sides': '両端2か所',
  '3 · Wide': '3か所',
  Background: '背景',
  'Warm paper': '生成りの紙',
  Charcoal: 'チャコール',
  'Cool grey': 'クールグレー',
  Transparent: '透明',
  'Visible bag length': '袋の見える長さ',
  'Shared photo': '共通写真',
  'Photo size': '写真の大きさ',
  'Remove shared photo': '共通写真を削除',
  'All views ZIP': '全方向の画像（ZIP）',
  'Save setup': '設定を保存',
  'Match photos by filename': 'ファイル名で写真を照合',
  'PNG views': 'PNGの構図',
  'Front and back together': '表裏を並べる',
  'Front only': '表のみ',
  'Back only': '裏のみ',
  'All three views': '全3種',
  Pixels: 'ピクセル数',
  'A4 contact sheet': 'A4一覧表',
  'Series ZIP': 'シリーズ一括出力（ZIP）',
  'Card sleeve': '台紙入り',
  'PNG at trim': '仕上がりサイズのPNG',
  'Omit background in print exports': '印刷用データから背景を除く',
  'Keep this surface during Shuffle and Variations': 'シャッフルやバリエーション作成時も表面加工を維持',
  'Save settings': '設定を保存',
  'Copy surface and lock setting to series': '表面加工と固定設定をシリーズ全体に適用',
  'Checks indicate transparency. Sleeve lighting and moving reflections are preview effects.':
    '市松模様は透明部分です。スリーブの照明や反射の動きはプレビュー専用です。',
  'Series names': 'シリーズ名簿',
  Lettering: '和文レタリング',
  Surfaces: '表面加工',
  'Card fit': '台紙合わせ',
  'Light table': '透過・光沢確認',
  'Bag Studio': '袋入り見本',
  'Print check': '印刷チェック',
  View: '表示',
  Seal: 'シール',
  Sleeve: '台紙入り',
  'Side by side': '並べて表示',
  'Studio background': '撮影背景',
  Ivory: 'アイボリー',
  Graphite: '墨色',
  'Deep teal': '深緑',
  'Light position': '光の位置',
  Gloss: '光沢',
  'Tilt with the light': '光に合わせて傾ける',
  'Inspect spot white in pink': '白版をピンクで確認',
  Play: '再生',
  Pause: '一時停止',
  'Loop GIF': 'ループGIF',
  'Drag across the preview to move the light. Both views use the same seal. The card shows through clear areas. Controls affect these previews and downloads only.':
    'プレビューをドラッグすると光が動きます。透明部分から台紙が透けて見えます。設定はこの画面とここからの書き出しにのみ反映されます。',
  'Fit pocket to seal': 'シールに枠を合わせる',
  'Show seal': 'シールを表示',
  'Show card through clear areas': '透明部分に台紙を表示',
  'Print guides': '印刷ガイド',
  'A4 fitting sheet · all sizes': '全サイズの試し刷り（A4）',
  'Inspection view': '確認表示',
  Colour: 'カラー',
  'White mask': '白版',
  'White overlay': '白版の重ね表示',
  'Registration PDF · A4': '見当合わせ用PDF（A4）',
  'Measured width (mm)': '実測幅（mm）',
  'Pink shows spot white in overlay view. Check fine teeth, lettering and edges at full size.':
    '重ね表示では白版がピンクで表示されます。細部や文字、輪郭を原寸でご確認ください。',
}))
  if (!LAB_I18N_WORDS.has(key)) LAB_I18N_WORDS.set(key, [key, label, key, key, key, key]);
