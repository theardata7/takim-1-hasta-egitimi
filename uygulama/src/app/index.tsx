import {ThemeToggle} from "../components/theme-switch";
import { AppText as Text } from "../components/accessibility";
import React, {useEffect,useState} from "react";
import {StyleSheet, Image} from "react-native";
import {View, ScrollView, Pressable, TextInput, StatusBar} from "../components/indigo-primitives";
import {router} from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useResponsiveWidth} from "../hooks/use-responsive-width";
import {useHealthSummary} from "../hooks/use-health-summary";
import {BrandMark,AppScreen,AppIcon,GlassCard,SectionHeader,Ring,WeeklyChart,AppTool,theme,type IconName} from "../components/app-ui";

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
 const [welcome,setWelcome]=useState(false);
 useEffect(()=>{let active=true;void AsyncStorage.getItem("@iyi-yasam/welcome-v2").then(value=>{if(active)setWelcome(value!=="done");}).catch(()=>{});return()=>{active=false;};},[]);
 function dismissWelcome(){setWelcome(false);void AsyncStorage.setItem("@iyi-yasam/welcome-v2","done").catch(()=>{});}
 const dateLabel=hydrated?new Date().toLocaleDateString("tr-TR",{weekday:"long",month:"long",day:"numeric"}):"Bugün";
 const activity=summary?.activity,water=summary?.water,pressure=summary?.pressure,medicine=summary?.medicines,meals=summary?.meals;
 const visible=tools.filter(t=>(t.title+" "+t.detail).toLocaleLowerCase("tr-TR").includes(query.trim().toLocaleLowerCase("tr-TR")));
 const firstName=user?.fullName.trim().split(/\s+/)[0];
 const currentDay=activity?Math.min(60,activity.days+1):null;
 return <AppScreen edges={["top","left","right"]} style={s.safe}>
  <StatusBar barStyle="light-content"/>
  <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.page,desktop&&s.wide]}>
   <View style={s.top}>
    <View style={s.brand}><View style={s.logo}><BrandMark size={46}/></View><View><Text style={s.brandName}>Esenivo</Text><Text style={s.brandDate}>{dateLabel}</Text></View></View>
    <View style={[s.topActions,width<380&&{gap:4}]}><ThemeToggle/><Pressable accessibilityRole="button" accessibilityLabel="Sağlık asistanı" onPress={()=>open("/sor")} style={s.topButton}><AppIcon name="chat" color={theme.white}/></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Profil" onPress={()=>open("/profil")} style={s.avatar}>{firstName?<Text style={s.avatarText}>{firstName.charAt(0).toLocaleUpperCase("tr-TR")}</Text>:<AppIcon name="profile" color={theme.ink}/>}</Pressable></View>
   </View>
   <View style={s.greeting}><Text style={[s.greetingText,desktop&&{fontSize:32,lineHeight:39}]}>{firstName?`Merhaba, ${firstName}`:"Merhaba!"}</Text><Text style={s.greetingSub}>Sağlık eğitimin ve günlük kayıtların tek yerde.</Text></View>
   {!query.trim()&&<View style={[s.hero,desktop&&s.heroWide]}>
    <Image source={require("../../assets/images/wellness-hero.jpg")} resizeMode="cover" style={[s.heroImage,desktop&&{width:"58%"}]} accessible={false}/>
    <View style={[s.heroContent,desktop&&s.heroContentWide]}><View style={s.heroTag}><AppIcon name="heart" color="#315D52" size={16}/><Text style={s.heroTagText}>SAĞLIK EĞİTİMİ</Text></View>
     <Text style={[s.heroTitle,desktop&&s.heroTitleWide]}>{welcome?"Esenivo’ya\nhoş geldin.":"Sağlığına\nzaman ayır."}</Text>
     <Text style={s.heroCopy}>Günlük kayıtlarını takip et, güvenilir eğitimleri keşfet.</Text>
     <Pressable accessibilityRole="button" onPress={()=>{dismissWelcome();open("/egitim");}} style={({pressed})=>[s.heroCTA,pressed&&{opacity:.8}]}><Text style={s.heroCTAText}>Eğitimleri keşfet</Text><AppIcon name="arrow" color={theme.white} size={16}/></Pressable>
     {welcome&&<Pressable accessibilityRole="button" onPress={dismissWelcome} style={s.heroDismiss}><Text style={s.heroDismissText}>Daha sonra</Text></Pressable>}
    </View>
   </View>}
   {!query.trim()&&<View style={[s.featureRow,!desktop&&{gap:9}]}>
    <Pressable accessibilityRole="button" accessibilityLabel="3D vücut haritasını aç" onPress={()=>open("/vucut-haritasi")} style={({pressed})=>[s.feature,desktop&&s.featureWide,pressed&&{opacity:.8}]}>
      <Image source={require("../../assets/images/body-model-preview.png")} style={s.modelPreview} resizeMode="contain" accessible={false}/>
      <View style={s.featureContent}><View style={s.featureIcon}><AppIcon name="activity" color="#D6F1E3" size={21}/></View><Text style={s.featureTitle}>3D vücut haritası</Text><Text style={s.featureCopy}>360° model</Text><View style={s.featureLink}><Text style={s.featureLinkText}>İncele</Text><AppIcon name="arrow" size={14} color={theme.white}/></View></View>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="Yapay zekâ asistanını aç" onPress={()=>open("/sor")} style={({pressed})=>[s.feature,s.featureAI,desktop&&s.featureWide,pressed&&{opacity:.8}]}>
      <View style={[s.featureContent,{maxWidth:"100%"}]}><View style={[s.featureIcon,{backgroundColor:"#C1DCCD"}]}><AppIcon name="spark" color="#173E42" size={24}/></View><Text style={[s.featureTitle,{color:theme.ink}]}>Sağlık asistanı</Text><Text style={[s.featureCopy,{color:theme.sub}]}>Yapay zekâ ile öğren</Text><View style={s.featureLink}><Text style={[s.featureLinkText,{color:theme.ink}]}>Soru sor</Text><AppIcon name="arrow" size={14} color={theme.ink}/></View></View>
    </Pressable>
   </View>}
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
      <SectionHeader title="Hızlı erişim"/>
      <View style={s.quickGrid}>{tools.filter(t=>["/egitim","/beslenme","/tarifler","/eczaneler"].includes(t.route)).map(t=><Pressable accessibilityRole="button" key={t.route} onPress={()=>open(t.route)} style={({pressed})=>[s.quickTile,width<390&&{flexBasis:"46%"},pressed&&{opacity:.75}]}><View style={[s.quickIcon,{backgroundColor:t.accent}]}><AppIcon name={t.icon} size={22}/></View><Text style={s.quickLabel}>{t.title}</Text></Pressable>)}</View>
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
      <View style={s.toolGrid}>{tools.slice(0,4).filter(t=>t.route!=="/vucut-haritasi").map(t=><Pressable key={t.route} accessibilityRole="button" onPress={()=>open(t.route)} style={({pressed})=>[s.toolTile,pressed&&{opacity:.8}]}><View style={[s.tileIcon,{backgroundColor:t.accent}]}><AppIcon name={t.icon} size={24}/></View><Text style={s.tileTitle}>{t.title}</Text><Text numberOfLines={2} style={s.tileDetail}>{t.detail}</Text><AppIcon name="arrow" size={16} color="#5B837B"/></Pressable>)}</View>
      <SectionHeader title="Diğer araçlar"/>
      <View style={s.list}>{tools.filter(t=>["/kalori","/yemek-hazirlama","/saglik-kuruluslari"].includes(t.route)).map(t=><AppTool key={t.route} icon={t.icon} label={t.title} detail={t.detail} accent={t.accent} onPress={()=>open(t.route)}/>)}</View>
      <Pressable accessibilityRole="button" onPress={()=>open("/sor")} style={s.assistant}><View style={s.assistantIcon}><AppIcon name="spark" size={26} color="#164348"/></View><View style={{flex:1}}><Text style={s.assistantTitle}>Sağlık asistanına sor</Text><Text style={s.assistantDetail}>Türkçe, genel eğitim yanıtları</Text></View><AppIcon name="arrow" color={theme.ink}/></Pressable>
     </View>
    </View>
    <Text style={s.footer}>Esenivo eğitim ve kişisel kayıt tutma amaçlıdır. Tanı veya tedavi yerine geçmez. Acil durumlarda 112’yi arayın.</Text>
   </>}
  </ScrollView>
 </AppScreen>;
}
const s=StyleSheet.create({
 featureRow:{flexDirection:"row",flexWrap:"wrap",gap:12},feature:{flexGrow:1,flexBasis:140,minWidth:0,position:"relative",overflow:"hidden",backgroundColor:"#6558D3",borderRadius:24,padding:15,minHeight:174,borderWidth:1,borderColor:"#53847F",justifyContent:"center"},featureWide:{minHeight:162,padding:20},featureAI:{backgroundColor:"#E4E0FA",borderColor:"#E5F5E9"},featureContent:{gap:6,maxWidth:"66%",alignItems:"flex-start"},featureIcon:{height:36,width:36,borderRadius:13,alignItems:"center",justifyContent:"center",backgroundColor:"#8175EE"},featureTitle:{fontSize:17,lineHeight:21,fontWeight:"800",color:theme.white,letterSpacing:-.3},featureCopy:{fontSize:12,lineHeight:17,color:theme.muted},featureLink:{flexDirection:"row",alignItems:"center",gap:5,marginTop:5},featureLinkText:{color:theme.white,fontSize:12,fontWeight:"800"},modelPreview:{position:"absolute",right:-15,height:"100%",width:"42%",top:0,opacity:.95},
 hero:{position:"relative",overflow:"hidden",borderRadius:27,minHeight:230,backgroundColor:"#E4E0FA",borderWidth:1,borderColor:"#F0FBF3"},
 heroWide:{minHeight:260},heroImage:{position:"absolute",right:0,top:0,bottom:0,width:"100%",height:"100%"},heroContent:{width:"62%",padding:18,backgroundColor:"#E4E0FA",minHeight:230,justifyContent:"center",gap:10},heroContentWide:{width:"43%",minHeight:260,padding:26,gap:12},heroTag:{flexDirection:"row",alignItems:"center",gap:5},heroTagText:{fontSize:10,fontWeight:"800",letterSpacing:.8,color:"#315D52"},heroTitle:{fontSize:29,lineHeight:31,fontWeight:"800",letterSpacing:-.9,color:theme.ink},heroTitleWide:{fontSize:39,lineHeight:43,letterSpacing:-1.5},heroCopy:{fontSize:13,lineHeight:19,color:"#315B55",fontWeight:"500"},heroCTA:{alignSelf:"flex-start",flexDirection:"row",alignItems:"center",gap:9,backgroundColor:theme.dark,borderRadius:15,paddingHorizontal:13,paddingVertical:12,minHeight:44},heroCTAText:{fontSize:12,fontWeight:"800",color:theme.white},heroDismiss:{alignSelf:"flex-start",paddingVertical:5},heroDismissText:{fontSize:12,fontWeight:"700",color:theme.ink},
 quickGrid:{flexDirection:"row",flexWrap:"wrap",gap:10,marginBottom:12},quickTile:{flexBasis:"22%",flexGrow:1,alignItems:"center",justifyContent:"center",gap:8,minHeight:90,padding:7,borderRadius:18,backgroundColor:"#F3FAF6",borderColor:"#FFFFFF",borderWidth:1},quickIcon:{width:40,height:40,borderRadius:14,alignItems:"center",justifyContent:"center"},quickLabel:{fontWeight:"700",fontSize:12,lineHeight:16,textAlign:"center",color:theme.ink},

 safe:{flex:1,backgroundColor:theme.dark},page:{width:"100%",maxWidth:1160,alignSelf:"center",paddingHorizontal:19,paddingTop:17,paddingBottom:28,gap:18},wide:{paddingHorizontal:30,paddingTop:25,gap:21},
 top:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:8},brand:{flexDirection:"row",alignItems:"center",gap:10},logo:{height:43,width:43,borderRadius:16,backgroundColor:"#103B3C",overflow:"hidden",alignItems:"center",justifyContent:"center"},brandName:{color:theme.white,fontSize:22,fontWeight:"700",letterSpacing:-.8},brandDate:{color:theme.muted,fontSize:12,textTransform:"capitalize",marginTop:2},topActions:{flexDirection:"row",gap:9,alignItems:"center"},topButton:{borderRadius:24,height:42,width:42,alignItems:"center",justifyContent:"center",backgroundColor:"#315C60",borderWidth:1,borderColor:"#759B96"},avatar:{width:44,height:44,borderRadius:24,alignItems:"center",justifyContent:"center",backgroundColor:"#CBE7DB",borderWidth:2,borderColor:"#E5F7ED"},avatarText:{color:theme.ink,fontSize:19,fontWeight:"700"},
 greeting:{gap:4},greetingText:{fontSize:29,fontWeight:"700",letterSpacing:-.8,lineHeight:35,color:theme.white},greetingSub:{color:"#CDE6DD",fontSize:13,lineHeight:20},
 search:{flexDirection:"row",alignItems:"center",gap:11,minHeight:54,padding:8,paddingRight:14,backgroundColor:"rgba(230,244,236,0.9)",borderWidth:1,borderColor:"#E7F5EC",borderRadius:30},searchCircle:{width:36,height:36,justifyContent:"center",alignItems:"center",backgroundColor:"#FAFFFC",borderRadius:22},searchInput:{flex:1,minWidth:0,color:theme.ink,fontSize:14,paddingVertical:6},
 workspace:{gap:23},workspaceWide:{flexDirection:"row",alignItems:"flex-start",gap:20},main:{minWidth:0,gap:10},side:{minWidth:0,gap:10},metricGrid:{flexDirection:"row",flexWrap:"wrap",gap:10,marginBottom:12},metric:{flexBasis:"46%",flexGrow:1,minWidth:0,backgroundColor:"#F3FAF6",borderWidth:1,borderColor:"#F8FFF9",borderRadius:22,padding:13,minHeight:126,justifyContent:"space-between"},metricTop:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:4},metricTitle:{color:theme.sub,fontWeight:"700",fontSize:14},metricBody:{flexDirection:"row",alignItems:"center",gap:4},value:{fontSize:23,fontWeight:"700",color:theme.ink,letterSpacing:-.65},metricDetail:{fontSize:13,lineHeight:18,color:theme.sub,marginTop:4},metricIcon:{width:50,height:50,borderRadius:27,alignItems:"center",justifyContent:"center"},
 workout:{minHeight:215,position:"relative",overflow:"hidden",borderRadius:24,borderWidth:1,borderColor:"#E5F6EB",backgroundColor:"#C4D7CF",marginBottom:3},workoutImage:{position:"absolute",width:"100%",height:"100%"},workoutBody:{padding:18,flex:1,justifyContent:"center",alignItems:"flex-start",maxWidth:"62%",gap:8},workoutChip:{flexDirection:"row",alignItems:"center",gap:4,backgroundColor:"#E7F4E9",paddingHorizontal:10,paddingVertical:6,borderRadius:20},workoutChipText:{color:theme.ink,fontSize:10,fontWeight:"800",letterSpacing:.5},workoutTitle:{fontSize:23,lineHeight:27,fontWeight:"700",letterSpacing:-.5,color:"#102E32"},workoutCopy:{fontSize:12,lineHeight:17,color:"#244B4F",fontWeight:"600"},workoutGo:{flexDirection:"row",alignItems:"center",gap:7,paddingHorizontal:11,paddingVertical:10,borderRadius:20,backgroundColor:"#12383D",marginTop:5},workoutGoText:{fontSize:11,fontWeight:"700",color:"#F3FFF8"},
 progressCard:{flexDirection:"row",alignItems:"center",gap:14,padding:13},progressHeading:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},progressTitle:{fontWeight:"700",fontSize:16,color:theme.ink},progressPercent:{fontSize:12,color:theme.sub,fontWeight:"700"},progressTrack:{height:8,borderRadius:6,backgroundColor:"#C6DCD3",overflow:"hidden",marginVertical:7},progressFill:{height:8,backgroundColor:"#387C72",borderRadius:6},progressCopy:{color:theme.sub,fontSize:11},
 toolGrid:{flexDirection:"row",flexWrap:"wrap",gap:10},toolTile:{flexBasis:"46%",flexGrow:1,borderRadius:21,minWidth:0,backgroundColor:"#F3FAF6",borderWidth:1,borderColor:"#F8FFFA",padding:13,gap:5},tileIcon:{width:44,height:44,borderRadius:15,alignItems:"center",justifyContent:"center",marginBottom:2},tileTitle:{fontSize:14,fontWeight:"700",color:theme.ink},tileDetail:{color:theme.sub,fontSize:13,lineHeight:18},assistant:{flexDirection:"row",alignItems:"center",gap:12,backgroundColor:"#C7E8D8",padding:15,borderRadius:22,borderWidth:1,borderColor:"#DCF6E7",marginTop:3},assistantIcon:{width:47,height:47,borderRadius:17,backgroundColor:"#ECFCF2",alignItems:"center",justifyContent:"center"},assistantTitle:{color:theme.ink,fontWeight:"700",fontSize:14},assistantDetail:{color:theme.sub,fontSize:11,marginTop:4},footer:{color:"#C4DCD3",fontSize:11,lineHeight:18,marginTop:4,textAlign:"center"},list:{gap:8},empty:{fontSize:14,color:theme.ink},error:{borderRadius:15,padding:10,backgroundColor:"#F8DFD7"},errorText:{color:"#7D3C35",fontWeight:"600",fontSize:12}
});
