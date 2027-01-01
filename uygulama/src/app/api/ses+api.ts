import { audioFormat } from "../../ai/upload-validation.cjs";
import { createFixedWindowLimiter } from "../../ai/rate-limit.cjs";
const limiter=createFixedWindowLimiter({limit:6,windowMs:60*60*1000});
const headers={"Cache-Control":"no-store"};
const fail=(hata:string,status=400)=>Response.json({basarili:false,hata},{status,headers});
export async function POST(request:Request){
 const key=process.env.OPENAI_API_KEY;if(!key)return fail("Ses tanıma servisi yapılandırılmadı.",503);
 if(!limiter(request.headers.get("cf-connecting-ip")||request.headers.get("x-real-ip")||"shared").allowed)return fail("Bir süre sonra tekrar deneyin.",429);
 if(Number(request.headers.get("content-length")||0)>5_000_000)return fail("Kayıt çok uzun.",413);
 try{
  const form=await request.formData() as unknown as {get:(key:string)=>FormDataEntryValue|null},audio=form.get("audio");
  if(form.get("consent")!=="true"||!(audio instanceof Blob))return fail("Geçerli ses kaydı ve açık onay gerekli.");
  const format=await audioFormat(audio);if(!format)return fail("Ses dosyası biçimi geçersiz veya kayıt çok uzun.");
  const data=new FormData();data.append("file",audio,"soru."+format);data.append("model",process.env.OPENAI_TRANSCRIBE_MODEL||"gpt-transcribe");
  const response=await fetch("https://api.openai.com/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+key},body:data,signal:AbortSignal.timeout(45000)});
  if(!response.ok)return fail("Ses tanıma şu anda çalışmıyor.",502);
  const d=await response.json();
  if(typeof d.text!=="string"||!d.text.trim())return fail("Konuşma anlaşılamadı.",422);
  return Response.json({basarili:true,text:d.text.trim().slice(0,1800)},{headers});
 }catch{return fail("Ses kaydı işlenemedi.",422);}
}
