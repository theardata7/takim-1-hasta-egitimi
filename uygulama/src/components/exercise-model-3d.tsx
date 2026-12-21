import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Ellipse, Path } from "react-native-svg";
import { getExerciseMuscles } from "../data/exercise-muscles.cjs";
import { projectBody } from "../data/body-mesh.cjs";

export function ExerciseModel3D({movementName,zoom=1,tall=false}:{movementName:string;zoom?:number;tall?:boolean}) {
 const [angle,setAngle]=useState(0);
 const [rotating,setRotating]=useState(false);
 const {muscles,focus}=getExerciseMuscles(movementName);
 useEffect(()=>{
   if(!rotating)return;
   const timer=setInterval(()=>setAngle(v=>(v+10)%360),150);
   return ()=>clearInterval(timer);
 },[rotating]);
 const faces=useMemo(()=>projectBody(angle,muscles,zoom),[angle,muscles,zoom]);
 function turn(value:number){setRotating(false);setAngle((value+360)%360);}
 return <View style={s.container}>
  <View style={s.header}><View style={{flex:1}}><Text style={s.title}>Döndürülebilir 3B model</Text><Text style={s.focus}>{focus}</Text></View><Text style={s.angle}>{angle}°</Text></View>
  <View style={s.stage}><Svg width="100%" height={tall?500:340} viewBox="0 0 300 330" accessibilityLabel={movementName+" için döndürülebilir eğitim modeli"}>
   <Ellipse cx="150" cy="310" rx="55" ry="8" fill="#091D1D" opacity={.4}/>
   {faces.map(f=><Path key={f.key} d={f.path} fill={f.fill} stroke={f.fill} strokeWidth={.5}/>)}
  </Svg></View>
  <View style={s.controls}>
   <Pressable accessibilityRole="button" accessibilityLabel="Sola döndür" onPress={()=>turn(angle-30)} style={s.button}><Text style={s.buttonText}>−30°</Text></Pressable>
   <Pressable accessibilityRole="button" accessibilityState={{selected:rotating}} onPress={()=>setRotating(v=>!v)} style={s.play}><Text style={s.playText}>{rotating?"Durdur":"Otomatik döndür"}</Text></Pressable>
   <Pressable accessibilityRole="button" accessibilityLabel="Sağa döndür" onPress={()=>turn(angle+30)} style={s.button}><Text style={s.buttonText}>+30°</Text></Pressable>
  </View>
  <View style={s.controls}>
   <Pressable accessibilityRole="button" onPress={()=>turn(0)} style={s.secondary}><Text style={s.secondaryText}>Ön</Text></Pressable>
   <Pressable accessibilityRole="button" onPress={()=>turn(90)} style={s.secondary}><Text style={s.secondaryText}>Yan</Text></Pressable>
   <Pressable accessibilityRole="button" onPress={()=>turn(180)} style={s.secondary}><Text style={s.secondaryText}>Arka</Text></Pressable>
  </View>
  <Text style={s.note}>Kırmızı bölgeler hedef kasları yaklaşık gösterir. Model, gerçekçi tıbbi tarama değil, 3B eğitim mankenidir; ayrıntılı kas haritası için Atlas görünümünü aç.</Text>
 </View>;
}
const s=StyleSheet.create({container:{backgroundColor:"#142E34",borderRadius:19,padding:13},header:{flexDirection:"row",alignItems:"center",gap:8,marginBottom:8},title:{fontSize:15,fontWeight:"800",color:"#EAF5F1"},focus:{fontSize:11,color:"#A8CFC3",marginTop:3},angle:{fontSize:16,fontWeight:"800",color:"#BCEBDA"},stage:{borderRadius:14,overflow:"hidden",backgroundColor:"#203F43"},controls:{flexDirection:"row",alignItems:"center",justifyContent:"center",gap:7,flexWrap:"wrap",marginTop:10},button:{backgroundColor:"#2F6E62",paddingVertical:10,paddingHorizontal:12,borderRadius:10},buttonText:{color:"#FFF",fontWeight:"800",fontSize:12},play:{backgroundColor:"#C7EACD",paddingVertical:10,paddingHorizontal:12,borderRadius:10},playText:{color:"#1D5144",fontWeight:"800",fontSize:12},secondary:{backgroundColor:"#305157",paddingHorizontal:14,paddingVertical:9,borderRadius:9},secondaryText:{color:"#E5F0EC",fontWeight:"700",fontSize:11},note:{fontSize:10,color:"#BBCDC8",lineHeight:16,marginTop:12}});
