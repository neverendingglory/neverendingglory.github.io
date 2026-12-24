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
 <div class="labActions"><span id="labChoice" aria-live="polite"></span><button id="exportContactSheet">${pickLocaleLabel(LAB_I18N_WORDS.get('Contact sheet PNG'))}</button><button id="labAll">${pickLocaleLabel(LAB_I18N_WORDS.get('Apply to series'))}</button><button id="labApply" class="primary"></button></div><div class="labGrid"></div>`;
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
    apply.textContent = multi ? append : pickLocaleLabel(LAB_I18N_WORDS.get('Apply to plate'));
    all.hidden = multi;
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
