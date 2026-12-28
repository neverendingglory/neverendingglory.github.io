'use strict';

// Stable per-class indices. The original short site is always habitat zero.
// Each origin supplies an index label and a sentence for the longer entry.
const ecology59 = {
  kaiju: {
    sites:['a flooded quarry|水没した採石場','a sea fort|海上要塞'],
    origins:[
      ['Harbour excavation|港の掘削','A dredger broke through the roof of its underground den. Workers mistook the first tremor for a snapped cable.|浚渫船が地下の巣の天井を破った。作業員は最初の揺れをワイヤーの破断だと思った。'],
      ['Offshore migration|外海からの渡来','A line of deep impressions on the seabed traces its journey from a volcanic island that no longer appears on charts.|海底に続く深いくぼみが、今は海図にない火山島からの道筋を示している。']
    ]},
  yokai: {
    sites:['a lantern market|灯籠市','a cedar grove|杉林'],
    origins:[
      ['Festival night|祭りの夜','A lantern maker heard a voice inside the last lantern left unsold. By morning its paper shell lay neatly folded on the doorstep.|提灯職人が売れ残った最後の提灯から声を聞いた。翌朝、店先には提灯の紙がきちんと畳んであった。'],
      ['Forgotten offering|忘れられた供物','A forgotten offering vanished on the hundredth night. A tiny footprint in the rice flour was the first sign of a new resident.|百夜目に忘れられた供物が消えた。米粉についた小さな足跡が新しい住人の最初のしるしだった。']
    ]},
  mutant: {
    sites:['a warm spring|温泉','a disused canal|廃水路'],
    origins:[
      ['Flood season|洪水の季節','After the river changed course, a surveyor found an empty translucent casing on the old bank. Its markings matched the first sketches of the creature.|川筋が変わった後、測量士が旧河岸で半透明の抜け殻を拾った。模様は最初の目撃画と一致した。'],
      ['Mineral pool|鉱泉','A pale growth appeared overnight in a mineral pool. Each morning it lay a little closer to the bank until it finally disappeared.|鉱泉に一夜で白い塊が生じた。朝ごとに岸へ近づき、やがて姿を消した。']
    ]},
  machine: {
    sites:['a rail depot|車両基地','a relay station|中継所'],
    origins:[
      ['Salvage yard|解体場','A salvage crew assembled it from parts bearing twelve different serial numbers. Nobody remembers installing the switch that woke it.|解体工が十二種類の製造番号を持つ部品を組み上げた。起動スイッチを付けた覚えのある者はいない。'],
      ['Night shift|夜勤','An idle production line restarted during a blackout. The night supervisor found a single empty crate beneath the loading chute.|停電の最中に休止中の製造ラインが動き出した。夜勤の責任者が搬出口で見つけたのは空の木箱一つだけだった。']
    ]},
  sea: {
    sites:['a coral shelf|サンゴの棚','a sunken wreck|沈没船'],
    origins:[
      ['Black smoker|熱水噴出孔','A survey vessel traced a slow pulse to a field of deep sea vents. The pulse moved against the current when the vessel turned away.|調査船はゆっくりした脈動を深海の熱水噴出孔まで追った。船が方向を変えると脈動は潮に逆らって動いた。'],
      ['Submerged cave|海底洞窟','Divers found a clutch of empty cases inside a cave exposed by a rockfall. Only one trail led out into open water.|落石で現れた洞窟で潜水士が空の殻をいくつも発見した。外海へ続く跡は一本だけだった。']
    ]},
  alien: {
    sites:['a radio dish|電波望遠鏡','an old observatory|古い天文台'],
    origins:[
      ['Meteor shower|流星雨','The last light of a meteor shower stopped above the valley for nine minutes. A ring of warm stones marked its landing place.|流星雨の最後の光が谷の上で九分間静止した。着地点には温かい石が輪を描いていた。'],
      ['Unmanned probe|無人探査機','A returning probe weighed more than it had at launch. The extra mass vanished before the recovery team could open the hatch.|帰還した探査機は打ち上げ時より重かった。回収班が扉を開く前に余分な重さは消えていた。']
    ]},
  spirit: {
    sites:['a ferry landing|渡船場','a closed theatre|閉館した劇場'],
    origins:[
      ['Unclaimed luggage|忘れ物','A porter opened an unclaimed trunk after thirty years. A cold draught escaped, carrying the scent of the coast in winter.|三十年後に荷物係が引き取り手のないトランクを開けた。冬の海辺の匂いを帯びた冷気が流れ出た。'],
      ['Last departure|最後の出発','An old timetable lists one departure after midnight with no destination. Witnesses first reported the apparition the night that service ended.|古い時刻表に行き先のない深夜便が一本ある。廃止の夜に初めて幽霊の姿が報告された。']
    ]},
  oni: {
    sites:['a stone bridge|石橋','a mountain kiln|山の窯場'],
    origins:[
      ['Split boulder|割れた巨石','Lightning split a boulder above the village. A trail of red clay ran from the hollow centre to the first house below.|村の上の巨石を雷が割った。空洞の中心から麓の一軒目まで赤土の跡が続いた。'],
      ['Broken vow|破られた誓い','A mason broke a promise to finish a bridge before winter. On the first snowy morning a stranger arrived to collect the debt.|石工が冬までに橋を完成させる約束を破った。初雪の朝、見知らぬ者が取り立てに現れた。']
    ]},
  artificial: {
    sites:['a glasshouse|温室','a test chamber|試験室'],
    origins:[
      ['Trial specimen|試作個体','The makers signed their initials inside a hollow mould. When it opened, the same initials appeared on the specimen in reverse.|制作者たちは型の内側に頭文字を刻んだ。型を開くと同じ文字が反転して個体に現れた。'],
      ['Abandoned prototype|放棄された試作品','A curator found the prototype among a collection of teaching models. It had rearranged the other specimens in order of age.|学芸員が教材模型の中から試作品を見つけた。他の標本はその個体によって年齢順に並べ直されていた。']
    ]},
  ancient: {
    sites:['a buried forest|埋没林','a basalt cave|玄武岩の洞窟'],
    origins:[
      ['Thawing ice|氷解','A retreating glacier exposed a chamber lined with fern leaves. Fresh tracks began at its entrance before the ice had finished melting.|後退する氷河がシダの葉に覆われた空洞を露出させた。氷が解けきる前に入口から新しい跡が伸びた。'],
      ['Exposed strata|露出した地層','A cliff collapsed after a week of rain. The outline in the exposed rock was empty by the time the geologists returned.|一週間の雨で崖が崩れた。地質学者が戻る頃には岩肌の輪郭の中は空になっていた。']
    ]},
  parasite: {
    sites:['a hollow reed|空洞の葦','a tidal pool|潮だまり'],
    origins:[
      ['Discarded shell|捨てられた殻','A collector heard two rhythms inside a shell that appeared empty. One pulse followed the collector home.|収集家は空に見える殻の中から二つの拍動を聞いた。一方の拍動は家までついてきた。'],
      ['Travelling colony|移動する群体','A trail of silk linked a row of abandoned nests. The final strand moved between them even on windless days.|糸が一列の空き巣を結んでいた。最後の一本は風のない日にも巣の間を動いた。']
    ]},
  unknown: {
    sites:['a dry riverbed|涸れた川底','a shuttered arcade|閉まった商店街'],
    origins:[
      ['Unmarked photograph|無記名の写真','An undated photograph shows a blurred shape beside a survey marker. A second print taken years later shows it in precisely the same place.|日付のない写真に測量標の横のぼやけた姿が残る。数年後の写真にも全く同じ場所に写っている。'],
      ['Lost field journal|紛失した野帳','The first record survives in a field journal found under a floorboard. The author left a detailed sketch but tore out the map.|最初の記録は床下から見つかった野帳に残る。作者は精密な写生を残したが地図を破り取っていた。']
    ]}
};

