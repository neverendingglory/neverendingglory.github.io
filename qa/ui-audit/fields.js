scope=>{
 const result=[], seen=new Set();
 for(const parent of document.querySelectorAll(scope)){
  for(const e of parent.querySelectorAll('input,select,textarea,summary')){
   if(!e.checkVisibility()||!e.offsetWidth||e.disabled||e.readOnly||seen.has(e)||['labMobileMenu','inpLabFilter','selStudioLang'].includes(e.id))continue;
   seen.add(e);
   if(e.closest('dialog')&&!e.closest('dialog[open]'))continue;
   let sel=e.id?'#'+CSS.escape(e.id):'';
   if(!sel){
    let el=e;
    while(el&&!el.id){
     sel=' > '+el.localName+':nth-child('+([...el.parentElement.children].indexOf(el)+1)+')'+sel;
     el=el.parentElement;
    }
    if(!el)continue;
    sel='#'+CSS.escape(el.id)+sel;
   }
   if(e.matches('summary')){
    if(!e.parentElement.open)result.push(sel);
   }else if(e.type==='select-one'){
    if([...e.options].some(o=>!o.disabled&&!o.selected&&o.value))result.push(sel+'=select');
   }else if(['checkbox','radio'].includes(e.type))result.push(sel);
   else if(['range','number'].includes(e.type))result.push(sel+'=key');
   else if(['text','textarea','search'].includes(e.type))result.push(sel+'=fill');
  }
 }
 return result;
}
