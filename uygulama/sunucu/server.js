require("dotenv").config({
  path: require("path").join(__dirname, ".env"),
});
require("dotenv").config({
  path: require("path").resolve(__dirname, "..", ".env"),
});

const express = require("express");
const { createChatService } = require("../src/ai/chat-service.cjs");
const { createFixedWindowLimiter } = require("../src/ai/rate-limit.cjs");

const DEFAULT_ORIGINS = [
  "http://localhost:8081",
  "http://127.0.0.1:8081",
  "http://localhost:19006",
  "http://127.0.0.1:19006",
];
const BODY_LIMIT = "50kb";

function allowedOriginsFromEnvironment() {
  const configured = process.env.CORS_ORIGINS
    ?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  return new Set(configured?.length ? configured : DEFAULT_ORIGINS);
}

function createApp({
  chatService = createChatService(),
  rateLimit = createFixedWindowLimiter(),
  allowedOrigins = allowedOriginsFromEnvironment(),
} = {}) {
  const app = express();

  app.disable("x-powered-by");
  app.use((req, res, next) => {
    const origin = req.get("Origin");
    if (origin && !allowedOrigins.has(origin)) {
      return res.status(403).json({
        basarili: false,
        hata: "Bu kaynaktan API erişimine izin verilmiyor.",
      });
    }

    next();
  });
  app.use((req, res, next) => {
    const origin = req.get("Origin");
    if (origin) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
    }
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }

    next();
  });
  app.use(express.json({ limit: BODY_LIMIT, strict: true }));

  app.get("/api/durum", (req, res) => {
    const apiAnahtariYapilandirilmis = chatService.isConfigured();
    return res.status(apiAnahtariYapilandirilmis ? 200 : 503).json({
      basarili: apiAnahtariYapilandirilmis,
      mesaj: apiAnahtariYapilandirilmis
        ? "API sunucusu hazır."
        : "Gemini API anahtarı sunucu ortamında tanımlı değil.",
    });
  });

  app.post("/api/sor", async (req, res) => {
    const clientKey = req.socket.remoteAddress || "bilinmeyen";
    const limit = rateLimit(clientKey);
    res.setHeader("RateLimit-Limit", "20");
    res.setHeader("RateLimit-Remaining", String(limit.remaining));

    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSeconds));
      return res.status(429).json({
        basarili: false,
        hata: "Çok fazla soru gönderildi. Lütfen biraz bekleyip tekrar deneyin.",
      });
    }

    const result = await chatService.answer(req.body);
    return res.status(result.status).json(result.body);
  });

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);

    if (error?.type === "entity.too.large") {
      return res.status(413).json({
        basarili: false,
        hata: "İstek çok büyük. Lütfen daha kısa bir soru gönderin.",
      });
    }

    if (error?.type === "entity.parse.failed") {
      return res.status(400).json({
        basarili: false,
        hata: "İstek gövdesi geçerli JSON olmalı.",
      });
    }

    return res.status(500).json({
      basarili: false,
      hata: "Sunucuda beklenmeyen bir hata oluştu.",
    });
  });

  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3002);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT 1-65535 arasında bir tam sayı olmalı.");
  }

  const app = createApp();
  app.listen(port, "0.0.0.0", () => {
    console.log(`İyi Yaşam API sunucusu ${port} portunda başlatıldı.`);
    console.log(
      `Gemini API anahtarı: ${process.env.GEMINI_API_KEY ? "yapılandırıldı" : "eksik"}`
    );
  });
}

module.exports = { createApp };
