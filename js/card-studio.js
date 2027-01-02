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
  bindProofHistory(dialog);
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
      showPeelSlit:showPeelPreview()}),() => labEl('btnModeStickerBack').click()],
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

function bindProofHistory(dialog) {
  const q = selector => dialog.querySelector(selector);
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
}

// Borrow the bound controls without changing the caller's workspace or face.
function openSealBackStudio() {
  if (labEl('sealBackStudio')) return;
  const dialog = document.createElement('dialog');
  dialog.id = 'sealBackStudio';
  dialog.setAttribute('aria-labelledby','sealBackTitle');
  const q = selector => dialog.querySelector(selector);
  const paper = pickLocaleLabel(['Backing paper','剥離紙','離型紙','离型纸','박리지','กระดาษรอง']);
  const peel = pickLocaleLabel(['Peel line preview','剥離線プレビュー','預覽撕線','预览撕线','박리선 미리보기','ตัวอย่างแนวลอก']);
  dialog.innerHTML = `
    <header>
      <strong id="sealBackTitle" data-jp="裏面">${pickLocaleLabel(['Advanced Seal Back','シール裏面編集','進階背面編輯','高级背面编辑','씰 뒷면 고급 편집','แก้ไขด้านหลังขั้นสูง'])}</strong>
      <button type="button" data-done>${tUi('Close')}</button>
    </header>
    <div class="reverse-layout">
      <section class="reverse-settings">
        <h2 data-jp="台紙">${paper}</h2>
        <div class="reverse-paper" role="group" aria-label="${paper}"></div>
        <button type="button" data-peel>${peel}</button>
        <h2 data-jp="組版">${pickLocaleLabel(['Layout','レイアウト','版面','布局','배치','เค้าโครง'])}</h2>
      </section>
      <section class="reverse-desk">
        <div class="reverse-proof"><div role="img"></div></div>
        <div class="reverse-tools">
          <button type="button" data-undo></button>
          <button type="button" data-redo></button>
        </div>
      </section>
      <section class="reverse-controls">
        <h2 data-jp="記載内容">${pickLocaleLabel(['Back content','記載内容','背面內容','背面内容','뒷면 내용','เนื้อหาด้านหลัง'])}</h2>
        <div class="reverse-sections"></div>
      </section>
    </div>`;
  const fields = labEl('reverseFields');
  const marker = document.createComment('Seal back fields');
  fields.before(marker);
  q('.reverse-controls').append(fields);
  const settings = q('.reverse-settings');
  const mode = labEl('sUraInfoMode');
  const sections = q('.reverse-sections');
  const syncSections = mountSealGuide(sections,false);
  const custom = new Option(pickLocaleLabel(['Create sections','制作の表示設定','自訂區段','自定义分区','섹션 설정','กำหนดส่วนเอง']),'sections');
  // Create can show several sections at once. Display that state without
  // converting older rumour-first seals into a different printed layout.
  custom.disabled = true;
  mode.append(custom);
  const borrowed = [mode.closest('label'),fields.querySelector('.ura-actions'),labEl('btnResetUraBack')].map(node=>{
    const anchor = document.createComment('Reverse setting');
    node.before(anchor);
    settings.append(node);
    return () => anchor.replaceWith(node);
  });
  const random = labEl('btnRandomLore');
  const wasHidden = random.hidden;
  const guide = labEl('btnFieldGuide43');
  const originalLabel = guide.textContent;
  guide.textContent = pickLocaleLabel(['Monster Field Guide','妖怪生態図鑑','怪獸圖鑑','怪兽图鉴','괴수 도감','คู่มือสัตว์ประหลาด'])+' →';
  document.body.append(dialog);
  const proof = q('[role=img]');
  const undo = q('[data-undo]'), redo = q('[data-redo]');
  undo.textContent = labEl('btnMainUndo').textContent;
  redo.textContent = labEl('btnMainRedo').textContent;
  bindProofHistory(dialog);
  // Create relocates the original buttons at its desktop breakpoint.
  // Forward choices so resizing never interferes with their restoration.
  function activate(button) {
    if (historyDebounceTimer !== null) commitHistoryNow();
    button.click();
  }
  for (const [key,stock] of Object.entries(URA_SEAL_STOCKS)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.paper = key;
    button.style.setProperty('--stock',stock.paper);
    button.style.setProperty('--print',stock.ink);
    button.style.setProperty('--stamp',stock.stamp);
    button.textContent = stock.label;
    button.onclick = () => {
      if (key !== ui.stickerBackStock) activate(document.querySelector('[data-ura-stock="'+key+'"]'));
    };
    q('.reverse-paper').append(button);
  }
  q('[data-peel]').onclick = () => activate(labEl('btnTogglePeelSlit'));
  dialog.refreshProof = () => {
    const seal = stickers[ui.activeIdx];
    const independent = !!seal.uraSections;
    custom.hidden = !independent;
    fields.hidden = independent;
    sections.hidden = !independent;
    random.hidden = independent || (seal.uraInfoMode || card.backInfoMode || 'lore') !== 'lore';
    if (independent) {
      mode.value = 'sections';
      syncSections();
    } else if (mode.value === 'sections') {
      mode.value = seal.uraInfoMode || '';
    }
    proof.setAttribute('aria-label',tUi('Seal back') + ' · ' + seal.titleText);
    proof.innerHTML = renderStickerBackSVG(seal,'reverse-proof-',{showPeelSlit:showPeelPreview()});
    for (const b of dialog.querySelectorAll('[data-paper]'))
      b.setAttribute('aria-pressed',String(b.dataset.paper === ui.stickerBackStock));
    q('[data-peel]').setAttribute('aria-pressed',String(showPeelPreview()));
    undo.disabled = labEl('btnMainUndo').disabled;
    redo.disabled = labEl('btnMainRedo').disabled;
  };
  function finish() {
    if (!marker.parentNode) return;
    borrowed.forEach(restore=>restore());
    custom.remove();
    fields.hidden = false;
    random.hidden = wasHidden;
    guide.textContent = originalLabel;
    const seal = stickers[ui.activeIdx];
    mode.value = seal.uraInfoMode || ((card.backInfoMode || 'lore') === 'lore' && seal.uraLore?.trim() ? 'lore' : '');
    marker.replaceWith(fields);
    if (dialog.open) dialog.close();
    dialog.remove();
    window.syncCreatePane?.();
    renderStage();
  }
  dialog.onclose = finish;
  dialog.oncancel = e => { e.preventDefault(); finish(); };
  q('[data-done]').onclick = finish;
  try {
    dialog.refreshProof();
    dialog.showModal();
    labEl('sUraInfoMode').focus({preventScroll:true});
  } catch (error) {
    finish();
    throw error;
  }
}
