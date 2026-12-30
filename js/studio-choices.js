'use strict';

// Selects remain the binding points for saved projects, Quick Edit and undo.
const studioSamples = new Map();
const letteringTargets = {
  sTitleFont: ['Main title', () => labEl('sTitleText').value || 'HAKU'],
  sKanjiFont: ['Japanese seal', () => labEl('sKanjiText').value || '鬼'],
  sBadgeFont: ['Number badge', () => labEl('sBadgePrefix').value + labEl('sBadgeNum').value || '01']
};

function setStudioChoice(source, value) {
  source.value = value;
  source.dispatchEvent(new Event('change', {bubbles:true}));
  syncStudioChoices();
}

function installLetteringBrowser() {
  const dialog = document.createElement('dialog');
  dialog.id = 'letteringBrowser';
  dialog.setAttribute('aria-labelledby','typeTarget');
  dialog.innerHTML = '<header><h2 id="typeTarget"></h2><button type="button">Close</button></header>' +
    '<div class="fontActions"><label><input type="checkbox" checked> Compatible fonts</label>' +
    '<button type="button">Import font…</button></div><p>TTF, OTF, WOFF or WOFF2. Imported fonts are embedded in the project.</p>' +
    '<div class="choiceGrid"></div>';
  document.body.append(dialog);
  const grid = dialog.lastElementChild;
  const compatible = dialog.querySelector('input');
  const upload = labEl('inpLocalFont');
  const sizes = document.createElement('summary');
  window._attachGallerySizePills(sizes);
  dialog.querySelector('.fontActions').append(...sizes.childNodes);
  let source, observer;
  function paint() {
    observer?.disconnect();
    const sample = letteringTargets[source.id][1]();
    const catalogue = getAllLetteringFonts38();
    grid.replaceChildren();
    const load = node => {
      const font = findFont(node.dataset.family, [...LOCAL_FONTS,...TITLE_FONTS,...KANJI_FONTS,...BADGE_FONTS]);
      if (font) ensureFontLoaded(font,sample).catch(() => { node.title = 'Font unavailable. Showing a fallback.'; });
    };
    if ('IntersectionObserver' in window) observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        load(entry.target);
      }
    }, {root:dialog});
    for (const opt of source.options) {
      const entry = catalogue.find(f => f.family === opt.value);
      const coverage = checkFontGlyphCoverage38(entry, sample);
      if (!coverage.ok && compatible.checked && opt.value !== source.value) continue;
      const btn = makeLabButton(opt.text, () => {
        dialog.close();
        setStudioChoice(source,opt.value);
        recordRecentFont38(opt.value);
      });
      btn.dataset.family = opt.value;
      btn.setAttribute('aria-pressed',String(opt.selected));
      const line = document.createElement('span');
      line.style.fontFamily = JSON.stringify(opt.value);
      line.style.fontWeight = entry?.weight || 400;
      line.textContent = sample;
      btn.prepend(line);
      if (!coverage.ok || !entry || entry.isCustom) {
        const note = document.createElement('small');
        note.textContent = coverage.reason || 'Glyph coverage unknown. Fallback possible.';
        btn.append(note);
      }
      grid.append(btn);
      if (observer) observer.observe(btn);
      else load(btn);
    }
  }
  compatible.onchange = paint;
  dialog.onclose = () => observer?.disconnect();
  dialog.querySelector('header button').onclick = () => dialog.close();
  dialog.querySelector('.fontActions button').onclick = () => {
    upload.dataset.fontTarget = source.id;
    upload.value = '';
    upload.click();
  };
  upload.addEventListener('change', () => { if (upload.files.length) dialog.close(); });
  for (const [id,[name,sample]] of Object.entries(letteringTargets)) {
    const field = labEl(id);
    field.hidden = true;
    const trigger = makeLabButton('', () => {
      source = field;
      labEl('typeTarget').textContent = name+' · Choose font';
      dialog.showModal();
      paint();
      grid.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
    });
    trigger.className = 'typeChoice';
    trigger.dataset.choiceFor = id;
    field.after(trigger);
    studioSamples.set(id, () => {
      const line = document.createElement('span');
      line.textContent = sample();
      line.style.fontFamily = JSON.stringify(field.value);
      line.style.fontWeight = findFont(field.value,[...LOCAL_FONTS,...TITLE_FONTS,...KANJI_FONTS,...BADGE_FONTS])?.weight || 400;
      trigger.replaceChildren(line,field.value+' · Browse');
    });
  }
}

