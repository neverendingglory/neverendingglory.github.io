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
  const find = hex=>inks.find(i=>i.hex===hex);
  const dlg = document.createElement('dialog');
  dlg.id = 'ink86';
  dlg.setAttribute('aria-labelledby','inkTitle86');
  dlg.innerHTML = `
    <header><span class="seal86">色</span><h2 id="inkTitle86">${inkLibraryTitle()}</h2><span class="sub86">${t('日本の伝統色','DENTŌSHOKU')}</span>
      <button id="cancel86" aria-label="${t('Cancel','キャンセル')}">×</button></header>
    <div class="body86">
      <aside><div id="art86"></div><div id="channels86"></div>
        <div class="selected86"><span id="name86"></span><button id="star86" aria-label="${t('Favourite ink','お気に入り')}"></button></div>
        <div id="mixer86"></div>
      </aside>
      <section><div class="tools86">
        <input type="search" id="query86" placeholder="${t('Search kanji, name or hex','漢字・ローマ字・カラーコード')}" aria-label="${t('Search inks','色を検索')}">
        <select id="family86" aria-label="${t('Colour family','色相')}"></select>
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
  const tabs = [['all',t('All inks','全色')],['stars',t('Favourites','お気に入り')],['recent',t('Recent','最近')],['pairs',t('Pairs','補色')]];
  for(const [id,label] of tabs) {
    const b=button(q('tabs'),label,()=>{
      if(id==='pairs') pairings=pairs(draft[channel]);
      q('query').value='';q('family').value='';filter=id;grid();
    });
    b.dataset.filter=id;
  }
  const count=document.createElement('output');
  q('tabs').append(count);
  q('family').add(new Option(t('All colours','すべて'),''));
  families.forEach((f,i)=>q('family').add(new Option(f,String(i))));
  q('family').onchange=q('query').oninput=()=>grid();
  const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\s#-]/g,'');
  function grid(preserve=false) {
    const el=q('grid'), top=el.scrollTop, term=norm(q('query').value);
    for(const b of q('tabs').querySelectorAll('button')) b.setAttribute('aria-pressed',String(b.dataset.filter===filter));
    const list=filter==='all'? inks : filter==='pairs'?pairings: [...(filter==='stars'? favourites : recent)].map(hex=>find(hex)||{jp:'調色',name:t('Custom','調色'),hex,family:inkFamily(hex)});
    const visible=list.filter(i=>(q('family').value==='' || +q('family').value===i.family) &&
      norm(i.jp+i.name+i.hex+families[i.family]).includes(term));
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
    if(mix) Coloris.set({parent:q('mixer'),themeMode:'light',alpha:false,format:'hex',inline:true,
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
