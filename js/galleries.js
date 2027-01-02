'use strict';

// Visual galleries: shapes, animated foils, corners, card frames, palettes, live fonts, recents & hover zoom
let _gallerySeq = 0;

function installVisualGalleries() {
  initGalleryHoverZoom();
  initLiveStageHoverPreview41();
  initGallerySizeControls();

  // Live font previews across all remaining font selectors
  registerFontGallery('cHeadFont', 'Preview header fonts', () => labEl('cBrandLeft')?.value || 'HAKU PRESS');

  // Visual selectors for sticker shapes, corners, knockout effects, animated foils, card frames & card palettes
  initCardFrameGallery();
  initCardPaletteGallery();

  initCrestPresetBrowser73();
  initHankoPresetBrowser73();
  initOfudaTemplateBrowser73();
  initHeaderTemplateBrowser73();
  initRecentSwatches();
}

function initGalleryHoverZoom() {
  if (labEl('galleryZoomTooltip')) return;
  const tip = document.createElement('div');
  tip.id = 'galleryZoomTooltip';
  tip.className = 'gallery-zoom-tip hidden';
  tip.setAttribute('aria-hidden', 'true');
  document.body.append(tip);

  let activeBtn = null;
  function showFor(btn) {
    if (window.innerWidth < 960) return;
    const svg = btn.querySelector('svg');
    if (!svg) return;
    activeBtn = btn;
    const label = btn.querySelector('span:last-child')?.textContent?.trim() || btn.textContent.trim();
    tip.innerHTML = '<div class="gallery-zoom-art">' + svg.outerHTML + '</div><div class="gallery-zoom-lbl">' + escXml(label) + '</div>';
    tip.classList.remove('hidden');
    const r = btn.getBoundingClientRect();
    const tw = 168, th = 196;
    const left = r.right + 12 + tw < window.innerWidth ? r.right + 12 : Math.max(8, r.left - tw - 12);
    const top = Math.max(8, Math.min(window.innerHeight - th - 8, r.top - 24));
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }
  function hide() {
    activeBtn = null;
    tip.classList.add('hidden');
  }
  document.addEventListener('pointerenter', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('.visual-gallery button, .visual-gallery-ext button, #drawer90 .shelf-row91 > button:first-child') : null;
    if (btn && btn !== activeBtn) showFor(btn);
  }, true);
  document.addEventListener('pointerleave', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('.visual-gallery button, .visual-gallery-ext button, #drawer90 .shelf-row91 > button:first-child') : null;
    if (btn && btn === activeBtn) hide();
  }, true);
  document.addEventListener('scroll', hide, true);
  document.addEventListener('click', hide, true);
}

function initGallerySizeControls() {
  const applySize = (sz) => {
    const clean = ['s', 'm', 'l'].includes(sz) ? sz : 'm';
    document.body.dataset.galSize = clean;
    writeStudioPref('galSize', clean);
    document.querySelectorAll('.gallery-size-btn').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.sz === clean));
    });
  };
  applySize(readStudioPref('galSize', 'm'));

  // Size changes affect specimen thumbnails only.
  document.querySelectorAll('.visual-gallery > summary').forEach((sum) => attachGallerySizePills(sum, applySize));
  window._attachGallerySizePills = (sum) => attachGallerySizePills(sum, applySize);
}

function attachGallerySizePills(summaryEl, applySize) {
  if (!summaryEl || summaryEl.parentElement?.querySelector(':scope > .gallery-size-wrap')) return;
  const wrap = document.createElement('span');
  wrap.className = 'gallery-size-wrap';
  const cur = document.body.dataset.galSize || 'm';
  for (const sz of ['s', 'm', 'l']) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'gallery-size-btn';
    b.dataset.sz = sz;
    b.textContent = sz.toUpperCase();
    b.title = 'Thumbnail size: ' + sz.toUpperCase();
    b.setAttribute('aria-pressed', String(cur === sz));
    b.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      applySize(sz);
    };
    wrap.append(b);
  }
  if (summaryEl.parentElement) summaryEl.after(wrap);
  else summaryEl.append(wrap);
}

function createCollapsibleGallery(afterEl, summaryText, extraClass) {
  const panel = document.createElement('details');
  panel.className = 'visual-gallery visual-gallery-ext' + (extraClass ? ' ' + extraClass : '');
  const sum = document.createElement('summary');
  sum.textContent = summaryText;
  const grid = document.createElement('div');
  panel.append(sum, grid);
  afterEl.after(panel);
  if (window._attachGallerySizePills) window._attachGallerySizePills(sum);
  return { panel, grid };
}

function registerFontGallery(selectId, summaryText, sampleFn) {
  const source = labEl(selectId);
  if (!source || source.dataset.fontGalleryReady) return;
  source.dataset.fontGalleryReady = '1';
  const { panel, grid } = createCollapsibleGallery(source, summaryText, 'font-gallery');
  const filter = attachGalleryFilter(grid,source);
  function sync() {
    const txt = (sampleFn() || '箔').slice(0, 14);
    for (const item of grid.children) {
      item.setAttribute('aria-pressed', String(item.dataset.value === source.value));
      if (item.firstElementChild) item.firstElementChild.textContent = txt;
    }
  }
  function paint() {
    if (!panel.open) return;
    grid.replaceChildren();
    for (const opt of source.options) {
      const val = opt.value;
      if (!val) continue;
      const btn = makeLabButton(opt.textContent, () => {
        source.value = val;
        source.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
      });
      btn.type = 'button';
      btn.dataset.value = val;
      const sample = document.createElement('span');
      sample.className = 'font-sample-preview';
      sample.style.fontFamily = JSON.stringify(val);
      const fObj = findFont(val, [...TITLE_FONTS, ...KANJI_FONTS, ...BADGE_FONTS]);
      if (fObj && fObj.weight) sample.style.fontWeight = fObj.weight;
      btn.prepend(sample);
      grid.append(btn);
    }
    sync();
    filter();
  }
  panel.refreshGallery = paint;
  panel.ontoggle = paint;
  source.addEventListener('change', sync);
  ['sTitleText', 'sKanjiText', 'sBadgeNum', 'cBrandLeft'].forEach((id) => {
    const inp = labEl(id);
    if (inp) inp.addEventListener('input', () => { if (panel.open) sync(); });
  });
}

function cornerSampleKey(s) {
  return [s.cornerInk ?? s.gold,s.cornerAccent ?? s.accent,s.cornerScale,s.borderW,s.keyline,s.cornerInlay,s.cornerInlayCol,s.bare32,s.borderStyle,JSON.stringify(s.borderFinishes)].join('/');
}

function cornerSample(s, cornerStyle, index) {
  const size = 106 * (s.cornerScale || 1);
  const edge = size + 16;
  const frame = borderPaints(s,'ornament-'+index+'-',8,edge,size);
  const motif = buildStickerCornerSVG({...frame.corners,cornerStyle}, 8, size, s.borderW || 1, s.keyline || 3);
  return '<svg viewBox="0 0 '+edge+' '+edge+'"><defs>'+frame.defs+'</defs>'+motif+'</svg>';
}

// The Borders specialist workbench uses an isolated draft and the existing four-sample carousel.
function renderCornerOrnaments(area, sticker, back, initial = sticker) {
  const t = pickEnJa;
  const draft = structuredClone(initial);
  const initialOverrides = () => Array.from({length:4}, (_,i) => draft.cornerOverrides?.[i] || null);
  let target = -1;
  const fields = [
    ['borderFill', t('Trim finish','縁の仕上げ'), 'select', Array.from(labEl('sBorderFill').options, o=>[o.value,o.text])],
    ['layoutMode', t('Border layout','枠の配置'), 'select', [['rails',t('Clean rails + corners','直線と角飾り')],['band',t('Full pattern band','連続模様')]]],
    ['borderW', t('Border width','枠の幅'), 'range',[.7,1.45,.05]],
    ['cornerScale', t('Corner size','角飾りのサイズ'), 'range',[.75,1.3,.05]],
    ['patternDens', t('Pattern density','模様の密度'), 'range',[.6,1.6,.05]],
    ['keyline', t('Keyline width','輪郭の幅'), 'range',[1,7,.5]],
    ['cornerInlay', t('Lacquer corner inlays','漆の角飾り'), 'checkbox'],
    ['cornerInlayCol', t('Inlay ink','漆の色'), 'color'],
    ['roughBorder', t('Woodblock border','木版の枠'), 'checkbox'],
  ];
  function fieldMarkup([key,label,type,options]) {
    const id = 'cornerDraft_' + key;
    if (type === 'checkbox') return `<label><input id="${id}" type="checkbox"> ${escXml(label)}</label>`;
    if (type === 'select') return `<label>${escXml(label)}<select id="${id}">${options.map(([v,l])=>`<option value="${escXml(v)}">${escXml(l)}</option>`).join('')}</select></label>`;
    if (type === 'range') return `<label><span>${escXml(label)} <output id="${id}Value"></output></span><input id="${id}" type="range" min="${options[0]}" max="${options[1]}" step="${options[2]}"></label>`;
    return `<label>${escXml(label)}<input id="${id}" type="color"></label>`;
  }
  const pic = makeLabBlock(area, t('Corner ornaments & trim','角飾りと縁取り'), `
    <button type="button" id="cornerBack">← ${escXml(t('Borders','枠模様'))}</button>
    <p id="cornerShapeNote" hidden>${escXml(t('Corner ornaments appear on square seals. Trim settings also work on shaped seals.','角飾りは四角いシールに表示されます。縁取りは他の形にも適用されます。'))}</p>
    <label>${escXml(t('Edit corners','角飾りを編集'))}<select id="cornerTarget">
      <option value="-1">${escXml(t('All four corners','四隅すべて'))}</option>
      ${[t('Top left','左上'),t('Top right','右上'),t('Bottom left','左下'),t('Bottom right','右下')].map((l,i)=>`<option value="${i}">${escXml(l)}</option>`).join('')}
    </select></label>
    <div class="cornerChoice"><label>${escXml(t('Ornament','角飾り'))}<select id="cornerDraftStyle" aria-label="${escXml(t('Corner ornament','角飾り'))}"></select></label><button type="button" id="cornerDraftFav" aria-pressed="false" aria-label="${escXml(t('Favourite ornament','お気に入りの角飾り'))}">☆</button></div>
    <div class="studioSampleRow" id="cornerDraftSamples" role="group"></div>
    <button type="button" id="cornerLinkAll" hidden>${escXml(t('Link all corners','四隅を統一'))}</button>
    <details class="editorOptions" id="cornerTrimOptions"><summary>${escXml(t('Trim adjustments','縁取りの調整'))}</summary><div class="cornerTrimFields">${fields.map(fieldMarkup).join('')}</div></details>
    <div class="labActions" id="cornerDraftActions"><button type="button" id="cornerDraftReset">${escXml(t('Reset','リセット'))}</button><button type="button" id="cornerDraftCancel">${escXml(t('Cancel','キャンセル'))}</button><button type="button" id="cornerDraftApply" class="primary">${escXml(t('Apply to this design','このデザインに適用'))}</button></div>`, '角');
  pic.closest('.labArt').classList.add('cornerWorkbench');
  const selector = labEl('cornerDraftStyle');
  const source = labEl('sCornerStyle');
  const fav = labEl('cornerDraftFav');
  const selectable = () => {
    selector.replaceChildren();
    if (target !== -1) selector.add(new Option(t('Use linked ornament','共通の角飾り'), 'inherit'));
    for (const o of source.options) selector.add(new Option(o.text,o.value));
    selector.value = target === -1 ? draft.cornerStyle || 'match' : initialOverrides()[target] || 'inherit';
    if (selector.selectedIndex < 0) selector.selectedIndex = 0;
  };
  selectable();
  const chosen = value => value === 'inherit' ? draft.cornerStyle || 'match' : value;
  const draw = (model,value) => {
    const size = 106 * (model.cornerScale || 1), edge = size + 16;
    const transforms = ['', `translate(${edge},0) scale(-1,1)`, `translate(0,${edge}) scale(1,-1)`, `translate(${edge},${edge}) scale(-1,-1)`];
    const motif = buildStickerCornerSVG({...model,cornerStyle:chosen(value)},8,size,model.borderW || 1,model.keyline || 3);
    return `<svg viewBox="0 0 ${edge} ${edge}"><g transform="${transforms[Math.max(0,target)]}">${motif}</g></svg>`;
  };
  const refresh = sampleRow99(labEl('cornerDraftSamples'),selector,'cornerStyle','value',
    [['Previous ornaments','前の角飾り'],['Next ornaments','次の角飾り']],
    model=>[cornerSampleKey(model),model.cornerStyle,target],draw,'meet',()=>draft);
  function redraw() {
    pic.innerHTML = labPreview(draft);
    refresh(draft);
    const on = getPresetFavs73(source.id).has(chosen(selector.value));
    fav.textContent = on ? '★' : '☆';
    fav.setAttribute('aria-pressed',String(on));
    labEl('cornerLinkAll').hidden = !initialOverrides().some(Boolean);
    labEl('cornerShapeNote').hidden = !draft.dieCutShape || draft.dieCutShape === 'square';
  }
  function syncFields() {
    for (const [key,,type] of fields) {
      const el = labEl('cornerDraft_'+key);
      if (type === 'checkbox') el.checked = Boolean(draft[key]);
      else el.value = draft[key];
      const output = labEl(el.id+'Value');
      if (output) output.value = el.value;
    }
  }
  labEl('cornerTarget').onchange = e=>{target=Number(e.target.value);selectable();redraw();};
  selector.onchange = () => {
    if (target === -1) { draft.cornerStyle = selector.value; draft.cornerOverrides = null; }
    else {
      const next = initialOverrides(); next[target] = selector.value === 'inherit' ? null : selector.value;
      draft.cornerOverrides = next.some(Boolean) ? next : null;
    }
    redraw();
  };
  fav.onclick = () => { togglePresetFav73(source.id,chosen(selector.value)); redraw(); };
  labEl('cornerLinkAll').onclick = () => { draft.cornerOverrides = null; target = -1; labEl('cornerTarget').value = '-1'; selectable(); redraw(); };
  for (const [key,,type] of fields) {
    const el = labEl('cornerDraft_'+key);
    el.oninput = () => {
      draft[key] = type === 'checkbox' ? el.checked : type === 'range' ? Number(el.value) : el.value;
      const output = labEl(el.id+'Value'); if (output) output.value = el.value;
      redraw();
    };
  }
  labEl('cornerDraftReset').onclick = () => {Object.assign(draft,structuredClone(sticker));selectable();syncFields();redraw();};
  labEl('cornerBack').onclick = back;
  labEl('cornerDraftCancel').onclick = () => labEl('pressLab').close();
  labEl('cornerDraftApply').onclick = () => {
    const keys = ['borderStyle','cornerStyle','cornerOverrides',...fields.map(([key])=>key)];
    for (const key of keys) sticker[key] = structuredClone(draft[key]);
    recordPresetRecent73('sCornerStyle', draft.cornerStyle || 'match');
    labSave(t('Corner ornaments and trim updated','角飾りと縁取りを更新しました'));
  };
  syncFields(); redraw();
}

function backgroundPatternIcons() {
  const motifs = {};
  for (const [key,motif] of Object.entries(surfaceMotifs)) {
    if (motif.burst) {
      motifs[key] = '<g transform="scale(.064)">'+drawSealBurst(key,'currentColor')+'</g>';
      continue;
    }
    const id = 'fx-sample-'+(++pressSequence);
    motifs[key] = `<defs>${surfaceMotifPattern(key,id,'currentColor',32/motif.size)}</defs><rect width="64" height="64" fill="url(#${id})"/>`;
  }
  return {
    ...motifs,
    rays: '<polygon points="32,32 0,0 18,0"/><polygon points="32,32 46,0 64,0"/><polygon points="32,32 64,24 64,44"/><polygon points="32,32 46,64 26,64"/><polygon points="32,32 0,44 0,24"/>',
    speedlines: '<polygon points="32,20 8,0 16,0"/><polygon points="38,24 54,0 62,0"/><polygon points="44,32 64,26 64,38"/><polygon points="38,42 60,64 50,64"/><polygon points="24,42 12,64 4,64"/><polygon points="20,32 0,38 0,26"/>',
    halftone: '<circle cx="12" cy="12" r="6"/><circle cx="32" cy="12" r="6"/><circle cx="52" cy="12" r="6"/><circle cx="22" cy="32" r="6"/><circle cx="42" cy="32" r="6"/><circle cx="12" cy="52" r="6"/><circle cx="32" cy="52" r="6"/><circle cx="52" cy="52" r="6"/>',
    rings: '<circle cx="32" cy="32" r="8" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" stroke-width="5"/>',
    stripes: '<path d="M-8,16 L16,-8 M-8,38 L38,-8 M-8,60 L60,-8 M10,64 L64,10 M32,64 L64,32" stroke="currentColor" stroke-width="8"/>',
    seigaiha: '<g fill="none" stroke="currentColor" stroke-width="3"><circle cx="16" cy="32" r="15"/><circle cx="16" cy="32" r="9"/><circle cx="48" cy="32" r="15"/><circle cx="48" cy="32" r="9"/><circle cx="32" cy="56" r="15"/><circle cx="32" cy="56" r="9"/></g>',
  };
}

