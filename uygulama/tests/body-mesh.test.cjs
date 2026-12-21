const test=require("node:test"),assert=require("node:assert/strict");
const {projectBody}=require("../src/data/body-mesh.cjs");
test("3D surfaces render at front, back and side without invalid projection",()=>{
 for(const angle of [0,90,180,270,359]){
  const faces=projectBody(angle,["chest","lats"],1);
  assert.ok(faces.length>100);
  assert.ok(faces.every(f=>!f.path.includes("NaN")&&Number.isFinite(f.depth)));
  assert.ok(faces.some(f=>f.marked));
  assert.ok(faces.every((f,i)=>!i||faces[i-1].depth<=f.depth));
 }
 assert.notDeepEqual(projectBody(0),projectBody(90));
});
test("target muscle overlay is distinct",()=>{
 assert.equal(projectBody(0,[]).some(f=>f.marked),false);
 assert.ok(projectBody(0,["chest"]).some(f=>f.marked));
});
