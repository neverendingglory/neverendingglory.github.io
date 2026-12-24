'use strict';
// These themes are original studio interpretations. Stored designs contain style fields only.
const designs39 = [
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
function theme39(i, s) {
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
  ] = designs39[i];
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
const tr39 = (en, ja) => (studioLang === 'ja' ? ja : en);
function read39(key, otherwise) {
  try {
    return JSON.parse(localStorage.getItem('haku39.' + key)) ?? otherwise;
  } catch {
    return otherwise;
  }
}
function write39(key, val) {
  try {
    localStorage.setItem('haku39.' + key, JSON.stringify(val));
    return true;
  } catch {
    toast('Browser storage unavailable. Save your project as JSON.');
    return false;
  }
}
const keys39 = {
  style:
    'borderStyle cornerStyle borderFill layoutMode roughBorder titleFont kanjiFont titleFill titleHalftone crestShape col1 col2 gold accent backdrop holoStyle holoTexture foilTint30 foilLift38 centerFillMode centerFillPattern centerFillCol centerFillOp centerFillFoilMode centerFillInvert centerFillScale starburstMode starburstCol starburstOp colourway',
  card: 'palettePreset baseBg accent gold patInk textCol frameStyle overlay pattern patOp groundStyle groundHalftone washiGrain headFont headEmblem backEmblem',
};
function copy39(s, c) {
  const fields = (obj, k) =>
    Object.fromEntries(
      keys39[k]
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
function remember39(key, obj) {
  const list = read39(key, []);
  const sig = (v) => JSON.stringify([v.style, v.card]);
  const entry = { ...obj, id: Date.now(), name: String(obj.name || 'Style').slice(0, 72) };
  if (write39(key, [entry, ...list.filter((v) => sig(v) !== sig(obj))].slice(0, key === 'recent' ? 12 : 60)))
    return true;
}
function saveLook39() {
  const s = stickers[ui.activeIdx];
  if (
    remember39('saved', { ...copy39(s, card), name: s.titleText + ' · ' + formatPatternLabel(s.borderStyle) })
  )
    toast(tr39('Style saved to Favourites', 'お気に入りに保存しました'));
}
function previewPair39(s, patch) {
  const model = { ...s, ...patch.style },
    prior = card;
  try {
    card = { ...prior, ...patch.card };
    const id = 'pair39' + ++pressSequence + '-';
    return (
      '<div class="duo39">' +
      labPreview(model) +
      renderCardFrontSVG(id + 'f-', { includeBleed: false, showSleeve: true, plate26: model }) +
      renderCardBackSVG(id + 'b-', { includeBleed: false, plate26: model }) +
      '</div>'
    );
  } finally {
    card = prior;
  }
}
function commitLook39(patch, all = false) {
  const targets = all ? stickers : [stickers[ui.activeIdx]];
  for (const st of targets) {
    const style = { ...patch.style };
    if (
      patch.theme &&
      /[ぁ-ヿ一-龯]/.test(st.titleText) &&
      ['Anton', 'Alfa Slab One', 'Montserrat'].includes(style.titleFont)
    )
      style.titleFont = 'Dela Gothic One';
    if (st.lockStock23)
      for (const k of Object.keys(style))
        if (/^(holo|foil|backdrop|centerFill|starburst)/.test(k)) delete style[k];
    Object.assign(st, style);
  }
  Object.assign(card, patch.card);
  restoreVectors39(stickers, card);
  remember39('recent', patch);
  labSave(patch.name);
}
function surprise39() {
  const prev = read39('lastTheme', -1);
  const i = pickRand(designs39.map((v, j) => j).filter((j) => j !== prev));
  write39('lastTheme', i);
  commitLook39(theme39(i, stickers[ui.activeIdx]));
}
function designsPanel39(area, s, source) {
  const saved = source === 'Favourites',
    recent = source === 'Recent';
  const items =
    saved || recent ? read39(saved ? 'saved' : 'recent', []) : designs39.map((_, i) => theme39(i, s));
  area.innerHTML = `<div class="labTools bar39"><button id="star39">★ ${tr39('Save current style', '現在のスタイルを保存')}</button><button id="random39">${tr39('Surprise me', 'おまかせ')}</button><span>${tr39('Includes the shared card. Your artwork and words stay in place.', '共通台紙も変更します。原画と文字は保持します。')}</span></div>`;
  labEl('star39').onclick = () => {
    saveLook39();
    if (saved) designsPanel39(area, s, source);
  };
  labEl('random39').onclick = surprise39;
  if (saved) {
    const quick = document.createElement('div');
    quick.className = 'quick39';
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
        remember39('saved', { name: name + ' · ' + select.selectedOptions[0].text, style, card: {} });
        designsPanel39(area, s, source);
      });
      row.append(select, star);
      quick.append(row);
    }
  }
  if (!items.length) {
    area.insertAdjacentHTML(
      'beforeend',
      '<p>' +
        tr39('No styles here yet. Save a style or try Surprise me.', 'まだ登録されていません。') +
        '</p>'
    );
    return;
  }
  const body = document.createElement('div');
  body.className = 'styles39';
  area.append(body);
  body.innerHTML = `<div class="choices39"></div><div class="proof39"><div class="labTools"><button id="before39">${tr39('Before', '変更前')}</button><button id="after39">${tr39('After', '変更後')}</button><b id="name39"></b></div><div id="art39"></div><div class="labTools"><button class="primary" id="apply39">${tr39('Apply to plate', 'この版に適用')}</button><button id="all39">${tr39('Apply to series', '全シリーズに適用')}</button><button id="pin39"></button></div></div>`;
  const choices = body.firstChild;
  let current = 0;
  function paint(before) {
    const choice = items[current],
      patch = before ? { style: {}, card: {} } : copy39(choice.style, choice.card);
    if (
      choice.theme &&
      /[ぁ-ヿ一-龯]/.test(s.titleText) &&
      ['Anton', 'Alfa Slab One', 'Montserrat'].includes(patch.style.titleFont)
    )
      patch.style.titleFont = 'Dela Gothic One';
    if (patch.style.titleFont) ensureFontLoaded(findFont(patch.style.titleFont, TITLE_FONTS), s.titleText);
    if (s.lockStock23)
      for (const k of Object.keys(patch.style))
        if (/^(holo|foil|backdrop|centerFill|starburst)/.test(k)) delete patch.style[k];
    labEl('art39').innerHTML = previewPair39(s, patch);
    labEl('name39').textContent = choice.name;
    labEl('before39').setAttribute('aria-pressed', String(before));
    labEl('after39').setAttribute('aria-pressed', String(!before));
    labEl('pin39').textContent = saved ? tr39('Remove', '削除') : '☆ ' + tr39('Favourite', 'お気に入り');
    for (const [i, b] of [...choices.children].entries())
      b.setAttribute('aria-pressed', String(current === i));
  }
  items.forEach((choice, i) => {
    const button = makeLabButton(String(i + 1).padStart(2, '0') + '   ' + choice.name, () => {
      current = i;
      paint(false);
    });
    const chip = document.createElement('i');
    chip.style.background = colourSafe39(choice.style.col1);
    button.prepend(chip);
    choices.append(button);
  });
  labEl('before39').onclick = () => paint(true);
  labEl('after39').onclick = () => paint(false);
  labEl('pin39').onclick = () => {
    if (saved) {
      write39(
        'saved',
        items.filter((_, i) => current !== i)
      );
      designsPanel39(area, s, source);
    } else if (remember39('saved', items[current])) labEl('pin39').textContent = '★';
  };
  for (const id of ['apply39', 'all39'])
    labEl(id).onclick = () => {
      const item = items[current];
      commitLook39({ ...copy39(item.style, item.card), name: item.name, theme: item.theme }, id === 'all39');
    };
  paint(false);
}
function colourSafe39(c) {
  return /^#[0-9a-f]{6}$/i.test(c) ? c : '#bf9952';
}
function createPane39(box, open) {
  box.innerHTML = `<div class="intro39"><small>HAKU PRESS　/　シール工房</small><h3>Make a sticker</h3>
 <details id="tour39"><summary>Quick guide</summary><p>Try a sample above or upload your artwork. Name the character, pick a collection and save your sticker. Switch to Studio for detailed editing or Production for printing.</p></details></div>
 <label for="simpleTitle20">01　Artwork & name</label>
 <button id="upload39">Upload artwork</button>
 <label class="field39" for="simpleTitle20">Character name</label>
 <input aria-label="Character name" id="simpleTitle20" maxlength="20" autocomplete="off">
 <label class="field39" for="business39">Store / business name</label>
 <input id="business39" autocomplete="organization">
 <label>02　Choose a look</label>
 <div id="looks392"></div>
 <button id="themes39">Browse all 15 collections</button><div class="row39"><button id="surprise39">Surprise me</button><button id="save39">★ Save style</button></div>
 <div class="row39"><button id="shelf39">Favourites</button><button id="recent39">Recent</button></div>
 <div class="row39"><button id="borders39">Borders</button><button id="foil39">Foil</button></div>
 <label>03　Save your sticker</label>
 <button id="png39">Download sticker PNG</button><div class="row39"><button id="checkLook39">Layout check</button><button id="restore39">History</button></div>`;
  for (const i of [11, 0, 5]) {
    const [ja, en, motif, , , , , ink, paper] = designs39[i];
    const button = makeLabButton('', () => {
      // Preserve any typing still waiting for its own undo entry.
      if (historyDebounceTimer !== null) commitHistoryNow();
      write39('lastTheme', i);
      commitLook39(theme39(i, stickers[ui.activeIdx]));
    });
    button.dataset.look = i;
    const id = 'look392-' + i;
    button.innerHTML = `<svg viewBox="0 0 104 54" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${buildCutlerPatternDef(id, motif, '#' + ink, '#' + ink, 31, 1.4)}</defs><rect width="104" height="54" fill="#${paper}"/><rect width="104" height="54" fill="url(#${id})" opacity=".85"/></svg><span>${tr39(en, ja)}</span>`;
    labEl('looks392').append(button);
  }
  const business = labEl('business39');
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
    for (const st of stickers) if (st.plateText === old) st.plateText = name;
    labEl('sPlateText').value = stickers[ui.activeIdx].plateText;
    labEl('cBrandLeft').value = name;
    labEl('cBrandLeft').dispatchEvent(new Event('input', { bubbles: true }));
  };
  const title = labEl('simpleTitle20');
  title.value = stickers[ui.activeIdx].titleText;
  title.oninput = () => {
    labEl('sTitleText').value = title.value;
    labEl('sTitleText').dispatchEvent(new Event('input', { bubbles: true }));
  };
  labEl('upload39').onclick = () => labEl('inpArtFile').click();
  for (const [id, tab] of Object.entries({
    themes: 'Collections',
    shelf: 'Favourites',
    recent: 'Recent',
    borders: 'Borders',
    foil: 'Foil',
    checkLook: 'Layout check',
    restore: 'History',
  }))
    labEl(id + '39').onclick = () => open(tab);
  labEl('surprise39').onclick = surprise39;
  labEl('save39').onclick = saveLook39;
  const tour = labEl('tour39');
  tour.open = read39('guide', false);
  tour.ontoggle = () => write39('guide', tour.open);
  labEl('png39').onclick = async (e) => {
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
function finder39(area, open) {
  area.innerHTML =
    '<input type="search" id="query39" placeholder="Search tools, settings or styles" aria-label="Search"><div id="results39"></div>';
  const input = labEl('query39'),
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
  designs39.forEach(([jp, en], i) =>
    rows.push([
      jp + ' · ' + en,
      'Collections',
      () => {
        open('Collections');
        area.querySelectorAll('.choices39 button')[i].click();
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
        for (let a = el.parentElement; a; a = a.parentElement) if (a.tagName === 'DETAILS') a.open = true;
        requestAnimationFrame(() => {
          const target = el.getClientRects().length ? el : pane;
          target.scrollIntoView({ block: 'center' });
          el.focus({ preventScroll: true });
          target.classList.add('found39');
          setTimeout(() => target.classList.remove('found39'), 2000);
        });
      },
    ]);
  }
  function filter() {
    const out = labEl('results39');
    out.replaceChildren();
    const terms = input.value.toLowerCase().trim().split(/\s+/);
    for (const [label, extra, go] of rows)
      if (terms.every((x) => (label + ' ' + extra).toLowerCase().includes(x)))
        out.append(makeLabButton(label, go));
    if (!out.children.length) out.textContent = tr39('No matching controls', '該当なし');
  }
  input.oninput = filter;
  input.onkeydown = (e) => {
    if (e.key === 'Enter') labEl('results39').firstElementChild?.click();
  };
  filter();
  input.focus();
}
function rememberPanels39() {
  for (const a of ['stab', 'ctab']) {
    const tabs = [...document.querySelectorAll('[data-' + a + ']')];
    tabs.find((b) => b.dataset[a] === read39(a, ''))?.click();
    for (const b of tabs) b.addEventListener('click', () => write39(a, b.dataset[a]));
  }
  if (read39('side', 'sticker') === 'card') labEl('btnSideCard').click();
  for (const side of ['Sticker', 'Card'])
    labEl('btnSide' + side).addEventListener('click', () => write39('side', side.toLowerCase()));
}
