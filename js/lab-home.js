'use strict';

// Keep the original buttons and data-mode values for hotkeys and saved projects.
const phoneHeader73 = window.matchMedia('(max-width:640px) and (orientation:portrait)');
const PRODUCT_FAMILY_MAP90 = {
  kit: 'kit',
  sticker: 'seal',
  'sticker-back': 'seal',
  'card-front': 'card',
  'card-back': 'card',
  spread: 'card',
  'header-card': 'packaging',
  ofuda: 'packaging',
};
const SECONDARY_PRODUCT_MODES90 = new Set(['card-back', 'spread']);

function syncProductFamily() {
  const strip = document.getElementById('headerViewModes');
  if (!strip) return;
  const family = PRODUCT_FAMILY_MAP90[ui.mode] || 'kit';
  const cardView = family === 'card';
  strip.dataset.family = family;
  strip.querySelectorAll('.mode-btn').forEach((btn) => {
    const m = btn.dataset.mode || '';
    const f = PRODUCT_FAMILY_MAP90[m] || 'kit';
    btn.dataset.pfamily90 = f;
    if (SECONDARY_PRODUCT_MODES90.has(m)) btn.dataset.secondary90 = '1';
    btn.dataset.familyActive90 = String(f === family);
  });

  const front = document.getElementById('btnModeCardFront');
  if (front) {
    front.textContent = pickLocaleLabel(cardView ?
      ['Card front','台紙表','卡片正面','卡片正面','카드 앞면','หน้าการ์ด'] :
      ['Card','台紙','卡片','卡片','카드','การ์ด']);
  }
  const back = document.getElementById('btnModeStickerBack');
  if (back) {
    back.textContent = pickLocaleLabel(['Sticker back','シール裏','貼紙背面','贴纸背面','씰 뒷면','หลังสติกเกอร์']);
  }
  if (phoneHeader73.matches) {
    const compact = {
      kit:['Kit','セット','套組','套组','세트','ชุด'],
      sticker:['Seal','シール','貼紙','贴纸','씰','สติกเกอร์'],
      'sticker-back':['Back','裏面','背面','背面','뒷면','ด้านหลัง'],
      'card-front':cardView ? ['Front','台紙表','正面','正面','앞면','หน้า'] : ['Card','台紙','卡片','卡片','카드','การ์ด'],
      spread:['Both','両面','雙面','双面','양면','คู่'],
      'header-card':['Header','ヘッダー','吊卡','吊卡','헤더','หัวถุง'],
      ofuda:['Ofuda','お札','御札','御札','부적','ยันต์']
    };
    for (const btn of strip.querySelectorAll('.mode-btn[data-mode]')) {
      const labels=compact[btn.dataset.mode];
      if (labels) btn.textContent=pickLocaleLabel(labels);
      if (btn.dataset.tip91) btn.setAttribute('aria-description',btn.dataset.tip91);
    }
    const tools=document.getElementById('phoneTools73');
    tools.setAttribute('aria-label',pickLocaleLabel(['Editing tools','編集ツール','編輯工具','编辑工具','편집 도구','เครื่องมือแก้ไข']));
    document.getElementById('shelf90').dataset.phoneLabel=pickLocaleLabel(['Favourites & recent','お気に入りと履歴','收藏與最近使用','收藏与最近使用','즐겨찾기 및 최근 항목','รายการโปรดและล่าสุด']);
  } else {
    for (const btn of strip.querySelectorAll('.mode-btn[data-mode]')) {
      btn.removeAttribute('aria-description');
    }
  }
  const create = document.body.dataset.workspace === 'Create';
  const kit = document.getElementById('btnModeKit');
  const face = document.getElementById('lblStickerModeBtn');
  const studio = document.body.dataset.workspace === 'Studio';
  const production = document.body.dataset.workspace === 'Production';
  const spread = document.getElementById('btnModeSpread');
  const cardBack = document.getElementById('btnModeCardBack');
  // Keep keyboard order aligned with the visible product and face buttons.
  if ((create || studio) && back.nextElementSibling !== kit) back.after(kit);
  if (!create && !studio && kit.nextElementSibling !== face && kit.nextElementSibling !== spread) face.before(kit);
  const after = studio ? kit : production ? back : cardBack;
  if (after.nextElementSibling !== spread) after.after(spread);
  if (!studio && !phoneHeader73.matches) {
    spread.textContent = pickLocaleLabel(['Both sides','両面','雙面','双面','양면','ทั้งสองด้าน']);
  }
  if (production) {
    const frontLabel = pickLocaleLabel(['Front','表面','正面','正面','앞면','ด้านหน้า']);
    const backLabel = pickLocaleLabel(['Back','裏面','背面','背面','뒷면','ด้านหลัง']);
    const sticker = pickLocaleLabel(['Sticker','シール','貼紙','贴纸','스티커','สติกเกอร์']);
    const card = pickLocaleLabel(['Card','台紙','卡片','卡片','카드','การ์ด']);
    const both = pickLocaleLabel(['Both sides','両面','雙面','双面','양면','ทั้งสองด้าน']);
    for (const [btn,product,label] of [[kit,sticker,both],[spread,card,both],[face,sticker,frontLabel],
      [back,sticker,backLabel],[front,card,frontLabel],[cardBack,card,backLabel]]) {
      if (production && btn === kit) {
        btn.title = pickEnJa('Both sides of the sticker and card','シール・台紙の両面');
        btn.textContent = phoneHeader73.matches ? pickEnJa('Set','セット') : pickEnJa('Sticker + card','シールと台紙');
      } else {
        btn.textContent = (production && btn === face) || label === both ? product : label;
        btn.title = product + ' · ' + label;
      }
      btn.setAttribute('aria-label', btn.title);
      btn.removeAttribute('aria-description');
    }
  } else if (create || studio) {
    kit.textContent = pickLocaleLabel(['Both sides','両面','雙面','双面','양면','สองด้าน']);
    face.textContent = pickLocaleLabel(['Front','表面','正面','正面','앞면','ด้านหน้า']);
    back.textContent = pickLocaleLabel(['Back','裏面','背面','背面','뒷면','ด้านหลัง']);
    for (const b of [kit,face,back]) {
      b.title = b.textContent;
      b.setAttribute('aria-label', b.textContent);
      b.removeAttribute('aria-description');
    }
  } else if (!phoneHeader73.matches) {
    kit.textContent = pickLocaleLabel(['Full kit','フルキット','完整套組','完整套组','풀 키트','ชุดเต็ม']);
    face.textContent = getStickerMm() + '×' + getStickerMm() + ' ' + pickLocaleLabel(['Seal','シール','貼紙','贴纸','씰','ซีล']);
  }
  labEl('studioKitView').textContent = pickEnJa('Full kit','フルキット');
  const active = strip.querySelector('[data-mode="' + ui.mode + '"]');
  if (active && strip.clientWidth) {
    const r = active.getBoundingClientRect(), v = strip.getBoundingClientRect();
    if (r.x < v.x || r.right > v.right) strip.scrollLeft += r.x - v.x - (v.width - r.width) / 2;
  }
}

