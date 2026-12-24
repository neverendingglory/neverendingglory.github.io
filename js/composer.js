'use strict';

// Plate coordinates remain 0–1000 regardless of print size. Array order is back to front.
function objects21(s){return Array.isArray(s.objects21)?s.objects21:[]}
function bound21(v,min,max,fallback=0){return Number.isFinite(+v)?Math.max(min,Math.min(max,+v)):fallback}
function colour21(v){return /^#[0-9a-f]{6}$/i.test(v)?v:'#df302a'}
function pose21(o){
 return `translate(${bound21(o.x,-500,1500)} ${bound21(o.y,-500,1500)}) rotate(${bound21(o.rotate,-360,360)}) scale(${o.flip?-1:1} 1)`;
}
function objectSVG21(o,i,prefix){
 const w=bound21(o.size,10,1600,300),ink=colour21(o.ink);
 if(textileIndex35(o)>=0)return `<g data-object21="${i}" opacity="${bound21(o.opacity,0,100,100)/100}">${fabric35(o,prefix+'weave35-'+i)}</g>`;
 let body='';
 if(o.kind==='motif'&&ornMap34.has(o.motif)){
  const a=ornMap34.get(o.motif);
  body=`<g transform="scale(${w/a.w}) translate(${-a.w/2} ${-a.h/2})"><path d="${a.d}" fill-rule="evenodd" fill="${ink}"/></g>`;
 }else if(o.kind==='motif'&&patternMap32.has(o.motif)&&Number(patternMap32.get(o.motif).number)<=28){
  body=`<g transform="translate(${-w/2} ${-w/2}) scale(${w/100})">${Object.hasOwn(motifs20,o.motif)?motif20(o.motif,ink):buildStickerCornerSVG({bare32:true,cornerStyle:o.motif,gold:ink,accent:ink},0,100,1,3)}</g>`;
 }else if(o.kind==='label'){
  const text=String(o.text||'').slice(0,70);
  body=`<text dominant-baseline="central" text-anchor="middle" fill="${ink}" font-family="Montserrat,sans-serif" font-weight="900" font-size="${w/Math.max(1.5,Array.from(text).length*.72)}" stroke="#120f17" stroke-width="${w/90}" paint-order="stroke fill">${escXml(text)}</text>`;
 }else{
  const src=getArtAsset(o.asset);
  if(!src)return '';
  if(isPressSvg(src))body=pressVector(src).place(w);
  else body=`<image href="${escXml(src)}" x="${-w/2}" y="${-w/2}" width="${w}" height="${w}" preserveAspectRatio="xMidYMid meet"/>`;
 }
 return `<g data-object21="${i}" transform="${pose21(o)}" opacity="${bound21(o.opacity,0,100,100)/100}">${body}</g>`;
}
function stack21(s,zone,layers,prefix=''){
 return objects21(s).map((o,i)=>{
  if(o.hidden||o.zone!==zone||layers?.pressPart)return '';
  if(layers?.onlyObject!=null&&layers.onlyObject!==i)return '';
  if(layers?.foilPreview&&o.white!==false)return '';
  if(layers?.whiteProof&&o.white===false)return '';
  return objectSVG21(o,i,prefix);
 }).join('');
}
function base21(kind){return {kind,zone:'middle',x:500,y:540,size:380,rotate:0,opacity:100,ink:'#ffb837',white:true}}
function update21(s,i,delta){s.objects21=objects21(s).map((o,j)=>j===i?{...o,...delta}:o)}
function readImage21(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();reader.onerror=()=>reject(Error('Could not read image'));
  reader.onload=async()=>{
   try{
    let url=reader.result;
    if(isPressSvg(url)||/\.svg$/i.test(file.name))url=pressVector(url).data;
    else if(!/^data:image\/(jpeg|webp|png);/i.test(url))throw Error('Choose PNG, JPEG, WebP or a flat SVG.');
    await image20(url);resolve(url);
   }catch(e){reject(e)}
  };reader.readAsDataURL(file);
 });
}
function bindMove21(box,s,change,select){
 let drag=null;
 box.addEventListener('pointerdown',e=>{
  const node=e.target.closest('[data-object21]');
  if(!node||e.button!==0||ui.stageSpaceDown)return;
  e.stopImmediatePropagation();e.preventDefault();
  const i=Number(node.dataset.object21),o=objects21(s)[i];if(o.locked)return;
  const inv=node.parentNode.getScreenCTM().inverse();
  drag={i,o,node,inv,start:new DOMPoint(e.clientX,e.clientY).matrixTransform(inv),id:e.pointerId};
  box.setPointerCapture(e.pointerId);
  select?.(i);
 });
 box.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {i,o,node,start,inv}=drag,pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(inv);
  if(!drag.moved&&Math.hypot(pt.x-start.x,pt.y-start.y)<1)return;
  drag.moved=true;
  update21(s,i,{x:bound21(Math.round(o.x+pt.x-start.x),0,1000),y:bound21(Math.round(o.y+pt.y-start.y),0,1000)});
  node.setAttribute('transform',pose21(objects21(s)[i]));
 });
 function end(e){if(!drag||drag.id!==e.pointerId)return;const moved=drag.moved;drag=null;if(moved||select)change()}
 box.addEventListener('lostpointercapture',end);
 box.addEventListener('wheel',e=>{
  const node=e.target.closest('[data-object21]');if(!node||!e.shiftKey)return;
  e.stopImmediatePropagation();e.preventDefault();
  const i=Number(node.dataset.object21),o=objects21(s)[i];if(o.locked)return;
  update21(s,i,{size:bound21(o.size+(e.deltaY<0?15:-15),20,1400)});select?.(i);change();
 },{passive:false});
}
function inlineTitle21(box,s){
 box.addEventListener('dblclick',e=>{
  const el=e.target.closest('g[id$="-main-title"],g[id$="-number-badge"],[data-object21]');
  if(!el)return;
  const i=Number(el.dataset.object21),layer=objects21(s)[i];
  if(layer&&(layer.locked||layer.kind!=='label'))return;
  const prop=el.id.endsWith('number-badge')?'badgeNum':'titleText';
  const input=document.createElement('input');
  input.className='title-edit21';input.maxLength=layer?70:prop==='titleText'?20:6;
  input.value=layer?layer.text:s[prop];input.setAttribute('aria-label','Edit lettering');
  input.onpointerdown=ev=>ev.stopPropagation();
  input.onkeydown=ev=>{ev.stopPropagation();if(ev.key==='Escape'){input.onblur=null;input.remove()}if(ev.key==='Enter')input.blur()};
  input.onblur=()=>{
   if(layer)update21(s,i,{text:input.value});else s[prop]=input.value;
   input.remove();commitHistoryNow();syncAllControls();loadActiveFonts().then(renderStage);
  };
  box.append(input);input.focus();input.select();
 });
}
function compose21(area,original){
 const s={...original,objects21:structuredClone(objects21(original))};
 let current=s.objects21.length-1;
 area.innerHTML=`<div class="layout21"><div><div class="labThumb" id="canvas21"></div><p>Drag added layers here or on the desk. Shift + wheel resizes. Double-click the title, number or added text on the desk to edit.</p>
 <div class="shelf21" id="shelf21"></div></div><div class="tools20">
 <h3>Layers</h3>
 <div class="labTools"><button id="import21">Import images</button><button id="caption21">Add text</button><input hidden multiple type="file" accept="image/png,image/jpeg,image/webp,.svg" id="files21"></div>
 <div class="row20"><select id="decoration21"></select><button id="add21">Add motif</button></div>
 <div class="row20"><select id="orn34" aria-label="Cutler">${ornaments34.map((a,i)=>`<option value="${a.key}">${a.plate}${i%4+1} · ${escXml(local32(a.labels))}</option>`).join('')}</select>
 <button id="add34">${local32(['Add ornament','装飾を追加','新增裝飾','添加装饰','장식 추가','เพิ่มลายตกแต่ง'])}</button></div>
 <div id="swatch34"></div><button id="pack34">${local32(['12 ornaments · SVG ZIP','装飾12点 · SVG ZIP','12款裝飾 · SVG ZIP','12款装饰 · SVG ZIP','장식 12개 · SVG ZIP','ลายตกแต่ง 12 แบบ · SVG ZIP'])}</button>
 ${textileTools35()}<div id="order21"></div><div id="controls21"></div>
 <div class="labTools"><button id="apply21" class="primary">Apply layers</button><button id="fullscreen21">Full screen</button></div>
 <p id="message20"></p></div></div>`;
 setPatterns32(labEl('decoration21'));
 const view=labEl('canvas21'),order=labEl('order21'),controls=labEl('controls21'),shelf=labEl('shelf21');
 const draw=()=>{view.innerHTML=labPreview(s)};
 const label=o=>textileIndex35(o)>=0?local32(textile35[textileIndex35(o)].slice(1)):o.kind==='label'?o.text:o.kind==='motif'?(ornMap34.has(o.motif)?local32(ornMap34.get(o.motif).labels):label32(o.motif)):o.name;
 function add(o,first=false){
  if(first){s.objects21.unshift(o);current=0;refresh();return}
  s.objects21.push(o);current=s.objects21.length-1;refresh();
 }
 function set(values){update21(s,current,values);draw()}
 function refresh(){
  order.replaceChildren();controls.replaceChildren();
  for(const [zone,name] of [['top','Above lettering'],['middle','Over main head'],['base','Behind main head']]){
   const title=document.createElement('small');title.textContent=name;order.append(title);
   s.objects21.forEach((o,i)=>{
    if(o.zone!==zone)return;
    const b=button20((o.hidden?'○ ':'● ')+(o.locked?'▣ ':'')+label(o),()=>{current=i;refresh()});
    b.classList.toggle('primary',i===current);title.after(b);
   });
  }
  const o=s.objects21[current];draw();
  if(!o){controls.textContent='Choose a head or saved image below the preview, add a motif, or drop files onto the seal.';return}
  controls.innerHTML=`<div class="labTools"><button id="show21">${o.hidden?'Show':'Hide'}</button><button id="lock21">${o.locked?'Unlock':'Lock'}</button><button id="clone21">Duplicate</button></div>
  <fieldset ${o.locked?'disabled':''}>
  <div class="row20"><select id="zone21"><option value="base">Behind main head</option><option value="middle">Over main head</option><option value="top">Above lettering</option></select>
  <button id="up21">↑</button><button id="down21">↓</button><button id="remove21">Remove</button></div>
  ${o.kind==='label'?'<input id="text21" maxlength="70" aria-label="Text">':''}
  ${o.kind!=='image'?'<input id="ink21" type="color" aria-label="Ink">':''}
  ${textileIndex35(o)>=0?`<label>${local32(['Ground','地色','底色','底色','바탕색','สีพื้น'])} <input type="color" id="ground3521"></label><label><input type="checkbox" id="clear3521"> ${local32(['Transparent ground','背景を透明に','透明背景','透明背景','투명 배경','พื้นโปร่งใส'])}</label>`:''}
  ${[textileIndex35(o)>=0?['size',70,500]:['size',20,1400],...(textileIndex35(o)>=0?[['strength',0,100]]:[]),['rotate',-180,180],['opacity',0,100],['x',0,1000],['y',0,1000]].map(([k,min,max])=>`<label class="row20">${k==='strength'?local32(['Pattern strength','柄の濃さ','圖案濃度','图案浓度','무늬 농도','ความเข้มลาย']):k} ${range20(k+'21',min,max,o[k])}<output>${Number(o[k])}</output></label>`).join('')}
  <label><input type="checkbox" id="flip21"> Mirror</label> <label><input type="checkbox" id="white21"> Spot white</label></fieldset>`;
  labEl('show21').onclick=()=>{set({hidden:!o.hidden});refresh()};
  labEl('lock21').onclick=()=>{set({locked:!o.locked});refresh()};
  labEl('clone21').onclick=()=>{const t=s.objects21[current];add({...t,locked:false,x:Math.min(980,t.x+45),y:Math.min(980,t.y+45)})};
  labEl('remove21').onclick=()=>{s.objects21.splice(current,1);current=Math.min(current,s.objects21.length-1);refresh()};
  for(const [id,dir] of [['up21',1],['down21',-1]])labEl(id).onclick=()=>{
   let j=current+dir;while(s.objects21[j]&&s.objects21[j].zone!==o.zone)j+=dir;
   if(s.objects21[j]){const arr=s.objects21;[arr[current],arr[j]]=[arr[j],arr[current]];current=j;refresh()}
  };
  for(const k of ['x','y','rotate','size','strength','opacity','text','ink','clear35','ground35','zone','flip','white']){
   const field=controls.querySelector('#'+k+'21');if(!field)continue;
   if(field.type==='checkbox')field.checked=!!o[k];else field.value=o[k];
   field.oninput=()=>{set({[k]:field.type==='checkbox'?field.checked:field.type==='range'?+field.value:field.value});if(field.type==='range')field.nextElementSibling.value=field.value};
   if(k==='zone'||k==='text')field.onchange=refresh;
  }
 }
 bindMove21(view,s,refresh,i=>current=i);
 const addImage=(asset,name)=>add({...base21('image'),asset,name});
 const used=new Set();
 function thumb(asset,name){
  if(!asset||!getArtAsset(asset)||used.has(asset))return;used.add(asset);
  const b=button20('',()=>addImage(asset,name));b.title=name;
  const im=new Image();im.src=getArtAsset(asset);im.alt=name;im.draggable=true;
  im.ondragstart=e=>e.dataTransfer.setData('application/x-haku',asset);
  b.append(im);shelf.append(b);
 }
 headLibrary.forEach(h=>thumb(h.cleanAssetId||h.rawAssetId,h.label));
 stickers.forEach(st=>{
  thumb(st.artCleanAssetId||st.artRawAssetId,st.titleText);
  objects21(st).forEach(o=>thumb(o.asset,o.name));
 });
 async function load(files){
  try{for(const f of files){
   const url=await readImage21(f);if(!view.isConnected)return;
   const id=registerArtAsset(url);thumb(id,f.name);addImage(id,f.name);
  }}catch(e){error20(e)}
 }
 view.ondragover=e=>e.preventDefault();
 view.ondrop=e=>{
  e.preventDefault();const asset=e.dataTransfer.getData('application/x-haku');
  if(used.has(asset))addImage(asset,'Artwork');else load(e.dataTransfer.files);
  if(used.has(asset)){const r=view.getBoundingClientRect();set({x:Math.round(1000*(e.clientX-r.left)/r.width),y:Math.round(1000*(e.clientY-r.top)/r.height)});refresh()}
 };
 labEl('files21').onchange=e=>load(Array.from(e.target.files));
 labEl('import21').onclick=()=>labEl('files21').click();
 labEl('caption21').onclick=()=>add({...base21('label'),text:'LIMITED',zone:'top',y:825});
 setup35(add);
 const ornament=labEl('orn34');
 ornament.onchange=()=>{
  const a=ornMap34.get(ornament.value);
  labEl('swatch34').innerHTML=`<svg viewBox="0 0 ${a.w} ${a.h}"><path d="${a.d}" fill="#39241d" fill-rule="evenodd"/></svg><small>Cutler · ${a.plate} · PDF p. ${a.page}</small>`;
 };
 ornament.onchange();
 labEl('pack34').onclick=async()=>downloadBlob(await pack34(),'Cutler_Ornaments_12.zip');
 labEl('add34').onclick=()=>add({...base21('motif'),motif:ornament.value,size:ornament.selectedIndex<4?275:ornament.selectedIndex>=8?370:580,y:730,ink:s.gold||'#dbad42',zone:'middle'});
 labEl('add21').onclick=()=>add({...base21('motif'),size:155,motif:labEl('decoration21').value});
 labEl('apply21').onclick=()=>{original.objects21=s.objects21;labSave('Layers applied')};
 labEl('fullscreen21').onclick=()=>labEl('pressLab').classList.toggle('wide21');
 refresh();
}

