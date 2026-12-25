'use strict';
// 30 traditional pattern names across 6 languages (rows 29-30 are card-only)
// machine keys stay stable so old json saves don't turn into hedorah sludge
const PATTERN_CATALOG_TSV = `raimon|Raimon|Key fret|雷紋|らいもん|雷紋|雷纹|뇌문|ลายสายฟ้าก้นหอย
kikko|Bishamon Kikkō|Linked hexagons|毘沙門亀甲|びしゃもんきっこう|毘沙門龜甲|毗沙门龟甲|비사문 귀갑|ลายกระดองเต่าบิชามอน
sayagata|Sayagata|Interlocking fret|紗綾形|さやがた|紗綾形|纱绫形|사야가타|ลายซายางาตะ
asanoha|Asanoha|Hemp leaf|麻の葉|あさのは|麻葉紋|麻叶纹|삼잎|ลายใบกัญชง
shippo|Shippō|Linked circles|七宝繋ぎ|しっぽうつなぎ|七寶連環|七宝连环|칠보 연결무늬|ลายวงกลมซ้อน
tatewaku|Tatewaku|Rising steam|立涌|たてわく|立涌紋|立涌纹|피어오르는 김|ลายไอน้ำ
hanabishi|Hanabishi|Floral diamond|花菱|はなびし|花菱紋|花菱纹|꽃마름모|ลายดอกไม้ข้าวหลามตัด
kakutsunagi|Kaku-tsunagi|Linked squares|角繋ぎ|かくつなぎ|方形連紋|方形连纹|사각 연결무늬|ลายสี่เหลี่ยมต่อเนื่อง
meiji|Meiji-gumo|Cloud scroll|明治雲|めいじぐも|明治雲紋|明治云纹|메이지 구름|ลายเมฆเมจิ
seigaiha|Seigaiha|Ocean waves|青海波|せいがいは|青海波|青海波|바다 물결|ลายคลื่นทะเล
uroko|Uroko|Scales|鱗|うろこ|鱗片|鳞片|비늘|เกล็ด
ichimatsu|Ichimatsu|Checks|市松|いちまつ|棋盤格|棋盘格|바둑판|ตารางหมากรุก
yagasuri|Yagasuri|Arrow feathers|矢絣|やがすり|箭羽紋|箭羽纹|화살깃|ขนนกลูกศร
kagome|Kagome|Basket weave|籠目|かごめ|籠目紋|笼目纹|바구니 짜임|ลายสานตะกร้า
ajiro|Ajiro|Woven bamboo|網代|あじろ|竹編紋|竹编纹|대나무 짜임|ลายสานไม้ไผ่
karakusa|Karakusa|Vines|唐草|からくさ|唐草紋|唐草纹|덩굴|เถาวัลย์
koiji|Kōshi|Lattice|格子|こうし|格子紋|格子纹|격자|ตาราง
kumo|Kumo|Clouds|雲|くも|雲朵|云朵|구름|เมฆ
eye20|Medama|Eyes|目玉|めだま|眼睛|眼睛|눈알|ดวงตา
teeth20|Kiba|Fangs|牙|きば|獠牙|獠牙|송곳니|เขี้ยว
bone20|Hone|Bones|骨|ほね|骨頭|骨头|뼈|กระดูก
web20|Kumo no su|Spiderweb|蜘蛛の巣|くものす|蜘蛛網|蜘蛛网|거미줄|ใยแมงมุม
ooze20|Nen'eki|Ooze|粘液|ねんえき|黏液|黏液|점액|เมือก
fire20|Onibi|Ghost flames|鬼火|おにび|鬼火|鬼火|도깨비불|ไฟผี
tentacle20|Shokushu|Tentacles|触手|しょくしゅ|觸手|触手|촉수|หนวด
bolt20|Inazuma|Lightning|稲妻|いなずま|閃電|闪电|번개|สายฟ้า
skull20|Dokuro|Skulls|髑髏|どくろ|骷髏|骷髅|해골|กะโหลก
bat20|Kōmori|Bats|蝙蝠|こうもり|蝙蝠|蝙蝠|박쥐|ค้างคาว
yoroke|Yoroke-jima|Wavy stripes|よろけ縞|よろけじま|波狀條紋|波状条纹|물결 줄무늬|ลายเส้นคลื่น
blotted47|Kasumi|Cloud breaks|霞|かすみ|雲霞|云霞|안개|หมอก`
  .split('\n')
  .map((line, i) => {
    const [key, roman, en, jp, kana, ...others] = line.split('|');
    const number = String(i + 1).padStart(2, '0');
    return {
      key,
      number,
      labels: [roman + ' · ' + en + ' (' + jp + ')', jp + '（' + kana + '）', ...others],
    };
  });
