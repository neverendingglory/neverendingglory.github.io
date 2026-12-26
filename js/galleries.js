'use strict';

// Visual galleries: shapes, animated foils, corners, card frames, palettes, live fonts, recents & hover zoom
let _gallerySeq = 0;

function installVisualGalleries() {
  initGalleryHoverZoom();
  initLiveStageHoverPreview41();
  initGallerySizeControls();

  // Live font previews across all remaining font selectors
  registerFontGallery('sKanjiFont', 'Preview kanji fonts', () => labEl('sKanjiText')?.value || '鬼');
  registerFontGallery('sBadgeFont', 'Preview badge fonts', () => labEl('sBadgeNum')?.value || '01');
  registerFontGallery('cHeadFont', 'Preview header fonts', () => labEl('cBrandLeft')?.value || 'HAKU PRESS');

  // Visual selectors for sticker shapes, corners, knockout effects, animated foils, card frames & card palettes
  initVisualShapeSelector();
  initCornerGallery();
  initKnockoutGallery();
  initAnimatedFoilGallery();
  initCardFrameGallery();
  initCardPaletteGallery();
  initKitThemeBrowser73();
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
    const label = btn.querySelector('.collection-thumb-meta, span:last-child')?.textContent?.trim() || btn.textContent.trim();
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
    const btn = e.target && e.target.closest ? e.target.closest('.visual-gallery button, .visual-gallery-ext button, .collection-thumb-btn, #drawer90 .shelf-row91 > button:first-child') : null;
    if (btn && btn !== activeBtn) showFor(btn);
  }, true);
  document.addEventListener('pointerleave', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('.visual-gallery button, .visual-gallery-ext button, .collection-thumb-btn, #drawer90 .shelf-row91 > button:first-child') : null;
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

  // Inject S/M/L size pills inside every .visual-gallery summary
  document.querySelectorAll('.visual-gallery > summary').forEach((sum) => attachGallerySizePills(sum, applySize));
  window._attachGallerySizePills = (sum) => attachGallerySizePills(sum, applySize);
}

