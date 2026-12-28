'use strict';

// Stable keys are stored per plate. The two language columns share the same facts.
const guideTraits43 = {
  kind: ['Class|分類', {
    kaiju:'Kaiju|怪獣', yokai:'Yōkai|妖怪', mutant:'Mutant|変異体', machine:'Machine|機械獣',
    sea:'Deep-sea beast|深海獣', alien:'Alien|宇宙生物', spirit:'Spectre|幽霊', oni:'Oni|鬼',
    artificial:'Artificial life|人工生命', ancient:'Ancient beast|古代獣', parasite:'Parasite|寄生生物', unknown:'Unidentified|未確認生物'
  }],
  shape: ['Outline|輪郭', {
    round:'Rounded|丸型', wide:'Wide|横長', tall:'Tall|縦長', jagged:'Irregular|不定形'
  }],
  eyes: ['Eyes|目', {
    one:'One eye|一つ目', three:'Three eyes|三つ目', many:'Many eyes|多眼', blind:'Eyeless|目なし', visor:'Visor|バイザー', spiral:'Spiral|渦巻き'
  }],
  mouth: ['Mouth|口', {
    fang:'Fangs|牙', grin:'Stitched grin|縫い口', ring:'Circular jaws|環状の口', tusk:'Tusks|大牙', vent:'Grille|グリル', beak:'Beak|くちばし'
  }],
  surface: ['Surface|表面', {
    scales:'Scales|鱗', ceramic:'Porcelain|陶器', circuit:'Circuits|回路', armour:'Armour|鎧', flesh:'Flesh|肉質', soft:'Rubbery|ゴム質'
  }],
  feature: ['Feature|特徴', {
    horn:'Single horn|一本角', horns:'Horns|角', wing:'Bat wings|コウモリの翼', tails:'Nine tails|九尾', antenna:'Antenna|アンテナ', tentacles:'Tentacles|触手'
  }],
  tone: ['Main colour|主な色', {
    red:'Red|赤', pink:'Pink|桃', amber:'Amber|琥珀', green:'Green|緑', blue:'Blue|青', violet:'Violet|紫', black:'Dark|暗色', white:'Pale|淡色', grey:'Grey|灰色'
  }]
};

function creatorTraits43(model) {
  if (!model) return {};
  const part = k => Number.isInteger(model[k]?.n) ? model[k].n : undefined;
  return {
    kind: ({ 0:'oni', 2:'yokai', 3:'yokai', 4:'yokai', 7:'machine', 8:'spirit' })[part('Head')],
    shape: part('Head') === 1 && !part('Body') ? 'round' : undefined,
    eyes: ({ 3:'one', 4:'three', 6:'visor', 7:'spiral' })[part('Eyes')],
    mouth: ({ 0:'fang', 5:'vent', 6:'grin', 7:'tusk' })[part('Mouth')] || (part('Nose') === 2 ? 'beak' : undefined),
    surface: ({ 2:'scales', 5:'ceramic', 6:'circuit' })[part('Skin')] || (part('Body') === 2 ? 'armour' : undefined),
    feature: ({ 6:'wing', 8:'tails' })[part('Extras')] || ({ 0:'horns', 4:'horn', 6:'antenna' })[part('Horns')]
  };
}

// Quantise visible pixels only. Opaque backgrounds are not reliable silhouettes.
function measureArtwork43(img) {
  const scale = 160 / Math.max(img.naturalWidth, img.naturalHeight);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const bins = {};
  let left = w, top = h, right = -1, bottom = -1, count = 0, corners = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i+3] < 128) continue;
    const x = (i/4) % w, y = Math.floor(i/4/w);
    if ((!x || x === w-1) && (!y || y === h-1)) corners++;
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
    count++;
    const r = data[i], g = data[i+1], b = data[i+2];
    const hi = Math.max(r,g,b), delta = hi - Math.min(r,g,b);
    let tone;
    if (hi < 55) tone = 'black';
    else if (delta < 26) tone = hi > 208 ? 'white' : 'grey';
    else {
      const hue = ((hi === r ? (g-b)/delta : hi === g ? 2+(b-r)/delta : 4+(r-g)/delta) * 60 + 360) % 360;
      tone = hue < 18 || hue >= 350 ? (b > 120 && r > 195 ? 'pink' : 'red') :
        hue < 68 ? 'amber' : hue < 170 ? 'green' : hue < 255 ? 'blue' : hue < 310 ? 'violet' : 'pink';
    }
    bins[tone] = (bins[tone] || 0) + 1;
  }
  if (count < 64 || corners >= 3 || count > w*h*0.96) return {};
  const width = right-left+1, height = bottom-top+1;
  const ratio = width/height, fill = count/(width*height);
  const shape = ratio > 1.33 ? 'wide' : ratio < 0.75 ? 'tall' : fill < 0.55 ? 'jagged' :
    fill >= 0.68 && fill <= 0.85 && Math.abs(1-ratio) < 0.15 ? 'round' : undefined;
  const tone = Object.keys(bins).sort((a,b) => bins[b]-bins[a])[0];
  return { shape, tone: bins[tone] >= count*0.22 ? tone : undefined };
}

