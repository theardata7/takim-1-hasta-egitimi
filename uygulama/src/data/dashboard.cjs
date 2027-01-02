// Read-only view of existing account-local records. No sample measurements.
const { parseActivityProgress, getActivitySummary, getLastSevenDays } = require("./activity-progress.cjs");
const { parseMedicineStorage, medicineTakenKey } = require("./medicines.cjs");

function dateKey(date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
}
function parse(raw) { return raw === null ? null : JSON.parse(raw); }
function safe(read) { try { return read(); } catch { return null; } }

function dashboardSummary(records, now = new Date()) {
  const today = dateKey(now);
  const water = safe(() => {
    const value = parse(records.water);
    if (!value) return { ml: 0, goal: null };
    if (!Number.isSafeInteger(value.bardak) || value.bardak < 0 ||
      !Number.isInteger(value.hedef) || value.hedef < 250 || value.hedef > 10000 ||
      typeof value.tarih !== "string") throw new Error("Invalid water record");
    return { ml: value.tarih === today ? value.bardak*250 : 0, goal: value.hedef };
  });
  const pressure = safe(() => {
    const values = parse(records.pressure);
    if (values === null) return { latest: null };
    if (!Array.isArray(values) || values.some(v => !v || !Number.isInteger(v.buyuk) || !Number.isInteger(v.kucuk) || !Number.isFinite(Date.parse(v.tarih)))) throw new Error("Invalid pressure record");
    const latest = [...values].sort((a,b)=>Date.parse(b.tarih)-Date.parse(a.tarih))[0];
    return { latest: latest ? { systolic: latest.buyuk, diastolic: latest.kucuk, date: latest.tarih } : null };
  });
  const activity = safe(() => {
    const progress = parseActivityProgress(records.activity);
    const summary = getActivitySummary(progress);
    return { days: summary.completedDays, percent: summary.percent, week: getLastSevenDays(progress, now) };
  });
  const medicines = safe(() => {
    const list = parseMedicineStorage(records.medicines);
    let total = 0, taken = 0;
    for (const med of list) for (const time of med.times) {
      total++;
      if (med.taken.includes(medicineTakenKey(today, time))) taken++;
    }
    return { taken, total };
  });
  const meals = safe(() => {
    const list = parse(records.meals);
    if (list === null) return { count: 0 };
    if (!Array.isArray(list) || list.some(v => !v || typeof v.ad !== "string")) throw new Error("Invalid meal record");
    return { count: list.length };
  });
  return { water, pressure, activity, medicines, meals };
}
module.exports = { dateKey, dashboardSummary };
