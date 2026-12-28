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