const PATTERN_CATALOG_MAP = new Map(PATTERN_CATALOG_TSV.map((p) => [p.key, p]));
const pickLocaleLabel = (labels) => labels[Math.max(0, STUDIO_LANGS.indexOf(studioLang))];
function formatPatternLabel(key) {
  const p = PATTERN_CATALOG_MAP.get(key);
  return p ? p.number + '. ' + pickLocaleLabel(p.labels) : '';
}
function localizePatternSelect(el) {
  const special = el.id === 'sCornerStyle' ? 'match' : el.id === 'cPattern' ? 'none' : '';
  const count = el.id === 'cPattern' ? 30 : 28;
  const keys = PATTERN_CATALOG_TSV.slice(0, count).map((p) => p.key);
  if (special) keys.unshift(special);
  if (el.options.length !== keys.length || keys.some((k, i) => k !== el.options[i].value)) {
    const saved = el.value;
    el.replaceChildren(...keys.map((key) => new Option('', key)));
    if (keys.includes(saved)) el.value = saved;
  }
  for (const opt of el.options) {
    const name =
      opt.value === 'match'
        ? tUi('Match Border Style')
        : opt.value === 'none'
          ? pickLocaleLabel(['No pattern', '無地', '無圖案', '无图案', '무늬 없음', 'ไม่มีลาย'])
          : formatPatternLabel(opt.value);
    if (opt.textContent !== name) opt.textContent = name;
  }
}
function syncAllPatternMenus() {
  for (const id of ['sBorderStyle', 'sCornerStyle', 'cPattern', 'motifPicker']) {
    const el = document.getElementById(id);
    if (el) localizePatternSelect(el);
  }
}
const EXTRA_SURFACE_LABELS = `Fractured opal|砕けたオパール|碎蛋白石|碎蛋白石|오팔 조각|โอปอลแตก
Spun silver|銀の同心円|銀色同心圓|银色同心圆|은빛 동심원|วงกลมสีเงิน
Oil slick|油膜|油膜|油膜|기름막|คราบน้ำมัน
Dragon scales|龍の鱗|龍鱗|龙鳞|용 비늘|เกล็ดมังกร
Gold confetti|金の紙吹雪|金色紙屑|金色纸屑|금빛 색종이|กระดาษโปรยสีทอง
Aurora|オーロラ|極光|极光|오로라|แสงเหนือ
Micro dots|微細な水玉|微小圓點|微小圆点|미세한 점|จุดเล็ก
Glow in the dark|蓄光|夜光|夜光|야광|เรืองแสง
Diamond facets|ダイヤカット|鑽石切面|钻石切面|다이아몬드 컷|เหลี่ยมเพชร
Laser lattice|レーザー格子|雷射格紋|激光格纹|레이저 격자|ตารางเลเซอร์
Gold leaf|金箔|金箔|金箔|금박|ทองคำเปลว
Silver leaf|銀箔|銀箔|银箔|은박|เงินเปลว
Iridescent pearl|偏光パール|虹彩珍珠|虹彩珍珠|오로라 진주|มุกเหลือบรุ้ง
Embossed waves|青海波の型押し|壓紋青海波|压纹青海波|파도 엠보싱|ลายคลื่นนูน
Star prism|星形プリズム|星形稜鏡|星形棱镜|별 프리즘|ปริซึมดาว
Stained glass|ステンドグラス|彩繪玻璃|彩绘玻璃|스테인드글라스|กระจกสี
Compare foils|箔の比較|比較箔材|比较箔材|포일 비교|เปรียบเทียบฟอยล์
Custom foil|カスタム箔|自訂箔材|自定义箔材|사용자 지정 포일|ฟอยล์กำหนดเอง
Chrysanthemum|菊花形|菊花形|菊花形|국화형|ดอกเบญจมาศ
Manga burst|集中線形|漫畫爆發形|漫画爆发形|만화 폭발형|แฉกแบบมังงะ
Scalloped seal|波縁形|波浪邊|波浪边|물결 테두리|ขอบหยัก
Hexagon|六角形|六角形|六边形|육각형|หกเหลี่ยม
Coffin|棺形|棺形|棺形|관 모양|โลงศพ
Arch|アーチ形|拱形|拱形|아치형|ทรงโค้ง
Fan|扇形|扇形|扇形|부채꼴|พัด
Shrine gate|鳥居形|鳥居形|鸟居形|도리이 모양|เสาโทริอิ
Torn paper|破れ紙風|撕紙邊|撕纸边|찢어진 종이|กระดาษฉีก
Sticker border|シールの枠模様|貼紙邊框圖案|贴纸边框图案|스티커 테두리|ลายกรอบสติกเกอร์
Corner pattern|四隅の模様|角落圖案|边角图案|모서리 무늬|ลายมุม
Card background pattern|台紙の地模様|底卡背景圖案|底卡背景图案|카드 배경 무늬|ลายพื้นหลังการ์ด
Contour cut|輪郭カット|輪廓切割|轮廓切割|윤곽 자르기|ตัดตามขอบ
Add motif|模様を追加|新增圖案|添加图案|무늬 추가|เพิ่มลาย
Import images|画像を読み込む|匯入圖片|导入图片|이미지 가져오기|นำเข้าภาพ
Add text|文字を追加|新增文字|添加文字|글자 추가|เพิ่มข้อความ
Apply layers|レイヤーを適用|套用圖層|应用图层|레이어 적용|ใช้เลเยอร์
Above lettering|文字の前面|文字上方|文字上方|글자 앞|เหนือข้อความ
Over main head|原画の前面|主圖上方|主图上方|원화 앞|เหนือภาพหลัก
Behind main head|原画の背面|主圖下方|主图下方|원화 뒤|หลังภาพหลัก
Search patterns|番号・模様名で検索|搜尋圖案|搜索图案|무늬 검색|ค้นหาลาย
All patterns|すべての模様|所有圖案|所有图案|모든 무늬|ลายทั้งหมด
No matching patterns|該当する模様はありません|找不到圖案|找不到图案|일치하는 무늬 없음|ไม่พบลาย
Classic patterns|伝統模様|傳統圖案|传统图案|전통 무늬|ลายดั้งเดิม
Monster motifs|怪奇模様|怪奇圖案|怪奇图案|괴기 무늬|ลายสัตว์ประหลาด`;
for (const line of EXTRA_SURFACE_LABELS.split('\n')) {
  const row = line.split('|');
  I18N_TEXT_MAP[row[0]] = row.slice(1);
  LAB_I18N_WORDS.set(row[0], row);
}

