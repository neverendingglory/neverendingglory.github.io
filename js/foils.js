'use strict';
// simulated prism, leaf, and holo stocks (keys stay in catalogue order so finish numbers don't drift)
// shiny enough to distract a kaiju mid-rampage in ginza
const FOIL_STOCK_NAMES = {
  diamond38: 'Diamond facets',
  grid38: 'Laser lattice',
  leaf38: 'Gold leaf',
  silver38: 'Silver leaf',
  pearl38: 'Iridescent pearl',
  wave38: 'Embossed waves',
  star38: 'Star prism',
  glass38: 'Stained glass',
  fan38: 'Fan prism (Ōgi)',
  faninv38: 'Inverted fan prism',
  blackprism38: 'Black prism (Kuro)',
  angel38: 'Angel aluminum',
  emboss38: 'Embossed metal',
  omamori38: 'Tinted clear film',
  satinGold: 'Satin gold',
  satinSilver: 'Satin silver',
  kirikane: 'Kirikane gold lattice',
  raden: 'Raden cherry blossom',
};
const FOIL_REFLECTION_PROFILES = {
  kirikane: ['#000000','#56370d','#efbc53','#fff4ba','#c9801c','#000000'],
  raden: ['#000000','#235466','#93e5d8','#f5d4f0','#968ded','#000000'],
  leaf38: ['#000000', '#4b2603', '#df9029', '#fff5ba', '#cf741a', '#000000'],
  silver38: ['#000000', '#475268', '#edf6ff', '#909aab', '#000000'],
  pearl38: ['#000000', '#a6f4fa', '#ffd6ee', '#f9f3d1', '#b1c6ff', '#000000'],
  wave38: ['#000000', '#124a68', '#61e5dd', '#e1f5ff', '#12648a', '#000000'],
  blackprism38: ['#000000', '#161124', '#6d39c9', '#25d6e8', '#ffd966', '#e83b6e', '#14111c', '#000000'],
  angel38: ['#000000', '#7ca9d6', '#eef7ff', '#fce6f4', '#b8d7f0', '#000000'],
  emboss38: ['#000000', '#5a310d', '#c9882c', '#ffe99e', '#99531c', '#000000'],
  omamori38: ['#000000', '#d4f3ff', '#fff2c4', '#ffffff', '#b8e8f5', '#000000'],
};
function resolveFoilCentreLift(key, value) {
  const defaults = {
    star38: 68,
    grid38: 68,
    glass38: 55,
    diamond38: 35,
    wave38: 38,
    leaf38: 28,
    silver38: 22,
    pearl38: 12,
    fan38: 42,
    faninv38: 42,
    blackprism38: 22,
    angel38: 18,
    emboss38: 24,
    omamori38: 8,
    kirikane: 12,
    raden: 6,
  };
  const fallback = Object.hasOwn(defaults, key) ? defaults[key] : 20;
  return value == null ? fallback : clampNumber(value, 0, 100, fallback);
}
function renderFoilStockSvg(prefix, key, value) {
  const id = prefix + 'stock38',
    ribbon = ['#8168d0', '#48d0ed', '#acfff1', '#fff7b5', '#ffabb8', '#c080e2', '#6666af'];
  let seed = 31963;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stops = (colors) =>
    colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('');
  const fill = (suffix, opacity = 1) =>
    `<rect width="1000" height="1000" fill="url(#${id + suffix})" opacity="${opacity}"/>`;
  let base = ribbon,
    texture = '',
    size = 160,
    opacity = 1,
    baseOp = 1,
    sheenOp = 0.26,
    extra = '';
  if (key === 'kirikane') {
    // Paired strips of cut leaf and four lozenges on an indigo ground.
    base = ['#0d2036','#254765','#10283e','#1b4355','#101d33'];
    size = 160;
    sheenOp = .12;
    extra = `<linearGradient id="${id}leaf" x2=".82" y2=".58">${stops(['#aa691b','#ebc468','#fff3b6','#c28a32','#ffda7c'])}</linearGradient>`;
    texture = `<path d="M0 80L80 0L160 80L80 160Z M9 80L80 9L151 80L80 151Z"
      fill="none" stroke="url(#${id}leaf)" stroke-width="2.5"/>
      <path d="M0 0H18L0 18Z M160 0H142L160 18Z M0 160H18L0 142Z M160 160H142L160 142Z" fill="#dfb458"/>`;
    for (let i=0;i<4;i++) {
      texture += `<g transform="translate(80 80) rotate(${i*90})">
        <path d="M0-60L18-32L0-5L-18-32Z M0-51L-12-32L0-13L12-32Z M0-43L7-32L0-21L-7-32Z"
          fill-rule="evenodd" fill="url(#${id}leaf)"/>
        <path d="M7-7L22-29L29-22Z" fill="#ffdfa0"/></g>`;
    }
  } else if (key === 'raden') {
    // Notched shell petals and scattered chips set into black lacquer.
    base = ['#080e16','#182131','#100f1d','#12262c','#080d19'];
    size = 256;
    sheenOp = .08;
    extra = `<linearGradient id="${id}shell" x2=".72" y2="1">${stops(['#598fab','#b7fae0','#fff4d6','#e8bce7','#9084cc','#68c9cd'])}</linearGradient>`;
    for (const [x,y,angle,scale] of [[64,64,12,1],[192,192,-15,.8]]) {
      texture += `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" fill="url(#${id}shell)">`;
      for (let i=0;i<5;i++) {
        texture += `<path transform="rotate(${i*72})" d="M0-8C-15-17-27-44-6-54L0-46L6-54C27-44 15-17 0-8Z"/>`;
      }
      texture += '<circle r="5" fill="#f4d097"/></g>';
    }
    for (let i=0;i<95;i++) {
      const x=Math.round(6+244*random()), y=Math.round(6+244*random());
      if (Math.hypot(x-64,y-64)<59 || Math.hypot(x-192,y-192)<48) continue;
      texture += `<path transform="translate(${x} ${y}) rotate(${i*137%360}) scale(${(.35+random()*.65).toFixed(2)})" d="M-4-2L2-4L4 1L-2 4Z" fill="url(#${id}shell)"/>`;
    }
  } else if (key === 'satinGold' || key === 'satinSilver') {
      // Broad, soft reflection without the brushed lines or prism pattern.
      base = key === 'satinGold'
        ? ['#b88029','#e9bd57','#ffea9d','#e9bd56','#bc8733']
        : ['#868996','#c9cdd3','#f4f4f1','#c2c6ce','#9498a5'];
      sheenOp = 0.06;
    } else if (key === 'diamond38') {
    for (let i = 0; i < 4; i++)
      texture += `<g transform="rotate(${90 * i} 80 80)"><path d="M0 0H80L80 80Z" fill="${['#6253c9', '#61fbea', '#fb8388', '#87c4ff'][i]}" opacity=".47"/><path d="M80 0H160L80 80Z" fill="${i % 2 ? '#fff' : '#312477'}" opacity=".28"/><path d="M0 0L80 80V0" fill="none" stroke="#fff" opacity=".5" stroke-width="2"/></g>`;
  } else if (key === 'grid38') {
    base = ['#14173a', '#133d55', '#392055', '#16142f'];
    size = 100;
    extra = `<linearGradient id="${id}line" x2="1" y2=".35">${stops(ribbon)}</linearGradient>`;
    for (const angle of [0, 90])
      for (let i = 0; i < 5; i++)
        texture += `<path transform="rotate(${angle} 50 50)" d="M0 ${i * 20 + 2}l100 1" stroke="url(#${id}line)" stroke-width="${i ? 1.4 : 4}" opacity="${i ? 0.52 : 1}"/>`;
    texture += '<path fill="#fff" d="M50 31L53 47L69 50L53 53L50 69L47 53L31 50L47 47Z"/>';
  } else if (key === 'leaf38' || key === 'silver38') {
    const gold = key === 'leaf38';
    base = gold
      ? ['#75400e', '#ecb74e', '#ffe995', '#b36a19', '#ffdf71', '#98521e']
      : ['#52566a', '#c4cbd4', '#f9fafc', '#808697', '#e7edf4', '#656674'];
    size = 340;
    for (let i = 0; i < 245; i++) {
      const x = Math.floor(random() * size),
        y = Math.floor(random() * size),
        r = 2 + Math.floor(random() * 18);
      texture += `<path d="M0 0l${r} -3 4 ${r} -9 3Z" fill="${random() < 0.5 ? '#fff' : base[0]}" transform="translate(${x} ${y}) rotate(${Math.floor(random() * 360)})" opacity="${(0.1 + random() * 0.32).toFixed(2)}"/>`;
    }
    texture +=
      '<path d="M0 170L96 164L181 174L340 170M178 0L168 66L181 174L176 286L178 340" fill="none" stroke="#332618" opacity=".18" stroke-width="2"/>';
  } else if (key === 'pearl38') {
    base = ['#a4b2d7', '#f8e6f2', '#c5f3f0', '#fff4dd', '#d4ccf5', '#92b6ce'];
    size = 1000;
    for (const [i, x, y, color] of [
      [0, 140, 230, '#fffafa'],
      [1, 780, 220, '#fcbbde'],
      [2, 290, 830, '#6ce2de'],
      [3, 710, 680, '#fffef6'],
    ]) {
      extra += `<radialGradient id="${id}p${i}" cx="${x / 1000}" cy="${y / 1000}" r=".57"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
      texture += fill('p' + i, 0.79);
    }
  } else if (key === 'wave38') {
    base = ['#0c3359', '#2698a6', '#b7ffe7', '#378595', '#173664'];
    size = 160;
    for (const [x, y] of [
      [0, 80],
      [160, 80],
      [80, 160],
      [0, 240],
      [160, 240],
    ]) {
      for (const r of [75, 57, 39, 21]) {
        const d = `M${x - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0`;
        texture += `<path d="${d}" stroke="#072844" stroke-width="7" fill="none" opacity=".49"/><path d="${d}" transform="translate(0 -4)" stroke="#d9ffff" stroke-width="4" fill="none" opacity=".8"/>`;
      }
    }
  } else if (key === 'star38') {
    base = ['#171634', '#43458a', '#693882', '#193358', '#27173d'];
    size = 200;
    for (const [x, y, r] of [
      [55, 57, 49],
      [150, 147, 36],
      [157, 41, 14],
      [42, 157, 19],
    ]) {
      for (let i = 0; i < 10; i++)
        texture += `<path transform="translate(${x} ${y}) scale(${r / 50}) rotate(${i * 36})" d="${i % 2 ? 'M0 0L0 -21L29.39 -40.45Z' : 'M0 0L0 -50L12.34 -16.99Z'}" fill="${ribbon[i % 7]}"/>`;
    }
    for (let i = 0; i < 45; i++)
      texture += `<circle cx="${Math.floor(random() * 200)}" cy="${Math.floor(random() * 200)}" r="1.7" fill="#fff"/>`;
  } else if (key === 'fan38' || key === 'faninv38') {
    // Classic Bikkuriman Ōgi (Fan Prism) & Gyakusen (Inverted Fan Prism)
    size = 180;
    opacity = 0.94;
    const fanCols = ['#ff5f87', '#ffd666', '#69f0ae', '#40d9ff', '#9c78ff', '#ff98c8'];
    let fanG = '';
    for (const [cx, cy] of [
      [0, 90],
      [180, 90],
      [90, 180],
      [0, 270],
      [180, 270],
    ]) {
      for (let s = 0; s < 6; s++) {
        const a0 = Math.PI + (s / 6) * Math.PI;
        const a1 = Math.PI + ((s + 1) / 6) * Math.PI;
        const rOut = 88;
        const x0 = (cx + Math.cos(a0) * rOut).toFixed(1);
        const y0 = (cy + Math.sin(a0) * rOut).toFixed(1);
        const x1 = (cx + Math.cos(a1) * rOut).toFixed(1);
        const y1 = (cy + Math.sin(a1) * rOut).toFixed(1);
        fanG += `<path d="M${cx} ${cy}L${x0} ${y0}A${rOut} ${rOut} 0 0 1 ${x1} ${y1}Z" fill="${fanCols[s % 6]}" opacity=".56"/>`;
      }
      for (const r of [88, 68, 48, 28]) {
        fanG += `<path d="M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="#ffffff" stroke-width="${r === 88 ? 2.4 : 1.5}" opacity="${r === 88 ? 0.85 : 0.52}"/>`;
      }
      for (let k = 1; k < 6; k++) {
        const ang = Math.PI + (k / 6) * Math.PI;
        fanG += `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(ang) * 88).toFixed(1)}" y2="${(cy + Math.sin(ang) * 88).toFixed(1)}" stroke="#ffffff" stroke-width="1.2" opacity=".48"/>`;
      }
    }
    texture = key === 'faninv38' ? `<g transform="translate(0 180) scale(1 -1)">${fanG}</g>` : fanG;
  } else if (key === 'blackprism38') {
    // Black Prism (Kuro Prism): prismatic facets flashing out of obsidian charcoal
    base = ['#090a10', '#161423', '#101622', '#1c1224', '#0b0c12'];
    size = 120;
    opacity = 0.92;
    const glint = ['#7a4bff', '#26e2f5', '#ffd85c', '#ff4d84', '#50f2a8'];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const x = c * 40,
          y = r * 40;
        const col = glint[(r * 3 + c * 2) % glint.length];
        texture += `<rect x="${x}" y="${y}" width="40" height="40" fill="${col}" opacity="${((r + c) % 2 ? 0.16 : 0.28).toFixed(2)}" stroke="#ffffff" stroke-opacity=".22" stroke-width="1"/>`;
        texture += `<polygon points="${x},${y} ${x + 40},${y} ${x + 20},${y + 20}" fill="#ffffff" opacity="${((r + c) % 3 === 0 ? 0.22 : 0.08).toFixed(2)}"/>`;
        texture += `<polygon points="${x},${y + 40} ${x + 40},${y + 40} ${x + 20},${y + 20}" fill="#000000" opacity=".42"/>`;
      }
    }
  } else if (key === 'angel38') {
    // Angel Aluminum (Tenshi Alumi): smooth satin tinted metallic foil
    base = ['#a9c4de', '#e8f3fc', '#f8e6f0', '#cfe2f3', '#9db8d4', '#eef5fb'];
    size = 120;
    opacity = 0.65;
    for (let y = 0; y < 120; y += 4) {
      texture += `<line x1="0" y1="${y}" x2="120" y2="${y}" stroke="${y % 8 === 0 ? '#ffffff' : '#6a829e'}" stroke-width="1.2" opacity="${y % 8 === 0 ? 0.34 : 0.12}"/>`;
    }
    extra = `<radialGradient id="${id}angGlow" cx=".28" cy=".24" r=".72"><stop stop-color="#ffffff" stop-opacity=".75"/><stop offset=".6" stop-color="#dceeff" stop-opacity=".18"/><stop offset="1" stop-color="#7c98b8" stop-opacity="0"/></radialGradient>`;
    sheenOp = 0.36;
  } else if (key === 'emboss38') {
    // Embossed Metal: pebbled antique gold & copper dimples
    base = ['#6e3f12', '#c88b32', '#f7dd88', '#a6641d', '#dfb054', '#703e12'];
    size = 96;
    opacity = 0.88;
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 6; col++) {
        const cx = col * 16 + (row % 2 ? 8 : 0) + 4;
        const cy = row * 16 + 8;
        texture += `<circle cx="${cx}" cy="${cy}" r="6.2" fill="#4f2908" opacity=".42"/><circle cx="${cx - 1.2}" cy="${cy - 1.2}" r="5.2" fill="#ffefad" opacity=".48"/><circle cx="${cx}" cy="${cy}" r="4.2" fill="#b87622" opacity=".32"/>`;
      }
    }
  } else if (key === 'omamori38') {
    // Tinted Clear Omamori Film: translucent warm-amber / ice-cyan clear vinyl
    base = ['#d4f4ff', '#fff0c2', '#e8f7ff', '#ffe2ec', '#c9eef7'];
    baseOp = 0.44;
    opacity = 0.56;
    size = 200;
    texture =
      '<path d="M-40 200L200 -40M60 240L240 60" stroke="#ffffff" stroke-width="26" opacity=".42"/>' +
      '<path d="M-20 120L120 -20M110 220L220 110" stroke="#ffffff" stroke-width="9" opacity=".55"/>';
    sheenOp = 0.32;
  } else {
    size = 320;
    opacity = 0.77;
    const point = (i, j) => [
      i * 64 + (i && i < 5 ? Math.round(42 * random() - 21) : 0),
      j * 64 + (j && j < 5 ? Math.round(42 * random() - 21) : 0),
    ];
    const pts = Array.from({ length: 6 }, (_, i) => Array.from({ length: 6 }, (_, j) => point(i, j)));
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 5; j++) {
        const a = pts[i][j],
          b = pts[i + 1][j],
          c = pts[i + 1][j + 1],
          d = pts[i][j + 1];
        for (const tri of random() < 0.5
          ? [
              [a, b, c],
              [a, c, d],
            ]
          : [
              [a, b, d],
              [b, c, d],
            ])
          texture += `<polygon points="${tri.join(' ')}" fill="${ribbon[Math.floor(random() * 7)]}" stroke="#32285e" stroke-width="3"/>`;
      }
  }
  const lift = resolveFoilCentreLift(key, value) / 100;
  extra += `<radialGradient id="${id}centre" cx=".5" cy=".56" r=".49"><stop stop-color="#fffdf3"/><stop offset=".43" stop-color="#fffdf3" stop-opacity=".92"/><stop offset="1" stop-color="#fffdf3" stop-opacity="0"/></radialGradient>`;
  const angExtra = key === 'angel38' ? fill('angGlow', 0.8) : '';
  return `<g id="${prefix}backdrop"  data-stock38="${key}"><defs><linearGradient id="${id}base" x2=".85" y2=".59">${stops(base)}</linearGradient>${extra}<pattern id="${id}pattern" width="${size}" height="${size}" patternUnits="userSpaceOnUse">${texture}</pattern></defs>${fill('base', baseOp)}${angExtra}${fill('pattern', opacity)}${fill('centre', lift)}<rect width="1000" height="1000" fill="url(#${prefix}holoSheen)" opacity="${sheenOp}"/></g>`;
}

