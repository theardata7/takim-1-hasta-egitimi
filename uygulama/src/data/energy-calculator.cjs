// General adult energy estimate, not a prescribed intake.
const activityFactors = { az: 1.2, hafif: 1.375, orta: 1.55, yuksek: 1.725 };
function number(value) {
  const input = String(value).trim();
  return /^\d+(?:[.,]\d+)?$/.test(input) ? Number(input.replace(",", ".")) : NaN;
}
function estimateEnergy({ age, height, weight, sex, activity }) {
  const a = number(age), h = number(height), w = number(weight);
  const errors = {};
  if (!Number.isInteger(a) || a < 18 || a > 100) errors.age = "18–100 arasında tam sayı gir.";
  if (!Number.isFinite(h) || h < 100 || h > 230) errors.height = "100–230 cm arasında boy gir.";
  if (!Number.isFinite(w) || w < 30 || w > 350) errors.weight = "30–350 kg arasında ağırlık gir.";
  if (!["erkek", "kadin"].includes(sex) || !Object.hasOwn(activityFactors, activity)) errors.form = "Formül ve aktivite düzeyini seç.";
  if (Object.keys(errors).length) return { ok: false, errors };
  const bmr = 10*w + 6.25*h - 5*a + (sex === "erkek" ? 5 : -161);
  if (bmr <= 0 || !Number.isFinite(bmr)) return { ok: false, errors: {form: "Bu bilgilerle güvenilir bir tahmin oluşturulamıyor."} };
  const tdee = bmr * activityFactors[activity];
  return { ok: true, bmr: Math.round(bmr), tdee: Math.round(tdee), factor: activityFactors[activity],
    macros: { protein: Math.round(tdee*.25/4), carbohydrate: Math.round(tdee*.5/4), fat: Math.round(tdee*.25/9) } };
}
module.exports = { estimateEnergy };