function mountStudioSampleRows() {
  const icons = backgroundPatternIcons();
  const patterns = labEl('sCenterFillPattern');
  for (const [key,motif] of Object.entries(surfaceMotifs)) {
    if (!patterns.querySelector('[value="'+key+'"]')) patterns.add(new Option(pickLocaleLabel(motif.labels),key));
  }
  function mount(id, row, field, labels, signature, draw) {
    const source = labEl(id);
    const refresh = sampleRow99(labEl(row),source,field,'value',labels,signature,draw,'meet');
    studioSamples.set(id, () => refresh(stickers[ui.activeIdx]));
  }
  mount('sDieCutShape','shapeSamples','dieCutShape',[
    ['Previous shapes','前の形','上一組形狀','上一组形状','이전 모양','รูปทรงก่อนหน้า'],
    ['Next shapes','次の形','下一組形狀','下一组形状','다음 모양','รูปทรงถัดไป']
  ], s => [s.dieCutCorners], (s,value) =>
    '<svg viewBox="0 0 1000 1000" fill="var(--hp-well)" stroke="currentColor" stroke-width="28">' +
      getDieCutPathData({dieCutShape:value,dieCutCorners:s.dieCutCorners},55) + '</svg>');
  mount('sCornerStyle','cornerSamples','cornerStyle',[
    ['Previous corners','前の隅飾り','上一組角飾','上一组角饰','이전 모서리','มุมก่อนหน้า'],
    ['Next corners','次の隅飾り','下一組角飾','下一组角饰','다음 모서리','มุมถัดไป']
  ], s => [cornerSampleKey(s)],cornerSample);
  mount('sCenterFillPattern','knockoutSamples','centerFillPattern',[
    ['Previous patterns','前の柄','上一組圖案','上一组图案','이전 무늬','ลายก่อนหน้า'],
    ['Next patterns','次の柄','下一組圖案','下一组图案','다음 무늬','ลายถัดไป']
  ], () => [], (s,value) => '<svg viewBox="0 0 64 64" fill="currentColor">'+icons[value]+'</svg>');

  const source = labEl('sCornerStyle'), star = labEl('favouriteCorner');
  let previous = null;
  function syncStar() {
    const on = getPresetFavs73(source.id).has(source.value);
    star.textContent = on ? '★' : '☆';
    star.setAttribute('aria-pressed',String(on));
    star.title = on ? pickEnJa('Remove from favourites','お気に入りから削除') : pickEnJa('Add to favourites','お気に入りに追加');
    star.setAttribute('aria-label',star.title + ' · ' + (source.selectedOptions[0]?.text || ''));
  }
  star.onclick = () => {
    if (source.value) togglePresetFav73(source.id,source.value);
    syncStar();
  };
  studioSamples.set('favouriteCorner', () => {
    const current = source.value + '/' + studioLang;
    if (current !== previous) syncStar();
    previous = current;
  });
}

function initCardFrameGallery() {
  const source = labEl('cFrameStyle');
  if (!source || source.dataset.frameGalleryReady) return;
  source.dataset.frameGalleryReady = '1';
  const { panel, grid } = createCollapsibleGallery(source, pickEnJa('Browse card frames', '台紙フレームを一覧表示'), 'frame-gallery');
  const filter = attachGalleryFilter(grid, source, { browserKey: 'cFrameStyle' });
  const frameIcons = {
    double: '<rect x="6" y="6" width="51" height="76" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="11" y="11" width="41" height="66" fill="none" stroke="currentColor" stroke-width="1.2"/>',
    plateB: '<rect x="6" y="6" width="51" height="76" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6,18 H18 V6 M45,6 V18 H57 M6,70 H18 V82 M45,82 V70 H57" fill="none" stroke="#8e1616" stroke-width="2.5"/>',
    raimon: '<rect x="6" y="6" width="51" height="76" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9,17 V9 H17 V14 H12 M54,17 V9 H46 V14 H51 M9,71 V79 H17 V74 H12 M54,71 V79 H46 V74 H51" fill="none" stroke="#8e1616" stroke-width="2.2"/>',
    plateC: '<rect x="7" y="7" width="49" height="74" rx="2" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="14 3"/>',
    plateG: '<rect x="6" y="6" width="51" height="76" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12,14 Q19,8 26,14 T40,14 T52,14 M12,74 Q19,80 26,74 T40,74 T52,74" fill="none" stroke="#8e1616" stroke-width="2"/>',
    plate46: '<rect x="6" y="6" width="51" height="76" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6,20 A14,14 0 0,0 20,6 M43,6 A14,14 0 0,0 57,20 M6,68 A14,14 0 0,1 20,82 M43,82 A14,14 0 0,1 57,68" fill="rgba(183,155,103,0.45)" stroke="#8e1616" stroke-width="2"/>',
    none: '<rect x="8" y="8" width="47" height="72" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3" opacity="0.35"/>',
    hairline: '<rect x="6" y="6" width="51" height="76" fill="none" stroke="currentColor" stroke-width="1.3"/>',
    patternBand: '<path d="M4,4 H59 V84 H4 ZM12,12 V76 H51 V12 Z" fill="rgba(183,155,103,0.35)" fill-rule="evenodd"/><rect x="4" y="4" width="55" height="80" fill="none" stroke="currentColor" stroke-width="2"/><rect x="12" y="12" width="39" height="64" fill="none" stroke="#8e1616" stroke-width="1.4"/>',
    raimonBand: '<path d="M4,4 H59 V84 H4 ZM12,12 V76 H51 V12 Z" fill="rgba(142,22,22,0.18)" fill-rule="evenodd"/><rect x="4" y="4" width="55" height="80" fill="none" stroke="currentColor" stroke-width="2"/><rect x="12" y="12" width="39" height="64" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="4" y="4" width="8" height="8" fill="#8e1616"/><rect x="51" y="4" width="8" height="8" fill="#8e1616"/><rect x="4" y="76" width="8" height="8" fill="#8e1616"/><rect x="51" y="76" width="8" height="8" fill="#8e1616"/>',
    shimenawa: '<rect x="6" y="6" width="51" height="76" rx="4" fill="none" stroke="#b79b67" stroke-width="4.5"/><rect x="6" y="6" width="51" height="76" rx="4" fill="none" stroke="#8e1616" stroke-width="1.3" stroke-dasharray="3 4"/>',
    edoCartouche: '<path d="M13,5 H50 A8,8 0 0,0 58,13 V75 A8,8 0 0,0 50,83 H13 A8,8 0 0,0 5,75 V13 A8,8 0 0,0 13,5 Z" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M15,9 H48 A6,6 0 0,0 54,15 V73 A6,6 0 0,0 48,79 H15 A6,6 0 0,0 9,73 V15 A6,6 0 0,0 15,9 Z" fill="none" stroke="#8e1616" stroke-width="1.2"/>',
    brassPlaque: '<path d="M5,11 L11,5 H52 L58,11 V77 L52,83 H11 L5,77 Z" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="11" cy="11" r="2.2" fill="#8e1616"/><circle cx="52" cy="11" r="2.2" fill="#8e1616"/><circle cx="11" cy="77" r="2.2" fill="#8e1616"/><circle cx="52" cy="77" r="2.2" fill="#8e1616"/>',
    mokko: '<path d="M14,6 Q31.5,2 49,6 Q57,6 57,14 Q61,44 57,74 Q57,82 49,82 Q31.5,86 14,82 Q6,82 6,74 Q2,44 6,14 Q6,6 14,6 Z" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M16,10 Q31.5,7 47,10 Q53,10 53,16 Q56,44 53,72 Q53,78 47,78 Q31.5,81 16,78 Q10,78 10,72 Q7,44 10,16 Q10,10 16,10 Z" fill="none" stroke="#8e1616" stroke-width="1.3"/>',
    koshi: '<rect x="5" y="5" width="53" height="78" fill="none" stroke="currentColor" stroke-width="2"/><rect x="12" y="12" width="39" height="64" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M15,5 V12 M23,5 V12 M31,5 V12 M39,5 V12 M47,5 V12 M15,76 V83 M23,76 V83 M31,76 V83 M39,76 V83 M47,76 V83 M5,20 H12 M5,32 H12 M5,44 H12 M5,56 H12 M5,68 H12 M51,20 H58 M51,32 H58 M51,44 H58 M51,56 H58 M51,68 H58" stroke="#8e1616" stroke-width="1.4"/>',
    showaWeb: '<rect x="5" y="5" width="53" height="78" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5,5 L19,19 M5,16 Q13,13 16,5 M58,5 L44,19 M58,16 Q50,13 47,5 M5,83 L19,69 M5,72 Q13,75 16,83 M58,83 L44,69 M58,72 Q50,75 47,83" fill="none" stroke="#8e1616" stroke-width="1.5"/>',
    showaBolt: '<path d="M7,7 L14,4 L21,10 L28,4 L35,10 L42,4 L49,10 L56,7 L59,18 L53,28 L59,38 L53,48 L59,58 L53,68 L56,81 L49,78 L42,84 L35,78 L28,84 L21,78 L14,84 L7,81 L4,68 L10,58 L4,48 L10,38 L4,28 L10,18 Z" fill="none" stroke="#8e1616" stroke-width="2"/>',
    kaijuSlime: '<path d="M5,5 H58 V16 Q54,16 53,11 Q49,10 47,19 Q44,21 42,12 Q36,10 34,17 Q31,19 29,11 Q23,10 21,18 Q18,20 16,12 Q10,10 9,16 H5 Z" fill="#8e1616" stroke="currentColor" stroke-width="1.5"/><rect x="5" y="5" width="53" height="78" fill="none" stroke="currentColor" stroke-width="2"/>',
  };
  function sync() {
    for (const b of grid.children) {
      b.setAttribute('aria-pressed', String(b.dataset.value === source.value));
    }
  }
  function paint() {
    if (!panel.open) return;
    grid.replaceChildren();
    for (const opt of source.options) {
      const val = opt.value;
      const btn = makeLabButton(opt.textContent, () => {
        source.value = val;
        source.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
      });
      btn.type = 'button';
      btn.dataset.value = val;
      btn.prepend(
        createSvgNode(
          '<svg viewBox="0 0 63 88" aria-hidden="true"><rect width="63" height="88" fill="#faf6ee"/>' +
            (frameIcons[val] || frameIcons.double) +
            '</svg>'
        )
      );
      grid.append(btn);
    }
    sync();
    filter();
  }
  panel.ontoggle = paint;
  source.addEventListener('change', sync);
}

function syncCardPaletteGallery() {
  const grid = labEl('cardPaletteVisualGrid');
  if (!grid) return;
  const preset = CARD_PALETTES[card.palettePreset];
  const selected = card.palettePreset === 'sync' || (preset &&
    Object.keys(preset).every(key => preset[key] === card[key])) ? card.palettePreset : '';
  for (const button of grid.children) {
    button.setAttribute('aria-pressed', String(button.dataset.value === selected));
  }
}

function initCardPaletteGallery() {
  const source = labEl('cPalettePreset');
  if (!source || labEl('cardPaletteVisualGrid')) return;
  const panel = document.createElement('details');
  panel.className = 'pressFine';
  const summary = document.createElement('summary');
  summary.dataset.choiceFor = source.id;
  summary.textContent = pickEnJa('Palette presets', '配色見本');
  const grid = document.createElement('div');
  grid.id = 'cardPaletteVisualGrid';
  grid.className = 'palette-visual-grid';
  for (const opt of source.options) {
    const pal = CARD_PALETTES[opt.value];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.value = opt.value;
    btn.title = opt.textContent;
    btn.setAttribute('aria-label', opt.textContent);
    if (pal) {
      btn.className = 'palette-visual-card';
      const dots = document.createElement('span');
      dots.className = 'palette-visual-dots';
      dots.setAttribute('aria-hidden', 'true');
      for (const colour of [pal.baseBg, pal.gold, pal.accent, pal.patInk, pal.textCol]) {
        const ink = document.createElement('i');
        ink.style.background = colour;
        dots.append(ink);
      }
      const name = document.createElement('span');
      name.className = 'palette-visual-lbl';
      name.textContent = opt.text.split(' (')[0].replace(/^Dentoshoku\s*[-–·]\s*/, '');
      btn.append(dots, name);
    } else {
      btn.className = 'ink-btn';
      btn.textContent = opt.text;
    }
    btn.onclick = () => {
      source.value = opt.value;
      source.dispatchEvent(new Event('change', {bubbles:true}));
    };
    grid.append(btn);
  }
  panel.append(summary, grid);
  source.after(panel);
  syncCardPaletteGallery();
}

function recordRecentMaterial(kind, val, label) {
  if (!val) return;
  const key = kind === 'foil' ? 'recentFoils' : 'recentColours';
  const max = kind === 'foil' ? 6 : 8;
  const list = readStudioPref(key, []);
  const next = [{ val, label: label || val }, ...list.filter((x) => x && x.val !== val)].slice(0, max);
  writeStudioPref(key, next);
  if (window._renderRecentMaterials) window._renderRecentMaterials();
}

function initRecentSwatches() {
  const colInput = labEl('sCol1');
  if (!colInput || labEl('recentMaterialsTray')) return;
  const hostCard = colInput.closest('.folio-card');
  if (!hostCard) return;

  const tray = document.createElement('div');
  tray.id = 'recentMaterialsTray';
  tray.className = 'recent-materials-tray hidden';
  tray.innerHTML = '<div class="recent-materials-row"><span>Recent colours</span><div id="recentColourDots" class="recent-colour-dots"></div></div><div class="recent-materials-row"><span>Recent foils</span><div id="recentFoilChips" class="recent-foil-chips"></div></div>';
  const body = hostCard.querySelector('.folio-body') || hostCard;
  body.append(tray);

  function renderRecents() {
    const cols = readStudioPref('recentColours', []);
    const foils = readStudioPref('recentFoils', []);
    tray.classList.toggle('hidden', !cols.length && !foils.length);
    const colBox = labEl('recentColourDots');
    const foilBox = labEl('recentFoilChips');
    colBox.parentElement.classList.toggle('hidden', !cols.length);
    foilBox.parentElement.classList.toggle('hidden', !foils.length);

    colBox.replaceChildren();
    for (const item of cols) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'recent-colour-dot';
      b.style.background = sanitizeHexColor(item.val);
      b.title = 'Apply ' + item.val + ' to primary color';
      b.onclick = () => {
        colInput.value = item.val;
        colInput.dispatchEvent(new Event('input', { bubbles: true }));
        colInput.dispatchEvent(new Event('change', { bubbles: true }));
      };
      colBox.append(b);
    }

    foilBox.replaceChildren();
    const holoSel = labEl('sHoloStyle');
    for (const item of foils) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'recent-foil-chip';
      b.textContent = item.label.replace(/^\d+\.\s*/, '').slice(0, 14);
      b.title = 'Apply foil: ' + item.label;
      b.onclick = () => {
        if (!holoSel) return;
        stickers[ui.activeIdx].backdrop = 'holo';
        holoSel.value = item.val;
        holoSel.dispatchEvent(new Event('change', { bubbles: true }));
      };
      foilBox.append(b);
    }
  }
  window._renderRecentMaterials = renderRecents;

  // Track color & foil picks automatically
  ['sCol1', 'sCol2', 'sGold', 'sAccent', 'sCenterFillCol'].forEach((id) => {
    const el = labEl(id);
    if (el) el.addEventListener('change', () => recordRecentMaterial('colour', el.value));
  });
  const holoSel = labEl('sHoloStyle');
  if (holoSel) {
    holoSel.addEventListener('change', () => {
      if (holoSel.value && holoSel.value !== 'custom21') {
        recordRecentMaterial('foil', holoSel.value, holoSel.selectedOptions[0]?.textContent || holoSel.value);
      }
    });
  }
  renderRecents();
}

function createSvgNode(markup) {
  const span = document.createElement('span');
  span.className = 'gallery-svg-wrap';
  span.innerHTML = markup;
  return span.firstElementChild || span;
}




// Non-destructive live stage hover preview for featured looks, foils, borders & patterns (v41.1)
function initLiveStageHoverPreview41() {
  if (window._liveHoverPreview41Ready) return;
  window._liveHoverPreview41Ready = true;

  let savedSnap = null;
  let hoverTimer = null;
  let activeHoverBtn = null;

  const setPill = (text) => {
    const desk = document.getElementById('deskFrame');
    if (!desk) return;
    let pill = document.getElementById('stageHoverPill41');
    if (!text) {
      if (pill) pill.hidden = true;
      return;
    }
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'stageHoverPill41';
      pill.className = 'stage-hover-pill41';
      pill.setAttribute('aria-live', 'polite');
      desk.append(pill);
    }
    pill.textContent = text;
    pill.hidden = false;
  };

  const restoreHoverPreview = () => {
    clearTimeout(hoverTimer);
    hoverTimer = null;
    activeHoverBtn = null;
    if (!savedSnap) {
      setPill('');
      return;
    }
    const { idx, stickerPatch, cardPatch } = savedSnap;
    savedSnap = null;
    const st = stickers[idx];
    if (st && stickerPatch) Object.assign(st, stickerPatch);
    if (card && cardPatch) Object.assign(card, cardPatch);
    setPill('');
    renderStage();
  };
  window._restoreLiveHoverPreview41 = restoreHoverPreview;

  const applyHoverPreview = (btn) => {
    const idx = ui.activeIdx;
    const st = stickers[idx];
    if (!st) return;

    if (btn.matches('#featuredLooksGrid button[data-look]')) {
      const lookIdx = Number(btn.dataset.look);
      if (!Number.isInteger(lookIdx) || !STUDIO_COLLECTIONS[lookIdx]) return;
      const patch = buildCollectionTheme(lookIdx, st);
      const eff = effectiveLook(st, patch);
      if (!savedSnap) {
        const sSnap = {};
        Object.keys(eff).forEach((k) => (sSnap[k] = st[k]));
        const cSnap = {};
        if (patch.card) Object.keys(patch.card).forEach((k) => (cSnap[k] = card[k]));
        savedSnap = { idx, stickerPatch: sSnap, cardPatch: cSnap };
      }
      Object.assign(st, eff);
      if (patch.card) Object.assign(card, patch.card);
      const [ja, en] = STUDIO_COLLECTIONS[lookIdx];
      setPill(pickEnJa(`Previewing: ${en} · Click to apply`, `プレビュー中: ${ja} · クリックで適用`));
      renderStage();
      return;
    }

    const gal = btn.closest('.visual-gallery');
    const sumId = gal?.querySelector(':scope > summary')?.id;
    if (sumId === 'sumBorderGallery' && btn.dataset.value) {
      if (!savedSnap) savedSnap = { idx, stickerPatch: { borderStyle: st.borderStyle }, cardPatch: null };
      st.borderStyle = btn.dataset.value;
      setPill(pickEnJa(`Previewing border: ${btn.textContent.trim()}`, `飾り枠プレビュー: ${btn.textContent.trim()}`));
      renderStage();
    } else if (sumId === 'sumPatternGallery' && btn.dataset.value) {
      if (!savedSnap) savedSnap = { idx, stickerPatch: null, cardPatch: { pattern: card.pattern } };
      card.pattern = btn.dataset.value;
      setPill(pickEnJa(`Previewing pattern: ${btn.textContent.trim()}`, `背景柄プレビュー: ${btn.textContent.trim()}`));
      renderStage();
    }
  };

  const HOVER_SEL =
    '#featuredLooksGrid button[data-look], .visual-gallery button[data-value]';

  document.addEventListener(
    'pointerenter',
    (e) => {
      if (e.pointerType === 'touch' || window.innerWidth < 960) return;
      const btn = e.target?.closest?.(HOVER_SEL);
      if (!btn || btn === activeHoverBtn) return;
      if (btn.matches('.visual-gallery button[data-value]')) {
        const sid = btn.closest('.visual-gallery')?.querySelector(':scope > summary')?.id;
        if (sid !== 'sumBorderGallery' && sid !== 'sumPatternGallery') return;
      }
      activeHoverBtn = btn;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => {
        if (activeHoverBtn === btn && btn.isConnected) applyHoverPreview(btn);
      }, 95);
    },
    true
  );

  document.addEventListener(
    'pointerleave',
    (e) => {
      const btn = e.target?.closest?.(HOVER_SEL);
      if (btn && btn === activeHoverBtn) restoreHoverPreview();
    },
    true
  );

  document.addEventListener('pointerdown', restoreHoverPreview, true);
  document.addEventListener('scroll', restoreHoverPreview, true);
  window.addEventListener('blur', restoreHoverPreview);
}

