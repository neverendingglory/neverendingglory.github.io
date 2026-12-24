'use strict';
// Vector traces of selected ornaments from the supplied Cutler scan.
// Names describe the drawings and do not identify their historical owners.
const crestMap33=new Map(crests33.map(c=>[c.key,c]));
for(const c of crests33){
 CUTLER_EMBLEMS.splice(CUTLER_EMBLEMS.length-1,0,{id:c.key,label:c.labels[0]});
}
words20.set('Crests',['Crests','紋章図鑑','紋章圖鑑','纹章图鉴','문장 도감','คลังตรา']);
function crestArt33(c,x,y,r,field,ink){
 return `<g data-crest33="${c.key}" transform="translate(${x} ${y}) scale(${r/96}) translate(-95.5 -95.5)">
 <circle cx="95.5" cy="95.5" r="95" fill="${field}"/>
 <path d="${c.d}" fill-rule="evenodd" fill="${ink}"/></g>`;
}
function file33(c){
 return String(c.no).padStart(3,'0')+'_'+c.labels[0].replaceAll(' ','_')+'.svg';
}
function svg33(c){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 191 191" width="764" height="764"><title>${escXml(c.labels[0])}</title><desc>Adapted from T. W. Cutler, A Grammar of Japanese Ornament and Design, plate ${c.plate}, PDF page ${c.page}, row ${c.row}, column ${c.col}.</desc><path fill="#211d1a" fill-rule="evenodd" d="${c.d}"/></svg>`;
}
async function crestPack33(){
 const zip=new JSZip();
 for(const c of crests33)zip.file(file33(c),svg33(c));
 zip.file('Sources.txt',`Selected crest tracings from Thomas W. Cutler, A Grammar of Japanese Ornament and Design.\nCaroline Simpson Library, Museums of History NSW. Internet Archive scan Cutler38289.\n\nEach SVG is a one-colour vector path with a transparent background. Use even-odd fill when importing. Fine lines may need simplification for small print. The descriptive names are studio labels.\n\n`+crests33.map(c=>file33(c)+'  ·  '+c.labels[1]+'  ·  Plate '+c.plate+'  ·  PDF p. '+c.page+'  ·  Row '+c.row+', column '+c.col).join('\n'));
 return zip.generateAsync({type:'blob',compression:'DEFLATE'});
}
function crestPanel33(area,s){
 const ja=studioLang==='ja',t=(a,b)=>ja?b:a;
 let selected=crestMap33.get(s.kamonType)||crests33[0];
 const draft=()=>({...s,kamonType:selected.key,crestMode:'kamon'});
 area.innerHTML=`<div id="crests33"><div><div id="seal33" class="labThumb"></div>
 <h3 id="name33"></h3><p id="ref33"></p>
 <div class="labTools"><button id="apply33" class="primary">${t('Apply to sticker','シールに適用')}</button>
 <button id="series33">${t('Apply to series','全シールに適用')}</button></div>
 <p>${t('Choose a crest to preview it. Use the card emblem menus to place it on packaging. Check fine lines at print size.','紋章を選んで仕上がりを確認できます。台紙には紋章メニューで設定できます。細い線は印刷原寸で確認してください。')}</p>
 <div class="labTools"><button id="one33">${t('Selected SVG','選択中のSVG')}</button><button id="pack33">${t('All 125 SVGs · ZIP','全125種のSVG・ZIP')}</button></div>
 </div><div id="browser34">
 <div class="labTools"><input class="folio-field" id="query34" type="search" placeholder="${t('Number or name','番号・名前で検索')}" aria-label="${t('Number or name','番号・名前で検索')}">
 <select id="plate34" aria-label="${t('Source plate','図版')}"><option value="">${t('All plates','全図版')}</option>${[45,51,52,54].map(n=>`<option value="${n}">${t('Plate','図版')} ${n}</option>`).join('')}</select>
 <button id="prev34" aria-label="Previous">◀</button><output id="count34"></output><button id="next34" aria-label="Next">▶</button></div>
 <div id="tiles33"></div></div></div>`;
 const tiles=labEl('tiles33');
 function redraw(){
  labEl('seal33').innerHTML=labPreview(draft());
  labEl('name33').textContent=String(selected.no)+'. '+local32(selected.labels);
  labEl('ref33').textContent=`T. W. Cutler · ${t('Plate','図版')} ${selected.plate} · PDF p. ${selected.page} · ${t('Row','行')} ${selected.row} / ${t('Column','列')} ${selected.col}`;
  for(const b of tiles.children)b.setAttribute('aria-pressed',String(b.dataset.key===selected.key));
 }
 const query=labEl('query34'),plate=labEl('plate34'),prev=labEl('prev34'),next=labEl('next34');
 let page=Math.floor(crests33.indexOf(selected)/16);
 const drawPage=()=>{
  const q=query.value.trim().toLowerCase().normalize('NFKC');
  const list=crests33.filter(c=>(!plate.value||c.plate===Number(plate.value))&&(!q||(/^\d+$/.test(q)?c.no===Number(q):[c.group,...c.labels].join(' ').toLowerCase().includes(q))));
  const pages=Math.ceil(list.length/16);
  page=Math.max(0,Math.min(page,pages-1));
  prev.disabled=page===0;next.disabled=page+1>=pages;
  labEl('count34').textContent=list.length?`${page+1} / ${pages} · ${list.length}`:t('No matches','該当なし');
  tiles.replaceChildren();
  for(const c of list.slice(page*16,page*16+16)){
  const b=button20('',()=>{selected=c;redraw()});
  b.dataset.key=c.key;
  b.innerHTML=`<svg viewBox="0 0 200 200" aria-hidden="true">${crestArt33(c,100,100,96,'#f6eddb','#2b2320')}</svg><span>${String(c.no)}. ${escXml(local32(c.labels))}</span>`;
  tiles.append(b);
  }
  redraw();
 };
 query.oninput=plate.onchange=()=>{page=0;drawPage()};
 prev.onclick=()=>{page--;drawPage()};
 next.onclick=()=>{page++;drawPage()};
 drawPage();
 for(const [id,all] of [['apply33',false],['series33',true]])labEl(id).onclick=()=>{
  for(const st of all?stickers:[s])Object.assign(st,{crestMode:'kamon',kamonType:selected.key});
  labSave(t('Crest applied','紋章を適用しました'));
 };
 labEl('one33').onclick=()=>downloadBlob(new Blob([svg33(selected)],{type:'image/svg+xml'}),file33(selected));
 labEl('pack33').onclick=async e=>{
  const button=e.currentTarget;button.disabled=true;
  try{downloadBlob(await crestPack33(),'Cutler_Crests_125.zip')}finally{button.disabled=false}
 };
 redraw();
}
const ornMap34=new Map(ornaments34.map(a=>[a.key,a]));
async function pack34(){
 const zip=new JSZip();
 for(const [i,a] of ornaments34.entries()){
  const filename=a.plate+(i%4+1)+'_'+a.labels[0].replaceAll(' ','_')+'.svg';
  zip.file(filename,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a.w} ${a.h}" width="${a.w}" height="${a.h}"><title>${escXml(a.labels[0])}</title><desc>Adapted from Thomas W. Cutler, A Grammar of Japanese Ornament and Design (1880), Plate ${a.plate}, PDF page ${a.page}.</desc><path fill-rule="evenodd" fill="#211d1a" d="${a.d}"/></svg>`);
 }
 return zip.generateAsync({type:'blob',compression:'DEFLATE'});
}
