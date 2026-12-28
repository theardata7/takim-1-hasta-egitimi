const initial=()=>({active:"self",profiles:[{id:"self",name:"Ben"}],records:{}});
const emptyRecord=()=>({wallet:{blood:"",allergies:"",conditions:""},appointments:[],vaccines:[],pulse:[],moods:[],contacts:[]});
function readRecord(data,id){return {...emptyRecord(),...(data?.records?.[id]||{})};}
function restore(value){
 try{
  if(!value)return initial();
  const data=JSON.parse(value);
  if(!Array.isArray(data.profiles)||!data.profiles.some(p=>p.id==="self")||!data.records||typeof data.records!=="object")return initial();
  return {...data,active:data.profiles.some(p=>p.id===data.active)?data.active:"self"};
 }catch{return initial();}
}
function localDate(text){
 const match=String(text).trim().match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/);
 if(!match)return null;
 const [y,m,d,h,min]=match.slice(1).map(Number);
 if(y<1900||y>2200||m<1||m>12||d<1||d>31||h>23||min>59)return null;
 const date=new Date(y,m-1,d,h,min,0,0);
 if(date.getFullYear()!==y||date.getMonth()!==m-1||date.getDate()!==d||date.getHours()!==h||date.getMinutes()!==min)return null;
 return date;
}
function pulseValue(s){const t=String(s).trim();if(!/^\d{1,3}$/.test(t))return null;const n=Number(t);return n>=20&&n<=250?n:null;}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function reportHtml(name,record,summary){
 const row=(a,b)=>'<tr><th>'+escapeHtml(a)+'</th><td>'+escapeHtml(b)+'</td></tr>';
 const pulse=record.pulse.map(x=>row(new Date(x.at).toLocaleString("tr-TR"),x.bpm+" bpm"+(x.note?" · "+x.note:""))).join("");
 const details=summary?row("Son tansiyon",summary.pressure?.latest?summary.pressure.latest.systolic+"/"+summary.pressure.latest.diastolic+" mmHg":"Kayıt yok")+row("Bugünkü su",summary.water?summary.water.ml+" ml":"Kayıt yok")+row("Hareket (son 7 gün)",summary.activity?summary.activity.week.reduce((n,x)=>n+x.minutes,0)+" dk":"Kayıt yok"):"";
 return '<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>İyi Yaşam sağlık raporu</title><style>body{font:14px system-ui;color:#12383d;padding:25px}h1{font-size:25px}table{border-collapse:collapse;width:100%}th,td{text-align:left;border-bottom:1px solid #c7d7d2;padding:9px}th{width:42%}p{line-height:1.5}</style></head><body><h1>İyi Yaşam · Kişisel sağlık raporu</h1><p>Profil: '+escapeHtml(name)+' · '+escapeHtml(new Date().toLocaleDateString("tr-TR"))+'</p><h2>Ölçüm özeti</h2><table>'+details+row("Nabız kayıtları",record.pulse.length)+'</table><h2>Nabız geçmişi</h2><table>'+ (pulse||row("Nabız","Kayıt yok"))+'</table><p>Kullanıcı tarafından girilen kişisel ölçümler. Tıbbi rapor veya tanı değildir.</p></body></html>';
}
module.exports={initial,emptyRecord,readRecord,restore,localDate,pulseValue,reportHtml};