const fieldObservations43 = {
  round:'Its round outline is often mistaken for a moon.|丸い姿はよく月と間違われる。',
  wide:'Its broad silhouette spans a whole alley.|横に広い影が路地いっぱいに広がる。',
  tall:'Its tall outline resembles a lamp post at dusk.|夕暮れには街灯に見えるほど背が高い。',
  jagged:'No two sketches agree on its outline.|輪郭を同じように描いた記録がない。',
  one:'Its single eye stays open during eclipses.|日食の間も一つ目を閉じない。',
  three:'Its third eye opens just before a storm.|嵐の直前に第三の目が開く。',
  many:'Its many eyes blink in a slow wave.|無数の目が波打つようにまばたきする。',
  blind:'It has no eyes and tracks the faintest tremor.|目はなく微かな振動を追う。',
  visor:'A second skyline appears in its visor.|バイザーにもう一つの街が映る。',
  spiral:'Its spiral eyes turn against the clock.|渦巻きの目が反時計回りに回る。',
  fang:'Its fangs leave paired marks in stone.|石に二つ並んだ牙の跡を残す。',
  grin:'A new stitch appears each time it laughs.|笑うたびに口の縫い目が増える。',
  ring:'Its jaws open like a trap in every direction.|環状の口が罠のように全方向に開く。',
  tusk:'Its tusks hum in the presence of iron.|鉄に近づくと大牙が低く鳴る。',
  vent:'A low whistle escapes through its grille.|グリルから低い笛の音が漏れる。',
  beak:'Its beak taps out a warning in groups of five.|くちばしを五回ずつ鳴らし警告する。',
  scales:'Its scales click together before it moves.|動く前に鱗が触れ合って鳴る。',
  ceramic:'Fine maps appear in its porcelain cracks.|陶器のひびに小さな地図が現れる。',
  circuit:'Its circuits pulse in time with nearby clocks.|回路が近くの時計に合わせて光る。',
  armour:'Its armour bears the marks of old battles.|鎧には古い戦いの傷が残る。',
  flesh:'Its skin ripples at the sound of a bell.|鐘の音で皮膚が波打つ。',
  soft:'Its rubbery hide springs back after a blow.|打たれても弾力のある皮が元に戻る。',
  horn:'Its lone horn points to the nearest fault line.|一本角が近くの断層を指す。',
  horns:'Its horns ring at two distinct pitches.|角が二つの異なる音を響かせる。',
  wing:'Its folded wings resemble a ragged cloak.|畳んだ翼が古い外套に見える。',
  tails:'Each of its nine tails casts a separate shadow.|九本の尾が別々の影を落とす。',
  antenna:'Its antenna picks up lost radio signals.|アンテナが途絶えた電波を拾う。',
  tentacles:'Its tentacles tie knots while it rests.|休む間も触手が結び目を作る。'
};

const fieldSites43 = {
  kaiju:'the harbour wall|港の防波堤', yokai:'a shrine gate|神社の鳥居', mutant:'a drain outlet|排水口',
  machine:'a silent foundry|静かな鋳物工場', sea:'a deep trench|深い海溝', alien:'a meteor crater|隕石の跡',
  spirit:'an empty inn|無人の宿', oni:'a mountain pass|山の峠', artificial:'a sealed lab|封鎖された研究所',
  ancient:'a fossil bed|化石層', parasite:'a vacant shell|空の貝殻', unknown:'the old boundary|古い境界線'
};

// Alternate observations keep short profiles useful without inferring anatomy from a colour.
const fieldAlternates43 = {
  visor:'The visor reflects tomorrow’s weather.|バイザーには明日の空が映る。',
  spiral:'Its pupils unwind when the moon rises.|月が昇ると瞳の渦がほどける。',
  grin:'A red thread holds its smile in place.|赤い糸で笑顔を縫い留めている。',
  tusk:'Rings in the tusks record harsh winters.|大牙の年輪に厳冬の記録が残る。',
  vent:'A paper tag flutters against its grille.|グリルに貼った札が震える。',
  beak:'Its beak can split a coin down the middle.|くちばしで硬貨を真っ二つに割る。',
  ceramic:'Rain beads along the cracks in its glaze.|釉薬のひびに雨粒が並ぶ。',
  circuit:'Its circuits light up one by one at dusk.|日暮れに回路が順々に光る。',
  armour:'Loose coins rattle under its armour.|鎧の下で小銭が鳴っている。',
  flesh:'A touch leaves a mark until the next tide.|触れた跡は次の潮まで残る。',
  soft:'It leaves a perfect print in wet clay.|湿った粘土に柔らかい皮の跡を残す。',
  horn:'Its horn grows a finger’s width each year.|一本角は毎年指一本分伸びる。',
  horns:'Its horns catch whispers from far away.|遠くのささやきを角が拾う。',
  tails:'The ninth tail moves before the others.|九本目の尾がいつも先に動く。',
  antenna:'Its antenna turns towards buried wires.|アンテナは地中の電線の方を向く。',
  round:'When still, it passes for a polished stone.|動きを止めると磨かれた石に見える。',
  wide:'It blocks the narrowest passage at dusk.|日暮れには狭い通路をふさいでしまう。',
  tall:'Only the top of its shadow reaches the roofs.|影の先だけが屋根に届く。',
  jagged:'Its edges seem to shift in the twilight.|薄明かりの中で輪郭が揺れる。',
  one:'Its eye reflects a different season.|一つ目には違う季節が映る。',
  three:'Two eyes sleep while the third keeps watch.|二つの目が眠る間も三つ目が見張る。',
  many:'One eye always watches the way back.|一つの目は必ず帰り道を見張る。',
  blind:'With no eyes, it follows echoes through stone.|目はなく石を伝わる反響をたどる。',
  ring:'Its circular bite leaves a perfect disc.|丸い噛み跡の中央に円盤が残る。',
  fang:'The tips of its fangs glow before rain.|雨の前には牙の先が光る。',
  wing:'Its wings fold silently at sunrise.|日の出とともに静かに翼を畳む。',
  tentacles:'Each tentacle probes a different route.|触手が別々の道を探る。',
  scales:'A shed scale still rings when struck.|落ちた鱗を叩くと今も音が響く。',
  pink:'At dusk its pink fades to the colour of ash.|日暮れには桃色が灰色に変わる。',
  red:'A red afterimage lingers in its wake.|通った後に赤い残像が残る。',
  blue:'Its blue deepens in the hours before dawn.|夜明け前には青みが深くなる。',
  green:'In green light its outline disappears.|緑の光で輪郭が消える。',
  amber:'An amber glow marks its hiding place.|琥珀色の光が隠れ場所を示す。',
  grey:'Its grey outline fades into stone.|灰色の姿が石に溶け込む。',
  black:'Its dark outline seems to swallow light.|暗い輪郭が光を吸い込むように見える。',
  white:'Its pale outline shows through thick mist.|濃い霧にも淡い輪郭が浮かぶ。',
  violet:'A violet haze follows its passage.|通った後に紫の霞が漂う。'
};

