// Small, original educational 3D mannequin. Each surface is a true 3D mesh,
// projected and depth-sorted; it is deliberately not a clinical anatomy atlas.
const segments = [
  // [x, y, z, radiusX, radiusY, radiusZ, frontGroup, rearGroup]
  [0, -142, 0, 15, 19, 14], [0, -119, 0, 7, 12, 7],
  [0, -90, 0, 32, 31, 17, "chest", "lats"],
  [0, -112, -2, 23, 13, 12, undefined, "trapezius"],
  [0, -48, 0, 23, 28, 14, "core", "backCore"],
  [0, -19, 0, 25, 16, 15, undefined, "glutes"],
];
for (const sign of [-1,1]) {
  segments.push(
    [sign*32,-100,0,11,13,12,"shoulders","rearShoulders"],
    [sign*38,-74,0,9,25,9,"biceps","triceps"],
    [sign*43,-31,0,7,23,8,"forearms","forearms"],
    [sign*46,-4,0,5,10,6],
    [sign*13,16,0,12,31,13,"quadriceps","hamstrings"],
    [sign*13,48,0,9,11,9],
    [sign*13,80,0,9,23,10,"shins","calves"],
    [sign*13,106,0,5,9,6],
    [sign*13,116,6,8,6,14],
  );
}

const meshes = segments.map(([x,y,z,rx,ry,rz,front,back])=>{
  const rings=7, slices=12;
  const vertices=[];
  for(let i=0;i<=rings;i++){
    const phi=i*Math.PI/rings;
    for(let j=0;j<slices;j++){
      const theta=j*2*Math.PI/slices;
      const localZ=Math.sin(phi)*Math.sin(theta);
      vertices.push({x:x+rx*Math.sin(phi)*Math.cos(theta),y:y+ry*Math.cos(phi),z:z+rz*localZ,localZ});
    }
  }
  const faces=[];
  for(let i=0;i<rings;i++)for(let j=0;j<slices;j++){
    const a=i*slices+j,b=i*slices+(j+1)%slices,c=(i+1)*slices+(j+1)%slices,d=(i+1)*slices+j;
    faces.push({ids:[a,b,c,d],group:(vertices[a].localZ+vertices[b].localZ+vertices[c].localZ+vertices[d].localZ)>=0?front:back});
  }
  return {vertices,faces};
});

function projectBody(angle, muscles=[], zoom=1){
  const radians=angle*Math.PI/180, cos=Math.cos(radians), sin=Math.sin(radians);
  const active=new Set(muscles), output=[];
  const scale=Math.min(1.55,Math.max(.9,zoom));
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
      const light=Math.max(0,(-.45*nx-.58*ny+.68*nz)/length);
      const marked=!!face.group&&active.has(face.group);
      const base=marked?[165,39,49]:[74,108,111], spread=marked?[89,102,95]:[120,125,123];
      const fill="rgb("+base.map((v,i)=>Math.round(v+spread[i]*light)).join(",")+")";
      const path="M"+[a,b,c,d].map(p=>(150+p.x*scale).toFixed(2)+","+(178+p.y*scale).toFixed(2)).join("L")+"Z";
      output.push({key:part+"-"+index,path,fill,marked,depth:(a.z+b.z+c.z+d.z)/4});
    }
  }
  return output.sort((a,b)=>a.depth-b.depth);
}
module.exports={projectBody};
