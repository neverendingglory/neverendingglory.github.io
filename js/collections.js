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
  if (typeof window.recordRecentCollection42 === 'function' && patch && patch.name) {
    const colIdx = STUDIO_COLLECTIONS.findIndex(([jp, en]) => jp + ' · ' + en === patch.name || en === patch.name);
    if (colIdx >= 0) window.recordRecentCollection42(colIdx);
  }
  labSave(patch.name);
  if (typeof playHankoStamp77 === 'function') {
    playHankoStamp77('印', patch && patch.name ? patch.name : '');
  }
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
      <div class="tpl58-create-box">
        <h3 class="pressHeading64" data-seal="型">${pickLocaleLabel(['Save as template','テンプレートを保存','儲存範本','保存模板','템플릿 저장','บันทึกเทมเพลต'])}</h3>
        <div class="tpl58-form-row">
          <input id="tplName58" class="folio-field" maxlength="60" placeholder="Template name (e.g. Bad Pull Prism Gold)">
          <select id="tplCat58">${USER_TEMPLATE_CATEGORIES58.map((c) => `<option value="${c}">${c}</option>`).join('')}</select>
          <input id="tplAuthor58" class="folio-field" maxlength="48" placeholder="Author / Studio" value="${escXml((card && card.brandLeft) || '')}">
        </div>
        <div class="tpl58-form-row">
          <input id="tplNote58" class="folio-field" maxlength="140" placeholder="Optional notes (stock, foil, ink tips)">
          <button type="button" id="btnSaveTpl58" class="primary">Save Template</button>
        </div>
      </div>
      <div class="labTools tpl58-toolbar">
        <select id="tplFilterCat58">
          <option value="">All categories</option>
          ${USER_TEMPLATE_CATEGORIES58.map((c) => `<option value="${c}">${c}</option>`).join('')}
        </select>
        <input id="tplSearch58" class="folio-field" placeholder="Search templates…">
        <button type="button" id="btnImportCode58">Import Share Link / Code</button>
        <label class="tpl58-file-btn">Import .JSON<input type="file" id="inpImportTpl58" accept=".json,application/json" hidden></label>
      </div>
      <div id="tplGrid58" class="tpl58-grid"></div>
    </div>`;

  const grid = labEl('tplGrid58');
  const filterCat = labEl('tplFilterCat58');
  const searchInp = labEl('tplSearch58');

  const renderGrid = () => {
    const cat = filterCat.value;
    const q = (searchInp.value || '').trim().toLowerCase();
    const list = loadUserTemplates58().filter((tpl) => {
      if (cat && tpl.category !== cat) return false;
      if (q) {
        const hay = `${tpl.name} ${tpl.category} ${tpl.author || ''} ${tpl.note || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    grid.replaceChildren();
    if (!list.length) {
      grid.innerHTML = '<p class="tpl58-empty">No saved templates yet. Save your current look above, or import a shared template link or JSON file.</p>';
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
          '<button type="button" data-act="plate" class="primary">Apply Plate</button>' +
          '<button type="button" data-act="series">Series</button>' +
          '<button type="button" data-act="share">Share Link</button>' +
          '<button type="button" data-act="json">JSON</button>' +
          '<button type="button" data-act="del" class="tpl58-del">×</button>' +
        '</div>';
      cardEl.querySelector('[data-act="plate"]').onclick = () => {
        applyUserTemplate58(tpl, { all: false });
        labSave(`Applied template "${tpl.name}" to plate`);
      };
      cardEl.querySelector('[data-act="series"]').onclick = () => {
        applyUserTemplate58(tpl, { all: true });
        labSave(`Applied template "${tpl.name}" to series`);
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
      cardEl.querySelector('[data-act="del"]').onclick = () => {
        const next = loadUserTemplates58().filter((x) => x.id !== tpl.id);
        saveUserTemplates58(next);
        renderGrid();
      };
      grid.append(cardEl);
    }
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
    renderGrid();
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
      renderGrid();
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
      renderGrid();
      toast(`Imported template "${tpl.name}"`);
    } catch (err) {
      toast('Could not import template file: ' + ((err && err.message) || 'invalid JSON'));
    }
  };

  filterCat.onchange = renderGrid;
  searchInp.oninput = renderGrid;
  renderGrid();
}
