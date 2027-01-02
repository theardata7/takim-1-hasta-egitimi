import React,{useEffect,useRef,useState} from "react";
import {BodyStage as Fallback,type BodyStageProps} from "./body-stage-fallback";
import {getBodyGeometry,projectBody} from "../data/body-mesh.cjs";

const VERTEX=`
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute float aMarked;
uniform float uAngle;
uniform vec2 uScale;
uniform float uZoom;
varying vec3 vNormal;
varying float vMarked;
void main(){
 float c=cos(uAngle),s=sin(uAngle);
 vec3 p=vec3(aPosition.x*c-aPosition.z*s,aPosition.y,aPosition.x*s+aPosition.z*c);
 vNormal=vec3(aNormal.x*c-aNormal.z*s,aNormal.y,aNormal.x*s+aNormal.z*c);
 vMarked=aMarked;
 gl_Position=vec4(p.x*uScale.x*uZoom,-(13.0+p.y*uZoom)*uScale.y,-p.z/180.0,1.0);
}`;
const FRAGMENT=`
precision mediump float;
varying vec3 vNormal;
varying float vMarked;
void main(){
 vec3 n=normalize(vNormal);
 vec3 light=normalize(vec3(-0.45,-0.65,0.85));
 float d=max(dot(n,light),0.0);
 float fill=max(dot(n,normalize(vec3(0.8,-0.15,0.45))),0.0);
 float rim=pow(1.0-max(n.z,0.0),2.0);
 float spec=pow(max(dot(n,normalize(light+vec3(0.0,0.0,1.0))),0.0),28.0)*0.17;
 vec3 clay=mix(vec3(0.38,0.40,0.54),vec3(0.84,0.85,0.94),d*.85+fill*.15);
 vec3 copper=mix(vec3(0.58,0.19,0.10),vec3(1.0,0.65,0.32),d*.8+fill*.2);
 vec3 color=mix(clay,copper,step(0.5,vMarked))+vec3(spec)+vec3(0.10,0.09,0.19)*rim;
 gl_FragColor=vec4(color,1.0);
}`;

