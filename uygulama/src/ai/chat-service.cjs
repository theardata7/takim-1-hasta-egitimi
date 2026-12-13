const { SYSTEM_INSTRUCTION } = require("./skill.cjs");
const { isEmergency } = require("./emergency.cjs");
const egitimVerisi = require("../data/veri.json");

const API_URL = "https://api.openai.com/v1/chat/completions";
const MODEL = process.env.OPENAI_MODEL || "gpt-6-luna";
const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_LENGTH = 20;
const HISTORY_LIMIT = 10;
const REQUEST_TIMEOUT_MS = 30_000;

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getMessageText(message) {
  if (typeof message.metin === "string") return message.metin;
  if (typeof message.content === "string") return message.content;

  const parts = Array.isArray(message.parts)
    ? message.parts
    : Array.isArray(message.content)
      ? message.content
      : [];

  return parts
    .filter((part) => isRecord(part) && typeof part.text === "string")
    .map((part) => part.text)
    .join("");
}

function normalizeRole(role) {
  if (role === "kullanici" || role === "user" || role === "user_input") {
    return "user";
  }
  if (
    role === "asistan" ||
    role === "assistant" ||
    role === "model" ||
    role === "model_output"
  ) {
    return "assistant";
  }
  return null;
}

function normalizeRequest(body) {
  if (!isRecord(body)) {
    return { error: "Geçersiz istek gövdesi." };
  }

  const message =
    typeof body.mesaj === "string" ? body.mesaj : body.soru;
  if (
    typeof message !== "string" ||
    !message.trim() ||
    message.length > MAX_MESSAGE_LENGTH
  ) {
    return {
      error: `Geçerli, boş olmayan ve ${MAX_MESSAGE_LENGTH} karakteri aşmayan bir soru gönder.`,
    };
  }

  if (
    body.gecmis !== undefined &&
    (!Array.isArray(body.gecmis) ||
      body.gecmis.length > MAX_HISTORY_LENGTH)
  ) {
    return { error: "Sohbet geçmişi geçersiz veya çok uzun." };
  }

  const history = [];
  for (const item of body.gecmis || []) {
    if (!isRecord(item)) {
      return { error: "Sohbet geçmişindeki bir mesaj geçersiz." };
    }

    const role = normalizeRole(item.rol ?? item.role);
    const text = getMessageText(item);
    if (!role || !text.trim() || text.length > MAX_MESSAGE_LENGTH) {
      return { error: "Sohbet geçmişindeki bir mesaj geçersiz." };
    }

    history.push({ role, text: text.trim() });
  }

  return {
    message: message.trim(),
    history: history.slice(-HISTORY_LIMIT),
  };
}

function isTimeout(error) {
  return (
    error?.name === "AbortError" ||
    /timed out|timeout|etimedout/i.test(String(error?.message || ""))
  );
}

function mapProviderError(status, error) {
  if (isTimeout(error)) {
    return {
      status: 504,
      hata: "OpenAI yanıtı zamanında gelmedi. Biraz sonra tekrar deneyin.",
    };
  }
  if (status === 400) {
    return {
      status: 400,
      hata: "İstek OpenAI tarafından geçersiz bulundu. Sorunuzu kısaltıp tekrar deneyin.",
    };
  }
  if (status === 401) {
    return {
      status: 401,
      hata: "OpenAI API anahtarı geçersiz veya eksik. Sunucu ortam ayarını kontrol edin.",
    };
  }
  if (status === 403) {
    return {
      status: 403,
      hata: "OpenAI API erişim izni yok. Hesap ve model erişimini kontrol edin.",
    };
  }
  if (status === 429) {
    return {
      status: 429,
      hata: "OpenAI istek sınırına ulaşıldı veya API kotası tükendi.",
    };
  }
  if (status === 404) {
    return {
      status: 503,
      hata: "Seçilen OpenAI modeli kullanılamıyor. OPENAI_MODEL ayarını kontrol edin.",
    };
  }
  if (status >= 500) {
    return {
      status: 503,
      hata: "OpenAI hizmetinde geçici bir sorun var. Biraz sonra tekrar deneyin.",
    };
  }
  return {
    status: 502,
    hata: "OpenAI yanıt veremedi. Lütfen daha sonra tekrar deneyin.",
  };
}

function createChatService({
  apiKey = process.env.OPENAI_API_KEY,
  model = MODEL,
  fetchImpl = globalThis.fetch,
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
            hata: "OpenAI API anahtarı sunucu ortamında tanımlı değil.",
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
      const messages = [
        { role: "system", content: systemInstruction },
        ...request.history.map(({ role, text }) => ({
          role,
          content: text,
        })),
        { role: "user", content: request.message },
      ];
      const controller = new AbortController();
      const timeout = setTimeout(
        () => controller.abort(),
        REQUEST_TIMEOUT_MS
      );

      let response;
      try {
        response = await fetchImpl(API_URL, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${cleanApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model,
            messages,
            max_completion_tokens: 500,
            reasoning_effort: 'none',
            store: false,
          }),
          signal: controller.signal,
        });
      } catch (error) {
        const mapped = mapProviderError(0, error);
        return {
          status: mapped.status,
          body: { basarili: false, hata: mapped.hata },
        };
      } finally {
        clearTimeout(timeout);
      }

      let data;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        const mapped = mapProviderError(response.status);
        return {
          status: mapped.status,
          body: { basarili: false, hata: mapped.hata },
        };
      }

      const answer = data?.choices?.[0]?.message?.content;
      if (typeof answer !== "string" || !answer.trim()) {
        return {
          status: 502,
          body: {
            basarili: false,
            hata: "OpenAI boş veya geçersiz yanıt döndürdü. Tekrar deneyin.",
          },
        };
      }

      return {
        status: 200,
        body: { basarili: true, cevap: answer.trim(), model },
      };
    },
  };
}

module.exports = {
  API_URL,
  HISTORY_LIMIT,
  MAX_HISTORY_LENGTH,
  MAX_MESSAGE_LENGTH,
  MODEL,
  createChatService,
  mapProviderError,
  normalizeRequest,
};
