'use strict';
// collector checklists, rarity sheets, and full-wave contact grids
// for tracking every colorway from unpainted test pull to the 1/1 secret chase
async function exportContactSheet(s, views, sheet, tab) {
  const c = document.createElement('canvas'),
    ctx = c.getContext('2d'),
    cols = Math.min(4, views.length);
  c.width = cols * 480;
  c.height = Math.ceil(views.length / cols) * 520;
  ctx.fillStyle = '#f6efe0';
  ctx.fillRect(0, 0, c.width, c.height);
  await document.fonts.load('19px "Dela Gothic One"', views.map((v) => v.name).join(''));
  for (const [i, item] of views.entries()) {
    sheet.textContent = (studioLang === 'ja' ? '生成中 ' : 'Rendering ') + (i + 1) + ' / ' + views.length;
    const model = { ...s, ...item.style };
    const svg = await injectEmbeddedFontsIntoSvg(labPreview(model), getStickerFontSpecs(model));
    const png = await svgToPngBlob(
      svg.replace('width="100%" height="100%"', 'width="440" height="440"'),
      440,
      440
    );
    const img = await createImageBitmap(png);
    const x = (i % cols) * 480 + 20,
      y = Math.floor(i / cols) * 520 + 20;
    ctx.drawImage(img, x, y);
    img.close();
    ctx.fillStyle = '#37231b';
    ctx.font = '19px Montserrat, Dela Gothic One, sans-serif';
    ctx.fillText(item.name, x, y + 35 + 440, 440);
  }
  c.toBlob((blob) => downloadBlob(blob, pressName(s, ui.activeIdx) + '_' + tab + '.png'));
}
// English names keep existing JSON, secret masking and press filenames compatible.
const RARITY_TIERS = [
  ['C', 'white', 'prism', 'solid', 'Common', 'ノーマル', '普通', '普通', '일반', 'ธรรมดา'],
  ['U', 'holo', 'silver', 'silver-grad', 'Uncommon', 'アンコモン', '非普通', '非普通', '고급', 'ไม่ธรรมดา'],
  ['R', 'holo', 'gold', 'gold-grad', 'Rare', 'レア', '稀有', '稀有', '희귀', 'หายาก'],
  [
    'SR',
    'holo',
    'cracked',
    'rainbow-grad',
    'Super rare',
    'スーパーレア',
    '超稀有',
    '超稀有',
    '슈퍼 레어',
    'หายากมาก',
  ],
  [
    'UR',
    'holo',
    'aurora',
    'gold-grad',
    'Ultra rare',
    'ウルトラレア',
    '極稀有',
    '极稀有',
    '울트라 레어',
    'หายากพิเศษ',
  ],
  ['SEC', 'holo', 'oil', 'copper-grad', 'Secret', 'シークレット', '隱藏', '隐藏', '시크릿', 'ลับ'],
  [
    '1/1',
    'holo',
    'confetti',
    'gold-grad',
    'One of one',
    '一点物',
    '獨一無二',
    '独一无二',
    '단 하나',
    'ชิ้นเดียว',
  ],
];
const STUDIO_FACTIONS = [
  [
    '天',
    'shippo',
    '#ffed9f',
    '#48c8ff',
    '#edc269',
    '#243065',
    'Angels',
    '天使',
    '天使',
    '天使',
    '천사',
    'เทวดา',
  ],
  [
    '魔',
    'raimon',
    '#ff962c',
    '#dd1748',
    '#f8aa40',
    '#490c24',
    'Demons',
    '悪魔',
    '惡魔',
    '恶魔',
    '악마',
    'ปีศาจ',
  ],
  ['獣', 'uroko', '#d6fd47', '#00a97a', '#b4dc4c', '#172c30', 'Kaiju', '怪獣', '怪獸', '怪兽', '괴수', 'ไคจู'],
  [
    '霊',
    'seigaiha',
    '#a0fff6',
    '#8862db',
    '#a4dcff',
    '#271957',
    'Spirits',
    '精霊',
    '精靈',
    '精灵',
    '정령',
    'ภูต',
  ],
  [
    '幻',
    'kikko',
    '#feb8f5',
    '#a64de4',
    '#e39fcf',
    '#251337',
    'Phantoms',
    '幻影',
    '幻影',
    '幻影',
    '환영',
    'ภาพลวงตา',
  ],
];
function getFactionLabel(s, ja = false) {
  const f = STUDIO_FACTIONS.find((a) => a[6] === s.faction37);
  return f ? (ja ? f[7] : pickLocaleLabel(f.slice(6))) : '';
}
function getRarityLabel(s, ja = false) {
  const r = RARITY_TIERS.find((a) => a[4] === s.rarity);
  return r ? (ja ? r[5] : pickLocaleLabel(r.slice(4))) : s.rarity || '';
}
function buildRarityStyle(rank, f, opts) {
  const [badgePrefix, backdrop, holoStyle, borderFill, rarity] = rank;
  const style = { rarity };
  if (opts.badge) style.badgePrefix = badgePrefix;
  if (opts.stock) Object.assign(style, { backdrop, holoStyle, borderFill });
  if (f) {
    const [kanjiText, borderStyle, col1, col2, gold, accent, faction37] = f;
    style.faction37 = faction37;
    if (opts.seal)
      Object.assign(style, { kanjiText, crestMode: 'kanji', kanjiFont: 'Yuji Boku', crestShape: 'hanko' });
    if (opts.frame)
      Object.assign(style, {
        borderStyle,
        cornerStyle: 'match',
        layoutMode: 'band',
        col1,
        col2,
        gold,
        accent,
        titleFill: 'gradient',
      });
  }
  if (opts.tierInk) {
    const [titleFill,titleHalftone,roughBorder] = [
      ['solid',false,false],['gradient',false,false],['gold',false,false],
      ['sunset',true,true],['chrome',false,false],['chrome',true,true],['gold',true,true]
    ][RARITY_TIERS.findIndex(r=>r[0]===badgePrefix)];
    Object.assign(style,{titleFill,titleHalftone,roughBorder});
  }
  return style;
}
function buildWaveSet(opts, base) {
  // Every faction appears at least twice. One-of-one is a separate manual treatment.
  const plan = [
    [0, 0],
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 4],
    [1, 0],
    [1, 1],
    [2, 2],
    [2, 3],
    [3, 4],
    [4, 0],
    [5, 1],
  ];
  const used = new Set(
    stickers.map((s) =>
      String(s.badgeNum)
        .trim()
        .replace(/^0+(?=\d)/, '')
    )
  );
  let next = stickers.length + 1;
  return plan.map(([r, i]) => {
    while (used.has(String(next))) next++;
    const badgeNum = String(next++).padStart(3, '0');
    const style = { ...buildRarityStyle(RARITY_TIERS[r], STUDIO_FACTIONS[(base + i) % 5], opts), badgeNum };
    if (opts.wash && [3, 5].includes(r))
      Object.assign(style, {
        centerFillMode: 'wash',
        centerFillCol: '#fff8e8',
        centerFillOp: r === 5 ? 52 : 34,
      });
    return { style, name: badgeNum + ' · ' + RARITY_TIERS[r][0] + ' · ' + getFactionLabel(style) };
  });
}
function renderRarityPanel(area, s) {
  const t = (...names) => pickLocaleLabel(names);
  const fields = [
    [
      'wash',
      t(
        'Light wash on dark foils',
        '濃い箔に白を重ねる',
        '深色箔加白色薄層',
        '深色箔加白色薄层',
        '어두운 포일에 흰색 덧입히기',
        'เพิ่มสีขาวบางบนฟอยล์เข้ม'
      ),
    ],
    ['tierInk', t('Tier lettering & border texture','レア度別の文字と枠の質感','稀有度字樣與框紋','稀有度文字与边框纹理','등급별 글자와 테두리','รูปแบบตัวอักษรและกรอบตามระดับ')],
    ['badge', t('Rarity prefix', 'レア度記号', '稀有度代號', '稀有度代号', '등급 기호', 'รหัสระดับ')],
    [
      'stock',
      t('Stock & frame finish', '用紙と枠の仕上げ', '紙材與框飾', '纸材与框饰', '용지와 테두리', 'วัสดุและขอบ'),
    ],
    ['seal', t('Faction stamp', '陣営の印', '陣營印章', '阵营印章', '진영 도장', 'ตราฝ่าย')],
    [
      'frame',
      t(
        'Faction colours & pattern',
        '陣営の配色と文様',
        '陣營配色與圖案',
        '阵营配色与图案',
        '진영 색상과 무늬',
        'สีและลายฝ่าย'
      ),
    ],
  ];
  const keep = t(
    'Keep current factions',
    '陣営を変更しない',
    '保留原陣營',
    '保留原阵营',
    '진영 유지',
    'คงฝ่ายเดิม'
  );
  const append = t('Add 12 plates', '12枚追加', '新增12枚', '新增12枚', '12장 추가', 'เพิ่ม 12 แผ่น');
  area.innerHTML = `<div class="labTools"><label>${t('Faction', '陣営', '陣營', '阵营', '진영', 'ฝ่าย')}
 <select id="team37"><option value="-1">${keep}</option>${STUDIO_FACTIONS.map((f, i) => `<option value="${i}">${f[0]} · ${pickLocaleLabel(f.slice(6))}</option>`).join('')}</select></label>
 <label><input type="checkbox" id="batch37"> ${t('Preview 12 across all factions', '全陣営の12枚をプレビュー', '預覽全陣營12枚', '预览全阵营12枚', '모든 진영 12장 미리보기', 'ดูตัวอย่าง 12 แผ่นทุกฝ่าย')}</label></div>
 <div class="labTools" style="margin:12px 0">${fields.map(([key, label]) => `<label><input type="checkbox" id="${key}37" checked> ${label}</label>`).join('')}</div>
 <p id="note37"></p>
 <div class="labActions"><span id="labChoice" aria-live="polite"></span><button id="exportContactSheet">${pickLocaleLabel(LAB_I18N_WORDS.get('Contact sheet PNG'))}</button><button id="labAll">${pickLocaleLabel(LAB_I18N_WORDS.get('Apply to all designs'))}</button><button id="labApply" class="primary"></button></div><div class="labGrid"></div>`;
  labEl('tierInk37').checked=false;
  const batch = labEl('batch37'),
    team = labEl('team37'),
    grid = area.querySelector('.labGrid'),
    apply = labEl('labApply'),
    all = labEl('labAll'),
    sheet = labEl('exportContactSheet');
  let views = [],
    selected = -1;
  function choose(i) {
    selected = i;
    [...grid.children].forEach((a, j) => {
      a.classList.toggle('selected', i === j);
      a.firstChild.setAttribute('aria-pressed', String(i === j));
    });
    labEl('labChoice').textContent =
      i < 0 ? pickLocaleLabel(LAB_I18N_WORDS.get('Choose a design')) : views[i].name;
    apply.disabled = all.disabled = i < 0;
  }
  function draw() {
    const multi = batch.checked,
      idx = +team.value,
      f = STUDIO_FACTIONS[idx];
    if (multi && idx < 0) team.value = '0';
    team.options[0].disabled = multi;
    const opts = {};
    for (const [k] of fields) {
      const field = labEl(k + '37');
      field.disabled = !multi && !f && ['seal', 'frame'].includes(k);
      if (k === 'wash') {
        field.parentElement.hidden = !multi;
        field.disabled = !multi || !labEl('stock37').checked || s.centerFillMode !== 'none';
      }
      opts[k] = field.checked && !field.disabled;
    }
    views = multi
      ? buildWaveSet(opts, +team.value)
      : RARITY_TIERS.map((r) => ({
          name: r[0] + ' · ' + pickLocaleLabel(r.slice(4)) + (f ? ' · ' + pickLocaleLabel(f.slice(6)) : ''),
          style: buildRarityStyle(r, f, opts),
        }));
    labEl('note37').textContent = multi
      ? t(
          'The selected faction starts the set. Adds copies of this head with new numbers. Originals stay unchanged.',
          '選択した陣営から始まる連番の12枚です。元のシールは残ります。',
          '從所選陣營開始，新增連號副本並保留原稿。',
          '从所选阵营开始，新增连号副本并保留原稿。',
          '선택한 진영부터 새 번호로 복제합니다. 원본은 유지됩니다.',
          'เริ่มจากฝ่ายที่เลือก เพิ่มสำเนาหมายเลขใหม่ เก็บต้นฉบับไว้'
        )
      : t(
          'Choose a tier. Untick any styling you want to keep. Print quantities stay unchanged.',
          'レア度を選択します。変更しない項目のチェックを外してください。印刷枚数は変わりません。',
          '選擇稀有度，取消勾選要保留的樣式。印量不變。',
          '选择稀有度，取消勾选要保留的样式。印量不变。',
          '등급을 고르고 유지할 스타일은 선택 해제하세요. 인쇄 수량은 유지됩니다.',
          'เลือกระดับ ยกเลิกเครื่องหมายเพื่อคงรูปแบบเดิม จำนวนพิมพ์ไม่เปลี่ยน'
        );
    apply.textContent = multi ? append : pickLocaleLabel(LAB_I18N_WORDS.get('Apply to this design'));
    setAllDesignsAction(all);
    if (multi) all.hidden = true;
    grid.replaceChildren();
    views.forEach((item, i) => {
      const a = document.createElement('article'),
        b = makeLabButton(item.name, () => choose(i));
      const thumb = document.createElement('span');
      thumb.className = 'labThumb';
      thumb.innerHTML = labPreview({ ...s, ...item.style });
      b.prepend(thumb);
      if (multi) {
        b.onclick = null;
        b.style.cursor = 'default';
        b.tabIndex = -1;
      }
      a.append(b);
      grid.append(a);
    });
    if (multi) {
      apply.disabled = false;
      labEl('labChoice').textContent = '4 C · 3 U · 2 R · SR · UR · SEC';
    } else choose(selected);
  }
  area.querySelectorAll('select,input').forEach((n) => (n.onchange = draw));
  function commit(series) {
    if (batch.checked) {
      const exact = stickers.some((v) => v.printQty != null);
      const added = views.map(({ style, name }) =>
        makeSticker({
          ...structuredClone(s),
          ...style,
          name: name + ' ' + s.titleText,
          printQty: exact ? 1 : null,
        })
      );
      ui.activeIdx = stickers.length;
      stickers.push(...added);
    } else {
      if (selected < 0) return;
      for (const st of series ? stickers : [s]) Object.assign(st, views[selected].style);
    }
    labSave(batch.checked ? append : views[selected].name);
  }
  apply.onclick = () => commit(false);
  all.onclick = () => commit(true);
  sheet.onclick = async () => {
    sheet.disabled = true;
    try {
      await exportContactSheet(s, views, sheet, batch.checked ? 'Collection' : 'Rarity');
    } catch (e) {
      showLabError(e);
    } finally {
      sheet.disabled = false;
      sheet.textContent = pickLocaleLabel(LAB_I18N_WORDS.get('Contact sheet PNG'));
    }
  };
  draw();
}


