'use strict';
// These themes are original studio interpretations. Stored designs contain style fields only.
const STUDIO_COLLECTIONS = [
  [
    '昭和ホラー',
    'Shōwa horror',
    'web20',
    'star38',
    'makie',
    'plateB',
    'clouds6',
    'ff9c25',
    'c51428',
    'dfb064',
    'Anton',
    'sunset',
    'hanko',
  ],
  [
    '妖怪絵巻',
    'Yōkai scroll',
    'kumo',
    'pearl38',
    'washi',
    'plate46',
    'clouds6',
    '3c4864',
    '88281f',
    'a87b37',
    'Yuji Boku',
    'gradient',
    'hanko-gourd',
  ],
  [
    '地獄',
    'Jigoku · Hell',
    'fire20',
    'oil',
    'cover1880',
    'raimon',
    'none',
    'fff376',
    'ec291c',
    'f6a53c',
    'Alfa Slab One',
    'gradient',
    'diamond',
  ],
  [
    '極楽',
    'Gokuraku · Paradise',
    'shippo',
    'leaf38',
    'plate47',
    'plate46',
    'blossoms56',
    'fff8cc',
    '83dee1',
    'e4bb55',
    'Dela Gothic One',
    'gold',
    'double-circle',
  ],
  [
    '江戸',
    'Edo indigo',
    'ajiro',
    'silver38',
    'aiiro',
    'plateC',
    'bambooC',
    'fff4c9',
    '305986',
    'b39e70',
    'Yuji Boku',
    'gradient',
    'hanko',
  ],
  [
    '怪獣',
    'Vintage kaiju',
    'uroko',
    'diamond38',
    'uguisu',
    'plateG',
    'none',
    'f2fa5e',
    '128b5e',
    'bacc4f',
    'Anton',
    'gradient',
    'octagon',
  ],
  [
    '駄菓子屋',
    'Candy shop',
    'ichimatsu',
    'prism',
    'shuiro',
    'double',
    'blossoms56',
    'fff395',
    'ef4067',
    'ffca39',
    'Alfa Slab One',
    'gradient',
    'double-circle',
  ],
  [
    '暴走族',
    'Bōsōzoku',
    'bolt20',
    'lathe22',
    'makie',
    'raimon',
    'none',
    'ffffff',
    'a90011',
    'dcd9d0',
    'Anton',
    'chrome',
    'hanko',
  ],
  [
    '祭り',
    'Matsuri',
    'asanoha',
    'confetti',
    'shuiro',
    'plate46',
    'clouds6',
    'fff3c7',
    'c72332',
    'f2b638',
    'Dela Gothic One',
    'gradient',
    'hanko-gourd',
  ],
  [
    '家紋',
    'Family crest',
    'kikko',
    'pearl38',
    'plate32',
    'double',
    'medallions47',
    'ffffff',
    '84a8bf',
    'dfbd77',
    'Yuji Boku',
    'solid',
    'double-circle',
  ],
  [
    '漆黒',
    'Black lacquer',
    'sayagata',
    'black',
    'makie',
    'plateB',
    'medallions47',
    'f7d68a',
    'c28c30',
    'd6aa49',
    'Alfa Slab One',
    'gold',
    'diamond',
  ],
  [
    '浮世絵',
    'Ukiyo-e',
    'seigaiha',
    'wave38',
    'aiiro',
    'plateG',
    'clouds6',
    'fff5cd',
    '387eac',
    'f5cf83',
    'Yuji Boku',
    'gradient',
    'hanko',
  ],
  [
    'サイバー',
    'Cyberpunk',
    'kakutsunagi',
    'grid38',
    'plate32',
    'raimon',
    'none',
    '22f7ff',
    'fa55cb',
    '70d3ed',
    'Montserrat',
    'chrome',
    'octagon',
  ],
  [
    '毒々',
    'Toxic horror',
    'ooze20',
    'aurora',
    'uguisu',
    'plateC',
    'none',
    'eaff4c',
    '6ed119',
    'c8fd55',
    'Dela Gothic One',
    'gradient',
    'hanko-gourd',
  ],
  [
    '秘蔵',
    'Secret edition',
    'hanabishi',
    'glass38',
    'plate47',
    'plate46',
    'blossoms56',
    'ffbcf2',
    '953b9a',
    'f4c653',
    'Alfa Slab One',
    'gold',
    'octagon',
  ],
  // Append to preserve the numerical IDs of saved collections.
  ['黄金勇者','Classic Hero','hanabishi','satinGold','makie','plateB','none','ffdf32','db2525','f7ce54','Dela Gothic One','pop','octagon'],
  ['銀の魔王','Classic Demon','fire20','satinSilver','cover1880','raimon','none','ffdf18','bc152a','e5e8ef','Dela Gothic One','manga','octagon'],
  ['昭和漫画','Retro Comic','kumo','pearl38','washi','plate46','none','ff5631','206ab3','ffe169','Dela Gothic One','showa','hanko-gourd'],
];
function buildCollectionTheme(i, s) {
  const [
    ja,
    en,
    borderStyle,
    stock,
    palettePreset,
    frameStyle,
    overlay,
    a,
    b,
    g,
    font,
    titleFill,
    crestShape,
  ] = STUDIO_COLLECTIONS[i];
  const titleFont = /[ぁ-ヿ一-龯]/.test(s.titleText) && font !== 'Yuji Boku' ? 'Dela Gothic One' : font;
  const style = {
    borderStyle,
    cornerStyle: 'match',
    layoutMode: 'band',
    borderFill: [3, 10, 14].includes(i) ? 'gold-grad' : 'solid',
    col1: '#' + a,
    col2: '#' + b,
    gold: '#' + g,
    accent: CARD_PALETTES[palettePreset].baseBg,
    titleFont,
    titleFill,
    titleInk1:null, titleInk2:null, titleTrimInk:null, letterInks:null, comicSound:titleFill === 'showa' ? 'ドカーン！' : '',
    crestShape,
    roughBorder: [0, 1, 11].includes(i),
    titleHalftone: [0, 5, 6, 7].includes(i),
  };
  Object.assign(style, {
    backdrop: stock === 'black' ? 'black' : 'holo',
    holoStyle: stock === 'black' ? 'gold' : stock,
    foilLift38: null,
    foilTint30: null,
    centerFillMode: 'none',
    starburstMode: [2, 5, 6, 8].includes(i) ? 'rays' : 'none',
    starburstCol: '#' + a,
    starburstOp: 23,
  });
  if (['pop','manga','showa'].includes(titleFill)) {
    Object.assign(style, {
      layoutMode:'rails', borderW:0.7, cornerScale:0.75, accent:'#201923',
      foilLift38:12, titleInk1:style.col1,
      titleHalftone:false, cornerInlay:false
    });
  }
  return {
    name: ja + ' · ' + en,
    theme: true,
    style,
    card: {
      palettePreset,
      ...CARD_PALETTES[palettePreset],
      pattern: borderStyle,
      frameStyle,
      overlay,
      patOp: 16,
      groundStyle: [0, 2, 5, 12].includes(i)
        ? 'bokashi-vignette'
        : [1, 11].includes(i)
          ? 'kumo-split'
          : 'solid',
      headFont: titleFont,
    },
  };
}
const pickEnJa = (en, ja) => {
  if (studioLang === 'en') return en;
  if (studioLang === 'ja') return ja;
  if (typeof I18N_TEXT_MAP === 'object' && Object.hasOwn(I18N_TEXT_MAP, en)) {
    return tUi(en);
  }
  return en;
};
function readStudioPref(key, otherwise) {
  try {
    return JSON.parse(localStorage.getItem('haku39.' + key)) ?? otherwise;
  } catch {
    return otherwise;
  }
}
function writeStudioPref(key, val) {
  try {
    localStorage.setItem('haku39.' + key, JSON.stringify(val));
    return true;
  } catch {
    toast('Browser storage unavailable. Save your project as JSON.');
    return false;
  }
}
const STYLE_FIELD_KEYS = {
  style:
    'borderStyle cornerStyle cornerOverrides borderFill borderFinishes layoutMode roughBorder borderW cornerScale patternDens keyline cornerInlay cornerInlayCol titleFont kanjiFont titleFill letterInks comicSound comicSoundX comicSoundY comicSoundAngle comicSoundScale titleInk1 titleInk2 titleTrimInk titleHalftone titleJitter inkBleed dieCutCorners outerStroke shadowOffset plateShift crestShape col1 col2 gold accent backdrop holoStyle holoTexture foilTint30 foilLift38 centerFillMode centerFillPattern centerFillCol centerFillOp centerFillFoilMode centerFillInvert centerFillScale starburstMode starburstCol starburstOp colourway',
  card: 'palettePreset baseBg accent gold patInk textCol frameStyle frameWidth pocketFrameStyle overlay pattern patOp groundStyle groundHalftone washiGrain headFont headEmblem backEmblem ofudaSize ofudaLayout ofudaStock ofudaBorder ofudaStampStyle ofudaWeathered ofudaFoldPos',
};
function extractStylePatch(s, c) {
  const fields = (obj, k) =>
    Object.fromEntries(
      STYLE_FIELD_KEYS[k]
        .split(' ')
        .filter((key) => Object.hasOwn(obj, key))
        .map((key) => [key, obj[key]])
    );
  const style = fields(s, 'style');
  if (style.holoStyle === 'custom21') {
    delete style.holoStyle;
    delete style.backdrop;
  }
  return { style, card: fields(c, 'card') };
}
function storeStyleEntry(key, obj) {
  const list = readStudioPref(key, []);
  const sig = (v) => JSON.stringify([v.style, v.card]);
  const entry = { ...obj, id: Date.now(), name: String(obj.name || 'Style').slice(0, 72) };
  if (writeStudioPref(key, [entry, ...list.filter((v) => sig(v) !== sig(obj))].slice(0, key === 'recent' ? 12 : 60)))
    return true;
}
function saveCurrentStyle() {
  const s = stickers[ui.activeIdx];
  if (
    storeStyleEntry('saved', { ...extractStylePatch(s, card), name: s.titleText + ' · ' + formatPatternLabel(s.borderStyle) })
  )
    toast(pickEnJa('Style saved to Favourites', 'お気に入りに保存しました'));
}
function renderStylePairPreview(s, patch, face = 0) {
  const model = { ...s, ...patch.style },
    prior = card;
  try {
    card = { ...prior, ...patch.card };
    const id = 'stylepair' + ++pressSequence + '-';
    if (face === 1) return labPreview(model);
    if (face === 2) return renderCardFrontSVG(id + 'f-', {includeBleed:false,showSleeve:true,plate26:model});
    if (face === 3) return renderCardBackSVG(id + 'b-', {includeBleed:false,plate26:model});
    return (
      '<div class="style-trio-preview">' +
      labPreview(model) +
      renderCardFrontSVG(id + 'f-', { includeBleed: false, showSleeve: true, plate26: model }) +
      renderCardBackSVG(id + 'b-', { includeBleed: false, plate26: model }) +
      '</div>'
    );
  } finally {
    card = prior;
  }
}
// Use the same effective treatment for tiles, proofs and the finished sticker.
function createFoilLocked() {
  return document.body.dataset.createStep === 'foil' && document.getElementById('lockCreature')?.checked;
}
function foilSurfaceOnly(style) {
  return Object.fromEntries(Object.entries(style).filter(([key]) => /^(holo|foil|backdrop|centerFill|starburst)/.test(key)));
}
function effectiveLook(st, patch) {
  const style = { ...patch.style };
  if (patch.theme && /[ぁ-ヿ一-龯]/.test(st.titleText) &&
      ['Anton','Alfa Slab One','Montserrat'].includes(style.titleFont))
    style.titleFont = 'Dela Gothic One';
  if (st.lockStock23)
    for (const key of Object.keys(style))
      if (/^(holo|foil|backdrop|centerFill|starburst)/.test(key)) delete style[key];
  return patch.theme && createFoilLocked() ? foilSurfaceOnly(style) : style;
}
function applyStylePatch(patch, all = false, separate = false) {
  if (patch.theme && createFoilLocked()) patch = {...patch,card:{}};
  if (historyDebounceTimer !== null) commitHistoryNow();
  const active = stickers[ui.activeIdx];
  if (separate && !all && !active.cardOverride && Object.keys(patch.card).length) {
    active.cardOverride = structuredClone(sharedCard);
    syncActiveCardBinding();
  }
  for (const st of all ? stickers : [active]) Object.assign(st, effectiveLook(st, patch));
  Object.assign(card, patch.card);
  if (all) {
    if (typeof sharedCard !== 'undefined' && sharedCard) Object.assign(sharedCard, patch.card);
    for (const st of stickers) {
      if (st && st.cardOverride) Object.assign(st.cardOverride, patch.card);
    }
  }
  restoreProjectVectors(stickers, card);
  storeStyleEntry('recent', patch);
  labSave(patch.name);
  if (typeof playHankoStamp77 === 'function') {
    playHankoStamp77('印', patch && patch.name ? patch.name : '');
  }
}
// Historical period & movement grouping for the 15 studio collections (v40.54)
const COLLECTION_ERAS = [
  'showa', // 0: Shōwa horror
  'edo',   // 1: Yōkai scroll
  'edo',   // 2: Jigoku · Hell
  'edo',   // 3: Gokuraku · Paradise
  'edo',   // 4: Edo indigo
  'showa', // 5: Vintage kaiju
  'showa', // 6: Candy shop
  'showa', // 7: Bōsōzoku
  'edo',   // 8: Matsuri
  'edo',   // 9: Family crest
  'meiji', // 10: Black lacquer
  'edo',   // 11: Ukiyo-e
  'heisei',// 12: Cyberpunk
  'heisei',// 13: Toxic horror
  'meiji', // 14: Secret edition
  'showa', 'showa', 'showa', // Classic Hero, Classic Demon, Retro Comic
];

