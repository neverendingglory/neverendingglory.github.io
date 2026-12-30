'use strict';

function syncOutputLabels() {
  const png = labEl('btnExpStickerPng');
  if (!png || png.disabled) return;
  const name = ui.exportTransparent
    ? pickEnJa('Transparent seal PNG', '透過シール PNG')
    : pickEnJa('Seal PNG with background', '背景付きシール PNG');
  png.textContent = name;
  labEl('btnQuickStickerPng').textContent = name;
}

function showPromoFormats() {
  const host = labEl('promoFormats');
  const wide = labEl('selLineupAspect').value === '16:9';
  const view = Number(labEl('selPromoView').value);
  const active = stickers[ui.activeIdx];
  host.replaceChildren();
  for (const [label,w,h,plates] of [
    ['Mockup',1200,1200,[active]],
    ['Motion',400,400,[active]],
    ['Lineup',wide ? 1920 : 1080,wide ? 1080 : 1350,stickers.slice(0,6)]
  ]) {
    const fig = document.createElement('figure');
    const frame = document.createElement('div');
    frame.style.aspectRatio = w + '/' + h;
    frame.style.gridTemplateColumns = 'repeat(' + Math.min(3,plates.length) + ',1fr)';
    if (w === 400 && view) {
      frame.innerHTML = renderCardFrontSVG('motion'+ ++pressSequence+'-', {plate26:active});
      if (view === 2 || view === 3) {
        frame.style.gridTemplateColumns = '1fr 1fr';
        frame.insertAdjacentHTML('beforeend',renderCardBackSVG('motion'+ ++pressSequence+'-', {plate26:active}));
      }
    } else frame.innerHTML = plates.map(st => labPreview({...st})).join('');
    frame.setAttribute('aria-hidden','true');
    const caption = document.createElement('figcaption');
    caption.textContent = w === 400 ? 'WebM 720 × 720 · GIF 400 × 400' : label+' · '+w+' × '+h;
    fig.append(frame,caption);
    host.append(fig);
  }
}

function describePrintProfile() {
  const p = PRINT_SHOP_PRESETS[labEl('selPrintShopPreset1').value];
  if (!p) return;
  const flag = on => on ? 'on' : 'off';
  labEl('profileChanges').textContent = [
    p.name+' preset', p.stickerRes+' px seal', p.cardDpi+' dpi card',
    'seal bleed '+(p.stickerBleed ? '2 mm' : 'off'),
    'card and packaging bleed '+(p.cardBleed ? '3 mm' : 'off'),
    'CutContour '+flag(p.cutContour), 'SVG outlines '+flag(p.outlineText),
    'crop marks '+flag(p.cropMarks), 'transparency '+flag(p.transparent)
  ].join(' · ')+'. Confirm the current job specifications with your printer.';
}

function openPressOutput(group) {
  const dialog = labEl('pressOutput');
  const titles = {art:'Artwork files', ready:'Print-ready files', promo:'Social and promotional',
    kit:'Complete release kit', print:'Print settings', white:'White ink and registration',
    proof:'1:1 proof sheets', sheets:'Gang-run sheets'};
  for (const section of dialog.querySelectorAll('[data-output-group]')) {
    section.hidden = section.dataset.outputGroup !== group;
    section.querySelector('h3').hidden = true;
  }
  labEl('outputTitle').textContent = titles[group];
  const series = stickers.length+' seal'+(stickers.length === 1 ? '' : 's');
  labEl('outputScope').textContent = group === 'kit' ? 'Entire series · '+series :
    group === 'white' ? 'The magenta overlay is preview only. Layer coverage and choke affect exported white masks.' :
    group === 'proof' ? 'Print at actual size. Disable printer scaling.' :
    group === 'sheets' ? 'Series · '+series+' · use Quantities to set the print run.' :
    group === 'print' ? 'Project-wide settings · '+series+' · bleed is set separately for each product. CutContour and crop marks affect supported exports.' :
    group === 'promo' ? 'Active design for mockup and loops. Lineup includes the series. Layout previews are approximate.' :
    'Active design · '+getStickerMm()+' mm seal · 63 × 88 mm card. ZIP files cover the series or artwork library.';
  if (group === 'promo') showPromoFormats();
  if (group === 'print') describePrintProfile();
  syncOutputLabels();
  dialog.showModal();
  dialog.scrollTop = 0;
}

function installPressOutput() {
  const dialog = labEl('pressOutput');
  labEl('menuFilesPopover').prepend(labEl('btnDownloadSelfContainedHtml'));
  dialog.querySelector('[data-output-group="promo"]').append(labEl('btnExportSocialKit'));
  labEl('btnQuickReleaseZip').title = 'Review release contents and card pairing';
  labEl('stageBenchGroup').append(labEl('sGuides').closest('label'));
  for (const entry of document.querySelectorAll('#menuExportPopover [data-files]')) {
    entry.addEventListener('click', () => openPressOutput(entry.dataset.files));
  }
  labEl('closeOutput').onclick = () => dialog.close();
  dialog.onclose = () => labEl('promoFormats').replaceChildren();
  labEl('openProductionSettings').onclick = () => {
    dialog.close();
    labEl('selWorkspace').value = 'Production';
    labEl('selWorkspace').dispatchEvent(new Event('change',{bubbles:true}));
    openPressOutput('print');
  };
  const format = labEl('outputFormat');
  format.onchange = () => {
    for (const row of dialog.querySelectorAll('[data-formats]'))
      row.hidden = !row.dataset.formats.split(' ').includes(format.value);
  };
  format.onchange();
  labEl('selPrintShopPreset1').addEventListener('change',describePrintProfile);
  for (const id of ['selLineupAspect','selPromoView']) labEl(id).addEventListener('change',showPromoFormats);
  labEl('chkExportTransparent').addEventListener('change',() => queueMicrotask(syncOutputLabels));
  dialog.addEventListener('click',e => {
    if (e.target.closest('#runSetup, #btnPrintProofSheetCard, #btnPrintProofSheetSticker')) dialog.close();
  },true);
}
