// Small, original educational 3D mannequin. Each surface is a true 3D mesh,
// projected and depth-sorted; it is deliberately not a clinical anatomy atlas.
// Continuous tapered cross-sections instead of separate spherical joints.
const profiles = [
  {rings:[[-161,0,0,0],[-158,8,9,0],[-153,12,12,0],[-147,13.4,12.7,0],[-142,12.5,12.2,0],[-137,11.6,10.5,0],[-132,9.5,9.1,0],[-128,7.3,7.8,0],[-125,4.8,5.6,0],[-124,0,0,0]]},
  {rings:[[-136,5,6,0],[-124,7,7,0],[-114,9,8,0],[-109,13,10,0]]},
  {rings:[[-116,9,8,0],[-111,20,11,0],[-104,27,14.5,0],[-96,29,16.2,0],[-88,28,16,0],[-82,26,15.2,0],[-68,23,15,0],[-55,20,14,0],[-43,21,15,0],[-31,24,16,0],[-22,24,15,0],[-14,21,13,0],[-7,10,8,0],[-4,0,0,0]], map:(y,front)=>y<-105?(front?"chest":"trapezius"):y<-69?(front?"chest":"lats"):y<-34?(front?"core":"backCore"):(front?"core":"glutes")},
];
for(const sign of [-1,1]){
 profiles.push(
  {rings:[[-111,0,0,sign*24],[-107,7.6,8,sign*27],[-100,10.6,10.4,sign*30],[-92,10.3,10.1,sign*33],[-85,9.4,9.2,sign*36],[-73,8.5,9,sign*39],[-61,6.5,7,sign*41],[-54,6,6,sign*43],[-43,7.5,7.5,sign*45],[-32,6.3,6.5,sign*46],[-19,4.5,4.5,sign*47],[-14,4.2,4,sign*47],[-9,5,3.2,sign*47],[-3,5.2,3.4,sign*47],[2,4.6,2.7,sign*47],[4,3.3,2.1,sign*47],[5,0,0,sign*47]],map:(y,front)=>y<-91?(front?"shoulders":"rearShoulders"):y<-55?(front?"biceps":"triceps"):y<-15?"forearms":undefined},
  {rings:[[-34,0,0,sign*10],[-28,11,12,sign*12],[-19,13,14,sign*13],[-6,13,14,sign*13],[8,12.7,13,sign*13],[22,11,12,sign*13],[36,9,10,sign*13],[47,7.7,8.5,sign*13],[53,7.5,8.3,sign*13],[62,8.4,10,sign*13],[72,9,11,sign*13],[84,8,9.3,sign*13],[97,5.7,7,sign*13],[111,4.8,5.5,sign*13],[117,4.6,5.5,sign*13]],map:(y,front)=>y<43?(front?"quadriceps":"hamstrings"):y>54&&y<108?(front?"shins":"calves"):undefined},
  {rings:[[108,4.4,5,sign*13],[113,5.7,8,sign*13],[118,6.4,12,sign*13],[122,6.8,13.2,sign*13],[124,5.8,12.4,sign*13],[125,0,0,sign*13]],z:5}
 );
}
// Thumb and ear contours are separately blended overlapping meshes.
for(const sign of [-1,1]){
 profiles.push({rings:[[-10,0,0,sign*43],[-8,2.2,2.3,sign*42],[-3,2.1,2.3,sign*41],[1,1.5,1.8,sign*41],[3,0,0,sign*40]],z:1.2,region:"El / bilek"});
 for(let j=0;j<4;j++){
  const px=sign*(43.9+j*1.85),end=9.8+[0,1.4,.7,-.8][j];
  profiles.push({rings:[[1.5,1.45,1.7,px],[4,1.36,1.6,px],[end-1.8,1.08,1.25,px],[end,0,0,px]],z:-.3,region:"El / bilek"});
 }
 profiles.push({rings:[[-148,0,0,sign*13],[-145,2.3,2.6,sign*13],[-139,2.7,2.7,sign*13],[-134,1.6,1.7,sign*12],[-132,0,0,sign*12]],z:-.8,region:"Baş"});
}
// Smooth sectional curves with bounded interpolation (no shape overshoot).
function interpolate(a,b,c,d,t){
 const v=.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 return Math.max(Math.min(b,c),Math.min(Math.max(b,c),v));
}
const meshes=profiles.map(({rings,map,z=0,region},part)=>{

 // Extra cross-sections reduce faceting while preserving region boundaries.
 const refined=[];
 for(let i=0;i<rings.length-1;i++){
  const a=rings[i],b=rings[i+1];refined.push(a);
  const n=Math.ceil((b[0]-a[0])/(part===0?1.6:3.5));
  for(let k=1;k<n;k++){
   const t=k/n;
   refined.push([a[0]+(b[0]-a[0])*t,...a.slice(1).map((v,j)=>interpolate(rings[Math.max(0,i-1)][j+1],v,b[j+1],rings[Math.min(rings.length-1,i+2)][j+1],t))]);
  }
 }
 refined.push(rings[rings.length-1]);rings=refined;
 const slices=48,vertices=[];
 for(const [y,rx,rz,x] of rings)for(let j=0;j<slices;j++){
  const angle=j*2*Math.PI/slices,localZ=Math.sin(angle);
  const side=Math.cos(angle);
  // Sculpted neutral facial planes, shoulder girdle, abdominal and posterior contours.
  const front=Math.max(0,localZ),back=Math.max(0,-localZ),sx=Math.abs(side);
  const gauss=(center,width)=>Math.exp(-((y-center)**2)/width);
  const nose=part===0?(3.8*gauss(-141,9)+1.3*gauss(-145,22))*front**40:0;
  const eyeSocket=part===0?-1.8*gauss(-146,5)*Math.exp(-((sx-.37)**2)/.028)*front**3:0;
  const brow=part===0?1.2*gauss(-149,5)*Math.exp(-((sx-.34)**2)/.09)*front**3:0;
  const cheek=part===0?1.5*gauss(-139,18)*Math.exp(-((sx-.58)**2)/.09)*front**2:0;
  const lips=part===0?1.2*gauss(-134.2,2.4)*front**10-.65*gauss(-133,1.5)*front**12:0;
  const chin=part===0?1.3*gauss(-129,10)*front**5:0;
  const pec=part===2?3.4*gauss(-94,80)*Math.exp(-((sx-.46)**2)/.10)*front**2:0;
  const rib=part===2?1.6*gauss(-78,120)*front**3:0;
  const abdomen=part===2?1.6*gauss(-53,260)*front**3-.7*gauss(-58,360)*front**25:0;
  const scapula=part===2?-2.7*gauss(-91,130)*Math.exp(-((sx-.58)**2)/.09)*back**2:0;
  const spine=part===2?.95*gauss(-72,750)*back**14:0;
  const glute=part===2?-2.4*gauss(-22,80)*Math.exp(-((sx-.40)**2)/.1)*back**2:0;
  vertices.push({x:x+rx*side,y,z:z+rz*localZ+nose+eyeSocket+brow+cheek+lips+chin+pec+rib+abdomen+scapula-spine+glute,localZ});
 }
 const faces=[];
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<slices;j++){
  const a=i*slices+j,b=i*slices+(j+1)%slices,c=(i+1)*slices+(j+1)%slices,d=(i+1)*slices+j;
  const front=vertices[a].localZ+vertices[b].localZ+vertices[c].localZ+vertices[d].localZ>=0;
  faces.push({ids:[d,c,b,a],group:map?.((rings[i][0]+rings[i+1][0])/2,front)});
 }
 // Average adjoining surface normals for smooth, volume-preserving lighting.
 const normals=vertices.map(()=>[0,0,0]);
 for(const {ids} of faces){
  const [a,b,,d]=ids.map(i=>vertices[i]),u=[b.x-a.x,b.y-a.y,b.z-a.z],v=[d.x-a.x,d.y-a.y,d.z-a.z];
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  for(const i of ids) for(let k=0;k<3;k++)normals[i][k]+=n[k];
 }
 for(const n of normals){const len=Math.hypot(...n)||1;for(let k=0;k<3;k++)n[k]/=len;}
 return {vertices,faces,normals,region};
});

