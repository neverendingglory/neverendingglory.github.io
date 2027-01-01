'use strict';

function projectPins89() {
  const ids=readStudioPref('projectPins89', []);
  return new Set(Array.isArray(ids) ? ids : []);
}
const versionKey89 = id => 'named89:' + (id || 'autosave');

// Each version has a separate payload. Change the small index and its payload
// in a single transaction so a failed write cannot leave a broken entry.
async function updateVersions89(id, action, entry={}, payload) {
  const key=versionKey89(id);
  const db=await openStudioDB();
  try {
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('state','readwrite');
      const store=tx.objectStore('state');
      tx.oncomplete=()=>resolve();
      tx.onabort=()=>reject(tx.error || new Error('Version storage unavailable'));
      const query=store.get(key);
      query.onsuccess=()=>{
        const list=query.result || [];
        if(action==='clear'){
          for(const item of list)store.delete(item.key);
          store.delete(key);
        } else if(action==='add'){
          if(list.length>=12) {
            reject(new Error(pickEnJa('All 12 slots are full. Export and remove a named version first.','保存枠がいっぱいです。')));
            tx.abort();return;
          }
          const slot=key+':'+Date.now()+'-'+Math.random().toString(36).slice(2);
          store.add(payload,slot);
          store.put([{name:entry.name,key:slot,ts:Date.now()},...list],key);
        } else if(action==='delete' && list.some(i=>i.key===entry.key)){
          store.delete(entry.key);
          store.put(list.filter(i=>i.key!==entry.key),key);
        }
      };
    });
  } finally {db.close()}
}

// Render from saved assets without importing them into the active project.
function versionImage89(data,index) {
  const previous=[artAssets,card,ui.stickerMm];
  const plate=data.stickers[index];
  try {
    artAssets=data.artAssets || {};
    card=plate.cardOverride || data.card || card;
    ui.stickerMm=data.exportPrefs?.stickerMm || 48;
    const img=new Image();
    img.alt=plate.titleText || plate.badgeNum || '';
    const svg=renderStickerSVG(plate,'version89-',{
      includeGuides:false,includeArt:true,includeBackdrop:true,widthAttr:720,heightAttr:720
    });
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    return img;
  } finally {[artAssets,card,ui.stickerMm]=previous}
}

function compareVersion89(data,versionName) {
  const t=pickEnJa;
  const live=buildSerializedStudioPayload();
  const dialog=document.createElement('dialog');
  dialog.id='compare89';
  dialog.setAttribute('aria-labelledby','versionHeading89');
  dialog.innerHTML=`<header><h2 id="versionHeading89"></h2><button aria-label="${t('Close','閉じる')}">×</button></header>
    <div class="sides89"><label>${t('Saved','保存版')}<select></select></label><label>${t('Current','現在')}<select></select></label></div>
    <div class="split89"></div>
    <input type="range" min="0" max="100" value="50" aria-label="${t('Reveal saved seal','保存版の表示幅')}">
    <footer><button>${t('Saved','保存版')}</button><button>${t('Split','比較')}</button><button>${t('Current','現在')}</button></footer>`;
  dialog.querySelector('h2').textContent=versionName;
  const stage=dialog.querySelector('.split89'), slider=dialog.querySelector('input');
  const selectors=dialog.querySelectorAll('select');
  const paint=()=>{
    const a=versionImage89(data,+selectors[0].value);
    const b=versionImage89(live,+selectors[1].value);
    stage.replaceChildren(b,a);
  };
  [data,live].forEach((state,i)=>{
    state.stickers.forEach((st,n)=>selectors[i].add(new Option((st.badgeNum||n+1)+' · '+st.titleText,n)));
    selectors[i].selectedIndex=state.stickers[state.activeIdx]?state.activeIdx:0;
    selectors[i].onchange=paint;
  });
  slider.oninput=()=>stage.style.setProperty('--split',slider.value+'%');
  dialog.querySelectorAll('footer button').forEach((b,i)=>b.onclick=()=>{
    slider.value=[100,50,0][i];slider.oninput();
  });
  dialog.querySelector('header button').onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  dialog.onkeydown=e=>e.stopPropagation();
  document.body.append(dialog);
  paint();dialog.showModal();slider.focus();
}

