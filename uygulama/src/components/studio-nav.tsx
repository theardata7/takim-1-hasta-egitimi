import { AppText as Text } from "./accessibility";
import React from "react";
import {StyleSheet} from "react-native";
import {View, Pressable,SafeAreaView} from "./indigo-primitives";
import { router, usePathname } from "expo-router";
import { AppIcon, type IconName } from "./app-ui";
import {useIndigo} from "./indigo-theme";
const tabs:[{route:"/";label:string;icon:IconName},{route:"/aktivite";label:string;icon:IconName},{route:"/istatistik";label:string;icon:IconName},{route:"/sor";label:string;icon:IconName},{route:"/profil";label:string;icon:IconName}]=[
 {route:"/",label:"Ana sayfa",icon:"home"},{route:"/aktivite",label:"Hareket",icon:"activity"},
 {route:"/istatistik",label:"Verilerim",icon:"stats"},{route:"/sor",label:"Asistan",icon:"chat"},
 {route:"/profil",label:"Profil",icon:"profile"}
];
export function StudioNav(){
 const path=usePathname();
 const {palette}=useIndigo();
 // Deep settings and education are still reached from the app, with back navigation.
 if(path==="/auth"||path==="/admin"||path==="/admin-content")return null;
 const active=["/eczaneler","/saglik-kuruluslari","/saglik-merkezi","/vucut-haritasi","/tahlil"].includes(path)?"/":path==="/sesli-asistan"?"/sor":path==="/egitim"||path==="/egitim-detay"?"/":path==="/account"?"/profil":path==="/tansiyon"||path==="/su-takibi"||path==="/ilaclarim"||path==="/beslenme"||path==="/kalori"||path==="/tarifler"||path==="/yemek-hazirlama"?"/istatistik":path;
 return <SafeAreaView edges={["bottom"]} style={[s.safe,{backgroundColor:palette.nav,borderTopColor:palette.border}]}><View style={[s.dock,{backgroundColor:palette.nav,borderColor:palette.border}]}>{tabs.map(tab=>{
  const current=active===tab.route;
  return <Pressable key={tab.route} accessibilityRole="tab" accessibilityLabel={tab.label} accessibilityState={{selected:current}} onPress={()=>{if(path!==tab.route)router.navigate(tab.route);}} style={({pressed})=>[s.tab,current&&{backgroundColor:palette.navActive},pressed&&{opacity:.8}]}><AppIcon name={tab.icon} size={21} color={current?palette.primary:palette.muted}/><Text numberOfLines={1} style={[s.label,{color:current?palette.primary:palette.muted}]}>{tab.label}</Text></Pressable>;
 })}</View></SafeAreaView>;
}
const s=StyleSheet.create({safe:{borderTopWidth:1,paddingHorizontal:12,paddingTop:5,paddingBottom:5},dock:{width:"100%",maxWidth:620,alignSelf:"center",flexDirection:"row",gap:4,padding:3,borderRadius:26},tab:{flex:1,alignItems:"center",justifyContent:"center",minHeight:60,borderRadius:20,gap:4,paddingHorizontal:2},label:{fontSize:11,fontWeight:"700"}});