// === v41.59 Japanese Collectible Sticker Album Generator (シール図鑑・バインダー台紙) ===
const STICKER_ALBUM_FORMATS59 = {
  'a4-9': { label: 'A4 9-Pocket Binder (3×3)', wMm: 210, hMm: 297, cols: 3, rows: 3, slotMm: 50, punch: true },
  'b5-6': { label: 'B5 6-Pocket Zukan (2×3)', wMm: 182, hMm: 257, cols: 2, rows: 3, slotMm: 52, punch: true },
  'a5-4': { label: 'A5 4-Pocket Mini Zine (2×2)', wMm: 148, hMm: 210, cols: 2, rows: 2, slotMm: 50, punch: false },
  'a4-12': { label: 'A4 12-Pocket Archive (3×4)', wMm: 210, hMm: 297, cols: 3, rows: 4, slotMm: 48, punch: true },
};

const STICKER_ALBUM_THEMES59 = {
  crimson: { label: 'Shōwa Crimson (昭和紅)', bg: '#faf4e6', ink: '#1d1b18', accent: '#b52820', gold: '#c89b3c', pocket: '#fffdf7', coverBg: '#8c1d18', coverInk: '#faf4e6' },
  sumi: { label: 'Sumi Gold (墨金)', bg: '#1b1918', ink: '#f5efe2', accent: '#e03e2d', gold: '#d8b256', pocket: '#262321', coverBg: '#141211', coverInk: '#f5efe2' },
  aizome: { label: 'Aizome Indigo (藍染)', bg: '#eef3f9', ink: '#122238', accent: '#1d4b82', gold: '#c69d46', pocket: '#ffffff', coverBg: '#112540', coverInk: '#eef3f9' },
  washi: { label: 'Washi Ivory (和紙生成)', bg: '#f6efe0', ink: '#26201a', accent: '#9e3023', gold: '#a8843a', pocket: '#fffdf8', coverBg: '#efe4cd', coverInk: '#26201a' },
};

