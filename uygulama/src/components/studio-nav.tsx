import React from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
import { router, usePathname } from "expo-router";
import { useResponsiveWidth } from "../hooks/use-responsive-width";

const links=[["/","Genel bakış"],["/egitim","Eğitim"],["/aktivite","Hareket"],["/beslenme","Beslenme"],["/kalori","Enerji hesabı"],["/sor","Asistan"]] as const;
export function StudioNav(){
 const {width}=useResponsiveWidth();
 const path=usePathname();
 if(Platform.OS!=="web"||width<930)return null;
 return <View style={s.bar}><View style={s.inner}>
  <Pressable accessibilityRole="link" onPress={()=>router.push("/")} style={s.brand}><View style={s.mark}><Text style={s.markText}>İY</Text></View><Text style={s.name}>iyi yaşam.</Text></Pressable>
  <View style={s.links}>{links.map(([href,label])=><Pressable key={href} accessibilityRole="link" accessibilityState={{selected:path===href}} onPress={()=>router.push(href)} style={[s.link,path===href&&s.active]}><Text style={[s.text,path===href&&s.current]}>{label}</Text></Pressable>)}</View>
  <Pressable accessibilityRole="link" onPress={()=>router.push("/account")} style={s.account}><Text style={s.accountText}>Hesabım ↗</Text></Pressable>
 </View></View>;
}
const s=StyleSheet.create({bar:{backgroundColor:"#F5F1E8",borderBottomWidth:1,borderColor:"#D9D3C7"},inner:{width:"100%",maxWidth:1440,alignSelf:"center",paddingHorizontal:32,height:73,flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:14},brand:{flexDirection:"row",alignItems:"center",gap:9},mark:{height:34,width:34,backgroundColor:"#192D39",justifyContent:"center",alignItems:"center"},markText:{fontSize:12,fontWeight:"700",color:"#FFF9EE"},name:{fontFamily:"Georgia",fontSize:25,color:"#192D39",letterSpacing:-1.2},links:{flexDirection:"row",gap:17,alignItems:"center"},link:{paddingVertical:24,borderBottomWidth:2,borderColor:"transparent"},active:{borderColor:"#9E492F"},text:{color:"#56635D",fontSize:13,fontWeight:"600"},current:{color:"#192D39",fontWeight:"700"},account:{padding:10,borderWidth:1,borderColor:"#192D39"},accountText:{fontSize:12,color:"#192D39",fontWeight:"700"}});
