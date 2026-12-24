'use strict';

function buildStarterHeads() {
  const parts = ['Head','Horns','Eyes','Nose','Mouth','Skin','Hair','Extras'];
  return [
    [['Oni','鬼','鬼','鬼','오니','ยักษ์'],[0,0,0,2,0,0,0,2],'#ed6757','#391c39','#fff0c2','#ffbe33'],
    [['Frog','蛙','青蛙','青蛙','개구리','กบ'],[4,3,2,4,1,1,0,4],'#80cc83','#143443','#fff6d0','#ff7541'],
    [['Skull','髑髏','骷髏','骷髅','해골','กะโหลก'],[2,3,1,3,2,2,1,4],'#f4d897','#2c1944','#fffbdf','#ff5938'],
    [['Cat','猫','貓','猫','고양이','แมว'],[3,3,4,0,2,0,3,4],'#ee9cc2','#48233b','#fff0cf','#1ebcb7'],
    [['Slime','スライム','史萊姆','史莱姆','슬라임','สไลม์'],[1,3,3,4,4,0,0,0],'#5bdad0','#24204f','#fff6c1','#f23d78'],
    [['Sea beast','海獣','海獸','海兽','바다 괴수','อสูรทะเล'],[0,2,2,1,0,3,0,0],'#4695da','#132653','#fff6da','#fc986a'],
    [['Cyclops','一つ目','獨眼怪','独眼怪','외눈박이','ยักษ์ตาเดียว'],[5,1,1,0,3,3,0,3],'#ac9bee','#271934','#fff1c6','#ff693b']
  ].map(([labels,indices,...colours])=>{
    const model = {colours};
    parts.forEach((part,i)=>model[part]={n:indices[i],x:0,y:0,scale:100,rot:0});
    return {labels,model,xml:buildMonsterSvg(model)};
  });
}

