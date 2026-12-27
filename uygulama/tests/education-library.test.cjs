const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../src/data/veri.json");
const {educationCards,matchesEducation} = require("../src/data/education-library.cjs");
test("every existing local education and sourced card is discoverable",()=>{
  assert.deepEqual(new Set(educationCards.map(c=>c.id)),new Set([...data.egitimler,...data.kaynakliKartlar].map(c=>c.id)));
  assert.equal(educationCards.length,data.egitimler.length+data.kaynakliKartlar.length);
  assert.equal(educationCards.filter(c=>c.source).length,data.kaynakliKartlar.length);
});
test("search handles Turkish case, accents, and multiple words",()=>{
  assert.equal(matchesEducation("ILAC SAKLANMASI","İlaçların evde saklanması"),true);
  assert.equal(matchesEducation("evde diyabet","Evde tansiyon ölçümü"),false);
  assert.equal(matchesEducation("","Hipertansiyon"),true);
});
