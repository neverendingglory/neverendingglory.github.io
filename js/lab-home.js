'use strict';

// Keep the original buttons and data-mode values for hotkeys and saved projects.
function syncProductFamily() {
  const strip = document.getElementById('headerViewModes');
  if (!strip) return;
  const cardView = ['card-front','card-back','spread'].includes(ui.mode);
  const sealView = ['sticker','sticker-back'].includes(ui.mode);
  strip.dataset.family = cardView ? 'card' : sealView ? 'seal' : 'other';
  const front = document.getElementById('btnModeCardFront');
  front.textContent = pickLocaleLabel(cardView ?
    ['Card front','台紙表','卡片正面','卡片正面','카드 앞면','หน้าการ์ด'] :
    ['Card','台紙','卡片','卡片','카드','การ์ด']);
  const back = document.getElementById('btnModeStickerBack');
  back.textContent = pickLocaleLabel(['Seal back','シール裏','貼紙背面','贴纸背面','씰 뒷면','หลังสติกเกอร์']);
  const active = strip.querySelector('[data-mode="'+ui.mode+'"]');
  if (active && strip.clientWidth) {
    const r = active.getBoundingClientRect(), v = strip.getBoundingClientRect();
    if (r.x < v.x || r.right > v.right) strip.scrollLeft += r.x-v.x-(v.width-r.width)/2;
  }
}

