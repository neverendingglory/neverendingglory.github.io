'use strict';

const desktopCreate = matchMedia('(min-width:1200px)');

function createCatalogueSwitch(host,id,choose) {
  const bar = document.createElement('div');
  bar.className = 'createCatalogueSwitch';
  bar.id = id;
  bar.setAttribute('role','group');
  host.prepend(bar);
  const buttons = [0,1].map(index => {
    const b = document.createElement('button');
    b.type = 'button';
    b.onclick = () => select(index);
    bar.append(b);
    return b;
  });
  let selected = 0;
  function select(index) {
    selected = buttons[index].disabled ? 0 : index;
    buttons.forEach((b,i) => b.setAttribute('aria-pressed',String(i === selected)));
    choose(selected);
  }
  function label(first,second,jp) {
    buttons.forEach((b,i) => {
      b.textContent = i ? second : first;
      b.dataset.jp = jp[i];
    });
  }
  function enableSecond(available) {
    buttons[1].disabled = !available;
    select(selected);
  }
  return {select,label,enableSecond};
}

// Page the existing buttons without mutating the selected effect or seal.
function createEffectPager(grid,size,onVisible) {
  const pager = document.createElement('div');
  pager.className = 'effectPager';
  pager.innerHTML = '<button type="button">‹</button><div class="sampleDots"></div><button type="button">›</button>';
  grid.after(pager);
  const [prev,dots,next] = pager.children;
  const items = [...grid.children], count = Math.ceil(items.length/size);
  const marks = Array.from({length:count},()=>dots.appendChild(document.createElement('i')));
  let page = 0, previous;
  function show(n) {
    page = (n+count)%count;
    items.forEach((b,i)=>{
      b.hidden = Math.floor(i/size)!==page;
      if (!b.hidden) onVisible?.(b,i);
    });
    marks.forEach((dot,i)=>dot.classList.toggle('current',i===page));
    dots.setAttribute('aria-label',(page+1)+' / '+count);
  }
  prev.onclick = () => show(page-1);
  next.onclick = () => show(page+1);
  function localize() {
    prev.setAttribute('aria-label',pickLocaleLabel(['Previous page','前のページ','上一頁','上一页','이전 페이지','หน้าก่อนหน้า']));
    next.setAttribute('aria-label',pickLocaleLabel(['Next page','次のページ','下一頁','下一页','다음 페이지','หน้าถัดไป']));
  }
  function sync(force = false) {
    const selected = items.findIndex(b=>b.getAttribute('aria-pressed')==='true');
    const key = ui.activeIdx+'/'+selected;
    if (force || previous !== key) show(Math.floor(Math.max(0,selected)/size));
    previous = key;
  }
  show(0);
  return {localize,sync};
}

function mountComicSound(host) {
  const panel = document.createElement('div');
  panel.id = 'createSound';
  panel.innerHTML = `<strong id="soundTitle"></strong>
    <div class="soundChoices" role="group" aria-labelledby="soundTitle"></div>
    <div class="soundPosition"><button type="button"></button><button type="button"></button><button type="button"></button></div>
    <label class="soundAngle soundSize"><span></span><input type="range" min="60" max="150" step="1"><output></output></label>
    <label class="soundAngle"><span></span><input type="range" min="-180" max="180" step="1"><output></output></label>`;
  host.append(panel);
  const choices = panel.querySelector('.soundChoices');
  const position = panel.querySelector('.soundPosition');
  const size = panel.querySelector('.soundSize');
  const scale = size.querySelector('input');
  const angle = panel.querySelector('.soundAngle:not(.soundSize)');
  const slider = angle.querySelector('input');
  function showSize(s) {
    const actual = Math.round(comicSoundPosition(s).scale*100);
    size.lastElementChild.value = actual+'%';
    scale.setAttribute('aria-valuetext',actual+'%');
  }
  slider.oninput = () => {
    stickers[ui.activeIdx].comicSoundAngle = +slider.value;
    showSize(stickers[ui.activeIdx]);
    angle.lastElementChild.value = slider.value+'°';
    renderStage();
  };
  slider.onchange = () => commitHistoryNow();
  scale.oninput = () => {
    stickers[ui.activeIdx].comicSoundScale = +scale.value;
    showSize(stickers[ui.activeIdx]);
    renderStage();
  };
  scale.onchange = slider.onchange;
  const [left,reset,right] = position.querySelectorAll('button');
  reset.onclick = () => apply({comicSoundX:null,comicSoundY:null,comicSoundAngle:0,comicSoundScale:100});
  function apply(patch) {
    if (historyDebounceTimer !== null) commitHistoryNow();
    Object.assign(stickers[ui.activeIdx],patch);
    syncAllControls();
    renderStage();
    commitHistoryNow();
  }
  for (const text of ['',...comicSounds]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.sound = text;
    button.textContent = text;
    if (text) button.lang = 'ja';
    button.onclick = () => apply({comicSound:text});
    choices.append(button);
  }
  const pages = createEffectPager(choices,6);
  function place(side) {
    const s = stickers[ui.activeIdx];
    const {x,y} = comicSoundPosition(s,side,555);
    apply({comicSoundX:x,comicSoundY:y});
  }
  left.onclick = () => place(149);
  right.onclick = () => place(851);
  function localize() {
    pages.localize();
    panel.firstElementChild.textContent = pickLocaleLabel(['Manga SFX','擬音','擬聲詞','拟声词','효과음','เสียงประกอบ']);
    size.firstElementChild.textContent = pickLocaleLabel(['Size','大きさ','大小','大小','크기','ขนาด']);
    reset.textContent = pickLocaleLabel(['Reset','初期化','重設','重置','초기화','รีเซ็ต']);
    angle.firstElementChild.textContent = pickLocaleLabel(['Rotation','回転','旋轉','旋转','회전','หมุน']);
    choices.firstChild.textContent = pickLocaleLabel(['None','なし','無','无','없음','ไม่มี']);
    left.textContent = '← '+pickLocaleLabel(['Left','左','左','左','왼쪽','ซ้าย']);
    right.textContent = pickLocaleLabel(['Right','右','右','右','오른쪽','ขวา'])+' →';
  }
  let sampleFont;
  function sync(s) {
    if (sampleFont !== s.kanjiFont || !choices.querySelector('svg')) {
      sampleFont = s.kanjiFont;
      const font = findFont(sampleFont,KANJI_FONTS);
      for (const b of choices.querySelectorAll('[lang=ja]')) {
        const text = b.dataset.sound;
        const inscription = {comicSound:text};
        b.setAttribute('aria-label',text);
        b.innerHTML = `<svg aria-hidden="true" viewBox="90 325 118 460">${renderTategakiLayer(inscription,font,'sound-'+(++pressSequence)+'-')}</svg>`;
      }
    }
    // A vertical inscription takes precedence over a manga callout.
    for (const b of choices.children) b.setAttribute('aria-pressed',String(b.dataset.sound === (s.comicSound || '')));
    pages.sync();
    position.hidden = size.hidden = angle.hidden = !s.comicSound;
    scale.value = s.comicSoundScale ?? 100;
    if (s.comicSound) showSize(s);
    slider.value = s.comicSoundAngle || 0;
    angle.lastElementChild.value = slider.value+'°';
  }
  return {panel,sync,localize,reveal:()=>pages.sync(true)};
}

function mountBackgroundEffects(host) {
  const panel = document.createElement('div');
  panel.id = 'createEffects';
  panel.innerHTML = '<header><strong id="effectsTitle"></strong><button type="button" data-effect="none"></button></header>' +
    '<div class="effectGrid" role="group" aria-labelledby="effectsTitle"></div>' +
    '<div class="effectSettings"><label><span></span><input type="color"></label>' +
    '<label><span></span><output></output><input type="range" min="5" max="100"></label></div>';
  host.append(panel);
  const sound = mountComicSound(host);
  const tabs = createCatalogueSwitch(host,'foilSubjects',index => {
    panel.hidden = index === 1;
    sound.panel.hidden = index === 0;
  });
  tabs.select(0);
  const grid = panel.querySelector('.effectGrid');
  const none = panel.querySelector('[data-effect=none]');
  none.innerHTML = '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3"><circle cx="32" cy="32" r="24"/><path d="M15 49L49 15"/></svg><span></span>';
  grid.append(none);
  const settings = panel.querySelector('.effectSettings');
  const [colour,opacity] = settings.querySelectorAll('input');
  const value = settings.querySelector('output');
  // Define the selected stock once and reuse it beneath each pattern.
  const stock = document.createElementNS('http://www.w3.org/2000/svg','svg');
  stock.setAttribute('width','0');
  stock.setAttribute('height','0');
  stock.style.position = 'absolute';
  stock.setAttribute('aria-hidden','true');
  panel.prepend(stock);
  let stockKey;
  const icons = backgroundPatternIcons();
  // Use the tapered tips of the printed speedlines, distinct from full rays.
  for (const key of ['speedlines','rays']) {
    const speed = key === 'speedlines';
    const count = speed ? 28 : 16;
    icons[key] = Array.from({length:count},(_,i) =>
      '<path transform="rotate(' + (i*360/count) + ' 32 32)" d="' +
      (speed ? 'M32 '+(i%2 ? 17 : 21)+' L29 -16 H35 Z' : 'M32 32 L27 -16 H37 Z')+'"/>').join('');
  }
  const names = {
    speedlines:['Speedlines','集中線'],rays:['Sunburst','旭光'],halftone:['Halftone','網点'],
    rings:['Rings','同心円'],stripes:['Stripes','縞'],seigaiha:['Waves','青海波']
  };
  for (const [key,motif] of Object.entries(surfaceMotifs)) names[key] = motif.labels;
  for (const key of Object.keys(names)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.effect = key;
    b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 64 64" fill="currentColor"><use href="#effectStock" width="64" height="64"/><g opacity=".78">'+icons[key]+'</g></svg><span></span>';
    grid.append(b);
  }
  const pages = createEffectPager(grid,9);
  function localize() {
    pages.localize();
    sound.localize();
    const fxTitle = pickLocaleLabel(['Background FX','背景効果','背景效果','背景效果','배경 효과','เอฟเฟกต์พื้นหลัง']);
    panel.querySelector('strong').textContent = fxTitle;
    tabs.label(fxTitle,sound.panel.firstElementChild.textContent,['背景効果','擬音']);
    none.lastElementChild.textContent = pickEnJa('None','なし');
    colour.previousElementSibling.textContent = pickEnJa('Colour','色');
    value.previousElementSibling.textContent = pickEnJa('Opacity','不透明度');
    const options = labEl('sCenterFillPattern').options;
    for (const b of grid.children) {
      if (b === none) continue;
      const key = b.dataset.effect;
      const label = surfaceMotifs[key] ? pickLocaleLabel(names[key]) : pickEnJa(...names[key]);
      b.lastElementChild.textContent = label;
      if (surfaceMotifs[key]) {
        const option = [...options].find(opt => opt.value === key);
        if (option) option.textContent = label;
      }
    }
  }
  // Shuffles use pattern fills. Some collections use the separate Showa overlay.
  function current(s) {
    return s.centerFillMode === 'pattern' ? s.centerFillPattern || 'rays' : s.starburstMode || 'none';
  }
  function sync(s) {
    tabs.enableSecond(!s.tategakiSide || s.tategakiSide === 'none');
    sound.sync(s);
    const nextStock = JSON.stringify([s.backdrop, s.holoStyle, ...foilSampleSignature(s)]);
    if (nextStock !== stockKey) {
      stockKey = nextStock;
      const sample = s.backdrop === 'holo' ? buildFoilSampleSvg97(s,'effect-preview-') :
        `<rect width="1000" height="1000" fill="${s.backdrop === 'black' ? '#191717' : '#fff'}"/>`;
      stock.innerHTML = `<defs><symbol id="effectStock" viewBox="0 0 1000 1000">${sample}</symbol></defs>`;
      grid.classList.toggle('darkStock',s.backdrop === 'black');
    }
    const key = current(s);
    for (const b of panel.querySelectorAll('[data-effect]'))
      b.setAttribute('aria-pressed',String(b.dataset.effect === key));
    pages.sync();
    settings.hidden = key === 'none';
    const pattern = s.centerFillMode === 'pattern';
    colour.value = pattern ? s.centerFillCol || '#111114' : s.starburstCol || '#ffffff';
    opacity.value = pattern ? s.centerFillOp ?? 85 : s.starburstOp ?? 22;
    value.value = opacity.value + '%';
  }
  panel.onclick = e => {
    const key = e.target.closest('[data-effect]')?.dataset.effect;
    const s = stickers[ui.activeIdx];
    if (!key || current(s) === key) return;
    if (historyDebounceTimer !== null) commitHistoryNow();
    if (key === 'none') {
      if (s.centerFillMode === 'pattern') s.centerFillMode = 'none';
    } else {
      s.centerFillMode = 'pattern';
      s.centerFillPattern = key;
    }
    s.starburstMode = 'none';
    syncAllControls();
    renderStage();
    commitHistoryNow();
  };
  for (const input of [colour,opacity]) {
    input.oninput = () => {
      const pattern = stickers[ui.activeIdx].centerFillMode === 'pattern';
      const source = labEl((pattern ? 'sCenterFill' : 'sStarburst') + (input === colour ? 'Col' : 'Op'));
      source.value = input.value;
      source.dispatchEvent(new Event('input',{bubbles:true}));
      value.value = opacity.value + '%';
    };
    input.onchange = () => commitHistoryNow();
  }
  return {localize,sync,reveal(el) {tabs.select(sound.panel.contains(el) ? 1 : 0);},openSound() {tabs.select(1);sound.reveal();}};
}

