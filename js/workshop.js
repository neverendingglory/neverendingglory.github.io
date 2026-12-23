'use strict';

// Design Lab • shared production helpers
function pressName(s,i) {
  return String(i+1).padStart(3,'0')+'_'+[s.titleText||'TOY',s.badgeNum||i+1,s.colourway,s.rarity]
    .filter(Boolean).join('_').replace(/[^\p{L}\p{N}_-]/gu,'_').slice(0,105);
}
function pressJobs(capacity) {
  if(stickers.every(s=>s.printQty==null)) return Array.from({length:Math.max(capacity,stickers.length)},(_,i)=>i%stickers.length);
  return stickers.flatMap((s,i)=>Array(Math.min(9999,Math.max(0,parseInt(s.printQty,10)||0))).fill(i));
}
function isPressSvg(d){return /^data:image\/svg\+xml[;,]/i.test(d||'')}
function pressResetVector(s){
  Object.assign(s,{artAutoTrim:false,artDefringe:false,artRemoveIslands:false,artBgMode:'none',artOutlineW:0,artTemp:0,artHue:0,artContrast:100,artVibrance:100,artVinylFilter:'none'});
}
const vectorCache=new Map();
function pressVector(src){
  if(vectorCache.has(src))return vectorCache.get(src);
  const invalid=()=>{throw Error('Use a plain SVG with outlined paths, basic shapes and flat colours.')};
  if(src.length>12000000)invalid();
  const data=src.slice(src.indexOf(',')+1);
  const xml=/;base64,/i.test(src)?new TextDecoder().decode(Uint8Array.from(atob(data),c=>c.charCodeAt(0))):decodeURIComponent(data);
  if(/<!DOCTYPE|<!ENTITY/i.test(xml))invalid();
  const root=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;
  if(root.localName!=='svg')invalid();
  const vb=(root.getAttribute('viewBox')||('0 0 '+parseFloat(root.getAttribute('width'))+' '+parseFloat(root.getAttribute('height')))).trim().split(/[\s,]+/).map(Number);
  if(vb.length!==4||!vb.every(Number.isFinite)||Math.min(...vb.slice(2))<=0) invalid();
  let count=0;
  // Rebuild a small static geometry vocabulary. Never inject uploaded DOM or CSS.
  function build(el,depth=0){
    if(depth>70||++count>30000)invalid();
    const tag=el.localName;
    if(['metadata','desc','title','namedview'].includes(tag))return '';
    if(depth && !['g','path','rect','circle','ellipse','line','polyline','polygon'].includes(tag))invalid();
    const props=new Map(Array.from(el.attributes,a=>[a.name,a.value]));
    if(props.has('class') || props.has('clip-path') || props.has('mask') || props.has('filter'))invalid();
    for(const prop of (props.get('style')||'').split(';')){
      const [k,v]=prop.split(':'); if(v)props.set(k.trim(),v.trim());
    }
    let attrs='';
    for(const [k,v] of props){
      if(!/^(d|transform|x|y|x1|x2|y1|y2|points|width|height|rx|ry|r|cx|cy|opacity|fill|fill-rule|fill-opacity|stroke|stroke-width|stroke-linecap|stroke-linejoin|stroke-miterlimit|stroke-opacity|stroke-dasharray|stroke-dashoffset|color|display|visibility)$/.test(k))continue;
      if(!depth&&['width','height','x','y'].includes(k))continue;
      if(!/^[a-z0-9.,%#() +\s\-]*$/i.test(v)||/url/i.test(v))invalid();
      attrs+=' '+k+'="'+v+'"';
    }
    const t=depth?tag:'g';
    return '<'+t+attrs+'>'+Array.from(el.children,x=>build(x,depth+1)).join('')+'</'+t+'>';
  }
  const body=build(root);
  if(!/<(path|rect|circle|ellipse|line|polyline|polygon)\b/.test(body))invalid();
  const place=size=>'<svg xmlns="http://www.w3.org/2000/svg" x="'+(-size/2)+'" y="'+(-size/2)+'" width="'+size+'" height="'+size+'" viewBox="'+vb.join(' ')+'">'+body+'</svg>';
  const result={place,data:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(place(2048).replace(' x="-1024" y="-1024"',''))};
  if(vectorCache.size>=10)vectorCache.delete(vectorCache.keys().next().value);
  vectorCache.set(src,result);
  return result;
}
function pressSplit(art,s,prefix,layers){
  const out={back:'',frame:'',front:''};
  if(!art)return out;
  const part=layers?.pressPart;
  const put=(key,v)=>{if(!part||part===key)out[key]=v};
  if(s.pressDepth!=='paint'){
    put(['front','frame'].includes(s.pressDepth)?s.pressDepth:'back',art);
    return out;
  }
  // Both halves use the same plate-space brush path, including on white separations.
  for(const key of ['back','front']){
    const id=prefix+'pop'+key;
    const brush=(s.pressMask||[]).map(line=>{
      if(!/^[ML0-9 ,.-]+$/.test(line.d))return '';
      return '<path fill="none" stroke="'+((!!line.erase)===(key==='back')?'white':'black')+'" stroke-width="'+(Number(line.w)||70)+'" stroke-linecap="round" stroke-linejoin="round" d="'+line.d+'"/>';
    }).join('');
    put(key,'<mask id="'+id+'" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1200" height="1200"><rect x="-100" y="-100" width="1200" height="1200" fill="'+(key==='back'?'white':'black')+'"/>'+brush+'</mask><g mask="url(#'+id+')">'+art.replace('creature-art','creature-art-'+key)+'</g>');
  }
  return out;
}
const extraFoils={'oil':'Oil slick','scale':'Dragon scales','confetti':'Gold confetti','aurora':'Aurora','dotfoil':'Micro dots','phosphor':'Glow in the dark'};
function pressFoil(p,style){
  const colours={
    oil:['#170f35','#4e207a','#10a69b','#15375a','#b03190','#271635'],
    scale:['#102445','#18a498','#e9df9d','#426e97','#0d3452'],
    confetti:['#8b4925','#f6cf69','#fff4c1','#b58032','#fff6a2'],
    aurora:['#47769e','#52f6d1','#c7f4fc','#b198ff','#ffcbca','#72d3ff'],
    dotfoil:['#747588','#e4eaf1','#ad89e4','#74e4e3','#f8edba'],
    phosphor:['#efffdd','#caff91','#73d991','#143d37']
  }[style];
  const id=p+'stock';
  const stops=colours.map((c,i)=>'<stop offset="'+i/(colours.length-1)+'" stop-color="'+c+'"/>').join('');
  const gradient=style==='phosphor'?'<radialGradient id="'+id+'" r=".72">'+stops+'</radialGradient>':'<linearGradient id="'+id+'" x2="1" y2=".65">'+stops+'</linearGradient>';
  let texture='',w=100,h=100;
  if(style==='scale'){
    h=64; texture='<path d="M-50 0 Q0 64 50 0 Q100 64 150 0 M0 32 Q50 96 100 32" fill="#082542" fill-opacity=".25" stroke="#e3ffff" stroke-width="4"/>';
  }else if(style==='confetti'){
    w=h=240;
    for(let i=1;i<=38;i++)texture+='<rect width="'+(6+i%13)+'" height="'+(4+i%8)+'" transform="translate('+(i*71%234)+' '+(i*i*23%232)+') rotate('+i*37+')" fill="'+colours[i%5]+'"/>';
  }else if(style==='dotfoil'){
    w=h=16;texture='<circle cx="8" cy="8" r="5" fill="#fff" opacity=".7"/><circle cx="7" cy="6" r="4" fill="#223377" opacity=".36"/>';
  }else if(style==='oil'||style==='aurora'){
    w=h=1000;
    for(let i=0;i<27;i++) texture+='<path d="M -30 '+(i*60-300)+' q 300 -420 530 0 t 530 0" fill="none" stroke="'+colours[i%6]+'" opacity=".31" stroke-width="'+(style==='oil'?12+i%4*11:70)+'"/>';
  }
  return '<g id="'+p+'backdrop"><defs>'+gradient+'<pattern id="'+id+'tile" patternUnits="userSpaceOnUse" width="'+w+'" height="'+h+'">'+texture+'</pattern></defs><rect width="1000" height="1000" fill="url(#'+id+')"/><rect width="1000" height="1000" fill="url(#'+id+'tile)"/></g>';
}

const labEl=id=>document.getElementById(id);
const pressPalettes=[
  ['Marble GLO flesh','ffc2ae','dd7568','dbff9d','493445'],
  ['Unpainted flesh','ffdcc0','dc9374','fff3ce','592d27'],
  ['Toxic sludge','b6ff28','267b31','bf9aff','360b53'],
  ['Funeral gold','ecd38a','ae7d39','d8b16e','17151c'],
  ['Strawberry milk','fff4d9','fa91ab','ffcee3','a51138'],
  ['Rotten flesh','d0c657','8b8038','ecb978','502b4c'],
  ['Ghost','ffffff','a3e2ea','e9faf2','315263'],
  ['Blood moon','ff451a','911420','ffbd52','210f16'],
  ['Funeral jade','9bd8b8','13615b','c48059','14282a'],
  ['Oil spill','bf81ff','1a87a2','00eec3','27133a'],
  ['Vintage vinyl','ff4731','b4232d','dadfe9','143b7a'],
  ['Prototype','e0e0dc','88898d','bcbdbe','343435']
].map(([name,a,b,g,d])=>({name,style:{colourway:name,col1:'#'+a,col2:'#'+b,gold:'#'+g,accent:'#'+d,titleFill:'gradient',borderFill:'solid'}}));
const pressLocks=new Set();
const labOptions=id=>Array.from(labEl(id).options,o=>({name:o.text,value:o.value}));
function pressVariation(s){
  const sw=pickRand(DENTOSHOKU_SWATCHES), style={};
  const groups={
    Border:{borderStyle:pickRand(labOptions('sBorderStyle')).value,cornerStyle:'match',borderFill:pickRand(['solid','gold-grad','silver-grad','copper-grad','rainbow-grad'])},
    Layout:{layoutMode:pickRand(['band','rails']),crestShape:pickRand(['diamond','octagon','hanko','double-circle','hanko-gourd'])},
    Type:{titleFont:pickRand(TITLE_FONTS).family,kanjiFont:pickRand(KANJI_FONTS).family,titleFill:pickRand(['gradient','solid','chrome','sunset','gold'])},
    Palette:{col1:sw.col1,col2:sw.col2,accent:sw.accent,gold:sw.gold,colourway:sw.name},
    Foil:{holoStyle:pickRand(labOptions('sHoloStyle').filter(o=>!['reverse','cosmos','oil','custom21'].includes(o.value))).value,holoTexture:pickRand(labOptions('sHoloTexture')).value},
    Background:{backdrop:pickRand(['holo','holo','transparent','white']),starburstMode:pickRand(['none','rays','speedlines'])}
  };
  for(const [key,patch] of Object.entries(groups))if(!pressLocks.has(key))Object.assign(style,patch);
  return style;
}
function labSave(msg){
  labEl('pressLab').close();
  commitHistoryNow();syncAllControls();renderStage();loadActiveFonts().then(renderStage);persistStudioState();toast(msg);
}
let pressSequence=0;
function labPreview(s){
  return renderStickerSVG(s,'lab'+(++pressSequence)+'-',{includeBackdrop:true,includeArt:true});
}
function installWorkshop(){
  if(!labOptions('sHoloStyle').some(o=>o.value==='custom21'))labEl('sHoloStyle').add(new Option('Custom foil','custom21'));
  if(labEl('pressLab'))labEl('pressLab').remove();
  for(const [key,name] of Object.entries(extraFoils)){
    if(!labOptions('sHoloStyle').some(o=>o.value===key))labEl('sHoloStyle').add(new Option(name,key));
  }
  const dlg=document.createElement('dialog');
  dlg.id='pressLab';
  dlg.innerHTML='<header><strong>箔 &nbsp; Design Lab</strong><small>HAKU PRESS &nbsp; 21.0</small><button id="labClose" aria-label="Close Design Lab">Close ×</button></header><nav></nav><section></section>';
  document.body.append(dlg);
  dlg.onkeydown=e=>e.stopPropagation();
  dlg.onclose=()=>{if(!dlg.open)dlg.querySelector('section').replaceChildren()};
  labEl('labClose').onclick=()=>dlg.close();
  const tabs=['Variations','Layers','Borders','Kit themes','Colourways','Foil','Rarity','Artwork','Builder','Vectors','Cuts','Mockups','Releases','Print run','ICC proof','History'];
  const nav=dlg.querySelector('nav'), area=dlg.querySelector('section');
  for(const tab of tabs){
    const b=document.createElement('button');b.dataset.panel=tab;b.textContent=tab;b.onclick=()=>open(tab);nav.append(b);
  }
  labEl('explore').onclick=()=>open(tabs[0]);
  labEl('runSetup').onclick=()=>open('Print run');
  labEl('layers21').onclick=()=>open('Layers');
  install20(open,dlg);
  function open(tab){
    if(!dlg.open)dlg.showModal();
    for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.panel===tab));
    area.scrollTop=0;
    const s=stickers[ui.activeIdx];
    if(tab==='Layers')return compose21(area,s);
    if(tab==='History')return history21(area).catch(error20);
    if(tab==='Builder')return builder20(area,s);
    if(tab==='Vectors')return vectors20(area,s);
    if(tab==='Cuts')return contour20(area,s);
    if(tab==='Releases')return release20(area,s);
    if(tab==='Mockups')return mockup20(area,s);
    if(tab==='ICC proof')return proof20(area,s);
    if(tab==='Print run')return pressRun(area);
    if(tab==='Artwork')return pressArt(area,s);
    let items=[],desc='Select a look to preview it on your artwork.';
    if(tab==='Borders')items=labOptions('sBorderStyle').map(o=>({name:o.name,style:{borderStyle:o.value,cornerStyle:'match',layoutMode:'band'}}));
    if(tab==='Kit themes'){
      items=FULL_KIT_PRESETS.map(t=>({name:t.name,style:t.sticker,card:t.card}));
      desc='The seal is shown here. Applying a kit also changes the shared backing card.';
    }
    if(tab==='Colourways'){items=pressPalettes.map(p=>({...p,style:{...p.style,tint21:!!s.tint21}}));desc='Change the frame and lettering. Optionally map the main head’s shading to the same palette.'}
    if(tab==='Foil'){
      items=labOptions('sHoloStyle').filter(o=>o.value!=='custom21').map(o=>({name:o.name,style:{holoStyle:o.value,backdrop:'holo'}}));
      desc='Select a stock, then move over your seal on the desk. Transparent exports omit the simulated stock.';
    }
    if(tab==='Rarity'){
      items=[['Common','C','white','prism','solid'],['Uncommon','U','holo','silver','silver-grad'],['Rare','R','holo','gold','gold-grad'],['Super rare','SR','holo','cracked','rainbow-grad'],['Secret','SEC','holo','oil','copper-grad'],['One of one','1/1','holo','confetti','gold-grad']].map(([name,badgePrefix,backdrop,holoStyle,borderFill])=>({name,style:{rarity:name,badgePrefix,backdrop,holoStyle,borderFill}}));
      desc='Changes the badge prefix, foil and frame. Set edition quantities in Print run.';
    }
    if(tab==='Variations'){
      items=Array.from({length:24},(_,i)=>({name:'Study '+String(i+1).padStart(2,'0'),style:pressVariation(s)}));
      desc='Lock settings for the next roll and toolbar shuffle. Head artwork and wording stay fixed.';
    }
    area.innerHTML='<p>'+desc+'</p><div class="labTools"></div><div class="labActions"><span id="labChoice">Choose a design</span><button id="labAll" disabled>Apply to series</button><button id="labApply" disabled class="primary">Apply to plate</button></div><div class="labGrid"></div>';
    const tools=area.querySelector('.labTools'), grid=area.querySelector('.labGrid');
    if(tab==='Colourways'){
      tools.innerHTML='<label><input type="checkbox" id="tint21"> Recolour main head</label>';
      const box=labEl('tint21');box.checked=!!s.tint21;
      box.onchange=()=>items.forEach((item,i)=>{
        item.style.tint21=box.checked;
        grid.children[i].querySelector('.labThumb').innerHTML=labPreview({...s,...item.style});
      });
    }
    if(tab==='Variations'){
      for(const k of ['Border','Layout','Type','Palette','Foil','Background']){
        const label=document.createElement('label'),cb=document.createElement('input');
        cb.type='checkbox'; cb.checked=pressLocks.has(k);
        cb.onchange=()=>cb.checked?pressLocks.add(k):pressLocks.delete(k);
        label.append(cb,' '+k);tools.append(label);
      }
      const roll=document.createElement('button');roll.textContent='Roll 24';roll.onclick=()=>open(tab);tools.append(roll);
      const keep=document.createElement('button');keep.textContent='Add starred as plates';
      keep.onclick=()=>{
        const picks=items.filter((_,i)=>grid.children[i].classList.contains('starred'));
        if(!picks.length){labEl('labChoice').textContent='Star one or more studies first';return}
        const custom=stickers.some(st=>st.printQty!=null);
        for(const item of picks){
          const badgeNum=String(stickers.length+1).padStart(2,'0');
          stickers.push(makeSticker({...s,...item.style,badgeNum,name:badgeNum+' '+s.titleText,printQty:custom?1:null}));
        }
        ui.activeIdx=stickers.length-1;
        labSave('Added '+picks.length+' new plates');
      };tools.append(keep);
      const compare=document.createElement('button');compare.textContent='Show starred';
      compare.onclick=()=>{compare.textContent=grid.classList.toggle('starsOnly')?'Show all':'Show starred'};tools.append(compare);
    }
    if(tab==='Foil'){
      tools.innerHTML='<label>Desk reflection &nbsp; <input type="range" min="0" max="100" id="labGlare"></label>';
      tools.append(button20('Motion tilt',motion20));
      const own=button20('Custom foil',()=>{area.replaceChildren();foilPanel21(area,s)});
      own.id='custom21';tools.append(own);
      const bar=document.createElement('div');bar.className='labTools';
      bar.textContent='Reflective layers · changes spot white for all plates';
      for(const [key,title,id] of [['art','Head','chkWmArt'],['border','Border','chkWmBorder'],['title','Type','chkWmTitle'],['crestBadge','Badge','chkWmCrestBadge']]){
        const label=document.createElement('label'),box=document.createElement('input');
        box.type='checkbox';box.checked=!ui.whiteMaskLayers[key];
        box.onchange=()=>{const source=labEl(id);source.checked=!box.checked;source.dispatchEvent(new Event('change',{bubbles:true}));renderStage()};
        label.append(box,' '+title);bar.append(label);
      }
      tools.after(bar);
      const light=labEl('labGlare');light.value=100*(document.documentElement.style.getPropertyValue('--lab-glare')||1);
      light.oninput=()=>document.documentElement.style.setProperty('--lab-glare',light.value/100);
    }
    const sheet=document.createElement('button');
    sheet.textContent='Contact sheet PNG';
    sheet.onclick=async()=>{
      const chosen=items.filter((_,i)=>grid.children[i].classList.contains('starred'));
      sheet.disabled=true;
      try{
        const views=chosen.length?chosen:items;
        const c=document.createElement('canvas'),ctx=c.getContext('2d'),cols=Math.min(4,views.length);
        c.width=cols*480;c.height=Math.ceil(views.length/cols)*520;
        ctx.fillStyle='#f6efe0';ctx.fillRect(0,0,c.width,c.height);
        for(const [i,item] of views.entries()){
          sheet.textContent='Rendering '+(i+1)+' / '+views.length;
          const model={...s,...item.style};
          const svg=await injectEmbeddedFontsIntoSvg(labPreview(model),getStickerFontSpecs(model));
          const png=await svgToPngBlob(svg.replace('width="100%" height="100%"','width="440" height="440"'),440,440);
          const img=await createImageBitmap(png);
          const x=i%cols*480+20,y=Math.floor(i/cols)*520+20;
          ctx.drawImage(img,x,y);img.close();
          ctx.fillStyle='#37231b';ctx.font='bold 20px Georgia';ctx.fillText(item.name,x,y+35+440,440);
        }
        c.toBlob(blob=>downloadBlob(blob,pressName(s,ui.activeIdx)+'_'+tab+'.png'));
      }catch(e){alert('Could not create contact sheet. '+e.message)}
      finally{sheet.disabled=false;sheet.textContent='Contact sheet PNG'}
    };
    tools.append(sheet);
    let selected=null;
    const apply=all=>{
      if(!selected)return;
      for(const target of all?stickers:[s]) Object.assign(target,selected.style);
      if(selected.card)Object.assign(card,selected.card);
      labSave(selected.name+' applied to '+(all?'series':'plate'));
    };
    labEl('labApply').onclick=()=>apply(false);
    labEl('labAll').onclick=()=>apply(true);
    items.forEach(item=>{
      const tile=document.createElement('article'),btn=document.createElement('button');
      const model={...s,...item.style};
      if(item.style.titleFont)ensureFontLoaded(findFont(model.titleFont,TITLE_FONTS),model.titleText);
      if(item.style.kanjiFont)ensureFontLoaded(findFont(model.kanjiFont,KANJI_FONTS),model.kanjiText);
      btn.innerHTML='<span class="labThumb">'+labPreview(model)+'</span><span>'+escXml(item.name)+'</span>';
      btn.onclick=()=>{
        grid.querySelector('.selected')?.classList.remove('selected');tile.classList.add('selected');
        selected=item;labEl('labChoice').textContent=item.name;
        labEl('labApply').disabled=labEl('labAll').disabled=false;
      };
      tile.append(btn);grid.append(tile);
      if(tab==='Variations'){
        const pin=document.createElement('button');pin.className='labPin';pin.textContent='☆';pin.title='Star for comparison until next roll';
        pin.onclick=()=>{pin.textContent=tile.classList.toggle('starred')?'★':'☆'};tile.append(pin);
      }
    });
  }
}
function pressRun(area){
  area.innerHTML='<p>Set exact quantities per plate. Zero skips a design. The PDF uses the paper, bleed, resolution and white ink settings in Export.</p><div class="labActions"><span id="labTotal"></span><button id="labFill">Reset to automatic</button><button id="labKeep">Save counts</button><button class="primary" id="labPrint">Save & export PDF</button></div><div id="labRows"></div>';
  const exact=stickers.some(s=>s.printQty!=null);
  const inputs=stickers.map((s,i)=>{
    const row=document.createElement('label');row.className='labRow';
    row.innerHTML='<span class="labThumb">'+labPreview(s)+'</span><span>'+escXml(pressName(s,i))+'</span><input type="number" min="0" max="9999" step="1" required>';
    const n=row.querySelector('input');n.value=s.printQty??(exact?0:1);n.oninput=update;labEl('labRows').append(row);return n;
  });
  function update(){
    const total=inputs.reduce((a,n)=>a+Number(n.value),0);
    const paper=getGangPaperSpec(),size=getStickerMm()+(ui.stickerBleed?4:0),gap=size>=62?4:6;
    const cap=[paper.w,paper.h].reduce((v,dim)=>v*Math.floor((dim-16+gap)/(size+gap)),1);
    const sheets=Math.ceil(total/cap);
    labEl('labTotal').textContent=total+' seals · '+sheets+' × '+paper.label+' · '+sheets*(ui.gangStickerWhitePage===false?1:2)+' PDF pages';
    labEl('labKeep').disabled=labEl('labPrint').disabled=total<1||inputs.some(n=>!n.validity.valid);
  }
  update();
  labEl('labFill').onclick=()=>{stickers.forEach(s=>delete s.printQty);labSave('Automatic sheet filling restored')};
  labEl('labKeep').onclick=()=>{inputs.forEach((n,i)=>stickers[i].printQty=Number(n.value));labSave('Print quantities saved')};
  labEl('labPrint').onclick=()=>{labEl('labKeep').click();labEl('btnExpGangStickersPdf').click()};
}

