// One welded, closed, hand-sculpted educational mesh. Both web and native
// consume identical original geometry and semantic region annotations.
const model = require("./body-sculpt.cjs");
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function decode(s) {
  const output = new Uint8Array(Math.floor(s.length * 3 / 4));
  let offset = 0, buffer = 0, bits = 0;
  for (const c of s) {
    if (c === "=") break;
    const v = alphabet.indexOf(c);
    if (v < 0) continue;
    buffer = (buffer << 6) | v; bits += 6;
    if (bits >= 8) { bits -= 8; output[offset++] = (buffer >> bits) & 255; }
  }
  return output.subarray(0, offset);
}
let indexed;
function getIndexedBody() {
  if (indexed) return indexed;
  const p = decode(model.positions), i = decode(model.indices), tags = decode(model.tags);
  const points = [], faces = [], normals = [];
  for (let j = 0; j < model.vertexCount * 6; j += 6) {
    const coords = [];
    for (let k = 0; k < 6; k += 2) {
      const v = p[j+k] | (p[j+k+1] << 8);
      coords.push((v >= 32768 ? v - 65536 : v) / model.scale);
    }
    points.push(coords); normals.push([0,0,0]);
  }
  for (let j = 0; j < model.faceCount; j++) {
    const ids = [0,2,4].map(k => i[j*6+k] | (i[j*6+k+1] << 8));
    const [a,b,c] = ids.map(id => points[id]), u = b.map((v,k)=>v-a[k]), v = c.map((v,k)=>v-a[k]);
    const n = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
    for (const id of ids) for (let k=0;k<3;k++) normals[id][k] += n[k];
    faces.push({ids,region:model.regions[tags[j*2]],group:model.groups[tags[j*2+1]]});
  }
  for (const n of normals) { const len=Math.hypot(...n)||1; for(let k=0;k<3;k++) n[k]/=len; }
  indexed = {points,faces,normals};
  return indexed;
}
function projectBody(angle, muscles=[], zoom=1, selectedRegion) {
  const radians=(Number.isFinite(angle)?angle:0)*Math.PI/180, cos=Math.cos(radians),sin=Math.sin(radians);
  const active = new Set(muscles), mesh = getIndexedBody(), output=[];
  const scale=Math.min(1.55,Math.max(.9,Number.isFinite(zoom)?zoom:1));
  const points=mesh.points.map(([x,y,z])=>[x*cos-z*sin,y,x*sin+z*cos]);
  for (let index=0;index<mesh.faces.length;index++) {
    const f=mesh.faces[index],[a,b,c]=f.ids.map(id=>points[id]);
    const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    if(cross<=0.00001)continue;
    const avg=[0,0,0];
    for(const id of f.ids){const n=mesh.normals[id];avg[0]+=n[0]*cos-n[2]*sin;avg[1]+=n[1];avg[2]+=n[0]*sin+n[2]*cos;}
    const len=Math.hypot(...avg)||1;
    const diffuse=Math.max(0,(-.45*avg[0]-.55*avg[1]+.78*avg[2])/len);
    const fillLight=Math.max(0,(.79*avg[0]-.13*avg[1]+.43*avg[2])/len);
    const light=Math.min(1,.24+.67*diffuse+.10*fillLight);
    const marked=active.has(f.group)&&!!f.group||f.region===selectedRegion;
    const base=marked?[112,42,32]:[95,100,129],spread=marked?[142,126,77]:[145,141,117];
    const fill="rgb("+base.map((v,k)=>Math.round(v+spread[k]*light)).join(",")+")";
    const path="M"+[a,b,c].map(p=>(150+p[0]*scale).toFixed(2)+","+(165+(13+p[1])*scale).toFixed(2)).join("L")+"Z";
    output.push({key:"sculpt-"+index,path,fill,marked,region:f.region,depth:(a[2]+b[2]+c[2])/3});
  }
  return output.sort((a,b)=>a.depth-b.depth);
}
let gpu;
function getBodyGeometry() {
 if(gpu)return gpu;
 const mesh=getIndexedBody(),positions=[],normals=[],regions=[],groups=[];
 for(const f of mesh.faces)for(const id of f.ids){positions.push(...mesh.points[id]);normals.push(...mesh.normals[id]);regions.push(f.region);groups.push(f.group);}
 return gpu={positions,normals,regions,groups};
}
module.exports={projectBody,getBodyGeometry,getIndexedBody};