function faceCSS21(family,text){
 const chars=Array.from(text||'',ch=>ch.codePointAt(0));
 return (localFaces21[family]||[]).filter(([,url,range])=>!range||!text||range.split(',').some(span=>{
  const [start,end]=span.trim().slice(2).split('-').map(h=>parseInt(h,16));
  return chars.some(n=>n>=start&&n<=(end??start));
 })).map(([weight,url,range])=>`@font-face{font-family:'${family}';font-weight:${weight};src:url('${url}') format('woff');${range?'unicode-range:'+range+';':''}}`).join('\n');
}
function setupFonts21(){
 if(!labEl('faces21')){
  const style=document.createElement('style');style.id='faces21';style.textContent=Object.keys(localFaces21).map(f=>faceCSS21(f)).join('\n');
  document.head.append(style);
 }
 for(const f of [...TITLE_FONTS,...BADGE_FONTS,...KANJI_FONTS]){
  const rows=localFaces21[f.family];if(!rows)continue;
  f.url=null;
  if(!rows[0][2]){f.dataUrl=(rows.find(row=>row[0]===f.weight)||rows.at(-1))[1];f.format='woff'}
 }
}
function curves21(host,original,live,geometry,redraw){
 if(!live||live.localName!=='path')return;
 const path=svgpath21(original.getAttribute('d')).abs().unshort().unarc();
 if(path.err||path.segments.length>700)return;
 let x=0,y=0,mx=0,my=0;
 path.segments.forEach((s,i)=>{
  if(s[0]==='H')path.segments[i]=s=['L',s[1],y];
  if(s[0]==='V')path.segments[i]=s=['L',x,s[1]];
  if(s[0]==='M'){mx=s[1];my=s[2]}
  if(s[0]==='Z'){x=mx;y=my}else{x=s.at(-2);y=s.at(-1)}
 });
 const ns='http://www.w3.org/2000/svg',overlay=document.createElementNS(ns,'g');
 overlay.setAttribute('transform',live.getAttribute('transform')||'');
 overlay.style.pointerEvents='all';
 live.parentElement.append(overlay);
 const units=(live.getBBox().width+live.getBBox().height)/120||2;
 const handles=[],lines=[];
 function add(tag,attrs){const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);overlay.append(node);return node}
 function paint(){
  for(const [node,s,i] of handles){node.setAttribute('cx',s[i]);node.setAttribute('cy',s[i+1])}
  for(const [line,a,ai,b,bi] of lines){for(const [k,v] of Object.entries({x1:a[ai],y1:a[ai+1],x2:b[bi],y2:b[bi+1]}))line.setAttribute(k,v)}
 }
 let prev;
 for(const seg of path.segments){
  if(seg[0]==='Z'){prev=null;continue}
  const end=seg.length-2;
  if(end>1&&prev){
   for(const [a,ai,b,bi] of [[prev,prev.length-2,seg,1],[seg,end-2,seg,end]]){
    const line=add('line',{stroke:'#177593','stroke-width':units*.44,'pointer-events':'none'});
    lines.push([line,a,ai,b,bi]);
   }
  }
  for(let i=1;i<=end;i+=2){
   const node=add('circle',{r:units*(i===end?1.25:1.05),fill:i===end?'#fff':'#ffbb31',stroke:'#123b57','stroke-width':.5*units});
   handles.push([node,seg,i]);
   node.onpointerdown=e=>{e.preventDefault();e.stopPropagation();node.setPointerCapture(e.pointerId)};
   node.onpointermove=e=>{
    if(!node.hasPointerCapture(e.pointerId))return;
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(live.getScreenCTM().inverse());
    seg[i]=+pt.x.toFixed(2);seg[i+1]=+pt.y.toFixed(2);
    const d=path.toString();geometry.value=d;original.setAttribute('d',d);live.setAttribute('d',d);paint();
   };
   node.style.cursor='move';
  }
  prev=seg;
 }
 paint();
}
function historyKey21(id=activeProjectId){return 'revisions21:'+(id||'autosave')}
let versionQueue21=Promise.resolve();
function saveVersion21(payload,id,force=false){
 const key=historyKey21(id);
 const job=versionQueue21.then(async()=>{
  const items=await idbGetKey(key)||[],now=Date.now();
  if(!force&&items[0]&&now-items[0].ts<90000)return;
  const hash=hashDataUrl(JSON.stringify({...payload,artAssets:Object.keys(payload.artAssets)}));
  if(items[0]?.hash===hash)return;
  await idbPutKey(key,[{ts:now,hash,payload},...items].slice(0,8));
 });
 versionQueue21=job.catch(()=>{});
 return job;
}
async function history21(area){
 const id=activeProjectId;
 area.innerHTML='<p>Up to eight local snapshots per project. Automatic snapshots are spaced at least 90 seconds apart. Unnamed sessions share the autosave history on this browser.</p><button id="snap21">Save snapshot</button><div id="versions21"></div><p id="message20"></p>';
 const list=labEl('versions21');
 labEl('snap21').onclick=async()=>{try{await saveVersion21(buildSerializedStudioPayload(),id,true);history21(area)}catch(e){error20(e)}};
 await versionQueue21;
 const items=await idbGetKey(historyKey21(id))||[];
 if(!items.length)list.textContent='No saved snapshots yet.';
 for(const {ts,payload} of items){
  const row=document.createElement('div');row.className='row20';
  row.append(new Date(ts).toLocaleString()+' · '+payload.stickers.length+' plates · '+payload.stickers[0].titleText,
   button20('JSON',()=>downloadBlob(new Blob([JSON.stringify(payload)],{type:'application/json'}),'Haku_'+ts+'.json')),
   button20('Restore',async()=>{
    try{
     await saveVersion21(buildSerializedStudioPayload(),id,true);
     applyLoadedStudioState(payload);labSave('Snapshot restored');
    }catch(e){error20(e)}
   }));
  list.append(row);
 }
}
// Single-strip TIFF, separated CMYK and one unassociated alpha channel.
function tiff21(bytes,profile,w,h,mm){
 const tags=[[256,4,1,w],[257,4,1,h],[258,3,5,0],[259,3,1,1],[262,3,1,5],[273,4,1,0],[277,3,1,5],[278,4,1,h],[279,4,1,bytes.length],[282,5,1,0],[283,5,1,0],[284,3,1,1],[296,3,1,2],[332,3,1,1],[338,3,1,2],[34675,7,profile.length,0]];
 const offset=8+2+tags.length*12+4,icc=offset+26,start=icc+profile.length+(profile.length%2);
 const head=new Uint8Array(start),v=new DataView(head.buffer);
 const short=(i,n)=>v.setUint16(i,n,true),long=(i,n)=>v.setUint32(i,n,true);
 short(0,0x4949);short(2,42);long(4,8);short(8,tags.length);
 for(let i=0;i<5;i++)short(offset+i*2,8);
 for(const i of [offset+10,offset+18]){long(i,Math.round(w*25400/mm));long(i+4,1000)}
 const ptr={258:offset,273:start,282:offset+10,283:offset+18,34675:icc};
 tags.forEach(([id,type,count,val],j)=>{const i=10+j*12;short(i,id);short(i+2,type);long(i+4,count);long(i+8,ptr[id]??val)});
 head.set(profile,icc);return new Blob([head,bytes],{type:'image/tiff'});
}
async function cmykFile21(s){
 const file=labEl('icc20').files[0],cms=await profile20(file);
 try{
  const size=+labEl('selStickerRes').value||2048,bleed=!!ui.stickerBleed,mm=getStickerMm()+(bleed?4:0);
  const bitmap=await createImageBitmap(await makeStickerPng(stickers.indexOf(s),size,bleed));
  const c=canvas20(bitmap.width,bitmap.height);c.getContext('2d').drawImage(bitmap,0,0);bitmap.close();
  const bytes=new Uint8Array(c.width*c.height*5);
  cms.convert(c,400,0,bytes);
  downloadBlob(tiff21(bytes,new Uint8Array(await file.arrayBuffer()),c.width,c.height,mm),pressName(s,ui.activeIdx)+'_CMYK.tif');
  labEl('message20').textContent='CMYK TIFF with ICC and alpha exported. Supply spot white and cut paths separately.';
 }finally{cms.close()}
}

