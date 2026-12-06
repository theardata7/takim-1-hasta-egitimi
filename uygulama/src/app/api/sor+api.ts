import { createGeminiChatService } from "../../ai/gemini-chat-service.cjs";
import { createFixedWindowLimiter } from "../../ai/rate-limit.cjs";

const MAX_BODY_BYTES = 50 * 1024;
const rateLimit = createFixedWindowLimiter();
const chatService = createGeminiChatService();

function rateLimitKey(request: Request) {
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "bilinmeyen"
  );
}

export function GET() {
  const apiAnahtariYapilandirilmis = chatService.isConfigured();
  return Response.json(
    {
      basarili: apiAnahtariYapilandirilmis,
      mesaj: apiAnahtariYapilandirilmis
        ? "Gemini API anahtarı yapılandırıldı; bağlantı ilk soruda doğrulanır."
        : "Gemini API anahtarı sunucu ortamında tanımlı değil.",
    },
    { status: apiAnahtariYapilandirilmis ? 200 : 503 }
  );
}

export async function POST(request: Request) {
  const limit = rateLimit(rateLimitKey(request));
  const headers = {
    "RateLimit-Limit": "20",
    "RateLimit-Remaining": String(limit.remaining),
  };
  if (!limit.allowed) {
    return Response.json(
      {
        basarili: false,
        hata: "Çok fazla soru gönderildi. Lütfen biraz bekleyip tekrar deneyin.",
      },
      {
        status: 429,
        headers: {
          ...headers,
          "Retry-After": String(limit.retryAfterSeconds),
        },
      }
    );
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return Response.json(
      {
        basarili: false,
        hata: "İstek çok büyük. Lütfen daha kısa bir soru gönderin.",
      },
      { status: 413, headers }
    );
  }

  let body: unknown;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return Response.json(
        {
          basarili: false,
          hata: "İstek çok büyük. Lütfen daha kısa bir soru gönderin.",
        },
        { status: 413, headers }
      );
    }
    body = JSON.parse(rawBody);
  } catch {
    return Response.json(
      { basarili: false, hata: "İstek gövdesi geçerli JSON olmalı." },
      { status: 400, headers }
    );
  }

  const result = await chatService.answer(body);
  return Response.json(result.body, { status: result.status, headers });
}
