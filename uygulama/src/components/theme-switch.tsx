import React from "react";
import {StyleSheet} from "react-native";
import {View,Pressable,Text} from "./indigo-primitives";
import {useIndigo,type ThemePreference} from "./indigo-theme";
export function ThemeToggle(){
 const {mode,palette,setPreference}=useIndigo();
 return <Pressable accessibilityRole="button" accessibilityLabel={mode==="light"?"Koyu temaya geç":"Açık temaya geç"} onPress={()=>setPreference(mode==="light"?"dark":"light")} style={[s.toggle,{backgroundColor:palette.raised,borderColor:palette.border}]}><Text style={{fontSize:21,color:palette.text}}>{mode==="light"?"☾":"☀"}</Text></Pressable>;
}
export function ThemePreferences(){
 const {preference,palette,setPreference}=useIndigo();
 const options: {key:ThemePreference;label:string}[]=[{key:"light",label:"☀ Açık"},{key:"dark",label:"☾ Koyu"},{key:"system",label:"◐ Sistem"}];
 return <View style={s.group}>{options.map(o=><Pressable key={o.key} accessibilityRole="radio" accessibilityState={{checked:o.key===preference}} onPress={()=>setPreference(o.key)} style={[s.option,{backgroundColor:o.key===preference?palette.navActive:palette.raised,borderColor:o.key===preference?palette.primary:palette.border}]}><Text style={{fontWeight:"700",fontSize:13,color:palette.text}}>{o.label}</Text></Pressable>)}</View>;
}
const s=StyleSheet.create({toggle:{width:44,height:44,borderRadius:16,borderWidth:1,alignItems:"center",justifyContent:"center"},group:{flexDirection:"row",gap:8,flexWrap:"wrap"},option:{minHeight:48,flexGrow:1,borderWidth:1,borderRadius:14,alignItems:"center",justifyContent:"center",padding:10}});
