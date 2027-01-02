const path = require("node:path");
require("dotenv").config({
  path: path.resolve(__dirname, "..", "..", ".env.local"),
});
require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const express = require("express");
const { createChatService } = require("../src/ai/chat-service.cjs");
const { createFixedWindowLimiter } = require("../src/ai/rate-limit.cjs");
const { getBearerToken } = require("../src/ai/auth-service.cjs");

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
  authRateLimit = createFixedWindowLimiter({ limit: 8 }),
  authService = null,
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
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization, X-Auth-Transport"
    );

    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }

    next();
  });
  app.use(express.json({ limit: BODY_LIMIT, strict: true }));

  function authUnavailable(res) {
    return res.status(503).json({
      basarili: false,
      hata: "Hesap hizmeti şu anda kullanılamıyor. PostgreSQL bağlantısını kontrol edin.",
    });
  }

  function limitAuthRequest(req, res) {
    const clientKey = req.socket.remoteAddress || "bilinmeyen";
    const limit = authRateLimit(clientKey);
    res.setHeader("RateLimit-Limit", "8");
    res.setHeader("RateLimit-Remaining", String(limit.remaining));
    if (limit.allowed) return false;
    res.setHeader("Retry-After", String(limit.retryAfterSeconds));
    res.status(429).json({
      basarili: false,
      hata: "Çok fazla giriş denemesi yapıldı. Lütfen biraz bekleyip tekrar deneyin.",
    });
    return true;
  }

  function sendAuthResult(req, res, result) {
    const body = { ...result.body };
    if (body.token && req.get("X-Auth-Transport") === "cookie") {
      const secureCookie = process.env.NODE_ENV === "production";
      res.cookie("iyi_yasam_session", body.token, {
        httpOnly: true,
        secure: secureCookie,
        sameSite: secureCookie ? "none" : "lax",
        path: "/api",
        maxAge: 14 * 24 * 60 * 60 * 1000,
      });
      delete body.token;
    }
    return res.status(result.status).json(body);
  }

  async function authenticatedUser(req, res, requireAdmin = false) {
    if (!authService) {
      authUnavailable(res);
      return null;
    }
    const token = getBearerToken(req);
    const user = token ? await authService.authenticate(token) : null;
    if (!user) {
      res.status(401).json({
        basarili: false,
        hata: "Devam etmek için hesabına giriş yap.",
      });
      return null;
    }
    if (requireAdmin && user.role !== "admin") {
      res.status(403).json({
        basarili: false,
        hata: "Bu işlem için yönetici yetkisi gerekli.",
      });
      return null;
    }
    return user;
  }

  app.post("/api/auth/register", async (req, res) => {
    if (!authService) return authUnavailable(res);
    if (limitAuthRequest(req, res)) return;
    const result = await authService.register(req.body);
    return sendAuthResult(req, res, result);
  });

  app.post("/api/auth/login", async (req, res) => {
    if (!authService) return authUnavailable(res);
    if (limitAuthRequest(req, res)) return;
    const result = await authService.login(req.body);
    return sendAuthResult(req, res, result);
  });

  app.post("/api/auth/password-reset/request",async(req,res)=>{
    if(!authService)return authUnavailable(res);
    if(limitAuthRequest(req,res))return;
    const result=await authService.requestPasswordReset(req.body);return res.status(result.status).json(result.body);
  });
  app.post("/api/auth/password-reset/confirm",async(req,res)=>{
    if(!authService)return authUnavailable(res);
    if(limitAuthRequest(req,res))return;
    const result=await authService.resetPassword(req.body);return res.status(result.status).json(result.body);
  });

  app.get("/api/auth/me", async (req, res) => {
    const user = await authenticatedUser(req, res);
    if (!user) return;
    return res.json({ basarili: true, kullanici: user });
  });

  app.patch("/api/auth/profile", async (req, res) => {
    const user = await authenticatedUser(req, res);
    if (!user) return;
    const result = await authService.updateProfile(user.id, req.body);
    return res.status(result.status).json(result.body);
  });

  app.post("/api/auth/logout", async (req, res) => {
    if (!authService) return authUnavailable(res);
    const token = getBearerToken(req);
    if (token) await authService.logout(token);
    const secureCookie = process.env.NODE_ENV === "production";
    res.clearCookie("iyi_yasam_session", {
      path: "/api",
      secure: secureCookie,
      sameSite: secureCookie ? "none" : "lax",
    });
    return res.json({ basarili: true });
  });

  app.delete("/api/auth/account", async (req, res) => {
    const user = await authenticatedUser(req, res);
    if (!user) return;
    const result = await authService.deleteAccount(user.id, req.body?.password);
    if (result.status === 200) {
      const secureCookie = process.env.NODE_ENV === "production";
      res.clearCookie("iyi_yasam_session", {
        path: "/api",
        secure: secureCookie,
        sameSite: secureCookie ? "none" : "lax",
      });
    }
    return res.status(result.status).json(result.body);
  });

  app.get("/api/me/activity-progress", async (req, res) => {
    const user = await authenticatedUser(req, res);
    if (!user) return;
    const ilerleme = await authService.getActivityProgress(user.id);
    return res.json({ basarili: true, ilerleme });
  });

  app.put("/api/me/activity-progress", async (req, res) => {
    const user = await authenticatedUser(req, res);
    if (!user) return;
    const result = await authService.saveActivityProgress(
      user.id,
      req.body?.ilerleme
    );
    return res.status(result.status).json(result.body);
  });

  app.get("/api/activity/program", async (req, res) => {
    if (!authService) return authUnavailable(res);
    const program = await authService.getPublicActivityProgram();
    if (!program) {
      return res.status(503).json({
        basarili: false,
        hata: "Aktivite programı şu anda kullanılamıyor.",
      });
    }
    res.setHeader("Cache-Control", "no-store");
    return res.json({ basarili: true, program });
  });

  app.get("/api/education/articles", async (req, res) => {
    if (!authService) return authUnavailable(res);
    return res.json({
      basarili: true,
      articles: await authService.getPublishedArticles(),
    });
  });

  app.get("/api/education/articles/:id", async (req, res) => {
    if (!authService) return authUnavailable(res);
    const article = await authService.getPublishedArticle(req.params.id);
    if (!article) {
      return res.status(404).json({
        basarili: false,
        hata: "Yayınlanmış eğitim içeriği bulunamadı.",
      });
    }
    return res.json({ basarili: true, article });
  });

  app.get("/api/announcements", async (req, res) => {
    if (!authService) return authUnavailable(res);
    return res.json({
      basarili: true,
      announcements: await authService.getPublishedAnnouncements(),
    });
  });

  app.get("/api/admin/summary", async (req, res) => {
    const user = await authenticatedUser(req, res, true);
    if (!user) return;
    return res.json({
      basarili: true,
      ozet: await authService.getAdminSummary(),
    });
  });

  app.get("/api/admin/users", async (req, res) => {
    const user = await authenticatedUser(req, res, true);
    if (!user) return;
    const limit = req.query.limit === undefined ? 50 : Number(req.query.limit);
    const offset = req.query.offset === undefined ? 0 : Number(req.query.offset);
    const search = req.query.search === undefined ? "" : req.query.search;
    if (
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100 ||
      !Number.isInteger(offset) ||
      offset < 0 ||
      offset > 100_000 ||
      typeof search !== "string" ||
      search.length > 100
    ) {
      return res.status(400).json({
        basarili: false,
        hata: "Sayfalama bilgisi geçersiz.",
      });
    }
    const result = await authService.listUsers({ limit, offset, search });
    return res.json({
      basarili: true,
      kullanicilar: result.users,
      toplam: result.total,
    });
  });

  app.get("/api/admin/content", async (req, res) => {
    const user = await authenticatedUser(req, res, true);
    if (!user) return;
    return res.json({
      basarili: true,
      icerik: await authService.getAdminContent(),
    });
  });

  app.post("/api/admin/articles", async (req, res) => {
    const user = await authenticatedUser(req, res, true);
    if (!user) return;
    const result = await authService.saveArticle(user.id, req.body);
    return res.status(result.status).json(result.body);
  });

  app.patch("/api/admin/articles/:id", async (req, res) => {
    const user = await authenticatedUser(req, res, true);
    if (!user) return;
    const result = await authService.saveArticle(
      user.id,
      req.body,
      req.params.id
    );
    return res.status(result.status).json(result.body);
  });

  app.delete("/api/admin/articles/:id", async (req, res) => {
    const user = await authenticatedUser(req, res, true);
    if (!user) return;
    const result = await authService.deleteArticle(req.params.id);
    return res.status(result.status).json(result.body);
  });

  app.post("/api/admin/announcements", async (req, res) => {
    const user = await authenticatedUser(req, res, true);
    if (!user) return;
    const result = await authService.saveAnnouncement(user.id, req.body);
    return res.status(result.status).json(result.body);
  });

  app.patch("/api/admin/announcements/:id", async (req, res) => {
    const user = await authenticatedUser(req, res, true);
    if (!user) return;
    const result = await authService.saveAnnouncement(
      user.id,
      req.body,
      req.params.id
    );
    return res.status(result.status).json(result.body);
  });

  app.delete("/api/admin/announcements/:id", async (req, res) => {
    const user = await authenticatedUser(req, res, true);
    if (!user) return;
    const result = await authService.deleteAnnouncement(req.params.id);
    return res.status(result.status).json(result.body);
  });

  app.patch("/api/admin/program-days/:day", async (req, res) => {
    const user = await authenticatedUser(req, res, true);
    if (!user) return;
    const result = await authService.updateProgramDay(
      req.params.day,
      req.body
    );
    return res.status(result.status).json(result.body);
  });

  app.patch("/api/admin/users/:id/active", async (req, res) => {
    const user = await authenticatedUser(req, res, true);
    if (!user) return;
    const result = await authService.setUserActive(
      user.id,
      req.params.id,
      req.body?.isActive
    );
    return res.status(result.status).json(result.body);
  });

  app.get("/api/durum", (req, res) => {
    const apiAnahtariYapilandirilmis = chatService.isConfigured();
    return res.status(apiAnahtariYapilandirilmis ? 200 : 503).json({
      basarili: apiAnahtariYapilandirilmis,
      mesaj: apiAnahtariYapilandirilmis
        ? "OpenAI API anahtarı yapılandırıldı; bağlantı ilk soruda doğrulanır."
        : "OpenAI API anahtarı sunucu ortamında tanımlı değil.",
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

    console.error(
      "API request failed:",
      error?.code || error?.name || "unknown"
    );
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

  async function start() {
    const { createDatabasePool, initializeDatabase } = require("./database.cjs");
    const { createAuthService } = require("../src/ai/auth-service.cjs");
    let pool = createDatabasePool();
    let authService = pool ? createAuthService({ pool }) : null;
    if (pool) {
      try {
        await initializeDatabase(pool, authService);
      } catch (error) {
        console.error(
          "PostgreSQL başlatılamadı; hesap uç noktaları kapalı:",
          error?.code || error?.name || "bilinmeyen hata"
        );
        await pool.end();
        pool = null;
        authService = null;
      }
    }
    const app = createApp({ authService });
    app.listen(port, "0.0.0.0", () => {
      console.log(`İyi Yaşam API sunucusu ${port} portunda başlatıldı.`);
      console.log(
        `OpenAI API anahtarı: ${process.env.OPENAI_API_KEY ? "yapılandırıldı" : "eksik"}`
      );
      console.log(`PostgreSQL: ${pool ? "bağlandı" : "yapılandırılmadı"}`);
    });
  }

  start().catch((error) => {
    console.error(
      "Sunucu başlatılamadı:",
      error?.code || error?.name || "bilinmeyen hata"
    );
    process.exitCode = 1;
  });
}

module.exports = { createApp };
