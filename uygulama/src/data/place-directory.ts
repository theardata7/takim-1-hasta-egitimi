import { OVERPASS_QUERY, HEALTHCARE_QUERY, parseOsm, type Pharmacy } from "./pharmacies.cjs";
import seed from "./alanya-directory.json";
type Dataset = { pharmacies: Pharmacy[]; fetchedAt: string; source: string };
const TTL=6*60*60*1000;
const endpoints=["https://overpass-api.de/api/interpreter","https://overpass.private.coffee/api/interpreter"];
export function makeDirectory(mode:"pharmacy"|"healthcare"){
 let snapshot:Dataset|null=null,pending:Promise<Dataset>|null=null,lastFailure=0;
 const request=async():Promise<Dataset>=>{
  const query=mode==="healthcare"?HEALTHCARE_QUERY:OVERPASS_QUERY;
  for (const endpoint of endpoints){
   try{
    const response=await fetch(endpoint+"?data="+encodeURIComponent(query),{headers:{Accept:"application/json","User-Agent":"IyiYasam/1.0 (https://github.com/theardata7/takim-1-hasta-egitimi)"},signal:AbortSignal.timeout(11000)});
    if(!response.ok)continue;
    return {pharmacies:parseOsm(await response.json(),mode),fetchedAt:new Date().toISOString(),source:"OpenStreetMap"};
   }catch{/* Try one alternative public provider. */}
  }
  throw new Error("Harita kaynağı erişilemiyor.");
 };
 return async function GET(){
  const now=Date.now();
  if((!snapshot||now-Date.parse(snapshot.fetchedAt)>=TTL)&&now-lastFailure>5*60*1000){
   try{pending??=request().finally(()=>{pending=null;});snapshot=await pending;}catch{lastFailure=Date.now();}
  }
  if(snapshot&&now-Date.parse(snapshot.fetchedAt)<=7*24*60*60*1000){
   const stale=now-Date.parse(snapshot.fetchedAt)>=TTL;
   return Response.json({status:stale?"stale":"ok",...snapshot},{headers:{"Cache-Control":stale?"public, max-age=60, s-maxage=300":"public, max-age=1800, s-maxage=21600"}});
  }
  // This is a deliberately dated incomplete fallback, never a current duty roster.
  return Response.json({status:"stale",pharmacies:mode==="pharmacy"?seed.pharmacies:seed.healthcare,fetchedAt:seed.osmDate+"T00:00:00+03:00",source:mode==="pharmacy"?"OpenStreetMap / Şube Adresleri":"OpenStreetMap / Şube Adresleri + ASM adres kaynakları",snapshot:true,checkedDate:seed.checkedDate},{headers:{"Cache-Control":"public, max-age=300, s-maxage=600"}});
 };
}
