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
 <button id="prev30" aria-label="Previous"><span class="yabane prev" aria-hidden="true"></span></button><output id="page30"></output><button id="next30" aria-label="Next"><span class="yabane" aria-hidden="true"></span></button>
 <button id="proof30">${t('Page proof · PNG', 'このページをPNGで確認')}</button>
 <button class="primary" id="apply30">${t('Apply names', '全ページに適用')}</button></div>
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

// === v41.75 / v42.38 — Lettering Studio (文字工房) ===
const TYPO_AESTHETIC_CATEGORIES75 = [
  { id: 'showa-horror', en: 'Shōwa Horror', ja: '昭和ホラー' },
  { id: 'retro-kaiju', en: 'Retro Kaiju', ja: 'レトロ怪獣' },
  { id: 'edo-woodblock', en: 'Edo Woodblock', ja: '江戸木版' },
  { id: 'festival', en: 'Festival', ja: '祭・縁日' },
  { id: 'manga', en: 'Manga', ja: '漫画インパクト' },
  { id: 'traditional-mincho', en: 'Traditional Mincho', ja: '伝統明朝' },
  { id: 'brush-calligraphy', en: 'Brush Calligraphy', ja: '毛筆書道' },
  { id: 'vintage-candy', en: 'Vintage Candy', ja: '昭和菓子' },
  { id: 'tokusatsu', en: 'Tokusatsu', ja: '特撮ヒーロー' },
  { id: 'japanese-arcade', en: 'Japanese Arcade', ja: 'アーケード' },
];

const RETRO_JP_FONT_CURATION39 = [
  { family: 'Dela Gothic One', weight: 400, license: 'SIL OFL 1.1', bundled: true, uses: ['Shōwa toy advertising', 'Retro kaiju packaging', 'Festival posters'] },
  { family: 'Yuji Boku', weight: 400, license: 'SIL OFL 1.1', bundled: true, uses: ['Traditional shop signage', 'Horror and monster lettering', 'Edo woodblock'] },
  { family: 'Noto Sans JP', weight: 900, license: 'SIL OFL 1.1', bundled: true, uses: ['Shōwa toy advertising', 'Retro kaiju packaging', 'Festival posters'] },
  { family: 'Noto Serif JP', weight: 900, license: 'SIL OFL 1.1', bundled: true, uses: ['Traditional shop signage', 'Horror and monster lettering', 'Edo woodblock'] },
  { family: 'Nagino', weight: 400, license: 'SIL OFL 1.1', bundled: false, source: 'https://github.com/amazusa/Nagino', uses: ['Vintage candy stickers', 'Traditional shop signage'], note: 'Custom hiragana + Zen Maru Gothic katakana/kanji/Latin; slice offline with build/slice_font.py.' },
  { family: 'DotGothic16', weight: 400, license: 'SIL OFL 1.1', bundled: false, uses: ['Retro kaiju packaging', 'Japanese arcade'] },
  { family: 'Mochiy Pop One', weight: 400, license: 'SIL OFL 1.1', bundled: false, uses: ['Vintage candy stickers', 'Shōwa toy advertising'] },
  { family: 'New Tegomin', weight: 400, license: 'SIL OFL 1.1', bundled: false, uses: ['Horror and monster lettering', 'Traditional shop signage'] },
  { family: 'Potta One', weight: 400, license: 'SIL OFL 1.1', bundled: false, uses: ['Festival posters', 'Shōwa toy advertising'] },
];

const TYPO_STYLE_CATEGORIES38 = [
  { id: 'gothic',  en: 'Gothic',  ja: 'ゴシック' },
  { id: 'mincho',  en: 'Mincho',  ja: '明朝' },
  { id: 'brush',   en: 'Brush',   ja: '筆文字' },
  { id: 'retro',   en: 'Retro',   ja: 'レトロ' },
  { id: 'display', en: 'Display', ja: 'ディスプレイ' },
];

const TYPO_FONT_CATALOG75 = [
  // Japanese typefaces (support Japanese + mixed Japanese/Latin + vertical preview)
  { family: 'Dela Gothic One', weight: 400, script: 'ja', mixed: true, vertical: true, styles: ['gothic', 'retro', 'display'], categories: ['retro-kaiju', 'manga', 'festival', 'japanese-arcade'], noteEn: 'Ultra-heavy Shōwa display gothic', noteJa: '極太昭和ゴシック' },
  { family: 'Yuji Boku', weight: 400, script: 'ja', mixed: true, vertical: true, styles: ['brush', 'display'], categories: ['brush-calligraphy', 'edo-woodblock', 'showa-horror'], noteEn: 'Expressive sumi brush kanji', noteJa: '力強い墨筆書体' },
  { family: 'Yuji Syuku', weight: 400, script: 'ja', mixed: true, vertical: true, styles: ['brush'], categories: ['brush-calligraphy', 'edo-woodblock'], noteEn: 'Classic woodblock calligrapher hand', noteJa: '江戸木版風筆文字' },
  { family: 'Yuji Mai', weight: 400, script: 'ja', mixed: true, vertical: true, styles: ['brush'], categories: ['brush-calligraphy', 'festival'], noteEn: 'Flowing ceremonial shrine brush', noteJa: '伸びやかな祭礼筆' },
  { family: 'Reggae One', weight: 400, script: 'ja', mixed: true, vertical: true, styles: ['retro', 'display'], categories: ['showa-horror', 'manga', 'festival'], noteEn: 'Jagged yōkai & anime title cut', noteJa: '妖怪・昭和アニメ調' },
  { family: 'Rampart One', weight: 400, script: 'ja', mixed: true, vertical: true, styles: ['retro', 'display'], categories: ['manga', 'vintage-candy', 'japanese-arcade'], noteEn: '3D shadow outline manga lettering', noteJa: '立体影付き漫画書体' },
  { family: 'RocknRoll One', weight: 400, script: 'ja', mixed: true, vertical: true, styles: ['gothic', 'retro'], categories: ['vintage-candy', 'tokusatsu', 'festival'], noteEn: 'Pop retro toy-box gothic', noteJa: 'ポップ昭和玩具書体' },
  { family: 'Shippori Mincho', weight: 800, script: 'ja', mixed: true, vertical: true, styles: ['mincho'], categories: ['traditional-mincho', 'edo-woodblock', 'showa-horror'], noteEn: 'High-contrast literary Mincho', noteJa: '格調高い伝統明朝' },
  { family: 'Kaisei Decol', weight: 700, script: 'ja', mixed: true, vertical: true, styles: ['mincho', 'retro'], categories: ['traditional-mincho', 'vintage-candy'], noteEn: 'Ornamental retro storybook Mincho', noteJa: '装飾レトロ明朝' },
  { family: 'Kaisei Tokumin', weight: 800, script: 'ja', mixed: true, vertical: true, styles: ['mincho'], categories: ['traditional-mincho', 'edo-woodblock'], noteEn: 'Heavy carved woodblock Mincho', noteJa: '特太木版明朝' },
  { family: 'Kaisei Opti', weight: 700, script: 'ja', mixed: true, vertical: true, styles: ['mincho'], categories: ['traditional-mincho', 'festival'], noteEn: 'Modern printshop display Mincho', noteJa: '印刷工房向け明朝' },
  { family: 'Noto Sans JP', weight: 900, script: 'ja', mixed: true, vertical: true, license: 'SIL OFL 1.1', styles: ['gothic', 'retro', 'display'], categories: ['retro-kaiju', 'tokusatsu', 'festival', 'japanese-arcade'], noteEn: 'Ultra-black Shōwa toy ad & kaiju poster gothic', noteJa: '昭和玩具広告・怪獣パッケージ向け極太ゴシック' },
  { family: 'Noto Serif JP', weight: 900, script: 'ja', mixed: true, vertical: true, license: 'SIL OFL 1.1', styles: ['mincho', 'display'], categories: ['traditional-mincho', 'edo-woodblock', 'showa-horror'], noteEn: 'Ultra-black carved Mincho for shop signage & horror', noteJa: '伝統看板・ホラー題字向け極太明朝' },
  // Latin typefaces
  { family: 'Alfa Slab One', weight: 400, script: 'latin', mixed: false, vertical: false, styles: ['retro', 'display'], categories: ['retro-kaiju', 'vintage-candy', 'festival'], noteEn: 'Heavy slab-serif Bikkuriman punch', noteJa: '重厚スラブセリフ' },
  { family: 'Anton', weight: 400, script: 'latin', mixed: false, vertical: false, styles: ['gothic', 'display'], categories: ['tokusatsu', 'retro-kaiju', 'manga'], noteEn: 'Tall condensed poster impact', noteJa: '縦長ポスター極太' },
  { family: 'Bungee', weight: 400, script: 'latin', mixed: false, vertical: false, styles: ['retro', 'display'], categories: ['japanese-arcade', 'tokusatsu', 'festival'], noteEn: 'Signboard & arcade marquee block', noteJa: 'アーケード看板風' },
  { family: 'Black Ops One', weight: 400, script: 'latin', mixed: false, vertical: false, styles: ['display'], categories: ['tokusatsu', 'retro-kaiju', 'japanese-arcade'], noteEn: 'Mecha stencil tokusatsu badge', noteJa: '特撮・メカステンシル' },
  { family: 'Bangers', weight: 400, script: 'latin', mixed: false, vertical: false, styles: ['retro', 'display'], categories: ['manga', 'vintage-candy', 'showa-horror'], noteEn: 'Comic SFX & pulp horror shout', noteJa: 'コミック擬音書体' },
  { family: 'Rubik Mono One', weight: 400, script: 'latin', mixed: false, vertical: false, styles: ['gothic', 'retro'], categories: ['japanese-arcade', 'vintage-candy'], noteEn: 'Wide retro video-game display', noteJa: 'ワイドゲームロゴ風' },
  { family: 'Ultra', weight: 400, script: 'latin', mixed: false, vertical: false, styles: ['mincho', 'retro'], categories: ['vintage-candy', 'retro-kaiju'], noteEn: 'Chunky vintage sweet-wrapper serif', noteJa: '昭和レトロ菓子風' },
  { family: 'Shrikhand', weight: 400, script: 'latin', mixed: false, vertical: false, styles: ['brush', 'retro', 'display'], categories: ['vintage-candy', 'festival'], noteEn: 'Bold italic festival script', noteJa: '大胆イタリック装飾' },
  { family: 'Righteous', weight: 400, script: 'latin', mixed: false, vertical: false, styles: ['retro', 'display'], categories: ['tokusatsu', 'japanese-arcade'], noteEn: '70s sci-fi geometric display', noteJa: '70年代特撮ジオメトリック' },
  { family: 'Archivo Black', weight: 400, script: 'latin', mixed: false, vertical: false, styles: ['gothic'], categories: ['tokusatsu', 'retro-kaiju'], noteEn: 'Clean bold industrial gothic', noteJa: '端正な極太サンセリフ' },
  { family: 'Oswald', weight: 700, script: 'latin', mixed: false, vertical: false, styles: ['gothic'], categories: ['showa-horror', 'tokusatsu'], noteEn: 'Tight dramatic poster gothic', noteJa: '引き締まったポスター書体' },
  { family: 'Montserrat', weight: 900, script: 'latin', mixed: false, vertical: false, styles: ['gothic', 'display'], categories: ['japanese-arcade', 'festival'], noteEn: 'Crisp modern geometric black', noteJa: 'モダン極太ジオメトリック' },
];

