
import { yemekAdiEslesir } from "./food-search.cjs";

function normalleştir(metin: string) {
  return metin
    .toLocaleLowerCase("tr-TR")
    .trim();
}

export function aramaTerimleriOlustur(
  arama: string
): string[] {
  const sorgu = normalleştir(arama);

  return sorgu ? [sorgu] : [];
}

export { yemekAdiEslesir };
