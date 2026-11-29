function isEmergency(message) {
  const normalized = message
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

  return /gogus agr|gogsum agr|nefes darl|nefes alam|bilinc kayb|bilincini kaybet|bilinci kapal|bayil|felc belirt|inme belirt|yuzde kayma|kontrol edilemeyen kanama|kanama durmuyor|kalp krizi|acil durum/.test(
    normalized
  );
}

module.exports = { isEmergency };
