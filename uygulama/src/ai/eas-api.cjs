const { Pool } = require("@neondatabase/serverless");
const { createAuthService, getBearerToken } = require("./auth-service.cjs");
const { createFixedWindowLimiter } = require("./rate-limit.cjs");

const BODY_LIMIT = 50 * 1024;
const authRateLimit = createFixedWindowLimiter({ limit: 8 });

function createDatabaseService() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) return { service: null, pool: null };
  const pool = new Pool({
    connectionString,
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 5_000,
  });
  pool.on("error", (error) => {
    console.error("EAS PostgreSQL pool error:", error?.code || error?.name);
  });
  return { service: createAuthService({ pool }), pool };
}

function json(body, status = 200, headers = {}) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

function errorResponse(status, hata) {
  return json({ basarili: false, hata }, status);
}

function clientKey(request) {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "bilinmeyen"
  );
}

async function readBody(request) {
  const size = Number(request.headers.get("content-length") || 0);
  if (size > BODY_LIMIT) return { error: errorResponse(413, "İstek çok büyük.") };
  if (["GET", "HEAD"].includes(request.method)) return { body: undefined };

  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > BODY_LIMIT) {
    return { error: errorResponse(413, "İstek çok büyük.") };
  }
  if (!raw) return { body: undefined };
  try {
    return { body: JSON.parse(raw) };
  } catch {
    return {
      error: errorResponse(400, "İstek gövdesi geçerli JSON olmalı."),
    };
  }
}

function cookieHeader(token, clear = false) {
  const attributes = [
    "iyi_yasam_session=" + (clear ? "" : encodeURIComponent(token)),
    "Path=/api",
    "HttpOnly",
    "Secure",
    "SameSite=Lax",
  ];
  attributes.push(clear ? "Max-Age=0" : "Max-Age=1209600");
  return attributes.join("; ");
}

function sendAuthResult(request, result, clearCookie = false) {
  const headers = {};
  const body = { ...result.body };
  if (body.token && request.headers.get("x-auth-transport") === "cookie") {
    headers["Set-Cookie"] = cookieHeader(body.token);
    delete body.token;
  }
  if (clearCookie) headers["Set-Cookie"] = cookieHeader("", true);
  return json(body, result.status, headers);
}

async function requireUser(request, service, adminOnly = false) {
  if (!service) {
    return {
      response: errorResponse(
        503,
        "Hesap hizmeti yapılandırılmamış. Veritabanı bağlantısını kontrol edin."
      ),
    };
  }
  const token = getBearerToken(request);
  const user = token ? await service.authenticate(token) : null;
  if (!user) {
    return {
      response: errorResponse(401, "Devam etmek için hesabına giriş yap."),
    };
  }
  if (adminOnly && user.role !== "admin") {
    return {
      response: errorResponse(403, "Bu işlem için yönetici yetkisi gerekli."),
    };
  }
  return { user };
}

function isAuthLimited(request) {
  const limit = authRateLimit(clientKey(request));
  const headers = {
    "RateLimit-Limit": "8",
    "RateLimit-Remaining": String(limit.remaining),
  };
  if (limit.allowed) return { headers };
  headers["Retry-After"] = String(limit.retryAfterSeconds);
  return {
    response: json(
      {
        basarili: false,
        hata:
          "Çok fazla giriş denemesi yapıldı. Lütfen biraz bekleyip tekrar deneyin.",
      },
      429,
      headers
    ),
  };
}