// Only the open editor owns these thumbnails. Use the same renderer as its
// large preview, with a unique ID prefix per SVG for gradients and clip paths.
function mountEffectGallery65(host, pic, plate, presets, model, choose) {
  host.classList.add('effectTiles65');
  const comparison = document.createElement('div');
  comparison.className = 'compare65';
  const applyButtons = host.closest('.lab-tools-col').querySelectorAll('button[id*=Apply]');
  const current = makeLabButton(pickLocaleLabel(['Original','元のシール','原稿','原稿','원본','ต้นฉบับ']), () => show(true));
  const preview = makeLabButton(pickLocaleLabel(['Preview','プレビュー','預覽','预览','미리보기','ดูตัวอย่าง']), () => show(false));
  const status = document.createElement('span');
  status.setAttribute('role','status');
  current.type = preview.type = 'button';
  comparison.append(status,current,preview);
  host.before(comparison);
  let draft;
  function show(original) {
    for (const button of applyButtons) button.disabled = original;
    current.setAttribute('aria-pressed',String(original));
    preview.setAttribute('aria-pressed',String(!original));
    pic.innerHTML = labPreview(original ? plate : model(draft));
  }
  const entries = Object.entries(presets);
  const buttons = entries.map(([name,values]) => {
    const button = makeLabButton('', () => choose(values));
    button.type = 'button';
    const art = document.createElement('span');
    art.setAttribute('aria-hidden','true');
    art.innerHTML = labPreview(model(values));
    const caption = document.createElement('span');
    caption.textContent = name;
    button.append(art,caption);
    button.setAttribute('aria-label',name);
    host.append(button);
    return button;
  });
  return state => {
    draft = state;
    const selected = entries.findIndex(([,values]) =>
      Object.entries(values).every(([k,v]) => v === state[k]));
    buttons.forEach((button,i) => button.setAttribute('aria-pressed',String(i === selected)));
    const label = selected >= 0 ? entries[selected][0] : pickLocaleLabel(['Custom','カスタム','自訂','自定义','사용자 지정','กำหนดเอง']);
    if (status.textContent !== label) status.textContent = label;
    show(false);
  };
}

// Diagram only. Dimensions and the number of pockets come from the same
// format records as PDF pagination. Retain the select for keyboard access.
function mountAlbumGallery65(select, formats) {
  const host = document.createElement('div');
  host.className = 'albumTiles65';
  select.closest('.album59-row').before(host);
  for (const [key, fmt] of Object.entries(formats)) {
    const button = makeLabButton('', () => {
      if (select.value === key) return;
      select.value = key;
      select.dispatchEvent(new Event('change',{bubbles:true}));
    });
    button.type = 'button';
    button.dataset.format = key;
    button.setAttribute('aria-label',fmt.label);
    button.title = fmt.label;
    const page = document.createElement('span');
    page.className = 'sheet65';
    page.setAttribute('aria-hidden','true');
    page.style.aspectRatio = fmt.wMm + '/' + fmt.hMm;
    page.style.gridTemplateColumns = 'repeat('+fmt.cols+',1fr)';
    for (let i=0; i<fmt.cols*fmt.rows; i++) page.append(document.createElement('i'));
    const name = document.createElement('strong');
    name.textContent = fmt.label.split(' ')[0]+' · '+fmt.cols+'×'+fmt.rows;
    const size = document.createElement('small');
    size.textContent = fmt.wMm+' × '+fmt.hMm+' mm';
    button.append(page,name,size);
    host.append(button);
  }
  return () => {
    for (const button of host.children) button.setAttribute('aria-pressed',String(button.dataset.format===select.value));
  };
}


// === v41.73 — Visual Preset Browsers (Kit/Card Templates, Japanese Crests, Hanko Stamps, Ofuda & Header Card Templates) ===

function kitStudyPreview(draft, cardPatch) {
  const pair = document.createElement('span');
  pair.className = 'kitStudy';
  pair.setAttribute('aria-hidden','true');
  pair.append(createSvgNode(labPreview(draft)));
  // Card renderers read the active binding. Restore it before yielding to any event.
  const saved = card;
  try {
    card = {...saved,...cardPatch};
    pair.append(createSvgNode(renderCardFrontSVG('kitStudy'+ ++_gallerySeq+'-', {plate26:draft})),
      createSvgNode(renderCardBackSVG('kitStudy'+ ++_gallerySeq+'-', {plate26:draft})));
  } finally { card = saved; }
  return pair;
}

function inkStudyStrip(draft) {
  const row = document.createElement('span');
  row.className = 'inkStrip';
  row.setAttribute('aria-hidden','true');
  for (const colour of [draft.col1,draft.col2,draft.gold,draft.accent]) {
    if (!colour) continue;
    const chip = document.createElement('i');
    chip.style.backgroundColor = colour;
    row.append(chip);
  }
  return row;
}

function initCrestPresetBrowser73() {
  const source = labEl('sKamonType');
  if (!source || labEl('crestVisualBrowser73')) return;
  const { panel, grid } = createCollapsibleGallery(
    source,
    pickEnJa('Browse Japanese crests (Kamon)', '家紋・紋章を一覧表示'),
    'crest-gallery73'
  );
  panel.id = 'crestVisualBrowser73';
  const filter = attachGalleryFilter(grid, source, { browserKey: 'sKamonType' });

  function sync() {
    for (const b of grid.children) {
      b.setAttribute('aria-pressed', String(b.dataset.value === source.value));
    }
  }

  async function paint() {
    if (!panel.open) return;
    if (typeof ensureCutlerVectorsLoaded === 'function' && typeof cutlerCrestMap !== 'undefined' && !cutlerCrestMap.size) {
      try {
        await ensureCutlerVectorsLoaded('crests');
      } catch {}
    }
    grid.replaceChildren();
    const s = stickers[ui.activeIdx] || stickers[0];
    const gold = (s && s.gold) || '#c89b3c';
    const accent = (s && s.accent) || '#a63224';
    for (const opt of source.options) {
      const val = opt.value;
      if (!val || val === 'none' || val === 'kanji' || val === 'custom-egg') continue;
      const btn = makeLabButton(opt.textContent, () => {
        source.value = val;
        source.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
      });
      btn.type = 'button';
      btn.dataset.value = val;
      btn.dataset.label = opt.textContent;
      const inner = typeof buildCutlerEmblemSVG === 'function'
        ? buildCutlerEmblemSVG(val, 60, 60, 44, gold, accent, '#1d1b18', (s && s.kanjiText) || '鬼', (s && s.kanjiFont) || 'Yuji Boku')
        : '';
      btn.prepend(
        createSvgNode(
          '<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="6" fill="#faf5e8"/>' +
            '<circle cx="60" cy="60" r="50" fill="#1d1b18" stroke="' + escXml(gold) + '" stroke-width="3"/>' +
            inner +
            '</svg>'
        )
      );
      grid.append(btn);
    }
    sync();
    filter();
  }

  panel.ontoggle = () => { paint(); };
  source.addEventListener('change', sync);
}

function initHankoPresetBrowser73() {
  // 1) Seal Crest / Hanko Stamp shape browser (#sCrestShape)
  const crestShapeSel = labEl('sCrestShape');
  if (crestShapeSel && !labEl('hankoVisualBrowser73')) {
    const { panel, grid } = createCollapsibleGallery(
      crestShapeSel,
      pickEnJa('Browse Hanko & crest frames', '落款・紋章枠を一覧表示'),
      'hanko-gallery73'
    );
    panel.id = 'hankoVisualBrowser73';
    const filter = attachGalleryFilter(grid, crestShapeSel, { browserKey: 'sCrestShape' });

    const hankoShapeMeta = {
      'double-circle': { cat: 'Crest Ring', frame: '<circle cx="60" cy="60" r="46" fill="#1d1b18" stroke="#c89b3c" stroke-width="5"/><circle cx="60" cy="60" r="38" fill="none" stroke="#c89b3c" stroke-width="2"/>', ink: '#faf5e8' },
      'single-circle': { cat: 'Crest Ring', frame: '<circle cx="60" cy="60" r="44" fill="#1d1b18" stroke="#c89b3c" stroke-width="4"/>', ink: '#faf5e8' },
      octagon: { cat: 'Crest Ring', frame: '<polygon points="38,14 82,14 106,38 106,82 82,106 38,106 14,82 14,38" fill="#1d1b18" stroke="#c89b3c" stroke-width="4"/>', ink: '#faf5e8' },
      square: { cat: 'Crest Ring', frame: '<rect x="16" y="16" width="88" height="88" rx="10" fill="#1d1b18" stroke="#c89b3c" stroke-width="4"/>', ink: '#faf5e8' },
      diamond: { cat: 'Crest Ring', frame: '<polygon points="60,10 110,60 60,110 10,60" fill="#1d1b18" stroke="#c89b3c" stroke-width="4"/>', ink: '#faf5e8' },
      hanko: { cat: 'Vermilion Hanko', frame: '<rect x="18" y="18" width="84" height="84" rx="5" fill="#b52820" stroke="#8a1914" stroke-width="3"/><rect x="25" y="25" width="70" height="70" rx="2" fill="none" stroke="#faf5e8" stroke-opacity="0.7" stroke-width="2"/>', ink: '#fff9ec' },
      'hanko-gourd': { cat: 'Vermilion Hanko', frame: '<path d="M60,12 C42,12 34,26 42,44 C26,56 26,96 60,106 C94,96 94,56 78,44 C86,26 78,12 60,12 Z" fill="#b52820" stroke="#8a1914" stroke-width="3"/>', ink: '#fff9ec' },
      none: { cat: 'Minimal', frame: '<rect x="20" y="20" width="80" height="80" rx="4" fill="none" stroke="#9e7f40" stroke-width="2" stroke-dasharray="5 4"/>', ink: '#1d1b18' },
    };

    function sync() {
      for (const b of grid.children) b.setAttribute('aria-pressed', String(b.dataset.value === crestShapeSel.value));
    }

    function paint() {
      if (!panel.open) return;
      grid.replaceChildren();
      const ch = escXml(((stickers[ui.activeIdx]?.kanjiText || '箔').trim()).slice(0, 1) || '箔');
      for (const opt of crestShapeSel.options) {
        const val = opt.value;
        const meta = hankoShapeMeta[val] || hankoShapeMeta.hanko;
        const btn = makeLabButton(opt.textContent, () => {
          crestShapeSel.value = val;
          crestShapeSel.dispatchEvent(new Event('change', { bubbles: true }));
          sync();
        });
        btn.type = 'button';
        btn.dataset.value = val;
        btn.dataset.label = opt.textContent;
        btn.dataset.cat = meta.cat;
        btn.prepend(
          createSvgNode(
            '<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="6" fill="#faf5e8"/>' +
              meta.frame +
              '<text x="60" y="65" text-anchor="middle" dominant-baseline="central" font-family="\'Yuji Boku\',\'Shippori Mincho\',serif" font-size="42" font-weight="700" fill="' + meta.ink + '">' + ch + '</text></svg>'
          )
        );
        grid.append(btn);
      }
      sync();
      filter();
    }

    panel.ontoggle = paint;
    crestShapeSel.addEventListener('change', sync);
  }

  // 2) Ofuda Vermilion Shuin / Hanko Stamp browser (#cOfudaStampStyle)
  const ofStampSel = labEl('cOfudaStampStyle');
  const ofStampWrap = ofStampSel && ofStampSel.closest('.grid');
  if (ofStampSel && ofStampWrap && !labEl('ofudaStampVisualBrowser73')) {
    const { panel, grid } = createCollapsibleGallery(
      ofStampWrap,
      pickEnJa('Browse Ofuda hanko stamps', '御札の朱印・落款を一覧表示'),
      'ofuda-stamp-gallery73'
    );
    panel.id = 'ofudaStampVisualBrowser73';
    const filter = attachGalleryFilter(grid, ofStampSel, { browserKey: 'cOfudaStampStyle' });

    function sync() {
      for (const b of grid.children) b.setAttribute('aria-pressed', String(b.dataset.value === ofStampSel.value));
    }

    function paint() {
      if (!panel.open) return;
      grid.replaceChildren();
      const origStamp = card.ofudaStampStyle;
      for (const opt of ofStampSel.options) {
        const val = opt.value;
        const btn = makeLabButton(opt.textContent, () => {
          ofStampSel.value = val;
          ofStampSel.dispatchEvent(new Event('change', { bubbles: true }));
          sync();
        });
        btn.type = 'button';
        btn.dataset.value = val;
        btn.dataset.label = opt.textContent;
        btn.dataset.cat = val.startsWith('shuin') ? 'Shrine Shuin' : val === 'none' ? 'Minimal' : 'Hanko Box';
        let svg = '';
        try {
          card.ofudaStampStyle = val;
          svg = renderOfudaStripSVG('ofst73-' + (++_gallerySeq) + '-', { includeGuides: false, includeBleed: false });
        } finally {
          card.ofudaStampStyle = origStamp;
        }
        btn.prepend(createSvgNode(svg));
        grid.append(btn);
      }
      sync();
      filter();
    }

    panel.ontoggle = paint;
    ofStampSel.addEventListener('change', sync);
  }
}

function initOfudaTemplateBrowser73() {
  const layoutSel = labEl('cOfudaLayout');
  const stockSel = labEl('cOfudaStock');
  const borderSel = labEl('cOfudaBorder');
  const anchor = layoutSel && layoutSel.closest('.grid');
  if (!layoutSel || !anchor || labEl('ofudaTemplateVisualBrowser73')) return;
  const { panel, grid } = createCollapsibleGallery(
    anchor,
    pickEnJa('Browse Ofuda templates', '御札テンプレートを一覧表示'),
    'ofuda-template-gallery73'
  );
  panel.id = 'ofudaTemplateVisualBrowser73';
  const filter = attachGalleryFilter(grid, layoutSel, { browserKey: 'ofudaTemplates73' });

  const presets = [
    { id: 'fuin-washi', label: 'Fūin-Fuda · Aged Washi', cat: 'Layout', patch: { ofudaLayout: 'fuin', ofudaStock: 'washi', ofudaBorder: 'double', ofudaStampStyle: 'shuin-center' } },
    { id: 'fuin-yellow', label: 'Yōkai Fūin · Yellow Paper', cat: 'Layout', patch: { ofudaLayout: 'fuin', ofudaStock: 'ki-washi', ofudaBorder: 'shimenawa', ofudaStampStyle: 'shuin-dual' } },
    { id: 'talisman-unryu', label: '3-Col Talisman · Unryū', cat: 'Layout', patch: { ofudaLayout: 'talisman', ofudaStock: 'unryu', ofudaBorder: 'raimon', ofudaStampStyle: 'shuin-center' } },
    { id: 'senjafuda-edo', label: 'Edo Senjafuda Cartouche', cat: 'Layout', patch: { ofudaLayout: 'senjafuda', ofudaStock: 'washi', ofudaBorder: 'senja-waku', ofudaStampStyle: 'hanko-bottom' } },
    { id: 'classic-vermilion', label: 'Shrine Vermilion Strip', cat: 'Paper Stock', patch: { ofudaLayout: 'classic', ofudaStock: 'vermilion', ofudaBorder: 'double', ofudaStampStyle: 'hanko-bottom' } },
    { id: 'sumi-gold', label: 'Sumi Black & Gold Crest', cat: 'Paper Stock', patch: { ofudaLayout: 'fuin', ofudaStock: 'sumi', ofudaBorder: 'carved', ofudaStampStyle: 'shuin-center' } },
    { id: 'gold-leaf', label: 'Gold Leaf Collector Seal', cat: 'Paper Stock', patch: { ofudaLayout: 'senjafuda', ofudaStock: 'gold', ofudaBorder: 'cloud-corner', ofudaStampStyle: 'shuin-dual' } },
    { id: 'aizome-indigo', label: 'Aizome Indigo Strip', cat: 'Paper Stock', patch: { ofudaLayout: 'talisman', ofudaStock: 'aizome', ofudaBorder: 'raimon', ofudaStampStyle: 'hanko-bottom' } },
  ];

  function matchesPreset(pr) {
    return (
      (card.ofudaLayout || 'fuin') === pr.patch.ofudaLayout &&
      (card.ofudaStock || 'washi') === pr.patch.ofudaStock &&
      (card.ofudaBorder || 'double') === pr.patch.ofudaBorder
    );
  }

  function sync() {
    for (const b of grid.children) {
      const pr = presets.find((p) => p.id === b.dataset.value);
      b.setAttribute('aria-pressed', String(Boolean(pr && matchesPreset(pr))));
    }
  }

  function paint() {
    if (!panel.open) return;
    grid.replaceChildren();
    const snapshot = {
      ofudaLayout: card.ofudaLayout,
      ofudaStock: card.ofudaStock,
      ofudaBorder: card.ofudaBorder,
      ofudaStampStyle: card.ofudaStampStyle,
    };
    for (const pr of presets) {
      const btn = makeLabButton(pr.label, () => {
        Object.assign(card, pr.patch);
        if (layoutSel) layoutSel.value = pr.patch.ofudaLayout;
        if (stockSel) stockSel.value = pr.patch.ofudaStock;
        if (borderSel) borderSel.value = pr.patch.ofudaBorder;
        if (typeof commitHistoryNow === 'function') commitHistoryNow();
        if (typeof syncAllControls === 'function') syncAllControls();
        if (typeof renderStage === 'function') renderStage();
        sync();
      });
      btn.type = 'button';
      btn.dataset.value = pr.id;
      btn.dataset.label = pr.label;
      btn.dataset.cat = pr.cat;
      let svg = '';
      try {
        Object.assign(card, pr.patch);
        svg = renderOfudaStripSVG('oftpl73-' + (++_gallerySeq) + '-', { includeGuides: false, includeBleed: false });
      } finally {
        Object.assign(card, snapshot);
      }
      btn.prepend(createSvgNode(svg));
      grid.append(btn);
    }
    sync();
    filter();
  }

  panel.ontoggle = paint;
  [layoutSel, stockSel, borderSel].filter(Boolean).forEach((el) => el.addEventListener('change', sync));
}