const ERA_FILTER_TABS = [
  { id: 'all', en: 'All', ja: 'すべて' },
  { id: 'edo', en: 'Edo 江戸', ja: '江戸' },
  { id: 'meiji', en: 'Meiji 明治', ja: '明治' },
  { id: 'showa', en: 'Shōwa 昭和', ja: '昭和' },
  { id: 'heisei', en: 'Heisei Indie 平成', ja: '平成インディーズ' },
];

function renderCollectionsPanel(area, s, source) {
  const saved = source === 'Favourites',
    recent = source === 'Recent';
  const items =
    saved || recent ? readStudioPref(saved ? 'saved' : 'recent', []) : STUDIO_COLLECTIONS.map((_, i) => buildCollectionTheme(i, s));
  const t = pickEnJa;
  const library = !saved && !recent;
  const independent = isActiveCardIndependent();
  area.innerHTML = `
    <div class="collections-layout">
      <div class="collection-library">
        <div class="collection-toolbar">
          <select id="collectionEraBar" aria-label="${t('Collection period','時代')}"></select>
          <button type="button" id="btnRandomCollection">${t('Surprise me','おまかせ')}</button>
          <select id="collectionActions" aria-label="${t('Collection actions','コレクションの操作')}">
            <option value="" disabled selected>${t('More','その他')}</option>
            <option value="save">${t('Save current sticker style','現在のスタイルを保存')}</option>
            <option value="catalogue">${t('Full-screen catalogue','見本帳を開く')}</option>
          </select>
        </div>
        <div class="collection-list" role="group" aria-label="${t('Collections','コレクション')}"></div>
      </div>
      <div class="collection-proof">
        <div class="collection-heading">
          <div aria-live="polite"><strong id="lblCollectionName"></strong>
            <div id="collectionMotifNote"></div>
          </div>
          <button type="button" id="btnFavouriteCollection"></button>
        </div>
        <div class="collection-views">
          <select id="selCollectionCompare" aria-label="${t('Preview','プレビュー')}"></select>
          <div role="group" aria-label="${t('Compare','比較')}">
            <button type="button" id="btnProofBefore">${t('Before','変更前')}</button>
            <button type="button" id="btnProofAfter">${t('After','変更後')}</button>
          </div>
        </div>
        <div id="collectionProofArt"></div>
        <div class="collection-apply">
          <select id="collectionScope" aria-label="${t('Apply to','適用先')}"></select>
          <button type="button" class="primary" id="btnApplyCollection">${t('Apply collection','コレクションを適用')}</button>
        </div>
      </div>
    </div>`;
  const choices = area.querySelector('.collection-list');
  const era = labEl('collectionEraBar'), actions = labEl('collectionActions');
  const random = labEl('btnRandomCollection'), favourite = labEl('btnFavouriteCollection');
  const compare = labEl('selCollectionCompare'), scope = labEl('collectionScope');
  const proof = labEl('collectionProofArt'), note = labEl('collectionMotifNote');
  const beforeBtn = labEl('btnProofBefore'), afterBtn = labEl('btnProofAfter');
  let current = 0, before = false;
  let matches = items.map((_, i) => i);
  const historical = t('Historical packaging','日本の歴史的包装');
  if (library) {
    for (const period of ERA_FILTER_TABS)
      era.add(new Option(period.id === 'all' ? t('All periods','すべて') : t(period.en, period.ja), period.id));
    era.add(new Option(historical, 'historical'));
  } else {
    era.remove();
    actions.add(new Option(historical, 'historical'));
  }
  function openHistory(triggerEl) {
    openHistoricalPackagingModal42('meiji-hikifuda', {triggerEl});
  }
  actions.onchange = () => {
    const value = actions.value;
    actions.value = '';
    if (value === 'catalogue') openLooks87(matches.map(i => items[i]), matches.indexOf(current));
    if (value === 'historical') openHistory(actions);
    if (value === 'save') {
      saveCurrentStyle();
      if (saved) renderCollectionsPanel(area, s, source);
      else if (items.length) syncFavourite();
    }
  };
  if (saved) {
    const quick = document.createElement('div');
    quick.className = 'fav-quick-add';
    const extras = document.createElement('details');
    extras.className = 'materialExtras';
    const summary = document.createElement('summary');
    summary.textContent = t('Save a border, font or foil','枠・書体・箔を保存');
    extras.append(summary, quick);
    choices.before(extras);
    for (const [id, key, name] of [
      ['sBorderStyle', 'borderStyle', 'Border'],
      ['sTitleFont', 'titleFont', 'Font'],
      ['sHoloStyle', 'holoStyle', 'Foil'],
    ]) {
      const row = document.createElement('div'),
        select = labEl(id).cloneNode(true);
      select.removeAttribute('id');
      select.hidden = false;
      select.className = '';
      select.value = s[key];
      select.setAttribute('aria-label', name);
      if (key === 'holoStyle') select.querySelector('[value="custom21"]')?.remove();
      const star = makeLabButton('★ ' + name, () => {
        if (!select.value) return;
        const style = { [key]: select.value };
        if (key === 'holoStyle') style.backdrop = 'holo';
        storeStyleEntry('saved', { name: name + ' · ' + select.selectedOptions[0].text, style, card: {} });
        renderCollectionsPanel(area, s, source);
      });
      row.append(select, star);
      quick.append(row);
    }
  }
  if (!items.length) {
    area.querySelector('.collection-proof').remove();
    random.remove();
    actions.querySelector('[value=catalogue]').remove();
    choices.textContent = saved ? t('No saved styles yet.', '保存したスタイルはありません。')
      : t('No recent styles yet.', '最近のスタイルはありません。');
    return;
  }
  // The first four indices are shared with renderStylePairPreview.
  const faces = [t('Full kit','全体'), t('Sticker','シール'), t('Card front','台紙表'), t('Card back','台紙裏')];
  faces.forEach((label, i) => compare.add(new Option(label, i)));
  const comparisons = document.createElement('optgroup');
  comparisons.label = t('Compare','比較');
  faces.slice(1).forEach((label,i) => comparisons.append(new Option(t('Compare','比較') + ' · ' + label, i + 4)));
  compare.append(comparisons);
  compare.value = matchMedia('(max-width: 760px)').matches ? '1' : '0';
  const patchFor = item => ({...extractStylePatch(item.style,item.card), name:item.name, theme:item.theme});
  const number = i => String(i + 1).padStart(2,'0');
  const signature = item => JSON.stringify([item.style,item.card]);
  function syncFavourite() {
    const on = saved || readStudioPref('saved', []).some(entry => signature(entry) === signature(items[current]));
    favourite.textContent = on ? '★' : '☆';
    favourite.title = on ? t('Remove from favourites','お気に入りから削除') : t('Add to favourites','お気に入りに追加');
    favourite.setAttribute('aria-label', t('Favourite collection','お気に入り'));
    favourite.setAttribute('aria-pressed', String(on));
  }
  function renderProof() {
    const mode = Number(compare.value);
    const split = mode > 3;
    const face = split ? mode - 3 : mode;
    const patch = patchFor(items[current]);
    patch.style = effectiveLook(s, patch);
    if (patch.style.titleFont) ensureFontLoaded(findFont(patch.style.titleFont, TITLE_FONTS), s.titleText);
    const render = prior => renderStylePairPreview(s, prior ? {style:{}, card:{}} : patch, face);
    beforeBtn.parentElement.hidden = split;
    beforeBtn.setAttribute('aria-pressed', String(before));
    afterBtn.setAttribute('aria-pressed', String(!before));
    proof.classList.toggle('split-proof', split);
    if (split) {
      proof.innerHTML = [beforeBtn, afterBtn].map((button,i) =>
        `<figure><figcaption>${escXml(button.textContent)}</figcaption>${render(i === 0)}</figure>`).join('');
    } else proof.innerHTML = render(before);
  }
  function selectCollection(i, reveal = true) {
    current = i;
    before = false;
    const item = items[i];
    for (const [index, button] of [...choices.children].entries())
      button.setAttribute('aria-pressed', String(index === i));
    // Reveal the tile without scrolling the proof or the page on phones.
    if (reveal) {
      const tile = choices.children[i].getBoundingClientRect();
      const bounds = choices.getBoundingClientRect();
      const left = Math.min(0, tile.left - bounds.left - 3) + Math.max(0, tile.right - bounds.right + 3);
      const top = Math.min(0, tile.top - bounds.top - 3) + Math.max(0, tile.bottom - bounds.bottom + 3);
      choices.scrollBy({left, top, behavior:'instant'});
    }
    labEl('lblCollectionName').textContent = (library ? number(i) + ' · ' : '') + item.name;
    const border = item.style.borderStyle;
    const motif = border && getMotifCulturalNote(border);
    const period = library && ERA_FILTER_TABS.find(tab => tab.id === COLLECTION_ERAS[i]);
    const borderName = border && (formatPatternLabel(border) || motif?.label);
    note.textContent = [period && t(period.en, period.ja), borderName && t('Border','枠') + ' · ' + borderName]
      .filter(Boolean).join('  /  ');
    note.title = motif?.note || '';
    note.hidden = !note.textContent;
    const hasCard = Object.keys(patchFor(item).card).length > 0;
    const shared = hasCard && !independent;
    scope.replaceChildren();
    scope.add(new Option(!hasCard ? t('This sticker','このシール') : shared
      ? t('Sticker + shared card','シールと共通台紙') : t('This sticker + card','このシールと台紙'), 'active'));
    if (shared) scope.add(new Option(t('Only this sticker + card','このシールと台紙のみ'), 'separate'));
    if (stickers.length > 1) scope.add(new Option(t('All designs','全シリーズ') + ' (' + stickers.length + ')', 'series'));
    syncFavourite();
    renderProof();
  }
  items.forEach((item,i) => {
    const button = makeLabButton('', () => selectCollection(i));
    button.type = 'button';
    button.className = 'collection-thumb-btn';
    button.title = item.name;
    const model = {...s, ...effectiveLook(s, patchFor(item))};
    const svg = renderStickerSVG(model, 'cthumb' + (++pressSequence) + '-', {includeBackdrop:true, includeArt:true});
    const label = library ? STUDIO_COLLECTIONS[i][studioLang === 'ja' ? 0 : 1] : item.name;
    button.innerHTML = `<span class="collection-mini-svg" aria-hidden="true">${svg}</span>
      <span class="collection-thumb-meta">${library ? number(i) + ' · ' : ''}${escXml(label)}</span>`;
    choices.append(button);
  });
  let filter = 'all';
  era.onchange = () => {
    if (era.value === 'historical') {
      era.value = filter;
      return openHistory(era);
    }
    filter = era.value;
    matches = items.map((_,i) => i).filter(i => filter === 'all' || COLLECTION_ERAS[i] === filter);
    for (const [i, button] of [...choices.children].entries()) button.hidden = !matches.includes(i);
    random.disabled = matches.length < 2;
    selectCollection(matches.includes(current) ? current : matches[0]);
  };
  random.disabled = matches.length < 2;
  random.onclick = () => selectCollection(pickRand(matches.filter(i => i !== current)));
  beforeBtn.onclick = () => { before = true; renderProof(); };
  afterBtn.onclick = () => { before = false; renderProof(); };
  compare.onchange = () => { before = false; renderProof(); };
  favourite.onclick = () => {
    const item = items[current];
    if (favourite.getAttribute('aria-pressed') === 'true') {
      const kept = readStudioPref('saved', []).filter(entry => signature(entry) !== signature(item));
      if (!writeStudioPref('saved', kept)) return;
      if (saved) return renderCollectionsPanel(area, s, source);
    } else storeStyleEntry('saved', item);
    syncFavourite();
  };
  labEl('btnApplyCollection').onclick = async () => {
    const target = scope.value;
    const all = target === 'series';
    const item = items[current];
    if (all && !await studioConfirm(t(
      `Apply this style to all ${stickers.length} stickers and their backing cards?`,
      `全${stickers.length}枚のシールと台紙に適用しますか？`), t('Apply to all designs','全シリーズに適用'))) {
      scope.value = 'active';
      return;
    }
    if (!scope.isConnected || s !== stickers[ui.activeIdx] || item !== items[current]) return;
    applyStylePatch(patchFor(item), all, target === 'separate');
  };
  selectCollection(0, false);
}
function sanitizeHexColor(c) {
  return /^#[0-9a-f]{6}$/i.test(c) ? c : '#bf9952';
}