function studioGalleryLabel(id, panel, label) {
  const source = labEl(id);
  if (id !== 'sBorderStyle') source.hidden = true;
  const summary = panel.querySelector('summary');
  summary.dataset.choiceFor = id;
  studioSamples.set(id, () => {
    const option = source.selectedOptions[0];
    const value = option?.value || '';
    const key = value === 'match' ? labEl('sBorderStyle').value : value;
    const text = label+' · '+(option?.text || 'Choose')+' · Browse';
    if (summary.dataset.renderKey === key+text && summary.textContent === text) return;
    summary.dataset.renderKey = key+text;
    summary.replaceChildren(text);
    if (key && PATTERN_CATALOG_MAP.has(key) && ['sBorderStyle','sCornerStyle'].includes(id)) {
      summary.prepend(renderPatternQuickStrip(key));
    }
  });
}

function installStudioStudies(sourceId, name, options) {
  const source = labEl(sourceId);
  const host = options.anchor || source;
  const gallery = document.createElement('details');
  gallery.className = 'pressFine';
  gallery.innerHTML = '<summary></summary><div class="choiceGrid"></div>';
  host.after(gallery);
  const grid = gallery.lastElementChild;
  if (!options.effects) studioGalleryLabel(sourceId,gallery,name);
  else gallery.firstElementChild.textContent = name;
  let generation = 0;
  gallery.ontoggle = async () => {
    const seq = ++generation;
    grid.replaceChildren();
    if (!gallery.open) return;
    const base = {...stickers[ui.activeIdx]};
    const list = options.effects || Array.from(source.options, opt => [opt.text,opt.value]);
    for (const [label,value] of list) {
      if (seq !== generation || !gallery.open) return;
      const patch = options.patch(value);
      if (!patch) continue;
      const draft = {...base,...patch};
      const button = makeLabButton(label, () => {
        if (options.effects) {
          Object.assign(stickers[ui.activeIdx],patch);
          commitHistoryNow();
          syncAllControls();
          renderStage();
        } else setStudioChoice(source,value);
        gallery.open = false;
        gallery.firstElementChild.focus();
      });
      button.setAttribute('aria-pressed', String(options.effects
        ? Object.keys(patch).every(k => patch[k] === base[k]) : source.value === value));
      if (options.vinyl) {
        const img = document.createElement('img');
        img.alt = '';
        const url = await processHeadArt(draft,true);
        if (seq !== generation || !gallery.open) return;
        if (url) { img.src = url; button.prepend(img); }
      } else {
        const art = createSvgNode(labPreview(draft));
        art.setAttribute('aria-hidden','true');
        button.prepend(art);
      }
      if (options.swatches) button.append(inkStudyStrip(draft));
      grid.append(button);
      if (grid.childElementCount % 4 === 0) await new Promise(requestAnimationFrame);
    }
  };
}

function syncStudioChoices() {
  if (!studioSamples.size) return;
  const current = stickers[ui.activeIdx];
  const pane = labEl('stickerPanes');
  if (pane.samplePlate !== current) {
    pane.samplePlate = current;
    for (const detail of pane.querySelectorAll('details[open]:has(.choiceGrid),details.visual-gallery[open]')) detail.open = false;
  }
  for (const paint of studioSamples.values()) paint();
  const saved = labEl('sStylePresetSelect').value !== '';
  for (const id of ['btnDelStylePreset','btnApplyStylePreset','btnApplyStylePresetAll']) labEl(id).disabled = !saved;
  const vertical = labEl('sTategakiSide').value;
  labEl('sTategakiText').hidden = vertical === 'none';
  labEl('sPlateText').hidden = !labEl('sShowPlate').checked;
  for (const [id,value] of [
    ['sTitleText',labEl('sTitleText').value],
    ['sCrestMode',labEl('sCrestMode').value === 'kanji' ? labEl('sKanjiText').value : labEl('sCrestMode').selectedOptions[0]?.text],
    ['sBadgeNum',letteringTargets.sBadgeFont[1]()],
    ['sShowPlate',labEl('sShowPlate').checked ? labEl('sPlateText').value : 'Off'],
    ['sTategakiSide',vertical === 'none' ? 'Off' : labEl('sTategakiText').value]
  ]) {
    const head = labEl(id).closest('.folio-card')?.querySelector('.folio-collapse-btn');
    if (head) head.dataset.current = value || '';
  }
}

