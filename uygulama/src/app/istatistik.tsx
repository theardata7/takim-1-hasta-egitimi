import { AppText as Text } from "../components/accessibility";
import React from "react";
import {StyleSheet} from "react-native";
import {ScrollView, View, Pressable, StatusBar} from "../components/indigo-primitives";
import { router } from "expo-router";
import { useHealthSummary } from "../hooks/use-health-summary";
import {useResponsiveWidth} from "../hooks/use-responsive-width";
import {AppScreen,AppHeader,SectionHeader,WeeklyChart,GlassCard,Ring,AppIcon,AppTool,theme,type IconName} from "../components/app-ui";
type Route="/aktivite"|"/su-takibi"|"/tansiyon"|"/ilaclarim"|"/beslenme";
function DataTile({label,value,detail,icon,color,route,percent}:{label:string;value:string;detail:string;icon:IconName;color:string;route:Route;percent?:number}){
 return <Pressable accessibilityRole="button" accessibilityLabel={label+", "+value+", "+detail} onPress={()=>router.navigate(route)} style={s.tile}><View style={s.tileTop}><View style={[s.icon,{backgroundColor:color+"22"}]}><AppIcon name={icon} color={color}/></View><AppIcon name="arrow" size={17} color={theme.sub}/></View><Text style={s.tileLabel}>{label}</Text><Text style={s.tileValue}>{value}</Text><Text style={s.tileDetail}>{detail}</Text>{percent!==undefined&&<View style={s.track}><View style={[s.fill,{backgroundColor:color,width:`${Math.max(0,Math.min(100,percent))}%`}]}/></View>}</Pressable>;
}
export default function Statistics(){
 const {summary,error,loading,retry}=useHealthSummary(), {width}=useResponsiveWidth(),wide=width>=890;
 const activity=summary?.activity,water=summary?.water,pressure=summary?.pressure,med=summary?.medicines,meals=summary?.meals;
 return <AppScreen edges={["top","left","right"]} style={s.safe}><StatusBar barStyle="light-content"/><ScrollView contentContainerStyle={[s.page,wide&&{paddingHorizontal:28}]} showsVerticalScrollIndicator={false}>
  <AppHeader title="Verilerim" subtitle="Cihazındaki sağlık kayıtlarının özeti." icon="home" actionLabel="Ana sayfaya dön" onAction={()=>router.navigate("/")}/>
  {error&&<Pressable accessibilityRole="button" onPress={retry}><GlassCard><Text style={s.tileLabel}>Kayıtlar okunamadı. Yeniden dene.</Text></GlassCard></Pressable>}
  <View style={[s.workspace,wide&&{flexDirection:"row",alignItems:"flex-start"}]}>
   <View style={[s.column,wide&&{flex:1.2}]}>
    <SectionHeader title="Hareket istatistikleri"/>
    <WeeklyChart activity={activity}/>
    <GlassCard style={s.journey}><Ring percent={activity?.percent??0} size={85} icon="activity" color="#347F74"/><View style={{flex:1}}><Text style={s.tileLabel}>60 günlük program</Text><Text style={s.large}>{activity?activity.days:"—"} <Text style={s.small}>/ 60 gün</Text></Text><Text style={s.tileDetail}>Tamamlanan günler · %{activity?.percent??0}</Text></View></GlassCard>
    <AppTool icon="activity" label="Hareket programına dön" detail="Kayıtlarını ve programını incele" onPress={()=>router.navigate("/aktivite")}/>
   </View>
   <View style={[s.column,wide&&{flex:1}]}>
    <SectionHeader title="Bugünün özeti"/>
    <View style={s.grid}>
     <DataTile label="Su" icon="water" color="#278D91" route="/su-takibi" value={water?`${water.ml} ml`:"—"} detail={water?.goal?`Hedef: ${water.goal} ml`:water?"Hedef yok":loading?"Yükleniyor":"Kayıt yok"} percent={water?.goal?water.ml/water.goal*100:0}/>
     <DataTile label="İlaç" icon="pill" color="#777AA4" route="/ilaclarim" value={med?`${med.taken}/${med.total}`:"—"} detail="Planlanan dozlar" percent={med?.total?med.taken/med.total*100:0}/>
     <DataTile label="Öğün" icon="food" color="#678846" route="/beslenme" value={meals?`${meals.count}`:"—"} detail="Kaydedilen öğün"/>
     <DataTile label="Tansiyon" icon="heart" color="#B06B5E" route="/tansiyon" value={pressure?.latest?`${pressure.latest.systolic}/${pressure.latest.diastolic}`:"—"} detail={pressure?.latest?`Son ölçüm · ${new Date(pressure.latest.date).toLocaleDateString("tr-TR")}`:"Ölçüm kaydı yok"}/>
    </View>
    <SectionHeader title="Beslenme araçları"/>
    <AppTool icon="energy" label="Enerji hesabı" detail="Günlük enerji harcamanı tahmin et" accent="#F2E5C7" onPress={()=>router.navigate("/kalori")}/>
    <AppTool icon="recipe" label="Tarif kütüphanesi" detail="178 tarif ve alışveriş" accent="#F1E3D0" onPress={()=>router.navigate("/tarifler")}/>
   </View>
  </View>
  <Text style={s.foot}>Grafik yalnızca tamamlandı olarak kaydedilen hareketleri gösterir. Ölçümlerin tıbbi değerlendirmesi sağlık uzmanına aittir.</Text>
 </ScrollView></AppScreen>;
}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:theme.dark},page:{width:"100%",maxWidth:1100,alignSelf:"center",padding:18,paddingBottom:30,gap:14},workspace:{gap:20},column:{minWidth:0,gap:11},journey:{flexDirection:"row",alignItems:"center",gap:18},large:{fontSize:33,fontWeight:"700",letterSpacing:-1,color:theme.ink,marginVertical:5},small:{fontSize:14,fontWeight:"600",color:theme.sub},grid:{flexDirection:"row",flexWrap:"wrap",gap:10,marginBottom:7},tile:{flexBasis:"46%",flexGrow:1,minWidth:0,backgroundColor:"#EAF4ED",borderRadius:23,borderWidth:1,borderColor:"#F7FFF9",padding:14,gap:6,minHeight:141},tileTop:{flexDirection:"row",alignItems:"center",justifyContent:"space-between"},icon:{width:37,height:37,borderRadius:13,alignItems:"center",justifyContent:"center"},tileLabel:{fontSize:12,fontWeight:"600",color:theme.sub},tileValue:{color:theme.ink,fontWeight:"700",fontSize:25,letterSpacing:-.5},tileDetail:{color:theme.sub,fontSize:11,lineHeight:16},track:{height:6,borderRadius:8,backgroundColor:"#CBDED4",overflow:"hidden",marginTop:4},fill:{height:6,borderRadius:8},foot:{color:theme.muted,fontSize:12,lineHeight:19,textAlign:"center",marginTop:7}});