function pressArt(area,s){
  const draft={...s,pressMask:[...(s.pressMask||[])]};
  area.innerHTML=`<div class="labArt"><div id="labCanvas" class="labThumb"></div>
  <div><h3>Monster breakout</h3><p>Set the head above the frame or title. In brush mode paint the parts to bring forward. The mask stays fixed on the seal when you move the head.</p>
  <select id="labDepth"><option value="behind">Behind frame</option><option value="frame">Over frame</option><option value="front">Over frame and title</option><option value="paint">Paint foreground</option></select>
  <div id="labBrush"><label>Brush <input id="labWidth" type="range" min="10" max="240" value="85"></label> <label><input type="checkbox" id="labErase"> Erase</label>
  <button id="labUndo">Undo stroke</button><button id="labClear">Clear</button></div>
  <p><label>Head scale <input id="labScale" type="range" min="20" max="125"></label></p>
  <h3>Vector artwork</h3><p id="labInfo"></p>
  <div class="labTools"><label>Colours <select id="labColours"><option>2</option><option>3</option><option selected>4</option><option>6</option><option>8</option></select></label>
  <label>Omit tiny paths <input id="labOmit" type="range" min="0" max="80" value="8"></label></div>
  <button id="labTrace">Trace head</button><button id="labRaw">Restore original SVG</button><button id="labSvg">Save head SVG</button>
  <p id="labError" role="status"></p>
  <button class="primary" id="labUse">Apply artwork</button></div></div>`;
  const canvas=labEl('labCanvas'),depth=labEl('labDepth'),scale=labEl('labScale'),trace=labEl('labTrace');
  depth.value=draft.pressDepth||'behind';scale.value=draft.artScale;
  function draw(){
    canvas.innerHTML=labPreview(draft);
    labEl('labBrush').hidden=depth.value!=='paint';
    canvas.style.cursor=depth.value==='paint'?'crosshair':'default';
    const vector=isPressSvg(getStickerArtUrl(draft));
    labEl('labInfo').textContent=!hasStickerArt(draft)?'Add a head on the desk first.':vector?'Vector paths active. Pixel filters will create a raster copy.':'Trace the current head into flat colours. Preview before applying.';
    labEl('labSvg').disabled=!vector;
    labEl('labRaw').disabled=!isPressSvg(getStickerRawArtUrl(draft));
    trace.disabled=!hasStickerArt(draft);
  }
  depth.onchange=()=>{draft.pressDepth=depth.value;draw()};
  scale.oninput=()=>{draft.artScale=Number(scale.value);draw()};
  let stroke;
  function point(e){
    const r=canvas.getBoundingClientRect();
    return Math.round((e.clientX-r.left)*1000/r.width)+' '+Math.round((e.clientY-r.top)*1000/r.height);
  }
  canvas.onpointerdown=e=>{
    if(depth.value!=='paint'||!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    stroke={d:'M'+point(e)+'L'+point(e),erase:labEl('labErase').checked,w:Number(labEl('labWidth').value)};
    draft.pressMask.push(stroke);draw();
  };
  canvas.onpointermove=e=>{
    if(!stroke||!e.isPrimary)return;
    stroke.d+='L'+point(e);
    canvas.querySelectorAll('mask[id*="pop"]').forEach(m=>m.lastElementChild.setAttribute('d',stroke.d));
  };
  canvas.onlostpointercapture=()=>stroke=null;
  labEl('labUndo').onclick=()=>{draft.pressMask.pop();draw()};
  labEl('labClear').onclick=()=>{draft.pressMask=[];draw()};
  labEl('labRaw').onclick=()=>{draft.artEditedAssetId=null;draft.artCleanAssetId=draft.artRawAssetId;pressResetVector(draft);draw()};
  labEl('labSvg').onclick=()=>downloadBlob(new Blob([decodeURIComponent(pressVector(getStickerArtUrl(draft)).data.split(',')[1])],{type:'image/svg+xml'}),pressName(s,ui.activeIdx)+'.svg');
  trace.onclick=async()=>{
    const err=labEl('labError');
    trace.disabled=true;err.textContent='Tracing…';
    try{
      const img=new Image();img.src=getStickerArtUrl(draft);await img.decode();
      if(!canvas.isConnected)return;
      const c=document.createElement('canvas'),factor=Math.min(1,900/Math.max(img.width,img.height));
      c.width=Math.max(1,img.width*factor);c.height=Math.max(1,img.height*factor);
      const ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height);
      const xml=ImageTracer.imagedataToSVG(ctx.getImageData(0,0,c.width,c.height),{numberofcolors:Number(labEl('labColours').value),pathomit:Number(labEl('labOmit').value),viewbox:true,strokewidth:0,roundcoords:2});
      const url=pressVector('data:image/svg+xml,'+encodeURIComponent(xml)).data;
      draft.artEditedAssetId=draft.artCleanAssetId=registerArtAsset(url);
      pressResetVector(draft);err.textContent='Trace ready. Check fine details and transparency.';draw();
    }catch(e){err.textContent='Trace failed. '+e.message}
    finally{trace.disabled=false}
  };
  labEl('labUse').onclick=()=>{Object.assign(s,draft);labSave('Artwork applied')};
  draw();
}
