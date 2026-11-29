const STORAGE_VERSION = 1;
const MILESTONES = [7, 15, 30, 45, 60];

function isDateKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function createEmptyProgress() {
  return {
    version: STORAGE_VERSION,
    completedDays: [],
    completedDates: {},
    minutesByDate: {},
    totalMinutes: 0,
    completedExercises: 0,
  };
}

function isProgressRecord(value) {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    value.version === STORAGE_VERSION &&
    Array.isArray(value.completedDays) &&
    value.completedDays.every(
      (day) => Number.isInteger(day) && day >= 1 && day <= 60
    ) &&
    typeof value.completedDates === "object" &&
    value.completedDates !== null &&
    !Array.isArray(value.completedDates) &&
    Object.entries(value.completedDates).every(
      ([day, date]) =>
        Number.isInteger(Number(day)) &&
        Number(day) >= 1 &&
        Number(day) <= 60 &&
        value.completedDays.includes(Number(day)) &&
        isDateKey(date)
    ) &&
    typeof value.minutesByDate === "object" &&
    value.minutesByDate !== null &&
    !Array.isArray(value.minutesByDate) &&
    Object.entries(value.minutesByDate).every(
      ([date, minutes]) =>
        isDateKey(date) &&
        Number.isFinite(minutes) &&
        minutes >= 0 &&
        minutes <= 1440
    ) &&
    Number.isFinite(value.totalMinutes) &&
    value.totalMinutes >= 0 &&
    value.totalMinutes <= 1_000_000 &&
    Number.isInteger(value.completedExercises) &&
    value.completedExercises >= 0 &&
    value.completedExercises <= 100_000 &&
    new Set(value.completedDays).size === value.completedDays.length
  );
}

function parseActivityProgress(serialized) {
  if (serialized === null || serialized === undefined || serialized === "") {
    return createEmptyProgress();
  }
  const parsed = JSON.parse(serialized);
  if (!isProgressRecord(parsed)) {
    throw new Error("Aktivite ilerleme kaydı beklenen biçimde değil.");
  }
  return {
    ...parsed,
    completedDays: [...new Set(parsed.completedDays)].sort((a, b) => a - b),
  };
}

function mergeActivityProgress(localProgress, remoteProgress) {
  if (!isProgressRecord(localProgress) || !isProgressRecord(remoteProgress)) {
    throw new Error("Birleştirilecek aktivite kayıtlarından biri geçersiz.");
  }
  const completedDays = [
    ...new Set([
      ...localProgress.completedDays,
      ...remoteProgress.completedDays,
    ]),
  ].sort((a, b) => a - b);
  const completedDates = {
    ...remoteProgress.completedDates,
    ...localProgress.completedDates,
  };
  const minutesByDate = { ...remoteProgress.minutesByDate };
  for (const [date, minutes] of Object.entries(localProgress.minutesByDate)) {
    minutesByDate[date] = Math.max(minutesByDate[date] || 0, minutes);
  }
  return {
    version: STORAGE_VERSION,
    completedDays,
    completedDates,
    minutesByDate,
    totalMinutes: Object.values(minutesByDate).reduce(
      (total, minutes) => total + minutes,
      0
    ),
    completedExercises: Math.max(
      localProgress.completedExercises,
      remoteProgress.completedExercises
    ),
  };
}

function recordCompletedDay(progress, day, date, durationMinutes, exerciseCount) {
  if (!isProgressRecord(progress)) {
    throw new Error("Aktivite ilerleme kaydı geçersiz.");
  }
  if (!Number.isInteger(day) || day < 1 || day > 60) {
    throw new RangeError("Program günü 1-60 arasında olmalı.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new TypeError("Tamamlanma tarihi YYYY-MM-DD biçiminde olmalı.");
  }
  if (
    !Number.isFinite(durationMinutes) ||
    durationMinutes < 0 ||
    !Number.isInteger(exerciseCount) ||
    exerciseCount < 0
  ) {
    throw new RangeError("Egzersiz süresi ve hareket sayısı geçersiz.");
  }
  if (progress.completedDays.includes(day)) return progress;

  return {
    ...progress,
    completedDays: [...progress.completedDays, day].sort((a, b) => a - b),
    completedDates: { ...progress.completedDates, [day]: date },
    minutesByDate: {
      ...progress.minutesByDate,
      [date]: (progress.minutesByDate[date] || 0) + durationMinutes,
    },
    totalMinutes: progress.totalMinutes + durationMinutes,
    completedExercises: progress.completedExercises + exerciseCount,
  };
}

function getActivitySummary(progress) {
  const completedDays = progress.completedDays.length;
  const milestones = MILESTONES.filter((milestone) => completedDays >= milestone);
  const dates = Object.values(progress.completedDates).sort();
  let currentStreak = 0;
  let bestStreak = 0;
  let previousDate = null;
  let streak = 0;

  for (const date of dates) {
    if (date === previousDate) continue;
    const current = new Date(`${date}T00:00:00`);
    const previous = previousDate
      ? new Date(`${previousDate}T00:00:00`)
      : null;
    const consecutive =
      previous &&
      Math.round((current.getTime() - previous.getTime()) / 86400000) === 1;
    streak = consecutive ? streak + 1 : 1;
    bestStreak = Math.max(bestStreak, streak);
    previousDate = date;
  }

  if (dates.length > 0) {
    const lastDate = new Date(`${dates[dates.length - 1]}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysSinceLast = Math.floor(
      (today.getTime() - lastDate.getTime()) / 86400000
    );
    currentStreak = daysSinceLast <= 1 ? streak : 0;
  }

  return {
    completedDays,
    remainingDays: 60 - completedDays,
    percent: Math.round((completedDays / 60) * 100),
    totalMinutes: progress.totalMinutes,
    completedExercises: progress.completedExercises,
    currentStreak,
    bestStreak,
    milestones,
    nextDay:
      progress.completedDays.length === 60
        ? null
        : Array.from({ length: 60 }, (_, index) => index + 1).find(
            (day) => !progress.completedDays.includes(day)
          ),
  };
}

function getLastSevenDays(progress, now = new Date()) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    date.setDate(now.getDate() - (6 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const days = Object.entries(progress.completedDates)
      .filter(([, completedDate]) => completedDate === key)
      .map(([day]) => Number(day));
    return {
      date: key,
      label: new Intl.DateTimeFormat("tr-TR", { weekday: "short" })
        .format(date)
        .replace(".", ""),
      completed: days.length,
      minutes: progress.minutesByDate[key] || 0,
    };
  });
}

module.exports = {
  MILESTONES,
  createEmptyProgress,
  getActivitySummary,
  getLastSevenDays,
  isProgressRecord,
  mergeActivityProgress,
  parseActivityProgress,
  recordCompletedDay,
};
