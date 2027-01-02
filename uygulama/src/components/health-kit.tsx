import { AppText as Text } from "./accessibility";
import React from "react";
import {StyleSheet, type TextInputProps} from "react-native";
import {View, Pressable, TextInput, ScrollView} from "./indigo-primitives";
import {router} from "expo-router";
import {AppHeader,AppIcon,AppScreen,theme} from "./app-ui";
export function HealthPage({title,subtitle,children}:{title:string;subtitle?:string;children:React.ReactNode}){
 return <AppScreen edges={["top","left","right"]}><ScrollView contentContainerStyle={h.page} keyboardShouldPersistTaps="handled"><Pressable accessibilityRole="button" onPress={()=>router.canGoBack()?router.back():router.replace("/")} style={h.back}><AppIcon name="back" color={theme.white}/><Text style={h.backText}>Geri</Text></Pressable><AppHeader title={title} subtitle={subtitle}/>{children}</ScrollView></AppScreen>;
}
export function Action({label,onPress,secondary=false,disabled=false,danger=false}:{label:string;onPress:()=>void;secondary?:boolean;disabled?:boolean;danger?:boolean}){
 return <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} accessibilityState={{disabled}} style={({pressed})=>[h.button,secondary&&h.secondary,danger&&h.danger,disabled&&{opacity:.5},pressed&&!disabled&&{opacity:.80}]}><Text style={[h.buttonText,secondary&&h.darkText]}>{label}</Text></Pressable>;
}
export function Field({label,...props}:TextInputProps&{label:string}){
 return <View style={{gap:5}}><Text style={h.label}>{label}</Text><TextInput {...props} accessibilityLabel={label} placeholderTextColor="#617970" style={[h.input,props.multiline&&{minHeight:80,textAlignVertical:"top"},props.style]}/></View>;
}
export const h=StyleSheet.create({page:{width:"100%",maxWidth:1160,alignSelf:"center",padding:20,paddingBottom:36,gap:16},back:{alignSelf:"flex-start",flexDirection:"row",alignItems:"center",gap:5,minHeight:44,paddingHorizontal:4,paddingVertical:8},backText:{color:theme.white,fontWeight:"700",fontSize:14},button:{minHeight:48,alignItems:"center",justifyContent:"center",borderRadius:16,backgroundColor:theme.dark,paddingHorizontal:14,paddingVertical:12},buttonText:{color:theme.white,fontSize:14,fontWeight:"800",textAlign:"center"},secondary:{backgroundColor:"#E1EEE7",borderWidth:1,borderColor:"#BCD2C8"},darkText:{color:theme.ink},danger:{backgroundColor:"#A13B39"},label:{color:theme.ink,fontSize:14,fontWeight:"700"},input:{paddingHorizontal:12,paddingVertical:12,minHeight:48,borderRadius:14,borderWidth:1,borderColor:theme.line,backgroundColor:"#FEFFFD",fontSize:15,color:theme.ink},title:{fontSize:19,fontWeight:"800",color:theme.ink},copy:{fontSize:14,lineHeight:21,color:theme.sub},footer:{fontSize:12,lineHeight:18,color:theme.muted},gap:{gap:12},row:{flexDirection:"row",alignItems:"center",gap:9,flexWrap:"wrap"},item:{backgroundColor:"#F8FDF9",borderRadius:14,padding:12,gap:7,borderWidth:1,borderColor:theme.line}});
