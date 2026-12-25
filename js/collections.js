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
    'borderStyle cornerStyle borderFill layoutMode roughBorder titleFont kanjiFont titleFill titleHalftone titleJitter inkBleed dieCutCorners outerStroke shadowOffset plateShift crestShape col1 col2 gold accent backdrop holoStyle holoTexture foilTint30 foilLift38 centerFillMode centerFillPattern centerFillCol centerFillOp centerFillFoilMode centerFillInvert centerFillScale starburstMode starburstCol starburstOp colourway',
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
function effectiveLook(st, patch) {
  const style = { ...patch.style };
  if (patch.theme && /[ぁ-ヿ一-龯]/.test(st.titleText) &&
      ['Anton','Alfa Slab One','Montserrat'].includes(style.titleFont))
    style.titleFont = 'Dela Gothic One';
  if (st.lockStock23)
    for (const key of Object.keys(style))
      if (/^(holo|foil|backdrop|centerFill|starburst)/.test(key)) delete style[key];
  return style;
}
function applyStylePatch(patch, all = false, separate = false) {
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
}
function btnSurpriseStyle() {
  const prev = readStudioPref('lastTheme', -1);
  const i = pickRand(STUDIO_COLLECTIONS.map((v, j) => j).filter((j) => j !== prev));
  writeStudioPref('lastTheme', i);
  applyStylePatch(buildCollectionTheme(i, stickers[ui.activeIdx]));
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
  area.innerHTML = `<div class="labTools collections-bar"><button id="btnStarCurrentStyle">★ ${pickEnJa('Save current style', '現在のスタイルを保存')}</button><button id="btnRandomCollection">${pickEnJa('Surprise me', 'おまかせ')}</button><span>${isActiveCardIndependent()?pickEnJa('This plate has its own backing card.', 'このシールの専用台紙も変更します。'):pickEnJa('Includes the shared card. Your artwork and words stay in place.', '共通台紙も変更します。原画と文字は保持します。')}</span></div>`;
  labEl('btnStarCurrentStyle').onclick = () => {
    saveCurrentStyle();
    if (saved) renderCollectionsPanel(area, s, source);
  };
  labEl('btnRandomCollection').onclick = btnSurpriseStyle;
  if (saved) {
    const quick = document.createElement('div');
    quick.className = 'fav-quick-add';
    area.append(quick);
    for (const [id, key, name] of [
      ['sBorderStyle', 'borderStyle', 'Border'],
      ['sTitleFont', 'titleFont', 'Font'],
      ['sHoloStyle', 'holoStyle', 'Foil'],
    ]) {
      const row = document.createElement('div'),
        select = labEl(id).cloneNode(true);
      select.removeAttribute('id');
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
    area.insertAdjacentHTML(
      'beforeend',
      '<p>' +
        pickEnJa('No styles here yet. Save a style or try Surprise me.', 'まだ登録されていません。') +
        '</p>'
    );
    return;
  }
  const body = document.createElement('div');
  body.className = 'collections-layout';
  area.append(body);
  body.innerHTML = `<div class="collection-list"></div><div class="collection-proof"><div class="labTools"><button id="btnProofBefore">${pickEnJa('Before', '変更前')}</button><button id="btnProofAfter">${pickEnJa('After', '変更後')}</button><b id="lblCollectionName"></b></div><div id="collectionProofArt"></div><div id="collectionMotifNote" class="collection-motif-note" hidden></div><div class="labTools"><button class="primary" id="btnApplyCollection">${pickEnJa('Apply to plate', 'この版に適用')}</button><button id="btnApplyCollectionAll">${pickEnJa('Apply to series', '全シリーズに適用')}</button><button id="btnFavouriteCollection"></button></div></div>`;
  const choices = body.firstChild;
  const controls = document.createElement('div');
  controls.className = 'collection-search-nav';
  const search = document.createElement('input');
  search.type = 'search';
  search.id = 'inpCollectionSearch';
  search.placeholder = pickLocaleLabel(['Find a look','スタイルを検索','搜尋風格','搜索风格','스타일 검색','ค้นหาสไตล์']);
  search.setAttribute('aria-label',search.placeholder);
  const counter = document.createElement('output');
  counter.setAttribute('aria-live','polite');
  let current = 0;
  let activeEra = 'all';
  let matches = items.map((_,i)=>i);
  const previous = makeLabButton('‹',()=>step(-1));
  const next = makeLabButton('›',()=>step(1));
  previous.setAttribute('aria-label',pickLocaleLabel(['Previous look','前のスタイル','上一款','上一款','이전 스타일','ก่อนหน้า']));
  next.setAttribute('aria-label',pickLocaleLabel(['Next look','次のスタイル','下一款','下一款','다음 스타일','ถัดไป']));
  controls.append(search,previous,counter,next);
  body.before(controls);
  const browse = catalogueButton87("labCatalogue", () => openLooks87(matches.map(i=>items[i]),matches.indexOf(current)));
  controls.before(browse);
  if (!saved && !recent) {
    const eraBar = document.createElement('div');
    eraBar.id = 'collectionEraBar';
    eraBar.className = 'collection-era-bar';
    for (const era of ERA_FILTER_TABS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'era-filter-pill';
      btn.dataset.era = era.id;
      btn.setAttribute('aria-pressed', String(era.id === 'all'));
      btn.textContent = pickEnJa(era.en, era.ja);
      btn.onclick = () => {
        activeEra = era.id;
        eraBar.querySelectorAll('.era-filter-pill').forEach((b) =>
          b.setAttribute('aria-pressed', String(b.dataset.era === activeEra))
        );
        search.oninput();
      };
      eraBar.append(btn);
    }
    controls.before(eraBar);
  }
  const empty = document.createElement('p');
  empty.textContent = pickLocaleLabel(['No matches. Clear the search to see all looks.','検索結果なし。検索をクリアしてください。','沒有結果，請清除搜尋。','没有结果，请清除搜索。','검색 결과가 없습니다. 검색어를 지워 주세요.','ไม่พบผลลัพธ์ ล้างคำค้นเพื่อดูทั้งหมด']);
  empty.hidden = true;
  controls.after(empty);
  const separate = makeLabButton(pickLocaleLabel(['Only this sticker + card','このシールと専用台紙のみ','僅此貼紙和背卡','仅此贴纸和背卡','이 스티커와 카드만','เฉพาะสติกเกอร์และการ์ดนี้']),()=>{
    const item = items[current];
    applyStylePatch({...extractStylePatch(item.style,item.card),name:item.name,theme:item.theme},false,true);
  });
  separate.id = 'btnApplySeparateCard';
  labEl('btnApplyCollection').after(separate);
  const fold = text => text.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  function step(delta) {
    if (!matches.length) return;
    current = matches[(matches.indexOf(current)+delta+matches.length)%matches.length];
    paint(false);
  }
  search.oninput = () => {
    const query = fold(search.value);
    matches = [];
    items.forEach((item, i) => {
      const eraOk = saved || recent || activeEra === 'all' || COLLECTION_ERAS[i] === activeEra;
      const motifKey = item.style?.borderStyle || '';
      const motifNote = typeof getMotifCulturalNote === 'function' ? getMotifCulturalNote(motifKey) : null;
      const hay = fold(
        String(i + 1).padStart(2, '0') +
          ' ' +
          item.name +
          ' ' +
          (motifNote ? `${motifNote.label} ${motifNote.era} ${motifNote.note}` : '')
      );
      const show = eraOk && hay.includes(query);
      choices.children[i].hidden = !show;
      if (show) matches.push(i);
    });
    body.hidden = !matches.length;
    browse.disabled = !matches.length;
    empty.hidden = !!matches.length;
    previous.disabled = next.disabled = matches.length < 2;
    if (!matches.length) {counter.textContent = '0 / 0'; return;}
    if (!matches.includes(current)) current = matches[0];
    paint(false);
  };
  search.onkeydown = e => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      step(e.key === 'ArrowUp' ? -1 : 1);
    } else if (e.key === 'Escape' && search.value) {
      e.preventDefault();
      e.stopPropagation();
      search.value = '';
      search.oninput();
    }
  };
  // Compare only the selected face so both versions remain legible on phones.
  const proof = labEl('collectionProofArt');
  const compare = document.createElement('select');
  compare.id = 'selCollectionCompare';
  compare.setAttribute('aria-label',pickLocaleLabel(['Compare looks','スタイル比較','比較風格','比较风格','스타일 비교','เปรียบเทียบสไตล์']));
  [
    ['Full kit','全体','全套','全套','전체 세트','ทั้งชุด'],
    ['Compare stickers','シール比較','比較貼紙','比较贴纸','스티커 비교','เทียบสติกเกอร์'],
    ['Compare fronts','台紙の表を比較','比較正面','比较正面','앞면 비교','เทียบด้านหน้า'],
    ['Compare backs','台紙の裏を比較','比較背面','比较背面','뒷면 비교','เทียบด้านหลัง']
  ].forEach((labels,i)=>compare.add(new Option(pickLocaleLabel(labels),i)));
  labEl('lblCollectionName').before(compare);
  compare.onchange = () => paint(false);
  function paint(before) {
    const face = +compare.value;
    const choice = items[current],
      patch = before ? { style: {}, card: {} } : extractStylePatch(choice.style, choice.card);
    if (!before) patch.style = effectiveLook(s, {...patch,theme:choice.theme});
    if (patch.style.titleFont) ensureFontLoaded(findFont(patch.style.titleFont, TITLE_FONTS), s.titleText);
    if (face) {
      proof.innerHTML = '<div class="collection-split-compare"></div>';
      for (const prior of [true,false]) {
        const figure = document.createElement('figure');
        const caption = document.createElement('figcaption');
        caption.textContent = labEl(prior ? 'btnProofBefore' : 'btnProofAfter').textContent;
        figure.innerHTML = renderStylePairPreview(s,prior ? {style:{},card:{}} : patch,face);
        figure.prepend(caption);
        proof.firstChild.append(figure);
      }
    } else proof.innerHTML = renderStylePairPreview(s, patch);
    for (const id of ['btnProofBefore','btnProofAfter']) labEl(id).hidden = !!face;
    labEl('lblCollectionName').textContent = choice.name;
    const noteEl = labEl('collectionMotifNote');
    if (noteEl) {
      const mKey = choice.style?.borderStyle || '';
      const info = typeof getMotifCulturalNote === 'function' ? getMotifCulturalNote(mKey) : null;
      if (info) {
        noteEl.hidden = false;
        noteEl.innerHTML = `<span class="motif-era-badge">${escXml(info.era)}</span><strong>${escXml(info.label)}</strong><span>${escXml(info.note)}</span>`;
      } else {
        noteEl.hidden = true;
      }
    }
    counter.textContent = (matches.indexOf(current)+1)+' / '+matches.length;
    previous.disabled = next.disabled = matches.length < 2;
    separate.hidden = isActiveCardIndependent() || !Object.keys(extractStylePatch(choice.style,choice.card).card).length;
    labEl('btnApplyCollection').textContent = separate.hidden
      ? pickEnJa('Apply to plate','この版に適用')
      : pickLocaleLabel(['Sticker + shared card','シールと共通台紙','貼紙和共用背卡','贴纸和共用背卡','스티커와 공용 카드','สติกเกอร์และการ์ดร่วม']);
    labEl('btnProofBefore').setAttribute('aria-pressed', String(before));
    labEl('btnProofAfter').setAttribute('aria-pressed', String(!before));
    labEl('btnFavouriteCollection').textContent = saved ? pickEnJa('Remove', '削除') : '☆ ' + pickEnJa('Favourite', 'お気に入り');
    for (const [i, b] of [...choices.children].entries())
      b.setAttribute('aria-pressed', String(current === i));
  }
  items.forEach((choice, i) => {
    const button = makeLabButton('', () => {
      current = i;
      paint(false);
    });
    button.addEventListener('click', () => {
      if (matchMedia('(max-width:760px)').matches)
        compare.closest('.collection-proof').scrollIntoView({block:'start'});
    });
    button.className = 'collection-thumb-btn';
    button.title = choice.name;
    const thumbModel = { ...s, ...effectiveLook(s, {...choice, ...extractStylePatch(choice.style,choice.card)}) };
    const thumbSvg = renderStickerSVG(thumbModel, 'cthumb' + (++pressSequence) + '-', {
      includeBackdrop: true,
      includeArt: true,
    });
    button.innerHTML =
      '<span class="collection-mini-svg" aria-hidden="true">' +
      thumbSvg +
      '</span><span class="collection-thumb-meta"><b>' +
      String(i + 1).padStart(2, '0') +
      '</b> ' +
      escXml(choice.name) +
      '</span>';
    choices.append(button);
  });
  labEl('btnProofBefore').onclick = () => paint(true);
  labEl('btnProofAfter').onclick = () => paint(false);
  labEl('btnFavouriteCollection').onclick = () => {
    if (saved) {
      writeStudioPref(
        'saved',
        items.filter((_, i) => current !== i)
      );
      renderCollectionsPanel(area, s, source);
    } else if (storeStyleEntry('saved', items[current])) labEl('btnFavouriteCollection').textContent = '★';
  };
  for (const id of ['btnApplyCollection', 'btnApplyCollectionAll'])
    labEl(id).onclick = () => {
      const item = items[current];
      applyStylePatch({ ...extractStylePatch(item.style, item.card), name: item.name, theme: item.theme }, id === 'btnApplyCollectionAll');
    };
  paint(false);
}
function sanitizeHexColor(c) {
  return /^#[0-9a-f]{6}$/i.test(c) ? c : '#bf9952';
}
