'use strict';
// artwork language helpers (independent of ui locale so you can edit in english and print in kanji)
// because every proper kaiju sounds 40% cooler in katakana

// Normalize half-width katakana (including voiced/semi-voiced combinations) to crisp full-width (v40.98)
const HALFWIDTH_KANA_MAP98 = {
  'ｶﾞ':'ガ','ｷﾞ':'ギ','ｸﾞ':'グ','ｹﾞ':'ゲ','ｺﾞ':'ゴ','ｻﾞ':'ザ','ｼﾞ':'ジ','ｽﾞ':'ズ','ｾﾞ':'ゼ','ｿﾞ':'ゾ',
  'ﾀﾞ':'ダ','ﾁﾞ':'ヂ','ﾂﾞ':'ヅ','ﾃﾞ':'デ','ﾄﾞ':'ド','ﾊﾞ':'バ','ﾋﾞ':'ビ','ﾌﾞ':'ブ','ﾍﾞ':'ベ','ﾎﾞ':'ボ',
  'ﾊﾟ':'パ','ﾋﾟ':'ピ','ﾌﾟ':'プ','ﾍﾟ':'ペ','ﾎﾟ':'ポ','ｳﾞ':'ヴ','ﾜﾞ':'ヷ','ｦﾞ':'ヺ',
  'ｱ':'ア','ｲ':'イ','ｳ':'ウ','ｴ':'エ','ｵ':'オ','ｶ':'カ','ｷ':'キ','ｸ':'ク','ｹ':'ケ','ｺ':'コ',
  'ｻ':'サ','ｼ':'シ','ｽ':'ス','ｾ':'セ','ｿ':'ソ','ﾀ':'タ','ﾁ':'チ','ﾂ':'ツ','ﾃ':'テ','ﾄ':'ト',
  'ﾅ':'ナ','ﾆ':'ニ','ﾇ':'ヌ','ﾈ':'ネ','ﾉ':'ノ','ﾊ':'ハ','ﾋ':'ヒ','ﾌ':'フ','ﾍ':'ヘ','ﾎ':'ホ',
  'ﾏ':'マ','ﾐ':'ミ','ﾑ':'ム','ﾒ':'メ','ﾓ':'モ','ﾔ':'ヤ','ﾕ':'ユ','ﾖ':'ヨ','ﾗ':'ラ','ﾘ':'リ',
  'ﾙ':'ル','ﾚ':'レ','ﾛ':'ロ','ﾜ':'ワ','ｦ':'ヲ','ﾝ':'ン','ｧ':'ァ','ｨ':'ィ','ｩ':'ゥ','ｪ':'ェ',
  'ｫ':'ォ','ｯ':'ッ','ｬ':'ャ','ｭ':'ュ','ｮ':'ョ','｡':'。','､':'、','ｰ':'ー','｢':'「','｣':'」','･':'・',
  'ﾞ':'゛','ﾟ':'゜',
};
const HALFWIDTH_KANA_RE98 = new RegExp('(' + Object.keys(HALFWIDTH_KANA_MAP98).join('|') + ')', 'g');
function normalizeHalfwidthKana98(str) {
  const s = String(str ?? '');
  if (!/[\uff61-\uff9f]/.test(s)) return s;
  return s.replace(HALFWIDTH_KANA_RE98, (m) => HALFWIDTH_KANA_MAP98[m] || m);
}

