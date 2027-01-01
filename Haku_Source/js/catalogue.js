'use strict';
// Catalogue previews use the same SVG renderers and application paths as the grids.
function catalogueLabel87() {
  return pickLocaleLabel(['Browse catalogue','見本帳を開く','瀏覽圖錄','浏览图录','도감 보기','ดูแค็ตตาล็อก']);
}
function catalogueButton87(id, launch) {
  const b=makeLabButton(catalogueLabel87(), launch);
  b.id=id;
  b.type='button';
  b.className='catalogue-launch';
  b.setAttribute('aria-haspopup','dialog');
  return b;
}

function openLooks87(choices, start=0) {
  const seal=stickers[ui.activeIdx], t=pickEnJa;
  const items=choices || STUDIO_COLLECTIONS.map((_,i)=>buildCollectionTheme(i,seal));
  const records=items.map(item=>{
    const patch={...extractStylePatch(item.style,item.card), name:item.name, theme:item.theme};
    const style=effectiveLook(seal,patch);
    const era=COLLECTION_ERAS[STUDIO_COLLECTIONS.findIndex(([jp,en])=>jp+' · '+en===item.name)];
    const period=ERA_FILTER_TABS.find(e=>e.id===era);
    return {
      name:item.name,
      note:[period && t(period.en,period.ja),getStickerMm()+' × '+getStickerMm()+' mm',
        Object.keys(patch.card).length && !isActiveCardIndependent() && t('Shared backing card','共通台紙')].filter(Boolean).join('　·　'),
      render(face,original) {
        if(style.titleFont)ensureFontLoaded(findFont(style.titleFont,TITLE_FONTS),seal.titleText);
        return renderStylePairPreview(seal,original?{style:{},card:{}}:{...patch,style},[1,0,2,3][face]);
      },
      canSeparate:stickers.length>1 && !isActiveCardIndependent() && Object.keys(patch.card).length>0,
      apply:separate=>applyStylePatch(patch,false,separate)
    };
  });
  catalogue87('seals',t('Seal collections','シール見本帳'),records,start,
    [t('Seal','シール'),t('Full kit','全体'),t('Front','表'),t('Back','裏')]);
}

