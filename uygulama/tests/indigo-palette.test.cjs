const test=require('node:test');
const assert=require('node:assert/strict');
const {palettes,paletteColor,contrast}=require('../src/constants/indigo-palette.cjs');
test('Soft Indigo light and dark surfaces have readable foregrounds',()=>{
 for(const mode of ['light','dark']){
  const p=palettes[mode];
  for(const background of [p.page,p.surface,p.raised,p.primary,p.primaryStrong,p.navActive,'#A13B39','#E4E0FA']){
   for(const old of ['#FFFFFF','#102D32','#45656A','#CCE1D8','#9E3535','#24665E','#64748B']){
    assert.ok(contrast(paletteColor(old,mode,'foreground',background),background)>=4.5,`${mode} ${background} ${old}`);
   }
  }
 }
});
test('old green surfaces are mapped to indigo and white cards darken',()=>{
 assert.equal(paletteColor('#12383D','light','background'),palettes.light.primaryStrong);
 assert.equal(paletteColor('#12383D','dark','background'),palettes.dark.primaryStrong);
 assert.equal(paletteColor('#FFFFFF','dark','background'),palettes.dark.surface);
 assert.equal(paletteColor('#F6FBF7','light','background'),palettes.light.surface);
 assert.equal(paletteColor('#A13B39','dark','background'),'#A13B39');
 assert.equal(paletteColor('transparent','dark','background'),'transparent');
});

test("translucent pressure icon remains legible on dark card",()=>{
 const {paletteColor,contrast}=require("../src/constants/indigo-palette.cjs");
 const icon=paletteColor("#AE6B5F","dark","foreground","#AE6B5F20");
 assert.ok(contrast(icon,"#2F2B3D")>=4.5);
});
