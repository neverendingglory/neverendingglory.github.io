// node tests/foil-coverage.cjs — exercise preview markup without a browser.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ctx = vm.createContext({
  objects21: seal => seal.objects,
  renderLayerObjectSvg: item => item.markup
});
function load(file, start, end) {
  const source = fs.readFileSync(__dirname + '/../js/' + file + '.js', 'utf8');
  const from = source.indexOf('function ' + start + '(');
  const to = source.indexOf('function ' + end + '(', from);
  assert(from >= 0 && to > from);
  vm.runInContext(source.slice(from, to), ctx);
}
load('svg-sticker', 'foilCoverageSvg', 'renderStickerSVG');
load('composer', 'renderLayerStackSvg', 'createLayerItem');
const item = '<path opacity=".5"/>';
assert.equal(ctx.foilCoverageSvg(item), item);
for (const ink of [0, 30, 50, 100]) {
  assert.equal(ctx.foilCoverageSvg(item, ink),
    '<g style="filter:brightness(0) invert(' + (100 - ink) + '%)">' + item + '</g>');
}
const seal = {objects: [
  {zone:'top', white:false, markup:'foil'},
  {zone:'top', white:true, markup:'ink'},
  {zone:'top', hidden:true, markup:'hidden'},
  {zone:'base', markup:'base'}
]};
const render = layers => ctx.renderLayerStackSvg(seal, 'top', layers);
assert.equal(render({foilPreview:true, previewInk:{}}),
  ctx.foilCoverageSvg('foil', 0) + ctx.foilCoverageSvg('ink', 100));
assert.equal(render({foilPreview:true}), 'foil');
assert.equal(render({whiteProof:true}), 'ink');
assert.equal(render(null), 'foilink');
console.log('Foil coverage and object order passed');