function openPackaging87(grid,strip) {
  const t=pickEnJa, buttons=[...grid.querySelectorAll(strip?'[data-ofuda-tpl]':'[data-showcase]')];
  const templates=strip?OFUDA_STUDIO_TEMPLATES:HEADER_SHOWCASE_PRESETS;
  const entries=templates.map((tpl,index)=>{
    const dims=strip?getOfudaDims({...card,...tpl.patch}):getHeaderCardDims();
    const fold=tpl.patch.ofudaFoldPos;
    return {
      name:pickLocaleLabel(tpl.label.split('|')),
      note:[dims.w+' × '+dims.h+' mm',strip?
        (fold?t('Fold','折り目')+' '+fold+' mm':t('No fold','折りなし')):t('Flat size','展開サイズ'),
        !isActiveCardIndependent() && t('Shared card','共通台紙')].filter(Boolean).join('　·　'),
      render(face,original) {
        const id='book87-'+(++pressSequence)+'-', prior=card;
        try {
          card={...prior,...(original?{}:tpl.patch)};
          return strip ? renderOfudaStripSVG(id,{includeGuides:false,includeBleed:false}) :
            renderHeaderCardSVG(id,{viewMode:['folded-front','folded-back','flat'][face],includeGuides:false});
        } finally {card=prior}
      },
      apply:()=>buttons[index].click()
    };
  });
  catalogue87(strip?'strips':'headers',strip?t('Ofuda & Senjafuda','お札・千社札'):t('Bag headers','ヘッダー台紙'),
    entries, Math.max(0,buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true')),
    strip?[]:[t('Front','表'),t('Back','裏'),t('Flat','展開')]);
}

function catalogue87(kind,title,items,start,faces) {
  if (!items.length || labEl('catalogue87')) return;
  const t=pickEnJa, dlg=document.createElement('dialog');
  dlg.id='catalogue87';
  dlg.dataset.kind=kind;
  dlg.setAttribute('aria-labelledby','catTitle87');
  dlg.innerHTML=`
    <header><b class="stamp87" lang="ja">見本</b><div><small>HAKU PRESS　 /　 見本帳</small><h2 id="catTitle87"></h2></div>
      <button id="catClose87" aria-label="${t('Close','閉じる')}">×</button></header>
    <div class="bar87"><nav id="catFaces87"></nav>
      <button id="catCompare87" aria-pressed="false">${t('Show original','元のデザイン')}</button></div>
    <div class="stage87"><div id="catViewport87"><div class="track87"></div></div>
      <button id="catPrev87" aria-label="${t('Previous','前へ')}"><span class="yabane prev" aria-hidden="true"></span></button>
      <button id="catNext87" aria-label="${t('Next','次へ')}"><span class="yabane" aria-hidden="true"></span></button>
      <span id="catOriginal87" hidden>${t('Original','元のデザイン')}</span></div>
    <div class="index87"><output id="catCount87"></output><div id="catPages87"></div></div>
    <footer><div aria-live="polite"><h3 id="catName87"></h3><small id="catNote87"></small></div>
      <label id="catScope87" hidden><input type="checkbox"> ${t('Only this seal and card','このシールと台紙のみ')}</label>
      <button id="catApply87">${t('Apply template','適用')}</button></footer>`;
  const q=name=>dlg.querySelector('#cat'+name+'87');
  q('Title').textContent=title;
  const track=dlg.querySelector('.track87');
  const slides=items.map((item,i)=>{
    const slide=document.createElement('div');
    slide.className='slide87';
    slide.setAttribute('aria-hidden','true');
    slide.onclick=()=>go(i);
    track.append(slide);
    return slide;
  });
  const number=i=>String(i+1).padStart(2,'0');
  const pages=items.map((item,i)=>{
    const b=makeLabButton(number(i),()=>go(i));
    b.title=item.name;
    b.setAttribute('aria-label',number(i)+' · '+item.name);
    q('Pages').append(b);
    return b;
  });
  let face=0, original=false, current=start;
  if(!faces.length) q('Faces').textContent=t('Swipe or use ← →','スワイプまたは ← →');
  const faceButtons=faces.map((label,i)=>{
    const b=makeLabButton(label,()=>{face=i;refresh()});
    q('Faces').append(b);
    return b;
  });
  document.body.append(dlg);
  dlg.showModal();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const carousel=EmblaCarousel(q('Viewport'),{
    align:'center',containScroll:false,startIndex:start,duration:reduced?0:22,
    watchDrag:items.length>1,watchSlides:false,watchFocus:false
  });
  function go(i) {
    carousel.scrollTo(Math.max(0,Math.min(i,items.length-1)),reduced);
  }
  function refresh() {
    const i=carousel.selectedScrollSnap();
    if(current!==i)original=false;
    current=i;
    const item=items[i];
    faceButtons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===face)));
    pages.forEach((b,n)=>{
      b.setAttribute('aria-current',n===i?'page':'false');
      b.tabIndex=n===i?0:-1;
    });
    const nav=q('Pages');
    nav.scrollLeft=pages[i].offsetLeft-(nav.clientWidth-pages[i].offsetWidth)/2;
    q('Count').textContent=number(i)+' / '+items.length;
    q('Name').textContent=item.name;
    q('Scope').hidden=!item.canSeparate;
    q('Note').textContent=item.canSeparate && q('Scope').firstChild.checked ?
      t('Independent backing card','専用台紙') : item.note;
    q('Prev').disabled=i===0;
    q('Next').disabled=i===items.length-1;
    q('Compare').setAttribute('aria-pressed',String(original));
    q('Compare').textContent=original?t('Show template','見本に戻る'):t('Show original','元のデザイン');
    q('Apply').disabled=original;
    q('Original').hidden=!original;
    // Keep SVG cost bounded even when browsing a large saved-style library.
    for(const [j,slide] of slides.entries()){
      slide.classList.toggle('current87',i===j);
      const showOriginal=i===j && original;
      const key=face+'-'+showOriginal;
      if(Math.abs(i-j)>2){
        if(slide.firstChild){slide.replaceChildren();delete slide.dataset.rendered}
      } else if(slide.dataset.rendered!==key){
        slide.innerHTML=items[j].render(face,showOriginal);
        slide.dataset.rendered=key;
      }
    }
  }
  carousel.on('select',refresh);
  q('Scope').firstChild.onchange=refresh;
  q('Prev').onclick=()=>go(current-1);
  q('Next').onclick=()=>go(current+1);
  q('Compare').onclick=()=>{original=!original;refresh()};
  q('Close').onclick=()=>dlg.close();
  q('Apply').onclick=()=>{
    if(original)return;
    dlg.close();
    items[current].apply(!q('Scope').hidden && q('Scope').firstChild.checked);
  };
  dlg.onkeydown=e=>{
    e.stopPropagation();
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const index={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:items.length-1}[e.key];
    if(typeof index==='number'){
      e.preventDefault();
      go(index);
      if(q('Pages').contains(e.target))pages[current].focus({preventScroll:true});
    }
  };
  dlg.onclose=()=>{carousel.destroy();dlg.remove()};
  refresh();
  q('Close').focus({preventScroll:true});
}
