import {AppText as Text,useAccessibility} from "../components/accessibility";
import React,{useCallback,useEffect,useState} from "react";
import {ActivityIndicator, Linking, Platform, StyleSheet} from "react-native";
import {Pressable, View} from "../components/indigo-primitives";
import {router,useFocusEffect} from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as Speech from "expo-speech";
import {AppIcon,GlassCard,theme,type IconName} from "../components/app-ui";
import {Action,Field,HealthPage,h} from "../components/health-kit";
import {accountStorageKey} from "../services/account-storage";
import {initial,restore,readRecord,localDate,pulseValue,reportHtml,type HealthData,type RecordData,type Wallet} from "../data/health-records.cjs";
import {healthReminder,cancelHealthReminder} from "../services/health-reminders";
import {useHealthSummary} from "../hooks/use-health-summary";
import {phoneUri} from "../data/pharmacies.cjs";
import {onayIste} from "../lib/onay";

type Module="home"|"appointments"|"wallet"|"emergency"|"vaccines"|"mood"|"pulse"|"report"|"quiz"|"family"|"accessibility";
const modules:{id:Module;label:string;detail:string;icon:IconName}[]=[
 {id:"appointments",label:"Randevularım",detail:"Takvim ve hatırlatmalar",icon:"clock"},
 {id:"wallet",label:"Sağlık cüzdanı",detail:"Kan grubu, alerji ve hastalık notları",icon:"profile"},
 {id:"emergency",label:"Acil durum",detail:"112 ve acil kişiler",icon:"heart"},
 {id:"vaccines",label:"Aşı takvimi",detail:"Geçmiş ve sonraki randevu",icon:"check"},
 {id:"mood",label:"Mental sağlık",detail:"Ruh hali ve nefes molası",icon:"spark"},
 {id:"pulse",label:"Nabız takibi",detail:"Ölçümler ve grafik",icon:"activity"},
 {id:"report",label:"Sağlık raporum",detail:"Ölçümleri PDF olarak dışa aktar",icon:"stats"},
 {id:"quiz",label:"Sağlık testleri",detail:"Bilgi yarışması",icon:"book"},
 {id:"family",label:"Aile profilleri",detail:"Ayrı kişisel kayıtlar",icon:"profile"},
 {id:"accessibility",label:"Erişilebilirlik",detail:"Büyük yazı ve yüksek kontrast",icon:"settings"},
];
const quiz=[
 {q:"Bir ilaçla ilgili doz veya kullanım süresi hakkında emin değilsen ilk olarak ne yapmalısın?",a:["Kendim değiştirmeliyim","Hekim veya eczacıya danışmalıyım","Başkasının ilacını kullanmalıyım"],correct:1,why:"İlaç kullanımını sağlık uzmanının bilgisiyle düzenlemek güvenlidir."},
 {q:"Tahlil sonucunda referans aralığı dışı bir değer her zaman hastalık anlamına gelir mi?",a:["Hayır, doktor bağlamıyla değerlendirir","Evet, her zaman","Sadece yaşlılarda"],correct:0,why:"Referans aralıkları tek başına tanı değildir."},
 {q:"Türkiye'de yaşamı tehdit eden acil durumlarda hangi numara aranır?",a:["182","112","170"],correct:1,why:"112 acil çağrı numarasıdır."},
 {q:"Evde ölçülen bir değeri sağlık uzmanına anlatırken hangisi yararlıdır?",a:["Sadece hatırladığım sayıyı","Tarih, saat ve ölçüm koşullarını","Yalnızca en yüksek ölçümü"],correct:1,why:"Düzenli kayıt ölçümlerin bağlamını gösterir."},
 {q:"Nöbetçi eczane bilgisi için en güvenilir yaklaşım nedir?",a:["Eski ekran görüntüsü","Sosyal medya yorumu","Güncel resmi liste ve telefonla teyit"],correct:2,why:"Nöbet planı günlük değişebilir."},
 {q:"Sağlık raporunu paylaşmadan önce neye dikkat etmelisin?",a:["Kişisel bilgileri kimlerin göreceğine","Her yerde herkese açık paylaşmaya","Adımı eklememenin her zaman yeterli olduğuna"],correct:0,why:"Sağlık verisi özel bilgidir."},
];
const id=()=>Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,9);
const fmt=(iso:string)=>new Date(iso).toLocaleString("tr-TR",{dateStyle:"medium",timeStyle:"short"});
function defaultDate(){
 const d=new Date();const pad=(n:number)=>String(n).padStart(2,"0");
 return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())+" "+pad(d.getHours())+":"+pad(d.getMinutes());
}
function Tile({label,detail,icon,onPress}:{label:string;detail:string;icon:IconName;onPress:()=>void}){
 return <Pressable accessibilityRole="button" onPress={onPress} style={s.tile}><View style={s.icon}><AppIcon name={icon} size={24}/></View><View style={{flex:1,minWidth:0}}><Text style={s.tileTitle}>{label}</Text><Text style={h.copy}>{detail}</Text></View><AppIcon name="arrow" size={18}/></Pressable>;
}
function ScheduleForm({type,onSave,records,onDelete}:{type:"appointment"|"vaccine";onSave:(name:string,date:Date,note:string,next:Date|null,remind:boolean)=>Promise<void>;records:{id:string;name:string;at:string;note:string;next?:string;notificationId?:string}[];onDelete:(id:string)=>void}){
 const [name,setName]=useState(""),[at,setAt]=useState(defaultDate),[note,setNote]=useState(""),[next,setNext]=useState(""),[remind,setRemind]=useState(false),[error,setError]=useState(""),[saving,setSaving]=useState(false);
 const vaccine=type==="vaccine";
 async function save(){
  const date=localDate(at),nextDate=next.trim()?localDate(next):null;
  if(!name.trim()||!date||(next.trim()&&!nextDate)){setError("Ad ve geçerli tarih/saat gir (YYYY-AA-GG SS:DD).");return;}
  setSaving(true);setError("");
  try{await onSave(name.trim(),date,note.trim(),nextDate,remind);setName("");setNote("");setNext("");}finally{setSaving(false);}
 }
 return <><GlassCard style={h.gap}><Field label={vaccine?"Aşı adı":"Doktor / klinik"} value={name} onChangeText={setName} maxLength={100}/><Field label={vaccine?"Uygulama tarihi ve saati":"Randevu tarihi ve saati"} value={at} onChangeText={setAt} placeholder="2027-01-10 14:30"/><Field label="Not (isteğe bağlı)" value={note} onChangeText={setNote} maxLength={300}/>{vaccine&&<Field label="Sağlık uzmanının belirttiği sonraki randevu (isteğe bağlı)" value={next} onChangeText={setNext} placeholder="2027-01-10 14:30"/>}
 <Action label={remind?"Hatırlatma açık ✓":"Cihaz hatırlatması ekle"} secondary={!remind} onPress={()=>setRemind(v=>!v)}/><Text style={h.copy}>Tarih biçimi: YYYY-AA-GG SS:DD. Yerel cihaz saati. Web sürümünde kayıtlar uygulamada görünür; işletim sistemi bildirimi Android/iOS’ta izinle çalışır.</Text><Action label="Kaydet" disabled={saving} onPress={()=>void save()}/>{error&&<Text style={h.copy}>{error}</Text>}</GlassCard>
 <GlassCard style={h.gap}><Text style={h.title}>{vaccine?"Aşı geçmişi":"Randevu takvimim"}</Text>{records.length?records.slice().sort((a,b)=>a.at.localeCompare(b.at)).map(r=><View key={r.id} style={h.item}><Text style={h.title}>{r.name}</Text><Text style={h.copy}>{fmt(r.at)}{r.next?" · Sonraki: "+fmt(r.next):""}</Text>{r.note&&<Text style={h.copy}>{r.note}</Text>}<Text style={h.copy}>{r.notificationId?"Cihaz hatırlatması planlandı":""}</Text><Action label="Kaydı kaldır" secondary onPress={()=>onDelete(r.id)}/></View>):<Text style={h.copy}>Kayıt yok.</Text>}</GlassCard></>;
}
function WalletForm({wallet,onSave}:{wallet:Wallet;onSave:(w:Wallet)=>void}){
 const [w,setW]=useState(wallet);
 return <GlassCard style={h.gap}><Text style={h.title}>Kendi sağlık notların</Text><Text style={h.copy}>Bilgileri yalnızca doğrulanmış kayıtlardan gir. Bu kart tıbbi kimlik belgesi değildir.</Text><View style={h.row}>{["","A Rh+","A Rh−","B Rh+","B Rh−","AB Rh+","AB Rh−","0 Rh+","0 Rh−"].map(b=><Action key={b} label={b||"Bilmiyorum"} secondary={w.blood!==b} onPress={()=>setW(p=>({...p,blood:b}))}/>)}</View><Field label="Alerjiler" value={w.allergies} onChangeText={v=>setW(p=>({...p,allergies:v}))} multiline maxLength={500}/><Field label="Kronik hastalıklar (doktor tarafından tanısı konmuş)" value={w.conditions} onChangeText={v=>setW(p=>({...p,conditions:v}))} multiline maxLength={500}/><Action label="Cüzdanı kaydet" onPress={()=>onSave(w)}/></GlassCard>;
}
function Breathing(){
 const [remaining,setRemaining]=useState(0);
 useEffect(()=>{if(!remaining)return;const t=setTimeout(()=>setRemaining(v=>Math.max(0,v-1)),1000);return()=>clearTimeout(t);},[remaining]);
 const inhale=remaining%8>=4;
 return <GlassCard style={h.gap}><Text style={h.title}>Bir dakikalık nefes molası</Text><View style={{alignItems:"center",gap:8,padding:20}}><View style={{width:remaining?(inhale?155:120):125,height:remaining?(inhale?155:120):125,backgroundColor:"#BCE3D3",borderRadius:100,borderWidth:8,borderColor:"#E1F2E6",justifyContent:"center",alignItems:"center"}}><Text style={{color:theme.ink,fontWeight:"800",fontSize:18}}>{remaining?inhale?"Nefes al":"Nefes ver":"Hazır"}</Text></View><Text style={h.copy}>{remaining?remaining+" sn":"Kendini zorlamadan, doğal ritminde."}</Text></View><Action label={remaining?"Molayı durdur":"Nefes molasını başlat"} onPress={()=>setRemaining(remaining?0:60)}/><Text style={h.copy}>Nefesini tutma; rahatsız olursan dur. Bu egzersiz bir tedavi değildir.</Text></GlassCard>;
}
function Quiz(){
 const [index,setIndex]=useState(0),[answer,setAnswer]=useState<number|null>(null),[score,setScore]=useState(0);
 const done=index>=quiz.length,q=quiz[index];
 return <GlassCard style={h.gap}>{done?<><Text style={[h.title,{fontSize:31}]}>{score}/{quiz.length}</Text><Text style={h.copy}>Bilgi yarışması tamamlandı. Bu bir sağlık taraması değildir.</Text><Action label="Tekrar başla" onPress={()=>{setIndex(0);setScore(0);setAnswer(null);}}/></>:<><Text style={h.copy}>Soru {index+1} / {quiz.length}</Text><Text style={h.title}>{q.q}</Text>{q.a.map((a,i)=><Action key={i} label={a} secondary={answer!==i} disabled={answer!==null} onPress={()=>{setAnswer(i);if(i===q.correct)setScore(v=>v+1);}}/>)}{answer!==null&&<><Text style={[h.title,{color:answer===q.correct?"#216B58":"#9A3838"}]}>{answer===q.correct?"Doğru!":"Doğru cevap: "+q.a[q.correct]}</Text><Text style={h.copy}>{q.why}</Text><Action label="Sonraki" onPress={()=>{setIndex(v=>v+1);setAnswer(null);}}/></>}</>}</GlassCard>;
}
export default function SaglikMerkezi(){
 const [data,setData]=useState<HealthData>(initial),[storage,setStorage]=useState(""),[loaded,setLoaded]=useState(false),[mod,setMod]=useState<Module>("home"),[message,setMessage]=useState("");
 const [name,setName]=useState(""),[phone,setPhone]=useState(""),[bpm,setBpm]=useState(""),[note,setNote]=useState(""),[mood,setMood]=useState("İyi"),[exporting,setExporting]=useState(false);
 const {settings,update}=useAccessibility();const {summary}=useHealthSummary();
 useFocusEffect(useCallback(()=>{let live=true;setLoaded(false);setStorage("");async function load(){try{const key=await accountStorageKey("@iyi-yasam/health-center-v1");const value=await AsyncStorage.getItem(key);if(live){setData(restore(value));setStorage(key);setLoaded(true);}}catch{if(live)setMessage("Kayıtlar okunamadı.");}}void load();return()=>{live=false;};},[]));
 const profile=data.profiles.find(p=>p.id===data.active)||data.profiles[0],record=readRecord(data,profile.id);
 const current=modules.find(m=>m.id===mod);
 async function persist(next:HealthData){
  if(!storage||!loaded)return;
  try{await AsyncStorage.setItem(storage,JSON.stringify(next));setData(next);setMessage("Kaydedildi.");}catch{setMessage("Cihazda kayıt yapılamadı.");}
 }
 async function patch(value:Partial<RecordData>){await persist({...data,records:{...data.records,[profile.id]:{...record,...value}}});}
 function open(m:Module){setMod(m);setMessage("");setName("");setPhone("");setBpm("");setNote("");}
 async function schedule(vaccine:boolean,n:string,date:Date,noteText:string,next:Date|null,remind:boolean){
  const notify=remind?await healthReminder(vaccine?(next||date):date):null;
  const item={id:id(),name:n,at:date.toISOString(),note:noteText,...(next?{next:next.toISOString()}:{}),...(notify?{notificationId:notify}:{})};
  await patch(vaccine?{vaccines:[...record.vaccines,item]}:{appointments:[...record.appointments,item]});
  if(remind&&!notify)setMessage("Kayıt eklendi; cihaz bildirimi kurulamadı veya tarih geçmişte.");
 }
 function deleteSchedule(vaccine:boolean,key:string){
  const list=vaccine?record.vaccines:record.appointments;
  onayIste("Bu yerel kaydı ve varsa hatırlatmasını kaldır?",()=>{void cancelHealthReminder(list.find(r=>r.id===key)?.notificationId).then(()=>patch(vaccine?{vaccines:record.vaccines.filter(r=>r.id!==key)}:{appointments:record.appointments.filter(r=>r.id!==key)}));});
 }
 async function exportReport(){
  setExporting(true);setMessage("");
  try{
   const html=reportHtml(profile.name,record,profile.id==="self"?summary:undefined);
   if(Platform.OS==="web"){
    const printWindow=window.open("","_blank");
    if(!printWindow)throw new Error("Tarayıcı açılır pencereyi engelledi.");
    printWindow.document.open();printWindow.document.write(html);printWindow.document.close();printWindow.focus();printWindow.print();
   }else{
    const result=await Print.printToFileAsync({html});
    if(await Sharing.isAvailableAsync())await Sharing.shareAsync(result.uri,{mimeType:"application/pdf",dialogTitle:"Sağlık raporunu kaydet veya paylaş"});
    else throw new Error("Bu cihaz PDF paylaşımını desteklemiyor.");
   }
  }catch(e){setMessage(e instanceof Error?e.message:"PDF oluşturulamadı.");}finally{setExporting(false);}
 }
 const read=()=>{void Speech.stop();Speech.speak(current?current.label+". "+current.detail:"Sağlık merkezim. Randevular, sağlık cüzdanı, acil durum, aşı takvimi, ruh hali, nabız, sağlık raporu, sağlık testleri ve aile profilleri.",{language:"tr-TR",rate:.9});};
 return <HealthPage title={current?.label||"Sağlık merkezim"} subtitle={current?.detail||"Kişisel sağlık araçların ve kayıtların tek yerde."}>
  {mod!=="home"&&<Action label="← Sağlık merkezine dön" secondary onPress={()=>open("home")}/>}
  {!loaded?<GlassCard><ActivityIndicator/><Text style={h.copy}>{message||"Kayıtlar yükleniyor…"}</Text></GlassCard>:<>
  <GlassCard style={h.gap}><View style={h.row}><View style={{flex:1}}><Text style={h.title}>{profile.name}</Text><Text style={h.copy}>Etkin kayıt profili · bu cihaz</Text></View><Action label="Profil değiştir" secondary onPress={()=>open("family")}/></View>{settings.readAloud&&<Action label="Ekranı sesli tanıt" secondary onPress={read}/>}</GlassCard>
  {mod==="home"&&<><View style={s.grid}>{modules.map(m=><Tile key={m.id} label={m.label} detail={m.detail} icon={m.icon} onPress={()=>open(m.id)}/>)}</View><GlassCard style={h.gap}><Text style={h.title}>Diğer sağlık araçları</Text><View style={s.grid}>{([{route:"/eczaneler",label:"Nöbetçi eczaneler",icon:"pharmacy"},{route:"/saglik-kuruluslari",label:"Sağlık kuruluşları",icon:"location"},{route:"/tahlil",label:"Tahlil açıklama",icon:"book"},{route:"/vucut-haritasi",label:"3D vücut haritası",icon:"activity"},{route:"/sesli-asistan",label:"Sesli sağlık asistanı",icon:"chat"}] as const).map(x=><Tile key={x.route} label={x.label} detail="Aç" icon={x.icon} onPress={()=>router.navigate(x.route)}/>)}</View></GlassCard></>}
  {mod==="appointments"&&<><GlassCard style={h.gap}><Text style={h.copy}>Bu takvim kişisel hatırlatmadır; resmi randevu oluşturmaz. Randevu almak için MHRS’yi aç.</Text><Action label="MHRS resmi randevu sistemi ↗" onPress={()=>void Linking.openURL("https://www.mhrs.gov.tr/vatandas/")}/></GlassCard><ScheduleForm key={profile.id+"a"} type="appointment" records={record.appointments} onSave={(...args)=>schedule(false,...args)} onDelete={key=>deleteSchedule(false,key)}/></>}
  {mod==="vaccines"&&<><ScheduleForm key={profile.id+"v"} type="vaccine" records={record.vaccines} onSave={(...args)=>schedule(true,...args)} onDelete={key=>deleteSchedule(true,key)}/><Text style={h.footer}>Aşı önerisi oluşturmaz. Takvimi yaş, sağlık durumu ve doktor önerisine göre kaydedin.</Text></>}
  {mod==="wallet"&&<WalletForm key={profile.id} wallet={record.wallet} onSave={wallet=>void patch({wallet})}/>}
  {mod==="emergency"&&<><GlassCard style={h.gap}><Text style={{color:"#922E2A",fontSize:28,fontWeight:"900"}}>112 Acil Çağrı</Text><Text style={h.copy}>Yaşamı tehdit eden acil bir durum varsa beklemeden arayın.</Text><Action label="112'yi ara" danger onPress={()=>void Linking.openURL("tel:112").catch(()=>setMessage("Telefon uygulaması açılamadı. 112'yi doğrudan arayın."))}/></GlassCard><GlassCard style={h.gap}><Text style={h.title}>Acil durum kişileri</Text><Field label="Kişi adı" value={name} onChangeText={setName} maxLength={70}/><Field label="Telefon numarası" value={phone} onChangeText={setPhone} keyboardType="phone-pad"/><Action label="Kişiyi ekle" disabled={!name.trim()||!phoneUri(phone)} onPress={()=>{void patch({contacts:[...record.contacts,{id:id(),name:name.trim(),phone:phone.trim()}]});setName("");setPhone("");}}/>{record.contacts.map(c=><View key={c.id} style={h.item}><Text style={h.title}>{c.name}</Text><Text style={h.copy}>{c.phone}</Text><Action label="Ara" onPress={()=>void Linking.openURL(phoneUri(c.phone)!).catch(()=>setMessage("Telefon açılamadı."))}/><Action label="Kaldır" secondary onPress={()=>onayIste("Kişiyi listeden kaldır?",()=>void patch({contacts:record.contacts.filter(x=>x.id!==c.id)}))}/></View>)}</GlassCard></>}
  {mod==="pulse"&&<><GlassCard style={h.gap}><Text style={h.title}>Nabız kaydı</Text><Field label="Nabız (atım / dakika)" value={bpm} onChangeText={setBpm} keyboardType="number-pad" maxLength={3}/><Field label="Ölçüm koşulu veya not" value={note} onChangeText={setNote} maxLength={160}/><Action label="Nabzı kaydet" disabled={pulseValue(bpm)===null} onPress={()=>{const value=pulseValue(bpm);if(value!==null){void patch({pulse:[...record.pulse,{id:id(),at:new Date().toISOString(),bpm:value,note:note.trim()}]});setBpm("");setNote("");}}}/><Text style={h.copy}>Kayıt aralığı 20–250 bpm’dir; bu değerler sağlık açısından normal aralık anlamına gelmez. Cihaz ölçümü elle girilir.</Text></GlassCard><GlassCard style={h.gap}><Text style={h.title}>Son 10 ölçüm</Text>{record.pulse.length?<><View style={{flexDirection:"row",height:165,alignItems:"flex-end",gap:6}}>{record.pulse.slice(-10).map(p=><View key={p.id} style={{flex:1,alignItems:"center",justifyContent:"flex-end",gap:5}}><Text style={h.copy}>{p.bpm}</Text><View style={{height:p.bpm/250*115,width:"100%",borderRadius:7,backgroundColor:"#367B71"}}/></View>)}</View>{record.pulse.slice().reverse().map(p=><View key={p.id} style={h.item}><Text style={h.title}>{p.bpm} bpm</Text><Text style={h.copy}>{fmt(p.at)} {p.note}</Text><Action label="Kaldır" secondary onPress={()=>onayIste("Bu ölçümü kaldır?",()=>void patch({pulse:record.pulse.filter(x=>x.id!==p.id)}))}/></View>)}</>:<Text style={h.copy}>Henüz ölçüm yok.</Text>}</GlassCard></>}
  {mod==="mood"&&<><GlassCard style={h.gap}><Text style={h.title}>Bugün nasıl hissediyorsun?</Text><View style={h.row}>{["Çok iyi","İyi","Orta","Zor","Çok zor"].map(x=><Action key={x} label={x} secondary={x!==mood} onPress={()=>setMood(x)}/>)}</View><Field label="Kendine bir not (isteğe bağlı)" value={note} onChangeText={setNote} multiline maxLength={500}/><Action label="Ruh halini kaydet" onPress={()=>{void patch({moods:[...record.moods,{id:id(),at:new Date().toISOString(),mood,note:note.trim()}]});setNote("");}}/></GlassCard><Breathing/><GlassCard style={h.gap}><Text style={h.title}>Geçmiş</Text>{record.moods.length?record.moods.slice().reverse().map(x=><View key={x.id} style={h.item}><Text style={h.title}>{x.mood}</Text><Text style={h.copy}>{fmt(x.at)} · {x.note}</Text><Action label="Kaldır" secondary onPress={()=>onayIste("Bu ruh hali kaydını kaldır?",()=>void patch({moods:record.moods.filter(p=>p.id!==x.id)}))}/></View>):<Text style={h.copy}>Kayıt yok.</Text>}</GlassCard><Text style={h.footer}>Bu günlük tanı koymaz. Destek ihtiyacında bir sağlık uzmanıyla görüş; ciddi ve acil riskte 112.</Text></>}
  {mod==="report"&&<GlassCard style={h.gap}><Text style={h.title}>Ölçümlerini dışa aktar</Text><Text style={h.copy}>Nabız kayıtları ve kendi ana profilindeki son tansiyon, su ve hareket özeti dahil edilir. Diğer aile profillerinde yalnızca o profilin yeni kayıtları yer alır. Dosya kişisel sağlık bilgisi içerebilir; yalnızca güvendiğin kişilerle paylaş.</Text><Text style={h.title}>{record.pulse.length} nabız ölçümü</Text><Action label={exporting?"PDF hazırlanıyor…":Platform.OS==="web"?"PDF olarak yazdır / kaydet":"PDF oluştur ve paylaş"} disabled={exporting} onPress={()=>void exportReport()}/></GlassCard>}
  {mod==="quiz"&&<Quiz/>}
  {mod==="family"&&<GlassCard style={h.gap}><Text style={h.title}>Aile profilleri</Text><Text style={h.copy}>Sadece izin veren aile üyeleri için profil oluştur. Yeni merkez kayıtları ayrı tutulur; önceki ana uygulama takipleri kendi hesap profiline aittir.</Text>{data.profiles.map(p=><Action key={p.id} label={p.name+(p.id===profile.id?" ✓":"")} secondary={p.id!==profile.id} onPress={()=>void persist({...data,active:p.id})}/>)}<Field label="Yeni profil adı" value={name} onChangeText={setName} maxLength={50}/><Action label="Profil oluştur" disabled={!name.trim()} onPress={()=>{const p={id:id(),name:name.trim()};void persist({...data,profiles:[...data.profiles,p],active:p.id});setName("");}}/></GlassCard>}
  {mod==="accessibility"&&<GlassCard style={h.gap}><Text style={h.title}>Görünüm ve ses</Text><Text style={h.copy}>Yazı boyutu ve kontrast ayarları, uygulamanın ana ekranlarını etkiler.</Text><Action label={settings.large?"Büyük yazı açık ✓":"Büyük yazıyı aç"} secondary={!settings.large} onPress={()=>update({large:!settings.large})}/><Action label={settings.contrast?"Yüksek kontrast açık ✓":"Yüksek kontrastı aç"} secondary={!settings.contrast} onPress={()=>update({contrast:!settings.contrast})}/><Action label={settings.readAloud?"Sesli tanıtım açık ✓":"Sesli ekran tanıtımını aç"} secondary={!settings.readAloud} onPress={()=>update({readAloud:!settings.readAloud})}/><Action label="Ses örneğini dinle" onPress={read}/><Action label="Sesli asistanı aç" secondary onPress={()=>router.navigate("/sesli-asistan")}/></GlassCard>}
  {message&&<GlassCard><Text style={h.copy} accessibilityLiveRegion="polite">{message}</Text></GlassCard>}
  <Text style={h.footer}>Kayıtlar bu cihazda hesap bazlı saklanır; sunucuya eşitlenmez. Ortak cihazlarda hassas bilgi girmemeye dikkat edin. Tıbbi değerlendirme yerine geçmez.</Text>
  </>}
 </HealthPage>;
}
const s=StyleSheet.create({grid:{gap:9,flexDirection:"row",flexWrap:"wrap"},tile:{flexGrow:1,flexBasis:270,minWidth:240,backgroundColor:"#E9F3ED",padding:14,borderRadius:18,borderWidth:1,borderColor:"#F8FFFC",flexDirection:"row",alignItems:"center",gap:10},icon:{width:48,height:48,borderRadius:15,backgroundColor:"#CFE4D9",alignItems:"center",justifyContent:"center"},tileTitle:{color:theme.ink,fontSize:16,fontWeight:"800"}});
