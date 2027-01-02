import React, { useEffect, useState } from "react";
import {StyleSheet, Platform} from "react-native";
import {Pressable, Text, View} from "./indigo-primitives";
import Svg, { Circle, Ellipse, Line, Path, Rect, G, Text as SvgText } from "react-native-svg";
import type { ExercisePlan } from "../data/activity-program.cjs";
import { useResponsiveWidth } from "../hooks/use-responsive-width";
import { getExerciseGuide, type ExercisePose } from "../data/exercise-guides.cjs";

type P = [number,number];
type Limb = [P,P,P];
type Pose = {head:P; chest:P; hip:P; arms:[Limb,Limb]; legs:[Limb,Limb]; profile?:boolean};
const front:Pose={head:[80,26],chest:[80,53],hip:[80,108],arms:[[[64,53],[58,78],[58,101]],[[96,53],[102,78],[102,101]]],legs:[[[70,108],[70,145],[69,181]],[[90,108],[90,145],[91,181]]]};
const support:Pose={...front,arms:[front.arms[0],[[96,53],[110,79],[135,76]]]};
const seated:Pose={head:[65,69],chest:[68,90],hip:[70,128],profile:true,arms:[[[63,90],[76,110],[93,122]],[[73,90],[84,108],[100,123]]],legs:[[[67,128],[102,131],[101,181]],[[76,128],[112,132],[112,181]]]};
const sideStanding:Pose={head:[76,26],chest:[76,53],hip:[77,108],profile:true,arms:[[[71,53],[70,79],[72,103]],[[81,53],[84,78],[87,103]]],legs:[[[73,108],[74,145],[73,181]],[[81,108],[82,145],[82,181]]]};
const wallStart:Pose={head:[101,29],chest:[94,55],hip:[75,109],profile:true,arms:[[[90,54],[115,64],[144,52]],[[97,52],[122,59],[144,49]]],legs:[[[71,109],[58,146],[48,181]],[[79,109],[65,148],[56,181]]]};
const wallEnd:Pose={...wallStart,head:[119,32],chest:[111,57],hip:[84,110],arms:[[[107,56],[110,83],[144,52]],[[115,55],[119,79],[144,49]]]};
const POSES:Record<ExercisePose,Pose>={
 standing:front,supportedStand:support,relaxed:{...front,chest:[80,55],arms:[[[64,55],[59,81],[58,103]],[[96,55],[101,81],[102,103]]]},
 seated,ankleCircle:{...seated,legs:[seated.legs[0],[[76,128],[112,132],[124,171]]]},
 shoulderRoll:{...front,chest:[80,48],arms:[[[64,48],[59,75],[59,98]],[[96,48],[101,75],[101,98]]]},
 march:{...support,legs:[front.legs[0],[[90,108],[111,127],[100,156]]]},
 sideStep:{...support,legs:[[[70,108],[58,145],[43,181]],[[90,108],[108,145],[119,181]]]},
 wallPushStart:wallStart,wallPushEnd:wallEnd,
 tiptoe:{...support,head:[80,20],chest:[80,47],hip:[80,102],arms:[[[64,47],[58,72],[58,95]],support.arms[1]],legs:[[[70,102],[70,139],[69,175]],[[90,102],[90,139],[91,175]]]},
 kneeExtension:{...seated,legs:[seated.legs[0],[[76,128],[112,132],[149,138]]]},
 legSide:{...support,legs:[front.legs[0],[[90,108],[116,139],[140,168]]]},
 legBack:{...sideStanding,arms:[sideStanding.arms[0],[[81,53],[105,73],[135,76]]],legs:[sideStanding.legs[0],[[81,108],[63,144],[42,170]]]},
 wallPlank:{...wallStart,arms:[[[91,55],[118,51],[144,51]],[[97,53],[121,47],[144,47]]]},
 hipHinge:{...sideStanding,head:[112,59],chest:[92,74],hip:[65,108],arms:[[[88,75],[97,99],[105,124]],[[97,73],[104,97],[112,122]]],legs:[[[61,108],[72,146],[73,181]],[[69,108],[80,146],[82,181]]]},
 seatedReach:{...seated,arms:[[[63,90],[46,84],[18,84]],[[73,90],[101,83],[131,81]]]},
 weightShift:{...support,head:[68,26],chest:[68,53],hip:[69,108],arms:[[[52,53],[47,78],[47,101]],[[84,53],[111,79],[135,76]]],legs:[[[59,108],[51,145],[43,181]],[[79,108],[103,145],[119,181]]]},
 armsSide:{...front,arms:[[[64,53],[42,56],[17,55]],[[96,53],[118,56],[143,55]]]},
 walking:{...sideStanding,arms:[[[71,53],[58,75],[45,90]],[[81,53],[98,70],[111,60]]],legs:[[[73,108],[57,145],[38,179]],[[81,108],[100,142],[121,181]]]},
 calfStretch:{...wallStart,head:[102,28],chest:[94,53],hip:[77,109],legs:[[[73,109],[49,145],[25,181]],[[81,109],[105,142],[103,181]]]},
 chestOpen:{...front,arms:[[[64,53],[42,77],[31,55]],[[96,53],[118,77],[129,55]]]},
};
const colors={skin:"#B97756",skinShade:"#8D543F",shirt:"#344C56",shirtShade:"#263D48",pants:"#777E71",pantsShade:"#555E55",shoe:"#263944",hair:"#333028"};
function mixPose(from:Pose,to:Pose,t:number):Pose {
 const p=(a:P,b:P):P=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const limb=(a:Limb,b:Limb):Limb=>[p(a[0],b[0]),p(a[1],b[1]),p(a[2],b[2])];
 return {head:p(from.head,to.head),chest:p(from.chest,to.chest),hip:p(from.hip,to.hip),arms:[limb(from.arms[0],to.arms[0]),limb(from.arms[1],to.arms[1])],legs:[limb(from.legs[0],to.legs[0]),limb(from.legs[1],to.legs[1])],profile:to.profile||from.profile};
}
// Filled tapered segments follow the articulated joints rather than a stick-figure skeleton.
function Segment({a,b,ra,rb,fill}:{a:P;b:P;ra:number;rb:number;fill:string}){
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
 return <><Path d={`M${a[0]+nx*ra},${a[1]+ny*ra} L${b[0]+nx*rb},${b[1]+ny*rb} L${b[0]-nx*rb},${b[1]-ny*rb} L${a[0]-nx*ra},${a[1]-ny*ra} Z`} fill={fill}/><Circle cx={a[0]} cy={a[1]} r={ra} fill={fill}/><Circle cx={b[0]} cy={b[1]} r={rb} fill={fill}/></>;
}
function Figure({pose,heel=false}:{pose:Pose;heel?:boolean}){
 const {head,chest,hip,profile}=pose, [cx,cy]=chest,[hx,hy]=hip,[x,y]=head;
 const torsoWidth=profile?11:17,hipWidth=profile?11:14;
 function leg(limb:Limb,index:number){
  const [a,b,c]=limb, shade=index===0?colors.pantsShade:colors.pants;
  const footX=profile?c[0]+6:c[0]+(index===0?-3:3);
  return <G key={index}><Segment a={a} b={b} ra={7.7} rb={5.8} fill={shade}/><Segment a={b} b={c} ra={5.8} rb={3.6} fill={shade}/><Path d={heel?`M${c[0]-5} ${c[1]-4} L${c[0]+5} ${c[1]+8} L${footX+5} 185 L${c[0]-3} 184 Z`:`M${c[0]-4} ${c[1]-3} Q${footX+1} ${c[1]-5} ${footX+9} ${c[1]+2} L${footX+9} ${c[1]+5} H${c[0]-5} Z`} fill={colors.shoe}/></G>;
 }
 function arm(limb:Limb,index:number){
  const [a,b,c]=limb,mid:P=[a[0]+(b[0]-a[0])*.42,a[1]+(b[1]-a[1])*.42];
  return <G key={index}><Segment a={a} b={mid} ra={6.6} rb={5.7} fill={index===0?colors.shirtShade:colors.shirt}/><Segment a={mid} b={b} ra={4.9} rb={4.2} fill={index===0?colors.skinShade:colors.skin}/><Segment a={b} b={c} ra={4.2} rb={3.1} fill={index===0?colors.skinShade:colors.skin}/><Ellipse cx={c[0]} cy={c[1]} rx={3.7} ry={4.8} fill={colors.skin}/></G>;
 }
 return <G>
  {leg(pose.legs[0],0)}{arm(pose.arms[0],0)}{leg(pose.legs[1],1)}
  <Path d={`M${cx-torsoWidth} ${cy-5} Q${cx} ${cy-16} ${cx+torsoWidth} ${cy-5} L${hx+hipWidth-1} ${hy-8} Q${hx+hipWidth} ${hy+3} ${hx} ${hy+5} Q${hx-hipWidth} ${hy+3} ${hx-hipWidth+1} ${hy-8} Z`} fill={colors.shirt}/>
  <Path d={`M${cx-torsoWidth+3} ${cy+4} Q${(cx+hx)/2-9} ${(cy+hy)/2} ${hx-hipWidth+4} ${hy-8} L${hx-hipWidth+7} ${hy-8} L${cx-5} ${cy+4} Z`} fill={colors.shirtShade} opacity={.65}/>
  <Path d={`M${hx-hipWidth} ${hy-8} Q${hx} ${hy-5} ${hx+hipWidth} ${hy-8} L${hx+hipWidth} ${hy+5} Q${hx} ${hy+14} ${hx-hipWidth} ${hy+5} Z`} fill={colors.pants}/>
  {arm(pose.arms[1],1)}
  <Segment a={[x,y+10]} b={[cx,cy-9]} ra={4.4} rb={5.8} fill={colors.skinShade}/>
  <Ellipse cx={x} cy={y} rx={profile?10:11} ry={14} fill={colors.skin}/>
  <Path d={`M${x-10} ${y+1} Q${x-15} ${y-18} ${x+1} ${y-16} Q${x+13} ${y-16} ${x+10} ${y-4} Q${x+3} ${y-4} ${x-2} ${y-9} L${x-9} ${y+3}Z`} fill={colors.hair}/>
  {profile?<><Path d={`M${x+8} ${y-1} l5 4 -5 2`} fill={colors.skin}/><Circle cx={x+6} cy={y-1} r={.85} fill={colors.hair}/><Path d={`M${x+5} ${y+8} h4`} stroke={colors.skinShade} strokeWidth={.9}/></>:<><Circle cx={x-4.2} cy={y} r={.95} fill={colors.hair}/><Circle cx={x+4.2} cy={y} r={.95} fill={colors.hair}/><Path d={`M${x-3} ${y+7} Q${x} ${y+8} ${x+3} ${y+7}`} stroke={colors.skinShade} strokeWidth={.9} fill="none"/></>}
 </G>;
}
function configure(poseName:ExercisePose,other:ExercisePose,diagram:string):Pose {
 if(diagram==="chairRise"&&poseName==="standing")return sideStanding;
 if((diagram==="hipExtension"||diagram==="hipHinge"||diagram==="walk")&&(poseName==="standing"||poseName==="supportedStand")){
  return diagram==="hipExtension"?{...sideStanding,arms:[sideStanding.arms[0],[[81,53],[106,74],[135,76]]]}:sideStanding;
 }
 if(diagram==="weightShift"&&poseName==="supportedStand")return {...support,legs:POSES.sideStep.legs};
 if(diagram==="wallPlank"&&other==="wallPlank")return wallStart;
 return POSES[poseName];
}
function Stage({pose, supportType, label, heel, cue, tall=false}:{pose:Pose;supportType:string;label:string;heel?:boolean;cue?:string;tall?:boolean}){
 return <Svg width="100%" height={tall?320:254} viewBox="0 0 160 200" accessibilityLabel={label}>
  <Rect x={0} y={0} width={160} height={200} fill="#EAE5DA"/>
  {[20,40,60,80,100,120,140].map(n=><Line key={"v"+n} x1={n} y1={8} x2={n} y2={186} stroke="#DAD5C9" strokeWidth={.45}/>)}
  {[20,40,60,80,100,120,140,160,180].map(n=><Line key={"h"+n} x1={8} y1={n} x2={152} y2={n} stroke="#DAD5C9" strokeWidth={.45}/>)}
  <Ellipse cx={80} cy={188} rx={57} ry={4} fill="#C9C2B1" opacity={.55}/>
  <Line x1={8} x2={152} y1={186} y2={186} stroke="#928E81" strokeWidth={1}/>
  {supportType==="chair"&&<G><Path d="M45 83 V131 H91 M45 131 V185 M91 131 V185" stroke="#766B59" strokeWidth={4} fill="none" strokeLinecap="round"/><Rect x={43} y={83} width={8} height={45} rx={2} fill="#AC9473"/><Rect x={44} y={125} width={50} height={7} rx={2} fill="#AC9473"/></G>}
  {supportType==="wall"&&<G><Rect x={145} y={13} width={7} height={173} fill="#B7A990"/><Line x1={145} y1={13} x2={145} y2={186} stroke="#766B59" strokeWidth={1.5}/></G>}
  {supportType==="support"&&<G><Path d="M138 76 V186 M122 76 H150" stroke="#766B59" strokeWidth={4} fill="none" strokeLinecap="round"/><Rect x={122} y={71} width={28} height={5} rx={1} fill="#AC9473"/></G>}
  <Figure pose={pose} heel={heel}/>
  {cue==="breath"&&<G stroke="#A34A32" strokeWidth={1.5} fill="none"><Path d="M50 67 Q40 75 50 85 M46 80 L50 85 L43 85 M110 67 Q120 75 110 85 M114 80 L110 85 L117 85"/></G>}
  {cue==="ankleCircles"&&<Path d="M130 176 C146 165 152 181 139 185 M138 181 L139 185 L144 185" fill="none" stroke="#A34A32" strokeWidth={1.5}/>}
  {cue==="shoulderRoll"&&<Path d="M111 40 C123 33 127 50 116 55 M114 50 L116 55 L121 52" fill="none" stroke="#A34A32" strokeWidth={1.5}/>}
  <SvgText x={11} y={197} fontSize={5.2} fill="#6E756D">ESENIVO · HAREKET ATÖLYESİ</SvgText>
 </Svg>;
}
export function ExerciseHowTo({movement}:{movement:ExercisePlan}){
 const guide=getExerciseGuide(movement.name);
 const {width}=useResponsiveWidth();
 const wide=width>=1060;
 const [playing,setPlaying]=useState(false),[phase,setPhase]=useState(1);
 useEffect(()=>{if(!playing)return;const timer=setInterval(()=>setPhase(p=>(p+.035)%2),55);return ()=>clearInterval(timer);},[playing]);
 if(!guide)return <View><Text style={s.title}>Hareket rehberi</Text><Text style={s.stepText}>{movement.form}</Text></View>;
 const start=configure(guide.startPose,guide.endPose,guide.diagram),end=configure(guide.endPose,guide.startPose,guide.diagram);
 const t=phase<=1?phase:2-phase;
 // Eased slow demonstration, not an exercise timer.
 const eased=t*t*(3-2*t);
 return <View style={s.container}>
  <View style={s.heading}><Text style={s.title}>Hareket atölyesi</Text><Text style={s.note}>Görsel egzersiz rehberi</Text></View>
  <View style={[s.workbench,wide&&s.workbenchWide]}><View style={[s.visual,wide&&{flex:1.8}]}>
  <View style={s.frames}>
   <View style={s.frame}><Text style={s.frameLabel}>Başlangıç</Text><Stage pose={start} supportType={guide.support} label={movement.name+" başlangıç"} tall={wide}/></View>
   <View style={s.frame}><Text style={s.frameLabel}>{playing?"Yavaş gösterim":"Hareket"}</Text><Stage pose={mixPose(start,end,eased)} supportType={guide.support} label={movement.name+" hareket pozu"} heel={guide.endPose==="tiptoe"&&t>.75} cue={guide.diagram} tall={wide}/></View>
  </View>
  <View style={s.controls}><Pressable accessibilityRole="button" onPress={()=>{if(!playing)setPhase(0);setPlaying(v=>!v);}} style={s.play}><Text style={s.playText}>{playing?"Ⅱ  Duraklat":"▶  Yavaş gösterimi oynat"}</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>{setPlaying(false);setPhase(1);}} style={s.reset}><Text style={s.resetText}>Hareket pozu ↻</Text></Pressable></View>
  <Text style={s.note}>Eğitim amaçlı stilize çizim; hareket aralığı ve hızı kişiye göre değişebilir.</Text>
  </View><View style={[s.steps,wide&&{flex:1,minWidth:0}]}>{guide.steps.map((step,index)=><View key={step} style={s.step}><Text style={s.stepNumber}>{String(index+1).padStart(2,"0")}</Text><Text style={s.stepText}>{step}</Text></View>)}</View></View>
 </View>;
}
const s=StyleSheet.create({
 container:{width:"100%",gap:13},workbench:{gap:14},workbenchWide:{flexDirection:"row",alignItems:"flex-start",gap:22},visual:{gap:10,minWidth:0},heading:{gap:3},title:{color:"#192D39",fontSize:24,fontFamily:Platform.OS==="web"?"Georgia":Platform.OS==="ios"?"Georgia":"serif"},note:{color:"#5A655E",fontSize:12,lineHeight:18},frames:{flexDirection:"row",gap:8},frame:{flex:1,minWidth:0,borderWidth:1,borderColor:"#D9D3C7",backgroundColor:"#EAE5DA"},frameLabel:{backgroundColor:"#FFFDFA",color:"#192D39",fontSize:12,fontWeight:"700",padding:10},controls:{flexDirection:"row",flexWrap:"wrap",gap:8},play:{backgroundColor:"#192D39",padding:13,flexGrow:1,alignItems:"center"},playText:{color:"#FFF9EE",fontSize:13,fontWeight:"700"},reset:{borderWidth:1,borderColor:"#192D39",padding:12,alignItems:"center"},resetText:{color:"#192D39",fontSize:12,fontWeight:"700"},steps:{gap:0,borderTopWidth:1,borderColor:"#D9D3C7"},step:{flexDirection:"row",alignItems:"flex-start",gap:14,paddingVertical:13,borderBottomWidth:1,borderColor:"#D9D3C7"},stepNumber:{fontFamily:Platform.OS==="web"?"Georgia":"serif",fontSize:22,color:"#9E492F",minWidth:30},stepText:{flex:1,color:"#37494C",fontSize:14,lineHeight:22}
});
