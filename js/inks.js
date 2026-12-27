// nippon-colors 1.0.0, MIT. See vendor/NOTICES.txt.
const JAPAN_INKS = [
  ["撫子", "Nadeshiko", "#DC9FB4"],
  ["紅梅", "Kohbai", "#E16B8C"],
  ["蘇芳", "Suoh", "#8E354A"],
  ["退紅", "Taikoh", "#F8C3CD"],
  ["一斥染", "Ikkonzome", "#F4A7B9"],
  ["桑染", "Kuwazome", "#64363C"],
  ["桃", "Momo", "#F596AA"],
  ["苺", "Ichigo", "#B5495B"],
  ["薄紅", "Usubeni", "#E87A90"],
  ["今様", "Imayoh", "#D05A6E"],
  ["中紅", "Nakabeni", "#DB4D6D"],
  ["桜", "Sakura", "#FEDFE1"],
  ["梅鼠", "Umenezumi", "#9E7A7A"],
  ["韓紅花", "Karakurenai", "#D0104C"],
  ["燕脂", "Enji", "#9F353A"],
  ["紅", "Kurenai", "#CB1B45"],
  ["鴇", "Toki", "#EEA9A9"],
  ["長春", "Cyohsyun", "#BF6766"],
  ["深緋", "Kokiake", "#86473F"],
  ["桜鼠", "Sakuranezumi", "#B19693"],
  ["甚三紅", "Jinzamomi", "#EB7A77"],
  ["小豆", "Azuki", "#954A45"],
  ["蘇芳香", "Suohkoh", "#A96360"],
  ["赤紅", "Akabeni", "#CB4042"],
  ["真朱", "Shinsyu", "#AB3B3A"],
  ["灰桜", "Haizakura", "#D7C4BB"],
  ["栗梅", "Kuriume", "#904840"],
  ["海老茶", "Ebicha", "#734338"],
  ["銀朱", "Ginsyu", "#C73E3A"],
  ["黒鳶", "Kurotobi", "#554236"],
  ["紅鳶", "Benitobi", "#994639"],
  ["曙", "Akebono", "#F19483"],
  ["紅樺", "Benikaba", "#B54434"],
  ["水がき", "Mizugaki", "#B9887D"],
  ["珊瑚朱", "Sangosyu", "#F17C67"],
  ["紅檜皮", "Benihiwada", "#884C3A"],
  ["猩猩緋", "Syojyohi", "#E83015"],
  ["鉛丹", "Entan", "#D75455"],
  ["芝翫茶", "Shikancha", "#B55D4C"],
  ["檜皮", "Hiwada", "#854836"],
  ["柿渋", "Kakishibu", "#A35E47"],
  ["緋", "Ake", "#CC543A"],
  ["鳶", "Tobi", "#724832"],
  ["紅緋", "Benihi", "#F75C2F"],
  ["栗皮茶", "Kurikawacha", "#6A4028"],
  ["弁柄", "Bengara", "#9A5034"],
  ["照柿", "Terigaki", "#C46243"],
  ["江戸茶", "Edocha", "#AF5F3C"],
  ["洗朱", "Araisyu", "#FB966E"],
  ["百塩茶", "Momoshiocha", "#724938"],
  ["唐茶", "Karacha", "#B47157"],
  ["ときがら茶", "Tokigaracha", "#DB8E71"],
  ["黄丹", "Ohni", "#F05E1C"],
  ["纁", "Sohi", "#ED784A"],
  ["遠州茶", "Ensyucha", "#CA7853"],
  ["樺茶", "Kabacha", "#B35C37"],
  ["焦茶", "Kogecha", "#563F2E"],
  ["赤香", "Akakoh", "#E3916E"],
  ["雀茶", "Suzumecha", "#8F5A3C"],
  ["宍", "Shishi", "#F0A986"],
  ["宗伝唐茶", "Sodenkaracha", "#A0674B"],
  ["樺", "Kaba", "#C1693C"],
  ["深支子", "Kokikuchinashi", "#FB9966"],
  ["胡桃", "Kurumi", "#947A6D"],
  ["代赭", "Taisya", "#A36336"],
  ["洗柿", "Araigaki", "#E79460"],
  ["黄櫨染", "Kohrozen", "#7D532C"],
  ["赤朽葉", "Akakuchiba", "#C78550"],
  ["礪茶", "Tonocha", "#985F2A"],
  ["赤白橡", "Akashirotsurubami", "#E1A679"],
  ["煎茶", "Sencha", "#855B32"],
  ["萱草", "Kanzo", "#FC9F4D"],
  ["洒落柿", "Sharegaki", "#FFBA84"],
  ["紅鬱金", "Beniukon", "#E98B2A"],
  ["梅染", "Umezome", "#E9A368"],
  ["枇杷茶", "Biwacha", "#B17844"],
  ["丁子茶", "Chojicha", "#96632E"],
  ["憲法染", "Kenpohzome", "#43341B"],
  ["琥珀", "Kohaku", "#CA7A2C"],
  ["薄柿", "Usugaki", "#ECB88A"],
  ["伽羅", "Kyara", "#78552B"],
  ["丁子染", "Chojizome", "#B07736"],
  ["柴染", "Fushizome", "#967249"],
  ["朽葉", "Kuchiba", "#E2943B"],
  ["金茶", "Kincha", "#C7802D"],
  ["狐", "Kitsune", "#9B6E23"],
  ["煤竹", "Susutake", "#6E552F"],
  ["薄香", "Usukoh", "#EBB471"],
  ["砥粉", "Tonoko", "#D7B98E"],
  ["銀煤竹", "Ginsusutake", "#82663A"],
  ["黄土", "Ohdo", "#B68E55"],
  ["白茶", "Shiracha", "#BC9F77"],
  ["媚茶", "Kobicha", "#876633"],
  ["黄唐茶", "Kigaracha", "#C18A26"],
  ["山吹", "Yamabuki", "#FFB11B"],
  ["山吹茶", "Yamabukicha", "#D19826"],
  ["櫨染", "Hajizome", "#DDA52D"],
  ["桑茶", "Kuwacha", "#C99833"],
  ["玉子", "Tamago", "#F9BF45"],
  ["白橡", "Shirotsurubami", "#DCB879"],
  ["黄橡", "Kitsurubami", "#BA9132"],
  ["玉蜀黍", "Tamamorokoshi", "#E8B647"],
  ["花葉", "Hanaba", "#F7C242"],
  ["生壁", "Namakabe", "#7D6C46"],
  ["鳥の子", "Torinoko", "#DAC9A6"],
  ["浅黄", "Usuki", "#FAD689"],
  ["黄朽葉", "Kikuchiba", "#D9AB42"],
  ["梔子", "Kuchinashi", "#F6C555"],
  ["籐黄", "Tohoh", "#FFC408"],
  ["鬱金", "Ukon", "#EFBB24"],
  ["芥子", "Karashi", "#CAAD5F"],
  ["肥後煤竹", "Higosusutake", "#8D742A"],
  ["利休白茶", "Rikyushiracha", "#B4A582"],
  ["灰汁", "Aku", "#877F6C"],
  ["利休茶", "Rikyucha", "#897D55"],
  ["路考茶", "Rokohcha", "#74673E"],
  ["菜種油", "Nataneyu", "#A28C37"],
  ["鶯茶", "Uguisucha", "#6C6024"],
  ["黄海松茶", "Kimirucha", "#867835"],
  ["海松茶", "Mirucha", "#62592C"],
  ["刈安", "Kariyasu", "#E9CD4C"],
  ["菜の花", "Nanohana", "#F7D94C"],
  ["黄蘗", "Kihada", "#FBE251"],
  ["蒸栗", "Mushikuri", "#D9CD90"],
  ["青朽葉", "Aokuchiba", "#ADA142"],
  ["女郎花", "Ominaeshi", "#DDD23B"],
  ["鶸茶", "Hiwacha", "#A5A051"],
  ["鶸", "Hiwa", "#BEC23F"],
  ["鶯", "Uguisu", "#6C6A2D"],
  ["柳茶", "Yanagicha", "#939650"],
  ["苔", "Koke", "#838A2D"],
  ["麹塵", "Kikujin", "#B1B479"],
  ["璃寛茶", "Rikancha", "#616138"],
  ["藍媚茶", "Aikobicha", "#4B4E2A"],
  ["海松", "Miru", "#5B622E"],
  ["千歳茶", "Sensaicha", "#4D5139"],
  ["梅幸茶", "Baikocha", "#89916B"],
  ["鶸萌黄", "Hiwamoegi", "#90B44B"],
  ["柳染", "Yanagizome", "#91AD70"],
  ["裏柳", "Urayanagi", "#B5CAA0"],
  ["岩井茶", "Iwaicha", "#646A58"],
  ["萌黄", "Moegi", "#7BA23F"],
  ["苗", "Nae", "#86C166"],
  ["柳煤竹", "Yanagisusutake", "#4A593D"],
  ["松葉", "Matsuba", "#42602D"],
  ["青丹", "Aoni", "#516E41"],
  ["薄青", "Usuao", "#91B493"],
  ["柳鼠", "Yanaginezumi", "#808F7C"],
  ["常磐", "Tokiwa", "#1B813E"],
  ["若竹", "Wakatake", "#5DAC81"],
  ["千歳緑", "Chitosemidori", "#36563C"],
  ["緑", "Midori", "#227D51"],
  ["白緑", "Byakuroku", "#A8D8B9"],
  ["老竹", "Oitake", "#6A8372"],
  ["木賊", "Tokusa", "#2D6D4B"],
  ["御納戸茶", "Onandocha", "#465D4C"],
  ["緑青", "Rokusyoh", "#24936E"],
  ["錆青磁", "Sabiseiji", "#86A697"],
  ["青竹", "Aotake", "#00896C"],
  ["ビロード", "Veludo", "#096148"],
  ["虫襖", "Mushiao", "#20604F"],
  ["藍海松茶", "Aimirucha", "#0F4C3A"],
  ["沈香茶", "Tonocha2", "#4F726C"],
  ["青緑", "Aomidori", "#00AA90"],
  ["青磁", "Seiji", "#69B0AC"],
  ["鉄", "Tetsu", "#26453D"],
  ["水浅葱", "Mizuasagi", "#66BAB7"],
  ["青碧", "Seiheki", "#268785"],
  ["錆鉄御納戸", "Sabitetsuonando", "#405B55"],
  ["高麗納戸", "Korainando", "#305A56"],
  ["白群", "Byakugun", "#78C2C4"],
  ["御召茶", "Omeshicha", "#376B6D"],
  ["瓶覗", "Kamenozoki", "#A5DEE4"],
  ["深川鼠", "Fukagawanezumi", "#77969A"],
  ["錆浅葱", "Sabiasagi", "#6699A1"],
  ["水", "Mizu", "#81C7D4"],
  ["浅葱", "Asagi", "#33A6B8"],
  ["御納戸", "Onando", "#0C4842"],
  ["藍", "Ai", "#0D5661"],
  ["新橋", "Shinbashi", "#0089A7"],
  ["錆御納戸", "Sabionando", "#336774"],
  ["鉄御納戸", "Tetsuonando", "#255359"],
  ["花浅葱", "Hanaasagi", "#1E88A8"],
  ["藍鼠", "Ainezumi", "#566C73"],
  ["舛花", "Masuhana", "#577C8A"],
  ["空", "Sora", "#58B2DC"],
  ["熨斗目花", "Noshimehana", "#2B5F75"],
  ["千草", "Chigusa", "#3A8FB7"],
  ["御召御納戸", "Omeshionando", "#2E5C6E"],
  ["縹", "Hanada", "#006284"],
  ["勿忘草", "Wasurenagusa", "#7DB9DE"],
  ["群青", "Gunjyo", "#51A8DD"],
  ["露草", "Tsuyukusa", "#2EA9DF"],
  ["黒橡", "Kurotsurubami", "#0B1013"],
  ["紺", "Kon", "#0F2540"],
  ["褐", "Kachi", "#08192D"],
  ["瑠璃", "Ruri", "#005CAF"],
  ["瑠璃紺", "Rurikon", "#0B346E"],
  ["紅碧", "Benimidori", "#7B90D2"],
  ["藤鼠", "Fujinezumi", "#6E75A4"],
  ["鉄紺", "Tetsukon", "#261E47"],
  ["紺青", "Konjyo", "#113285"],
  ["紅掛花", "Benikakehana", "#4E4F97"],
  ["紺桔梗", "Konkikyo", "#211E55"],
  ["藤", "Fuji", "#8B81C3"],
  ["二藍", "Futaai", "#70649A"],
  ["楝", "Ouchi", "#9B90C2"],
  ["藤紫", "Fujimurasaki", "#8A6BBE"],
  ["桔梗", "Kikyo", "#6A4C9C"],
  ["紫苑", "Shion", "#8F77B5"],
  ["滅紫", "Messhi", "#533D5B"],
  ["薄", "Usu", "#B28FCE"],
  ["半", "Hashita", "#986DB2"],
  ["江戸紫", "Edomurasaki", "#77428D"],
  ["紫紺", "Shikon", "#3C2F41"],
  ["深紫", "Kokimurasaki", "#4A225D"],
  ["菫", "Sumire", "#66327C"],
  ["紫", "Murasaki", "#592C63"],
  ["菖蒲", "Ayame", "#6F3381"],
  ["藤煤竹", "Fujisusutake", "#574C57"],
  ["紅藤", "Benifuji", "#B481BB"],
  ["黒紅", "Kurobeni", "#3F2B36"],
  ["茄子紺", "Nasukon", "#572A3F"],
  ["葡萄鼠", "Budohnezumi", "#5E3D50"],
  ["鳩羽鼠", "Hatobanezumi", "#72636E"],
  ["杜若", "Kakitsubata", "#622954"],
  ["蒲葡", "Ebizome", "#6D2E5B"],
  ["牡丹", "Botan", "#C1328E"],
  ["梅紫", "Umemurasaki", "#A8497A"],
  ["似紫", "Nisemurasaki", "#562E37"],
  ["躑躅", "Tsutsuji", "#E03C8A"],
  ["紫鳶", "Murasakitobi", "#60373E"],
  ["白練", "Shironeri", "#FCFAF2"],
  ["胡粉", "Gofun", "#FFFFFB"],
  ["白鼠", "Shironezumi", "#BDC0BA"],
  ["銀鼠", "Ginnezumi", "#91989F"],
  ["鉛", "Namari", "#787878"],
  ["灰", "Hai", "#828282"],
  ["素鼠", "Sunezumi", "#787D7B"],
  ["利休鼠", "Rikyunezumi", "#707C74"],
  ["鈍", "Nibi", "#656765"],
  ["青鈍", "Aonibi", "#535953"],
  ["溝鼠", "Dobunezumi", "#4F4F48"],
  ["紅消鼠", "Benikeshinezumi", "#52433D"],
  ["藍墨茶", "Aisumicha", "#373C38"],
  ["檳榔子染", "Binrojizome", "#3A3226"],
  ["消炭", "Keshizumi", "#434343"],
  ["墨", "Sumi", "#1C1C1C"],
  ["黒", "Kuro", "#080808"],
  ["呂", "Ro", "#0C0C0C"]
];