const DEMO_YOKAI_NAMES = [
  ['KUBI', '首', 'くび'],
  ['WANYUDO', '輪入道', 'わにゅうどう'],
  ['OUNI', 'オウニ', 'おうに'],
  ['TENGU', '天狗', 'てんぐ'],
  ['ONIBI', '鬼火', 'おにび'],
  ['KAIJIN', '怪人', 'かいじん'],
];
function renderLetteringPanel(area, s) {
  const ja = studioLang === 'ja',
    tr = (en, jp) => (ja ? jp : en);
  const demo = DEMO_YOKAI_NAMES.find((row) => row.slice(0, 2).includes(s.titleText));
  const isJa = /[\u3040-\u30ff\u3400-\u9fff]/.test(s.titleText);
  const currentJa = s.letterMode29 === 'ja' && s.jpName29 === s.titleText;
  const field = (key, label, n) =>
    `<label>${label}<input class="folio-field" id="${key}29" type="text" maxlength="${n}"></label>`;
  const pic = makeLabBlock(
    area,
    tr('Japanese lettering', '和文レタリング'),
    `
 <label>${tr('Print title in', '印刷する表記')}<select id="mode29"><option value="ja">日本語</option><option value="latin">${tr('Latin alphabet', 'ローマ字')}</option></select></label>
 ${field('jp', tr('Japanese name', '日本語名'), 24)}
 ${field('reading', tr('Reading (optional)', 'ふりがな（任意）'), 12)}
 ${field('roman', tr('Latin name', 'ローマ字名'), 32)}
 <label>${tr('Lettering style','文字スタイル')}<select id="pair29">
 <option value="">${tr('Keep current styling','現在の設定')}</option>
 <option value="poster">${tr('Poster · heavy gothic','ポスター・極太ゴシック')}</option>
 <option value="brush">${tr('Brush · gold ink','筆文字・金色')}</option>
 <option value="arc">${tr('Retro · chrome arch','レトロ・クロムのアーチ')}</option></select></label>
 <label>${tr('Japanese typeface', '和文書体')}${makeLabSelect('font29', ['Dela Gothic One', 'Yuji Boku'])}</label>
 ${field('crest', tr('Stamp', '印字'), 4)}
 <label>${tr('Vertical strip', '縦書きの位置')}<select id="side29"><option value="none">${tr('Hidden', '非表示')}</option><option value="left">${tr('Left', '左')}</option><option value="right">${tr('Right', '右')}</option></select></label>
 ${field('strip', tr('Vertical text', '縦書きの文字'), 12)}
 <p>${tr('Applies to this plate only. Check the reading and preview before printing.', 'このシールだけに反映します。印刷前に読み方と仕上がりをご確認ください。')}</p>
 <button id="use29" class="primary">${tr('Apply lettering', '文字を適用')}</button>`
  );
  const el = (k) => labEl(k + '29'),
    value = (k) => normalizeHalfwidthKana98(el(k).value).trim();
  const initial = {
    jp: isJa ? s.titleText : (s.jpName29 ?? demo?.[1] ?? ''),
    roman: isJa ? (s.roman29 ?? demo?.[0] ?? '') : s.titleText,
    reading: s.reading29 ?? demo?.[2] ?? '',
    mode: s.letterMode29 === 'latin' && !isJa ? 'latin' : isJa || demo || s.jpName29 ? 'ja' : 'latin',
    font: currentJa ? s.titleFont : s.jpFont29 || 'Dela Gothic One',
    crest: s.kanjiText,
    side: s.tategakiSide,
    strip: s.tategakiText,
  };
  for (const [key, val] of Object.entries(initial)) el(key).value = val || '';
  if (!value('font')) el('font').selectedIndex = 0;
  const pairs = {
    poster:{font:'Dela Gothic One',kanjiFont:'Yuji Boku',arch:6,titleTrack:3,titleFill:'solid',titleHalftone:false},
    brush:{font:'Yuji Boku',kanjiFont:'Yuji Boku',kanjiThick:1,arch:0,titleTrack:8,titleFill:'gold',titleHalftone:false},
    arc:{font:'Dela Gothic One',kanjiFont:'Yuji Boku',arch:26,titleTrack:4,titleFill:'chrome',titleHalftone:true},
  };
  const build = () => {
    const jp = value('mode') === 'ja',
      latinFont = isJa ? s.romanFont29 || 'Alfa Slab One' : s.titleFont;
    const {font,...treatment}=pairs[value('pair')] || {};
    return {
      ...s,
      ...treatment,
      letterMode29: value('mode'),
      jpName29: value('jp'),
      roman29: value('roman'),
      reading29: value('reading'),
      jpFont29: value('font'),
      romanFont29: latinFont,
      titleFont: jp ? value('font') : latinFont,
      titleText: value(jp ? 'jp' : 'roman'),
      kanjiText: value('crest'),
      tategakiText: value('strip'),
      tategakiSide: value('side'),
    };
  };
  function redraw() {
    const draft = build();
    el('use').disabled = !draft.titleText;
    pic.innerHTML = draft.titleText ? labPreview(draft) : '';
    labEl('message20').textContent = draft.titleText
      ? ''
      : tr('Enter the selected name.', '選択した表記の名前を入力してください。');
  }
  area.querySelector('.lab-tools-col').oninput = (e) => {
    if (e.target === el('pair')) {
      el('font').value=pairs[value('pair')]?.font || initial.font;
      if (value('pair') && value('jp')) el('mode').value='ja';
    }
    if (e.target === el('jp'))
      el('reading').value = DEMO_YOKAI_NAMES.find((r) => r[1] === value('jp'))?.[2] || '';
    redraw();
  };
  el('use').onclick = () => {
    Object.assign(s, build());
    labSave(tr('Lettering saved', '文字を保存しました'));
  };
  redraw();
  document.fonts.ready.then(() => {
    if (pic.isConnected) redraw();
  });
}

