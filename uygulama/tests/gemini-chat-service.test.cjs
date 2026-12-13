const test = require("node:test");
const assert = require("node:assert/strict");
const {
  API_BASE_URL,
  DEFAULT_MODEL,
  createGeminiChatService,
} = require("../src/ai/gemini-chat-service.cjs");

function response(status, content) {
  return new Response(
    JSON.stringify(
      content === undefined
        ? {}
        : {
            candidates: [
              { content: { parts: [{ text: content }] } },
            ],
          }
    ),
    { status, headers: { "Content-Type": "application/json" } }
  );
}

test("sends Gemini REST request with system instructions and normalized history", async () => {
  let captured;
  const service = createGeminiChatService({
    apiKey: "test-key",
    fetchImpl: async (url, options) => {
      captured = { url, options, body: JSON.parse(options.body) };
      return response(200, "Genel eğitim yanıtı.");
    },
  });

  const result = await service.answer({
    mesaj: "Yeni soru",
    gecmis: [
      { rol: "kullanici", metin: "Önceki soru" },
      { rol: "asistan", metin: "Önceki yanıt" },
    ],
  });

  assert.equal(result.status, 200);
  assert.equal(captured.url, `${API_BASE_URL}${DEFAULT_MODEL}:generateContent`);
  assert.equal(captured.options.headers["x-goog-api-key"], "test-key");
  assert.match(captured.body.systemInstruction.parts[0].text, /GÜVENİLİR EĞİTİM KARTLARI/);
  assert.match(captured.body.systemInstruction.parts[0].text, /UYGULAMA ÖZELLİKLERİ/);
  assert.match(captured.body.systemInstruction.parts[0].text, /isteğe bağlı hatırlatma saatleri/);
  assert.deepEqual(captured.body.generationConfig, {
    maxOutputTokens: 500,
    thinkingConfig: { thinkingLevel: "low" },
  });
  assert.deepEqual(
    captured.body.contents.map((item) => [item.role, item.parts[0].text]),
    [
      ["user", "Önceki soru"],
      ["model", "Önceki yanıt"],
      ["user", "Yeni soru"],
    ]
  );
  assert.deepEqual(result.body, {
    basarili: true,
    cevap: "Genel eğitim yanıtı.",
    model: DEFAULT_MODEL,
  });
});

test("preserves Turkish UTF-8 characters in the outbound Gemini request", async () => {
  const prompt =
    "\u0045l y\u0131karken ellerimi ka\u00e7 saniye sabunla ovalamal\u0131y\u0131m?";
  let capturedBody;
  const service = createGeminiChatService({
    apiKey: "test-key",
    fetchImpl: async (_url, options) => {
      const encoded = new TextEncoder().encode(options.body);
      const decoded = new TextDecoder("utf-8", { fatal: true }).decode(encoded);
      capturedBody = JSON.parse(decoded);
      return response(200, "Yerel mock yan\u0131t\u0131.");
    },
  });

  const result = await service.answer({ mesaj: prompt, gecmis: [] });

  assert.equal(result.status, 200);
  assert.equal(capturedBody.contents.at(-1).parts[0].text, prompt);
  assert.equal(
    capturedBody.contents.at(-1).parts[0].text.includes("\u0131"),
    true
  );
});

test("retries one transient Gemini server failure", async () => {
  let calls = 0;
  const service = createGeminiChatService({
    apiKey: "test-key",
    retryDelayMs: 0,
    fetchImpl: async () => {
      calls += 1;
      return calls === 1 ? response(503) : response(200, "Düzeldi.");
    },
  });

  const result = await service.answer({ mesaj: "El hijyeni?" });

  assert.equal(calls, 2);
  assert.equal(result.status, 200);
  assert.equal(result.body.cevap, "Düzeldi.");
});

test("maps a persistent provider 503 after exactly one retry", async () => {
  let calls = 0;
  const service = createGeminiChatService({
    apiKey: "test-key",
    retryDelayMs: 0,
    fetchImpl: async () => {
      calls += 1;
      return response(503);
    },
  });

  const result = await service.answer({ mesaj: "Yerel servis testi" });

  assert.equal(calls, 2);
  assert.equal(result.status, 503);
  assert.match(result.body.hata, /geçici bir sorun/);
});

test("maps provider 429 without retrying and exposes the configured quota message", async () => {
  let calls = 0;
  const service = createGeminiChatService({
    apiKey: "test-key",
    retryDelayMs: 0,
    fetchImpl: async () => {
      calls += 1;
      return response(429);
    },
  });

  const result = await service.answer({ mesaj: "Yerel kota testi" });

  assert.equal(calls, 1);
  assert.equal(result.status, 429);
  assert.match(result.body.hata, /ücretsiz kullanım sınırına/);
});

test("returns clear errors for a missing key and provider quota limits", async () => {
  const missingKey = await createGeminiChatService({ apiKey: "" }).answer({
    mesaj: "El hijyeni?",
  });
  const limited = await createGeminiChatService({
    apiKey: "test-key",
    fetchImpl: async () => response(429),
  }).answer({ mesaj: "El hijyeni?" });

  assert.equal(missingKey.status, 503);
  assert.match(missingKey.body.hata, /Gemini API anahtarı/);
  assert.equal(limited.status, 429);
  assert.match(limited.body.hata, /ücretsiz kullanım sınırına/);
});

test("answers emergencies without calling Gemini and validates input", async () => {
  let calls = 0;
  const service = createGeminiChatService({
    apiKey: "",
    fetchImpl: async () => {
      calls += 1;
      return response(200, "yanıt");
    },
  });
  const emergency = await service.answer({
    mesaj: "Göğsüm ağrıyor ve nefes darlığım var.",
  });
  const invalid = await service.answer({ mesaj: " " });

  assert.equal(emergency.body.cevap, "Hemen 112'yi arayın.");
  assert.equal(invalid.status, 400);
  assert.equal(calls, 0);
});
