import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Ellipse, Line, Polygon } from "react-native-svg";
import { getExerciseMuscles } from "../data/exercise-muscles.cjs";

type Part = { id: string; x: number; y: number; z: number; rx: number; ry: number; rz: number };
const PARTS: Part[] = [
 {id:"head",x:0,y:-105,z:0,rx:17,ry:21,rz:16},
 {id:"chest",x:0,y:-48,z:0,rx:38,ry:46,rz:21},
 {id:"core",x:0,y:7,z:0,rx:27,ry:31,rz:18},
 {id:"shoulders",x:-48,y:-60,z:0,rx:16,ry:17,rz:16},
 {id:"rearShoulders",x:48,y:-60,z:0,rx:16,ry:17,rz:16},
 {id:"biceps",x:-54,y:-25,z:0,rx:13,ry:29,rz:13},
 {id:"triceps",x:54,y:-25,z:0,rx:13,ry:29,rz:13},
 {id:"forearms",x:-61,y:27,z:0,rx:11,ry:27,rz:11},
 {id:"forearms",x:61,y:27,z:0,rx:11,ry:27,rz:11},
 {id:"glutes",x:0,y:48,z:0,rx:29,ry:21,rz:19},
 {id:"quadriceps",x:-17,y:92,z:0,rx:16,ry:42,rz:15},
 {id:"quadriceps",x:17,y:92,z:0,rx:16,ry:42,rz:15},
 {id:"calves",x:-18,y:164,z:0,rx:12,ry:33,rz:12},
 {id:"calves",x:18,y:164,z:0,rx:12,ry:33,rz:12},
];
const FRONT = new Set(["chest","core","shoulders","biceps","forearms","quadriceps"]);
const BACK = new Set(["trapezius","rearShoulders","triceps","lats","backCore","glutes","hamstrings","calves"]);
export function ExerciseModel3D({movementName}:{movementName:string}) {
 const [angle,setAngle]=useState(0);
 const {muscles,focus}=getExerciseMuscles(movementName);
 const active: Set<string>=new Set(muscles);
 const rad=angle*Math.PI/180;
 const parts=useMemo(()=>PARTS.map((p,i)=>{
  const depth=p.x*Math.sin(rad)+p.z*Math.cos(rad);
  const px=p.x*Math.cos(rad)-p.z*Math.sin(rad);
  const scale=350/(350-depth);
  const front=Math.cos(rad)>=0;
  const highlight=active.has(p.id)||(front&&p.id==="chest"&&active.has("chest"))||(!front&&p.id==="chest"&&(active.has("lats")||active.has("trapezius")||active.has("backCore")))||(p.id==="core"&&active.has(front?"core":"backCore"))||(p.id==="quadriceps"&&active.has(front?"quadriceps":"hamstrings"))||(p.id==="calves"&&active.has(front?"shins":"calves"))||(p.id==="shoulders"&&active.has(front?"shoulders":"rearShoulders"))||(p.id==="rearShoulders"&&active.has(front?"shoulders":"rearShoulders"))||(p.id==="biceps"&&active.has(front?"biceps":"triceps"))||(p.id==="triceps"&&active.has(front?"biceps":"triceps"));
  return {...p,i,depth,cx:150+px*scale,cy:152+p.y*scale,rx2:Math.max(3,Math.sqrt(Math.pow(p.rx*Math.cos(rad),2)+Math.pow(p.rz*Math.sin(rad),2))*scale),ry2:p.ry*scale,highlight};
 }).sort((a,b)=>a.depth-b.depth),[rad,active]);
 return <View style={styles.container}>
  <Text style={styles.eyebrow}>ETKİLEŞİMLİ 3B ANATOMİ ÖNİZLEMESİ</Text>
  <Text style={styles.title}>{focus}</Text>
  <Svg width="100%" height={390} viewBox="0 0 300 390" accessibilityLabel={movementName+" için döndürülebilir şematik vücut modeli"}>
   <Ellipse cx="150" cy="365" rx="75" ry="10" fill="#D7E6E8"/>
   {parts.map(p=><Ellipse key={p.i} cx={p.cx} cy={p.cy} rx={p.rx2} ry={p.ry2} fill={p.highlight?"#F97373":"#8DAFB9"} stroke={p.highlight?"#C24150":"#557F8D"} strokeWidth={1.5}/>)}
  </Svg>
  <View style={styles.controls}>
   <Pressable accessibilityRole="button" onPress={()=>setAngle(a=>(a-30+360)%360)} style={styles.button}><Text style={styles.buttonText}>↶ 30°</Text></Pressable>
   <Text style={styles.angle}>{angle}°</Text>
   <Pressable accessibilityRole="button" onPress={()=>setAngle(a=>(a+30)%360)} style={styles.button}><Text style={styles.buttonText}>30° ↷</Text></Pressable>
  </View>
  <View style={styles.controls}>
   <Pressable accessibilityRole="button" onPress={()=>setAngle(0)} style={styles.secondary}><Text style={styles.secondaryText}>Ön görünüş</Text></Pressable>
   <Pressable accessibilityRole="button" onPress={()=>setAngle(180)} style={styles.secondary}><Text style={styles.secondaryText}>Arka görünüş</Text></Pressable>
  </View>
  <Text style={styles.note}>Bu, 3B koordinatlardan oluşturulan basitleştirilmiş bir anatomi modelidir; tıbbi doğrulukta kas atlası veya gerçekçi insan taraması değildir. Kırmızı bölgeler yaklaşık hedef kasları gösterir.</Text>
 </View>;
}
const styles=StyleSheet.create({container:{backgroundColor:"#F0FAFA",borderRadius:20,padding:16,marginVertical:12,borderWidth:1,borderColor:"#C8E6E7"},eyebrow:{fontSize:10,letterSpacing:1.2,fontWeight:"900",color:"#0F766E"},title:{fontSize:19,fontWeight:"800",color:"#134E4A",marginTop:6},controls:{flexDirection:"row",alignItems:"center",justifyContent:"center",gap:12,marginTop:10},button:{backgroundColor:"#0F766E",paddingVertical:11,paddingHorizontal:20,borderRadius:12},buttonText:{color:"#FFFFFF",fontWeight:"800"},angle:{minWidth:48,textAlign:"center",fontWeight:"800",color:"#134E4A"},secondary:{backgroundColor:"#D4F4F0",padding:10,borderRadius:10},secondaryText:{color:"#115E59",fontWeight:"700"},note:{fontSize:11,color:"#64748B",lineHeight:17,marginTop:14}});