// === v41.74 — Traditional Japanese Colour Selection Experience ===
const CLASSIC_JAPAN_COLOURS74 = [
  { jp: '朱色', romaji: 'Shuiro', en: 'Vermilion', hex: '#EB6101', family: 1 },
  { jp: '藍色', romaji: 'Aiiro', en: 'Indigo', hex: '#165E83', family: 4 },
  { jp: '墨色', romaji: 'Sumiiro', en: 'Sumi ink', hex: '#1C1C1C', family: 6 },
  { jp: '桜色', romaji: 'Sakurairo', en: 'Cherry blossom', hex: '#FEF4F4', family: 0 },
  { jp: '金色', romaji: 'Konjiki', en: 'Gold', hex: '#E6B422', family: 2 },
  { jp: '抹茶色', romaji: 'Matchairo', en: 'Matcha', hex: '#C5C56A', family: 3 },
  { jp: '藤色', romaji: 'Fujiiro', en: 'Wisteria', hex: '#BBC8E6', family: 5 },
  { jp: '紅色', romaji: 'Beniiro', en: 'Crimson', hex: '#CB1B45', family: 0 },
  { jp: '紫紺', romaji: 'Shikon', en: 'Deep violet', hex: '#460E44', family: 5 },
  { jp: '若竹色', romaji: 'Wakatakeiro', en: 'Young bamboo', hex: '#68BE8D', family: 3 },
  { jp: '瑠璃色', romaji: 'Ruriiro', en: 'Lapis blue', hex: '#1E50A2', family: 4 },
  { jp: '浅葱色', romaji: 'Asagiiro', en: 'Pale indigo', hex: '#33A6B8', family: 4 },
  { jp: '茜色', romaji: 'Akaneiro', en: 'Madder red', hex: '#B7282E', family: 0 },
  { jp: '鬱金色', romaji: 'Ukoniro', en: 'Turmeric', hex: '#FABF14', family: 2 },
  { jp: '珊瑚色', romaji: 'Sangoiro', en: 'Coral', hex: '#F5B1AA', family: 0 },
  { jp: '銀鼠', romaji: 'Ginnezumi', en: 'Silver grey', hex: '#AFAFB0', family: 6 },
];

const JAPAN_COMBINATIONS74 = [
  {
    id: 'shrine-vermilion',
    jp: '朱金',
    en: 'Shrine Vermilion & Gold',
    note: 'Torii vermilion with crimson depth, sumi ink & gold leaf',
    col1: '#EB6101',
    col2: '#CB1B45',
    accent: '#1C1C1C',
    gold: '#E6B422',
    cardBg: '#1C1C1C',
    ofudaStock: 'vermilion',
  },
  {
    id: 'aizome-gold',
    jp: '藍金',
    en: 'Aizome Indigo & Gold',
    note: 'Edo indigo dye paired with deep violet, sumi & antique gold',
    col1: '#165E83',
    col2: '#460E44',
    accent: '#1C1C1C',
    gold: '#E6B422',
    cardBg: '#102438',
    ofudaStock: 'aizome',
  },
  {
    id: 'matcha-bamboo',
    jp: '茶竹',
    en: 'Matcha & Young Bamboo',
    note: 'Tea-house bamboo green with indigo shadow & matcha gold',
    col1: '#68BE8D',
    col2: '#165E83',
    accent: '#1C1C1C',
    gold: '#C5C56A',
    cardBg: '#1B2A22',
    ofudaStock: 'washi',
  },
  {
    id: 'sakura-crimson',
    jp: '桜紅',
    en: 'Sakura & Crimson',
    note: 'Festive crimson and vermilion lifted with cherry blossom',
    col1: '#CB1B45',
    col2: '#EB6101',
    accent: '#460E44',
    gold: '#FEF4F4',
    cardBg: '#361326',
    ofudaStock: 'washi',
  },
  {
    id: 'wisteria-sumi',
    jp: '藤墨',
    en: 'Wisteria & Sumi Ink',
    note: 'Twilight deep violet & indigo accented with soft wisteria',
    col1: '#460E44',
    col2: '#165E83',
    accent: '#1C1C1C',
    gold: '#BBC8E6',
    cardBg: '#1D1422',
    ofudaStock: 'sumi',
  },
  {
    id: 'shikon-gold',
    jp: '紫紺金',
    en: 'Imperial Deep Violet',
    note: 'Courtly shikon violet with crimson accent & konjiki gold',
    col1: '#460E44',
    col2: '#CB1B45',
    accent: '#1C1C1C',
    gold: '#E6B422',
    cardBg: '#230D24',
    ofudaStock: 'gold',
  },
  {
    id: 'sumi-lacquer',
    jp: '墨朱',
    en: 'Sumi Lacquer & Vermilion',
    note: 'Jet sumi ground with maki-e gold & bright vermilion trim',
    col1: '#1C1C1C',
    col2: '#EB6101',
    accent: '#CB1B45',
    gold: '#E6B422',
    cardBg: '#181716',
    ofudaStock: 'sumi',
  },
  {
    id: 'spring-mist',
    jp: '春霞',
    en: 'Spring Mist & Bamboo',
    note: 'Soft wisteria & young bamboo balanced by deep indigo ink',
    col1: '#BBC8E6',
    col2: '#68BE8D',
    accent: '#165E83',
    gold: '#FEF4F4',
    cardBg: '#F6F0E6',
    ofudaStock: 'unryu',
  },
];

