import { HEALTHCARE_QUERY, parseOsm, type Pharmacy } from "../../data/pharmacies.cjs";

type Dataset = { pharmacies: Pharmacy[]; fetchedAt: string };
let snapshot: Dataset | null = null;
let pending: Promise<Dataset> | null = null;
let lastFailure = 0;
const TTL = 6*60*60*1000;

async function requestDirectory(): Promise<Dataset> {
  const response = await fetch("https://overpass-api.de/api/interpreter", {
    method:"POST",
    headers:{"Content-Type":"application/x-www-form-urlencoded","Accept":"application/json","User-Agent":"IyiYasam/1.0 (https://github.com/theardata7/takim-1-hasta-egitimi)"},
    body: new URLSearchParams({data:HEALTHCARE_QUERY}),
    signal:AbortSignal.timeout(25000),
  });
  if (!response.ok) throw new Error("OSM sorgusu başarısız.");
  const raw:unknown = await response.json();
  return {pharmacies:parseOsm(raw,"healthcare"),fetchedAt:new Date().toISOString()};
}
export async function GET() {
  const now=Date.now();
  if (!snapshot || now-Date.parse(snapshot.fetchedAt)>=TTL) {
    if (now-lastFailure>60_000) {
      try {
        pending ??= requestDirectory().finally(()=>{pending=null;});
        snapshot=await pending;
      } catch {
        lastFailure=Date.now();
      }
    }
  }
  if (!snapshot || now-Date.parse(snapshot.fetchedAt)>7*24*60*60*1000) {
    return Response.json({status:"unavailable",pharmacies:[],source:"OpenStreetMap"}, {status:503,headers:{"Cache-Control":"no-store"}});
  }
  const stale=Date.now()-Date.parse(snapshot.fetchedAt)>=TTL;
  return Response.json({status:stale?"stale":"ok",...snapshot,source:"OpenStreetMap"},{headers:{"Cache-Control":stale?"public, max-age=60, s-maxage=60":"public, max-age=1800, s-maxage=21600"}});
}
