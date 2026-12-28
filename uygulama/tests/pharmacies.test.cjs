const {test}=require("node:test");
const assert=require("node:assert/strict");
const {parseOsm,distanceKm,rankedPharmacies,ALANYA_CENTER,directionsUrl,tilePoint,phoneUri}=require("../src/data/pharmacies.cjs");
const {parseDuty,dutyWindow}=require("../src/data/pharmacy-duty.cjs");
const sample={elements:[
 {type:"node",id:1,lat:36.55,lon:32,tags:{name:"Örnek A",amenity:"pharmacy","addr:street":"Oba"}},
 {type:"way",id:2,center:{lat:36.60,lon:31.92},tags:{name:"Örnek B",amenity:"pharmacy"}},
 {type:"node",id:3,lat:36.55,lon:32,tags:{name:"Örnek A",amenity:"pharmacy"}},
 {type:"node",id:4,lat:39.9,lon:32.9,tags:{name:"Uzak",amenity:"pharmacy"}},
 {type:"node",id:5,lat:36.55,lon:32,tags:{amenity:"pharmacy"}}
]};
test("directory ignores invalid/duplicate records and orders by local distance",()=>{
 const items=parseOsm(sample);assert.equal(items.length,2);assert.equal(rankedPharmacies(items,ALANYA_CENTER)[0].name,"Örnek A");
 assert.equal(rankedPharmacies(items,null,"ornek b").length,1);
 assert.equal(distanceKm(ALANYA_CENTER,ALANYA_CENTER),0);
 assert.equal(distanceKm(null,ALANYA_CENTER),null);
 assert.match(directionsUrl(items[0]),/destination=36.55%2C32/);
 assert.equal(phoneUri("0(242) 123-45-67"),"tel:02421234567");
 assert.ok(Number.isFinite(tilePoint(ALANYA_CENTER,12).x));
 assert.throws(()=>parseOsm({elements:[],remark:"timeout"}));
});
const xml=(start,end,region="ALANYA MERKEZ")=>`<urlset><NobetBilgi><NobetBaslangic>${start}</NobetBaslangic><NobetBitis>${end}</NobetBitis></NobetBilgi><url><EczaneAd>Örnek &amp; Eczane</EczaneAd><EczaneAdres>Test sokak</EczaneAdres><EczaneBolge>${region}</EczaneBolge><EczaneEnlem>36.55</EczaneEnlem><EczaneBoylam>32</EczaneBoylam></url></urlset>`;
test("duty is valid only between 8am Turkish time and 8am next day",()=>{
 const before=new Date("2026-12-28T04:59:59Z"),after=new Date("2026-12-28T05:00:00Z");
 assert.equal(dutyWindow(before).day,"2026-12-27");assert.equal(dutyWindow(after).day,"2026-12-28");
 const current=xml("2026-12-28T08:00:00","2026-12-29T08:00:00");
 assert.equal(parseDuty(current,after).pharmacies[0].name,"Örnek & Eczane");
 assert.throws(()=>parseDuty(current,before));assert.throws(()=>parseDuty(current,new Date("2026-12-29T05:00:00Z")));
 assert.throws(()=>parseDuty(xml("2026-12-28T08:00:00","2026-12-29T08:00:00","Manavgat"),after));
});

const {parseMunicipalDuty}=require("../src/data/pharmacy-duty.cjs");
test("public municipality cards require current published duty date and complete contact details",()=>{
 const html='<p>28 Aralık 2026 tarihli nöbetçi eczane listesi </p><p> Son güncelleme: 28 Aralık 2026 09:00</p><article itemscope itemtype="https://schema.org/Pharmacy"><h3 itemprop="name">Örnek &amp; Eczane</h3><span><span></span> Alanya Merkez</span><p itemprop="address"><span></span><span>Örnek Cd.</span></p><a href="tel:+902421234567">Ara</a><a href="https://www.google.com/maps/dir/?api=1&amp;destination=36.55,32.01">Yol Tarifi</a></article>';
 const now=new Date("2026-12-28T10:00:00+03:00");
 const result=parseMunicipalDuty(html,now);
 assert.equal(result.pharmacies[0].name,"Örnek & Eczane");assert.equal(result.pharmacies[0].longitude,32.01);assert.equal(result.pharmacies[0].region,"Alanya Merkez");
 assert.throws(()=>parseMunicipalDuty(html,new Date("2026-12-29T09:00:00+03:00")));
 assert.throws(()=>parseMunicipalDuty(html,new Date("2026-12-28T08:20:00+03:00")));
 assert.throws(()=>parseMunicipalDuty(html.replace('href="tel:+902421234567"','href="#"'),now));
});
test("dated OSM fallback holds real point records and source URLs, and never duty status",()=>{
 const seed=require("../src/data/alanya-directory.json");
 const {inAlanyaExtent}=require("../src/data/pharmacies.cjs");
 assert.equal(seed.pharmacies.length,85);assert.equal(seed.healthcare.length,11);
 for(const row of [...seed.pharmacies,...seed.healthcare]){assert.ok(inAlanyaExtent(row));assert.ok(row.source.startsWith("https://"));assert.ok(row.name);assert.equal(row.duty,undefined);}
 assert.equal(new Set(seed.pharmacies.map(x=>x.id)).size,seed.pharmacies.length);
});