function ecologyKind59(traits) {
  return Object.hasOwn(ecology59,traits.kind) ? traits.kind : 'unknown';
}
function ecologySites59(kind) {
  return [fieldSites43[kind],...ecology59[kind].sites];
}
function cleanEcology59(raw) {
  if (!raw || typeof raw.kind!=='string' || !Object.hasOwn(ecology59,raw.kind)) return null;
  const clean={kind:raw.kind};
  for (const [key,count] of [['site',3],['origin',2],['habit',4]]) {
    if (Number.isInteger(raw[key]) && raw[key]>=0 && raw[key]<count) clean[key]=raw[key];
  }
  for (const code of ['en','ja']) {
    if (typeof raw[code]==='string' && raw[code].trim()) clean[code]=raw[code].slice(0,1200);
  }
  return clean;
}
function ecologyFor59(traits,name,raw) {
  const kind=ecologyKind59(traits);
  const seed=Array.from(String(name || '').trim().toLowerCase()).reduce((v,c)=>(v*31+c.codePointAt(0))>>>0,0);
  const saved=cleanEcology59(raw);
  const profile={kind,site:seed%3,origin:Math.floor(seed/3)%2,habit:Math.floor(seed/6)%4};
  if (saved?.kind===kind) return {...profile,...saved};
  // An artist's separate language editions survive changes of class.
  for (const code of ['en','ja']) if (saved?.[code]) profile[code]=saved[code];
  return profile;
}
function ecologyText60(traits,eco,power,ja) {
  const tr=pair=>pair.split('|')[ja?1:0];
  const site=tr(ecologySites59(eco.kind)[eco.site]);
  const [label,story]=ecology59[eco.kind].origins[eco.origin].map(tr);
  const habit=tr(guideHabits56[eco.kind][eco.habit]);
  const [ability,weakness,legend]=guidePowers47[resolvePower58(traits,power)].map(tr);
  const key=['eyes','mouth','feature','surface','shape','tone','detail','balance','contrast']
    .map(k=>traits[k]).find(v=>Object.hasOwn(fieldObservations43,v)||Object.hasOwn(fieldAlternates43,v));
  const feature=key ? tr(fieldObservations43[key] || fieldAlternates43[key]) : '';
  const home=ja ? `現在の生息地は${site}の周辺。` : `Its range now centres on ${site}.`;
  const limit=ja ? `得意技は「${ability}」。弱点は${weakness}とされる。` :
    `Observers call this ability “${ability}” and list ${weakness.toLowerCase()} as its weakness.`;
  const generated=[story,[home,habit,feature].filter(Boolean).join(ja?'':' '),legend+(ja?'':' ')+limit].join('\n\n');
  return {site,label,habit,generated,body:eco[ja?'ja':'en'] || generated};
}
function savedEcology60(item) {
  const profile=guideLibrary48(item?.monsterProfile43);
  if (!profile?.ecology) return null;
  const traits=libraryTraits65(item,profile);
  const eco=ecologyFor59(traits,item.name,profile.ecology);
  return {en:ecologyText60(traits,eco,profile.power,false),ja:ecologyText60(traits,eco,profile.power,true)};
}