// First and second clauses are independent so a crowded seal can drop a whole
// sentence. Each voice has its own locations, cues and brief closing details.
const guideVoices50 = {
  atlas: ['Monster encyclopaedia|怪獣図鑑', [
    'Seen near @ at dawn.|夜明けに@で確認。',
    'It returns to @ each spring.|毎春@に戻る。',
    'It circles @ after rain.|雨上がりに@を巡る。',
    'Its range includes @.|@も生息域に含まれる。',
    'It winters near @.|@付近で冬を越す。',
    'First recorded near @.|初記録は@付近。',
    'It visits @ at low tide.|干潮時に@に現れる。',
    'It shelters near @.|@近くに潜む。'
  ], ['Usually solitary.|単独行動が多い。','Rare in summer.|夏には珍しい。','Active at dusk.|夕方に活動。','Tracks fade fast.|痕跡はすぐ消える。','Often silent.|普段は静かだ。','It avoids crowds.|人混みを避ける。']],
  sticker: ['Retro sticker|レトロシール', [
    'Look out near @!|@に注意！','A new challenger at @!|@に挑戦者出現！',
    'Who rules @?|@の主は誰だ？','Spotted at @!|@で発見！',
    'A rematch at @!|@で再戦だ！','Next stop, @!|次は@だ！',
    'Trouble near @!|@で大騒ぎ！','Ambush at @!|@で待ち伏せだ！'
  ], ['Your move!|君の番だ！','No second chances!|一発勝負だ！','Ready to duel?|いざ勝負！','Stay sharp!|油断するな！','Beat that!|負けるな！','Watch out!|気をつけろ！']],
  science: ['Specimen report|標本記録', [
    'Survey site: @.|調査地は@。','Trace found near @.|@付近で痕跡を採取。',
    'Observed from @.|@から観測。','Study area: @.|調査区域は@。',
    'Recorded near @.|@周辺で記録。','Sample site: @.|採取地は@。',
    'Signal traced to @.|発信源は@。','Data logged at @.|@で計測。'
  ], ['Repeat at dawn.|夜明けに再検査。','Cause unclear.|原因不明。','No contact made.|接触なし。','Study ongoing.|観察継続中。','No sound logged.|音の記録なし。','Awaiting review.|検証待ち。']],
  folklore: ['Folklore|民話', [
    'Old songs name @.|古い歌に@が残る。','A bell tolls near @.|@で鐘が鳴る。',
    'Leave rice near @.|@に米を供える。','A tale begins at @.|物語は@で始まる。',
    'No one names @ at night.|夜は@の名を伏せる。','A vow binds it to @.|誓いが@に縛りつける。',
    'Lanterns mark @.|提灯が@を照らす。','A charm guards @.|お札が@を守る。'
  ], ['Bow twice.|二度礼をせよ。','Leave in silence.|黙って帰れ。','Carry salt.|塩を持て。','Never point.|指をさすな。','Offer a plum.|梅を一つ供えよ。','Tell no one.|他言無用。']],
  horror: ['Quiet horror|怪談', [
    'No birds sing near @.|@で鳥は歌わない。','Stay away from @.|@に近づくな。',
    'Something waits at @.|@に何かが待つ。','A cry rose from @.|@から悲鳴がした。',
    'We lost a day near @.|@で一日が消えた。','It followed us from @.|@からついてきた。',
    'Clocks stop near @.|@で時計が止まる。','A voice calls from @.|@から声がする。'
  ], ['Do not answer.|答えるな。','It knows my name.|私の名を知る。','It is still here.|まだここにいる。','The door moved.|扉が動いた。','We counted wrong.|数が合わない。','Stay very still.|動くな。']],
  dossier: ['Classified file|機密資料', [
    'Seal off @.|@を封鎖せよ。','Patrol sent to @.|@へ部隊を派遣。','Target near @.|対象は@付近。',
    'Last contact: @.|最終交信は@。','Breach at @.|@で突破を確認。','Watch @.|@を監視せよ。',
    'Avoid @.|@を避けよ。','Search zone: @.|捜索区域は@。'
  ], ['Hold position.|待機せよ。','Report at dawn.|夜明けに報告。','Send no reply.|応答するな。','Burn this file.|本書を焼却。','Keep your distance.|距離を保て。','Abort pursuit.|追跡中止。']],
  toy: ['Toy catalogue|玩具カタログ', [
    'Found near @.|@付近で発見。','Fresh from @.|@から来たばかり。','A hit near @.|@近くで大人気。',
    'Star of @.|@の人気者。','On loan from @.|@から出張中。','Banned from @.|@では出入り禁止。',
    'Last seen at @.|最後の目撃は@。','Escaped from @.|@から脱走。'
  ], ['Shelf optional.|棚は別売り。','Hates dusting.|掃除が苦手。','Hide your snacks.|おやつを隠そう。','Needs a big box.|大箱が必要。','Loves bubble wrap.|緩衝材が大好き。','No refunds at dusk.|夕方は返品不可。']]
};

