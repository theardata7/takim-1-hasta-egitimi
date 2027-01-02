import { AppText as Text, useAccessibility } from "./accessibility";
import React from "react";
import {StyleSheet, Platform, type ViewStyle, type StyleProp} from "react-native";
import {View, Pressable,SafeAreaView,useIndigoColor} from "./indigo-primitives";
import Svg,{Circle,Path,Rect,Defs,LinearGradient,Stop} from "react-native-svg";
import type { SafeAreaViewProps } from "react-native-safe-area-context";
import {useIndigo} from "./indigo-theme";
import type {DashboardSummary} from "../data/dashboard.cjs";

export const theme={ink:"#102D32",dark:"#12383D",deep:"#0A222B",mint:"#DDF4E8",pale:"#DCECE5",glass:"#F6FBF7",line:"#BDCEC7",sub:"#45656A",white:"#F6FFFC",muted:"#CCE1D8",amber:"#E3BA87"};
export type IconName="home"|"activity"|"stats"|"chat"|"profile"|"water"|"heart"|"pill"|"food"|"book"|"energy"|"recipe"|"arrow"|"search"|"spark"|"clock"|"check"|"settings"|"lock"|"back"|"close"|"pharmacy"|"location";
export function AppIcon({name,size=22,color=theme.ink}:{name:IconName;size?:number;color?:string}){
 const stroke=useIndigoColor(color);
 const paths:Record<IconName,string>={
  home:"M3 10.5 12 3l9 7.5M5 9.8v10.1h5v-5.7h4v5.7h5V9.8",
  activity:"M13.1 4.2h.1M4 13l4-4 4 2.3 3.5 4.2 5.2-1.4M10 20l2.2-4.4-4-3.3M15.5 7.6l-3.7 2.1",
  stats:"M4 20h16M6 16v-5m6 5V4m6 12V8",
  chat:"M5 5h14c1.1 0 2 1 2 2v9c0 1.1-.9 2-2 2h-6l-4 3v-3H5c-1.1 0-2-.9-2-2V7c0-1 .9-2 2-2zM7 11h10M7 14h5",
  profile:"M9 11c-1.4-.8-2-2-2-3.6A5 5 0 0 1 17 7.4c0 1.6-.6 2.8-2 3.6M4 21v-2c0-3.2 3.2-5 8-5s8 1.8 8 5v2",
  water:"M12 2C9 7 5 10.3 5 15.5a7 7 0 1 0 14 0C19 10.3 15 7 12 2zM8.3 15.5c0 1.8 1 3.1 2.5 3.8",
  heart:"M3 11C1 6 6 2 10 6l2 2 2-2c4-4 9 0 7 5-1.4 3.5-5.8 7-9 9-3.2-2-7.6-5.5-9-9zM5 12h3l2-4 2 8 2-4h5",
  pill:"M8.5 4.5a5.7 5.7 0 0 1 8 0l3 3a5.7 5.7 0 0 1 0 8l-4 4a5.7 5.7 0 0 1-8 0l-3-3a5.7 5.7 0 0 1 0-8zM7 7l10 10",
  food:"M6 3v8a3 3 0 0 0 6 0V3M9 3v17M17 3c-3 4-3 8 0 9h2m0-9v17",
  book:"M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1zM12 5v15",
  energy:"M13 2 4 14h7l-1 8 10-12h-7z",
  recipe:"M6 3h13a2 2 0 0 1 2 2v15H6a3 3 0 0 1 0-6h15M6 3a3 3 0 0 0-3 3v11M8 7h9M8 10h6",
  arrow:"M5 12h14m-6-6 6 6-6 6",
  search:"M14.9 14.9 21 21M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0z",
  spark:"M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10z",
  clock:"M12 7v5l4 3M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
  check:"m5 12 4 4L19 6",
  settings:"M3 7h18M3 17h18M8 4v6M16 14v6",
  lock:"M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3",
  back:"m14 5-7 7 7 7",
  close:"m6 6 12 12M18 6 6 18",
  pharmacy:"M5 3h14v18H5zM12 7v10M7 12h10",
  location:"M12 22s7-6 7-13a7 7 0 1 0-14 0c0 7 7 13 7 13zM12 6v6m-3-3h6"
 };
 return <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={paths[name]} stroke={stroke} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none"/>{name==="activity"&&<Circle cx={14.2} cy={4.1} r={1.8} fill={stroke}/>}</Svg>;
}