function painRegion(part,group,y){
 if(part===0)return "Baş";
 if(part===1)return "Boyun";
 if(part===2)return group==="chest"?"Göğüs":group==="core"?"Karın":group==="glutes"?"Kalça":group==="backCore"?"Bel":"Sırt";
 if(part===3||part===6)return /shoulders/i.test(group||"")?"Omuz":y>-15?"El / bilek":"Kol";
 if(part===4||part===7)return y>105?"Ayak bileği":y>43&&y<58?"Diz":y>=58?"Baldır / alt bacak":"Uyluk";
 return "Ayak";
}
function projectBody(angle, muscles=[], zoom=1, selectedRegion){
  const radians=(Number.isFinite(angle)?angle:0)*Math.PI/180, cos=Math.cos(radians), sin=Math.sin(radians);
  const active=new Set(muscles), output=[];
  const scale=Math.min(1.55,Math.max(.9,Number.isFinite(zoom)?zoom:1));
  for(const [part,mesh] of meshes.entries()){
    const points=mesh.vertices.map(p=>{
      const z=p.x*sin+p.z*cos;
      return {x:p.x*cos-p.z*sin,y:p.y,z};
    });
    for(const [index,face] of mesh.faces.entries()){
      const [a,b,c,d]=face.ids.map(i=>points[i]);
      const ux=b.x-a.x,uy=b.y-a.y,vx=d.x-a.x,vy=d.y-a.y;
      const nz=ux*vy-uy*vx;
      // Face winding may face outward away from the viewer; only near surfaces are rendered.
      if(nz<0.00001)continue;
      const avg=[0,0,0];for(const id of face.ids){const n=mesh.normals[id];avg[0]+=n[0]*cos-n[2]*sin;avg[1]+=n[1];avg[2]+=n[0]*sin+n[2]*cos;}
      const length=Math.hypot(...avg)||1;
      const diffuse=Math.max(0,(-.34*avg[0]-.48*avg[1]+.81*avg[2])/length);
      const rim=Math.max(0,1-avg[2]/length);
      const light=Math.min(1,.22+.68*diffuse+.08*rim);
      const region=mesh.region||painRegion(part,face.group,(a.y+b.y+c.y+d.y)/4);
      const marked=(!!face.group&&active.has(face.group))||selectedRegion===region;
      const base=marked?[119,46,29]:[76,101,105], spread=marked?[136,120,76]:[162,149,139];
      const fill="rgb("+base.map((v,i)=>Math.round(v+spread[i]*light)).join(",")+")";
      const path="M"+[a,b,c,d].map(p=>(150+p.x*scale).toFixed(2)+","+(178+p.y*scale).toFixed(2)).join("L")+"Z";
      output.push({key:part+"-"+index,path,fill,marked,region,depth:(a.z+b.z+c.z+d.z)/4});
    }
  }
  return output.sort((a,b)=>a.depth-b.depth);
}
// GPU-ready triangle data; duplicated triangle vertices retain precise region IDs
// while the averaged normals keep each curved surface visually smooth.
let gpuGeometry;
function getBodyGeometry(){
 if(gpuGeometry)return gpuGeometry;
 const positions=[],normals=[],regions=[],groups=[];
 for(const [part,mesh] of meshes.entries())for(const face of mesh.faces){
  const y=face.ids.reduce((sum,i)=>sum+mesh.vertices[i].y,0)/4;
  const region=mesh.region||painRegion(part,face.group,y);
  for(const index of [0,1,2,0,2,3]){
   const id=face.ids[index],p=mesh.vertices[id];positions.push(p.x,p.y,p.z);normals.push(...mesh.normals[id]);regions.push(region);groups.push(face.group||"");
  }
 }
 gpuGeometry={positions,normals,regions,groups};return gpuGeometry;
}
module.exports={projectBody,getBodyGeometry};