function guideVoice50(value) {
  return typeof value==='string' && Object.hasOwn(guideVoices50,value) ? value : 'atlas';
}
function fieldDrafts43(traits, name, ja, turn, voice='atlas') {
  const tr = pair => pair.split('|')[ja ? 1 : 0];
  const keys = ['eyes','mouth','feature','surface','shape','tone'].map(k=>traits[k]).filter(Boolean);
  const offset = Array.from(name || '').reduce((n,ch) => (n*31+ch.codePointAt(0))>>>0, 0);
  const site = tr(fieldSites43[traits.kind || 'unknown']);
  const [,starts,closings] = guideVoices50[guideVoice50(voice)];
  const ambient = [
    'It leaves a low hum in its wake.|去った後に低い音が残る。',
    'It vanishes when a bell rings.|鐘が鳴ると消える。',
    'Its shadow arrives a minute early.|影が一分早く現れる。',
    'Its tracks end in a perfect circle.|足跡は円を描いて消える。',
    'Dogs refuse to follow its trail.|犬はその跡を追わない。',
    'Its call sounds like a train whistle.|汽笛のように鳴く。'
  ];
  const fits = s => s.length <= 140 && wrapSealBack43(s,35,Infinity).length <= 4;
  return [0,1,2].map(i => {
    const n=offset+turn+i;
    const key=keys.length ? keys[n%keys.length] : null;
    const alternate=key && Math.floor(n/keys.length)%2;
    const fact=tr(key ? (alternate && fieldAlternates43[key]) || fieldObservations43[key] || fieldAlternates43[key] : ambient[n%ambient.length]);
    const intro=tr(starts[(offset+turn+3*i)%starts.length]).replace('@',site);
    const close=tr(closings[(Math.floor(turn/starts.length)+offset+i)%closings.length]);
    const join=(...parts)=>parts.join(ja?'':' ');
    // Cycle the coda independently of the opening to avoid short repeating runs.
    const long=join(intro,fact,close);
    const short=join(intro,fact);
    return (turn>=starts.length || i===1) && fits(long) ? long : fits(short) ? short : join(fact,close);
  });
}
// Profiles contain fictional measurements only. Never change sticker or package dimensions.
const guideScales47 = {
  miniature:['Miniature|小型','12cm','280g',-15,10],
  human:['Human-sized|人型','1.8m','82kg',0,0],
  large:['Large|大型','6m','3t',10,-5],
  giant:['Giant|巨大','45m','22000t',20,-10],
  colossal:['Colossal|超巨大','120m','90000t',25,-15]
};
const guidePowers47 = {
  blind:['Tremor tracking|振動探知','Soft ground|柔らかい地面','It can count footsteps through stone.|石越しに足音を数えるという。'],
  three:['Storm sight|嵐の予知','Still air|無風','Its third eye once predicted a typhoon.|三つ目が台風を予知したらしい。'],
  many:['All-round vision|全周視野','Flashing light|閃光','One eye stays awake for every year it lives.|年齢と同じ数の目が眠らないという。'],
  ring:['Circular bite|環状の噛み跡','Locked jaws|顎の硬直','Its bite leaves a disc as smooth as glass.|噛み跡にガラスのような円盤が残る。'],
  wing:['Silent glide|無音滑空','Heavy rain|豪雨','Its wings fold smaller than a stamp.|翼は切手より小さく畳めるらしい。'],
  tentacles:['Binding coils|巻き付き','Cold water|冷水','Each tentacle knows a different knot.|触手ごとに結び方が違うという。'],
  armour:['Impact shield|衝撃防御','Exposed joints|関節の隙間','Its armour bears a forgotten crest.|鎧には失われた紋章があるらしい。'],
  machine:['Magnetic pulse|磁気パルス','Signal jamming|電波妨害','It still answers a defunct radio station.|廃局した無線局に今も応答する。'],
  sea:['Pressure wave|水圧波','Shallow water|浅瀬','Sonar records its call before it arrives.|姿を見せる前にソナーが鳴くという。'],
  spirit:['Passing through walls|壁抜け','Salt circles|塩の結界','It visits only rooms with no mirrors.|鏡のない部屋にだけ現れる。'],
  round:['Rolling charge|回転突進','Steep slopes|急な坂','It always comes to rest facing north.|必ず北向きに止まるらしい。'],
  kaiju:['Seismic stomp|地震踏み','Loose gravel|砂利','Its footsteps set off distant alarms.|足音で遠くの警報が鳴るらしい。'],
  yokai:['Voice mimicry|声まね','Temple bells|寺の鐘','It can borrow a voice for one night.|一夜だけ声を借りられるという。'],
  mutant:['Rapid adaptation|急速適応','Sudden frost|急な霜','It grows a new mark after each storm.|嵐のたびに新しい模様が増える。'],
  alien:['Gravity shift|重力転換','Solar storms|太陽嵐','Dust rises when it passes.|通ると砂ぼこりが空へ舞い上がる。'],
  oni:['Iron grip|怪力','Roasted beans|炒り豆','It twists iron bars into knots.|鉄の棒を結べるらしい。'],
  artificial:['Self-repair|自己修復','Power cuts|停電','It repairs itself while clocks stop.|時計が止まる間に自らを直す。'],
  ancient:['Stone memory|石の記憶','Fresh snow|新雪','It remembers rivers that ran here long ago.|太古の川の流れを覚えている。'],
  parasite:['Host mimicry|宿主の擬態','Isolation|隔離','Its heartbeat matches its host.|宿主と同じ速さで鼓動する。'],
  unknown:['Echo mimicry|反響模倣','Silence|静寂','Its echo arrives before the sound.|音より先にこだまが届くという。']
};
function guideSpecimen47(traits, scale, ja, variation) {
  const tr = pair => pair.split('|')[ja ? 1 : 0];
  const [_,uraHeight,uraWeight,power,speed] = guideScales47[scale];
  const key = [traits.eyes,traits.mouth,traits.feature,traits.surface,traits.shape,traits.kind]
    .find(k => Object.hasOwn(guidePowers47,k)) || 'unknown';
  const [ability,weakness,legend] = guidePowers47[key].map(tr);
  const rumour = [legend, ja ? `弱点は「${weakness}」との噂。` : `Its secret weakness? ${weakness}.`,
    ja ? `「${ability}」を使うらしい。` : `Locals call its gift “${ability}”.`][variation%3];
  const hard = traits.surface === 'armour' || traits.kind === 'machine';
  const stats = {
    uraHeight, uraWeight,
    uraPower: 55 + power + (['fang','tusk','ring'].includes(traits.mouth) ? 10 : 0),
    uraDefense: 50 + (hard ? 25 : ['scales','soft'].includes(traits.surface) ? 15 : 0) + (traits.shape === 'wide' ? 10 : 0),
    uraSpeed: 60 + speed + (traits.feature === 'wing' ? 20 : traits.shape === 'round' ? 10 : 0) - (hard ? 10 : 0)
  };
  return { ability, weakness, stats, rumour: wrapSealBack43(rumour,38,Infinity).length <= 2 ? rumour : legend };
}

