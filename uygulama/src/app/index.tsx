import React, { useCallback, useState } from "react";
import {
  View, Text, ScrollView, StyleSheet, Pressable, StatusBar,
  Image, Platform,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useResponsiveWidth } from "../hooks/use-responsive-width";
import { ToolIcon } from "../components/HealthArt";
import { getStoredUser, type AuthUser } from "../services/auth-client";
import { dashboardSummary, dateKey, type DashboardSummary } from "../data/dashboard.cjs";

type Route = "/" | "/aktivite" | "/tansiyon" | "/egitim" | "/ilaclarim" | "/sor" | "/su-takibi" | "/beslenme" | "/kalori" | "/yemek-hazirlama";
type IconRoute = Exclude<Route, "/yemek-hazirlama">;
type Feature = { route: Route; title: string; detail: string; color: string; icon?: IconRoute };
const features: Feature[] = [
  {route:"/sor",title:"Sağlık Asistanı",detail:"Genel sağlık sorularına anlaşılır yanıtlar.",color:"#E4F1FF"},
  {route:"/aktivite",title:"Fiziksel aktivite",detail:"60 günlük program ve kas rehberi.",color:"#E7F4EA"},
  {route:"/egitim",title:"Hasta eğitimi",detail:"Sağlık konularını adım adım öğren.",color:"#F0EAFE"},
  {route:"/tansiyon",title:"Tansiyon günlüğü",detail:"Ölçümlerini güvenle kaydet.",color:"#FCE9E7"},
  {route:"/ilaclarim",title:"İlaçlarım",detail:"Kullanım saatlerini ve kayıtlarını yönet.",color:"#EEE9FC"},
  {route:"/su-takibi",title:"Su takibi",detail:"Günlük tüketimini not al.",color:"#E3F3FB"},
  {route:"/beslenme",title:"Beslenme günlüğü",detail:"Öğünlerini ve besin değerlerini incele.",color:"#E9F3DE"},
  {route:"/kalori",title:"Kalori hesaplayıcı",detail:"Günlük enerji harcamanı hesapla.",color:"#FFF0D9"},
  {route:"/yemek-hazirlama",icon:"/beslenme",title:"Tarif stüdyosu",detail:"Porsiyon, liste ve pişirme adımları.",color:"#FCEBD8"},
];
const ink = "#192D39";
const serif=Platform.OS==="web"?"Georgia":Platform.OS==="ios"?"Georgia":"serif";
const muted = "#56635D";
function FeatureIcon({feature, active=false}:{feature: Feature; active?:boolean}) {
  return <ToolIcon route={feature.icon ?? feature.route as IconRoute} active={active}/>;
}
function open(route: Route) { router.push(route); }
function Progress({value,color}:{value:number;color:string}) {
  return <View style={s.progressTrack}><View style={{height:"100%",width:`${Math.max(0,Math.min(100,value))}%`,backgroundColor:color,borderRadius:8}}/></View>;
}
function Metric({title,value,detail,route,color,percent,wide}:{title:string;value:string;detail:string;route:IconRoute;color:string;percent?:number;wide:boolean}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={title+": "+value+" "+detail} onPress={()=>open(route)} style={({pressed})=>[s.metric,wide?s.metricWide:s.metricNarrow,pressed&&s.pressed]}>
    <View style={s.metricTop}><View style={[s.iconBox,{backgroundColor:color}]}><ToolIcon route={route}/></View><Text style={s.arrow}>→</Text></View>
    <Text style={s.metricTitle}>{title}</Text><Text style={s.metricValue}>{value}</Text><Text style={s.metricDetail}>{detail}</Text>
    {percent!==undefined&&<Progress value={percent} color={route==="/su-takibi"?"#3F99B6":"#359582"}/>}
  </Pressable>;
}
export default function AnaSayfa() {
  const {width, hydrated} = useResponsiveWidth();
  const desktop = width >= 930;
  const broad = width >= 760;
  const fourMetrics = width >= 970;
  const [summary,setSummary] = useState<DashboardSummary|null>(null);
  const [user,setUser] = useState<AuthUser|null>(null);
  const [loadError,setLoadError] = useState(false);
  const [attempt,setAttempt] = useState(0);
  const [searchOpen,setSearchOpen] = useState(false);
  const now = new Date();
  const dateLabel = hydrated ? now.toLocaleDateString("tr-TR",{weekday:"long",day:"numeric",month:"long"}) : "Genel bakış";
  useFocusEffect(useCallback(()=>{
    let alive = true;
    setSummary(null); setUser(null); setLoadError(false);
    const load = async()=>{
      const account = await getStoredUser();
      const suffix = "/account-"+(account?encodeURIComponent(account.id):"guest");
      const read = async(base:string,tail="")=>{
        const stored = await AsyncStorage.getItem(base+suffix+tail);
        return stored ?? (!account ? await AsyncStorage.getItem(base+tail) : null);
      };
      const today = dateKey(new Date());
      const [water,pressure,activity,medicines,meals] = await Promise.all([
        read("@saglik/su-takibi-v1"),read("@saglik/tansiyon-v1"),
        read("@iyi-yasam/activity-progress-v1"),read("@iyi-yasam/ilaclarim-v1"),
        read("@iyi-yasam/beslenme-v1","/"+today),
      ]);
      if(alive){setUser(account);setSummary(dashboardSummary({water,pressure,activity,medicines,meals}));}
    };
    void load().catch(()=>{if(alive)setLoadError(true);});
    return ()=>{alive=false;};
    // A retry deliberately re-runs the focused read, even when the inputs are unchanged.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[attempt]));
  const water=summary?.water;
  const activity=summary?.activity;
  const pressure=summary?.pressure;
  const medicines=summary?.medicines;
  const meals=summary?.meals;
  const pressureValue=pressure?.latest ? `${pressure.latest.systolic}/${pressure.latest.diastolic}` : "—";
  const maxMinutes=Math.max(1,...(activity?.week.map(d=>d.minutes)??[]));
  const accountPath = user ? "/account" : "/auth";
  return <SafeAreaView style={s.safe} edges={desktop?["left","right","bottom"]:["top","left","right","bottom"]}>
    <StatusBar barStyle="dark-content"/>
    <ScrollView style={s.main} contentContainerStyle={[s.content,desktop&&s.contentDesktop]} showsVerticalScrollIndicator={false}>
      <View style={s.header}>
        <View style={{flex:1}}>
          {!desktop&&<View style={s.mobileBrand}><View style={s.brandMark}><Text style={s.brandMarkText}>İY</Text></View><Text style={s.mobileBrandName}>iyi yaşam.</Text></View>}
          <Text style={s.date}>{dateLabel}</Text>
        </View>
        {!desktop&&<Pressable accessibilityRole="button" accessibilityLabel="Menüyü aç veya kapat" accessibilityState={{expanded:searchOpen}} onPress={()=>setSearchOpen(v=>!v)} style={s.menuButton}><Text style={s.menuText}>{searchOpen?"✕":"☰"}</Text></Pressable>}
        <Pressable accessibilityRole="button" onPress={()=>router.push(accountPath)} style={s.profile}><View style={s.avatar}><Text style={s.avatarText}>{user?.fullName.trim().charAt(0).toLocaleUpperCase("tr-TR")||"İ"}</Text></View><View><Text style={s.profileText}>{user?.fullName||"Misafir"}</Text><Text style={s.profileSmall}>{user?"Hesabım":"Giriş yap"}</Text></View></Pressable>
      </View>
      {searchOpen&&!desktop&&<View style={s.mobileMenu}>{features.map(f=><Pressable key={f.route} onPress={()=>{setSearchOpen(false);open(f.route);}} accessibilityRole="button" style={s.menuItem}><FeatureIcon feature={f}/><Text style={s.menuItemText}>{f.title}</Text><Text style={s.arrow}>›</Text></Pressable>)}</View>}
      <View style={[s.hero,broad&&s.heroWide]}>
        <View style={s.heroBody}>
          <Text style={s.heroKicker}>{user?`Merhaba, ${user.fullName.split(" ")[0]}.`:"KENDİ SAĞLIK REHBERİN"}</Text>
          <Text style={[s.heroTitle,broad&&s.heroTitleWide]}>Sağlığın için{"\n"}küçük, gerçek{"\n"}adımlar.</Text>
          <Text style={s.heroCopy}>Sağlık bilgini artır, günlük alışkanlıklarını takip et. İhtiyacın olduğunda bir soru sor.</Text>
          <View style={s.heroButtons}>
            <Pressable accessibilityRole="button" onPress={()=>open("/sor")} style={({pressed})=>[s.primary,pressed&&s.pressed]}><Text style={s.primaryText}>Asistana sor</Text><Text style={s.primaryText}>↗</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={()=>open("/egitim")} style={s.secondary}><Text style={s.secondaryText}>Eğitim kütüphanesi →</Text></Pressable>
          </View>
        </View>
        <View style={[s.heroImageWrap,broad&&s.heroImageWide]}><Image source={require("../../assets/images/wellness-hero.jpg")} accessibilityLabel="Dijital tablet taşıyan sağlık profesyoneli" style={s.heroImg} resizeMode="cover"/></View>
      </View>
        <View style={s.sectionHead}><View><Text style={s.sectionTitle}>Bugünkü durumun</Text><Text style={s.sectionSub}>Kendi cihazındaki sağlık kayıtlarının özeti</Text></View></View>
        {loadError&&<Pressable accessibilityRole="button" onPress={()=>setAttempt(v=>v+1)} style={s.error}><Text style={s.errorText}>Kayıtlar okunamadı. Tekrar dene ↻</Text></Pressable>}
        <View style={s.metrics}>
          <Metric wide={fourMetrics} title="Su tüketimi" value={water?`${water.ml} ml`:"—"} detail={water?water.goal?`Hedef: ${water.goal} ml`:"Henüz hedef kaydı yok":loadError?"Kayıt okunamadı":summary?"Kayıt okunamadı":"Yükleniyor"} route="/su-takibi" color="#E2F1FA" percent={water?.goal?water.ml/water.goal*100:undefined}/>
          <Metric wide={fourMetrics} title="Tansiyon" value={pressureValue} detail={pressure?.latest?`Son ölçüm · ${new Date(pressure.latest.date).toLocaleDateString("tr-TR")}`:pressure?"Henüz ölçüm yok":summary?"Kayıt okunamadı":"Ölçüm kaydet"} route="/tansiyon" color="#FBE7E4"/>
          <Metric wide={fourMetrics} title="İlaç takibi" value={medicines?`${medicines.taken} / ${medicines.total}`:"—"} detail={medicines?medicines.total?"Bugünkü planlanan doz":"Henüz ilaç kaydı yok":summary?"Kayıt okunamadı":"İlaçlarını düzenle"} route="/ilaclarim" color="#EDE9FB" percent={medicines?.total?medicines.taken/medicines.total*100:undefined}/>
          <Metric wide={fourMetrics} title="Öğünler" value={meals?`${meals.count} öğün`:"—"} detail={meals?"Bugün kaydedilen öğün":summary?"Kayıt okunamadı":"Beslenme günlüğü"} route="/beslenme" color="#E9F4DE"/>
        </View>
        <View style={[s.highlightRow,broad&&s.highlightWide]}>
          <View style={[s.activityCard,broad&&{flex:1.2}]}>
            <View style={s.cardHeader}><View style={{flex:1}}><Text style={s.cardTitle}>Hareket yolculuğun</Text><Text style={s.sectionSub}>60 günlük aktivite programı</Text></View><View style={[s.iconBox,{backgroundColor:"#E2F3EA"}]}><ToolIcon route="/aktivite"/></View></View>
            <View style={s.activitySummary}><Text style={s.activityNumber}>{activity?activity.days:"—"}<Text style={s.activityTotal}> / 60 gün</Text></Text><Text style={s.activityPct}>{activity?`%${activity.percent}`:"—"}</Text></View>
            <Progress value={activity?.percent??0} color="#2D8A71"/>
            <Text style={s.chartTitle}>Son 7 gün · aktivite süresi (dk)</Text>
            {activity?<View style={s.chart}>{activity.week.map(day=><View key={day.date} style={s.chartCol}><Text style={s.barValue}>{day.minutes}</Text><View style={s.barSpace}><View style={[s.bar,{height:day.minutes?Math.max(6,day.minutes/maxMinutes*72):3,backgroundColor:day.minutes?"#369C87":"#DCE8E4"}]}/></View><Text style={s.barLabel}>{day.label}</Text></View>)}</View>:<Text style={s.sectionSub}>Aktivite kaydın henüz yüklenmedi.</Text>}
            <Pressable accessibilityRole="button" onPress={()=>open("/aktivite")} style={s.cardButton}><Text style={s.cardButtonText}>Programa geç</Text><Text style={s.cardButtonText}>→</Text></Pressable>
          </View>
          <Pressable accessibilityRole="button" onPress={()=>open("/yemek-hazirlama")} style={({pressed})=>[s.mealCard,broad&&{flex:1},pressed&&s.pressed]}>
            <Image source={require("../../assets/images/meal-studio.jpg")} accessibilityLabel="Çeşitli dengeli yemek sunumları" style={s.mealImage} resizeMode="cover"/>
            <View style={s.mealBody}><Text style={s.mealEyebrow}>YEMEK HAZIRLAMA</Text><Text style={s.mealTitle}>Mutfakta yeni bir başlangıç.</Text><Text style={s.mealCopy}>Tarifleri seç, porsiyonları düzenle, alışveriş listeni ve hazırlık adımlarını takip et.</Text><Text style={s.mealLink}>Tarif stüdyosunu aç →</Text></View>
          </Pressable>
        </View>
        <View style={s.sectionHead}><View><Text style={s.sectionTitle}>Tüm sağlık araçları</Text><Text style={s.sectionSub}>İhtiyacın olan araca hızlıca ulaş.</Text></View></View>
        <View style={s.toolGrid}>{features.map(f=><Pressable key={f.route} accessibilityRole="button" onPress={()=>open(f.route)} style={({pressed})=>[s.toolCard,broad&&s.toolCardWide,pressed&&s.pressed]}><View style={[s.iconBox,{backgroundColor:f.color}]}><FeatureIcon feature={f}/></View><View style={{flex:1}}><Text style={s.toolTitle}>{f.title}</Text><Text style={s.toolDetail}>{f.detail}</Text></View><Text style={s.arrow}>→</Text></Pressable>)}</View>
        <View style={s.footer}><Text style={s.footerText}>İyi Yaşam, eğitim ve kişisel kayıt tutma amaçlıdır; teşhis veya tedavi yerine geçmez. Acil durumlarda 112’yi arayın.</Text></View>
      </ScrollView>
  </SafeAreaView>;
}
const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:"#F5F1E8"},main:{flex:1},content:{width:"100%",maxWidth:1440,alignSelf:"center",padding:18,paddingBottom:40},contentDesktop:{paddingHorizontal:42,paddingTop:22},
 header:{flexDirection:"row",alignItems:"center",gap:12,marginBottom:19},date:{fontSize:13,color:muted,fontWeight:"600",textTransform:"capitalize"},mobileBrand:{flexDirection:"row",alignItems:"center",gap:10,marginBottom:10},brandMark:{width:36,height:36,backgroundColor:ink,alignItems:"center",justifyContent:"center"},brandMarkText:{color:"#FFF9EE",fontSize:13,fontWeight:"700"},mobileBrandName:{fontSize:25,color:ink,fontFamily:serif,letterSpacing:-1},profile:{flexDirection:"row",alignItems:"center",gap:9,padding:4},avatar:{height:38,width:38,borderRadius:19,backgroundColor:"#DED8C8",justifyContent:"center",alignItems:"center"},avatarText:{fontSize:17,fontWeight:"700",color:ink},profileText:{fontSize:13,color:ink,fontWeight:"700",maxWidth:135},profileSmall:{fontSize:11,color:muted,marginTop:2},menuButton:{width:40,height:40,borderWidth:1,borderColor:"#D9D3C7",alignItems:"center",justifyContent:"center"},menuText:{fontSize:20,color:ink},mobileMenu:{borderWidth:1,borderColor:"#D9D3C7",backgroundColor:"#FFFDFA",marginBottom:20,padding:10},menuItem:{flexDirection:"row",alignItems:"center",gap:10,padding:10},menuItemText:{flex:1,fontWeight:"700",color:ink},
 hero:{borderTopWidth:1,borderTopColor:"#D9D3C7",borderBottomWidth:1,borderBottomColor:"#D9D3C7",overflow:"hidden",marginBottom:32},heroWide:{flexDirection:"row",minHeight:410},heroBody:{paddingVertical:32,paddingHorizontal:6,flex:1,justifyContent:"center"},heroKicker:{color:"#9E492F",fontSize:12,fontWeight:"700",letterSpacing:1.5,marginBottom:17},heroTitle:{fontFamily:serif,color:ink,fontSize:48,lineHeight:51,letterSpacing:-2},heroTitleWide:{fontSize:66,lineHeight:70,letterSpacing:-3},heroCopy:{fontSize:15,lineHeight:24,color:muted,marginTop:17,maxWidth:410},heroButtons:{flexDirection:"row",gap:12,flexWrap:"wrap",alignItems:"center",marginTop:23},primary:{backgroundColor:ink,paddingHorizontal:19,paddingVertical:16,flexDirection:"row",gap:22,alignItems:"center"},primaryText:{color:"#FFF9EE",fontSize:13,fontWeight:"700"},secondary:{paddingVertical:12,paddingHorizontal:5},secondaryText:{fontSize:13,fontWeight:"700",color:"#9E492F"},heroImageWrap:{height:270,position:"relative"},heroImageWide:{width:"45%",height:"auto",minHeight:410},heroImg:{width:"100%",height:"100%",position:"absolute"},imageCaption:{position:"absolute",left:0,bottom:0,backgroundColor:ink,paddingVertical:11,paddingHorizontal:15},captionText:{color:"#FFF9EE",fontSize:12,fontWeight:"600"},
 sectionHead:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:15,marginTop:2,gap:8},sectionTitle:{fontSize:30,fontFamily:serif,color:ink,letterSpacing:-.7},sectionSub:{fontSize:13,lineHeight:20,color:muted,marginTop:4},metrics:{flexDirection:"row",flexWrap:"wrap",gap:0,borderTopWidth:1,borderLeftWidth:1,borderColor:"#D9D3C7",marginBottom:30},metric:{backgroundColor:"#FFFDFA",padding:19,borderRightWidth:1,borderBottomWidth:1,borderColor:"#D9D3C7",minHeight:155},metricWide:{flexBasis:"25%",flexGrow:1},metricNarrow:{flexBasis:"50%",flexGrow:1},metricTop:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:10},iconBox:{width:40,height:40,alignItems:"center",justifyContent:"center"},arrow:{fontSize:19,color:"#9E492F",fontWeight:"600"},metricTitle:{fontSize:12,color:muted,fontWeight:"600"},metricValue:{color:ink,fontSize:31,fontFamily:serif,letterSpacing:-.7,marginTop:4},metricDetail:{fontSize:11,lineHeight:17,color:muted,marginTop:4,flex:1},progressTrack:{height:5,backgroundColor:"#E4E0D8",overflow:"hidden",marginTop:10},
 highlightRow:{gap:16,marginBottom:32},highlightWide:{flexDirection:"row",alignItems:"stretch"},activityCard:{padding:23,backgroundColor:"#FFFDFA",borderWidth:1,borderColor:"#D9D3C7"},cardHeader:{flexDirection:"row",alignItems:"center",gap:10},cardTitle:{fontSize:25,fontFamily:serif,color:ink,letterSpacing:-.5},activitySummary:{flexDirection:"row",justifyContent:"space-between",alignItems:"baseline",marginTop:16},activityNumber:{fontSize:42,color:ink,fontFamily:serif,letterSpacing:-.8},activityTotal:{fontSize:13,color:muted},activityPct:{color:"#9E492F",fontSize:14,fontWeight:"700"},chartTitle:{color:muted,fontSize:12,fontWeight:"600",marginTop:20,marginBottom:8},chart:{flexDirection:"row",justifyContent:"space-between",gap:5,marginBottom:16},chartCol:{flex:1,alignItems:"center",gap:4},barValue:{fontSize:11,color:muted},barSpace:{height:74,justifyContent:"flex-end",alignItems:"center",width:"100%"},bar:{width:"65%",maxWidth:28},barLabel:{fontSize:11,color:muted},cardButton:{marginTop:6,flexDirection:"row",justifyContent:"space-between",alignItems:"center",backgroundColor:ink,padding:14},cardButtonText:{color:"#FFF9EE",fontSize:13,fontWeight:"700"},
 mealCard:{overflow:"hidden",backgroundColor:"#E9DDCB",borderWidth:1,borderColor:"#D9D3C7"},mealImage:{width:"100%",height:195},mealBody:{padding:20,flex:1,justifyContent:"center"},mealEyebrow:{color:"#9E492F",fontWeight:"700",fontSize:10,letterSpacing:1.1},mealTitle:{color:ink,fontSize:28,fontFamily:serif,letterSpacing:-.5,marginTop:7},mealCopy:{color:muted,fontSize:13,lineHeight:20,marginTop:7},mealLink:{fontSize:13,fontWeight:"700",color:"#9E492F",marginTop:14},toolGrid:{flexDirection:"row",flexWrap:"wrap",gap:0,borderTopWidth:1,borderLeftWidth:1,borderColor:"#D9D3C7"},toolCard:{flexBasis:"100%",flexGrow:1,flexDirection:"row",alignItems:"center",gap:13,padding:17,borderRightWidth:1,borderBottomWidth:1,borderColor:"#D9D3C7"},toolCardWide:{flexBasis:"33.3%"},toolTitle:{fontSize:14,color:ink,fontWeight:"700"},toolDetail:{fontSize:12,color:muted,lineHeight:18,marginTop:4},footer:{marginTop:26,paddingTop:16,borderTopWidth:1,borderTopColor:"#D9D3C7"},footerText:{color:muted,fontSize:12,lineHeight:19},pressed:{opacity:.78},error:{padding:10,backgroundColor:"#FFE9E3",marginBottom:10},errorText:{color:"#8D382E",fontSize:13,fontWeight:"700"}
});