function openStarterGallery(samples,open) {
  const st = stickers[ui.activeIdx];
  const t = pickLocaleLabel;
  const keep = t(['Current','現在','目前','当前','현재','ปัจจุบัน']);
  const choices = [
    [keep,{}],
    [t(['Waves · Pearl','青海波・真珠','青海波・珍珠','青海波・珍珠','파도 · 진주','คลื่น · มุก']), 'seigaiha','pearl38'],
    [t(['Hemp · Gold','麻の葉・金箔','麻葉・金箔','麻叶・金箔','삼잎 · 금박','ใบกัญชง · ทอง']), 'asanoha','leaf38'],
    [t(['Flowers · Prism','花菱・星箔','花菱・星箔','花菱・星箔','꽃 · 프리즘','ดอกไม้ · ปริซึม']), 'hanabishi','star38']
  ].map(([name,borderStyle,holoStyle])=>({name,style:holoStyle ?
    {borderStyle,cornerStyle:'match',layoutMode:'band',holoStyle,backdrop:'holo',foilLift38:null,foilTint30:null,centerFillMode:'none'} : {}}));
  const dlg = document.createElement('dialog');
  dlg.id='starterGalleryDialog';
  dlg.setAttribute('aria-labelledby','starterDialogTitle');
  dlg.innerHTML = '<header><h2 id="starterDialogTitle"></h2><button type="button" id="btnStarterClose">×</button></header><div class="starter-dialog-body"><div class="starterProofBox"><div id="starterProofBox"></div><p></p></div><div class="starter-options-col"><h3></h3><div id="starterHeadsGrid"></div><h3></h3><div id="starterStocksGrid"></div><small></small></div></div><footer><button id="btnStarterReset"></button><button id="btnStarterBuilder"></button><button id="btnStarterApply"></button></footer>';
  document.body.append(dlg);
  const el = id=>dlg.querySelector('#'+id);
  el('starterDialogTitle').textContent = t(['Try heads & foils','原画と箔を試す','試用頭像與箔','试用头像与箔','머리와 박 미리보기','ลองหัวและฟอยล์']);
  const [heads,stocks] = dlg.querySelectorAll('h3');
  heads.textContent = t(['Artwork','原画','圖稿','图稿','그림','ภาพ']);
  stocks.textContent = t(['Border & foil','飾り枠と箔','邊框與箔','边框与箔','테두리와 박','กรอบและฟอยล์']);
  const locked = t(['Locked','固定中','已鎖定','已锁定','잠김','ล็อกอยู่']);
  if(st.artLocked) heads.textContent+=' · '+locked;
  if(st.lockStock23) stocks.textContent+=' · '+locked;
  dlg.querySelector('small').textContent=t(['Only this sticker changes. Names and card settings stay as they are.','このシールのみ変更します。名前と台紙設定は保持されます。','只更改此貼紙，保留名稱和背卡設定。','只更改此贴纸，保留名称和背卡设置。','이 스티커만 변경합니다. 이름과 카드 설정은 유지됩니다.','เปลี่ยนเฉพาะสติกเกอร์นี้ เก็บชื่อและการตั้งค่าการ์ดไว้']);
  let head = -1, stock = 0;
  const original = getStickerArtUrl(st);
  const close = () => { dlg.close(); dlg.remove(); };
  el('btnStarterClose').setAttribute('aria-label',t(['Cancel','キャンセル','取消','取消','취소','ยกเลิก']));
  el('btnStarterClose').onclick = close;
  dlg.onkeydown = e=>e.stopPropagation();
  dlg.addEventListener('close',()=>dlg.remove(),{once:true});
  el('btnStarterReset').textContent = t(['Reset','戻す','重設','重置','초기화','รีเซ็ต']);
  el('btnStarterReset').onclick = ()=>{head=-1;stock=0;paint();};
  el('btnStarterApply').textContent = t(['Apply','適用','套用','应用','적용','ใช้']);
  el('btnStarterBuilder').textContent = t(['Apply & edit head','適用して原画を編集','套用並編輯頭像','应用并编辑头像','적용 후 편집','ใช้และแก้ไขหัว']);
  function tile(parent,name,click) {
    const b=makeLabButton('',click);
    b.innerHTML='<span aria-hidden="true"></span><span></span>';
    b.lastChild.textContent=name;
    parent.append(b);
    return b;
  }
  const current = tile(el('starterHeadsGrid'),keep,()=>{head=-1;paint()});
  if (original) {
    const img=new Image();
    img.alt='';
    img.src=original;
    current.firstChild.append(img);
  } else current.firstChild.textContent='—';
  samples.forEach((h,i)=>{
    const b=tile(el('starterHeadsGrid'),t(h.labels),()=>{head=i;paint()});
    b.firstChild.innerHTML=h.xml;
    b.disabled=!!st.artLocked;
  });
  choices.forEach((choice,i)=>{
    const b=tile(el('starterStocksGrid'),choice.name,()=>{stock=i;paint(false)});
    b.disabled=i>0 && !!st.lockStock23;
  });
  const data = () => pressVector(svgToDataUrl(samples[head].xml)).data;
  function paint(redraw=true) {
    const draft = structuredClone(st);
    // Keep temporary previews out of project history, autosaves and asset counts.
    let id;
    do { id = 'starterprev-'+(++pressSequence); } while (Object.hasOwn(artAssets,id));
    try {
      if (head>=0) {
        artAssets[id]=data();
        applyBuilderHeadToSticker(draft,id,structuredClone(samples[head].model));
      }
      Array.from(el('starterHeadsGrid').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===head+1)));
      Array.from(el('starterStocksGrid').children).forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(i===stock));
        if (redraw) b.firstChild.innerHTML=labPreview({...draft,...choices[i].style});
      });
      Object.assign(draft,choices[stock].style);
      el('starterProofBox').innerHTML=labPreview(draft);
      dlg.querySelector('p').textContent=[st.badgeNum,st.titleText, getStickerArtUrl(draft) ? draft.artScale+'%' : ''].filter(Boolean).join(' · ');
      el('btnStarterApply').disabled=el('btnStarterReset').disabled=head<0 && stock===0;
      el('btnStarterBuilder').disabled=head<0;
    } finally { delete artAssets[id]; }
  }
  function apply(edit) {
    if (st!==stickers[ui.activeIdx] || (st.artLocked && head>=0) || (st.lockStock23 && stock)) return close();
    if(historyDebounceTimer!==null) commitHistoryNow();
    if(head>=0) applyBuilderHeadToSticker(st,registerArtAsset(data()),structuredClone(samples[head].model));
    Object.assign(st,choices[stock].style);
    commitHistoryNow();
    syncAllControls();
    renderStage();
    persistStudioState();
    close();
    if(edit) open('Builder');
  }
  el('btnStarterApply').onclick=()=>apply(false);
  el('btnStarterBuilder').onclick=()=>apply(true);
  dlg.showModal();
  paint();
}
