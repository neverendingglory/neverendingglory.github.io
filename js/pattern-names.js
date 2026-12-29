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
  const labels = PATTERN_CATALOG_MAP.get(k)?.labels;
  const label = labels ? pickLocaleLabel(labels).split(/ · |（/)[0] : k.replace(/^[a-z]/, c => c.toUpperCase());
  const isJa = typeof studioLang !== 'undefined' && studioLang === 'ja';
  return {
    key: k,
    label,
    era: isJa ? MOTIF_ERA_JA[entry.era] || entry.era : entry.era,
    note: isJa && entry.ja ? entry.ja : entry.note,
  };
}


// ============================================================================
// Japanese Pattern Encyclopaedia (和柄・文様図鑑) — v42.40
// Offline cultural reference mapped 1:1 to PATTERN_CATALOG_TSV keys (30 entries).
// Distinguishes historical Japanese motifs ('historical-jp'), 19th-century
// ornament-plate adaptations ('ornament-plate'), and original Haku Press Studio
// modern kaiju/sofubi motifs ('haku-original'). See docs/PATTERN_ENCYCLOPAEDIA_SOURCES.md.
// ============================================================================
const PATTERN_PROVENANCE_LABELS40 = {
  'historical-jp': {
    en: 'Historical Japanese Motif',
    ja: '伝統和柄',
    shortEn: 'Historical',
    shortJa: '伝統和柄',
  },
  'ornament-plate': {
    en: '19th-C. Ornament Plate',
    ja: '明治・図案集意匠',
    shortEn: '19th-C. Plate',
    shortJa: '図案集意匠',
  },
  'haku-original': {
    en: 'Haku Press Original',
    ja: 'Haku Press オリジナル',
    shortEn: 'Haku Original',
    shortJa: 'オリジナル',
  },
};