function hexToRgb74(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) return [28, 28, 28];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function hexLuminance74(hex) {
  const [r, g, b] = hexToRgb74(hex).map((v) => {
    const x = v / 255;
    return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function hexToHsl4236(hex) {
  const [r8, g8, b8] = hexToRgb74(hex);
  const r = r8 / 255;
  const g = g8 / 255;
  const b = b8 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (d > 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return {
    h: Math.round(h % 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function hslToHex4236(h, s, l) {
  const hh = ((Number(h) % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, Number(s))) / 100;
  const ll = Math.max(0, Math.min(100, Number(l))) / 100;
  const c = (1 - Math.abs(2 * ll - 1)) * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = ll - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const to2 = (v) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return ('#' + to2(r) + to2(g) + to2(b)).toUpperCase();
}

function classifyBrightness4236(l) {
  if (l >= 70) return 'light';
  if (l >= 35) return 'mid';
  return 'dark';
}

function classifySaturation4236(s) {
  if (s >= 55) return 'vivid';
  if (s >= 22) return 'medium';
  return 'muted';
}

async function copyHexToClipboard4236(hex) {
  const value = String(hex || '').trim().toUpperCase();
  if (!value) return false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {}
  try {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return Boolean(ok);
  } catch {
    return false;
  }
}

function findNearestDistinctJapaneseInk4236(targetHex, usedHexes) {
  const target = hexToRgb74(targetHex);
  const pool = [
    ...CLASSIC_JAPAN_COLOURS74.map((c) => ({ jp: c.jp, romaji: c.romaji, en: c.en, hex: c.hex.toUpperCase(), family: c.family })),
    ...JAPAN_INKS.map(([jp, romaji, hex]) => ({ jp, romaji, en: romaji, hex: hex.toUpperCase(), family: inkFamily(hex) })),
  ];
  let best = pool[0];
  let bestDist = Infinity;
  for (const item of pool) {
    if (usedHexes && usedHexes.has(item.hex)) continue;
    const [r, g, b] = hexToRgb74(item.hex);
    const d = (r - target[0]) ** 2 + (g - target[1]) ** 2 + (b - target[2]) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = item;
    }
  }
  return best;
}

function buildHarmoniousJapanesePalettes4236(baseHex, size = 4) {
  const count = Math.max(3, Math.min(5, Number(size) || 4));
  const clean = String(baseHex || '#EB6101').toUpperCase();
  const baseInk = findClosestJapaneseInk74(clean);
  const hsl = hexToHsl4236(clean);
  const baseS = Math.max(24, hsl.s);
  const baseL = Math.max(24, Math.min(72, hsl.l));

  const schemes = [
    {
      id: 'analogous',
      jp: '類似調和',
      en: 'Analogous',
      noteEn: 'Neighbouring Japanese pigments with warm gold & sumi balance',
      noteJa: '隣接する伝統色相に金と墨を添えた穏やかな調和',
      targets: [
        hslToHex4236(hsl.h + 28, Math.min(82, baseS + 4), Math.max(22, baseL - 12)),
        hslToHex4236(hsl.h - 24, Math.max(12, baseS - 28), 16),
        hslToHex4236(44, 72, 54),
        hslToHex4236(hsl.h - 14, Math.max(14, baseS - 20), 14),
      ],
    },
    {
      id: 'complementary',
      jp: '補色対比',
      en: 'Complementary',
      noteEn: 'Opposite-wheel contrast anchored by charcoal & antique brass',
      noteJa: '対向色相の鮮やかな対比を墨と古金で引き締めた配色',
      targets: [
        hslToHex4236(hsl.h + 180, Math.min(80, baseS), Math.max(24, Math.min(54, baseL - 6))),
        hslToHex4236(hsl.h + 180, Math.max(10, baseS - 35), 14),
        hslToHex4236(42, 74, 56),
        hslToHex4236(hsl.h + 180, Math.max(18, baseS - 24), 17),
      ],
    },
    {
      id: 'split-comp',
      jp: '分裂補色',
      en: 'Split-Complementary',
      noteEn: 'Lively three-point colour tension suited to Shōwa toy seals',
      noteJa: '昭和ソフビ感のある三点バランスの伝統配色',
      targets: [
        hslToHex4236(hsl.h + 150, Math.min(78, baseS), Math.max(26, baseL - 8)),
        hslToHex4236(hsl.h + 210, Math.max(16, baseS - 22), 19),
        hslToHex4236(46, 70, 58),
        hslToHex4236(hsl.h + 195, Math.max(16, baseS - 26), 14),
      ],
    },
    {
      id: 'triadic',
      jp: '三色均衡',
      en: 'Triadic',
      noteEn: 'Even 120° festival harmony across seal, crest and backing card',
      noteJa: '120度間隔の華やかな祭礼バランス配色',
      targets: [
        hslToHex4236(hsl.h + 120, Math.min(76, baseS), Math.max(26, Math.min(54, baseL))),
        hslToHex4236(hsl.h + 240, Math.max(18, baseS - 18), 20),
        hslToHex4236(45, 76, 56),
        hslToHex4236(hsl.h + 240, Math.max(14, baseS - 28), 13),
      ],
    },
    {
      id: 'tonal',
      jp: '濃淡単色',
      en: 'Monochrome Tonal',
      noteEn: 'Layered light-to-deep wash of one traditional dye bath',
      noteJa: 'ひとつの伝統染料を濃淡で重ねた静謐な配色',
      targets: [
        hslToHex4236(hsl.h, Math.max(18, baseS - 8), Math.max(18, baseL - 20)),
        hslToHex4236(hsl.h, Math.max(8, baseS - 36), 13),
        hslToHex4236(hsl.h, Math.max(20, baseS - 14), Math.min(82, baseL + 28)),
        hslToHex4236(hsl.h, Math.max(12, baseS - 28), 15),
      ],
    },
  ];

  return schemes.map((sc) => {
    const used = new Set([baseInk.hex]);
    const swatches = [baseInk];
    for (let i = 0; i < count - 1; i++) {
      const hit = findNearestDistinctJapaneseInk4236(sc.targets[i], used);
      used.add(hit.hex);
      swatches.push(hit);
    }
    const col1 = swatches[0].hex;
    const col2 = swatches[1].hex;
    const accent = swatches[2].hex;
    const gold = (swatches[3] || findClosestJapaneseInk74('#E6B422')).hex;
    const cardBg = swatches[4] ? swatches[4].hex : (hexLuminance74(accent) < 0.16 ? accent : '#1C1C1C');
    return {
      id: sc.id + '-' + count,
      size: count,
      jp: sc.jp,
      en: sc.en,
      note: pickEnJa(sc.noteEn, sc.noteJa),
      swatches,
      col1,
      col2,
      accent,
      gold,
      cardBg,
    };
  });
}

function findClosestJapaneseInk74(hex) {
  const target = hexToRgb74(hex);
  const pool = [
    ...CLASSIC_JAPAN_COLOURS74.map((c) => ({ jp: c.jp, en: c.en, hex: c.hex.toUpperCase() })),
    ...JAPAN_INKS.map(([jp, name, h]) => ({ jp, en: name, hex: h.toUpperCase() })),
  ];
  let best = pool[0];
  let bestDist = Infinity;
  for (const item of pool) {
    const rgb = hexToRgb74(item.hex);
    const d = (rgb[0] - target[0]) ** 2 + (rgb[1] - target[1]) ** 2 + (rgb[2] - target[2]) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = item;
    }
  }
  return best;
}

function loadCustomPalettes74() {
  const raw = typeof readStudioPref === 'function' ? readStudioPref('customPalettes74', []) : [];
  if (!Array.isArray(raw)) return [];
  return raw.filter((p) => p && p.id && p.name && p.col1 && p.col2 && p.accent && p.gold);
}

function saveCustomPalettes74(list) {
  if (typeof writeStudioPref === 'function') {
    writeStudioPref('customPalettes74', (list || []).slice(0, 32));
  }
}

function addCustomPalette74(name, pal) {
  const cleanName = String(name || '').trim().slice(0, 40) || pickEnJa('Custom Palette', '保存配色');
  const entry = {
    id: 'pal74_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
    name: cleanName,
    col1: String(pal.col1 || '#EB6101').toUpperCase(),
    col2: String(pal.col2 || '#165E83').toUpperCase(),
    accent: String(pal.accent || '#1C1C1C').toUpperCase(),
    gold: String(pal.gold || '#E6B422').toUpperCase(),
    cardBg: pal.cardBg || '',
    ofudaStock: pal.ofudaStock || '',
  };
  const next = [entry, ...loadCustomPalettes74().filter((p) => p.name.toLowerCase() !== cleanName.toLowerCase())];
  saveCustomPalettes74(next);
  return entry;
}

function recordRecentInks74(hexes) {
  if (typeof readStudioPref !== 'function' || typeof writeStudioPref !== 'function') return;
  const cur = readStudioPref('inkRecent86', []);
  const valid = (v) => /^#[0-9A-F]{6}$/.test(v);
  const incoming = (hexes || []).map((h) => String(h || '').toUpperCase()).filter(valid);
  const prev = Array.isArray(cur) ? cur.map((h) => String(h || '').toUpperCase()).filter(valid) : [];
  writeStudioPref('inkRecent86', [...new Set([...incoming, ...prev])].slice(0, 24));
}

function inferOfudaStockForPalette74(pal) {
  if (pal && pal.ofudaStock) return pal.ofudaStock;
  const lum = hexLuminance74(pal.cardBg || pal.accent || pal.col1);
  if (lum < 0.08) return 'sumi';
  const [r, g, b] = hexToRgb74(pal.col1);
  if (b > r + 25 && b > g + 10) return 'aizome';
  if (r > g + 60 && r > b + 60) return 'vermilion';
  if (r > 180 && g > 140 && b < 90) return 'gold';
  return 'washi';
}

function applyJapanesePaletteToKit74(pal, opts = {}) {
  if (!pal || !pal.col1) return false;
  const applyKit = opts.fullKit !== false;
  const allPlates = Boolean(opts.allPlates);
  const targets = allPlates ? stickers : [stickers[ui.activeIdx]];
  const col1 = String(pal.col1).toUpperCase();
  const col2 = String(pal.col2 || pal.col1).toUpperCase();
  const accent = String(pal.accent || '#1C1C1C').toUpperCase();
  const gold = String(pal.gold || '#E6B422').toUpperCase();

  if (typeof historyDebounceTimer !== 'undefined' && historyDebounceTimer !== null) commitHistoryNow();
  for (const st of targets) {
    if (!st) continue;
    st.col1 = col1;
    st.col2 = col2;
    st.accent = accent;
    st.gold = gold;
  }

  if (applyKit && typeof card !== 'undefined' && card) {
    const bg = pal.cardBg || (hexLuminance74(accent) < 0.16 ? accent : '#1C1C1C');
    const isDarkBg = hexLuminance74(bg) < 0.24;
    card.palettePreset = 'sync';
    card.baseBg = bg;
    card.gold = gold;
    card.accent = col1;
    card.patInk = gold;
    card.textCol = isDarkBg ? '#FAF5E8' : '#1C1C1C';
    card.ofudaStock = inferOfudaStockForPalette74(pal);
  } else if (opts.linkCard && typeof card !== 'undefined' && card) {
    card.palettePreset = 'sync';
    if (pal.cardBg) {
      const bg = String(pal.cardBg).toUpperCase();
      card.baseBg = bg;
      card.textCol = hexLuminance74(bg) < 0.24 ? '#FAF5E8' : '#1C1C1C';
    }
  } else if (opts.applyCardBgOnly && pal.cardBg && typeof card !== 'undefined' && card) {
    const bg = String(pal.cardBg).toUpperCase();
    card.baseBg = bg;
    card.textCol = hexLuminance74(bg) < 0.24 ? '#FAF5E8' : '#1C1C1C';
  }

  recordRecentInks74(pal.cardBg ? [col1, col2, accent, gold, pal.cardBg] : [col1, col2, accent, gold]);
  if (typeof syncAllControls === 'function') syncAllControls();
  if (typeof renderStage === 'function') renderStage();
  if (typeof commitHistoryNow === 'function') commitHistoryNow();
  if (typeof persistStudioState === 'function') persistStudioState();
  window.scheduleFeaturedLooksRefresh?.();
  return true;
}

async function extractJapanesePaletteFromArt74(dataUrlOpt) {
  const s = stickers[ui.activeIdx];
  const src = dataUrlOpt || (typeof getStickerArtUrl === 'function' ? getStickerArtUrl(s) : '');
  if (!src || typeof samplePaletteFromHead !== 'function') return null;
  const raw = await samplePaletteFromHead(src);
  if (!raw) return null;
  const mapped = {
    col1: String(raw.col1 || '#EB6101').toUpperCase(),
    col2: String(raw.col2 || '#165E83').toUpperCase(),
    accent: String(raw.accent || '#1C1C1C').toUpperCase(),
    gold: String(raw.gold || '#E6B422').toUpperCase(),
  };
  return {
    raw: mapped,
    nearest: {
      col1: findClosestJapaneseInk74(mapped.col1),
      col2: findClosestJapaneseInk74(mapped.col2),
      accent: findClosestJapaneseInk74(mapped.accent),
      gold: findClosestJapaneseInk74(mapped.gold),
    },
  };
}

function inkLibraryTitle() {
  return pickLocaleLabel(['Japanese inks','日本の伝統色','日本傳統色','日本传统色','일본 전통색','สีญี่ปุ่นดั้งเดิม']);
}
function inkLibraryButton(id) {
  const button = makeLabButton(inkLibraryTitle() + '　·　250', () => openInkLibrary());
  button.id = id;
  button.className = 'ink86-launch';
  button.setAttribute('aria-haspopup','dialog');
  return button;
}

// Use hue only for browsing. Keep the source names, order and RGB values intact.
function inkFamily(hex) {
  const [r,g,b] = hex.slice(1).match(/../g).map(x=>parseInt(x,16));
  const max = Math.max(r,g,b), span = max - Math.min(r,g,b);
  if (span < 18) return 6;
  const hue = (360 + 60 * (max===r ? (g-b)/span : max===g ? 2+(b-r)/span : 4+(r-g)/span)) % 360;
  return hue < 15 || hue >= 330 ? 0 : hue < 43 ? 1 : hue < 70 ? 2 :
    hue < 172 ? 3 : hue < 253 ? 4 : 5;
}
const inkKeys86 = {sCol1:'col1',sCol2:'col2',sAccent:'accent',sGold:'gold'};
document.addEventListener('click', e => {
  const input = e.target;
  if (!(input instanceof HTMLInputElement) || input.type !== 'color' || input.disabled ||
      input.closest('#ink86,.clr-picker') || e.defaultPrevented || !window.Coloris) return;
  e.preventDefault();
  openInkLibrary(input);
}, true);

function openInkLibrary(source) {
  if (labEl('ink86')?.open) return;
  const t = pickEnJa;
  const seal = stickers[ui.activeIdx];
  const key = source && inkKeys86[source.id.replace(/QuickInk$/,'')];
  const single = !!source && !key;
  const labels = single ? {ink:source.getAttribute('aria-label') || source.closest('label')?.textContent.trim().slice(0,34) || t('Ink','インク')} :
    {col1:t('Primary','主色'),col2:t('Secondary','副色'),accent:t('Accent','差し色'),gold:t('Gold','金色')};
  const draft = single ? {ink:source.value.toUpperCase()} :
    Object.fromEntries(Object.keys(labels).map(k=>[k,seal[k].toUpperCase()]));
  const original = {...draft};
  let channel = key || Object.keys(labels)[0], frame, filter = 'all';
  const valid = v=>/^#[0-9A-F]{6}$/.test(v);
  const read = k => {
    const a = readStudioPref(k,[]);
    return Array.isArray(a) ? a.filter(x=>typeof x==='string' && valid(x)) : [];
  };
  const favourites = new Set(read('inkStars86'));
  const recent = read('inkRecent86');
  const families = t(['Red','Orange & brown','Yellow','Green','Blue','Purple','Neutral'],
    ['赤','橙・茶','黄','緑','青','紫','無彩色']);
  const inks = JAPAN_INKS.map(([jp,name,hex])=>({jp,name,hex,family:inkFamily(hex)}));
  const find = hex=>CLASSIC_JAPAN_COLOURS74.map(c=>({jp:c.jp,name:c.en,hex:c.hex,family:c.family})).find(i=>i.hex===hex) || inks.find(i=>i.hex===hex);
  const dlg = document.createElement('dialog');
  dlg.id = 'ink86';
  dlg.setAttribute('aria-labelledby','inkTitle86');
  dlg.innerHTML = `
    <header><span class="seal86">色</span><h2 id="inkTitle86">${inkLibraryTitle()}</h2><span class="sub86">${t('日本の伝統色','DENTŌSHOKU')}</span>
      <button id="cancel86" aria-label="${t('Cancel','キャンセル')}">×</button></header>
    <div class="body86">
      <aside><div id="art86"></div><div id="channels86"></div>
        <div class="selected86"><span id="name86"></span><button type="button" id="copy86" aria-label="${t('Copy hex value','カラーコードをコピー')}" title="${t('Copy hex value','カラーコードをコピー')}">#</button><button id="star86" aria-label="${t('Favourite ink','お気に入り')}"></button></div>
        <div id="mixer86"></div>
      </aside>
      <section><div class="tools86">
        <input type="search" id="query86" placeholder="${t('Search kanji, name or hex','漢字・ローマ字・カラーコード')}" aria-label="${t('Search inks','色を検索')}">
        <select id="family86" aria-label="${t('Colour family','色相')}"></select>
        <select id="bright86" aria-label="${t('Brightness','明度')}">
          <option value="">${t('All tones','全明度')}</option>
          <option value="light">${t('Light','明るい')}</option>
          <option value="mid">${t('Medium','中間')}</option>
          <option value="dark">${t('Deep','濃い')}</option>
        </select>
        <select id="sat86" aria-label="${t('Saturation','彩度')}">
          <option value="">${t('All chroma','全彩度')}</option>
          <option value="vivid">${t('Vivid','鮮やか')}</option>
          <option value="medium">${t('Balanced','中彩度')}</option>
          <option value="muted">${t('Muted','落ち着いた')}</option>
        </select>
      </div><nav id="tabs86"></nav><div id="grid86"></div></section>
    </div>
    <footer><button id="undo86">${t('Reset','リセット')}</button>
      <label><input type="checkbox" id="link86"> <span></span></label>
      <button id="apply86">${t('Apply inks','色を適用')}</button></footer>`;
  document.body.append(dlg);
  const q=id=>dlg.querySelector('#'+id+'86');
  const link=q('link');
  link.parentElement.hidden=single;
  link.checked=!single && card.palettePreset==='sync';
  link.nextElementSibling.textContent=isActiveCardIndependent()?t('Match this card','この台紙に連動'):t('Match shared card','共通台紙に連動');
  // Already-linked cards keep following the seal. Unlinking belongs in Card Style.
  link.disabled=link.checked;
  const button=(parent,label,fn)=>{
    const b=makeLabButton(label,fn);
    b.type='button'; parent.append(b);return b;
  };
  const channels = Object.entries(labels).map(([k,label])=>{
    const b=button(q('channels'),label,()=>{channel=k;update(true)});
    b.dataset.key=k;
    return b;
  });
  // Rank traditional inks near the opposite hue at the same HSL lightness.
  const rgb = hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16));
  function pairs(hex) {
    const c=rgb(hex), sum=Math.max(...c)+Math.min(...c);
    const target=c.map(v=>sum-v);
    if(Math.max(...c)-Math.min(...c)<18) target.fill(255-c[0]);
    const distance=i=>rgb(i.hex).reduce((d,v,k)=>d+(target[k]-v)**2,0);
    return inks.filter(i=>i.hex!==hex).sort((a,b)=>distance(a)-distance(b)).slice(0,12);
  }
  let pairings=[];
  const tabs = [['all',t('All inks','全色')],['classics',t('Classics','代表色')],['stars',t('Favourites','お気に入り')],['recent',t('Recent','最近')],['pairs',t('Pairs','補色')],['combos',t('Combinations','配色組')]];
  for(const [id,label] of tabs) {
    const b=button(q('tabs'),label,()=>{
      if(id==='pairs') pairings=pairs(draft[channel]);
      q('query').value='';q('family').value='';q('bright').value='';q('sat').value='';filter=id;grid();
    });
    b.dataset.filter=id;
  }
  const count=document.createElement('output');
  q('tabs').append(count);
  q('family').add(new Option(t('All colours','すべて'),''));
  families.forEach((f,i)=>q('family').add(new Option(f,String(i))));
  q('family').onchange=q('bright').onchange=q('sat').onchange=q('query').oninput=()=>grid();
  const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\s#-]/g,'');
  function grid(preserve=false) {
    const el=q('grid'), top=el.scrollTop, term=norm(q('query').value);
    for(const b of q('tabs').querySelectorAll('button')) b.setAttribute('aria-pressed',String(b.dataset.filter===filter));
    if (filter === 'combos') {
      const combos = [...JAPAN_COMBINATIONS74, ...loadCustomPalettes74().map((p) => ({
        id: p.id, jp: '保存', en: p.name, note: t('Saved custom palette', '保存した配色'),
        col1: p.col1, col2: p.col2, accent: p.accent, gold: p.gold, cardBg: p.cardBg, ofudaStock: p.ofudaStock,
      }))].filter((c) => !term || norm(c.jp + c.en + c.col1 + c.col2 + c.accent + c.gold).includes(term));
      count.textContent = combos.length;
      el.replaceChildren();
      const fragC = document.createDocumentFragment();
      for (const c of combos) {
        const b = button(fragC, '', () => {
          if (single) {
            draft.ink = c.col1;
          } else {
            draft.col1 = c.col1;
            draft.col2 = c.col2;
            draft.accent = c.accent;
            draft.gold = c.gold;
          }
          update(true);
        });
        b.className = 'ink86-combo-card74';
        b.dataset.combo = c.id;
        const bar = document.createElement('i');
        bar.style.background = `linear-gradient(90deg,${c.col1} 0 25%,${c.col2} 25% 50%,${c.accent} 50% 75%,${c.gold} 75% 100%)`;
        const jp = document.createElement('strong');
        jp.lang = 'ja';
        jp.textContent = c.jp;
        const en = document.createElement('span');
        en.textContent = c.en;
        const hx = document.createElement('small');
        hx.textContent = `${c.col1} · ${c.gold}`;
        b.append(bar, jp, en, hx);
      }
      el.append(fragC);
      el.scrollTop = preserve ? top : 0;
      return;
    }
    const classicInks = CLASSIC_JAPAN_COLOURS74.map((c) => ({ jp: c.jp, name: `${c.en} (${c.romaji})`, hex: c.hex, family: c.family }));
    const list =
      filter === 'all'
        ? inks
        : filter === 'classics'
          ? classicInks
          : filter === 'pairs'
            ? pairings
            : [...(filter === 'stars' ? favourites : recent)].map((hex) => find(hex) || classicInks.find((c) => c.hex === hex) || { jp: '調色', name: t('Custom', '調色'), hex, family: inkFamily(hex) });
    const bFilter = q('bright').value;
    const sFilter = q('sat').value;
    const visible=list.filter(i=>{
      if (q('family').value!=='' && +q('family').value!==i.family) return false;
      if (bFilter || sFilter) {
        const hsl = hexToHsl4236(i.hex);
        if (bFilter && classifyBrightness4236(hsl.l) !== bFilter) return false;
        if (sFilter && classifySaturation4236(hsl.s) !== sFilter) return false;
      }
      return norm(i.jp+i.name+i.hex+families[i.family]).includes(term);
    });
    count.textContent=visible.length;
    el.replaceChildren();
    if (!visible.length) el.textContent=term || q('family').value ? t('No matches. Try another name or family.','該当する色がありません。') :
      filter==='stars'? t('Select an ink and press ☆ to save it here.','色を選び、☆で保存します。'):t('Applied inks appear here.','適用した色を表示します。');
    const frag=document.createDocumentFragment();
    for(const i of visible) {
      const b=button(frag,'',()=>{draft[channel]=i.hex;update(true)});
      b.dataset.hex=i.hex;
      b.setAttribute('aria-pressed',String(i.hex===draft[channel]));
      const chip=document.createElement('i');
      chip.style.backgroundColor=i.hex;
      chip.textContent=favourites.has(i.hex)?'★':'';
      const jp=document.createElement('strong'), en=document.createElement('span'),hex=document.createElement('small');
      jp.lang='ja';jp.textContent=i.jp;en.textContent=i.name;hex.textContent=i.hex;
      b.append(chip,jp,en,hex);
    }
    el.append(frag);el.scrollTop=preserve?top:0;
  }
  function update(mix=false) {
    const hex=draft[channel], ink=find(hex);
    for(const b of channels){
      b.style.setProperty('--shade',draft[b.dataset.key]);
      b.setAttribute('aria-pressed',String(b.dataset.key===channel));
    }
    q('name').textContent=(ink?ink.jp+' · '+ink.name:t('Custom ink','調色'))+'  '+hex;
    q('star').textContent=favourites.has(hex)?'★':'☆';
    q('star').setAttribute('aria-pressed',String(favourites.has(hex)));
    q('grid').querySelectorAll('[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed','false'));
    q('grid').querySelector('[data-hex="'+hex+'"]')?.setAttribute('aria-pressed','true');
    if(mix) Coloris.set({parent:q('mixer'),themeMode:(ui.theme==='sumi'||ui.theme==='aizome'||ui.darkMode)?'dark':'light',alpha:false,format:'hex',inline:true,
      defaultColor:hex,closeButton:false,clearButton:false,onChange:value=>{
        if (!dlg.open || !valid(value.toUpperCase())) return;
        draft[channel]=value.toUpperCase();update();
      }});
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      if(single) q('art').style.background='linear-gradient(90deg,'+original.ink+' 50%,'+draft.ink+' 50%)';
      else q('art').innerHTML=renderStickerSVG({...seal,...draft},'inks86-',{includeGuides:false});
    });
  }
  q('copy').onclick=async()=>{
    const h=draft[channel];
    const ok=await copyHexToClipboard4236(h);
    toast(ok ? t('Copied '+h, h+' をコピーしました') : h);
  };
  q('star').onclick=()=>{
    const h=draft[channel];
    if(favourites.has(h)) favourites.delete(h);else favourites.add(h);
    writeStudioPref('inkStars86',[...favourites]);grid(true);update();
  };
  q('undo').onclick=()=>{Object.assign(draft,original);link.checked=link.disabled;update(true)};
  q('cancel').onclick=()=>dlg.close();
  q('apply').onclick=()=>{
    const changed=Object.keys(draft).filter(k=>original[k]!==draft[k]);
    const sync=!single && link.checked && !link.disabled;
    if (stickers[ui.activeIdx]!==seal || (single && !source.isConnected)) return dlg.close();
    const used=[...changed.map(k=>draft[k]),draft[channel],...recent];
    writeStudioPref('inkRecent86',[...new Set(used)].slice(0,24));
    dlg.close();
    if(single && changed.length) {
      source.value=draft.ink;
      for(const type of ['input','change']) source.dispatchEvent(new Event(type,{bubbles:true}));
    } else if(!single && (changed.length || sync)) {
      if(historyDebounceTimer!==null) commitHistoryNow();
      Object.assign(seal,draft);
      if(sync)card.palettePreset='sync';
      syncAllControls();renderStage();commitHistoryNow();persistStudioState();
      window.scheduleFeaturedLooksRefresh?.();
    }
  };
  dlg.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='Enter' && e.target.id==='clr-color-value') e.target.blur();
  };
  dlg.onclose=()=>{
    cancelAnimationFrame(frame);
    if (!labEl('ink86') || labEl('ink86')===dlg) {
      Coloris.set({inline:false,parent:'body',onChange:()=>{}});
    }
    dlg.remove();
  };
  dlg.showModal();
  grid();update(true);
  q('cancel').focus({preventScroll:true});
}