// Keep long-form writing in the dialog draft until the user saves or applies.
function mountEcology60(q,profile,name,lang,refresh) {
  const t=pickEnJa;
  let data=cleanEcology59(profile?.ecology);
  const editor=q('#guideBio60');
  const fields={site:q('#guideSite59'),origin:q('#guideOrigin59'),habit:q('#guideHabit59')};
  const state=q('#guideBioStatus60');
  function indicate() {
    const custom=!!data[lang.value];
    state.textContent=custom ? t('Custom biography. Changes to traits leave your text intact.','編集済みの伝記です。特徴を変えても文章は保持されます。') :
      t('Generated from this profile. Editing saves a separate version in this language.','設定から自動作成。編集するとこの言語の文章が保存されます。');
    q('#guideAuto60').hidden=!custom;
  }
  editor.oninput=()=>{
    const code=lang.value;
    data[code]=editor.value;
    indicate();
  };
  editor.onchange=()=>{ if (!editor.value.trim()) {delete data[lang.value]; refresh();} };
  q('#guideAuto60').onclick=async()=>{
    const code=lang.value;
    if (!await studioConfirm(t('Replace this language’s edited biography with the generated version?','この言語の編集済み伝記を自動生成の文章に戻しますか？'))) return;
    delete data[code];
    refresh();
  };
  for (const [k,sel] of Object.entries(fields)) {
    sel.onchange=()=>{data[k]=Number(sel.value);refresh();};
  }
  return {
    value:()=>({...data}),
    render(traits,power) {
      data=ecologyFor59(traits,name,data);
      const ja=lang.value==='ja';
      const choices={site:ecologySites59(data.kind),origin:ecology59[data.kind].origins.map(row=>row[0]),habit:guideHabits56[data.kind]};
      for (const [k,sel] of Object.entries(fields)) {
        sel.lang=lang.value;
        sel.replaceChildren(...choices[k].map((pair,i)=>new Option(pair.split('|')[ja?1:0],String(i))));
        sel.value=String(data[k]);
      }
      const text=ecologyText60(traits,data,power,ja);
      editor.lang=lang.value;
      editor.value=text.body;
      indicate();
    }
  };
}