// === v41.58 User-Created Templates & Template Sharing ===
const USER_TEMPLATES_STORAGE_KEY58 = 'haku_user_templates_v1';
const USER_TEMPLATE_CATEGORIES58 = ['Seal + Card', 'Seal Only', 'Packaging Suite', 'Header + Ofuda'];

function loadUserTemplates58() {
  try {
    const raw = localStorage.getItem(USER_TEMPLATES_STORAGE_KEY58);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((t) => t && t.id && t.name && (t.sticker || t.card)) : [];
  } catch {
    return [];
  }
}

function saveUserTemplates58(list) {
  try {
    localStorage.setItem(USER_TEMPLATES_STORAGE_KEY58, JSON.stringify((list || []).slice(0, 64)));
  } catch {}
}

function captureUserTemplate58(s = stickers[ui.activeIdx], c = card, meta = {}) {
  const basePatch = typeof extractStylePatch === 'function' ? extractStylePatch(s, c) : { sticker: {}, card: {} };
  const stickerPatch = { ...(basePatch.sticker || {}) };
  // Include advanced v41.46–v41.49 styling fields without embedding heavy raster art assets
  const extraStickerKeys = [
    'titleEffect46',
    'titleMetalRings46',
    'furiganaArch46',
    'tategakiStyle46',
    'tategakiSide',
    'vinylSim47',
    'foilEditor48',
    'vintagePrint49',
    'backdrop',
    'holoStyle',
    'holoTexture',
  ];
  for (const k of extraStickerKeys) {
    if (s && s[k] !== undefined) {
      const val = structuredClone(s[k]);
      if (k === 'foilEditor48' && val && typeof val === 'object') val.customMaskAssetId = null;
      stickerPatch[k] = val;
    }
  }
  const cardPatch = { ...(basePatch.card || {}) };
  const extraCardKeys = [
    'hcFrontLayout',
    'hcBackLayout',
    'hcBackTheme',
    'hcTitleWarp',
    'hcFont42',
    'hcTitleStyle42',
    'hcFrameStyle42',
    'hcGroundFx42',
    'hcTategakiBand42',
    'hcArtBadge42',
    'hcArtKeyline42',
    'hcBackStyle42',
    'hcBackEdition42',
    'hcBackHanko42',
    'hcTemplate42',
    'hcFlashBadge42',
    'hcFlashText42',
    'hcPriceTag42',
    'hcPriceStyle42',
    'hcTitleScale42',
    'hcCollabMaker42',
    'hcStoryEn42',
    'hcStoryJa42',
    'hcStockFinish42',
    'hcStampMode',
    'hcRisoMode',
    'hcAgedCard',
    'ofudaLayout',
    'ofudaStock',
    'ofudaBorder',
    'ofudaStampStyle',
    'ofudaWeathered',
  ];
  for (const k of extraCardKeys) {
    if (c && c[k] !== undefined) cardPatch[k] = c[k];
  }
  const category = USER_TEMPLATE_CATEGORIES58.includes(meta.category) ? meta.category : 'Seal + Card';
  return {
    schema: 'haku-template-v1',
    id: meta.id || 'tpl_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
    name: String(meta.name || (s && s.titleText) || 'Custom Template').trim().slice(0, 60),
    category,
    author: String(meta.author || (c && c.brandLeft) || '').trim().slice(0, 48),
    note: String(meta.note || '').trim().slice(0, 140),
    createdAt: meta.createdAt || new Date().toISOString().slice(0, 10),
    sticker: category === 'Header + Ofuda' ? {} : stickerPatch,
    card: category === 'Seal Only' ? {} : cardPatch,
  };
}

function encodeTemplateShareCode58(tpl) {
  const json = JSON.stringify(tpl);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  return 'HAKU1:' + b64;
}

