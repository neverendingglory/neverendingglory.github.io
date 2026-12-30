'use strict';

// One physical scale for the four plates, including the stock outside trim.
function productionKitMetrics() {
  const width = labEl('stageScroll').clientWidth;
  return {
    seal: getStickerMm() + (ui.stickerBleed ? 4 : 0),
    cardWidth: 69, cardHeight: 94, unit: 4,
    columns: width >= 960 ? 4 : width >= 510 ? 2 : 1
  };
}

function fitProductionKit(width, height) {
  const {seal,cardWidth,cardHeight,unit,columns} = productionKitMetrics();
  const span = columns === 4 ? 2 * (seal + cardWidth) : columns * cardWidth;
  // A phone fits one plate at a time. The remaining sides scroll vertically.
  const high = columns === 2 ? seal + cardHeight : cardHeight;
  return Math.min((width - 32 - 16 * (columns-1)) / (span*unit),
    (height - (columns === 2 ? 90 : 38)) / (high*unit));
}

let lastProductionCheck = null;
function recordProductionCheck(snapshot, result) {
  lastProductionCheck = {
    snapshots: new WeakSet(snapshot ? [snapshot] : []),
    errors: result.errN, warnings: result.warnN, notes: result.infoN
  };
  window._refreshProdSpecSummary?.();
}

