import { AppText as Text } from "./accessibility";
import React from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { router, usePathname } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppIcon, theme, type IconName } from "./app-ui";
const tabs:[{route:"/";label:string;icon:IconName},{route:"/aktivite";label:string;icon:IconName},{route:"/istatistik";label:string;icon:IconName},{route:"/sor";label:string;icon:IconName},{route:"/profil";label:string;icon:IconName}]=[
 {route:"/",label:"Ana sayfa",icon:"home"},{route:"/aktivite",label:"Hareket",icon:"activity"},
 {route:"/istatistik",label:"Verilerim",icon:"stats"},{route:"/sor",label:"Asistan",icon:"chat"},
 {route:"/profil",label:"Profil",icon:"profile"}
];
export function StudioNav(){
 const path=usePathname();
 // Deep settings and education are still reached from the app, with back navigation.
 if(path==="/auth"||path==="/admin"||path==="/admin-content")return null;
 const active=["/eczaneler","/saglik-kuruluslari","/saglik-merkezi","/vucut-haritasi","/tahlil","/sesli-asistan"].includes(path)?"/":path==="/account"||path==="/egitim"||path==="/egitim-detay"?"/profil":path==="/tansiyon"||path==="/su-takibi"||path==="/ilaclarim"||path==="/beslenme"||path==="/kalori"||path==="/tarifler"||path==="/yemek-hazirlama"?"/istatistik":path;
 return <SafeAreaView edges={["bottom"]} style={s.safe}><View style={s.dock}>{tabs.map(tab=>{
  const current=active===tab.route;
  return <Pressable key={tab.route} accessibilityRole="tab" accessibilityLabel={tab.label} accessibilityState={{selected:current}} onPress={()=>{if(path!==tab.route)router.navigate(tab.route);}} style={({pressed})=>[s.tab,current&&s.active,pressed&&{opacity:.8}]}><AppIcon name={tab.icon} size={21} color={current?theme.ink:"#D8EEE6"}/><Text numberOfLines={1} style={[s.label,current&&s.activeLabel]}>{tab.label}</Text></Pressable>;
 })}</View></SafeAreaView>;
}
const s=StyleSheet.create({safe:{backgroundColor:"#102F35",borderTopWidth:1,borderTopColor:"#45696A",paddingHorizontal:12,paddingTop:7,paddingBottom:7},dock:{width:"100%",maxWidth:560,alignSelf:"center",flexDirection:"row",gap:4,backgroundColor:"#071F24",padding:5,borderRadius:34,borderWidth:1,borderColor:"#547578"},tab:{flex:1,alignItems:"center",justifyContent:"center",minHeight:54,borderRadius:28,gap:4,paddingHorizontal:2},active:{backgroundColor:"#D9F3E6"},label:{color:"#C0DAD2",fontSize:11,fontWeight:"600"},activeLabel:{color:theme.ink,fontWeight:"700"}});