const PATTERN_ENCYCLOPAEDIA40 = {
  asanoha: {
    origin: 'historical-jp',
    featured: true,
    eraEn: 'Heian–Edo periods (Buddhist sculpture & kabuki/kosode textiles)',
    eraJa: '平安〜江戸時代（仏像截金・小袖・歌舞伎衣装）',
    contextEn: 'A geometric hexagonal star pattern used in Heian-period kirikane gold-leaf decoration on Buddhist statuary and later popularised on Edo-period kosode and children’s garments (ubugi), notably after kabuki actors wore it onstage.',
    contextJa: '六角形の星形が連なる幾何学文様。平安時代の仏像の截金装飾に見られ、江戸時代には歌舞伎衣装や子どもの産着・着物に広く普及しました。',
    symbolismEn: 'Documented as an auspicious motif for healthy, vigorous growth because hemp (asa) grows straight and quickly with little tending; traditionally used on infants’ clothing and amulets.',
    symbolismJa: '麻は手間をかけず真っ直ぐ丈夫に育つことから、子どもの健やかな成長や魔除けを願う吉祥文様として産着などに用いられてきました。',
    related: ['kikko', 'kagome', 'shippo'],
    palettes: [
      { id: 'aizome-gold', jp: '藍染・生成り', en: 'Aizome & Ivory', col1: '#165E83', col2: '#102438', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#102438' },
      { id: 'shrine-vermilion', jp: '朱色・金', en: 'Vermilion & Gold', col1: '#EB6101', col2: '#B7282E', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1C1C1C' },
    ],
    sources: ['Tokyo National Museum (e-Museum)', 'Kyoto National Museum', 'Metropolitan Museum of Art Asian Art'],
  },
  seigaiha: {
    origin: 'historical-jp',
    featured: true,
    eraEn: 'Asuka–Edo periods (ancient Sasanian/Tang transmission; gagaku court dance)',
    eraJa: '飛鳥〜江戸時代（雅楽「青海波」装束・江戸小紋）',
    contextEn: 'Concentric overlapping wave arcs transmitted via ancient Silk Road and Tang China into Japan, documented on haniwa, Heian court costumes for the gagaku dance Seigaiha, lacquerware, and Edo-period dyed textiles.',
    contextJa: '同心円状の波が幾重にも重なる文様。古代に大陸から伝わり、平安時代の雅楽「青海波」の装束や蒔絵・江戸小紋などに定着しました。',
    symbolismEn: 'Documented as an auspicious motif symbolising boundless calm seas, peaceful longevity, and enduring good fortune.',
    symbolismJa: '果てしなく広がる穏やかな大海原を表し、末永い平穏や長寿・吉祥を願う文様とされています。',
    related: ['tatewaku', 'uroko', 'kumo'],
    palettes: [
      { id: 'aizome-gold', jp: '勝色・金', en: 'Indigo & Gold', col1: '#165E83', col2: '#1E50A2', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#102438' },
      { id: 'asagi-washi', jp: '浅葱・和紙', en: 'Pale Indigo & Washi', col1: '#33A6B8', col2: '#165E83', accent: '#1C1C1C', gold: '#C5C56A', cardBg: '#152936' },
    ],
    sources: ['Tokyo National Museum (e-Museum)', 'Metropolitan Museum of Art', 'Victoria and Albert Museum'],
  },
  shippo: {
    origin: 'historical-jp',
    featured: true,
    eraEn: 'Heian–Edo periods (yūsoku court textiles & lacquerware)',
    eraJa: '平安〜江戸時代（有職文様・織物・漆工）',
    contextEn: 'Overlapping circles creating repeating four-pointed floral diamonds, known formally as shippō-tsunagi (linked seven treasures). Found across Heian aristocratic yūsoku textiles, Edo kosode, ceramics, and cloisonné.',
    contextJa: '同じ大きさの円を四分の位置で重ね繋げた「七宝繋ぎ」。平安時代の有職文様や江戸時代の着物・陶磁器・漆器に広く用いられました。',
    symbolismEn: 'Named after the Seven Treasures (shippō) of Buddhist scriptures; the unbroken interlocking circles symbolise harmony, family prosperity, and lasting human bonds (en).',
    symbolismJa: '仏教の「七宝」に由来し、途切れなく繋がる円は円満・調和・子孫繁栄・良縁を象徴する吉祥文様とされています。',
    related: ['asanoha', 'hanabishi', 'kikko'],
    palettes: [
      { id: 'shrine-vermilion', jp: '茜・金箔', en: 'Madder & Gold Leaf', col1: '#B7282E', col2: '#460E44', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1C1C1C' },
      { id: 'matcha-bamboo', jp: '若竹・抹茶', en: 'Bamboo & Matcha', col1: '#68BE8D', col2: '#165E83', accent: '#1C1C1C', gold: '#C5C56A', cardBg: '#1B2A22' },
    ],
    sources: ['Kyoto National Museum', 'National Diet Library Japan', 'Victoria and Albert Museum'],
  },
  kikko: {
    origin: 'historical-jp',
    featured: true,
    eraEn: 'Nara–Edo periods (Shōsōin textiles, Heian yūsoku & armour)',
    eraJa: '奈良〜江戸時代（正倉院裂・有職文様・甲冑）',
    contextEn: 'A hexagonal lattice modeled on the tortoiseshell carapace. This variant is Bishamon Kikkō (three joined hexagons), traditionally associated with the armour depictions of the guardian deity Bishamonten.',
    contextJa: '亀の甲羅に似た六角形の幾何学文様。本アプリ収録の「毘沙門亀甲」は三つの亀甲を組み合わせた形で、毘沙門天の甲冑の文様に由来します。',
    symbolismEn: 'Documented as a classic emblem of longevity (from the adage of the ten-thousand-year tortoise) and protective strength in its Bishamon Kikkō form.',
    symbolismJa: '「鶴は千年、亀は万年」に由来する長寿・延命の吉祥文様で、特に毘沙門亀甲は必勝・厄除けの意匠としても親しまれました。',
    related: ['asanoha', 'shippo', 'kagome'],
    palettes: [
      { id: 'shikon-gold', jp: '紫紺・金色', en: 'Deep Violet & Gold', col1: '#460E44', col2: '#1E50A2', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1A1120' },
      { id: 'matcha-gold', jp: '松葉・古金', en: 'Pine & Antique Gold', col1: '#68BE8D', col2: '#1B3A2C', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#14241C' },
    ],
    sources: ['Tokyo National Museum (e-Museum)', 'Kyoto National Museum', 'Thomas W. Cutler (1880)'],
  },
  ichimatsu: {
    origin: 'historical-jp',
    featured: true,
    eraEn: 'Kofun–Edo periods (earlier ishidatami; renamed in 1741 kabuki)',
    eraJa: '古墳〜江戸時代（古称「石畳」、延享年間の歌舞伎衣装より「市松」）',
    contextEn: 'Alternating two-tone squares originally called ishidatami (stone paving) or arare in court dress and architecture (such as Katsura Imperial Villa). Renamed Ichimatsu after Edo kabuki actor Sanogawa Ichimatsu I wore indigo-and-white checks onstage in 1741.',
    contextJa: '二色の正方形を交互に配した格子文様。古くは「石畳」「霰」と呼ばれ桂離宮などに見られますが、江戸中期の歌舞伎役者・初代佐野川市松が舞台衣装に用いたことから「市松模様」として大流行しました。',
    symbolismEn: 'Documented in Edo popular culture as a motif of uninterrupted continuity and prosperity because the alternating grid expands indefinitely in all directions.',
    symbolismJa: '途切れることなく四方へ広がる構成から、江戸期以降は繁栄や永続を象徴する縁起柄として広く愛されました。',
    related: ['koiji', 'kakutsunagi', 'ajiro'],
    palettes: [
      { id: 'aizome-ivory', jp: '藍・生成り', en: 'Indigo & Ivory', col1: '#165E83', col2: '#102438', accent: '#1C1C1C', gold: '#FAF5E8', cardBg: '#102438' },
      { id: 'wakatake-sumi', jp: '若竹・墨', en: 'Bamboo & Sumi', col1: '#68BE8D', col2: '#1C1C1C', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1C1C1C' },
    ],
    sources: ['Tokyo National Museum (e-Museum)', 'National Diet Library Japan', 'Victoria and Albert Museum'],
  },
  sayagata: {
    origin: 'historical-jp',
    featured: true,
    eraEn: 'Momoyama–Edo periods (imported Ming silk damask; rinzu ground weave)',
    eraJa: '桃山〜江戸時代（明代渡来の紗綾織・綸子地紋）',
    contextEn: 'An interlocking diagonal key-fret built from linked manji (swastika) forms, named after saya (figured silk satin) imported from Ming China during the Tenshō era (late 16th century) and widely woven into Edo rinzu silk grounds.',
    contextJa: '卍字を斜めに崩して繋いだ連続幾何学文様。安土桃山時代に明から輸入された絹織物「紗綾」の地紋として伝わり、江戸時代の綸子（りんず）などに多用されました。',
    symbolismEn: 'Known as fudan-chōkyū (unbroken longevity); the continuous linked fretwork symbolises enduring prosperity and household continuity.',
    symbolismJa: '線が途切れず続くことから「不断長久」を表し、家の繁栄や長寿を願う吉祥の地紋として用いられました。',
    related: ['raimon', 'kakutsunagi', 'koiji'],
    palettes: [
      { id: 'crimson-gold', jp: '紅・金', en: 'Crimson & Gold', col1: '#CB1B45', col2: '#460E44', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1E1118' },
      { id: 'sumi-gold', jp: '墨・鬱金', en: 'Sumi & Turmeric', col1: '#1C1C1C', col2: '#460E44', accent: '#1C1C1C', gold: '#FABF14', cardBg: '#1C1C1C' },
    ],
    sources: ['Kyoto National Museum', 'Metropolitan Museum of Art', 'Thomas W. Cutler (1880)'],
  },
  yagasuri: {
    origin: 'historical-jp',
    featured: true,
    eraEn: 'Edo–Meiji periods (kasuri ikat weaving; wedding & Meiji student hakama)',
    eraJa: '江戸〜明治時代（矢羽根絣・嫁入り衣装・女学生袴）',
    contextEn: 'Stylised arrow-fletching (yabane) woven in kasuri ikat technique. Popularised among Edo samurai-household attendants and bridal trousseaus, then iconic with purple or maroon hakama during the Meiji and Taishō eras.',
    contextJa: '矢の羽根を図案化した絣（かすり）文様。江戸時代に武家の奥女中や嫁入り道具の着物として好まれ、明治・大正期には女学生の袴姿と合わせて定着しました。',
    symbolismEn: 'Because a loosed arrow flies straight and does not return, it was traditionally given to brides as a wish for a lasting marriage (demodori-shinai) and for hitting one’s mark.',
    symbolismJa: '射た矢は戻らず真っ直ぐ進むことから、江戸期には「出戻らない」嫁入りの縁起柄や、的を射る吉祥文様とされました。',
    related: ['tatewaku', 'ajiro', 'ichimatsu'],
    palettes: [
      { id: 'shikon-sakura', jp: '紫紺・桜', en: 'Deep Violet & Sakura', col1: '#460E44', col2: '#CB1B45', accent: '#1C1C1C', gold: '#FEF4F4', cardBg: '#1D1020' },
      { id: 'akane-ivory', jp: '茜・生成り', en: 'Madder & Ivory', col1: '#B7282E', col2: '#1C1C1C', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#221414' },
    ],
    sources: ['National Diet Library Japan', 'Kyoto National Museum', 'Victoria and Albert Museum'],
  },
  raimon: {
    origin: 'historical-jp',
    featured: false,
    eraEn: 'Ancient Chinese bronze origin; Nara–Edo Japanese architecture & vessels',
    eraJa: '古代中国青銅器由来・奈良〜江戸時代の建築・陶磁器縁飾り',
    contextEn: 'Angular spiral fretwork originating in ancient Chinese Shang and Zhou bronze leiwen (thunder-scroll) motifs, adopted across Japan in temple borders, lacquerware, textile trims, and later Edo/Meiji porcelain bowls.',
    contextJa: '古代中国の青銅器に見られる雷の渦巻文（雷文）に由来し、日本の寺社建築の縁飾り・漆器・織物、さらに近世以降の陶磁器の縁文様として定着しました。',
    symbolismEn: 'Associated with thunder and agricultural rain in East Asian antiquity and used in Japan as a continuous protective border fret.',
    symbolismJa: '古代東アジアでは恵みの雨をもたらす雷を象ったとされ、途切れず巡る縁飾りとして魔除けや永続の意匠に用いられました。',
    related: ['sayagata', 'kakutsunagi', 'kumo'],
    palettes: [
      { id: 'shrine-vermilion', jp: '朱・黒漆', en: 'Vermilion & Black Lacquer', col1: '#EB6101', col2: '#B7282E', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1C1C1C' },
      { id: 'ruri-gold', jp: '瑠璃・金', en: 'Lapis & Gold', col1: '#1E50A2', col2: '#165E83', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#102438' },
    ],
    sources: ['Tokyo National Museum (e-Museum)', 'Thomas W. Cutler (1880)'],
  },
  tatewaku: {
    origin: 'historical-jp',
    featured: false,
    eraEn: 'Heian–Edo periods (yūsoku court dress)',
    eraJa: '平安〜江戸時代（有職文様・公家装束）',
    contextEn: 'Symmetrical pairs of undulating vertical curves swelling and narrowing in rhythm. One of the high-ranking Heian yūsoku court textile motifs, often combined with clouds (kumo-tatewaku) or chrysanthemums.',
    contextJa: '二本の曲線が向かい合って膨らみとくびれを繰り返しながら立ち昇る文様。平安時代の公家装束に用いられた格調高い有職文様の一つです。',
    symbolismEn: 'Depicts rising steam or vapour ascending skyward, traditionally interpreted as an auspicious emblem of rising fortune.',
    symbolismJa: '水蒸気がゆらゆらと立ち昇る姿を表し、運気の上昇を象徴する吉祥文様として用いられました。',
    related: ['seigaiha', 'kumo', 'yoroke'],
    palettes: [
      { id: 'fuji-indigo', jp: '藤色・藍', en: 'Wisteria & Indigo', col1: '#BBC8E6', col2: '#1E50A2', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#16213A' },
      { id: 'shikon-gold', jp: '紫紺・金', en: 'Violet & Gold', col1: '#460E44', col2: '#165E83', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1A1120' },
    ],
    sources: ['Kyoto National Museum', 'Tokyo National Museum (e-Museum)'],
  },
  hanabishi: {
    origin: 'historical-jp',
    featured: false,
    eraEn: 'Nara–Edo periods (Tang-influenced yūsoku textiles & kamon crests)',
    eraJa: '奈良〜江戸時代（有職文様・家紋）',
    contextEn: 'A four-petalled stylised blossom inscribed within a lozenge (hishi), originating in Tang-period floral medallions preserved in the Shōsōin and developed into Heian court dress and samurai family crests.',
    contextJa: '菱形の中に四弁の花を収めた文様。正倉院宝物に見られる唐花文から発展し、平安時代の有職文様や武家の家紋として広く用いられました。',
    symbolismEn: 'Combines the traditional hishi (water-caltrop diamond, linked to fertility and protection) with formal aristocratic floral elegance.',
    symbolismJa: '繁殖力の強い菱の実の意匠と華やかな唐花を組み合わせた、高貴で吉祥性の高い文様とされています。',
    related: ['shippo', 'kikko', 'karakusa'],
    palettes: [
      { id: 'sakura-crimson', jp: '紅・桜', en: 'Crimson & Sakura', col1: '#CB1B45', col2: '#F5B1AA', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#23131A' },
      { id: 'aizome-gold', jp: '瑠璃・金', en: 'Lapis & Gold', col1: '#1E50A2', col2: '#165E83', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#102438' },
    ],
    sources: ['Kyoto National Museum', 'Metropolitan Museum of Art'],
  },
  kakutsunagi: {
    origin: 'ornament-plate',
    featured: false,
    eraEn: 'Edo–Meiji ornamental latticework & Cutler (1880) geometric plates',
    eraJa: '江戸〜明治期（組子・図案集の幾何学格子意匠）',
    contextEn: 'Linked square fretwork drawn from Edo architectural lattice (kumiko) and Meiji-era decorative border plates documented in 19th-century ornament grammars such as Thomas W. Cutler’s 1880 folio.',
    contextJa: '角形を連続させた幾何学格子文様。江戸期の建具組子や、19世紀の『日本装飾文様図譜』（カトラー著）等に収録された縁飾り意匠に基づきます。',
    symbolismEn: 'Primarily a formal architectural and print-border structure; no single ancient talismanic meaning is documented beyond visual continuity.',
    symbolismJa: '特定の古い呪術的意味よりも、建築組子や印刷物の縁取りとしての秩序ある連続美を主眼とした意匠です。',
    related: ['ichimatsu', 'koiji', 'sayagata'],
    palettes: [
      { id: 'sumi-brass', jp: '墨・金茶', en: 'Sumi & Brass', col1: '#1C1C1C', col2: '#552F22', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1C1C1C' },
      { id: 'aizome-silver', jp: '藍・銀鼠', en: 'Indigo & Silver Grey', col1: '#165E83', col2: '#102438', accent: '#1C1C1C', gold: '#AFAFB0', cardBg: '#102438' },
    ],
    sources: ['Thomas W. Cutler (1880)', 'National Diet Library Japan'],
  },
  meiji: {
    origin: 'ornament-plate',
    featured: false,
    eraEn: 'Meiji-era decorative print & export craft adaptation (late 19th century)',
    eraJa: '明治期（輸出工芸・19世紀装飾図案の雲唐草展開）',
    contextEn: 'A tightly scrolled geometric cloud band adapted from late-19th-century Meiji export craft borders and Cutler’s 1880 Japanese ornament plates.',
    contextJa: '明治期の輸出工芸や19世紀の装飾図案集に見られる、帯状に整えられた幾何学的な雲巻き文様を現代の枠帯用に再構成したものです。',
    symbolismEn: 'Decorative border adaptation inspired by traditional cloud scrolls (kumo); documented as an ornamental print framing motif rather than an ancient court crest.',
    symbolismJa: '伝統的な雲文様に着想を得た装飾縁飾りであり、古来の特定象徴よりも明治期工芸の華やかな縁取り意匠として位置づけられます。',
    related: ['kumo', 'karakusa', 'raimon'],
    palettes: [
      { id: 'akane-gold', jp: '茜・金', en: 'Madder & Gold', col1: '#B7282E', col2: '#1C1C1C', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1C1C1C' },
      { id: 'asagi-gold', jp: '浅葱・鬱金', en: 'Asagi & Turmeric', col1: '#33A6B8', col2: '#165E83', accent: '#1C1C1C', gold: '#FABF14', cardBg: '#122634' },
    ],
    sources: ['Thomas W. Cutler (1880)', 'Victoria and Albert Museum'],
  },
  uroko: {
    origin: 'historical-jp',
    featured: false,
    eraEn: 'Kofun–Edo periods (tomb murals, Noh costumes & Hōjō clan crest)',
    eraJa: '古墳〜江戸時代（装飾古墳・能装束・北条氏三つ鱗）',
    contextEn: 'Tessellated triangles resembling fish or serpent scales. One of Japan’s oldest geometric motifs, appearing in Kofun tomb murals, Kamakura Hōjō heraldry (mitsu-uroko), and Noh theatre costumes (such as Dōjōji).',
    contextJa: '正三角形や二等辺三角形を交互に並べた鱗文様。装飾古墳から鎌倉期北条氏の三つ鱗、能装束（「道成寺」など）まで長い歴史を持ちます。',
    symbolismEn: 'Documented as a protective apotropaic motif (yakuyoke) linked to serpents and dragons shedding their skin for renewal, and used in theatrical costume to signify supernatural transformation.',
    symbolismJa: '蛇や龍が脱皮して再生する姿から厄除け・再生の意匠とされ、能装束では鬼女や龍神など超自然的存在の象徴としても用いられます。',
    related: ['asanoha', 'seigaiha', 'kagome'],
    palettes: [
      { id: 'ukon-sumi', jp: '鬱金・墨', en: 'Turmeric & Sumi', col1: '#FABF14', col2: '#EB6101', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1C1C1C' },
      { id: 'crimson-sumi', jp: '紅・黒', en: 'Crimson & Sumi', col1: '#CB1B45', col2: '#1C1C1C', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1C1C1C' },
    ],
    sources: ['Tokyo National Museum (e-Museum)', 'Kyoto National Museum'],
  },
  kagome: {
    origin: 'historical-jp',
    featured: false,
    eraEn: 'Kamakura–Edo periods (woven bamboo basketry & Ise/shrine craft)',
    eraJa: '鎌倉〜江戸時代（竹籠の編み目・魔除け意匠）',
    contextEn: 'A tri-axial woven lattice derived from open-work bamboo baskets (kago), forming alternating triangles and six-pointed stars (hexagrams). Used on bamboo crafts, textiles, and Edo folk architecture.',
    contextJa: '竹籠の六つ目編みに由来する三方向の交差格子文様。三角形と六芒星が連なる構造を持ち、竹細工や染織・建築装飾に用いられました。',
    symbolismEn: 'Documented in Japanese folk tradition as a protective charm against evil spirits because its interlocking "eyes" (me) and star intersections were thought to ward off misfortune.',
    symbolismJa: '編み目が多数の「目」に見えることから魔を睨み退けるとされ、古くから魔除け・厄除けの文様として親しまれました。',
    related: ['asanoha', 'kikko', 'ajiro'],
    palettes: [
      { id: 'matcha-bamboo', jp: '若竹・墨', en: 'Young Bamboo & Sumi', col1: '#68BE8D', col2: '#1C1C1C', accent: '#1C1C1C', gold: '#C5C56A', cardBg: '#1B2A22' },
      { id: 'aizome-gold', jp: '藍・生成り', en: 'Indigo & Ivory', col1: '#165E83', col2: '#102438', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#102438' },
    ],
    sources: ['National Diet Library Japan', 'Tokyo National Museum (e-Museum)'],
  },
  ajiro: {
    origin: 'historical-jp',
    featured: false,
    eraEn: 'Heian–Edo periods (woven hinoki/bamboo screens, carriages & textiles)',
    eraJa: '平安〜江戸時代（檜皮・竹の網代編み・天井・染織）',
    contextEn: 'Diagonal basket-weave herringbone modeled on split bamboo or cypress-bark matting (ajiro) used in traditional Japanese fishing weirs, ox-carriage panels, tea-room ceilings, and Edo kimono linings.',
    contextJa: '薄く削いだ竹や檜皮を斜めに交差させて編んだ「網代編み」を文様化したもの。牛車や数寄屋建築の天井、江戸時代の染織意匠に広く用いられました。',
    symbolismEn: 'Celebrates natural craft texture and disciplined diagonal weaving rather than carrying a single fixed mythological emblem.',
    symbolismJa: '特定の神話的象徴よりも、竹や檜の緻密な手仕事が生む涼やかな質感と連続美を愛でる工芸文様です。',
    related: ['kagome', 'ichimatsu', 'yagasuri'],
    palettes: [
      { id: 'washi-bamboo', jp: '抹茶・茶漆', en: 'Matcha & Brown Lacquer', col1: '#C5C56A', col2: '#552F22', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#231D16' },
      { id: 'aizome-ivory', jp: '藍・銀鼠', en: 'Indigo & Silver', col1: '#165E83', col2: '#102438', accent: '#1C1C1C', gold: '#AFAFB0', cardBg: '#102438' },
    ],
    sources: ['Kyoto National Museum', 'Thomas W. Cutler (1880)'],
  },
  karakusa: {
    origin: 'historical-jp',
    featured: false,
    eraEn: 'Asuka–Edo periods (Silk Road arabesque; Nara temple tiles & furoshiki)',
    eraJa: '飛鳥〜江戸時代（シルクロード伝来・奈良瓦当・江戸風呂敷）',
    contextEn: 'Flowing botanical vine scrolls ("Tang grass") transmitted along the Silk Road from Mediterranean/West Asian palmette scrolls via Tang China to Asuka and Nara Japan, seen on temple roof tiles, metalwork, lacquer, and iconic green Edo furoshiki wrapping cloths.',
    contextJa: 'シルクロードを経て飛鳥・奈良時代に伝来した蔓草文様。寺院の軒平瓦や正倉院宝物、漆工に始まり、江戸時代には風呂敷の定番柄として庶民に親しまれました。',
    symbolismEn: 'Documented as a classic longevity and prosperity motif because creeping vines extend endlessly in every direction without breaking.',
    symbolismJa: '蔓が四方八方へ途切れず伸び続ける強い生命力から、長寿・繁栄・延命を表す吉祥文様とされています。',
    related: ['meiji', 'kumo', 'hanabishi'],
    palettes: [
      { id: 'furoshiki-green', jp: '若竹・生成り', en: 'Furoshiki Green & Ivory', col1: '#68BE8D', col2: '#1B4332', accent: '#1C1C1C', gold: '#FAF5E8', cardBg: '#142920' },
      { id: 'sumi-gold', jp: '黒漆・金蒔絵', en: 'Black Lacquer & Gold', col1: '#1C1C1C', col2: '#460E44', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1C1C1C' },
    ],
    sources: ['Tokyo National Museum (e-Museum)', 'Metropolitan Museum of Art', 'Victoria and Albert Museum'],
  },
  koiji: {
    origin: 'historical-jp',
    featured: false,
    eraEn: 'Heian–Edo periods (kōshi wooden latticework & Edo striped checks)',
    eraJa: '平安〜江戸時代（町家格子・江戸小袖の格子縞）',
    contextEn: 'Intersecting horizontal and vertical bars (kōshi) inspired by traditional wooden window lattices of Kyoto machiya townhouses and woven Edo cotton and silk checks (benkei-gōshi, taki-gōshi).',
    contextJa: '縦横の線が規則正しく交差する格子文様。京都の町家格子や江戸時代の染織（弁慶格子・滝格子など）に広く見られる基本柄です。',
    symbolismEn: 'Valued in Edo urban aesthetic (iki) for crisp geometric restraint and everyday architectural harmony rather than a single mythic symbol.',
    symbolismJa: '江戸の「粋」の美意識を体現する端正な幾何学柄であり、特定の神話的象徴よりも建築・染織の調和美で親しまれました。',
    related: ['ichimatsu', 'kakutsunagi', 'yoroke'],
    palettes: [
      { id: 'aizome-gold', jp: '藍・浅葱', en: 'Indigo & Pale Indigo', col1: '#165E83', col2: '#33A6B8', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#102438' },
      { id: 'sumi-vermilion', jp: '墨・朱', en: 'Sumi & Vermilion', col1: '#1C1C1C', col2: '#EB6101', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1C1C1C' },
    ],
    sources: ['Kyoto National Museum', 'National Diet Library Japan'],
  },
  kumo: {
    origin: 'historical-jp',
    featured: false,
    eraEn: 'Asuka–Edo periods (zuiun auspicious clouds in Buddhist & court art)',
    eraJa: '飛鳥〜江戸時代（瑞雲・仏教絵画・蒔絵・能装束）',
    contextEn: 'Stylised billowing cloud scrolls (kumo / zuiun) ubiquitous in Japanese Buddhist painting, gold maki-e lacquerware, folding screens, and kimono grounds from the Asuka period onward.',
    contextJa: 'たなびく雲を曲線で象った文様。飛鳥時代の仏教美術から蒔絵・屏風絵・能装束・小袖に至るまで日本美術全般に広く用いられました。',
    symbolismEn: 'Documented as an auspicious sign (zuiun) heralding fortunate events and linking earthly harvests with heaven-sent rain.',
    symbolismJa: 'めでたい兆しとして現れる「瑞雲」や、恵みの雨をもたらす自然の象徴として吉祥文様に数えられます。',
    related: ['tatewaku', 'blotted47', 'meiji'],
    palettes: [
      { id: 'ruri-gold', jp: '瑠璃・金箔', en: 'Lapis & Gold Leaf', col1: '#1E50A2', col2: '#460E44', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#102438' },
      { id: 'vermilion-gold', jp: '朱・金', en: 'Vermilion & Gold', col1: '#EB6101', col2: '#CB1B45', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1C1C1C' },
    ],
    sources: ['Tokyo National Museum (e-Museum)', 'Metropolitan Museum of Art'],
  },
  yoroke: {
    origin: 'historical-jp',
    featured: false,
    eraEn: 'Edo period (18th–19th century summer yukata & iki striped textiles)',
    eraJa: '江戸時代（夏着物・浴衣・粋な縞文様）',
    contextEn: 'Gently swaying wavy vertical stripes (yoroke-jima) popularised in Edo-period summer cotton yukata and silk crepe (chirimen) to evoke cooling water ripples and fluid motion. Card-ground pattern in Haku Press Studio.',
    contextJa: '縦縞がゆらゆらと波打つ「よろけ縞」。江戸時代の浴衣や縮緬に好まれ、水面の揺らぎや涼感を演出する粋な縞柄です（台紙地模様専用）。',
    symbolismEn: 'Primarily a seasonal aesthetic motif suggesting summer coolness and relaxed Edo chic (iki); no ancient talismanic symbolism is recorded.',
    symbolismJa: '夏の涼感や江戸の「粋」を表現する季節・美意識の文様であり、古来の呪術的象徴は持ちません。',
    related: ['tatewaku', 'seigaiha', 'koiji'],
    palettes: [
      { id: 'asagi-indigo', jp: '浅葱・藍', en: 'Pale Indigo & Indigo', col1: '#33A6B8', col2: '#165E83', accent: '#1C1C1C', gold: '#FAF5E8', cardBg: '#102438' },
      { id: 'sango-sumi', jp: '珊瑚・墨', en: 'Coral & Sumi', col1: '#F5B1AA', col2: '#B7282E', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1C1C1C' },
    ],
    sources: ['National Diet Library Japan', 'Kyoto National Museum'],
  },
  blotted47: {
    origin: 'historical-jp',
    featured: false,
    eraEn: 'Heian–Edo periods (yamato-e mist bands & kasumi-mon)',
    eraJa: '平安〜江戸時代（大和絵の霞引き・霞文様）',
    contextEn: 'Stylised drifting mist bands (kasumi) paired with fret ground breaks, echoing the classic yamato-e painting convention used to separate scenes and suggest depth across handscrolls, screens, and lacquerware. Card-ground pattern in Haku Press Studio.',
    contextJa: '大和絵の絵巻や屏風で場面を区切り奥行きを生む「霞（かすみ）」の意匠を地紋の抜けで表現した柄です（台紙地模様専用）。',
    symbolismEn: 'Associated with spring haze (harugasumi), seasonal transition, and atmospheric spatial framing (ma) in classical Japanese painting.',
    symbolismJa: '春の情景や季節の移ろい、絵画における空間の「間（ま）」を表す伝統的意匠として親しまれました。',
    related: ['kumo', 'sayagata', 'tatewaku'],
    palettes: [
      { id: 'fuji-gold', jp: '藤・金', en: 'Wisteria & Gold', col1: '#BBC8E6', col2: '#460E44', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1A1828' },
      { id: 'sakura-sumi', jp: '桜・墨', en: 'Sakura & Sumi', col1: '#FEF4F4', col2: '#CB1B45', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#1C1C1C' },
    ],
    sources: ['Tokyo National Museum (e-Museum)', 'Metropolitan Museum of Art'],
  },
  // Original Haku Press Studio modern Shōwa kaiju / sofubi horror motifs (explicitly distinguished)
  eye20: {
    origin: 'haku-original',
    featured: false,
    eraEn: 'Original Haku Press Studio design (modern Shōwa kaiju / sofubi homage)',
    eraJa: 'Haku Press Studio オリジナル図案（昭和怪奇・ソフビオマージュ）',
    contextEn: 'An original repeating eye border created for Haku Press Studio, inspired by 1960s–1980s Japanese yōkai manga and indie sofubi toy headers rather than historical kimono textiles.',
    contextJa: '昭和の妖怪漫画やインディーズソフビのヘッダーに着想を得て制作した、Haku Press Studioオリジナルの連続目玉文様です。伝統和柄ではありません。',
    symbolismEn: 'Modern pop-horror graphic motif; not an ancient traditional Japanese pattern.',
    symbolismJa: '現代の怪奇ポップ意匠であり、古来の伝統文様ではありません。',
    related: ['teeth20', 'skull20', 'web20'],
    palettes: [
      { id: 'kaiju-red', jp: '紅・鬱金', en: 'Kaiju Crimson & Gold', col1: '#CB1B45', col2: '#1C1C1C', accent: '#1C1C1C', gold: '#FABF14', cardBg: '#1C1C1C' },
    ],
    sources: ['Haku Press Studio Original Vector Set'],
  },
  teeth20: {
    origin: 'haku-original',
    featured: false,
    eraEn: 'Original Haku Press Studio design (modern kaiju toy packaging)',
    eraJa: 'Haku Press Studio オリジナル図案（怪獣パッケージ向け）',
    contextEn: 'An original serrated fang border created for Haku Press Studio kaiju stickers and header cards. Not a historical Japanese textile motif.',
    contextJa: '怪獣シールやヘッダー用に制作したHaku Press Studioオリジナルの牙文様です。伝統和柄ではありません。',
    symbolismEn: 'Modern monster-toy framing graphic; no historical symbolism claimed.',
    symbolismJa: '現代の怪獣玩具向け装飾であり、伝統的な象徴的意味はありません。',
    related: ['bone20', 'eye20', 'skull20'],
    palettes: [
      { id: 'vermilion-sumi', jp: '朱・墨', en: 'Vermilion & Sumi', col1: '#EB6101', col2: '#B7282E', accent: '#1C1C1C', gold: '#FAF5E8', cardBg: '#1C1C1C' },
    ],
    sources: ['Haku Press Studio Original Vector Set'],
  },
  bone20: {
    origin: 'haku-original',
    featured: false,
    eraEn: 'Original Haku Press Studio design (modern pulp horror & sofubi)',
    eraJa: 'Haku Press Studio オリジナル図案（怪奇・ソフビ向け）',
    contextEn: 'An original repeating bone border drawn for Haku Press Studio horror-toy releases. Distinct from historical Japanese wagara.',
    contextJa: '怪奇ソフビ向けに制作したHaku Press Studioオリジナルの骨文様です。伝統和柄とは区別されます。',
    symbolismEn: 'Modern graphic toy motif; not a traditional Japanese pattern.',
    symbolismJa: '現代のグラフィック意匠であり、伝統和柄ではありません。',
    related: ['skull20', 'teeth20', 'web20'],
    palettes: [
      { id: 'sumi-ivory', jp: '墨・生成り', en: 'Sumi & Ivory', col1: '#1C1C1C', col2: '#460E44', accent: '#1C1C1C', gold: '#FAF5E8', cardBg: '#1C1C1C' },
    ],
    sources: ['Haku Press Studio Original Vector Set'],
  },
  web20: {
    origin: 'haku-original',
    featured: false,
    eraEn: 'Original Haku Press Studio design (modern yōkai & horror toy art)',
    eraJa: 'Haku Press Studio オリジナル図案（現代怪奇グラフィック）',
    contextEn: 'An original radial spiderweb pattern created for Haku Press Studio monster seals. While spiders appear in Edo kabuki (Tsuchigumo), this repeating tile is a modern Haku Press graphic.',
    contextJa: 'Haku Press Studioオリジナルの蜘蛛の巣文様です。江戸歌舞伎の土蜘蛛などの題材とは別に、本図案自体は現代のオリジナルデザインです。',
    symbolismEn: 'Modern horror-sticker framing motif; not claimed as an ancient wagara.',
    symbolismJa: '現代の怪奇シール用装飾であり、古来の和柄ではありません。',
    related: ['bat20', 'skull20', 'eye20'],
    palettes: [
      { id: 'shikon-silver', jp: '紫紺・銀鼠', en: 'Deep Violet & Silver', col1: '#460E44', col2: '#1C1C1C', accent: '#1C1C1C', gold: '#AFAFB0', cardBg: '#1A1120' },
    ],
    sources: ['Haku Press Studio Original Vector Set'],
  },
  ooze20: {
    origin: 'haku-original',
    featured: false,
    eraEn: 'Original Haku Press Studio design (1970s–80s slime & kaiju homage)',
    eraJa: 'Haku Press Studio オリジナル図案（昭和怪獣・スライム表現）',
    contextEn: 'An original dripping slime motif created for Haku Press Studio kaiju and toxic-colourway vinyl stickers. Not a traditional Japanese pattern.',
    contextJa: '毒々しい怪獣ソフビや昭和おまけシールに着想を得たHaku Press Studioオリジナルの粘液文様です。',
    symbolismEn: 'Modern sofubi/kaiju decorative motif; no historical symbolism.',
    symbolismJa: '現代のソフビ・怪獣グラフィック意匠であり、伝統的象徴はありません。',
    related: ['tentacle20', 'eye20', 'fire20'],
    palettes: [
      { id: 'slime-violet', jp: '若竹・紫紺', en: 'Slime Green & Violet', col1: '#68BE8D', col2: '#460E44', accent: '#1C1C1C', gold: '#C5C56A', cardBg: '#1A1120' },
    ],
    sources: ['Haku Press Studio Original Vector Set'],
  },
  fire20: {
    origin: 'haku-original',
    featured: false,
    eraEn: 'Original Haku Press Studio design (modern yōkai flame motif)',
    eraJa: 'Haku Press Studio オリジナル図案（現代鬼火モチーフ）',
    contextEn: 'An original stylised flame border created for Haku Press Studio. Evokes the atmosphere of Edo yōkai prints (onibi), while the geometric tile itself is an original modern studio graphic.',
    contextJa: '江戸妖怪画の鬼火の雰囲気を取り入れつつ、シール枠用に新規制作したHaku Press Studioオリジナルの炎文様です。',
    symbolismEn: 'Modern graphic homage to yōkai folklore; not a historical kimono pattern.',
    symbolismJa: '妖怪表現への現代的オマージュであり、伝統染織の古文様ではありません。',
    related: ['bolt20', 'skull20', 'ooze20'],
    palettes: [
      { id: 'onibi-indigo', jp: '浅葱・紫紺', en: 'Ghost Blue & Violet', col1: '#33A6B8', col2: '#460E44', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#102438' },
    ],
    sources: ['Haku Press Studio Original Vector Set'],
  },
  tentacle20: {
    origin: 'haku-original',
    featured: false,
    eraEn: 'Original Haku Press Studio design (modern kaiju & deep-sea toy art)',
    eraJa: 'Haku Press Studio オリジナル図案（怪獣・深海トイ向け）',
    contextEn: 'An original curling tentacle tile created for Haku Press Studio kaiju releases. Not a historical Japanese textile motif.',
    contextJa: '怪獣・深海モンスター向けに制作したHaku Press Studioオリジナルの触手文様です。',
    symbolismEn: 'Modern monster-art graphic; not a traditional Japanese pattern.',
    symbolismJa: '現代の怪獣グラフィック意匠であり、伝統文様ではありません。',
    related: ['ooze20', 'eye20', 'teeth20'],
    palettes: [
      { id: 'coral-indigo', jp: '珊瑚・藍', en: 'Coral & Indigo', col1: '#F5B1AA', col2: '#165E83', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#102438' },
    ],
    sources: ['Haku Press Studio Original Vector Set'],
  },
  bolt20: {
    origin: 'haku-original',
    featured: false,
    eraEn: 'Original Haku Press Studio design (modern tokusatsu lightning tile)',
    eraJa: 'Haku Press Studio オリジナル図案（特撮・怪獣向け稲妻）',
    contextEn: 'An original jagged lightning-bolt border drawn for Haku Press Studio tokusatsu and kaiju stickers. Distinct from the classical continuous zigzag inazuma-tsunagi fret.',
    contextJa: '特撮・怪獣シール向けに制作したHaku Press Studioオリジナルの稲妻図案です。伝統的な連続雷文・稲妻繋ぎとは異なる現代意匠です。',
    symbolismEn: 'Modern action-toy graphic; not claimed as an ancient textile pattern.',
    symbolismJa: '現代の特撮トイ向け装飾であり、古来の染織文様ではありません。',
    related: ['fire20', 'raimon', 'teeth20'],
    palettes: [
      { id: 'ukon-indigo', jp: '鬱金・瑠璃', en: 'Turmeric & Lapis', col1: '#FABF14', col2: '#1E50A2', accent: '#1C1C1C', gold: '#E6B422', cardBg: '#102438' },
    ],
    sources: ['Haku Press Studio Original Vector Set'],
  },
  skull20: {
    origin: 'haku-original',
    featured: false,
    eraEn: 'Original Haku Press Studio design (modern sofubi & horror seal motif)',
    eraJa: 'Haku Press Studio オリジナル図案（怪奇ソフビ向け髑髏）',
    contextEn: 'An original repeating skull motif created for Haku Press Studio horror-toy releases. Although skulls appear in Edo ukiyo-e (such as Kuniyoshi), this repeating border is a modern studio graphic.',
    contextJa: '怪奇ソフビ向けに制作したHaku Press Studioオリジナルの髑髏文様です。浮世絵の題材とは区別される現代オリジナル図案です。',
    symbolismEn: 'Modern horror-collectible graphic; not an ancient wagara pattern.',
    symbolismJa: '現代の怪奇コレクター向け装飾であり、古来の和柄ではありません。',
    related: ['bone20', 'web20', 'bat20'],
    palettes: [
      { id: 'crimson-sumi', jp: '紅・墨', en: 'Crimson & Sumi', col1: '#CB1B45', col2: '#1C1C1C', accent: '#1C1C1C', gold: '#FAF5E8', cardBg: '#1C1C1C' },
    ],
    sources: ['Haku Press Studio Original Vector Set'],
  },
  bat20: {
    origin: 'haku-original',
    featured: false,
    eraEn: 'Original Haku Press Studio design (modern nocturnal toy motif)',
    eraJa: 'Haku Press Studio オリジナル図案（現代怪奇コウモリ文様）',
    contextEn: 'An original silhouette bat border created for Haku Press Studio night-themed kaiju releases. Note: while historical East Asian kōmori motifs symbolised good fortune (via the Chinese homophone fu), this specific graphic tile is a modern Haku Press horror motif.',
    contextJa: '怪奇・夜行テーマのシール用に制作したHaku Press Studioオリジナルの蝙蝠図案です。古来中国・江戸の吉祥蝙蝠文様とは区別される現代グラフィックです。',
    symbolismEn: 'Modern horror-toy graphic (distinct from traditional Edo auspicious bat emblems).',
    symbolismJa: '現代の怪奇トイ向け意匠（江戸期の吉祥蝙蝠文とは異なる現代図案）。',
    related: ['web20', 'skull20', 'fire20'],
    palettes: [
      { id: 'shikon-gold', jp: '紫紺・鬱金', en: 'Violet & Turmeric', col1: '#460E44', col2: '#1C1C1C', accent: '#1C1C1C', gold: '#FABF14', cardBg: '#1A1120' },
    ],
    sources: ['Haku Press Studio Original Vector Set'],
  },
};

const PATTERN_ENCYCLOPAEDIA_FEATURED40 = ['asanoha', 'seigaiha', 'shippo', 'kikko', 'ichimatsu', 'sayagata', 'yagasuri'];

function getPatternEncyclopaediaEntry40(key) {
  const cat = PATTERN_CATALOG_MAP.get(key);
  const meta = PATTERN_ENCYCLOPAEDIA40[key];
  if (!cat || !meta) return null;
  const enPair = cat.labels[0];
  const jpFull = cat.labels[1];
  const mEn = /^(.+?)\s*·\s*(.+?)\s*\((.+?)\)$/.exec(enPair);
  const romaji = mEn ? mEn[1].trim() : enPair;
  const enName = mEn ? mEn[2].trim() : enPair;
  const kanji = mEn ? mEn[3].trim() : jpFull.split('（')[0];
  const kanaMatch = /（(.+?)）/.exec(jpFull);
  const kana = kanaMatch ? kanaMatch[1] : '';
  const idx = PATTERN_CATALOG_TSV.findIndex((p) => p.key === key);
  const cardOnly = idx >= 28;
  return {
    key,
    number: cat.number,
    kanji,
    kana,
    romaji,
    enName,
    cardOnly,
    labels: cat.labels,
    ...meta,
  };
}

function getAllPatternEncyclopaediaEntries40() {
  return PATTERN_CATALOG_TSV.map((p) => getPatternEncyclopaediaEntry40(p.key)).filter(Boolean);
}
