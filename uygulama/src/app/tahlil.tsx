import { AppText as Text } from "../components/accessibility";
import React,{useEffect,useState} from "react";
import {ActivityIndicator, Platform} from "react-native";
import {View} from "../components/indigo-primitives";
import * as DocumentPicker from "expo-document-picker";
import {File as NativeFile, Paths} from "expo-file-system";
import {GlassCard} from "../components/app-ui";
import {Action,Field,HealthPage,h} from "../components/health-kit";
import {healthApi} from "../services/health-api";
import {status} from "../data/lab-results.cjs";
import {onayIste} from "../lib/onay";
type Row={name:string;value:string;unit:string;reference:string;explanation:string};
const empty:Row={name:"",value:"",unit:"",reference:"",explanation:""};
const labels={low:"Referansın altında",high:"Referansın üstünde",within:"Belgedeki aralık içinde",unknown:"Aralık karşılaştırılamıyor"};
async function base64(asset:DocumentPicker.DocumentPickerAsset){
 if(Platform.OS==="web"){
  if(!asset.file)throw new Error("file");
  return new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>resolve(String(reader.result).split(",")[1]||"");reader.readAsDataURL(asset.file!);});
 }
 return new NativeFile(asset.uri).base64();
}
export default function Tahlil(){
 const [asset,setAsset]=useState<DocumentPicker.DocumentPickerAsset|null>(null),[rows,setRows]=useState<Row[]>([]),[manual,setManual]=useState<Row>(empty);
 const [busy,setBusy]=useState(false),[note,setNote]=useState(""),[message,setMessage]=useState(""),[confirmed,setConfirmed]=useState(false);
 useEffect(()=>()=>{if(asset&&Platform.OS!=="web"&&asset.uri.startsWith(Paths.cache.uri)){try{new NativeFile(asset.uri).delete();}catch{/* temporary cache */}}},[asset]);
 async function pick(){
  try{const r=await DocumentPicker.getDocumentAsync({type:["application/pdf","image/jpeg","image/png","image/webp"],multiple:false,copyToCacheDirectory:true});
   if(r.canceled)return;
   const selected=r.assets[0];if(selected.size!==undefined&&selected.size>5*1024*1024){setMessage("En fazla 5 MB PDF veya fotoğraf seç.");return;}
   setAsset(selected);setRows([]);setNote("");setConfirmed(false);setMessage("");
  }catch{setMessage("Dosya seçilemedi.");}
 }
 async function analyze(){
  if(!asset)return;
  setBusy(true);setMessage("");setConfirmed(false);
  try{
   const file=await base64(asset);
   if(file.length>7_000_000)throw new Error("Dosya 5 MB sınırını aşıyor.");
   const mime=asset.mimeType||(/\.pdf$/i.test(asset.name)?"application/pdf":/\.png$/i.test(asset.name)?"image/png":/\.webp$/i.test(asset.name)?"image/webp":"image/jpeg");
   const response=await fetch(healthApi("tahlil"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({file,mime,consent:true}),signal:AbortSignal.timeout(70000)});
   const result=await response.json();if(!response.ok||!result.basarili)throw new Error(result.hata||"Tahlil okunamadı.");
   setRows(result.tests);setNote(result.note||"");if(!result.tests.length)setMessage("Okunabilen tahlil satırı bulunamadı.");
  }catch(e){setMessage(e instanceof Error?e.message:"Dosya açıklanamadı.");}finally{setBusy(false);}
 }
 return <HealthPage title="Tahlil sonucu açıklama" subtitle="Tıbbi terimleri ve belgedeki referans aralıklarını anlaşılır hale getir.">
  <GlassCard style={h.gap}><Text style={h.title}>PDF veya fotoğraf</Text><Text style={h.copy}>Yüklemeden önce ad, T.C. kimlik numarası, barkod gibi bilgileri kapat. Fotoğrafın okunaklı olması önemli. Dosya yalnızca onayla OpenAI API’ye gönderilir; uygulama bir tahlil arşivi oluşturmaz.</Text><Action label="Dosya / fotoğraf seç (en fazla 5 MB)" onPress={()=>void pick()} disabled={busy}/>{asset&&<><Text style={h.copy}>{asset.name}</Text><Action label={busy?"Okunuyor…":"Onayla ve tahlili açıklat"} disabled={busy} onPress={()=>onayIste("Seçtiğiniz sağlık belgesi açıklama için OpenAI API’ye gönderilecek. Tanımlayıcı bilgileri kapattığınızdan emin olun. Devam edilsin mi?",()=>void analyze())}/></>}{busy&&<ActivityIndicator/>}{message&&<Text accessibilityLiveRegion="polite" style={h.copy}>{message}</Text>}</GlassCard>
  <GlassCard style={h.gap}><Text style={h.title}>Elle değer gir</Text><Text style={h.copy}>Kendi belgendeki değer, birim ve aralığı kullan. Örneğin 4,0 – 10,0. Belirsiz veya metinsel aralıklar otomatik yorumlanmaz.</Text><Field label="Tahlil adı" value={manual.name} onChangeText={v=>setManual(p=>({...p,name:v}))}/><Field label="Sonuç" value={manual.value} onChangeText={v=>setManual(p=>({...p,value:v}))}/><Field label="Birim" value={manual.unit} onChangeText={v=>setManual(p=>({...p,unit:v}))}/><Field label="Belgedeki referans aralığı" value={manual.reference} onChangeText={v=>setManual(p=>({...p,reference:v}))}/><Action label="Satırı ekle" disabled={!manual.name.trim()||!manual.value.trim()} onPress={()=>{setRows(p=>[...p,manual]);setManual(empty);setConfirmed(false);}} secondary/></GlassCard>
  {!!rows.length&&<GlassCard style={h.gap}><Text style={h.title}>Okunan {rows.length} tahlil satırı</Text><Text style={h.copy}>Önce her satırı orijinal tahlil ile karşılaştır. OCR ve yapay zekâ hata yapabilir.</Text>{rows.map((r,i)=>{const state=status(r.value,r.reference);return <View key={i} style={h.item}><Text style={h.title}>{r.name}</Text><Text style={h.copy}>{r.value||"Okunamadı"} {r.unit} · Referans: {r.reference||"Belirtilmemiş"}</Text><Text style={{fontWeight:"800",color:state==="low"||state==="high"?"#9A2F2D":"#28634F"}}>{labels[state]}</Text>{r.explanation&&<Text style={h.copy}>{r.explanation}</Text>}</View>})}{note&&<Text style={h.copy}>{note}</Text>}<Action label={confirmed?"Belgemi kontrol ettim ✓":"Orijinal belgeyle karşılaştırdım"} onPress={()=>setConfirmed(true)} secondary/><Action label="Sonucu temizle" onPress={()=>{setRows([]);setAsset(null);setNote("");setConfirmed(false);}} secondary/></GlassCard>}
  <Text style={h.footer}>Bu ekran tanı koymaz; normal aralıkta olmak hastalık olmadığını, aralık dışında olmak hastalık olduğunu göstermez. Sonuçları doktorunuzla değerlendirin. Acil şikâyette 112.</Text>
 </HealthPage>;
}
