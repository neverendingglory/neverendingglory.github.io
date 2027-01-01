'use strict';

// Track a tap independently of SVG nodes, which are replaced when the stage redraws.
function initQuickEdit88() {
  const desk = labEl('stageScroll');
  if (!desk || desk.dataset.quick88) return;
  desk.dataset.quick88='1';
  let tap, close = () => {};
  function hit(el, x, y) {
    if (document.body.dataset.createStep && el.closest('[data-comic-sound]')) return;
    const box=el.closest('[data-drag-sticker="1"]');
    if (!box) {
      const qr='g[id$="qr-code"]';
      if(el.closest(qr) && ['kit','card-back','spread'].includes(ui.mode)){
        const index=[...desk.querySelectorAll(qr)].indexOf(el.closest(qr));
        return {part:'qr',anchor:()=>desk.querySelectorAll(qr)[index]};
      }
      const head=el.closest('g[id="card-header"]');
      if(!head || !['kit','card-front','card-back','spread'].includes(ui.mode))return;
      const heads=[...desk.querySelectorAll('g[id="card-header"]')];
      const index=heads.indexOf(head);
      const rear=head.hasAttribute('data-back-title');
      let part=rear?'rear':'brand';
      if(!rear && card.headerMode==='logos'){
        if(!el.closest('image'))return;
        part=!getCardLogoLeftUrl() || el.closest('image')!==head.querySelector('image')?'logoRight':'logo';
      }
      return {part,anchor:()=>desk.querySelectorAll('g[id="card-header"]')[index]};
    }
    const parts=[
      ['name','main-title'],['badge','number-badge'],['crest','kanji-crest'],
      ['frame','border-frame'],['frame','rough-woodblock-border'],['frame','corner-ornaments'],
      ['art','creature-art'],['art','creature-art-front'],['art','creature-art-back']
    ];
    let part=parts.find(([,id])=>el.closest('g[id$="-'+id+'"]'))?.[0] || 'paper';
    // A tilted, narrow rail can move a few pixels between hover and tap.
    // Widen only its hit area, without changing any printed paths.
    if (part === 'paper') {
      const rails = box.querySelectorAll('g[id$="-border-frame"] > rect');
      for (const rail of rails) {
        const r = rail.getBoundingClientRect();
        if (r.width && r.height && x >= r.left - 3 && x <= r.right + 3 &&
            y >= r.top - 3 && y <= r.bottom + 3) {
          part = 'frame';
          break;
        }
      }
    }
    const index=[...desk.querySelectorAll('[data-drag-sticker="1"]')].indexOf(box);
    return {part,anchor:()=>desk.querySelectorAll('[data-drag-sticker="1"]')[index]};
  }
  document.addEventListener('pointerdown',e=>{
    tap=null;
    if(e.target.closest('#quick88'))return;
    close();
    if(!desk.contains(e.target) || e.button!==0 || !e.isPrimary || ui.stageSpaceDown ||
        desk.classList.contains('hand-tool') ||
        e.target.closest('button,a,input,select,textarea,.art-edit-handle,[data-object21],.proof-split-line'))return;
    const target=hit(e.target,e.clientX,e.clientY);
    if(target)tap={...target,x:e.clientX,y:e.clientY,id:e.pointerId,seal:stickers[ui.activeIdx],mode:ui.mode};
  },true);
  document.addEventListener('pointermove',e=>{
    if(tap && (tap.id!==e.pointerId || Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>=5))tap=null;
  },true);
  document.addEventListener('pointercancel',()=>{tap=null},true);
  document.addEventListener('pointerup',e=>{
    const current=tap;
    tap=null;
    if(!current || e.pointerId!==current.id || Math.hypot(e.clientX-current.x,e.clientY-current.y)>=5)return;
    if(current.mode!==ui.mode || current.seal!==stickers[ui.activeIdx] || !current.anchor())return;
    open(current);
  },true);
  document.addEventListener('dblclick',e=>{if(desk.contains(e.target))close()},true);
  document.addEventListener('keydown',e=>{
    if(!labEl('quick88'))return;
    if(e.key==='Escape' && !e.isComposing){
      e.stopPropagation();e.preventDefault();close();
    }else if(!e.target.closest('#quick88') && e.key!=='Tab')close();
  },true);
  window.addEventListener('blur',()=>{tap=null});
  function open({part,anchor,seal,mode}) {
    const t=pickEnJa;
    const groups={
      name:['名',t('Character name','キャラクター名'),'text',['sTitleText','sTitleFont','sTitleSize','sCol1','sArch']],
      badge:['番',t('Seal number','シール番号'),'text',['sBadgeNum','sBadgePrefix','sBadgeFont']],
      crest:['印',t('Hanko & crest','落款・紋'),'text',['sCrestMode','sKanjiText','sCrestShape','sKanjiThick','sAccent']],
      frame:['枠',t('Border','飾り枠'),'border',['sCornerStyle','sBorderW','sBorderFill','sCol1']],
      art:['絵',t('Character','キャラクター'),'colors',['sArtScale','sArtX','sArtY','sArtRot']],
      paper:['紙',t('Background','背景'),'background',['sHoloTexture']],
      qr:['連',t('QR code','QRコード'),'back',['cQrUrl','cQrSize','cQrPad','cQrStyle']],
      logo:['印',t('Left logo','左のロゴ'),'front',['cLogoLScale']],
      logoRight:['印',t('Right logo','右のロゴ'),'front',['cLogoRScale']],
      rear:['裏',t('Card back','台紙裏面'),'back',['cBackTitle','cBackEmblem','cHeadSize']],
      brand:['店',t('Business name','屋号'),'front',['cBrandLeft','cHeadFont','cHeadSize']]
    };
    const names={
      sTitleText:['Name','名前'],sTitleFont:['Font','書体'],sTitleSize:['Size','大きさ'],sCol1:['Colour','色'],sArch:['Curve','湾曲'],sTitleY:['Height','縦位置'],
      sBadgeNum:['Number','番号'],sBadgePrefix:['Prefix','接頭辞'],sBadgeFont:['Font','書体'],
      sCrestMode:['Type','種類'],sKanjiText:['Symbol','文字'],sCrestShape:['Shape','形'],sKanjiThick:['Size','太さ'],sAccent:['Colour','色'],
      sCornerStyle:['Corners','模様'],sBorderW:['Thickness','幅'],sBorderFill:['Finish','塗り'],
      sArtScale:['Scale','拡大率'],sArtRot:['Angle','角度'],sArtX:['X pos','横位置'],sArtY:['Y pos','縦位置'],
      sHoloStyle:['Foil','箔'],sHoloTexture:['Texture','質感'],
      cLogoLScale:['Scale','拡大率'],cLogoRScale:['Scale','拡大率'],
      cQrUrl:['URL','URL'],cQrStyle:['Style','スタイル'],cQrSize:['Size','大きさ'],cQrPad:['Position','余白位置'],cQrCaption:['Caption','説明'],
      cBackTitle:['Heading','見出し'],cBackEmblem:['Emblem','紋'],cBrandLeft:['Name','屋号'],cHeadFont:['Font','書体'],cHeadSize:['Size','大きさ']
    };
    const [mark,title,tab,fields]=groups[part];
    const isCard=tab==='front'||tab==='back';
    if(part==='frame') return window.openCornerOrnaments();
    const inspect=()=>jumpToSidebarControl(isCard?'card':'sticker',tab,part==='paper'?'sCenterFillMode':fields[0]);
    if(innerWidth>=1024 && !ui.sidebarCollapsed && labEl('studioSidebar')?.offsetWidth){
      const workspace=document.body.dataset.workspace;
      if(workspace==='Studio')return inspect();
      if(workspace==='Create'){
        const quick={name:'simpleTitle20',badge:'inpCreateBadgeNum',art:'btnCreateAutoFit',
          crest:'inpCreateJpName',frame:'selCreateBorder99',paper:'createBgPills',
          brand:'inpStudioBrand',qr:'inpCreateQrUrl',logo:'btnCreateUploadLogo'};
        revealCreateControl66(quick[part]);
      }
    }
    const panel=document.createElement('section');
    panel.id='quick88';
    panel.dataset.part=part;
    panel.setAttribute('role','region');
    panel.setAttribute('aria-label',title);
    panel.innerHTML=`<header><b lang="ja">${mark}</b><strong>${title}</strong>
      <button type="button" aria-label="${t('Close','閉じる')}">×</button></header><div class="fields88"></div><footer></footer>`;
    const body=panel.querySelector('.fields88'), foot=panel.querySelector('footer');
    const action=(host,label,fn)=>{
      const b=makeLabButton(label,fn);b.type='button';host.append(b);return b;
    };
    const controls=new Map();
    function sync() {
      for(const [id,el] of controls){
        const disabled=part==='art' && seal.artLocked;
        el.disabled=!!disabled;
        el.closest('label').hidden=(part==='paper' && seal.backdrop!=='holo') ||
          ((id==='sKanjiText' || id==='sKanjiThick') && seal.crestMode!=='kanji');
        if(el.type==='range'){
          syncRangeTrack(el);
          const value=labEl(id.replace(/^[sc]/,m=>m==='c'?'vC':'v'));
          el.nextElementSibling.textContent=value?.textContent || el.value;
        }
      }
      for(const b of body.querySelectorAll('[data-stock]'))
        b.setAttribute('aria-pressed',String(b.dataset.stock===seal.backdrop));
      const brightWrap=body.querySelector('.quick-bright42');
      if(brightWrap){
        brightWrap.hidden=seal.backdrop!=='holo';
        const br=brightWrap.querySelector('input');
        if(br){
          const val=typeof resolveFoilCentreLift==='function'
            ? resolveFoilCentreLift(seal.holoStyle||'prism', seal.foilLift38)
            : Number(seal.foilLift38 ?? 18);
          br.value=String(val);
          syncRangeTrack(br);
          if(br.nextElementSibling) br.nextElementSibling.textContent=val+'%';
        }
      }
      const flipBtn=body.querySelector('[data-quick-act="flip"]');
      if(flipBtn){
        flipBtn.disabled=!!seal.artLocked;
        flipBtn.setAttribute('aria-pressed',String(!!seal.artFlipX));
      }
    }
    if(part==='paper'){
      const row=document.createElement('div');row.className='stock88';body.append(row);
      for(const pill of document.querySelectorAll('#stickerBackdropBar .bg-pill[data-bg]')){
        const b=action(row,pill.textContent.trim(),()=>{pill.click();window.syncCreatePane?.();window.scheduleFeaturedLooksRefresh?.();sync()});
        b.dataset.stock=pill.dataset.bg;
      }
    }
    if(isCard){
      const note=document.createElement('small');
      note.textContent=isActiveCardIndependent()?t('This card','専用台紙'):t('Shared backing card','共通台紙');
      body.append(note);
      if(part==='brand' && card.headerMode==='collab') {
        fields.splice(1,0,'cBrandRight');names.cBrandRight=['Partner','共同名'];
      }
    }
    for(const id of fields){
      const src=labEl(id);
      if(!src)continue;
      const label=document.createElement('label');
      const text=t(...names[id]);
      label.textContent=text;
      const el=src.cloneNode(true);
      for(const attr of [...el.attributes])if(!['type','min','max','step','maxlength','inputmode'].includes(attr.name))el.removeAttribute(attr.name);
      el.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
      el.value=src.value;
      el.setAttribute('aria-label',text);
      el.dataset.control=id;
      controls.set(id,el);
      const type=el.tagName==='SELECT'?'change':'input';
      el.addEventListener(type,()=>{
        if(stickers[ui.activeIdx]!==seal || ui.mode!==mode)return close();
        const target=id==='cBrandLeft' && document.body.dataset.workspace==='Create' && labEl('inpStudioBrand') || src;
        target.value=el.value;
        target.dispatchEvent(new Event(type,{bubbles:true}));
        sync();
      });
      label.append(el);
      if(el.type==='range')label.append(document.createElement('output'));
      body.append(label);
    }
    if(part==='paper'){
      const bLbl=document.createElement('label');
      bLbl.className='quick-bright42';
      bLbl.textContent=t('Brightness','明るさ');
      const br=document.createElement('input');
      br.type='range';br.min='0';br.max='100';br.step='1';
      br.dataset.control='foilLift38';
      br.setAttribute('aria-label',t('Brightness','明るさ'));
      const out=document.createElement('output');
      br.addEventListener('input',()=>{
        if(stickers[ui.activeIdx]!==seal || ui.mode!==mode)return close();
        seal.foilLift38=Number(br.value);
        out.textContent=br.value+'%';
        syncRangeTrack(br);
        renderStage();
        scheduleAutosave();
      });
      br.addEventListener('change',()=>{commitHistoryNow();window.scheduleFeaturedLooksRefresh?.();});
      bLbl.append(br,out);
      body.append(bLbl);
    }
    if(part==='art'){
      const acts=document.createElement('div');
      acts.className='quick-actions42';
      const flipB=action(acts,t('⇄ Flip','⇄ 反転'),()=>{
        labEl('btnFlipHeadX')?.click();
        window.scheduleFeaturedLooksRefresh?.();
        sync();
      });
      flipB.dataset.quickAct='flip';
      const repB=action(acts,t('Replace','差替'),()=>{
        close();
        (labEl('btnCreateUpload') || labEl('inpArtFile'))?.click();
      });
      repB.dataset.quickAct='replace';
      body.append(acts);
    }
    if(part==='art'){
      const lock=action(foot,'',()=>{labEl('btnLockArtwork').click();setLock();sync()});
      function setLock(){lock.textContent=seal.artLocked?t('Unlock','解除'):t('Lock','固定')}
      setLock();
    } else if(!isCard){
      action(foot,inkLibraryTitle(),()=>{close();openInkLibrary()});
    }
    action(foot,t('More →','詳細 →'),()=>{
      close();
      inspect();
    });
    panel.querySelector('header button').onclick=()=>close();
    panel.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter' && e.target.type==='text' && !e.isComposing)close()};
    panel.refreshFields=()=>{
      if(stickers[ui.activeIdx]!==seal || ui.mode!==mode)return close();
      for(const [id,field] of controls){
        const source=labEl(id);
        if(source && field.value!==source.value) field.value=source.value;
      }
      sync();
    };
    document.body.append(panel);
    sync();
    let alive=true,seq=0;
    if(part==='name' || part==='badge' || isCard) {
      const input=controls.get(fields[0]);
      if(input && ['text','url'].includes(input.type) && matchMedia('(pointer:fine)').matches){
        input.focus({preventScroll:true});
        input.select();
      }
    }
    const ref={contextElement:desk,getBoundingClientRect:()=>anchor()?.getBoundingClientRect() || desk.getBoundingClientRect()};
    const {computePosition,autoUpdate,offset,flip,shift}=FloatingUIDOM;
    function position(){
      if(!alive)return;
      if(!anchor() || ui.mode!==mode || stickers[ui.activeIdx]!==seal)return close();
      const version=++seq;
      if(window.innerWidth<=700){
        // Keep visual-viewport offsets across autoUpdate and preview redraws.
        panel.style.removeProperty('left');
        panel.style.removeProperty('top');
        panel.style.visibility='visible';
        panel.style.removeProperty('--seal-edge74');
        if (phoneSealView74()) {
          const edge=desk.closest('main').getBoundingClientRect().bottom;
          panel.style.setProperty('--seal-edge74',Math.max(0,Math.ceil(edge))+'px');
        }
        return;
      }
      computePosition(ref,panel,{strategy:'fixed',placement:isCard?'bottom':'right',middleware:[
        offset(12),flip({padding:10,fallbackAxisSideDirection:'end'}),shift({padding:10,crossAxis:true})
      ]}).then(({x,y})=>{
        if(alive && version===seq)Object.assign(panel.style,{left:x+'px',top:y+'px',visibility:'visible'});
      });
    }
    const observer=new MutationObserver(position);
    observer.observe(labEl('previewMount'),{childList:true});
    let stop;
    close=()=>{
      if(!alive)return;
      alive=false;stop?.();observer.disconnect();panel.remove();
      close=()=>{};
    };
    stop=autoUpdate(ref,panel,position,{layoutShift:false});
    if(!alive)stop();
  }
}