function decodeTemplateShareCode58(rawInput) {
  let str = String(rawInput || '').trim();
  if (!str) throw new Error('Empty template code');
  const hashMatch = str.match(/#tpl=([^&\s]+)/);
  if (hashMatch) str = decodeURIComponent(hashMatch[1]);
  if (str.startsWith('HAKU1:')) {
    const b64 = str.slice(6).replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 ? '='.repeat(4 - (b64.length % 4)) : '';
    const bin = atob(b64 + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    str = new TextDecoder().decode(bytes);
  }
  const parsed = JSON.parse(str);
  if (!parsed || typeof parsed !== 'object' || (!parsed.sticker && !parsed.card)) {
    throw new Error('Not a valid Haku Press template');
  }
  return {
    schema: 'haku-template-v1',
    id: parsed.id || 'tpl_' + Date.now().toString(36),
    name: String(parsed.name || 'Imported Template').trim().slice(0, 60),
    category: USER_TEMPLATE_CATEGORIES58.includes(parsed.category) ? parsed.category : 'Seal + Card',
    author: String(parsed.author || '').trim().slice(0, 48),
    note: String(parsed.note || '').trim().slice(0, 140),
    createdAt: parsed.createdAt || new Date().toISOString().slice(0, 10),
    sticker: parsed.sticker && typeof parsed.sticker === 'object' ? parsed.sticker : {},
    card: parsed.card && typeof parsed.card === 'object' ? parsed.card : {},
  };
}

function applyUserTemplate58(tpl, opts = {}) {
  if (!tpl || typeof tpl !== 'object') return false;
  const all = Boolean(opts.all);
  const stPatch = tpl.sticker && typeof tpl.sticker === 'object' ? tpl.sticker : {};
  const cdPatch = tpl.card && typeof tpl.card === 'object' ? tpl.card : {};
  const targets = all ? stickers : [stickers[ui.activeIdx]];
  if (Object.keys(stPatch).length) {
    for (const target of targets) {
      if (target) Object.assign(target, structuredClone(stPatch));
    }
  }
  if (Object.keys(cdPatch).length && typeof card !== 'undefined') {
    Object.assign(card, structuredClone(cdPatch));
  }
  if (typeof commitHistoryNow === 'function') commitHistoryNow();
  if (typeof syncAllControls === 'function') syncAllControls();
  if (typeof renderStage === 'function') renderStage();
  if (typeof loadActiveFonts === 'function') loadActiveFonts().then(renderStage);
  if (typeof persistStudioState === 'function') persistStudioState();
  return true;
}

function importSharedTemplateFromHash58() {
  try {
    const h = String(window.location.hash || '');
    if (!h.includes('tpl=HAKU1:')) return false;
    const tpl = decodeTemplateShareCode58(h);
    const list = loadUserTemplates58().filter((x) => x.id !== tpl.id);
    list.unshift(tpl);
    saveUserTemplates58(list);
    applyUserTemplate58(tpl, { all: false });
    try {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch {}
    toast(`Imported shared template "${tpl.name}"`);
    return true;
  } catch (err) {
    console.warn('Shared template import skipped:', err);
    return false;
  }
}

function renderTemplatesPanel58(area, s) {
  area.innerHTML = `
    <div class="tpl58-wrap">
      <details class="editorOptions" id="templateSave">
        <summary>${pickEnJa('Save as template','テンプレートとして保存')}</summary>
        <div class="tpl58-create-box">
          <div class="tpl58-form-row">
            <input id="tplName58" aria-label="${pickEnJa('Template name','テンプレート名')}" class="folio-field" maxlength="60" placeholder="Template name (e.g. Bad Pull Prism Gold)">
            <select id="tplCat58" aria-label="${pickEnJa('Category','カテゴリ')}">${USER_TEMPLATE_CATEGORIES58.map((c) => `<option value="${c}">${c}</option>`).join('')}</select>
            <input id="tplAuthor58" aria-label="${pickEnJa('Author / Studio','作者・工房')}" class="folio-field" maxlength="48" placeholder="Author / Studio" value="${escXml((card && card.brandLeft) || '')}">
          </div>
          <div class="tpl58-form-row">
            <input id="tplNote58" aria-label="${pickEnJa('Optional notes','メモ（任意）')}" class="folio-field" maxlength="140" placeholder="Optional notes (stock, foil, ink tips)">
            <button type="button" id="btnSaveTpl58" class="primary">Save Template</button>
          </div>
        </div>
      </details>
      <div class="labTools tpl58-toolbar">
        <select id="tplFilterCat58" aria-label="${pickEnJa('Filter by category','カテゴリで絞り込む')}">
          <option value="">All categories</option>
          ${USER_TEMPLATE_CATEGORIES58.map((c) => `<option value="${c}">${c}</option>`).join('')}
        </select>
        <input id="tplSearch58" aria-label="${pickEnJa('Search templates','テンプレートを検索')}" class="folio-field" placeholder="Search templates…">
        <button type="button" id="btnImportCode58">Import Share Link / Code</button>
        <label class="tpl58-file-btn">Import .JSON<input type="file" id="inpImportTpl58" accept=".json,application/json" hidden></label>
      </div>
      <div id="tplGrid58" class="tpl58-grid" aria-live="polite"></div>
      <section id="histPackagingShelf42" class="hist42-shelf" aria-label="${escXml(pickEnJa('Historical Japanese Packaging Collections', '歴史的パッケージ見本集'))}">
        <div class="hist42-shelf-head">
          <div>
            <h3 class="pressHeading64" data-seal="包">${pickEnJa('Historical packaging','日本の歴史的包装')}</h3>
          </div>
          <button type="button" id="btnTplHistPackaging42">${pickEnJa('View gallery','一覧を見る')}</button>
        </div>
        <div id="histPackagingShelfGrid42" class="hist42-shelf-grid"></div>
      </section>
    </div>`;

  const grid = labEl('tplGrid58');
  const filterCat = labEl('tplFilterCat58');
  const searchInp = labEl('tplSearch58');

  const renderGrid = () => {
    const cat = filterCat.value;
    const q = (searchInp.value || '').trim().toLowerCase();
    const saved = loadUserTemplates58();
    filterCat.hidden = searchInp.hidden = !saved.length;
    const list = saved.filter((tpl) => {
      if (cat && tpl.category !== cat) return false;
      if (q) {
        const hay = `${tpl.name} ${tpl.category} ${tpl.author || ''} ${tpl.note || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    grid.replaceChildren();
    if (!list.length) {
      const message = document.createElement('p');
      message.className = 'tpl58-empty';
      message.textContent = saved.length
        ? pickEnJa('No matching templates.','一致するテンプレートはありません。')
        : pickEnJa('No saved templates yet.','保存したテンプレートはありません。');
      grid.append(message);
      if (saved.length) {
        const clear = document.createElement('button');
        clear.type = 'button';
        clear.textContent = pickEnJa('Clear filters','絞り込みを解除');
        clear.onclick = () => { resetFilters(); searchInp.focus(); };
        message.append(' ', clear);
      }
      return;
    }
    for (const tpl of list) {
      const cardEl = document.createElement('article');
      cardEl.className = 'tpl58-card';
      const previewModel = { ...s, ...(tpl.sticker || {}) };
      cardEl.innerHTML =
        '<div class="tpl58-thumb">' + labPreview(previewModel) + '</div>' +
        '<div class="tpl58-meta">' +
          '<strong>' + escXml(tpl.name) + '</strong>' +
          '<small>' + escXml(tpl.category) + (tpl.author ? ' · ' + escXml(tpl.author) : '') + '</small>' +
          (tpl.note ? '<p>' + escXml(tpl.note) + '</p>' : '') +
        '</div>' +
        '<div class="tpl58-actions">' +
          '<button type="button" data-act="plate" class="primary">Apply to this design</button>' +
          '<button type="button" data-act="series">Apply to all designs</button>' +
          '<button type="button" data-act="share">Share Link</button>' +
          '<button type="button" data-act="json">JSON</button>' +
          '<button type="button" data-act="del" class="tpl58-del">×</button>' +
        '</div>';
      const single = cardEl.querySelector('[data-act="plate"]');
      const allDesigns = cardEl.querySelector('[data-act="series"]');
      labelDesignActions(single, allDesigns, tpl.card && Object.keys(tpl.card).length);
      if (!tpl.sticker || !Object.keys(tpl.sticker).length) allDesigns.hidden = true;
      single.onclick = () => {
        applyUserTemplate58(tpl, { all: false });
        labSave(`Applied template "${tpl.name}" to this design`);
      };
      allDesigns.onclick = () => {
        applyUserTemplate58(tpl, { all: true });
        labSave(`Applied template "${tpl.name}" to all designs`);
      };
      cardEl.querySelector('[data-act="share"]').onclick = async () => {
        const code = encodeTemplateShareCode58(tpl);
        const canUrl = location.protocol === 'http:' || location.protocol === 'https:';
        const shareStr = canUrl
          ? `${location.origin}${location.pathname}#tpl=${encodeURIComponent(code)}`
          : code;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareStr);
            toast(canUrl ? 'Copied shareable template URL' : 'Copied template share code');
            return;
          }
        } catch {}
        window.prompt('Copy this template share code:', shareStr);
      };
      cardEl.querySelector('[data-act="json"]').onclick = () => {
        const slug = typeof sanitizeFilenameSlug === 'function'
          ? sanitizeFilenameSlug(tpl.name, 'template')
          : 'template';
        downloadBlob(
          new Blob([JSON.stringify(tpl, null, 2)], { type: 'application/json;charset=utf-8' }),
          `${slug}.haku-template.json`
        );
        toast(`Exported "${tpl.name}" template JSON`);
      };
      cardEl.querySelector('[data-act="series"]').hidden = stickers.length < 2;
      const remove = cardEl.querySelector('[data-act="del"]');
      remove.onclick = async () => {
        if (!await studioConfirm(pickEnJa(`Delete template “${tpl.name}”?`, `「${tpl.name}」を削除しますか？`), pickEnJa('Delete','削除'))) return;
        const next = loadUserTemplates58().filter((x) => x.id !== tpl.id);
        saveUserTemplates58(next);
        renderGrid();
      };
      grid.append(cardEl);
    }
  };

  const resetFilters = () => {
    filterCat.value = searchInp.value = '';
    renderGrid();
  };

  labEl('btnSaveTpl58').onclick = () => {
    const name = (labEl('tplName58').value || '').trim() || `${s.titleText || 'Custom'} Template`;
    const tpl = captureUserTemplate58(s, card, {
      name,
      category: labEl('tplCat58').value,
      author: labEl('tplAuthor58').value,
      note: labEl('tplNote58').value,
    });
    const list = loadUserTemplates58();
    list.unshift(tpl);
    saveUserTemplates58(list);
    labEl('tplName58').value = '';
    labEl('tplNote58').value = '';
    resetFilters();
    labEl('templateSave').open = false;
    labEl('templateSave').querySelector('summary').focus();
    toast(`Saved template "${tpl.name}"`);
  };

  labEl('btnImportCode58').onclick = () => {
    const raw = window.prompt('Paste a Haku Press template share link (#tpl=...) or HAKU1: code:');
    if (!raw || !raw.trim()) return;
    try {
      const tpl = decodeTemplateShareCode58(raw);
      const list = loadUserTemplates58().filter((x) => x.id !== tpl.id);
      list.unshift(tpl);
      saveUserTemplates58(list);
      resetFilters();
      toast(`Imported template "${tpl.name}"`);
    } catch (err) {
      toast('Invalid template code: ' + ((err && err.message) || 'parse error'));
    }
  };

  labEl('inpImportTpl58').onchange = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const tpl = decodeTemplateShareCode58(text);
      const list = loadUserTemplates58().filter((x) => x.id !== tpl.id);
      list.unshift(tpl);
      saveUserTemplates58(list);
      resetFilters();
      toast(`Imported template "${tpl.name}"`);
    } catch (err) {
      toast('Could not import template file: ' + ((err && err.message) || 'invalid JSON'));
    }
  };

  const shelfGrid42 = labEl('histPackagingShelfGrid42');
  const shelfOpen42 = labEl('btnTplHistPackaging42');
  if (shelfOpen42) {
    shelfOpen42.onclick = () => openHistoricalPackagingModal42('meiji-hikifuda', { triggerEl: shelfOpen42 });
  }
  if (shelfGrid42 && typeof HISTORICAL_PACKAGING_COLLECTIONS42 !== 'undefined') {
    shelfGrid42.replaceChildren();
    for (const col of HISTORICAL_PACKAGING_COLLECTIONS42) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hist42-shelf-card';
      btn.dataset.histCollection = col.id;
      const patch = buildHistoricalPackagingPatch42(col, s);
      btn.innerHTML =
        '<div class="hist42-shelf-thumb">' + labPreview({ ...s, ...patch.style }) + '</div>' +
        '<div class="hist42-shelf-meta">' +
          '<span class="hist42-era-tag">' + escXml(pickEnJa(col.eraEn, col.eraJa)) + '</span>' +
          '<strong>' + escXml(pickEnJa(col.en, col.ja)) + '</strong>' +
          '<small>' + escXml(pickEnJa(col.ja, col.en)) + '</small>' +
        '</div>';
      btn.onclick = () => openHistoricalPackagingModal42(col.id, { triggerEl: btn });
      shelfGrid42.append(btn);
    }
  }

  filterCat.onchange = renderGrid;
  searchInp.oninput = renderGrid;
  renderGrid();
}