// Whitelist project and backup data before rendering it or restoring it to a seal.
function guideLibrary48(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const profile = { traits:{}, observed:{}, voice:guideVoice50(raw.voice), batchLock:raw.batchLock===true, language:raw.language==='ja'?'ja':'en',
    scale:Object.hasOwn(guideScales47,raw.scale) ? String(raw.scale) : 'human' };
  for (const [k,[,values]] of Object.entries(guideTraits43)) {
    const v=raw.traits?.[k], a=raw.observed?.[k];
    if (v==='-' || (typeof v==='string' && Object.hasOwn(values,v))) profile.traits[k]=v;
    if (['tone','shape'].includes(k) && typeof a==='string' && Object.hasOwn(values,a)) profile.observed[k]=a;
  }
  return profile;
}
function guideSealFields48(st) {
  const out={};
  for (const [k,n] of Object.entries({uraHeight:12,uraWeight:12,uraOrigin:14,uraRumor:72})) {
    if (typeof st[k]==='string' && st[k].trim()) out[k]=st[k].slice(0,n);
  }
  for (const k of ['uraPower','uraDefense','uraSpeed']) {
    if (Number.isFinite(st[k])) out[k]=Math.min(100,Math.max(0,st[k]));
  }
  if (['lore','stats'].includes(st.uraInfoMode)) out.uraInfoMode=st.uraInfoMode;
  return out;
}
function guideDetails48(item) {
  const profile=guideLibrary48(item.monsterProfile43);
  if (!profile) return '';
  const traits={...profile.observed,...Object.fromEntries(Object.entries(creatorTraits43(item.model)).filter(([,v])=>v)),...profile.traits};
  const ja=pickEnJa('en','ja')==='ja';
  const info=guideSpecimen47(traits,profile.scale,ja,0);
  const labels=Object.entries(guideTraits43).map(([k,[,values]])=>values[traits[k]]?.split('|')[ja?1:0]).filter(Boolean);
  const fields=guideSealFields48(item.guideBack48 || {});
  const stats=['uraPower','uraDefense','uraSpeed'].map((k,i)=>fields[k]!=null ? ['PWR','DEF','SPD'][i]+' '+fields[k] : '');
  const lines=[labels.join(' · '),pickEnJa('Ability','能力')+' · '+info.ability,pickEnJa('Weakness','弱点')+' · '+info.weakness,
    [fields.uraOrigin,fields.uraHeight,fields.uraWeight,...stats].filter(Boolean).join(' · '),fields.uraRumor];
  return '<div class="guideSummary48">'+lines.filter(Boolean).map(x=>'<p>'+escXml(x)+'</p>').join('')+'</div>';
}

