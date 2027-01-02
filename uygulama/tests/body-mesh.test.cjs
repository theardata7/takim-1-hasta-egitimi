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
test("all selectable regions can be highlighted at a visible angle",()=>{
 const regions=["Baş","Boyun","Omuz","Göğüs","Sırt","Karın","Bel","Kalça","Kol","El / bilek","Uyluk","Diz","Baldır / alt bacak","Ayak bileği","Ayak"];
 for(const region of regions)assert.ok([0,90,180,270].some(a=>projectBody(a,[],1,region).some(face=>face.marked&&face.region===region)),region);
 assert.ok(projectBody(NaN,[],NaN).every(f=>!f.path.includes("NaN")));
});
test("refined model retains a continuous finite silhouette across a full rotation",()=>{
 for(let a=0;a<360;a+=15){
  const faces=projectBody(a,[],1.2,"Diz");
  assert.ok(faces.length>900);
  assert.ok(faces.every(f=>/^rgb\(\d+,\d+,\d+\)$/.test(f.fill) && !/NaN|Infinity/.test(f.path)));
 }
});
test("GPU geometry has finite triangle positions, smooth normals and valid region mapping",()=>{
 const {getBodyGeometry}=require("../src/data/body-mesh.cjs");
 const mesh=getBodyGeometry();
 assert.equal(mesh.positions.length,mesh.normals.length);
 assert.equal(mesh.positions.length,mesh.regions.length*3);
 assert.equal(mesh.groups.length,mesh.regions.length);
 assert.equal(mesh.regions.length%3,0);
 assert.ok(mesh.regions.length>10000);
 assert.ok(mesh.positions.every(Number.isFinite)&&mesh.normals.every(Number.isFinite));
 assert.ok(mesh.regions.includes("El / bilek")&&mesh.regions.includes("Baş"));
 assert.ok(mesh.normals.some(n=>n>0.9)&&mesh.normals.some(n=>n<-.9));
});
test("sculpt is a single closed connected surface with a bounded mobile triangle count",()=>{
 const {getIndexedBody}=require("../src/data/body-mesh.cjs");
 const {points,faces,normals}=getIndexedBody();
 assert.ok(faces.length>=10000&&faces.length<=12000);
 const edges=new Map(),adj=points.map(()=>[]);
 for(const f of faces){
  assert.equal(new Set(f.ids).size,3);
  for(let i=0;i<3;i++){
   const a=f.ids[i],b=f.ids[(i+1)%3];assert.ok(a>=0&&b>=0&&a<points.length&&b<points.length);
   const key=[Math.min(a,b),Math.max(a,b)].join(":");edges.set(key,(edges.get(key)||0)+1);
   adj[a].push(b);adj[b].push(a);
  }
 }
 assert.ok([...edges.values()].every(n=>n===2),"every edge is shared by exactly two faces");
 const seen=new Set([0]),queue=[0];while(queue.length){for(const b of adj[queue.pop()])if(!seen.has(b)){seen.add(b);queue.push(b);}}
 assert.equal(seen.size,points.length,"all body parts are welded");
 assert.ok(normals.every(n=>Math.abs(Math.hypot(...n)-1)<1e-5));
});