type Renderer={draw:(angle:number,zoom:number,region:string|undefined,muscles:string[])=>void;dispose:()=>void};
function makeRenderer(canvas:HTMLCanvasElement):Renderer|null{
 const gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false});
 if(!gl)return null;
 function shader(type:number,source:string){
  const sh=gl!.createShader(type);if(!sh)throw Error("Shader oluşturulamadı");
  gl!.shaderSource(sh,source);gl!.compileShader(sh);
  if(!gl!.getShaderParameter(sh,gl!.COMPILE_STATUS)){gl!.deleteShader(sh);throw Error("Shader derlenemedi");}
  return sh;
 }
 const vertex=shader(gl.VERTEX_SHADER,VERTEX),fragment=shader(gl.FRAGMENT_SHADER,FRAGMENT);
 const program=gl.createProgram();if(!program)return null;
 gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
 gl.deleteShader(vertex);gl.deleteShader(fragment);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return null;}
 gl.useProgram(program);
 const geometry=getBodyGeometry(),buffers:WebGLBuffer[]=[];
 function bind(name:string,values:Float32Array,components:number,usage:number){
  const buffer=gl!.createBuffer();if(!buffer)throw Error("Bellek oluşturulamadı");
  buffers.push(buffer);gl!.bindBuffer(gl!.ARRAY_BUFFER,buffer);gl!.bufferData(gl!.ARRAY_BUFFER,values,usage);
  const location=gl!.getAttribLocation(program!,name);gl!.enableVertexAttribArray(location);gl!.vertexAttribPointer(location,components,gl!.FLOAT,false,0,0);
  return buffer;
 }
 bind("aPosition",new Float32Array(geometry.positions),3,gl.STATIC_DRAW);
 bind("aNormal",new Float32Array(geometry.normals),3,gl.STATIC_DRAW);
 const markedBuffer=bind("aMarked",new Float32Array(geometry.regions.length),1,gl.DYNAMIC_DRAW);
 const marked=new Float32Array(geometry.regions.length);
 const angleLoc=gl.getUniformLocation(program,"uAngle"),scaleLoc=gl.getUniformLocation(program,"uScale"),zoomLoc=gl.getUniformLocation(program,"uZoom");
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 let lastMark="";
 return {
  draw(angle,zoom,region,muscles){
   const rect=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
   const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   const fit=Math.min(w/300,h/330);
   gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   const key=JSON.stringify([region,muscles]);
   if(key!==lastMark){const active=new Set(muscles);for(let i=0;i<marked.length;i++)marked[i]=geometry.regions[i]===region||active.has(geometry.groups[i])?1:0;
    gl.bindBuffer(gl.ARRAY_BUFFER,markedBuffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,marked);lastMark=key;}
   gl.uniform1f(angleLoc,angle*Math.PI/180);gl.uniform2f(scaleLoc,2*fit/w,2*fit/h);gl.uniform1f(zoomLoc,Math.max(1,Math.min(1.55,zoom)));
   gl.drawArrays(gl.TRIANGLES,0,geometry.regions.length);
  },
  dispose(){for(const b of buffers)gl.deleteBuffer(b);gl.deleteProgram(program);}
 };
}
const noMuscles:string[]=[];
const angleName=(angle:number)=>angle===0?"Ön görünüm":angle===90?"Yan görünüm":angle===180?"Arka görünüm":angle===270?"Sol yan görünüm":angle+"°";
export function BodyStage(props:BodyStageProps){
 const {angle,onAngle,zoom=1,muscles=noMuscles,region,onRegion,height=430,label}=props;
 const ref=useRef<HTMLCanvasElement>(null),renderer=useRef<Renderer|null>(null);
 const gesture=useRef<{x:number;y:number;start:number;moved:boolean}|null>(null);
 const latest=useRef({angle,zoom,region,muscles});
 const [failed,setFailed]=useState(false);
 useEffect(()=>{latest.current={angle,zoom,region,muscles};renderer.current?.draw(angle,zoom,region,muscles);},[angle,zoom,region,muscles]);
 useEffect(()=>{
  const canvas=ref.current;if(!canvas)return;
  let frame=0;
  const fail=()=>{frame=requestAnimationFrame(()=>setFailed(true));};
  try{renderer.current=makeRenderer(canvas);}catch{renderer.current=null;}
  if(!renderer.current){fail();return()=>cancelAnimationFrame(frame);}
  const draw=()=>{const values=latest.current;renderer.current?.draw(values.angle,values.zoom,values.region,values.muscles);};
  const resize=new ResizeObserver(draw);resize.observe(canvas);draw();
  const lost=(event:Event)=>{event.preventDefault();fail();};
  canvas.addEventListener("webglcontextlost",lost);
  return()=>{resize.disconnect();canvas.removeEventListener("webglcontextlost",lost);renderer.current?.dispose();renderer.current=null;cancelAnimationFrame(frame);};
 },[]);
 if(failed)return <Fallback {...props}/>;
 function pick(event:React.PointerEvent<HTMLCanvasElement>){
  if(!onRegion)return;
  const rect=event.currentTarget.getBoundingClientRect(),fit=Math.min(rect.width/300,rect.height/330);
  if(!fit)return;
  const x=(event.clientX-rect.left-rect.width/2)/fit+150,y=(event.clientY-rect.top-rect.height/2)/fit+165;
  const ctx=document.createElement("canvas").getContext("2d");if(!ctx)return;
  const faces=projectBody(angle,muscles,zoom,region);
  for(let i=faces.length-1;i>=0;i--){if(ctx.isPointInPath(new Path2D(faces[i].path),x,y)){onRegion(faces[i].region);break;}}
 }
 return <div style={{position:"relative",overflow:"hidden",borderRadius:22,border:"1px solid #66608C",height,background:"radial-gradient(ellipse at 49% 42%, #55517B 0%, #302D53 44%, #19182F 85%)",isolation:"isolate"}}>
  <div aria-hidden="true" style={{position:"absolute",inset:"auto 10% 4%",height:"15%",borderRadius:"50%",background:"radial-gradient(ellipse,#14132B 0%,#4B446B 57%,transparent 72%)",opacity:.85,pointerEvents:"none"}}/>
  <div aria-hidden="true" style={{position:"absolute",left:16,top:15,color:"#E6E2FC",fontSize:11,fontWeight:700,letterSpacing:".06em",pointerEvents:"none"}}>{angleName(angle)}</div>
  <canvas ref={ref} role="img" aria-label={label} data-renderer="webgl" style={{position:"relative",width:"100%",height:"100%",display:"block",touchAction:"pan-y",cursor:"grab"}}
   onPointerDown={event=>{if(event.button!==0)return;gesture.current={x:event.clientX,y:event.clientY,start:angle,moved:false};event.currentTarget.setPointerCapture(event.pointerId);}}
   onPointerMove={event=>{const g=gesture.current;if(!g)return;const dx=event.clientX-g.x,dy=event.clientY-g.y;if(Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy)*1.2)g.moved=true;if(g.moved)onAngle(((Math.round((g.start+dx*.8)/3)*3)%360+360)%360);}}
   onPointerUp={event=>{const g=gesture.current;gesture.current=null;if(g&&!g.moved&&Math.abs(event.clientY-g.y)<12)pick(event);}}
   onPointerCancel={()=>{gesture.current=null;}}/>
  {region&&<div style={{position:"absolute",left:14,bottom:13,padding:"7px 10px",borderRadius:10,background:"#25213D",color:"#F9D6AE",fontSize:12,fontWeight:700,pointerEvents:"none"}}>{region}</div>}
 </div>;
}