async function renderFoilComparePanel(area, s, proposedStock) {
  const idx = ui.activeIdx,
    t = (...terms) => pickLocaleLabel(terms);
  const choices = labOptions('sHoloStyle').filter(
    (o) => o.value !== 'custom21' || getArtAsset(s.foilAsset21)
  );
  const first = choices.some(o => o.value === proposedStock) ? proposedStock :
    s.backdrop === 'holo' && choices.some((o) => o.value === s.holoStyle) ? s.holoStyle : 'diamond38';
  const sides = ['A', 'B'];
  area.innerHTML = `<div class="renderFoilComparePanel">
 <div class="labTools">
 <label><input type="checkbox" id="card38"> ${t('On card', '台紙に表示', '顯示底卡', '显示底卡', '카드 보기', 'บนการ์ด')}</label>
 <label><input type="checkbox" id="white38" checked> ${t('Spot white', '白版', '白墨', '白墨', '백색 잉크', 'หมึกขาว')}</label>
 <label><input type="checkbox" id="tilt38" checked> ${t('Tilt', '傾き', '傾斜', '倾斜', '기울기', 'เอียง')}</label>
 <button id="reset38">${t('Reset light', '光をリセット', '重設光線', '重置光线', '조명 초기화', 'รีเซ็ตแสง')}</button>
 <button id="foilComparePair" disabled>PNG · A + B</button></div>
 <div class="foilComparePair">${sides.map((a) => `<div><label>${a} <select id="stock${a}38"></select></label><canvas width="800" height="800" aria-label="${a}"></canvas><label class="resolveFoilCentreLift">${t('Centre light', '中央の明るさ', '中心亮度', '中心亮度', '중앙 밝기', 'ความสว่างกลาง')}${makeLabRange('lift' + a + '38', 0, 100, 0)}<output></output></label><button class="primary" id="use${a}38" disabled>${pickLocaleLabel(LAB_I18N_WORDS.get('Apply to this design'))} · ${a}</button></div>`).join('')}</div>
 <label class="foilAngleRow">${t('Light angle', '光の角度', '光線角度', '光线角度', '조명 각도', 'มุมแสง')} ${makeLabRange('foilAngleRow', 0, 360, 30)} <output></output></label>
 <p role="status"></p></div>`;
  const el = (k) => area.querySelector('#' + k + '38'),
    canvases = [...area.querySelectorAll('canvas')],
    status = area.querySelector('p');
  const angle = area.querySelector('#foilAngleRow'),
    views = [],
    revision = [0, 0];
  const help = t(
    'Drag either preview to move both lights. Only the chosen stock is applied.',
    '片方をドラッグすると両方の光が動きます。選んだ箔だけが適用されます。',
    '拖曳任一預覽同步調光。僅套用選取的箔材。',
    '拖动任一预览同步调光。仅应用选中的箔材。',
    '한쪽을 드래그해 양쪽 조명을 조절하세요. 선택한 포일만 적용됩니다.',
    'ลากภาพใดก็ได้เพื่อปรับแสงทั้งสองภาพ ใช้เฉพาะฟอยล์ที่เลือก'
  );
  const pick = (i) => el('stock' + sides[i]);
  const slider = (i) => el('lift' + sides[i]);
  const model = (key, i = 0) => ({ ...s, backdrop: 'holo', holoStyle: key, foilLift38: +slider(i).value });
  // Compare both stocks under the active plate's light without changing its stored setting.
  const commonLift = resolveFoilCentreLift(first, first === s.holoStyle ? s.foilLift38 : null);
  const timers = [];
  function setLift(i) {
    const key = pick(i).value,
      input = slider(i);
    input.disabled = !Object.hasOwn(FOIL_STOCK_NAMES, key);
    input.value = input.disabled ? 0 : commonLift;
    input.nextElementSibling.textContent = input.disabled ? '—' : input.value + '%';
  }
  let frame = 0;
  function draw() {
    frame = 0;
    if (!angle.isConnected) return;
    area.querySelector('.foilAngleRow output').textContent = angle.value + '°';
    views.forEach((v, i) => {
      if (v)
        drawLitProofCanvas(canvases[i], v, +angle.value / 360, {
          bg: 1,
          view: +el('card').checked,
          tilt: el('tilt').checked,
          white: el('white').checked,
          strength: 0.64,
          gloss: 0.32,
        });
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  for (const n of area.querySelectorAll('input')) n.oninput = schedule;
  el('reset').onclick = () => {
    angle.value = 30;
    sides.forEach((_, i) => {
      clearTimeout(timers[i]);
      setLift(i);
      refresh(i);
    });
    draw();
  };
  for (const [i, canvas] of canvases.entries()) {
    const sel = pick(i);
    choices.forEach((o) => sel.add(new Option(o.name, o.value)));
    sel.value = i ? (first === 'wave38' ? 'pearl38' : 'wave38') : first;
    setLift(i);
    slider(i).disabled = true;
    const drag = (e) => {
      const r = canvas.getBoundingClientRect();
      angle.value = Math.round(
        ((Math.atan2(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) * 180) / Math.PI +
          360) %
          360
      );
      schedule();
    };
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      drag(e);
    };
    canvas.onpointermove = (e) => {
      if (canvas.hasPointerCapture(e.pointerId)) drag(e);
    };
    el('use' + sides[i]).onclick = () => {
      Object.assign(s, {
        backdrop: 'holo',
        holoStyle: sel.value,
        foilLift38: slider(i).disabled ? null : +slider(i).value,
      });
      labSave(sel.selectedOptions[0].text);
    };
    sel.disabled = true;
  }
  status.textContent = '…';
  el('reset').disabled = true;
  const initialLift = slider(0).value;
  const base = await renderLightTableLayers(idx, 800, true, model(first));
  if (!angle.isConnected) return;
  views.push(base, null);
  async function refresh(i) {
    const token = ++revision[i],
      sel = pick(i),
      key = sel.value,
      canvas = canvases[i];
    const use = el('use' + sides[i]);
    use.disabled = area.querySelector('#foilComparePair').disabled = true;
    views[i] = null;
    canvas.style.opacity = '.35';
    try {
      const image =
        key === first && slider(i).value === initialLift
          ? base.base
          : await renderStickerCanvas(model(key, i), 800, true);
      if (token !== revision[i] || !angle.isConnected) return;
      views[i] = { ...base, finish: key, base: image };
      canvas.style.opacity = '1';
      use.disabled = false;
      area.querySelector('#foilComparePair').disabled = !views.every(Boolean);
      status.textContent = help;
      draw();
    } catch (e) {
      if (token === revision[i]) status.textContent = e.message;
    }
  }
  sides.forEach((a, i) => {
    pick(i).disabled = false;
    setLift(i);
    pick(i).onchange = () => {
      clearTimeout(timers[i]);
      setLift(i);
      refresh(i);
    };
    slider(i).oninput = () => {
      slider(i).nextElementSibling.textContent = slider(i).value + '%';
      revision[i]++;
      views[i] = null;
      el('use' + a).disabled = area.querySelector('#foilComparePair').disabled = true;
      clearTimeout(timers[i]);
      timers[i] = setTimeout(() => {
        if (angle.isConnected) refresh(i);
      }, 115);
    };
  });
  el('reset').disabled = false;
  el('useA').disabled = false;
  area.querySelector('#foilComparePair').onclick = async () => {
    draw();
    const out = createCanvas(1660, 910),
      g = out.getContext('2d');
    g.fillStyle = '#17161a';
    g.fillRect(0, 0, out.width, out.height);
    const labels = sides.map((a, i) => a + '   /   ' + pick(i).selectedOptions[0].text);
    canvases.forEach((c, i) => g.drawImage(c, 20 + i * 820, 20));
    const degrees = angle.value;
    await document.fonts.load('24px "Dela Gothic One"', labels.join(''));
    g.fillStyle = '#fff3d5';
    g.font = 'bold 26px Montserrat, Dela Gothic One, sans-serif';
    labels.forEach((v, i) => g.fillText(v, 38 + i * 820, 873, 620));
    g.fillStyle = '#f1bd68';
    g.textAlign = 'right';
    g.fillText(degrees + '°', 1614, 873);
    downloadBlob(await exportLitCanvasPng(out), pressName(s, idx) + '_foil_AB.png');
  };
  await refresh(1);
}
