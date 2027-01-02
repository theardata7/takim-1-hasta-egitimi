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

test("suggested sleep and heart topics have sourced, searchable education cards",()=>{
  for (const [id,query] of [["k11","uyku kalitesi"],["k12","kalp sağlığı"]]) {
    const card=educationCards.find(c=>c.id===id);
    assert.ok(card?.source);
    assert.ok(matchesEducation(query,card.baslik,card.kategori));
    assert.match(data.kaynakliKartlar.find(c=>c.id===id).kaynak,/https:\/\/www\.cdc\.gov\//);
  }
});