// v41.76 — Bilingual short descriptions & favourite tool helpers for Design Lab studios
const LAB_TOOL_DESCRIPTIONS76 = {
  Variations: ['Roll 24 instant style studies & mix parts', '24案のバリエーション生成と要素合成'],
  Collections: ['15 curated Japanese printshop themes', '日本の印刷工房テーマ15選'],
  Favourites: ['Starred style looks saved for reuse', 'お気に入り保存済みのスタイル一覧'],
  Templates: ['Save, share & import reusable kit templates', 'テンプレートの保存・共有・読込'],
  Recent: ['Recently applied style looks', '最近適用したスタイル履歴'],
  Search: ['Jump to any studio, style or setting', 'ツール・機能・設定を高速検索'],
  Layers: ['Arrange extra motifs, zones & opacity', '装飾レイヤーの追加・配置・透過調整'],
  'Layout check': ['Inspect title clearance, margins & bleed', 'タイトル余白と干渉をチェック'],
  Lettering: ['Japanese titles, furigana & Typography Studio', '和文表記・ふりがな・書体スタジオ'],
  'Series names': ['Batch edit English & Japanese plate names', 'シリーズ全版の和欧名称を一括編集'],
  Surfaces: ['Paper stocks, gloss & laminate previews', '紙質・マット・クリア素材の質感確認'],
  'Vintage print': ['Halftones, plate shift & aged ink grain', '網点・版ズレ・昭和レトロ印刷効果'],
  'Card fit': ['Verify 48mm seal pocket alignment on cards', '台紙ポケットとシールの寸法合わせ'],
  Borders: ['Browse traditional & retro seal frames', '和柄・昭和枠デザインを一覧比較'],
  Crests: ['Traditional Kamon & Cutler 1880 emblems', '家紋・紋章ライブラリから選択'],
  Hanko: ['Carve custom vermilion studio stamps', 'オリジナルの朱肉落款・印章を作成'],
  'Kit themes': ['One-click seal + backing card sets', 'シールと台紙の統一デザインセット'],
  Colourways: ['Japanese Colour Studio & Vinyl Simulator', '伝統色スタジオとソフビ配色試作'],
  Foil: ['Holographic foil stocks & Foil Editor', 'ホログラム箔選択と箔エディタ'],
  'Compare foils': ['Side-by-side foil finish comparison', '箔の輝きを並べて比較'],
  'Light table': ['Explore gloss and translucency.', '透過光・光沢・白版の検品ライトボックス'],
  Rarity: ['Chase tiers, foil upgrades & wave sets', 'レア度展開とシークレット構成'],
  Artwork: ['Layer, mask and trace the current artwork', '原画の重なり・マスク・トレース'],
  'Character library': ['Browse saved characters, explore the monster encyclopaedia or upload artwork', '保存したキャラクター・妖怪図鑑・原画の追加'],
  Builder: ['Mix-and-match yōkai & kaiju character creator', 'パーツ組合せ妖怪・怪獣キャラ作成'],
  Vectors: ['Edit individual SVG fills, strokes & scale', 'ベクター図形の色・線幅・配置を編集'],
  Cuts: ['Custom contour die-cut paths & margins', '輪郭ダイカット線と余白の設定'],
  'Bag Studio': ['Poly bag, folded header & staple preview', 'ヘッダー付き袋入り見本とホチキス'],
  Mockups: ['Sofubi Product Photography Studio & drops', 'ソフビ撮影スタジオと4カット一括出力'],
  Releases: ['Coordinated packaging, certificates & boxes', '連動パッケージ・証明書・箱一括制作'],
  'Sticker album': ['Printable Japanese collector binder & zukan', '印刷用シール図鑑・バインダー台紙生成'],
  'Print run': ['Set per-plate quantities & gang-run counts', '版ごとの印刷枚数と面付け設定'],
  'Print check': ['Check white underbase choke & registration', '白版チョークと見当合わせを最終確認'],
  'ICC proof': ['Preview printer CMYK profile gamut shifts', '印刷用ICCプロファイルで色域確認'],
  History: ['Browse & restore autosaved project snapshots', '自動保存スナップショットの履歴と復元'],
};

