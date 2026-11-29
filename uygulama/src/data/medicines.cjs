const MAX_MEDICINE_NAME_LENGTH = 100;
const MAX_DAILY_REMINDERS = 8;

function parseReminderTimes(value) {
  const rawTimes = Array.isArray(value) ? value : String(value).split(",");
  const times = [];

  for (const rawTime of rawTimes) {
    const time = String(rawTime).trim();
    if (!time) continue;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      return { error: "Saatleri 24 saat biçiminde, ör. 08:30 olarak gir." };
    }
    if (!times.includes(time)) times.push(time);
  }

  if (times.length > MAX_DAILY_REMINDERS) {
    return { error: `Günde en fazla ${MAX_DAILY_REMINDERS} hatırlatma saati eklenebilir.` };
  }

  return { times: times.sort() };
}

function validateMedicineDraft(name, times) {
  const cleanName = typeof name === "string" ? name.trim() : "";
  if (!cleanName) return { error: "İlaç adını gir." };
  if (cleanName.length > MAX_MEDICINE_NAME_LENGTH) {
    return {
      error: `İlaç adı ${MAX_MEDICINE_NAME_LENGTH} karakterden kısa olmalı.`,
    };
  }

  const parsedTimes = parseReminderTimes(times);
  if (parsedTimes.error) return parsedTimes;

  return { name: cleanName, times: parsedTimes.times };
}

function isMedicineRecord(value) {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    Array.isArray(value.times) &&
    value.times.every((time) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time)) &&
    Array.isArray(value.taken) &&
    value.taken.every((entry) => typeof entry === "string") &&
    Array.isArray(value.notificationIds) &&
    value.notificationIds.every((entry) => typeof entry === "string") &&
    typeof value.createdAt === "string"
  );
}

function parseMedicineStorage(serialized) {
  if (serialized === null || serialized === undefined || serialized === "") {
    return [];
  }

  const value = JSON.parse(serialized);
  if (!Array.isArray(value) || !value.every(isMedicineRecord)) {
    throw new Error("İlaç kayıtları beklenen biçimde değil.");
  }
  return value;
}

function medicineTakenKey(date, time) {
  return `${date}#${time || "kayit"}`;
}

module.exports = {
  MAX_DAILY_REMINDERS,
  MAX_MEDICINE_NAME_LENGTH,
  isMedicineRecord,
  medicineTakenKey,
  parseMedicineStorage,
  parseReminderTimes,
  validateMedicineDraft,
};
