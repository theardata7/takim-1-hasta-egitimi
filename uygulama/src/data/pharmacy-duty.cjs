const { normalize, inAlanyaExtent } = require("./pharmacies.cjs");
const HOUR = 3600000;
const REGIONS = new Set(["alanya","alanya merkez","alanya dogu","alanya bati","mahmutlar","konakli","oba","kestel","kargicak","avsallar","payallar","turkler","incekum","demirtas","cikcilli","tosmur"]);
function dutyWindow(now = new Date()) {
  // Turkey uses UTC+03; the chamber's schedule changes at 08:00 local time.
  const time = new Date(now.getTime()+3*HOUR-8*HOUR);
  const day = time.toISOString().slice(0,10);
  const start = Date.parse(day+"T08:00:00+03:00");
  return {day,start,end:start+24*HOUR};
}
function decodeXml(s) {
  return s.replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/,"$1")
    .replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(m,x)=>{
      if (x[0]==="#") {
        const n=x[1]?.toLowerCase()==="x"?parseInt(x.slice(2),16):parseInt(x.slice(1),10);
        return n>=0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):m;
      }
      return {amp:"&",lt:"<",gt:">",quot:'"',apos:"'"}[x.toLowerCase()]??m;
    }).trim().slice(0,400);
}
function field(xml, name) {
  const m=xml.match(new RegExp("<"+name+">([\\s\\S]*?)</"+name+">","i"));
  return m ? decodeXml(m[1]) : "";
}
function localTime(v) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?$/.test(v)) return NaN;
  return Date.parse(/(?:Z|[+-]\d{2}:\d{2})$/.test(v)?v:v+"+03:00");
}
function parseDuty(xml, now = new Date()) {
  if (typeof xml!=="string" || xml.length>2_000_000 || /<!DOCTYPE|<!ENTITY|<HataKodu>/i.test(xml)) throw new Error("Invalid official response");
  const start=localTime(field(xml,"NobetBaslangic")),end=localTime(field(xml,"NobetBitis"));
  const expected=dutyWindow(now);
  if (start!==expected.start || end!==expected.end || now.getTime()<start || now.getTime()>=end) throw new Error("Duty date mismatch");
  const pharmacies=[];
  const seen=new Set();
  for (const row of xml.matchAll(/<url(?:\s[^>]*)?>([\s\S]*?)<\/url>/gi)) {
    const block=row[1],name=field(block,"EczaneAd"),address=field(block,"EczaneAdres"),region=field(block,"EczaneBolge");
    const regionKey=normalize(region),addressKey=normalize(address);
    if (!name || !address || !(REGIONS.has(regionKey)||regionKey.startsWith("alanya ")||/\balanya\b/.test(addressKey))) continue;
    const lat=field(block,"EczaneEnlem"),lng=field(block,"EczaneBoylam");
    const p={latitude:lat?Number(lat.replace(",",".")):null,longitude:lng?Number(lng.replace(",",".")):null};
    const id="duty-"+normalize(name)+"-"+normalize(address);
    if (seen.has(id)) continue;
    seen.add(id);
    pharmacies.push({id,name,address,region,phone:field(block,"EczaneTelefon"),...(inAlanyaExtent(p)?p:{latitude:null,longitude:null})});
  }
  if (!pharmacies.length) throw new Error("No verified Alanya duty records");
  return {pharmacies,validFrom:new Date(start).toISOString(),validUntil:new Date(end).toISOString()};
}
// Municipal public page has schema.org/Pharmacy article cards and a dated list.
function stripHtml(s) {return decodeXml(s.replace(/<!--[\s\S]*?-->/g,"").replace(/<[^>]+>/g," ").replace(/\s+/g," "));}
const months=["ocak","subat","mart","nisan","mayis","haziran","temmuz","agustos","eylul","ekim","kasim","aralik"];
function turkishDate(day,month,year){
  const m=months.indexOf(normalize(month))+1;
  if(!m)return "";
  return year+"-"+String(m).padStart(2,"0")+"-"+day.padStart(2,"0");
}
function parseMunicipalDuty(html,now=new Date()){
  if(typeof html!=="string"||html.length>2_500_000)throw new Error("Invalid public page");
  const expected=dutyWindow(now);
  // stripHtml is for short fields; locate the two published date paragraphs separately.
  const paragraphs=[...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>stripHtml(m[1]));
  const date=paragraphs.map(x=>x.match(/^(\d{1,2})\s+(\S+)\s+(\d{4})\s+tarihli nöbetçi eczane listesi$/i)).find(Boolean);
  const updated=paragraphs.map(x=>x.match(/^Son güncelleme:\s*(\d{1,2})\s+(\S+)\s+(\d{4})\s+(\d{2}:\d{2})$/i)).find(Boolean);
  if(!date||!updated||turkishDate(date[1],date[2],date[3])!==expected.day)throw new Error("Municipal duty date mismatch");
  const updatedTime=Date.parse(turkishDate(updated[1],updated[2],updated[3])+"T"+updated[4]+":00+03:00");
  if(!Number.isFinite(updatedTime)||updatedTime<expected.start||updatedTime>now.getTime()+300000)throw new Error("Municipal publication time mismatch");
  const pharmacies=[],seen=new Set();
  const blocks=[...html.matchAll(/<article\b[^>]*itemtype=["']https:\/\/schema\.org\/Pharmacy["'][^>]*>([\s\S]*?)<\/article>/gi)];
  for(const row of blocks){
    const block=row[1],name=stripHtml(block.match(/<h3\b[^>]*itemprop=["']name["'][^>]*>([\s\S]*?)<\/h3>/i)?.[1]||"");
    const address=stripHtml(block.match(/<p\b[^>]*itemprop=["']address["'][^>]*>([\s\S]*?)<\/p>/i)?.[1]||"");
    const phone=block.match(/href=["']tel:(\+?\d{7,15})["']/i)?.[1]||"";
    const href=decodeXml(block.match(/href=["'](https:\/\/www\.google\.com\/maps\/dir\/[^"']+)["']/i)?.[1]||"");
    const point=href.match(/[?&]destination=([+-]?\d+(?:\.\d+)?),([+-]?\d+(?:\.\d+)?)(?:[&#]|$)/);
    const p={latitude:point?Number(point[1]):null,longitude:point?Number(point[2]):null};
    const region=stripHtml(block.match(/<\/h3>\s*<span\b[\s\S]*?<\/span>([\s\S]*?)<\/span>/i)?.[1]||"Alanya");
    const id="municipal-"+normalize(name)+"-"+normalize(address);
    if(!name||!address||!phone||seen.has(id))throw new Error("Municipal pharmacy card incomplete");
    seen.add(id);
    pharmacies.push({id,name,address,phone,region:REGIONS.has(normalize(region))?region:"Alanya",...(inAlanyaExtent(p)?p:{latitude:null,longitude:null})});
  }
  if(!pharmacies.length||pharmacies.length>35)throw new Error("No verified municipal duty records");
  return {pharmacies,validFrom:new Date(expected.start).toISOString(),validUntil:new Date(expected.end).toISOString()};
}
module.exports={dutyWindow,parseDuty,parseMunicipalDuty};
