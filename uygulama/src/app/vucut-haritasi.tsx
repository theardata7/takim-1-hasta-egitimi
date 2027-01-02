import { AppText as Text } from "../components/accessibility";
import React,{useState} from "react";
import {ActivityIndicator, Linking} from "react-native";
import {View, Pressable} from "../components/indigo-primitives";
import {BodyStage} from "../components/body-stage";
import {useResponsiveWidth} from "../hooks/use-responsive-width";
import {router} from "expo-router";
import {GlassCard,theme} from "../components/app-ui";
import {Action,Field,HealthPage,h} from "../components/health-kit";

import {healthApi} from "../services/health-api";
import {onayIste} from "../lib/onay";
import {isEmergency} from "../ai/emergency.cjs";
const regions=["Baş","Boyun","Omuz","Göğüs","Sırt","Karın","Bel","Kalça","Kol","El / bilek","Uyluk","Diz","Baldır / alt bacak","Ayak bileği","Ayak"];
export default function VucutHaritasi(){
 const [angle,setAngle]=useState(0),[region,setRegion]=useState(""),[side,setSide]=useState("Belirtmedim"),[detail,setDetail]=useState(""),[reply,setReply]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [zoom,setZoom]=useState(1);const {width}=useResponsiveWidth();const wide=width>=900;
 function choose(r:string,orient=false){setRegion(r);setReply("");setError("");if(orient){if(["Sırt","Bel","Kalça"].includes(r))setAngle(180);else if(["Göğüs","Karın","Diz","Baş","Boyun","Uyluk"].includes(r))setAngle(0);}}

 async function ask(){
  const question=region+" bölgesinde rahatsızlık. Taraf: "+side+". Ek açıklama: "+detail;
  if(isEmergency(question)){setReply("Acil olabilecek belirtiler var. Hemen 112'yi arayın.");return;}
  setBusy(true);setError("");
  try{const response=await fetch(healthApi("sor"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mesaj:"Genel sağlık eğitimi ver; tanı veya tedavi koyma, ne zaman sağlık kuruluşuna başvurulacağını ve acil belirtileri açıkla. "+question,gecmis:[]}),signal:AbortSignal.timeout(40000)});
   const data=await response.json();if(!response.ok||!data.basarili)throw new Error(data.hata||"Asistan bağlantısı yok.");setReply(data.cevap);
  }catch(e){setError(e instanceof Error?e.message:"Asistan bağlantısı yok.");}finally{setBusy(false);}
 }
 return <HealthPage title="İnteraktif 3D vücut haritası" subtitle="Manken üzerinde bir bölge seç, ön ve arka görünümü incele.">
  <View style={{flexDirection:wide?"row":"column",alignItems:wide?"flex-start":"stretch",gap:14}}>
  <GlassCard style={[h.gap,wide&&{flex:1.32,minWidth:0}]}><View style={{flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:8}}><Text style={h.title}>3D inceleme</Text><Text style={[h.copy,{fontWeight:"700",color:"#347970"}]}>360°</Text></View><BodyStage angle={angle} onAngle={setAngle} zoom={zoom} region={region} onRegion={choose} height={wide?540:Math.min(460,Math.max(340,width*1.12))} label="Döndürülebilir 3 boyutlu eğitim mankeni"/>
   <View style={{flexDirection:"row",alignItems:"center",gap:8,flexWrap:"wrap"}}><View style={{width:11,height:11,borderRadius:6,backgroundColor:"#E58E4D"}}/><Text style={[h.copy,{flex:1}]}>{region?"Vurgulanan bölge: "+region:"Bir bölgeye dokun veya listeden seç. Sürükleyerek döndür."}</Text>{!!region&&<Pressable accessibilityRole="button" onPress={()=>{setRegion("");setReply("");setError("");}} style={{padding:10}}><Text style={{color:"#315D52",fontWeight:"800"}}>Seçimi temizle</Text></Pressable>}</View>
   <View style={h.row}><Action label="Uzaklaştır" secondary disabled={zoom<=1} onPress={()=>setZoom(z=>Math.max(1,z-.15))}/><Action label="Yakınlaştır" secondary disabled={zoom>=1.55} onPress={()=>setZoom(z=>Math.min(1.55,z+.15))}/><Action label="Görünümü sıfırla" secondary onPress={()=>{setAngle(0);setZoom(1);}}/><Text style={h.copy}>%{Math.round(zoom*100)}</Text></View>
   <View style={h.row}>{[["Ön",0],["Yan",90],["Arka",180]] .map(([label,a])=><Action key={label} label={String(label)} onPress={()=>setAngle(Number(a))} secondary={angle!==a}/>)}<Action label="−30°" secondary onPress={()=>setAngle(a=>(a+330)%360)}/><Action label="+30°" secondary onPress={()=>setAngle(a=>(a+30)%360)}/><Text style={h.copy}>{angle}°</Text></View>
   <Text style={h.title}>{region?"Seçilen bölge: "+region:"Ağrıyan bölgeyi seç"}</Text>
   <View style={h.row}>{regions.map(r=><Pressable key={r} accessibilityRole="button" accessibilityState={{selected:r===region}} onPress={()=>choose(r,true)} style={{borderRadius:14,backgroundColor:r===region?theme.dark:"#D3E8DD",minHeight:44,justifyContent:"center",paddingHorizontal:12,paddingVertical:8}}><Text style={{fontWeight:"700",color:r===region?theme.white:theme.ink}}>{r}</Text></Pressable>)}</View>
   <Text style={h.copy}>Bu 3B eğitim mankenidir; anatomik tarama veya tıbbi görüntü değildir.</Text>
  </GlassCard>
  <View style={[{gap:14},wide&&{flex:.85,minWidth:0}]}><GlassCard style={h.gap}><Text style={h.title}>{region?region+" bölgesi":"Nasıl hissediyorsun?"}</Text><View style={h.row}>{["Belirtmedim","Sol","Sağ","İki taraf"].map(r=><Action label={r} key={r} secondary={side!==r} onPress={()=>setSide(r)}/>)}</View><Field label="İstersen ne zamandır, ne hissediyorsun?" value={detail} onChangeText={setDetail} multiline maxLength={1100}/><Action label={busy?"Bilgi hazırlanıyor…":"Bölge hakkında bilgi al"} disabled={busy||!region} onPress={()=>isEmergency(detail)?void ask():onayIste("Seçilen bölge ve yazdığın açıklama OpenAI API'ye gönderilecek. Devam edilsin mi?",()=>void ask())}/>{busy&&<ActivityIndicator/>}{error&&<Text style={h.copy}>{error}</Text>}{reply&&<Text style={[h.copy,{fontSize:16,lineHeight:24}]}>{reply}</Text>}</GlassCard>
  <GlassCard style={h.gap}><Text style={h.title}>Sağlık kuruluşuna ulaş</Text><Text style={h.copy}>Şiddetli veya ani gelişen şikâyetlerde kendini değerlendirmek yerine profesyonel sağlık desteği al.</Text><Action label="Alanya sağlık kuruluşları" onPress={()=>router.navigate("/saglik-kuruluslari")}/><Action label="112 Acil" danger onPress={()=>void Linking.openURL("tel:112")}/></GlassCard>
 </View></View>
 </HealthPage>;
}