export function BrandMark({size=46}:{size?:number}){
 const {palette}=useIndigo();
 return <View accessibilityLabel="Esenivo" accessible style={{width:size,height:size,borderRadius:Math.round(size*.34),alignItems:"center",justifyContent:"center",backgroundColor:palette.primaryStrong}}><AppIcon name="heart" color="#FFFFFF" size={Math.round(size*.66)}/></View>;
}
export function AppBackdrop(){
 const {settings}=useAccessibility();
 const {palette,mode}=useIndigo();
 const uid=React.useId().replace(/[^A-Za-z0-9_-]/g,"");
 return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
  <Svg width="100%" height="100%" viewBox="0 0 500 800" preserveAspectRatio="xMidYMid slice">
    <Defs><LinearGradient id={uid} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={settings.contrast?palette.page:mode==="light"?"#EEEBFC":"#191B32"}/><Stop offset=".6" stopColor={palette.page}/><Stop offset="1" stopColor={palette.page}/></LinearGradient></Defs>
    <Rect width="500" height="800" fill={`url(#${uid})`}/>
  </Svg>
 </View>;
}
// Every route and full-screen modal uses the same viewport-sized background.
export function AppScreen({children,style,edges,...props}:SafeAreaViewProps){
 const {palette}=useIndigo();
 return <SafeAreaView {...props} edges={edges} style={[{flex:1},style,{backgroundColor:palette.page}]}><AppBackdrop/>{children}</SafeAreaView>;
}
export function GlassCard({children,style}:{children:React.ReactNode;style?:StyleProp<ViewStyle>}){
 return <View style={[u.glass,style]}>{children}</View>;
}
export function AppHeader({title,subtitle,icon="home",onAction,actionLabel="Profil"}:{title:string;subtitle?:string;icon?:IconName;onAction?:()=>void;actionLabel?:string}){
 return <View style={u.header}><View style={{flex:1,minWidth:0}}><Text style={u.headerTitle}>{title}</Text>{subtitle&&<Text style={u.headerSub}>{subtitle}</Text>}</View>{onAction&&<Pressable accessibilityRole="button" accessibilityLabel={actionLabel} onPress={onAction} style={u.headerButton}><AppIcon name={icon} color={theme.white}/></Pressable>}</View>;
}
export function SectionHeader({title,action,onPress}:{title:string;action?:string;onPress?:()=>void}){
 return <View style={u.sectionHeader}><Text style={u.sectionTitle}>{title}</Text>{action&&onPress&&<Pressable accessibilityRole="button" onPress={onPress} style={u.sectionAction}><Text style={u.sectionLink}>{action}</Text><AppIcon name="arrow" size={15} color={theme.mint}/></Pressable>}</View>;
}
export function Ring({percent,size=58,color="#33827F",icon}:{percent:number;size?:number;color?:string;icon:IconName}){
 const r=23,dash=2*Math.PI*r,progress=Number.isFinite(percent)?Math.min(100,Math.max(0,percent)):0;
 return <View style={{width:size,height:size,alignItems:"center",justifyContent:"center"}}><Svg width={size} height={size} viewBox="0 0 58 58" style={StyleSheet.absoluteFill}><Circle cx={29} cy={29} r={r} stroke="#C3D7CF" strokeWidth={5} fill="none"/><Circle cx={29} cy={29} r={r} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={dash} strokeDashoffset={dash*(1-progress/100)} transform="rotate(-90 29 29)"/></Svg><AppIcon name={icon} size={size*.38} color={color}/></View>;
}
export function WeeklyChart({activity}:{activity:DashboardSummary["activity"]|undefined}){
 const days=activity?.week??[];
 const total=days.reduce((a,d)=>a+d.minutes,0),max=Math.max(1,...days.map(d=>d.minutes));
 return <GlassCard style={u.chartCard}>
  <View style={u.chartHeader}><View style={{flex:1}}><Text style={u.cardLabel}>Son 7 gün · hareket</Text><Text style={u.chartValue}>{activity?total:"—"} <Text style={u.chartUnit}>dk</Text></Text></View><View style={u.chartChip}><AppIcon name="stats" size={14}/><Text style={u.chartChipText}>Haftalık</Text></View></View>
  {days.length? <><View style={u.chartBars}>{days.map((day,i)=><View key={day.date} style={u.chartCol}><Text style={u.barNumber}>{day.minutes}</Text><View style={u.barSlot}><View style={[u.bar,{height:day.minutes?Math.max(9,day.minutes/max*91):5,backgroundColor:day.minutes? (i===days.length-1?"#0B4147":"#6C9A92"):"#BED1C8"}]}/></View><Text style={[u.barDay,i===days.length-1&&{fontWeight:"800",color:theme.ink}]}>{day.label}</Text></View>)}</View>{total===0&&<Text style={u.chartNote}>Bu hafta henüz tamamlanmış hareket kaydın yok.</Text>}</>:<Text style={u.chartNote}>Kayıtlar yükleniyor veya okunamadı.</Text>}
 </GlassCard>;
}
export function AppTool({icon,label,detail,onPress,accent="#DEEBE4"}:{icon:IconName;label:string;detail?:string;onPress:()=>void;accent?:string}){
 return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed})=>[u.tool,pressed&&{opacity:.78}]}><View style={[u.toolIcon,{backgroundColor:accent}]}><AppIcon name={icon} size={21}/></View><View style={{flex:1,minWidth:0}}><Text style={u.toolTitle}>{label}</Text>{detail&&<Text style={u.toolDetail}>{detail}</Text>}</View><AppIcon name="arrow" size={16} color="#527871"/></Pressable>;
}
export const u=StyleSheet.create({
 glass:{backgroundColor:theme.glass,borderWidth:1,borderColor:"rgba(255,255,255,0.85)",borderRadius:25,padding:18,...Platform.select({web:{boxShadow:"0px 6px 18px rgba(44,35,93,0.08)"},default:{shadowColor:"#082B2D",shadowOpacity:.12,shadowOffset:{width:0,height:4},shadowRadius:10,elevation:3}})},
 header:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:12,marginBottom:17},headerTitle:{fontSize:29,lineHeight:36,fontWeight:"800",color:theme.white,letterSpacing:-.9},headerSub:{fontSize:14,lineHeight:22,color:theme.muted,marginTop:4},headerButton:{width:45,height:45,alignItems:"center",justifyContent:"center",borderRadius:24,borderColor:"#A3C4BA",borderWidth:1,backgroundColor:"#28575B"},
 sectionHeader:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:8,marginBottom:11},sectionTitle:{fontSize:19,fontWeight:"800",color:theme.white,letterSpacing:-.25},sectionAction:{flexDirection:"row",alignItems:"center",gap:4,paddingVertical:4},sectionLink:{color:theme.mint,fontSize:13,fontWeight:"600"},
 chartCard:{gap:12,padding:17},chartHeader:{flexDirection:"row",alignItems:"center",gap:10},cardLabel:{fontSize:13,color:theme.sub,fontWeight:"600"},chartValue:{fontSize:33,fontWeight:"700",letterSpacing:-1.2,color:theme.ink,marginTop:4},chartUnit:{fontSize:14,color:theme.sub,fontWeight:"600"},chartChip:{flexDirection:"row",alignItems:"center",gap:5,backgroundColor:"#F9FFFB",borderRadius:16,paddingHorizontal:10,paddingVertical:8},chartChipText:{fontSize:11,color:theme.ink,fontWeight:"600"},chartBars:{flexDirection:"row",alignItems:"flex-end",justifyContent:"space-between",gap:7},chartCol:{flex:1,alignItems:"center",gap:5,minWidth:0},barNumber:{fontSize:10,color:theme.sub},barSlot:{width:"100%",height:96,justifyContent:"flex-end",alignItems:"center",backgroundColor:"#D2E2DA",borderRadius:10,overflow:"hidden"},bar:{width:"100%",borderRadius:9,borderWidth:1,borderColor:"#D7E6DC"},barDay:{fontSize:10,color:theme.sub},chartNote:{fontSize:12,color:theme.sub,lineHeight:18},
 tool:{backgroundColor:theme.glass,borderRadius:20,padding:14,flexDirection:"row",alignItems:"center",gap:10,borderWidth:1,borderColor:"#F8FFFC"},toolIcon:{width:43,height:43,borderRadius:14,alignItems:"center",justifyContent:"center"},toolTitle:{fontSize:15,color:theme.ink,fontWeight:"700"},toolDetail:{fontSize:13,color:theme.sub,lineHeight:18,marginTop:3}
});
