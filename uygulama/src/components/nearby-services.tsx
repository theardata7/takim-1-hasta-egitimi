import { AppText as Text } from "./accessibility";
import React,{useCallback,useEffect,useMemo,useState} from "react";
import {ActivityIndicator, Linking, Platform, StyleSheet} from "react-native";
import {Pressable, ScrollView, TextInput, View} from "./indigo-primitives";
import {router,useFocusEffect} from "expo-router";
import * as Location from "expo-location";
import Constants from "expo-constants";
import {AppHeader,AppIcon,AppScreen,GlassCard,theme} from "../components/app-ui";
import {PharmacyMap} from "../components/pharmacy-map";
import {ALANYA_CENTER,CHAMBER_URL,MUNICIPAL_URL,rankedPharmacies,directionsUrl,phoneUri,validPoint,inAlanyaExtent,type Pharmacy,type Point} from "../data/pharmacies.cjs";
import {dutyWindow} from "../data/pharmacy-duty.cjs";
import {resolveApiBase} from "../services/api-base.cjs";
import {useResponsiveWidth} from "../hooks/use-responsive-width";

type Directory={status:"ok"|"stale"|"unavailable"|"source_required";pharmacies:Pharmacy[];fetchedAt?:string;validFrom?:string;validUntil?:string;source?:string;snapshot?:boolean;checkedDate?:string};
const missing:Directory={status:"unavailable",pharmacies:[]};
const BASE=()=>resolveApiBase({platform:Platform.OS,development:__DEV__,webUrl:process.env.EXPO_PUBLIC_WEB_API_URL,nativeUrl:process.env.EXPO_PUBLIC_API_URL,hostUri:Constants.expoConfig?.hostUri});
function Button({label,onPress,secondary=false,disabled=false}:{label:string;onPress:()=>void;secondary?:boolean;disabled?:boolean}){
 return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[s.button,secondary&&s.secondary,disabled&&{opacity:.55}]}><Text style={[s.buttonText,secondary&&s.secondaryText]}>{label}</Text></Pressable>;
}
async function getDirectory(path:string):Promise<Directory>{
 try{
  const response=await fetch(BASE()+path,{signal:AbortSignal.timeout(32000),cache:"no-store"});
  if(!response.ok)return missing;
  const json=await response.json();
  if(!Array.isArray(json.pharmacies)||!["ok","stale","unavailable","source_required"].includes(json.status))return missing;
  return json;
 }catch{return missing;}
}
function dateText(iso?:string){
 if(!iso)return "";
 return new Date(iso).toLocaleString("tr-TR",{timeZone:"Europe/Istanbul",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"});
}
export function NearbyServices({healthcare=false}:{healthcare?:boolean}){
 const {width}=useResponsiveWidth(),wide=width>=900;
 const [tab,setTab]=useState<"all"|"duty">("all");
 const [directory,setDirectory]=useState<Directory|null>(null),[duty,setDuty]=useState<Directory|null>(null);
 const [loading,setLoading]=useState(false),[locating,setLocating]=useState(false),[locMessage,setLocMessage]=useState("");
 const [location,setLocation]=useState<Point|null>(null),[query,setQuery]=useState(""),[now,setNow]=useState(Date.now);
 const [center,setCenter]=useState<Point>(ALANYA_CENTER),[zoom,setZoom]=useState(12),[selectedId,setSelectedId]=useState<string|null>(null),[limit,setLimit]=useState(18),[linkMessage,setLinkMessage]=useState("");
 const day=dutyWindow(new Date(now)).day;
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),30_000);return()=>clearInterval(timer);},[]);
 const load=useCallback(async()=>{
  const results=await Promise.all([getDirectory(healthcare?"/api/saglik-kuruluslari":"/api/eczaneler"),healthcare?Promise.resolve(missing):getDirectory("/api/nobetci-eczane")]);
  setDirectory(results[0]);setDuty(results[1]);setLoading(false);
 },[healthcare]);
 useFocusEffect(useCallback(()=>{void Promise.resolve(day).then(()=>load());},[load,day]));
 const dutyIsCurrent=duty?.status==="ok"&&!!duty.validFrom&&!!duty.validUntil&&Date.parse(duty.validFrom)<=now&&now<Date.parse(duty.validUntil);
 const data=useMemo(()=>tab==="duty"?(dutyIsCurrent?duty?.pharmacies??[]:[]):directory?.pharmacies??[],[tab,dutyIsCurrent,duty,directory]);
 const ranked=useMemo(()=>rankedPharmacies(data,location,query),[data,location,query]);
 const selected=ranked.find(p=>p.id===selectedId);
 function select(p:Pharmacy){setSelectedId(p.id);if(validPoint(p)){setCenter(p);setZoom(15);}}
 function reset(){setCenter(ALANYA_CENTER);setZoom(12);setSelectedId(null);}
 function changeTab(value:"all"|"duty"){setTab(value);setQuery("");setLimit(18);reset();}
 async function locate(){
  setLocating(true);setLocMessage("");
  try{
   const perm=await Location.requestForegroundPermissionsAsync();
   if(!perm.granted){setLocMessage("Konum izni verilmedi. İsim ve mahalle ile aramaya devam edebilirsin.");return;}
   let timeout:ReturnType<typeof setTimeout>|undefined;
   try{
    const position=await Promise.race([Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced}),new Promise<never>((_,reject)=>{timeout=setTimeout(()=>reject(new Error("timeout")),15000);})]);
    const point={latitude:position.coords.latitude,longitude:position.coords.longitude};
    if(!validPoint(point))throw new Error("invalid");
    setLocation(point);
    const nearest=rankedPharmacies(data,point).find(p=>validPoint(p));
    if(nearest)select(nearest);
    setLocMessage(inAlanyaExtent(point)?"Yakınlık sıralaması etkin · kuş uçuşu mesafe.":"Alanya dışındasın; listedeki mesafeler Alanya içindeki kayıtlara göredir.");
   }finally{if(timeout)clearTimeout(timeout);}
  }catch{setLocMessage("Konum alınamadı. GPS veya tarayıcı izinlerini kontrol edebilirsin.");}
  finally{setLocating(false);}
 }
 const open=async(url:string)=>{try{await Linking.openURL(url);}catch{setLinkMessage("Bağlantı açılamadı. İnternet bağlantını kontrol et.");}};
 const busy=loading||directory===null||duty===null;
 return <AppScreen edges={["top","left","right"]}><ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
  <Pressable accessibilityRole="button" onPress={()=>router.back()} style={s.back}><AppIcon name="back" color={theme.white}/><Text style={s.backText}>Geri</Text></Pressable>
  <AppHeader title={healthcare?"Sağlık kuruluşları":"Alanya eczaneleri"} subtitle={healthcare?"Yakındaki hastane ve sağlık merkezlerini keşfet.":"Yakınındaki eczaneyi bul, nöbet listesini kontrol et."}/>
  <GlassCard style={s.hero}><View style={s.heroIcon}><AppIcon name="pharmacy" color="#A13B39" size={35}/></View><View style={{flex:1}}><Text style={s.heroTitle}>İhtiyacın olduğunda yakınında.</Text><Text style={s.copy}>{healthcare?"Haritada hastane, aile sağlığı merkezi ve klinikleri bul.":"Alanya ilçe sınırlarındaki harita kayıtlarını keşfet."}</Text></View></GlassCard>
  {!healthcare&&<View style={s.tabs}>{([["all","Tüm eczaneler"],["duty","Nöbetçi eczaneler"]] as const).map(([id,label])=><Pressable key={id} accessibilityRole="tab" accessibilityState={{selected:tab===id}} onPress={()=>changeTab(id)} style={[s.tab,tab===id&&s.tabOn]}><Text style={[s.tabText,tab===id&&s.tabTextOn]}>{label}</Text></Pressable>)}</View>}
  {tab==="duty"&&<GlassCard style={s.notice}><Text style={s.title}>Resmî nöbet listesi</Text>
   {dutyIsCurrent?<Text style={s.copy}>{dateText(duty?.validFrom)} – {dateText(duty?.validUntil)} · {duty?.source||"Resmî kaynak"}</Text>:<Text style={s.copy}>Uygulama içi yetkili veri akışı şu an {duty?.status==="source_required"?"bağlı değil":"doğrulanamıyor"}. Güncel listeyi doğrudan resmî sayfadan açabilirsin. Eski nöbet verisini güncel diye göstermiyoruz.</Text>}
   <Text style={s.copy}>Nöbet dönemi 08.00–ertesi gün 08.00 (Türkiye saati). Gitmeden önce telefonla teyit et.</Text>
   <Button label="Alanya Belediyesi · Güncel liste ↗" onPress={()=>void open(MUNICIPAL_URL)}/>
   <Button label="Antalya Eczacı Odası ↗" onPress={()=>void open(CHAMBER_URL)} secondary/>
  </GlassCard>}
  <GlassCard style={s.gap}><View style={s.row}><View style={{flex:1}}><Text style={s.title}>Konumunu kullan</Text><Text style={s.copy}>İzinle, sadece bu ekranda mesafeyi hesaplar. Konum kaydedilmez; en yakın kayıt cihazında hesaplanır. Harita sağlayıcısı görüntülenen bölgeyi alabilir.</Text></View><AppIcon name="location" size={30} color="#387971"/></View>
   <Button label={locating?"Konum alınıyor…":location?"Konumu güncelle":"Bana en yakın kaydı bul"} disabled={locating} onPress={()=>void locate()}/>
   {locMessage&&<Text accessibilityLiveRegion="polite" style={s.copy}>{locMessage}</Text>}
  </GlassCard>
  <View style={[s.columns,wide&&s.wide]}>
   <GlassCard style={[s.gap,wide&&{flex:1.2,minWidth:0}]}><View style={s.row}><Text style={[s.title,{flex:1}]}>{healthcare?"Sağlık kuruluşu haritası":"Eczane haritası"}</Text><Button label="Yenile" secondary disabled={busy} onPress={()=>{setLoading(true);void load();}}/></View>
    <PharmacyMap pharmacies={ranked} center={center} zoom={zoom} onZoom={setZoom} selectedId={selectedId} onSelect={select} onReset={reset} userLocation={location} duty={tab==="duty"} healthcare={healthcare}/>
    {selected&&<View style={s.selected}><Text style={s.title}>{selected.name}</Text>{selected.address&&<Text style={s.copy}>{selected.address}</Text>}<Button label="Yol tarifi al ↗" onPress={()=>void open(directionsUrl(selected))}/></View>}
    {tab==="all"&&<Text style={s.copy}>Kaynak: {directory?.source||"OpenStreetMap"}. Kapsam eksik olabilir; çalışma saatlerini kurumdan doğrulayın.{directory?.fetchedAt?" Veri alımı: "+dateText(directory.fetchedAt):""}{directory?.status==="stale"?" · Canlı harita verisi yok; tarihli ve eksik konum yedeği gösteriliyor.":""}</Text>}
    {linkMessage&&<Text style={s.copy}>{linkMessage}</Text>}
   </GlassCard>
   <GlassCard style={[s.gap,wide&&{flex:1,minWidth:0}]}><Text style={s.title}>{location?"Konumuna göre sıralama":"Sağlık noktaları"}</Text><TextInput accessibilityLabel="Ad veya mahalle ara" placeholder="Ad veya mahalle ara" placeholderTextColor="#55716B" style={s.input} value={query} onChangeText={v=>{setQuery(v);setLimit(18);}}/>
    {busy?<ActivityIndicator color="#31756B"/>:!ranked.length?<View style={s.gap}><Text style={s.copy}>{tab==="duty"&&!dutyIsCurrent?"Resmî listeyi üstteki bağlantıdan açabilirsin.":directory?.status==="unavailable"?"Harita kaynağı şu anda erişilemiyor.":"Eşleşen kayıt bulunamadı."}</Text>{tab==="all"&&<Button label="Alanya sağlık noktalarını haritada ara ↗" secondary onPress={()=>void open("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(healthcare?"hastane aile sağlığı merkezi Alanya Antalya":"eczane Alanya Antalya"))}/>}</View>:<>
    <Text style={s.copy}>{ranked.length} kayıt{location?" · kuş uçuşu mesafe":""}</Text>
    {ranked.slice(0,limit).map((p,index)=><View key={p.id} style={[s.item,p.id===selectedId&&s.itemOn]}><Pressable accessibilityRole="button" onPress={()=>select(p)} style={s.row}><View style={s.marker}><AppIcon name="pharmacy" size={20} color="#A13B39"/></View><View style={{flex:1,minWidth:0}}>{location&&index===0&&p.distance!==null&&<Text style={s.nearest}>EN YAKIN KAYIT</Text>}<Text style={s.itemName}>{p.name}</Text><Text style={s.copy}>{p.address||p.region||"Harita konumu"}</Text></View>{p.distance!==null&&<Text style={s.distance}>{p.distance.toFixed(1)} km</Text>}</Pressable><View style={s.actions}><Button label="Yol tarifi ↗" onPress={()=>void open(directionsUrl(p))} secondary/>{phoneUri(p.phone)&&<Button label="Telefon" onPress={()=>void open(phoneUri(p.phone)!)} secondary/>}</View></View>)}
    {limit<ranked.length&&<Button label={`Daha fazla göster (${ranked.length-limit})`} onPress={()=>setLimit(v=>v+18)} secondary/>}
   </>}
   </GlassCard>
  </View>
  <Text style={s.footer}>Acil ve yaşamı tehdit eden bir durum varsa 112’yi arayın. Güncel çalışma saatlerini ve hizmet durumunu telefonla teyit edin.</Text>
 </ScrollView></AppScreen>;
}
const s=StyleSheet.create({
 page:{width:"100%",maxWidth:1200,alignSelf:"center",padding:19,paddingBottom:30,gap:15},back:{alignSelf:"flex-start",flexDirection:"row",alignItems:"center",gap:4,paddingVertical:5},backText:{color:theme.white,fontSize:14,fontWeight:"700"},
 hero:{flexDirection:"row",alignItems:"center",gap:16},heroIcon:{width:70,height:70,backgroundColor:"#F1DBD3",borderRadius:22,alignItems:"center",justifyContent:"center"},heroTitle:{fontSize:23,fontWeight:"800",color:theme.ink,letterSpacing:-.6},
 copy:{fontSize:13,lineHeight:20,color:theme.sub},title:{fontSize:18,fontWeight:"800",color:theme.ink},tabs:{flexDirection:"row",backgroundColor:theme.deep,borderRadius:22,padding:4,gap:4,borderWidth:1,borderColor:"#597F7C"},tab:{flex:1,padding:13,borderRadius:18,alignItems:"center"},tabOn:{backgroundColor:theme.mint},tabText:{color:theme.white,fontWeight:"700",fontSize:13},tabTextOn:{color:theme.ink},gap:{gap:11},notice:{gap:10,borderColor:"#D8B9B5"},row:{flexDirection:"row",alignItems:"center",gap:10},columns:{gap:15},wide:{flexDirection:"row",alignItems:"flex-start"},
 input:{padding:14,borderRadius:14,backgroundColor:"#F6FCF8",borderWidth:1,borderColor:theme.line,color:theme.ink,fontSize:15},button:{minHeight:44,justifyContent:"center",alignItems:"center",paddingHorizontal:13,paddingVertical:10,backgroundColor:theme.dark,borderRadius:13},secondary:{backgroundColor:"#D2E7DB"},buttonText:{color:theme.white,fontWeight:"700",fontSize:13,textAlign:"center"},secondaryText:{color:theme.ink},selected:{borderRadius:14,padding:13,backgroundColor:"#D6EBDD",gap:8},item:{padding:12,borderRadius:15,backgroundColor:"#F7FCF9",gap:10,borderWidth:1,borderColor:"#D8E5DF"},itemOn:{borderColor:"#338474",backgroundColor:"#D9EFE2"},marker:{width:43,height:43,borderRadius:13,backgroundColor:"#F1DBD3",alignItems:"center",justifyContent:"center"},itemName:{color:theme.ink,fontWeight:"800",fontSize:14},distance:{fontSize:13,fontWeight:"800",color:"#24675B"},nearest:{fontSize:10,fontWeight:"800",color:"#26725F",marginBottom:3},actions:{flexDirection:"row",gap:7,flexWrap:"wrap"},footer:{color:theme.muted,lineHeight:19,fontSize:12}
});