// Keep uncommitted edits separate while paging through the series.
function getPlateNameRecord(s) {
  const demo = DEMO_YOKAI_NAMES.find((d) => d[0] === s.titleText || d[1] === s.titleText);
  const jp = /[ぁ-ヿ一-龯]/.test(s.titleText);
  const name = jp ? s.titleText : (s.jpName29 ?? demo?.[1] ?? '');
  return {
    name,
    roman: jp ? (s.roman29 ?? demo?.[0] ?? '') : s.titleText,
    reading: name === s.jpName29 ? s.reading29 || '' : demo?.[2] || '',
    mode: jp ? 'ja' : 'latin',
    font: jp ? s.titleFont : s.jpFont29 || 'Dela Gothic One',
    latinFont: jp ? s.romanFont29 || 'Alfa Slab One' : s.titleFont,
  };
}
function applyPlateNameRecord(s, r) {
  return {
    ...s,
    letterMode29: r.mode,
    jpName29: r.name,
    reading29: r.reading,
    roman29: r.roman,
    jpFont29: r.font,
    romanFont29: r.latinFont,
    titleText: r.mode === 'ja' ? r.name : r.roman,
    titleFont: r.mode === 'ja' ? r.font : r.latinFont,
  };
}
function renderSeriesNamesPanel(area) {
  const ja = studioLang === 'ja',
    t = (en, jp) => (ja ? jp : en);
  const rows = stickers.map(getPlateNameRecord),
    pages = Math.ceil(rows.length / 6);
  let page = Math.floor(ui.activeIdx / 6);
  area.innerHTML = `<div id="names30"><h3>${t('Series names', 'シリーズ名簿')}</h3>
 <p>${t('Edit both names and choose which one prints. Language buttons affect every page. Check suggested readings before applying.', '日本語名とローマ字名を入力し、印刷する表記を選びます。一括切替は全ページが対象です。ふりがなを確認してから適用してください。')}</p>
 <div class="labTools"><button id="allJa30">${t('All Japanese', 'すべて日本語')}</button>
 <button id="allLatin30">${t('All Latin', 'すべてローマ字')}</button>
 <button id="prev30">◀</button><output id="page30"></output><button id="next30">▶</button>
 <button id="proof30">${t('Page proof · PNG', 'このページをPNGで確認')}</button>
 <button class="primary" id="apply30">${t('Apply series', '全ページに適用')}</button></div>
 <p id="seriesNamesStatus" role="status"></p><div id="seriesNamesGrid"></div></div>`;
  const grid = labEl('seriesNamesGrid'),
    status = labEl('seriesNamesStatus'),
    proof = labEl('proof30');
  function validate() {
    const missing = rows.flatMap((r, i) => ((r.mode === 'ja' ? r.name : r.roman) ? [] : [i + 1]));
    status.textContent = missing.length
      ? t('Missing print names on plates ', '印刷名が未入力のシール　') + missing.join(', ')
      : '';
    labEl('apply30').disabled = !!missing.length;
    proof.disabled = !!missing.length || proof.dataset.busy === '1';
  }
  function draw() {
    grid.replaceChildren();
    labEl('page30').textContent = page + 1 + ' / ' + pages;
    labEl('prev30').disabled = !page;
    labEl('next30').disabled = page >= pages - 1;
    for (let i = page * 6; i < Math.min(rows.length, page * 6 + 6); i++) {
      const s = stickers[i],
        r = rows[i],
        box = document.createElement('article');
      const input = (key, label, max) =>
        `<label>${label}<input data-key="${key}" maxlength="${max}" type="text"></label>`;
      box.innerHTML = `<div class="series-name-thumb stage-checker"></div><div><strong>#${String(i + 1).padStart(2, '0')}</strong>
    <select aria-label="${t('Printed name', '印刷する表記')}" data-key="mode"><option value="ja">日本語</option><option value="latin">${t('Latin', 'ローマ字')}</option></select>
    ${input('name', t('Japanese', '日本語名'), 24)}${input('reading', t('Reading', 'ふりがな'), 12)}${input('roman', t('Latin', 'ローマ字名'), 32)}</div>`;
      grid.append(box);
      const thumb = box.firstChild;
      function preview() {
        const draft = applyPlateNameRecord(s, r);
        thumb.innerHTML = draft.titleText ? labPreview(draft) : '';
        box.classList.toggle('name-missing', !draft.titleText);
      }
      for (const el of box.querySelectorAll('[data-key]')) {
        const key = el.dataset.key;
        el.value = r[key];
        el.oninput = () => {
          r[key] = normalizeHalfwidthKana98(el.value).trim();
          if (key === 'name') {
            r.reading = DEMO_YOKAI_NAMES.find((d) => d[1] === r.name)?.[2] || '';
            box.querySelector('[data-key="reading"]').value = r.reading;
          }
          preview();
          validate();
        };
      }
      preview();
    }
    validate();
  }
  labEl('prev30').onclick = () => {
    page--;
    draw();
  };
  labEl('next30').onclick = () => {
    page++;
    draw();
  };
  for (const [id, mode] of [
    ['allJa30', 'ja'],
    ['allLatin30', 'latin'],
  ]) {
    labEl(id).onclick = () => {
      rows.forEach((r) => (r.mode = mode));
      draw();
    };
  }
  labEl('apply30').onclick = () => {
    rows.forEach((r, i) => Object.assign(stickers[i], applyPlateNameRecord(stickers[i], r)));
    labSave(t('Series names saved', '全シールの名前を保存しました'));
  };
  proof.onclick = async () => {
    proof.disabled = true;
    proof.dataset.busy = '1';
    try {
      const start = page * 6;
      const drafts = rows.slice(start, start + 6).map((r, i) => applyPlateNameRecord(stickers[start + i], r));
      const canvas = await renderSeriesNameProof(drafts, page, pages);
      if (grid.isConnected) downloadCanvasPng(canvas, 'Haku_Series_' + (start / 6 + 1));
    } catch (e) {
      status.textContent = e.message;
    } finally {
      proof.dataset.busy = '';
      if (grid.isConnected) proof.disabled = labEl('apply30').disabled;
    }
  };
  draw();
}
async function renderSeriesNameProof(plates, page, pages) {
  const canvas = document.createElement('canvas'),
    g = canvas.getContext('2d');
  canvas.width = 1920;
  canvas.height = plates.length > 3 ? 1790 : 1010;
  const text = (str, x, y, size, col, max = 520, align = 'left') => {
    g.fillStyle = col;
    g.font = size + 'px "Dela Gothic One", sans-serif';
    g.textAlign = align;
    g.fillText(str, x, y, max);
  };
  const label = 'シール一覧';
  await document.fonts.load(
    '40px "Dela Gothic One"',
    label + plates.map((s) => s.titleText + (s.roman29 || '') + (s.jpName29 || '')).join('')
  );
  g.fillStyle = '#f7f0df';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = '#221f21';
  g.fillRect(0, 0, 1920, 142);
  text(card.brandLeft || 'HAKU PRESS', 74, 95, 61, '#f7f0df', 1070);
  text(label, 1265, 91, 45, '#efbb56');
  text(
    String(page + 1).padStart(2, '0') + ' / ' + String(pages).padStart(2, '0'),
    1840,
    89,
    34,
    '#f7f0df',
    260,
    'right'
  );
  for (const [i, s] of plates.entries()) {
    const x = 74 + (i % 3) * 602,
      y = 208 + Math.floor(i / 3) * 780;
    const art = await renderStickerCanvas(s, 560, true);
    g.fillStyle = '#e6ddc9';
    g.fillRect(x, y, 560, 560);
    g.drawImage(art, x, y);
    g.fillStyle = '#992e23';
    g.fillRect(x, y + 591, 88, 58);
    text(s.badgeNum || String(page * 6 + i + 1), x + 44, y + 634, 34, 'white', 78, 'center');
    text(s.titleText, x + 111, y + 637, 44, '#241f1e', 447);
    text(
      [s.letterMode29 === 'ja' ? s.roman29 : s.jpName29, getFactionLabel(s, true), getRarityLabel(s, true)]
        .filter(Boolean)
        .join('  /  '),
      x + 111,
      y + 687,
      27,
      '#785025',
      448
    );
  }
  return canvas;
}