// ============================================================================
// Historical Japanese Packaging Collections (歴史的パッケージ見本集) — v42.42
// 6 cohesive original multi-surface packaging suites inspired by National Diet
// Library historical design references (see docs/HISTORICAL_PACKAGING_SOURCES.md).
// Coordinates Sticker Front, Sticker Back (ura), Backing Card Front & Back,
// Header Card, and Ofuda using existing editable controls & procedural patterns.
// Never overwrites character art, business names, edition details, or QR codes.
// ============================================================================
const HISTORICAL_PACKAGING_COLLECTIONS42 = [
  {
    id: 'meiji-hikifuda',
    num: '01',
    eraEn: 'Meiji · 明治',
    eraJa: '明治',
    en: 'Meiji Hikifuda Advertising',
    ja: '明治引札広告',
    ndlRefEn: 'NDL Research: Hikifuda trade handbills (引札), ornamental printer’s rules (飾り罫), Meiji design folios (明治時代 図案)',
    ndlRefJa: '国立国会図書館参考：明治期の商業引札・飾り罫・明治時代図案集',
    descEn: 'Inspired by Meiji-era merchant trade handbills: vermilion and crimson display ink framed by gilded Raimon key-fret borders, ornamental medallions, scalloped aged cream headers, and vermilion sealing strips.',
    descJa: '明治期の商業「引札」に着想を得た華やかな構成。朱紅の主色に金箔調の雷紋枠、雲縁ヘッダー、朱色の封緘お札を統一します。',
    uraStock: 'washi',
    style: {
      borderStyle: 'raimon',
      cornerStyle: 'match',
      borderFill: 'gold-grad',
      layoutMode: 'band',
      roughBorder: false,
      titleFont: 'Alfa Slab One',
      jaTitleFont: 'Noto Serif JP',
      kanjiFont: 'Noto Serif JP',
      titleFill: 'gold',
      titleHalftone: false,
      titleJitter: false,
      crestShape: 'hanko',
      col1: '#C83B2B',
      col2: '#7F1D18',
      gold: '#E6B422',
      accent: '#1C1C1C',
      backdrop: 'holo',
      holoStyle: 'leaf38',
      holoTexture: 'diamond',
      foilLift38: null,
      foilTint30: null,
      centerFillMode: 'none',
      starburstMode: 'none',
      sashiko37: null,
    },
    card: {
      palettePreset: 'shuiro',
      baseBg: '#7F1D18',
      accent: '#EB6101',
      gold: '#E6B422',
      patInk: '#E6B422',
      textCol: '#FAF5E8',
      pattern: 'raimon',
      patOp: 18,
      frameStyle: 'plateB',
      overlay: 'medallions47',
      groundStyle: 'bokashi-top',
      groundHalftone: false,
      washiGrain: true,
      headFont: 'Alfa Slab One',
      jaHeadFont: 'Noto Serif JP',
      sashiko37: null,
    },
    header: {
      hcDesign42: 'retro',
      hcShape: 'scalloped',
      hcTitleWarp: 'arch',
      hcFont42: 'Noto Serif JP',
      hcTitleStyle42: 'shadow',
      hcFrameStyle42: 'wagara',
      hcGroundFx42: 'none',
      hcTategakiBand42: 'right',
      hcArtBadge42: 'arch',
      hcArtKeyline42: false,
      hcRisoMode: false,
      hcAgedCard: true,
      hcStampMode: 'front',
      hcPaper42: '#F4E6C4',
      hcInk42: '#B7282E',
      hcAccent42: '#1C1C1C',
      hcBackTheme: 'washi',
    },
    ofuda: {
      ofudaLayout: 'classic',
      ofudaStock: 'vermilion',
      ofudaBorder: 'raimon',
      ofudaStampStyle: 'shuin-dual',
      ofudaWeathered: false,
    },
  },
  {
    id: 'taisho-roman',
    num: '02',
    eraEn: 'Taishō · 大正',
    eraJa: '大正',
    en: 'Taishō Roman',
    ja: '大正ロマン',
    ndlRefEn: 'NDL Research: Taishō modernist pattern folios (大正時代 図案・図案集), Yagasuri textiles & romantic print bindings',
    ndlRefJa: '国立国会図書館参考：大正時代図案集・矢絣意匠・近代装丁デザイン',
    descEn: 'Inspired by Taishō-era decorative bookbindings and modernist commercial prints: deep shikon violet, coral crimson, and antique gold over iridescent pearl foil, paired with Yagasuri arrow-feather borders and Unryū talisman paper.',
    descJa: '大正期の装丁や図案集に着想を得た優雅な配色。紫紺・紅・古金を真珠パール箔と矢絣枠に合わせ、雲龍紙お札と調和させます。',
    uraStock: 'washi',
    style: {
      borderStyle: 'yagasuri',
      cornerStyle: 'match',
      borderFill: 'gold-grad',
      layoutMode: 'band',
      roughBorder: false,
      titleFont: 'Shrikhand',
      jaTitleFont: 'Noto Serif JP',
      kanjiFont: 'Noto Serif JP',
      titleFill: 'gradient',
      titleHalftone: false,
      titleJitter: false,
      crestShape: 'double-circle',
      col1: '#CB1B45',
      col2: '#460E44',
      gold: '#E6B422',
      accent: '#231426',
      backdrop: 'holo',
      holoStyle: 'pearl38',
      holoTexture: 'diamond',
      foilLift38: null,
      foilTint30: null,
      centerFillMode: 'none',
      starburstMode: 'none',
      sashiko37: null,
    },
    card: {
      palettePreset: 'plate47',
      baseBg: '#231426',
      accent: '#CB1B45',
      gold: '#E6B422',
      patInk: '#F5B1AA',
      textCol: '#FAF5E8',
      pattern: 'yagasuri',
      patOp: 18,
      frameStyle: 'plate46',
      overlay: 'blossoms56',
      groundStyle: 'kumo-split',
      groundHalftone: false,
      washiGrain: true,
      headFont: 'Shrikhand',
      jaHeadFont: 'Noto Serif JP',
      sashiko37: null,
    },
    header: {
      hcDesign42: 'variant',
      hcShape: 'scalloped',
      hcTitleWarp: 'none',
      hcFont42: 'Noto Serif JP',
      hcTitleStyle42: 'keyline',
      hcFrameStyle42: 'corners',
      hcGroundFx42: 'halftone',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'circle',
      hcArtKeyline42: false,
      hcRisoMode: true,
      hcAgedCard: true,
      hcStampMode: 'none',
      hcPaper42: '#F6EAD8',
      hcInk42: '#460E44',
      hcAccent42: '#CB1B45',
      hcBackTheme: 'washi',
    },
    ofuda: {
      ofudaLayout: 'talisman',
      ofudaStock: 'unryu',
      ofudaBorder: 'cloud-corner',
      ofudaStampStyle: 'shuin-center',
      ofudaWeathered: true,
    },
  },
  {
    id: 'showa-toy-shop',
    num: '03',
    eraEn: 'Shōwa · 昭和',
    eraJa: '昭和',
    en: 'Shōwa Toy Shop',
    ja: '昭和玩具店',
    ndlRefEn: 'NDL Research: Shōwa commercial packaging & heavy block display lettering (昭和玩具広告・江戸文字系極太見出し)',
    ndlRefJa: '国立国会図書館参考：昭和期玩具パッケージ・極太広告見出し文字',
    descEn: 'Built for classic 1960s–70s Tokyo sofubi shelves: diamond prism foil, radial sunburst rays, Uroko scales, chrome-arched heavy display type, classic yellow Shōwa liner backs, and arched Bullmark-inspired bag headers.',
    descJa: '昭和40〜50年代の玩具店に並ぶソフビ袋を意識した力強い構成。ダイヤプリズム箔・集中線・鱗枠・昭和黄紙裏面・アーチ型ヘッダーを揃えます。',
    uraStock: 'showa',
    style: {
      borderStyle: 'uroko',
      cornerStyle: 'match',
      borderFill: 'solid',
      layoutMode: 'band',
      roughBorder: false,
      titleFont: 'Anton',
      jaTitleFont: 'Dela Gothic One',
      kanjiFont: 'Dela Gothic One',
      titleFill: 'chrome',
      titleHalftone: true,
      titleJitter: false,
      crestShape: 'octagon',
      col1: '#F2FA5E',
      col2: '#E03C31',
      gold: '#F2C14E',
      accent: '#152338',
      backdrop: 'holo',
      holoStyle: 'diamond38',
      holoTexture: 'diamond',
      foilLift38: null,
      foilTint30: null,
      centerFillMode: 'none',
      starburstMode: 'rays',
      starburstCol: '#F2FA5E',
      starburstOp: 24,
      sashiko37: null,
    },
    card: {
      palettePreset: 'makie',
      baseBg: '#152338',
      accent: '#E03C31',
      gold: '#F2C14E',
      patInk: '#F2C14E',
      textCol: '#FAF5E8',
      pattern: 'uroko',
      patOp: 18,
      frameStyle: 'plateG',
      overlay: 'none',
      groundStyle: 'bokashi-vignette',
      groundHalftone: true,
      washiGrain: false,
      headFont: 'Anton',
      jaHeadFont: 'Dela Gothic One',
      sashiko37: null,
    },
    header: {
      hcDesign42: 'retro',
      hcShape: 'arched',
      hcTitleWarp: 'arch',
      hcFont42: 'Anton',
      hcTitleStyle42: 'chrome',
      hcFrameStyle42: 'double',
      hcGroundFx42: 'sunburst',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'burst',
      hcArtKeyline42: true,
      hcRisoMode: false,
      hcAgedCard: true,
      hcStampMode: 'front',
      hcPaper42: '#F4E6C4',
      hcInk42: '#C92A22',
      hcAccent42: '#152338',
      hcBackTheme: 'washi',
    },
    ofuda: {
      ofudaLayout: 'classic',
      ofudaStock: 'vermilion',
      ofudaBorder: 'raimon',
      ofudaStampStyle: 'hanko-bottom',
      ofudaWeathered: false,
    },
  },
  {
    id: 'retro-dagashiya',
    num: '04',
    eraEn: 'Shōwa · 駄菓子',
    eraJa: '昭和・駄菓子',
    en: 'Retro Dagashiya Candy Shop',
    ja: '昭和駄菓子屋',
    ndlRefEn: 'NDL Research: Shōwa penny-candy ephemera, pull-pack sticker sleeves & Edo-style Senjafuda slips (千社札・江戸文字)',
    ndlRefJa: '国立国会図書館参考：駄菓子屋引き物袋・江戸千社札の枠構成',
    descEn: 'Channeling neighbourhood dagashiya pull-pack stickers: classic 48 mm square prism holo, Ichimatsu checker borders, bright candy yellow and berry-crimson sunset type, halftone-speckled card grounds, notched riso headers, and Senjafuda strips.',
    descJa: '駄菓子屋の引き物シールを再現した親しみやすい構成。角プリズム箔、市松枠、黄紙の裏面、リソ風ノッチ型ヘッダー、江戸千社札を組み合わせます。',
    uraStock: 'showa',
    style: {
      borderStyle: 'ichimatsu',
      cornerStyle: 'match',
      borderFill: 'solid',
      layoutMode: 'band',
      roughBorder: false,
      titleFont: 'Alfa Slab One',
      jaTitleFont: 'Dela Gothic One',
      kanjiFont: 'Dela Gothic One',
      titleFill: 'sunset',
      titleHalftone: true,
      titleJitter: false,
      crestShape: 'double-circle',
      col1: '#FFF395',
      col2: '#EF4067',
      gold: '#FFCA39',
      accent: '#182F68',
      backdrop: 'holo',
      holoStyle: 'prism',
      holoTexture: 'diamond',
      foilLift38: null,
      foilTint30: null,
      centerFillMode: 'none',
      starburstMode: 'rays',
      starburstCol: '#FFF395',
      starburstOp: 22,
      sashiko37: null,
    },
    card: {
      palettePreset: 'shuiro',
      baseBg: '#8B1E24',
      accent: '#FFCA39',
      gold: '#FFCA39',
      patInk: '#FFF395',
      textCol: '#FAF5E8',
      pattern: 'ichimatsu',
      patOp: 16,
      frameStyle: 'double',
      overlay: 'blossoms56',
      groundStyle: 'diagonal-slash',
      groundHalftone: true,
      washiGrain: false,
      headFont: 'Alfa Slab One',
      jaHeadFont: 'Dela Gothic One',
      sashiko37: null,
    },
    header: {
      hcDesign42: 'scene',
      hcShape: 'notched',
      hcTitleWarp: 'wave',
      hcFont42: 'Alfa Slab One',
      hcTitleStyle42: 'sunset',
      hcFrameStyle42: 'single',
      hcGroundFx42: 'halftone',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'none',
      hcArtKeyline42: true,
      hcRisoMode: true,
      hcAgedCard: true,
      hcStampMode: 'front',
      hcPaper42: '#F7ECC4',
      hcInk42: '#D93829',
      hcAccent42: '#182F68',
      hcBackTheme: 'washi',
    },
    ofuda: {
      ofudaLayout: 'senjafuda',
      ofudaStock: 'washi',
      ofudaBorder: 'senja-waku',
      ofudaStampStyle: 'hanko-bottom',
      ofudaWeathered: true,
    },
  },
  {
    id: 'ghost-story-theatre',
    num: '05',
    eraEn: 'Edo–Meiji · 怪談',
    eraJa: '江戸〜明治・怪談',
    en: 'Japanese Ghost-Story Theatre',
    ja: '怪談芝居・妖怪座',
    ndlRefEn: 'NDL Research: Edo–Meiji kaidan kabuki playbills (番付・錦絵), Edo-moji brush titles (江戸文字), temple talisman seals (封印札)',
    ndlRefJa: '国立国会図書館参考：江戸〜明治の怪談芝居番付・妖怪錦絵・江戸文字・封印札',
    descEn: 'Inspired by summer kaidan kabuki theatres and yōkai playbills: obsidian black-prism foil, rough hand-cut Kumo cloud borders, expressive Yuji Boku brush calligraphy, kraft-paper backs, floating hitodama card overlays, kaiju-crest sumi headers, and yellow Fūin talisman seals.',
    descJa: '夏の怪談芝居や妖怪番付に着想を得た幻想的な構成。黒プリズム箔、雲文様の荒枠、筆文字書体、クラフト裏面、人魂背景、黄紙封印お札を統一します。',
    uraStock: 'kraft',
    style: {
      borderStyle: 'kumo',
      cornerStyle: 'match',
      borderFill: 'solid',
      layoutMode: 'band',
      roughBorder: true,
      titleFont: 'Yuji Boku',
      jaTitleFont: 'Yuji Boku',
      kanjiFont: 'Yuji Boku',
      titleFill: 'gradient',
      titleHalftone: false,
      titleJitter: true,
      crestShape: 'hanko-gourd',
      col1: '#33A6B8',
      col2: '#B7282E',
      gold: '#DFB064',
      accent: '#141214',
      backdrop: 'holo',
      holoStyle: 'blackprism38',
      holoTexture: 'diamond',
      foilLift38: null,
      foilTint30: null,
      centerFillMode: 'none',
      starburstMode: 'none',
      sashiko37: null,
    },
    card: {
      palettePreset: 'makie',
      baseBg: '#141214',
      accent: '#B7282E',
      gold: '#DFB064',
      patInk: '#DFB064',
      textCol: '#FAF5E8',
      pattern: 'kumo',
      patOp: 16,
      frameStyle: 'plate46',
      overlay: 'hitodama',
      groundStyle: 'bokashi-vignette',
      groundHalftone: false,
      washiGrain: true,
      headFont: 'Yuji Boku',
      jaHeadFont: 'Yuji Boku',
      sashiko37: null,
    },
    header: {
      hcDesign42: 'panoramic',
      hcShape: 'kaiju-crest',
      hcTitleWarp: 'arch',
      hcFont42: 'Yuji Boku',
      hcTitleStyle42: 'gold',
      hcFrameStyle42: 'wagara',
      hcGroundFx42: 'none',
      hcTategakiBand42: 'right',
      hcArtBadge42: 'none',
      hcArtKeyline42: true,
      hcRisoMode: true,
      hcAgedCard: true,
      hcStampMode: 'front',
      hcPaper42: '#161418',
      hcInk42: '#E5B83B',
      hcAccent42: '#C92C24',
      hcBackTheme: 'sumi',
    },
    ofuda: {
      ofudaLayout: 'fuin',
      ofudaStock: 'ki-washi',
      ofudaBorder: 'shimenawa',
      ofudaStampStyle: 'shuin-dual',
      ofudaWeathered: true,
    },
  },
  {
    id: 'indigo-textile-workshop',
    num: '06',
    eraEn: 'Edo–Meiji · 藍染',
    eraJa: '江戸〜明治・藍染',
    en: 'Traditional Indigo Textile Workshop',
    ja: '藍染染物工房',
    ndlRefEn: 'NDL Research: Edo–Meiji aizome dyehouse stencil books (図案集・型紙), Asanoha textiles & stitched Sashiko workwear',
    ndlRefJa: '国立国会図書館参考：藍染紺屋の型染図案集・麻の葉文様・刺し子布意匠',
    descEn: 'Crafted after traditional Japanese aizome indigo dyehouses: procedural Asanoha Sashiko stitched indigo-and-ivory cloth across the sticker and backing card, silver-leaf trim, pale sky-stock backs, restrained rectangular shop headers, and indigo Aizome scroll ofuda.',
    descJa: '日本の伝統的な藍染工房（紺屋）をテーマにした端正な一式。麻の葉の刺し子地模様、本銀箔調の枠、空色の裏面、端正な角型藍ヘッダー、藍染封印お札を揃えます。',
    uraStock: 'sky',
    style: {
      borderStyle: 'asanoha',
      cornerStyle: 'match',
      borderFill: 'silver-grad',
      layoutMode: 'band',
      roughBorder: false,
      titleFont: 'Yuji Boku',
      jaTitleFont: 'Noto Serif JP',
      kanjiFont: 'Yuji Boku',
      titleFill: 'gradient',
      titleHalftone: false,
      titleJitter: false,
      crestShape: 'hanko',
      col1: '#F4EEE0',
      col2: '#6CA2C9',
      gold: '#C4B38A',
      accent: '#102438',
      backdrop: 'holo',
      holoStyle: 'silver38',
      holoTexture: 'diamond',
      foilLift38: null,
      foilTint30: null,
      centerFillMode: 'none',
      starburstMode: 'none',
      sashiko37: {
        enabled: true,
        motif: 'asanoha',
        bgEnabled: true,
        borderEnabled: false,
        stitchLen: 10,
        stitchGap: 5,
        thickness: 2.1,
        scale: 100,
        threadCol: '#F4EEE0',
        clothCol: '#163554',
        rotation: 0,
        opacity: 92,
        seed: 101,
      },
    },
    card: {
      palettePreset: 'aiiro',
      baseBg: '#102438',
      accent: '#33A6B8',
      gold: '#C4B38A',
      patInk: '#D9E4EC',
      textCol: '#F4EEE0',
      pattern: 'asanoha',
      patOp: 16,
      frameStyle: 'plateC',
      overlay: 'bambooC',
      groundStyle: 'solid',
      groundHalftone: false,
      washiGrain: true,
      headFont: 'Yuji Boku',
      jaHeadFont: 'Noto Serif JP',
      sashiko37: {
        enabled: true,
        motif: 'asanoha',
        bgEnabled: true,
        borderEnabled: false,
        stitchLen: 10,
        stitchGap: 5,
        thickness: 1.9,
        scale: 105,
        threadCol: '#E6EEF4',
        clothCol: 'transparent',
        rotation: 0,
        opacity: 42,
        seed: 101,
      },
    },
    header: {
      hcDesign42: 'mark',
      hcShape: 'rect',
      hcTitleWarp: 'none',
      hcFont42: 'Yuji Boku',
      hcTitleStyle42: 'clean',
      hcFrameStyle42: 'double',
      hcGroundFx42: 'sashiko',
      hcTategakiBand42: 'none',
      hcArtBadge42: 'none',
      hcArtKeyline42: false,
      hcRisoMode: false,
      hcAgedCard: true,
      hcStampMode: 'front',
      hcPaper42: '#142B44',
      hcInk42: '#F4EEE0',
      hcAccent42: '#C4B38A',
      hcBackTheme: 'match',
    },
    ofuda: {
      ofudaLayout: 'fuin',
      ofudaStock: 'aizome',
      ofudaBorder: 'carved',
      ofudaStampStyle: 'shuin-dual',
      ofudaWeathered: true,
    },
  },
];