function getLabToolDesc76(key) {
  const pair = LAB_TOOL_DESCRIPTIONS76[key];
  if (!pair) return '';
  return typeof studioLang !== 'undefined' && studioLang === 'ja' ? pair[1] : pair[0];
}

function getLabToolIconSvg76(key, size = 20) {
  const path = typeof TOOL_ICON_PATHS !== 'undefined' ? TOOL_ICON_PATHS[key] : '';
  const fallback = 'M4 4h16v16H4zM9 9h6v6H9z';
  return `<svg class="lab-tool-svg76" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path || fallback}"/></svg>`;
}

function getFavLabTools76() {
  const raw = typeof readStudioPref === 'function' ? readStudioPref('labFavTools76', []) : [];
  return Array.isArray(raw) ? raw.map(String).filter(Boolean) : [];
}

function toggleFavLabTool76(key) {
  const k = String(key || '').trim();
  if (!k || k === 'Home') return false;
  const cur = getFavLabTools76();
  let added = false;
  const next = cur.includes(k) ? cur.filter((x) => x !== k) : ((added = true), [k, ...cur].slice(0, 12));
  if (typeof writeStudioPref === 'function') writeStudioPref('labFavTools76', next);
  window.refreshLabRailShelves76?.();
  return added;
}

// The index references the same tool IDs as the navigation rail.
// Each little two-ink print is self-contained and uses no external assets.
const PRODUCTION_PRINT_TOOLS = new Set(['Print check', 'Print run', 'ICC proof']);
// Secondary modes remain addressable in search, saved tools and the mobile menu.
const LAB_MODE_GROUPS = [
  ['Artwork', 'Vectors', 'Layers'],
  ['Layout check', 'Card fit'],
  ['Foil', 'Compare foils'],
  ['Collections', 'Kit themes']
];
// Home, search, favourites and the mobile tool menu share these destinations.
const PACKAGING_EDITORS = new Map([
  ['Backing cards', () => openBackingCardStudio('style')],
  ['Header cards', () => openHeader42()],
  ['Ofuda & Senjafuda', () => openOfudaStudio()],
  ['Box dielines', () => openBoxStudio99()]
]);
// Full-page Lab editors use the live seal and its existing undo history.
const SEAL_EDITORS = new Map([
  ['Seal marks & inks','border'],
  ['Printed background','background'], ['Shape adjustments','shape'], ['Seal back','back']
]);

