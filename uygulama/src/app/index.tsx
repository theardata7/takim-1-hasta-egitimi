import React, { useCallback, useState } from "react";
import {
  View, Text, ScrollView, StyleSheet, Pressable, StatusBar,
  Image,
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
  {route:"/kalori",title:"Kalori hesaplayıcı",detail:"Besinlerin yaklaşık değerlerini öğren.",color:"#FFF0D9"},
  {route:"/yemek-hazirlama",icon:"/beslenme",title:"Tarif stüdyosu",detail:"Porsiyon, liste ve pişirme adımları.",color:"#FCEBD8"},
];
const ink = "#142C32";
const muted = "#586E73";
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
  const desktop = width >= 1060;
  const broad = width >= 760;
  const fourMetrics = width >= 1220 || (width >= 800 && !desktop);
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
  return <SafeAreaView style={s.safe}>
    <StatusBar barStyle="dark-content"/>
    <View style={s.shell}>
      {desktop&&<View style={s.sidebar}>
        <View style={s.brand}><View style={s.brandMark}><Text style={s.brandMarkText}>✚</Text></View><View><Text style={s.brandName}>İyi Yaşam</Text><Text style={s.brandSmall}>Sağlık asistanın</Text></View></View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.navContent}>
          <Text style={s.navLabel}>GENEL</Text>
          <Pressable accessibilityRole="button" onPress={()=>open("/")} style={s.navActive}><ToolIcon route="/" active/><Text style={s.navTextActive}>Genel bakış</Text></Pressable>
          {features.slice(0,3).map(f=><Pressable key={f.route} accessibilityRole="button" onPress={()=>open(f.route)} style={({pressed})=>[s.nav,pressed&&s.navActive]}><FeatureIcon feature={f} active/><Text style={s.navText}>{f.title}</Text></Pressable>)}
          <Text style={s.navLabel}>TAKİP VE GÜNLÜKLER</Text>
          {features.slice(3,7).map(f=><Pressable key={f.route} accessibilityRole="button" onPress={()=>open(f.route)} style={({pressed})=>[s.nav,pressed&&s.navActive]}><FeatureIcon feature={f} active/><Text style={s.navText}>{f.title}</Text></Pressable>)}
          <Text style={s.navLabel}>BESLENME ARAÇLARI</Text>
          {features.slice(7).map(f=><Pressable key={f.route} accessibilityRole="button" onPress={()=>open(f.route)} style={({pressed})=>[s.nav,pressed&&s.navActive]}><FeatureIcon feature={f} active/><Text style={s.navText}>{f.title}</Text></Pressable>)}
          <View style={s.sideHelp}><Text style={s.sideHelpTitle}>Sağlığın, senin kontrolünde.</Text><Text style={s.sideHelpText}>Kayıtların ve öğrenme araçların tek yerde.</Text><Pressable accessibilityRole="button" onPress={()=>router.push(accountPath)}><Text style={s.sideLink}>Hesabımı yönet →</Text></Pressable></View>
        </ScrollView>
      </View>}
      <ScrollView style={s.main} contentContainerStyle={[s.content,desktop&&s.contentDesktop]} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <View style={{flex:1}}>
            {!desktop&&<View style={s.mobileBrand}><View style={s.brandMark}><Text style={s.brandMarkText}>✚</Text></View><Text style={s.mobileBrandName}>İyi Yaşam</Text></View>}
            <Text style={s.date}>{dateLabel}</Text>
          </View>
          {!desktop&&<Pressable accessibilityRole="button" accessibilityLabel="Menüyü aç veya kapat" accessibilityState={{expanded:searchOpen}} onPress={()=>setSearchOpen(v=>!v)} style={s.menuButton}><Text style={s.menuText}>{searchOpen?"✕":"☰"}</Text></Pressable>}
          <Pressable accessibilityRole="button" onPress={()=>router.push(accountPath)} style={s.profile}>
            <View style={s.avatar}><Text style={s.avatarText}>{user?.fullName.trim().charAt(0).toLocaleUpperCase("tr-TR")||"İ"}</Text></View>
            {desktop&&<View><Text style={s.profileText}>{user?.fullName||"Misafir"}</Text><Text style={s.profileSmall}>{user?"Hesabım":"Giriş yap"}</Text></View>}
          </Pressable>
        </View>
        {searchOpen&&!desktop&&<View style={s.mobileMenu}>{features.map(f=><Pressable key={f.route} onPress={()=>{setSearchOpen(false);open(f.route);}} accessibilityRole="button" style={s.menuItem}><FeatureIcon feature={f}/><Text style={s.menuItemText}>{f.title}</Text><Text style={s.arrow}>›</Text></Pressable>)}</View>}
        <Text style={[s.greeting,desktop&&s.greetingLarge]}>{user?`Merhaba, ${user.fullName.split(" ")[0]}.`:"Sağlığına iyi bak."}</Text>
        <Text style={s.subtitle}>Günlük kayıtların, sağlık bilgilerin ve iyi yaşam araçların.</Text>
        <View style={[s.hero,broad&&s.heroWide]}>
          <View style={s.heroBody}>
            <View style={s.aiTag}><Text style={s.aiSpark}>✦</Text><Text style={s.aiTagText}>YAPAY ZEKÂ DESTEKLİ</Text></View>
            <Text style={[s.heroTitle,broad&&s.heroTitleWide]}>Sağlık bilgisi,{"\n"}bir soru uzağında.</Text>
            <Text style={s.heroCopy}>Merak ettiğin sağlık konularını öğren, eğitimleri keşfet ve kendi kayıtlarını düzenle.</Text>
            <View style={s.heroButtons}>
              <Pressable accessibilityRole="button" onPress={()=>open("/sor")} style={({pressed})=>[s.primary,pressed&&s.pressed]}><Text style={s.primaryText}>Asistana sor</Text><Text style={s.primaryText}>→</Text></Pressable>
              <Pressable accessibilityRole="button" onPress={()=>open("/egitim")} style={s.secondary}><Text style={s.secondaryText}>Eğitimleri keşfet →</Text></Pressable>
            </View>
          </View>
          <View style={[s.heroImageWrap,broad&&s.heroImageWide]}><Image source={require("../../assets/images/wellness-hero.jpg")} accessibilityLabel="Dijital tablet taşıyan sağlık profesyoneli" style={s.heroImg} resizeMode="cover"/></View>
        </View>
        {!desktop && <View style={s.quickRow}>{[features[0],features[2],features[4],features[5]].map((feature,i)=><Pressable key={feature.route} accessibilityRole="button" onPress={()=>open(feature.route)} style={s.quickCard}><View style={[s.quickIcon,{backgroundColor:feature.color}]}><FeatureIcon feature={feature}/></View><Text style={s.quickLabel}>{["Asistan","Eğitim","İlaçlar","Su"][i]}</Text></Pressable>)}</View>}
        <View style={s.sectionHead}><View><Text style={s.sectionTitle}>Bugünkü durumun</Text><Text style={s.sectionSub}>Kendi cihazındaki sağlık kayıtlarının özeti</Text></View><Text style={s.smallLabel}>GÜNLÜK</Text></View>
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
    </View>
  </SafeAreaView>;
}
const s=StyleSheet.create({
  quickRow:{flexDirection:"row",gap:8,marginBottom:24},quickCard:{flex:1,backgroundColor:"white",borderRadius:15,paddingVertical:13,alignItems:"center",gap:7,borderWidth:1,borderColor:"#E0E8E5"},quickIcon:{width:43,height:43,borderRadius:14,alignItems:"center",justifyContent:"center"},quickLabel:{fontSize:11,fontWeight:"800",color:ink},
  safe:{flex:1,backgroundColor:"#F5F8F7"},shell:{flex:1,flexDirection:"row"},sidebar:{width:248,backgroundColor:"#142F35",paddingHorizontal:18,paddingTop:24,paddingBottom:12},
  brand:{flexDirection:"row",alignItems:"center",gap:11,paddingHorizontal:8,marginBottom:25},brandMark:{width:42,height:42,borderRadius:14,backgroundColor:"#ACDDC8",alignItems:"center",justifyContent:"center"},brandMarkText:{color:"#17463C",fontSize:25,fontWeight:"900"},brandName:{color:"#F6FFFB",fontSize:23,fontWeight:"800",letterSpacing:-.7},brandSmall:{color:"#B2C9C5",fontSize:11,marginTop:2},navContent:{gap:3,paddingBottom:16},navLabel:{color:"#A1BEB9",fontSize:10,letterSpacing:1.1,fontWeight:"800",marginTop:20,marginBottom:7,marginLeft:10},nav:{flexDirection:"row",alignItems:"center",gap:11,paddingHorizontal:10,minHeight:43,borderRadius:10},navActive:{flexDirection:"row",alignItems:"center",gap:11,paddingHorizontal:10,minHeight:43,borderRadius:10,backgroundColor:"#287466"},navText:{color:"#DDECE8",fontSize:13,fontWeight:"600"},navTextActive:{color:"white",fontSize:13,fontWeight:"800"},sideHelp:{marginTop:26,backgroundColor:"#20454A",borderRadius:14,padding:15},sideHelpTitle:{color:"#E9F8F2",fontWeight:"800",fontSize:15,lineHeight:21},sideHelpText:{color:"#B8CDC7",fontSize:12,lineHeight:18,marginTop:6},sideLink:{color:"#B6EDCF",fontSize:12,fontWeight:"800",marginTop:12},
  main:{flex:1},content:{padding:16,paddingBottom:38,width:"100%",maxWidth:1580,alignSelf:"center"},contentDesktop:{paddingHorizontal:32,paddingTop:24},header:{flexDirection:"row",alignItems:"center",gap:10,marginBottom:20},date:{fontSize:13,color:muted,fontWeight:"600",textTransform:"capitalize"},mobileBrand:{flexDirection:"row",alignItems:"center",gap:10,marginBottom:9},mobileBrandName:{fontSize:22,color:ink,fontWeight:"800",letterSpacing:-.7},profile:{flexDirection:"row",alignItems:"center",gap:9,padding:4},avatar:{height:42,width:42,borderRadius:21,backgroundColor:"#DCEEE6",justifyContent:"center",alignItems:"center"},avatarText:{fontSize:18,fontWeight:"800",color:"#246A56"},profileText:{fontSize:13,color:ink,fontWeight:"800",maxWidth:130},profileSmall:{fontSize:11,color:muted,marginTop:2},menuButton:{width:40,height:40,backgroundColor:"#FFFFFF",borderRadius:12,alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"#E1E9E6"},menuText:{fontSize:20,color:ink},mobileMenu:{backgroundColor:"white",borderRadius:18,padding:10,marginBottom:20},menuItem:{flexDirection:"row",alignItems:"center",gap:10,padding:10},menuItemText:{flex:1,fontWeight:"700",color:ink},greeting:{fontSize:32,fontWeight:"900",color:ink,letterSpacing:-1.2},greetingLarge:{fontSize:39},subtitle:{fontSize:14,lineHeight:21,color:muted,marginTop:5,marginBottom:20},
  hero:{backgroundColor:"#174940",borderRadius:24,overflow:"hidden",marginBottom:27},heroWide:{flexDirection:"row",minHeight:272},heroBody:{padding:24,flex:1,justifyContent:"center"},aiTag:{flexDirection:"row",alignItems:"center",gap:7,marginBottom:13},aiTagText:{fontSize:10,letterSpacing:1.2,fontWeight:"800",color:"#BCEBDA"},aiSpark:{color:"#BCEBDA",fontSize:20},heroTitle:{color:"#FFFFFF",fontSize:30,fontWeight:"800",lineHeight:35,letterSpacing:-.8},heroTitleWide:{fontSize:35,lineHeight:40},heroCopy:{fontSize:13,lineHeight:21,color:"#C9E3DA",marginTop:12,maxWidth:420},heroButtons:{flexDirection:"row",gap:10,flexWrap:"wrap",alignItems:"center",marginTop:20},primary:{backgroundColor:"#D4F2CD",paddingHorizontal:16,paddingVertical:13,borderRadius:10,flexDirection:"row",gap:15,alignItems:"center"},primaryText:{color:"#17483D",fontSize:13,fontWeight:"800"},secondary:{paddingVertical:12,paddingHorizontal:4},secondaryText:{fontSize:12,fontWeight:"700",color:"#FFFFFF"},heroImageWrap:{height:205,position:"relative"},heroImageWide:{width:"36%",height:"auto",minHeight:272},heroImg:{width:"100%",height:"100%",position:"absolute"},imageBadge:{position:"absolute",bottom:12,left:12,right:12,padding:11,borderRadius:12,backgroundColor:"#FFFFFFE8"},imageBadgeTitle:{color:"#19463D",fontSize:12,fontWeight:"800"},imageBadgeText:{color:"#526C66",fontSize:10,marginTop:2},
  sectionHead:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:13,marginTop:2,gap:8},sectionTitle:{fontSize:22,fontWeight:"800",color:ink,letterSpacing:-.5},sectionSub:{fontSize:12,lineHeight:19,color:muted,marginTop:3},smallLabel:{fontSize:10,fontWeight:"800",letterSpacing:.9,color:"#57766C"},metrics:{flexDirection:"row",flexWrap:"wrap",gap:10,marginBottom:22},metric:{borderRadius:17,backgroundColor:"white",padding:14,borderWidth:1,borderColor:"#E0E8E5",minHeight:154},metricWide:{flexBasis:"23%",flexGrow:1},metricNarrow:{flexBasis:"47%",flexGrow:1},metricTop:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:10},iconBox:{width:40,height:40,borderRadius:12,alignItems:"center",justifyContent:"center"},arrow:{fontSize:18,color:"#52766E",fontWeight:"700"},metricTitle:{fontSize:12,color:muted,fontWeight:"700"},metricValue:{color:ink,fontSize:23,fontWeight:"800",letterSpacing:-.6,marginTop:4},metricDetail:{fontSize:11,lineHeight:16,color:muted,marginTop:4,flex:1},progressTrack:{height:6,borderRadius:8,backgroundColor:"#E3EDE9",overflow:"hidden",marginTop:9},
  highlightRow:{gap:14,marginBottom:28},highlightWide:{flexDirection:"row",alignItems:"stretch"},activityCard:{padding:19,backgroundColor:"white",borderRadius:20,borderWidth:1,borderColor:"#E0E8E5"},cardHeader:{flexDirection:"row",alignItems:"center",gap:10},cardTitle:{fontSize:18,color:ink,fontWeight:"800",letterSpacing:-.35},activitySummary:{flexDirection:"row",justifyContent:"space-between",alignItems:"baseline",marginTop:15},activityNumber:{fontSize:30,color:ink,fontWeight:"900",letterSpacing:-.8},activityTotal:{fontSize:12,fontWeight:"700",color:muted},activityPct:{color:"#287D66",fontSize:13,fontWeight:"800"},chartTitle:{color:muted,fontSize:12,fontWeight:"700",marginTop:18,marginBottom:5},chart:{flexDirection:"row",justifyContent:"space-between",gap:4,marginBottom:15},chartCol:{flex:1,alignItems:"center",gap:4},barValue:{fontSize:10,color:muted},barSpace:{height:74,justifyContent:"flex-end",alignItems:"center",width:"100%"},bar:{width:"65%",maxWidth:28,borderRadius:5},barLabel:{fontSize:10,color:muted},cardButton:{marginTop:6,flexDirection:"row",justifyContent:"space-between",alignItems:"center",backgroundColor:"#E6F2EE",padding:12,borderRadius:10},cardButtonText:{color:"#205F4F",fontSize:13,fontWeight:"800"},
  mealCard:{borderRadius:20,overflow:"hidden",backgroundColor:"#F8EEE1",borderWidth:1,borderColor:"#E8DED2"},mealImage:{width:"100%",height:150},mealBody:{padding:18,flex:1,justifyContent:"center"},mealEyebrow:{color:"#84603B",fontWeight:"800",fontSize:10,letterSpacing:1.1},mealTitle:{color:"#352C20",fontSize:23,fontWeight:"900",letterSpacing:-.5,marginTop:7},mealCopy:{color:"#685743",fontSize:12,lineHeight:18,marginTop:7},mealLink:{fontSize:13,fontWeight:"800",color:"#225F4D",marginTop:14},toolGrid:{flexDirection:"row",flexWrap:"wrap",gap:10},toolCard:{flexBasis:"100%",flexGrow:1,flexDirection:"row",alignItems:"center",gap:11,padding:13,borderRadius:15,backgroundColor:"white",borderWidth:1,borderColor:"#E0E8E5"},toolCardWide:{flexBasis:"31%"},toolTitle:{fontSize:13,color:ink,fontWeight:"800"},toolDetail:{fontSize:11,color:muted,lineHeight:16,marginTop:3},footer:{marginTop:23,paddingTop:16,borderTopWidth:1,borderTopColor:"#E1EAE6"},footerText:{color:muted,fontSize:11,lineHeight:17},pressed:{opacity:.82},error:{padding:10,borderRadius:10,backgroundColor:"#FFE9E3",marginBottom:10},errorText:{color:"#8D382E",fontSize:13,fontWeight:"700"}
});