function openFieldGuide43() {
  const seal = stickers[ui.activeIdx];
  if (!seal) return;
  const t = pickEnJa;
  const url = getStickerArtUrl(seal);
  const source = seal.artRawAssetId || seal.artCleanAssetId || '';
  const profile = seal.monsterProfile43;
  const stale = profile && profile.source !== source;
  const model = creatorTraits43(seal.builder20);
  const rows = Object.entries(guideTraits43);
  const local = pair => t(...pair.split('|'));
  const valid = (k,v) => typeof v === 'string' && Object.hasOwn(guideTraits43[k][1],v);
  const overrides = {}, observed = {};
  for (const [k] of rows) {
    const v = profile?.traits?.[k];
    if (v === '-' || valid(k,v)) overrides[k] = v;
    const m = profile?.observed?.[k];
    if (!stale && ['shape','tone'].includes(k) && valid(k,m)) observed[k] = m;
  }
  const dlg = document.createElement('dialog');
  dlg.id = 'fieldGuide43';
  dlg.setAttribute('aria-labelledby','guideTitle43');
  const existing = (seal.uraLore || '').trim();
  const initialBack = JSON.stringify(guideSealFields48(seal));
  const button = (id,label,primary=false) => `<button type="button" id="${id}" class="${primary?'ink-btn-oxblood':'ink-btn'}">${label}</button>`;
  dlg.innerHTML = `
    <header><h2 id="guideTitle43">${t('Monster Field Guide','妖怪生態図鑑')}</h2>
      ${button('cancelGuide43',t('Cancel','キャンセル'))}</header>
    <div class="guideBody43">
      <section>
        <div class="guideIdentity43"><img alt=""><div><strong></strong>
        ${button('analyseGuide43',t('Analyse artwork','原画を解析'))}</div></div>
        <p role="status"></p>
        <div class="guideFields43">${rows.map(([k,[label]])=>`<label>${local(label)}<select class="folio-field-sm" data-trait="${k}"></select></label>`).join('')}</div>
        <label class="guideLock49"><input id="lockGuide49" type="checkbox"> ${t('Exclude from series generation','一括生成から除外')}</label>
        ${button('resetGuide43',t('Reset traits','特徴をリセット'))}
      </section>
      <section>
        <label>${t('Field notes language','解説の言語')}
          <select class="folio-field-sm" id="langGuide43"><option value="en">English</option><option value="ja">日本語</option></select>
        </label>
        <label>${t('Writing style','文体')}<select id="voiceGuide50" class="folio-field-sm"></select></label>
        <div id="draftsGuide43" aria-live="polite"></div>
        ${button('moreGuide43',t('More suggestions','別の候補'))}
        <p id="priorGuide43"></p>
        <label id="guardGuide43"><input type="checkbox"> ${t('Replace my existing seal notes','現在の解説を置き換える')}</label>
      </section>
      <section class="guideOutput46">
        <label>${t('Seal back preview','裏面プレビュー')}
          <select id="guideMode46" class="folio-field-sm">
            <option value="lore">${t('Field notes','解説')}</option>
            <option value="rumour">${t('Rumour only','ウワサのみ')}</option>
            <option value="stats">${t('Specimen stats','標本データ')}</option>
          </select>
        </label>
        <img id="guidePreview46" alt="${t('Proposed seal back','裏面の見本')}">
        <div id="guideStats47" hidden>
          <label>${t('Fictional size','設定サイズ')}<select id="guideScale47" class="folio-field-sm"></select></label>
          <p id="guideNumbers47"></p>
          <label id="guideReplace47"><input type="checkbox"> ${t('Replace existing size and ratings','設定済みの体格と能力値を変更')}</label>
        </div>
        <div id="guidePowers47"></div>
        <label><input type="checkbox" id="guideRumour47"> ${seal.uraRumor ? t('Replace existing rumour','ウワサを書き換える') : t('Add rumour','ウワサを追加')}</label>
        <p id="guideLegend47"></p>
        ${button('guideReroll47',t('Another rumour','別のウワサ'))}
      </section>
    </div>
    <footer>${button('batchGuide49',t('Review series','シリーズを確認'))}
      ${button('saveGuide43',t('Save traits only','特徴のみ保存'))}
      ${button('applyGuide43',t('Apply field notes','解説を適用'),true)}</footer>`;
  document.body.append(dlg);
  const q = sel => dlg.querySelector(sel);
  const img = q('img'), lang = q('#langGuide43'), status = q('[role=status]');
  const voice=q('#voiceGuide50'), lock=q('#lockGuide49');
  for (const [k,[label]] of Object.entries(guideVoices50)) voice.add(new Option(local(label),k));
  voice.value=guideVoice50(profile?.voice);
  lock.checked=profile?.batchLock===true;
  const check = q('#guardGuide43 input'), apply = q('#applyGuide43');
  q('strong').textContent = seal.titleText || t('Untitled','無題');
  if (url && /^data:image\//i.test(url)) img.src = url;
  else { img.hidden = true; q('#analyseGuide43').disabled = true; }
  lang.value = profile?.language === 'ja' || (!profile?.language && t('en','ja') === 'ja') ? 'ja' : 'en';
  status.textContent = stale ? t('Artwork changed. Review saved traits or reset them.','原画が変わりました。特徴を確認してください。') :
    t('Choose a trait to override a suggestion. Analysis checks colour and outline only.','候補を変更できます。解析対象は色と輪郭のみです。');
  q('#guardGuide43').hidden = !existing;
  q('#priorGuide43').textContent = existing ? t('Current notes — ','現在の解説　') + existing :
    t('Apply switches this seal to Field Notes. Shared card text stays unchanged.','適用するとこのシールだけが解説表示になります。');
  const mode=q('#guideMode46'), scale=q('#guideScale47'), replace=q('#guideReplace47 input');
  const rumour=q('#guideRumour47');
  let proposed={}, currentTraits={}, variation=0;
  for (const [value,[label]] of Object.entries(guideScales47)) scale.add(new Option(local(label),value));
  scale.value=guideLibrary48(profile)?.scale || 'human';
  function preview() {
    const stats=mode.value==='stats', strip=mode.value==='rumour';
    const specimen=guideSpecimen47(currentTraits,scale.value,lang.value==='ja',variation);
    const kept=Object.keys(specimen.stats).filter(k=>seal[k]!=null && seal[k]!=='');
    q('#guideReplace47').hidden=!kept.length;
    q('#guideStats47').hidden=!stats;
    q('#guardGuide43').hidden=stats || strip || !existing;
    q('#priorGuide43').hidden=stats || strip;
    apply.disabled=strip ? !rumour.checked : !stats && !!existing && !check.checked;
    apply.textContent=strip?t('Apply rumour','ウワサを適用'):stats?t('Apply stats','能力値を適用'):t('Apply field notes','解説を適用');
    proposed=strip ? {} : {uraInfoMode:mode.value};
    if (stats) {
      Object.assign(proposed,specimen.stats);
      if (!replace.checked) for (const k of kept) delete proposed[k];
    } else if (!strip) proposed.uraLore=q('#draftsGuide43 input:checked').value;
    if (rumour.checked) proposed.uraRumor=specimen.rumour;
    const draft={...seal,...proposed};
    q('#guideNumbers47').textContent=[draft.uraHeight,draft.uraWeight,'PWR '+draft.uraPower,'DEF '+draft.uraDefense,'SPD '+draft.uraSpeed].join(' · ');
    q('#guidePowers47').textContent=t('Ability','能力')+' · '+specimen.ability+' / '+t('Weakness','弱点')+' · '+specimen.weakness;
    q('#guideLegend47').textContent=specimen.rumour;
    q('#guidePreview46').src=svgToDataUrl(renderStickerBackSVG(draft,'field46-',{widthAttr:'900',heightAttr:'900'}));
  }
  for (const el of [check,scale,replace,rumour]) el.onchange=preview;
  mode.onchange=()=>{
    if (mode.value==='rumour' && !seal.uraRumor) rumour.checked=true;
    preview();
  };
  q('#draftsGuide43').onchange=()=>{mode.value='lore';preview();};
  q('#guideReroll47').onclick=()=>{variation++;preview();};
  let turn = Math.floor(Math.random() * 6);
  function refresh() {
    const traits = {};
    for (const [k,[,values]] of rows) {
      const sel = q(`[data-trait="${k}"]`);
      const auto = model[k] || observed[k];
      const hint = model[k] ? t('Creator','作成') : t('Estimate','推定');
      sel.replaceChildren(new Option(auto ? hint+' · '+local(values[auto]) : t('Unspecified','未指定'),''));
      if (auto || overrides[k] === '-') sel.add(new Option(t('Ignore','除外'),'-'));
      for (const [v,label] of Object.entries(values)) sel.add(new Option(local(label),v));
      sel.value = overrides[k] || '';
      const value = overrides[k] || auto;
      if (valid(k,value)) traits[k] = value;
      sel.onchange = () => {
        if (sel.value) overrides[k] = sel.value;
        else delete overrides[k];
        refresh();
      };
    }
    currentTraits=traits;
    const list = q('#draftsGuide43');
    list.replaceChildren();
    fieldDrafts43(traits,seal.titleText,lang.value==='ja',turn,voice.value).forEach((note,i) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'fieldDraft43';
      input.value = note;
      input.checked = !i;
      label.lang = lang.value;
      label.append(input,document.createTextNode(note));
      list.append(label);
    });
    preview();
  }
  voice.onchange = lang.onchange = refresh;
  const draftProfile=()=>({source,traits:{...overrides},observed:{...observed},language:lang.value,scale:scale.value,voice:voice.value,batchLock:lock.checked});
  q('#batchGuide49').onclick=()=>reviewSeries49(dlg,seal,draftProfile(),turn);
  q('#moreGuide43').onclick = () => { turn++; refresh(); };
  const clear = obj => Object.keys(obj).forEach(k=>delete obj[k]);
  q('#resetGuide43').onclick = () => {
    clear(observed); clear(overrides); turn = 0;
    status.textContent = t('Manual choices and image estimates cleared.','手動設定と推定値を解除しました。');
    refresh();
  };
  q('#analyseGuide43').onclick = async e => {
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      await img.decode();
      if (!dlg.open) return;
      const estimate = measureArtwork43(img);
      clear(observed);
      Object.assign(observed,estimate);
      status.textContent = estimate.tone || estimate.shape ?
        t('Review estimates. Creator and manual choices take priority.','推定値を確認してください。手動設定と作成データが優先されます。') :
        t('No reliable outline. Try a transparent cutout or choose traits below.','輪郭を判別できません。透過画像か手動設定をお試しください。');
      refresh();
    } catch {
      status.textContent = t('Choose traits manually for this image.','手動で特徴を選んでください。');
    } finally { btn.disabled = false; }
  };
  function save(write) {
    if (stickers[ui.activeIdx] !== seal || getStickerArtUrl(seal) !== url ||
        (seal.uraLore || '').trim() !== existing || JSON.stringify(guideSealFields48(seal))!==initialBack) { dlg.close(); return; }
    if (write && apply.disabled) return;
    if (historyDebounceTimer !== null) commitHistoryNow();
    if (!write || mode.value!=='rumour') seal.monsterProfile43 = draftProfile();
    if (write) Object.assign(seal,proposed);
    commitHistoryNow();
    dlg.close();
    syncAllControls();
    if (write) renderStage();
    toast(t('Saved to this seal','シールに保存しました'));
  }
  q('#saveGuide43').onclick = () => save(false);
  apply.onclick = () => save(true);
  q('#cancelGuide43').onclick = () => dlg.close();
  dlg.onclose = () => { dlg.remove(); document.getElementById('btnEditUraCopy')?.focus(); };
  document.getElementById('uraBackPopover')?.hidePopover();
  refresh();
  dlg.showModal();
}

