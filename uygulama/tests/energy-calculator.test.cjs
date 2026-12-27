const { test } = require("node:test");
const assert = require("node:assert/strict");
const { estimateEnergy } = require("../src/data/energy-calculator.cjs");
const base = {age:"30",height:"180",weight:"80",sex:"erkek",activity:"orta"};
test("known adult estimate and rounded macro example",()=>{
  const r=estimateEnergy(base);
  assert.equal(r.ok,true); assert.equal(r.bmr,1780); assert.equal(r.tdee,2759);
  assert.deepEqual(r.macros,{protein:172,carbohydrate:345,fat:77});
});
test("Turkish decimals and alternate formula",()=>{
  const r=estimateEnergy({...base,sex:"kadin",weight:"60,5",height:"165,5",activity:"az"});
  assert.equal(r.ok,true); assert.equal(r.bmr,1328); assert.equal(r.tdee,1594);
});
test("invalid and missing fields show individual errors",()=>{
  for(const age of ["","17","2e1","30,5","NaN"]) assert.equal(estimateEnergy({...base,age}).ok,false);
  const r=estimateEnergy({...base,height:"1,80",weight:""});
  assert.equal(r.ok,false); assert.ok(r.errors.height); assert.ok(r.errors.weight);
  assert.equal(estimateEnergy({...base,activity:"constructor"}).ok,false);
});
