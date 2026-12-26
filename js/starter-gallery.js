'use strict';

function buildStarterHeads() {
  const parts = ['Head','Horns','Eyes','Nose','Mouth','Skin','Hair','Extras','Aura'];
  return [
    [['Oni','鬼','鬼','鬼','오니','ยักษ์โอนิ'],[0,0,0,0,0,0,0,4,2],'#d93829','#1e1624','#fff1cc','#f5b82e'],
    [['Tengu','天狗','天狗','天狗','텐구','เท็งงุ'],[2,1,0,1,1,4,2,1,1],'#c92c24','#1b141a','#fff7e2','#e6a938'],
    [['Kitsune','狐','狐','狐','키츠네','จิ้งจอก'],[3,5,2,3,3,3,4,2,6],'#f7f0de','#231826','#ffde8a','#d93025'],
    [['Daruma','達磨','達摩','达摩','다루마','ดารุมะ'],[1,5,1,4,1,4,1,3,5],'#cc241d','#1a1618','#faf0d7','#f2b632'],
    [['Kappa','河童','河童','河童','갓파','กัปปะ'],[4,3,1,2,2,2,4,1,0],'#5eb568','#142e30','#f4f7d5','#f59e31'],
    [['Raijin','雷神','雷神','雷神','뇌신','ไรจิน'],[0,4,4,0,4,0,0,0,4],'#4a6fd6','#18142b','#fff7c7','#f2542d'],
    [['Ofuda Oni','封印鬼','封印鬼','封印鬼','봉인 귀신','ยักษ์ยันต์'],[5,2,3,0,0,1,3,3,1],'#6bc4a6','#1f1930','#fff4d1','#e63928']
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
  el('starterDialogTitle').textContent = t(['Try characters & foils','キャラ原画と箔を試す','試用角色與箔','试用角色与箔','캐릭터와 박 미리보기','ลองตัวละครและฟอยล์']);
  const [heads,stocks] = dlg.querySelectorAll('h3');
  heads.textContent = t(['Artwork','原画','圖稿','图稿','그림','ภาพ']);
  stocks.textContent = t(['Border & foil','飾り枠と箔','邊框與箔','边框与箔','테두리와 박','กรอบและฟอยล์']);
  const locked = t(['Locked','固定中','已鎖定','已锁定','잠김','ล็อกอยู่']);
  if(st.artLocked) heads.textContent+=' · '+locked;
  if(st.lockStock23) stocks.textContent+=' · '+locked;
  dlg.querySelector('small').textContent=t(['Only this seal changes. Names and card settings stay as they are.','このシールのみ変更します。名前と台紙設定は保持されます。','只更改此貼紙，保留名稱和背卡設定。','只更改此贴纸，保留名称和背卡设置。','이 씰만 변경합니다. 이름과 카드 설정은 유지됩니다.','เปลี่ยนเฉพาะซีลนี้ เก็บชื่อและการตั้งค่าการ์ดไว้']);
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
  el('btnStarterBuilder').textContent = t(['Apply & edit character','適用してキャラを編集','套用並編輯角色','应用并编辑角色','적용 후 캐릭터 편집','ใช้และแก้ไขตัวละคร']);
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
    if(edit) window.openCharacters84('builder');
  }
  el('btnStarterApply').onclick=()=>apply(false);
  el('btnStarterBuilder').onclick=()=>apply(true);
  dlg.showModal();
  paint();
}