function installStudioChoices() {
  installLetteringBrowser();
  const picker = labEl('studioBorderPicker');
  const refreshBorder = mountBorderSamples(labEl('studioBorderSamples'), labEl('sBorderStyle'));
  const updateBorder = () => {
    if (picker.open) refreshBorder(stickers[ui.activeIdx]);
  };
  picker.addEventListener('toggle', updateBorder);
  studioSamples.set('studioBorderSamples', updateBorder);
  const foil = labEl('sHoloStyle');
  const foilPanel = labEl('foilVisualGallery');
  const stock = labEl('studioFoilStock');
  const refreshFoil = mountFoilSamples(labEl('studioFoilSamples'), stock);
  function updateFoil() {
    const s = stickers[ui.activeIdx];
    foilPanel.querySelector('summary').textContent = s.backdrop === 'holo'
      ? pickEnJa('Foil', '箔') + ' · ' + (foil.selectedOptions[0]?.text || s.holoStyle)
      : pickEnJa('Choose foil', '箔を選択');
    if (!foilPanel.open) return;
    const options = Array.from(foil.options).filter(o => o.value && !o.disabled);
    const key = JSON.stringify(options.map(o => [o.value, o.text]));
    if (stock.dataset.key !== key) {
      stock.replaceChildren(...options.map(o => new Option(o.text, o.value)));
      stock.dataset.key = key;
    }
    stock.value = foil.value;
    refreshFoil(s);
  }
  foilPanel.addEventListener('toggle', updateFoil);
  stock.onchange = () => {
    window._restoreLiveHoverPreview41?.();
    stickers[ui.activeIdx].backdrop = 'holo';
    foil.value = stock.value;
    foil.dispatchEvent(new Event('change', {bubbles:true}));
    syncAllControls();
  };
  const browse = makeLabButton('Browse foil', () => {
    jumpToSidebarControl('sticker','background','foilVisualGallery');
    labEl('foilVisualGallery').open = true;
    requestAnimationFrame(() => labEl('foilVisualGallery').querySelector('summary').focus());
  });
  browse.id = 'browseStudioFoil';
  foil.after(browse);
  studioSamples.set('sHoloStyle', () => {
    updateFoil();
    browse.hidden = stickers[ui.activeIdx].backdrop !== 'holo';
    browse.textContent = foil.selectedOptions[0]?.text || 'Browse foil';
    browse.title = 'Browse foil finishes';
  });
  labEl('sDieCutShape').hidden = true;
  labEl('sCenterFillPattern').hidden = true;
  for (const [id,selector] of [['sDieCutShape','#shapeVisualTiles, #shapeVisualTiles + details'],['sCenterFillPattern','#knockoutVisualTiles']]) {
    studioSamples.set(id, () => {
      for (const root of document.querySelectorAll(selector)) {
        for (const b of root.querySelectorAll('button[data-value]'))
          b.setAttribute('aria-pressed',String(b.dataset.value === labEl(id).value));
      }
    });
  }
  for (const [id,panel,name] of [
    ['sBorderStyle',labEl('sumBorderGallery').parentElement,'Border'],
    ['sCornerStyle',document.querySelector('.corner-gallery'),'Corners'],
    ['sCrestShape',labEl('hankoVisualBrowser73'),'Frame'],
    ['sKamonType',labEl('crestVisualBrowser73'),'Crest'],
  ]) studioGalleryLabel(id,panel,name);
  for (const [id,name,key] of [
    ['sBorderFill','Fill','borderFill'],['sTitleFill','Title fill','titleFill'],
    ['sCenterFillMode','Centre fill','centerFillMode'],
    ['sStarburstMode','Rays','starburstMode'],['sArtVinylFilter','Finish','artVinylFilter']
  ]) installStudioStudies(id,name,{patch:value => ({[key]:value}),vinyl:key === 'artVinylFilter',swatches:key === 'titleFill'});
  installStudioStudies('sStylePresetSelect','Saved style',{
    anchor:labEl('sStylePresetSelect').parentElement, patch:key => stylePresets[key]?.data
  });
  installStudioStudies('sKasaneSelect','Series inks',{
    anchor:labEl('sKasaneSelect').parentElement, swatches:true,
    patch:key => {
      const plates = KASANE_SETS.find(item => item.id === key)?.plates;
      return plates?.[ui.activeIdx % plates.length];
    }
  });
  installStudioStudies('letteringStudies','Lettering effects',{
    effects:[['Gold relief',{titleFill:'gold',extrude:20,outline:12}],
      ['Manga dots',{titleFill:'gradient',titleHalftone:true,extrude:8}],
      ['Vintage print',{plateShift:4,titleJitter:true,inkBleed:true}]],
    patch:effect => effect
  });
  labEl('letteringStudies').remove();
  for (const id of ['sStylePresetSelect','sKasaneSelect']) {
    const row = labEl(id).parentElement;
    row.before(row.nextElementSibling);
  }
  const pane = labEl('stickerPanes');
  pane.addEventListener('change',syncStudioChoices);
  pane.addEventListener('input',e => {
    if (e.target.type === 'text') syncStudioChoices();
  });
  pane.addEventListener('click', e => {
    if (e.target.closest('[data-kchip]')) syncStudioChoices();
  });
  document.querySelectorAll('.stab-btn').forEach(btn => btn.setAttribute('aria-pressed',String(btn.dataset.stab === 'border')));
}
