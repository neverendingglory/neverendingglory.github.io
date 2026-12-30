() => {
 const root = [...document.querySelectorAll('dialog:modal')].at(-1) || document;
 const controls=[], flags=[], stages=[];
 const rect=e=>e.getBoundingClientRect(), box=r=>[r.x,r.y,r.width,r.height].map(Math.round);
 const name=e=>e.id||e.getAttribute('aria-label')||e.title||e.innerText?.trim().replace(/\s+/g,' ').slice(0,45)||e.classList[0]||e.tagName;
 const lum=c=>c.slice(0,3).reduce((l,v,i)=>l+[.2126,.7152,.0722][i]*(v<=10?v/3294.6:((v/255+.055)/1.055)**2.4),0);
 const rgb=s=>s.startsWith("color(srgb ")?s.match(/[\d.]+/g).map((n,i)=>i<3?Math.round(n*255):+n):s.startsWith("rgb")?s.match(/[\d.]+/g).map(Number):[];
 for(const e of root.querySelectorAll('button,input,select,textarea,summary,[role=button],[role=tab],a[href]')){
  if(!e.offsetWidth||!e.checkVisibility({opacityProperty:true})) continue;
  const r=rect(e), id=name(e), x=r.x+r.width/2,y=r.y+r.height/2;
  const state=e.getAttribute('aria-pressed')??e.getAttribute('aria-selected')??e.getAttribute('aria-expanded')??(e.matches('summary')?e.parentElement.open:null);
  controls.push([id,e.type||e.localName,!!e.disabled,state,e.classList[0],e.id]);
  if(y<0||y>=innerHeight) continue;
  if(r.left< -1||r.right>innerWidth+1) flags.push(['edge',id,box(r)]);
  const hit=document.elementFromPoint(x,y);
  if(!e.contains(hit)){
   if(hit&&!e.disabled&&hit.closest('button,header,footer,nav,summary'))flags.push(['covered',id,box(r),name(hit)]);
   continue;
  }
  const style=getComputedStyle(e);
  if(e.matches('button,summary')&&e.scrollWidth>e.clientWidth+2)flags.push(['overflow',id,box(r),e.scrollWidth-e.clientWidth]);
  if(innerWidth<=390&&Math.min(r.height,r.width)<40)flags.push(['small',id,box(r)]);
  if(e.matches('button,summary,select')&&!e.disabled&&e.innerText.trim()){
   const fg=rgb(style.color);
   for(let a=e;a;a=a.parentElement){
    const s=getComputedStyle(a), bg=rgb(s.backgroundColor);
    if(s.opacity!=='1'||s.backgroundImage!=='none'||fg.length!==3)break;
    if(bg[3]===0)continue;
    if(bg.length===3){
     const f=lum(fg),b=lum(bg),ratio=(Math.max(f,b)+.05)/(Math.min(f,b)+.05);
     if(ratio<4.5)flags.push(['contrast',id,box(r),+ratio.toFixed(2),fg,bg]);
    }
    break;
   }
  }
 }
 for(const e of root.querySelectorAll('dialog[open],#previewMount,#previewMount>svg,#art42,canvas,.labPreview,#studioSidebar,#pressLab,:popover-open')){
  if(e.clientWidth&&e.checkVisibility())stages.push([name(e),box(rect(e)),e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]);
 }
 const active = selector => document.querySelector(selector)?.id || '';
 const overlay = [...document.querySelectorAll('dialog[open],:popover-open')].map(name).join('/');
 const layout = {
  workspace:document.body.dataset.workspace, overlay,
  product:active('#headerViewModes [data-mode][aria-pressed=true]'),
  step:document.querySelector('#createStepNav [aria-current=step],#createStepNav [aria-pressed=true]')?.textContent.trim(),
  pane:active('#studioSidebar :is(#stickerPanes,#cardPanes):not(.hidden) > :is(.stab-pane,.ctab-pane):not(.hidden)'),
  tool:document.querySelector('#pressLab[open] nav [aria-pressed=true]')?.dataset.panel,
  face:document.querySelector('#backingStudio[open]')?.dataset.face,
  lang:document.documentElement.lang, theme:document.documentElement.dataset.theme,
 };
 return {layout,controls,flags,stages,width:document.documentElement.scrollWidth,scroll:scrollY,lang:document.documentElement.lang};
}
