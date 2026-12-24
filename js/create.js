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
const pickEnJa = (en, ja) => (studioLang === 'ja' ? ja : en);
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
    'borderStyle cornerStyle borderFill layoutMode roughBorder titleFont kanjiFont titleFill titleHalftone crestShape col1 col2 gold accent backdrop holoStyle holoTexture foilTint30 foilLift38 centerFillMode centerFillPattern centerFillCol centerFillOp centerFillFoilMode centerFillInvert centerFillScale starburstMode starburstCol starburstOp colourway',
  card: 'palettePreset baseBg accent gold patInk textCol frameStyle overlay pattern patOp groundStyle groundHalftone washiGrain headFont headEmblem backEmblem',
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
function renderStylePairPreview(s, patch) {
  const model = { ...s, ...patch.style },
    prior = card;
  try {
    card = { ...prior, ...patch.card };
    const id = 'stylepair' + ++pressSequence + '-';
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
  body.innerHTML = `<div class="collection-list"></div><div class="collection-proof"><div class="labTools"><button id="btnProofBefore">${pickEnJa('Before', '変更前')}</button><button id="btnProofAfter">${pickEnJa('After', '変更後')}</button><b id="lblCollectionName"></b></div><div id="collectionProofArt"></div><div class="labTools"><button class="primary" id="btnApplyCollection">${pickEnJa('Apply to plate', 'この版に適用')}</button><button id="btnApplyCollectionAll">${pickEnJa('Apply to series', '全シリーズに適用')}</button><button id="btnFavouriteCollection"></button></div></div>`;
  const choices = body.firstChild;
  const controls = document.createElement('div');
  controls.className = 'look-nav405';
  const search = document.createElement('input');
  search.type = 'search';
  search.id = 'lookSearch405';
  search.placeholder = pickLocaleLabel(['Find a look','スタイルを検索','搜尋風格','搜索风格','스타일 검색','ค้นหาสไตล์']);
  search.setAttribute('aria-label',search.placeholder);
  const counter = document.createElement('output');
  counter.setAttribute('aria-live','polite');
  let current = 0;
  let matches = items.map((_,i)=>i);
  const previous = makeLabButton('‹',()=>step(-1));
  const next = makeLabButton('›',()=>step(1));
  previous.setAttribute('aria-label',pickLocaleLabel(['Previous look','前のスタイル','上一款','上一款','이전 스타일','ก่อนหน้า']));
  next.setAttribute('aria-label',pickLocaleLabel(['Next look','次のスタイル','下一款','下一款','다음 스타일','ถัดไป']));
  controls.append(search,previous,counter,next);
  body.before(controls);
  const empty = document.createElement('p');
  empty.textContent = pickLocaleLabel(['No matches. Clear the search to see all looks.','検索結果なし。検索をクリアしてください。','沒有結果，請清除搜尋。','没有结果，请清除搜索。','검색 결과가 없습니다. 검색어를 지워 주세요.','ไม่พบผลลัพธ์ ล้างคำค้นเพื่อดูทั้งหมด']);
  empty.hidden = true;
  controls.after(empty);
  const separate = makeLabButton(pickLocaleLabel(['Only this sticker + card','このシールと専用台紙のみ','僅此貼紙和背卡','仅此贴纸和背卡','이 스티커와 카드만','เฉพาะสติกเกอร์และการ์ดนี้']),()=>{
    const item = items[current];
    applyStylePatch({...extractStylePatch(item.style,item.card),name:item.name,theme:item.theme},false,true);
  });
  separate.id = 'applyOwn405';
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
    items.forEach((item,i)=>{
      const show = fold(String(i+1).padStart(2,'0')+' '+item.name).includes(query);
      choices.children[i].hidden = !show;
      if (show) matches.push(i);
    });
    body.hidden = !matches.length;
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
  function paint(before) {
    const choice = items[current],
      patch = before ? { style: {}, card: {} } : extractStylePatch(choice.style, choice.card);
    patch.style = effectiveLook(s, {...patch,theme:choice.theme});
    if (patch.style.titleFont) ensureFontLoaded(findFont(patch.style.titleFont, TITLE_FONTS), s.titleText);
    labEl('collectionProofArt').innerHTML = renderStylePairPreview(s, patch);
    labEl('lblCollectionName').textContent = choice.name;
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
function mountCreateSidebar(box, open) {
  box.innerHTML = `<div class="create-intro"><small>HAKU PRESS　/　シール工房</small><h3>Make a sticker</h3>
 <details id="createGuide"><summary>Quick guide</summary><p>Upload artwork, choose a look and export. Plate edits affect one sticker. Series edits affect shared cards.</p></details></div>
 <label for="simpleTitle20">01　Artwork &amp; identity</label>
 <div class="create-btn-row"><button id="btnCreateUpload">Upload artwork</button><button id="btnCreateUploadLogo" title="Upload your studio logo for the backing card header">Upload logo <em data-card-scope class="scope-badge scope-series">Series</em></button></div>
 <div class="create-btn-row"><button id="btnCreateAutoFit" title="Auto-trim, center, and fit monster artwork inside the seal">Auto-fit art</button><button id="btnCreateAutoMatch" title="Sample dominant colours from your artwork and apply to the seal">Auto-match colours</button></div>
 <div class="create-grid-2">
  <div><label class="create-field-lbl" for="simpleTitle20">Character name <em class="scope-badge">Plate</em></label><input aria-label="Character name" id="simpleTitle20" maxlength="20" autocomplete="off"></div>
  <div><label class="create-field-lbl" for="inpCreateBadgeNum">Sticker No. <em class="scope-badge">Plate</em></label><input aria-label="Sticker number" id="inpCreateBadgeNum" maxlength="6" autocomplete="off"></div>
 </div>
 <label class="create-field-lbl" for="inpCreateJpName">Japanese name / Kanji (optional) <em class="scope-badge">Plate</em></label>
 <input aria-label="Japanese character name" id="inpCreateJpName" maxlength="16" placeholder="e.g. 輪入道 / 怪獣" autocomplete="off">
 <div class="create-grid-2">
  <div><label class="create-field-lbl" for="inpStudioBrand">Store / brand <em data-card-scope class="scope-badge scope-series">Series</em></label><input id="inpStudioBrand" autocomplete="organization"></div>
  <div><label class="create-field-lbl" for="inpCreateSeriesName">Series name <em data-card-scope class="scope-badge scope-series">Series</em></label><input id="inpCreateSeriesName" maxlength="28" autocomplete="off"></div>
 </div>
 <label>02　Choose a look</label>
 <div id="featuredLooksGrid"></div>
 <div class="create-quick-look">
  <div class="quick-look-row"><span>Background</span><div id="createBgPills" class="quick-look-pills"></div></div>
  <div class="quick-look-row"><span>Foil stock</span><select id="selCreateFoil" aria-label="Quick foil stock"></select></div>
  <div class="quick-look-row"><span>Palette</span><div id="createPaletteSwatches" class="quick-look-swatches"></div></div>
 </div>
 <button id="btnBrowseCollections">Browse all 15 collections</button><div class="create-btn-row"><button id="btnSurpriseStyle">Surprise me</button><button id="btnSaveStyle">★ Save style</button></div>
 <div class="create-btn-row"><button id="btnOpenFavourites">Favourites</button><button id="btnOpenRecent">Recent</button></div>
 <div class="create-btn-row"><button id="btnOpenBorders">Borders</button><button id="btnOpenFoil">Foil</button></div>
 <label for="inpCreateQrUrl">03　Links &amp; QR <em data-card-scope class="scope-badge scope-series">Series</em></label>
 <input id="inpCreateQrUrl" type="url" placeholder="https://instagram.com/yourstudio" autocomplete="url">
 <div class="create-qr-row">
  <label class="create-qr-check"><input type="checkbox" id="chkCreateQr"> Show QR on card back</label>
  <select id="selCreateQrStyle" aria-label="QR style"><option value="classic">Classic</option><option value="rounded">Rounded</option><option value="dots">Dots</option><option value="kaiju">Kaiju</option></select>
 </div>
 <label>04　Save &amp; export</label>
 <button id="btnDownloadSticker">Download sticker PNG</button>
 <button type="button" id="btnSet409">Full set mockup · 1800 × 1200 PNG</button>
 <button type="button" id="btnPromo408">Social mockup · 1200 × 1200 PNG</button>
 <output id="kitSummary404"></output><button id="btnCreateReleaseKit" class="create-kit-btn" title="Export complete sticker + backing card + proof sheet release ZIP">Save complete sticker &amp; card kit (.ZIP)</button>
 <div class="create-btn-row"><button id="btnCheckLayout">Layout check</button><button id="btnOpenHistory">History</button></div>`;
  function getFeaturedLooks() {
    const saved = readStudioPref('featuredLooks', [11, 0, 5]);
    const clean = Array.isArray(saved)
      ? saved.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < STUDIO_COLLECTIONS.length)
      : [];
    return clean.length === 3 ? clean : [11, 0, 5];
  }
  function renderFeaturedLooks() {
    const host = labEl('featuredLooksGrid');
    if (!host) return;
    const previous = [...host.children];
    const active = stickers[ui.activeIdx];
    for (const i of getFeaturedLooks()) {
      const [ja, en] = STUDIO_COLLECTIONS[i];
      const patch = buildCollectionTheme(i, active);
      const previewModel = { ...active, ...effectiveLook(active, patch) };
      const button = makeLabButton('', () => {
        // Preserve any typing still waiting for its own undo entry.
        if (historyDebounceTimer !== null) commitHistoryNow();
        writeStudioPref('lastTheme', i);
        applyStylePatch(buildCollectionTheme(i, stickers[ui.activeIdx]));
      });
      button.dataset.look = i;
      button.title = 'Apply ' + en + ' (' + ja + ')';
      const miniSvg = renderStickerSVG(previewModel, 'featthumb-' + i + '-' + (++pressSequence) + '-', {
        includeBackdrop: true,
        includeArt: true,
      });
      button.innerHTML = '<div class="featured-mini-svg" aria-hidden="true">' + miniSvg + '</div><span>' + escXml(pickEnJa(en, ja)) + '</span>';
      const old = previous.shift();
      // Keep keyboard focus and pointer targets stable while refreshing artwork.
      if (old && old.dataset.look === button.dataset.look) old.innerHTML = button.innerHTML;
      else if (old) old.replaceWith(button);
      else host.append(button);
    }
  }
  const lookLabel = labEl('featuredLooksGrid')?.previousElementSibling;
  if (lookLabel && !labEl('btnEditFeaturedLooks')) {
    lookLabel.classList.add('featured-looks-head');
    const editFeat = document.createElement('button');
    editFeat.type = 'button';
    editFeat.id = 'btnEditFeaturedLooks';
    editFeat.className = 'featured-edit-btn';
    editFeat.textContent = pickEnJa('Customise', '変更');
    editFeat.title = 'Choose which 3 collections appear here';
    lookLabel.append(editFeat);
    const picker = document.createElement('div');
    picker.id = 'featuredLooksPicker';
    picker.className = 'featured-looks-picker hidden';
    labEl('featuredLooksGrid').after(picker);
    editFeat.onclick = () => {
      const nowHidden = picker.classList.toggle('hidden');
      if (nowHidden) return;
      const chosen = getFeaturedLooks();
      picker.replaceChildren();
      [0, 1, 2].forEach((slot) => {
        const sel = document.createElement('select');
        sel.setAttribute('aria-label', 'Featured collection ' + (slot + 1));
        STUDIO_COLLECTIONS.forEach(([ja, en], idx) => {
          const opt = new Option(String(idx + 1).padStart(2, '0') + ' · ' + pickEnJa(en, ja), String(idx));
          if (idx === chosen[slot]) opt.selected = true;
          sel.add(opt);
        });
        sel.onchange = () => {
          const next = getFeaturedLooks();
          next[slot] = Number(sel.value);
          writeStudioPref('featuredLooks', next);
          renderFeaturedLooks();
        };
        picker.append(sel);
      });
    };
  }
  let refreshTimer;
  let lastSignature;
  const grid = labEl('featuredLooksGrid');
  window.scheduleFeaturedLooksRefresh = () => {
    if (!grid.isConnected) return;
    const active = stickers[ui.activeIdx];
    if (!active) return;
    const signature = JSON.stringify([studioLang,ui.activeIdx,active]);
    clearTimeout(refreshTimer);
    if (lastSignature === signature) return;
    refreshTimer = setTimeout(() => {
      if (!grid.isConnected) return;
      lastSignature = signature;
      renderFeaturedLooks();
    },180);
  };
  renderFeaturedLooks();
  const business = labEl('inpStudioBrand');
  business.value = card.brandLeft;
  business.oninput = () => {
    const old = card.brandLeft;
    const name = business.value;
    // Keep matching branding in sync, preserving independent Studio edits.
    if (card.backTitle === old) {
      card.backTitle = labEl('cBackTitle').value = name;
      userEditedFields.add('backTitle');
    }
    const maker = card.credits?.[0];
    if (maker && !maker.linkedTitle20 && maker.value === old) {
      maker.value = name;
      renderCreditsEditor();
    }
    for (const st of activeBrandPlates()) if (st.plateText === old) st.plateText = name;
    labEl('sPlateText').value = stickers[ui.activeIdx].plateText;
    labEl('cBrandLeft').value = name;
    labEl('cBrandLeft').dispatchEvent(new Event('input', { bubbles: true }));
  };
  const title = labEl('simpleTitle20');
  title.value = stickers[ui.activeIdx].titleText;
  title.oninput = () => {
    labEl('sTitleText').value = title.value;
    labEl('sTitleText').dispatchEvent(new Event('input', { bubbles: true }));
    if (typeof window.scheduleFeaturedLooksRefresh === 'function') window.scheduleFeaturedLooksRefresh();
  };
  labEl('btnCreateUpload').onclick = () => labEl('inpArtFile').click();
  labEl('btnCreateUploadLogo').onclick = () => {
    labEl('inpLogoLeft')?.click();
  };

  // Automatic artwork fitting (capped at 80% so the monster name stays full-size)
  labEl('btnCreateAutoFit').onclick = async () => {
    const s = stickers[ui.activeIdx];
    if (!hasStickerArt(s)) return toast('Upload or pick a monster head first');
    const needsTrim = !s.artAutoTrim;
    s.artAutoTrim = true;
    const trimEl = labEl('sArtAutoTrim');
    if (trimEl) trimEl.checked = true;
    if (needsTrim && typeof processHeadArt === 'function') {
      await processHeadArt(s);
    }
    await Promise.all([loadActiveFonts(),refreshHeadBounds409(s)]);
    if (stickers[ui.activeIdx]!==s) return;
    fitDefaultHead(s);
    syncAllControls();
    renderStage();
    commitHistoryNow();
    toast(`Fitted artwork (${s.artScale}%)`);
  };

  // Automatic colour matching from active head artwork
  labEl('btnCreateAutoMatch').onclick = async (e) => {
    const s = stickers[ui.activeIdx];
    const artUrl = getStickerArtUrl(s);
    if (!artUrl) return toast('Upload or pick a monster head first');
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      const pal = await samplePaletteFromHead(artUrl);
      if (!pal) return toast('Could not sample colours from this image');
      const patch = { col1: pal.col1, col2: pal.col2, accent: pal.accent };
      if (pal.gold) patch.gold = pal.gold;
      Object.assign(s, patch);
      syncAllControls();
      renderStage();
      commitHistoryNow();
      toast('Matched seal colours to artwork');
    } catch (err) {
      showLabError(err);
    } finally {
      btn.disabled = false;
    }
  };

  // Editable sticker number, optional Japanese name, and series name
  const badgeInp = labEl('inpCreateBadgeNum');
  badgeInp.oninput = () => {
    stickers[ui.activeIdx].badgeNum = badgeInp.value;
    const sb = labEl('sBadgeNum');
    if (sb) sb.value = badgeInp.value;
    renderSeriesStrip();
    renderStage();
    scheduleHistoryCommit();
  };

  const jpInp = labEl('inpCreateJpName');
  jpInp.oninput = () => {
    const s = stickers[ui.activeIdx];
    s.kanjiText = jpInp.value;
    s.jpName29 = jpInp.value;
    const sk = labEl('sKanjiText');
    if (sk) sk.value = jpInp.value;
    loadActiveFonts().then(renderStage);
    scheduleHistoryCommit();
  };

  const seriesInp = labEl('inpCreateSeriesName');
  seriesInp.oninput = () => {
    if (!Array.isArray(card.credits)) card.credits = [];
    let row = card.credits.find((r) => /series/i.test(r.label || ''));
    if (!row) {
      row = { label: 'SERIES:', value: '' };
      card.credits.push(row);
    }
    row.value = seriesInp.value;
    renderCreditsEditor();
    renderStage();
    scheduleHistoryCommit();
  };

  // Simple background pills
  const bgBox = labEl('createBgPills');
  for (const [val, lbl] of [
    ['holo', 'Foil'],
    ['transparent', 'Clear'],
    ['white', 'White'],
    ['black', 'Black'],
  ]) {
    const b = makeLabButton(lbl, () => {
      stickers[ui.activeIdx].backdrop = val;
      syncAllControls();
      renderStage();
      commitHistoryNow();
    });
    b.type = 'button';
    b.dataset.bg = val;
    bgBox.append(b);
  }

  // Simple foil dropdown synced with #sHoloStyle
  const foilQuick = labEl('selCreateFoil');
  function populateCreateFoils() {
    const src = labEl('sHoloStyle');
    if (!src || !foilQuick) return;
    foilQuick.replaceChildren();
    for (const opt of src.options) {
      if (!opt.value || opt.value === 'custom21') continue;
      foilQuick.add(new Option(opt.textContent, opt.value));
    }
    foilQuick.value = stickers[ui.activeIdx]?.holoStyle || 'prism';
  }
  populateCreateFoils();
  foilQuick.onchange = () => {
    const s = stickers[ui.activeIdx];
    s.backdrop = 'holo';
    s.holoStyle = foilQuick.value;
    const src = labEl('sHoloStyle');
    if (src) src.value = foilQuick.value;
    syncAllControls();
    renderStage();
    commitHistoryNow();
  };

  // Quick Dentōshoku colour palette swatches
  const palBox = labEl('createPaletteSwatches');
  for (const sw of DENTOSHOKU_SWATCHES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'quick-look-swatch';
    b.title = sw.name + ' (' + sw.jp + ')';
    b.setAttribute('aria-label',b.title);
    const strip = document.createElement('span');
    strip.className = 'inkStrip407';
    for (const key of ['col1','col2','accent','gold']) {
      const ink = document.createElement('i');
      ink.style.backgroundColor = sw[key];
      strip.append(ink);
    }
    const caption = document.createElement('span');
    caption.textContent = sw.jp+' '+sw.name;
    b.append(strip,caption);
    b.onclick = () => {
      Object.assign(stickers[ui.activeIdx], {
        col1: sw.col1,
        col2: sw.col2,
        accent: sw.accent,
        gold: sw.gold,
        colourway: sw.name,
      });
      syncAllControls();
      renderStage();
      commitHistoryNow();
      toast('Palette: ' + sw.name);
    };
    palBox.append(b);
  }
  const custom = document.createElement('div');
  custom.id = 'customInks407';
  palBox.parentElement.after(custom);
  const link409=makeLabButton('',()=>{
    if (card.palettePreset==='sync') return;
    if (historyDebounceTimer!==null) commitHistoryNow();
    card.palettePreset='sync';
    syncAllControls();
    renderStage();
    commitHistoryNow();
    persistStudioState();
  });
  link409.id='match409';
  custom.after(link409);
  const channels = [
    ['col1','sCol1',['Primary','主色','主色','主色','기본색','สีหลัก']],
    ['col2','sCol2',['Secondary','副色','次色','次色','보조색','สีรอง']],
    ['accent','sAccent',['Accent','差し色','點綴色','点缀色','강조색','สีเน้น']],
    ['gold','sGold',['Gold','金色','金色','金色','금색','สีทอง']],
  ];
  for (const [key,id,labels] of channels) {
    const label = document.createElement('label');
    const colour = document.createElement('input');
    colour.type = 'color';
    colour.id = id+'Quick407';
    const caption = document.createElement('span');
    label.append(colour,caption);
    custom.append(label);
    colour.oninput = () => {
      const source = labEl(id);
      source.value = colour.value;
      source.dispatchEvent(new Event('input',{bubbles:true}));
      syncInks(stickers[ui.activeIdx]);
    };
  }
  function syncInks(st) {
    const synced=card.palettePreset==='sync';
    link409.disabled=synced;
    link409.textContent=(synced ?
      pickLocaleLabel(['Matching sticker colours','シールの色と連動中','已配合貼紙顏色','已匹配贴纸颜色','스티커 색상 연동 중','จับคู่สีสติกเกอร์แล้ว']) :
      pickLocaleLabel(['Match sticker colours','シールの色と連動','配合貼紙顏色','匹配贴纸颜色','스티커 색상 맞추기','จับคู่สีสติกเกอร์']))+' · '+
      (isActiveCardIndependent()?pickEnJa('This card','専用台紙'):pickEnJa('Shared card','共通台紙'));
    for (const [key,id,labels] of channels) {
      const colour = labEl(id+'Quick407');
      colour.value = st[key] || labEl(id).value;
      colour.title = colour.value;
      colour.nextElementSibling.textContent = pickLocaleLabel(labels);
    }
    for (const [i,b] of [...palBox.children].entries()) {
      const sw = DENTOSHOKU_SWATCHES[i];
      b.setAttribute('aria-pressed',String(channels.every(([key])=>st[key]?.toLowerCase()===sw[key].toLowerCase())));
    }
  }

  // Instagram / website URL & QR configuration
  const qrUrlInp = labEl('inpCreateQrUrl');
  const qrTog = labEl('chkCreateQr');
  const qrStyle = labEl('selCreateQrStyle');
  qrUrlInp.oninput = () => {
    const val = qrUrlInp.value.trim();
    card.qrUrl = val;
    if (val && !card.showQr) {
      card.showQr = true;
      qrTog.checked = true;
      const cShow = labEl('cShowQr');
      if (cShow) cShow.checked = true;
    }
    const cUrl = labEl('cQrUrl');
    if (cUrl) cUrl.value = val;
    renderStage();
    scheduleHistoryCommit();
  };
  qrTog.onchange = () => {
    card.showQr = qrTog.checked;
    const cShow = labEl('cShowQr');
    if (cShow) cShow.checked = qrTog.checked;
    renderStage();
    commitHistoryNow();
  };
  qrStyle.onchange = () => {
    card.qrStyle = qrStyle.value;
    const cSt = labEl('cQrStyle');
    if (cSt) cSt.value = qrStyle.value;
    renderStage();
    commitHistoryNow();
  };

  // Complete release kit export
  bindExportClick('btnSet409',pickEnJa('Rendering…','作成中…'),exportSet409);
  labEl('btnPromo408').onclick = () => labEl('btnExpPromoMockup').click();
  labEl('btnCreateReleaseKit').onclick = () => labEl('btnExpReleaseKit1')?.click();

  window.syncCreatePane = () => {
    if (!business.isConnected) return;
    const s = stickers[ui.activeIdx];
    if (!s) return;
    for(const badge of box.querySelectorAll('[data-card-scope]')) {
      const own = isActiveCardIndependent();
      badge.classList.toggle('scope-series',!own);
      badge.textContent = own ? 'Plate' : 'Series';
    }
    const count=stickers.some(st=>st.cardOverride)||ui.kitPerCardBacking ? stickers.length : 1;
    labEl('kitSummary404').textContent=pickLocaleLabel(['Backing card sets','台紙セット数','背卡組數','背卡套数','카드 세트','ชุดการ์ด'])+' × '+count;
    if (badgeInp && document.activeElement !== badgeInp) badgeInp.value = s.badgeNum || '';
    if (jpInp && document.activeElement !== jpInp) jpInp.value = s.kanjiText || s.jpName29 || '';
    const serRow = Array.isArray(card.credits) ? card.credits.find((r) => /series/i.test(r.label || '')) : null;
    if (seriesInp && document.activeElement !== seriesInp) seriesInp.value = serRow ? serRow.value : '';
    if (qrUrlInp && document.activeElement !== qrUrlInp) qrUrlInp.value = card.qrUrl || '';
    if (qrTog) qrTog.checked = !!card.showQr;
    if (qrStyle) qrStyle.value = card.qrStyle || 'classic';
    if (foilQuick) {
      if (!foilQuick.options.length || foilQuick.dataset.lang!==studioLang) {populateCreateFoils();foilQuick.dataset.lang=studioLang;}
      foilQuick.value = s.holoStyle || 'prism';
    }
    syncInks(s);
    for (const b of bgBox.children) {
      b.setAttribute('aria-pressed', String(b.dataset.bg === (s.backdrop || 'transparent')));
    }
  };
  window.syncCreatePane();
  for (const [id, tab] of Object.entries({
    btnBrowseCollections: 'Collections',
    btnOpenFavourites: 'Favourites',
    btnOpenRecent: 'Recent',
    btnOpenBorders: 'Borders',
    btnOpenFoil: 'Foil',
    btnCheckLayout: 'Layout check',
    btnOpenHistory: 'History',
  }))
    labEl(id).onclick = () => open(tab);
  labEl('btnSurpriseStyle').onclick = btnSurpriseStyle;
  labEl('btnSaveStyle').onclick = saveCurrentStyle;
  const tour = labEl('createGuide');
  const jumps = document.createElement('nav');
  jumps.id = 'createSteps407';
  jumps.setAttribute('aria-label',pickEnJa('Create steps','作成手順'));
  const steps = [
    ['btnCreateUpload',['Art','原画','圖稿','图稿','그림','ภาพ']],
    ['featuredLooksGrid',['Style','スタイル','風格','风格','스타일','สไตล์']],
    ['inpCreateQrUrl',['QR','QR','QR','QR','QR','QR']],
    ['btnDownloadSticker',['Save','保存','儲存','保存','저장','บันทึก']],
  ];
  for (const [id,labels] of steps) {
    const jump = makeLabButton('',()=>{
      const target = labEl(id);
      const field = target.matches('button,input') ? target : target.querySelector('button');
      field?.focus({preventScroll:true});
      const pane = labEl('compactToolsBar');
      if (pane.scrollHeight > pane.clientHeight) {
        pane.scrollTop += target.getBoundingClientRect().top - pane.getBoundingClientRect().top - 42;
      } else {
        const stage = document.querySelector('main.workbench-desk');
        const offset = getComputedStyle(stage).position === 'sticky' ? stage.offsetHeight : 0;
        window.scrollBy(0,target.getBoundingClientRect().top-offset-48);
      }
    });
    jump.type = 'button';
    jumps.append(jump);
  }
  tour.closest('.create-intro').after(jumps);
  window.labelCreate407 = () => {
    if (!jumps.isConnected) return;
    steps.forEach(([,labels],i)=>jumps.children[i].textContent = (i+1)+' '+pickLocaleLabel(labels));
    syncInks(stickers[ui.activeIdx]);
  };
  window.labelCreate407();
  tour.open = readStudioPref('guide', false);
  tour.ontoggle = () => writeStudioPref('guide', tour.open);
  labEl('btnDownloadSticker').onclick = async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      const i = ui.activeIdx,
        s = stickers[i],
        name = pressName(s, i);
      const canvas = await renderStickerCanvas(s, 2048, true);
      downloadCanvasPng(canvas, name + '_sticker');
    } catch (err) {
      showLabError(err);
    } finally {
      btn.disabled = false;
    }
  };
}
function renderStudioFinder(area, open) {
  area.innerHTML =
    '<input type="search" id="inpFinderQuery" placeholder="Search tools, settings or styles" aria-label="Search"><div id="finderResults"></div>';
  const input = labEl('inpFinderQuery'),
    rows = [];
  input.placeholder = pickLocaleLabel([
    'Search tools, settings or styles',
    'ツール・設定・スタイルを検索',
    '搜尋工具、設定或風格',
    '搜索工具、设置或风格',
    '도구, 설정 또는 스타일 검색',
    'ค้นหาเครื่องมือ การตั้งค่า หรือสไตล์',
  ]);
  const aliases = {
    'Print check': 'TAC total ink coverage bleed dpi preflight',
    'ICC proof': 'CMYK channels split separation colour profile gamut',
    'Compare foils': 'holographic tilt reflection',
    Crests: 'kamon emblem 紋章',
    History: 'restore autosave recovery backup',
    Layers: 'ornament brocade wave textile',
    Collections: 'theme preset style surprise',
    Surfaces: 'stock foil tint',
    Lettering: 'Japanese reading furigana kanji',
  };

  for (const b of document.querySelectorAll('#pressLab nav button')) {
    const tab = b.dataset.panel;
    if (tab !== 'Search') rows.push([b.textContent, tab + ' ' + (aliases[tab] || ''), () => open(tab)]);
  }
  STUDIO_COLLECTIONS.forEach(([jp, en], i) =>
    rows.push([
      jp + ' · ' + en,
      'Collections',
      () => {
        open('Collections');
        area.querySelectorAll('.collection-list button')[i].click();
      },
    ])
  );
  for (const el of document.querySelectorAll(
    '#stickerPanes :is(input,select,textarea,button)[id],#cardPanes :is(input,select,textarea,button)[id]'
  )) {
    const pane = el.closest('.stab-pane,.ctab-pane');
    if (!pane || el.type === 'hidden' || el.type === 'file') continue;
    const [side, tab] = pane.id.split('-'),
      isCard = side === 'ctab';
    const label = el.closest('label')?.cloneNode(true);
    label?.querySelectorAll('input,select,textarea,button').forEach((n) => n.remove());
    const prev = el.previousElementSibling;
    const name = (
      el.tagName === 'BUTTON'
        ? el.textContent
        : label?.textContent ||
          el.getAttribute('aria-label') ||
          el.title ||
          (prev?.matches('span,div.folio-range-row') ? prev.textContent : '') ||
          el.placeholder ||
          ''
    )
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 82);
    const words = el.id.replace(/^(btn|chk|sel|inp|[sc])(?=[A-Z])/, '').replace(/([a-z])([A-Z])/g, '$1 $2');
    rows.push([
      (name || words) + ' · ' + (isCard ? 'Card' : 'Sticker'),
      words + ' ' + tab + ' ' + el.id,
      () => {
        labEl('pressLab').close();
        const mode = labEl('selWorkspace');
        mode.value = 'Studio';
        mode.onchange();
        if (labEl('studioSidebar').classList.contains('is-sidebar-collapsed'))
          labEl('btnToggleSidebar').click();
        labEl(isCard ? 'btnSideCard' : 'btnSideSticker').click();
        document.querySelector('[data-' + side + '="' + tab + '"]').click();
        for (let a = el.parentElement; a; a = a.parentElement) {
          if (a.tagName === 'DETAILS') a.open = true;
          if (a.classList && a.classList.contains('is-collapsed')) {
            a.classList.remove('is-collapsed');
            const tog = a.querySelector('.folio-collapse-btn');
            if (tog) tog.setAttribute('aria-expanded', 'true');
          }
        }
        requestAnimationFrame(() => {
          const target = el.getClientRects().length ? el : pane;
          target.scrollIntoView({ block: 'center' });
          el.focus({ preventScroll: true });
          target.classList.add('control-highlight');
          setTimeout(() => target.classList.remove('control-highlight'), 2000);
        });
      },
    ]);
  }
  function filter() {
    const out = labEl('finderResults');
    out.replaceChildren();
    const terms = input.value.toLowerCase().trim().split(/\s+/);
    for (const [label, extra, go] of rows)
      if (terms.every((x) => (label + ' ' + extra).toLowerCase().includes(x)))
        out.append(makeLabButton(label, go));
    if (!out.children.length) out.textContent = pickEnJa('No matching controls', '該当なし');
  }
  input.oninput = filter;
  input.onkeydown = (e) => {
    if (e.key === 'Enter') labEl('finderResults').firstElementChild?.click();
  };
  filter();
  input.focus();
}
function restoreSidebarTabs() {
  for (const a of ['stab', 'ctab']) {
    const tabs = [...document.querySelectorAll('[data-' + a + ']')];
    tabs.find((b) => b.dataset[a] === readStudioPref(a, ''))?.click();
    for (const b of tabs) b.addEventListener('click', () => writeStudioPref(a, b.dataset[a]));
  }
  if (readStudioPref('side', 'sticker') === 'card') labEl('btnSideCard').click();
  for (const side of ['Sticker', 'Card'])
    labEl('btnSide' + side).addEventListener('click', () => writeStudioPref('side', side.toLowerCase()));
}