function renderPatternQuickStrip(key) {
  const ns = 'http://www.w3.org/2000/svg',
    svg = document.createElementNS(ns, 'svg');
  const id = 'strip32-' + ++pressSequence;
  const gold = '#eac568',
    ink = '#29211f';
  svg.setAttribute('viewBox', '0 0 240 42');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'patternQuickStrip');
  svg.innerHTML = `<defs>${buildCutlerPatternDef(id, key, ink, ink, 32, 2)}</defs>
 <rect width="240" height="42" fill="${gold}"/>
 <rect transform="translate(45 5)" width="192" height="32" fill="url(#${id})"/>
 ${buildStickerCornerSVG({ cornerStyle: key, gold, accent: ink }, 1, 40, 0.7, 1)}`;
  return svg;
}
function mountBorderSearchBar(tools, grid, items, sheet) {
  const input = document.createElement('input'),
    groups = document.createElement('select'),
    count = document.createElement('output');
  input.type = 'search';
  input.id = 'borderSearchInput';
  input.placeholder = tUi('Search patterns');
  input.setAttribute('aria-label', input.placeholder);
  groups.id = 'groups32';
  groups.setAttribute('aria-label', tUi('All patterns'));
  ['All patterns', 'Classic patterns', 'Monster motifs'].forEach((k, i) =>
    groups.add(new Option(tUi(k), String(i)))
  );
  const norm = (s) =>
    s
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  const keys = items.map((item, i) =>
    norm(
      PATTERN_CATALOG_MAP.get(item.style.borderStyle).labels.join(' ') +
        (i >= 18 ? ' horror monster 怪奇' : '')
    )
  );
  const update = () => {
    const q = norm(input.value);
    let n = 0;
    items.forEach((item, i) => {
      const p = PATTERN_CATALOG_MAP.get(item.style.borderStyle);
      const match =
        (!q || (/^\d+$/.test(q) ? +p.number === +q : keys[i].includes(q))) &&
        (groups.value === '0' || (groups.value === '1' ? +p.number <= 18 : +p.number > 18));
      grid.children[i].hidden = !match;
      if (match) n++;
    });
    count.textContent = n ? n + ' / ' + items.length : tUi('No matching patterns');
    sheet.disabled = !n;
    if (grid.querySelector('.selected[hidden]')) {
      grid.querySelector('.selected').classList.remove('selected');
      labEl('labChoice').textContent = pickLocaleLabel(
        LAB_I18N_WORDS.get('Choose a design') || [
          'Choose a design',
          'デザインを選択',
          '選擇設計',
          '选择设计',
          '디자인 선택',
          'เลือกแบบ',
        ]
      );
      labEl('labApply').disabled = labEl('labAll').disabled = true;
    }
  };
  input.oninput = groups.onchange = update;
  count.textContent = items.length + ' / ' + items.length;
  const guide = makeLabButton(tUi('Pattern guide PNG'), async () => {
    guide.disabled = true;
    try {
      await exportPatternGuidePng();
    } catch (e) {
      await studioAlert(e.message || 'Export failed', 'Pattern Guide');
    } finally {
      guide.disabled = false;
    }
  });
  guide.id = 'exportPatternGuidePng';
  tools.append(input, groups, count, guide);
}
const syncFoilControlLabels = `Engraving|銅版画|銅版畫|铜版画|동판화|ภาพแกะสลัก
Manga ink|漫画のペン画|漫畫墨線|漫画墨线|만화 펜화|เส้นหมึกมังงะ
Risograph|リソグラフ|孔版印刷|孔版印刷|리소 인쇄|พิมพ์ริโซ
Aged catalogue|古いカタログ風|老舊型錄|老旧图册|빈티지 카탈로그|แคตตาล็อกเก่า
Woodblock|木版画|木版畫|木版画|목판화|ภาพพิมพ์แกะไม้
Red ink stamp|朱印|朱印|朱印|붉은 도장|ตราหมึกแดง
Black stencil|黒のステンシル|黑色鏤印|黑色镂印|검정 스텐실|ลายฉลุสีดำ
Three ink screen print|3色シルク印刷|三色網印|三色丝印|삼색 실크 인쇄|สกรีนสามสี
Negative|ネガ反転|負片|负片|색상 반전|กลับสี
Checker|市松模様|棋盤格|棋盘格|체크무늬|ตารางหมากรุก
Paper|紙|紙|纸|종이|กระดาษ
Green|緑|綠色|绿色|초록|เขียว
Pink|ピンク|粉紅色|粉色|분홍|ชมพู
Card palette|台紙の配色|底卡配色|底卡配色|카드 색상|สีการ์ด
Frame and decorations|枠と装飾|外框與裝飾|外框与装饰|테두리와 장식|กรอบและของตกแต่ง
Header emblem|見出しの紋章|標題徽章|标题徽章|머리말 문장|ตราหัวการ์ด
Hidden emblem|シールの下の紋章|隱藏徽章|隐藏徽章|숨은 문장|ตราที่ซ่อนอยู่
Brand and emblem|ブランド名と紋章|品牌與徽章|品牌与徽章|브랜드와 문장|แบรนด์และตรา
Emblem|紋章|徽章|徽章|문장|ตรา
Woodblock border|木版画風の枠|木版畫風邊框|木版画风边框|목판화 테두리|กรอบภาพพิมพ์ไม้
Border fill|枠の塗り|邊框填色|边框填色|테두리 채우기|สีกรอบ
Sticker shape|シールの形|貼紙形狀|贴纸形状|스티커 모양|รูปทรงสติกเกอร์
Pattern guide PNG|模様見本 PNG|圖案指南 PNG|图案指南 PNG|무늬 안내 PNG|คู่มือลาย PNG
Select a look to preview it on your artwork.|原画に合わせてデザインを選んでください。|選擇設計以預覽效果。|选择设计以预览效果。|디자인을 선택해 미리 보세요.|เลือกแบบเพื่อดูตัวอย่าง
The seal is shown here. Applying a kit also changes the shared backing card.|シールのプレビューです。セットを適用すると共通の台紙も変わります。|此處預覽貼紙，套用時也會變更共用底卡。|此处预览贴纸，应用时也会更改共用底卡。|적용하면 공용 카드도 변경됩니다.|การใช้ชุดจะเปลี่ยนการ์ดร่วมด้วย
Select a stock, then move over your seal on the desk. Transparent exports omit the simulated stock.|素材を選択し、シールの上でポインターを動かしてください。透明書き出しでは素材を除きます。|選擇材質後移動游標。透明匯出會略過材質。|选择材质后移动光标。透明导出会略过材质。|소재를 선택하세요. 투명 출력 시 소재는 제외됩니다.|เลือกวัสดุ การส่งออกแบบโปร่งใสจะไม่รวมวัสดุ`;
for (const line of syncFoilControlLabels.split('\n')) {
  const row = line.split('|');
  I18N_TEXT_MAP[row[0]] = row.slice(1);
  LAB_I18N_WORDS.set(row[0], row);
}
// Keep historical source references in tooltips, distinct from catalogue numbers.
function syncFinishDropdowns() {
  for (const id of [
    'sDieCutShape',
    'sHoloStyle',
    'sArtVinylFilter',
    'cFrameStyle',
    'cOverlay',
    'cPalettePreset',
    'sKitThemeSelect',
    'sKamonType',
    'cHeadEmblem',
    'cEggEmblem',
    'cBackEmblem',
  ]) {
    const sel = labEl(id);
    if (!sel) continue;
    const crests = id.endsWith('Emblem') || id === 'sKamonType';
    const keys = crests
      ? CUTLER_EMBLEMS.filter((o) => !['none', 'custom-egg', 'kanji', 'monster-egg'].includes(o.id)).map(
          (o) => o.id
        )
      : [...sel.options].map((o) => o.value).filter((k) => k && !['none', 'sync', 'custom21'].includes(k));
    for (const opt of sel.options) {
      const n = keys.indexOf(opt.value);
      if (n < 0) continue;
      const orig = tUi(opt.dataset.i18nEn || opt.textContent);
      const name = cutlerCrestMap.has(opt.value)
        ? pickLocaleLabel(cutlerCrestMap.get(opt.value).labels)
        : opt.value === 'clouds6'
          ? pickLocaleLabel(['Rolling clouds', '雲模様', '雲紋', '云纹', '구름무늬', 'ลายเมฆ'])
          : orig
              .replace(/^(?:Cover & )?Plate (?:\d+|[A-Z])\s+/, '')
              .replace(/^(?:Page |p\.)(?:\d+)\s+|^Title-Page /, '')
              .replace(/\s+— (?:p\.|Pl\.|Plate) [^)]+\)/, ')')
              .replace(/\s*\((?:Plate |Pl\. )[^)]+\)/, '')
              .replace(/^Dentōshoku · /, '');
      const label = String(n + 1).padStart(2, '0') + '. ' + name;
      if (opt.textContent !== label) opt.textContent = label;
      opt.title = orig;
    }
  }
}
async function exportPatternGuidePng() {
  const canvas = createCanvas(2000, 2152),
    g = canvas.getContext('2d');
  const plates = PATTERN_CATALOG_TSV.slice(0, 28);
  const glyphs = plates.map((p) => p.labels[1]).join('') + '枠模様見本';
  await Promise.all([
    document.fonts.load('32px "Dela Gothic One"', glyphs),
    document.fonts.load('700 28px Montserrat'),
    document.fonts.load('400 22px Montserrat'),
  ]);
  g.fillStyle = '#f6f1e6';
  g.fillRect(0, 0, 2000, 2152);
  g.fillStyle = '#241e1b';
  g.fillRect(0, 0, 2000, 166);
  g.fillStyle = '#f8ead2';
  g.font = '900 56px Montserrat';
  g.fillText('HAKU PRESS', 70, 105);
  g.fillStyle = '#eac568';
  g.font = '48px "Dela Gothic One"';
  g.fillText('枠模様見本', 610, 105);
  g.font = '700 27px Montserrat';
  g.textAlign = 'right';
  g.fillText('BORDER PATTERNS    /    01 – 28', 1932, 99);
  g.textAlign = 'left';
  for (const [i, p] of plates.entries()) {
    const x = 70 + (i % 4) * 474,
      y = 220 + Math.floor(i / 4) * 276;
    const svg = renderPatternQuickStrip(p.key);
    svg.setAttribute('width', '1296');
    svg.setAttribute('height', '227');
    const image = await loadImageElement(svgToDataUrl(new XMLSerializer().serializeToString(svg)));
    g.drawImage(image, x, y, 438, 77);
    g.fillStyle = '#9e3628';
    g.font = '700 32px Montserrat';
    g.fillText(p.number, x, y + 130);
    g.fillStyle = '#281f1b';
    g.font = '700 30px Montserrat';
    g.fillText(p.labels[0].split(' · ')[0], x + 69, y + 130, 363);
    g.font = '25px "Dela Gothic One"';
    g.fillText(p.labels[1], x, y + 176, 437);
    g.fillStyle = '#755741';
    g.font = '400 25px Montserrat';
    g.fillText(p.labels[0].split(' · ')[1].split(' (')[0], x, y + 215, 436);
    g.fillStyle = '#cbbda3';
    g.fillRect(x, y + 245, 438, 2);
  }
  downloadCanvasPng(canvas, 'Haku_Border_Guide');
}


