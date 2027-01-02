const {test}=require("node:test");
const assert=require("node:assert/strict");
const {status}=require("../src/data/lab-results.cjs");
const {initial,restore,readRecord,localDate,pulseValue,reportHtml}=require("../src/data/health-records.cjs");
const {projectBody}=require("../src/data/body-mesh.cjs");
const {parseOsm}=require("../src/data/pharmacies.cjs");
test("numeric comparison never guesses missing ranges and respects locale",()=>{
 assert.equal(status("3,5","4,0 – 10,0"),"low");assert.equal(status("10.1","4 - 10"),"high");
 assert.equal(status("10","4 - 10"),"within");assert.equal(status("6",""),"unknown");
 assert.equal(status("<3","1-8"),"unknown");assert.equal(status("5","negative"),"unknown");
 assert.equal(status("6","< 5"),"high");assert.equal(status("5","<= 5"),"within");assert.equal(status("4",">= 5"),"low");
 assert.equal(status("3","10-1"),"unknown");
});
test("family data separated and restored safely",()=>{
 const data=initial();data.profiles.push({id:"f",name:"Family"});data.records.f={...readRecord(data,"f"),pulse:[{id:"p",bpm:80}]};
 assert.equal(readRecord(data,"self").pulse.length,0);assert.equal(readRecord(restore(JSON.stringify(data)),"f").pulse.length,1);
 assert.equal(restore("invalid").active,"self");
});
test("dates and pulse fields reject invalid entries",()=>{
 assert.equal(localDate("2027-02-30 10:00"),null);assert.ok(localDate("2027-02-28 10:00"));
 assert.equal(localDate("2027-01-01 24:00"),null);assert.equal(pulseValue("80"),80);assert.equal(pulseValue("abc"),null);
});
test("report escapes untrusted text and includes pulse",()=>{
 const rec={...readRecord(initial(),"self"),pulse:[{id:"x",at:"2026-12-28T10:30:00Z",bpm:77,note:"<script>x</script>"}]};
 const html=reportHtml("<b>Test</b>",rec);assert.match(html,/77 bpm/);assert.match(html,/&lt;b&gt;/);assert.doesNotMatch(html,/<script>/);
});
test("3D projection exposes selectable regions and highlights both front and back",()=>{
 for(const angle of [0,90,180,270]){
  const faces=projectBody(angle,[],1,"Baş");assert.ok(faces.length>200);assert.ok(faces.some(f=>f.region==="Baş"&&f.marked));assert.ok(faces.every(f=>typeof f.region==="string"));
 }
 assert.ok(projectBody(180,[],1,"Sırt").some(f=>f.marked));
});
test("healthcare directory distinguishes facilities from pharmacies",()=>{
 const items=parseOsm({elements:[{type:"node",id:1,lat:36.55,lon:32,tags:{name:"Test Aile Sağlığı Merkezi",amenity:"clinic"}},{type:"node",id:2,lat:36.6,lon:31.9,tags:{name:"Test Pharmacy",amenity:"pharmacy"}}]},"healthcare");
 assert.equal(items.length,1);assert.equal(items[0].region,"Aile sağlığı merkezi");
});
