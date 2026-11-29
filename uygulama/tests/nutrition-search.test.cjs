const test = require("node:test");
const assert = require("node:assert/strict");

test("matches translated food search on word prefixes, not inside unrelated names", async () => {
  const { yemekAdiEslesir } = require("../src/data/food-search.cjs");

  assert.equal(yemekAdiEslesir("Apple, raw", "apple"), true);
  assert.equal(yemekAdiEslesir("Scrapple, cooked", "apple"), false);
  assert.equal(yemekAdiEslesir("Pineapple, raw", "apple"), false);
});