function getHistoricalPackagingCollection42(colOrId) {
  if (!colOrId) return HISTORICAL_PACKAGING_COLLECTIONS42[0];
  if (typeof colOrId === 'string') {
    return HISTORICAL_PACKAGING_COLLECTIONS42.find((c) => c.id === colOrId) || HISTORICAL_PACKAGING_COLLECTIONS42[0];
  }
  return colOrId;
}

function buildHistoricalPackagingPatch42(colOrId, st = stickers[ui.activeIdx], opts = {}) {
  const col = getHistoricalPackagingCollection42(colOrId);
  const hasJaTitle = /[ぁ-ヿ一-龯]/.test(String((st && st.titleText) || ''));
  const targetCard = st?.cardOverride || sharedCard || card;
  const hasJaBrand = /[ぁ-ヿ一-龯]/.test(String(targetCard?.brandLeft || targetCard?.backTitle || ''));
  const includeSticker = opts.sticker !== false;
  const includeCard = opts.card !== false;
  const includeHeader = opts.header !== false;
  const includeOfuda = opts.ofuda !== false;

  let style = {};
  if (includeSticker) {
    style = structuredClone(col.style);
    if (hasJaTitle && style.jaTitleFont) style.titleFont = style.jaTitleFont;
    delete style.jaTitleFont;
    if (style.sashiko37 && typeof normalizeSashikoConfig37 === 'function') {
      style.sashiko37 = normalizeSashikoConfig37(style.sashiko37);
    }
    if (st && st.lockStock23) {
      for (const k of Object.keys(style)) {
        if (/^(holo|foil|backdrop|centerFill|starburst|sashiko37)/.test(k)) delete style[k];
      }
    }
  }

  const cardPatch = {};
  if (includeCard) {
    Object.assign(cardPatch, structuredClone(col.card));
    if ((hasJaBrand || hasJaTitle) && cardPatch.jaHeadFont) cardPatch.headFont = cardPatch.jaHeadFont;
    delete cardPatch.jaHeadFont;
    if (cardPatch.sashiko37 && typeof normalizeSashikoConfig37 === 'function') {
      cardPatch.sashiko37 = normalizeSashikoConfig37(cardPatch.sashiko37);
    }
  }
  if (includeHeader) {
    Object.assign(cardPatch, structuredClone(col.header));
  }
  if (includeOfuda) {
    Object.assign(cardPatch, structuredClone(col.ofuda));
  }

  return {
    id: col.id,
    name: `${col.ja} · ${col.en}`,
    uraStock: (opts.stock ?? (includeSticker && (stickers.length === 1 || opts.all))) ? col.uraStock : null,
    style,
    card: cardPatch,
  };
}

