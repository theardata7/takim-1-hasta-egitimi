const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../sunucu/server.js");

async function withServer(app, run) {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const address = server.address();
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve()))
    );
  }
}

function fakeAuthService() {
  const savedProgress = new Map();
  return {
    register: async () => ({
      status: 201,
      body: {
        basarili: true,
        kullanici: { id: "17", role: "patient" },
        token: "r".repeat(43),
      },
    }),
    login: async () => ({
      status: 200,
      body: {
        basarili: true,
        kullanici: { id: "17", role: "patient" },
        token: "l".repeat(43),
      },
    }),
    authenticate: async (token) =>
      token === "r".repeat(43) || token === "l".repeat(43)
        ? { id: "17", role: "patient", fullName: "Test Kullanıcısı" }
        : token === "a".repeat(43)
          ? { id: "1", role: "admin", fullName: "Yönetici" }
        : null,
    logout: async () => {},
    updateProfile: async () => ({
      status: 200,
      body: { basarili: true },
    }),
    deleteAccount: async () => ({ status: 200, body: { basarili: true } }),
    getActivityProgress: async (userId) => savedProgress.get(userId) || null,
    saveActivityProgress: async (userId, progress) => {
      if (!progress || progress.version !== 1) {
        return {
          status: 400,
          body: { basarili: false, hata: "Aktivite ilerleme kaydı geçersiz." },
        };
      }
      savedProgress.set(userId, progress);
      return { status: 200, body: { basarili: true } };
    },
    getAdminSummary: async () => ({ totalPatients: 1 }),
    listUsers: async () => ({ users: [], total: 0 }),
    setUserActive: async () => ({ status: 200, body: { basarili: true } }),
    getAdminContent: async () => ({
      articles: [],
      announcements: [],
      settings: {},
      program: null,
    }),
    saveArticle: async () => ({
      status: 201,
      body: { basarili: true, icerik: { id: "5" } },
    }),
    getPublicActivityProgram: async () => ({
      title: "Test programı",
      description: "",
      durationDays: 60,
      days: [],
    }),
    getPublishedArticles: async () => [],
    getPublishedArticle: async (id) =>
      id === "5" ? { id: "5", title: "Test", body: "İçerik" } : null,
    getPublishedAnnouncements: async () => [],
  };
}

test("supports cookie sessions for web without returning the token to JavaScript", async () => {
  await withServer(
    createApp({ authService: fakeAuthService() }),
    async (url) => {
      const response = await fetch(`${url}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Auth-Transport": "cookie",
        },
        body: JSON.stringify({ email: "patient@example.com", password: "pass" }),
      });
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(body.kullanici.id, "17");
      assert.equal("token" in body, false);
      assert.match(response.headers.get("set-cookie"), /HttpOnly/i);

      const session = await fetch(`${url}/api/auth/me`, {
        headers: { Cookie: response.headers.get("set-cookie").split(";")[0] },
      });
      assert.equal(session.status, 200);
      assert.equal((await session.json()).kullanici.id, "17");
    }
  );
});

test("keeps the web session when account deletion is rejected", async () => {
  const authService = fakeAuthService();
  authService.deleteAccount = async () => ({
    status: 401,
    body: { basarili: false, hata: "Mevcut şifre doğrulanamadı." },
  });

  await withServer(createApp({ authService }), async (url) => {
    const login = await fetch(`${url}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Auth-Transport": "cookie",
      },
      body: JSON.stringify({ email: "patient@example.com", password: "pass" }),
    });
    const cookie = login.headers.get("set-cookie").split(";")[0];
    const response = await fetch(`${url}/api/auth/account`, {
      method: "DELETE",
      headers: {
        Cookie: cookie,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password: "wrong" }),
    });

    assert.equal(response.status, 401);
    assert.equal(response.headers.get("set-cookie"), null);
    const session = await fetch(`${url}/api/auth/me`, {
      headers: { Cookie: cookie },
    });
    assert.equal(session.status, 200);
  });
});

test("requires an authenticated patient and blocks patient access to admin APIs", async () => {
  await withServer(
    createApp({ authService: fakeAuthService() }),
    async (url) => {
      const anonymous = await fetch(`${url}/api/me/activity-progress`);
      assert.equal(anonymous.status, 401);

      const denied = await fetch(`${url}/api/admin/summary`, {
        headers: { Authorization: `Bearer ${"r".repeat(43)}` },
      });
      assert.equal(denied.status, 403);
    }
  );
});

test("admin user search is paginated and rejects oversized search text", async () => {
  const authService = fakeAuthService();
  let receivedOptions;
  authService.listUsers = async (options) => {
    receivedOptions = options;
    return { users: [], total: 123 };
  };

  await withServer(createApp({ authService }), async (url) => {
    const response = await fetch(
      `${url}/api/admin/users?limit=20&offset=40&search=ayse`,
      { headers: { Authorization: `Bearer ${"a".repeat(43)}` } }
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      basarili: true,
      kullanicilar: [],
      toplam: 123,
    });
    assert.deepEqual(receivedOptions, {
      limit: 20,
      offset: 40,
      search: "ayse",
    });

    const invalid = await fetch(
      `${url}/api/admin/users?search=${"a".repeat(101)}`,
      { headers: { Authorization: `Bearer ${"a".repeat(43)}` } }
    );
    assert.equal(invalid.status, 400);
  });
});

test("persists only validated activity data under the authenticated user", async () => {
  await withServer(
    createApp({ authService: fakeAuthService() }),
    async (url) => {
      const headers = {
        Authorization: `Bearer ${"r".repeat(43)}`,
        "Content-Type": "application/json",
      };
      const invalid = await fetch(`${url}/api/me/activity-progress`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ ilerleme: { version: 9 } }),
      });
      assert.equal(invalid.status, 400);

      const valid = await fetch(`${url}/api/me/activity-progress`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          ilerleme: {
            version: 1,
            completedDays: [],
            completedDates: {},
            minutesByDate: {},
            totalMinutes: 0,
            completedExercises: 0,
          },
        }),
      });
      assert.equal(valid.status, 200);
      assert.deepEqual(
        await (
          await fetch(`${url}/api/me/activity-progress`, {
            headers: { Authorization: headers.Authorization },
          })
        ).json(),
        {
          basarili: true,
          ilerleme: {
            version: 1,
            completedDays: [],
            completedDates: {},
            minutesByDate: {},
            totalMinutes: 0,
            completedExercises: 0,
          },
        }
      );
    }
  );
});

test("reports account APIs unavailable until PostgreSQL is configured", async () => {
  await withServer(createApp(), async (url) => {
    const response = await fetch(`${url}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(response.status, 503);
  });
});

test("serves published program data and protects content management by role", async () => {
  await withServer(
    createApp({ authService: fakeAuthService() }),
    async (url) => {
      const program = await fetch(`${url}/api/activity/program`);
      assert.equal(program.status, 200);
      assert.equal((await program.json()).program.durationDays, 60);

      const forbidden = await fetch(`${url}/api/admin/content`, {
        headers: { Authorization: `Bearer ${"r".repeat(43)}` },
      });
      assert.equal(forbidden.status, 403);

      const allowed = await fetch(`${url}/api/admin/content`, {
        headers: { Authorization: `Bearer ${"a".repeat(43)}` },
      });
      assert.equal(allowed.status, 200);
      assert.deepEqual((await allowed.json()).icerik.articles, []);

      const published = await fetch(`${url}/api/education/articles/5`);
      assert.equal(published.status, 200);
      assert.equal((await published.json()).article.title, "Test");
    }
  );
});
