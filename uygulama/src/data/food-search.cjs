function normalize(value) {
  return value.toLocaleLowerCase("tr-TR").trim();
}

function yemekAdiEslesir(yemekAdi, aramaTerimi) {
  const yemekKelimeleri = normalize(yemekAdi).split(/[^\p{L}\p{N}]+/u);
  const aramaKelimeleri = normalize(aramaTerimi).split(/[^\p{L}\p{N}]+/u);

  return yemekKelimeleri.some((_, index) =>
    aramaKelimeleri.every((kelime, offset) =>
      yemekKelimeleri[index + offset]?.startsWith(kelime)
    )
  );
}

module.exports = { yemekAdiEslesir };
