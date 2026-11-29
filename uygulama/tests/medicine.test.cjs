const test = require("node:test");
const assert = require("node:assert/strict");
const {
  medicineTakenKey,
  parseMedicineStorage,
  parseReminderTimes,
  validateMedicineDraft,
} = require("../src/data/medicines.cjs");

test("validates medicine names and normalizes unique daily reminder times", () => {
  assert.deepEqual(
    validateMedicineDraft("  Kullanıcının ilacı  ", "20:30, 08:00, 08:00"),
    {
      name: "Kullanıcının ilacı",
      times: ["08:00", "20:30"],
    }
  );
});

test("rejects empty names, invalid times, and too many reminders", () => {
  assert.match(validateMedicineDraft(" ", "").error, /adını gir/);
  assert.match(parseReminderTimes("24:00").error, /24 saat biçiminde/);
  assert.match(
    parseReminderTimes("08:00,09:00,10:00,11:00,12:00,13:00,14:00,15:00,16:00")
      .error,
    /en fazla 8/
  );
});

test("persists validated records and rejects malformed storage", () => {
  const record = {
    id: "medicine-1",
    name: "Kullanıcı kaydı",
    times: ["08:30"],
    taken: [],
    notificationIds: [],
    createdAt: "2026-11-29T10:00:00.000Z",
  };

  assert.deepEqual(parseMedicineStorage(JSON.stringify([record])), [record]);
  assert.deepEqual(parseMedicineStorage(null), []);
  assert.throws(() => parseMedicineStorage("{broken"), SyntaxError);
  assert.throws(() => parseMedicineStorage(JSON.stringify([{ id: "bad" }])));
});

test("creates separate daily use markers for each reminder time", () => {
  assert.equal(medicineTakenKey("2026-11-29", "08:30"), "2026-11-29#08:30");
  assert.equal(medicineTakenKey("2026-11-29"), "2026-11-29#kayit");
});
