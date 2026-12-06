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

  assert.ok(besinler.length >= 60);
  assert.ok(cuisines.has("Türk"));
  assert.ok(cuisines.size >= 10);
  assert.match(bilgi.kaynak, /USDA FoodData Central/);
  assert.ok(
    besinler.every((food) =>
      [food.kalori, food.protein, food.karbonhidrat, food.yag].every(
        (value) => Number.isFinite(value) && value >= 0
      )
    )
  );
  assert.ok(besinler.every((food) => food.gramBasi === 100));
  assert.ok(besinler.every((food) => food.kaynakFdcId === food.id));
  assert.ok(
    besinler.every((food) =>
      ["lif", "seker", "sodyum", "potasyum", "kalsiyum", "demir"].some(
        (key) => Number.isFinite(food[key])
      )
    )
  );
  assert.ok(
    besinler.every(
      (food) =>
        !("orijinalAd" in food) &&
        !/\b(raw|cooked|milk|bread|rice|soup|chicken|beef|pork|with|from|made|NFS)\b/i.test(
          food.ad
        )
    )
  );
});