function initHeaderTemplateBrowser73() {
  const layoutSel = labEl('hcFrontLayout');
  const shapeSel = labEl('hcShape');
  const warpSel = labEl('hcTitleWarp');
  const anchor = layoutSel && layoutSel.closest('.grid');
  if (!layoutSel || !anchor || labEl('headerTemplateVisualBrowser73')) return;
  const { panel, grid } = createCollapsibleGallery(
    anchor,
    pickEnJa('Browse header card templates', 'ヘッダーカードテンプレートを一覧表示'),
    'header-template-gallery73'
  );
  panel.id = 'headerTemplateVisualBrowser73';
  const filter = attachGalleryFilter(grid, layoutSel, { browserKey: 'headerTemplates73' });

  const presets = [
    { id: 'left-rect', label: 'Left Art · Classic Rect', cat: 'Front Layout', patch: { hcFrontLayout: 'left-art', hcShape: 'rect', hcTitleWarp: 'none' } },
    { id: 'centered-arch', label: 'Vintage Centered · Arch', cat: 'Front Layout', patch: { hcFrontLayout: 'centered', hcShape: 'arched', hcTitleWarp: 'arch' } },
    { id: 'split-wave', label: 'Split Banner · Kaiju Wave', cat: 'Front Layout', patch: { hcFrontLayout: 'split-banner', hcShape: 'rect', hcTitleWarp: 'wave' } },
    { id: 'scalloped-cloud', label: 'Scalloped Cloud Lip', cat: 'Die-Cut Shape', patch: { hcFrontLayout: 'centered', hcShape: 'scalloped', hcTitleWarp: 'arch' } },
    { id: 'ticket-notch', label: 'Vintage Ticket-Notch', cat: 'Die-Cut Shape', patch: { hcFrontLayout: 'left-art', hcShape: 'notched', hcTitleWarp: 'none' } },
    { id: 'kaiju-crest-die', label: 'Kaiju Crest Die-Cut', cat: 'Die-Cut Shape', patch: { hcFrontLayout: 'centered', hcShape: 'kaiju-crest', hcTitleWarp: 'bulge' } },
  ];

  function matchesPreset(pr) {
    return (
      (card.hcFrontLayout || 'left-art') === pr.patch.hcFrontLayout &&
      (card.hcShape || 'rect') === pr.patch.hcShape
    );
  }

  function sync() {
    for (const b of grid.children) {
      const pr = presets.find((p) => p.id === b.dataset.value);
      b.setAttribute('aria-pressed', String(Boolean(pr && matchesPreset(pr))));
    }
  }

  function paint() {
    if (!panel.open) return;
    grid.replaceChildren();
    const snapshot = {
      hcFrontLayout: card.hcFrontLayout,
      hcShape: card.hcShape,
      hcTitleWarp: card.hcTitleWarp,
    };
    for (const pr of presets) {
      const btn = makeLabButton(pr.label, () => {
        Object.assign(card, pr.patch);
        if (layoutSel) layoutSel.value = pr.patch.hcFrontLayout;
        if (shapeSel) shapeSel.value = pr.patch.hcShape;
        if (warpSel) warpSel.value = pr.patch.hcTitleWarp;
        if (typeof commitHistoryNow === 'function') commitHistoryNow();
        if (typeof syncAllControls === 'function') syncAllControls();
        if (typeof renderStage === 'function') renderStage();
        sync();
      });
      btn.type = 'button';
      btn.dataset.value = pr.id;
      btn.dataset.label = pr.label;
      btn.dataset.cat = pr.cat;
      let svg = '';
      try {
        Object.assign(card, pr.patch);
        svg = renderHeaderCardSVG('hctpl73-' + (++_gallerySeq) + '-', {
          viewMode: 'folded-front',
          includeGuides: false,
          includeBleed: false,
        });
      } finally {
        Object.assign(card, snapshot);
      }
      btn.prepend(createSvgNode(svg));
      grid.append(btn);
    }
    sync();
    filter();
  }

  panel.ontoggle = paint;
  [layoutSel, shapeSel, warpSel].filter(Boolean).forEach((el) => el.addEventListener('change', sync));
}


// === v41.89 — Unified Asset Library (Artwork, Logos, Borders, Crests, Patterns, Palettes & Materials) ===
const ASSET_LOGOS_DB_KEY89 = 'asset_logos_v89';
let _savedLogosCache89 = null;

async function loadSavedLogos89(force = false) {
  if (_savedLogosCache89 && !force) return _savedLogosCache89;
  let stored = [];
  try {
    if (typeof idbGetKey === 'function') {
      const raw = await idbGetKey(ASSET_LOGOS_DB_KEY89);
      if (Array.isArray(raw)) stored = raw;
    }
  } catch {}
  _savedLogosCache89 = stored.filter((x) => x && x.id && x.dataUrl);
  return _savedLogosCache89;
}

async function saveLogoToLibrary89(name, dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const list = await loadSavedLogos89();
  const cleanName = String(name || 'Studio Logo').trim().slice(0, 36) || 'Studio Logo';
  const entry = {
    id: 'logo89_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
    name: cleanName,
    dataUrl,
    savedAt: Date.now(),
  };
  const next = [entry, ...list.filter((x) => x.dataUrl !== dataUrl)].slice(0, 48);
  _savedLogosCache89 = next;
  try {
    if (typeof idbPutKey === 'function') await idbPutKey(ASSET_LOGOS_DB_KEY89, next);
  } catch {}
  return entry;
}

async function deleteSavedLogo89(id) {
  const list = await loadSavedLogos89();
  const next = list.filter((x) => x.id !== id);
  _savedLogosCache89 = next;
  try {
    if (typeof idbPutKey === 'function') await idbPutKey(ASSET_LOGOS_DB_KEY89, next);
  } catch {}
  return next;
}

const ASSET_LIB_TABS89 = [
  { id: 'artwork', en: 'Artwork', ja: '原画', seal: '画' },
  { id: 'logos', en: 'Logos', ja: 'ロゴ', seal: '標' },
  { id: 'borders', en: 'Borders', ja: '枠柄', seal: '枠' },
  { id: 'crests', en: 'Crests', ja: '家紋', seal: '紋' },
  { id: 'patterns', en: 'Patterns', ja: '地紋', seal: '柄' },
  { id: 'palettes', en: 'Palettes', ja: '配色', seal: '色' },
  { id: 'materials', en: 'Materials', ja: '素材', seal: '箔' },
];

