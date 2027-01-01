'use strict';

function recentIds90() {
  const ids = readStudioPref('opened90', []);
  return Array.isArray(ids) ? ids : [];
}

function goTo90(mode) {
  if (mode === 'box') return openBoxStudio99();
  if (mode === 'header-card') return openHeader42();
  if (mode === 'ofuda') return openOfudaStudio();
  if (mode === 'spread') return openBackingCardStudio('style');
  if (mode === 'card-front' || mode === 'card-back') return openBackingCardStudio(mode.slice(5));
  document.querySelector('.mode-btn[data-mode="' + mode + '"]')?.click();
}

function editorSwitch90(dialog) {
  const done = dialog.querySelector('#done42, #ofudaDoneBtn, #boxDoneBtn99');
  if (!done) return;
  const currentMode = done.id === 'done42' ? 'header-card' : done.id === 'ofudaDoneBtn' ? 'ofuda' : 'box';
  const select = document.createElement('select');
  select.className = 'switch90';
  const label = pickEnJa('Switch to…', '切り替え…');
  select.setAttribute('aria-label', label);
  select.add(new Option(label, ''));
  for (const [mode, title] of [
    ['spread',pickEnJa('Backing cards','台紙')],
    ['header-card',headerName42()],
    ['ofuda',pickEnJa('Ofuda & Senjafuda','お札・千社札')],
    ['box',pickEnJa('Boxes','箱')]
  ]) if (mode !== currentMode) select.add(new Option(title,mode));
  select.onchange = () => {
    const mode = select.value;
    select.value = '';
    if (!mode) return;
    done.click();
    if (!dialog.open) goTo90(mode);
  };
  done.before(select);
}