function renderAlbumCoverSVG59(opts = {}) {
  const fmt = STICKER_ALBUM_FORMATS59[opts.format] || STICKER_ALBUM_FORMATS59['a4-9'];
  const th = STICKER_ALBUM_THEMES59[opts.theme] || STICKER_ALBUM_THEMES59.crimson;
  const W = fmt.wMm * 5;
  const H = fmt.hMm * 5;
  const s0 = stickers[ui.activeIdx] || stickers[0];
  const title = escXml((opts.title || (card && card.seriesTitle) || (s0 && s0.titleText) || 'SEAL COLLECTION').trim());
  const jpSub = escXml((opts.jpSubtitle || 'シール図鑑・公式コレクション帳').trim());
  const brand = escXml(((card && card.brandLeft) || (s0 && s0.plateText) || 'HAKU PRESS').trim());
  const vol = escXml((opts.volume || 'VOL. 01').trim());
  const totalPlates = stickers.length;
  const heroSvg = s0 && typeof renderStickerSVG === 'function'
    ? renderStickerSVG(s0, 'alb59cov-', { includeBackdrop: true, includeGuides: false, includeArt: true })
    : '';
  const heroHref = heroSvg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(heroSvg) : '';
  const heroSize = Math.round(Math.min(W, H) * 0.38);
  const heroX = Math.round((W - heroSize) / 2);
  const heroY = Math.round(H * 0.34);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${fmt.wMm}mm" height="${fmt.hMm}mm" class="sticker-album-page59" data-album-page="cover">
    <rect width="${W}" height="${H}" fill="${th.coverBg}"/>
    <rect x="34" y="34" width="${W - 68}" height="${H - 68}" fill="none" stroke="${th.gold}" stroke-width="5"/>
    <rect x="48" y="48" width="${W - 96}" height="${H - 96}" fill="none" stroke="${th.coverInk}" stroke-opacity="0.35" stroke-width="2"/>
    <rect x="48" y="48" width="90" height="24" fill="${th.gold}" opacity="0.22"/>
    <rect x="${W - 138}" y="48" width="90" height="24" fill="${th.gold}" opacity="0.22"/>
    <text x="${W / 2}" y="${Math.round(H * 0.13)}" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="24" letter-spacing="6" fill="${th.gold}">${brand} · ${vol}</text>
    <text x="${W / 2}" y="${Math.round(H * 0.21)}" text-anchor="middle" font-family="'Anton', 'Dela Gothic One', sans-serif" font-size="${Math.round(W * 0.072)}" fill="${th.coverInk}">${title}</text>
    <text x="${W / 2}" y="${Math.round(H * 0.27)}" text-anchor="middle" font-family="'Shippori Mincho', 'Yuji Boku', serif" font-size="28" letter-spacing="4" fill="${th.gold}">${jpSub}</text>
    <rect x="${heroX - 18}" y="${heroY - 18}" width="${heroSize + 36}" height="${heroSize + 36}" rx="10" fill="${th.bg}" stroke="${th.gold}" stroke-width="5"/>
    ${heroHref ? `<image href="${heroHref}" x="${heroX}" y="${heroY}" width="${heroSize}" height="${heroSize}"/>` : ''}
    <line x1="${Math.round(W * 0.18)}" y1="${Math.round(H * 0.81)}" x2="${Math.round(W * 0.82)}" y2="${Math.round(H * 0.81)}" stroke="${th.gold}" stroke-width="2.5"/>
    <text x="${W / 2}" y="${Math.round(H * 0.86)}" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="22" letter-spacing="3" fill="${th.coverInk}">OFFICIAL COLLECTOR BINDER · ${totalPlates} SEALS</text>
    <text x="${W / 2}" y="${Math.round(H * 0.905)}" text-anchor="middle" font-family="'IBM Plex Sans', sans-serif" font-size="18" fill="${th.gold}">${fmt.label}</text>
    <g transform="translate(${W - 154}, ${H - 154}) rotate(-5)">
      <rect width="84" height="84" rx="5" fill="none" stroke="${th.accent}" stroke-width="6"/>
      <text x="42" y="54" text-anchor="middle" font-family="'Yuji Boku', serif" font-size="38" font-weight="700" fill="${th.accent}">図鑑</text>
    </g>
  </svg>`;
}

function renderAlbumSpreadPageSVG59(pageIdx, opts = {}) {
  const fmt = STICKER_ALBUM_FORMATS59[opts.format] || STICKER_ALBUM_FORMATS59['a4-9'];
  const th = STICKER_ALBUM_THEMES59[opts.theme] || STICKER_ALBUM_THEMES59.crimson;
  const W = fmt.wMm * 5;
  const H = fmt.hMm * 5;
  const perPage = fmt.cols * fmt.rows;
  const start = pageIdx * perPage;
  const mode = opts.fillMode || 'filled'; // 'filled' | 'paste-in'
  const hideSecrets = opts.hideSecrets !== false;
  const showLore = opts.showLore !== false;
  const showPunch = fmt.punch && opts.showPunch !== false;
  const title = escXml((opts.title || (card && card.seriesTitle) || 'SEAL ALBUM').trim());
  const brand = escXml(((card && card.brandLeft) || 'HAKU PRESS').trim());

  const marginLeft = showPunch ? 96 : 54;
  const marginRight = 54;
  const topY = 128;
  const bottomY = H - 84;
  const availW = W - marginLeft - marginRight;
  const availH = bottomY - topY;
  const gapX = 24;
  const gapY = 24;
  const cellW = Math.floor((availW - gapX * (fmt.cols - 1)) / fmt.cols);
  const cellH = Math.floor((availH - gapY * (fmt.rows - 1)) / fmt.rows);
  const slotSize = Math.min(fmt.slotMm * 5, cellW - 24, cellH - (showLore ? 74 : 44));

  let punchSvg = '';
  if (showPunch) {
    const holeYs = [0.2, 0.5, 0.8].map((r) => Math.round(H * r));
    punchSvg = `<g class="album-punch-holes59">` +
      `<line x1="72" y1="42" x2="72" y2="${H - 42}" stroke="${th.gold}" stroke-opacity="0.38" stroke-width="1.5" stroke-dasharray="6 6"/>` +
      holeYs.map((hy) => `<circle cx="38" cy="${hy}" r="14" fill="none" stroke="${th.ink}" stroke-opacity="0.45" stroke-width="2.5"/>`).join('') +
      `</g>`;
  }

  let cellsSvg = '';
  for (let i = 0; i < perPage; i++) {
    const col = i % fmt.cols;
    const row = Math.floor(i / fmt.cols);
    const cx = marginLeft + col * (cellW + gapX);
    const cy = topY + row * (cellH + gapY);
    const globalIdx = start + i;
    const st = stickers[globalIdx] || null;
    const slotX = cx + Math.round((cellW - slotSize) / 2);
    const slotY = cy + 28;
    const numLabel = st
      ? escXml(((st.badgePrefix || 'No.') + (st.badgeNum || String(globalIdx + 1).padStart(2, '0'))).trim())
      : `No.${String(globalIdx + 1).padStart(2, '0')}`;
    const isSecret = Boolean(st && hideSecrets && String(st.rarity || '').toLowerCase().includes('secret'));
    const nameLabel = !st
      ? 'OPEN SLOT'
      : isSecret
        ? '??? SECRET ???'
        : escXml((st.titleText || 'UNTITLED').slice(0, 18));
    const subLabel = !st
      ? ''
      : isSecret
        ? 'CHASE EDITION'
        : escXml(((st.jpName29 || st.colourway || st.rarity || '').trim()).slice(0, 22));
    const loreLabel = showLore && st && !isSecret
      ? escXml(((st.uraLore || (card && card.backLore) || '').trim()).slice(0, 32))
      : '';

    let innerArtwork = '';
    if (st && mode === 'filled' && !isSecret && typeof renderStickerSVG === 'function') {
      const stSvg = renderStickerSVG(st, `alb59-${pageIdx}-${i}-`, { includeBackdrop: true, includeGuides: false, includeArt: true });
      const href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(stSvg);
      innerArtwork = `<image href="${href}" x="${slotX}" y="${slotY}" width="${slotSize}" height="${slotSize}"/>`;
    } else if (st && isSecret) {
      innerArtwork = `<rect x="${slotX}" y="${slotY}" width="${slotSize}" height="${slotSize}" fill="${th.ink}" fill-opacity="0.08" stroke="${th.accent}" stroke-width="2" stroke-dasharray="8 6"/>
        <text x="${slotX + slotSize / 2}" y="${slotY + slotSize / 2 + 16}" text-anchor="middle" font-family="'Anton', sans-serif" font-size="64" fill="${th.accent}" opacity="0.72">?</text>`;
    } else {
      // Paste-in frame with corner mounting ticks
      innerArtwork = `<rect x="${slotX}" y="${slotY}" width="${slotSize}" height="${slotSize}" fill="${th.bg}" stroke="${th.gold}" stroke-width="2" stroke-dasharray="7 5"/>
        <text x="${slotX + slotSize / 2}" y="${slotY + slotSize / 2 - 4}" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="18" fill="${th.ink}" opacity="0.5">${numLabel}</text>
        <text x="${slotX + slotSize / 2}" y="${slotY + slotSize / 2 + 22}" text-anchor="middle" font-family="'IBM Plex Sans', sans-serif" font-size="14" fill="${th.ink}" opacity="0.42">${st ? 'PASTE SEAL HERE' : 'BONUS SLOT'}</text>`;
    }

    cellsSvg += `<g class="album-pocket59" data-slot="${globalIdx + 1}">
      <rect x="${cx}" y="${cy}" width="${cellW}" height="${cellH}" rx="6" fill="${th.pocket}" stroke="${th.gold}" stroke-width="2.2"/>
      <rect x="${cx + 10}" y="${cy + 7}" width="16" height="16" rx="2" fill="none" stroke="${th.accent}" stroke-width="2"/>
      <text x="${cx + 34}" y="${cy + 20}" font-family="'IBM Plex Mono', monospace" font-size="14" font-weight="700" fill="${th.accent}">${numLabel}</text>
      ${innerArtwork}
      <text x="${cx + cellW / 2}" y="${slotY + slotSize + 20}" text-anchor="middle" font-family="'IBM Plex Sans', sans-serif" font-size="15" font-weight="700" fill="${th.ink}">${nameLabel}</text>
      ${subLabel ? `<text x="${cx + cellW / 2}" y="${slotY + slotSize + 38}" text-anchor="middle" font-family="'Shippori Mincho', serif" font-size="12.5" fill="${th.gold}">${subLabel}</text>` : ''}
      ${loreLabel ? `<text x="${cx + cellW / 2}" y="${slotY + slotSize + 54}" text-anchor="middle" font-family="'IBM Plex Sans', sans-serif" font-size="11" fill="${th.ink}" opacity="0.72">${loreLabel}</text>` : ''}
    </g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${fmt.wMm}mm" height="${fmt.hMm}mm" class="sticker-album-page59" data-album-page="page-${pageIdx + 1}">
    <rect width="${W}" height="${H}" fill="${th.bg}"/>
    <rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="${th.gold}" stroke-width="3"/>
    ${punchSvg}
    <text x="${marginLeft}" y="72" font-family="'Cormorant Garamond', Georgia, serif" font-size="28" font-weight="700" letter-spacing="4" fill="${th.ink}">${title}</text>
    <text x="${W - marginRight}" y="72" text-anchor="end" font-family="'IBM Plex Mono', monospace" font-size="18" fill="${th.accent}">PAGE ${String(pageIdx + 1).padStart(2, '0')}</text>
    <line x1="${marginLeft}" y1="90" x2="${W - marginRight}" y2="90" stroke="${th.gold}" stroke-width="2"/>
    ${cellsSvg}
    <text x="${W / 2}" y="${H - 42}" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="14" fill="${th.ink}" opacity="0.65">${brand} · COLLECTOR ALBUM · P.${pageIdx + 1}</text>
  </svg>`;
}

function renderAlbumBackIndexSVG59(opts = {}) {
  const fmt = STICKER_ALBUM_FORMATS59[opts.format] || STICKER_ALBUM_FORMATS59['a4-9'];
  const th = STICKER_ALBUM_THEMES59[opts.theme] || STICKER_ALBUM_THEMES59.crimson;
  const W = fmt.wMm * 5;
  const H = fmt.hMm * 5;
  const hideSecrets = opts.hideSecrets !== false;
  const brand = escXml(((card && card.brandLeft) || 'HAKU PRESS').trim());
  const title = escXml((opts.title || (card && card.seriesTitle) || 'SEAL COLLECTION').trim());

  const rows = stickers.slice(0, 24).map((st, idx) => {
    const isSecret = hideSecrets && String(st.rarity || '').toLowerCase().includes('secret');
    const num = escXml(((st.badgePrefix || 'No.') + (st.badgeNum || String(idx + 1).padStart(2, '0'))).trim());
    const nm = isSecret ? '??? SECRET ???' : escXml((st.titleText || 'UNTITLED').slice(0, 22));
    const rar = isSecret ? 'SECRET' : escXml((st.rarity || st.colourway || 'STANDARD').slice(0, 16));
    const y = 210 + idx * 42;
    return `<g>
      <rect x="78" y="${y - 18}" width="20" height="20" rx="2" fill="none" stroke="${th.accent}" stroke-width="2.2"/>
      <text x="112" y="${y - 2}" font-family="'IBM Plex Mono', monospace" font-size="17" font-weight="700" fill="${th.accent}">${num}</text>
      <text x="230" y="${y - 2}" font-family="'IBM Plex Sans', sans-serif" font-size="18" font-weight="600" fill="${th.ink}">${nm}</text>
      <text x="${W - 78}" y="${y - 2}" text-anchor="end" font-family="'IBM Plex Mono', monospace" font-size="15" fill="${th.gold}">${rar}</text>
      <line x1="78" y1="${y + 12}" x2="${W - 78}" y2="${y + 12}" stroke="${th.gold}" stroke-opacity="0.3" stroke-width="1"/>
    </g>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${fmt.wMm}mm" height="${fmt.hMm}mm" class="sticker-album-page59" data-album-page="back-index">
    <rect width="${W}" height="${H}" fill="${th.bg}"/>
    <rect x="28" y="28" width="${W - 56}" height="${H - 56}" fill="none" stroke="${th.gold}" stroke-width="4"/>
    <text x="${W / 2}" y="94" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-size="34" font-weight="700" letter-spacing="6" fill="${th.ink}">COMPLETE INDEX · 収録一覧</text>
    <text x="${W / 2}" y="136" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="18" letter-spacing="3" fill="${th.accent}">${brand} · ${title} (${stickers.length} SEALS)</text>
    <line x1="78" y1="158" x2="${W - 78}" y2="158" stroke="${th.gold}" stroke-width="2.5"/>
    ${rows}
    <text x="${W / 2}" y="${H - 64}" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="15" fill="${th.ink}" opacity="0.68">PRINTED WITH HAKU PRESS STUDIO · ${brand}</text>
  </svg>`;
}

function generateStickerAlbumPages59(opts = {}) {
  const fmt = STICKER_ALBUM_FORMATS59[opts.format] || STICKER_ALBUM_FORMATS59['a4-9'];
  const perPage = fmt.cols * fmt.rows;
  const pageCount = Math.max(1, Math.ceil(stickers.length / perPage));
  const pages = [];
  if (opts.includeCover !== false) {
    pages.push({ key: 'cover', label: 'Front Cover', svg: renderAlbumCoverSVG59(opts) });
  }
  for (let i = 0; i < pageCount; i++) {
    pages.push({ key: `page-${i + 1}`, label: `Page ${i + 1}`, svg: renderAlbumSpreadPageSVG59(i, opts) });
  }
  if (opts.includeIndex !== false) {
    pages.push({ key: 'back-index', label: 'Back Index', svg: renderAlbumBackIndexSVG59(opts) });
  }
  return { format: fmt, pages };
}

function renderStickerAlbumPanel59(area, s) {
  area.innerHTML = `
    <div class="album59-wrap">
      <div class="album59-controls">
        <h3 class="pressHeading64" data-seal="集">${pickLocaleLabel(['Sticker album','シール図鑑','貼紙圖鑑','贴纸图鉴','스티커 도감','อัลบั้มสติกเกอร์'])}</h3>
        <div class="album59-row">
          <label>Format <select id="albFmt59">${Object.entries(STICKER_ALBUM_FORMATS59).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select></label>
          <label>Theme <select id="albTheme59">${Object.entries(STICKER_ALBUM_THEMES59).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select></label>
          <label>Mode <select id="albMode59"><option value="filled">Filled Collector Preview</option><option value="paste-in">Empty Paste-In Sticker Book</option></select></label>
        </div>
        <div class="album59-row">
          <label>Album Title <input id="albTitle59" class="folio-field" value="${escXml((card && card.seriesTitle) || (s && s.titleText) || 'YŌKAI SEAL ALBUM')}"></label>
          <label>Volume <input id="albVol59" class="folio-field" value="VOL. 01" style="max-width:110px"></label>
          <label>JP Subtitle <input id="albJpSub59" class="folio-field" value="シール図鑑・公式コレクション帳"></label>
        </div>
        <div class="labTools">
          <label><input id="albCover59" type="checkbox" checked> Front cover</label>
          <label><input id="albIndex59" type="checkbox" checked> Back index</label>
          <label><input id="albLore59" type="checkbox" checked> Slot captions</label>
          <label><input id="albPunch59" type="checkbox" checked> Binder holes</label>
          <label><input id="albSecrets59" type="checkbox" checked> Hide secrets</label>
        </div>
        <div class="labTools">
          <button type="button" id="albPrev59"><span class="yabane prev" aria-hidden="true"></span> Prev</button>
          <span id="albPageLbl59" class="album59-page-lbl">Page 1 / 1</span>
          <button type="button" id="albNext59">Next <span class="yabane" aria-hidden="true"></span></button>
          <button type="button" id="albExpSvg59">Page SVG</button>
          <button type="button" id="albExpPng59">Page PNG</button>
          <button type="button" id="albExpPdf59" class="primary">Full Album PDF</button>
          <button type="button" id="albExpZip59">All Pages ZIP</button>
        </div>
      </div>
      <div id="albPreview59" class="album59-preview"></div>
    </div>`;

  let curPageIdx = 0;
  let lastBuild = null;

  const readOpts = () => ({
    format: labEl('albFmt59').value,
    theme: labEl('albTheme59').value,
    fillMode: labEl('albMode59').value,
    title: labEl('albTitle59').value.trim(),
    volume: labEl('albVol59').value.trim(),
    jpSubtitle: labEl('albJpSub59').value.trim(),
    includeCover: Boolean(labEl('albCover59').checked),
    includeIndex: Boolean(labEl('albIndex59').checked),
    showLore: Boolean(labEl('albLore59').checked),
    showPunch: Boolean(labEl('albPunch59').checked),
    hideSecrets: Boolean(labEl('albSecrets59').checked),
  });

  const updateFormats = mountAlbumGallery65(labEl('albFmt59'), STICKER_ALBUM_FORMATS59);
  const redraw = () => {
    updateFormats();
    lastBuild = generateStickerAlbumPages59(readOpts());
    if (curPageIdx >= lastBuild.pages.length) curPageIdx = lastBuild.pages.length - 1;
    if (curPageIdx < 0) curPageIdx = 0;
    const pg = lastBuild.pages[curPageIdx];
    labEl('albPageLbl59').textContent = `${pg.label} (${curPageIdx + 1} / ${lastBuild.pages.length})`;
    labEl('albPrev59').disabled = curPageIdx <= 0;
    labEl('albNext59').disabled = curPageIdx >= lastBuild.pages.length - 1;
    labEl('albPreview59').innerHTML = pg.svg;
  };

  area.querySelector('.album59-controls').oninput = redraw;
  area.querySelector('.album59-controls').onchange = redraw;
  labEl('albPrev59').onclick = () => { curPageIdx = Math.max(0, curPageIdx - 1); redraw(); };
  labEl('albNext59').onclick = () => { curPageIdx = Math.min((lastBuild?.pages.length || 1) - 1, curPageIdx + 1); redraw(); };

  const slugBase = () => {
    const raw = labEl('albTitle59').value.trim() || 'sticker_album';
    return typeof sanitizeFilenameSlug === 'function' ? sanitizeFilenameSlug(raw, 'sticker_album') : 'sticker_album';
  };

  labEl('albExpSvg59').onclick = () => {
    if (!lastBuild) return;
    const pg = lastBuild.pages[curPageIdx];
    downloadBlob(new Blob([pg.svg], { type: 'image/svg+xml;charset=utf-8' }), `${slugBase()}_${pg.key}.svg`);
    toast(`Exported ${pg.label} SVG`);
  };

  labEl('albExpPng59').onclick = async () => {
    if (!lastBuild) return;
    const pg = lastBuild.pages[curPageIdx];
    const fmt = lastBuild.format;
    const pxW = Math.round((fmt.wMm / 25.4) * 300);
    const pxH = Math.round((fmt.hMm / 25.4) * 300);
    const blob = await svgToPngBlob(pg.svg, pxW, pxH);
    downloadBlob(blob, `${slugBase()}_${pg.key}_300dpi.png`);
    toast(`Exported ${pg.label} PNG (300 DPI)`);
  };

  labEl('albExpPdf59').onclick = async () => {
    const btn = labEl('albExpPdf59');
    btn.disabled = true;
    try {
      await ensureLib('PDFLib', 'vendor/pdf-lib.min.js');
      if (typeof PDFLib === 'undefined') throw new Error('PDF-Lib unavailable');
      const build = generateStickerAlbumPages59(readOpts());
      const pdf = await PDFLib.PDFDocument.create();
      const pxW = Math.round((build.format.wMm / 25.4) * 200);
      const pxH = Math.round((build.format.hMm / 25.4) * 200);
      const ptW = (build.format.wMm * 72) / 25.4;
      const ptH = (build.format.hMm * 72) / 25.4;
      for (const pg of build.pages) {
        const pngBlob = await svgToPngBlob(pg.svg, pxW, pxH);
        const img = await pdf.embedPng(await pngBlob.arrayBuffer());
        pdf.addPage([ptW, ptH]).drawImage(img, { x: 0, y: 0, width: ptW, height: ptH });
      }
      const pdfBytes = await pdf.save();
      downloadBlob(new Blob([pdfBytes], { type: 'application/pdf' }), `${slugBase()}_Sticker_Album.pdf`);
      toast(`Exported ${build.pages.length}-page Sticker Album PDF`);
    } catch (err) {
      showLabError(err);
    } finally {
      btn.disabled = false;
    }
  };

  labEl('albExpZip59').onclick = async () => {
    const btn = labEl('albExpZip59');
    btn.disabled = true;
    try {
      await ensureLib('JSZip', 'vendor/jszip.min.js');
      if (typeof JSZip === 'undefined') throw new Error('JSZip unavailable');
      const build = generateStickerAlbumPages59(readOpts());
      const zip = new JSZip();
      const used = new Set();
      const base = slugBase();
      for (const pg of build.pages) {
        zip.file(makeUniqueZipPath(used, `${base}_${pg.key}.svg`), pg.svg);
      }
      zip.file(
        makeUniqueZipPath(used, `${base}_album_manifest.json`),
        JSON.stringify({ title: labEl('albTitle59').value.trim(), format: build.format.label, pages: build.pages.map((p) => p.label) }, null, 2)
      );
      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(blob, `${base}_Sticker_Album_Pages.zip`);
      toast(`Exported ${build.pages.length} album pages ZIP`);
    } catch (err) {
      showLabError(err);
    } finally {
      btn.disabled = false;
    }
  };

  redraw();
}