// Cultural & historical reference notes for Japanese decorative motifs (v40.54)
const MOTIF_ERA_JA = { Edo: '江戸', Meiji: '明治', 'Shōwa': '昭和', Heisei: '平成' };
const MOTIF_CULTURAL_NOTES = {
  raimon: { era: 'Edo', note: 'Spiral thunder-fret pattern symbolizing storm energy, protection, and auspicious continuity.', ja: '雷の力を象徴する渦巻きの連続文様。魔除けと永続を意味します。' },
  kikko: { era: 'Edo', note: 'Tortoiseshell hexagon lattice linked to longevity and the armor of Bishamonten.', ja: '長寿を象徴する六角形の亀甲文様。毘沙門天の鎧にも由来します。' },
  sayagata: { era: 'Edo', note: 'Interlocking key-fret weave prized on Edo kimono silks for uninterrupted prosperity.', ja: '卍を崩して繋いだ江戸小紋の吉祥文様。絶え間ない繁栄を表します。' },
  asanoha: { era: 'Edo', note: 'Geometric hemp-leaf star motif associated with vigorous growth and warding off misfortune.', ja: '健やかな成長と魔除けを願う幾何学的な麻の葉文様。' },
  shippo: { era: 'Edo', note: 'Overlapping Seven Treasures circles symbolizing harmony, connection, and good fortune.', ja: '円満とご縁が無限に広がる七宝繋ぎの吉祥文様。' },
  tatewaku: { era: 'Edo', note: 'Rising steam curves used on court textiles to represent auspicious vapor ascending skyward.', ja: '立ち昇る水蒸気を象った有職文様。運気上昇の象徴です。' },
  hanabishi: { era: 'Meiji', note: 'Four-petal floral diamond crest common on Meiji lacquerware, brocades, and family mon.', ja: '明治の漆器や織物、家紋に広く用いられた四弁の花菱文様。' },
  kakutsunagi: { era: 'Heisei', note: 'Interlocking square fretwork adapted cleanly to modern geometric and cyberpunk seal frames.', ja: '方形を連続させた角繋ぎ。幾何学・サイバー系シール枠に映えます。' },
  meiji: { era: 'Meiji', note: 'Stylized Meiji-era cloud scroll drawn from nineteenth-century woodblock design albums.', ja: '19世紀の木版図案集に見られる明治期の装飾雲文様。' },
  seigaiha: { era: 'Edo', note: 'Concentric ocean wave arcs evoking calm seas, resilience, and ukiyo-e coastal prints.', ja: '穏やかな波が無限に続く青海波。浮世絵や和装の定番文様です。' },
  uroko: { era: 'Shōwa', note: 'Triangular dragon/serpent scales worn as protective talismans and echoed on vintage kaiju toys.', ja: '龍や蛇の鱗を表す厄除け文様。昭和怪獣ソフビとも好相性です。' },
  ichimatsu: { era: 'Shōwa', note: 'Bold Edo kabuki checkerboard revived across Shōwa dagashiya candy shops and retro packaging.', ja: '江戸歌舞伎から昭和の駄菓子屋パッケージまで親しまれた市松格子。' },
  yagasuri: { era: 'Meiji', note: 'Arrow-feather ikat weave symbolizing steadfast aim—an arrow that flies straight and never returns.', ja: '射た矢が戻らず真っ直ぐ進むことにちなむ縁起の良い矢絣文様。' },
  kagome: { era: 'Edo', note: 'Woven bamboo basket star lattice traditionally hung as a ward against evil spirits.', ja: '竹籠の編み目から生まれた魔除けの星形格子・籠目文様。' },
  ajiro: { era: 'Edo', note: 'Diagonal woven bamboo-strip texture favored in Edo indigo workwear and tea-room craft.', ja: '江戸の藍染めや茶室建築に愛された斜め編みの網代文様。' },
  karakusa: { era: 'Edo', note: 'Scrolling arabesque vines representing vitality, longevity, and unbroken family lineage.', ja: '力強く伸びる蔓を描いた唐草文様。生命力と繁栄の象徴です。' },
  koiji: { era: 'Edo', note: 'Crisp merchant-house lattice (kōshi) inspired by Kyoto machiya wooden window screens.', ja: '京都町家の格子戸を思わせる端正な和風格子文様。' },
  kumo: { era: 'Edo', note: 'Rolling auspicious clouds framing supernatural yōkai scrolls and temple ceiling paintings.', ja: '妖怪絵巻や寺院天井画の額縁に用いられる瑞雲文様。' },
  web20: { era: 'Shōwa', note: 'Classic Shōwa horror manga and haunted-house spiderweb border evoking eerie 1970s pulp ephemera.', ja: '1970年代の昭和ホラー漫画やお化け屋敷を思わせる蜘蛛の巣枠。' },
  fire20: { era: 'Edo', note: 'Stylized onibi ghost-flame border drawn from Edo Jigoku-e (hell scroll) woodblock prints.', ja: '江戸の地獄絵巻に描かれた鬼火・炎をモチーフにした枠文様。' },
  bolt20: { era: 'Shōwa', note: 'High-voltage lightning border inspired by 1980s Bōsōzoku decals and tokusatsu title cards.', ja: '80年代の特撮タイトルやステッカー文化に着想を得た稲妻枠。' },
  ooze20: { era: 'Heisei', note: 'Dripping bio-slime frame rooted in 1990s indie sofubi, horror VHS, and underground kaiju zines.', ja: '90年代インディーズソフビやホラーVHSを彷彿とさせる粘液枠。' },
  eye20: { era: 'Shōwa', note: 'Watching-eye horror motif echoing classic yōkai folklore and retro monster stickers.', ja: '妖怪伝承とレトロ怪奇シールの雰囲気を宿す目玉モチーフ。' },
  skull20: { era: 'Shōwa', note: 'Ukiyo-e dokuro skull framing blended with punk indie vinyl toy aesthetics.', ja: '浮世絵の髑髏とインディーズソフビのパンク感を融合した枠。' },
};

function getMotifCulturalNote(key) {
  const k = String(key || '').trim();
  const entry = MOTIF_CULTURAL_NOTES[k];
  if (!entry) return null;
  const label = typeof getPatternLabel === 'function' ? getPatternLabel(k) : k;
  const isJa = typeof studioLang !== 'undefined' && studioLang === 'ja';
  return {
    key: k,
    label,
    era: isJa ? MOTIF_ERA_JA[entry.era] || entry.era : entry.era,
    note: isJa && entry.ja ? entry.ja : entry.note,
  };
}
