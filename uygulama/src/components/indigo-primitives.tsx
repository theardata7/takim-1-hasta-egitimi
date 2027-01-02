// Theme-aware native components. Preserve native props, accessibility and refs.
import React,{forwardRef,useContext} from "react";
import {View as NV,Text as NT,Pressable as NP,ScrollView as NS,TextInput as NI,StatusBar as NB,StyleSheet,type ViewStyle,type TextStyle} from "react-native";
import {SafeAreaView as NA} from "react-native-safe-area-context";
import {useIndigo,SurfaceContext} from "./indigo-theme";
import {paletteColor,type Mode} from "../constants/indigo-palette.cjs";
type AnyStyle=ViewStyle&TextStyle;
const borderKeys=["borderColor","borderTopColor","borderBottomColor","borderLeftColor","borderRightColor","borderStartColor","borderEndColor"] as const;
function transform(style:unknown,mode:Mode,parent:string){
 const flat=StyleSheet.flatten(style as AnyStyle)||{};
 const out={...flat};
 if(typeof flat.backgroundColor==="string")out.backgroundColor=paletteColor(flat.backgroundColor,mode,"background");
 const bg=typeof out.backgroundColor==="string"&&out.backgroundColor!=="transparent"?out.backgroundColor:parent;
 if(typeof flat.color==="string")out.color=paletteColor(flat.color,mode,"foreground",bg);
 for(const k of borderKeys)if(typeof flat[k]==="string")out[k]=paletteColor(flat[k],mode,"border");
 if(typeof flat.shadowColor==="string")out.shadowColor=paletteColor(flat.shadowColor,mode,"shadow");
 return {out,bg};
}
function useSurface(){const {mode,palette}=useIndigo();const parent=useContext(SurfaceContext)||palette.page;return {mode,palette,parent};}
export function useIndigoColor(color:string){const {mode,parent}=useSurface();return paletteColor(color,mode,"foreground",parent);}
export const View=forwardRef<React.ComponentRef<typeof NV>,React.ComponentProps<typeof NV>>(function IndigoView({style,children,...props},ref){
 const {mode,parent}=useSurface();const {out,bg}=transform(style,mode,parent);
 return <NV {...props} ref={ref} style={out}><SurfaceContext.Provider value={bg}>{children}</SurfaceContext.Provider></NV>;
});
export const SafeAreaView=forwardRef<React.ComponentRef<typeof NA>,React.ComponentProps<typeof NA>>(function IndigoSafeArea({style,children,...props},ref){
 const {mode,parent}=useSurface();const {out,bg}=transform(style,mode,parent);
 return <NA {...props} ref={ref} style={out}><SurfaceContext.Provider value={bg}>{children}</SurfaceContext.Provider></NA>;
});
export const Text=forwardRef<React.ComponentRef<typeof NT>,React.ComponentProps<typeof NT>>(function IndigoText({style,children,...props},ref){
 const {mode,parent,palette}=useSurface();const {out,bg}=transform(style,mode,parent);
 if(!out.color)out.color=paletteColor(palette.text,mode,"foreground",bg);
 return <NT {...props} ref={ref} style={out}><SurfaceContext.Provider value={bg}>{children}</SurfaceContext.Provider></NT>;
});
export const Pressable=forwardRef<React.ComponentRef<typeof NP>,React.ComponentProps<typeof NP>>(function IndigoPressable({style,children,...props},ref){
 const {mode,parent}=useSurface();
 const base=transform(typeof style==="function"?style({pressed:false}):style,mode,parent);
 return <NP {...props} ref={ref} style={typeof style==="function"?state=>transform(style(state),mode,parent).out:base.out}>{typeof children==="function"?state=><SurfaceContext.Provider value={base.bg}>{children(state)}</SurfaceContext.Provider>:<SurfaceContext.Provider value={base.bg}>{children}</SurfaceContext.Provider>}</NP>;
});
export const ScrollView=forwardRef<React.ComponentRef<typeof NS>,React.ComponentProps<typeof NS>>(function IndigoScrollView({style,contentContainerStyle,children,...props},ref){
 const {mode,parent}=useSurface();const frame=transform(style,mode,parent),content=transform(contentContainerStyle,mode,frame.bg);
 return <NS {...props} ref={ref} style={frame.out} contentContainerStyle={content.out}><SurfaceContext.Provider value={content.bg}>{children}</SurfaceContext.Provider></NS>;
});
export const TextInput=forwardRef<React.ComponentRef<typeof NI>,React.ComponentProps<typeof NI>>(function IndigoInput({style,placeholderTextColor,...props},ref){
 const {mode,parent,palette}=useSurface();const {out,bg}=transform(style,mode,parent);
 if(!out.color)out.color=paletteColor(palette.text,mode,"foreground",bg);
 return <NI {...props} ref={ref} style={out} placeholderTextColor={paletteColor(placeholderTextColor||palette.muted,mode,"foreground",bg)} selectionColor={palette.primary}/>;
});
export function StatusBar(props:React.ComponentProps<typeof NB>){const {mode}=useIndigo();return <NB {...props} barStyle={mode==="dark"?"light-content":"dark-content"}/>;}