// Recolour at render time so switching palettes never changes the source pixels.
function tint21(c,prefix,art){
 if(!c.tint21||!art)return art;
 const palette=['#14111b',c.accent,c.col2,c.col1,c.gold,'#fff8db'].map(colour21);
 const table=i=>palette.map(col=>parseInt(col.slice(1+i*2,3+i*2),16)/255).join(' ');
 return `<defs><filter id="${prefix}tint21" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues="${table(0)}"/><feFuncG type="table" tableValues="${table(1)}"/><feFuncB type="table" tableValues="${table(2)}"/></feComponentTransfer></filter></defs><g filter="url(#${prefix}tint21)">${art}</g>`;
}
function customStock21(st,prefix){
 const url=getArtAsset(st?.foilAsset21);
 if(!url)return '';
 const tile=bound21(st.tile21,60,1000,250);
 return `<g id="${prefix}backdrop"><defs><pattern id="${prefix}ownStock" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse"><image href="${escXml(url)}" width="${tile}" height="${tile}" preserveAspectRatio="xMidYMid slice"/></pattern></defs><rect width="1000" height="1000" fill="${colour21(st.foilTint30||st.col1)}"/><rect width="1000" height="1000" fill="url(#${prefix}ownStock)"/></g>`;
}
function foilPanel21(area,s){
 const model={...s,backdrop:'holo',holoStyle:'custom21'};
 const pic=block20(area,'Custom foil',`<p>Drop in a square texture or a photo of your stock. Adjust the repeat before applying. The simulation stays out of transparent print exports.</p><input id="tileFile21" type="file" accept="image/jpeg,image/png,image/webp,.svg">
 <label>Tile width ${range20('tileSize21',60,1000,s.tile21||250)}</label>
 <button id="useFoil21" class="primary">Apply to plate</button><button id="allFoil21">Apply to series</button>`);
 function draw(){
  const ready=!!getArtAsset(model.foilAsset21);
  pic.innerHTML=labPreview(ready?model:s);
  labEl('useFoil21').disabled=labEl('allFoil21').disabled=!ready;
 }
 async function load(f){
  if(!f)return;
  try{model.foilAsset21=registerArtAsset(await readImage21(f));if(pic.isConnected)draw()}catch(e){error20(e)}
 }
 labEl('tileFile21').onchange=e=>load(e.target.files[0]);
 pic.ondragover=e=>e.preventDefault();pic.ondrop=e=>{e.preventDefault();load(e.dataTransfer.files[0])};
 labEl('tileSize21').oninput=e=>{model.tile21=+e.target.value;draw()};
 function apply(targets){
  for(const st of targets)Object.assign(st,{backdrop:'holo',holoStyle:'custom21',tile21:model.tile21,foilAsset21:model.foilAsset21});
  labSave('Custom stock applied');
 }
 labEl('useFoil21').onclick=()=>apply([s]);labEl('allFoil21').onclick=()=>apply(stickers);draw();
}