// Use the same character name AND artwork/part choices. Changing only the
// palette leaves a family intact. A shared name alone is not enough.
function guideFamily49(st) {
  const title=String(st.titleText || '').trim().toLowerCase();
  const parts=st.builder20;
  const art=parts ? Object.keys(MONSTER_PARTS).map(k=>parts[k]?.n ?? 0) : st.artRawAssetId || st.artCleanAssetId;
  return title && art ? JSON.stringify([title,art]) : null;
}
function guideSource49(st) {
  return st.artRawAssetId || st.artCleanAssetId || '';
}
function guideReason49(st,profile) {
  const back=st.cardOverride || sharedCard || {};
  if (profile?.batchLock || st.artLocked) return 'Locked|ロック中';
  if (st.uraLore?.trim()) return 'Has notes|解説あり';
  if (back.backLore?.trim()) return 'Inherited notes|台紙の解説あり';
  if ((st.uraInfoMode || back.backInfoMode)==='stats') return 'Stats layout|能力値表示';
  if (profile && profile.source!==guideSource49(st)) return 'Review changed artwork|原画変更を確認';
  return '';
}
function planSeries49(active, draft, turn, scans, separate=false) {
  const existing=new Set(), families=new Map();
  const normal=s=>String(s || '').toLowerCase().replace(/\s+/g,' ').trim();
  const rows=stickers.map((st,i)=>{
    const profile=st===active ? draft : st.monsterProfile43;
    const family=guideFamily49(st);
    const skip=guideReason49(st,profile);
    existing.add(normal(st.uraLore));
    existing.add(normal((st.cardOverride || sharedCard)?.backLore));
    if (family && !separate && profile && profile.source===guideSource49(st)) {
      const info=guideLibrary48(profile);
      if (info && !info.batchLock && !st.artLocked) {
        const inherited=families.get(family) || {};
        // Do not spread colour or image estimates between colourways.
        for (const [key,value] of Object.entries(info.traits)) {
          if (key==='tone') continue;
          if (inherited[key] && inherited[key]!==value) inherited[key]='conflict';
          else inherited[key]=value;
        }
        families.set(family,inherited);
      }
    }
    return {st,i,skip,profile,family};
  });
  for (const row of rows) {
    if (row.skip) continue;
    const {st,i,family}=row;
    const profile=guideLibrary48(row.profile || {});
    const shared=families.get(family);
    const model=creatorTraits43(st.builder20);
    const traits={};
    for (const [k,v] of Object.entries(shared || {})) {
      if (v!=='conflict' && !profile.traits[k] && !model[k]) {
        profile.traits[k]=v;
        row.related=true;
      }
    }
    const estimate=scans.get(getStickerArtUrl(st));
    if (estimate) for (const k of ['shape','tone']) if (estimate[k]) profile.observed[k]=estimate[k];
    for (const k of Object.keys(guideTraits43)) {
      const v=profile.traits[k] || model[k] || profile.observed[k];
      if (v && v!=='-') traits[k]=v;
    }
    row.generic=!Object.keys(traits).length;
    row.profile={...profile,source:guideSource49(st),voice:draft.voice,language:draft.language};
    for (let attempt=0;attempt<64 && !row.note;attempt++) {
      const options=fieldDrafts43(traits,st.titleText,draft.language==='ja',(turn+i+attempt)%64,draft.voice);
      row.note=options.find(note=>!existing.has(normal(note)));
    }
    if (!row.note) row.skip='No unique draft left|未使用の候補なし';
    else existing.add(normal(row.note));
  }
  return rows;
}

