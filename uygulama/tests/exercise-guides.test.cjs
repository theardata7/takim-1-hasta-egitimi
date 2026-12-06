const test = require("node:test");
const assert = require("node:assert/strict");
const { PROGRAM_DAYS } = require("../src/data/activity-program.cjs");
const { getExerciseGuide } = require("../src/data/exercise-guides.cjs");

test("provides an individual illustrated three-step guide for every program movement", () => {
  const movementNames = new Set();
  for (const day of PROGRAM_DAYS) {
    for (const movement of [...day.warmup, ...day.exercises, ...day.cooldown]) {
      movementNames.add(movement.name);
    }
  }

  assert.ok(movementNames.size >= 20);
  const instructionSets = new Set();
  const diagrams = new Set();
  for (const movementName of movementNames) {
    const guide = getExerciseGuide(movementName);
    assert.ok(guide, `${movementName} has no movement-specific guide`);
    assert.equal(guide.steps.length, 3, `${movementName} should have three steps`);
    assert.notEqual(
      guide.startPose,
      undefined,
      `${movementName} has no start illustration`
    );
    assert.notEqual(
      guide.endPose,
      undefined,
      `${movementName} has no movement illustration`
    );
    assert.ok(
      guide.steps.every((step) => step.length > 10),
      `${movementName} has an incomplete instruction`
    );
    instructionSets.add(guide.steps.join("|"));
    diagrams.add(guide.diagram);
  }

  assert.equal(
    instructionSets.size,
    movementNames.size,
    "movements should not reuse the same generic steps"
  );
  assert.equal(
    diagrams.size,
    movementNames.size,
    "each movement should have its own diagram cue"
  );
  assert.equal(getExerciseGuide("Bilinmeyen hareket"), null);
});
