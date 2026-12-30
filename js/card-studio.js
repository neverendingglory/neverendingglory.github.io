'use strict';

// Borrow the bound inspector instead of copying fields or maintaining a second card.
function openBackingCardStudio(face = 'front') {
  const existing = labEl('backingStudio');
  if (existing?.open) return existing.selectFace(face);
  const t = pickEnJa;
  const dialog = document.createElement('dialog');
  dialog.id = 'backingStudio';
  dialog.setAttribute('aria-labelledby','backingTitle');
  const labels = {
    front:t('Front','表面'), back:t('Back','裏面'), style:t('Both','両面')
  };
  dialog.innerHTML = `
    <header>
      <strong id="backingTitle">${t('Backing Card Studio','台紙工房')}</strong>
      <span>63 × 88 mm</span>
      <button type="button" data-done>${t('Done','完了')}</button>
    </header>
    <div class="backing-layout">
      <section class="backing-desk">
        <div class="backing-views" role="group" aria-label="${t('Card view','台紙の表示')}">
          ${Object.entries(labels).map(([key,label]) =>
            `<button type="button" data-face="${key}">${label}</button>`).join('')}
        </div>
        <div class="backing-proof"></div>
        <div class="backing-history">
          <button type="button" data-undo>${t('Undo','元に戻す')}</button>
          <button type="button" data-redo>${t('Redo','やり直す')}</button>
          <button type="button" data-scope></button>
        </div>
      </section>
      <section class="backing-settings">
        <h2></h2>
        <div class="backing-scroll"></div>
      </section>
    </div>`;
  const q = selector => dialog.querySelector(selector);
  const panes = labEl('cardPanes');
  const marker = document.createComment('Card inspector');
  panes.before(marker);
  const scroll = q('.backing-scroll');
  scroll.append(panes);
  const updateSection = () => {
    const nav = panes.querySelector('#ctab-' + dialog.dataset.face + ' .studio-section-nav');
    nav?.trackSection?.();
  };
  scroll.onscroll = updateSection;
  document.body.append(dialog);
  const positions = {};
  const titles = {front:t('Card front','台紙の表'),back:t('Card back','台紙の裏'),style:t('Design both sides','両面のデザイン')};
  const proof = q('.backing-proof');
  const isShared = () => !isActiveCardIndependent() && stickers.filter(s => !s.cardOverride).length > 1;
  function paint() {
    const side = dialog.dataset.face;
    const options = {includeBleed:false,showSleeve:card.previewSleeve,deskPreview:true};
    for (const frame of proof.children) {
      const front = frame.dataset.side === 'front';
      const render = front ? renderCardFrontSVG : renderCardBackSVG;
      frame.querySelector('.backing-sheet').innerHTML = render(front ? 'bcsf-' : 'bcsb-',options);
    }
    q('[data-scope]').textContent = isShared() ? t('Shared card','共通台紙') : t('This design','このデザイン');
    q('[data-scope]').hidden = stickers.length === 1 || side === 'style';
    q('[data-undo]').disabled = !historyPast.length && historyDebounceTimer === null;
    q('[data-redo]').disabled = !historyFuture.length;
  }
  function selectFace(next) {
    if (!Object.hasOwn(labels,next)) next = 'front';
    if (dialog.dataset.face) positions[dialog.dataset.face] = scroll.scrollTop;
    dialog.dataset.face = next;
    q('h2').textContent = titles[next];
    for (const b of dialog.querySelectorAll('[data-face]'))
      b.setAttribute('aria-pressed', String(b.dataset.face === next));
    const both = next === 'style';
    proof.replaceChildren();
    for (const side of both ? ['front','back'] : [next]) {
      const frame = document.createElement(both ? 'button' : 'div');
      frame.dataset.side = side;
      frame.innerHTML = '<span class="backing-sheet"></span>';
      if (both) {
        frame.type = 'button';
        frame.append(labels[side]);
        frame.onclick = () => {
          selectFace(side);
          q('[data-face="'+side+'"]').focus();
        };
      }
      proof.append(frame);
    }
    scroll.scrollTop = positions[next] || 0;
    paint();
    updateSection();
  }
  dialog.selectFace = selectFace;
  dialog.refreshProof = paint;
  for (const b of dialog.querySelectorAll('[data-face]')) b.onclick = () => selectFace(b.dataset.face);
  q('[data-scope]').onclick = () => {
    selectFace('style');
    scroll.scrollTop = 0;
    const scope = labEl('btnCardScopeShared').closest('.folio-card');
    scope.querySelector('.folio-collapse-btn[aria-expanded=false]')?.click();
    labEl('btnCardScopeShared').focus();
  };
  q('[data-undo]').onclick = () => performUndo();
  q('[data-redo]').onclick = () => performRedo();
  dialog.onkeydown = e => {
    e.stopPropagation();
    if (e.target.matches('input,textarea,select')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) performRedo(); else performUndo();
    }
  };
  // Restore synchronously, including when a control hands off to Design Lab.
  function finish() {
    if (!marker.parentNode) return;
    marker.replaceWith(panes);
    renderStage();
    if (dialog.open) dialog.close();
    dialog.remove();
  }
  dialog.onclose = finish;
  dialog.oncancel = e => { e.preventDefault(); finish(); };
  q('[data-done]').onclick = finish;
  dialog.addEventListener('click',e => {
    if (e.target.closest('#comparePocket24')) finish();
  },true);
  try {
    selectFace(face);
    dialog.showModal();
    q('[data-face][aria-pressed=true]').focus();
    updateSection();
  } catch (error) {
    finish();
    throw error;
  }
}

function openStudioKit() {
  const t = pickEnJa;
  const dlg = document.createElement('dialog');
  dlg.id = 'studioKit';
  dlg.setAttribute('aria-labelledby','kitTitle');
  dlg.innerHTML = `<header><strong id="kitTitle">${t('Full kit','フルキット')}</strong>
    <button type="button" data-done>${t('Done','完了')}</button></header><div class="kit-proofs"></div>`;
  const s = stickers[ui.activeIdx];
  const options = {includeBleed:false};
  for (const [label,svg,edit] of [
    [t('Sticker front','シール表'),renderStickerSVG(s,'kitview-sf-',options),() => labEl('lblStickerModeBtn').click()],
    [t('Sticker back','シール裏'),renderStickerBackSVG(s,'kitview-sb-',{...options,stockKey:ui.stickerBackStock || 'washi',
      showPeelSlit:ui.stickerBackSlit !== false}),() => labEl('btnModeStickerBack').click()],
    [t('Card front','台紙表'),renderCardFrontSVG('kitview-cf-',{...options,showSleeve:card.previewSleeve,deskPreview:true}),() => openBackingCardStudio('front')],
    [t('Card back','台紙裏'),renderCardBackSVG('kitview-cb-',options),() => openBackingCardStudio('back')]
  ]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = '<span class="backing-sheet">' + svg + '</span>';
    button.append(label);
    button.onclick = () => { dlg.close(); edit(); };
    dlg.querySelector('.kit-proofs').append(button);
  }
  dlg.querySelector('[data-done]').onclick = () => dlg.close();
  dlg.onclose = () => dlg.remove();
  dlg.onkeydown = e => e.stopPropagation();
  document.body.append(dlg);
  dlg.showModal();
}