function reviewSeries49(parent, active, draft, turn) {
  const t=pickEnJa;
  const dlg=document.createElement('dialog');
  dlg.id='seriesGuide49';
  dlg.setAttribute('aria-labelledby','seriesTitle49');
  dlg.innerHTML=`<header><h2 id="seriesTitle49">${t('Series field notes','シリーズの解説')}</h2>
    <button class="ink-btn" id="backSeries49">${t('Back','戻る')}</button></header>
    <div class="seriesTools49">
      <p></p>
      <label><input type="checkbox" id="separate49"> ${t('Keep colourways independent','色違いを個別に扱う')}</label>
      <button class="ink-btn" id="scanSeries49">${t('Analyse eligible artwork','対象の原画を解析')}</button>
      <button class="ink-btn" id="shuffleSeries49">${t('New suggestions','別の候補')}</button>
    </div>
    <div id="rowsSeries49"></div>
    <footer><label><input type="checkbox" id="allSeries49"> ${t('Select eligible','対象を選択')}</label>
      <span role="status"></span><button class="ink-btn-oxblood" id="applySeries49">${t('Apply selected notes','選択した解説を適用')}</button></footer>`;
  document.body.append(dlg);
  const q=sel=>dlg.querySelector(sel);
  const snapshot=stickers.slice(), excluded=new Set(), scans=new Map();
  const status=q('[role=status]'), apply=q('#applySeries49'), all=q('#allSeries49'), scan=q('#scanSeries49');
  let busy=false, rows=[];
  const local=s=>t(...s.split('|'));
  q('p').textContent=[local(guideVoices50[draft.voice][0]),draft.language==='ja'?'日本語':'English',
    t('Only empty field notes will be filled. Matching colourways can share manual traits. Existing notes, stats and rumours stay unchanged.',
      '空欄の解説のみ生成します。同じ原画の色違いは手動設定を共有できます。既存の解説、能力値、ウワサは変更しません。')].join(' · ');
  const selected=()=>rows.filter(r=>!r.skip && !excluded.has(r.i));
  function count() {
    const n=selected().length, eligible=rows.filter(r=>!r.skip).length;
    all.checked=n>0 && n===eligible;
    all.indeterminate=n>0 && n<eligible;
    all.disabled=busy || !eligible;
    apply.disabled=busy || !n;
    if (!busy) status.textContent=t(`${n} selected · ${rows.length-eligible} skipped`,`${n}件選択・${rows.length-eligible}件除外`);
  }
  function draw() {
    rows=planSeries49(active,draft,turn,scans,q('#separate49').checked);
    const box=q('#rowsSeries49');
    box.replaceChildren();
    for (const {st,i,skip,note,generic,related} of rows) {
      const label=document.createElement('label'), cb=document.createElement('input');
      const title=document.createElement('strong'), copy=document.createElement('span');
      cb.type='checkbox';
      cb.disabled=!!skip;
      cb.checked=!skip && !excluded.has(i);
      cb.onchange=()=>{ if(cb.checked) excluded.delete(i); else excluded.add(i); count(); };
      title.textContent=[String(i+1).padStart(2,'0'),st.titleText,st.colourway].filter(Boolean).join(' · ');
      copy.textContent=skip ? local(skip) : note;
      if (!skip) copy.lang=draft.language;
      if (related || generic) title.textContent+=' · '+(generic?t('Generic','一般'):t('Shared traits','特徴共有'));
      label.append(cb,title,copy);
      box.append(label);
    }
    scan.disabled=busy || !rows.some(r=>!r.skip && getStickerArtUrl(r.st));
    count();
  }
  all.onchange=()=>{excluded.clear(); if (!all.checked) rows.forEach(r=>excluded.add(r.i)); draw();};
  q('#separate49').onchange=draw;
  q('#shuffleSeries49').onclick=()=>{turn+=5;draw();};
  scan.onclick=async()=>{
    busy=true;
    scan.disabled=true;
    count();
    const urls=[...new Set(rows.filter(r=>!r.skip).map(r=>getStickerArtUrl(r.st)).filter(u=>/^data:image\//i.test(u)))];
    for (const [i,url] of urls.entries()) {
      if (!dlg.open) return;
      status.textContent=`${i+1} / ${urls.length}`;
      if (scans.has(url)) continue;
      try {
        const img=new Image();
        img.src=url;
        await img.decode();
        scans.set(url,measureArtwork43(img));
      } catch { scans.set(url,{}); }
    }
    busy=false;
    if (dlg.open) draw();
  };
  apply.onclick=()=>{
    const chosen=selected();
    if (busy || !chosen.length) return;
    if (snapshot.length!==stickers.length || snapshot.some((s,i)=>s!==stickers[i]) ||
        chosen.some(r=>guideReason49(r.st,r.st===active?draft:r.st.monsterProfile43))) {
      status.textContent=t('Series changed. Reopen the review.','シリーズが変更されました。開き直してください。');
      apply.disabled=true;
      return;
    }
    if (historyDebounceTimer!==null) commitHistoryNow();
    for (const row of chosen) {
      row.st.monsterProfile43=row.profile;
      row.st.uraLore=row.note;
      row.st.uraInfoMode='lore';
    }
    commitHistoryNow();
    dlg.close();
    parent.close();
    syncAllControls();
    renderStage();
    toast(t(`Added notes to ${chosen.length} seals`,`${chosen.length}枚に解説を追加しました`));
  };
  q('#backSeries49').onclick=()=>dlg.close();
  dlg.onclose=()=>dlg.remove();
  draw();
  dlg.showModal();
}
