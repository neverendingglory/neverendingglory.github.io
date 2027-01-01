'use strict';
// vector traces of cutler 1880 ornaments (names describe the drawings, not historical owners)
// classy enough for an edo lacquer box, tough enough for a 48mm monster sticker
const cutlerCrestMap = new Map();
const cutlerOrnamentMap = new Map();
function hydrateCutlerVectors() {
  if (typeof cutlerOrnaments !== 'undefined' && !cutlerOrnamentMap.size) {
    for (const a of cutlerOrnaments) cutlerOrnamentMap.set(a.key, a);
  }
  if (typeof cutlerCrests !== 'undefined' && !cutlerCrestMap.size) {
    for (const c of cutlerCrests) {
      cutlerCrestMap.set(c.key, c);
      CUTLER_EMBLEMS.splice(CUTLER_EMBLEMS.length - 1, 0, { id: c.key, label: c.labels[0] });
    }
    if (document.getElementById('cHeadEmblem')) {
      for (const id of ['cHeadEmblem', 'cBackEmblem', 'cEggEmblem'])
        populateSelect(id, CUTLER_EMBLEMS, 'id', 'label');
      populateSelect(
        'sKamonType',
        CUTLER_EMBLEMS.filter((e) => !['kanji', 'none', 'custom-egg'].includes(e.id)),
        'id',
        'label'
      );
      syncFinishDropdowns();
    }
  }
}
async function ensureCutlerVectorsLoaded(kind = 'crests') {
  const ornaments = kind === 'ornaments';
  if (!(ornaments ? cutlerOrnamentMap : cutlerCrestMap).size) {
    const ok = await (ornaments
      ? ensureLib('cutlerOrnamentsLoaded', 'js/creatures.js')
      : ensureLib('cutlerCrests', 'js/crest-paths.js'));
    if (!ok) throw new Error('Unable to load ' + kind + '. Please try again.');
    hydrateCutlerVectors();
  }
}
hydrateCutlerVectors();
function restoreProjectVectors(plates, back) {
  const tasks = [];
  if (
    !cutlerCrestMap.size &&
    [...plates.map((s) => s.kamonType), back.headEmblem, back.backEmblem, back.eggEmblem].some((k) =>
      String(k).startsWith('cutler33_')
    )
  )
    tasks.push(ensureCutlerVectorsLoaded());
  if (
    !cutlerOrnamentMap.size &&
    plates.some((s) => objects21(s).some((o) => /^(orn34_|creature35_)/.test(o.motif)))
  )
    tasks.push(ensureCutlerVectorsLoaded('ornaments'));
  if (tasks.length)
    Promise.all(tasks)
      .then(() => {
        syncAllControls();
        renderStage();
      })
      .catch(showLabError);
}
LAB_I18N_WORDS.set('Crests', ['Crests', '紋章図鑑', '紋章圖鑑', '纹章图鉴', '문장 도감', 'คลังตรา']);
function renderCutlerCrestSvg(c, x, y, r, field, ink) {
  return `<g data-crest33="${c.key}" transform="translate(${x} ${y}) scale(${r / 96}) translate(-95.5 -95.5)">
 <circle cx="95.5" cy="95.5" r="95" fill="${field}"/>
 <path d="${c.d}" fill-rule="evenodd" fill="${ink}"/></g>`;
}
function getCrestFilename(c) {
  return String(c.no).padStart(3, '0') + '_' + c.labels[0].replaceAll(' ', '_') + '.svg';
}
function buildCrestStandaloneSvg(c) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 191 191" width="764" height="764"><title>${escXml(c.labels[0])}</title><desc>Adapted from T. W. Cutler, A Grammar of Japanese Ornament and Design, plate ${c.plate}, PDF page ${c.page}, row ${c.row}, column ${c.col}.</desc><path fill="#211d1a" fill-rule="evenodd" d="${c.d}"/></svg>`;
}
async function buildCrestPackZip() {
  await ensureCutlerVectorsLoaded();
  await ensureLib('JSZip', 'vendor/jszip.min.js');
  const zip = new JSZip();
  for (const c of cutlerCrests) zip.file(getCrestFilename(c), buildCrestStandaloneSvg(c));
  zip.file(
    'Sources.txt',
    `Selected crest tracings from Thomas W. Cutler, A Grammar of Japanese Ornament and Design.\nCaroline Simpson Library, Museums of History NSW. Internet Archive scan Cutler38289.\n\nEach SVG is a one-colour vector path with a transparent background. Use even-odd fill when importing. Fine lines may need simplification for small print. The descriptive names are studio labels.\n\n` +
      cutlerCrests
        .map(
          (c) =>
            getCrestFilename(c) +
            '  ·  ' +
            c.labels[1] +
            '  ·  Plate ' +
            c.plate +
            '  ·  PDF p. ' +
            c.page +
            '  ·  Row ' +
            c.row +
            ', column ' +
            c.col
        )
        .join('\n')
  );
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}
function renderCrestBrowserPanel(area, s) {
  const ja = studioLang === 'ja',
    t = (a, b) => (ja ? b : a);
  let selected = cutlerCrestMap.get(s.kamonType) || cutlerCrests[0];
  const draft = () => ({ ...s, kamonType: selected.key, crestMode: 'kamon' });
  area.innerHTML = `<div id="cutlerCrests"><div><div id="crestSealPreview" class="labThumb"></div>
 <h3 id="name33"></h3><p id="ref33"></p>
 <div class="labTools"><button id="apply33" class="primary">${t('Apply to this design', 'シールに適用')}</button>
 <button id="series33">${t('Apply to all designs', '全シールに適用')}</button></div>
 <p>${t('Choose a crest to preview it. Use the card emblem menus to place it on packaging. Check fine lines at print size.', '紋章を選んで仕上がりを確認できます。台紙には紋章メニューで設定できます。細い線は印刷原寸で確認してください。')}</p>
 <div class="labTools"><button id="one33">${t('Selected SVG', '選択中のSVG')}</button><button id="pack33">${t('All 125 SVGs · ZIP', '全125種のSVG・ZIP')}</button></div>
 </div><div id="crestBrowser">
 <div class="labTools"><input class="folio-field" id="crestQuery" type="search" placeholder="${t('Number or name', '番号・名前で検索')}" aria-label="${t('Number or name', '番号・名前で検索')}">
 <select id="plate34" aria-label="${t('Source plate', '図版')}"><option value="">${t('All plates', '全図版')}</option>${[45, 51, 52, 54].map((n) => `<option value="${n}">${t('Plate', '図版')} ${n}</option>`).join('')}</select>
 <button id="prev34" aria-label="Previous"><span class="yabane prev" aria-hidden="true"></span></button><output id="count34"></output><button id="next34" aria-label="Next"><span class="yabane" aria-hidden="true"></span></button></div>
 <div id="crestTileGrid"></div></div></div>`;
  const tiles = labEl('crestTileGrid');
  function redraw() {
    labEl('crestSealPreview').innerHTML = labPreview(draft());
    labEl('name33').textContent = String(selected.no) + '. ' + pickLocaleLabel(selected.labels);
    labEl('ref33').textContent =
      `T. W. Cutler · ${t('Plate', '図版')} ${selected.plate} · PDF p. ${selected.page} · ${t('Row', '行')} ${selected.row} / ${t('Column', '列')} ${selected.col}`;
    for (const b of tiles.children) b.setAttribute('aria-pressed', String(b.dataset.key === selected.key));
  }
  const query = labEl('crestQuery'),
    plate = labEl('plate34'),
    prev = labEl('prev34'),
    next = labEl('next34');
  let page = Math.floor(cutlerCrests.indexOf(selected) / 16);
  const drawPage = () => {
    const q = query.value.trim().toLowerCase().normalize('NFKC');
    const list = cutlerCrests.filter(
      (c) =>
        (!plate.value || c.plate === Number(plate.value)) &&
        (!q ||
          (/^\d+$/.test(q) ? c.no === Number(q) : [c.group, ...c.labels].join(' ').toLowerCase().includes(q)))
    );
    const pages = Math.ceil(list.length / 16);
    page = Math.max(0, Math.min(page, pages - 1));
    prev.disabled = page === 0;
    next.disabled = page + 1 >= pages;
    labEl('count34').textContent = list.length
      ? `${page + 1} / ${pages} · ${list.length}`
      : t('No matches', '該当なし');
    tiles.replaceChildren();
    for (const c of list.slice(page * 16, page * 16 + 16)) {
      const b = makeLabButton('', () => {
        selected = c;
        redraw();
      });
      b.dataset.key = c.key;
      b.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true">${renderCutlerCrestSvg(c, 100, 100, 96, '#f6eddb', '#2b2320')}</svg><span>${String(c.no)}. ${escXml(pickLocaleLabel(c.labels))}</span>`;
      tiles.append(b);
    }
    redraw();
  };
  query.oninput = plate.onchange = () => {
    page = 0;
    drawPage();
  };
  prev.onclick = () => {
    page--;
    drawPage();
  };
  next.onclick = () => {
    page++;
    drawPage();
  };
  drawPage();
  setAllDesignsAction(labEl('series33'));
  for (const [id, all] of [
    ['apply33', false],
    ['series33', true],
  ])
    labEl(id).onclick = () => {
      for (const st of all ? stickers : [s])
        Object.assign(st, { crestMode: 'kamon', kamonType: selected.key });
      labSave(t('Crest applied', '紋章を適用しました'));
    };
  labEl('one33').onclick = () =>
    downloadBlob(
      new Blob([buildCrestStandaloneSvg(selected)], { type: 'image/svg+xml' }),
      getCrestFilename(selected)
    );
  labEl('pack33').onclick = async (e) => {
    const button = e.currentTarget;
    button.disabled = true;
    try {
      downloadBlob(await buildCrestPackZip(), 'Cutler_Crests_125.zip');
    } finally {
      button.disabled = false;
    }
  };
  redraw();
}
async function buildOrnamentPackZip() {
  await ensureCutlerVectorsLoaded('ornaments');
  await ensureLib('JSZip', 'vendor/jszip.min.js');
  const zip = new JSZip();
  for (const [i, a] of cutlerOrnaments.entries()) {
    const filename = a.plate + ((i % 4) + 1) + '_' + a.labels[0].replaceAll(' ', '_') + '.svg';
    zip.file(
      filename,
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a.w} ${a.h}" width="${a.w}" height="${a.h}"><title>${escXml(a.labels[0])}</title><desc>Adapted from Thomas W. Cutler, A Grammar of Japanese Ornament and Design (1880), Plate ${a.plate}, PDF page ${a.page}.</desc><path fill-rule="evenodd" fill="#211d1a" d="${a.d}"/></svg>`
    );
  }
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}