async function renderHistoryPanel(area) {
  const id=activeProjectId,t=pickEnJa;
  area.innerHTML=`<section id="history89">
    <header><div><small>版の記録　/　HAKU PRESS</small><h2>${t('Design history','デザイン履歴')}</h2></div>
    <span>${id?t('This project','このプロジェクト'):t('Shared draft history','下書き共通')}</span></header>
    <div class="save89"><input id="versionName89" maxlength="64" placeholder="${t('Name this version','保存名')}" aria-label="${t('Version name','保存名')}">
      <button id="snap21"></button></div>
    <p>${t('Named versions stay in this browser. Leave the name blank for a rolling snapshot. Export JSON for a portable copy.','名前付きの版はこのブラウザに保存されます。空欄では通常の履歴として保存します。')}</p>
    <p id="message20" role="status"></p><div id="snapshotList"></div></section>`;
  const list=labEl('snapshotList'), input=labEl('versionName89'), save=labEl('snap21'), status=labEl('message20');
  const active=()=>list.isConnected && activeProjectId===id;
  const error=e=>{status.textContent=e.message || t('Storage unavailable. Save JSON.','保存できません。')};
  input.oninput=()=>save.textContent=input.value.trim()?t('Save version','版を保存'):t('Save snapshot','履歴を保存');
  input.oninput();
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();save.click()}};
  save.onclick=async()=>{
    if(!active())return;
    save.disabled=true;
    try {
      const name=input.value.trim(), payload=buildSerializedStudioPayload();
      if(name)await updateVersions89(id,'add',{name},payload);
      else await saveStudioSnapshot(payload,id,true);
      if(active())await renderHistoryPanel(area);
    }catch(e){error(e);save.disabled=false}
  };
  await snapshotSaveQueue;
  const [named,rolling]=await Promise.all([idbGetKey(versionKey89(id)),idbGetKey(SNAPSHOT_DB_KEY(id))]);
  if(!active())return;
  const add=(parent,tag,text)=>{
    const el=document.createElement(tag);if(text!=null)el.textContent=text;
    parent.append(el);return el;
  };
  const queue=[];
  for(const [saved,entries] of [[true,named||[]],[false,rolling||[]]]){
    const heading=add(list,'h3',saved?t('Named versions','名前付きの版'):t('Rolling snapshots','通常の履歴'));
    add(heading,'small',entries.length+' / '+(saved?12:8));
    if(!entries.length){
      add(list,'p',saved?t('Keep a version before changing the artwork or colours.','変更前のデザインを保存しましょう。'):t('Automatic snapshots are at least 90 seconds apart.','自動保存の間隔は90秒以上です。'));
      continue;
    }
    const deck=add(list,'section');
    for(const item of entries) {
      const load=async()=>item.payload || await idbGetKey(item.key);
      const date=new Date(item.ts).toLocaleString();
      const title=item.name || date;
      const tile=add(deck,'article'), preview=add(tile,'button','箔');
      preview.className='proof89';
      preview.setAttribute('aria-label',t('Compare','比較')+' · '+title);
      add(tile,'strong',title);
      if(saved)add(tile,'small',date);
      const desc=add(tile,'small','…'), bar=add(tile,'footer');
      const run=async fn=>{
        if(!active())return;
        try {
          const data=await load();
          if(!data?.stickers?.length)throw new Error(t('Version unavailable','読み込み不可'));
          if(active())await fn(data);
        } catch(e){error(e)}
      };
      preview.onclick=()=>run(data=>compareVersion89(data,title));
      add(bar,'button',t('Compare','比較')).onclick=preview.onclick;
      add(bar,'button','JSON').onclick=()=>run(data=>downloadBlob(
        new Blob([JSON.stringify(data)],{type:'application/json'}),'Haku_'+item.ts+'.json'));
      add(bar,'button',t('Restore','復元')).onclick=()=>run(async data=>{
        if(!await studioConfirm(t('Restore all plates from this version? The current design will be saved in rolling history.','現在のデザインを保存し、この版を復元しますか？'),title) || !active())return;
        await saveStudioSnapshot(buildSerializedStudioPayload(),id,true);
        if(!active())return;
        // Folder assignments belong to the library, not to the design revision.
        const {projectFolders,...design}=data;
        applyLoadedStudioState(design);
        labSave(t('Version restored','復元しました'));
      });
      if(saved){
        const del=add(bar,'button','×');
        del.setAttribute('aria-label',t('Delete version','版を削除')+' · '+title);
        del.onclick=async()=>{
          if(!await studioConfirm(t('Remove this named version from this browser?','この版を削除しますか？'),title)||!active())return;
          try{await updateVersions89(id,'delete',item);if(active())await renderHistoryPanel(area)}catch(e){error(e)}
        };
      }
      queue.push(async()=>{
        const data=await load();
        if(!active())return;
        const i=data.stickers[data.activeIdx]?data.activeIdx:0;
        const st=data.stickers[i];
        desc.textContent=(st.titleText||'')+' · '+data.stickers.length+t(data.stickers.length===1?' plate':' plates','枚');
        preview.replaceChildren(versionImage89(data,i));
      });
    }
  }
  // Read just one saved project at a time, yielding between thumbnails.
  for(const show of queue){
    if(!active())return;
    try{await show()}catch(e){error(e)}
    await new Promise(resolve=>requestAnimationFrame(resolve));
  }
}