async function openShelf90() {
  if (labEl('drawer90')) return;
  const t = pickEnJa;
  const dialog = document.createElement('dialog');
  dialog.id = 'drawer90';
  dialog.setAttribute('aria-labelledby','title90');
  document.body.append(dialog);
  dialog.onclose = () => dialog.remove();
  dialog.onkeydown = e => e.stopPropagation();
  function add(parent, tag, label, action) {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
    if (action) node.onclick = action;
    parent.append(node);
    return node;
  }
  const head = add(dialog,'header');
  add(head,'strong',t('★  Favourites & recents','★  お気に入り・履歴')).id = 'title90';
  add(head,'button','×',()=>dialog.close()).setAttribute('aria-label',t('Close','閉じる'));
  const nav = add(dialog,'nav');
  const search = add(dialog,'input');
  search.type = 'search';
  search.placeholder = t('Search this list…','リスト内を検索…');
  search.setAttribute('aria-label',search.placeholder);
  const area = add(dialog,'div');
  area.className = 'items90';
  const raw = readStudioPref('stars90', []);
  const stars = new Set(Array.isArray(raw) ? raw : []);
  const sections = [t('Recent','最近'),t('Favourites','お気に入り'),t('Borders','飾り枠'),t('Foils','箔'),t('Templates','テンプレート')];
  let tab = 0, projects, busy = false;
  sections.forEach((label,i)=>add(nav,'button',label,()=>{
    tab = i;
    search.value = '';
    paint();
  }));
  const thumbCache91 = new Map();
  const buildShelfThumb91 = (item) => {
    if (!item.thumbKind) return '';
    const cacheKey = item.thumbKind + ':' + (item.thumbVal || item.key || item.name);
    if (thumbCache91.has(cacheKey)) return thumbCache91.get(cacheKey);
    let svg = '';
    const baseSeal = stickers[ui.activeIdx] || stickers[0];
    try {
      if (item.thumbKind === 'border' && typeof renderStickerSVG === 'function' && baseSeal) {
        const draft = { ...baseSeal, borderStyle: item.thumbVal, backdrop: 'white', artRawAssetId: null, artCleanAssetId: null, artEditedAssetId: null, titleText: '', subTitleText: '', showPlate: false };
        svg = renderStickerSVG(draft, 'shb91_' + item.thumbVal + '_', { includeArt: false, includeGuides: false, includeBackdrop: true, widthAttr: '42', heightAttr: '42' });
      } else if (item.thumbKind === 'foil' && typeof buildStickerBackdropSVG === 'function' && baseSeal) {
        const inner = buildStickerBackdropSVG('shf91_' + item.thumbVal + '_', 'holo', baseSeal.col1 || '#ff9c25', item.thumbVal, { ...baseSeal, holoStyle: item.thumbVal });
        svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="42" height="42">${inner}</svg>`;
      } else if (item.thumbKind === 'header' && typeof renderHeaderCardSVG === 'function') {
        const prev = card;
        try {
          card = { ...prev, ...item.tplPatch };
          svg = renderHeaderCardSVG('shh91_' + item.thumbVal + '_', { viewMode: 'folded-front', includeGuides: false, widthAttr: '56', heightAttr: '36' });
        } finally { card = prev; }
      } else if (item.thumbKind === 'ofuda' && typeof renderOfudaStripSVG === 'function') {
        const prev = card;
        try {
          card = { ...prev, ...item.tplPatch, ofudaWeathered: false };
          svg = renderOfudaStripSVG('sho91_' + item.thumbVal + '_', { includeGuides: false, includeBleed: false, widthAttr: '24', heightAttr: '44' });
        } finally { card = prev; }
      } else if (item.thumbKind === 'style' && item.stylePatch && typeof renderStickerSVG === 'function' && baseSeal) {
        const draft = { ...baseSeal, ...item.stylePatch, artRawAssetId: null, artCleanAssetId: null, artEditedAssetId: null };
        svg = renderStickerSVG(draft, 'shs91_' + thumbCache91.size + '_', { includeArt: false, includeGuides: false, includeBackdrop: true, widthAttr: '42', heightAttr: '42' });
      }
    } catch {}
    thumbCache91.set(cacheKey, svg);
    return svg;
  };

  const materials = [];
  for (const [id,kind] of [['sBorderStyle',2],['sHoloStyle',3]]) {
    const select = labEl(id);
    for (const opt of select.options) {
      if (!opt.value || opt.disabled || opt.value === 'custom21') continue;
      materials.push({
        kind,
        key: id + '/' + opt.value,
        name: opt.textContent.trim(),
        thumbKind: kind === 2 ? 'border' : 'foil',
        thumbVal: opt.value,
        run: () => {
          if (!['kit','sticker'].includes(ui.mode)) goTo90('sticker');
          if (kind === 3) stickers[ui.activeIdx].backdrop = 'holo';
          select.value = opt.value;
          select.dispatchEvent(new Event('change',{bubbles:true}));
          syncAllControls();
        },
      });
    }
  }
  for (const strip of [false,true]) {
    const prefix = strip ? t('Ofuda','お札') : t('Header','ヘッダー');
    for (const tpl of strip ? OFUDA_STUDIO_TEMPLATES : HEADER_SHOWCASE_PRESETS) {
      materials.push({
        kind: 4,
        key: (strip ? 'o/' : 'h/') + tpl.id,
        name: prefix + ' · ' + pickLocaleLabel(tpl.label.split('|')),
        thumbKind: strip ? 'ofuda' : 'header',
        thumbVal: tpl.id,
        tplPatch: tpl.patch,
        run: () => {
          goTo90(strip ? 'ofuda' : 'header-card');
          document.querySelector((strip ? '#ofudaStudioModal [data-ofuda-tpl' : '#studio42 [data-showcase') + '="' + tpl.id + '"]').click();
        },
      });
    }
  }
  function paint() {
    area.replaceChildren();
    area.scrollTop = 0;
    [...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(tab===i)));
    const query = search.value.trim().toLowerCase();
    let count = 0;
    function group(title,items) {
      const rows = items.filter(item=>item.name.toLowerCase().includes(query));
      if (!rows.length) return;
      count += rows.length;
      add(area,'h3',title);
      for (const item of rows) {
        const row = add(area,'div');
        row.className = 'shelf-row91';
        const action = add(row,'button','',async()=>{
          if (busy || item.active) return;
          busy = true;
          try {
            if (item.project) {
              if (!await loadSavedProjectById(item.project)) throw new Error('Missing project');
              dialog.close();
            } else {
              dialog.close();
              item.run();
            }
          } catch (e) {
            toast(t('Unable to open this item','項目を開けませんでした'));
            console.error(e);
          } finally { busy = false; }
        });
        const thumbSvg = buildShelfThumb91(item);
        if (thumbSvg) {
          const thumb = document.createElement('span');
          thumb.className = 'shelf-thumb91' + (item.thumbKind === 'ofuda' ? ' is-ofuda' : item.thumbKind === 'header' ? ' is-header' : '');
          thumb.setAttribute('aria-hidden', 'true');
          thumb.innerHTML = thumbSvg;
          action.append(thumb);
        }
        const lbl = document.createElement('span');
        lbl.className = 'shelf-label91';
        lbl.textContent = item.name;
        action.append(lbl);
        if (item.active) {
          action.disabled = true;
          add(row,'small',t('Current','編集中'));
        }
        if (!item.key) continue;
        const star = add(row,'button');
        star.dataset.star = item.key;
        star.setAttribute('aria-label',t('Favourite','お気に入り')+' · '+item.name);
        function update() {
          star.textContent = stars.has(item.key) ? '★' : '☆';
          star.setAttribute('aria-pressed',String(stars.has(item.key)));
        }
        update();
        star.onclick = () => {
          const next = new Set(stars);
          if (!next.delete(item.key)) next.add(item.key);
          if (!writeStudioPref('stars90',[...next])) return;
          if (next.has(item.key)) stars.add(item.key);
          else stars.delete(item.key);
          update();
          if (tab === 1) {
            const pos = area.scrollTop;
            paint();
            area.scrollTop = pos;
            nav.children[1].focus();
          }
        };
      }
    }
    if (tab === 0) {
      const ordered = new Map((projects || []).map(p=>[p.id,p]));
      const ids = new Set([activeProjectId,...recentIds90(),...ordered.keys()]);
      group(t('Recent projects','最近のプロジェクト'),[...ids].filter(id=>ordered.has(id)).slice(0,6)
        .map(id=>({name:ordered.get(id).name,project:id,active:id===activeProjectId})));
    }
    if (tab < 2) {
      const styles = readStudioPref(tab?'saved':'recent',[]);
      if (Array.isArray(styles)) group(t('Styles','スタイル'),styles.filter(s=>s?.style && s.card).map((s, idx)=>({
        name: String(s.name || t('Style','スタイル')),
        thumbKind: 'style',
        thumbVal: 'st_' + idx + '_' + String(s.name || ''),
        stylePatch: s.style,
        run: () => {
          if (!['kit','sticker'].includes(ui.mode)) goTo90('kit');
          applyStylePatch(s);
        },
      })));
    }
    for (const i of [2,3,4]) {
      if (tab !== 1 && tab !== i) continue;
      group(sections[i],materials.filter(m=>m.kind===i && (tab!==1 || stars.has(m.key))));
    }
    if (!count) add(area,'p',query?t('No matches','一致する項目はありません'):tab===1?
      t('Star a border, foil or template to keep it here.','枠・箔・テンプレートに☆を付けてください。'):
      t('Save a project or apply a collection to see it here.','プロジェクトを保存するか、コレクションを適用してください。'));
  }
  search.oninput = paint;
  paint();
  dialog.showModal();
  projects = await listSavedProjects();
  if (dialog.open && tab===0) paint();
}

function shelfLabel90() {
  const button = labEl("shelf90");
  button.title = pickEnJa("Favourites and recent designs", "お気に入りと最近のデザイン");
  button.setAttribute("aria-label", button.title);
}
window.addEventListener("load",shelfLabel90);
labEl("shelf90").onpointerenter = shelfLabel90;
labEl('shelf90').onclick = openShelf90;


// ==========================================================================
// Consistent Japanese-Themed Floating UI Tooltips (v40.91)
// ==========================================================================
function initJapaneseTooltips91() {
  if (window._jpTooltips91Ready) return;
  window._jpTooltips91Ready = true;
  const tip = document.createElement('div');
  tip.id = 'jpTooltip91';
  tip.className = 'jp-tooltip91';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  document.body.append(tip);

  let activeTarget = null;
  let showTimer = null;
  let pendingTarget = null;

  const hideTip = () => {
    clearTimeout(showTimer);
    showTimer = null;
    pendingTarget = null;
    if (activeTarget && activeTarget.dataset.savedTitle91 && !activeTarget.getAttribute('title')) {
      activeTarget.setAttribute('title', activeTarget.dataset.savedTitle91);
      delete activeTarget.dataset.savedTitle91;
    }
    activeTarget = null;
    tip.hidden = true;
  };

  const formatTipText = (raw) => {
    const clean = String(raw || '').trim();
    if (!clean) return '';
    if (typeof tUi === 'function' && typeof studioLang !== 'undefined' && studioLang !== 'en') {
      const tr = tUi(clean);
      if (tr && tr !== clean) return tr;
    }
    return clean;
  };

  const showTip = (el) => {
    if (!el || !el.isConnected) return;
    const raw = el.getAttribute('title') || el.dataset.savedTitle91 || el.dataset.tip91 || '';
    const text = formatTipText(raw);
    if (!text) return;
    if (el.getAttribute('title')) {
      el.dataset.savedTitle91 = el.getAttribute('title');
      el.removeAttribute('title');
    }
    activeTarget = el;
    tip.textContent = text;
    if (typeof applyNaturalPhraseBreaks4234 === 'function') applyNaturalPhraseBreaks4234([tip]);
    tip.hidden = false;
    if (typeof FloatingUIDOM !== 'undefined' && FloatingUIDOM.computePosition) {
      const { computePosition, offset, flip, shift } = FloatingUIDOM;
      computePosition(el, tip, {
        strategy: 'fixed',
        placement: 'top',
        middleware: [offset(8), flip({ padding: 8 }), shift({ padding: 8 })],
      }).then(({ x, y }) => {
        if (activeTarget !== el) return;
        tip.style.left = Math.round(x) + 'px';
        tip.style.top = Math.round(y) + 'px';
      });
    } else {
      const r = el.getBoundingClientRect();
      const tw = tip.offsetWidth || 160;
      const th = tip.offsetHeight || 30;
      const left = Math.max(8, Math.min(window.innerWidth - tw - 8, r.left + (r.width - tw) / 2));
      const top = r.top - th - 8 >= 8 ? r.top - th - 8 : Math.min(window.innerHeight - th - 8, r.bottom + 8);
      tip.style.left = Math.round(left) + 'px';
      tip.style.top = Math.round(top) + 'px';
    }
  };

  const findTipTarget = (node) =>
    node?.closest?.(
      '#pressHeader [title], #studioSidebar [title], #stageSurfaceBar [title], #stageStatusRail [title], #studio42 [title], #ofudaStudioModal [title], #boxStudioModal99 [title], #exportWizard94 [title], #drawer90 [title], #pressLab [title], .folio-modal [title], [data-tip91]'
    );

  document.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch') return;
    const el = findTipTarget(e.target);
    if (!el || el === activeTarget) return;
    hideTip();
    pendingTarget = el;
    showTimer = setTimeout(() => {
      pendingTarget = null;
      if (el.matches(':hover') && el.getClientRects().length) showTip(el);
    }, 340);
  }, true);

  document.addEventListener('pointerleave', (e) => {
    const target = activeTarget || pendingTarget;
    if (target && (e.target === target || !target.contains(e.relatedTarget))) {
      hideTip();
    }
  }, true);

  let touchFocus = false;
  document.addEventListener('pointerdown', e => {
    touchFocus = e.pointerType === 'touch';
    hideTip();
  }, true);
  document.addEventListener('focusin', (e) => {
    if (touchFocus) return;
    const el = findTipTarget(e.target);
    if (!el) return;
    hideTip();
    showTip(el);
  });

  document.addEventListener('focusout', hideTip);
  document.addEventListener('click', hideTip, true);
  document.addEventListener('change', hideTip, true);
  window.addEventListener('blur', hideTip);
  document.addEventListener('keydown', (e) => {
    touchFocus = false;
    if (e.key === 'Escape') hideTip();
  });
}
window.addEventListener('load', initJapaneseTooltips91);
