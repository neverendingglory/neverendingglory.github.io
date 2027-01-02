// Run with node tests/seal-png-routing.cjs. Capture the rasterizer inputs
// without accessing a browser, real projects, clipboard or share targets.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = name => fs.readFileSync(__dirname + '/../js/' + name + '.js', 'utf8');
const ui = {activeIdx:0, stickerBleed:true, cropMarks:true, exportTransparent:true, exportArt:false};
const dataset = {};
const canvas = () => {
  const draws = [];
  return {draws, getContext:()=>({drawImage:(image,x,y)=>draws.push({image,x,y})})};
};
const ctx = vm.createContext({
  ui, stickers:[{titleText:'KUBI'}], document:{body:{dataset}, createElement:canvas},
  labEl:()=>({value:'2048'}), getStickerMm:()=>48,
  renderStickerSVG:(_,id,options)=>JSON.stringify({face:'front',...options}),
  renderStickerBackSVG:(_,id,options)=>JSON.stringify({face:'back',...options}),
  createImageBitmap:async blob=>({...blob,close(){}})
});
for (const file of ['events-export','export-print']) vm.runInContext(read(file),ctx);
for (const [file,name] of [['app','pairedSealView'],['workshop','pressName']]) {
  const src = read(file), start = src.indexOf('function '+name+'(');
  vm.runInContext(src.slice(start,src.indexOf('\n}',start)+2),ctx);
}
ctx.svgToPngBlob = (svg,width,height)=>({...JSON.parse(svg),width,height});
ctx.canvasToPngBlobSafe = canvas=>canvas;

async function checkRouting() {
  for (const workspace of ['Create','Finish']) {
    dataset.workspace = workspace;
    for (const clipboard of [true,false]) {
      const px = clipboard ? 1024 : 2048;
      for (const mode of ['sticker','sticker-back','kit']) {
        ui.mode = mode;
        const {blob,filename} = await ctx.renderActivePlatePng(clipboard);
        const pair = mode === 'kit', back = mode === 'sticker-back';
        assert.equal(blob.width,pair ? px*2 : px);
        assert.equal(blob.height,px);
        assert(filename.includes(pair ? '_both_' : back ? '_back_' : '_front_'));
        const faces = pair ? blob.draws.map(d=>d.image) : [blob];
        assert.deepEqual(faces.map(f=>f.face),pair ? ['front','back'] : [back ? 'back' : 'front']);
        if (pair) assert.deepEqual(blob.draws.map(d=>[d.x,d.y]),[[0,0],[px,0]]);
        for (const face of faces) {
          assert.equal(face.includeBleed,false);
          assert.equal(face.includeCropMarks,false);
          if (face.face === 'back') assert.equal(face.showPeelSlit,false);
          else assert(face.includeArt && face.includeBackdrop);
        }
      }
    }
  }
  const print = await ctx.makeStickerPng(0,2048);
  assert(print.includeBleed && print.includeCropMarks && !print.includeArt && !print.includeBackdrop);
  assert.equal(print.width,2219);
  const clear = await ctx.makeStickerPng(0,2048,false,true,true);
  assert(clear.includeArt && !clear.includeBackdrop && clear.width===2048);
  console.log('Seal PNG routing passed');
}
checkRouting().catch(err=>{console.error(err); process.exitCode=1;});