function renderJapaneseColourStudio74(area, s, onBack) {
  const t = pickEnJa;
  const initialCardBg = String((typeof card !== 'undefined' && card && card.baseBg) || '#1C1C1C').toUpperCase();
  const initialDraft = {
    col1: String((s && s.col1) || '#EB6101').toUpperCase(),
    col2: String((s && s.col2) || '#165E83').toUpperCase(),
    accent: String((s && s.accent) || '#1C1C1C').toUpperCase(),
    gold: String((s && s.gold) || '#E6B422').toUpperCase(),
    cardBg: initialCardBg,
    ofudaStock: '',
  };
  const draft = { ...initialDraft };
  let activeSlot = 'col1';
  let swatchTab = 'classics';
  let comboSource = 'kits';
  let harmonySize = 4;
  let inspectedHex = draft.col1;
  let extractedResult = null;

  const readHexList = (k) => {
    const a = readStudioPref(k, []);
    return Array.isArray(a) ? a.filter((x) => typeof x === 'string' && /^#[0-9A-F]{6}$/.test(x)) : [];
  };
  const favSet = new Set(readHexList('inkStars86'));
  const classicByHex = new Map(CLASSIC_JAPAN_COLOURS74.map((c) => [c.hex.toUpperCase(), c]));
  const allInks = JAPAN_INKS.map(([jp, romaji, hex]) => {
    const up = hex.toUpperCase();
    const cl = classicByHex.get(up);
    const hsl = hexToHsl4236(up);
    return {
      jp,
      romaji: (cl && cl.romaji) || romaji,
      en: (cl && cl.en) || romaji,
      hex: up,
      family: cl ? cl.family : inkFamily(up),
      h: hsl.h,
      s: hsl.s,
      l: hsl.l,
      bright: classifyBrightness4236(hsl.l),
      sat: classifySaturation4236(hsl.s),
    };
  });
  const allByHex = new Map(allInks.map((c) => [c.hex, c]));
  const classicEnriched = CLASSIC_JAPAN_COLOURS74.map((c) => {
    const up = c.hex.toUpperCase();
    const hsl = hexToHsl4236(up);
    return {
      ...c,
      hex: up,
      h: hsl.h,
      s: hsl.s,
      l: hsl.l,
      bright: classifyBrightness4236(hsl.l),
      sat: classifySaturation4236(hsl.s),
    };
  });
  const lookupAtlasInk = (hex) => {
    const up = String(hex || '').toUpperCase();
    const hit = classicEnriched.find((c) => c.hex === up) || allByHex.get(up);
    if (hit) return hit;
    const hsl = hexToHsl4236(up);
    const near = findClosestJapaneseInk74(up);
    return {
      jp: near ? near.jp : '調色',
      romaji: near ? (near.romaji || near.en || '') : '',
      en: t('Custom', '調色'),
      hex: up,
      family: inkFamily(up),
      h: hsl.h,
      s: hsl.s,
      l: hsl.l,
      bright: classifyBrightness4236(hsl.l),
      sat: classifySaturation4236(hsl.s),
    };
  };

  const familyNames = t(
    ['All families', 'Red', 'Orange & brown', 'Yellow', 'Green', 'Blue', 'Purple', 'Neutral'],
    ['全色相', '赤', '橙・茶', '黄', '緑', '青', '紫', '無彩色']
  );

  area.innerHTML = `
    <div class="jpcol74-wrap">
      <div class="jpcol74-head">
        <h3 class="pressHeading64" data-seal="色">${escXml(t('Japanese Colour Atlas · 日本の伝統色', '日本の伝統色アトラス'))}</h3>
        <div class="jpcol74-head-actions">
          ${onBack ? `<button type="button" id="btnBackCol74">← ${escXml(t('Colourways', '配色一覧'))}</button>` : ''}
          <button type="button" id="btnOpenFullInk86_74">${escXml(t('Mixer Dialog', '調色ダイアログ'))}</button>
        </div>
      </div>

      <div class="jpcol74-layout">
        <aside class="jpcol74-stage-col">
          <div class="jpcol74-preview-pair">
            <div id="jpcolSealPrev74" class="jpcol74-seal-prev"></div>
            <div id="jpcolCardPrev74" class="jpcol74-card-prev"></div>
          </div>
          <div id="jpcolSlots74" class="jpcol74-slots"></div>
          <div class="jpcol74-apply-box">
            <label class="jpcol74-check"><input type="checkbox" id="chkColLinkCard4236" ${typeof card !== 'undefined' && card && card.palettePreset === 'sync' ? 'checked' : ''}> ${escXml(t('Link backing card colours to seal', '台紙配色をシールと連動'))}</label>
            <label class="jpcol74-check"><input type="checkbox" id="chkColSeries74"> ${escXml(t('Apply across all plates in series', 'シリーズ全版に適用'))}</label>
            <div class="jpcol74-apply-btns">
              <button type="button" id="btnApplySeal74">${escXml(t('Apply to Seal', 'シールに適用'))}</button>
              <button type="button" id="btnApplyFullKit74" class="primary">${escXml(t('Apply to Full Kit', '全製品キットに適用'))}</button>
            </div>
            <button type="button" id="btnResetColDraft4236" class="jpcol4236-reset-btn">${escXml(t('Reset Preview', '試刷をリセット'))}</button>
          </div>
          <div class="jpcol74-save-box">
            <strong class="jpcol74-subhead">${escXml(t('Save Custom Palette', 'カスタム配色を保存'))}</strong>
            <div class="jpcol74-save-row">
              <input id="inpCustomPalName74" type="text" maxlength="40" placeholder="${escXml(t('Palette name (e.g. Kubi Shrine)', '配色名（例：首・神社朱金）'))}">
              <button type="button" id="btnSaveCustomPal74">${escXml(t('Save', '保存'))}</button>
            </div>
            <div id="jpcolSavedList74" class="jpcol74-saved-list"></div>
          </div>
        </aside>

        <section class="jpcol74-browser-col">
          <div id="jpcolAtlasHero4236" class="jpcol4236-hero" aria-live="polite"></div>

          <div class="jpcol74-card">
            <div class="jpcol74-card-head">
              <strong class="jpcol74-subhead">${escXml(t('Traditional Japanese Colour Atlas', '日本の伝統色見本帳'))}</strong>
              <div class="jpcol74-tabs" id="jpcolSwatchTabs74" role="tablist">
                <button type="button" data-stab="classics" aria-pressed="true">${escXml(t('Classics (16)', '代表色 (16)'))}</button>
                <button type="button" data-stab="all" aria-pressed="false">${escXml(t('All 250 Inks', '全250色'))}</button>
                <button type="button" data-stab="favs" aria-pressed="false">${escXml(t('★ Favourites', '★ お気に入り'))}</button>
                <button type="button" data-stab="recent" aria-pressed="false">${escXml(t('Recent', '最近'))}</button>
              </div>
            </div>
            <div class="jpcol74-filter-row">
              <input id="inpColSearch74" type="search" placeholder="${escXml(t('Search kanji, romaji, English or #hex…', '漢字・ローマ字・英語・#HEXで検索…'))}">
              <select id="selColFamily74" aria-label="${escXml(t('Colour family', '色相'))}">
                ${familyNames.map((n, i) => `<option value="${i === 0 ? '' : String(i - 1)}">${escXml(n)}</option>`).join('')}
              </select>
              <select id="selColBright4236" aria-label="${escXml(t('Brightness', '明度'))}">
                <option value="">${escXml(t('All brightness', '全明度'))}</option>
                <option value="light">${escXml(t('Pale & Bright (≥70%)', '淡色・明るい (≥70%)'))}</option>
                <option value="mid">${escXml(t('Medium (35–69%)', '中間色 (35–69%)'))}</option>
                <option value="dark">${escXml(t('Deep & Dark (<35%)', '濃色・暗い (<35%)'))}</option>
              </select>
              <select id="selColSat4236" aria-label="${escXml(t('Saturation', '彩度'))}">
                <option value="">${escXml(t('All saturation', '全彩度'))}</option>
                <option value="vivid">${escXml(t('Vivid (≥55%)', '鮮やか (≥55%)'))}</option>
                <option value="medium">${escXml(t('Balanced (22–54%)', '中彩度 (22–54%)'))}</option>
                <option value="muted">${escXml(t('Muted & Neutral (<22%)', '渋色・無彩色 (<22%)'))}</option>
              </select>
              <select id="selColSort4236" aria-label="${escXml(t('Sort order', '並び替え'))}">
                <option value="default">${escXml(t('Atlas order', '見本帳順'))}</option>
                <option value="light-desc">${escXml(t('Light → Dark', '明るい順'))}</option>
                <option value="light-asc">${escXml(t('Dark → Light', '濃い順'))}</option>
                <option value="sat-desc">${escXml(t('Vivid → Muted', '鮮やか順'))}</option>
                <option value="name">${escXml(t('Romaji A–Z', 'ローマ字順'))}</option>
              </select>
              <output id="outColCount74" aria-live="polite"></output>
            </div>
            <div id="jpcolSwatchGrid74" class="jpcol74-swatch-grid"></div>
          </div>

          <div class="jpcol74-card" id="jpcolHarmonyCard4236">
            <div class="jpcol74-card-head">
              <strong class="jpcol74-subhead">${escXml(t('Harmonious Palettes (3–5 Traditional Inks)', '調和配色プレビュー（3〜5色）'))}</strong>
              <div class="jpcol74-tabs" id="jpcolHarmonySize4236" role="group" aria-label="${escXml(t('Harmony palette size', '配色数'))}">
                <button type="button" data-hsize="3" aria-pressed="false">${escXml(t('3 Colours', '3色'))}</button>
                <button type="button" data-hsize="4" aria-pressed="true">${escXml(t('4 Colours', '4色'))}</button>
                <button type="button" data-hsize="5" aria-pressed="false">${escXml(t('5 Colours', '5色'))}</button>
              </div>
            </div>
            <small class="jpcol4236-harmony-hint">${escXml(t('Generated from the inspected traditional colour and snapped to real Japanese inks. Preview safely before applying.', '選択中の伝統色から自動生成し、実在の伝統色へ近似します。適用前にプレビューできます。'))}</small>
            <div id="jpcolHarmonyGrid4236" class="jpcol74-combos-grid"></div>
          </div>

          <div class="jpcol74-card">
            <div class="jpcol74-card-head">
              <strong class="jpcol74-subhead">${escXml(t('Coordinated Japanese Combinations', '伝統配色コーディネート'))}</strong>
              <div class="jpcol74-tabs" id="jpcolComboTabs4236" role="tablist">
                <button type="button" data-csource="kits" aria-pressed="true">${escXml(t('Full Kit Sets', '全製品セット'))}</button>
                <button type="button" data-csource="dento" aria-pressed="false">${escXml(t('Dentōshoku Classics', '伝統色定番'))}</button>
              </div>
            </div>
            <div id="jpcolCombosGrid74" class="jpcol74-combos-grid"></div>
          </div>

          <div class="jpcol74-card">
            <div class="jpcol74-card-head">
              <strong class="jpcol74-subhead">${escXml(t('Extract Palette from Artwork', '原画から配色を抽出'))}</strong>
              <div class="jpcol74-extract-btns">
                <button type="button" id="btnExtractActiveArt74">${escXml(t('From Active Seal Art', '現在の原画から抽出'))}</button>
                <label class="tpl58-file-btn">${escXml(t('Upload Image…', '画像から抽出…'))}<input type="file" id="inpExtractArt74" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden></label>
              </div>
            </div>
            <div id="jpcolExtractResult74" class="jpcol74-extract-result"></div>
          </div>
        </section>
      </div>
    </div>`;

  const slotDefs = [
    ['col1', t('Primary', '主色')],
    ['col2', t('Secondary', '副色')],
    ['accent', t('Accent', '差し色')],
    ['gold', t('Gold / Trim', '金色・縁')],
    ['cardBg', t('Card Ground', '台紙背景')],
  ];

  const renderPreviews = () => {
    const sealDraft = { ...s, col1: draft.col1, col2: draft.col2, accent: draft.accent, gold: draft.gold };
    const sealHost = labEl('jpcolSealPrev74');
    if (sealHost) {
      sealHost.innerHTML = renderStickerSVG(sealDraft, 'jpcol74s-', {
        includeBackdrop: true,
        includeGuides: false,
        includeArt: true,
      });
    }
    const cardHost = labEl('jpcolCardPrev74');
    if (cardHost && typeof renderCardFrontSVG === 'function') {
      const snap = {
        palettePreset: card.palettePreset,
        baseBg: card.baseBg,
        gold: card.gold,
        accent: card.accent,
        patInk: card.patInk,
        textCol: card.textCol,
      };
      try {
        const linked = Boolean(labEl('chkColLinkCard4236')?.checked);
        const bg = draft.cardBg || (hexLuminance74(draft.accent) < 0.16 ? draft.accent : '#1C1C1C');
        if (linked || draft.cardBg !== initialCardBg) {
          card.palettePreset = linked ? 'sync' : card.palettePreset;
          card.baseBg = bg;
          if (linked) {
            card.gold = draft.gold;
            card.accent = draft.col1;
            card.patInk = draft.gold;
          }
          card.textCol = hexLuminance74(bg) < 0.24 ? '#FAF5E8' : '#1C1C1C';
        }
        cardHost.innerHTML = renderCardFrontSVG('jpcol74c-', {
          plate26: sealDraft,
          includeBleed: false,
          includeGuides: false,
          showSleeve: false,
        });
      } finally {
        Object.assign(card, snap);
      }
    }
  };

  const renderSlots = () => {
    const host = labEl('jpcolSlots74');
    if (!host) return;
    host.replaceChildren();
    for (const [key, lbl] of slotDefs) {
      const hex = draft[key] || '#1C1C1C';
      const match = findClosestJapaneseInk74(hex);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'jpcol74-slot-btn' + (key === 'cardBg' ? ' jpcol4236-slot-wide' : '');
      b.dataset.slot = key;
      b.setAttribute('aria-pressed', String(activeSlot === key));
      b.innerHTML =
        `<span class="jpcol74-slot-chip" style="background:${escXml(hex)}"></span>` +
        `<span class="jpcol74-slot-info"><strong>${escXml(lbl)}</strong><small>${escXml(match.jp)} · ${escXml(hex)}</small></span>`;
      b.onclick = () => {
        activeSlot = key;
        inspectedHex = draft[key] || inspectedHex;
        renderSlots();
        renderHero();
        renderSwatches();
        renderHarmonies();
      };
      host.append(b);
    }
  };

  const renderHero = () => {
    const host = labEl('jpcolAtlasHero4236');
    if (!host) return;
    const item = lookupAtlasInk(inspectedHex);
    const [r, g, b] = hexToRgb74(item.hex);
    const dark = hexLuminance74(item.hex) < 0.34;
    const isFav = favSet.has(item.hex);
    const famLbl = familyNames[(item.family ?? 6) + 1] || familyNames[0];
    const activeRoleLbl = (slotDefs.find(([k]) => k === activeSlot) || slotDefs[0])[1];
    host.innerHTML = `
      <div class="jpcol4236-hero-plate" style="background:${escXml(item.hex)};color:${dark ? '#FAF4E6' : '#1C1916'}">
        <span class="jpcol4236-hero-kanji" lang="ja">${escXml(item.jp)}</span>
        <span class="jpcol4236-hero-romaji">${escXml(item.romaji || item.en)}</span>
      </div>
      <div class="jpcol4236-hero-meta">
        <div class="jpcol4236-hero-title">
          <strong lang="ja">${escXml(item.jp)}</strong>
          <span>${escXml(item.romaji)}${item.en && item.en !== item.romaji ? ' · ' + escXml(item.en) : ''}</span>
        </div>
        <div class="jpcol4236-hero-specs">
          <code>${escXml(item.hex)}</code>
          <span>RGB ${r}, ${g}, ${b}</span>
          <span>HSL ${item.h}° ${item.s}% ${item.l}%</span>
          <span>${escXml(famLbl)}</span>
        </div>
        <div class="jpcol4236-hero-actions">
          <button type="button" id="btnAtlasCopyHex4236" aria-label="${escXml(t('Copy hex value ', 'カラーコードをコピー ') + item.hex)}">${escXml(t('Copy ', 'コピー ') + item.hex)}</button>
          <button type="button" id="btnAtlasFav4236" aria-pressed="${isFav}">${isFav ? '★ ' : '☆ '}${escXml(t('Favourite', 'お気に入り'))}</button>
          <button type="button" id="btnAtlasApplyRole4236" class="primary">${escXml(t('Use for ', '適用先: ') + activeRoleLbl)}</button>
        </div>
      </div>`;

    labEl('btnAtlasCopyHex4236').onclick = async () => {
      const ok = await copyHexToClipboard4236(item.hex);
      toast(ok ? t(`Copied ${item.hex} (${item.jp})`, `${item.hex}（${item.jp}）をコピーしました`) : item.hex);
    };
    labEl('btnAtlasFav4236').onclick = () => {
      if (favSet.has(item.hex)) favSet.delete(item.hex);
      else favSet.add(item.hex);
      writeStudioPref('inkStars86', [...favSet]);
      renderHero();
      renderSwatches();
    };
    labEl('btnAtlasApplyRole4236').onclick = () => {
      draft[activeSlot] = item.hex;
      if (activeSlot !== 'cardBg') draft.ofudaStock = '';
      renderSlots();
      renderSwatches();
      renderPreviews();
    };
  };

  const renderHarmonies = () => {
    const host = labEl('jpcolHarmonyGrid4236');
    if (!host) return;
    const pals = buildHarmoniousJapanesePalettes4236(inspectedHex, harmonySize);
    host.replaceChildren();
    for (const pal of pals) {
      const cardEl = document.createElement('article');
      cardEl.className = 'jpcol74-combo-card jpcol4236-harmony-card';
      cardEl.dataset.harmony = pal.id;
      cardEl.innerHTML =
        `<div class="jpcol74-combo-strip" style="grid-template-columns:repeat(${pal.swatches.length},1fr)">` +
          pal.swatches
            .map((sw) => `<i style="background:${escXml(sw.hex)}" title="${escXml(sw.jp + ' · ' + (sw.romaji || sw.en) + ' ' + sw.hex)}"></i>`)
            .join('') +
        `</div>` +
        `<div class="jpcol74-combo-meta">` +
          `<strong lang="ja">${escXml(pal.jp)} · ${escXml(pal.en)}</strong>` +
          `<small>${escXml(pal.swatches.map((sw) => sw.jp).join(' / '))}</small>` +
        `</div>` +
        `<div class="jpcol74-combo-actions">` +
          `<button type="button" data-hact="preview">${escXml(t('Preview', '試刷'))}</button>` +
          `<button type="button" data-hact="apply" class="primary">${escXml(t('Apply', '適用'))}</button>` +
        `</div>`;
      cardEl.querySelector('[data-hact="preview"]').onclick = () => {
        Object.assign(draft, {
          col1: pal.col1,
          col2: pal.col2,
          accent: pal.accent,
          gold: pal.gold,
          cardBg: pal.cardBg,
          ofudaStock: '',
        });
        renderSlots();
        renderSwatches();
        renderPreviews();
      };
      cardEl.querySelector('[data-hact="apply"]').onclick = () => {
        Object.assign(draft, {
          col1: pal.col1,
          col2: pal.col2,
          accent: pal.accent,
          gold: pal.gold,
          cardBg: pal.cardBg,
          ofudaStock: '',
        });
        const fullKit = pal.size === 5 || Boolean(labEl('chkColLinkCard4236')?.checked);
        applyJapanesePaletteToKit74(draft, {
          fullKit,
          linkCard: Boolean(labEl('chkColLinkCard4236')?.checked),
          allPlates: Boolean(labEl('chkColSeries74')?.checked),
        });
        renderSlots();
        renderSwatches();
        renderPreviews();
        toast(t(`Applied ${pal.size}-colour "${pal.en}" harmony`, `${pal.size}色調和「${pal.jp}」を適用しました`));
      };
      host.append(cardEl);
    }
  };

  const norm = (str) => String(str || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\s#-]/g, '');

  const renderSwatches = () => {
    const grid = labEl('jpcolSwatchGrid74');
    const out = labEl('outColCount74');
    if (!grid) return;
    const q = norm(labEl('inpColSearch74')?.value || '');
    const fam = labEl('selColFamily74')?.value || '';
    const bright = labEl('selColBright4236')?.value || '';
    const sat = labEl('selColSat4236')?.value || '';
    const sortBy = labEl('selColSort4236')?.value || 'default';
    const recentList = readHexList('inkRecent86');

    let items;
    if (swatchTab === 'classics') {
      items = classicEnriched;
    } else if (swatchTab === 'all') {
      items = allInks;
    } else if (swatchTab === 'favs') {
      items = [...favSet].map((hex) => lookupAtlasInk(hex));
    } else {
      items = recentList.map((hex) => lookupAtlasInk(hex));
    }

    const visible = items.filter((item) => {
      if (fam !== '' && String(item.family) !== fam) return false;
      if (bright && item.bright !== bright) return false;
      if (sat && item.sat !== sat) return false;
      if (q && !norm(`${item.jp} ${item.en} ${item.romaji || ''} ${item.hex}`).includes(q)) return false;
      return true;
    });

    const sorted = [...visible];
    if (sortBy === 'light-desc') sorted.sort((a, b) => b.l - a.l);
    else if (sortBy === 'light-asc') sorted.sort((a, b) => a.l - b.l);
    else if (sortBy === 'sat-desc') sorted.sort((a, b) => b.s - a.s);
    else if (sortBy === 'name') sorted.sort((a, b) => String(a.romaji || a.en).localeCompare(String(b.romaji || b.en)));

    if (out) out.textContent = `${sorted.length} / ${items.length}`;
    grid.replaceChildren();
    if (!sorted.length) {
      grid.innerHTML = `<p class="jpcol74-empty">${escXml(
        swatchTab === 'favs'
          ? t('No favourite colours yet. Click ☆ on any swatch to save it.', 'お気に入りの色はまだありません。見本の☆を押して登録できます。')
          : swatchTab === 'recent'
            ? t('Recently applied colours will appear here.', '最近適用した色がここに表示されます。')
            : t('No matching traditional colours. Clear filters to view all.', '一致する色がありません。フィルターを解除してください。')
      )}</p>`;
      return;
    }

    const frag = document.createDocumentFragment();
    for (const item of sorted) {
      const cardBtn = document.createElement('button');
      cardBtn.type = 'button';
      cardBtn.className = 'jpcol74-swatch';
      cardBtn.dataset.hex = item.hex;
      cardBtn.dataset.bright = item.bright;
      cardBtn.dataset.sat = item.sat;
      cardBtn.setAttribute('aria-pressed', String(draft[activeSlot] === item.hex));
      const isFav = favSet.has(item.hex);
      const darkChip = hexLuminance74(item.hex) < 0.34;
      const romajiLabel = item.romaji || item.en;
      const subLabel = item.en && item.en !== romajiLabel ? `${romajiLabel} · ${item.en}` : romajiLabel;
      cardBtn.innerHTML =
        `<span class="jpcol74-chip" style="background:${escXml(item.hex)};color:${darkChip ? '#fff9ee' : '#1c1916'}">` +
          `<span class="jpcol4236-copy-btn" role="button" tabindex="0" aria-label="${escXml(t('Copy ', 'コピー ') + item.hex)}" title="${escXml(t('Copy ', 'コピー ') + item.hex)}">#</span>` +
          `<span class="jpcol74-fav-toggle${isFav ? ' is-fav' : ''}" role="button" tabindex="0" aria-pressed="${isFav}" aria-label="${escXml(t('Toggle favourite ', 'お気に入り切替 ') + item.jp)}" title="${escXml(t('Toggle favourite colour', 'お気に入り切替'))}">${isFav ? '★' : '☆'}</span>` +
        `</span>` +
        `<strong lang="ja">${escXml(item.jp)}</strong>` +
        `<span>${escXml(subLabel)}</span>` +
        `<small>${escXml(item.hex)}</small>`;

      const copyEl = cardBtn.querySelector('.jpcol4236-copy-btn');
      const doCopy = async (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const ok = await copyHexToClipboard4236(item.hex);
        toast(ok ? t(`Copied ${item.hex} (${item.jp})`, `${item.hex}（${item.jp}）をコピーしました`) : item.hex);
      };
      copyEl.addEventListener('click', doCopy);
      copyEl.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') doCopy(ev);
      });

      const starEl = cardBtn.querySelector('.jpcol74-fav-toggle');
      const doStar = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (favSet.has(item.hex)) favSet.delete(item.hex);
        else favSet.add(item.hex);
        writeStudioPref('inkStars86', [...favSet]);
        renderHero();
        renderSwatches();
      };
      starEl.addEventListener('click', doStar);
      starEl.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') doStar(ev);
      });

      cardBtn.onclick = () => {
        inspectedHex = item.hex;
        draft[activeSlot] = item.hex;
        if (activeSlot !== 'cardBg') draft.ofudaStock = '';
        renderHero();
        renderSlots();
        renderSwatches();
        renderHarmonies();
        renderPreviews();
      };
      frag.append(cardBtn);
    }
    grid.append(frag);
  };

  const renderCombos = () => {
    const host = labEl('jpcolCombosGrid74');
    if (!host) return;
    host.replaceChildren();
    const list =
      comboSource === 'dento' && typeof DENTOSHOKU_SWATCHES !== 'undefined'
        ? DENTOSHOKU_SWATCHES.map((sw) => ({
            id: 'dento-' + sw.id,
            jp: sw.jp,
            en: sw.name,
            note: t('Traditional Dentōshoku 4-ink print set', '日本の伝統色4色セット'),
            col1: String(sw.col1).toUpperCase(),
            col2: String(sw.col2).toUpperCase(),
            accent: String(sw.accent).toUpperCase(),
            gold: String(sw.gold).toUpperCase(),
            cardBg: String(sw.accent).toUpperCase(),
            ofudaStock: '',
          }))
        : JAPAN_COMBINATIONS74;
    for (const combo of list) {
      const el = document.createElement('article');
      el.className = 'jpcol74-combo-card';
      el.dataset.combo = combo.id;
      el.innerHTML =
        `<div class="jpcol74-combo-strip">` +
          [combo.col1, combo.col2, combo.accent, combo.gold]
            .map((h) => `<i style="background:${h}" title="${escXml(findClosestJapaneseInk74(h).jp + ' ' + h)}"></i>`)
            .join('') +
        `</div>` +
        `<div class="jpcol74-combo-meta">` +
          `<strong lang="ja">${escXml(combo.jp)} · ${escXml(combo.en)}</strong>` +
          `<small>${escXml(combo.note)}</small>` +
        `</div>` +
        `<div class="jpcol74-combo-actions">` +
          `<button type="button" data-cact="preview">${escXml(t('Preview', '試刷'))}</button>` +
          `<button type="button" data-cact="kit" class="primary">${escXml(t('Apply Full Kit', '全製品に適用'))}</button>` +
        `</div>`;
      el.querySelector('[data-cact="preview"]').onclick = () => {
        inspectedHex = combo.col1;
        Object.assign(draft, {
          col1: combo.col1,
          col2: combo.col2,
          accent: combo.accent,
          gold: combo.gold,
          cardBg: combo.cardBg || initialCardBg,
          ofudaStock: combo.ofudaStock || '',
        });
        renderHero();
        renderSlots();
        renderSwatches();
        renderHarmonies();
        renderPreviews();
      };
      el.querySelector('[data-cact="kit"]').onclick = () => {
        inspectedHex = combo.col1;
        Object.assign(draft, {
          col1: combo.col1,
          col2: combo.col2,
          accent: combo.accent,
          gold: combo.gold,
          cardBg: combo.cardBg || initialCardBg,
          ofudaStock: combo.ofudaStock || '',
        });
        applyJapanesePaletteToKit74(draft, {
          fullKit: true,
          allPlates: Boolean(labEl('chkColSeries74')?.checked),
        });
        renderHero();
        renderSlots();
        renderSwatches();
        renderHarmonies();
        renderPreviews();
        toast(t(`Applied "${combo.en}" across complete product kit`, `「${combo.jp}」配色を全製品キットに適用しました`));
      };
      host.append(el);
    }
  };

  const renderSavedPalettes = () => {
    const host = labEl('jpcolSavedList74');
    if (!host) return;
    const list = loadCustomPalettes74();
    host.replaceChildren();
    if (!list.length) {
      host.innerHTML = `<small class="jpcol74-empty-inline">${escXml(t('No saved palettes yet.', '保存された配色はまだありません。'))}</small>`;
      return;
    }
    for (const pal of list) {
      const row = document.createElement('div');
      row.className = 'jpcol74-saved-row';
      row.innerHTML =
        `<span class="jpcol74-mini-dots">${[pal.col1, pal.col2, pal.accent, pal.gold].map((h) => `<i style="background:${h}"></i>`).join('')}</span>` +
        `<strong class="jpcol74-saved-name">${escXml(pal.name)}</strong>` +
        `<button type="button" data-sact="load">${escXml(t('Load', '読込'))}</button>` +
        `<button type="button" data-sact="kit">${escXml(t('Kit', '一式'))}</button>` +
        `<button type="button" data-sact="del" class="btn-danger" aria-label="${escXml(t('Delete palette', '削除'))}">×</button>`;
      row.querySelector('[data-sact="load"]').onclick = () => {
        inspectedHex = pal.col1;
        Object.assign(draft, { col1: pal.col1, col2: pal.col2, accent: pal.accent, gold: pal.gold, cardBg: pal.cardBg || initialCardBg, ofudaStock: pal.ofudaStock || '' });
        renderHero();
        renderSlots();
        renderSwatches();
        renderHarmonies();
        renderPreviews();
      };
      row.querySelector('[data-sact="kit"]').onclick = () => {
        applyJapanesePaletteToKit74(pal, { fullKit: true, allPlates: Boolean(labEl('chkColSeries74')?.checked) });
        toast(t(`Applied "${pal.name}" to full kit`, `「${pal.name}」を全製品キットに適用しました`));
      };
      row.querySelector('[data-sact="del"]').onclick = () => {
        saveCustomPalettes74(loadCustomPalettes74().filter((x) => x.id !== pal.id));
        renderSavedPalettes();
      };
      host.append(row);
    }
  };

  const renderExtracted = () => {
    const host = labEl('jpcolExtractResult74');
    if (!host) return;
    if (!extractedResult) {
      host.innerHTML = `<small class="jpcol74-empty-inline">${escXml(t('Extract dominant colours from your active seal artwork or any uploaded reference image, automatically matched to traditional Japanese inks.', '現在の原画やアップロード画像から主要色を抽出し、近い日本の伝統色を自動提案します。'))}</small>`;
      return;
    }
    const { raw, nearest } = extractedResult;
    host.innerHTML =
      `<div class="jpcol74-extract-swatches">` +
      ['col1', 'col2', 'accent', 'gold']
        .map((k) => {
          const n = nearest[k];
          return `<div class="jpcol74-extract-item">` +
            `<span class="jpcol74-extract-pair"><i style="background:${raw[k]}" title="Extracted ${raw[k]}"></i><i style="background:${n.hex}" title="${escXml(n.jp)} ${n.hex}"></i></span>` +
            `<strong lang="ja">${escXml(n.jp)}</strong><small>${escXml(n.en)} · ${escXml(n.hex)}</small></div>`;
        })
        .join('') +
      `</div>` +
      `<div class="jpcol74-extract-actions">` +
        `<button type="button" id="btnUseExtractedRaw74">${escXml(t('Load Extracted', '抽出色を読込'))}</button>` +
        `<button type="button" id="btnUseExtractedJp74">${escXml(t('Load Nearest Japanese Inks', '近い伝統色を読込'))}</button>` +
        `<button type="button" id="btnApplyExtractedKit74" class="primary">${escXml(t('Apply Nearest to Full Kit', '伝統色を全製品に適用'))}</button>` +
      `</div>`;

    labEl('btnUseExtractedRaw74').onclick = () => {
      inspectedHex = raw.col1;
      Object.assign(draft, raw, { cardBg: initialCardBg, ofudaStock: '' });
      renderHero();
      renderSlots();
      renderSwatches();
      renderHarmonies();
      renderPreviews();
    };
    labEl('btnUseExtractedJp74').onclick = () => {
      inspectedHex = nearest.col1.hex;
      Object.assign(draft, {
        col1: nearest.col1.hex,
        col2: nearest.col2.hex,
        accent: nearest.accent.hex,
        gold: nearest.gold.hex,
        cardBg: initialCardBg,
        ofudaStock: '',
      });
      renderHero();
      renderSlots();
      renderSwatches();
      renderHarmonies();
      renderPreviews();
    };
    labEl('btnApplyExtractedKit74').onclick = () => {
      const jpPal = {
        col1: nearest.col1.hex,
        col2: nearest.col2.hex,
        accent: nearest.accent.hex,
        gold: nearest.gold.hex,
      };
      inspectedHex = jpPal.col1;
      Object.assign(draft, jpPal, { cardBg: initialCardBg, ofudaStock: '' });
      applyJapanesePaletteToKit74(jpPal, { fullKit: true, allPlates: Boolean(labEl('chkColSeries74')?.checked) });
      renderHero();
      renderSlots();
      renderSwatches();
      renderHarmonies();
      renderPreviews();
      toast(t('Applied extracted Japanese palette to full kit', '抽出した伝統色パレットを全製品キットに適用しました'));
    };
  };

  if (onBack && labEl('btnBackCol74')) labEl('btnBackCol74').onclick = onBack;
  if (labEl('btnOpenFullInk86_74')) labEl('btnOpenFullInk86_74').onclick = () => openInkLibrary();

  area.querySelectorAll('#jpcolSwatchTabs74 button').forEach((b) => {
    b.onclick = () => {
      swatchTab = b.dataset.stab;
      area.querySelectorAll('#jpcolSwatchTabs74 button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      renderSwatches();
    };
  });
  area.querySelectorAll('#jpcolHarmonySize4236 button').forEach((b) => {
    b.onclick = () => {
      harmonySize = Number(b.dataset.hsize) || 4;
      area.querySelectorAll('#jpcolHarmonySize4236 button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      renderHarmonies();
    };
  });
  area.querySelectorAll('#jpcolComboTabs4236 button').forEach((b) => {
    b.onclick = () => {
      comboSource = b.dataset.csource;
      area.querySelectorAll('#jpcolComboTabs4236 button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      renderCombos();
    };
  });
  labEl('inpColSearch74').oninput = renderSwatches;
  labEl('selColFamily74').onchange = renderSwatches;
  labEl('selColBright4236').onchange = renderSwatches;
  labEl('selColSat4236').onchange = renderSwatches;
  labEl('selColSort4236').onchange = renderSwatches;
  labEl('chkColLinkCard4236').onchange = renderPreviews;

  labEl('btnResetColDraft4236').onclick = () => {
    Object.assign(draft, initialDraft);
    inspectedHex = draft[activeSlot] || draft.col1;
    renderHero();
    renderSlots();
    renderSwatches();
    renderHarmonies();
    renderPreviews();
  };
  labEl('btnApplySeal74').onclick = () => {
    const linkCard = Boolean(labEl('chkColLinkCard4236')?.checked);
    const applyCardBgOnly = !linkCard && draft.cardBg !== initialCardBg;
    applyJapanesePaletteToKit74(draft, {
      fullKit: false,
      linkCard,
      applyCardBgOnly,
      allPlates: Boolean(labEl('chkColSeries74')?.checked),
    });
    renderSwatches();
    toast(t('Applied Japanese palette to seal', '配色をシールに適用しました'));
  };
  labEl('btnApplyFullKit74').onclick = () => {
    applyJapanesePaletteToKit74(draft, { fullKit: true, allPlates: Boolean(labEl('chkColSeries74')?.checked) });
    renderSwatches();
    toast(t('Applied Japanese palette across complete product kit', '配色を全製品キットに適用しました'));
    if (typeof playHankoStamp77 === 'function') playHankoStamp77('色', t('Kit Coloured', '配色適用'));
  };
  labEl('btnSaveCustomPal74').onclick = () => {
    const inp = labEl('inpCustomPalName74');
    const saved = addCustomPalette74(inp.value, draft);
    inp.value = '';
    renderSavedPalettes();
    toast(t(`Saved custom palette "${saved.name}"`, `カスタム配色「${saved.name}」を保存しました`));
  };
  labEl('btnExtractActiveArt74').onclick = async () => {
    const res = await extractJapanesePaletteFromArt74();
    if (!res) {
      toast(t('Upload artwork onto the active seal first, or use Upload Image…', '原画を読み込むか「画像から抽出…」を使ってください'));
      return;
    }
    extractedResult = res;
    renderExtracted();
    toast(t('Extracted palette from active artwork', '現在の原画から配色を抽出しました'));
  };
  labEl('inpExtractArt74').onchange = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const res = await extractJapanesePaletteFromArt74(reader.result);
      if (!res) {
        toast(t('Could not extract vivid pigments from that image', 'この画像から配色を抽出できませんでした'));
        return;
      }
      extractedResult = res;
      renderExtracted();
      toast(t('Extracted Japanese palette from image', '画像から伝統色パレットを抽出しました'));
    };
    reader.readAsDataURL(file);
  };

  renderHero();
  renderSlots();
  renderSwatches();
  renderHarmonies();
  renderCombos();
  renderSavedPalettes();
  renderExtracted();
  renderPreviews();
}