function openSealEditor(key) {
  // Legacy shortcuts and the Create link now open the same advanced lettering workbench.
  if (key === 'Name lettering') return window.openNameLettering();
  if (key === 'Corners & seals') return window.openCornerOrnaments();
  if (key === 'Artwork placement') return window.openArtworkLab();
  const section = SEAL_EDITORS.get(key);
  if (!section) return;
  const lab = labEl('pressLab');
  if (lab.open) lab.close();
  document.querySelector('#workspaceTabs [data-workspace=Studio]').click();
  const filter = labEl('inpStudioFilter88');
  if (filter?.value) {
    filter.value = '';
    filter.dispatchEvent(new Event('input'));
  }
  labEl(section === 'back' ? 'btnModeStickerBack' : 'lblStickerModeBtn').click();
  const target = section === 'back' ? labEl('btnModeStickerBack') :
    document.querySelector('#stickerTabsNav [data-stab="'+section+'"]');
  if (section !== 'back') target.click();
  requestAnimationFrame(() => {
    if (document.body.dataset.workspace !== 'Studio') return;
    if (phoneHeader73.matches) window.scrollTo({top:0,behavior:'instant'});
    labEl('sealEditorDone').focus({preventScroll:true});
    if (ui.autoFit) applyFitZoom();
  });
}

