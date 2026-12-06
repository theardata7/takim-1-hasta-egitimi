const test = require("node:test");
const assert = require("node:assert/strict");
const { PROGRAM_DAYS } = require("../src/data/activity-program.cjs");
const { getExerciseMuscles } = require("../src/data/exercise-muscles.cjs");

test("maps every 60-day program movement to an explicit muscle analysis", () => {
  const movements = new Map();
  for (const day of PROGRAM_DAYS) {
    for (const movement of [...day.warmup, ...day.exercises, ...day.cooldown]) {
      movements.set(movement.name, movement);
    }
  }

  assert.ok(movements.size >= 20);
  for (const movementName of movements.keys()) {
    const result = getExerciseMuscles(movementName);
    assert.equal(result.matched, true, `${movementName} uses fallback mapping`);
    assert.ok(result.focus.length > 0, `${movementName} has no focus label`);
    assert.ok(result.muscles.length > 0, `${movementName} has no muscle groups`);
  }
});

test("maps common exercises to the expected primary muscle groups", () => {
  assert.ok(
    getExerciseMuscles("Sandalyeden kontrollü otur-kalk").muscles.includes(
      "quadriceps"
    )
  );
  assert.ok(
    getExerciseMuscles("Duvara eğimli itiş").muscles.includes("chest")
  );
  assert.ok(
    getExerciseMuscles("Destekli yana bacak açma").muscles.includes("glutes")
  );
  assert.ok(
    getExerciseMuscles("Destekli topuk yükseltme").muscles.includes("calves")
  );
});
