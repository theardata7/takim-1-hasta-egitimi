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

function fakeChatService() {
  return {
    isConfigured: () => true,
    answer: async (body) => ({
      status: typeof body?.mesaj === "string" ? 200 : 400,
      body:
        typeof body?.mesaj === "string"
          ? { basarili: true, cevap: "Sahte test yanıtı." }
          : { basarili: false, hata: "Geçersiz istek gövdesi." },
    }),
  };
}

test("reports server configuration without invoking Gemini", async () => {
  await withServer(createApp({ chatService: fakeChatService() }), async (url) => {
    const response = await fetch(`${url}/api/durum`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      basarili: true,
      mesaj: "API anahtarı yapılandırıldı; Gemini bağlantısı ilk soruda doğrulanır.",
    });
  });
});

test("validates JSON, rejects unapproved CORS origins, and enforces rate limits", async () => {
  const app = createApp({
    chatService: fakeChatService(),
    allowedOrigins: new Set(["http://localhost:8081"]),
    rateLimit: (() => {
      let count = 0;
      return () => ({
        allowed: ++count <= 1,
        remaining: Math.max(0, 1 - count),
        retryAfterSeconds: 30,
      });
    })(),
  });

  await withServer(app, async (url) => {
    const malformed = await fetch(`${url}/api/sor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{",
    });
    assert.equal(malformed.status, 400);

    const blockedOrigin = await fetch(`${url}/api/sor`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "https://untrusted.example",
      },
      body: JSON.stringify({ mesaj: "El hijyeni?" }),
    });
    assert.equal(blockedOrigin.status, 403);

    const ok = await fetch(`${url}/api/sor`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "http://localhost:8081",
      },
      body: JSON.stringify({ mesaj: "El hijyeni?" }),
    });
    assert.equal(ok.status, 200);
    assert.equal(ok.headers.get("access-control-allow-origin"), "http://localhost:8081");

    const limited = await fetch(`${url}/api/sor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mesaj: "El hijyeni?" }),
    });
    assert.equal(limited.status, 429);
    assert.equal(limited.headers.get("retry-after"), "30");
  });
});

test("rejects bodies over the configured JSON size limit", async () => {
  await withServer(createApp({ chatService: fakeChatService() }), async (url) => {
    const response = await fetch(`${url}/api/sor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mesaj: "x".repeat(60 * 1024) }),
    });
    assert.equal(response.status, 413);
  });
});
