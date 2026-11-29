const test = require("node:test");
const assert = require("node:assert/strict");
const {
  PHASES,
  PROGRAM_DAYS,
  getActivityDay,
} = require("../src/data/activity-program.cjs");
const {
  createEmptyProgress,
  getActivitySummary,
  getLastSevenDays,
  mergeActivityProgress,
  parseActivityProgress,
  recordCompletedDay,
} = require("../src/data/activity-progress.cjs");

test("provides 60 distinct and complete daily plans across all six phases", () => {
  assert.equal(PROGRAM_DAYS.length, 60);
  assert.equal(PHASES.length, 6);
  assert.equal(new Set(PROGRAM_DAYS.map((day) => day.title)).size, 60);
  assert.deepEqual(
    PHASES.map(({ start, end }) => [start, end]),
    [[1, 10], [11, 20], [21, 30], [31, 40], [41, 50], [51, 60]]
  );
  for (const day of PROGRAM_DAYS) {
    assert.ok(day.title && day.motivation && day.focus && day.difficulty);
    assert.ok(day.durationMinutes > 0);
    assert.ok(day.warmup.length > 0);
    assert.ok(day.exercises.length > 0);
    assert.ok(day.cooldown.length > 0);
    assert.ok(
      day.exercises.every(
        (exercise) =>
          exercise.form &&
          exercise.alternative &&
          exercise.sets > 0 &&
          exercise.target &&
          exercise.restSeconds >= 0
      )
    );
  }
  assert.equal(getActivityDay(0), null);
  assert.equal(getActivityDay(61), null);
  assert.equal(getActivityDay(60).day, 60);
  assert.ok(PROGRAM_DAYS.some((day) => day.recovery));
});

test("persists completion without resetting progress after missed dates", () => {
  let progress = createEmptyProgress();
  progress = recordCompletedDay(progress, 1, "2026-11-01", 8, 3);
  progress = recordCompletedDay(progress, 3, "2026-11-04", 10, 4);
  const duplicate = recordCompletedDay(progress, 3, "2026-11-04", 10, 4);

  assert.equal(duplicate.completedDays.length, 2);
  assert.equal(duplicate.totalMinutes, 18);
  assert.equal(duplicate.completedExercises, 7);
  assert.deepEqual(
    parseActivityProgress(JSON.stringify(duplicate)),
    duplicate
  );
  assert.deepEqual(
    {
      completedDays: getActivitySummary(duplicate).completedDays,
      remainingDays: getActivitySummary(duplicate).remainingDays,
      percent: getActivitySummary(duplicate).percent,
      nextDay: getActivitySummary(duplicate).nextDay,
    },
    { completedDays: 2, remainingDays: 58, percent: 3, nextDay: 2 }
  );
});

test("counts milestone badges, streaks and activity in a seven-day view", () => {
  let progress = createEmptyProgress();
  for (let day = 1; day <= 7; day += 1) {
    progress = recordCompletedDay(
      progress,
      day,
      `2026-11-${String(day).padStart(2, "0")}`,
      day + 5,
      3
    );
  }
  const summary = getActivitySummary(progress);
  assert.deepEqual(summary.milestones, [7]);
  assert.equal(summary.bestStreak, 7);

  const week = getLastSevenDays(
    progress,
    new Date("2026-11-07T12:00:00")
  );
  assert.equal(week.length, 7);
  assert.deepEqual(
    week.map(({ completed }) => completed),
    [1, 1, 1, 1, 1, 1, 1]
  );
  assert.deepEqual(
    week.map(({ minutes }) => minutes),
    [6, 7, 8, 9, 10, 11, 12]
  );
});

test("rejects malformed or out-of-range progress", () => {
  assert.throws(() => parseActivityProgress("{not-json"), SyntaxError);
  assert.throws(() =>
    recordCompletedDay(createEmptyProgress(), 61, "2026-11-01", 5, 1)
  );
  assert.throws(() =>
    recordCompletedDay(createEmptyProgress(), 1, "not-a-date", 5, 1)
  );
});

test("merges offline progress without losing completed days or double-counting dates", () => {
  const local = recordCompletedDay(
    createEmptyProgress(),
    2,
    "2026-11-02",
    12,
    3
  );
  const remote = recordCompletedDay(
    createEmptyProgress(),
    1,
    "2026-11-01",
    10,
    2
  );
  const merged = mergeActivityProgress(local, remote);

  assert.deepEqual(merged.completedDays, [1, 2]);
  assert.deepEqual(merged.completedDates, {
    1: "2026-11-01",
    2: "2026-11-02",
  });
  assert.equal(merged.totalMinutes, 22);
  assert.equal(merged.completedExercises, 3);
});