const TITLE_TREATMENT_PRESETS75 = [
  {id:'gold-relief', en:'Gold relief', ja:'金の浮き彫り', cat:'edo-woodblock', patch:{titleFill:'gold',extrude:20,outline:12}},
  {id:'manga-dots', en:'Manga dots', ja:'漫画の網点', cat:'manga', patch:{titleFill:'gradient',titleHalftone:true,extrude:8}},
  {id:'vintage-print', en:'Vintage print', ja:'レトロ印刷', cat:'showa-horror', patch:{plateShift:4,titleJitter:true,inkBleed:true}},
  {
    id: 'showa-prism',
    en: 'Shōwa Prism Extrude',
    ja: '昭和プリズム立体',
    cat: 'retro-kaiju',
    patch: { titleFill: 'gradient', arch: 18, outline: 16, outerStroke: 8, extrude: 20, shadowOffset: 4, plateShift: 0, titleHalftone: false, titleJitter: false, titleEffect46: 'none', titleMetalRings46: 1 },
  },
  {
    id: 'tokusatsu-chrome',
    en: 'Tokusatsu Chrome Arch',
    ja: '特撮クロムアーチ',
    cat: 'tokusatsu',
    patch: { titleFill: 'chrome', arch: 28, outline: 18, outerStroke: 9, extrude: 24, shadowOffset: 5, plateShift: 0, titleHalftone: true, titleJitter: false, titleEffect46: 'metal-rings', titleMetalRings46: 2 },
  },
  {
    id: 'edo-brush-gold',
    en: 'Edo Woodblock Gold',
    ja: '江戸木版・金箔',
    cat: 'edo-woodblock',
    patch: { titleFill: 'gold', arch: 0, outline: 12, outerStroke: 6, extrude: 8, shadowOffset: 3, plateShift: 0, titleHalftone: false, titleJitter: true, titleEffect46: 'none', titleMetalRings46: 0 },
  },
  {
    id: 'manga-impact',
    en: 'Manga Impact Burst',
    ja: '漫画インパクト',
    cat: 'manga',
    patch: { titleFill: 'solid', arch: 10, outline: 14, outerStroke: 12, extrude: 16, shadowOffset: 7, plateShift: 0, titleHalftone: true, titleJitter: true, titleEffect46: 'manga-impact', titleMetalRings46: 0 },
  },
  {
    id: 'horror-shift',
    en: 'Shōwa Horror Shift',
    ja: '昭和ホラー版ズレ',
    cat: 'showa-horror',
    patch: { titleFill: 'solid', arch: 6, outline: 10, outerStroke: 14, extrude: 12, shadowOffset: 9, plateShift: 4, titleHalftone: true, titleJitter: true, titleEffect46: 'none', titleMetalRings46: 0 },
  },
  {
    id: 'candy-inflated',
    en: 'Vintage Candy Gloss',
    ja: '昭和おまけ光沢',
    cat: 'vintage-candy',
    patch: { titleFill: 'sunset', arch: 22, outline: 18, outerStroke: 7, extrude: 16, shadowOffset: 3, plateShift: 0, titleHalftone: false, titleJitter: false, titleEffect46: 'inflated', titleMetalRings46: 1 },
  },
  {
    id: 'arcade-rainbow',
    en: 'Arcade Prism Rings',
    ja: 'アーケード多重縁',
    cat: 'japanese-arcade',
    patch: { titleFill: 'rainbow', arch: 14, outline: 16, outerStroke: 8, extrude: 22, shadowOffset: 6, plateShift: 0, titleHalftone: false, titleJitter: false, titleEffect46: 'metal-rings', titleMetalRings46: 3 },
  },
  {
    id: 'shop-plaque',
    en: 'Festival Shop Plaque',
    ja: '縁日看板プレート',
    cat: 'festival',
    patch: { titleFill: 'solid', arch: 0, outline: 12, outerStroke: 6, extrude: 6, shadowOffset: 4, plateShift: 0, titleHalftone: false, titleJitter: false, titleEffect46: 'shop-sign', titleMetalRings46: 0 },
  },
];

function getFavFonts75() {
  const from73 = typeof getPresetFavs73 === 'function' ? [...getPresetFavs73('sTitleFont')] : [];
  const raw = typeof readStudioPref === 'function' ? readStudioPref('favFonts75', []) : [];
  return new Set([...(Array.isArray(raw) ? raw : []), ...from73].map(String));
}

function toggleFavFont75(family) {
  const fam = String(family || '').trim();
  if (!fam) return false;
  const set = getFavFonts75();
  let added = false;
  if (set.has(fam)) set.delete(fam);
  else {
    set.add(fam);
    added = true;
  }
  if (typeof writeStudioPref === 'function') writeStudioPref('favFonts75', [...set]);
  if (typeof togglePresetFav73 === 'function') {
    const cur73 = getPresetFavs73('sTitleFont');
    if (cur73.has(fam) !== added) togglePresetFav73('sTitleFont', fam);
  }
  return added;
}

function getRecentFonts38() {
  const from73 = typeof getPresetRecents73 === 'function' ? getPresetRecents73('sTitleFont') : [];
  const raw = typeof readStudioPref === 'function' ? readStudioPref('recentFonts38', []) : [];
  const merged = [...(Array.isArray(raw) ? raw : []), ...from73].map(String).filter(Boolean);
  return Array.from(new Set(merged)).slice(0, 12);
}

function recordRecentFont38(family) {
  const fam = String(family || '').trim();
  if (!fam) return;
  const next = [fam, ...getRecentFonts38().filter((f) => f !== fam)].slice(0, 12);
  if (typeof writeStudioPref === 'function') writeStudioPref('recentFonts38', next);
  if (typeof recordPresetRecent73 === 'function') recordPresetRecent73('sTitleFont', fam);
}

function getAllLetteringFonts38() {
  const known = new Set(TYPO_FONT_CATALOG75.map((f) => f.family));
  const custom = (typeof LOCAL_FONTS !== 'undefined' && Array.isArray(LOCAL_FONTS) ? LOCAL_FONTS : [])
    .filter((f) => f && f.family && !known.has(f.family))
    .map((f) => ({
      family: f.family,
      weight: f.weight || 400,
      script: 'mixed',
      mixed: true,
      vertical: true,
      isCustom: true,
      styles: ['display'],
      categories: ['retro-kaiju'],
      noteEn: 'Loaded custom local font',
      noteJa: '読み込んだカスタム書体',
    }));
  return [...custom, ...TYPO_FONT_CATALOG75];
}

