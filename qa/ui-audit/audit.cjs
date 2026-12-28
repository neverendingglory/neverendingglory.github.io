const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{
const b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'});
let p,w,h,log=console.log,wait=(n=450)=>p.waitForTimeout(n),L=s=>p.locator(s).first(),click=async s=>{await L(s)[w<=768?'tap':'click']();await wait()},shot=async id=>{if(!process.env.CAPTURE)return; const {width,height}=p.viewportSize(); const dir=path.join(__dirname,'rerun'); fs.mkdirSync(dir,{recursive:true}); await p.screenshot({path:path.join(dir,id+'-'+width+'x'+height+'.png'),scale:'css'})},
open=async (x,y)=>{if(p)await p.context().close();w=x;h=y;p=await b.newPage({viewport:{width:w,height:h},hasTouch:w<=768,isMobile:w<=768,deviceScaleFactor:w<=768?2:1,reducedMotion:'reduce'});p.setDefaultTimeout(10000);
p.on('pageerror',e=>log('exception',e.message)).on('console',m=>{if(m.type()==='error')log(m.text())}).on('requestfailed',r=>log('failed',r.url().slice(0,120),r.failure())).on('response',r=>{if(r.status()>=400)log(r.status(),r.url())});
await p.goto(process.env.AUDIT_URL||require('url').pathToFileURL(path.resolve(__dirname,'../../index.html')).href,{timeout:30000});await p.waitForSelector('#previewMount svg',{state:'attached',timeout:20000});await wait(900)},
list=async (s='button,input,select,summary')=>log(await p.locator(s).evaluateAll(es=>es.filter(e=>e.checkVisibility()&&e.offsetWidth).map(e=>(e.id||e.className)+':'+(e.innerText||e.title||e.value||'').trim().slice(0,26)).join('|')));
try{
log('Chrome',b.version());
const cases={
lighting:async()=>{
  const assert = require('node:assert/strict');
  for(const [width,height] of [[390,844],[1366,768],[320,568]]){
    await open(width,height);
    if(width===1366) {
      await p.emulateMedia({reducedMotion:'no-preference'});
      await click('#lblStickerModeBtn');
    }
    if(width===320) await L('#selStudioLang').selectOption('ja');
    const slider=L('#sealLightPosition');
    const light=()=>L('#previewMount .holo-fx-under').evaluate(e=>{
      const style=getComputedStyle(e,'::after');
      return [style.backgroundPosition,style.opacity,style.backgroundImage];
    });
    await slider.scrollIntoViewIfNeeded();
    const undo=await L('#btnMainUndo').isEnabled();
    await slider.press('Home');
    await wait();
    const left=await light();
    const transparentPng = () => p.evaluate(async () => {
      const png = await makeStickerPng(ui.activeIdx,2048,false,true,true);
      const image = await createImageBitmap(png);
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image,0,0);
      image.close();
      const pixels = ctx.getImageData(0,0,canvas.width,canvas.height).data;
      return [canvas.width,canvas.height,pixels.filter((v,i)=>i%4===3 && !v).length,
        ...new Uint8Array(await crypto.subtle.digest('SHA-256',pixels))];
    });
    const before = width===390 && await transparentPng();
    await slider.press('End');
    await wait();
    const right=await light();
    if(before){
      assert.deepEqual(before,await transparentPng());
      assert.ok(before[2]>0 && before[2]<2048*2048);
      log('Identical transparent RGBA output',before.slice(0,3));
    }
    log(width,left.slice(0,2),right.slice(0,2));
    assert.notEqual(left[0],right[0]);
    assert.ok(Number(right[1])>0);
    assert.equal(await L('#btnMainUndo').isEnabled(),undo);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    if(width<768)await click('#sealLightPosition');
    else await slider.press('PageDown');
    await slider.blur();
    if(width===1366) await p.mouse.move(5,5);
    await wait(width===320?2500:650);
    await shot('foil-light');
    const gradients=new Set([right[2]]);
    for(const stock of ['leaf38','silver38','pearl38']){
      await L('#selCreateFoil').selectOption(stock);
      await wait();
      gradients.add((await light())[2]);
    }
    assert.equal(gradients.size,4);
    await click('#sealLightReset');
    assert.equal(await L('#previewMount.manual-foil-light').count(),0);
    await slider.press('ArrowRight');
    await click('#createStepNav button:nth-child(4)');
    assert.equal(await L('#previewMount.manual-foil-light').count(),0);
  }
},
single:async()=>{
  const assert = require('node:assert/strict');
  for (const [width,height] of [[390,844],[1366,768],[320,568]]) {
    await open(width,height);
    if(width===320) await L('#selStudioLang').selectOption('ja');
    if(width<768) await click('#mobileSheetHandle');
    const group = async id => {
      const summary = 'details:has(> #create-'+id+') > summary';
      await click(summary);
      await L(summary).scrollIntoViewIfNeeded();
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    };
    await group('sBorderW');
    await L('#create-sBorderW').press('End');
    await wait(700);
    assert.equal(await L('#sBorderW').inputValue(),'1.45');
    if(width===390) {
      await click('[data-workspace=Studio]:visible');
      await click('[data-workspace=Create]:visible');
      assert.equal(await L('#create-sBorderW').inputValue(),'1.45');
      await group('sBorderW');
      await L('#create-sBorderW').dblclick();
      await wait(750);
      assert.equal(await L('#create-sBorderW').inputValue(),'1');
      await click('#btnMainUndo');
      assert.equal(await L('#create-sBorderW').inputValue(),'1.45');
    }
    await L('#create-sHoloTexture').selectOption({index:1});
    await shot('single-design');
    await click('#createStepNav button:nth-child(2)');
    const [fc]=await Promise.all([p.waitForEvent('filechooser'),click('#btnCreateUpload')]);
    await fc.setFiles(path.resolve(__dirname,'../../icon-192.png'));
    await wait(1100);
    await group('sArtScale');
    await L('#create-sArtRot').press('ArrowRight');
    await wait(700);
    assert.equal(await L('#sArtRot').inputValue(),await L('#create-sArtRot').inputValue());
    await L('#simpleTitle20').fill('Haku');
    await L('#inpCreateJpName').fill('ハク');
    await group('sTitleFont');
    await L('#create-sTitleFont').selectOption({index:1});
    await L('#create-sTitleSize').press('ArrowRight');
    await wait(800);
    await shot('single-character');
    await click('#finishSeal');
    await shot('single-finish');
    log(width,await L('#btnDownloadSticker').innerText());
    if(width===320) continue;
    for(const id of ['#btnDownloadSticker','#btnCreateTransparent']){
      const [dl]=await Promise.all([p.waitForEvent('download',{timeout:30000}),click(id)]);
      const result=await p.evaluate(async data=>{
        const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
        const c=document.createElement('canvas');c.width=c.height=256;
        const ctx=c.getContext('2d');ctx.drawImage(img,0,0,256,256);
        return [img.width,img.height,ctx.getImageData(128,128,1,1).data[3],
          ctx.getImageData(0,0,256,256).data.filter((v,i)=>i%4===3&&v===0).length];
      },fs.readFileSync(await dl.path()).toString('base64'));
      log(dl.suggestedFilename(),result);
      assert.deepEqual(result.slice(0,3),[2048,2048,255]);
      if(id==='#btnDownloadSticker') assert.ok(result[3]<1000);
      else assert.ok(result[3]>1000);
    }
  }
},
labRegression:async()=>{
  const assert = require('node:assert/strict');
  for (const [width,height] of [[320,568],[390,844],[430,932],[768,1024]]) {
    await open(width,height);
    await click('button:text-is("Design Lab")');
    for (const tool of ['Foil','Borders']) {
      const button = '.lab-tool-card-btn76:has-text("' + tool + '")';
      await L(button).scrollIntoViewIfNeeded();
      await wait();
      const homeY = await p.evaluate(()=>scrollY);
      await click(button);
      assert.equal(await p.evaluate(()=>scrollY),0,tool+' entry at '+width);
      if (tool === 'Foil') {
        await click('.sb-inspect-btn4235:visible');
        for (const action of [null,'#specNext4235','#specPrev4235']) {
          if (action) await click(action);
          assert.equal(await L('.spec-insp-swatch4235 > svg').getAttribute('viewBox'),'375 375 250 250');
          assert.equal(await L('.spec-insp-char-stage4235 .labThumb > svg').getAttribute('viewBox'),'0 0 1000 1000');
        }
        await click('#specCancel4235');
      }
      await click('.lab-crumb-link76:visible');
      const restoredY = await p.evaluate(()=>scrollY);
      log(width,tool,homeY,restoredY);
      assert.ok(Math.abs(homeY-restoredY)<=1,'Lab home scroll restoration at '+width);
    }
  }
},
matrix:async()=>{
const scan=async label=>log(w,label,await p.evaluate(()=>{let bad=[],blocked=[],dims=[];
for(const e of document.querySelectorAll('button,select,input,dialog[open],canvas,#previewMount>svg')){let r=e.getBoundingClientRect(),id=e.id||e.innerText?.slice(0,14)||e.tagName;
if(!e.checkVisibility()||!r.width||!r.height||e.disabled)continue;
let x=r.x+r.width/2,y=r.y+r.height/2;
if(e.matches('dialog,canvas,#previewMount>svg'))dims.push([id,...[r.x,r.y,r.width,r.height].map(Math.round)]);
if(y<0||y>innerHeight)continue;
if(r.left< -1||r.right>innerWidth+1)bad.push(id);else if(!e.contains(document.elementFromPoint(x,y)))blocked.push(id)}
return [innerWidth,document.documentElement.scrollWidth,bad.slice(0,5),blocked.slice(0,5),dims.slice(0,3)]}));
for(const [x,y] of [[320,568],[390,844],[430,932],[768,1024],[1366,768],[1920,1080]])try{
await open(x,y);
await scan('start');
await click('#btnHeaderMenu');
await click('#btnProjects');
await scan('projects');
await p.keyboard.press('Escape');
await wait();
await click('#btnModeHeader');
await scan('header');
if(x<=390)await shot('REF-header');
if(x===390)await list('#studio42 button,#studio42 input,#studio42 select');
await p.keyboard.press('Escape');
await wait();
await click('[data-workspace=Studio]:visible');
await scan('studio');
if(x===320||x===768)await shot('REF-studio');
if(x<=430){await p.setViewportSize({width:y,height:x});
await wait(800);
await scan('landscape');
if(x===390||x===320)await shot('REF-studio');
await p.setViewportSize({width:x,height:y});
await wait()}
await click('[data-workspace=Production]:visible');
await scan('production');
await click('[data-workspace=Create]:visible');
}catch(e){process.exitCode=1;log(x,e.message.slice(0,320))}
},
small:async()=>{
await open(320,568);
await shot('REF-start');
await click('button:text-is("Design Lab")');
await shot('REF-lab');
await click('.lab-tool-card-btn76:has-text("Foil")');
await shot('A01-foil-entry');
await click('.sb-inspect-btn4235:visible');
await shot('REF-foil-inspect');
},
compare:async()=>{
for(const x of [390,1366]){await open(x,x===390?844:768);
await click('button:text-is("Design Lab")');
for(const tool of ['Foil','Borders']){
const btn='.lab-tool-card-btn76:has-text("'+tool+'")';
await L(btn).scrollIntoViewIfNeeded();
await wait();
log('before',x,tool,await p.evaluate(()=>scrollY));
await click(btn);
await wait(650);
log('after',await p.evaluate(()=>[scrollY,document.querySelector('#labClose').getBoundingClientRect().top]));
if(tool==='Foil'){await shot(x===1366?'REF-foil-entry':'A01-foil-entry');
await L('#labGlare').press('ArrowLeft');
log('glare',await L('#labGlare').inputValue());
await wait();
log('reset enabled',await L('#labReset76').isEnabled());
if(await L('#labReset76').isEnabled())await click('#labReset76');
log('reset',await L('#labGlare').inputValue())}
else await list('#pressLab input,#pressLab select');
await click('.sb-inspect-btn4235:visible');
await shot((tool==='Foil'?'A02-':'REF-')+tool+'-detail');
await click('#specNext4235');
log(await L('#materialSpecimenDialog4235').innerText());
await click('#specPrev4235');
await click('#specCancel4235');
await click('.lab-crumb-link76:visible');
}}
},
square:async()=>{
await open(1366,768);
await click('button:text-is("Design Lab")');
await click('.lab-tool-card-btn76:has-text("Foil")');
const stock='#pressLab button:visible:has-text("F-01")';
await click(stock);
log('reset',await L('#labReset76').isEnabled());
await click('.sb-inspect-btn4235:visible');
await shot('A02-square-inspect');
log(await p.locator('#materialSpecimenDialog4235 svg').evaluateAll(es=>es.slice(0,6).map(e=>[e.getAttribute('viewBox'),e.getBoundingClientRect().width,e.parentElement.className.baseVal||e.parentElement.className])));
await click('#specCancel4235');
if(await L('#labReset76').isEnabled())await click('#labReset76');
log('after reset',await L('.sb-inspect-btn4235:visible').evaluate(e=>e.parentElement.parentElement.innerText.slice(0,120)));
},
history:async()=>{
for(const x of [320,430,768,1920])try{
await open(x,({320:568,430:932,768:1024,1920:1080})[x]);
const state=async label=>log(x,label,await L('#selCreateFoil').inputValue(),await L('#btnMainUndo').isEnabled(),await p.evaluate(()=>scrollY));
await state('start');
await click('button:text-is("Design Lab")');
await click('.lab-tool-card-btn76:has-text("Foil")');
await state('entry');
await click('.sb-inspect-btn4235:visible');
await click('#specNext4235');
await click('#specNext4235');
await click('#specCancel4235');
await state('cancel');
await click('#pressLab button:visible:has-text("F-02")');
await state('pending');
await click('#labApply');
await state('apply');
if(await L('#labClose').isVisible())await click('#labClose');
await state('desk');
await click('#btnMainUndo');
await state('undo');
await click('#btnMainRedo');
await state('redo');
}catch(e){process.exitCode=1;log(x,e.message.slice(0,350))}
},
touch:async()=>{
await open(320,568);
const cdp=await p.context().newCDPSession(p);
async function swipe(x,y,dx,dy){
 for(let i=0;i<=12;i++){
 await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:x+dx*i/12,y:y+dy*i/12}]});
 await wait(28);
 }
 await wait(180);
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
await wait(600)
}
await click('button:text-is("Design Lab")');
let target=L('.lab-tool-card-btn76:has-text("Foil")');
for(let i=0;i<8&&(await target.boundingBox()).y>490;i++)await swipe(154,480,0,-270);
log('touch entry',await target.boundingBox(),await p.evaluate(()=>scrollY));
await click('.lab-tool-card-btn76:has-text("Foil")');
log('foil offset',await p.evaluate(()=>scrollY));
await click('.sb-inspect-btn4235:visible');
const rect=async()=>log(await L('.spec-insp-char-stage4235').boundingBox(),await L('#specApply4235').boundingBox());
await rect();
await swipe(180,390,0,-150);
await swipe(180,390,0,-150);
await rect();
await click('#specNext4235');
await rect();
await click('#specCancel4235');
await click('#labClose');
await click('#btnModeHeader');
await click('#done42');
await click('[data-workspace=Studio]:visible');
const quick=L('#btnQuickHeaderEdit90');
let q=await quick.boundingBox();
log('before swipe',q);
await swipe(255,q.y+20,-150,0);
log('after swipe',await quick.boundingBox());
},
header:async()=>{
await open(320,568);
await click('#btnModeHeader');
await click('#studio42 button:has-text("Indie Riso")');
const brand=L('#studio42 input:visible').filter({});
log(await p.locator('#studio42 input:visible').evaluateAll(es=>es.slice(0,6).map(e=>[e.value,e.getAttribute('data-key')])));
await click('#studio42 button:text-is("Size")');
await list('#studio42 select');
await L('[data-key=hcCrown42]').press('ArrowUp');
await wait();
log('crown',await L('[data-key=hcCrown42]').inputValue());
await click('#done42');
await click('[data-workspace=Studio]:visible');
log(await L('#btnQuickHeaderEdit90').evaluate(e=>[e.parentElement.scrollWidth,e.parentElement.clientWidth,getComputedStyle(e.parentElement).overflowX]));
await click('#btnQuickHeaderEdit90');
await click('#done42');
await p.setViewportSize({width:568,height:320});
await wait(900);
log('landscape',await p.evaluate(()=>[innerHeight,document.documentElement.scrollHeight,document.body.scrollHeight]));
await click('#btnZoomOut:visible');
await wait();
log(await L('#zoomLabel').boundingBox());
},
edit:async()=>{
await open(390,844);
await click('#btnModeHeader');
await click('#studio42 button:has-text("Indie Riso")');
const maker=L('#studio42 [data-key=hcMaker42]');
await maker.fill('Haku QA');
await maker.press('Tab');
await wait();
await click('#studio42 button:text-is("Size")');
await L('#studio42 select:visible:has(option:has-text("90 × 70"))').selectOption({index:0});
await wait();
await click('#studio42 button:text-is("Front")');
log('maker',await maker.inputValue(),(await L('#studio42').innerText()).match(/.{0,25}mm.{0,40}/g)?.slice(0,3));
await click('#reset44');
await shot('REF-header-edit');
await click('#done42');
await click('#lblStickerModeBtn');
await click('#mobileSheetHandle');
await L('#selCreateFoil').selectOption({index:1});
await L('#selCreateBorder99').selectOption({index:2});
await wait();
await click('#sCol1QuickInk');
await p.keyboard.press('Escape');
log('inputs',await p.locator('input[type=file]').evaluateAll(es=>es.filter(e=>e.accept.includes('image')).map(e=>e.id).slice(0,14)));
},
upload:async()=>{
await open(390,844);
await click('#mobileSheetHandle');
await click('button:visible:has-text("2 Character")');
const [fc]=await Promise.all([p.waitForEvent('filechooser'),click('#btnCreateUpload')]);
await fc.setFiles(path.resolve(__dirname,'../../icon-192.png'));
await wait(1400);
log('upload',await p.locator('dialog[open]').evaluateAll(es=>es.map(e=>e.id)),await L('#previewMount').evaluate(e=>e.querySelectorAll('image').length));
await shot('REF-art-import');
},
japanese:async()=>{
await open(320,568);
await L('#selStudioLang').selectOption('ja');
await wait(800);
await click('[data-workspace=Studio]:visible');
await click('#btnModeHeader');
await wait();
await shot('REF-ja-header');
log('ja',await L('#done42').boundingBox());
await click('#done42');
},
png:async()=>{
await open(390,844);
for(const s of ['#btnHeaderExport','#btnOpenExportWizard','[data-wiz-dest=seal]','#wizNext94','#wizNext94'])await click(s);
log(await L('#wizBody94').innerText());
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:30000}),click('[data-wiz-trigger=btnExpStickerPng]')]);
log(dl.suggestedFilename(),await p.evaluate(async data=>{const img=new Image();img.src='data:image/png;base64,'+data;
await img.decode();
const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
const ctx=c.getContext('2d');ctx.drawImage(img,0,0);return [img.width,img.height,ctx.getImageData(0,0,1,1).data[3],ctx.getImageData(img.width/2,img.height/2,1,1).data[3]]},fs.readFileSync(await dl.path()).toString('base64')));
},
width:async()=>{
for(const x of [390,1366]){
await open(x,x===390?844:768);
await click('[data-workspace=Studio]:visible');
if(x===390)await click('#mobileSheetHandle');
await click('button:visible:text-is("Width")');
for(const id of ['#sBorderW','#sPatternDens','#sCornerScale']){
const field=L(id);
const original=await field.inputValue();
await field.press('Home');
await wait();
const low=await field.inputValue();
await field.press('End');
await wait();
const high=await field.inputValue();
await field.dblclick();
await wait();
log(x,id,original,low,high,await field.inputValue(),await field.getAttribute('title'))}
await click('[data-workspace=Create]:visible');
await click('#sCol1QuickInk');
await wait();
await list('dialog[open] input:visible');
log(await p.locator('dialog[open]').evaluateAll(es=>es.map(e=>e.id)))}
},
ink:async()=>{
await open(390,844);
await click('#mobileSheetHandle');
await click('#sCol1QuickInk');
await L('#query86').fill('Asagi');
await wait();
await list('#ink86 button:visible');
await click('#ink86 button:visible:has-text("Asagi")');
log('selected',await L('#sCol1').inputValue(),await L('#ink86').isVisible());
await p.keyboard.press('Escape');
await wait();
log('closed',await L('#sCol1').inputValue(),await L('#ink86').isVisible());
await click('#sCol1QuickInk');
await L('#query86').fill('Asagi');
await wait();
await click('#ink86 button:visible:has-text("Mizuasagi")');
await click('#apply86');
log('applied',await L('#sCol1').inputValue());
await click('#btnMainUndo');
log('undo',await L('#sCol1').inputValue());
}
};
for(const name of (process.argv.length>2?process.argv.slice(2):Object.keys(cases))){
 log('Scenario',name);
 try{await cases[name]()}catch(err){console.error(err);process.exitCode=1}
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
