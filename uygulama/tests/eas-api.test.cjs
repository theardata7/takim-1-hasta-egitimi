const test = require("node:test");
const assert = require("node:assert/strict");
const { handle } = require("../src/ai/eas-api.cjs");
const { getBearerToken } = require("../src/ai/auth-service.cjs");

async function withoutDatabase(run) {
  const previous = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;
  try {
    await run();
  } finally {
    if (previous === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previous;
  }
}

test("EAS API handles preflight without requiring a database", async () => {
  const response = await handle(
    new Request("https://example.test/api/auth/login", { method: "OPTIONS" }),
    { path: ["auth", "login"] }
  );

  assert.equal(response.status, 204);
  assert.match(response.headers.get("allow"), /POST/);
});

test("EAS API accepts Expo Router string params for catch-all routes", async () => {
  const service = {
    getPublishedAnnouncements: async () => [],
  };
  const response = await handle(
    new Request("https://example.test/api/announcements"),
    { path: "announcements" },
    { service }
  );

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    basarili: true,
    announcements: [],
  });
});

test("EAS API reports missing database configuration instead of proxying", async () => {
  await withoutDatabase(async () => {
    const response = await handle(
      new Request("https://example.test/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "test@example.com", password: "example" }),
      }),
      { path: ["auth", "login"] }
    );

    assert.equal(response.status, 503);
    assert.match((await response.json()).hata, /Veritabanı bağlantısını kontrol edin/);
  });
});

test("EAS API rejects malformed JSON before dispatch", async () => {
  await withoutDatabase(async () => {
    const response = await handle(
      new Request("https://example.test/api/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{",
      }),
      { path: ["announcements"] }
    );

    assert.equal(response.status, 400);
    assert.match((await response.json()).hata, /geçerli JSON/);
  });
});

test("EAS API dispatches admin routes only after authenticating an admin", async () => {
  const service = {
    authenticate: async (token) =>
      token === "admin-token" ? { id: "1", role: "admin" } : null,
    getAdminSummary: async () => ({ totalPatients: 3 }),
  };
  const request = new Request("https://example.test/api/admin/summary", {
    headers: { Authorization: "Bearer admin-token" },
  });
  const response = await handle(
    request,
    { path: ["admin", "summary"] },
    { service }
  );

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    basarili: true,
    ozet: { totalPatients: 3 },
  });
});

test("auth token extraction supports Fetch requests and bearer headers", () => {
  const cookieRequest = new Request("https://example.test/api/auth/me", {
    headers: { Cookie: "iyi_yasam_session=some%20token" },
  });
  const bearerRequest = new Request("https://example.test/api/auth/me", {
    headers: { Authorization: "Bearer bearer-token" },
  });

  assert.equal(getBearerToken(cookieRequest), "some token");
  assert.equal(getBearerToken(bearerRequest), "bearer-token");
});