const LAB_ROOMS = [
    ['印','Seal editor','シール編集','貼紙編輯','贴纸编辑','스티커 편집','แก้ไขสติกเกอร์',
      [...SEAL_EDITORS.keys()].join('|'),'#883929','#f6c984',
      '<path d="M58 12h64v64H58zM64 18h52v52H64zM71 25h9v9h-9zM100 54h9v9h-9z"/><path d="M90 23l7 14 14 7-14 7-7 14-7-14-14-7 14-7z"/>',
      'Fine-tune the front and back of your current sticker','シールの表と裏を調整'],
    ['原画','Character Workshop','キャラクター工房','角色工房','角色工房','캐릭터 공방','ออกแบบตัวละคร',
      'Character library|Builder|Artwork|Vectors|Layers','#943724','#f7c274',
      '<path d="M60 37 54 9 76 27M105 27 127 9 120 37"/><path d="M90 22 121 33 116 61 90 77 64 61 59 33Z"/><path d="m67 39 16 6-8 5ZM113 39l-16 6 8 5ZM78 62Q90 53 102 62M90 32v18M72 58l5 11 3-9m28-2-5 11-3-9"/>',
      'Build monsters, trace artwork and edit layers', '妖怪キャラ作成・原画切り抜き・ベクター'],
    ['装飾','Decoration','縁飾りと印','邊框與印章','边框与印章','테두리와 인장','กรอบและตรา',
      'Borders|Crests|Hanko|Cuts','#203f52','#eacb84',
      '<circle cx="90" cy="44" r="34"/><circle cx="90" cy="44" r="30"/>'+Array.from({length:12},(_,i)=>'<ellipse cx="90" cy="26" rx="4" ry="11" transform="rotate('+i*30+' 90 44)"/>').join('')+'<circle cx="90" cy="44" r="6"/>',
      'Borders, crests, Hanko stamps and die-cut shapes', '伝統枠・家紋・朱肉落款'],
    ['文字','Lettering','文字組み','文字設計','文字设计','글자 디자인','ตัวอักษร',
      'Lettering|Series names|Layout check|Card fit','#415c43','#f5d595',
      '<g transform="rotate(-9 90 44)"><rect x="65" y="13" width="49" height="62"/><rect x="69" y="17" width="41" height="54"/><path d="M90 24v5m-14 7v-7h28v7M81 38h18l-9 8v15h-6m-8-13h28"/></g><path d="m121 52 18-34 5 3-18 34zM121 52q-8 4-7 14 11-4 12-11"/>',
      'Japanese & Latin Typography Studio, batch names & fit checks', '書体スタジオ・和文レタリング・余白と台紙合わせ'],
    ['色箔','Colour & Foil','色と箔','色彩與箔','色彩与箔','색상과 박','สีและฟอยล์',
      'Colourways|Foil|Surfaces|Compare foils|Vintage print|Light table','#583952','#f0bb95',
      Array.from({length:7},(_,i)=>'<g transform="rotate('+(i-3)*21+' 90 69)"><rect x="81" y="13" width="18" height="60" rx="2" fill="'+['#ce5944','#d48c4d','#d5b86d','#598479','#426783','#766083','#be6a76'][i]+'"/><path d="M82 27h16M82 32h16"/></g>').join('')+'<circle cx="90" cy="68" r="3"/>',
      'Traditional Japanese inks, holographic foils & vintage press effects', '伝統色・ホロ箔・レトロ印刷・透過ライトテーブル'],
    ['包装','Packaging','包装と台紙','包裝','包装','포장','บรรจุภัณฑ์',
      'Backing cards|Header cards|Ofuda & Senjafuda|Box dielines|Bag Studio|Releases','#87512a','#ffe1a1',
      '<path d="m55 24 35-15 35 15v37L90 78 55 61ZM55 24l35 16 35-16M90 40v38M71 17l36 16v18l-7-1-6 7V38L60 22M62 51l16 7m-16 0 10 4"/>',
      'Backing cards, headers, paper seals, boxes and bags', '袋入りヘッダー・御札・化粧箱・連動パッケージ'],
    ['図鑑','Collections & Assets','コレクション','收藏','收藏','컬렉션','คอลเลกชัน',
      'Collections|Kit themes|Templates|Variations|Sticker album|Rarity|Favourites','#295959','#efda9f',
      '<path d="M90 26Q70 14 49 19V64Q70 59 90 72Q110 59 131 64V19Q110 14 90 26V72M56 27q14-2 26 4v24q-12-6-26-4ZM99 33l23-6M99 41l23-6M99 49l23-6M99 57l13-4"/><circle cx="69" cy="40" r="6"/>',
      'Curated sets, templates, saved styles and artwork', 'コレクション・共有テンプレート・シール図鑑・レア度'],
    ['撮影','Photo Studio','撮影スタジオ','攝影棚','摄影棚','촬영실','สตูดิโอถ่ายภาพ',
      'Mockups','#413d56','#f0c697',
      '<path d="M53 29h19l6-10h24l6 10h19v39H53zM58 23h9m45 13h7"/><circle cx="90" cy="48" r="17"/><circle cx="90" cy="48" r="12"/><path d="M83 47q1-6 7-6M133 12v14m-7-7h14"/>',
      'Realistic studio lighting, tabletops & 4-shot social drop packs', '照明・背景・反射を調整するソフビ撮影スタジオ'],
  ];