function mountProductionDesk(box, open) {
  const t = pickEnJa;
  labEl('inspectRegistration').onclick = () => {
    labEl('pressOutput').close();
    open('Print check');
  };
  const button = (id, text, action) => {
    const node = makeLabButton(text, action);
    node.type = 'button';
    node.id = id;
    return node;
  };
  const section = title => {
    const group = document.createElement('section');
    group.className = 'productionGroup';
    const head = document.createElement('h3');
    head.textContent = title;
    group.append(head);
    box.append(group);
    return group;
  };
  const spec = section(t('Print specification','印刷仕様'));
  const guide = button('btnOpenPrintGuide41',t('Print Guide','印刷ガイド'), () =>
    window.openPrintEducationStudio41('bleed-trim',guide));
  guide.title = t('10 demonstrations. No project changes.','10種類の実演。作品には反映されません。');
  spec.firstChild.append(guide);
  const rows = document.createElement('dl');
  rows.id = 'prodSpecSummary';
  spec.append(rows,button('editPrintSpec',t('Edit print settings','印刷設定'),()=>openPressOutput('print')));
  const check = section(t('Print check','印刷チェック'));
  const status = document.createElement('p');
  status.setAttribute('role','status');
  check.append(status,button('btnProdPreflight',t('Check project','全体を確認'),e =>
    runExportTask(e.currentTarget,t('Checking…','確認中…'),runPreflightPrintCheck)));

  const proof = section(t('Proofing','校正'));
  const guides = button('productionGuides',t('Trim and safe areas','仕上がり・安全域'),() => {
    const show = guides.getAttribute('aria-pressed') !== 'true';
    const targets = ui.mode === 'kit' ? ['sGuides','cGuides'] :
      ui.mode.startsWith('sticker') ? ['sGuides'] : ['cGuides'];
    for (const id of targets) {
      const field = labEl(id);
      if (field.checked === show) continue;
      field.checked = show;
      field.dispatchEvent(new Event('change',{bubbles:true}));
    }
    refresh();
  });
  const legend = document.createElement('p');
  legend.id = 'productionLegend';
  const scale = document.createElement('p');
  scale.id = 'productionScale';
  proof.append(guides,legend,
    button('btnProdPrintCheck',t('White ink and registration','白版・見当'),()=>openPressOutput('white')),
    button('productionProofSheets',t('1:1 proof sheets','原寸校正紙'),()=>openPressOutput('proof')),
    button('btnProdPrintProof',t('ICC colour proof','ICC色校正'),()=>open('ICC proof')),
    button('btnOpenCalibrate11',t('Calibrate screen','画面を校正'),()=>window.openCalibrateModal()),scale);
  const run = section(t('Print run','印刷部数'));
  run.append(button('btnProdPrintRun',t('Quantities and costs','部数と費用'),()=>open('Print run')),
    button('productionSheets',t('Gang-run sheets','面付け'),()=>openPressOutput('sheets')));
  const prepare = button('btnProdExportWizard',t('Prepare print files','印刷用ファイルを準備'),openExportWizard94);
  prepare.className = 'prod-primary-btn';
  box.append(prepare);

  function refresh() {
    if (!box.contains(spec)) return;
    const seal = ui.mode.startsWith('sticker') || ui.mode === 'kit';
    const cards = ui.mode.startsWith('card-') || ['kit','spread'].includes(ui.mode);
    const mm = getStickerMm();
    const bleed = n => n ? ' + '+n+' mm '+t('bleed','塗り足し') : ' · '+t('no bleed','塗り足しなし');
    const data = [[t('Project profile','印刷設定'),PRINT_SHOP_PRESETS[ui.printShopPreset]?.name || t('Custom','カスタム')]];
    if (stickers.length > 1) data.push([t('Series','シリーズ'), String(stickers.length)+t(' seals',' 枚')]);
    if (seal) data.push([t('Seal','シール'), mm+' × '+mm+' mm'+bleed(ui.stickerBleed ? 2 : 0)],
      [t('White choke','白版縮小'),Number(ui.chokeMm ?? 0.2).toFixed(2)+' mm']);
    if (cards) data.push([t('Card','台紙'),'63 × 88 mm'+bleed(ui.cardBleed ? 3 : 0)]);
    if (!seal && !cards) {
      const header = ui.mode === 'header-card';
      const dims = header ? getHeaderCardDims() : getOfudaDims();
      data.push([header ? t('Header','ヘッダー') : t('Ofuda','御札'),dims.w+' × '+dims.h+' mm'+bleed(ui.packBleed ? 3 : 0)]);
    }
    const marks = [ui.cutContour && 'CutContour',ui.cropMarks && t('crop marks','トンボ')].filter(Boolean);
    data.push([t('Output marks','出力設定'), marks.join(' · ') || t('Off','なし')]);
    const content = document.createDocumentFragment();
    for (const [name,value] of data) {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = name;
      dd.textContent = value;
      content.append(dt,dd);
    }
    if (content.textContent !== rows.textContent) rows.replaceChildren(content);
    const r = lastProductionCheck;
    const stale = r && (!r.snapshots.has(lastHistorySnapshot) || historyDebounceTimer !== null);
    const text = !r ? t('Not checked yet','未確認') : stale ? t('Project changed. Check again.','変更あり。再確認してください。') :
      t('Last check','前回の確認')+' · '+r.errors+t(' errors, ',' エラー、')+r.warnings+t(' warnings, ',' 警告、')+r.notes+t(' notes',' 注記');
    if (status.textContent !== text) status.textContent = text;
    const on = ui.mode === 'kit' && !!ui.stickerGuides !== !!card.showGuides ? 'mixed' :
      String(!!(seal ? ui.stickerGuides : card.showGuides));
    guides.setAttribute('aria-pressed',on);
    legend.hidden = on === 'false' && !(seal && ui.stickerBleed);
    legend.textContent = t('Preview only. ','プレビューのみ。') +
      (cards && card.showGuides ? t('Card · red bleed, cyan trim, yellow safe area, green pocket. ','台紙 · 赤は塗り足し、水色は仕上がり、黄は安全域、緑はポケット。') : '') +
      (seal && ui.stickerBleed ? t('Seal · red bleed, cyan trim. ','シール · 赤は塗り足し、水色は仕上がり。') : '') +
      (seal && ui.stickerGuides ? t('Dashed lines show seal safety margins.','破線は安全域。') : '') +
      (!seal && !cards ? t('Packaging guides follow the selected view.','表示に合わせてガイドが変わります。') : '');
    scale.textContent = t('Fit uses the available space. Calibrate before judging size at 1:1.','実寸表示の前に画面を校正してください。');
  }
  window._refreshProdSpecSummary = refresh;
  refresh();
}
