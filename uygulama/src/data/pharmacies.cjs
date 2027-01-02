// Public OSM data: only named pharmacies inside the Alanya administrative area.
const ALANYA_CENTER = { latitude: 36.5485, longitude: 31.9977 };
const OVERPASS_QUERY = '[out:json][timeout:20];area["ISO3166-1"="TR"]["admin_level"="2"]->.tr;rel(area.tr)["boundary"="administrative"]["admin_level"="6"]["name"="Alanya"];map_to_area->.district;nwr(area.district)["amenity"="pharmacy"];out center;';
const HEALTHCARE_QUERY = OVERPASS_QUERY.replace('nwr(area.district)["amenity"="pharmacy"];','(nwr(area.district)["amenity"~"^(hospital|clinic|doctors)$"];nwr(area.district)["healthcare"~"^(hospital|clinic|doctor)$"];);');
const MUNICIPAL_URL = "https://alanya.bel.tr/nobetci-eczaneler";
const CHAMBER_URL = "https://www.antalyaeo.org.tr/tr/nobetci-eczaneler";
const OSM_URL = "https://www.openstreetmap.org/copyright";

const validPoint = (p) => p && typeof p.latitude === "number" && typeof p.longitude === "number" &&
  Number.isFinite(p.latitude) && Number.isFinite(p.longitude) && Math.abs(p.latitude) <= 90 && Math.abs(p.longitude) <= 180;
const inAlanyaExtent = (p) => validPoint(p) && p.latitude >= 36.25 && p.latitude <= 37.02 && p.longitude >= 31.55 && p.longitude <= 32.7;
const safeText = (s) => typeof s === "string" ? s.trim().slice(0, 300) : "";
const normalize = (s) => safeText(s).toLocaleLowerCase("tr-TR").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function parseOsm(raw, mode = "pharmacy") {
  if (!Array.isArray(raw?.elements) || raw.remark) throw new Error("Harita kaynağı eksik yanıt verdi.");
  const result = [];
  const seen = new Set();
  for (const item of raw.elements) {
    const tags = item.tags || {};
    const name = safeText(tags["name:tr"] || tags.name);
    const point = {latitude: item.lat ?? item.center?.lat, longitude: item.lon ?? item.center?.lon};
    const kind=tags.amenity || tags.healthcare;
    const relevant=mode==="healthcare"?["hospital","clinic","doctor","doctors"].includes(kind):kind==="pharmacy";
    if (!name || !relevant || !inAlanyaExtent(point)) continue;
    const key = normalize(name) + "|" + point.latitude.toFixed(4) + "|" + point.longitude.toFixed(4);
    if (seen.has(key)) continue;
    seen.add(key);
    const address = [tags["addr:neighbourhood"] || tags["addr:suburb"], tags["addr:street"], tags["addr:housenumber"]].map(safeText).filter(Boolean).join(" ");
    result.push({
      id: "osm-" + item.type + "-" + item.id, name, address, phone: safeText(tags["contact:phone"] || tags.phone),
      region: mode==="healthcare"?(kind==="hospital"?"Hastane":/aile|\basm\b/.test(normalize(name))?"Aile sağlığı merkezi":"Klinik / sağlık kuruluşu"):safeText(tags["addr:suburb"] || tags["addr:neighbourhood"]), ...point,
    });
  }
  if (!result.length) throw new Error("Alanya için doğrulanabilir konum kaydı gelmedi.");
  return result.sort((a,b)=>a.name.localeCompare(b.name,"tr"));
}
function distanceKm(a,b) {
  if (!validPoint(a) || !validPoint(b)) return null;
  const rad = Math.PI/180;
  const h = Math.sin((b.latitude-a.latitude)*rad/2)**2+
    Math.cos(a.latitude*rad)*Math.cos(b.latitude*rad)*Math.sin((b.longitude-a.longitude)*rad/2)**2;
  return 6371*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
}
function rankedPharmacies(items, location, query = "") {
  const q = normalize(query);
  return items.filter(p => !q || normalize([p.name,p.address,p.region].join(" ")).includes(q))
      .map(p => ({...p, distance:distanceKm(location,p)}))
      .sort((a,b) => (a.distance ?? Infinity)-(b.distance ?? Infinity) || a.name.localeCompare(b.name,"tr"));
}
function tilePoint(p, zoom) {
  const n = 2**zoom*256;
  const lat = Math.min(85.05112878,Math.max(-85.05112878,p.latitude))*Math.PI/180;
  return {x:(p.longitude+180)/360*n,y:(1-Math.asinh(Math.tan(lat))/Math.PI)/2*n};
}
function directionsUrl(p) {
  const dest = validPoint(p) ? p.latitude+","+p.longitude : p.name+" "+p.address+" Alanya Antalya";
  return "https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(dest);
}
function phoneUri(phone) {
  const n = safeText(phone).replace(/[^+\d]/g,"");
  return /^\+?\d{7,15}$/.test(n) ? "tel:"+n : null;
}
module.exports = {ALANYA_CENTER,OVERPASS_QUERY,HEALTHCARE_QUERY,MUNICIPAL_URL,CHAMBER_URL,OSM_URL,validPoint,inAlanyaExtent,parseOsm,distanceKm,rankedPharmacies,tilePoint,directionsUrl,phoneUri,normalize};
