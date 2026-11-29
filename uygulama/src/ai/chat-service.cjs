const { GoogleGenAI } = require("@google/genai");
const { SYSTEM_INSTRUCTION } = require("./skill.cjs");
const { isEmergency } = require("./emergency.cjs");
const egitimVerisi = require("../data/veri.json");

const MODEL = "gemini-3.8-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";
const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_LENGTH = 20;
const HISTORY_LIMIT = 10;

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
    return "model";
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
    if (
      !role ||
      !text.trim() ||
      text.length > MAX_MESSAGE_LENGTH
    ) {
      return { error: "Sohbet geçmişindeki bir mesaj geçersiz." };
    }

    history.push({ role, text: text.trim() });
  }

  return {
    message: message.trim(),
    history: history.slice(-HISTORY_LIMIT),
  };
}

function buildInteractionInput(history, message) {
  const steps = history.map(({ role, text }) => ({
    type: role === "user" ? "user_input" : "model_output",
    content: [{ type: "text", text }],
  }));
  steps.push({
    type: "user_input",
    content: [{ type: "text", text: message }],
  });
  return steps;
}

function errorStatus(error) {
  const status = Number(error?.status ?? error?.statusCode);
  return Number.isInteger(status) ? status : 0;
}

function isTimeout(error) {
  return /timed out|timeout|etimedout|aborterror/i.test(
    String(error?.name || "") + " " + String(error?.message || "")
  );
}

function mapProviderError(error) {
  const status = errorStatus(error);
  if (isTimeout(error)) {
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
  if (status === 401) {
    return {
      status: 401,
      hata: "Gemini API anahtarı geçersiz. Sunucu ortam ayarını kontrol edin.",
    };
  }
  if (status === 403) {
    return {
      status: 403,
      hata: "Gemini API erişim izni yok. Google AI Studio ayarlarını kontrol edin.",
    };
  }
  if (status === 429) {
    return {
      status: 429,
      hata: "Gemini kullanım kotası doldu. Bir süre bekleyip tekrar deneyin.",
    };
  }
  if (status === 500) {
    return {
      status: 500,
      hata: "Gemini tarafında geçici bir sunucu hatası oluştu.",
    };
  }
  if (status === 503 || status === 404) {
    return {
      status: 503,
      hata: "Gemini şu anda bu modeli sunamıyor. Bir süre sonra tekrar deneyin.",
    };
  }
  return {
    status: 502,
    hata: "Gemini yanıt veremedi. Lütfen daha sonra tekrar deneyin.",
  };
}

function shouldUseFallback(error) {
  const status = errorStatus(error);
  return isTimeout(error) || status === 404 || status === 500 || status === 503;
}

function createChatService({
  apiKey = process.env.GEMINI_API_KEY,
  GoogleGenAIImpl = GoogleGenAI,
} = {}) {
  const cleanApiKey =
    typeof apiKey === "string" ? apiKey.trim() : "";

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

      const ai = new GoogleGenAIImpl({ apiKey: cleanApiKey });
      const input = buildInteractionInput(request.history, request.message);
      const systemInstruction =
        `${SYSTEM_INSTRUCTION}\n\n` +
        `GÜVENİLİR EĞİTİM KARTLARI (yalnızca bunları kaynak al):\n` +
        JSON.stringify(egitimVerisi);
      const options = {
        timeout_ms: 30_000,
        retries: { strategy: "none" },
      };

      let model = MODEL;
      let interaction;
      try {
        interaction = await ai.interactions.create(
          {
            model,
            input,
            system_instruction: systemInstruction,
            store: false,
          },
          options
        );
      } catch (error) {
        if (!shouldUseFallback(error)) {
          const mapped = mapProviderError(error);
          return {
            status: mapped.status,
            body: { basarili: false, hata: mapped.hata },
          };
        }

        model = FALLBACK_MODEL;
        try {
          interaction = await ai.interactions.create(
            {
              model,
              input,
              system_instruction: systemInstruction,
              store: false,
            },
            options
          );
        } catch (fallbackError) {
          const mapped = mapProviderError(fallbackError);
          return {
            status: mapped.status,
            body: { basarili: false, hata: mapped.hata },
          };
        }
      }

      const answer = interaction?.output_text?.trim();
      if (!answer) {
        return {
          status: 502,
          body: {
            basarili: false,
            hata: "Gemini boş yanıt döndürdü. Tekrar deneyin.",
          },
        };
      }

      return {
        status: 200,
        body: {
          basarili: true,
          cevap: answer,
          model,
          ...(model !== MODEL && {
            uyari:
              "Ana Gemini modeli geçici olarak kullanılamadığı için bu yanıt yedek modelle oluşturuldu.",
          }),
        },
      };
    },
  };
}

module.exports = {
  FALLBACK_MODEL,
  HISTORY_LIMIT,
  MAX_HISTORY_LENGTH,
  MAX_MESSAGE_LENGTH,
  MODEL,
  buildInteractionInput,
  createChatService,
  errorStatus,
  isEmergency,
  mapProviderError,
  normalizeRequest,
  shouldUseFallback,
};