function renderLabHome63(area, nav, open, assetLibrary) {
  const chapters = ['壱', '弐', '参', '肆', '伍', '陸', '漆', '捌'];
  const root = document.createElement('div');
  root.className = 'rooms63';
  const friendlyNames = {
    'Character library':['Creature library','キャラクター庫'], Builder:['Creature Builder','キャラクター作成'], Mockups:['Photo studio','撮影スタジオ'],
    'Box dielines':['Boxes','箱の展開図'], Releases:['Packaging sets','一括パッケージ作成'], Cuts:['Die-cut shapes','型抜き'],
    Foil:['Foil browser & compare'], Artwork:['Artwork, vectors & layers'],
    'Layout check':['Layout & card fit'], 'Light table':['Light table preview'],
    Favourites:['Compare favourite styles'],
    Surfaces:['Sticker material','シール素材'],
    Templates:['Project templates','テンプレート'], 'Vintage print':['Vintage print','レトロ印刷'],
    'Sticker album':['Sticker album','シール図鑑']
  };
  const labelForTool = (key) => {
    const source = nav.querySelector('[data-panel="'+key+'"]');
    return friendlyNames[key]?.[STUDIO_LANGS.indexOf(studioLang)] || (source ? source.textContent : key);
  };

  function link(key, rich = false) {
    const modes = LAB_MODE_GROUPS.find(group => group[0] === key);
    const label = modes && studioLang !== 'en'
      ? modes.map(labelForTool).join(' / ') : labelForTool(key);
    const desc = getLabToolDesc76(key);
    const button = makeLabButton('', () => open(key));
    button.type = 'button';
    button.dataset.tool = key;
    if (PACKAGING_EDITORS.has(key)) button.setAttribute('aria-haspopup','dialog');
    if (desc) button.title = label + ' — ' + desc;
    if (rich) {
      button.className = 'lab-tool-card-btn76';
      button.innerHTML = getLabToolIconSvg76(key, 16) + '<span>' + escXml(label) + '</span>';
    } else {
      button.className = 'lab-bar-tool76';
      button.innerHTML = getLabToolIconSvg76(key, 16) + '<span>' + escXml(label) + '</span>';
    }
    return button;
  }
  const secondary = new Set(LAB_MODE_GROUPS.flatMap(group => group.slice(1)));
  LAB_ROOMS.forEach(([jp,en,ja,tw,zh,ko,th,keys,ink,gold,paths,descEn,descJa], idx) => {
    const tile = document.createElement('article');
    tile.dataset.room = keys;
    tile.style.setProperty('--room-ink', ink);
    const names = keys.split('|');
    const hero = makeLabButton('', () => open(names[0]));
    hero.type = 'button';
    hero.dataset.tool = names[0];
    hero.className = 'roomArt63';
    const label = pickLocaleLabel([en,ja,tw,zh,ko,th]);
    hero.setAttribute('aria-label', label + ' · ' + labelForTool(names[0]));
    hero.innerHTML =
      '<span class="room-chapter76" lang="ja" aria-hidden="true">' + (chapters[idx] || '印') + '</span>' +
      '<svg aria-hidden="true" viewBox="0 0 180 88" fill="none" stroke="' + gold + '" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><circle cx="90" cy="44" r="39" fill="' + gold + '" fill-opacity=".1" stroke="none"/><path opacity=".45" stroke-width="1" d="M4 43h35m-22 5h26m98-5h35m-39 5h26"/>' + paths + '</svg>' +
      '<span class="room-jp-tag76" lang="ja">' + jp + '</span>';
    const title = document.createElement('h3');
    title.textContent = label;
    if (studioLang !== 'ja') {
      const caption = document.createElement('small');
      caption.lang = 'ja';
      caption.textContent = ja;
      title.append(caption);
    }
    const summary = document.createElement('p');
    summary.className = 'room-desc76';
    summary.textContent = studioLang === 'ja' ? descJa : descEn;
    const links = document.createElement('div');
    links.className = 'room-tools-list76';
    for (const name of names) if (!secondary.has(name)) links.append(link(name, true));
    if (names.includes('Collections')) links.append(assetLibrary);
    tile.append(hero, title, summary, links);
    root.append(tile);
  });
  const visibleTools = new Set(LAB_ROOMS.flatMap(room => room[7].split('|')));
  const favTools = getFavLabTools76().filter(key => visibleTools.has(key));
  if (favTools.length) {
    const shelves = document.createElement('section');
    shelves.id = 'labQuickShelves76';
    shelves.className = 'lab-quick-shelves76';
    const box = document.createElement('div');
    box.id = 'labFavShelf76';
    box.className = 'lab-quick-box76';
    const head = document.createElement('strong');
    head.className = 'lab-quick-head76';
    head.textContent = pickEnJa('★ Favourite studios', '★ お気に入り工房');
    const row = document.createElement('div');
    row.className = 'lab-quick-row76';
    for (const k of favTools) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'lab-quick-chip76';
      chip.dataset.quickTool76 = k;
      const lbl = labelForTool(k);
      const desc = getLabToolDesc76(k);
      chip.title = desc ? lbl + ' — ' + desc : lbl;
      chip.innerHTML =
        getLabToolIconSvg76(k, 16) +
        '<span>' + escXml(lbl) + '</span>' +
        '<i class="lab-quick-star76" aria-hidden="true">★</i>';
      chip.onclick = () => open(k);
      row.append(chip);
    }
    box.append(head, row);
    shelves.append(box);
    root.append(shelves);
  }
  area.replaceChildren(root);
}
