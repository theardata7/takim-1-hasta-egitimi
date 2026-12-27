const veri = require("./veri.json");
const sourceGroups = {
  k01: "Tansiyon", k02: "Tansiyon", k03: "Tansiyon",
  k04: "Diyabet", k05: "Diyabet", k06: "İlaçlar", k07: "İlaçlar",
  k08: "İlaçlar", k09: "Kişisel Bakım", k10: "İlaçlar",
  k11: "Uyku", k12: "Kalp Sağlığı",
};
const presentation = {
  Tansiyon:["♥","#FBE8E8","#9E2045"],
  Diyabet:["◈","#E7EDFA","#405B96"],
  İlaçlar:["✚","#EDE7FA","#65519B"],
  "Kişisel Bakım":["✦","#E0F5F0","#0F766E"],
  Beslenme:["🥗","#FFF0DB","#925C19"],
  Uyku:["☾","#EAE9FA","#525291"],
  "Kalp Sağlığı":["♥","#FBE8E8","#9E2045"],
  "Aktif Yaşam":["↗","#E9E8FF","#5C50B2"],
};
function decorate(card) {
  const [ikon,renk,vurgu] = presentation[card.kategori] || presentation["Kişisel Bakım"];
  return {...card,ikon,renk,vurgu};
}
const educationCards = [
  ...veri.kaynakliKartlar.map(card=>decorate({
    id:card.id,baslik:card.konu,kategori:sourceGroups[card.id]||"Kişisel Bakım",
    aciklama:"Kaynaklı eğitim kartını incele.",sure:"1 dk",source:true,
  })),
  ...veri.egitimler.map(card=>decorate({
    id:card.id,baslik:card.baslik,kategori:card.kategori,aciklama:card.giris,sure:"3 dk",source:false,
  })),
];
function normalize(text) {
  return String(text || "").toLocaleLowerCase("tr-TR").normalize("NFD").replace(/\p{Diacritic}/gu,"").replace(/ı/g,"i").trim();
}
function matchesEducation(query, ...values) {
  return normalize(query).split(/\s+/).filter(Boolean).every(word=>normalize(values.join(" ")).includes(word));
}
module.exports = {educationCards, matchesEducation};