// The index references the same tool IDs as the navigation rail.
// Each little two-ink print is self-contained and uses no external assets.
function renderLabHome63(area, nav, open) {
  const groups = [
    ['原画','Character workshop','キャラクター工房','角色工房','角色工房','캐릭터 공방','ออกแบบตัวละคร',
      'Builder|Artwork|Vectors|Layers|Cuts','#943724','#f7c274',
      '<path d="M60 37 54 9 76 27M105 27 127 9 120 37"/><path d="M90 22 121 33 116 61 90 77 64 61 59 33Z"/><path d="m67 39 16 6-8 5ZM113 39l-16 6 8 5ZM78 62Q90 53 102 62M90 32v18M72 58l5 11 3-9m28-2-5 11-3-9"/>'],
    ['装飾','Borders & seals','縁飾りと印','邊框與印章','边框与印章','테두리와 인장','กรอบและตรา',
      'Borders|Crests|Hanko|Kit themes','#203f52','#eacb84',
      '<circle cx="90" cy="44" r="34"/><circle cx="90" cy="44" r="30"/>'+Array.from({length:12},(_,i)=>'<ellipse cx="90" cy="26" rx="4" ry="11" transform="rotate('+i*30+' 90 44)"/>').join('')+'<circle cx="90" cy="44" r="6"/>'],
    ['文字','Lettering','文字組み','文字設計','文字设计','글자 디자인','ตัวอักษร',
      'Lettering|Series names|Layout check|Card fit','#415c43','#f5d595',
      '<g transform="rotate(-9 90 44)"><rect x="65" y="13" width="49" height="62"/><rect x="69" y="17" width="41" height="54"/><path d="M90 24v5m-14 7v-7h28v7M81 38h18l-9 8v15h-6m-8-13h28"/></g><path d="m121 52 18-34 5 3-18 34zM121 52q-8 4-7 14 11-4 12-11"/>'],
    ['色箔','Colour & foil','色と箔','色彩與箔','色彩与箔','색상과 박','สีและฟอยล์',
      'Colourways|Foil|Surfaces|Compare foils|Vintage print|Light table','#583952','#f0bb95',
      Array.from({length:7},(_,i)=>'<g transform="rotate('+(i-3)*21+' 90 69)"><rect x="81" y="13" width="18" height="60" rx="2" fill="'+['#ce5944','#d48c4d','#d5b86d','#598479','#426783','#766083','#be6a76'][i]+'"/><path d="M82 27h16M82 32h16"/></g>').join('')+'<circle cx="90" cy="68" r="3"/>'],
    ['包装','Packaging','包装と台紙','包裝','包装','포장','บรรจุภัณฑ์',
      'Bag Studio|Releases','#87512a','#ffe1a1',
      '<path d="m55 24 35-15 35 15v37L90 78 55 61ZM55 24l35 16 35-16M90 40v38M71 17l36 16v18l-7-1-6 7V38L60 22M62 51l16 7m-16 0 10 4"/>'],
    ['図鑑','Collections','コレクション','收藏','收藏','컬렉션','คอลเลกชัน',
      'Collections|Templates|Variations|Sticker album|Rarity|Favourites','#295959','#efda9f',
      '<path d="M90 26Q70 14 49 19V64Q70 59 90 72Q110 59 131 64V19Q110 14 90 26V72M56 27q14-2 26 4v24q-12-6-26-4ZM99 33l23-6M99 41l23-6M99 49l23-6M99 57l13-4"/><circle cx="69" cy="40" r="6"/>'],
    ['撮影','Photo studio','撮影スタジオ','攝影棚','摄影棚','촬영실','สตูดิโอถ่ายภาพ',
      'Mockups','#413d56','#f0c697',
      '<path d="M53 29h19l6-10h24l6 10h19v39H53zM58 23h9m45 13h7"/><circle cx="90" cy="48" r="17"/><circle cx="90" cy="48" r="12"/><path d="M83 47q1-6 7-6M133 12v14m-7-7h14"/>'],
    ['印刷','Print workshop','印刷工房','印刷工房','印刷工房','인쇄 공방','งานพิมพ์',
      'Print check|Print run|ICC proof','#753537','#f7d396',
      '<path d="M65 30V10h50v20M64 61H52V30h76v31h-12M61 48h58M67 48v29h46V48M75 57h30M75 64h21M60 38h7"/><circle cx="117" cy="38" r="2"/>']
  ];
  const root = document.createElement('div');
  root.className = 'rooms63';
  const heading = document.createElement('h2');
  heading.textContent = pickLocaleLabel(['Design Lab','デザイン工房','設計工房','设计工房','디자인 공방','ห้องออกแบบ']);
  const bar = document.createElement('div');
  bar.className = 'roomBar63';
  bar.append(heading);
  function link(key) {
    const source = nav.querySelector('[data-panel="'+key+'"]');
    const friendly = {
      Builder:['Character creator','キャラクター作成'], Mockups:['Photo studio','撮影スタジオ'],
      Releases:['Packaging generator','一括パッケージ作成'], Cuts:['Die-cut shapes','型抜き'],
      'ICC proof':['Print colour preview','印刷色の確認'], Surfaces:['Sticker material','シール素材'],
      Templates:['Templates','テンプレート'], 'Vintage print':['Vintage print','レトロ印刷'],
      'Sticker album':['Sticker album','シール図鑑']
    };
    const label = friendly[key]?.[STUDIO_LANGS.indexOf(studioLang)] || source.textContent;
    const button = makeLabButton(label, () => open(key));
    button.type = 'button';
    button.dataset.tool = key;
    return button;
  }
  for(const key of ['Search','Recent','History']) bar.append(link(key));
  root.append(bar);
  for (const [jp,en,ja,tw,zh,ko,th,keys,ink,gold,paths] of groups) {
    const tile = document.createElement('article');
    tile.dataset.room = keys;
    tile.style.setProperty('--room-ink',ink);
    const names = keys.split('|');
    const hero = link(names[0]);
    hero.className = 'roomArt63';
    const label = pickLocaleLabel([en,ja,tw,zh,ko,th]);
    hero.setAttribute('aria-label',label+' · '+hero.textContent);
    hero.innerHTML = '<svg aria-hidden="true" viewBox="0 0 180 88" fill="none" stroke="'+gold+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><circle cx="90" cy="44" r="39" fill="'+gold+'" fill-opacity=".08" stroke="none"/><path opacity=".45" stroke-width="1" d="M4 43h35m-22 5h26m98-5h35m-39 5h26"/>'+paths+'</svg><span lang="ja">'+jp+'</span>';
    const title = document.createElement('h3');
    title.textContent = label;
    if (studioLang !== 'ja') {
      const caption = document.createElement('small');
      caption.lang = 'ja';
      caption.textContent = ja;
      title.append(caption);
    }
    const links = document.createElement('div');
    for (const name of names) links.append(link(name));
    tile.append(hero,title,links);
    root.append(tile);
  }
  area.replaceChildren(root);
}
