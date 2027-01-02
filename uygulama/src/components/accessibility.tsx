import React,{createContext,useContext,useEffect,useState} from "react";
import {StyleSheet,type TextProps} from "react-native";
import {Text as NativeText} from "./indigo-primitives";
import AsyncStorage from "@react-native-async-storage/async-storage";
type Settings={large:boolean;contrast:boolean;readAloud:boolean};
const defaults:Settings={large:false,contrast:false,readAloud:false};
const Context=createContext<{settings:Settings;update:(value:Partial<Settings>)=>void}>({settings:defaults,update:()=>{}});
const key="@iyi-yasam/accessibility-v1";
export function AccessibilityProvider({children}:{children:React.ReactNode}){
 const [settings,setSettings]=useState(defaults);
 useEffect(()=>{let active=true;void AsyncStorage.getItem(key).then(v=>{if(active&&v){const data=JSON.parse(v);setSettings({large:data.large===true,contrast:data.contrast===true,readAloud:data.readAloud===true});}}).catch(()=>{});return()=>{active=false;};},[]);
 function update(value:Partial<Settings>){const next={...settings,...value};setSettings(next);void AsyncStorage.setItem(key,JSON.stringify(next)).catch(()=>{});}
 return <Context.Provider value={{settings,update}}>{children}</Context.Provider>;
}
export const useAccessibility=()=>useContext(Context);
function contrastColor(color:unknown){
 if(typeof color!=="string"||!/^#[0-9a-f]{6}$/i.test(color))return color;
 const r=parseInt(color.slice(1,3),16),g=parseInt(color.slice(3,5),16),b=parseInt(color.slice(5,7),16);
 return (r*.299+g*.587+b*.114)>155?"#FFFFFF":"#061B1E";
}
export function AppText({style,...props}:TextProps){
 const {settings}=useAccessibility();
 if(!settings.large&&!settings.contrast)return <NativeText {...props} style={style}/>;
 const flattened=StyleSheet.flatten(style)||{};
 const size=settings.large&&typeof flattened.fontSize==="number"?Math.round(flattened.fontSize*1.2):undefined;
 const line=settings.large&&typeof flattened.lineHeight==="number"?Math.round(flattened.lineHeight*1.2):undefined;
 const color=settings.contrast&&typeof flattened.color==="string"?contrastColor(flattened.color) as string:undefined;
 return <NativeText {...props} style={[style,size?{fontSize:size}:null,line?{lineHeight:line}:null,color?{color}:null]}/>;
}