function applyHistoricalPackagingCollection42(colOrId, opts = {}) {
  const col = getHistoricalPackagingCollection42(colOrId);
  const all = Boolean(opts.all);
  // Plate edits must not write through to another seal's shared packaging.
  const separate = opts.separate || stickers.length > 1;
  if (typeof historyDebounceTimer !== 'undefined' && historyDebounceTimer !== null) commitHistoryNow();

  const active = stickers[ui.activeIdx];
  const activePatch = buildHistoricalPackagingPatch42(col, active, opts);

  if (separate && !all && active && !active.cardOverride && Object.keys(activePatch.card).length) {
    active.cardOverride = structuredClone(sharedCard);
    syncActiveCardBinding();
  }

  for (const st of all ? stickers : [active]) {
    if (!st) continue;
    const perSticker = buildHistoricalPackagingPatch42(col, st, opts);
    Object.assign(st, perSticker.style);
  }
  if (Object.keys(activePatch.card).length) {
    if (!all) Object.assign(card, activePatch.card);
    else {
      // Keep the active preview's typography for its own card. Other independent
      // cards use their own language. Never share nested settings across cards.
      const sharedTarget = active.cardOverride ? stickers.find(st => !st.cardOverride) : active;
      if (sharedTarget) Object.assign(sharedCard, buildHistoricalPackagingPatch42(col, sharedTarget, opts).card);
      for (const st of stickers) {
        if (st.cardOverride) Object.assign(st.cardOverride, buildHistoricalPackagingPatch42(col, st, opts).card);
      }
    }
  }
  if (activePatch.uraStock && typeof ui !== 'undefined' && ui) {
    ui.stickerBackStock = activePatch.uraStock;
  }

  if (typeof restoreProjectVectors === 'function') restoreProjectVectors(stickers, card);
  if (typeof storeStyleEntry === 'function' && (Object.keys(activePatch.style).length || Object.keys(activePatch.card).length)) {
    storeStyleEntry('recent', { name: activePatch.name, style: activePatch.style, card: activePatch.card });
  }
  if (typeof syncAllControls === 'function') syncAllControls();
  if (typeof renderStage === 'function') renderStage();
  if (typeof loadActiveFonts === 'function') loadActiveFonts().then(renderStage);
  if (typeof commitHistoryNow === 'function') commitHistoryNow();
  if (typeof persistStudioState === 'function') persistStudioState();
  window.scheduleFeaturedLooksRefresh?.();
  toast(
    pickEnJa(
      `Applied "${col.en}" packaging collection to ${all ? 'all designs' : 'this design'}`,
      `「${col.ja}」パッケージ一式を${all ? 'シリーズ全版' : 'この版'}に適用しました`
    )
  );
  if (typeof playHankoStamp77 === 'function') playHankoStamp77('包', pickEnJa(col.en, col.ja));
  return activePatch;
}

function renderHistoricalPackagingPreview42(colOrId, st = stickers[ui.activeIdx], surface = 'suite', showBefore = false, scope = {}) {
  const col = getHistoricalPackagingCollection42(colOrId);
  const patch = showBefore ? { style: {}, card: {}, uraStock: ui.stickerBackStock || 'washi' } : buildHistoricalPackagingPatch42(col, st, scope);
  const model = { ...st, ...patch.style };
  const priorCard = card;
  const id = 'hp42-' + ++pressSequence + '-';
  try {
    card = { ...(st.cardOverride || sharedCard || priorCard), ...patch.card };
    const uraStock = patch.uraStock || (ui && ui.stickerBackStock) || 'washi';
    if (surface === 'sticker') return `<div class="hist42-single-prev">${labPreview(model)}</div>`;
    if (surface === 'sticker-back') {
      return `<div class="hist42-single-prev">${renderStickerBackSVG(model, id + 'sb-', { stockKey: uraStock, showPeelSlit: true })}</div>`;
    }
    if (surface === 'card') {
      return `<div class="hist42-pair-prev">
        <figure><figcaption>${escXml(pickEnJa('Card Front', '台紙（表）'))}</figcaption>${renderCardFrontSVG(id + 'cf-', { includeBleed: false, showSleeve: true, plate26: model })}</figure>
        <figure><figcaption>${escXml(pickEnJa('Card Back', '台紙（裏）'))}</figcaption>${renderCardBackSVG(id + 'cb-', { includeBleed: false, plate26: model })}</figure>
      </div>`;
    }
    if (surface === 'header') {
      return `<div class="hist42-single-prev hist42-wide-prev">${renderHeaderCardSVG(id + 'hc-', { plate26: model, viewMode: 'folded-front', includeGuides: false })}</div>`;
    }
    if (surface === 'ofuda') {
      return `<div class="hist42-single-prev hist42-tall-prev">${renderOfudaStripSVG(id + 'of-', { plate26: model, includeGuides: false })}</div>`;
    }
    // Full 6-surface coordinated packaging suite preview
    return `<div class="hist42-suite-grid">
      <figure><figcaption>${escXml(pickEnJa('Seal Front', 'シール表'))}</figcaption><div class="hist42-box">${labPreview(model)}</div></figure>
      <figure><figcaption>${escXml(pickEnJa('Seal Back', 'シール裏'))}</figcaption><div class="hist42-box">${renderStickerBackSVG(model, id + 'sb-', { stockKey: uraStock, showPeelSlit: true })}</div></figure>
      <figure><figcaption>${escXml(pickEnJa('Card Front', '台紙表'))}</figcaption><div class="hist42-box hist42-box-card">${renderCardFrontSVG(id + 'cf-', { includeBleed: false, showSleeve: true, plate26: model })}</div></figure>
      <figure><figcaption>${escXml(pickEnJa('Card Back', '台紙裏'))}</figcaption><div class="hist42-box hist42-box-card">${renderCardBackSVG(id + 'cb-', { includeBleed: false, plate26: model })}</div></figure>
      <figure><figcaption>${escXml(pickEnJa('Header Card', 'ヘッダー'))}</figcaption><div class="hist42-box hist42-box-hdr">${renderHeaderCardSVG(id + 'hc-', { plate26: model, viewMode: 'folded-front', includeGuides: false })}</div></figure>
      <figure><figcaption>${escXml(pickEnJa('Ofuda', 'お札'))}</figcaption><div class="hist42-box hist42-box-ofuda">${renderOfudaStripSVG(id + 'of-', { plate26: model, includeGuides: false })}</div></figure>
    </div>`;
  } finally {
    card = priorCard;
  }
}

