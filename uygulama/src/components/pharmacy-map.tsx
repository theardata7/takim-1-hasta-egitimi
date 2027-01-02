import { AppText as Text } from "./accessibility";
import React, {useMemo,useState} from "react";
import {StyleSheet, Platform, Linking} from "react-native";
import {View, Pressable} from "./indigo-primitives";
import {Image} from "expo-image";
import {AppIcon,theme} from "./app-ui";
import {tilePoint,validPoint,OSM_URL,type Pharmacy,type Point} from "../data/pharmacies.cjs";

const TILE=256;
type Props={pharmacies:Pharmacy[];center:Point;zoom:number;onZoom:(z:number)=>void;selectedId:string|null;onSelect:(p:Pharmacy)=>void;onReset:()=>void;userLocation:Point|null;duty:boolean;healthcare?:boolean};
export function PharmacyMap({pharmacies,center,zoom,onZoom,selectedId,onSelect,onReset,userLocation,duty,healthcare}:Props){
 const [width,setWidth]=useState(0),height=340;
 const origin=tilePoint(center,zoom);
 const left=origin.x-width/2,top=origin.y-height/2;
 const tiles=useMemo(()=>{
  if(!width)return [];
  const list:{key:string;uri:string;x:number;y:number}[]=[];
  const n=2**zoom;
  for(let x=Math.floor(left/TILE);x<=Math.floor((left+width)/TILE);x++)for(let y=Math.floor(top/TILE);y<=Math.floor((top+height)/TILE);y++){
   if(x<0||y<0||x>=n||y>=n)continue;
   list.push({key:zoom+"/"+x+"/"+y,uri:"https://tile.openstreetmap.org/"+zoom+"/"+x+"/"+y+".png",x:x*TILE-left,y:y*TILE-top});
  }
  return list;
 },[zoom,left,top,width]);
 const pos=(p:Point)=>{const xy=tilePoint(p,zoom);return{x:xy.x-left,y:xy.y-top};};
 const pins=width?pharmacies.flatMap(p=>{
  if(!validPoint(p))return [];
  const xy=pos(p);
  return xy.x>=0&&xy.x<=width&&xy.y>=0&&xy.y<=height?[{p,...xy}]:[];
 }):[];
 const user=userLocation?pos(userLocation):null;
 const visible=!!user&&user.x>=0&&user.x<=width&&user.y>=0&&user.y<=height;
 return <View style={s.wrap}>
  <View style={s.canvas} onLayout={e=>setWidth(e.nativeEvent.layout.width)}>
   {tiles.map(t=><Image key={t.key} source={Platform.OS==="web"?{uri:t.uri}:{uri:t.uri,headers:{"User-Agent":"IyiYasam/1.0 (https://github.com/theardata7/takim-1-hasta-egitimi)"}}} cachePolicy="disk" contentFit="fill" style={{position:"absolute",width:TILE,height:TILE,left:t.x,top:t.y}} accessibilityIgnoresInvertColors accessible={false}/>)}
   {visible&&<View accessibilityLabel="Konumunuz" style={[s.userDot,{left:user!.x-8,top:user!.y-8}]}/>}
   {pins.sort((a,b)=>Number(a.p.id===selectedId)-Number(b.p.id===selectedId)).map(({p,x,y})=><Pressable accessibilityRole="button" accessibilityLabel={p.name+" — haritada seç"} key={p.id} onPress={()=>onSelect(p)} style={[s.pin,duty&&s.dutyPin,p.id===selectedId&&s.pinSelected,{left:x-14,top:y-24,zIndex:p.id===selectedId?5:2}]}><AppIcon name={healthcare?"heart":"pharmacy"} size={17} color="#FFFFFF"/></Pressable>)}
   <View style={s.controls}>
    <Pressable accessibilityRole="button" accessibilityLabel="Haritayı yakınlaştır" disabled={zoom>=16} onPress={()=>onZoom(Math.min(16,zoom+1))} style={s.control}><Text style={s.controlText}>+</Text></Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="Haritayı uzaklaştır" disabled={zoom<=10} onPress={()=>onZoom(Math.max(10,zoom-1))} style={s.control}><Text style={s.controlText}>−</Text></Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="Alanya merkezine dön" onPress={onReset} style={s.control}><AppIcon name="location" color={theme.ink} size={19}/></Pressable>
   </View>
   <Pressable accessibilityRole="link" onPress={()=>void Linking.openURL(OSM_URL)} style={s.credit}><Text style={s.creditText}>© OpenStreetMap contributors</Text></Pressable>
  </View>
  <View style={s.footer}><View style={[s.legendDot,{backgroundColor:duty?"#A33C36":"#164E4D"}]}/><Text style={s.legend}>{duty?"Resmî nöbetçi kaydı":healthcare?"Sağlık kuruluşu":"Haritadaki eczane"} · {pins.length} konum</Text>{userLocation&&<Text style={s.legend}>• Mavi: konumun</Text>}</View>
  <Pressable accessibilityRole="link" onPress={()=>void Linking.openURL("https://www.openstreetmap.org/#map="+zoom+"/"+center.latitude+"/"+center.longitude)}><Text style={s.alt}>Haritayı OpenStreetMap’te aç ↗</Text></Pressable>
 </View>;
}
const s=StyleSheet.create({
 wrap:{gap:8},canvas:{height:340,backgroundColor:"#DCE4D8",borderRadius:17,overflow:"hidden",position:"relative"},pin:{position:"absolute",width:28,height:28,borderRadius:15,borderWidth:2,borderColor:"#FFFFFF",backgroundColor:"#164E4D",alignItems:"center",justifyContent:"center",elevation:2},dutyPin:{backgroundColor:"#A33C36"},pinSelected:{backgroundColor:"#B34738",borderWidth:3,transform:[{scale:1.25}]},userDot:{position:"absolute",width:16,height:16,borderRadius:10,borderWidth:3,borderColor:"#FFFFFF",backgroundColor:"#2369BB",zIndex:1},controls:{position:"absolute",right:9,top:9,gap:6,zIndex:7},control:{width:39,height:39,borderRadius:12,backgroundColor:"#F8FFFC",alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"#B6CCC4"},controlText:{color:theme.ink,fontSize:25,fontWeight:"700"},credit:{position:"absolute",bottom:0,right:0,backgroundColor:"#F8FFFC",paddingHorizontal:6,paddingVertical:3,zIndex:8},creditText:{fontSize:9,color:theme.ink},footer:{flexDirection:"row",flexWrap:"wrap",alignItems:"center",gap:7},legendDot:{width:10,height:10,borderRadius:6},legend:{fontSize:12,color:theme.sub},alt:{fontSize:12,color:"#235E51",fontWeight:"700",paddingVertical:3}
});
