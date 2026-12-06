const test = require("node:test");
const assert = require("node:assert/strict");

test("matches Turkish food names on word prefixes, not inside unrelated names", () => {
  const { yemekAdiEslesir } = require("../src/data/food-search.cjs");

  assert.equal(yemekAdiEslesir("Mercimek çorbası", "mercimek"), true);
  assert.equal(yemekAdiEslesir("Patlıcan (yağ eklenmeden pişmiş)", "patlı"), true);
  assert.equal(yemekAdiEslesir("Domatesli salatalık salatası", "elma"), false);
});

test("catalog contains sourced Turkish and international dishes with macro and micronutrients", () => {
  const { besinler, bilgi } = require("../src/data/yemek-katalogu.json");
  const cuisines = new Set(besinler.map((food) => food.mutfak));
  const nutritionRecords = besinler.filter((food) => food.veriTuru !== "veri-yok");
  const usdaRecords = besinler.filter((food) => food.kaynakFdcId);

  assert.ok(besinler.length >= 5464);
  assert.equal(new Set(besinler.map((food) => food.id)).size, besinler.length);
  assert.ok(cuisines.has("Türk"));
  assert.ok(besinler.filter((food) => food.mutfak === "Türk").length >= 46);
  assert.ok(cuisines.size >= 10);
  assert.ok(bilgi.baslik && !bilgi.baslik.includes("?"));
  assert.ok(bilgi.not && !bilgi.not.includes("?"));
  assert.equal(bilgi.kaynakKayitSayisi, 5432);
  assert.equal(bilgi.kaynakBesinDegeriOlanKayitSayisi, 5431);
  assert.equal(bilgi.usdaBesinAlanlari.length, 65);
  assert.equal(usdaRecords.length, 5432);
  assert.ok(besinler.some((food) => food.ad === "Tavuklu Pad Thai"));
  assert.ok(besinler.some((food) => food.ad === "California suşi rulosu"));
  assert.ok(besinler.some((food) => food.ad === "Lahana sarması (etli ve pirinçli referans)"));
  assert.equal(besinler.find((food) => food.ad === "Menemen")?.veriTuru, "tahmini");
  assert.equal(besinler.find((food) => food.ad === "Pirinç (haşlanmış, sade)")?.veriTuru, "tahmini");
  assert.match(bilgi.kaynak, /USDA FoodData Central/);
  assert.ok(
    nutritionRecords.every((food) =>
      [food.kalori, food.protein, food.karbonhidrat, food.yag].every(
        (value) => Number.isFinite(value) && value >= 0
      )
    )
  );
  assert.ok(besinler.every((food) => food.gramBasi === 100));
  assert.ok(
    nutritionRecords.every((food) =>
      food.veriTuru === "tahmini"
        ? !food.kaynakFdcId && !food.kaynakFdcUrl
        : food.kaynakFdcId === food.id
    )
  );
  assert.ok(
    nutritionRecords.every((food) =>
      ["lif", "seker", "sodyum", "potasyum", "kalsiyum", "demir"].every(
        (key) => Number.isFinite(food[key])
      )
    )
  );
  assert.ok(
    usdaRecords
      .filter((food) => food.veriTuru === "usda")
      .every((food) => Object.keys(food.besinDegerleri).length === 65)
  );
  assert.equal(usdaRecords.filter((food) => food.veriTuru === "veri-yok").length, 1);
  assert.ok(
    usdaRecords.every((food) =>
      (food.porsiyonlar || []).every(
        (portion) =>
          Number.isFinite(portion.gram) && typeof portion.aciklama === "string"
      )
    )
  );
  assert.ok(
    besinler.every(
      (food) =>
        !("orijinalAd" in food) &&
        !/[?\x7f]/.test(
          `${food.ad}${food.mutfak}${food.kategori}${food.etiketler.join("")}${(food.porsiyonlar || []).map((portion) => portion.aciklama).join("")}`
        ) &&
        !/\b(raw|cooked|milk|bread|rice|soup|chicken|beef|pork|with|from|made|whole|NFS|NS)\b/i.test(
          food.ad
        )
    )
  );
});

test("expanded foods remain searchable by Turkish and international dish names", () => {
  const { yemekAdiEslesir } = require("../src/data/food-search.cjs");

  assert.equal(yemekAdiEslesir("California suşi rulosu", "suşi"), true);
  assert.equal(yemekAdiEslesir("Tavuklu Pad Thai", "pad thai"), true);
  assert.equal(yemekAdiEslesir("Etli biryani", "biryani"), true);
  assert.equal(yemekAdiEslesir("Tatlı patates (pişmiş)", "tatlı"), true);
  assert.equal(yemekAdiEslesir("Zeytinyağlı taze fasulye", "fasulye"), true);
  assert.equal(yemekAdiEslesir("Yumurta (haşlanmış)", "yumurta"), true);
});