function attachGallerySizePills(summaryEl, applySize) {
  if (!summaryEl || summaryEl.querySelector('.gallery-size-wrap')) return;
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
  summaryEl.append(wrap);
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

function initVisualShapeSelector() {
  const source = labEl('sDieCutShape');
  if (!source || labEl('shapeVisualTiles')) return;
  const wrap = document.createElement('div');
  wrap.id = 'shapeVisualTiles';
  wrap.className = 'visual-strip';
  const shapes = {
    square: '<rect x="8" y="8" width="48" height="48" rx="4"/>',
    circle: '<circle cx="32" cy="32" r="24"/>',
    octagon: '<polygon points="21,8 43,8 56,21 56,43 43,56 21,56 8,43 8,21"/>',
    shield: '<path d="M12,10 H52 V34 C52,46 32,56 32,56 C32,56 12,46 12,34 Z"/>',
    ema: '<polygon points="32,8 56,21 56,54 8,54 8,21"/>',
    scallop: '<path d="M32,7 Q38,11 44,10 Q48,16 53,19 Q53,26 57,32 Q53,38 53,45 Q48,48 44,54 Q38,53 32,57 Q26,53 20,54 Q16,48 11,45 Q11,38 7,32 Q11,26 11,19 Q16,16 20,10 Q26,11 32,7 Z"/>',
    diamond: '<polygon points="32,6 58,32 32,58 6,32"/>',
    stamp: '<rect x="10" y="10" width="44" height="44" stroke-dasharray="5 3"/>',
  };
  function sync() {
    for (const b of wrap.children) {
      b.setAttribute('aria-pressed', String(b.dataset.value === source.value));
    }
  }
  for (const opt of source.options) {
    const val = opt.value;
    if (!shapes[val]) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.value = val;
    btn.title = opt.textContent;
    btn.innerHTML =
      '<svg viewBox="0 0 64 64" fill="rgba(183,155,103,0.18)" stroke="currentColor" stroke-width="3.2" aria-hidden="true">' +
      shapes[val] +
      '</svg><span>' +
      escXml(opt.textContent.replace(/\s*(Seal|Die-Cut|Showa)\s*/g, ' ').trim()) +
      '</span>';
    btn.onclick = () => {
      source.value = val;
      source.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
    };
    wrap.append(btn);
  }
  source.after(wrap);
  source.addEventListener('change', sync);
  sync();
}

function initCornerGallery() {
  const source = labEl('sCornerStyle');
  if (!source || source.dataset.cornerGalleryReady) return;
  source.dataset.cornerGalleryReady = '1';
  const { panel, grid } = createCollapsibleGallery(source, pickEnJa('Browse corner ornaments', '角飾りを一覧表示'), 'corner-gallery');
  const filter = attachGalleryFilter(grid, source, { browserKey: 'sCornerStyle' });
  function sync() {
    for (const b of grid.children) {
      b.setAttribute('aria-pressed', String(b.dataset.value === source.value));
    }
  }
  function paint() {
    if (!panel.open) return;
    grid.replaceChildren();
    const s = stickers[ui.activeIdx];
    for (const opt of source.options) {
      const val = opt.value;
      if (!val || val === 'match') continue;
      const btn = makeLabButton(opt.textContent, () => {
        source.value = val;
        source.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
      });
      btn.type = 'button';
      btn.dataset.value = val;
      const fake = { ...s, cornerStyle: val, borderStyle: val === 'none' ? s.borderStyle : val };
      const cornerMarkup = buildStickerCornerSVG(fake, 24, 150, 74, 6);
      btn.prepend(
        createSvgNode(
          '<svg viewBox="0 0 210 210" aria-hidden="true"><rect width="210" height="210" fill="#faf6ee"/>' +
            cornerMarkup +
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

function initKnockoutGallery() {
  const source = labEl('sCenterFillPattern');
  if (!source || labEl('knockoutVisualTiles')) return;
  const wrap = document.createElement('div');
  wrap.id = 'knockoutVisualTiles';
  wrap.className = 'visual-strip visual-strip-3col';
  const icons = {
    rays: '<polygon points="32,32 0,0 18,0"/><polygon points="32,32 46,0 64,0"/><polygon points="32,32 64,24 64,44"/><polygon points="32,32 46,64 26,64"/><polygon points="32,32 0,44 0,24"/>',
    speedlines: '<polygon points="32,20 8,0 16,0"/><polygon points="38,24 54,0 62,0"/><polygon points="44,32 64,26 64,38"/><polygon points="38,42 60,64 50,64"/><polygon points="24,42 12,64 4,64"/><polygon points="20,32 0,38 0,26"/>',
    halftone: '<circle cx="12" cy="12" r="6"/><circle cx="32" cy="12" r="6"/><circle cx="52" cy="12" r="6"/><circle cx="22" cy="32" r="6"/><circle cx="42" cy="32" r="6"/><circle cx="12" cy="52" r="6"/><circle cx="32" cy="52" r="6"/><circle cx="52" cy="52" r="6"/>',
    rings: '<circle cx="32" cy="32" r="8" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" stroke-width="5"/>',
    stripes: '<path d="M-8,16 L16,-8 M-8,38 L38,-8 M-8,60 L60,-8 M10,64 L64,10 M32,64 L64,32" stroke="currentColor" stroke-width="8"/>',
    seigaiha: '<g fill="none" stroke="currentColor" stroke-width="3"><circle cx="16" cy="32" r="15"/><circle cx="16" cy="32" r="9"/><circle cx="48" cy="32" r="15"/><circle cx="48" cy="32" r="9"/><circle cx="32" cy="56" r="15"/><circle cx="32" cy="56" r="9"/></g>',
  };
  function sync() {
    for (const b of wrap.children) {
      b.setAttribute('aria-pressed', String(b.dataset.value === source.value));
    }
  }
  for (const opt of source.options) {
    const val = opt.value;
    if (!icons[val]) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.value = val;
    btn.title = opt.textContent;
    btn.innerHTML =
      '<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">' +
      icons[val] +
      '</svg><span>' +
      escXml(opt.textContent.split(' ')[0]) +
      '</span>';
    btn.onclick = () => {
      source.value = val;
      source.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
    };
    wrap.append(btn);
  }
  source.parentElement.after(wrap);
  source.addEventListener('change', sync);
  sync();
}

function initAnimatedFoilGallery() {
  const holoSel = labEl('sHoloStyle');
  const anchor = labEl('sCenterFillMode');
  if (!holoSel || !anchor || labEl('foilVisualGallery')) return;
  const { panel, grid } = createCollapsibleGallery(anchor, pickEnJa('Browse foil finishes', '箔仕上げを一覧表示'), 'foil-gallery');
  panel.id = 'foilVisualGallery';
  const filter = attachGalleryFilter(grid, holoSel, { browserKey: 'sHoloStyle' });

  function sync() {
    const s = stickers[ui.activeIdx];
    for (const b of grid.children) {
      b.setAttribute('aria-pressed', String(s.backdrop === 'holo' && b.dataset.value === (s.holoStyle || 'prism')));
    }
  }
  function paint() {
    if (!panel.open) return;
    grid.replaceChildren();
    const s = stickers[ui.activeIdx];
    for (const opt of holoSel.options) {
      const val = opt.value;
      if (!val || val === 'custom21') continue;
      const btn = makeLabButton(opt.textContent, () => {
        stickers[ui.activeIdx].backdrop = 'holo';
        holoSel.value = val;
        holoSel.dispatchEvent(new Event('change', { bubbles: true }));
        recordRecentMaterial('foil', val, opt.textContent);
        sync();
      });
      btn.type = 'button';
      btn.dataset.value = val;
      btn.className = 'foil-swatch-btn';
      const pid = 'foilsample-' + (++_gallerySeq) + '-';
      const bd = buildStickerBackdropSVG(pid, 'holo', s.col1 || '#e01b24', val, { ...s, backdrop: 'holo', holoStyle: val });
      btn.prepend(
        createSvgNode(
          '<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
            bd +
            '</svg>'
        )
      );
      grid.append(btn);
    }
    sync();
    filter();
  }
  panel.ontoggle = paint;
  holoSel.addEventListener('change', sync);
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

function initCardPaletteGallery() {
  const source = labEl('cPalettePreset');
  if (!source || labEl('cardPaletteVisualGrid')) return;
  const wrap = document.createElement('div');
  wrap.id = 'cardPaletteVisualGrid';
  wrap.className = 'palette-visual-grid';
  function sync() {
    for (const b of wrap.children) {
      b.setAttribute('aria-pressed', String(b.dataset.value === source.value));
    }
  }
  for (const [key, pal] of Object.entries(CARD_PALETTES)) {
    const opt = Array.from(source.options).find((o) => o.value === key);
    if (!opt) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.value = key;
    btn.className = 'palette-visual-card';
    btn.title = opt.textContent;
    btn.innerHTML =
      '<span class="palette-visual-dots" aria-hidden="true">' +
      [pal.baseBg, pal.gold, pal.accent, pal.textCol]
        .map((hex) => '<i style="background:' + hex + '"></i>')
        .join('') +
      '</span><span class="palette-visual-lbl">' +
      escXml(key.replace(/([a-z])(\d)/g, '$1 $2')) +
      '</span>';
    btn.onclick = () => {
      source.value = key;
      source.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
    };
    wrap.append(btn);
  }
  source.after(wrap);
  source.addEventListener('change', sync);
  sync();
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

    if (btn.matches('#foilVisualGallery .foil-swatch-btn[data-value]')) {
      const val = btn.dataset.value;
      if (!val || st.lockStock23) return;
      if (!savedSnap) {
        savedSnap = { idx, stickerPatch: { backdrop: st.backdrop, holoStyle: st.holoStyle }, cardPatch: null };
      }
      st.backdrop = 'holo';
      st.holoStyle = val;
      setPill(pickEnJa(`Previewing foil: ${btn.textContent.trim()}`, `箔プレビュー: ${btn.textContent.trim()}`));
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
    '#featuredLooksGrid button[data-look], #foilVisualGallery .foil-swatch-btn[data-value], .visual-gallery button[data-value]';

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

function initKitThemeBrowser73() {
  const source = labEl('sKitThemeSelect');
  const row = source && source.parentElement;
  if (!source || !row || labEl('kitThemeVisualBrowser73')) return;
  const { panel, grid } = createCollapsibleGallery(
    row,
    pickEnJa('Browse card & kit templates', 'セット・台紙テンプレートを一覧表示'),
    'kit-template-gallery73'
  );
  panel.id = 'kitThemeVisualBrowser73';
  const filter = attachGalleryFilter(grid, source, { browserKey: 'sKitThemeSelect' });

  function sync() {
    for (const b of grid.children) {
      b.setAttribute('aria-pressed', String(b.dataset.value === source.value));
    }
  }

  function paint() {
    if (!panel.open) return;
    grid.replaceChildren();
    const base = stickers[ui.activeIdx] || stickers[0];
    for (const preset of FULL_KIT_PRESETS) {
      const btn = makeLabButton(preset.name, () => {
        source.value = preset.id;
        source.dispatchEvent(new Event('change', { bubbles: true }));
        const applyBtn = labEl('btnApplyKitTheme');
        if (applyBtn) applyBtn.click();
        sync();
      });
      btn.type = 'button';
      btn.dataset.value = preset.id;
      btn.dataset.label = preset.name;
      const draft = { ...base, ...preset.sticker, artRawAssetId: null, artCleanAssetId: null, builder20: null };
      const pid = 'kittpl73-' + (++_gallerySeq) + '-';
      const svg = renderStickerSVG(draft, pid, {
        includeBackdrop: true,
        includeGuides: false,
        includeArt: false,
        widthAttr: 120,
        heightAttr: 120,
      });
      btn.prepend(createSvgNode(svg));
      grid.append(btn);
    }
    sync();
    filter();
  }

  panel.ontoggle = paint;
  source.addEventListener('change', sync);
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
