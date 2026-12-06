const test = require("node:test");
const assert = require("node:assert/strict");
const {
  createAuthService,
  hashPassword,
  validateCredentials,
  verifyPassword,
} = require("../src/ai/auth-service.cjs");
const { createEmptyProgress, recordCompletedDay } = require("../src/data/activity-progress.cjs");

test("hashes passwords and rejects malformed or incorrect hashes", async () => {
  const hash = await hashPassword("uzun-ve-guvenli-parola");
  assert.equal(await verifyPassword("uzun-ve-guvenli-parola", hash), true);
  assert.equal(await verifyPassword("yanlis-parola", hash), false);
  assert.equal(await verifyPassword("x", "scrypt$999999999$8$1$x$y"), false);
  assert.equal(await verifyPassword("x", null), false);
});

test("public registration requires consent and cannot select a privileged role", () => {
  const rejected = validateCredentials(
    {
      email: "patient@example.com",
      password: "uzun-ve-guvenli-parola",
      fullName: "Hasta",
      role: "admin",
    },
    { requireName: true }
  );
  assert.equal(typeof rejected.error, "string");

  const accepted = validateCredentials(
    {
      email: " Patient@Example.com ",
      password: "uzun-ve-guvenli-parola",
      fullName: "Hasta",
      termsAccepted: true,
      role: "admin",
    },
    { requireName: true }
  );
  assert.equal(accepted.email, "patient@example.com");
  assert.equal("role" in accepted, false);
});

test("admin user listing searches names and emails with a bounded page", async () => {
  const queries = [];
  const service = createAuthService({
    pool: {
      query: async (sql, values) => {
        queries.push({ sql, values });
        return /SELECT id, email/.test(sql)
          ? {
              rows: [
                {
                  id: "14",
                  email: "ayse@example.com",
                  full_name: "Ayşe Test",
                  role: "patient",
                  is_active: true,
                  created_at: "2026-12-01T10:00:00.000Z",
                },
              ],
            }
          : { rows: [{ total: 61 }] };
      },
    },
  });

  const result = await service.listUsers({
    limit: 20,
    offset: 40,
    search: "  Ayşe  ",
  });
  assert.equal(result.total, 61);
  assert.equal(result.users[0].email, "ayse@example.com");
  assert.deepEqual(queries[0].values, ["Ayşe", 20, 40]);
  assert.deepEqual(queries[1].values, ["Ayşe"]);
  assert.match(queries[0].sql, /POSITION/);
});

test("stores per-user progress and milestones in one transaction", async () => {
  const statements = [];
  const client = {
    async query(sql, values) {
      statements.push({ sql, values });
      return { rows: [] };
    },
    release() {
      statements.push({ sql: "RELEASE" });
    },
  };
  const service = createAuthService({
    pool: {
      query: async () => ({ rows: [] }),
      connect: async () => client,
    },
  });
  let progress = createEmptyProgress();
  for (let day = 1; day <= 7; day += 1) {
    progress = recordCompletedDay(
      progress,
      day,
      `2026-11-${String(day).padStart(2, "0")}`,
      10,
      3
    );
  }

  const result = await service.saveActivityProgress("user-12", progress);
  assert.equal(result.status, 200);
  assert.equal(statements[0].sql, "BEGIN");
  assert.match(statements[1].sql, /INSERT INTO activity_progress/);
  assert.equal(
    statements.filter(({ sql }) => /INSERT INTO user_progress/.test(sql)).length,
    7
  );
  assert.match(statements.at(-3).sql, /INSERT INTO user_achievements/);
  assert.equal(statements.at(-2).sql, "COMMIT");
  assert.equal(statements.at(-1).sql, "RELEASE");
  assert.ok(
    statements
      .filter(({ values }) => Array.isArray(values))
      .every(({ values }) => values[0] === "user-12")
  );
});
