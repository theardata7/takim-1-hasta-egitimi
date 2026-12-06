const GUIDES = {
  "Rahat nefes ve omuz gevşetme": {
    diagram: "breath",
    startPose: "standing",
    endPose: "relaxed",
    support: "none",
    steps: [
      "Ayaklarını rahatça yerleştir; oturuyorsan sırtını dik ama gevşek tut.",
      "Burnundan rahatça nefes al. Nefes verirken omuzlarını aşağı bırak.",
      "Nefesini tutmadan, zorlamadan birkaç kez tekrarla.",
    ],
  },
  "Ayak bileği daireleri": {
    diagram: "ankleCircles",
    startPose: "seated",
    endPose: "ankleCircle",
    support: "chair",
    steps: [
      "Sandalyeye dik otur ve bir ayağını yerden hafifçe kaldır.",
      "Ayak ucunla küçük, yavaş daireler çiz; önce bir yöne, sonra diğer yöne.",
      "Ayağını indirip diğer tarafla aynı hareketi yap.",
    ],
  },
  "Omuz çevirme": {
    diagram: "shoulderRoll",
    startPose: "standing",
    endPose: "shoulderRoll",
    support: "none",
    steps: [
      "Kollarını serbest bırak; çeneni öne uzatmadan dik dur.",
      "Omuzlarını nazikçe öne, yukarı ve arkaya doğru daire çizerek çevir.",
      "Yönü değiştir ve hareketi ağrısız, küçük aralıkta sürdür.",
    ],
  },
  "Destekli yerinde adımlama": {
    diagram: "supportedMarch",
    startPose: "supportedStand",
    endPose: "march",
    support: "support",
    steps: [
      "Sağlam bir tezgâhın veya sandalyenin yanında dik dur.",
      "Bir ayağını yerden az kaldır; gövdeni dik ve bakışını karşıda tut.",
      "Ayağını yavaşça indir ve diğer tarafla sırayla devam et.",
    ],
  },
  "Yana adım ve toparla": {
    diagram: "sideStep",
    startPose: "supportedStand",
    endPose: "sideStep",
    support: "support",
    steps: [
      "Ayakların kalça genişliğinde, dizlerin yumuşak olsun; destek yakında dursun.",
      "Bir yana küçük adım at ve diğer ayağını kontrollü biçimde yanına getir.",
      "Aynı şekilde diğer yöne dön; adımları küçük ve dengeli tut.",
    ],
  },
  "Sandalyeden kontrollü otur-kalk": {
    diagram: "chairRise",
    startPose: "seated",
    endPose: "standing",
    support: "chair",
    steps: [
      "Sandalyeyi duvara dayayıp önüne geç; ayaklarını yere sağlam bas.",
      "Gövdeni hafifçe öne alıp gerekirse kolçaklardan destekle ayağa kalk.",
      "Kalçanı geriye göndererek yavaşça sandalyeye otur; kendini bırakma.",
    ],
  },
  "Duvara eğimli itiş": {
    diagram: "wallPush",
    startPose: "wallPushStart",
    endPose: "wallPushEnd",
    support: "wall",
    steps: [
      "Duvara dön; avuçlarını omuz hizasında koy ve ayaklarını bir adım geriye al.",
      "Gövdeni düz tutarak dirseklerini bük; göğsünü kontrollü biçimde duvara yaklaştır.",
      "Avuçlarınla duvarı itip dirseklerini rahatça açarak başlangıca dön.",
    ],
  },
  "Destekli topuk yükseltme": {
    diagram: "heelRaise",
    startPose: "supportedStand",
    endPose: "tiptoe",
    support: "support",
    steps: [
      "Sağlam bir yüzeyden hafifçe destek al; ayakların paralel dursun.",
      "Ağırlığını iki ayağa eşit verip topuklarını yavaşça kaldır.",
      "Kısa süre bekle ve topuklarını yere kontrollü biçimde indir.",
    ],
  },
  "Oturarak diz açma": {
    diagram: "seatedKneeExtend",
    startPose: "seated",
    endPose: "kneeExtension",
    support: "chair",
    steps: [
      "Sandalyede sırtın rahat ve dik, ayakların yerde olacak şekilde otur.",
      "Bir dizi öne doğru yavaşça düzleştir; belini geriye yaslama.",
      "Ayağını kontrollü indirip diğer bacakla sırayla tekrarla.",
    ],
  },
  "Destekli yana bacak açma": {
    diagram: "hipAbduction",
    startPose: "supportedStand",
    endPose: "legSide",
    support: "support",
    steps: [
      "Sandalyenin veya tezgâhın yanında dik durup hafifçe destek al.",
      "Bir bacağını gövdeni eğmeden yana doğru küçük aralıkta kaldır.",
      "Bacağını yavaşça indir; hareketi diğer tarafla tekrarla.",
    ],
  },
  "Destekli geriye bacak uzatma": {
    diagram: "hipExtension",
    startPose: "supportedStand",
    endPose: "legBack",
    support: "support",
    steps: [
      "Sağlam bir yüzeyin yanında dik dur; karnını hafifçe toparla.",
      "Dizini kilitlemeden bir bacağını az miktarda geriye uzat; belini çukurlaştırma.",
      "Ayağını başlangıca getir ve diğer bacakla tekrarla.",
    ],
  },
  "Duvar plankı": {
    diagram: "wallPlank",
    startPose: "standing",
    endPose: "wallPlank",
    support: "wall",
    steps: [
      "Duvara dönüp ellerini omuz hizasında yerleştir; ayaklarını geriye al.",
      "Başından kalçana kadar rahat bir çizgi kur; karnını hafifçe sıkıp normal nefes al.",
      "Ellerinle duvardan destek alarak dik duruşa geri gel.",
    ],
  },
  "Kalçadan geriye eğilme": {
    diagram: "hipHinge",
    startPose: "standing",
    endPose: "hipHinge",
    support: "none",
    steps: [
      "Ayaklarını kalça genişliğinde aç; dizlerini hafifçe yumuşat.",
      "Sırtını uzun tutup kalçanı geriye gönder; gövdeni rahatça öne eğ.",
      "Ayaklarını yere basarak kalçanı öne getir ve kontrollü doğrul.",
    ],
  },
  "Oturarak hafif kol uzatma": {
    diagram: "seatedReach",
    startPose: "seated",
    endPose: "seatedReach",
    support: "chair",
    steps: [
      "Sandalyede dik otur; omuzlarını gevşet ve ellerini rahat bırak.",
      "Bir kolunu yumruk sıkmadan öne uzat; gövdeni çevirmemeye çalış.",
      "Kolunu geri al ve diğer tarafla sırayla devam et.",
    ],
  },
  "Destekli ağırlık aktarma": {
    diagram: "weightShift",
    startPose: "supportedStand",
    endPose: "weightShift",
    support: "support",
    steps: [
      "Tezgâhın veya sağlam sandalyenin yanında, iki ayağın yerde dur.",
      "Gövdeni dik tutarak ağırlığını yavaşça bir ayağına aktar.",
      "Ortaya dönüp ağırlığı diğer ayağına aktar; destek elini yakında tut.",
    ],
  },
  "Kolları rahatça yana açma": {
    diagram: "lateralRaise",
    startPose: "standing",
    endPose: "armsSide",
    support: "none",
    steps: [
      "Dik dur; omuzlarını kulaklarından uzak ve kollarını yanlarında tut.",
      "Kollarını dirseklerin yumuşak kalacak şekilde rahat omuz hizasına kadar yana aç.",
      "Kollarını yavaşça indir; ağrı veya sıkışma hissedersen aralığı küçült.",
    ],
  },
  "Rahat tempolu yürüyüş": {
    diagram: "walk",
    startPose: "supportedStand",
    endPose: "walking",
    support: "support",
    steps: [
      "Düz ve güvenli bir alanda, gerekirse destek yakınındayken dik dur.",
      "Rahat adımlarla yürü; kollarını doğal biçimde karşılıklı hareket ettir.",
      "Konuşabilecek rahatlıkta temponu koruyup güvenli biçimde yavaşla.",
    ],
  },
  "Nazik baldır esnetme": {
    diagram: "calfStretch",
    startPose: "standing",
    endPose: "calfStretch",
    support: "wall",
    steps: [
      "Duvara dönüp ellerini destek için koy; bir ayağını diğerinin gerisine al.",
      "Arkadaki topuğu yerde tutup ön dizini hafifçe bük; baldırda nazik gerilme ara.",
      "Zorlamadan dikleş ve tarafları değiştir; esnetme boyunca rahat nefes al.",
    ],
  },
  "Göğüs ve kol gevşetme": {
    diagram: "chestOpen",
    startPose: "standing",
    endPose: "chestOpen",
    support: "none",
    steps: [
      "Dik ama rahat dur; omuzlarını aşağıda ve gevşek tut.",
      "Kollarını zorlamadan hafifçe geriye alıp göğsünün önünde nazikçe açıl.",
      "Kollarını serbest bırak; ağrıya veya omuzda sıkışmaya gitme.",
    ],
  },
  "Yavaşlama ve gevşeme": {
    diagram: "coolDown",
    startPose: "standing",
    endPose: "relaxed",
    support: "none",
    steps: [
      "Güvenli ve rahat bir duruşta hareketsizce dinlen.",
      "Nefesini tutmadan, doğal ve yavaş bir ritimde alıp ver.",
      "Omuzlarını serbest bırak; baş dönmesi olursa oturup dinlen.",
    ],
  },
};

function getExerciseGuide(movementName) {
  return GUIDES[movementName] ?? null;
}

module.exports = { getExerciseGuide };