function mountCreatureColours(group) {
  const list = document.createElement('div');
  list.id = 'creatureColours';
  list.setAttribute('role','group');
  list.setAttribute('aria-labelledby','appearanceTitle');
  group.prepend(list);
  const custom = document.createElement('div');
  custom.id = 'createCustomCreatureInks';
  custom.innerHTML = '<div class="customCreatureHeader"><strong></strong><button type="button"></button></div><div class="customCreatureSwatches"></div>';
  list.after(custom);
  const fields = custom.querySelector('.customCreatureSwatches');
  const random = custom.querySelector('button');
  const labels = [['Ink','墨'],['Shadow','影'],['Midtone','中間色'],['Light','明色'],['Highlight','光'],['Paper light','白']];
  const inputs = labels.map(() => {
    const label = document.createElement('label');
    label.innerHTML = '<span></span><input type="color">';
    fields.append(label);
    const input = label.lastElementChild;
    input.onchange = () => apply('custom', inputs.map(i => i.value));
    return input;
  });
  const wheel = mountInkWheel(fields,true);
  const done = document.createElement('button');
  done.type = 'button';
  done.className = 'inkDone';
  wheel.host.querySelector('.inkTools').append(done);
  done.onclick = () => {
    const active = fields.querySelector('[aria-pressed=true]');
    wheel.host.hidden = true;
    wheel.sync();
    active?.focus({preventScroll:true});
  };
  wheel.host.addEventListener('keydown',e => {
    if (e.key === 'Escape' && e.target.tagName !== 'INPUT') done.click();
  });
  random.onclick = () => {
    const hue = Math.random() * 360;
    const colours = [8,20,38,57,76,96].map((l,i) => {
      const a = (i === 5 ? 0.12 : 0.65) * Math.min(l/100,1-l/100);
      const channel = n => { const k = (n+hue/30)%12; return Math.round(255*(l/100-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0'); };
      return '#'+channel(0)+channel(8)+channel(4);
    });
    apply('custom',colours);
  };

  const variants = {none:['Original','元の色',[]], ...creatureInks};
  const buttons = new Map();
  let originalInks, cached, generation = 0, request = 0;
  function artKey(s) {
    // Grade and cleanup change thumbnails. Moving or scaling the seal does not.
    return JSON.stringify([s.artEditedAssetId,s.artRawAssetId,s.artBgMode,s.artBgColor,s.artBgTol,
      s.artDefringe,s.artRemoveIslands,s.artAutoTrim,s.artOutlineW,s.artOutlineSmooth,
      s.artOutlineCol,s.artHue,s.artTemp,s.artVibrance,s.artContrast]);
  }
  function swatches(button,colours) {
    button.querySelector('.creatureSwatches').replaceChildren(...colours.map(colour => {
      const chip = document.createElement('i');
      chip.style.backgroundColor = colour;
      return chip;
    }));
  }
  async function apply(key, colours = null) {
    const s = stickers[ui.activeIdx];
    const id = ++request;
    if ((s.artVinylFilter || 'none') === key && key !== 'custom') {
      list.removeAttribute('aria-busy');
      return;
    }
    const draft = {...s,artVinylFilter:key,artCustomInks:key === 'custom' ? colours.slice() : null};
    const previous = s.artCleanAssetId;
    list.setAttribute('aria-busy','true');
    try {
      const result = await processHeadArt(draft);
      if (id !== request || !list.isConnected || stickers[ui.activeIdx] !== s ||
          previous !== s.artCleanAssetId || artKey(s) !== artKey(draft)) return;
      if (!result || (key !== 'none' && result === getStickerSourceArtUrl(s))) {
        toast(pickEnJa('Unable to recolour this artwork','この画像の色を変更できません'));
        return;
      }
      if (historyDebounceTimer !== null) commitHistoryNow();
      s.artVinylFilter = key;
      s.artCustomInks = draft.artCustomInks;
      s.artCleanAssetId = draft.artCleanAssetId;
      s.headBoundsCache = draft.headBoundsCache;
      syncAllControls();
      renderStage();
      commitHistoryNow();
      sync(s);
    } finally {
      if (id === request) list.removeAttribute('aria-busy');
    }
  }
  for (const [key,[,,colours]] of Object.entries(variants)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.variation = key;
    b.innerHTML = '<img alt=""><strong></strong><span class="creatureSwatches" aria-hidden="true"></span>';
    swatches(b,colours);
    b.onclick = () => { wheel.host.hidden = true; wheel.sync(); apply(key); };
    buttons.set(key,b);
    list.append(b);
  }
  async function preview(s,seq) {
    for (const [key,b] of buttons) {
      const draft = {...s,artVinylFilter:key};
      const url = await processHeadArt(draft,true);
      if (seq !== generation || !list.isConnected) return;
      if (!url) continue;
      b.firstElementChild.src = url;
      b.disabled = false;
      if (key === 'none') {
        const palette = await samplePaletteFromHead(url,true);
          if (seq !== generation) return;
          originalInks = palette?.inks;
          swatches(b,originalInks || []);
          sync(stickers[ui.activeIdx]);
      }
    }
  }
  function sync(s) {
    const src = getStickerSourceArtUrl(s);
    const signature = src && artKey(s);
    const active = s.artVinylFilter === 'custom';
    const palette = active && Array.isArray(s.artCustomInks) && s.artCustomInks.length === 6 ? s.artCustomInks : (creatureInks[s.artVinylFilter]?.[2] || originalInks || creatureInks.aizome[2]);
    custom.hidden = !src;
    custom.querySelector('strong').textContent = active ? pickEnJa('Custom colours · Active','カスタム色・適用中') : pickEnJa('Custom colours','カスタム色');
    random.textContent = pickEnJa('Randomise','ランダム');
    inputs.forEach((input,i) => {
      fields.children[i].querySelector('span').textContent = pickEnJa(...labels[i]);
      if (input.value !== palette[i]) input.value = palette[i];
    });
    done.textContent = pickLocaleLabel(['Done','完了','完成','完成','완료','เสร็จ']);
    wheel.localize();
    for (const [key,b] of buttons) {
      b.title = b.querySelector('strong').textContent = pickEnJa(variants[key][0],variants[key][1]);
      b.setAttribute('aria-pressed',String(key === (s.artVinylFilter || 'none')));
    }
    if (signature === cached) return;
    cached = signature;
    originalInks = null;
    generation++;
    list.hidden = !src;
    if (!src) return;
    for (const b of buttons.values()) {
      b.disabled = true;
      b.firstElementChild.removeAttribute('src');
    }
    preview({...s},generation);
  }
  return sync;
}

function mountNameColours(group) {
  const nav = document.createElement('div');
  nav.id = 'colourSubjects';
  nav.setAttribute('role','group');
  nav.setAttribute('aria-labelledby','appearanceTitle');
  nav.innerHTML = '<button type="button"></button><button type="button"></button>';

  const [creature,lettering] = nav.children;
  creature.dataset.jp = '怪獣';
  lettering.dataset.jp = '文字';
  const panel = document.createElement('div');
  panel.id = 'nameColours';
  panel.innerHTML = '<div class="letteringHeader"><strong></strong></div><div class="nameFinishes"></div><div class="nameInks"></div>' +
    '<button id="matchCreatureInks" type="button"></button><button id="resetNameInks" type="button"></button>';
  group.append(panel);
  const finishes = {
    solid:['Solid','単色'],gradient:['Gradient','グラデーション'],chrome:['Chrome','クローム'],
    gold:['Gold','金'],sunset:['Sunset','夕焼け'],rainbow:['Rainbow','虹'], ...comicFinishes
  };
  const fields = {titleInk1:['Fill','塗り'],titleInk2:['Bottom','下'],titleTrimInk:['Outline','縁取り']};
  const match = panel.querySelector('#matchCreatureInks');
  const reset = panel.querySelector('#resetNameInks');
  const presets = panel.querySelector('.nameFinishes');
  const inputs = panel.querySelector('.nameInks');
  const letters = document.createElement('div');
  letters.className = 'popLetters';
  inputs.after(letters);
  let cache = '';
  function change(patch, live = false) {
    if (!live && historyDebounceTimer !== null) commitHistoryNow();
    Object.assign(stickers[ui.activeIdx],patch);
    syncAllControls();
    renderStage();
    if (live) scheduleHistoryCommit();
    else commitHistoryNow();
  }
  for (const key of Object.keys(finishes)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.finish = key;
    b.onclick = () => change({titleFill:key,
      ...(Object.hasOwn(comicFinishes,key) ? {titleTrimInk:null} : {})});
    presets.append(b);
  }
  for (const field of Object.keys(fields)) {
    const label = document.createElement('label');
    label.innerHTML = '<span></span><input type="color">';
    const input = label.lastElementChild;
    input.id = 'create-' + field;
    input.oninput = () => change({[field]:input.value},true);
    input.onchange = () => commitHistoryNow();
    inputs.append(label);
  }
  const wheel = mountInkWheel(letters,true,inputs.firstElementChild.lastElementChild);
  const done = document.createElement('button');
  done.type = 'button';
  done.className = 'inkDone';
  wheel.host.querySelector('.inkTools').append(done);
  let selectedInk;
  function closeWheel() {
    wheel.host.hidden = true;
    selectedInk?.classList.remove('editingInk');
    selectedInk = null;
  }
  done.onclick = () => {
    const input = selectedInk;
    closeWheel();
    input?.focus({preventScroll:true});
  };
  panel.addEventListener('click',e => {
    const input = e.target;
    if (!input.matches('.nameInks input,.popLetters input')) return;
    e.preventDefault();
    if (selectedInk === input) return closeWheel();
    closeWheel();
    selectedInk = input;
    input.classList.add('editingInk');
    wheel.open(input);
  });
  panel.addEventListener('keydown',e => {
    if (e.key === 'Escape' && selectedInk && e.target !== wheel.host.querySelector('input')) done.click();
  });
  match.onclick = async () => {
    const s = stickers[ui.activeIdx], url = getStickerArtUrl(s);
    if (!url) return;
    match.disabled = true;
    try {
      const pal = await samplePaletteFromHead(url);
      if (!group.isConnected || s !== stickers[ui.activeIdx] || url !== getStickerArtUrl(s)) return;
      if (!pal) return toast(pickEnJa('Could not sample this artwork','色を取得できません'));
      change({titleFill:'gradient',titleInk1:pal.col1,titleInk2:pal.col2,titleTrimInk:pal.gold});
    } finally {
      match.disabled = !getStickerArtUrl(stickers[ui.activeIdx]);
    }
  };
  reset.onclick = () => change({titleInk1:null,titleInk2:null,titleTrimInk:null,letterInks:null});
  function choose(text) {
    if (!text) closeWheel();
    group.classList.toggle('editingName',text);
    panel.hidden = !text;
    creature.setAttribute('aria-pressed',String(!text));
    lettering.setAttribute('aria-pressed',String(text));
    if (text) sync(stickers[ui.activeIdx]);
  }
  creature.onclick = () => choose(false);
  lettering.onclick = () => choose(true);
  function sync(s) {
    creature.textContent = pickEnJa('Creature','キャラクター');
    lettering.textContent = pickEnJa('Lettering','文字');
    if (panel.hidden) return;
    panel.querySelector('.letteringHeader strong').textContent = pickLocaleLabel(['Lettering style','文字スタイル','字體樣式','字体样式','글자 스타일','รูปแบบตัวอักษร']);
    const inks = sealTitleInks(s);
    const mode = s.titleFill;
    match.textContent = pickEnJa('Match creature colours','イラストに合わせる');
    match.disabled = !getStickerArtUrl(s);
    reset.textContent = pickEnJa('Use design inks','デザインの色に戻す');
    reset.hidden = !(s.titleInk1 || s.titleInk2 || s.titleTrimInk || (mode==='pop' && s.letterInks));
    Array.from(inputs.children).forEach((label,i) => {
      label.hidden = i===0 ? !['solid','gradient','chrome','comic','showa','manga'].includes(mode) :
        i===1 && !['gradient','chrome'].includes(mode);
      label.firstElementChild.textContent = i === 0 && ['gradient','chrome'].includes(mode) ? pickEnJa('Top','上') : pickEnJa(...Object.values(fields)[i]);
      const input = label.lastElementChild;
      const colour = [inks.col1,inks.col2,inks.gold][i];
      if (input.value !== colour) input.value = colour;
    });
    const name = normalizeHalfwidthKana98(s.titleText || 'TOY');
    letters.hidden = mode !== 'pop';
    if (!letters.hidden) {
      if (letters.dataset.name !== name) {
        letters.dataset.name = name;
        letters.replaceChildren();
        Array.from(name).forEach((ch,i) => {
          if (!ch.trim()) return;
          const label = document.createElement('label');
          const picker = document.createElement('input');
          picker.type = 'color';
          picker.dataset.index = i;
          picker.setAttribute('aria-label', (i+1)+' · '+ch);
          picker.oninput = () => {
            const current = stickers[ui.activeIdx].letterInks;
            const letterInks = Array.isArray(current) ? current.slice() : [];
            letterInks[i] = picker.value;
            change({letterInks},true);
          };
          picker.onchange = () => commitHistoryNow();
          label.append(ch,picker);
          letters.append(label);
        });
      }
      for (const picker of letters.querySelectorAll('input')) {
        const colour = letterInk(s,+picker.dataset.index);
        if (picker.value !== colour) picker.value = colour;
      }
    }
    if (selectedInk && (!panel.contains(selectedInk) || selectedInk.closest('[hidden]'))) closeWheel();
    if (selectedInk) wheel.localize();
    const signature = JSON.stringify([name,s.titleFont,inks,s.shadow,s.letterInks,studioLang]);
    if (signature === cache) return;
    cache = signature;
    const font = findFont(s.titleFont,TITLE_FONTS);
    const measure = document.createElement('canvas').getContext('2d');
    measure.font = font.weight + ' 38px ' + JSON.stringify(font.family);
    const size = 38 * Math.min(1,168 / Math.max(1,measure.measureText(name).width));
    for (const button of presets.children) {
      const key = button.dataset.finish;
      const id = 'createInk-' + key;
      const axis = key === 'rainbow' ? 'x2="100%" y2="0%"' : 'x2="0%" y2="100%"';
      const comic = Object.hasOwn(comicFinishes,key);
      const trim = comic && mode !== key ? '#100e15' : inks.gold;
      const stops = sealTitleStops({...inks,titleFill:key});
      const face = key === 'pop' ? popLettering(name,s) : escXml(name);
      const transform = key === 'manga' ? 'translate(4 0) skewX(-9)' : '';
      const offsets = key === 'showa' ? ' dy="2 -3 2 -2" rotate="-3 2 -2 3"' : '';
      button.setAttribute('aria-pressed',String(mode === key));
      button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 184 54"><defs><linearGradient id="'+id+'" '+axis+'>'+stops+'</linearGradient></defs>' +
        '<g transform="'+transform+'" text-anchor="middle" stroke-linejoin="round" paint-order="stroke fill" font-size="'+size+'" font-weight="'+escXml(String(font.weight))+'">' +
        '<text '+offsets+' x="92" y="40" stroke="'+escXml(comic ? '#100e15' : s.shadow)+'" stroke-width="7">'+escXml(name)+'</text>' +
        '<text '+offsets+' x="92" y="37" stroke="'+escXml(trim)+'" stroke-width="'+(comic ? 6 : 4)+'" fill="url(#'+id+')">'+face+'</text></g></svg>' +
        '<span>'+(comic ? pickLocaleLabel(finishes[key]) : pickEnJa(...finishes[key]))+'</span>';
      button.querySelector('g').style.fontFamily = JSON.stringify(font.family);
    }
  }
  choose(false);
  return {sync,nav,panel,choose};
}

function mountBorderFinishes(host, getActive, syncWheel) {
  const slots = {'create-sGold':'gold','create-sAccent':'accent','create-cornerInk':'cornerInk',
    'create-cornerAccent':'cornerAccent','create-sCornerInlayCol':'cornerInlayCol'};
  const root = document.createElement('div');
  root.className = 'borderFinishes';
  root.innerHTML = `<div class="finishModes"></div>
    <div class="finishBlend" hidden>
      <div class="finishProof"></div>
      <div class="finishStops"><button type="button"></button><button type="button"></button></div>
      <strong></strong><div class="finishDirections"></div>
    </div><div class="finishPresets" hidden></div>`;
  host.before(root);
  const [modes,blend,presets] = root.children;
  const directions = blend.lastElementChild;
  const stops = [...blend.querySelectorAll('.finishStops button')];
  let endpoint = 0, lastSlot;
  const key = () => slots[getActive().id];
  const read = () => borderFinish(stickers[ui.activeIdx],key());
  function swatch(f) {
    return 'linear-gradient('+[90,135,180,225][f.dir]+'deg,'+borderStops(f).join(',')+')';
  }
  function change(value,live=false) {
    const s = stickers[ui.activeIdx], slot = key();
    if (!live && historyDebounceTimer !== null) commitHistoryNow();
    const next = {...s.borderFinishes};
    if (value) next[slot] = value;
    else delete next[slot];
    if (slot === 'gold') s.borderFill = 'solid';
    if (slot === 'cornerInlayCol' && value && !s.cornerInlay) {
      s.cornerInlayCol = getActive().value;
      s.cornerInlay = true;
    }
    if (Object.keys(next).length) s.borderFinishes = next;
    else s.borderFinishes = null;
    if (live) window.syncCreatePane();
    else syncAllControls();
    renderStage();
    if (live) scheduleHistoryCommit();
    else commitHistoryNow();
  }
  const add = (parent,handler) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.onclick = handler;
    parent.append(b);
    return b;
  };
  const labels = [
    ['Solid','単色','單色','纯色','단색','สีเดียว'],
    ['Gradient','グラデーション','漸層','渐变','그라데이션','ไล่สี'],
    ['Rainbow','虹色','彩虹','彩虹','무지개','รุ้ง']
  ];
  const mode = f => !f ? 0 : f.preset ? 2 : 1;
  labels.forEach((_,i)=>add(modes,()=>{
    if (mode(read()) === i) return;
    const from = getActive().value;
    change(i===0 ? null : i===1 ? {from,to:from==='#27375c' ? '#eac568' : '#27375c',dir:1} : {preset:'nishiki'});
  }));
  stops.forEach((button,i)=>{
    button.onclick = () => { endpoint = i; syncWheel(); };
  });
  ['→','↘','↓','↙'].forEach((arrow,dir)=>{
    add(directions,()=>{ if (read()?.dir !== dir) change({...read(),dir}); }).textContent = arrow;
  });
  for (const [preset,[jp,en]] of Object.entries(borderRamps)) {
    const b = add(presets,()=>{ if (read()?.preset !== preset) change({preset}); });
    b.dataset.preset = preset;
    b.textContent = jp+' · '+en;
    b.style.setProperty('--ramp',swatch({preset,dir:1}));
  }
  function localize() {
    const t = pickLocaleLabel;
    labels.forEach((names,i)=>{
      const b = modes.children[i];
      b.textContent = t(names);
      b.dataset.jp = ['単色','ぼかし','虹色'][i];
    });
    stops[0].textContent = t(['Start','始点','起點','起点','시작','เริ่ม']);
    stops[1].textContent = t(['End','終点','終點','终点','끝','สิ้นสุด']);
    blend.querySelector('strong').textContent = t(['Direction','方向','方向','方向','방향','ทิศทาง']);
    [...directions.children].forEach((b,i)=>b.setAttribute('aria-label',t([
      ['Right','右','向右','向右','오른쪽','ขวา'],['Down right','右下','右下','右下','오른쪽 아래','ขวาล่าง'],
      ['Down','下','向下','向下','아래','ลง'],['Down left','左下','左下','左下','왼쪽 아래','ซ้ายล่าง']
    ][i])));
  }
  function sync() {
    const f = read(), selected = mode(f);
    if (lastSlot !== key() || selected !== 1) endpoint = 0;
    lastSlot = key();
    host.hidden = selected === 2;
    blend.hidden = selected !== 1;
    presets.hidden = selected !== 2;
    [...modes.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
    if (selected === 1) {
      blend.firstElementChild.style.background = swatch(f);
      stops.forEach((button,i)=>{
        button.value = (i ? f.to : f.from).toLowerCase();
        button.style.setProperty('--stop-ink',button.value);
        button.setAttribute('aria-pressed',String(i===endpoint));
      });
      [...directions.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===f.dir)));
    }
    for (const b of presets.children) b.setAttribute('aria-pressed',String(b.dataset.preset===f?.preset));
  }
  return {localize,sync,
    stop: () => blend.hidden ? null : stops[endpoint],
    setStop(value) {
      change({...read(),[endpoint ? 'to' : 'from']:value},true);
    },
    ink(input) {
      const f = borderFinish(stickers[ui.activeIdx],slots[input.id]);
      return f ? swatch(f) : input.value;
    }
  };
}

// PCCS-inspired tone families for the screen. These are curated RGB inks,
// not calibrated print values. Each column follows the same 24 hue positions.
function mountInkWheel(inks,creature = false,existingInput = null) {
  const tones = [
    ['Vivid','鮮やか','鮮明','鲜明','선명','สด'],
    ['Soft','柔らか','柔和','柔和','부드러운','นุ่ม'],
    ['Dull','鈍い','灰調','灰调','탁한','หม่น'],
    ['Deep','深い','濃郁','浓郁','깊은','เข้ม'],
    ['Dark','暗い','暗色','暗色','어두운','มืด'],
    ['Pale','淡い','淡色','淡色','옅은','อ่อน']
  ];
  const rows = [
    'Ginsyu e73822 df5541 a95d50 a22d21 5b2926 f4b5a8',
    'Benihi f4571e e77744 b27050 b2461d 69341f fac3a5',
    'Kincha f88112 ed9541 b58152 b35d16 6a411f facd9f',
    'Yamabuki ffae00 efb14b b78b4f b57612 715020 f9d99d',
    'Kariyasu f9cf15 eac568 b49b5e aa831c 695925 f5e4ac',
    'Nanohana f4e322 e1d44e aaa35d 99951b 5f5b25 f2eab1',
    'Hiwa bccd19 b4c253 929752 7a8a18 4d5626 e4e9ae',
    'Moegi 84b929 91af56 788a51 557b1a 364a23 d3e5ad',
    'Tokiwa 39a341 64a363 5b7f57 2d6e32 244528 bddfba',
    'Midori 009456 43996c 497b60 11683b 1a402e a7ddbf',
    'Aotake 009c79 429d87 48796c 0d6755 153f36 a7dfd2',
    'Asagi 009ba1 45969d 497479 0e656c 163e42 aadbdd',
    'Onando 0087ad 42889c 456c78 105572 173548 a7d4df',
    'Hanada 0071bc 487da8 49687f 144b7b 19324c b1cee6',
    'Ruri 2454b6 536fa8 535f7c 203e80 1c2a4a bac9e8',
    'Kikyo 4d41ab 6c68a3 605b7b 3c3578 292344 c9c5e5',
    'Sumire 7735ac 8863a2 715878 582b75 382046 d9bfe6',
    'Murasaki 98369e 985d97 7a5573 6b276c 41203f e1badd',
    'Botan bd2487 ae5488 86516c 852163 501e3b eab4d4',
    'Tsutsuji d72274 c85580 965569 971853 561d35 f0b3ca',
    'Kohbai e32761 d85b78 a05866 a21d44 5e1f32 f6b9c6',
    'Kurenai d71644 c8435c 984e59 921432 571d2b f4aebb',
    'Akabeni d52332 c5454c 994d50 941f27 571f24 f4b3b6',
    'Shinsyu e8322a d74a42 a8524c 9e261e 5e2522 f6b1aa'
  ];
  const names = new Map(JAPAN_INKS.map(([jp,en,hex]) => [en,{label:jp+' · '+en,hex:hex.toLowerCase()}]));
  const greys = ['#262525','#505459','#99988f','#d1cabd','#f2ebdc'];
  const palette = rows.map(row => {
    const [name,...hexes] = row.split(' ');
    const ink = names.get(name);
    return {name:ink.label,reference:ink.hex, inks:hexes.map(h => {
      const tint = hexToRgb74(h).map((v,i) => Math.round(v*.45+[250,244,229][i]*.55).toString(16).padStart(2,'0')).join('');
      return ['#'+h,'#'+tint];
    })};
  });
  const host = document.createElement('div');
  host.className = 'borderWheel';
  host.hidden = creature;
  host.innerHTML = `<svg class="inkDisc" viewBox="-101 -101 202 202" role="group">
    <circle r="99" fill="none" stroke="currentColor"/>
    <circle r="67" fill="none" stroke="currentColor" stroke-width=".7"/>
    <g class="inkRings"></g>
    <circle class="inkSeal" r="37" stroke="currentColor"/>
    <g class="inkCrest" fill="none" stroke="currentColor" stroke-width=".7">
      <circle r="33"/><circle r="27"/><circle r="5"/>
    </g>
    <circle class="inkMarker" r="6" fill="none" stroke="white" stroke-width="2.2"/>
  </svg>
  <div class="inkTones"></div><div class="greyTitle"></div><div class="inkGreys" role="group"></div>
  <output class="inkName"></output>
  <div class="inkTools"><label>HEX <input type="text" spellcheck="false" maxlength="7"></label>
  <button type="button" hidden></button></div>`;
  inks.after(host);
  const disc = host.firstChild, rings = disc.querySelector('.inkRings');
  const marker = disc.querySelector('.inkMarker'), centre = disc.querySelector('.inkSeal');
  const chips = host.querySelector('.inkTones'), strip = host.querySelector('.inkGreys');
  const name = host.querySelector('output');
  const hex = host.querySelector('input'), drop = host.querySelector('.inkTools button');
  const controls = (existingInput ? [] : [...inks.querySelectorAll('input')]).map(input => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'wheelSwatch';
    const label = input.parentNode;
    const control = document.createElement('div');
    label.before(control);
    control.append(button,label);
    button.append(label.querySelector('span'));
    label.hidden = true;
    button.onclick = () => {
      if (creature) host.hidden = active === input && !host.hidden;
      active = input;
      sync();
    };
    return {button,input};
  });
  const corner = existingInput || controls[1].input;
  let active = existingInput || controls[0].input, tone = 1, hue = 4, layer = 0;
  let renderedTone, current, owner, dragging = false;
  const finishes = creature ? null : mountBorderFinishes(host,()=>active,sync);
  const targetInk = () => finishes?.stop() || active;
  const matched = new Map();
  const point = (angle,r) => [Math.sin(angle*Math.PI/180)*r,-Math.cos(angle*Math.PI/180)*r];
  const sector = (r,R) => `M${point(-7.5,R)} A${R} ${R} 0 0 1 ${point(7.5,R)} L${point(7.5,r)} A${r} ${r} 0 0 0 ${point(-7.5,r)} Z`;
  rings.innerHTML = palette.map((item,i) => {
    item.inks.forEach((pair,t) => pair.forEach((ink,l) => matched.set(ink,[i,t,l])));
    return [[70,96],[43,61]].map(([r,R],l) =>
      `<path d="${sector(r,R)}" transform="rotate(${15*i})" data-hue="${i}" data-layer="${l}" role="button" tabindex="-1"/>`).join('');
  }).join('');
  disc.querySelector('.inkCrest').insertAdjacentHTML('beforeend',Array.from({length:12},(_,i) =>
    `<path transform="rotate(${30*i})" d="M-7 -32V-29H4V-31H0M7 -32V-26"/>`).join(''));
  function button(parent,handler) {
    const b = document.createElement('button');
    b.type = 'button';
    b.onclick = handler;
    parent.append(b);
    return b;
  }
  tones.forEach((labels,t) => button(chips,() => {
    if (tone === t) return;
    tone = t;
    if (hexToHsl4236(current).s > 8 && !greys.includes(current)) apply(palette[hue].inks[tone][layer],true);
    else paint();
  }));
  greys.forEach(value => {
    const b = button(strip,() => { active = corner; apply(value,true); });
    b.style.backgroundColor = value;
  });
  function paint() {
    if (renderedTone !== tone) {
      renderedTone = tone;
      [...chips.children].forEach((b,i) => b.setAttribute('aria-pressed',String(i===tone)));
      for (const path of rings.children) {
        const item = palette[path.dataset.hue], value = item.inks[tone][path.dataset.layer];
        path.setAttribute('fill',value);
        path.setAttribute('aria-label',item.name+' '+value);
      }
    }
    const selected = matched.get(current);
    const nearest = selected ? null : findClosestJapaneseInk74(current);
    const reference = selected ? palette[hue].reference : nearest.hex.toLowerCase();
    const label = selected ? palette[hue].name : nearest.jp+' · '+nearest.en;
    name.textContent = (reference === current ? '' : '≈ ')+label;
    name.title = label+' · '+reference.toUpperCase();
    centre.setAttribute('fill',current);
    const [x,y] = point(hue*15,layer ? 52 : 83);
    marker.setAttribute('cx',x);
    marker.setAttribute('cy',y);
    marker.style.display = selected ? '' : 'none';
    if (!rings.contains(document.activeElement)) {
      rings.querySelector('[tabindex="0"]')?.setAttribute('tabindex','-1');
      rings.children[hue*2+layer].setAttribute('tabindex','0');
    }
  }
  function sync() {
    if (active.disabled) active = controls.find(item => !item.input.disabled).input;
    finishes?.sync();
    for (const {button,input} of controls) {
      button.style.setProperty('--ink',finishes ? finishes.ink(input) : input.value);
      button.disabled = input.disabled;
      button.setAttribute('aria-pressed',String(input===active && (!creature || !host.hidden)));
    }
    strip.hidden = creature || corner.disabled || (active !== corner &&
      (!!finishes.stop() || !!borderFinish(stickers[ui.activeIdx],'cornerInlayCol')));
    strip.previousElementSibling.hidden = strip.hidden;
    const target = targetInk();
    const greyInk = active === corner ? target.value : corner.value;
    [...strip.children].forEach((b,i) => b.setAttribute('aria-pressed',String(greys[i]===greyInk)));
    if (current === target.value && owner === target) return;
    current = target.value;
    owner = target;
    hex.value = current.toUpperCase();
    if (matched.has(current)) [hue,tone,layer] = matched.get(current);
    else {
      layer = 0;
      const angle = hexToHsl4236(current).h;
      const distance = item => Math.abs((hexToHsl4236(item.inks[0][0]).h-angle+540)%360-180);
      hue = palette.indexOf(palette.reduce((a,b) => distance(a)<distance(b) ? a : b));
    }
    paint();
  }
  function apply(value,commit) {
    if (commit && historyDebounceTimer !== null) commitHistoryNow();
    if (finishes?.stop()) finishes.setStop(value);
    else {
      active.value = value;
      active.dispatchEvent(new Event('input',{bubbles:true}));
    }
    sync();
    if (commit) finish();
    else {
      // A paused drag is still a single edit. The normal input binding
      // schedules a commit on every sample; finish it on release instead.
      clearTimeout(historyDebounceTimer);
      historyDebounceTimer = null;
      sampled = true;
    }
  }
  let sampled = false;
  function finish() {
    if (finishes?.stop()) commitHistoryNow();
    else active.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function choose(path,commit) {
    const ink = palette[path.dataset.hue].inks[tone][path.dataset.layer];
    if (ink !== current) apply(ink,commit);
  }
  rings.onpointerdown = e => {
    if (e.button !== 0 || dragging || !e.target.matches('path')) return;
    if (historyDebounceTimer !== null) commitHistoryNow();
    sampled = false;
    dragging = true;
    rings.setPointerCapture(e.pointerId);
    choose(e.target,false);
  };
  rings.onpointermove = e => {
    if (!dragging || !rings.hasPointerCapture(e.pointerId)) return;
    const path = document.elementFromPoint(e.clientX,e.clientY);
    if (path?.parentNode === rings) choose(path,false);
  };
  rings.onlostpointercapture = () => {dragging = false;if (sampled) finish();};
  rings.onkeydown = e => {
    const path = e.target;
    const i = +path.dataset.hue, l = +path.dataset.layer;
    const keys = {ArrowLeft:[(i+23)%24,l],ArrowRight:[(i+1)%24,l],ArrowUp:[i,0],ArrowDown:[i,1],Enter:[i,l],' ':[i,l]};
    if (!Object.hasOwn(keys,e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    const [next,row] = keys[e.key], target = rings.children[next*2+row];
    path.setAttribute('tabindex','-1');
    target.setAttribute('tabindex','0');
    target.focus({preventScroll:true});
    choose(target,true);
  };
  hex.onchange = () => {
    const value = hex.value.trim().replace(/^#/,'');
    if (/^[a-f0-9]{6}$/i.test(value)) apply('#'+value,true);
    hex.value = current.toUpperCase();
  };
  hex.onkeydown = e => {
    if (e.key === 'Escape') hex.value = current.toUpperCase();
    if (['Escape','Enter'].includes(e.key)) {e.preventDefault();hex.blur();}
  };
  drop.hidden = !window.EyeDropper;
  drop.onclick = async () => {
    const target = targetInk(), slot = active;
    try {
      const result = await new EyeDropper().open();
      if (host.isConnected && active === slot && targetInk() === target && !active.disabled) apply(result.sRGBHex,true);
    } catch (error) {
      if (error.name !== 'AbortError' && target === active) target.click();
    }
  };
  function localize() {
    finishes?.localize();
    if (existingInput) host.querySelector('.inkDone').textContent = pickLocaleLabel(['Done','完了','完成','完成','완료','เสร็จ']);
    tones.forEach((labels,i) => chips.children[i].textContent = pickLocaleLabel(labels));
    disc.setAttribute('aria-label',pickLocaleLabel(['Ink wheel','色相環','色相環','色相环','색상환','วงล้อสี']));
    const label = controls[1]?.button.textContent || '';
    strip.previousElementSibling.textContent = label+' · 墨 → 和紙';
    strip.setAttribute('aria-label',label+' · 墨 — 和紙');
    [...strip.children].forEach((b,i) => {
      b.title = label+' · '+['墨 Sumi','濃鼠 Koinezu','鼠 Nezumi','薄鼠 Usunezu','和紙 Washi'][i];
      b.setAttribute('aria-label',b.title);
    });
    drop.title = drop.textContent = pickLocaleLabel(['Eyedropper','スポイト','滴管','吸管','스포이트','หลอดดูดสี']);
    sync();
  }
  return {sync,localize,host,open(input) {
    active = input;
    host.hidden = false;
    localize();
  }};
}

function createInspectors(box, stage, addAdjustments) {
  const pane = document.createElement('aside');
  pane.id = 'createAppearance';
  pane.setAttribute('aria-labelledby','appearanceTitle');
  pane.innerHTML = '<h2 id="appearanceTitle"></h2><section data-create-panel="0"></section><section data-create-panel="1"></section><section data-create-panel="2"></section><section data-create-panel="3"></section>';
  const tools = document.createElement('div');
  tools.id = 'createInspectorTools';
  const heading = pane.firstElementChild;
  tools.append(heading);
  const groups = [...pane.querySelectorAll('section')];
  const modes = ['sticker','sticker-back','kit'].map(mode =>
    document.querySelector('#headerViewModes [data-mode="'+mode+'"]'));
  const adjustment = labEl('create-sArtScale').closest('details');
  const shape = labEl('shapeOptions');
  const originalLeft = ui.sidebarCollapsed;
  const restore = [];
  let step = 1, paired, enabled = false;

  // Preserve the original nodes, including their input handlers and undo bindings.
  function move(node, group) {
    const mark = document.createComment('Create');
    node.before(mark);
    (typeof group === "number" ? groups[group] : group).append(node);
    restore.push(() => mark.replaceWith(node));
  }
  const border = document.createElement('div');
  border.id = 'createBorder';
  border.dataset.createPanel = '3';
  border.className = 'create-quick-look step-away62';
  const cornerHeader = document.createElement('div');
  cornerHeader.className = 'cornerHeader';
  const corners = document.createElement('strong');
  cornerHeader.append(corners);
  const cornerNote = document.createElement('small');
  const paper = document.createElement('div');
  paper.className = 'createPaperGrid';
  groups[2].append(paper);
  const meta = document.createElement('div');
  meta.className = 'sealMeta';
  const syncInk = document.createElement('label');
  syncInk.className = 'createSwitch';
  syncInk.innerHTML = '<input id="syncLettering" type="checkbox" role="switch"><span></span>';
  const linked = syncInk.firstChild;
  linked.onchange = () => {
    const s = stickers[ui.activeIdx];
    if (historyDebounceTimer !== null) commitHistoryNow();
    s.syncBorderLettering = linked.checked;
    if (linked.checked) s.titleTrimInk = s.gold;
    syncAllControls();
    renderStage();
    commitHistoryNow();
  };
  function protectLettering(gold) {
    const s = stickers[ui.activeIdx];
    s.titleTrimInk = linked.checked ? gold : sealTitleInks(s).gold;
  }
  const lift = document.createElement('label');
  lift.innerHTML = '<span></span><output></output><input type="range" min="0" max="100" id="createBrightness">';
    lift.className = 'foilLift';
  let effects, syncColours, nameColours;
  const range = lift.querySelector('input');
  range.oninput = () => {
    stickers[ui.activeIdx].foilLift38 = +range.value;
    lift.querySelector('output').value = range.value + '%';
    renderStage();
    scheduleAutosave();
  };
  range.onchange = () => { commitHistoryNow(); window.syncCreatePane(); };
  const inks = document.createElement('div');
  inks.className = 'createInks';
  const inkHelp = syncInk;
  groups[3].append(inks);
  const borderInputs = {};
  let editingCorners = false;
  for (const id of ['cornerInk','sCornerInlayCol','cornerAccent','sGold','sAccent']) {
    const label = document.createElement('label');
    label.innerHTML = '<input type="color"><span></span>';
    const input = label.firstElementChild;
    input.id = 'create-' + id;
    borderInputs[id] = input;
    input.oninput = () => {
      const s = stickers[ui.activeIdx];
      if (id === 'cornerInk' || id === 'cornerAccent') {
        s[id] = input.value;
        studioSamples.get('sCornerStyle')?.();
        renderStage();
        scheduleHistoryCommit();
        return;
      }
      if (id === 'sGold') protectLettering(input.value);
      if (id === 'sCornerInlayCol') s.cornerInlay = true;
      const source = labEl(id);
      source.value = input.value;
      source.dispatchEvent(new Event('input',{bubbles:true}));
    };
    input.onchange = () => commitHistoryNow();
    inks.append(label);
  }
  inks.after(inkHelp);
  const borderDetails = addAdjustments(inkHelp,['Border details','枠の調整','边框细节','邊框細節','테두리 설정','รายละเอียดกรอบ'],[
    ['sBorderW',['Width','幅','宽度','寬度','너비','ความกว้าง'],'×'],
    ['sPatternDens',['Pattern density','模様の密度','图案密度','圖案密度','패턴 밀도','ความหนาแน่น'],'×'],
    ['sCornerScale',['Corner size','角の大きさ','角饰大小','角飾大小','모서리 크기','ขนาดมุม'],'×']
  ]);
  borderDetails.open = true;
  const borderSliders = document.createElement('div');
  borderSliders.className = 'borderSliders';
  borderSliders.append(...borderDetails.querySelectorAll('label,input'));
  borderDetails.append(borderSliders);
  const size = borderDetails.querySelector('#create-sCornerScale');
  const wheel = mountInkWheel(inks);
  const borderTabs = createCatalogueSwitch(border,'borderSubjects',index => {
    const ornaments = index === 1;
    editingCorners = ornaments;
    syncBorderInks(stickers[ui.activeIdx]);
    const samples = labEl('borderSamples99');
    samples.hidden = samples.pageDots.hidden = ornaments;
    cornerHeader.hidden = labEl('cornerPicker').hidden = !ornaments;
    for (const input of borderSliders.querySelectorAll('input'))
      input.hidden = input.previousElementSibling.hidden = (input === size) !== ornaments;
  });
  function syncBorderInks(s) {
    const pattern = key => key && key !== 'match' ? key : s.borderStyle;
    const accent = editingCorners && Array.from({length:4},(_,i) =>
      pattern(s.cornerOverrides?.[i] || s.cornerStyle)).includes('hanabishi');
    function slot(input,value,visible) {
      input.value = value;
      input.disabled = input.parentNode.parentNode.hidden = !visible;
    }
    slot(borderInputs.sGold,s.gold,!editingCorners);
    slot(borderInputs.sAccent,s.accent,!editingCorners);
    slot(borderInputs.cornerInk,s.cornerInk ?? s.gold,editingCorners);
    slot(borderInputs.sCornerInlayCol,s.cornerInlay ? s.cornerInlayCol : '#0c0d10',editingCorners);
    slot(borderInputs.cornerAccent,s.cornerAccent ?? s.accent,accent);
    syncInk.hidden = editingCorners;
    wheel.sync();
    if (step === 3) title();
  }
  function syncCorners(s) {
    const shaped = !!s.dieCutShape && s.dieCutShape !== 'square';
    borderTabs.enableSecond(!shaped);
    cornerNote.hidden = !shaped;
  }
  function paint(s) {
    if (!enabled) return;
    effects.sync(s);
    if (step === 1) syncColours?.(s);
    lift.hidden = s.backdrop !== 'holo';
    range.value = resolveFoilCentreLift(s.holoStyle,s.foilLift38);
    lift.querySelector('output').value = range.value + '%';
      if (step === 3) studioSamples.get('sCornerStyle')?.();
    linked.checked = !!s.syncBorderLettering;
    syncCorners(s);
  }
  box.paintAppearance = paint;
  const advancedBack = box.querySelector('[data-seal-tool="Seal back"]');
  function title() {
    advancedBack.hidden = step !== 2;
    heading.hidden = step === 0 || step === 1;
    pane.setAttribute('aria-labelledby',step === 0 ? 'foilSubjects' : 'appearanceTitle');
    heading.dataset.jp = ['','','台紙',editingCorners ? '角飾りの色' : '枠の色'][step];
    nameColours.nav.hidden = step !== 1;
    heading.textContent = ['',pickEnJa('Colour variations','色違い'),pickLocaleLabel(['Backing paper','台紙','底紙','底纸','박리지','กระดาษรอง']),editingCorners ? pickLocaleLabel(['Corner colours','角飾りの色','角飾顏色','角饰颜色','모서리 색상','สีลายมุม']) : pickLocaleLabel(['Border colours','枠の色','邊框顏色','边框颜色','테두리 색상','สีกรอบ'])][step];
  }
  function localize() {
    if (!enabled) return;
    const t = pickEnJa;
    effects.localize();
    for (const button of paper.querySelectorAll('[data-ura-stock]')) {
      const key = URA_SEAL_STOCKS[button.dataset.uraStock].label;
      button.textContent = tUi(key);
      button.title = studioLang === 'en' ? key+' · '+I18N_TEXT_MAP[key][0] : button.textContent;
    }
    for (const button of box.querySelectorAll('.artworkHeader .artPosition')) button.updateLabel();
    for (const [node,jp] of [
      [labEl('artHeading'),'原画'],[labEl('letterHeading'),'表の文字'],[labEl('styleHeading'),'箔見本'],
      [labEl('effectsTitle'),'背景効果'],[labEl('soundTitle'),'擬音'],[labEl('backHeading'),'裏書き'],
      [pane.querySelector('.paletteHeading strong'),'配色'],[corners,'角飾り'],
      [labEl('selCreateBorder99').previousElementSibling,'枠模様'],[borderDetails.firstElementChild,'枠の調整']
    ]) node.dataset.jp = jp;
    document.body.classList.toggle('createBilingual',studioLang === 'en');
      pane.querySelector('.paletteHeading strong').textContent = pickLocaleLabel(['Colour palette','配色','配色','配色','색상 팔레트','ชุดสี']);
    advancedBack.textContent = pickLocaleLabel(['Advanced backing paper','台紙の詳細設定','底紙進階設定','底纸高级设置','뒷지 상세 설정','ตั้งค่ากระดาษรองขั้นสูง']) + ' →';
    const peel = labEl('btnTogglePeelSlit');
    peel.textContent = pickLocaleLabel(['Peel line preview','剥離線プレビュー','預覽撕線','预览撕线','박리선 미리보기','ตัวอย่างแนวลอก']);
    corners.textContent = pickLocaleLabel(['Corner ornaments','角飾り','角飾','角饰','모서리 장식','ลายมุม']);
    borderTabs.label(pickLocaleLabel(['Border pattern','枠模様','邊框圖案','边框图案','테두리 무늬','ลายกรอบ']),
      corners.textContent,['枠模様','角飾り']);
    border.querySelector('[data-seal-tool]').textContent = pickLocaleLabel(['Edit each corner','各隅を編集','逐角編輯','逐角编辑','모서리별 편집','แก้ไขแต่ละมุม'])+' →';
    cornerNote.textContent = pickLocaleLabel(['Corner ornaments are available on square seals.','角飾りは正方形のみです。','方形貼紙才有角飾。','方形贴纸才有角饰。','정사각형 씰에만 모서리 장식이 있습니다.','ใช้ลายมุมได้กับสติกเกอร์สี่เหลี่ยมจัตุรัส']);
    lift.firstElementChild.textContent = t('Foil brightness','箔の明るさ');
    inks.children[0].querySelector("span").textContent = pickLocaleLabel(['Ornament','角飾り','角飾','角饰','장식','ลายมุม']);
    inks.children[3].querySelector("span").textContent = pickLocaleLabel(['Trim','縁の色','自訂飾邊','自定义饰边','테두리 색상','สีขอบ']);
    inks.children[1].querySelector("span").textContent = pickLocaleLabel(['Corner fill','隅の地色','角落填色','角落填色','모서리 채움','สีพื้นมุม']);
    inks.children[4].querySelector("span").textContent = inks.children[2].querySelector("span").textContent = pickLocaleLabel(['Accent','差し色','自訂強調色','自定义强调色','강조 색상','สีเน้น']);
    syncInk.lastChild.textContent = pickLocaleLabel(['Sync with lettering','文字色と連動','同步文字顏色','同步文字颜色','글자색 동기화','ซิงค์กับตัวอักษร']);
    wheel.localize();
    adjustment.querySelector('summary').textContent = t('Size, rotation & position','大きさ・回転・位置');
    title();
    const labels = [t('Front','表'),t('Back','裏'),t('Both sides','両面')];
    modes.forEach((b,i) => {
      b.title = b.textContent = labels[i];
      b.dataset.faceKanji = studioLang === 'en' ? ['表','裏','両面'][i] : '';
    });
  }
  function layout(hideLeft, hideRight) {
    ui.sidebarCollapsed = !!hideLeft;
    applySidebarCollapsedUI();
    tools.hidden = pane.hidden = !!hideRight;
    ui.autoFit = true;
    ui.actualZoom = false;
    scheduleAutoCenter90(true);
  }
  function sync() {
    if (!enabled || paired === (ui.mode === 'kit')) return;
    paired = ui.mode === 'kit';
    scheduleAutoCenter90(true);
  }
  box.toggleCreateLeft = () => {
    if (!enabled) return false;
    layout(!ui.sidebarCollapsed, pane.hidden);
    return true;
  };
  box.syncCreateView = sync;
  function attach() {
    if (!desktopCreate.matches) return detach();
    enabled = true;
    stage.after(pane);
    effects ||= mountBackgroundEffects(groups[0]);
    for (const button of modes) {
      const {title,textContent} = button;
      restore.push(() => {delete button.dataset.faceKanji; Object.assign(button,{title,textContent});});
    }
    for (const det of [shape,adjustment]) {
      const open = det.open;
      restore.push(() => {det.open = open;});
      det.open = true;
    }
    box.querySelector('.create-quick-look').after(border);
    move(labEl('selCreateBorder99').parentElement,border);
    const patterns = labEl('borderSamples99');
    restore.push(() => {patterns.hidden = patterns.pageDots.hidden = false;});
    move(patterns,border);
      move(labEl('borderSamples99').pageDots,border);
    border.append(cornerHeader);
    border.append(cornerNote);
    const picker = labEl('cornerPicker');
    const wasHidden = picker.hidden;
    move(picker,border);
    studioSamples.get("sCornerStyle")?.();
    picker.hidden = false;
    restore.push(() => {picker.hidden = wasHidden;});
    const advanced = box.querySelector('[data-seal-tool="Corners & seals"]');
    const previousLabel = advanced.textContent;
    move(advanced,cornerHeader);
    border.append(borderDetails);
    restore.push(() => {advanced.textContent = previousLabel; advanced.hidden = false;});
    move(shape,box);
    labEl('letterHeading').before(shape);
    shape.dataset.createPanel = '1';
    restore.push(() => {delete shape.dataset.createPanel; shape.classList.remove('step-away62');});
    paint(stickers[ui.activeIdx]);
    move(adjustment,1);
    adjustment.open = false;
    syncColours ||= mountCreatureColours(groups[1]);
    nameColours ||= mountNameColours(groups[1]);
    tools.append(nameColours.nav);
    pane.prepend(tools);
      labEl('foilSamples97').pageDots.after(lift);
      restore.push(() => lift.remove());
      let bar = groups[1].querySelector('.paletteHeading');
      if (!bar) {
        bar = document.createElement('div');
        bar.className = 'paletteHeading';
        bar.innerHTML = '<strong></strong>';
        groups[1].prepend(bar);
      }
      const artwork = document.createElement('div');
    artwork.className = 'artworkHeader';
    artwork.dataset.createPanel = '1';
    labEl('artHeading').before(artwork);
    move(labEl('artHeading'),artwork);
    for (const [reset,labels] of [
      [false,['Centre','中央','置中','居中','중앙','กึ่งกลาง']],
      [true,['Reset','初期化','重設','重置','초기화','รีเซ็ต']]
    ]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'artPosition';
      button.updateLabel = () => {
        button.textContent = pickLocaleLabel(labels);
        button.title = pickLocaleLabel(reset
        ? ['Reset artwork position, size and rotation','原画の位置・大きさ・角度を戻す','重設原畫位置、大小與角度','重置原画位置、大小和角度','원화 위치, 크기, 회전 초기화','รีเซ็ตตำแหน่ง ขนาด และการหมุนภาพ']
        : ['Centre artwork on the seal','原画をシールの中央へ','將原畫置中','将原画居中','원화를 중앙에 배치','จัดภาพกลางสติกเกอร์']);
      };
      button.updateLabel();
      button.onclick = () => {
        const s = stickers[ui.activeIdx];
        if (!hasStickerArt(s)) return;
        if (s.artLocked) return toast(pickEnJa('Artwork is locked','原画はロックされています'));
        if (reset) Object.assign(s,{artX:0,artY:85,artScale:DEFAULT_HEAD_SCALE,artRot:0});
        else s.artX = s.artY = 0;
        syncAllControls();
        renderStage();
        commitHistoryNow();
      };
      artwork.append(button);
    }
    move(labEl('btnCreateAutoFit'),artwork);
    restore.push(() => artwork.remove());
    move(labEl('btnCreateAutoMatch'),bar);
    move(box.querySelector('[data-seal-tool="Name lettering"]'),nameColours.panel.querySelector('.letteringHeader'));
    for (const b of document.querySelectorAll('#stickerBackBar .ura-stock-pill')) {
      move(b,paper);
      b.style.setProperty('--stock',URA_SEAL_STOCKS[b.dataset.uraStock].paper);
      restore.push(() => b.style.removeProperty('--stock'));
    }
    const slit = labEl('btnTogglePeelSlit');
    const oldLabel = slit.textContent;
    restore.push(() => {slit.textContent = oldLabel;});
    move(slit,2);
    groups[2].append(meta);
    move(labEl('metaHeading'),meta);
    move(labEl('inpStudioBrand').closest('.create-grid-2'),meta);
    const backLabel = advancedBack.textContent;
    restore.push(() => {advancedBack.textContent = backLabel; advancedBack.hidden = false;});
    move(advancedBack,tools);
    localize();
    sync();
  }
  function detach() {
    if (!enabled) return;
    enabled = false;
    delete document.body.dataset.createStep;
    document.body.classList.remove('createBilingual');
    paired = undefined;
    restore.splice(0).forEach(fn => fn());
    border.remove();
    studioSamples.get("sCornerStyle")?.();
    tools.remove();
    pane.remove();
    ui.sidebarCollapsed = originalLeft;
    applySidebarCollapsedUI();
  }
  desktopCreate.addEventListener('change',attach);
  attach();
  const focusLettering = e => {
    if (enabled && step === 1 && e.target.closest('#simpleTitle20,#inpCreateBadgeNum,#inpCreateJpName,#createNameFont,#kanaSuggestion'))
      nameColours.choose(true);
  };
  box.addEventListener('focusin',focusLettering);
  box.addEventListener('click',focusLettering);
  return {
    localize,
    select(i) {
      if (step !== i) {
        pane.scrollTop = 0;
        if (enabled) adjustment.open = false;
      }
      step = i;
      groups.forEach((group,n) => {group.hidden = n !== step;});
      if (enabled) {
        title();
      document.body.dataset.createStep = ['foil','creature','back','border'][step];
      if (step===3) syncCorners(stickers[ui.activeIdx]);
        if (step === 1) {
          syncColours(stickers[ui.activeIdx]);
          nameColours.sync(stickers[ui.activeIdx]);
        }
      }
    },
    openSound() {
      if (pane.hidden) layout(ui.sidebarCollapsed,false);
      effects.openSound();
    },
    reveal(el) {
      if (!enabled) return;
      if (border.contains(el))
        borderTabs.select(labEl('cornerPicker').contains(el) || el === size || cornerHeader.contains(el) ? 1 : 0);
      if (groups[0].contains(el)) effects.reveal(el);
      if (groups[1].contains(el)) nameColours.choose(nameColours.panel.contains(el));
      if (pane.contains(el) && pane.hidden) layout(ui.sidebarCollapsed,false);
      if (box.contains(el) && ui.sidebarCollapsed) layout(false,pane.hidden);
    },
    destroy() {
      desktopCreate.removeEventListener('change',attach);
      box.removeEventListener('focusin',focusLettering);
      box.removeEventListener('click',focusLettering);
      detach();
      delete box.toggleCreateLeft;
      delete box.paintAppearance;
      delete box.syncCreateView;
    delete box.openCreateSound;
    }
  };
}

function createPreviewMode() {
  if (desktopCreate.matches) return 'sticker';
  const saved = window._workspaceMemory92?.createView;
  if (['sticker', 'sticker-back', 'kit'].includes(saved)) return saved;
  return window.innerWidth < 1024 || desktopCreate.matches ? 'sticker' : 'kit';
}

function mountCreateSidebar(box, open, initialStep = 1) {
  box.innerHTML = `<label><span class="create-step-title85">Design</span></label>
    <strong class="createHeading" id="styleHeading"></strong>
 <div id="featuredLooksGrid"></div>
 <div class="previewBar128"><button type="button" id="prev128"><span class="yabane prev" aria-hidden="true"></span></button>
 <output id="range128" aria-live="polite"></output><button type="button" id="next128"><span class="yabane" aria-hidden="true"></span></button></div>
 <div class="createSwitch" id="foilLockRow"><label><input type="checkbox" role="switch" id="lockCreature" checked><span></span></label></div>
 <div class="create-style-actions"><button type="button" id="btnBrowseCollections">Browse collections</button><div id="createShuffleSlot"></div></div>
 <div class="create-quick-look">
  <div class="quick-look-row"><span>Background</span><div id="createBgPills" class="quick-look-pills"></div></div>
  <div class="quick-look-row"><span>Foil</span><select id="selCreateFoil" aria-label="Foil"></select></div>
  <div id="foilSamples97" role="group"></div>
  <div class="quick-look-row"><label for="selCreateBorder99">Border</label><select id="selCreateBorder99"></select></div>
  <div id="borderSamples99" role="group"></div>
  <div class="createEdges">
   <details id="shapeOptions"><summary></summary></details>
   <button type="button" data-seal-tool="Corners &amp; seals">Corner ornaments</button>
  </div>
 </div>
 <label for="simpleTitle20"><span class="create-step-title85">Character</span></label>
    <strong class="createHeading" id="artHeading"></strong>
 <div class="create-btn-row art-entry128"><button type="button" id="btnCreateUpload">Upload artwork</button>
 <button type="button" id="btnChooseStarter" aria-haspopup="dialog"><span></span><span aria-hidden="true"></span></button>
 </div>
 <div class="create-btn-row art-helpers85"><button id="btnCreateAutoFit" title="Auto-trim, centre, and fit character artwork inside the seal">Auto-fit art</button><button id="btnCreateAutoMatch" title="Match artwork colours">Match artwork colours</button></div>
    <strong class="createHeading" id="letterHeading"></strong>
 <div class="create-grid-2">
  <div><label class="create-field-lbl" for="simpleTitle20">Monster name</label><input aria-label="Monster name" id="simpleTitle20" maxlength="20" autocomplete="off"></div>
  <div><label class="create-field-lbl" for="inpCreateBadgeNum">Seal No.</label><input aria-label="Seal number" id="inpCreateBadgeNum" maxlength="6" autocomplete="off"></div>
 </div>
 <label class="create-field-lbl" for="inpCreateJpName">Japanese name</label>
 <div class="create-jp-row">
  <input aria-label="Japanese character name" id="inpCreateJpName" maxlength="16" placeholder="e.g. 輪入道 / 怪獣" autocomplete="off">
 </div>
 <div id="createNameFont">
  <div class="nameFontBar"><strong></strong><button type="button" id="browseTitleFonts" aria-haspopup="dialog"></button></div>
  <div class="studioSampleRow" role="group" id="nameSamples"></div>
  <button type="button" data-seal-tool="Name lettering">Advanced lettering</button>
 </div>
 <label><span class="create-step-title85">Seal back</span></label>
    <div id="simpleGuide"><div class="backGuideHeader"><strong class="createHeading" id="backHeading"></strong></div></div>
    <strong class="createHeading" id="metaHeading"></strong>
     <div class="create-grid-2">
  <div><label class="create-field-lbl" for="inpStudioBrand">Store / brand <em data-card-scope class="scope-badge scope-series">Series</em></label><input id="inpStudioBrand" autocomplete="organization"></div>
  <div><label class="create-field-lbl" for="inpCreateSeriesName"><span id="seriesNameLabel">Series name (optional)</span> <em data-card-scope class="scope-badge scope-series">Series</em></label><input id="inpCreateSeriesName" maxlength="28" autocomplete="off"></div>
 </div>
 <button type="button" aria-haspopup="dialog" data-seal-tool="Seal back">Liner &amp; peel line</button>
`;
  const shuffle = labEl('btnShuffleStyle');
  labEl('createShuffleSlot').append(shuffle);
  function labelShuffle() {
    shuffle.textContent = shuffle.title = pickLocaleLabel(['Shuffle Foil','箔をシャッフル','隨機箔紙','随机箔纸','포일 섞기','สุ่มฟอยล์']);
  }
  const lock = labEl('lockCreature');
  lock.onchange = () => {renderFeaturedLooks(); window.syncCreatePane();};
  labEl('btnCreateUpload').style.setProperty('--chrome-ico', studioIconMask('Upload'));
  function getFeaturedLooks() {
    const saved = readStudioPref('featuredLooks', [11, 0, 5]);
    const clean = Array.isArray(saved)
      ? saved.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < STUDIO_COLLECTIONS.length)
      : [];
    return [...new Set([...clean,11,0,5])].slice(0,3);
  }
  let page128 = 0;
  let pageSize128 = phoneHeader73.matches ? 2 : 3;
  function resizeCollections() {
    const first = page128 * pageSize128;
    pageSize128 = phoneHeader73.matches ? 2 : 3;
    page128 = Math.floor(first / pageSize128);
    renderFeaturedLooks();
  }
  phoneHeader73.addEventListener('change', resizeCollections);
  const collectionOrder = () => {
    return [...new Set([...getFeaturedLooks(), ...STUDIO_COLLECTIONS.keys()])];
  };
  const previous128 = labEl('prev128'), next128 = labEl('next128');
  function browse128(change) {
    const list = collectionOrder();
    const pages = Math.max(1, Math.ceil(list.length / pageSize128));
    page128 = (page128 + change + pages) % pages;
    renderFeaturedLooks();
  }
  previous128.onclick = () => browse128(-1);
  next128.onclick = () => browse128(1);
    function matchesLook(s,patch) {
      return Object.entries(effectiveLook(s,patch)).every(([key,value]) =>
        JSON.stringify(s[key]) === JSON.stringify(value));
    }
  function renderFeaturedLooks() {
    const host = labEl('featuredLooksGrid');
    if (!host) return;
    const previous = [...host.children];
    const active = stickers[ui.activeIdx];
    const ordered = collectionOrder();
    const pages = Math.max(1, Math.ceil(ordered.length / pageSize128));
    if (page128 >= pages) page128 = 0;
    const first = page128 * pageSize128;
    const end = Math.min(first + pageSize128, ordered.length);
    const rangeEl = labEl('range128');
    rangeEl.setAttribute('aria-label', (page128 + 1) + ' / ' + pages);
    if (rangeEl.childElementCount !== pages) {
      rangeEl.replaceChildren(...Array.from({length: pages}, () => document.createElement('i')));
    }
    [...rangeEl.children].forEach((dot, index) => dot.classList.toggle('current', index === page128));
    previous128.disabled = page128 === 0;
    next128.disabled = end >= ordered.length;
    while (host.children.length > end - first) host.lastElementChild.remove();
    for (const i of ordered.slice(first, end)) {
      const [ja, en] = STUDIO_COLLECTIONS[i];
      const patch = buildCollectionTheme(i, active);
      const previewModel = { ...active, ...effectiveLook(active, patch) };
        const isActiveLook = matchesLook(active,patch);
      const applyLook = () => {
        // Preserve any typing still waiting for its own undo entry.
        if (historyDebounceTimer !== null) commitHistoryNow();
        writeStudioPref('lastTheme', i);
        applyStylePatch(buildCollectionTheme(i, stickers[ui.activeIdx]));
      };
      const button = makeLabButton('', applyLook);
      button.dataset.look = i;
      button.setAttribute('aria-pressed', String(!!isActiveLook));
      button.title = pickEnJa('Apply ' + en + ' (' + ja + ')', ja + '（' + en + '）を適用');
      const miniSvg = renderStickerSVG(previewModel, 'featthumb-' + i + '-' + (++pressSequence) + '-', {
        includeBackdrop: true,
        includeArt: true,
      });
      const primaryName = pickEnJa(en, ja);
      const secondaryName = pickEnJa(ja, en);
      const secondaryLang = studioLang === 'ja' ? 'en' : 'ja';
      button.innerHTML =
        '<div class="featured-mini-svg">' + miniSvg +
        '</div>' +
        '<span class="look-label42"><b class="look-primary42">' + escXml(primaryName) + '</b><em class="look-sub42" lang="' + secondaryLang + '">' + escXml(secondaryName) + '</em></span>';
      const old = previous.shift();
      // Keep keyboard focus and pointer targets stable while refreshing artwork.
      if (old && old.dataset.look === button.dataset.look) {
        old.innerHTML = button.innerHTML;
        old.onclick = applyLook;
        old.setAttribute('aria-pressed', String(!!isActiveLook));
      } else if (old) old.replaceWith(button);
      else host.append(button);
    }
  }
  let refreshTimer;
  let lastSignature;
  const grid = labEl('featuredLooksGrid');
  window.scheduleFeaturedLooksRefresh = () => {
    if (!grid.isConnected || document.body.classList.contains('is-lab-page')) return;
    const active = stickers[ui.activeIdx];
    if (!active) return;
    const signature = JSON.stringify([studioLang, ui.activeIdx, active], (_k, v) =>
      typeof v === 'string' && v.length > 256 ? v.length + ':' + v.slice(0, 32) + v.slice(-16) : v
    );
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
    writeStudioPref('lastSealBrand',business.value);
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
  const choices = mountCreateChoices();
  const title = labEl('simpleTitle20');
  title.value = stickers[ui.activeIdx].titleText;
  title.oninput = () => {
    if (typeof normalizeHalfwidthKana98 === 'function' && /[｡-ﾟ]/.test(title.value)) {
      title.value = normalizeHalfwidthKana98(title.value);
    }
    labEl('sTitleText').value = title.value;
    labEl('sTitleText').dispatchEvent(new Event('input', { bubbles: true }));
    if (typeof window.scheduleFeaturedLooksRefresh === 'function') window.scheduleFeaturedLooksRefresh();
  };
  const starter = labEl('btnChooseStarter');
  starter.lastElementChild.innerHTML = getLabToolIconSvg76('Character library', 22);
  starter.onclick = () => desktopCreate.matches ? browseCreateCreatures() : window.openCharacters84('gallery');
  labEl('btnCreateUpload').onclick = () => labEl('inpArtFile').click();
  // Automatic artwork fitting (capped at 80% so the monster name stays full-size)
  labEl('btnCreateAutoFit').onclick = async () => {
    const s = stickers[ui.activeIdx];
    if (s.artLocked) return toast(pickEnJa('Artwork is locked','原画はロックされています'));
    if (!hasStickerArt(s)) return toast('Upload artwork or build a character first');
    const needsTrim = !s.artAutoTrim;
    s.artAutoTrim = true;
    const trimEl = labEl('sArtAutoTrim');
    if (trimEl) trimEl.checked = true;
    if (needsTrim && typeof processHeadArt === 'function') {
      await processHeadArt(s);
    }
    await Promise.all([loadActiveFonts(),refreshHeadBounds(s)]);
    if (stickers[ui.activeIdx]!==s || s.artLocked) return;
    fitDefaultHead(s);
    syncAllControls();
    renderStage();
    commitHistoryNow();
    toast(`Fitted artwork (${s.artScale}%)`);
  };

  // Match once, without opening another palette editor.
  labEl('btnCreateAutoMatch').onclick = async e => {
    const s = stickers[ui.activeIdx], artUrl = getStickerArtUrl(s);
    if (!artUrl) return toast('Upload or pick a monster head first');
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      const pal = await samplePaletteFromHead(artUrl);
      if (s !== stickers[ui.activeIdx] || artUrl !== getStickerArtUrl(s)) return;
      if (!pal) return toast('Could not sample colours from this image');
      if (historyDebounceTimer !== null) commitHistoryNow();
      Object.assign(s,{col1:pal.col1,col2:pal.col2,accent:pal.accent,gold:pal.gold || s.gold,
        titleInk1:null,titleInk2:null});
      syncAllControls();
      renderStage();
      commitHistoryNow();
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
    if (typeof normalizeHalfwidthKana98 === 'function' && /[｡-ﾟ]/.test(jpInp.value)) {
      jpInp.value = normalizeHalfwidthKana98(jpInp.value);
    }
    s.kanjiText = jpInp.value;
    s.jpName29 = jpInp.value;
    const sk = labEl('sKanjiText');
    if (sk) sk.value = jpInp.value;
    loadActiveFonts().then(renderStage);
    scheduleHistoryCommit();
  };

  const suggestion = document.createElement('button');
  suggestion.type = 'button';
  suggestion.id = 'kanaSuggestion';
  suggestion.hidden = true;
  jpInp.after(suggestion);
  function suggestKana() {
    const romaji = title.value.normalize('NFKC').trim().toLowerCase();
    let kana = '';
    if (window.wanakana && /^[a-z]+(?:[ '-][a-z]+)*$/.test(romaji)) {
      kana = wanakana.toKatakana(romaji);
    }
    // Don't offer partial conversions, truncated names or existing lettering.
    suggestion.hidden = !kana || /[a-z]/i.test(kana) || kana.length > jpInp.maxLength || kana === jpInp.value.trim();
    suggestion.dataset.kana = kana;
    const prior = jpInp.value.trim();
    const action = pickLocaleLabel(['Use katakana','カタカナを使う','使用片假名','使用片假名','가타카나 사용','ใช้คาตากานะ']);
    suggestion.textContent = action;
    const result = document.createElement('span');
    result.lang = 'ja';
    result.textContent = kana;
    suggestion.append(result);
    suggestion.title = action + ' ' + (prior ? prior + ' → ' : '') + kana;
    suggestion.setAttribute('aria-label', suggestion.title);
  }
  title.addEventListener('input', suggestKana);
  jpInp.addEventListener('input', suggestKana);
  suggestion.onclick = () => {
    suggestKana();
    if (suggestion.hidden) return;
    jpInp.value = suggestion.dataset.kana;
    jpInp.dispatchEvent(new Event('input', {bubbles:true}));
    jpInp.focus({preventScroll:true});
  };
  const seriesInp = labEl('inpCreateSeriesName');
  seriesInp.oninput = () => {
    writeStudioPref('lastSealSeries',seriesInp.value);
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
    for (const opt of orderedCreateFoils(src.options)) {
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

  const syncSamples = mountFoilSamples(labEl('foilSamples97'), foilQuick);

  const borderQuick = labEl('selCreateBorder99');
  borderQuick.onchange = () => {
    const s = stickers[ui.activeIdx];
    if (!borderQuick.value) return;
    // Plain rails hide the chosen pattern. Keep any individually selected corners.
    s.borderStyle = borderQuick.value;
    s.layoutMode = 'band';
    syncAllControls();
    renderStage();
    commitHistoryNow();
  };
  const syncBorderSamples = mountBorderSamples(labEl('borderSamples99'), borderQuick);
  function syncBorder99(s) {
    if (borderQuick.dataset.lang !== studioLang || !borderQuick.options.length) {
      borderQuick.previousElementSibling.textContent = pickLocaleLabel(['Border pattern','飾り枠','邊框','边框','테두리','กรอบ']);
      localizePatternSelect(borderQuick);
      borderQuick.dataset.lang = studioLang;
    }
    borderQuick.value = s.borderStyle;
    syncBorderSamples(s);
  }

  // Share Studio's ranges, font lists, render handlers and undo history.
  const adjustments = [];
  const adjustmentLabels = [];
  function addAdjustments(anchor, heading, fields) {
    const group = document.createElement('details');
    group.className = 'create-more-box85 seal-adjust';
    const caption = document.createElement('summary');
    group.append(caption);
    adjustmentLabels.push([caption, heading]);
    for (const [id, labels, unit = ''] of fields) {
      const source = labEl(id);
      const select = source.tagName === 'SELECT';
      const field = document.createElement(select ? 'select' : 'input');
      field.id = 'create-' + id;
      const label = document.createElement('label');
      label.htmlFor = field.id;
      const text = document.createElement('span');
      label.append(text);
      adjustmentLabels.push([text, labels]);
      const value = document.createElement('span');
      if (!select) {
        field.type = 'range';
        for (const key of ['min','max','step']) field[key] = source[key];
        // Create is remounted on workspace changes. Studio owns the reset value.
        field.addEventListener('dblclick', e => {
          e.stopImmediatePropagation();
          source.dispatchEvent(new MouseEvent('dblclick'));
        });
        label.append(value);
      }
      const event = select ? 'change' : 'input';
      field.addEventListener(event, () => {
        source.value = field.value;
        source.dispatchEvent(new Event(event, { bubbles: true }));
        value.textContent = source.value + unit;
      });
      group.append(label, field);
      adjustments.push(() => {
        if (id === 'sHoloTexture') {
          field.hidden = label.hidden = stickers[ui.activeIdx].backdrop !== 'holo';
        }
        if (select && (field.options.length !== source.options.length ||
            field.dataset.lang !== studioLang || field.options[field.selectedIndex]?.value !== source.value)) {
          field.replaceChildren(...Array.from(source.children, el => el.cloneNode(true)));
          field.dataset.lang = studioLang;
        }
        if (field.value !== source.value) field.value = source.value;
        if (!select && value.textContent !== field.value + unit) value.textContent = field.value + unit;
      });
    }
    anchor.after(group);
    return group;
  }
  addAdjustments(labEl('btnCreateAutoFit').parentElement, ['Adjust artwork','絵柄の調整','調整圖像','调整图像','이미지 조정','ปรับภาพ'], [
    ['sArtScale',['Size','サイズ','大小','大小','크기','ขนาด'],'%'],
    ['sArtX',['Horizontal position','左右位置','水平位置','水平位置','가로 위치','ตำแหน่งแนวนอน']],
    ['sArtY',['Vertical position','上下位置','垂直位置','垂直位置','세로 위치','ตำแหน่งแนวตั้ง']],
    ['sArtRot',['Rotation','回転','旋轉','旋转','회전','หมุน'],'°'],
  ]);
  const placement = document.createElement('button');
  placement.textContent = pickEnJa('Artwork placement and cleanup','原画の配置と補正');
  placement.type = 'button';
  placement.dataset.sealTool = 'Artwork placement';
  labEl('create-sArtScale').closest('details').append(placement);
  box.syncSealAdjustments = () => adjustments.forEach(sync => sync());
  window.syncCreatePane = () => {
    if (!business.isConnected) return;
    const s = stickers[ui.activeIdx];
    if (!s) return;
    box.syncSealAdjustments();
    box.paintAppearance?.(s);
      for (const button of labEl('featuredLooksGrid').children) {
        const patch = buildCollectionTheme(+button.dataset.look,s);
        button.setAttribute('aria-pressed',String(matchesLook(s,patch)));
      }

    choices.sync(s);
    if (title.value !== s.titleText) title.value = s.titleText;
    if (business.value !== card.brandLeft) business.value = card.brandLeft;
    if (box.revealControl66) describeStep();
    for(const badge of box.querySelectorAll('[data-card-scope]')) {
      const own = isActiveCardIndependent();
      badge.classList.toggle('scope-series',!own);
      badge.textContent = own ? 'Plate' : 'Series';
    }
    if (badgeInp && document.activeElement !== badgeInp) badgeInp.value = s.badgeNum || '';
    if (jpInp && document.activeElement !== jpInp) jpInp.value = s.kanjiText || s.jpName29 || '';
    suggestKana();
    const serRow = Array.isArray(card.credits) ? card.credits.find((r) => /series/i.test(r.label || '')) : null;
    if (seriesInp && document.activeElement !== seriesInp) seriesInp.value = serRow ? serRow.value : '';
    if (foilQuick) {
      if (!foilQuick.options.length || foilQuick.dataset.lang!==studioLang) {populateCreateFoils();foilQuick.dataset.lang=studioLang;}
      const showFoil = s.backdrop === 'holo';
      foilQuick.parentElement.hidden = !showFoil;
      const samples = labEl('foilSamples97');
      samples.hidden = samples.pageDots.hidden = !showFoil;
      foilQuick.value = s.holoStyle || 'prism';
      syncSamples(s);
      syncBorder99(s);
    }
    for (const b of bgBox.children) {
      b.setAttribute('aria-pressed', String(b.dataset.bg === (s.backdrop || 'transparent')));
    }
  };
  window.syncCreatePane();
  labEl('btnBrowseCollections').onclick = () => open('Collections');
  const jumps = document.createElement('nav');
  jumps.id = 'createStepNav';
  jumps.setAttribute('aria-label',pickEnJa('Create steps','作成手順'));
  const steps = [
    ['featuredLooksGrid',['Design','デザイン','風格','风格','스타일','สไตล์']],
    ['btnCreateUpload',['Creature','キャラクター','角色','角色','캐릭터','ตัวละคร']],
    ['simpleGuide',['Seal Back','シール裏面','貼紙背面','贴纸背面','스티커 뒷면','ด้านหลังสติกเกอร์']],

  ];
  const headings = [...box.querySelectorAll(':scope > label:not(.create-field-lbl)')];
  const syncGuide = mountSealGuide(labEl('simpleGuide'));

  headings.forEach(h => h.classList.add('sr-only-create'));
  for (const button of box.querySelectorAll('[data-seal-tool]')) {
    button.onclick = () => openSealEditor(button.dataset.sealTool);
  }
  const kanjiSteps = ['壱', '弐', '参', '肆'];
  headings.forEach((h, i) => { if (kanjiSteps[i]) h.dataset.stepKanji = kanjiSteps[i]; });
  // Keep existing inputs and listeners mounted. Direct-child selectors also
  // drive translations, theme styling and the collection picker.
  const stage = document.querySelector('main.workbench-desk');
  let index = -1;
  for (const child of box.children) {
    if (headings.includes(child)) index++;
    if (index >= 0) child.dataset.createPanel = index;
  }

  // Keep panel IDs stable for saved workspaces and direct editing.
  const order = () => desktopCreate.matches ? [1,0,3,2] : [0,1,2];
  const footer = document.createElement('div');
  footer.id = 'createPager62';
  const next = makeLabButton('', () => {
    if (selected === 2) document.querySelector('#workspaceTabs [data-workspace=Finish]').click();
    else selectStep(order()[order().indexOf(selected)+1], true);
  });
  next.type = 'button';
  footer.append(next);
  let selected = desktopCreate.matches ? initialStep : Number(box.dataset.lastStep || 0);

  const inspectors = createInspectors(box,stage,addAdjustments);
  function describeStep() {
    inspectors.select(selected);
    if (selected === 0 && desktopCreate.matches) {
      labelShuffle();
      renderFeaturedLooks();
    }
    if (selected === 2) syncGuide();
    const labels = steps.map(([,names]) => pickLocaleLabel(names));
    if (desktopCreate.matches) {
      labels[0] = pickLocaleLabel(['Foil','箔','箔','箔','포일','ฟอยล์']);
      labels[3] = pickLocaleLabel(['Border','枠','边框','邊框','테두리','กรอบ']);
    }
    const finish = pickLocaleLabel(['Finish','仕上げ','完成','完成','마무리','เสร็จสิ้น']);
    next.replaceChildren();
    next.append((labels[order()[order().indexOf(selected)+1]] || finish) + ' ', next128.firstElementChild.cloneNode());
    headings.forEach((h, i) => {
      const span = h.querySelector('.create-step-title85');
      if (span && labels[i]) span.textContent = labels[i];
    });
    Array.from(jumps.children).forEach(b=>{
      const i = Number(b.dataset.step);
      b.setAttribute('aria-current', i===selected ? 'step' : 'false');
      b.setAttribute('aria-label', labels[i]);
      b.textContent = labels[i];
      b.dataset.jp = ['箔','怪獣','裏面','飾り枠'][i];
    });
  }
  // Keep phone positions on the workspace node across sidebar rebuilds.
  const positions75 = box.phonePositions75 ||= new Map();
  function selectStep(i, move) {
    const phone = phoneHeader73.matches;
    if (phone && move) {
      if (i===selected) positions75.delete(selected);
      else positions75.set(selected, window.scrollY);
    }
    if (move && desktopCreate.matches && ui.mode !== 'kit') {
      const target = i === 2 ? 'sticker-back' : 'sticker';
      if (ui.mode !== target) labEl('headerViewModes').querySelector('[data-mode="'+target+'"]').click();
    } else if (move && !desktopCreate.matches && selected !== i && (i === 2 || selected === 2)) {
      const target = i === 2 ? 'sticker-back' : createPreviewMode();
      if (ui.mode !== target) labEl('headerViewModes').querySelector('[data-mode="'+target+'"]').click();
    }
    if (move && desktopCreate.matches && ui.sidebarCollapsed) box.toggleCreateLeft();
    selected = order().includes(i) ? i : 0;
    box.dataset.lastStep = selected;
    for (const child of box.querySelectorAll(':scope > [data-create-panel]'))
      child.classList.toggle('step-away62',Number(child.dataset.createPanel)!==selected);
    describeStep();
    choices.sync(stickers[ui.activeIdx]);
    if (!move) return;
    if (phone) {
      const target=positions75.get(selected) ?? Math.min(window.scrollY,labEl('pressHeader').offsetHeight);
      window.scrollTo({top:target,behavior:'instant'});
    } else box.scrollTop = 0;
    jumps.children[order().indexOf(selected)].focus({preventScroll:true});
    if (!phone && box.scrollHeight <= box.clientHeight && jumps.getBoundingClientRect().top < 0)
      jumps.scrollIntoView({block:'start'});
  }
  function buildTabs() {
    (desktopCreate.matches ? labEl('headerModeStrip') : box).prepend(jumps);
    footer.hidden = desktopCreate.matches;
    jumps.replaceChildren();
    for (const i of order()) {
      const jump = makeLabButton('',()=>selectStep(i,true));
      jump.dataset.step = i;
      applyToolIcon(jump,['Colourways','Builder','Series names','Borders'][i]);
      jump.type = 'button';
      jumps.append(jump);
    }
  }
  function resizeSteps() {
    buildTabs();
    selectStep(selected,false);
    box.syncSealAdjustments();
    syncSamples(stickers[ui.activeIdx]);
    syncBorder99(stickers[ui.activeIdx]);
    studioSamples.get('sCornerStyle')?.();
  }
  box.openCreateSound = () => {
    if (!desktopCreate.matches) return;
    if (selected !== 0) selectStep(0,true);
    inspectors.openSound();
  };
  buildTabs();
  desktopCreate.addEventListener('change',resizeSteps);
  box.append(footer);
  box.revealControl66 = el => {
    inspectors.reveal(el);
    const det = el.closest('details');
    if (det) det.open = true;
    const panel = el.closest('[data-create-panel]');
    if (panel && Number(panel.dataset.createPanel) !== selected)
      selectStep(Number(panel.dataset.createPanel), false);
  };
  selectStep(selected,false);
  for (const [id,key] of Object.entries({
    btnCreateAutoFit:'Fit', btnCreateAutoMatch:'Colourways', btnBrowseCollections:'Collections',
  })) applyToolIcon(labEl(id),key);
  const ro = new ResizeObserver(() => {
    const pinned = getComputedStyle(stage).position==='sticky' ? stage.offsetHeight + (parseFloat(getComputedStyle(stage).top)||0) : 0;
    jumps.style.setProperty('--stage-offset',pinned+'px');
  });
  ro.observe(stage);
  box.teardownCreateSteps = () => {
    desktopCreate.removeEventListener('change',resizeSteps);
    jumps.remove();
    inspectors.destroy();
    choices.restore();
    labEl('headerModeStrip').append(shuffle);
    delete box.syncSealAdjustments;
    phoneHeader73.removeEventListener('change', resizeCollections);
    ro.disconnect();
    delete box.revealControl66;
    delete box.teardownCreateSteps;
  };
  window.localizeCreateExtras = () => {
    if (!jumps.isConnected) return;
    for (const [node, labels] of adjustmentLabels) node.textContent = pickLocaleLabel(labels);
    box.syncSealAdjustments();
    choices.sync(stickers[ui.activeIdx]);
    labEl('btnBrowseCollections').textContent = pickLocaleLabel(['Browse collections','コレクションを見る','瀏覽系列','浏览系列','컬렉션 보기','ดูคอลเลกชัน']);
    renderFeaturedLooks();
    box.querySelector('label[for="inpCreateJpName"]').textContent = pickLocaleLabel(['Japanese name','日本語名','日文名稱','日文名称','일본어 이름','ชื่อภาษาญี่ปุ่น']);
    labEl('styleHeading').textContent = pickLocaleLabel(['Foil presets','箔見本','箔紙預設','箔纸预设','포일 프리셋','ชุดฟอยล์']);
    lock.nextElementSibling.textContent = pickLocaleLabel(['Lock creature & lettering','キャラと文字を固定','鎖定角色與文字','锁定角色与文字','캐릭터 및 글자 잠금','ล็อกตัวละครและตัวอักษร']);
    labelShuffle();
      labEl('artHeading').textContent = pickLocaleLabel(['Artwork','原画','原圖','原图','원화','ภาพต้นฉบับ']);
      labEl('letterHeading').textContent = pickLocaleLabel(['Front lettering','表の文字','正面文字','正面文字','앞면 글자','อักษรด้านหน้า']);
      labEl('backHeading').textContent = pickLocaleLabel(['Back content','裏書き','背面內容','背面内容','뒷면 내용','เนื้อหาด้านหลัง']);
      labEl('metaHeading').textContent = pickLocaleLabel(['Brand & series','ブランドとシリーズ','品牌與系列','品牌与系列','브랜드 및 시리즈','แบรนด์และซีรีส์']);
      labEl('seriesNameLabel').textContent = pickLocaleLabel(['Series name (optional)','シリーズ名（任意）','系列名稱（選填）','系列名称（选填）','시리즈 이름(선택 사항)','ชื่อซีรีส์ (ไม่บังคับ)']);
    previous128.setAttribute('aria-label',pickLocaleLabel(['Previous looks','前のスタイル','上一組','上一组','이전 스타일','แบบก่อนหน้า']));
    next128.setAttribute('aria-label',pickLocaleLabel(['Next looks','次のスタイル','下一組','下一组','다음 스타일','แบบถัดไป']));
    starter.firstChild.textContent = pickLocaleLabel(['Browse creatures','キャラクターを選ぶ','瀏覽角色','浏览角色','캐릭터 찾기','เลือกตัวละคร']);
    inspectors.localize();
    describeStep();
    syncBorder99(stickers[ui.activeIdx]);
  };
  window.localizeCreateExtras();

}

function mountFinishSidebar(box) {
  box.innerHTML = `<h2 id="finishTitle" class="pressHeading64" data-seal="仕"></h2>
    <div class="finishSize"><label for="createSealSize"></label><select id="createSealSize"></select></div>
    <section aria-labelledby="finishDigital">
      <h3 id="finishDigital" data-jp="画像保存"></h3>
      <small id="createPngInfo"></small>
      <button type="button" id="createPairZip"></button>
      <div class="finishFaces"><button type="button" id="btnDownloadSticker"></button>
        <button type="button" id="createBackPng"></button></div>
      <button type="button" id="btnCreateTransparent"></button>
    </section>
    <section aria-labelledby="finishPrint">
      <h3 id="finishPrint" data-jp="印刷・加工"></h3>
      <button type="button" id="finishAdvanced"></button>
    </section>
    <button type="button" id="createRefine"></button>`;
  const size = labEl('createSealSize'), originalSize = labEl('selStickerMm');
  size.replaceChildren(...Array.from(originalSize.options,o=>o.cloneNode(true)));
  size.onchange = () => {
    originalSize.value = size.value;
    originalSize.dispatchEvent(new Event('change',{bubbles:true}));
  };
  labEl('createPairZip').style.setProperty('--chrome-ico', studioIconMask('Save'));
  labEl('createRefine').onclick = () => document.querySelector('#workspaceTabs [data-workspace=Create]').click();
  labEl('finishAdvanced').onclick = () => openExportWizard94();
  window.syncCreatePane = () => {
    if (size.isConnected) size.value = String(getStickerMm());
  };
  window.localizeCreateExtras = () => {
    if (!size.isConnected) return;
    labEl('finishTitle').textContent = pickLocaleLabel(['Finish','仕上げ','完成','完成','마무리','เสร็จสิ้น']);
    size.previousElementSibling.textContent = pickLocaleLabel(['Seal size','シール寸法','貼紙尺寸','贴纸尺寸','스티커 크기','ขนาดสติกเกอร์']);
    labEl('finishDigital').textContent = pickLocaleLabel(['Digital downloads','画像保存','下載圖片','下载图片','이미지 다운로드','ดาวน์โหลดภาพ']);
    labEl('finishPrint').textContent = pickLocaleLabel(['Print & production','印刷・加工','印刷與加工','印刷与加工','인쇄 및 제작','การพิมพ์และการผลิต']);
    labEl('finishAdvanced').textContent = pickLocaleLabel(['Guided export','書き出しガイド','匯出指南','导出指南','내보내기 안내','คำแนะนำการส่งออก'])+' →';
    labEl('btnCreateTransparent').textContent = pickLocaleLabel(['Transparent front PNG','透過PNG（背景なし）','透明 PNG（無背景）','透明 PNG（无背景）','투명 PNG · 배경 없음','PNG โปร่งใส · ไม่มีพื้นหลัง']);
    labEl('createPngInfo').textContent = '2048 × 2048 px · ' + pickLocaleLabel(['No bleed','塗り足しなし','無出血','无出血','재단 여백 없음','ไม่มีระยะตัดตก']);
    labEl('btnDownloadSticker').textContent = pickLocaleLabel(['Front PNG','表面 PNG','正面 PNG','正面 PNG','앞면 PNG','ด้านหน้า PNG']);
    labEl('createBackPng').textContent = pickLocaleLabel(['Back PNG','裏面 PNG','背面 PNG','背面 PNG','뒷면 PNG','ด้านหลัง PNG']);
    labEl('createPairZip').textContent = pickLocaleLabel(['Download both sides (ZIP)','両面を保存 (ZIP)','下載雙面 (ZIP)','下载双面 (ZIP)','양면 저장 (ZIP)','ดาวน์โหลดทั้งสองด้าน (ZIP)']);
    labEl('createRefine').textContent = '← '+pickLocaleLabel(['Return to Create','制作に戻る','返回製作','返回制作','제작으로 돌아가기','กลับไปสร้าง']);
  };
  window.syncCreatePane();
  window.localizeCreateExtras();
  labEl('createBackPng').onclick = labEl('createPairZip').onclick =
  labEl('btnCreateTransparent').onclick = labEl('btnDownloadSticker').onclick = async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      const i = ui.activeIdx,
        s = stickers[i],
        name = pressName(s, i);
      if (btn.id === 'createBackPng') {
        downloadBlob(await makeStickerBackPng(i,2048,false), name + '_back.png');
        return;
      }
      if (btn.id === 'createPairZip') return await downloadSealPair(i,2048,false);
      const transparent = btn.id === 'btnCreateTransparent';
      const blob = await makeStickerPng(i, 2048, false, transparent, true);
      downloadBlob(blob, name + (transparent ? '_transparent.png' : '_sticker.png'));
    } catch (err) {
      showLabError(err);
    } finally {
      btn.disabled = false;
    }
  };
}

function creaturePickerTitle() {
  return pickLocaleLabel(['Browse creatures','怪獣を選ぶ','選擇怪獸','选择怪兽','괴수 선택','เลือกสัตว์ประหลาด']);
}

// The preview stays local to the dialog until the user chooses Use artwork.
async function browseCreateCreatures() {
  if (labEl('creaturePicker')) return;
  const seal = stickers[ui.activeIdx], t = pickLocaleLabel;
  const dialog = document.createElement('dialog');
  dialog.id = 'creaturePicker';
  dialog.setAttribute('aria-labelledby','creaturePickerTitle');
  dialog.innerHTML = `<header><h2 id="creaturePickerTitle"></h2><button type="button" class="ink-btn"></button></header>
    <div class="creatureShelf">
      <section><div class="creatureSources"><button type="button"></button><button type="button" disabled></button></div>
        <div class="creatureTiles"></div></section>
      <aside><img alt=""><strong aria-live="polite"></strong><small></small>
        <button type="button" class="ink-btn-oxblood" disabled></button>
        <button type="button" class="libraryLink"></button>
      </aside>
    </div>`;
  const q = selector => dialog.querySelector(selector);
  const [close, presets, saved, apply, library] = dialog.querySelectorAll('button');
  const grid = q('.creatureTiles'), proof = q('aside img');
  q('h2').textContent = creaturePickerTitle();
  close.textContent = t(['Cancel','キャンセル','取消','取消','취소','ยกเลิก']);
  presets.textContent = t(['Creatures','怪獣','怪獸','怪兽','괴수','สัตว์ประหลาด']);
  saved.textContent = t(['My creatures','保存済み','我的怪獸','我的怪兽','내 괴수','สัตว์ประหลาดของฉัน']);
  apply.textContent = t(['Use artwork','原画を使う','使用原畫','使用原画','그림 사용','ใช้ภาพ']);
  library.textContent = t(['Open full library','ライブラリを開く','開啟完整圖庫','打开完整图库','전체 라이브러리 열기','เปิดคลังทั้งหมด']) + ' →';
  const builtIn = characterPresets84().map(({model,labels}) => ({
    kind:'generated', model, name:t(labels), jpName:labels[studioLang === 'ja' ? 0 : 1]
  }));
  const current = getStickerArtUrl(seal);
  const currentLabel = t(['Current artwork','現在の原画','目前原畫','当前原画','현재 그림','ภาพปัจจุบัน']);
  let selected, busy = false;
  function preview(item, src) {
    selected = item;
    proof.hidden = !src;
    if (src) proof.src = src;
    q('aside strong').textContent = item ? item.name : currentLabel;
    q('aside small').textContent = item?.jpName || '';
    apply.disabled = !item;
  }
  function show(items) {
    presets.setAttribute('aria-pressed',String(items === builtIn));
    saved.setAttribute('aria-pressed',String(items !== builtIn));
    preview(null,current);
    grid.nextElementSibling?.remove();
    grid.replaceChildren();
    for (const item of items) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.setAttribute('aria-pressed','false');
      const img = new Image();
      img.alt = '';
      const name = document.createElement('strong'), jp = document.createElement('small');
      name.textContent = item.name;
      jp.textContent = item.jpName || '';
      tile.title = [item.name,item.jpName].filter(Boolean).join(' · ');
      tile.append(img,name,jp);
      tile.onclick = () => {
        grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
        tile.setAttribute('aria-pressed','true');
        preview(item,img.src);
      };
      grid.append(tile);
    }
    const pages = createEffectPager(grid,8,(tile,i) => {
      const img = tile.firstElementChild, item = items[i];
      if (!img.hasAttribute('src')) img.src = item.kind === 'uploaded'
        ? item.dataUrl : svgToDataUrl(buildMonsterSvg(item.model));
    });
    pages.localize();
    grid.nextElementSibling.hidden = items.length <= 8;
  }
  presets.onclick = () => show(builtIn);
  close.onclick = () => dialog.close();
  library.onclick = () => { dialog.close(); window.openCharacters84('gallery'); };
  dialog.onkeydown = e => e.stopPropagation();
  dialog.oncancel = e => { if (busy) e.preventDefault(); };
  dialog.onclose = () => dialog.remove();
  apply.onclick = async () => {
    if (busy || !selected || seal !== stickers[ui.activeIdx]) return;
    busy = true;
    q('.creatureShelf').inert = close.disabled = true;
    try {
      if (await applyCharacterLibraryItemToSeal86(selected,seal)) dialog.close();
    } catch (error) {
      console.warn('Creature artwork',error);
      toast(t(['Could not apply artwork','原画を適用できません','無法套用原畫','无法应用原画','그림 적용 실패','ใช้ภาพไม่ได้']));
    } finally {
      busy = false;
      q('.creatureShelf').inert = close.disabled = false;
    }
  };
  document.body.append(dialog);
  show(builtIn);
  dialog.showModal();
  const items = (await loadCharacterLibrary86()).filter(item =>
    item.kind === 'uploaded' ? item.dataUrl : item.kind === 'generated' && item.model);
  if (!dialog.open) return;
  saved.textContent += ' · ' + items.length;
  saved.disabled = !items.length;
  saved.onclick = () => show(items);
}

function renderStudioFinder(area, open, previousQuery = '') {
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
  const leave = action => () => {
    labEl('pressLab').close();
    action();
  };
  const view = pickLocaleLabel(['View','表示','檢視','视图','보기','มุมมอง']);
  const workspace = pickLocaleLabel(['Workspace','作業画面','工作區','工作区','작업 공간','พื้นที่ทำงาน']);
  const createTab = document.querySelector('#workspaceTabs [data-workspace="Create"]');
  const create = createTab.textContent.trim();
  const lab = labEl('btnMenuDesignLab').textContent.trim();
  const stepButton = step => document.querySelector('#createStepNav [data-step="'+step+'"]');
  const goCreate = (step, then) => leave(() => {
    createTab.click();
    stepButton(step)?.click();
    then?.();
  });
  if (desktopCreate.matches) {
    for (const [step, names, tags] of [
      [1,['Creature','怪獣','怪獸','怪兽','괴수','สัตว์ประหลาด'],'creature monster artwork upload auto fit shape die cut custom colours palette'],
      [0,['Foil','箔','箔','箔','박','ฟอยล์'],'foil holographic brightness surface background presets shuffle'],
      [3,['Border','枠','邊框','边框','테두리','กรอบ'],'border frame pattern trim accent width density colour wheel'],
      [2,['Seal Back','裏面','背面','背面','뒷면','ด้านหลัง'],'seal back backing paper peel line field notes rumour specimen stats']
    ]) {
      const button = stepButton(step);
      rows.push([button?.textContent.trim() || pickLocaleLabel(names),tags+' '+(button?.dataset.jp || names[1]),goCreate(step),create]);
    }
    for (const [step,id,index,names,tags] of [
      [0,'foilSubjects',0,['Background FX','背景効果','背景效果','背景效果','배경 효과','เอฟเฟกต์พื้นหลัง'],'background effects patterns'],
      [0,'foilSubjects',1,['Manga SFX','擬音','漫畫音效','漫画音效','만화 효과음','เสียงการ์ตูน'],'manga sound effects sound FX onomatopoeia rotate'],
      [3,'borderSubjects',0,['Border pattern','枠模様','邊框圖案','边框图案','테두리 무늬','ลายกรอบ'],'border patterns trim accent'],
      [3,'borderSubjects',1,['Corner ornaments','角飾り','角飾','角饰','모서리 장식','ลายมุม'],'corner ornaments fill size']
    ]) {
      const shape = stickers[ui.activeIdx].dieCutShape;
      if (step === 3 && index === 1 && shape && shape !== 'square') continue;
      const button = () => labEl(id)?.querySelectorAll('button')[index];
      rows.push([button()?.textContent.trim() || pickLocaleLabel(names),tags+' '+names[1],goCreate(step,()=>button()?.click()),create]);
    }
    // Finish unmounts the Create sidebar. Resolve controls after switching workspaces.
    for (const [step,id,tags,names] of [
      [1,'simpleTitle20','monster name title lettering',['Monster name','怪獣名','怪獸名稱','怪兽名称','괴수 이름','ชื่อสัตว์ประหลาด']],
      [1,'inpCreateJpName','japanese name katakana',['Japanese name','日本語名','日文名稱','日文名称','일본어 이름','ชื่อภาษาญี่ปุ่น']],
      [1,'inpCreateBadgeNum','seal number badge',['Seal No.','シール番号','貼紙編號','贴纸编号','씰 번호','หมายเลขซีล']],
      [2,'inpStudioBrand','store brand',['Store / brand','店名・ブランド','商店／品牌','商店／品牌','상점 / 브랜드','ร้านค้า / แบรนด์']],
      [2,'inpCreateSeriesName','series name',['Series name','シリーズ名','系列名稱','系列名称','시리즈 이름','ชื่อซีรีส์']]
    ]) {
      const label = document.querySelector('label[for="'+id+'"]');
      const name = label?.querySelector('span')?.textContent || label?.firstChild?.textContent;
      rows.push([name?.trim() || pickLocaleLabel(names),tags+' '+names[1],goCreate(step,()=>revealCreateControl66(id,true)),create]);
    }
    rows.push([labEl('monsterGuideLink')?.textContent || pickLocaleLabel(['Advanced field guide','妖怪生態図鑑','進階圖鑑','高级图鉴','고급 도감','คู่มือขั้นสูง']),
      'monster field guide ecology biography traits analyse artwork 妖怪生態図鑑',goCreate(2,()=>labEl('monsterGuideLink').click()),create]);
  }
  for (const [id,tags] of [
    ['btnProjects','my projects library'],['btnOpenQuickTour','help quick tour'],
    ['btnShowShortcuts','keyboard shortcuts'],['btnHeaderExport','export download png svg psd zip'],
    ['btnOpenExportWizard','guided export wizard']
  ]) {
    const button = labEl(id);
    rows.push([button.textContent.trim(),tags,leave(()=>button.click()),workspace]);
  }
  rows.push([pickLocaleLabel(['White ink and registration','白版と見当','白墨與套準','白墨与套准','흰색 잉크 및 정합','หมึกขาวและการจัดตำแหน่ง']),'spot white underbase choke mask',leave(()=>openPressOutput('white')),workspace]);
  rows.push([labEl('studioKitView').textContent, 'preview sticker card full kit', leave(openStudioKit), view]);
  rows.push([pickEnJa('Asset Library', '素材ライブラリ · Asset Library'), "assets library artwork logos borders crests patterns palettes materials foil 素材 原画 ロゴ 枠 家紋 地紋 配色", leave(() => openAssetLibrary89('artwork')), view]);
  rows.push([inkLibraryTitle(), "inks colours colors palette dentoshoku traditional japanese 日本の伝統色", leave(() => openInkLibrary()), view]);
  rows.push([catalogueLabel87(), "catalog catalogues swipe templates looks gallery collections 見本帳",leave(() => openLooks87()),view]);
  for (const button of document.querySelectorAll('#headerViewModes .mode-btn')) {
    if (['kit','sticker','sticker-back'].includes(button.dataset.mode)) {
      const names = {
        sticker:['Front','表','正面','正面','앞면','ด้านหน้า'],
        'sticker-back':['Back','裏','背面','背面','뒷면','ด้านหลัง'],
        kit:['Both sides','両面','雙面','双面','양면','ทั้งสองด้าน']
      }[button.dataset.mode];
      rows.push([pickLocaleLabel(names),names[0]+' seal view '+names[1],leave(() => {
        if (!['Create','Finish','Studio'].includes(document.body.dataset.workspace)) createTab.click();
        button.click();
      }),view]);
    }
  }
  for (const button of document.querySelectorAll('#workspaceTabs button[data-workspace]')) {
    if (!button.hidden && ['Create','Finish'].includes(button.dataset.workspace)) rows.push([button.textContent.trim(),button.dataset.workspace,
      leave(() => button.click()),workspace]);
  }
  const aliases = {
    'Backing cards': 'card front back packaging studio QR credits',
    'Header cards': 'Header Studio folded bag packaging sofubi',
    'Ofuda & Senjafuda': 'paper seal talisman strip studio',
    'Box dielines': 'Tuck-Box Studio blind box packaging',
    'Character library': 'saved profiles character library folders',
    Builder: 'creature builder character creator yokai chibi body props parts キャラクター 妖怪',
    'Seal back': 'advanced backing paper reverse ura seal',
    Artwork: 'artwork placement filters remove background cutout upload',
    Borders: 'advanced border corners ornaments individual',
    'Compare foils': 'holographic tilt reflection',
    Crests: 'kamon emblem 紋章',
    History: 'restore autosave recovery backup',
    Layers: 'ornament brocade wave textile',
    Collections: 'theme preset style surprise',
    Surfaces: 'stock foil tint',
    Lettering: 'lettering studio font title name text Japanese reading furigana kanji',
  };

  for (const b of document.querySelectorAll('#pressLab nav button')) {
    const tab = b.dataset.panel;
    if (!tab || ['Search','Recent','Favourites'].includes(tab) || PRODUCTION_PRINT_TOOLS.has(tab)) continue;
    if (tab === 'Character library' && desktopCreate.matches)
      rows.push([creaturePickerTitle(),'browse creatures monster gallery 怪獣図鑑',goCreate(1,browseCreateCreatures),create]);
    rows.push([b.textContent.trim(),tab+' '+(aliases[tab] || ''),() => open(tab),lab]);
  }
  STUDIO_COLLECTIONS.forEach(([jp, en], i) =>
    rows.push([
      jp + ' · ' + en,
      'Collections',
      () => {
        open('Collections');
        area.querySelectorAll('.collection-list button')[i]?.click();
      }, pickEnJa('Collection','コレクション'),
    ])
  );
  // Only expose settings with an active editor. The retired artwork and text
  // panes contain shadow controls used for compatibility with saved projects.
  const editorByTab = new Map([...SEAL_EDITORS].map(([tool,tab]) => [tab,tool]));
  for (const el of document.querySelectorAll(
    '#stickerPanes :is(input,select,textarea)[id],#cardPanes :is(input,select,textarea)[id]'
  )) {
    const pane = el.closest('.stab-pane,.ctab-pane');
    if (!pane || ['hidden','file'].includes(el.type) || el.disabled) continue;
    const [side, tab] = pane.id.split('-'), isCard = side === 'ctab';
    if (isCard ? !['front','back','style'].includes(tab) : !editorByTab.has(tab)) continue;
    const owner = document.querySelector(isCard ? '[data-ctab="'+tab+'"]' : '[data-stab="'+tab+'"]');
    if (!owner) continue;
    const hidden = el.closest('[hidden],.hidden,#legacyCornerControls,[aria-hidden="true"]');
    if (hidden && pane.contains(hidden) && hidden !== pane) continue;
    const label = el.closest('label')?.cloneNode(true);
    label?.querySelectorAll('input,select,textarea,button').forEach((n) => n.remove());
    const prev = el.previousElementSibling;
    const name = (
      label?.textContent.trim() ||
      el.getAttribute('aria-label') ||
      el.title ||
      (prev?.matches('span,div.folio-range-row') ? prev.textContent : '') ||
      el.placeholder ||
      ''
    )
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 82);
    if (!name) continue;
    const words = el.id.replace(/^(btn|chk|sel|inp|[sc])(?=[A-Z])/, '').replace(/([a-z])([A-Z])/g, '$1 $2');
    rows.push([
      name + ' · ' + owner.textContent.trim(),
      words + ' ' + tab,
      () => {
        if (isCard) openBackingCardStudio(tab);
        else openSealEditor(editorByTab.get(tab));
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
      lab,
    ]);
  }
  const out = labEl('finderResults');
  const helper = document.createElement('div');
  helper.className = 'finder-guide';
  helper.textContent = pickLocaleLabel(['↑ ↓ Choose　↵ Open　Esc Close','↑ ↓ 選択　↵ 開く　Esc 閉じる','↑ ↓ 選擇　↵ 開啟　Esc 關閉','↑ ↓ 选择　↵ 打开　Esc 关闭','↑ ↓ 선택　↵ 열기　Esc 닫기','↑ ↓ เลือก　↵ เปิด　Esc ปิด']);
  out.before(helper);
  input.setAttribute('role','combobox');
  input.setAttribute('aria-controls',out.id);
  input.setAttribute('aria-expanded','true');
  out.setAttribute('role','listbox');
  const normalize = text => text.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const seen = new Set();
  const entries = rows.filter(([label,,,group]) => {
    const key = group + ':' + normalize(label);
    if (!label.trim() || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(([label,extra,go,group]) => ({
    label, name:normalize(label), command:group === view ? normalize(extra + ' ' + label).split(/\s+/) : [], tags:normalize(extra), go, group
  }));
  let index, selected = -1;
  function select(i, scroll) {
    const buttons = out.children;
    if (!buttons.length) return;
    buttons[selected]?.setAttribute('aria-selected','false');
    selected = (i + buttons.length) % buttons.length;
    const button = buttons[selected];
    button.setAttribute('aria-selected','true');
    input.setAttribute('aria-activedescendant',button.id);
    if (scroll) button.scrollIntoView({block:'nearest'});
  }
  function filter() {
    const query = normalize(input.value);
    const terms = query.split(/\s+/);
    const score = item => item.name === query ? 0 : item.name.startsWith(query) ? 1 : item.name.includes(query) ? 2 : 3;
    const results = entries.filter(item => terms.every(t => (item.name+' '+item.tags).includes(t)));
    if (query) results.sort((a,b) => score(a)-score(b));
    if (query.length >= 3 && !results.length && window.Fuse) {
      index ||= new Fuse(entries, {keys:[{name:'command',weight:1},{name:'name',weight:0.8},{name:'tags',weight:0.2}],threshold:0.32,ignoreLocation:true});
      for (const {item} of index.search(query,{limit:10})) if (!results.includes(item)) results.push(item);
    }
    out.replaceChildren();
    out.scrollTop = 0;
    selected = -1;
    input.removeAttribute('aria-activedescendant');
    results.forEach(({label,group,go},i) => {
      const b = makeLabButton(label, go);
      b.id = 'finderOption'+i;
      b.setAttribute('role','option');
      b.setAttribute('aria-selected','false');
      const tag = document.createElement('small');
      tag.textContent = group;
      b.prepend(tag);
      out.append(b);
    });
    if (!results.length) out.textContent = pickEnJa('No matching controls', '該当なし');
    else select(0,false);
  }
  input.oninput = filter;
  input.onkeydown = e => {
    if (e.isComposing) return;
    if (['ArrowDown','ArrowUp','Enter'].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Enter') out.children[selected]?.click();
      else select(selected + (e.key === 'ArrowDown' ? 1 : -1),true);
    }
  };
  input.value = previousQuery;
  filter();
  input.focus();
}
function restoreSidebarTabs() {
  for (const a of ['stab', 'ctab']) {
    const tabs = [...document.querySelectorAll('[data-' + a + ']')];
    tabs.find((b) => b.dataset[a] === readStudioPref(a, ''))?.click();
    for (const b of tabs) b.addEventListener('click', () => writeStudioPref(a, b.dataset[a]));
  }
  if (document.body.dataset.workspace === 'Studio') ui.sidebarPanel = 'sticker';
  for (const side of ['Sticker', 'Card'])
    labEl('btnSide' + side).addEventListener('click', () => writeStudioPref('side', side.toLowerCase()));
}

// Heads use the same editable parts as Design Lab → Builder.

// The guide reads the same effective fields as the printed reverse.
    function mountSealGuide(root, includeLink = true) {
    let language, fields = [];
    function update(patch, live=false) {
      if (!live && historyDebounceTimer !== null) commitHistoryNow();
      Object.assign(stickers[ui.activeIdx],patch);
      renderStage();
      if (live) scheduleHistoryCommit();
      else { syncAllControls(); commitHistoryNow(); }
      sync();
    }
    function build() {
      language = studioLang;
      fields = [];
      const header = root.querySelector(".backGuideHeader");
      root.replaceChildren(...(header ? [header] : []));
      for (const [key,labels] of [
        ['lore',['Field Notes','観察記録','觀察筆記','观察笔记','관찰 기록','บันทึก']],
        ['rumour',['Rumour','噂','傳聞','传闻','소문','ข่าวลือ']],
        ['stats',['Specimen stats','標本データ','標本數據','标本数据','표본 정보','ค่าสถานะ']]
      ]) {
        const section = document.createElement('section');
        section.innerHTML = '<div><strong></strong><label><input type="checkbox" role="switch"> </label></div>';
        const name = pickLocaleLabel(labels);
        section.querySelector('strong').textContent = name;
        const show = section.querySelector('input');
        const caption = pickLocaleLabel(['Show','表示','顯示','显示','표시','แสดง']);
        show.parentNode.append(caption);
        show.setAttribute('aria-label',caption+' '+name);
        show.onchange = () => {
          const seal = stickers[ui.activeIdx];
          const shown = {...backSections(seal),[key]:show.checked};
          const initial = {};
          if (!seal.uraSections) {
            for (const f of fields.slice(0,2)) {
              const {prop,input} = f.inputs[0];
              if (f.show.checked || f.key===key) initial[prop] = input.value;
            }
          }
          update({...initial,uraSections:shown});
        };
        const inputs = [];
        for (const [prop,label,max] of key === 'stats' ? [
          ['uraHeight',pickEnJa('Height','身長'),12],['uraWeight',pickEnJa('Weight','体重'),12],
          ['uraOrigin',pickEnJa('Origin','出身'),14],['uraPower','PWR'],['uraDefense','DEF'],['uraSpeed','SPD']
        ] : [[key === 'lore'?'uraLore':'uraRumours',name,140]]) {
          const wrap = document.createElement('label');
          const input = document.createElement(key === 'stats'?'input':'textarea');
          const count = document.createElement('small');
          if (key === 'stats') wrap.append(label);
          input.setAttribute('aria-label',label);
          if (max) input.maxLength = max;
          else {input.type='number'; input.min=0; input.max=100;}
          input.oninput = () => {
            if (!max && !input.validity.valid) return;
            update({[input.dataset.field]:max ? input.value : Math.min(100,Math.max(0,+input.value))},true);
          };
          input.onchange = () => {
            if (!max) input.value = String(Math.max(0,Math.min(100,Number(input.value))));
            update({[input.dataset.field]:max ? input.value : Number(input.value)});
          };
          wrap.append(input,count);
          section.append(wrap);
          inputs.push({prop,input,count,max});
        }
        const regenerate = pickLocaleLabel(['Regenerate','再生成','重新生成','重新生成','다시 생성','สร้างใหม่']);
        const again = makeLabButton(regenerate, () => {
          const seal = stickers[ui.activeIdx];
          const {input} = inputs[0];
          const field = input.dataset.field;
          const mode = field === 'uraRumor' ? 'shortRumour' : key;
          let turn = Math.floor(Math.random()*1000000), patch;
          for (let i=0; i<12; i++) {
            patch = sealSuggestion(seal,mode,turn++);
            if (field === 'uraFieldNote') patch = {uraFieldNote:shortFieldNote(patch.uraLore)};
            if (String(patch[field]) !== input.value) break;
          }
          update(patch);
        });
        again.className = 'regenerateSection';
        again.setAttribute('aria-label',regenerate+' · '+name);
        again.dataset.section = key;
        show.parentNode.before(again);
        fields.push({key,show,inputs,again});
        root.append(section);
      }
      if (!includeLink) return;
      const guide = makeLabButton(pickLocaleLabel(['Advanced field guide','図鑑の詳細設定','進階描述與數值','高级描述与属性','상세 설명 및 능력치','คำอธิบายและสถิติขั้นสูง']), () => openFieldGuide43(guide));
      guide.id = 'monsterGuideLink';
      guide.classList.add('guide-full');
      guide.setAttribute('aria-haspopup','dialog');
      header.replaceChildren(header.firstElementChild,guide);
    }
    function sync() {
      if (language !== studioLang || !fields.length) build();
      const s = stickers[ui.activeIdx], shown = backSections(s), c = sealBackContent(s);
      const defaults = {uraLore:c.loreRaw,uraRumours:!s.uraSections && c.noteBelow && !shown.stats ? c.mainText : c.rumorText,uraHeight:c.effHeight,uraWeight:c.effWeight,uraOrigin:c.effOrigin,
        uraPower:card.statPower??85,uraDefense:card.statDefense??70,uraSpeed:card.statSpeed??60};
      for (const {key,show,inputs,again} of fields) {
        show.checked = shown[key];
        again.disabled = !show.checked;
        for (const {input} of inputs) input.parentNode.hidden = !show.checked;
        for (const {prop,input,count,max} of inputs) {
          const strip = !s.uraSections && shown[key] && (key==='lore'?c.noteBelow:key==='rumour'&&!c.noteBelow);
          input.dataset.field = strip ? (key==='lore'?'uraFieldNote':'uraRumor') : prop;
          if (max) input.maxLength = key === 'lore' ? 110 : strip ? 72 : max;
          if (document.activeElement!==input || key==='stats' && !max && !input.validity.valid)
            input.value = s[input.dataset.field] === 0 ? 0 :
              s[input.dataset.field] || (strip ? c.stripText : defaults[prop] ?? c.mainText);
          if (max) count.textContent = input.value.length+'/'+input.maxLength;
        }
      }
    }
    return sync;
  }

// Browsing either catalogue leaves the active seal and undo history untouched.

// Reuse the original pickers and their event handlers across workspace changes.
function openCreateChoice(id) {
  document.querySelector('#workspaceTabs [data-workspace=Create]').click();
  const target = labEl(id);
  const panel = target.closest('[data-create-panel]');
  labEl('createStepNav').querySelector('[data-step="'+panel.dataset.createPanel+'"]').click();
  requestAnimationFrame(() => {
    if (!target.isConnected || document.body.dataset.workspace !== 'Create') return;
    revealCreateControl66(id);
    target.querySelector('select,button')?.focus({preventScroll:true});
  });
}

function mountCreateChoices() {
  const font = labEl('sTitleFont'), block = labEl('createNameFont');
  const browse = labEl('browseTitleFonts');
  browse.onclick = () => font.browseFonts();
  const moved = [];
  for (const key of ['shape']) {
    const picker = labEl(key+'Picker');
    const marker = document.createComment(key);
    picker.before(marker);
    moved.push([marker,picker]);
    labEl(key+'Options').append(picker);
    picker.hidden = false;
  }
  const compatible = document.createElement('select');
  compatible.setAttribute('aria-label',tUi('Monster name font'));
  compatible.onchange = () => {
    setStudioChoice(font,compatible.value);
    recordRecentFont38(compatible.value);
  };
  let sample, catalogue, version;
  const paint = sampleRow99(labEl('nameSamples'),compatible,'titleFont','family',[
    ['Previous fonts','前の書体','上一組字型','上一组字体','이전 글꼴','แบบอักษรก่อนหน้า'],
    ['Next fonts','次の書体','下一組字型','下一组字体','다음 글꼴','แบบอักษรถัดไป']
  ], () => [sample,version], (_,family) => {
    const entry = catalogue.get(family);
    const line = document.createElement('span');
    line.style.fontFamily = JSON.stringify(family);
    line.style.fontWeight = entry?.weight || 400;
    const chars = Array.from(sample);
    const split = chars.length > 9 ? Math.ceil(chars.length/2) : chars.length;
    line.textContent = chars.slice(0,split).join('')+(split < chars.length ? '\n'+chars.slice(split).join('') : '');
    line.style.setProperty('--sample-size',Math.min(28,105/split)+'cqw');
    if (entry) ensureFontLoaded(entry,sample).catch(() => {
      line.title = tUi('Font unavailable. Showing a fallback.');
    });
    return line;
  });

  function sync(s) {
    if (!s) return;
    for (const [key,id,label] of [['shape','sDieCutShape','Seal shape']]) {
      const summary = labEl(key+'Options').querySelector('summary');
      summary.textContent = tUi(label);
      summary.setAttribute('aria-label',summary.textContent+' · '+(labEl(id).selectedOptions[0]?.text || ''));
      if (desktopCreate.matches) {
        const name = (labEl(id).selectedOptions[0]?.text || '').replace(/^\d+\.\s*/, '').replace(/ Seal$/, '');
        const heading = document.createElement('strong');
      heading.textContent = tUi(label);
      heading.dataset.jp = '型抜き';
      const selectedName = document.createElement('span');
      selectedName.textContent = name;
      summary.replaceChildren(heading,selectedName);
      }
    }
    if (block.classList.contains('step-away62') || !font.options.length) return;
    const name = s.titleText?.trim() || 'HAKU';
    const signature = [name,font.options.length,studioLang,LOCAL_FONTS.map(f => f.family)].join('/');
    compatible.value = font.value;
    if (version !== signature || compatible.selectedIndex < 0) {
      version = signature;
      sample = name;
      catalogue = new Map(getAllLetteringFonts38().map(f => [f.family,f]));
      compatible.replaceChildren();
      const distinct = ['Anton','Alfa Slab One','Bangers','Yuji Boku','Dela Gothic One','Noto Serif JP','Reggae One','Black Ops One'];
      const rank = family => distinct.includes(family) ? distinct.indexOf(family) : distinct.length;
      for (const opt of Array.from(font.options).sort((a,b)=>rank(a.value)-rank(b.value))) {
        if (opt.value && (opt.selected || checkFontGlyphCoverage38(catalogue.get(opt.value),sample).ok))
          compatible.add(new Option(opt.text,opt.value));
      }
    }
    compatible.value = font.value;
    block.querySelector('strong').textContent = tUi('Font')+' · '+font.value;
    browse.textContent = tUi('Browse all fonts');
    paint(s);
  }
  return {sync,restore() {
    for (const [marker,picker] of moved) {
      picker.hidden = true;
      picker.querySelectorAll('details').forEach(d => d.open = false);
      marker.replaceWith(picker);
    }
  }};
}

function sampleRow99(row, select, field, dataKey, arrows, signature, draw, fit = 'slice', getModel = () => stickers[ui.activeIdx]) {
  const grid = ['foilSamples97','borderSamples99','cornerSamples','nameSamples'].includes(row.id);
  let size = 4;
  let page = 0, previousSelection = '', previousPage = '';
  function arrow(delta) {
    const button = makeLabButton(delta < 0 ? '‹' : '›', () => {
      const count = Math.ceil(select.options.length / size);
      if (!count) return;
      page = (page + delta + count) % count;
      refresh(getModel());
    });
    button.type = 'button';
    row.append(button);
    return button;
  }
  const prev = arrow(-1);
  function addChip() {
    const chip = makeLabButton('', () => {
      select.value = chip.dataset[dataKey];
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    chip.type = 'button';
    row.insertBefore(chip,next);
    return chip;
  }
  const next = arrow(1);
  const chips = [];
    const dots = document.createElement('div');
    dots.className = 'sampleDots';
    dots.setAttribute('aria-hidden','true');
    row.pageDots = dots;
    row.after(dots);
  function refresh(s) {
    const options = select.options;
    if (!options.length) return;
    // The same corner controls also appear outside desktop Create.
    size = grid && desktopCreate.matches && row.closest('#compactToolsBar') ? (row.closest('#createBorder') ? 9 : 6) : 4;
    while (chips.length < size) chips.push(addChip());
    while (chips.length > size) chips.pop().remove();
    const active = field !== 'holoStyle' || s.backdrop === 'holo';
    const selected = select.value;
    const selection = [size,ui.activeIdx, active, selected].join('/');
    if (selection !== previousSelection) {
      page = Math.floor(Math.max(0, select.selectedIndex) / size);
      previousSelection = selection;
    }
    const key = JSON.stringify([size,page, studioLang, options.length, ...signature(s)]);
    if (previousPage !== key) {
      const pages = Math.ceil(options.length / size);
      if (page >= pages) page = 0;
      if (dots.childElementCount !== pages)
        dots.replaceChildren(...Array.from({length:pages},()=>document.createElement('i')));
      [...dots.children].forEach((dot,i)=>dot.classList.toggle('current',i===page));
      [prev, next].forEach((button, i) => {
        button.title = pickLocaleLabel(arrows[i]);
        button.setAttribute('aria-label', button.title);
      });
      row.setAttribute('aria-label', (select.getAttribute('aria-label') || select.previousElementSibling.textContent) + ' · ' + (page + 1) + '/' + Math.ceil(options.length / size));
      chips.forEach((chip, i) => {
        const opt = options[page * size + i];
        chip.hidden = !opt;
        if (!opt) return;
        chip.dataset[dataKey] = opt.value;
        chip.title = opt.textContent;
        if (studioLang === 'en' && (field === 'holoStyle' || field === 'dieCutShape')) {
          const jp = I18N_TEXT_MAP[chip.title.replace(/^\d+\.\s*/, '')]?.[0];
          if (jp) chip.title += ' · '+jp;
        }
        delete chip.dataset.match;
        if (row.id === 'cornerSamples' && opt.value === 'match') {
          chip.dataset.match = pickLocaleLabel(['Match','連動','匹配','匹配','일치','จับคู่']);
        }
        chip.setAttribute('aria-label', chip.title);
        const plain = ['borderStyle','cornerStyle'].includes(field) && ['blank','none'].includes(opt.value);
        const preview = plain ? `<svg viewBox="0 0 100 76"><g fill="none" stroke="currentColor" stroke-width="2">${opt.value==='none'
          ? '<circle cx="50" cy="26" r="15"/><path d="M39 37L61 15"/>'
          : field==='cornerStyle' ? '<rect x="35" y="11" width="30" height="30"/>'
          : '<path d="M35 42V13H66M43 42V21H66"/>'}</g><text x="50" y="62" text-anchor="middle" font-size="14" fill="currentColor">${escXml(chip.title)}</text></svg>`
          : draw(s, opt.value, i);
        if (typeof preview === 'string') {
          chip.innerHTML = preview;
          chip.firstElementChild.setAttribute('preserveAspectRatio', 'xMidYMid ' + (plain ? 'meet' : fit));
        } else chip.replaceChildren(preview);
        chip.firstElementChild.setAttribute('aria-hidden', 'true');
      });
      previousPage = key;
    }
    for (const chip of chips)
      chip.setAttribute('aria-pressed', String(active && !chip.hidden && chip.dataset[dataKey] === selected));
  }
  return refresh;
}
function mountBorderSamples(row, borderQuick) {
  return sampleRow99(row, borderQuick, 'borderStyle', 'border', [
    ['Previous borders','前の飾り枠','上一組邊框','上一组边框','이전 테두리','กรอบก่อนหน้า'],
    ['Next borders','次の飾り枠','下一組邊框','下一组边框','다음 테두리','กรอบถัดไป']
  ], s => [s.gold,s.accent,s.patternDens,s.borderW,s.borderFill,s.borderFinishes], (s, value, i) => {
    const id = row.id + '-' + i;
    const frame = borderPaints(s,id+'-',3,76,0);
    const ink = escXml(frame.accent || '#29211f');
    const paper = escXml(frame.gold || '#eac568');
    if (desktopCreate.matches) {
      const band = Math.max(16,Math.min(30,Math.round(23*(s.borderW || 1))));
      const tile = Math.max(8,Math.min(32,band/(s.patternDens || 1)));
      const edge = 3+band;
      const bandPath = `<path d="M72 4H4V76H${edge-1}V${edge-1}H72" fill="url(#${id})"/>`;
      const patternInk = frame.accent === s.accent ? ink : '#fff';
      const overlay = frame.accent === s.accent ? bandPath : paintBorderBand(id+'mask',bandPath,ink,76);
      return `<svg viewBox="-1 -1 74 78" aria-hidden="true">
        <defs>${frame.defs}${buildCutlerPatternDef(id,value,patternInk,patternInk,tile,1.45)}</defs>
        <path d="M72 3H3V76H${edge}V${edge}H72" fill="${paper}" stroke="${ink}" stroke-width="3"/>
        ${overlay}
        <path d="M72 ${edge+4}H${edge+4}V76" fill="none" stroke="${ink}"/>
      </svg>`;
    }
    const height = 40;
    return `<svg viewBox="0 0 60 ${height}"><defs>${frame.defs}${buildCutlerPatternDef(id, value, ink, ink, 23, 1.7)}</defs>
      <rect width="60" height="${height}" fill="${paper}"/><rect width="60" height="${height}" fill="url(#${id})"/></svg>`;
  }, 'meet');
}

// Create only. Six per desktop page, ordered by expected appeal, not finish number.
const createFoilOrder = [
  NEW_SEAL_FOIL, 'star38', 'diamond38', 'cracked', 'rainbow', 'secret-gold',
  'blackprism38', 'cosmos', 'glitter', 'aurora', 'radiant', 'grid38',
  'gold', 'silver', 'leaf38', 'silver38', 'angel38', 'pearl38',
  'fan38', 'faninv38', 'wave38', 'kirikane', 'raden', 'scale',
  'ice22', 'glass38', 'confetti', 'oil', 'reverse', 'phosphor',
  'satinGold', 'satinSilver', 'emboss38', 'lathe22', 'dotfoil', 'omamori38',
];

function orderedCreateFoils(options) {
  const priority = opt => {
    const index = createFoilOrder.indexOf(opt.value);
    return index < 0 ? createFoilOrder.length : index;
  };
  return Array.from(options)
    .filter(opt => opt.value && opt.value !== 'custom21')
    .sort((a, b) => priority(a) - priority(b));
}

// Keep the stock picker and Background FX thumbnails in sync with the live proof.
function foilSampleSignature(s) {
  return [s.col1, s.foilTint30, s.foilLift38, s.foilAsset21, s.foilEditor48?.enabled ? s.foilEditor48 : null];
}

function mountFoilSamples(row, foilQuick) {
  return sampleRow99(row, foilQuick, 'holoStyle', 'stock', [
    ['Previous foils','前の箔','上一組箔紙','上一组箔纸','이전 포일','ฟอยล์ก่อนหน้า'],
    ['Next foils','次の箔','下一組箔紙','下一组箔纸','다음 포일','ฟอยล์ถัดไป']
  ], foilSampleSignature, (s, holoStyle, i) =>
    buildFoilSampleSvg97({ ...s, holoStyle }, row.id + '-' + i + '-'));
}