// Export the two saved accounts as readable text, with the printed note only once.
function biographyText62(entry) {
  const names=[...new Set([entry.enName,entry.jpName].filter(Boolean))];
  const sections=[entry.numLabel+' · '+names.join(' / ')];
  for (const code of ['en','ja']) {
    const a=entry.ecology[code];
    const labels=code==='ja' ? ['日本語','起源','生息地','行動'] : ['English','Origin','Habitat','Behaviour'];
    sections.push([labels[0],labels[1]+': '+a.label,labels[2]+': '+a.site,labels[3]+': '+a.habit,'',a.body].join('\n'));
  }
  if (entry.savedItem.bio) sections.push('Seal notes / シール解説\n'+entry.savedItem.bio);
  return sections.join('\n\n')+'\n';
}

function libraryTraits65(item,profile) {
  return {...profile.observed,...Object.fromEntries(Object.entries(creatorTraits43(item.model)).filter(([,v])=>v)),...profile.traits};
}

function ecologyFields65(prefix='') {
  const t=pickEnJa;
  return `<label>${t('Habitat','生息地')}<select class="folio-field-sm" id="${prefix}guideSite59"></select></label>
          <label>${t('Origin story','起源')}<select class="folio-field-sm" id="${prefix}guideOrigin59"></select></label>
          <label>${t('Behaviour','行動')}<select class="folio-field-sm" id="${prefix}guideHabit59"></select></label>
          <label>${t('Encyclopaedia biography','図鑑の伝記')}<textarea maxlength="1200" rows="9" id="${prefix}guideBio60"></textarea></label>
          <p id="${prefix}guideBioStatus60"></p>
          <button type="button" class="ink-btn" id="${prefix}guideAuto60">${t('Restore generated text','自動生成に戻す')}</button>`;
}

// Edit a library draft in isolation. Only an explicit save updates the existing item.
function editLibraryEcology65(item,language,onSaved) {
  const t=pickEnJa;
  const profile=guideLibrary48(item.monsterProfile43 || {});
  const traits=libraryTraits65(item,profile);
  const dialog=document.createElement('dialog');
  dialog.id='libraryEcology65';
  dialog.setAttribute('aria-labelledby','libraryTitle65');
  dialog.innerHTML=`
    <header><h2 id="libraryTitle65">${escXml(item.name)} · ${t('Ecology & biography','生態と伝記')}</h2></header>
    <section>
      <label>${t('Field Guide class','図鑑の分類')}<select class="folio-field-sm" id="libraryKind65"></select></label>
      <label>${t('Biography language','伝記の言語')}<select class="folio-field-sm" id="libraryLang65">
        <option value="en">English</option><option value="ja">日本語</option></select></label>
      ${ecologyFields65('lib')}
      <p role="status">${t('Saves to this library entry only. The active seal and its printed notes stay unchanged.','ライブラリのこの項目のみ保存します。現在のシールと印刷用の解説は変わりません。')}</p>
    </section>
    <footer>
      <button type="button" class="ink-btn" id="libraryCancel65">${t('Cancel','キャンセル')}</button>
      <button type="button" class="ink-btn-oxblood" id="librarySave65">${t('Save ecology','生態を保存')}</button>
    </footer>`;
  const q=sel=>dialog.querySelector(sel);
  const lang=q('#libraryLang65'), kind=q('#libraryKind65');
  for (const [key,label] of Object.entries(guideTraits43.kind[1])) kind.add(new Option(t(...label.split('|')),key));
  const originalKind=ecologyKind59(traits);
  kind.value=originalKind;
  lang.value=language;
  const editor=mountEcology60(sel=>q('#lib'+sel.slice(1)),profile,item.name,lang,refresh);
  function refresh() {
    editor.render({...traits,kind:kind.value},profile.power);
  }
  lang.onchange=kind.onchange=refresh;
  refresh();
  dialog.onclose=()=>dialog.remove();
  q('#libraryCancel65').onclick=()=>dialog.close();
  q('#librarySave65').onclick=async()=>{
    const save=q('#librarySave65');
    save.disabled=true;
    const updated={...profile,ecology:editor.value()};
    if (kind.value!==originalKind) updated.traits={...profile.traits,kind:kind.value};
    try {
      const saved=await upsertCharacterLibraryItem86({id:item.id,monsterProfile43:updated});
      if (!saved) throw Error('Missing library entry');
    } catch {
      q('[role=status]').textContent=t('Could not save ecology. Please retry.','保存できませんでした。もう一度お試しください。');
      save.disabled=false;
      return;
    }
    dialog.close();
    onSaved(lang.value);
  };
  document.body.append(dialog);
  dialog.showModal();
}
