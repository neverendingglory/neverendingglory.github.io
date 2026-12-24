'use strict';
// Geometric interpretations of Cutler's plates. Each tile occupies a 100-unit square.
const textile35=[
 ['A','Linked diamonds','菱つなぎ','連菱','连菱','마름모 연결','ข้าวหลามตัด'],
 ['46','Roundels','丸文','圓紋','圆纹','원형 무늬','ลายวงกลม'],
 ['47','Flower medallions','花丸文','花丸紋','花丸纹','꽃 원문','วงดอกไม้'],
 ['56','Chrysanthemum','菊文','菊紋','菊纹','국화무늬','เบญจมาศ'],
 ['57','Three leaves','三つ葉','三葉','三叶','세 잎','สามใบ'],
 ['58','Cloud scroll','雲唐草','雲唐草','云唐草','구름 덩굴','เถาเมฆ']
];
const palette35=[
 ['49','#15131a','#dcaf55','Black lacquer','黒漆','黑漆','黑漆','흑칠','รักดำ'],
 ['47','#552f22','#edcf88','Brown lacquer','茶漆','茶漆','茶漆','갈색 옻칠','รักน้ำตาล'],
 ['56','#144735','#f3c76c','Pine green','松葉色','松葉綠','松叶绿','솔잎색','เขียวสน'],
 ['56','#c9c9c3','#25232a','Silver ground','銀地','銀地','银地','은 바탕','พื้นเงิน'],
 ['57','#212637','#b58b62','Midnight silk','濃紺','深藍','深蓝','남색','กรมท่า']
];
const repeat35=(n,paths)=>Array.from({length:n},(_,j)=>`<g transform="rotate(${360*j/n})">${paths}</g>`).join('');
function tile35(i,ink){
 const petal='<path d="M0 -6Q-18 -34 0 -37Q18 -34 0 -6Z"/>';
 const shapes=[
 '<path d="M0 50L50 0 100 50 50 100Z M0 37L37 0M63 0L100 37M100 63L63 100M37 100L0 63M50 18L82 50 50 82 18 50Z"/><path transform="translate(50 50)" d="M0 -14L14 0 0 14 -14 0Z" fill="currentColor"/>',
 '<g transform="translate(50 50)"><circle r="44"/><circle r="37"/>'+repeat35(8,'<path d="M0 -36Q-31 -10 0 0Q31 -10 0 -36Z"/>')+'</g>',
 '<path d="M0 14H14V0M86 0V14H100M0 86H14V100M86 100V86H100"/><g transform="translate(50 50)"><circle r="43"/>'+repeat35(5,petal)+'<circle r="6"/></g>',
 '<g transform="translate(50 50)">'+repeat35(16,'<path d="M-3 -12Q-9 -46 0 -46Q9 -46 3 -12Z"/>')+'<circle r="8" fill="currentColor"/></g>',
 '<g transform="translate(50 50)">'+repeat35(3,'<path d="M0 0Q-34 -19 0 -46Q34 -19 0 0M0 0V-35M-11 -26L0 -16 11 -26M0 -41V-50"/>')+'</g>',
 '<path d="M0 50H18C-3 16 49 6 53 30C82 8 108 52 74 59C52 64 54 40 68 43Q77 45 70 51M100 50H88M0 79H38C64 79 48 43 32 50Q17 57 30 64H36M100 79H67Q54 79 55 91M0 26H10M90 26H100"/>'
 ];
 return `<g fill="none" color="${ink}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${shapes[i]}</g>`;
}
function textileIndex35(o){
 return o.kind==='motif'?textile35.findIndex((_,i)=>o.motif==='silk35_'+i):-1;
}
function fabric35(o,id){
 const n=textileIndex35(o),pitch=bound21(o.size,70,500,200),ink=colour21(o.ink);
 const ground=o.clear35?'':`<rect width="1000" height="1000" fill="${colour21(o.ground35)}"/>`;
 return `<g pointer-events="none"><defs><pattern id="${id}" x="500" y="500" width="${pitch}" height="${pitch}" viewBox="0 0 100 100" patternUnits="userSpaceOnUse" patternTransform="${pose21(o)} translate(-500 -500)">${tile35(n,ink)}</pattern></defs>${ground}<rect width="1000" height="1000" opacity="${bound21(o.strength,0,100,100)/100}" fill="url(#${id})"/></g>`;
}
function textileTools35(){
 return `<details id="silks35"><summary>${local32(['Brocade backgrounds','錦の背景','錦緞背景','锦缎背景','비단 배경','พื้นหลังผ้าไหม'])}</summary>
 <div class="row20"><select id="tile35" aria-label="Pattern">${textile35.map(([plate,...names],i)=>`<option value="${i}">0${i+1} · ${local32(names)} (${plate})</option>`).join('')}</select>
 <select id="palette35" aria-label="Palette">${palette35.map(([p,a,b,...names],i)=>`<option value="${i}">${local32(names)} (${p})</option>`).join('')}</select></div>
 <div id="sample35"></div><div class="row20"><button id="add35">${local32(['Add background','背景を追加','加入背景','添加背景','배경 추가','เพิ่มพื้นหลัง'])}</button><button id="zip35">6 × SVG ZIP</button></div></details>`;
}
function setup35(add){
 const pattern=labEl('tile35'),palette=labEl('palette35');
 function make(){
  const [,ground35,ink]=palette35[+palette.value];
  return {...base21('motif'),motif:'silk35_'+pattern.value,ink,ground35,strength:32,size:200,y:500,zone:'base'};
 }
 function sample(){
  labEl('sample35').innerHTML=`<svg viewBox="0 0 1000 245" style="display:block;width:100%;margin:8px 0"><title>Cutler · ${textile35[+pattern.value][0]}</title>${fabric35({...make(),size:125,strength:100},'samplePattern35')}</svg>`;
 }
 pattern.onchange=palette.onchange=sample;sample();
 labEl('add35').onclick=()=>add(make(),true);
 labEl('zip35').onclick=async()=>{
  const zip=new JSZip(),o=make();
  textile35.forEach(([plate,name],i)=>{
   zip.file('0'+(i+1)+'_'+name.replaceAll(' ','_')+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="500" height="500"><title>${name}</title><desc>Studio interpretation of Cutler, plate ${plate}</desc><rect width="100" height="100" fill="${o.ground35}"/>${tile35(i,o.ink)}</svg>`);
  });
  downloadBlob(await zip.generateAsync({type:'blob'}),'Brocade_Tiles_6.zip');
 };
}
