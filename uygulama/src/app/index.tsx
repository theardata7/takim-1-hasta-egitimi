import { AppText as Text } from "../components/accessibility";
import React, {useState} from "react";
import {View,ScrollView,StyleSheet,Pressable,TextInput,Image,StatusBar} from "react-native";
import {router} from "expo-router";
import {useResponsiveWidth} from "../hooks/use-responsive-width";
import {useHealthSummary} from "../hooks/use-health-summary";
import {AppScreen,AppIcon,GlassCard,SectionHeader,Ring,WeeklyChart,AppTool,theme,type IconName} from "../components/app-ui";

type Route="/"|"/aktivite"|"/egitim"|"/tansiyon"|"/ilaclarim"|"/sor"|"/su-takibi"|"/beslenme"|"/kalori"|"/yemek-hazirlama"|"/tarifler"|"/istatistik"|"/profil"|"/eczaneler"|"/saglik-kuruluslari"|"/saglik-merkezi"|"/vucut-haritasi"|"/tahlil"|"/sesli-asistan";
type Tool={route:Route;title:string;detail:string;icon:IconName;accent:string};
const tools:Tool[]=[
 {route:"/saglik-merkezi",title:"Sağlık merkezim",detail:"Randevu, cüzdan, aşı, nabız ve aile",icon:"heart",accent:"#DDEADB"},
 {route:"/tahlil",title:"Tahlil sonuçları",detail:"PDF ve fotoğraftan açıklama",icon:"book",accent:"#E3E9D0"},
 {route:"/vucut-haritasi",title:"3D vücut haritası",detail:"Ağrıyan bölgeyi seç",icon:"activity",accent:"#E4DDD0"},
 {route:"/sesli-asistan",title:"Sesli sağlık asistanı",detail:"Konuş ve dinle",icon:"chat",accent:"#D6E5EE"},
 {route:"/saglik-kuruluslari",title:"Sağlık kuruluşları",detail:"Hastane ve aile sağlığı merkezi",icon:"location",accent:"#E5DAD6"},
 {route:"/egitim",title:"Hasta eğitimi",detail:"Konu konu öğren",icon:"book",accent:"#CEF0D9"},
 {route:"/kalori",title:"Enerji hesabı",detail:"Kalori ve makro",icon:"energy",accent:"#F5E9CA"},
 {route:"/beslenme",title:"Beslenme günlüğü",detail:"Öğün kaydet",icon:"food",accent:"#DEEBCC"},
 {route:"/tarifler",title:"Tarif kütüphanesi",detail:"178 tarif · Elimdekiler",icon:"recipe",accent:"#F1E3D0"},
 {route:"/yemek-hazirlama",title:"Fotoğraflı mutfak",detail:"Adım adım hazırlık",icon:"recipe",accent:"#F1E3D0"},
 {route:"/su-takibi",title:"Su takibi",detail:"Günlük kayıt",icon:"water",accent:"#CEE7E8"},
 {route:"/tansiyon",title:"Tansiyon",detail:"Ölçüm günlüğü",icon:"heart",accent:"#EEDDD8"},
 {route:"/eczaneler",title:"Alanya eczaneleri",detail:"Yakındaki ve nöbetçi eczane",icon:"pharmacy",accent:"#F0D9D4"},
 {route:"/ilaclarim",title:"İlaçlarım",detail:"Plan ve hatırlatma",icon:"pill",accent:"#E4DEEF"},
 {route:"/sor",title:"Sağlık asistanı",detail:"Genel sağlık soruları",icon:"chat",accent:"#D7EDE6"},
 {route:"/aktivite",title:"Fiziksel aktivite",detail:"60 günlük program",icon:"activity",accent:"#D5E9DE"},
];
function open(route:Route){router.navigate(route);}
function Metric({title,value,detail,icon,route,percent,color}:{title:string;value:string;detail:string;icon:IconName;route:Route;percent?:number;color:string}){
 return <Pressable onPress={()=>open(route)} accessibilityRole="button" accessibilityLabel={title+", "+value+", "+detail} style={({pressed})=>[s.metric,pressed&&{opacity:.8}]}>
  <View style={s.metricTop}><Text style={s.metricTitle}>{title}</Text><AppIcon name="arrow" size={17} color="#5F817B"/></View>
  <View style={s.metricBody}><View style={{flex:1,minWidth:0}}><Text adjustsFontSizeToFit numberOfLines={1} style={s.value}>{value}</Text><Text style={s.metricDetail}>{detail}</Text></View>{percent!==undefined?<Ring percent={percent} color={color} icon={icon}/>:<View style={[s.metricIcon,{backgroundColor:color+"20"}]}><AppIcon name={icon} size={25} color={color}/></View>}</View>
 </Pressable>;
}
export default function AnaSayfa(){
 const {width,hydrated}=useResponsiveWidth(),desktop=width>=900;
 const {summary,user,error,loading,retry}=useHealthSummary();
 const [query,setQuery]=useState("");
 const dateLabel=hydrated?new Date().toLocaleDateString("tr-TR",{weekday:"long",month:"long",day:"numeric"}):"Bugün";
 const activity=summary?.activity,water=summary?.water,pressure=summary?.pressure,medicine=summary?.medicines,meals=summary?.meals;
 const visible=tools.filter(t=>(t.title+" "+t.detail).toLocaleLowerCase("tr-TR").includes(query.trim().toLocaleLowerCase("tr-TR")));
 const firstName=user?.fullName.trim().split(/\s+/)[0];
 const currentDay=activity?Math.min(60,activity.days+1):null;
 return <AppScreen edges={["top","left","right"]} style={s.safe}>
  <StatusBar barStyle="light-content"/>
  <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.page,desktop&&s.wide]}>
   <View style={s.top}>
    <View style={s.brand}><View style={s.logo}><AppIcon name="spark" size={23} color={theme.ink}/></View><View><Text style={s.brandName}>iyi yaşam</Text><Text style={s.brandDate}>{dateLabel}</Text></View></View>
    <View style={s.topActions}><Pressable accessibilityRole="button" accessibilityLabel="Sağlık asistanı" onPress={()=>open("/sor")} style={s.topButton}><AppIcon name="chat" color={theme.white}/></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Profil" onPress={()=>open("/profil")} style={s.avatar}>{firstName?<Text style={s.avatarText}>{firstName.charAt(0).toLocaleUpperCase("tr-TR")}</Text>:<AppIcon name="profile" color={theme.ink}/>}</Pressable></View>
   </View>
   <View style={s.greeting}><Text style={[s.greetingText,desktop&&{fontSize:34,lineHeight:40}]}>{firstName?`Merhaba, ${firstName}`:"Merhaba!"}</Text><Text style={s.greetingSub}>Bugünkü sağlık durumun ve kişisel kayıtların.</Text></View>
   <View style={s.search}><View style={s.searchCircle}><AppIcon name="search" size={20}/></View><TextInput style={s.searchInput} accessibilityLabel="Sağlık araçlarında ara" placeholder="Bir sağlık aracı ara" placeholderTextColor="#5F7776" value={query} onChangeText={setQuery}/>{!!query&&<Pressable accessibilityRole="button" accessibilityLabel="Aramayı temizle" onPress={()=>setQuery("")}><AppIcon name="close" color={theme.ink}/></Pressable>}</View>
   {query.trim()?<View><SectionHeader title="Arama sonuçları"/><View style={s.list}>{visible.length?visible.map(t=><AppTool key={t.route} icon={t.icon} label={t.title} detail={t.detail} accent={t.accent} onPress={()=>open(t.route)}/>):<GlassCard><Text style={s.empty}>Aramana uygun araç bulunamadı.</Text></GlassCard>}</View></View>:<>
    <View style={[s.workspace,desktop&&s.workspaceWide]}>
     <View style={[s.main,desktop&&{flex:1.35}]}>
      <SectionHeader title="Bugünkü kayıtların" action="Tümü" onPress={()=>open("/istatistik")}/>
      {error&&<Pressable accessibilityRole="button" onPress={retry} style={s.error}><Text style={s.errorText}>Kayıtlar okunamadı. Yeniden dene.</Text></Pressable>}
      <View style={s.metricGrid}>
       <Metric title="Su" value={water?`${water.ml} ml`:"—"} detail={water?.goal?`Hedef ${water.goal} ml`:water?"Hedef belirle":loading?"Yükleniyor":"Kayıt yok"} icon="water" route="/su-takibi" percent={water?.goal?water.ml/water.goal*100:0} color="#278D91"/>
       <Metric title="Tansiyon" value={pressure?.latest?`${pressure.latest.systolic}/${pressure.latest.diastolic}`:"—"} detail={pressure?.latest?"Son ölçüm · mmHg":loading?"Yükleniyor":"Ölçüm ekle"} icon="heart" route="/tansiyon" color="#AE6B5F"/>
       <Metric title="İlaçlar" value={medicine?`${medicine.taken}/${medicine.total}`:"—"} detail={medicine?.total?"Bugünkü plan":"Plan ekle"} icon="pill" route="/ilaclarim" percent={medicine?.total?medicine.taken/medicine.total*100:0} color="#7979A4"/>
       <Metric title="Öğünler" value={meals?`${meals.count} öğün`:"—"} detail="Bugün kaydedilen" icon="food" route="/beslenme" color="#698742"/>
      </View>
      <SectionHeader title="Hareket programın" action="Programı aç" onPress={()=>open("/aktivite")}/>
      <Pressable onPress={()=>open("/aktivite")} accessibilityRole="button" accessibilityLabel="60 günlük hareket programını aç" style={s.workout}>
       <Image source={require("../../assets/images/mobility-studio.jpg")} style={s.workoutImage} resizeMode="cover" accessibilityLabel="Hafif hareket programını temsil eden oturan yetişkin"/>
       <View style={s.workoutBody}><View style={s.workoutChip}><AppIcon name="activity" size={16}/><Text style={s.workoutChipText}>60 GÜN</Text></View><Text style={s.workoutTitle}>{activity?.days===60?"Program tamamlandı":currentDay?`Gün ${currentDay} · Hareket zamanı`:"Hareket zamanı"}</Text><Text style={s.workoutCopy}>Küçük adımlar, kendi hızında.</Text><View style={s.workoutGo}><Text style={s.workoutGoText}>Programı incele</Text><AppIcon name="arrow" size={16} color={theme.white}/></View></View>
      </Pressable>
      <GlassCard style={s.progressCard}>
       <Ring percent={activity?.percent??0} icon="activity" color="#357C72" size={61}/>
       <View style={{flex:1,minWidth:0}}><View style={s.progressHeading}><Text style={s.progressTitle}>{activity?`${activity.days} / 60 gün`:"— / 60 gün"}</Text><Text style={s.progressPercent}>%{activity?.percent??0}</Text></View><View style={s.progressTrack}><View style={[s.progressFill,{width:`${activity?.percent??0}%`}]}/></View><Text style={s.progressCopy}>Tamamlanan günler</Text></View>
      </GlassCard>
     </View>
     <View style={[s.side,desktop&&{flex:1}]}>
      <SectionHeader title="Hareket özetin" action="Verilerim" onPress={()=>open("/istatistik")}/>
      <WeeklyChart activity={activity}/>
      <SectionHeader title="Sağlık araçları"/>
      <View style={s.toolGrid}>{tools.slice(0,4).map(t=><Pressable key={t.route} accessibilityRole="button" onPress={()=>open(t.route)} style={({pressed})=>[s.toolTile,pressed&&{opacity:.8}]}><View style={[s.tileIcon,{backgroundColor:t.accent}]}><AppIcon name={t.icon} size={24}/></View><Text style={s.tileTitle}>{t.title}</Text><Text numberOfLines={2} style={s.tileDetail}>{t.detail}</Text><AppIcon name="arrow" size={16} color="#5B837B"/></Pressable>)}</View>
      <Pressable accessibilityRole="button" onPress={()=>open("/sor")} style={s.assistant}><View style={s.assistantIcon}><AppIcon name="spark" size={26} color="#164348"/></View><View style={{flex:1}}><Text style={s.assistantTitle}>Sağlık asistanına sor</Text><Text style={s.assistantDetail}>Türkçe, genel eğitim yanıtları</Text></View><AppIcon name="arrow" color={theme.ink}/></Pressable>
     </View>
    </View>
    <Text style={s.footer}>İyi Yaşam eğitim ve kişisel kayıt tutma amaçlıdır. Tanı veya tedavi yerine geçmez. Acil durumlarda 112’yi arayın.</Text>
   </>}
  </ScrollView>
 </AppScreen>;
}
const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:theme.dark},page:{width:"100%",maxWidth:1160,alignSelf:"center",paddingHorizontal:19,paddingTop:17,paddingBottom:28,gap:18},wide:{paddingHorizontal:30,paddingTop:25,gap:21},
 top:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:8},brand:{flexDirection:"row",alignItems:"center",gap:10},logo:{height:43,width:43,borderRadius:16,backgroundColor:"#DDF4E8",alignItems:"center",justifyContent:"center"},brandName:{color:theme.white,fontSize:22,fontWeight:"700",letterSpacing:-.8},brandDate:{color:theme.muted,fontSize:11,textTransform:"capitalize",marginTop:2},topActions:{flexDirection:"row",gap:9,alignItems:"center"},topButton:{borderRadius:24,height:42,width:42,alignItems:"center",justifyContent:"center",backgroundColor:"#315C60",borderWidth:1,borderColor:"#759B96"},avatar:{width:44,height:44,borderRadius:24,alignItems:"center",justifyContent:"center",backgroundColor:"#CBE7DB",borderWidth:2,borderColor:"#E5F7ED"},avatarText:{color:theme.ink,fontSize:19,fontWeight:"700"},
 greeting:{gap:4},greetingText:{fontSize:29,fontWeight:"700",letterSpacing:-.8,lineHeight:35,color:theme.white},greetingSub:{color:"#CDE6DD",fontSize:13,lineHeight:20},
 search:{flexDirection:"row",alignItems:"center",gap:11,minHeight:54,padding:8,paddingRight:14,backgroundColor:"rgba(230,244,236,0.9)",borderWidth:1,borderColor:"#E7F5EC",borderRadius:30},searchCircle:{width:36,height:36,justifyContent:"center",alignItems:"center",backgroundColor:"#FAFFFC",borderRadius:22},searchInput:{flex:1,minWidth:0,color:theme.ink,fontSize:14,paddingVertical:6},
 workspace:{gap:23},workspaceWide:{flexDirection:"row",alignItems:"flex-start",gap:20},main:{minWidth:0,gap:10},side:{minWidth:0,gap:10},metricGrid:{flexDirection:"row",flexWrap:"wrap",gap:10,marginBottom:12},metric:{flexBasis:"46%",flexGrow:1,minWidth:0,backgroundColor:"rgba(233,245,238,0.94)",borderWidth:1,borderColor:"#F8FFF9",borderRadius:22,padding:13,minHeight:126,justifyContent:"space-between"},metricTop:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:4},metricTitle:{color:theme.sub,fontWeight:"600",fontSize:13},metricBody:{flexDirection:"row",alignItems:"center",gap:4},value:{fontSize:23,fontWeight:"700",color:theme.ink,letterSpacing:-.65},metricDetail:{fontSize:11,lineHeight:15,color:theme.sub,marginTop:4},metricIcon:{width:50,height:50,borderRadius:27,alignItems:"center",justifyContent:"center"},
 workout:{minHeight:215,position:"relative",overflow:"hidden",borderRadius:24,borderWidth:1,borderColor:"#E5F6EB",backgroundColor:"#C4D7CF",marginBottom:3},workoutImage:{position:"absolute",width:"100%",height:"100%"},workoutBody:{padding:18,flex:1,justifyContent:"center",alignItems:"flex-start",maxWidth:"62%",gap:8},workoutChip:{flexDirection:"row",alignItems:"center",gap:4,backgroundColor:"#E7F4E9",paddingHorizontal:10,paddingVertical:6,borderRadius:20},workoutChipText:{color:theme.ink,fontSize:10,fontWeight:"800",letterSpacing:.5},workoutTitle:{fontSize:23,lineHeight:27,fontWeight:"700",letterSpacing:-.5,color:"#102E32"},workoutCopy:{fontSize:12,lineHeight:17,color:"#244B4F",fontWeight:"600"},workoutGo:{flexDirection:"row",alignItems:"center",gap:7,paddingHorizontal:11,paddingVertical:10,borderRadius:20,backgroundColor:"#12383D",marginTop:5},workoutGoText:{fontSize:11,fontWeight:"700",color:"#F3FFF8"},
 progressCard:{flexDirection:"row",alignItems:"center",gap:14,padding:13},progressHeading:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},progressTitle:{fontWeight:"700",fontSize:16,color:theme.ink},progressPercent:{fontSize:12,color:theme.sub,fontWeight:"700"},progressTrack:{height:8,borderRadius:6,backgroundColor:"#C6DCD3",overflow:"hidden",marginVertical:7},progressFill:{height:8,backgroundColor:"#387C72",borderRadius:6},progressCopy:{color:theme.sub,fontSize:11},
 toolGrid:{flexDirection:"row",flexWrap:"wrap",gap:10},toolTile:{flexBasis:"46%",flexGrow:1,borderRadius:21,minWidth:0,backgroundColor:"#E8F3ED",borderWidth:1,borderColor:"#F8FFFA",padding:13,gap:5},tileIcon:{width:44,height:44,borderRadius:15,alignItems:"center",justifyContent:"center",marginBottom:2},tileTitle:{fontSize:14,fontWeight:"700",color:theme.ink},tileDetail:{color:theme.sub,fontSize:11,lineHeight:15},assistant:{flexDirection:"row",alignItems:"center",gap:12,backgroundColor:"#C7E8D8",padding:15,borderRadius:22,borderWidth:1,borderColor:"#DCF6E7",marginTop:3},assistantIcon:{width:47,height:47,borderRadius:17,backgroundColor:"#ECFCF2",alignItems:"center",justifyContent:"center"},assistantTitle:{color:theme.ink,fontWeight:"700",fontSize:14},assistantDetail:{color:theme.sub,fontSize:11,marginTop:4},footer:{color:"#C4DCD3",fontSize:11,lineHeight:18,marginTop:4,textAlign:"center"},list:{gap:8},empty:{fontSize:14,color:theme.ink},error:{borderRadius:15,padding:10,backgroundColor:"#F8DFD7"},errorText:{color:"#7D3C35",fontWeight:"600",fontSize:12}
});
