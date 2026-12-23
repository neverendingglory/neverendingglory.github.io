// Artwork language is a plate setting, independent of the editor locale.
const demoNames29 = [
 ['WANYUDO','輪入道','わにゅうどう'],
 ['OUNI','オウニ','おうに'],
 ['TENGU','天狗','てんぐ']
];
function lettering29(area,s){
 const ja=studioLang==='ja', tr=(en,jp)=>ja?jp:en;
 const demo=demoNames29.find(row=>row.slice(0,2).includes(s.titleText));
 const isJa=/[\u3040-\u30ff\u3400-\u9fff]/.test(s.titleText);
 const currentJa=s.letterMode29==='ja'&&s.jpName29===s.titleText;
 const field=(key,label,n)=>`<label>${label}<input class="folio-field" id="${key}29" type="text" maxlength="${n}"></label>`;
 const pic=block20(area,tr('Japanese lettering','和文レタリング'),`
 <label>${tr('Print title in','印刷する表記')}<select id="mode29"><option value="ja">日本語</option><option value="latin">${tr('Latin alphabet','ローマ字')}</option></select></label>
 ${field('jp',tr('Japanese name','日本語名'),24)}
 ${field('reading',tr('Reading (optional)','ふりがな（任意）'),12)}
 ${field('roman',tr('Latin name','ローマ字名'),32)}
 <label>${tr('Japanese typeface','和文書体')}${select20('font29',['Dela Gothic One','Yuji Boku'])}</label>
 ${field('crest',tr('Stamp','印字'),4)}
 <label>${tr('Vertical strip','縦書きの位置')}<select id="side29"><option value="none">${tr('Hidden','非表示')}</option><option value="left">${tr('Left','左')}</option><option value="right">${tr('Right','右')}</option></select></label>
 ${field('strip',tr('Vertical text','縦書きの文字'),12)}
 <p>${tr('Applies to this plate only. Check the reading and preview before printing.','このシールだけに反映します。印刷前に読み方と仕上がりをご確認ください。')}</p>
 <button id="use29" class="primary">${tr('Apply lettering','文字を適用')}</button>`);
 const el=k=>labEl(k+'29'), value=k=>el(k).value.trim();
 const initial={jp:isJa?s.titleText:s.jpName29??demo?.[1]??'',roman:isJa?s.roman29??demo?.[0]??'':s.titleText,
 reading:s.reading29??demo?.[2]??'',mode:s.letterMode29==="latin"&&!isJa?"latin":isJa||demo||s.jpName29?'ja':'latin',
 font:currentJa?s.titleFont:s.jpFont29||'Dela Gothic One',crest:s.kanjiText,side:s.tategakiSide,strip:s.tategakiText};
 for(const [key,val] of Object.entries(initial))el(key).value=val||'';
 if(!value('font'))el('font').selectedIndex=0;
 const build=()=>{
  const jp=value('mode')==='ja',latinFont=isJa?s.romanFont29||'Alfa Slab One':s.titleFont;
  return {...s,letterMode29:value('mode'),jpName29:value('jp'),roman29:value('roman'),reading29:value('reading'),
   jpFont29:value('font'),romanFont29:latinFont,titleFont:jp?value('font'):latinFont,
   titleText:value(jp?'jp':'roman'),kanjiText:value('crest'),tategakiText:value('strip'),tategakiSide:value('side')};
 };
 function redraw(){
  const draft=build();
  el('use').disabled=!draft.titleText;
  pic.innerHTML=draft.titleText?labPreview(draft):'';
  labEl('message20').textContent=draft.titleText?'':tr('Enter the selected name.','選択した表記の名前を入力してください。');
 }
 area.querySelector('.tools20').oninput=e=>{
  if(e.target===el('jp'))el('reading').value=demoNames29.find(r=>r[1]===value('jp'))?.[2]||'';
  redraw();
 };
 el('use').onclick=()=>{Object.assign(s,build());labSave(tr('Lettering saved','文字を保存しました'))};
 redraw();
 document.fonts.ready.then(()=>{if(pic.isConnected)redraw()});
}
