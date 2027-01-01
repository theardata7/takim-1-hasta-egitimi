// Small, original educational 3D mannequin. Each surface is a true 3D mesh,
// projected and depth-sorted; it is deliberately not a clinical anatomy atlas.
// Continuous tapered cross-sections instead of separate spherical joints.
const profiles = [
  {rings:[[-161,0,0,0],[-158,8,9,0],[-151,13,12,0],[-141,14,13,0],[-132,10,11,1],[-126,6,7,1],[-125,0,0,0]]},
  {rings:[[-136,5,6,0],[-124,7,7,0],[-114,9,8,0],[-109,12,9,0]]},
  {rings:[[-116,9,8,0],[-111,21,12,0],[-104,30,16,0],[-93,30,17,0],[-81,27,16,0],[-68,22,14,0],[-55,19,13,0],[-43,20,14,0],[-31,24,16,0],[-19,23,15,0],[-9,13,10,0],[-5,0,0,0]], map:(y,front)=>y<-105?(front?"chest":"trapezius"):y<-69?(front?"chest":"lats"):y<-34?(front?"core":"backCore"):(front?"core":"glutes")},
];
for(const sign of [-1,1]){
 profiles.push(
  {rings:[[-110,0,0,sign*30],[-105,8,10,sign*31],[-97,11,11,sign*33],[-85,9,9,sign*35],[-73,8.5,9,sign*38],[-61,6,7,sign*41],[-53,5.5,6,sign*43],[-44,7.5,7.5,sign*44],[-32,6.7,7,sign*45],[-20,4.5,5,sign*46],[-14,4.2,4.6,sign*46],[-8,5.2,4,sign*46],[2,4.4,3.5,sign*46],[7,0,0,sign*46]],map:(y,front)=>y<-91?(front?"shoulders":"rearShoulders"):y<-55?(front?"biceps":"triceps"):y<-15?"forearms":undefined},
  {rings:[[-29,0,0,sign*11],[-22,12,13,sign*13],[-10,13,14,sign*13],[5,13,13,sign*13],[21,12,12,sign*13],[35,9,10,sign*13],[48,8,8,sign*13],[57,8.5,9,sign*13],[68,10,11,sign*13],[82,8.5,10,sign*13],[96,5.5,7,sign*13],[109,4.4,5.5,sign*13],[117,4.4,5.5,sign*13]],map:(y,front)=>y<43?(front?"quadriceps":"hamstrings"):y>54&&y<108?(front?"shins":"calves"):undefined},
  {rings:[[108,4.5,6,sign*13],[113,6,9,sign*13],[119,7,13,sign*13],[123,6,12,sign*13],[124,0,0,sign*13]],z:5}
 );
}
// Smooth sectional curves with bounded interpolation (no shape overshoot).
function interpolate(a,b,c,d,t){
 const v=.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 return Math.max(Math.min(b,c),Math.min(Math.max(b,c),v));
}
const meshes=profiles.map(({rings,map,z=0},part)=>{

 // Extra cross-sections reduce faceting while preserving region boundaries.
 const refined=[];
 for(let i=0;i<rings.length-1;i++){
  const a=rings[i],b=rings[i+1];refined.push(a);
  const n=Math.ceil((b[0]-a[0])/5);
  for(let k=1;k<n;k++){
   const t=k/n;
   refined.push([a[0]+(b[0]-a[0])*t,...a.slice(1).map((v,j)=>interpolate(rings[Math.max(0,i-1)][j+1],v,b[j+1],rings[Math.min(rings.length-1,i+2)][j+1],t))]);
  }
 }
 refined.push(rings[rings.length-1]);rings=refined;
 const slices=32,vertices=[];
 for(const [y,rx,rz,x] of rings)for(let j=0;j<slices;j++){
  const angle=j*2*Math.PI/slices,localZ=Math.sin(angle);
  const side=Math.cos(angle);
  // Subtle facial and torso forms, kept schematic rather than clinical.
  const front=Math.max(0,localZ), nose=part===0?3.4*Math.exp(-((y+142)**2)/13)*front**20:0;
  const brow=part===0?1.0*Math.exp(-((y+148)**2)/12)*front**5:0;
  const pec=part===2?2.0*Math.exp(-((y+93)**2)/115)*front**3*Math.sin(Math.PI*Math.abs(side))**2:0;
  const spine=part===2?1.3*Math.exp(-((y+72)**2)/650)*Math.max(0,-localZ)**8:0;
  vertices.push({x:x+rx*side,y,z:z+rz*localZ+nose+brow+pec-spine,localZ});
 }
 const faces=[];
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<slices;j++){
  const a=i*slices+j,b=i*slices+(j+1)%slices,c=(i+1)*slices+(j+1)%slices,d=(i+1)*slices+j;
  const front=vertices[a].localZ+vertices[b].localZ+vertices[c].localZ+vertices[d].localZ>=0;
  faces.push({ids:[d,c,b,a],group:map?.((rings[i][0]+rings[i+1][0])/2,front)});
 }
 return {vertices,faces};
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
      const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,vx=d.x-a.x,vy=d.y-a.y,vz=d.z-a.z;
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      // Face winding may face outward away from the viewer; only near surfaces are rendered.
      if(nz<0.00001)continue;
      const length=Math.hypot(nx,ny,nz)||1;
      const diffuse=Math.max(0,(-.34*nx-.48*ny+.81*nz)/length);
      const rim=Math.max(0,1-nz/length);
      const light=Math.min(1,.22+.68*diffuse+.08*rim);
      const region=painRegion(part,face.group,(a.y+b.y+c.y+d.y)/4);
      const marked=(!!face.group&&active.has(face.group))||selectedRegion===region;
      const base=marked?[128,30,35]:[43,73,75], spread=marked?[122,118,94]:[180,174,163];
      const fill="rgb("+base.map((v,i)=>Math.round(v+spread[i]*light)).join(",")+")";
      const path="M"+[a,b,c,d].map(p=>(150+p.x*scale).toFixed(2)+","+(178+p.y*scale).toFixed(2)).join("L")+"Z";
      output.push({key:part+"-"+index,path,fill,marked,region,depth:(a.z+b.z+c.z+d.z)/4});
    }
  }
  return output.sort((a,b)=>a.depth-b.depth);
}
module.exports={projectBody};
