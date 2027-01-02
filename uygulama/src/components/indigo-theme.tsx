import React,{createContext,useContext,useEffect,useMemo,useRef,useState} from "react";
import {useColorScheme} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {palettes,type Mode} from "../constants/indigo-palette.cjs";
export type ThemePreference = Mode|"system";
const key="@esenivo/indigo-theme-v1";
const Context=createContext({mode:"light" as Mode,preference:"light" as ThemePreference,palette:palettes.light,setPreference:(_:ThemePreference)=>{}});
export const SurfaceContext=createContext<string|null>(null);
export const useIndigo=()=>useContext(Context);
export function IndigoProvider({children}:{children:React.ReactNode}){
 const system=useColorScheme();
 const [preference,set]=useState<ThemePreference>("light");
 const changed=useRef(false);
 useEffect(()=>{let active=true;void AsyncStorage.getItem(key).then(v=>{if(active&&!changed.current&&(v==="light"||v==="dark"||v==="system"))set(v);}).catch(()=>{});return()=>{active=false;};},[]);
 const mode=preference==="system"?(system==="dark"?"dark":"light"):preference;
 const value=useMemo(()=>({mode,preference,palette:palettes[mode],setPreference:(next:ThemePreference)=>{changed.current=true;set(next);void AsyncStorage.setItem(key,next).catch(()=>{});}}),[mode,preference]);
 return <Context.Provider value={value}><SurfaceContext.Provider value={value.palette.page}>{children}</SurfaceContext.Provider></Context.Provider>;
}