function openAssetLibrary89(initialTab) {
  const existing = document.getElementById('assetLibrary89');
  if (existing && existing.open) {
    existing.close();
  }
  if (existing) existing.remove();

  const t = pickEnJa;
  const alibMem92 = (window._workspaceMemory92 && window._workspaceMemory92.assetLib) || {};
  const wantedTab = initialTab || alibMem92.tab || 'artwork';
  let activeTab = ASSET_LIB_TABS89.some((x) => x.id === wantedTab) ? wantedTab : 'artwork';
  let favOnly = Boolean(alibMem92.favOnly);
  let renderSeq = 0;

  const dlg = document.createElement('dialog');
  dlg.id = 'assetLibrary89';
  dlg.className = 'asset-lib89';
  dlg.setAttribute('aria-labelledby', 'assetLibTitle89');
  dlg.innerHTML = `
    <header class="alib89-head">
      <span class="alib89-seal" id="assetLibSeal89" lang="ja" aria-hidden="true">素</span>
      <div class="alib89-title-wrap">
        <h2 id="assetLibTitle89">${escXml(t('Asset Library', '素材ライブラリ'))}</h2>
        <small id="assetLibSub89"></small>
      </div>
      <button type="button" id="btnAssetLibClose89" aria-label="${escXml(t('Close Asset Library', '閉じる'))}">×</button>
    </header>
    <nav class="alib89-tabs" id="assetLibTabs89" role="tablist" aria-label="${escXml(t('Asset categories', '素材カテゴリ'))}">
      ${ASSET_LIB_TABS89.map(
        (tab) => `<button type="button" role="tab" data-atab89="${tab.id}" aria-pressed="${tab.id === activeTab}">${escXml(t(tab.en, tab.ja))}</button>`
      ).join('')}
    </nav>
    <div class="alib89-toolbar">
      <input type="search" id="inpAssetSearch89" placeholder="${escXml(t('Search assets…', '素材を検索…'))}" aria-label="${escXml(t('Search assets', '素材を検索'))}">
      <button type="button" id="btnAssetFavOnly89" aria-pressed="false">★ ${escXml(t('Favourites', 'お気に入り'))}</button>
      <button type="button" id="btnAssetUpload89" hidden>+ ${escXml(t('Upload', '追加'))}</button>
      <input type="file" id="inpAssetUpload89" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden>
      <output id="outAssetCount89" aria-live="polite"></output>
    </div>
    <div class="alib89-body">
      <div id="assetLibGrid89" class="alib89-grid"></div>
    </div>`;

  document.body.append(dlg);
  const q = (sel) => dlg.querySelector(sel);
  const grid = q('#assetLibGrid89');
  const searchInp = q('#inpAssetSearch89');
  const favBtn = q('#btnAssetFavOnly89');
  const uploadBtn = q('#btnAssetUpload89');
  const uploadInp = q('#inpAssetUpload89');
  const countOut = q('#outAssetCount89');
  const sealEl = q('#assetLibSeal89');
  const subEl = q('#assetLibSub89');

  const fold = (v) => String(v || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const matchesTerm = (blob) => {
    const term = fold(searchInp.value);
    return !term || fold(blob).includes(term);
  };

  const applyAndNotify = (msg, sealChar = '済') => {
    if (typeof commitHistoryNow === 'function') commitHistoryNow();
    if (typeof syncAllControls === 'function') syncAllControls();
    if (typeof loadActiveFonts === 'function') loadActiveFonts().then(() => { if (typeof renderStage === 'function') renderStage(); });
    else if (typeof renderStage === 'function') renderStage();
    if (typeof persistStudioState === 'function') persistStudioState();
    window.scheduleFeaturedLooksRefresh?.();
    toast(msg);
    if (typeof playHankoStamp77 === 'function') playHankoStamp77(sealChar, t('Applied', '適用済'));
  };

  const attachFavStar = (cardEl, browserKey, val) => {
    if (typeof getPresetFavs73 !== 'function' || typeof togglePresetFav73 !== 'function') return;
    const isFav = getPresetFavs73(browserKey).has(String(val));
    const star = document.createElement('span');
    star.className = 'alib89-fav-star' + (isFav ? ' is-fav' : '');
    star.setAttribute('role', 'button');
    star.tabIndex = 0;
    star.setAttribute('aria-pressed', String(isFav));
    star.title = isFav ? t('Remove favourite', 'お気に入り解除') : t('Add favourite', 'お気に入り登録');
    star.setAttribute('aria-label', star.title);
    star.textContent = isFav ? '★' : '☆';
    const doToggle = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      togglePresetFav73(browserKey, val);
      renderTab();
    };
    star.onclick = doToggle;
    star.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') doToggle(ev); };
    cardEl.append(star);
  };

  const renderEmpty = (msg) => {
    grid.replaceChildren();
    const p = document.createElement('p');
    p.className = 'alib89-empty';
    p.textContent = msg;
    grid.append(p);
    countOut.textContent = '0';
  };

  async function renderArtworkTab(seq) {
    const s = stickers[ui.activeIdx] || stickers[0];
    const items = [];
    const seen = new Set();
    const pushArt = (id, name, src, kindLabel, fav = false, charObj = null) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      items.push({ id, name, src, kindLabel, fav, charObj });
    };

    if (Array.isArray(headLibrary)) {
      headLibrary.forEach((h, idx) => {
        const src = getArtAsset(h.cleanAssetId || h.editedAssetId || h.rawAssetId);
        if (src) pushArt(h.id || 'hl_' + idx, h.label || `Artwork ${idx + 1}`, src, t('Project Art', 'プロジェクト原画'));
      });
    }
    stickers.forEach((st, idx) => {
      const src = typeof getStickerArtUrl === 'function' ? getStickerArtUrl(st) : '';
      if (src) pushArt('st_' + idx, st.titleText || `Plate ${idx + 1}`, src, t('Seal Plate', 'シール原画'));
    });
    if (typeof loadCharacterLibrary86 === 'function') {
      const savedChars = await loadCharacterLibrary86();
      if (seq !== renderSeq || !dlg.open) return;
      savedChars.forEach((c) => {
        const src = c.kind === 'uploaded' ? c.dataUrl : svgToDataUrl(buildMonsterSvg(c.model));
        pushArt(c.id, c.name, src, c.kind === 'uploaded' ? t('Saved Upload', '保存画像') : t('Saved Character', '保存キャラ'), Boolean(c.favourite), c);
      });
    }

    const favSet = typeof getPresetFavs73 === 'function' ? getPresetFavs73('assetArt89') : new Set();
    const filtered = items.filter((it) => {
      const isFav = it.fav || favSet.has(it.id);
      if (favOnly && !isFav) return false;
      return matchesTerm(`${it.name} ${it.kindLabel}`);
    });
    countOut.textContent = `${filtered.length} / ${items.length}`;
    if (!filtered.length) return renderEmpty(t('No artwork found. Click + Upload to add PNG, WebP, JPEG or SVG artwork.', '原画がありません。「+ 追加」から画像をアップロードできます。'));

    const frag = document.createDocumentFragment();
    for (const it of filtered) {
      const cardEl = document.createElement('article');
      cardEl.className = 'alib89-card alib89-card-art';
      cardEl.innerHTML =
        `<div class="alib89-thumb"><img src="${escXml(it.src)}" alt="" loading="lazy"></div>` +
        `<strong class="alib89-name">${escXml(it.name)}</strong>` +
        `<small class="alib89-meta">${escXml(it.kindLabel)}</small>` +
        `<div class="alib89-card-btns">` +
          `<button type="button" data-aact="seal" class="primary">${escXml(t('Use on Seal', 'シールに適用'))}</button>` +
          `<button type="button" data-aact="layer">${escXml(t('+ Layer', '+ レイヤー'))}</button>` +
        `</div>`;
      attachFavStar(cardEl, 'assetArt89', it.id);
      cardEl.querySelector('[data-aact="seal"]').onclick = async () => {
        if (!s) return;
        if (s.artLocked) return toast(t('Unlock the artwork on the desk first.', '原画のロックを解除してください。'));
        if (it.charObj && typeof applyCharacterLibraryItemToSeal86 === 'function') {
          await applyCharacterLibraryItemToSeal86(it.charObj, s, { applyProfile: false });
        } else {
          const aid = registerArtAsset(it.src);
          s.artRawAssetId = s.artCleanAssetId = aid;
          s.artEditedAssetId = null;
          s.builder20 = null;
          if (typeof fitDefaultHead === 'function') fitDefaultHead(s);
          applyAndNotify(t(`Applied "${it.name}" to seal`, `「${it.name}」をシールに適用しました`), '画');
        }
        dlg.close();
      };
      cardEl.querySelector('[data-aact="layer"]').onclick = () => {
        if (!s || typeof createLayerItem !== 'function') return;
        const aid = registerArtAsset(it.src);
        const list = typeof objects21 === 'function' ? objects21(s).slice() : [];
        list.push({ ...createLayerItem('image'), asset: aid, name: it.name });
        s.objects21 = list;
        applyAndNotify(t(`Added "${it.name}" as a seal layer`, `「${it.name}」をレイヤーに追加しました`), '層');
        dlg.close();
      };
      frag.append(cardEl);
    }
    grid.replaceChildren(frag);
  }

  async function renderLogosTab(seq) {
    const saved = await loadSavedLogos89();
    if (seq !== renderSeq || !dlg.open) return;
    const items = [];
    const seen = new Set();
    const pushLogo = (id, name, src, meta, deletable = false) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      items.push({ id, name, src, meta, deletable });
    };
    const leftUrl = card && card.logoLeftAssetId ? getArtAsset(card.logoLeftAssetId) : '';
    const rightUrl = card && card.logoRightAssetId ? getArtAsset(card.logoRightAssetId) : '';
    const crestUrl = stickers[ui.activeIdx]?.crestCustomAssetId ? getArtAsset(stickers[ui.activeIdx].crestCustomAssetId) : '';
    if (leftUrl) pushLogo('cur_left', t('Active Left Logo', '現在の左ロゴ'), leftUrl, t('Card Header', '台紙ヘッダー'));
    if (rightUrl) pushLogo('cur_right', t('Active Right Logo', '現在の右ロゴ'), rightUrl, t('Card Header', '台紙ヘッダー'));
    if (crestUrl) pushLogo('cur_crest', t('Active Seal Crest', '現在のカスタム紋章'), crestUrl, t('Seal Crest', 'シール紋章'));
    saved.forEach((l) => pushLogo(l.id, l.name, l.dataUrl, t('Saved Logo', '保存ロゴ'), true));

    const favSet = typeof getPresetFavs73 === 'function' ? getPresetFavs73('assetLogos89') : new Set();
    const filtered = items.filter((it) => (!favOnly || favSet.has(it.id)) && matchesTerm(`${it.name} ${it.meta}`));
    countOut.textContent = `${filtered.length} / ${items.length}`;
    if (!filtered.length) return renderEmpty(t('No logos saved yet. Click + Upload to store studio logos & brand marks.', '保存されたロゴはまだありません。「+ 追加」からスタジオロゴを登録できます。'));

    const frag = document.createDocumentFragment();
    for (const it of filtered) {
      const cardEl = document.createElement('article');
      cardEl.className = 'alib89-card alib89-card-logo';
      cardEl.innerHTML =
        `<div class="alib89-thumb"><img src="${escXml(it.src)}" alt="" loading="lazy"></div>` +
        `<strong class="alib89-name">${escXml(it.name)}</strong>` +
        `<small class="alib89-meta">${escXml(it.meta)}</small>` +
        `<div class="alib89-card-btns">` +
          `<button type="button" data-lact="left" title="${escXml(t('Set as card header left logo', '台紙ヘッダー左ロゴに設定'))}">${escXml(t('Left', '左ロゴ'))}</button>` +
          `<button type="button" data-lact="right" title="${escXml(t('Set as card header right logo', '台紙ヘッダー右ロゴに設定'))}">${escXml(t('Right', '右ロゴ'))}</button>` +
          `<button type="button" data-lact="crest" title="${escXml(t('Set as custom seal crest', 'シール紋章に設定'))}">${escXml(t('Crest', '紋章'))}</button>` +
          (it.deletable ? `<button type="button" data-lact="del" class="btn-danger" aria-label="${escXml(t('Delete logo', '削除'))}">×</button>` : '') +
        `</div>`;
      attachFavStar(cardEl, 'assetLogos89', it.id);
      cardEl.querySelector('[data-lact="left"]').onclick = () => {
        card.logoLeftAssetId = registerArtAsset(it.src);
        if (card.headerMode === 'text') card.headerMode = 'logos';
        applyAndNotify(t(`Applied "${it.name}" to Left Logo`, `「${it.name}」を左ロゴに適用しました`), '標');
      };
      cardEl.querySelector('[data-lact="right"]').onclick = () => {
        card.logoRightAssetId = registerArtAsset(it.src);
        if (card.headerMode === 'text') card.headerMode = 'logos';
        applyAndNotify(t(`Applied "${it.name}" to Right Logo`, `「${it.name}」を右ロゴに適用しました`), '標');
      };
      cardEl.querySelector('[data-lact="crest"]').onclick = () => {
        const s = stickers[ui.activeIdx];
        if (!s) return;
        s.crestMode = 'custom';
        s.crestCustomAssetId = registerArtAsset(it.src);
        applyAndNotify(t(`Applied "${it.name}" as Seal Crest`, `「${it.name}」をシール紋章に適用しました`), '紋');
      };
      const delBtn = cardEl.querySelector('[data-lact="del"]');
      if (delBtn) {
        delBtn.onclick = async () => {
          await deleteSavedLogo89(it.id);
          renderTab();
        };
      }
      frag.append(cardEl);
    }
    grid.replaceChildren(frag);
  }

  function renderPatternOrBorderTab(selectId, browserKey, applyTarget) {
    const source = labEl(selectId);
    if (!source) return renderEmpty(t('No entries available.', '項目がありません。'));
    const favSet = typeof getPresetFavs73 === 'function' ? getPresetFavs73(browserKey) : new Set();
    const opts = Array.from(source.options).filter((o) => o.value && o.value !== 'none' && o.value !== 'match');
    const filtered = opts.filter((o) => (!favOnly || favSet.has(o.value)) && matchesTerm(`${o.textContent} ${o.value}`));
    countOut.textContent = `${filtered.length} / ${opts.length}`;
    if (!filtered.length) return renderEmpty(t('No matching items.', '一致する項目がありません。'));

    const frag = document.createDocumentFragment();
    for (const opt of filtered) {
      const val = opt.value;
      const isActive = source.value === val;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'alib89-tile';
      btn.dataset.aval89 = val;
      btn.setAttribute('aria-pressed', String(isActive));
      const previewEl = typeof renderPatternQuickStrip === 'function' ? renderPatternQuickStrip(val) : document.createElement('div');
      const wrap = document.createElement('div');
      wrap.className = 'alib89-thumb alib89-thumb-strip';
      wrap.append(previewEl);
      const lbl = document.createElement('strong');
      lbl.className = 'alib89-name';
      lbl.textContent = opt.textContent;
      btn.append(wrap, lbl);
      attachFavStar(btn, browserKey, val);
      btn.onclick = () => {
        source.value = val;
        source.dispatchEvent(new Event('change', { bubbles: true }));
        if (typeof recordPresetRecent73 === 'function') recordPresetRecent73(browserKey, val);
        toast(t(`${applyTarget}: ${opt.textContent}`, `${applyTarget}：${opt.textContent}`));
        renderTab();
      };
      frag.append(btn);
    }
    grid.replaceChildren(frag);
  }

  async function renderCrestsTab(seq) {
    const source = labEl('sKamonType');
    if (!source) return renderEmpty(t('No crests available.', '紋章が見つかりません。'));
    if (typeof ensureCutlerVectorsLoaded === 'function' && typeof cutlerCrestMap !== 'undefined' && !cutlerCrestMap.size) {
      renderEmpty(t('Loading Japanese crests…', '家紋データを読み込み中…'));
      try {
        await ensureCutlerVectorsLoaded('crests');
      } catch {}
      if (seq !== renderSeq || !dlg.open) return;
    }
    const s = stickers[ui.activeIdx] || stickers[0];
    const gold = (s && s.gold) || '#c89b3c';
    const accent = (s && s.accent) || '#a63224';
    const favSet = typeof getPresetFavs73 === 'function' ? getPresetFavs73('sKamonType') : new Set();
    const opts = Array.from(source.options).filter((o) => o.value && !['none', 'kanji', 'custom-egg'].includes(o.value));
    const filtered = opts.filter((o) => (!favOnly || favSet.has(o.value)) && matchesTerm(`${o.textContent} ${o.value}`));
    countOut.textContent = `${filtered.length} / ${opts.length}`;
    if (!filtered.length) return renderEmpty(t('No matching crests.', '一致する家紋がありません。'));

    const frag = document.createDocumentFragment();
    for (const opt of filtered) {
      const val = opt.value;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'alib89-tile';
      btn.dataset.aval89 = val;
      btn.setAttribute('aria-pressed', String(s && s.crestMode === 'kamon' && s.kamonType === val));
      const inner = typeof buildCutlerEmblemSVG === 'function'
        ? buildCutlerEmblemSVG(val, 60, 60, 44, gold, accent, '#1d1b18', (s && s.kanjiText) || '鬼', (s && s.kanjiFont) || 'Yuji Boku')
        : '';
      btn.innerHTML =
        `<div class="alib89-thumb"><svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="6" fill="#faf5e8"/><circle cx="60" cy="60" r="50" fill="#1d1b18" stroke="${escXml(gold)}" stroke-width="3"/>${inner}</svg></div>` +
        `<strong class="alib89-name">${escXml(opt.textContent)}</strong>`;
      attachFavStar(btn, 'sKamonType', val);
      btn.onclick = () => {
        if (!s) return;
        s.crestMode = 'kamon';
        s.kamonType = val;
        if (typeof recordPresetRecent73 === 'function') recordPresetRecent73('sKamonType', val);
        applyAndNotify(t(`Crest: ${opt.textContent}`, `家紋：${opt.textContent}`), '紋');
        renderTab();
      };
      frag.append(btn);
    }
    grid.replaceChildren(frag);
  }

  function renderPalettesTab() {
    const s = stickers[ui.activeIdx] || stickers[0];
    const favSet = typeof getPresetFavs73 === 'function' ? getPresetFavs73('assetPalettes89') : new Set();
    const list = [];

    if (typeof JAPAN_COMBINATIONS74 !== 'undefined') {
      JAPAN_COMBINATIONS74.forEach((c) => {
        list.push({
          id: 'combo_' + c.id,
          name: `${c.jp} · ${c.en}`,
          group: t('Japanese Kit', '伝統配色セット'),
          swatches: [c.col1, c.col2, c.accent, c.gold],
          apply: () => {
            if (typeof applyJapanesePaletteToKit74 === 'function') applyJapanesePaletteToKit74(c, { fullKit: true });
            toast(t(`Applied "${c.en}" across kit`, `「${c.jp}」をキット全体に適用しました`));
            if (typeof playHankoStamp77 === 'function') playHankoStamp77('色', t('Applied', '適用済'));
          },
        });
      });
    }
    if (typeof loadCustomPalettes74 === 'function') {
      loadCustomPalettes74().forEach((p) => {
        list.push({
          id: 'cust_' + p.id,
          name: p.name,
          group: t('Saved Palette', '保存配色'),
          swatches: [p.col1, p.col2, p.accent, p.gold],
          apply: () => {
            if (typeof applyJapanesePaletteToKit74 === 'function') applyJapanesePaletteToKit74(p, { fullKit: true });
            toast(t(`Applied saved palette "${p.name}"`, `保存配色「${p.name}」を適用しました`));
          },
        });
      });
    }
    if (typeof DENTOSHOKU_SWATCHES !== 'undefined') {
      DENTOSHOKU_SWATCHES.forEach((sw, i) => {
        list.push({
          id: 'dento_' + i,
          name: `${sw.jp} · ${sw.name}`,
          group: t('Seal Pigment', '伝統色シール'),
          swatches: [sw.col1, sw.col2, sw.accent, sw.gold],
          apply: () => {
            if (!s) return;
            Object.assign(s, { col1: sw.col1, col2: sw.col2, accent: sw.accent, gold: sw.gold });
            applyAndNotify(t(`Seal palette: ${sw.name}`, `シール配色：${sw.jp}`), '色');
          },
        });
      });
    }
    if (typeof CARD_PALETTES !== 'undefined') {
      Object.entries(CARD_PALETTES).forEach(([key, pal]) => {
        list.push({
          id: 'card_' + key,
          name: key.replace(/([a-z])(\d)/g, '$1 $2'),
          group: t('Card Stock', '台紙パレット'),
          swatches: [pal.baseBg, pal.gold, pal.accent, pal.textCol],
          apply: () => {
            const sel = labEl('cPalettePreset');
            if (sel) {
              sel.value = key;
              sel.dispatchEvent(new Event('change', { bubbles: true }));
            }
            toast(t(`Card palette: ${key}`, `台紙パレット：${key}`));
          },
        });
      });
    }

    const filtered = list.filter((it) => (!favOnly || favSet.has(it.id)) && matchesTerm(`${it.name} ${it.group}`));
    countOut.textContent = `${filtered.length} / ${list.length}`;
    if (!filtered.length) return renderEmpty(t('No matching palettes.', '一致する配色がありません。'));

    const frag = document.createDocumentFragment();
    for (const it of filtered) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'alib89-tile alib89-tile-pal';
      btn.dataset.aval89 = it.id;
      btn.innerHTML =
        `<div class="alib89-pal-bar">${it.swatches.map((hex) => `<i style="background:${escXml(hex)}"></i>`).join('')}</div>` +
        `<strong class="alib89-name">${escXml(it.name)}</strong>` +
        `<small class="alib89-meta">${escXml(it.group)}</small>`;
      attachFavStar(btn, 'assetPalettes89', it.id);
      btn.onclick = () => {
        it.apply();
        renderTab();
      };
      frag.append(btn);
    }
    grid.replaceChildren(frag);
  }

  function renderMaterialsTab() {
    const s = stickers[ui.activeIdx] || stickers[0];
    const favSet = typeof getPresetFavs73 === 'function' ? getPresetFavs73('assetMaterials89') : new Set();
    const items = [];

    // 1. Base seal surfaces
    [
      ['transparent', t('Clear Transparent', '透明ベース'), 'linear-gradient(45deg,#d8d0c0 25%,transparent 25%,transparent 75%,#d8d0c0 75%),linear-gradient(45deg,#d8d0c0 25%,#faf5ea 25%,#faf5ea 75%,#d8d0c0 75%)'],
      ['white', t('Gloss White Vinyl', '白塩ビ（光沢）'), '#ffffff'],
      ['black', t('Matte Sumi Vinyl', '黒塩ビ（マット）'), '#181715'],
      ['mat', t('Cutting Mat Proof', 'カッティングマット'), '#275948'],
    ].forEach(([val, name, bg]) => {
      items.push({
        id: 'surf_' + val,
        name,
        group: t('Seal Surface', 'シール下地'),
        active: s && s.backdrop === val,
        cssBg: bg,
        apply: () => {
          if (!s) return;
          s.backdrop = val;
          applyAndNotify(t(`Surface: ${name}`, `下地素材：${name}`), '箔');
        },
      });
    });

    // 2. Holographic foil stocks
    const holoSel = labEl('sHoloStyle');
    if (holoSel) {
      Array.from(holoSel.options).forEach((opt) => {
        if (!opt.value || opt.value === 'custom21') return;
        items.push({
          id: 'foil_' + opt.value,
          name: opt.textContent,
          group: t('Holo Foil', 'ホログラム箔'),
          active: s && s.backdrop === 'holo' && (s.holoStyle || 'prism') === opt.value,
          foilKey: opt.value,
          apply: () => {
            if (!s) return;
            s.backdrop = 'holo';
            s.holoStyle = opt.value;
            holoSel.value = opt.value;
            holoSel.dispatchEvent(new Event('change', { bubbles: true }));
            applyAndNotify(t(`Foil stock: ${opt.textContent}`, `箔素材：${opt.textContent}`), '箔');
          },
        });
      });
    }

    // 3. Ura-Seal liner paper stocks
    [
      ['washi', t('Ura-Seal Washi', '裏面：和紙'), '#f3ead5'],
      ['showa', t('Ura-Seal Shōwa Cream', '裏面：昭和クリーム'), '#f4e39c'],
      ['sky', t('Ura-Seal Retro Sky', '裏面：レトロ空色'), '#cde4f0'],
      ['kraft', t('Ura-Seal Kraft', '裏面：クラフト紙'), '#cfa97e'],
    ].forEach(([val, name, bg]) => {
      items.push({
        id: 'ura_' + val,
        name,
        group: t('Seal Liner', '裏台紙'),
        active: (ui.stickerBackStock || 'washi') === val,
        cssBg: bg,
        apply: () => {
          ui.stickerBackStock = val;
          document.querySelector(`.ura-stock-pill[data-ura-stock="${val}"]`)?.click();
          toast(t(`Liner stock: ${name}`, `裏台紙：${name}`));
        },
      });
    });

    // 4. Ofuda paper stocks
    [
      ['washi', t('Ofuda Aged Washi', '御札：古和紙'), '#efe5ce'],
      ['unryu', t('Ofuda Unryū Fibre', '御札：雲龍紙'), '#f6f1e4'],
      ['ki-washi', t('Ofuda Yellow Fūin', '御札：封印黄紙'), '#e8c448'],
      ['vermilion', t('Ofuda Vermilion', '御札：朱紙'), '#b52b20'],
      ['sumi', t('Ofuda Sumi Black', '御札：黒和紙'), '#1c1a18'],
      ['gold', t('Ofuda Gold Leaf', '御札：金箔紙'), '#d8b048'],
      ['aizome', t('Ofuda Aizome Indigo', '御札：藍染紙'), '#163554'],
    ].forEach(([val, name, bg]) => {
      items.push({
        id: 'ofuda_' + val,
        name,
        group: t('Ofuda Paper', '御札用紙'),
        active: (card.ofudaStock || 'washi') === val,
        cssBg: bg,
        apply: () => {
          card.ofudaStock = val;
          const sel = labEl('cOfudaStock');
          if (sel) sel.value = val;
          applyAndNotify(t(`Ofuda stock: ${name}`, `御札用紙：${name}`), '箔');
        },
      });
    });

    const filtered = items.filter((it) => (!favOnly || favSet.has(it.id)) && matchesTerm(`${it.name} ${it.group}`));
    countOut.textContent = `${filtered.length} / ${items.length}`;
    if (!filtered.length) return renderEmpty(t('No matching materials.', '一致する素材がありません。'));

    const frag = document.createDocumentFragment();
    for (const it of filtered) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'alib89-tile';
      btn.dataset.aval89 = it.id;
      btn.setAttribute('aria-pressed', String(Boolean(it.active)));
      const thumb = document.createElement('div');
      thumb.className = 'alib89-thumb alib89-thumb-mat';
      if (it.foilKey && typeof buildStickerBackdropSVG === 'function') {
        const pid = 'alibfoil89-' + (++_gallerySeq) + '-';
        const bd = buildStickerBackdropSVG(pid, 'holo', (s && s.col1) || '#e01b24', it.foilKey, { ...s, backdrop: 'holo', holoStyle: it.foilKey });
        thumb.append(createSvgNode('<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + bd + '</svg>'));
      } else {
        const sw = document.createElement('span');
        sw.className = 'alib89-mat-chip';
        sw.style.background = it.cssBg;
        if (it.id === 'surf_transparent') sw.style.backgroundSize = '14px 14px';
        thumb.append(sw);
      }
      const lbl = document.createElement('strong');
      lbl.className = 'alib89-name';
      lbl.textContent = it.name;
      const meta = document.createElement('small');
      meta.className = 'alib89-meta';
      meta.textContent = it.group;
      btn.append(thumb, lbl, meta);
      attachFavStar(btn, 'assetMaterials89', it.id);
      btn.onclick = () => {
        it.apply();
        renderTab();
      };
      frag.append(btn);
    }
    grid.replaceChildren(frag);
  }

  async function renderTab() {
    const seq = ++renderSeq;
    const tabMeta = ASSET_LIB_TABS89.find((x) => x.id === activeTab) || ASSET_LIB_TABS89[0];
    if (sealEl) sealEl.textContent = tabMeta.seal;
    if (subEl) subEl.textContent = t(tabMeta.en, tabMeta.ja);
    q('#assetLibTabs89').querySelectorAll('button').forEach((b) => {
      const selected = b.dataset.atab89 === activeTab;
      b.setAttribute('aria-pressed', String(selected));
      b.setAttribute('aria-selected', String(selected));
      b.tabIndex = selected ? 0 : -1;
    });
    uploadBtn.hidden = activeTab !== 'artwork' && activeTab !== 'logos';
    uploadBtn.textContent = activeTab === 'logos' ? `+ ${t('Upload Logo', 'ロゴを追加')}` : `+ ${t('Upload Artwork', '原画を追加')}`;

    if (activeTab === 'artwork') await renderArtworkTab(seq);
    else if (activeTab === 'logos') await renderLogosTab(seq);
    else if (activeTab === 'borders') renderPatternOrBorderTab('sBorderStyle', 'sBorderStyle', t('Border', '枠柄'));
    else if (activeTab === 'crests') await renderCrestsTab(seq);
    else if (activeTab === 'patterns') renderPatternOrBorderTab('cPattern', 'cPattern', t('Pattern', '地紋'));
    else if (activeTab === 'palettes') renderPalettesTab();
    else if (activeTab === 'materials') renderMaterialsTab();
  }

  q('#assetLibTabs89').addEventListener('keydown', (e) => {
    const tabs = [...e.currentTarget.querySelectorAll('[role=tab]')];
    const i = tabs.indexOf(e.target);
    if (i < 0) return;
    const next = {ArrowLeft:(i+tabs.length-1)%tabs.length, ArrowRight:(i+1)%tabs.length,
      Home:0, End:tabs.length-1}[e.key];
    if (!Number.isInteger(next)) return;
    e.preventDefault();
    tabs[next].click();
    tabs[next].focus();
  });
  q('#assetLibTabs89').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-atab89]');
    if (!btn) return;
    activeTab = btn.dataset.atab89;
    grid.parentElement.scrollTop = 0;
    searchInp.value = '';
    renderTab();
  });
  searchInp.oninput = () => renderTab();
  favBtn.onclick = () => {
    favOnly = !favOnly;
    favBtn.setAttribute('aria-pressed', String(favOnly));
    renderTab();
  };
  uploadBtn.onclick = () => uploadInp.click();
  uploadInp.onchange = async () => {
    const f = uploadInp.files && uploadInp.files[0];
    uploadInp.value = '';
    if (!f) return;
    try {
      const raw = await new Promise((resolve, reject) => {
        const rd = new FileReader();
        rd.onload = () => resolve(rd.result);
        rd.onerror = reject;
        rd.readAsDataURL(f);
      });
      const ready = isPressSvg(raw) || /\.svg$/i.test(f.name)
        ? pressVector(raw).data
        : typeof capRasterDataUrl === 'function'
          ? (await capRasterDataUrl(raw, 1024)).dataUrl
          : raw;
      const cleanName = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Asset';
      if (activeTab === 'logos') {
        await saveLogoToLibrary89(cleanName, ready);
        toast(t(`Saved logo "${cleanName}"`, `ロゴ「${cleanName}」を保存しました`));
      } else if (typeof upsertCharacterLibraryItem86 === 'function') {
        await upsertCharacterLibraryItem86({ kind: 'uploaded', name: cleanName, dataUrl: ready });
        toast(t(`Saved artwork "${cleanName}"`, `原画「${cleanName}」を保存しました`));
      }
      renderTab();
    } catch {
      toast(t('Could not load that image file.', '画像ファイルを読み込めませんでした。'));
    }
  };

  if (alibMem92.search) searchInp.value = alibMem92.search;
  favBtn.setAttribute('aria-pressed', String(favOnly));
  const bodyEl92 = q('.alib89-body');
  const saveAlibMem92 = () => {
    alibMem92.tab = activeTab;
    alibMem92.search = searchInp.value;
    alibMem92.favOnly = favOnly;
    alibMem92.scrollTop = bodyEl92 ? bodyEl92.scrollTop : 0;
    window.saveWorkspaceMemory92?.();
  };
  q('#btnAssetLibClose89').onclick = () => dlg.close();
  dlg.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') dlg.close();
  };
  dlg.onclose = () => {
    saveAlibMem92();
    dlg.remove();
  };

  dlg.showModal();
  renderTab().then(() => {
    if (bodyEl92 && alibMem92.scrollTop) bodyEl92.scrollTop = alibMem92.scrollTop;
  });
  q('#btnAssetLibClose89').focus({ preventScroll: true });
}