async function handle(request, routeParams, dependencies = {}) {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        Allow: "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS",
        "Cache-Control": "no-store",
      },
    });
  }

  const url = new URL(request.url);
  let path;
  try {
    const rawPath = routeParams?.path;
    const parts = Array.isArray(rawPath)
      ? rawPath
      : typeof rawPath === "string"
        ? rawPath.split("/")
        : null;
    if (!parts || parts.some((part) => typeof part !== "string")) {
      return errorResponse(400, "İstek yolu geçersiz.");
    }
    path = parts.map((part) => decodeURIComponent(part));
  } catch {
    return errorResponse(400, "İstek yolu geçersiz.");
  }
  const pathname = `/api/${path.join("/")}`;
  const method = request.method;
  const parsed = await readBody(request);
  if (parsed.error) return parsed.error;
  const body = parsed.body;
  const hasInjectedService = Object.prototype.hasOwnProperty.call(
    dependencies,
    "service"
  );
  let service = hasInjectedService ? dependencies.service : null;
  let pool;

  try {
    if (!hasInjectedService) {
      const database = createDatabaseService();
      service = database.service;
      pool = database.pool;
    }

    if (
      method === "POST" &&
      ["/api/auth/register", "/api/auth/login"].includes(pathname)
    ) {
      if (!service) {
        return errorResponse(
          503,
          "Hesap hizmeti yapılandırılmamış. Veritabanı bağlantısını kontrol edin."
        );
      }
      const limited = isAuthLimited(request);
      if (limited.response) return limited.response;
      const result =
        pathname === "/api/auth/register"
          ? await service.register(body)
          : await service.login(body);
      return sendAuthResult(request, result);
    }

    if(method==="POST"&&["/api/auth/password-reset/request","/api/auth/password-reset/confirm"].includes(pathname)){
      if(!service)return errorResponse(503,"Hesap hizmeti yapılandırılmamış.");
      const limited=isAuthLimited(request);if(limited.response)return limited.response;
      const result=pathname.endsWith("/request")?await service.requestPasswordReset(body):await service.resetPassword(body);
      return json(result.body,result.status,limited.headers);
    }

    if (method === "POST" && pathname === "/api/auth/logout") {
      const token = getBearerToken(request);
      if (service && token) await service.logout(token);
      return json(
        { basarili: true },
        200,
        { "Set-Cookie": cookieHeader("", true) }
      );
    }

    if (method === "GET" && pathname === "/api/auth/me") {
      const auth = await requireUser(request, service);
      if (auth.response) return auth.response;
      return json({ basarili: true, kullanici: auth.user });
    }

    if (method === "PATCH" && pathname === "/api/auth/profile") {
      const auth = await requireUser(request, service);
      if (auth.response) return auth.response;
      const result = await service.updateProfile(auth.user.id, body);
      return json(result.body, result.status);
    }

    if (method === "DELETE" && pathname === "/api/auth/account") {
      const auth = await requireUser(request, service);
      if (auth.response) return auth.response;
      const result = await service.deleteAccount(auth.user.id, body?.password);
      return sendAuthResult(request, result, result.status === 200);
    }

    if (pathname === "/api/me/activity-progress" && method === "GET") {
      const auth = await requireUser(request, service);
      if (auth.response) return auth.response;
      return json({
        basarili: true,
        ilerleme: await service.getActivityProgress(auth.user.id),
      });
    }

    if (pathname === "/api/me/activity-progress" && method === "PUT") {
      const auth = await requireUser(request, service);
      if (auth.response) return auth.response;
      const result = await service.saveActivityProgress(
        auth.user.id,
        body?.ilerleme
      );
      return json(result.body, result.status);
    }

    if (pathname === "/api/activity/program" && method === "GET") {
      if (!service) {
        return errorResponse(503, "Aktivite veritabanı yapılandırılmamış.");
      }
      const program = await service.getPublicActivityProgram();
      if (!program) {
        return errorResponse(503, "Aktivite programı şu anda kullanılamıyor.");
      }
      return json({ basarili: true, program });
    }

    if (pathname === "/api/education/articles" && method === "GET") {
      if (!service) return errorResponse(503, "Veritabanı yapılandırılmamış.");
      return json({
        basarili: true,
        articles: await service.getPublishedArticles(),
      });
    }

    if (
      path.length === 3 &&
      path[0] === "education" &&
      path[1] === "articles" &&
      method === "GET"
    ) {
      if (!service) return errorResponse(503, "Veritabanı yapılandırılmamış.");
      const article = await service.getPublishedArticle(path[2]);
      if (!article) {
        return errorResponse(404, "Yayınlanmış eğitim içeriği bulunamadı.");
      }
      return json({ basarili: true, article });
    }

    if (pathname === "/api/announcements" && method === "GET") {
      if (!service) return errorResponse(503, "Veritabanı yapılandırılmamış.");
      return json({
        basarili: true,
        announcements: await service.getPublishedAnnouncements(),
      });
    }

    if (pathname.startsWith("/api/admin/")) {
      const auth = await requireUser(request, service, true);
      if (auth.response) return auth.response;
      const [, , , resource, id, action] = pathname.split("/");

      if (resource === "summary" && method === "GET") {
        return json({
          basarili: true,
          ozet: await service.getAdminSummary(),
        });
      }

      if (resource === "users" && !id && method === "GET") {
        const limit = url.searchParams.has("limit")
          ? Number(url.searchParams.get("limit"))
          : 50;
        const offset = url.searchParams.has("offset")
          ? Number(url.searchParams.get("offset"))
          : 0;
        const search = url.searchParams.get("search") || "";
        if (
          !Number.isInteger(limit) ||
          limit < 1 ||
          limit > 100 ||
          !Number.isInteger(offset) ||
          offset < 0 ||
          offset > 100_000 ||
          search.length > 100
        ) {
          return errorResponse(400, "Sayfalama bilgisi geçersiz.");
        }
        const result = await service.listUsers({ limit, offset, search });
        return json({
          basarili: true,
          kullanicilar: result.users,
          toplam: result.total,
        });
      }

      if (resource === "content" && method === "GET") {
        return json({
          basarili: true,
          icerik: await service.getAdminContent(),
        });
      }

      if (
        resource === "users" &&
        id &&
        action === "active" &&
        method === "PATCH"
      ) {
        const result = await service.setUserActive(
          auth.user.id,
          id,
          body?.isActive
        );
        return json(result.body, result.status);
      }

      if (resource === "articles" && !id && method === "POST") {
        const result = await service.saveArticle(auth.user.id, body);
        return json(result.body, result.status);
      }
      if (resource === "articles" && id && method === "PATCH") {
        const result = await service.saveArticle(auth.user.id, body, id);
        return json(result.body, result.status);
      }
      if (resource === "articles" && id && method === "DELETE") {
        const result = await service.deleteArticle(id);
        return json(result.body, result.status);
      }
      if (resource === "announcements" && !id && method === "POST") {
        const result = await service.saveAnnouncement(auth.user.id, body);
        return json(result.body, result.status);
      }
      if (resource === "announcements" && id && method === "PATCH") {
        const result = await service.saveAnnouncement(auth.user.id, body, id);
        return json(result.body, result.status);
      }
      if (resource === "announcements" && id && method === "DELETE") {
        const result = await service.deleteAnnouncement(id);
        return json(result.body, result.status);
      }
      if (resource === "program-days" && id && method === "PATCH") {
        const result = await service.updateProgramDay(id, body);
        return json(result.body, result.status);
      }
    }

    return errorResponse(404, "İstenen API uç noktası bulunamadı.");
  } catch (error) {
    console.error(
      "EAS API request failed:",
      error?.code || error?.name || "unknown"
    );
    return errorResponse(500, "Sunucuda beklenmeyen bir hata oluştu.");
  } finally {
    if (pool) {
      try {
        await pool.end();
      } catch (error) {
        console.error(
          "EAS PostgreSQL pool close failed:",
          error?.code || error?.name || "unknown"
        );
      }
    }
  }
}

module.exports = { handle };
