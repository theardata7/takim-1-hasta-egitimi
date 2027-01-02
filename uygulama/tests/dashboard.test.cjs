const test = require("node:test");
const assert = require("node:assert/strict");
const { dashboardSummary, dateKey } = require("../src/data/dashboard.cjs");
const { createEmptyProgress, recordCompletedDay } = require("../src/data/activity-progress.cjs");
const { medicineTakenKey } = require("../src/data/medicines.cjs");
const now = new Date(2027,0,4,12);
const today = dateKey(now);
const empty = {water:null,pressure:null,medicines:null,activity:null,meals:null};
test("dashboard is empty without manufacturing readings",()=>{
 const s = dashboardSummary(empty,now);
 assert.deepEqual(s.water,{ml:0,goal:null});
 assert.deepEqual(s.pressure,{latest:null});
 assert.equal(s.activity.days,0);
 assert.equal(s.activity.week.length,7);
 assert.deepEqual(s.medicines,{taken:0,total:0});
 assert.deepEqual(s.meals,{count:0});
});
test("dashboard derives real account records and newest pressure",()=>{
 const progress = recordCompletedDay(createEmptyProgress(),1,today,18,3);
 const s = dashboardSummary({
 water:JSON.stringify({bardak:3,hedef:1800,tarih:today}),
 pressure:JSON.stringify([{buyuk:120,kucuk:80,tarih:"2027-01-01T12:00:00Z"},{buyuk:126,kucuk:82,tarih:"2027-01-03T12:00:00Z"}]),
 activity:JSON.stringify(progress),
 medicines:JSON.stringify([{id:"a",name:"Örnek kayıt",times:["08:00","20:00"],taken:[medicineTakenKey(today,"08:00")],notificationIds:[],createdAt:"2027-01-01T00:00:00.000Z"}]),
 meals:JSON.stringify([{ad:"Çorba"},{ad:"Salata"}]),
 },now);
 assert.deepEqual(s.water,{ml:750,goal:1800});
 assert.equal(s.pressure.latest.systolic,126);
 assert.equal(s.activity.days,1);
 assert.equal(s.activity.week.at(-1).minutes,18);
 assert.deepEqual(s.medicines,{taken:1,total:2});
 assert.equal(s.meals.count,2);
});
test("old water day resets and invalid records stay unknown",()=>{
 const s = dashboardSummary({...empty,water:JSON.stringify({bardak:4,hedef:1800,tarih:"2027-01-03"}),pressure:"broken",activity:"{}",medicines:"not json",meals:"[null]"},now);
 assert.deepEqual(s.water,{ml:0,goal:1800});
 assert.equal(s.pressure,null);
 assert.equal(s.activity,null);
 assert.equal(s.medicines,null);
 assert.equal(s.meals,null);
});
