import React,{useCallback,useEffect,useMemo,useRef} from "react";
import {PanResponder,View,StyleSheet,type GestureResponderEvent,type PanResponderGestureState} from "react-native";
import Svg,{Defs,Rect,RadialGradient,Stop,Ellipse,Path} from "react-native-svg";
import {projectBody} from "../data/body-mesh.cjs";

const noMuscles:string[]=[];
export type BodyStageProps={angle:number;onAngle:(angle:number)=>void;zoom?:number;muscles?:string[];region?:string;onRegion?:(region:string)=>void;height?:number;label:string};
export function BodyStage({angle,onAngle,zoom=1,muscles=noMuscles,region,onRegion,height=430,label}:BodyStageProps){
 const latest=useRef(angle);
 const callback=useRef(onAngle);
 useEffect(()=>{latest.current=angle;callback.current=onAngle;},[angle,onAngle]);
 const start=useRef(0);
 const grant=useCallback(()=>{start.current=latest.current;},[]);
 const move=useCallback((_:GestureResponderEvent,g:PanResponderGestureState)=>callback.current(((Math.round((start.current+g.dx*.8)/5)*5)%360+360)%360),[]);
 // PanResponder.create only registers handlers; refs are accessed exclusively during gestures.
 // eslint-disable-next-line react-hooks/refs
 const gesture=useMemo(()=>PanResponder.create({
  onMoveShouldSetPanResponder:(_,g)=>Math.abs(g.dx)>10&&Math.abs(g.dx)>Math.abs(g.dy)*1.4,
  onPanResponderGrant:grant,
  onPanResponderMove:move,
 }),[grant,move]);
 const faces=useMemo(()=>projectBody(angle,muscles,1,region),[angle,muscles,region]);
 const zoomValue=Math.max(1,Math.min(1.55,zoom)),vw=300/zoomValue,vh=330/zoomValue;
 const id=React.useId().replace(/[^a-z0-9]/gi,"");
 return <View {...gesture.panHandlers} style={s.stage}>
  <Svg width="100%" height={height} viewBox={`${(300-vw)/2} ${(330-vh)/2} ${vw} ${vh}`} accessibilityLabel={label}>
   <Defs><RadialGradient id={"stage"+id}><Stop offset="0" stopColor="#55517B"/><Stop offset="1" stopColor="#19182F"/></RadialGradient></Defs>
   <Rect x={0} y={0} width={300} height={330} fill={`url(#stage${id})`}/>
   <Ellipse cx={150} cy={310} rx={62} ry={11} fill="none" stroke="#8B84B7" strokeWidth={.7} opacity={.30}/>
   <Ellipse cx={150} cy={310} rx={46} ry={7} fill="#14132B" opacity={.55}/>
   {faces.map(f=><Path key={f.key} d={f.path} fill={f.fill} stroke={f.fill} strokeWidth={.55} onPress={onRegion?()=>onRegion(f.region):undefined}/>)}
  </Svg>
 </View>;
}
const s=StyleSheet.create({stage:{borderRadius:18,overflow:"hidden",backgroundColor:"#302D53",borderWidth:1,borderColor:"#66608C"}});
