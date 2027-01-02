import React, { useEffect, useState } from "react";
import {StyleSheet} from "react-native";
import {Pressable, View} from "./indigo-primitives";
import { AppText as Text } from "./accessibility";
import { BodyStage } from "./body-stage";
import { getExerciseMuscles } from "../data/exercise-muscles.cjs";


export function ExerciseModel3D({movementName,zoom=1,tall=false}:{movementName:string;zoom?:number;tall?:boolean}) {
 const [angle,setAngle]=useState(0);
 const [rotating,setRotating]=useState(false);
 const {muscles,focus}=getExerciseMuscles(movementName);
 useEffect(()=>{
   if(!rotating)return;
   const timer=setInterval(()=>setAngle(v=>(v+10)%360),180);
   return ()=>clearInterval(timer);
 },[rotating]);

 function turn(value:number){setRotating(false);setAngle((value+360)%360);}
 return <View style={s.container}>
  <View style={s.header}><View style={{flex:1}}><Text style={s.title}>Döndürülebilir 3B model</Text><Text style={s.focus}>{focus}</Text></View><Text style={s.angle}>{angle}°</Text></View>
  <BodyStage angle={angle} onAngle={turn} zoom={zoom} muscles={muscles} height={tall?500:340} label={movementName+" için döndürülebilir eğitim modeli"}/>
  <View style={s.controls}>
   <Pressable accessibilityRole="button" accessibilityLabel="Sola döndür" onPress={()=>turn(angle-30)} style={s.button}><Text style={s.buttonText}>−30°</Text></Pressable>
   <Pressable accessibilityRole="button" accessibilityState={{selected:rotating}} onPress={()=>setRotating(v=>!v)} style={s.play}><Text style={s.playText}>{rotating?"Durdur":"Otomatik döndür"}</Text></Pressable>
   <Pressable accessibilityRole="button" accessibilityLabel="Sağa döndür" onPress={()=>turn(angle+30)} style={s.button}><Text style={s.buttonText}>+30°</Text></Pressable>
  </View>
  <View style={s.controls}>
   <Pressable accessibilityRole="button" accessibilityState={{selected:angle===0}} onPress={()=>turn(0)} style={[s.secondary,angle===0&&s.selected]}><Text style={s.secondaryText}>Ön</Text></Pressable>
   <Pressable accessibilityRole="button" accessibilityState={{selected:angle===90}} onPress={()=>turn(90)} style={[s.secondary,angle===90&&s.selected]}><Text style={s.secondaryText}>Yan</Text></Pressable>
   <Pressable accessibilityRole="button" accessibilityState={{selected:angle===180}} onPress={()=>turn(180)} style={[s.secondary,angle===180&&s.selected]}><Text style={s.secondaryText}>Arka</Text></Pressable>
  </View>
  <Text style={s.note}>Modeli kaydırarak döndürebilirsin. Turuncu bölgeler hedef kasları yaklaşık gösterir. Model, gerçekçi tıbbi tarama değil, 3B eğitim mankenidir; ayrıntılı kas haritası için Atlas görünümünü aç.</Text>
 </View>;
}
const s=StyleSheet.create({container:{backgroundColor:"#12383D",borderRadius:20,padding:13},header:{flexDirection:"row",alignItems:"center",gap:8,marginBottom:8},title:{fontSize:15,fontWeight:"800",color:"#EAF5F1"},focus:{fontSize:13,color:"#BDDCD3",marginTop:3},angle:{fontSize:16,fontWeight:"800",color:"#B5E5D6"},stage:{borderRadius:0,overflow:"hidden",backgroundColor:"#EAE5DA"},controls:{flexDirection:"row",alignItems:"center",justifyContent:"center",gap:7,flexWrap:"wrap",marginTop:10},button:{minHeight:44,justifyContent:"center",backgroundColor:"#316863",paddingVertical:10,paddingHorizontal:12,borderRadius:10},buttonText:{color:"#FFF",fontWeight:"800",fontSize:12},play:{minHeight:44,justifyContent:"center",backgroundColor:"#B5E5D6",paddingVertical:10,paddingHorizontal:12,borderRadius:10},playText:{color:"#192D39",fontWeight:"800",fontSize:12},secondary:{minHeight:44,justifyContent:"center",backgroundColor:"#23514E",paddingHorizontal:14,paddingVertical:9,borderRadius:9},secondaryText:{color:"#E5F0EC",fontWeight:"700",fontSize:11},selected:{borderWidth:1,borderColor:"#B5E5D6"},note:{fontSize:12,color:"#CEE3DA",lineHeight:19,marginTop:12}});