// ============================================================================
// Material Sample Book (素材見本帳) — v42.35
// Reusable printmaker's specimen book for Design Lab Foils, Borders & Patterns.
// Lazy-renders preview SVGs with IntersectionObserver so large catalogues stay fast.
// ============================================================================

const FOIL_SPECIMEN_META4235 = {
  prism:        { en: 'Square Prism',        ja: '角プリズム箔',     cat: 'prism',     noteEn: 'Classic 48 mm Bikkuriman square holo grid', noteJa: '王道の角型プリズムホログラム' },
  cracked:      { en: 'Cracked Ice',         ja: 'クラックアイス箔', cat: 'prism',     noteEn: 'Sharp fractured geometric light facets',    noteJa: '鋭い破片状の乱反射ホログラム' },
  rainbow:      { en: 'Rainbow Holo',        ja: 'レインボー箔',     cat: 'prism',     noteEn: 'Smooth spectral sweep across full plate',   noteJa: '滑らかな虹色スペクトル仕上げ' },
  glitter:      { en: 'Fine Glitter',        ja: '微細グリッター箔', cat: 'sparkle',   noteEn: 'Dense metallic micro-flake sparkle stock',  noteJa: '細かなラメ粒子が光る定番素材' },
  cosmos:       { en: 'Cosmos Galaxy',       ja: 'コスモス銀河箔',   cat: 'sparkle',   noteEn: 'Deep space stardust and nebula shimmer',    noteJa: '星屑と星雲が浮かぶ宇宙ホロ箔' },
  radiant:      { en: 'Radiant Criss-Cross', ja: 'クロス格子箔',     cat: 'prism',     noteEn: 'Fine diagonal cross-hatch diffraction',     noteJa: '緻密な斜め格子が輝く回折箔' },
  reverse:      { en: 'Reverse Holo',        ja: 'リバース箔',       cat: 'metallic',  noteEn: 'Satin silver sheen with restrained rainbow', noteJa: '銀地ベースの落ち着いた光沢箔' },
  'secret-gold':{ en: 'Secret Rare Gold',    ja: 'シークレット金箔', cat: 'metallic',  noteEn: 'Etched golden lattice collector stock',     noteJa: '彫刻格子入りの特別金箔仕上げ' },
  gold:         { en: 'Brushed Gold',        ja: 'ヘアライン金箔',   cat: 'metallic',  noteEn: 'Fine brushed metallic gold leaf film',      noteJa: '繊細な筋目が入った金属金箔' },
  silver:       { en: 'Brushed Silver',      ja: 'ヘアライン銀箔',   cat: 'metallic',  noteEn: 'Clean brushed metallic silver film',        noteJa: '清涼な筋目が入った金属銀箔' },
  ice22:        { en: 'Fractured Opal',      ja: 'オパール破片箔',   cat: 'prism',     noteEn: 'Iridescent opal shard refraction',          noteJa: 'オパール調の遊色破片ホログラム' },
  lathe22:      { en: 'Spun Silver',         ja: '旋盤銀箔',         cat: 'metallic',  noteEn: 'Radial lathe-turned metallic sheen',        noteJa: '同心円状に輝く旋盤仕上げ銀箔' },
  oil:          { en: 'Oil Slick',           ja: '玉虫オイル箔',     cat: 'specialty', noteEn: 'Chromatic petrol-film iridescence',         noteJa: '玉虫色に変化する偏光フィルム' },
  scale:        { en: 'Dragon Scales',       ja: '龍鱗ホロ箔',       cat: 'specialty', noteEn: 'Layered overlapping scale shimmer',         noteJa: '鱗状に重なり合う特殊ホロ箔' },
  confetti:     { en: 'Gold Confetti',       ja: '金吹雪箔',         cat: 'sparkle',   noteEn: 'Scattered festive gold foil flakes',        noteJa: '金箔片を散らした華やかな素材' },
  aurora:       { en: 'Aurora',              ja: 'オーロラ箔',       cat: 'specialty', noteEn: 'Soft northern-lights colour transition',    noteJa: '柔らかな極光グラデーション箔' },
  dotfoil:      { en: 'Micro Dots',          ja: 'ドットホロ箔',     cat: 'sparkle',   noteEn: 'Precision halftone optical dot matrix',     noteJa: '規則的な微細ドット配列ホロ箔' },
  phosphor:     { en: 'Glow in the Dark',    ja: '蓄光ホスファー',   cat: 'specialty', noteEn: 'Luminous pale-green vinyl stock look',      noteJa: '蓄光ソフビ風の淡緑発光ベース' },
  diamond38:    { en: 'Diamond Facets',      ja: 'ダイヤカット箔',   cat: 'prism',     noteEn: 'Crisp four-quadrant diamond prism film',    noteJa: '四面ダイヤカットの定番プリズム' },
  grid38:       { en: 'Laser Lattice',       ja: 'レーザー格子箔',   cat: 'prism',     noteEn: 'High-contrast dark-ground laser grid',      noteJa: '暗地に映える高コントラスト格子' },
  leaf38:       { en: 'Gold Leaf',           ja: '本金箔調',         cat: 'metallic',  noteEn: 'Warm traditional beaten gold-leaf tone',    noteJa: '伝統的な金箔風の温かな輝き' },
  silver38:     { en: 'Silver Leaf',         ja: '本銀箔調',         cat: 'metallic',  noteEn: 'Cool traditional silver-leaf foil stock',   noteJa: '端正な銀箔調のメタリック素材' },
  pearl38:      { en: 'Iridescent Pearl',    ja: '真珠パール箔',     cat: 'specialty', noteEn: 'Soft mother-of-pearl pastel shimmer',       noteJa: '真珠層のような淡い偏光仕上げ' },
  wave38:       { en: 'Embossed Waves',      ja: 'エンボス波紋箔',   cat: 'specialty', noteEn: 'Sculpted wave diffraction pattern',         noteJa: '立体的な波紋のエンボスホロ箔' },
  star38:       { en: 'Star Prism',          ja: 'スタープリズム箔', cat: 'sparkle',   noteEn: 'Sparkling starburst holographic film',      noteJa: '星芒が弾ける王道スター箔' },
  glass38:      { en: 'Stained Glass',       ja: 'ステンドグラス箔', cat: 'prism',     noteEn: 'Leaded mosaic facet refraction',            noteJa: 'モザイク状の多面ステンド箔' },
  fan38:        { en: 'Fan Prism (Ōgi)',     ja: '扇プリズム箔',     cat: 'specialty', noteEn: 'Radiating Japanese folding-fan motif',      noteJa: '扇形に広がる和風プリズム箔' },
  faninv38:     { en: 'Inverted Fan Prism',  ja: '反転扇プリズム箔', cat: 'specialty', noteEn: 'Counter-sweeping inverted fan lattice',     noteJa: '逆向きの扇文様が交差する箔' },
  blackprism38: { en: 'Black Prism (Kuro)',  ja: '黒プリズム箔',     cat: 'prism',     noteEn: 'Obsidian ground with vivid spectral edge',  noteJa: '漆黒地に虹が走る黒プリズム箔' },
  angel38:      { en: 'Angel Aluminum',      ja: 'エンジェルアルミ', cat: 'metallic',  noteEn: 'Bright ice-silver halo metallic stock',     noteJa: '澄んだ銀光沢のアルミ調素材' },
  emboss38:     { en: 'Embossed Metal',      ja: '型押し金属箔',     cat: 'metallic',  noteEn: 'Pressed antique bronze-gold texture',       noteJa: '重厚な型押し金属風の箔素材' },
  omamori38:    { en: 'Tinted Clear Film',   ja: 'お守り透明箔',     cat: 'specialty', noteEn: 'Translucent talisman glaze shimmer',        noteJa: '透け感のあるお守り風フィルム' },
};

const CENTER_PATTERN_SPECIMENS4235 = [
  { key: 'rays',       en: 'Sunburst Rays',     ja: '集中線・旭光',   cat: 'effect', noteEn: 'Radiating vintage Shōwa comic rays',      noteJa: '昭和印刷風の力強い放射線地模様' },
  { key: 'speedlines', en: 'Radial Speedlines', ja: 'スピード線',     cat: 'effect', noteEn: 'High-energy manga action burst lines',    noteJa: '勢いのある漫画風集中ライン' },
  { key: 'halftone',   en: 'Chunky Halftone',   ja: '網点ハーフトーン', cat: 'effect', noteEn: 'Bold screen-printed comic dot screen',    noteJa: '印刷物の風合いを出す太めの網点' },
  { key: 'rings',      en: 'Concentric Rings',  ja: '同心円波紋',     cat: 'effect', noteEn: 'Hypnotic concentric target ripples',      noteJa: '中央から広がる同心円リング' },
  { key: 'stripes',    en: 'Diagonal Stripes',  ja: '斜め縞',         cat: 'effect', noteEn: 'Crisp diagonal candy-wrapper stripes',    noteJa: 'すっきりとした斜めストライプ' },
  { key: 'seigaiha',   en: 'Seigaiha Waves',    ja: '青海波（地模様）', cat: 'wagara', noteEn: 'Traditional ocean-wave backing motif',    noteJa: '伝統的な青海波の全面地模様' },
];

const SAMPLE_BOOK_CAT_LABELS4235 = {
  all:       ['All', 'すべて', '全部', '全部', '전체', 'ทั้งหมด'],
  favs:      ['★ Favourites', '★ お気に入り', '★ 收藏', '★ 收藏', '★ 즐겨찾기', '★ รายการโปรด'],
  recent:    ['Recent', '最近使用', '最近使用', '最近使用', '최근 사용', 'ล่าสุด'],
  prism:     ['Prism & Holo', 'プリズム箔', '稜鏡箔', '棱镜箔', '프리즘', 'ปริซึม'],
  metallic:  ['Metallic & Leaf', '金属・金銀箔', '金屬金銀箔', '金属金银箔', '메탈릭', 'เมทัลลิก'],
  sparkle:   ['Sparkle & Star', 'ラメ・星屑', '閃粉星塵', '闪粉星尘', '글리터', 'กลิตเตอร์'],
  specialty: ['Specialty & Washi', '特殊・和風箔', '特殊和風箔', '特殊和风箔', '특수 소재', 'วัสดุพิเศษ'],
  wagara:    ['Classic Wagara', '伝統和柄', '傳統和柄', '传统和柄', '전통 문양', 'ลายดั้งเดิม'],
  monster:   ['Monster Motifs', '怪奇・昭和文様', '怪奇紋樣', '怪奇纹样', '괴수 문양', 'ลายสัตว์ประหลาด'],
  effect:    ['Centre Effects', '効果・網点', '效果網點', '效果网点', '효과 패턴', 'ลายเอฟเฟกต์'],
};

function sbLoc4235(key) {
  const row = SAMPLE_BOOK_CAT_LABELS4235[key];
  return row ? pickLocaleLabel(row) : key;
}