function openHistoricalPackagingModal42(initialId = 'meiji-hikifuda', opts = {}) {
  const t = pickEnJa;
  const s = stickers[ui.activeIdx] || stickers[0];
  if (!s) return;
  document.getElementById('histPackagingModal42')?.remove();

  let activeId = HISTORICAL_PACKAGING_COLLECTIONS42.some((c) => c.id === initialId)
    ? initialId
    : HISTORICAL_PACKAGING_COLLECTIONS42[0].id;
  let activeSurface = opts.initialSurface || 'suite';
  let compareBefore = false;
  const series = stickers.length > 1;
  const scope = { sticker: true, card: true, header: true, ofuda: true };
  // Liner stock is a project print preference. Require explicit opt-in in a series.
  if (series) scope.stock = false;

  const dlg = document.createElement('dialog');
  dlg.id = 'histPackagingModal42';
  dlg.className = 'hist42-modal';
  dlg.setAttribute('aria-labelledby', 'histPkgTitle42');
  dlg.innerHTML = `
    <header class="hist42-head">
      <div class="hist42-title-wrap">
        <span class="studio-dialog-seal" aria-hidden="true">包</span>
        <div>
          <h2 id="histPkgTitle42">${escXml(t('Historical Japanese Packaging Collections · 歴史的パッケージ見本集', '歴史的パッケージ見本集（全6種）'))}</h2>
          <small>${escXml(t('Original procedural compositions inspired by National Diet Library design archives · Preserves your art, brand names, editions & QR codes', '国立国会図書館の図案・引札・千社札資料に着想を得たオリジナル一式テンプレート・原画・店名・QR・版表記は保持します'))}</small>
        </div>
      </div>
      <button type="button" id="btnCloseHistPkg42" aria-label="${escXml(t('Cancel and close', 'キャンセルして閉じる'))}">×</button>
    </header>

    <div class="hist42-body">
      <nav id="histPkgList42" class="hist42-list" aria-label="${escXml(t('Historical packaging collections', '歴史的パッケージ一覧'))}"></nav>
      <section class="hist42-stage">
        <div class="hist42-surface-bar">
          <div id="histPkgSurfaceTabs42" class="hist42-surface-tabs" role="tablist">
            <button type="button" data-hsurf="suite" aria-pressed="true">${escXml(t('Full Suite (6)', '全6面一式'))}</button>
            <button type="button" data-hsurf="sticker" aria-pressed="false">${escXml(t('Seal Front', 'シール表'))}</button>
            <button type="button" data-hsurf="sticker-back" aria-pressed="false">${escXml(t('Seal Back', 'シール裏'))}</button>
            <button type="button" data-hsurf="card" aria-pressed="false">${escXml(t('Backing Card', '台紙表裏'))}</button>
            <button type="button" data-hsurf="header" aria-pressed="false">${escXml(t('Header Card', 'ヘッダー'))}</button>
            <button type="button" data-hsurf="ofuda" aria-pressed="false">${escXml(t('Ofuda', 'お札'))}</button>
          </div>
          <label class="hist42-cmp-chk"><input type="checkbox" id="chkHistPkgBefore42"> ${escXml(t('Show Current (Before)', '変更前を表示'))}</label>
        </div>

        <div id="histPkgPreview42" class="hist42-preview"></div>
        <div id="histPkgInfo42" class="hist42-info"></div>

        <div class="hist42-scope-bar">
          <strong>${escXml(t('Include surfaces:', '適用する製品：'))}</strong>
          <label><input type="checkbox" data-hscope="sticker" checked> ${escXml(series ? t('Seal design', 'シール図案') : t('Seal & Back', 'シール表裏'))}</label>
          ${series ? `<label><input type="checkbox" data-hscope="stock"> ${escXml(t('Back stock (all designs)', '裏紙（全版共通）'))}</label>` : ''}
          <label><input type="checkbox" data-hscope="card" checked> ${escXml(t('Backing Card', '台紙'))}</label>
          <label><input type="checkbox" data-hscope="header" checked> ${escXml(t('Header Card', 'ヘッダー'))}</label>
          <label><input type="checkbox" data-hscope="ofuda" checked> ${escXml(t('Ofuda', 'お札'))}</label>
          ${s.lockStock23 ? `<span class="hist42-lock-pill">${escXml(t('Stock Lock Active (foil/background preserved)', '素材ロック中（箔・背景を保護）'))}</span>` : ''}
        </div>
      </section>
    </div>

    <footer class="hist42-foot">
      <span class="hist42-foot-hint">${escXml(t('Reversible preview — Cancel leaves your design & Undo history unchanged.', 'キャンセルで現在のデザインとUndo履歴を一切変更せず戻ります。'))}</span>
      <button type="button" id="btnHistPkgCancel42">${escXml(t('Cancel', 'キャンセル'))}</button>
      <button type="button" id="btnHistPkgApplyAll42">${escXml(t('Apply to all designs', '全シリーズに適用'))}</button>
      <button type="button" id="btnHistPkgApply42" class="primary">${escXml(t('Apply to this design', 'この版に適用'))}</button>
    </footer>`;

  const q = (sel) => dlg.querySelector(sel);

  const renderList = () => {
    const nav = q('#histPkgList42');
    nav.replaceChildren();
    for (const col of HISTORICAL_PACKAGING_COLLECTIONS42) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hist42-nav-card';
      btn.dataset.histCollection = col.id;
      btn.setAttribute('aria-pressed', String(col.id === activeId));
      const patch = buildHistoricalPackagingPatch42(col, s);
      btn.innerHTML =
        `<span class="hist42-nav-thumb">${labPreview({ ...s, ...patch.style })}</span>` +
        `<span class="hist42-nav-text">` +
          `<span class="hist42-era-tag">${escXml(col.num)} · ${escXml(t(col.eraEn, col.eraJa))}</span>` +
          `<strong>${escXml(t(col.en, col.ja))}</strong>` +
          `<small>${escXml(t(col.ja, col.en))}</small>` +
        `</span>`;
      btn.onclick = () => {
        activeId = col.id;
        compareBefore = false;
        q('#chkHistPkgBefore42').checked = false;
        renderList();
        renderStageArea();
      };
      nav.append(btn);
    }
  };

  const renderStageArea = () => {
    const col = getHistoricalPackagingCollection42(activeId);
    q('#histPkgSurfaceTabs42')
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.hsurf === activeSurface)));

    q('#histPkgPreview42').innerHTML = renderHistoricalPackagingPreview42(col, s, activeSurface, compareBefore, scope);
    q('#histPkgInfo42').innerHTML = `
      <div class="hist42-info-head">
        <strong>${escXml(t(col.en, col.ja))}</strong>
        <span lang="ja">${escXml(t(col.ja, col.en))}</span>
        <span class="hist42-era-tag">${escXml(t(col.eraEn, col.eraJa))}</span>
      </div>
      <p>${escXml(t(col.descEn, col.descJa))}</p>
      <small class="hist42-ndl-note">${escXml(t(col.ndlRefEn, col.ndlRefJa))} · docs/HISTORICAL_PACKAGING_SOURCES.md</small>`;
  };

  q('#histPkgSurfaceTabs42').querySelectorAll('button').forEach((b) => {
    b.onclick = () => {
      activeSurface = b.dataset.hsurf;
      renderStageArea();
    };
  });
  q('#chkHistPkgBefore42').onchange = (e) => {
    compareBefore = e.target.checked;
    renderStageArea();
  };
  const updateApplyActions = () => {
    const single = q('#btnHistPkgApply42');
    const all = q('#btnHistPkgApplyAll42');
    setAllDesignsAction(all);
    single.disabled = !(scope.sticker || scope.card || scope.ofuda || scope.header);
    all.disabled = !Object.values(scope).some(Boolean);
    single.textContent = tUi('Apply to this design');
    if (scope.card && !isActiveCardIndependent() && stickers.length > 1)
      single.textContent += t(' + shared card', ' + 共通台紙');
    if (scope.stock) single.textContent += t(' + shared stock', ' + 共通裏紙');
  };
  updateApplyActions();
  dlg.querySelectorAll('[data-hscope]').forEach((chk) => {
    chk.onchange = () => {
      scope[chk.dataset.hscope] = chk.checked;
      updateApplyActions();
      if (!compareBefore) renderStageArea();
    };
  });

  const doApply = (all) => {
    applyHistoricalPackagingCollection42(activeId, { ...scope, all });
    dlg.close();
    if (typeof opts.onApplied === 'function') opts.onApplied(activeId);
  };
  q('#btnHistPkgApply42').onclick = () => doApply(false);
  q('#btnHistPkgApplyAll42').onclick = () => doApply(true);
  q('#btnHistPkgCancel42').onclick = q('#btnCloseHistPkg42').onclick = () => dlg.close();
  dlg.onclick = (e) => {
    if (e.target === dlg) dlg.close();
  };
  dlg.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      dlg.close();
    }
  };
  dlg.onclose = () => {
    dlg.remove();
    if (opts.triggerEl && opts.triggerEl.isConnected && typeof opts.triggerEl.focus === 'function') {
      opts.triggerEl.focus({ preventScroll: true });
    }
  };

  document.body.append(dlg);
  dlg.showModal();
  renderList();
  renderStageArea();
  q('#btnCloseHistPkg42').focus({ preventScroll: true });
}
window.openHistoricalPackagingModal42 = openHistoricalPackagingModal42;