function checkFontGlyphCoverage38(fontEntry, sampleText) {
  const text = String(sampleText || '').trim();
  const chars = Array.from(new Set(Array.from(text).filter((ch) => !/\s/.test(ch))));
  if (!chars.length || !fontEntry) return { ok: true, status: 'ok', missing: [], reason: '' };

  const fam = fontEntry.family;
  const hasCjk = chars.some((ch) => /[\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch));
  const hasLocal = typeof localFontFaces !== 'undefined' && Object.hasOwn(localFontFaces, fam);

  // 1. Latin-only typefaces cannot render Japanese/CJK characters without fallback substitution
  if (fontEntry.script === 'latin' && hasCjk) {
    const missing = chars.filter((ch) => /[\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch));
    return {
      ok: false,
      status: 'missing',
      missing,
      reason: pickEnJa(
        `Latin-only typeface — missing ${missing.length} Japanese glyph(s): ${missing.slice(0, 6).join(' ')}`,
        `欧文専用書体：和文グリフ ${missing.length} 文字が未収録（${missing.slice(0, 6).join(' ')}）`
      ),
    };
  }

  // 2. Bundled offline fonts: verify codepoints against declared unicode-range slices
  if (hasLocal) {
    const rows = localFontFaces[fam] || [];
    const hasRanges = rows.some((r) => Boolean(r[2]));
    if (hasRanges) {
      const missing = [];
      for (const ch of chars) {
        const cp = ch.codePointAt(0);
        const covered = rows.some(([, , range]) => {
          if (!range) return true;
          return range.split(',').some((span) => {
            const [sHex, eHex] = span.trim().slice(2).split('-');
            const sNum = parseInt(sHex, 16);
            const eNum = eHex ? parseInt(eHex, 16) : sNum;
            return cp >= sNum && cp <= eNum;
          });
        });
        if (!covered) missing.push(ch);
      }
      if (missing.length) {
        return {
          ok: false,
          status: 'missing',
          missing,
          reason: pickEnJa(
            `Missing ${missing.length} glyph(s) in ${fam}: ${missing.slice(0, 6).join(' ')}`,
            `${fam} に未収録の文字があります（${missing.slice(0, 6).join(' ')}）`
          ),
        };
      }
    }
    return { ok: true, status: 'ok', missing: [], reason: '' };
  }

  // 3. User-uploaded custom font
  if (fontEntry.isCustom) {
    return { ok: true, status: 'ok', missing: [], reason: '' };
  }

  // 4. Online-only catalogue font when offline (not loaded in document.fonts)
  const isLoadedInDoc =
    typeof document !== 'undefined' &&
    document.fonts &&
    Array.from(document.fonts).some((ff) => ff.family.replace(/^['"]|['"]$/g, '') === fam && ff.status === 'loaded');
  if (!isLoadedInDoc && typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      ok: false,
      status: 'offline',
      missing: [],
      reason: pickEnJa(
        `${fam} is an online font — offline exports will fall back unless bundled or uploaded.`,
        `${fam} はオンライン書体です。オフライン環境では代替書体になります。`
      ),
    };
  }

  return { ok: true, status: 'ok', missing: [], reason: '' };
}

function analyzeTitleCollision75(draft) {
  if (!draft || typeof renderStickerSVG !== 'function') {
    return { status: 'clear', label: pickEnJa('Clear', '重なりなし'), detail: '' };
  }
  const svg = renderStickerSVG(draft, 'tc75-', { includeArt: false, includeBackdrop: false, includeGuides: false });
  const conflict = svg.includes('data-conflict31="1"');
  const adjusted = svg.includes('data-adjust31="1"');
  const fitPx = Number(svg.match(/data-fit31="(\d+)"/)?.[1] || draft.titleSize || 136);
  const plan = typeof computeProtectTitlePlan === 'function' ? computeProtectTitlePlan(draft) : { ok: true, needsFix: false, conflict: '' };
  const hasArt = typeof hasStickerArt === 'function' ? hasStickerArt(draft) : false;

  if (conflict || !plan.ok) {
    return {
      status: 'collision',
      label: pickEnJa('Collision risk', '重なり警告'),
      detail: plan.conflict || pickEnJa('Title crowds corner seals or border — adjust size or spacing.', '文字が角印または枠に干渉しています。「自動調整」をお試しください。'),
      fitPx,
      plan,
    };
  }
  if ((hasArt && plan.needsFix) || adjusted) {
    return {
      status: 'tight',
      label: hasArt && plan.needsFix ? pickEnJa('Overlaps artwork', '原画と接触') : pickEnJa('Auto-fitted', '自動収縮中'),
      detail: hasArt && plan.needsFix
        ? pickEnJa('Title touches the top of the head artwork — fit the name and artwork together.', 'タイトルが原画上部に触れています。「自動調整」で余白を確保できます。')
        : pickEnJa(`Auto-scaled title to ${fitPx}u for clean margin clearance.`, `余白確保のため ${fitPx}u に自動調整されています。`),
      fitPx,
      plan,
    };
  }
  return {
    status: 'clear',
    label: pickEnJa('Clear fit', '重なりなし'),
    detail: pickEnJa(`Clean clearance (${fitPx}u) from frame, seals & artwork.`, `枠・印・原画と十分な余白があります（${fitPx}u）。`),
    fitPx,
    plan,
  };
}

function autoFitStickerTitle75(draft) {
  if (!draft) return draft;
  draft.autoTitle31 = true;
  const len = Array.from(String(draft.titleText || '').trim()).length;
  if (len >= 12) {
    draft.titleSize = Math.min(Number(draft.titleSize) || 136, 108);
    draft.titleTrack = Math.min(Number(draft.titleTrack) || 6, 3);
  } else if (len >= 8) {
    draft.titleSize = Math.min(Number(draft.titleSize) || 136, 124);
    draft.titleTrack = Math.min(Number(draft.titleTrack) || 6, 5);
  }
  if (typeof applyProtectTitleFix === 'function') {
    applyProtectTitleFix(draft);
  }
  return draft;
}

function buildMiniTreatmentSvg75(sampleText, fontFamily, draft, patch) {
  const txt = escXml((sampleText || 'KUBI').slice(0, 12));
  const f = escXml(fontFamily || 'Dela Gothic One');
  const inks = sealTitleInks(draft);
  const col1 = escXml(inks.col1 || '#EB6101');
  const col2 = escXml(inks.col2 || '#CB1B45');
  const gold = escXml(inks.gold || '#E6B422');
  const accent = escXml(draft.accent || '#1C1C1C');
  const outW = Math.max(2, Math.round((Number(patch.outline ?? draft.outline ?? 14) / 16) * 5));
  const outerW = Math.max(1, Math.round((Number(patch.outerStroke ?? draft.outerStroke ?? 7) / 10) * 3));
  const extY = Math.max(0, Math.round((Number(patch.extrude ?? draft.extrude ?? 16) / 24) * 5));
  const shY = Math.max(0, Math.round((Number(patch.shadowOffset ?? draft.shadowOffset ?? 4) / 12) * 5));
  const shift = Number(patch.plateShift ?? draft.plateShift ?? 0);
  const fillMode = patch.titleFill || draft.titleFill || 'gradient';
  const gid = 'tm75_' + (++_gallerySeq);
  const fillVal =
    fillMode === 'gold'
      ? gold
      : fillMode === 'chrome'
        ? `url(#${gid}_chr)`
        : fillMode === 'rainbow'
          ? `url(#${gid}_rbw)`
          : fillMode === 'solid'
            ? col1
            : `url(#${gid}_grd)`;

  return `<svg viewBox="0 0 220 72" aria-hidden="true">
    <defs>
      <linearGradient id="${gid}_grd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${col1}"/><stop offset="100%" stop-color="${col2}"/></linearGradient>
      <linearGradient id="${gid}_chr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#a7b7c8"/><stop offset="52%" stop-color="#1e293b"/><stop offset="100%" stop-color="#f8e3a1"/></linearGradient>
      <linearGradient id="${gid}_rbw" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ff3b5c"/><stop offset="33%" stop-color="#ffd23f"/><stop offset="66%" stop-color="#38d9a9"/><stop offset="100%" stop-color="#4dabf7"/></linearGradient>
    </defs>
    <rect width="220" height="72" rx="4" fill="#1b1917"/>
    ${shY > 0 ? `<text x="110" y="${44 + extY + shY}" text-anchor="middle" font-family="'${f}', sans-serif" font-size="28" font-weight="900" fill="rgba(0,0,0,0.65)">${txt}</text>` : ''}
    ${shift > 0 ? `<text x="${110 - shift}" y="${43}" text-anchor="middle" font-family="'${f}', sans-serif" font-size="28" font-weight="900" fill="#00a6d6" opacity="0.72">${txt}</text>` : ''}
    ${extY > 0 ? `<text x="110" y="${43 + extY}" text-anchor="middle" font-family="'${f}', sans-serif" font-size="28" font-weight="900" fill="${accent}" stroke="${accent}" stroke-width="${outW + outerW}" paint-order="stroke">${txt}</text>` : ''}
    <text x="110" y="42" text-anchor="middle" font-family="'${f}', sans-serif" font-size="28" font-weight="900" fill="${fillVal}" stroke="${gold}" stroke-width="${outW}" paint-order="stroke" stroke-linejoin="round">${txt}</text>
  </svg>`;
}

function renderTypographyStudio75(area, s) {
  const t = pickEnJa;
  const draft = structuredClone(s);
  const el = key => labEl(key + '29');
  const field = (key,label,n) =>
    `<label>${label}<input class="folio-field" id="${key}29" type="text" maxlength="${n}"></label>`;
  const tabs = (group,labels) => `<div class="letterTabs" role="group" aria-label="${group}">
    ${labels.map(([id,en,jp],i)=>`<button type="button" aria-controls="${id}" aria-pressed="${!i}">${t(en,jp)}${studioLang==='en' ? ` <small lang="ja">${jp}</small>` : ''}</button>`).join('')}
  </div>`;
  const pairs = {
    poster:{font:'Dela Gothic One',kanjiFont:'Yuji Boku',arch:6,titleTrack:3,titleFill:'solid',titleHalftone:false,titleEffect46:'none',titleMetalRings46:0},
    brush:{font:'Yuji Boku',kanjiFont:'Yuji Boku',kanjiThick:1,arch:0,titleTrack:8,titleFill:'gold',titleHalftone:false,titleEffect46:'none',titleMetalRings46:0},
    arc:{font:'Dela Gothic One',kanjiFont:'Yuji Boku',arch:26,titleTrack:4,titleFill:'chrome',titleHalftone:true,titleEffect46:'none',titleMetalRings46:1},
    inflated:{font:'Dela Gothic One',kanjiFont:'Yuji Boku',arch:18,titleTrack:4,titleFill:'sunset',titleHalftone:false,titleEffect46:'inflated',titleMetalRings46:1},
    'metal-rings':{font:'Dela Gothic One',kanjiFont:'Yuji Boku',arch:14,titleTrack:5,titleFill:'chrome',titleHalftone:false,titleEffect46:'metal-rings',titleMetalRings46:3},
    'manga-impact':{font:'Dela Gothic One',kanjiFont:'Yuji Boku',arch:8,titleTrack:2,titleFill:'solid',titleHalftone:true,titleEffect46:'manga-impact',titleMetalRings46:0},
    'shop-sign':{font:'Yuji Boku',kanjiFont:'Yuji Boku',arch:0,titleTrack:6,titleFill:'solid',titleHalftone:false,titleEffect46:'shop-sign',titleMetalRings46:0},
  };

  if (typeof draft.autoTitle31 === 'undefined') draft.autoTitle31 = true;

  const extraFields = [
    ['titleFill', t('Title fill','タイトルの塗り'), 'select', [['solid',t('Solid','単色')],['gradient',t('Two-colour gradient','グラデーション')],['chrome',t('Chrome horizon','クローム')],['gold',t('Metallic gold','金色')],['sunset',t('Neon sunset','夕焼け')],['rainbow',t('Prism rainbow','虹色')]]],
    ['col1', t('Primary ink','主色'), 'color'], ['col2', t('Secondary ink','副色'), 'color'], ['shadow', t('Extrusion shadow','立体の影'), 'color'],
    ['titleY', t('Vertical position','縦位置'), 'range', [130,260,1,188]],
    ['plateShift', t('Vintage plate shift','版ずれ'), 'range', [0,8,.5,0]],
    ['titleJitter', t('Hand-set jitter','文字の揺れ'), 'checkbox'], ['inkBleed', t('Ink-trap soften','インクのにじみ'), 'checkbox'],
    ['badgePrefix', t('Number prefix','番号の接頭辞'), 'text', 6],
    ['badgeFont', t('Number typeface','番号の書体'), 'select', [...new Set([...LOCAL_FONTS,...BADGE_FONTS].map(f=>f.family))].map(f=>[f,f])],
    ['showPlate', t('Bottom nameplate','下部の銘板'), 'checkbox'], ['plateText', t('Nameplate text','銘板の文字'), 'text', 28],
  ];
  const extraFieldHtml = ([key,label,type,options]) => {
    const id = 'typoExtra_' + key;
    const attrs = `id="${id}" data-typo-extra="${key}"`;
    if (type === 'checkbox') return `<label class="typo75-check"><input ${attrs} type="checkbox">${escXml(label)}</label>`;
    if (type === 'select') return `<label>${escXml(label)}<select ${attrs}>${options.map(([v,l])=>`<option value="${escXml(v)}">${escXml(l)}</option>`).join('')}</select></label>`;
    if (type === 'range') return `<label><span>${escXml(label)} <output id="${id}Value"></output></span><input ${attrs} type="range" min="${options[0]}" max="${options[1]}" step="${options[2]}"></label>`;
    return `<label>${escXml(label)}<input ${attrs} type="${type}" ${type === 'text' ? `maxlength="${options}"` : ''}></label>`;
  };
  let scriptFilter = 'all';
  let styleFilter = 'all';
  let catFilter = 'all';
  let orientation = 'horizontal';
  let specFontSize = 26;
  let compareMode = 'fonts'; // 'fonts' | 'treatments'
  const compareFonts = [draft.titleFont || 'Anton'];
  const companion = draft.titleFont === 'Dela Gothic One' ? 'Yuji Boku' : 'Dela Gothic One';
  if (!compareFonts.includes(companion)) compareFonts.push(companion);
  const compareTreatments = ['showa-prism', 'tokusatsu-chrome'];

  area.innerHTML = `
    <div class="typo75-wrap">
      <div class="typo75-head">
        <h3 class="pressHeading64" data-seal="字">${escXml(t('Lettering Studio · 文字工房', '文字工房（書体スタジオ）'))}</h3>
        <div class="typo75-head-actions">
          <button type="button" id="letterCompare" aria-pressed="false" aria-controls="typoCompareDock38">${t('Compare','比較')}</button>
          <button type="button" id="btnTypoReset75">${escXml(t('Revert changes', '変更を元に戻す'))}</button>
          <button type="button" id="btnTypoApply75" class="primary">${escXml(t('Apply lettering', '文字を適用'))}</button>
        </div>
      </div>

      <div class="typo75-layout">
        <aside class="typo75-preview-col">
        ${tabs(t('Lettering controls','文字設定'),[['letterNames','Lettering','文字'],['letterLayout','Layout','配置'],['letterDetails','Details','詳細']])}
        <div id="letterNames" class="typo75-text-inputs">
            <label>${escXml(t('Monster name', '怪獣名'))}
              <input id="inpTypoTitle75" type="text" maxlength="32" value="${escXml(draft.titleText || '')}">
            </label>
 ${field('jp', t('Japanese name', '日本語名'), 24)}
 <label>${t('Printed name', '印刷する表記')}<select id="mode29"><option value="ja">日本語</option><option value="latin">${t('Latin alphabet', 'ローマ字')}</option></select></label>
 ${field('reading', t('Furigana', 'ふりがな（任意）'), 12)}
 <label><input id="furiArch29" type="checkbox"> ${t('Curve furigana along title arch', 'ふりがなをアーチに沿わせる')}</label>
            <label>${escXml(t('Subtitle (optional)', 'サブタイトル（任意）'))}
              <input id="inpTypoSub75" type="text" maxlength="26" value="${escXml(draft.subTitleText || '')}">
            </label>
        </div>
        <div id="letterLayout" hidden>
          <div class="typo75-fx-grid">
              <label><span>${escXml(t('Size', 'サイズ'))} <output id="vTypoSize75">${draft.titleSize || 136}</output></span><input id="rngTypoSize75" type="range" min="60" max="190" value="${draft.titleSize || 136}"></label>
              <label><span>${escXml(t('Arch', 'アーチ'))} <output id="vTypoArch75">${draft.arch ?? 18}</output></span><input id="rngTypoArch75" type="range" min="-30" max="55" value="${draft.arch ?? 18}"></label>
              <label><span>${escXml(t('Spacing', '字間'))} <output id="vTypoTrack38">${draft.titleTrack ?? 6}</output></span><input id="rngTypoTrack38" type="range" min="-8" max="36" value="${draft.titleTrack ?? 6}"></label>
            ${extraFieldHtml(extraFields[4])}
          </div>
            <label class="typo75-check">
              <input id="chkTypoAutoFit75" type="checkbox" ${draft.autoTitle31 !== false ? 'checked' : ''}>
              ${escXml(t('Auto-fit name', '自動テキスト調整・重なり防止'))}
            </label>
 <details class="editorOptions" id="letterPosition29"><summary>${t('Position individual letters','文字ごとの位置調整')}</summary>
 <div id="charPosBox29" class="char-pos-box">
  <div id="charPills29" class="char-pills-row"></div>
  <div class="lab-row"><label>X</label><input id="charDx29" type="range" min="-24" max="24" step="1" value="0"><output id="charDxVal29">0</output></div>
  <div class="lab-row"><label>Y</label><input id="charDy29" type="range" min="-24" max="24" step="1" value="0"><output id="charDyVal29">0</output></div>
  <div class="lab-row"><label>${t('Rot', '回転')}</label><input id="charRot29" type="range" min="-35" max="35" step="1" value="0"><output id="charRotVal29">0°</output></div>
  <button type="button" id="charReset29">${t('Reset character offsets', '文字位置をリセット')}</button>
 </div></details>
        </div>
        <div id="letterDetails" class="typo75-text-inputs" hidden>
 ${field('crest', t('Stamp', '印字'), 4)}
 <label>${t('Vertical banner', '縦書きバナー位置')}<select id="side29"><option value="none">${t('Hidden', '非表示')}</option><option value="left">${t('Left', '左')}</option><option value="right">${t('Right', '右')}</option></select></label>
 <label>${t('Banner style', '縦書きスタイル')}<select id="tatStyle29">
 <option value="daisen">${t('Daisen cartouche', '題箋（標準）')}</option>
 <option value="nobori">${t('Festival nobori banner', '幟（のぼり）')}</option>
 <option value="kanban">${t('Wood shop kanban', '木製看板')}</option>
 <option value="manga-callout">${t('Manga vertical callout', '漫画縦吹き出し')}</option></select></label>
 ${field('strip', t('Vertical text', '縦書きの文字'), 12)}
          <details class="typo75-extra">
            <summary>${escXml(t('Number badge & nameplate','番号と銘板'))}</summary>
            <div class="typo75-text-inputs">${extraFields.slice(8).map(extraFieldHtml).join('')}</div>
          </details>
        </div>
      </aside>
      <div class="letterProof">
        <div id="letterSingle">
          <div id="typoLiveSeal75" class="typo75-live-seal"></div>
          <div id="typoCollisionBadge75" class="typo75-collision-box" role="status" aria-live="polite"></div>
          <div id="typoGlyphWarn38" class="typo38-glyph-banner" hidden role="status" aria-live="polite"></div>
        </div>
          <div class="typo75-card" id="typoCompareDock38" hidden>
            <div class="typo75-card-head">
              <strong class="typo75-subhead">${escXml(t('Compare', '並べて比較（書体・装飾）'))}</strong>
              <div class="typo75-script-tabs" id="typoCompareTabs38" role="group">
                <button type="button" data-cmpmode="fonts" aria-pressed="true">${escXml(t('Fonts', '書体を比較'))}</button>
                <button type="button" data-cmpmode="treatments" aria-pressed="false">${escXml(t('Treatments', '装飾を比較'))}</button>
              </div>
            </div>
            <div id="typoCompareGrid38" class="typo38-compare-grid"></div>
          </div>
      </div>
      <aside class="typo75-browser-col typo75-card">
        ${tabs(t('Appearance','外観'),[['letterFonts','Typeface','書体'],['letterStyles','Treatments','装飾'],['letterInks','Inks','配色']])}
        <div id="letterFonts" class="letterStack">
              <div class="typo75-script-tabs" id="typoScriptTabs75" role="group">
                <button type="button" data-tscript="all" aria-pressed="true">${escXml(t('All', '全書体'))}</button>
                <button type="button" data-tscript="ja" aria-pressed="false">${escXml(t('Japanese', '和文書体'))}</button>
                <button type="button" data-tscript="latin" aria-pressed="false">${escXml(t('Latin', '欧文書体'))}</button>
                <button type="button" data-tscript="mixed" aria-pressed="false">${escXml(t('Mixed', '和欧混植'))}</button>
                <button type="button" data-tscript="favs" aria-pressed="false">${escXml(t('★ Favourites', '★ お気に入り'))}</button>
                <button type="button" data-tscript="recent" aria-pressed="false">${escXml(t('Recent', '最近使用'))}</button>
              </div>
          <div class="letterSearch"><input type="file" hidden accept=".ttf,.otf,.woff,.woff2">
              <input id="inpTypoSearch75" type="search" placeholder="${escXml(t('Search fonts…', '書体名・分類（ゴシック/明朝/筆文字）・雰囲気で検索…'))}">
          <button type="button" id="btnTypoLoadCustom38">${escXml(t('Import font', '+ 書体を追加'))}</button>
          </div>
          <details class="typo75-extra"><summary>${t('Filters & preview','絞り込みと見本')}</summary>
            <div class="typo75-search-row typo38-explorer-bar">
              <div class="typo38-orient-group" id="typoOrientToggle38" role="group" aria-label="${escXml(t('Preview writing direction', '見本の文字組方向'))}">
                <button type="button" data-orient="horizontal" aria-pressed="true">${escXml(t('Horizontal', '横書き'))}</button>
                <button type="button" data-orient="vertical" aria-pressed="false">${escXml(t('Vertical', '縦書き'))}</button>
              </div>
              <label class="typo38-size-ctl" title="${escXml(t('Specimen preview size (browser only)', '見本表示サイズ（プレビュー専用）'))}">
                <span>Aa</span>
                <input id="rngTypoSpecSize38" type="range" min="18" max="42" value="${specFontSize}">
              </label>
            </div>
            <div id="typoStylePills38" class="typo38-style-pills" role="group" aria-label="${escXml(t('Typeface style categories', '書体分類'))}"></div>
            <div id="typoCatPills75" class="typo75-cat-pills" role="group" aria-label="${escXml(t('Aesthetic categories', 'テイスト分類'))}"></div>
          </details>
            <div id="typoFontGrid75" class="typo75-font-grid"></div>
          <div class="letterPages">
            <button type="button" aria-label="${t('Previous fonts','前の書体')}">‹</button>
            <div class="sampleDots" aria-hidden="true"></div>
              <output id="outTypoCount75" aria-live="polite"></output>
            <button type="button" aria-label="${t('Next fonts','次の書体')}">›</button>
          </div>
        </div>
        <div id="letterStyles" class="letterStack" hidden>
 <label>${t('Japanese presets','文字スタイル')}<select id="pair29">
 <option value="">${t('Choose a preset…','現在の設定')}</option>
 <option value="poster">${t('Poster · heavy gothic','ポスター・極太ゴシック')}</option>
 <option value="brush">${t('Brush · gold ink','筆文字・金色')}</option>
 <option value="arc">${t('Retro · chrome arch','レトロ・クロムのアーチ')}</option>
 <option value="inflated">${t('Inflated retro sticker','ぷっくり昭和シール文字')}</option>
 <option value="metal-rings">${t('Multiple metallic outlines','多重メタリック縁取り')}</option>
 <option value="manga-impact">${t('Manga impact lettering','漫画インパクト擬音文字')}</option>
 <option value="shop-sign">${t('Toy shop brush signage','玩具店・看板筆文字')}</option></select></label>
 <label>${t('Surface effect', '文字エフェクト')}<select id="effect29">
 <option value="none">${t('Standard', '標準')}</option>
 <option value="inflated">${t('Inflated retro gloss', 'ぷっくり光沢')}</option>
 <option value="metal-rings">${t('Multiple metallic outlines', '多重メタリック縁')}</option>
 <option value="manga-impact">${t('Manga impact burst', '漫画インパクト')}</option>
 <option value="shop-sign">${t('Toy shop brush plaque', '玩具店看板プレート')}</option></select></label>
 <label>${t('Metallic outline rings', 'メタリック縁の数')}<select id="rings29">
 <option value="0">0</option><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>
            <div id="typoTreatmentsGrid75" class="typo75-treatments-grid"></div>
        </div>
        <div id="letterInks" class="letterStack" hidden>
          ${extraFieldHtml(extraFields[0])}
          <div class="letterColours">${extraFields.slice(1,4).map(extraFieldHtml).join('')}</div>
          <div class="typo75-fx-grid">
              <label><span>${escXml(t('Outline', '金縁'))} <output id="vTypoOutline75">${draft.outline ?? 16}</output></span><input id="rngTypoOutline75" type="range" min="4" max="30" value="${draft.outline ?? 16}"></label>
              <label><span>${escXml(t('Outer line', '外枠線'))} <output id="vTypoOuter75">${draft.outerStroke ?? 7}</output></span><input id="rngTypoOuter75" type="range" min="0" max="24" value="${draft.outerStroke ?? 7}"></label>
              <label><span>${escXml(t('Depth', '3D立体'))} <output id="vTypoExtrude75">${draft.extrude ?? 18}</output></span><input id="rngTypoExtrude75" type="range" min="0" max="36" value="${draft.extrude ?? 18}"></label>
              <label><span>${escXml(t('Shadow', 'ドロップ影'))} <output id="vTypoShadow75">${draft.shadowOffset ?? 0}</output></span><input id="rngTypoShadow75" type="range" min="0" max="18" value="${draft.shadowOffset ?? 0}"></label>
          </div>
          <div class="typo75-text-inputs">
            <label class="typo75-check">
              <input id="chkTypoHalftone38" type="checkbox" ${draft.titleHalftone ? 'checked' : ''}>
              ${escXml(t('Halftone', '網点ハーフトーン効果'))}
            </label>
            ${extraFields.slice(5,8).map(extraFieldHtml).join('')}
          </div>
              <button type="button" id="btnTypoResetFx">${escXml(t('Reset shape & print effects','文字効果をリセット'))}</button>
        </div>
      </aside>
    </div>
  </div>`;

  const studio = area.querySelector('.typo75-wrap');
  const roman = labEl('inpTypoTitle75');
  const apply = labEl('btnTypoApply75');
  const compare = labEl('letterCompare');
  const dock = labEl('typoCompareDock38');
  let charTransforms, activeCharIdx;
  function restoreText() {
    const mode = s.letterMode29 === 'ja' && s.jpName29 === s.titleText ? 'ja' : getPlateNameRecord(s).mode;
    draft.letterMode29 = mode;
    el('pair').value = '';
    roman.value = (mode === 'latin' ? s.titleText : s.roman29) || '';
    el('jp').value = (mode === 'ja' ? s.titleText : s.jpName29) || '';
    el('reading').value = s.reading29 || '';
    el('mode').value = mode;
    el('crest').value = s.kanjiText || '';
    el('strip').value = s.tategakiText || '';
    el('side').value = s.tategakiSide || 'none';
    el('tatStyle').value = s.tategakiStyle46 || 'daisen';
    el('furiArch').checked = !!s.furiganaArch46;
    labEl('inpTypoSub75').value = s.subTitleText || '';
    charTransforms = (Array.isArray(s.charTransforms46) ? s.charTransforms46 : []).map(v=>({dx:v?.dx||0,dy:v?.dy||0,rot:v?.rot||0}));
    activeCharIdx = 0;
    syncCharEditor(draft.titleText);
  }
  function syncCharEditor(titleStr) {
    const chars = Array.from(titleStr || '');
    const pillsHost = el('charPills');
    if (!pillsHost) return;
    for (const key of ['charDx','charDy','charRot']) el(key).disabled = !chars.length;
    while (charTransforms.length < chars.length) charTransforms.push({ dx: 0, dy: 0, rot: 0 });
    if (activeCharIdx >= chars.length) activeCharIdx = Math.max(0, chars.length - 1);
    pillsHost.innerHTML = chars
      .map((ch, idx) => `<button type="button" data-cidx="${idx}" aria-pressed="${idx === activeCharIdx}">${escXml(ch === ' ' ? '␣' : ch)}</button>`)
      .join('');
    pillsHost.querySelectorAll('button').forEach((b) => {
      b.onclick = () => {
        activeCharIdx = Number(b.dataset.cidx) || 0;
        syncCharEditor(titleStr);
      };
    });
    const cur = charTransforms[activeCharIdx] || { dx: 0, dy: 0, rot: 0 };
    el('charDx').value = cur.dx;
    el('charDy').value = cur.dy;
    el('charRot').value = cur.rot;
    el('charDxVal').textContent = String(cur.dx);
    el('charDyVal').textContent = String(cur.dy);
    el('charRotVal').textContent = cur.rot + '°';
  }
  function updateName() {
    const jp = el('mode').value === 'ja';
    const prevFont = draft.letterMode29 === 'ja' ? 'jpFont29' : 'romanFont29';
    draft[prevFont] = draft.titleFont;
    draft.letterMode29 = el('mode').value;
    draft.titleFont = jp ? draft.jpFont29 || 'Dela Gothic One' : draft.romanFont29 || 'Alfa Slab One';
    draft.jpName29 = normalizeHalfwidthKana98(el('jp').value).trim();
    draft.roman29 = normalizeHalfwidthKana98(roman.value).trim();
    draft.titleText = jp ? draft.jpName29 : draft.roman29;
    syncCharEditor(draft.titleText);
    renderFonts();
    renderTreatments();
    refreshProof();
  }
  function refreshProof() {
    syncPreviewAndStatus();
    renderCompareDock();
  }
  function showCompare(visible,mode=compareMode) {
    compareMode = mode;
    compare.setAttribute('aria-pressed',String(visible));
    dock.hidden = !visible;
    labEl('letterSingle').hidden = visible;
    for (const button of studio.querySelectorAll('[data-cmpmode]'))
      button.setAttribute('aria-pressed',String(button.dataset.cmpmode === mode));
    renderCompareDock();
  }
  compare.onclick = () => showCompare(dock.hidden,labEl('letterStyles').hidden ? 'fonts' : 'treatments');
  for (const bar of studio.querySelectorAll('.letterTabs')) {
    for (const button of bar.children) button.onclick = () => {
      for (const item of bar.children) {
        item.setAttribute('aria-pressed',String(item === button));
        labEl(item.getAttribute('aria-controls')).hidden = item !== button;
      }
      if (!dock.hidden && ['letterFonts','letterStyles'].includes(button.getAttribute('aria-controls')))
        showCompare(true,labEl('letterStyles').hidden ? 'fonts' : 'treatments');
    };
  }
  roman.oninput = el('mode').onchange = updateName;
  el('jp').oninput = () => {
    const demo = DEMO_YOKAI_NAMES.find(row=>row[1] === el('jp').value);
    el('reading').value = draft.reading29 = demo?.[2] || '';
    updateName();
  };
  for (const [id,key] of Object.entries({reading:'reading29',crest:'kanjiText',side:'tategakiSide',
    strip:'tategakiText',tatStyle:'tategakiStyle46',effect:'titleEffect46',rings:'titleMetalRings46',furiArch:'furiganaArch46'})) {
    const input = el(id);
    input.oninput = () => {
      draft[key] = id === 'rings' ? +input.value : id === 'furiArch' ? input.checked : normalizeHalfwidthKana98(input.value);
      refreshProof();
    };
  }
  el('pair').onchange = () => {
    const preset = pairs[el('pair').value];
    if (!preset) return;
    const {font,...patch} = preset;
    if (el('jp').value.trim()) el('mode').value = 'ja';
    Object.assign(draft,patch,{jpFont29:font});
    if (draft.letterMode29 === 'ja') draft.titleFont = font;
    el('pair').value = '';
    syncSlidersFromDraft();
    updateName();
  };
  for (const id of ['charDx','charDy','charRot']) el(id).oninput = () => {
    charTransforms[activeCharIdx] = {dx:+el('charDx').value,dy:+el('charDy').value,rot:+el('charRot').value};
    draft.charTransforms46 = charTransforms;
    syncCharEditor(draft.titleText);
    refreshProof();
  };
  el('charReset').onclick = () => {
    charTransforms = draft.charTransforms46 = [];
    activeCharIdx = 0;
    syncCharEditor(draft.titleText);
    refreshProof();
  };
  let fontPage = 0, previousList;
  const pager = studio.querySelector('.letterPages');
  pager.firstElementChild.onclick = () => {fontPage--;renderFonts();};
  pager.lastElementChild.onclick = () => {fontPage++;renderFonts();};

  const syncSlidersFromDraft = () => {
    el('effect').value = draft.titleEffect46 || 'none';
    el('rings').value = String(draft.titleMetalRings46 || 0);
    const map = [
      ['Size', 'titleSize', 136, '75'],
      ['Arch', 'arch', 18, '75'],
      ['Track', 'titleTrack', 6, '38'],
      ['Outline', 'outline', 16, '75'],
      ['Outer', 'outerStroke', 7, '75'],
      ['Extrude', 'extrude', 18, '75'],
      ['Shadow', 'shadowOffset', 0, '75'],
    ];
    for (const [k, prop, defVal, suf] of map) {
      const v = draft[prop] ?? defVal;
      const r = labEl('rngTypo' + k + suf);
      const o = labEl('vTypo' + k + suf);
      if (r) r.value = String(v);
      if (o) o.textContent = String(v);
    }
    const chk = labEl('chkTypoAutoFit75');
    if (chk) chk.checked = draft.autoTitle31 !== false;
    const ht = labEl('chkTypoHalftone38');
    if (ht) ht.checked = Boolean(draft.titleHalftone);
    for (const [key,,type,options] of extraFields) {
      const input = labEl('typoExtra_' + key);
      if (type === 'checkbox') input.checked = Boolean(draft[key]);
      else {
        if (type === 'select' && draft[key] && !Array.from(input.options).some(o=>o.value === draft[key])) input.add(new Option(draft[key],draft[key]));
        const current = key === 'col1' || key === 'col2' ? sealTitleInks(draft)[key] : draft[key];
        input.value = current ?? (type === 'range' ? options[3] : '');
      }
      const output = labEl(input.id + 'Value');
      if (output) output.textContent = input.value;
    }
    labEl('typoExtra_plateText').closest('label').hidden = !draft.showPlate;
  };

  const syncPreviewAndStatus = () => {
    if (!studio.isConnected) return;
    const valid = !!draft.titleText?.trim();
    apply.disabled = compare.disabled = !valid;
    for (const key of ['strip','tatStyle']) el(key).closest('label').hidden = el('side').value === 'none';
    el('furiArch').closest('label').hidden = !el('reading').value;
    const prevHost = labEl('typoLiveSeal75');
    if (!valid) {
      if (!dock.hidden) showCompare(false);
      prevHost.textContent = t('Enter the selected name to preview it.', '選択した表記の名前を入力してください。');
      labEl('typoCollisionBadge75').replaceChildren();
      labEl('typoGlyphWarn38').hidden = true;
      return;
    }
    if (prevHost) {
      prevHost.innerHTML = renderStickerSVG(draft, 'typo75prev-', {
        includeBackdrop: true,
        includeGuides: false,
        includeArt: true,
      });
    }
    const colBox = labEl('typoCollisionBadge75');
    if (colBox) {
      const info = analyzeTitleCollision75(draft);
      colBox.dataset.status = info.status;
      colBox.innerHTML =
        `<div class="typo75-col-row">` +
          `<span class="typo75-col-pill">${escXml(info.label)}</span>` +
          `<span class="typo75-col-detail">${escXml(info.detail)}</span>` +
          (info.status === 'collision' || info.plan?.needsFix ? `<button type="button" id="btnTypoFixCol75">${escXml(info.plan?.needsFix ? t('Fit name & artwork','文字と原画を調整') : t('Fit name','文字を調整'))}</button>` : '') +
        `</div>`;
      const fixBtn = labEl('btnTypoFixCol75');
      if (fixBtn) {
        fixBtn.onclick = () => {
          autoFitStickerTitle75(draft);
          syncSlidersFromDraft();
          syncPreviewAndStatus();
          renderCompareDock();

        };
      }
    }
    const glyphBox = labEl('typoGlyphWarn38');
    if (glyphBox) {
      const activeEntry = getAllLetteringFonts38().find((f) => f.family === draft.titleFont) || {
        family: draft.titleFont,
        script: 'ja',
      };
      const cov = checkFontGlyphCoverage38(activeEntry, draft.titleText);
      glyphBox.hidden = cov.ok;
      glyphBox.dataset.status = cov.status;
      if (!cov.ok) {
        glyphBox.innerHTML =
          `<strong>${escXml(cov.status === 'missing' ? t('Missing glyphs', 'グリフ未収録') : t('Offline font notice', 'オフライン書体注意'))}</strong>` +
          `<span>${escXml(cov.reason)}</span>`;
      }
    }
  };

  const renderCompareDock = () => {
    const host = labEl('typoCompareGrid38');
    if (!studio.isConnected || !host || dock.hidden) return;
    host.replaceChildren();
    const allFonts = getAllLetteringFonts38();
    const sampleName = (draft.titleText || 'KUBI').trim() || 'KUBI';

    if (compareMode === 'treatments') {
      const list = compareTreatments
        .map((id) => TITLE_TREATMENT_PRESETS75.find((p) => p.id === id))
        .filter(Boolean);
      const cards = [
        { id: '__current__', en: 'Current Draft', ja: '現在の設定', patch: {} },
        ...list,
      ];
      for (const item of cards) {
        const model = { ...draft, ...item.patch };
        const colInfo = analyzeTitleCollision75(model);
        const cardEl = document.createElement('article');
        cardEl.className = 'typo38-compare-card';
        cardEl.dataset.compareTreatment = item.id;
        cardEl.innerHTML =
          `<div class="typo38-compare-head"><strong>${escXml(t(item.en, item.ja))}</strong>` +
            (item.id !== '__current__'
              ? `<button type="button" class="typo38-cmp-rm" data-rm-treat="${escXml(item.id)}" aria-label="${escXml(t('Remove from comparison', '比較から外す'))}">×</button>`
              : `<span class="typo75-script-pill">${escXml(t('Active', '現在'))}</span>`) +
          `</div>` +
          `<div class="typo38-compare-seal">${renderStickerSVG(model, 'cmp38t-' + ++pressSequence + '-', { includeBackdrop: true, includeGuides: false, includeArt: true })}</div>` +
          `<div class="typo38-compare-foot">` +
            `<small>${escXml(colInfo.label)} · ${escXml(model.titleFill || 'gradient')}</small>` +
            (item.id !== '__current__'
              ? `<button type="button" class="primary" data-pick-treat="${escXml(item.id)}">${escXml(t('Use Treatment', 'この装飾を使用'))}</button>`
              : '') +
          `</div>`;
        const rmBtn = cardEl.querySelector('[data-rm-treat]');
        if (rmBtn) {
          rmBtn.onclick = () => {
            const idx = compareTreatments.indexOf(item.id);
            if (idx !== -1) compareTreatments.splice(idx, 1);
            renderTreatments();
            renderCompareDock();
          };
        }
        const pickBtn = cardEl.querySelector('[data-pick-treat]');
        if (pickBtn) {
          pickBtn.onclick = () => {
            Object.assign(draft, item.patch);
            syncSlidersFromDraft();
            renderTreatments();
            syncPreviewAndStatus();
            renderCompareDock();
          };
        }
        host.append(cardEl);
      }
      return;
    }

    // Side-by-side Fonts comparison
    if (!compareFonts.length) {
      host.innerHTML = `<p class="typo75-empty">${escXml(t('Click ⇄ on any font card to compare up to 3 typefaces side-by-side.', '下の書体カードの ⇄ を押すと最大3書体を並べて比較できます。'))}</p>`;
      return;
    }
    for (const fam of compareFonts) {
      const f = allFonts.find((x) => x.family === fam) || { family: fam, weight: 400, script: 'ja', vertical: true };
      const model = { ...draft, titleFont: f.family };
      const cov = checkFontGlyphCoverage38(f, sampleName);
      const isVertical = orientation === 'vertical' && f.vertical !== false;
      const cardEl = document.createElement('article');
      cardEl.className = 'typo38-compare-card' + (draft.titleFont === f.family ? ' is-selected-cmp38' : '');
      cardEl.dataset.compareFont = f.family;
      cardEl.innerHTML =
        `<div class="typo38-compare-head">` +
          `<strong>${escXml(f.family)}</strong>` +
          `<button type="button" class="typo38-cmp-rm" data-rm-font="${escXml(f.family)}" aria-label="${escXml(t('Remove from comparison', '比較から外す'))}">×</button>` +
        `</div>` +
        `<div class="typo38-compare-seal">${renderStickerSVG(model, 'cmp38f-' + ++pressSequence + '-', { includeBackdrop: true, includeGuides: false, includeArt: true })}</div>` +
        `<div class="typo38-compare-spec${isVertical ? ' is-vertical' : ''}" style="font-family:${escXml(JSON.stringify(f.family))},sans-serif;font-weight:${f.weight};">${escXml(sampleName)}</div>` +
        (!cov.ok ? `<small class="typo38-glyph-warn">${escXml(cov.status === 'missing' ? t('Missing: ', '未収録: ') + cov.missing.slice(0, 4).join(' ') : t('Online font', 'オンライン書体'))}</small>` : '') +
        `<div class="typo38-compare-foot">` +
          `<small>${f.script === 'ja' ? '和文 JP' : f.script === 'mixed' ? '和欧' : 'Latin'}</small>` +
          `<button type="button" class="${draft.titleFont === f.family ? '' : 'primary'}" data-pick-font="${escXml(f.family)}">${escXml(draft.titleFont === f.family ? t('Selected', '選択中') : t('Use Font', 'この書体を使用'))}</button>` +
        `</div>`;
      cardEl.querySelector('[data-rm-font]').onclick = () => {
        const idx = compareFonts.indexOf(f.family);
        if (idx !== -1) compareFonts.splice(idx, 1);
        renderFonts();
        renderCompareDock();
      };
      cardEl.querySelector('[data-pick-font]').onclick = () => {
        draft.titleFont = f.family;
        draft[draft.letterMode29 === 'ja' ? 'jpFont29' : 'romanFont29'] = f.family;
        renderFonts();
        renderTreatments();
        syncPreviewAndStatus();
        renderCompareDock();
      };
      host.append(cardEl);
    }
  };

  const renderTreatments = () => {
    const host = labEl('typoTreatmentsGrid75');
    if (!host) return;
    const sample = (draft.titleText || 'KUBI').trim() || 'KUBI';
    host.replaceChildren();
    for (const pr of TITLE_TREATMENT_PRESETS75) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'typo75-treat-card';
      btn.dataset.treatment = pr.id;
      const isActive = Object.entries(pr.patch).every(([key, value]) => draft[key] === value);
      const inCmp = compareTreatments.includes(pr.id);
      btn.setAttribute('aria-pressed', String(isActive));
      btn.innerHTML =
        `<div class="typo75-treat-svg">${buildMiniTreatmentSvg75(sample, draft.titleFont, draft, pr.patch)}</div>` +
        `<div class="typo38-treat-foot"><strong>${escXml(t(pr.en, pr.ja))}</strong>` +
        `<span class="typo38-cmp-pin${inCmp ? ' is-pinned' : ''}" role="button" tabindex="0" aria-pressed="${inCmp}" title="${escXml(t('Compare treatment side-by-side', 'この装飾を並べて比較'))}">⇄</span></div>`;
      const pinEl = btn.querySelector('.typo38-cmp-pin');
      const doPin = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const i = compareTreatments.indexOf(pr.id);
        if (i !== -1) compareTreatments.splice(i, 1);
        else {
          if (compareTreatments.length >= 2) compareTreatments.shift();
          compareTreatments.push(pr.id);
        }
        showCompare(true,'treatments');

        renderTreatments();

      };
      pinEl.addEventListener('click', doPin);
      pinEl.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') doPin(ev);
      });
      btn.onclick = () => {
        Object.assign(draft, pr.patch);
        syncSlidersFromDraft();
        renderTreatments();
        syncPreviewAndStatus();
        renderCompareDock();
      };
      host.append(btn);
    }
  };

  const renderStylePills = () => {
    const host = labEl('typoStylePills38');
    if (!host) return;
    host.replaceChildren();
    const mk = (id, label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'typo38-style-pill';
      b.dataset.tstyle = id;
      b.setAttribute('aria-pressed', String(styleFilter === id));
      b.textContent = label;
      b.onclick = () => {
        styleFilter = id;
        renderStylePills();
        renderFonts();
      };
      host.append(b);
    };
    mk('all', t('All Styles', '全書体分類'));
    for (const sc of TYPO_STYLE_CATEGORIES38) mk(sc.id, t(sc.en, sc.ja));
  };

  const renderCategoryPills = () => {
    const host = labEl('typoCatPills75');
    if (!host) return;
    host.replaceChildren();
    const allPill = document.createElement('button');
    allPill.type = 'button';
    allPill.className = 'typo75-cat-pill';
    allPill.dataset.tcat = 'all';
    allPill.setAttribute('aria-pressed', String(catFilter === 'all'));
    allPill.textContent = t('All Aesthetics', 'すべて');
    allPill.onclick = () => {
      catFilter = 'all';
      renderCategoryPills();
      renderFonts();
    };
    host.append(allPill);
    for (const cat of TYPO_AESTHETIC_CATEGORIES75) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'typo75-cat-pill';
      b.dataset.tcat = cat.id;
      b.setAttribute('aria-pressed', String(catFilter === cat.id));
      b.textContent = t(cat.en, cat.ja);
      b.onclick = () => {
        catFilter = cat.id;
        renderCategoryPills();
        renderFonts();
      };
      host.append(b);
    }
  };

  const renderFonts = () => {
    const grid = labEl('typoFontGrid75');
    const out = labEl('outTypoCount75');
    if (!grid) return;
    const allFonts = getAllLetteringFonts38();
    const favs = getFavFonts75();
    const recents = getRecentFonts38();
    const recentSet = new Set(recents);
    const q = String(labEl('inpTypoSearch75')?.value || '').trim().toLowerCase();
    const sampleName = (draft.titleText || 'KUBI').trim() || 'KUBI';

    let visible = allFonts.filter((f) => {
      if (scriptFilter === 'ja' && f.script !== 'ja') return false;
      if (scriptFilter === 'latin' && f.script !== 'latin') return false;
      if (scriptFilter === 'mixed' && !f.mixed) return false;
      if (scriptFilter === 'favs' && !favs.has(f.family)) return false;
      if (scriptFilter === 'recent' && !recentSet.has(f.family)) return false;
      if (styleFilter !== 'all' && !(f.styles || []).includes(styleFilter)) return false;
      if (catFilter !== 'all' && !(f.categories || []).includes(catFilter)) return false;
      if (q) {
        const catLabels = (f.categories || [])
          .map((cid) => {
            const c = TYPO_AESTHETIC_CATEGORIES75.find((x) => x.id === cid);
            return c ? `${c.en} ${c.ja}` : cid;
          })
          .join(' ');
        const styleLabels = (f.styles || [])
          .map((sid) => {
            const sc = TYPO_STYLE_CATEGORIES38.find((x) => x.id === sid);
            return sc ? `${sc.en} ${sc.ja}` : sid;
          })
          .join(' ');
        const hay = `${f.family} ${f.script} ${f.noteEn} ${f.noteJa} ${catLabels} ${styleLabels}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (scriptFilter === 'recent') {
      visible = [...visible].sort((a, b) => recents.indexOf(a.family) - recents.indexOf(b.family));
    }

    const pageSize = orientation === 'vertical' || studio.clientHeight < 740 ? 4 : 6;
    const signature = [scriptFilter,styleFilter,catFilter,q,orientation,pageSize,draft.titleFont].join('/');
    if (signature !== previousList) {
      fontPage = Math.floor(Math.max(0,visible.findIndex(f=>f.family===draft.titleFont))/pageSize);
      previousList = signature;
    }
    const pages = Math.max(1,Math.ceil(visible.length/pageSize));
    fontPage = (fontPage+pages)%pages;
    pager.hidden = pages === 1;
    pager.querySelector('.sampleDots').replaceChildren(...Array.from({length:pages},(_,i)=>{
      const dot = document.createElement('i');
      dot.classList.toggle('current',i === fontPage);
      return dot;
    }));
    out.textContent = (fontPage+1)+' / '+pages;
    visible = visible.slice(fontPage*pageSize,(fontPage+1)*pageSize);
    grid.classList.toggle('is-vertical-preview38', orientation === 'vertical');
    grid.replaceChildren();
    if (!visible.length) {
      grid.innerHTML = `<p class="typo75-empty">${escXml(
        scriptFilter === 'favs'
          ? t('No favourite fonts yet. Click ☆ on any font specimen to save it.', 'お気に入り書体はまだありません。各カードの☆を押して登録できます。')
          : scriptFilter === 'recent'
            ? t('Recently applied fonts will appear here.', '最近適用した書体がここに表示されます。')
            : t('No fonts match this filter.', '条件に一致する書体がありません。')
      )}</p>`;
      return;
    }

    const frag = document.createDocumentFragment();
    for (const f of visible) {
      const isSelected = draft.titleFont === f.family;
      const isFav = favs.has(f.family);
      const inCompare = compareFonts.includes(f.family);
      const isBundled = f.isCustom || (typeof localFontFaces !== 'undefined' && Object.hasOwn(localFontFaces, f.family));
      const cov = checkFontGlyphCoverage38(f, sampleName);
      const catTag = TYPO_AESTHETIC_CATEGORIES75.find((c) => c.id === (f.categories || [])[0]);
      const styleTag = TYPO_STYLE_CATEGORIES38.find((c) => c.id === (f.styles || [])[0]);
      const isVertCard = orientation === 'vertical' && f.vertical !== false;
      const cardBtn = document.createElement('button');
      cardBtn.type = 'button';
      cardBtn.className = 'typo75-font-card' + (isVertCard ? ' is-vertical-card38' : '');
      cardBtn.dataset.family = f.family;
      cardBtn.dataset.script = f.script;
      cardBtn.dataset.styles = (f.styles || []).join(',');
      cardBtn.dataset.glyphStatus = cov.status;
      cardBtn.setAttribute('aria-pressed', String(isSelected));
      const previewStyle = `font-family:${escXml(JSON.stringify(f.family))},sans-serif;font-weight:${f.weight};font-size:${specFontSize}px;`;
      const fxShadow = `text-shadow: 0 2px 0 ${escXml(draft.accent || '#1C1C1C')}, 0 0 1px ${escXml(draft.gold || '#E6B422')};`;
      cardBtn.innerHTML =
        `<div class="typo75-font-top">` +
          `<span class="typo75-script-pill">${f.isCustom ? t('Custom', '読込') : f.script === 'ja' ? '和文 JP' : 'Latin'}</span>` +
          (styleTag ? `<span class="typo38-style-badge">${escXml(t(styleTag.en, styleTag.ja))}</span>` : '') +
          (isBundled ? `<span class="typo75-offline-pill">${escXml(t('Offline', '内蔵'))}</span>` : '') +
          `<span class="typo38-cmp-btn${inCompare ? ' is-pinned' : ''}" role="button" tabindex="0" aria-pressed="${inCompare}" aria-label="${escXml(t('Compare font ', '書体を比較 ') + f.family)}" title="${escXml(t('Add/remove side-by-side comparison', '並べて比較に追加／解除'))}">⇄</span>` +
          `<span class="typo75-fav-btn${isFav ? ' is-fav' : ''}" role="button" tabindex="0" aria-pressed="${isFav}" title="${escXml(t('Favourite font', 'お気に入り書体'))}">${isFav ? '★' : '☆'}</span>` +
        `</div>` +
        `<div class="typo75-specimen${isVertCard ? ' is-vertical' : ''}" style="${previewStyle}${fxShadow}">${escXml(sampleName)}</div>` +
        (!cov.ok
          ? `<div class="typo38-glyph-warn" title="${escXml(cov.reason)}">${escXml(cov.status === 'missing' ? t('⚠ Missing: ', '⚠ 未収録: ') + cov.missing.slice(0, 4).join(' ') : t('Online font', 'オンライン書体'))}</div>`
          : orientation === 'vertical' && !isVertCard
            ? `<div class="typo38-horiz-note">${escXml(t('Horizontal only', '横書き専用'))}</div>`
            : '') +
        `<div class="typo75-font-meta">` +
          `<strong>${escXml(f.family)}</strong>` +
          `<small>${escXml(catTag ? t(catTag.en, catTag.ja) : '')} · ${escXml(t(f.noteEn, f.noteJa))}</small>` +
        `</div>`;

      const cmpBtn = cardBtn.querySelector('.typo38-cmp-btn');
      const doCompare = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const i = compareFonts.indexOf(f.family);
        if (i !== -1) compareFonts.splice(i, 1);
        else {
          if (compareFonts.length >= 3) compareFonts.shift();
          compareFonts.push(f.family);
        }
        showCompare(true,'fonts');

        renderFonts();

      };
      cmpBtn.addEventListener('click', doCompare);
      cmpBtn.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') doCompare(ev);
      });

      const star = cardBtn.querySelector('.typo75-fav-btn');
      const doStar = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        toggleFavFont75(f.family);
        renderFonts();
      };
      star.addEventListener('click', doStar);
      star.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') doStar(ev);
      });

      cardBtn.onclick = () => {
        draft.titleFont = f.family;
        draft[draft.letterMode29 === 'ja' ? 'jpFont29' : 'romanFont29'] = f.family;
        if (!compareFonts.includes(f.family) && compareFonts.length > 0) {
          compareFonts[0] = f.family;
        }
        renderFonts();
        renderTreatments();
        syncPreviewAndStatus();
        renderCompareDock();
        if (typeof loadGoogleFont === 'function') {
          const obj = findFont(f.family, [...TITLE_FONTS, ...KANJI_FONTS]);
          if (obj) loadGoogleFont(obj).then(() => { syncPreviewAndStatus(); renderCompareDock(); }).catch(() => {});
        }
      };
      frag.append(cardBtn);
    }
    grid.append(frag);
  };

  const upload = studio.querySelector('input[type=file]');
  labEl('btnTypoLoadCustom38').onclick = () => upload.click();
  upload.onchange = async () => {
    const file = upload.files[0];
    if (!file) return;
    upload.value = '';
    try {
      const family = await importStudioFont(file);
      if (!studio.isConnected) return;
      draft.titleFont = family;
      scriptFilter = styleFilter = catFilter = 'all';
      labEl('inpTypoSearch75').value = '';
      labEl('typoScriptTabs75').firstElementChild.click();
      renderStylePills(); renderCategoryPills(); renderTreatments(); refreshProof();
    } catch (error) { showLabError(error); }
  };

  labEl('btnTypoReset75').onclick = () => {
    for (const key of Object.keys(draft)) delete draft[key];
    Object.assign(draft,structuredClone(s));
    restoreText();

    syncSlidersFromDraft();
    renderFonts();
    renderTreatments();
    syncPreviewAndStatus();
    renderCompareDock();
  };
  labEl('btnTypoApply75').onclick = () => {
    if (!draft.titleText?.trim()) return;
    draft[draft.letterMode29 === 'ja' ? 'jpFont29' : 'romanFont29'] = draft.titleFont;
    Object.assign(s,draft);
    if (s.titleFont) recordRecentFont38(s.titleFont);
    labSave(t('Typography updated', '書体・タイトルを更新しました'));
  };

  for (const [key,,type] of extraFields) {
    const input = labEl('typoExtra_' + key);
    input.oninput = () => {
      const target = key === 'col1' ? 'titleInk1' : key === 'col2' ? 'titleInk2' : key;
      draft[target] = type === 'checkbox' ? input.checked : type === 'range' ? Number(input.value) : type === 'text' ? normalizeHalfwidthKana98(input.value) : input.value;
      const output = labEl(input.id + 'Value');
      if (output) output.textContent = input.value;
      if (key === 'showPlate') labEl('typoExtra_plateText').closest('label').hidden = !input.checked;
      syncPreviewAndStatus();
      renderCompareDock();
      renderTreatments();
    };
  }
  labEl('btnTypoResetFx').onclick = () => {
    Object.assign(draft,{arch:18,titleTrack:6,extrude:18,outline:16,outerStroke:7,shadowOffset:0,plateShift:0,titleHalftone:false,titleJitter:false,inkBleed:false});
    syncSlidersFromDraft(); syncPreviewAndStatus(); renderCompareDock(); renderTreatments();
  };

  labEl('inpTypoSub75').oninput = (e) => {
    draft.subTitleText = normalizeHalfwidthKana98(e.target.value);
    syncPreviewAndStatus();
    renderCompareDock();
  };
  labEl('chkTypoAutoFit75').onchange = (e) => {
    draft.autoTitle31 = e.target.checked;
    syncPreviewAndStatus();
    renderCompareDock();
  };
  labEl('chkTypoHalftone38').onchange = (e) => {
    draft.titleHalftone = e.target.checked;
    syncPreviewAndStatus();
    renderCompareDock();
  };

  for (const [k, prop, suf] of [
    ['Size', 'titleSize', '75'],
    ['Arch', 'arch', '75'],
    ['Track', 'titleTrack', '38'],
    ['Outline', 'outline', '75'],
    ['Outer', 'outerStroke', '75'],
    ['Extrude', 'extrude', '75'],
    ['Shadow', 'shadowOffset', '75'],
  ]) {
    const r = labEl('rngTypo' + k + suf);
    const o = labEl('vTypo' + k + suf);
    if (r) {
      r.oninput = () => {
        draft[prop] = Number(r.value);
        if (o) o.textContent = r.value;
        syncPreviewAndStatus();
        renderCompareDock();
      };
    }
  }

  area.querySelectorAll('#typoScriptTabs75 button').forEach((b) => {
    b.onclick = () => {
      scriptFilter = b.dataset.tscript;
      area.querySelectorAll('#typoScriptTabs75 button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      renderFonts();
    };
  });
  area.querySelectorAll('#typoCompareTabs38 button').forEach((b) => {
    b.onclick = () => {
      showCompare(true,b.dataset.cmpmode);
    };
  });
  area.querySelectorAll('#typoOrientToggle38 button').forEach((b) => {
    b.onclick = () => {
      orientation = b.dataset.orient;
      area.querySelectorAll('#typoOrientToggle38 button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      renderFonts();
      renderCompareDock();
    };
  });
  labEl('rngTypoSpecSize38').oninput = (e) => {
    specFontSize = Number(e.target.value) || 26;
    renderFonts();
  };
  labEl('inpTypoSearch75').oninput = renderFonts;

  restoreText();
  syncSlidersFromDraft();
  renderStylePills();
  renderCategoryPills();
  renderTreatments();
  renderFonts();
  syncPreviewAndStatus();
  renderCompareDock();
}