function buildPatternSwatchSvg4235(key, isCentreEffect, s) {
  const uid = 'sbp4235-' + ++pressSequence;
  const ink = (s && s.accent) || '#1d1b18';
  const gold = (s && s.gold) || '#dfb064';
  const paper = (s && s.col1) || '#f6f0e4';
  if (isCentreEffect) {
    let body = '';
    if (key === 'rays') {
      const slices = [];
      for (let i = 0; i < 16; i++) {
        const a1 = ((i * 22.5) * Math.PI) / 180;
        const a2 = (((i + 0.5) * 22.5) * Math.PI) / 180;
        slices.push(`M100,100 L${(100 + Math.cos(a1) * 160).toFixed(1)},${(100 + Math.sin(a1) * 160).toFixed(1)} L${(100 + Math.cos(a2) * 160).toFixed(1)},${(100 + Math.sin(a2) * 160).toFixed(1)} Z`);
      }
      body = `<path d="${slices.join(' ')}" fill="${ink}" opacity="0.78"/>`;
    } else if (key === 'speedlines') {
      const lines = [];
      for (let i = 0; i < 36; i++) {
        const a = ((i * 10) * Math.PI) / 180;
        const r1 = i % 2 ? 32 : 44;
        lines.push(`M${(100 + Math.cos(a) * r1).toFixed(1)},${(100 + Math.sin(a) * r1).toFixed(1)} L${(100 + Math.cos(a) * 155).toFixed(1)},${(100 + Math.sin(a) * 155).toFixed(1)}`);
      }
      body = `<path d="${lines.join(' ')}" stroke="${ink}" stroke-width="3.2" opacity="0.82"/>`;
    } else if (key === 'halftone') {
      body = `<defs><pattern id="${uid}ht" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="4.5" fill="${ink}" opacity="0.78"/></pattern></defs><rect width="200" height="200" fill="url(#${uid}ht)"/>`;
    } else if (key === 'rings') {
      body = [18, 36, 54, 72, 90, 108].map((r) => `<circle cx="100" cy="100" r="${r}" fill="none" stroke="${ink}" stroke-width="5.5" opacity="0.75"/>`).join('');
    } else if (key === 'stripes') {
      body = `<defs><pattern id="${uid}st" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="22" fill="${ink}" opacity="0.75"/></pattern></defs><rect width="200" height="200" fill="url(#${uid}st)"/>`;
    } else {
      body = `<defs>${buildCutlerPatternDef(uid + 'sg', 'seigaiha', ink, ink, 34, 2)}</defs><rect width="200" height="200" fill="url(#${uid}sg)"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" fill="${gold}"/>${body}<rect x="2" y="2" width="196" height="196" fill="none" stroke="${ink}" stroke-opacity="0.22" stroke-width="2"/></svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" aria-hidden="true"><defs>${buildCutlerPatternDef(uid, key, ink, ink, 36, 2)}</defs><rect width="200" height="200" fill="${gold}"/><rect width="200" height="200" fill="url(#${uid})"/><rect x="2" y="2" width="196" height="196" fill="none" stroke="${paper}" stroke-opacity="0.35" stroke-width="2"/></svg>`;
}

function buildMaterialSpecimenRecords4235(bookKind, items, s) {
  const ja = studioLang === 'ja';
  if (bookKind === 'foil') {
    return items.map((item, i) => {
      const key = item.style.holoStyle;
      const meta = FOIL_SPECIMEN_META4235[key] || {
        en: item.name.replace(/^\d+\.\s*/, ''),
        ja: item.name.replace(/^\d+\.\s*/, ''),
        cat: 'prism',
        noteEn: 'Simulated holographic foil stock',
        noteJa: 'ホログラム箔シミュレーション素材',
      };
      const catCode = 'F-' + String(i + 1).padStart(2, '0');
      return {
        index: i,
        key,
        catCode,
        category: meta.cat,
        item,
        displayName: item.name,
        primaryName: ja ? meta.ja : meta.en,
        secondaryName: ja ? meta.en : meta.ja,
        note: ja ? meta.noteJa : meta.noteEn,
        searchBlob: (catCode + ' ' + key + ' ' + item.name + ' ' + meta.en + ' ' + meta.ja + ' ' + meta.cat).toLowerCase(),
        isCurrent: s.backdrop === 'holo' && (s.holoStyle || 'prism') === key,
        detailZoom: 4,
        renderSpecimen: () =>
          typeof buildFoilSampleSvg97 === 'function'
            ? buildFoilSampleSvg97({ ...s, ...item.style }, 'sbf4235-' + ++pressSequence + '-')
            : labPreview({ ...s, ...item.style }),
        renderCharacter: () => labPreview({ ...s, ...item.style }),
      };
    });
  }
  if (bookKind === 'pattern') {
    const out = [];
    CENTER_PATTERN_SPECIMENS4235.forEach((cp, idx) => {
      const catCode = 'P-' + String(idx + 1).padStart(2, '0');
      const style = {
        centerFillMode: 'pattern',
        centerFillPattern: cp.key,
        centerFillOp: Math.max(55, Number(s.centerFillOp) || 85),
      };
      const name = `${catCode} · ${ja ? cp.ja : cp.en}`;
      out.push({
        index: out.length,
        key: 'center:' + cp.key,
        catCode,
        category: cp.cat,
        item: { name, style },
        displayName: name,
        primaryName: ja ? cp.ja : cp.en,
        secondaryName: ja ? cp.en : cp.ja,
        note: ja ? cp.noteJa : cp.noteEn,
        searchBlob: (catCode + ' ' + cp.key + ' ' + cp.en + ' ' + cp.ja + ' center pattern 地模様').toLowerCase(),
        isCurrent: s.centerFillMode === 'pattern' && s.centerFillPattern === cp.key,
        renderSpecimen: () => buildPatternSwatchSvg4235(cp.key, true, s),
        renderCharacter: () => labPreview({ ...s, ...style }),
      });
    });
    PATTERN_CATALOG_TSV.slice(0, 28).forEach((p, idx) => {
      const catCode = 'P-' + String(idx + 7).padStart(2, '0');
      const isMonster = idx >= 18;
      const enFull = p.labels[0];
      const jaFull = p.labels[1];
      const style = { borderStyle: p.key, cornerStyle: 'match', layoutMode: 'band' };
      const cardPatch = { pattern: p.key };
      const name = formatPatternLabel(p.key);
      out.push({
        index: out.length,
        key: 'wagara:' + p.key,
        catCode,
        category: isMonster ? 'monster' : 'wagara',
        item: { name, style, card: cardPatch },
        displayName: name,
        primaryName: ja ? jaFull : enFull,
        secondaryName: ja ? enFull.split(' (')[0] : jaFull,
        note: isMonster
          ? pickEnJa('Applies retro kaiju pattern to seal border & backing card', '怪奇文様をシール枠と台紙地模様に適用')
          : pickEnJa('Applies traditional wagara motif to seal border & backing card', '伝統和柄をシール枠と台紙地模様に適用'),
        searchBlob: (catCode + ' ' + p.key + ' ' + p.labels.join(' ') + (isMonster ? ' monster horror 怪奇' : ' wagara traditional 和柄')).toLowerCase(),
        isCurrent: s.borderStyle === p.key && card && card.pattern === p.key,
        renderSpecimen: () => buildPatternSwatchSvg4235(p.key, false, s),
        renderCharacter: () => labPreview({ ...s, ...style }),
      });
    });
    return out;
  }
  // Default: Borders (28 items from PATTERN_CATALOG_TSV)
  return items.map((item, i) => {
    const key = item.style.borderStyle;
    const p = PATTERN_CATALOG_MAP.get(key);
    const num = p ? p.number : String(i + 1).padStart(2, '0');
    const catCode = 'B-' + num;
    const isMonster = +num > 18;
    const enLbl = p ? p.labels[0].split(' (')[0] : item.name;
    const jpLbl = p ? p.labels[1] : '';
    return {
      index: i,
      key,
      catCode,
      category: isMonster ? 'monster' : 'wagara',
      item,
      displayName: item.name,
      primaryName: ja ? jpLbl : enLbl,
      secondaryName: ja ? enLbl : jpLbl,
      note: isMonster
        ? pickEnJa('Shōwa kaiju & horror seal frame with matching corners', '昭和怪奇テイストの飾り枠と四隅モチーフ')
        : pickEnJa('Traditional Japanese wagara frame with matching corners', '伝統和柄の飾り枠と四隅モチーフ'),
      searchBlob: (catCode + ' ' + num + ' ' + key + ' ' + (p ? p.labels.join(' ') : item.name) + (isMonster ? ' horror monster 怪奇' : ' wagara classic 伝統')).toLowerCase(),
      isCurrent: s.borderStyle === key,
      renderSpecimen: () => buildPatternSwatchSvg4235(key, false, s),
      renderCharacter: () => labPreview({ ...s, ...item.style }),
    };
  });
}

function openMaterialSpecimenInspector4235(opts) {
  const { records, startIndex = 0, activeSticker, bookTitle, browserKey, onSelect, onApply, onFavChange, triggerEl } = opts;
  if (!records || !records.length) return;
  document.getElementById('materialSpecimenDialog4235')?.remove();

  let curIdx = Math.max(0, Math.min(records.length - 1, startIndex));
  let compareMode = false;

  const dlg = document.createElement('dialog');
  dlg.id = 'materialSpecimenDialog4235';
  dlg.className = 'specimen-inspect-dlg4235';
  dlg.setAttribute('aria-label', pickEnJa('Material Specimen Inspector', '素材見本 拡大ビュー'));
  dlg.innerHTML =
    '<header class="spec-insp-head4235">' +
      '<div class="spec-insp-title4235">' +
        '<span class="studio-dialog-seal" aria-hidden="true">見</span>' +
        '<div><span class="spec-insp-code4235"></span><h3 class="spec-insp-name4235"></h3><small class="spec-insp-sub4235"></small></div>' +
      '</div>' +
      '<div class="spec-insp-nav4235">' +
        '<button type="button" id="specPrev4235" title="' + escXml(pickEnJa('Previous specimen (←)', '前の見本 (←)')) + '"><span class="yabane prev" aria-hidden="true"></span></button>' +
        '<button type="button" id="specNext4235" title="' + escXml(pickEnJa('Next specimen (→)', '次の見本 (→)')) + '"><span class="yabane" aria-hidden="true"></span></button>' +
        '<button type="button" id="specFav4235" aria-pressed="false">☆</button>' +
        '<button type="button" id="specClose4235" aria-label="' + escXml(pickEnJa('Close', '閉じる')) + '">×</button>' +
      '</div>' +
    '</header>' +
    '<div class="spec-insp-body4235">' +
      '<figure class="spec-insp-swatch-fig4235"><figcaption>' + escXml(pickEnJa('Material specimen (4× detail)', '素材見本（拡大）')) + '</figcaption><div class="spec-insp-swatch4235"></div></figure>' +
      '<figure class="spec-insp-char-fig4235">' +
        '<figcaption><span>' + escXml(pickEnJa('Preview on current character', '現在のキャラクターに試着')) + '</span>' +
        '<label class="spec-insp-cmp-lbl4235"><input type="checkbox" id="specCompare4235"> ' + escXml(pickEnJa('Compare current', '現在と比較')) + '</label></figcaption>' +
        '<div class="spec-insp-char-stage4235"></div>' +
      '</figure>' +
    '</div>' +
    '<div class="spec-insp-meta4235"><span class="spec-insp-cat4235"></span><p class="spec-insp-note4235"></p></div>' +
    '<footer class="spec-insp-foot4235">' +
      '<span class="spec-insp-hint4235">' + escXml(pickEnJa('Preview only — Cancel leaves design & Undo history unchanged.', 'プレビュー専用：キャンセルで元の状態と履歴を保持します。')) + '</span>' +
      '<button type="button" id="specCancel4235">' + escXml(pickEnJa('Close', '閉じる')) + '</button>' +
      '<button type="button" id="specApply4235" class="primary">' + escXml(pickEnJa('Apply to this design', 'このシールに適用')) + '</button>' +
    '</footer>';

  const q = (sel) => dlg.querySelector(sel);
  // Inspection lighting is local to this dialog and survives specimen changes.
  if (records[curIdx].detailZoom) {
    const swatch = q('.spec-insp-swatch4235');
    const controls = document.createElement('div');
    controls.id = 'sealLight';
    controls.innerHTML = '<label for="sealLightPosition"></label><button type="button" id="sealLightReset" disabled></button>' +
      '<input type="range" id="sealLightPosition" min="-100" max="100" value="0">';
    swatch.after(controls);
    const slider = q('#sealLightPosition');
    const reset = q('#sealLightReset');
    controls.querySelector('label').textContent = pickLocaleLabel(['Preview lighting','光の位置','預覽光源','预览光源','조명 미리보기','แสงตัวอย่าง']);
    reset.textContent = pickLocaleLabel(['Reset light','光をリセット','重設光源','重置光源','조명 초기화','รีเซ็ตแสง']);
    slider.oninput = () => {
      swatch.style.setProperty('--seal-light', slider.valueAsNumber / 100);
      swatch.style.setProperty('--seal-light-strength', '.87');
      reset.disabled = false;
    };
    reset.onclick = () => {
      slider.value = '0';
      swatch.style.removeProperty('--seal-light');
      swatch.style.removeProperty('--seal-light-strength');
      reset.disabled = true;
    };
  }
  const render = () => {
    const rec = records[curIdx];
    const favs = typeof getPresetFavs73 === 'function' ? getPresetFavs73(browserKey) : new Set();
    const isFav = favs.has(rec.key);
    q('.spec-insp-code4235').textContent = rec.catCode + ' · ' + bookTitle;
    q('.spec-insp-name4235').textContent = rec.primaryName;
    q('.spec-insp-sub4235').textContent = rec.secondaryName && rec.secondaryName !== rec.primaryName ? rec.secondaryName : '';
    const encKey40 = rec.key && rec.key.startsWith('wagara:') ? rec.key.slice(7) : rec.key;
    const encEntry40 = typeof getPatternEncyclopaediaEntry40 === 'function' ? getPatternEncyclopaediaEntry40(encKey40) : null;
    const prov40 = encEntry40 && PATTERN_PROVENANCE_LABELS40[encEntry40.origin];
    q('.spec-insp-cat4235').textContent = prov40 ? pickEnJa(prov40.en, prov40.ja) : sbLoc4235(rec.category);
    q('.spec-insp-note4235').textContent = encEntry40 ? pickEnJa(encEntry40.symbolismEn, encEntry40.symbolismJa) : rec.note;
    const favBtn = q('#specFav4235');
    favBtn.textContent = isFav ? '★' : '☆';
    favBtn.setAttribute('aria-pressed', String(isFav));
    favBtn.title = isFav ? pickEnJa('Remove from favourites', 'お気に入りから外す') : pickEnJa('Add to favourites', 'お気に入りに追加');

    const swatch = q('.spec-insp-swatch4235');
    swatch.innerHTML = rec.renderSpecimen();
    // Crop only the isolated sample. Keep the catalogue and character at full scale.
    const sample = swatch.querySelector(':scope > svg');
    if (rec.detailZoom && sample?.hasAttribute('viewBox')) {
      const { x, y, width, height } = sample.viewBox.baseVal;
      const w = width / rec.detailZoom;
      const h = height / rec.detailZoom;
      sample.setAttribute('viewBox', [x + (width - w) / 2, y + (height - h) / 2, w, h].join(' '));
      const reflection = document.createElement('div');
      reflection.className = 'holo-fx-under stock-' + rec.key;
      reflection.setAttribute('aria-hidden', 'true');
      swatch.append(reflection);
    }
    const charStage = q('.spec-insp-char-stage4235');
    if (compareMode) {
      charStage.classList.add('is-split');
      charStage.innerHTML =
        '<div class="spec-insp-split-col4235"><small>' + escXml(pickEnJa('Current', '現在')) + '</small><div class="labThumb">' + labPreview({ ...activeSticker }) + '</div></div>' +
        '<div class="spec-insp-split-col4235"><small>' + escXml(rec.catCode) + '</small><div class="labThumb">' + rec.renderCharacter() + '</div></div>';
    } else {
      charStage.classList.remove('is-split');
      charStage.innerHTML = '<div class="labThumb">' + rec.renderCharacter() + '</div>';
    }
    if (typeof onSelect === 'function') onSelect(rec);
  };

  q('#specPrev4235').onclick = () => {
    curIdx = (curIdx - 1 + records.length) % records.length;
    render();
  };
  q('#specNext4235').onclick = () => {
    curIdx = (curIdx + 1) % records.length;
    render();
  };
  q('#specCompare4235').onchange = (e) => {
    compareMode = !!e.target.checked;
    render();
  };
  q('#specFav4235').onclick = () => {
    const rec = records[curIdx];
    if (typeof togglePresetFav73 === 'function') togglePresetFav73(browserKey, rec.key);
    if (typeof onFavChange === 'function') onFavChange(rec);
    render();
  };
  q('#specApply4235').onclick = () => {
    const rec = records[curIdx];
    dlg.close();
    if (typeof onApply === 'function') onApply(rec);
  };
  q('#specClose4235').onclick = q('#specCancel4235').onclick = () => dlg.close();
  dlg.onclick = (e) => {
    if (e.target === dlg) dlg.close();
  };
  dlg.onkeydown = (e) => {
    e.stopPropagation();
    if (e.target.id === 'sealLightPosition' && e.key !== 'Escape') return;
    if (e.key === 'Escape') {
      e.preventDefault();
      dlg.close();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      q('#specPrev4235').click();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      q('#specNext4235').click();
    }
  };
  dlg.onclose = () => {
    dlg.remove();
    if (triggerEl && triggerEl.isConnected && typeof triggerEl.focus === 'function') {
      triggerEl.focus({ preventScroll: true });
    }
  };

  document.body.append(dlg);
  dlg.showModal();
  render();
  q('#specClose4235').focus({ preventScroll: true });
}

function mountMaterialSampleBook4235(config) {
  const {
    bookKind,
    browserKey,
    bookTitle,
    area,
    tools,
    grid,
    items,
    sticker,
    sheetBtn,
    onSelectRecord,
    onApplyRecord,
    onResetSelection,
  } = config;

  const records = buildMaterialSpecimenRecords4235(bookKind, items, sticker);
  grid.classList.add('sample-book-grid4235');
  grid.dataset.sampleBook = bookKind;
  grid.setAttribute('role', 'region');
  grid.setAttribute('aria-label', bookTitle);

  // 1. Live Character Preview Stage (reversible — never touches project state or Undo history)
  const previewBox = document.createElement('div');
  previewBox.id = 'sampleBookLiveStage4235';
  previewBox.className = 'sample-book-stage4235';
  previewBox.innerHTML =
    '<div class="sb-stage-thumbs4235">' +
      '<div class="sb-stage-card4235 sb-stage-before4235" hidden><small>' + escXml(pickEnJa('Current', '現在')) + '</small><div class="labThumb" data-sb-before></div></div>' +
      '<div class="sb-stage-card4235 sb-stage-after4235"><small data-sb-after-lbl>' + escXml(pickEnJa('Live preview', '試着プレビュー')) + '</small><div class="labThumb" data-sb-after></div></div>' +
    '</div>' +
    '<div class="sb-stage-info4235">' +
      '<div class="sb-stage-kicker4235"><span class="sb-code-pill4235" data-sb-code>—</span><span class="sb-cat-pill4235" data-sb-cat>' + escXml(bookTitle) + '</span></div>' +
      '<strong class="sb-stage-name4235" data-sb-name>' + escXml(pickEnJa('Select a specimen to preview on your character', '見本を選んでキャラクターに試着')) + '</strong>' +
      '<p class="sb-stage-note4235" data-sb-note>' + escXml(pickEnJa('Click any specimen below to preview. Cancel restores your original design without adding Undo history.', '下の見本をクリックして試着できます。キャンセルで履歴を増やさず元に戻ります。')) + '</p>' +
      '<div class="sb-stage-controls4235">' +
        '<label class="sb-cmp-toggle4235"><input type="checkbox" data-sb-compare> ' + escXml(pickEnJa('Compare current', '現在と比較')) + '</label>' +
        '<button type="button" class="sb-inspect-btn4235" data-sb-inspect-stage disabled>' + escXml(pickEnJa('Inspect 4×', '拡大見本')) + '</button>' +
      '</div>' +
    '</div>';
  const borders = bookKind === 'border';
  let favourite;
  if (borders) {
    const desk = document.createElement('div');
    desk.className = 'borderDesk';
    grid.setAttribute('aria-label', bookTitle + pickEnJa(
      '. Use arrows to browse, Enter to preview, F to favourite and I to inspect.',
      '。矢印で移動、Enterでプレビュー、Fでお気に入り、Iで拡大。'
    ));
    grid.before(desk);
    desk.append(grid, previewBox);
    const actions = area.querySelector('.labActions');
    favourite = document.createElement('button');
    favourite.type = 'button';
    actions.querySelector('#labAll').before(favourite);
    previewBox.append(actions);
    previewBox.querySelector('.sb-stage-kicker4235').hidden = true;
    previewBox.querySelector('[data-sb-name]').setAttribute('aria-live', 'polite');
  } else grid.before(previewBox);

  const beforeWrap = previewBox.querySelector('.sb-stage-before4235');
  const beforeThumb = previewBox.querySelector('[data-sb-before]');
  const afterThumb = previewBox.querySelector('[data-sb-after]');
  const afterLbl = previewBox.querySelector('[data-sb-after-lbl]');
  const codeEl = previewBox.querySelector('[data-sb-code]');
  const catEl = previewBox.querySelector('[data-sb-cat]');
  const nameEl = previewBox.querySelector('[data-sb-name]');
  const noteEl = previewBox.querySelector('[data-sb-note]');
  const cmpChk = previewBox.querySelector('[data-sb-compare]');
  const stageInspectBtn = previewBox.querySelector('[data-sb-inspect-stage]');

  let activeRec = records.find((r) => r.isCurrent) || null;
  let selectedRec = null;
  const renderLiveStage = (rec) => {
    const shown = rec || activeRec;
    if (cmpChk.checked && !beforeThumb.dataset.rendered) {
      beforeThumb.innerHTML = labPreview({ ...sticker });
      beforeThumb.dataset.rendered = '1';
    }
    beforeWrap.hidden = !cmpChk.checked;
    if (shown) {
      afterThumb.innerHTML = borders && !rec ? labPreview({ ...sticker }) : shown.renderCharacter();
      afterLbl.textContent = rec
        ? rec.catCode + ' · ' + pickEnJa('Preview', 'プレビュー')
        : shown.catCode + ' · ' + pickEnJa('Current', '現在');
      codeEl.textContent = shown.catCode;
      catEl.textContent = sbLoc4235(shown.category);
      nameEl.textContent = shown.primaryName + (shown.secondaryName && shown.secondaryName !== shown.primaryName ? ' · ' + shown.secondaryName : '');
      noteEl.textContent = borders
        ? pickEnJa('Apply sets a band border. Linked corners match; individual overrides stay.', '帯枠と同じ柄の四隅を適用します。')
        : shown.note;
      stageInspectBtn.disabled = false;
    } else {
      nameEl.textContent = bookTitle;
      noteEl.textContent = '';
      afterThumb.innerHTML = labPreview({ ...sticker });
      afterLbl.textContent = pickEnJa('Current', '現在');
      codeEl.textContent = '—';
      catEl.textContent = bookTitle;
      stageInspectBtn.disabled = true;
    }
  };
  cmpChk.onchange = () => renderLiveStage(selectedRec);

  // 2. Category, Favourites & Recent Filter Strip (Takeo Mihonchō index tabs)
  const filterStrip = document.createElement('div');
  filterStrip.className = 'sample-book-filters4235';
  filterStrip.setAttribute('role', 'toolbar');
  filterStrip.setAttribute('aria-label', pickEnJa('Sample book filters', '素材見本帳フィルター'));

  let searchInput, countOut;
  if (!borders) {
    searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.id = bookKind === 'foil' ? 'foilSearchInput4235' : 'patternSearchInput4235';
    searchInput.placeholder = bookKind === 'foil'
      ? pickEnJa('Search foils','箔を検索')
      : pickEnJa('Search patterns or code (e.g. P-07, Seigaiha)…', '模様名・番号で検索 (例: P-07, 青海波)…');
    searchInput.setAttribute('aria-label', searchInput.placeholder);
    countOut = document.createElement('output');
    countOut.className = 'sb-count4235';
    countOut.setAttribute('aria-live', 'polite');
    tools.prepend(searchInput, countOut);
  }

  const catKeys =
    bookKind === 'foil'
      ? ['all', 'favs', 'prism', 'metallic', 'sparkle', 'specialty']
      : bookKind === 'pattern'
        ? ['all', 'favs', 'recent', 'effect', 'wagara', 'monster']
        : [];

  let activeCat = 'all';
  const pillMap = new Map();
  for (const ck of catKeys) {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'sb-cat-pill4235';
    pill.dataset.sbCat = ck;
    pill.textContent = sbLoc4235(ck);
    pill.setAttribute('aria-pressed', String(ck === 'all'));
    pill.onclick = () => {
      activeCat = ck;
      for (const [k, b] of pillMap.entries()) b.setAttribute('aria-pressed', String(k === ck));
      applyFilter();
    };
    pillMap.set(ck, pill);
    filterStrip.append(pill);
  }
  if (!borders) previewBox.after(filterStrip);

  // 3. Lazy SVG preview renderer (renders only visible cards in small batches)
  const tileEls = [];
  const renderCardPreview = (rec, tile) => {
    if (tile.dataset.sbRendered === '1') return;
    tile.dataset.sbRendered = '1';
    const thumb = tile.querySelector('.labThumb');
    if (!thumb) return;
    if (bookKind === 'foil') {
      thumb.innerHTML = rec.renderSpecimen();
    } else if (bookKind === 'pattern') {
      thumb.innerHTML = rec.renderSpecimen();
    } else {
      thumb.innerHTML = rec.renderCharacter();
    }
  };

  let observer = null;
  if (!borders && typeof IntersectionObserver === 'function') {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const tile = entry.target;
          const idx = Number(tile.dataset.sbIdx);
          const rec = records[idx];
          if (rec) renderCardPreview(rec, tile);
          observer.unobserve(tile);
        }
      },
      { root: area, rootMargin: '160px 0px', threshold: 0.01 }
    );
  }

  const refreshFavStars = () => {
    const favs = typeof getPresetFavs73 === 'function' ? getPresetFavs73(browserKey) : new Set();
    if (favourite) {
      const shown = selectedRec || activeRec;
      favourite.disabled = !shown;
      const on = !!shown && favs.has(shown.key);
      favourite.setAttribute('aria-pressed', String(on));
      favourite.textContent = (on ? '★ ' : '☆ ') + pickEnJa('Favourite', 'お気に入り');
    }
    records.forEach((rec, i) => {
      const tile = tileEls[i];
      if (!tile) return;
      const on = favs.has(rec.key);
      const star = tile.querySelector('[data-sb-fav4235]');
      if (star) {
        star.textContent = on ? '★' : '☆';
        star.setAttribute('aria-pressed', String(on));
        star.classList.toggle('is-fav', on);
      }
      tile.classList.toggle('starred', on);
    });
  };

  const toggleStar = (rec) => {
    if (!rec) return;
    togglePresetFav73(browserKey, rec.key);
    refreshFavStars();
    if (!borders) applyFilter();
  };
  if (favourite) favourite.onclick = () => toggleStar(selectedRec || activeRec);

  const selectRecord = (rec) => {
    selectedRec = rec;
    grid.querySelector('.selected')?.classList.remove('selected');
    grid.querySelectorAll('article > button[aria-pressed="true"]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    const tile = tileEls[rec.index];
    if (tile) {
      renderCardPreview(rec, tile);
      tile.classList.add('selected');
      tile.querySelector('button')?.setAttribute('aria-pressed', 'true');
    }
    renderLiveStage(rec);
    if (borders) refreshFavStars();
    if (typeof onSelectRecord === 'function') onSelectRecord(rec);
  };

  const openInspectorFor = (rec, triggerEl) => {
    const visibleRecords = records.filter((_, i) => tileEls[i] && !tileEls[i].hidden);
    const list = visibleRecords.length ? visibleRecords : records;
    const startIdx = Math.max(0, list.indexOf(rec));
    openMaterialSpecimenInspector4235({
      records: list,
      startIndex: startIdx,
      activeSticker: sticker,
      bookTitle,
      browserKey,
      triggerEl,
      onSelect: (chosen) => selectRecord(chosen),
      onApply: (chosen) => {
        if (typeof recordPresetRecent73 === 'function') recordPresetRecent73(browserKey, chosen.key);
        if (typeof onApplyRecord === 'function') onApplyRecord(chosen, false);
      },
      onFavChange: () => {
        refreshFavStars();
        applyFilter();
      },
    });
  };

  stageInspectBtn.onclick = () => {
    const rec = selectedRec || activeRec || records[0];
    if (rec) openInspectorFor(rec, stageInspectBtn);
  };

  // Build specimen cards (strictly 1 <button> per <article> + non-button accessible overlays)
  const initialFavs = typeof getPresetFavs73 === 'function' ? getPresetFavs73(browserKey) : new Set();
  records.forEach((rec, i) => {
    const tile = document.createElement('article');
    tile.className = 'specimen-card4235' + (rec.isCurrent ? ' is-current-plate4235' : '');
    tile.dataset.sbIdx = String(i);
    tile.dataset.sbKey = rec.key;
    tile.dataset.sbCode = rec.catCode;
    tile.dataset.sbCat = rec.category;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', 'false');

    const headMeta = document.createElement('span');
    headMeta.className = 'sb-card-meta4235';
    headMeta.innerHTML =
      '<span class="sb-card-code4235">' + escXml(rec.catCode) + '</span>' +
      '<span class="sb-card-cat4235">' + escXml(sbLoc4235(rec.category)) + '</span>' +
      (rec.isCurrent ? '<span class="sb-card-active4235">' + escXml(pickEnJa('Active', '使用中')) + '</span>' : '');

    const thumb = document.createElement('span');
    thumb.className = 'labThumb sb-specimen-thumb4235';

    if (borders) {
      if (records[i - 1]?.category !== rec.category) {
        const heading = document.createElement('h3');
        heading.textContent = sbLoc4235(rec.category);
        grid.append(heading);
      }
      btn.append(renderPatternQuickStrip(rec.key));
      btn.tabIndex = i === (activeRec?.index ?? 0) ? 0 : -1;
      btn.onfocus = () => {
        const previous = grid.querySelector('button[tabindex="0"]');
        if (previous) previous.tabIndex = -1;
        btn.tabIndex = 0;
      };
      if (rec.isCurrent) {
        btn.setAttribute('aria-current', 'true');
        btn.append(headMeta.querySelector('.sb-card-active4235'));
      }
    } else btn.append(headMeta, thumb);

    if (rec.secondaryName && rec.secondaryName !== rec.primaryName && bookKind !== 'border') {
      const sub = document.createElement('span');
      sub.className = 'sb-card-sub4235';
      sub.textContent = rec.secondaryName;
      btn.append(sub);
    }

    // Keep item.name as the final text element in <article> (preserves patterns.py contract)
    const lbl = document.createElement('span');
    lbl.className = 'sb-card-title4235';
    lbl.textContent = rec.displayName;
    btn.append(lbl);

    btn.onclick = () => selectRecord(rec);
    btn.ondblclick = () => openInspectorFor(rec, btn);

    if (borders) tile.append(btn);
    else {
      // Non-button accessible overlay controls (keeps `.labGrid article button` strictly 1:1)
      const favCtrl = document.createElement('span');
      favCtrl.setAttribute('role', 'button');
      favCtrl.tabIndex = 0;
      favCtrl.className = 'sb-card-fav4235' + (initialFavs.has(rec.key) ? ' is-fav' : '');
      favCtrl.dataset.sbFav4235 = rec.key;
      favCtrl.textContent = initialFavs.has(rec.key) ? '★' : '☆';
      favCtrl.setAttribute('aria-pressed', String(initialFavs.has(rec.key)));
      favCtrl.setAttribute('aria-label', pickEnJa('Toggle favourite: ', 'お気に入り切替: ') + rec.primaryName);
      favCtrl.title = pickEnJa('Favourite (F)', 'お気に入り (F)');
      const doFav = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleStar(rec);
      };
      favCtrl.onclick = doFav;
      favCtrl.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') doFav(e);
      };

      const inspCtrl = document.createElement('span');
      inspCtrl.setAttribute('role', 'button');
      inspCtrl.tabIndex = 0;
      inspCtrl.className = 'sb-card-inspect4235';
      inspCtrl.dataset.sbInspect4235 = rec.key;
      inspCtrl.textContent = '⤢';
      inspCtrl.setAttribute('aria-label', pickEnJa('Inspect specimen: ', '見本を拡大表示: ') + rec.primaryName);
      inspCtrl.title = pickEnJa('Inspect 4× (I)', '拡大見本 (I)');
      const doInsp = (e) => {
        e.preventDefault();
        e.stopPropagation();
        openInspectorFor(rec, btn);
      };
      inspCtrl.onclick = doInsp;
      inspCtrl.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') doInsp(e);
      };

      tile.append(btn, favCtrl, inspCtrl);
    }
    grid.append(tile);
    tileEls.push(tile);

    // Render first 12 immediately; defer the rest via IntersectionObserver
    if (borders) return;
    if (i < 12 || !observer) {
      renderCardPreview(rec, tile);
    } else {
      observer.observe(tile);
    }
  });

  // 4. Unified search + category + favourites + recent filtering
  const norm = (str) =>
    String(str || '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

  const applyFilter = () => {
    if (borders) return;
    const q = norm(searchInput ? searchInput.value : '');
    const favs = typeof getPresetFavs73 === 'function' ? getPresetFavs73(browserKey) : new Set();
    const recents = typeof getPresetRecents73 === 'function' ? new Set(getPresetRecents73(browserKey)) : new Set();
    let visibleCount = 0;
    records.forEach((rec, i) => {
      const tile = tileEls[i];
      if (!tile) return;
      const textOk =
        !q ||
        (/^\d+$/.test(q) ? +(rec.catCode.replace(/^\D+/, '')) === +q : rec.searchBlob.includes(q));
      let catOk = true;
      if (activeCat === 'favs') catOk = favs.has(rec.key);
      else if (activeCat === 'recent') catOk = recents.has(rec.key);
      else if (activeCat !== 'all') catOk = rec.category === activeCat;
      const show = textOk && catOk;
      tile.hidden = !show;
      if (show) {
        visibleCount++;
        if (visibleCount <= 12) renderCardPreview(rec, tile);
      }
    });
    const favPill = pillMap.get('favs');
    if (favPill) favPill.hidden = !favs.size && activeCat !== 'favs';
    if (countOut) {
      countOut.hidden = visibleCount === records.length;
      countOut.textContent = visibleCount
        ? visibleCount + ' / ' + records.length
        : pickEnJa('No matching specimens', '該当する見本がありません');
    }
    if (sheetBtn) sheetBtn.disabled = !visibleCount;
    if (selectedRec && tileEls[selectedRec.index]?.hidden) {
      selectedRec = null;
      grid.querySelector('.selected')?.classList.remove('selected');
      renderLiveStage(null);
      if (typeof onResetSelection === 'function') onResetSelection();
    }
  };

  if (searchInput) searchInput.oninput = applyFilter;
  // 5. Full keyboard navigation across visible specimen cards (Arrow keys, Home, End, F, I)
  grid.addEventListener('keydown', (e) => {
    const btn = e.target.closest('article > button');
    if (!btn) return;
    const visBtns = tileEls
      .filter((t) => !t.hidden)
      .map((t) => t.querySelector('button'))
      .filter(Boolean);
    const cur = visBtns.indexOf(btn);
    if (cur === -1) return;

    if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      toggleStar(records[Number(btn.parentElement.dataset.sbIdx)]);
      return;
    }
    if (e.key === 'i' || e.key === 'I') {
      e.preventDefault();
      const rec = records[Number(btn.parentElement.dataset.sbIdx)];
      if (rec) openInspectorFor(rec, btn);
      return;
    }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    let cols = 1;
    if (visBtns.length > 1) {
      const top0 = visBtns[0].getBoundingClientRect().top;
      cols = Math.max(1, visBtns.filter((b) => Math.abs(b.getBoundingClientRect().top - top0) < 6).length);
    }
    let next = cur;
    if (e.key === 'ArrowRight') next = Math.min(visBtns.length - 1, cur + 1);
    else if (e.key === 'ArrowLeft') next = Math.max(0, cur - 1);
    else if (e.key === 'ArrowDown') next = Math.min(visBtns.length - 1, cur + cols);
    else if (e.key === 'ArrowUp') next = Math.max(0, cur - cols);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = visBtns.length - 1;
    const targetBtn = visBtns[next];
    if (targetBtn) {
      targetBtn.focus();
      targetBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  });

  renderLiveStage(null);
  refreshFavStars();
  applyFilter();

  return {
    records,
    reset() {
      selectedRec = null;
      grid.querySelector('.selected')?.classList.remove('selected');
      grid.querySelectorAll('article > button[aria-pressed="true"]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      renderLiveStage(null);
      refreshFavStars();
    },
    destroy() {
      if (observer) observer.disconnect();
    },
  };
}
