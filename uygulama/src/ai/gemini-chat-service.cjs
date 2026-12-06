const { SYSTEM_INSTRUCTION } = require("./skill.cjs");
const { isEmergency } = require("./emergency.cjs");
const { normalizeRequest } = require("./chat-service.cjs");
const egitimVerisi = require("../data/veri.json");

const API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models/";
const DEFAULT_MODEL = "gemini-4-hydrogen";
const REQUEST_TIMEOUT_MS = 15_000;
const RETRY_DELAY_MS = 350;

function providerError(status, error) {
  if (error?.name === "AbortError") {
    return {
      status: 504,
      hata: "Gemini yanıtı zamanında gelmedi. Biraz sonra tekrar deneyin.",
    };
  }
  if (status === 400) {
    return {
      status: 400,
      hata: "İstek Gemini tarafından geçersiz bulundu. Sorunuzu kısaltıp tekrar deneyin.",
    };
  }
  if (status === 401 || status === 403) {
    return {
      status,
      hata: "Gemini API anahtarı geçersiz veya yetkisiz. Sunucu secret ayarını kontrol edin.",
    };
  }
  if (status === 404) {
    return {
      status: 503,
      hata: "Seçilen Gemini modeli kullanılamıyor. GEMINI_MODEL ayarını kontrol edin.",
    };
  }
  if (status === 429) {
    return {
      status: 429,
      hata: "Gemini ücretsiz kullanım sınırına ulaşıldı. Limit yenilenince tekrar deneyin.",
    };
  }
  if (status >= 500 || !status) {
    return {
      status: 503,
      hata: "Gemini hizmetinde geçici bir sorun var. Biraz sonra tekrar deneyin.",
    };
  }
  return {
    status: 502,
    hata: "Gemini yanıt veremedi. Lütfen daha sonra tekrar deneyin.",
  };
}

function geminiContents(history, message) {
  return [
    ...history.map(({ role, text }) => ({
      role: role === "assistant" ? "model" : "user",
      parts: [{ text }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];
}

function extractText(data) {
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";
  return parts
    .filter((part) => typeof part?.text === "string")
    .map((part) => part.text)
    .join("")
    .trim();
}

function createGeminiChatService({
  apiKey = process.env.GEMINI_API_KEY,
  model = process.env.GEMINI_MODEL || DEFAULT_MODEL,
  fetchImpl = globalThis.fetch,
  timeoutMs = REQUEST_TIMEOUT_MS,
  retryDelayMs = RETRY_DELAY_MS,
} = {}) {
  const cleanApiKey = typeof apiKey === "string" ? apiKey.trim() : "";

  return {
    isConfigured() {
      return cleanApiKey.length > 0;
    },

    async answer(body) {
      const request = normalizeRequest(body);
      if (request.error) {
        return { status: 400, body: { basarili: false, hata: request.error } };
      }
      if (isEmergency(request.message)) {
        return {
          status: 200,
          body: { basarili: true, cevap: "Hemen 112'yi arayın." },
        };
      }
      if (!cleanApiKey) {
        return {
          status: 503,
          body: {
            basarili: false,
            hata: "Gemini API anahtarı sunucu ortamında tanımlı değil.",
          },
        };
      }
      if (typeof fetchImpl !== "function") {
        throw new Error("Bu Node.js ortamında fetch desteği gerekli.");
      }

      const systemInstruction =
        `${SYSTEM_INSTRUCTION}\n\n` +
        `GÜVENİLİR EĞİTİM KARTLARI (yalnızca bunları kaynak al):\n` +
        JSON.stringify(egitimVerisi);
      const url = `${API_BASE_URL}${encodeURIComponent(model)}:generateContent`;
      const payload = {
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: geminiContents(request.history, request.message),
        generationConfig: {
          maxOutputTokens: 500,
          thinkingConfig: { thinkingLevel: "low" },
        },
      };

      let response;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), timeoutMs);
        try {
          response = await fetchImpl(url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": cleanApiKey,
            },
            body: JSON.stringify(payload),
            signal: controller.signal,
          });
        } catch (error) {
          if (attempt === 0 && error?.name !== "AbortError") {
            await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
            continue;
          }
          const mapped = providerError(0, error);
          return {
            status: mapped.status,
            body: { basarili: false, hata: mapped.hata },
          };
        } finally {
          clearTimeout(timeout);
        }
        if (response.status < 500 || attempt > 0) break;
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
      }

      let data;
      try {
        data = await response.json();
      } catch {
        data = null;
      }
      if (!response.ok) {
        const mapped = providerError(response.status);
        return {
          status: mapped.status,
          body: { basarili: false, hata: mapped.hata },
        };
      }

      const answer = extractText(data);
      if (!answer) {
        return {
          status: 502,
          body: {
            basarili: false,
            hata: "Gemini boş veya geçersiz yanıt döndürdü. Tekrar deneyin.",
          },
        };
      }
      return {
        status: 200,
        body: { basarili: true, cevap: answer, model },
      };
    },
  };
}

module.exports = {
  API_BASE_URL,
  DEFAULT_MODEL,
  createGeminiChatService,
  geminiContents,
  providerError,
};
