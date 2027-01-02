import { AppText as Text } from "../components/accessibility";
import React,{useEffect,useRef,useState} from "react";
import {ActivityIndicator, Platform} from "react-native";
import {View} from "../components/indigo-primitives";
import {AudioModule,RecordingPresets,setAudioModeAsync,useAudioRecorder,useAudioRecorderState} from "expo-audio";
import * as Speech from "expo-speech";
import {File} from "expo-file-system";
import {AppIcon,GlassCard,theme} from "../components/app-ui";
import {Action,Field,HealthPage,h} from "../components/health-kit";
import {healthApi} from "../services/health-api";
import {onayIste} from "../lib/onay";
import {isEmergency} from "../ai/emergency.cjs";

export default function SesliAsistan(){
 const recorder=useAudioRecorder(RecordingPresets.HIGH_QUALITY),recording=useAudioRecorderState(recorder);
 const [question,setQuestion]=useState(""),[answer,setAnswer]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false),[saved,setSaved]=useState<string|null>(null);
 const recordingTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 function removeFile(uri:string|null){if(uri&&Platform.OS!=="web"){try{new File(uri).delete();}catch{/* cache only */}}}
 useEffect(()=>()=>{if(recordingTimer.current)clearTimeout(recordingTimer.current);void Speech.stop();},[]);
 async function start(){
  setMessage("");setAnswer("");removeFile(saved);setSaved(null);
  try{
   const p=await AudioModule.requestRecordingPermissionsAsync();if(!p.granted){setMessage("Mikrofon izni verilmedi. Sorunu yazabilirsin.");return;}
   await setAudioModeAsync({allowsRecording:true,playsInSilentMode:true});
   await recorder.prepareToRecordAsync();recorder.record();
   recordingTimer.current=setTimeout(()=>{void stop();},45_000);
  }catch{setMessage("Mikrofon açılamadı. Cihaz izinlerini kontrol edin veya yazarak sorun.");}
 }
 async function stop(){
  if(recordingTimer.current){clearTimeout(recordingTimer.current);recordingTimer.current=null;}
  try{await recorder.stop();await setAudioModeAsync({allowsRecording:false,playsInSilentMode:true});setSaved(recorder.uri);setMessage("Kayıt hazır. İstersen yazıya dönüştür; ardından soruyu kontrol et.");}catch{setMessage("Kayıt tamamlanamadı.");}
 }
 useEffect(()=>()=>{if(saved&&Platform.OS!=="web"){try{new File(saved).delete();}catch{/* cache only */}}},[saved]);
 async function transcribe(){
  if(!saved)return;
  setBusy(true);setMessage("");
  try{
   const body=new FormData();
   if(Platform.OS==="web"){const blob=await (await fetch(saved)).blob();body.append("audio",blob,"soru.webm");}
   else body.append("audio",{uri:saved,name:"soru.m4a",type:"audio/mp4"} as unknown as Blob);
   body.append("consent","true");
   const response=await fetch(healthApi("ses"),{method:"POST",body,signal:AbortSignal.timeout(55000)});
   const result=await response.json();if(!response.ok||!result.basarili)throw new Error(result.hata||"Ses anlaşılamadı.");
   setQuestion(result.text);setMessage("Metni kontrol edip sorunu gönder.");removeFile(saved);setSaved(null);
  }catch(e){setMessage(e instanceof Error?e.message:"Ses dönüştürülemedi.");}finally{setBusy(false);}
 }
 async function ask(){
  if(!question.trim())return;
  if(isEmergency(question)){setAnswer("Acil olabilecek belirtiler varsa hemen 112'yi arayın.");return;}
  setBusy(true);setMessage("");
  try{const response=await fetch(healthApi("sor"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mesaj:question.slice(0,1800),gecmis:[]}),signal:AbortSignal.timeout(40000)});
   const result=await response.json();if(!response.ok||!result.basarili)throw new Error(result.hata||"Asistan bağlantısı yok.");
   setAnswer(result.cevap);
  }catch(e){setMessage(e instanceof Error?e.message:"Bağlantı kurulamadı.");}finally{setBusy(false);}
 }
 return <HealthPage title="Sesli sağlık asistanı" subtitle="Büyük kontrollerle konuş, kontrol et ve yanıtı dinle.">
  <GlassCard style={h.gap}><View style={{alignItems:"center",paddingVertical:20,gap:12}}><View style={{width:90,height:90,backgroundColor:recording.isRecording?"#EAD1CC":theme.mint,borderRadius:45,alignItems:"center",justifyContent:"center"}}><AppIcon name="chat" size={42} color={theme.ink}/></View><Text style={[h.title,{fontSize:24,textAlign:"center"}]}>{recording.isRecording?"Dinliyorum…":"Nasıl yardımcı olayım?"}</Text><Text style={h.copy}>{recording.isRecording?Math.round(recording.durationMillis/1000)+" sn / 45 sn":"Ses kaydı en fazla 45 saniye."}</Text></View>
   <Action label={recording.isRecording?"Kaydı durdur":"Mikrofonu aç ve konuş"} danger={recording.isRecording} disabled={busy} onPress={()=>void(recording.isRecording?stop():start())}/>
   {saved&&<Action label="Kaydı yazıya çevir" onPress={()=>onayIste("Ses kaydınız yazıya çevrilmek üzere OpenAI API'ye gönderilecek. Devam edilsin mi?",()=>void transcribe())} disabled={busy}/>}
   {saved&&<Action label="Kaydı sil" onPress={()=>{removeFile(saved);setSaved(null);}} secondary/>}
   {message&&<Text accessibilityLiveRegion="polite" style={h.copy}>{message}</Text>}{busy&&<ActivityIndicator/>}
  </GlassCard>
  <GlassCard style={h.gap}><Field label="Sorun (göndermeden önce kontrol et)" value={question} onChangeText={setQuestion} multiline maxLength={1800} placeholder="Örneğin bir sağlık terimi ne anlama geliyor?"/><Action label="Soruyu gönder" disabled={busy||!question.trim()||recording.isRecording} onPress={()=>isEmergency(question)?void ask():onayIste("Sorunuz OpenAI API'ye gönderilecek. Devam edilsin mi?",()=>void ask())}/></GlassCard>
  {answer&&<GlassCard style={h.gap}><Text style={h.title}>Asistanın yanıtı</Text><Text selectable style={[h.copy,{fontSize:18,lineHeight:29}]}>{answer}</Text><Action label="Yanıtı sesli oku" onPress={()=>{void Speech.stop().then(()=>Speech.speak(answer,{language:"tr-TR",rate:.9}));}}/><Action label="Okumayı durdur" onPress={()=>void Speech.stop()} secondary/></GlassCard>}
  <Text style={h.footer}>Ses ve soru gönderimi için ayrı ayrı onay alınır. Mikrofon arka planda çalışmaz. Asistan tıbbi tanı veya tedavi vermez. Acil durumlarda 112.</Text>
 </HealthPage>;
}
