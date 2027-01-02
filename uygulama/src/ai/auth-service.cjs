const {
  createHash,
  randomBytes,
  scrypt,
  timingSafeEqual,
} = require("node:crypto");
const { Buffer } = require("node:buffer");
const { promisify } = require("node:util");
const { createPasswordReset } = require("./password-reset.cjs");
const { isProgressRecord } = require("../data/activity-progress.cjs");

const scryptAsync = promisify(scrypt);
const SESSION_DAYS = 14;
const PASSWORD_MIN_LENGTH = 12;

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function validateCredentials(body, { requireName = false } = {}) {
  if (!isRecord(body)) return { error: "Geçerli bir kayıt bilgisi gönder." };
  const email = normalizeEmail(body.email);
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return { error: "Geçerli bir e-posta adresi gir." };
  }

  if (
    typeof body.password !== "string" ||
    body.password.length < PASSWORD_MIN_LENGTH ||
    body.password.length > 128
  ) {
    return {
      error: `Şifre ${PASSWORD_MIN_LENGTH}-128 karakter arasında olmalı.`,
    };
  }

  const fullName =
    typeof body.fullName === "string" ? body.fullName.trim() : "";
  if (requireName && (!fullName || fullName.length > 120)) {
    return { error: "Ad ve soyad gir (en fazla 120 karakter)." };
  }
  if (requireName && body.termsAccepted !== true) {
    return { error: "Kullanım koşulları ve gizlilik bildirimi onayı gerekli." };
  }

  return { email, password: body.password, fullName };
}

async function hashPassword(password) {
  const salt = randomBytes(16).toString("base64url");
  const key = await scryptAsync(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });
  return `scrypt$16384$8$1$${salt}$${Buffer.from(key).toString("base64url")}`;
}

async function verifyPassword(password, encodedHash) {
  if (typeof encodedHash !== "string") return false;
  const [algorithm, n, r, p, salt, expected] = encodedHash.split("$");
  if (
    algorithm !== "scrypt" ||
    n !== "16384" ||
    r !== "8" ||
    p !== "1" ||
    !/^[A-Za-z0-9_-]{22}$/.test(salt || "") ||
    !/^[A-Za-z0-9_-]{86}$/.test(expected || "")
  ) {
    return false;
  }
  const actual = await scryptAsync(password, salt, 64, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: 64 * 1024 * 1024,
  });
  const expectedBuffer = Buffer.from(expected, "base64url");
  const actualBuffer = Buffer.from(actual);
  return (
    expectedBuffer.length === actualBuffer.length &&
    timingSafeEqual(expectedBuffer, actualBuffer)
  );
}

function tokenHash(token) {
  return createHash("sha256").update(token).digest("hex");
}

function publicUser(row) {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    createdAt: row.created_at,
  };
}

function createAuthService({ pool, passwordHasher = hashPassword, recoveryEnv = process.env, recoveryFetch = fetch } = {}) {
  if (!pool || typeof pool.query !== "function") {
    throw new TypeError("Auth servisi için PostgreSQL pool gerekli.");
  }

  const recovery = createPasswordReset({pool,hashPassword:passwordHasher,env:recoveryEnv,fetchImpl:recoveryFetch});

  async function createSession(userId, executor = pool) {
    const token = randomBytes(32).toString("base64url");
    const expiresAt = new Date(
      Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
    );
    await executor.query(
      `INSERT INTO auth_sessions (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [userId, tokenHash(token), expiresAt]
    );
    return { token, expiresAt };
  }

  async function register(body) {
    const input = validateCredentials(body, { requireName: true });
    if (input.error) return { status: 400, body: { basarili: false, hata: input.error } };

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const passwordHash = await passwordHasher(input.password);
      const result = await client.query(
        `INSERT INTO users (email, password_hash, full_name, role, terms_accepted_at)
         VALUES ($1, $2, $3, 'patient', NOW())
         RETURNING id, email, full_name, role, created_at`,
        [input.email, passwordHash, input.fullName]
      );
      const user = result.rows[0];
      const session = await createSession(user.id, client);
      await client.query("COMMIT");
      return {
        status: 201,
        body: {
          basarili: true,
          kullanici: publicUser(user),
          token: session.token,
          expiresAt: session.expiresAt.toISOString(),
        },
      };
    } catch (error) {
      await client.query("ROLLBACK");
      if (error?.code === "23505") {
        return {
          status: 409,
          body: {
            basarili: false,
            hata: "Bu e-posta ile zaten bir hesap bulunuyor.",
          },
        };
      }
      throw error;
    } finally {
      client.release();
    }
  }

  async function login(body) {
    const input = validateCredentials(body);
    if (input.error) return { status: 400, body: { basarili: false, hata: input.error } };
    const result = await pool.query(
      `SELECT id, email, password_hash, full_name, role, created_at
       FROM users
       WHERE email = $1 AND is_active = TRUE`,
      [input.email]
    );
    const user = result.rows[0];
    if (!user || !(await verifyPassword(input.password, user.password_hash))) {
      return {
        status: 401,
        body: { basarili: false, hata: "E-posta veya şifre hatalı." },
      };
    }
    const session = await createSession(user.id);
    return {
      status: 200,
      body: {
        basarili: true,
        kullanici: publicUser(user),
        token: session.token,
        expiresAt: session.expiresAt.toISOString(),
      },
    };
  }

  async function authenticate(token) {
    if (typeof token !== "string" || token.length < 32 || token.length > 200) {
      return null;
    }
    const result = await pool.query(
      `SELECT u.id, u.email, u.full_name, u.role, u.created_at
       FROM auth_sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = $1
         AND s.revoked_at IS NULL
         AND s.expires_at > NOW()
         AND u.is_active = TRUE`,
      [tokenHash(token)]
    );
    return result.rows[0] ? publicUser(result.rows[0]) : null;
  }

  async function logout(token) {
    if (typeof token !== "string" || token.length < 32 || token.length > 200) {
      return;
    }
    await pool.query(
      `UPDATE auth_sessions SET revoked_at = NOW()
       WHERE token_hash = $1 AND revoked_at IS NULL`,
      [tokenHash(token)]
    );
  }

  async function updateProfile(userId, body) {
    if (!isRecord(body)) {
      return { status: 400, body: { basarili: false, hata: "Profil bilgisi geçersiz." } };
    }
    const fullName =
      typeof body.fullName === "string" ? body.fullName.trim() : "";
    if (!fullName || fullName.length > 120) {
      return {
        status: 400,
        body: { basarili: false, hata: "Ad ve soyad boş olamaz (en fazla 120 karakter)." },
      };
    }
    const result = await pool.query(
      `UPDATE users SET full_name = $2, updated_at = NOW()
       WHERE id = $1 AND is_active = TRUE
       RETURNING id, email, full_name, role, created_at`,
      [userId, fullName]
    );
    if (!result.rows[0]) {
      return { status: 404, body: { basarili: false, hata: "Hesap bulunamadı." } };
    }
    return {
      status: 200,
      body: { basarili: true, kullanici: publicUser(result.rows[0]) },
    };
  }

  async function getActivityProgress(userId) {
    const result = await pool.query(
      "SELECT progress FROM activity_progress WHERE user_id = $1",
      [userId]
    );
    return result.rows[0]?.progress || null;
  }

  async function saveActivityProgress(userId, progress) {
    if (!isProgressRecord(progress)) {
      return {
        status: 400,
        body: { basarili: false, hata: "Aktivite ilerleme kaydı geçersiz." },
      };
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO activity_progress (user_id, progress, updated_at)
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (user_id)
         DO UPDATE SET progress = EXCLUDED.progress, updated_at = NOW()`,
        [userId, JSON.stringify(progress)]
      );

      const completedDays = [...new Set(progress.completedDays)];
      const datesPerDay = new Map(
        Object.entries(progress.completedDates).map(([day, date]) => [
          Number(day),
          date,
        ])
      );
      for (const day of completedDays) {
        const completedAt = datesPerDay.get(day);
        await client.query(
          `INSERT INTO user_progress (user_id, program_id, day_number, completed_at)
           SELECT $1, id, $2, COALESCE($3::date, CURRENT_DATE)
           FROM exercise_programs WHERE slug = 'zinde-60'
           ON CONFLICT (user_id, program_id, day_number) DO NOTHING`,
          [userId, day, completedAt || null]
        );
        if (completedAt) {
          await client.query(
            `INSERT INTO exercise_sessions (user_id, program_id, day_number, duration_minutes, completed_at)
             SELECT $1, id, $2, $3, $4::date
             FROM exercise_programs WHERE slug = 'zinde-60'
             ON CONFLICT (user_id, program_id, day_number)
               WHERE program_id IS NOT NULL AND day_number IS NOT NULL
             DO NOTHING`,
            [
              userId,
              day,
              Math.max(0, Math.round(
                (progress.minutesByDate[completedAt] || 0) /
                  Math.max(
                    1,
                    [...datesPerDay.values()].filter((date) => date === completedAt).length
                  )
              )),
              completedAt,
            ]
          );
        }
      }

      await client.query(
        `INSERT INTO user_achievements (user_id, achievement_id)
         SELECT $1, id FROM achievements
         WHERE milestone_days <= $2
         ON CONFLICT (user_id, achievement_id) DO NOTHING`,
        [userId, completedDays.length]
      );
      await client.query("COMMIT");
      return { status: 200, body: { basarili: true } };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async function deleteAccount(userId, password) {
    if (typeof password !== "string" || password.length > 128) {
      return {
        status: 400,
        body: { basarili: false, hata: "Hesabı silmek için mevcut şifreni gir." },
      };
    }
    const result = await pool.query(
      "SELECT password_hash, role FROM users WHERE id = $1 AND is_active = TRUE",
      [userId]
    );
    if (
      !result.rows[0] ||
      !(await verifyPassword(password, result.rows[0].password_hash))
    ) {
      return {
        status: 401,
        body: { basarili: false, hata: "Mevcut şifre doğrulanamadı." },
      };
    }
    if (result.rows[0].role === "admin") {
      return {
        status: 403,
        body: {
          basarili: false,
          hata: "Yönetici hesabı bu ekrandan silinemez.",
        },
      };
    }
    await pool.query("DELETE FROM users WHERE id = $1", [userId]);
    return { status: 200, body: { basarili: true } };
  }

  async function getAdminSummary() {
    const result = await pool.query(
      `SELECT
         (SELECT COUNT(*) FROM users WHERE role = 'patient')::int AS total_patients,
         (SELECT COUNT(*) FROM users WHERE role = 'patient' AND is_active = TRUE)::int AS active_patients,
         (SELECT COUNT(*) FROM users WHERE created_at >= NOW() - INTERVAL '7 days')::int AS new_users_7d,
         (SELECT COUNT(DISTINCT user_id) FROM user_progress)::int AS program_starters,
         (SELECT COUNT(*) FROM (
            SELECT user_id, program_id
            FROM user_progress
            GROUP BY user_id, program_id
            HAVING COUNT(DISTINCT day_number) >= 60
          ) completed)::int AS completed_programs,
         (SELECT COUNT(DISTINCT user_id) FROM exercise_sessions
          WHERE completed_at >= NOW() - INTERVAL '7 days')::int AS active_users_7d`
    );
    const row = result.rows[0];
    const starters = row.program_starters || 0;
    return {
      totalPatients: row.total_patients,
      activePatients: row.active_patients,
      newUsers7d: row.new_users_7d,
      programStarters: starters,
      completedPrograms: row.completed_programs,
      activeUsers7d: row.active_users_7d,
      completionRate:
        starters === 0
          ? null
          : Math.round((row.completed_programs / starters) * 100),
    };
  }

  async function getAdminContent() {
    const [programResult, articleResult, announcementResult, settingResult] =
      await Promise.all([
        pool.query(
          `SELECT p.id, p.title, p.description, p.duration_days,
                  d.day_number, d.title AS day_title, d.content
           FROM exercise_programs p
           LEFT JOIN program_days d ON d.program_id = p.id
           WHERE p.slug = 'zinde-60'
           ORDER BY d.day_number`
        ),
        pool.query(
          `SELECT id, title, body, status, created_at, updated_at
           FROM health_articles ORDER BY updated_at DESC LIMIT 100`
        ),
        pool.query(
          `SELECT id, title, body, is_published, starts_at, ends_at, created_at, updated_at
           FROM announcements ORDER BY updated_at DESC LIMIT 100`
        ),
        pool.query(
          "SELECT key, value, updated_at FROM app_settings"
        ),
      ]);
    const programRows = programResult.rows;
    const firstProgram = programRows[0];
    return {
      program: firstProgram
        ? {
            id: firstProgram.id,
            title: firstProgram.title,
            description: firstProgram.description,
            durationDays: firstProgram.duration_days,
            days: programRows
              .filter((row) => row.day_number !== null)
              .map((row) => ({
                day: row.day_number,
                title: row.day_title,
                content: row.content,
              })),
          }
        : null,
      articles: articleResult.rows,
      announcements: announcementResult.rows,
      settings: Object.fromEntries(
        settingResult.rows.map((row) => [row.key, row.value])
      ),
    };
  }

  async function getPublicActivityProgram() {
    const result = await pool.query(
      `SELECT p.title, p.description, p.duration_days,
              d.day_number, d.title AS day_title, d.content
       FROM exercise_programs p
       JOIN program_days d ON d.program_id = p.id
       WHERE p.slug = 'zinde-60' AND p.is_published = TRUE
       ORDER BY d.day_number`
    );
    if (!result.rows.length) return null;
    const first = result.rows[0];
    return {
      title: first.title,
      description: first.description,
      durationDays: first.duration_days,
      days: result.rows.map((row) => ({
        day: row.day_number,
        title: row.day_title,
        ...row.content,
      })),
    };
  }

  async function getPublishedArticles() {
    const result = await pool.query(
      `SELECT id, title, body, updated_at
       FROM health_articles
       WHERE status = 'published'
       ORDER BY updated_at DESC
       LIMIT 100`
    );
    return result.rows;
  }

  async function getPublishedArticle(articleId) {
    if (!/^\d+$/.test(String(articleId))) return null;
    const result = await pool.query(
      `SELECT id, title, body, updated_at
       FROM health_articles
       WHERE id = $1 AND status = 'published'`,
      [articleId]
    );
    return result.rows[0] || null;
  }

  async function getPublishedAnnouncements() {
    const result = await pool.query(
      `SELECT id, title, body
       FROM announcements
       WHERE is_published = TRUE
         AND (starts_at IS NULL OR starts_at <= NOW())
         AND (ends_at IS NULL OR ends_at > NOW())
       ORDER BY COALESCE(starts_at, created_at) DESC
       LIMIT 20`
    );
    return result.rows;
  }

  async function saveArticle(actorId, body, articleId = null) {
    if (!isRecord(body)) {
      return { status: 400, body: { basarili: false, hata: "İçerik bilgisi geçersiz." } };
    }
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const content = typeof body.body === "string" ? body.body.trim() : "";
    const status = body.status;
    if (
      !title ||
      title.length > 180 ||
      !content ||
      content.length > 20_000 ||
      !["draft", "published"].includes(status)
    ) {
      return {
        status: 400,
        body: { basarili: false, hata: "Başlık, içerik veya yayın durumu geçersiz." },
      };
    }
    if (articleId !== null) {
      if (!/^\d+$/.test(String(articleId))) {
        return { status: 400, body: { basarili: false, hata: "İçerik numarası geçersiz." } };
      }
      const updated = await pool.query(
        `UPDATE health_articles
         SET title = $2, body = $3, status = $4, updated_by = $5, updated_at = NOW()
         WHERE id = $1
         RETURNING id, title, body, status, created_at, updated_at`,
        [articleId, title, content, status, actorId]
      );
      if (!updated.rows[0]) {
        return { status: 404, body: { basarili: false, hata: "Eğitim içeriği bulunamadı." } };
      }
      return { status: 200, body: { basarili: true, icerik: updated.rows[0] } };
    }
    const inserted = await pool.query(
      `INSERT INTO health_articles (title, body, status, updated_by)
       VALUES ($1, $2, $3, $4)
       RETURNING id, title, body, status, created_at, updated_at`,
      [title, content, status, actorId]
    );
    return { status: 201, body: { basarili: true, icerik: inserted.rows[0] } };
  }

  async function deleteArticle(articleId) {
    if (!/^\d+$/.test(String(articleId))) {
      return { status: 400, body: { basarili: false, hata: "İçerik numarası geçersiz." } };
    }
    const result = await pool.query(
      "DELETE FROM health_articles WHERE id = $1 RETURNING id",
      [articleId]
    );
    if (!result.rows[0]) {
      return { status: 404, body: { basarili: false, hata: "Eğitim içeriği bulunamadı." } };
    }
    return { status: 200, body: { basarili: true } };
  }

  async function saveAnnouncement(actorId, body, announcementId = null) {
    if (!isRecord(body)) {
      return { status: 400, body: { basarili: false, hata: "Duyuru bilgisi geçersiz." } };
    }
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const content = typeof body.body === "string" ? body.body.trim() : "";
    if (
      !title ||
      title.length > 180 ||
      !content ||
      content.length > 10_000 ||
      typeof body.isPublished !== "boolean"
    ) {
      return {
        status: 400,
        body: { basarili: false, hata: "Duyuru başlığı, içeriği veya yayın durumu geçersiz." },
      };
    }
    const startsAt = body.startsAt || null;
    const endsAt = body.endsAt || null;
    if (
      (startsAt !== null && (typeof startsAt !== "string" || !Number.isFinite(Date.parse(startsAt)))) ||
      (endsAt !== null && (typeof endsAt !== "string" || !Number.isFinite(Date.parse(endsAt)))) ||
      (startsAt && endsAt && Date.parse(endsAt) <= Date.parse(startsAt))
    ) {
      return { status: 400, body: { basarili: false, hata: "Duyuru tarih aralığı geçersiz." } };
    }
    const values = [
      title,
      content,
      body.isPublished,
      startsAt,
      endsAt,
      actorId,
    ];
    const result =
      announcementId === null
        ? await pool.query(
            `INSERT INTO announcements
             (title, body, is_published, starts_at, ends_at, updated_by)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id, title, body, is_published, starts_at, ends_at, created_at, updated_at`,
            values
          )
        : /^\d+$/.test(String(announcementId))
          ? await pool.query(
              `UPDATE announcements SET title = $2, body = $3,
                 is_published = $4, starts_at = $5, ends_at = $6,
                 updated_by = $7, updated_at = NOW()
               WHERE id = $1
               RETURNING id, title, body, is_published, starts_at, ends_at, created_at, updated_at`,
              [announcementId, ...values]
            )
          : null;
    if (!result) {
      return { status: 400, body: { basarili: false, hata: "Duyuru numarası geçersiz." } };
    }
    if (!result.rows[0]) {
      return { status: 404, body: { basarili: false, hata: "Duyuru bulunamadı." } };
    }
    return {
      status: announcementId === null ? 201 : 200,
      body: { basarili: true, duyuru: result.rows[0] },
    };
  }

  async function deleteAnnouncement(announcementId) {
    if (!/^\d+$/.test(String(announcementId))) {
      return { status: 400, body: { basarili: false, hata: "Duyuru numarası geçersiz." } };
    }
    const result = await pool.query(
      "DELETE FROM announcements WHERE id = $1 RETURNING id",
      [announcementId]
    );
    if (!result.rows[0]) {
      return { status: 404, body: { basarili: false, hata: "Duyuru bulunamadı." } };
    }
    return { status: 200, body: { basarili: true } };
  }

  async function updateProgramDay(dayNumber, body) {
    const day = Number(dayNumber);
    if (!Number.isInteger(day) || day < 1 || day > 60 || !isRecord(body)) {
      return { status: 400, body: { basarili: false, hata: "Program günü geçersiz." } };
    }
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const motivation =
      typeof body.motivation === "string" ? body.motivation.trim() : "";
    const durationMinutes = Number(body.durationMinutes);
    if (
      !title ||
      title.length > 120 ||
      !motivation ||
      motivation.length > 500 ||
      !Number.isInteger(durationMinutes) ||
      durationMinutes < 1 ||
      durationMinutes > 180
    ) {
      return {
        status: 400,
        body: { basarili: false, hata: "Gün başlığı, açıklaması veya süresi geçersiz." },
      };
    }
    const result = await pool.query(
      `UPDATE program_days d
       SET title = $2,
           content = d.content || jsonb_build_object(
             'title', $2, 'motivation', $3, 'durationMinutes', $4
           ),
           updated_at = NOW()
       FROM exercise_programs p
       WHERE d.program_id = p.id AND p.slug = 'zinde-60' AND d.day_number = $1
       RETURNING d.day_number, d.title, d.content`,
      [day, title, motivation, durationMinutes]
    );
    if (!result.rows[0]) {
      return { status: 404, body: { basarili: false, hata: "Program günü bulunamadı." } };
    }
    return { status: 200, body: { basarili: true, gun: result.rows[0] } };
  }

  async function listUsers({ limit = 50, offset = 0, search = "" } = {}) {
    const boundedLimit = Math.min(100, Math.max(1, Number(limit) || 50));
    const boundedOffset = Math.max(0, Number(offset) || 0);
    const normalizedSearch =
      typeof search === "string" ? search.trim().slice(0, 100) : "";
    const [result, countResult] = await Promise.all([
      pool.query(
        `SELECT id, email, full_name, role, is_active, created_at
         FROM users
         WHERE $1 = '' OR POSITION(LOWER($1) IN LOWER(full_name)) > 0
                       OR POSITION(LOWER($1) IN LOWER(email)) > 0
         ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
        [normalizedSearch, boundedLimit, boundedOffset]
      ),
      pool.query(
        `SELECT COUNT(*)::int AS total
         FROM users
         WHERE $1 = '' OR POSITION(LOWER($1) IN LOWER(full_name)) > 0
                       OR POSITION(LOWER($1) IN LOWER(email)) > 0`,
        [normalizedSearch]
      ),
    ]);
    return {
      users: result.rows.map((row) => ({
        ...publicUser(row),
        isActive: row.is_active,
      })),
      total: countResult.rows[0].total,
    };
  }

  async function setUserActive(actorId, userId, isActive) {
    if (String(actorId) === String(userId) && isActive === false) {
      return {
        status: 400,
        body: {
          basarili: false,
          hata: "Kendi yönetici hesabını bu ekrandan devre dışı bırakamazsın.",
        },
      };
    }
    if (!/^\d+$/.test(String(userId)) || typeof isActive !== "boolean") {
      return {
        status: 400,
        body: { basarili: false, hata: "Kullanıcı güncelleme bilgisi geçersiz." },
      };
    }
    const target = await pool.query(
      "SELECT role FROM users WHERE id = $1",
      [userId]
    );
    if (!target.rows[0]) {
      return {
        status: 404,
        body: { basarili: false, hata: "Kullanıcı bulunamadı." },
      };
    }
    if (target.rows[0].role === "admin") {
      return {
        status: 400,
        body: {
          basarili: false,
          hata: "Yönetici hesapları bu ekrandan devre dışı bırakılamaz.",
        },
      };
    }
    const result = await pool.query(
      `UPDATE users SET is_active = $2, updated_at = NOW()
       WHERE id = $1 RETURNING id, email, full_name, role, is_active, created_at`,
      [userId, isActive]
    );
    if (!result.rows[0]) {
      return {
        status: 404,
        body: { basarili: false, hata: "Kullanıcı bulunamadı." },
      };
    }
    return {
      status: 200,
      body: {
        basarili: true,
        kullanici: { ...publicUser(result.rows[0]), isActive: result.rows[0].is_active },
      },
    };
  }

  async function bootstrapAdmin(emailValue, password) {
    const email = normalizeEmail(emailValue);
    if (!emailValue && !password) return { configured: false };
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      typeof password !== "string" ||
      password.length < PASSWORD_MIN_LENGTH ||
      password.length > 128
    ) {
      throw new Error(
        "İlk yönetici oluşturmak için INITIAL_ADMIN_EMAIL ve en az 12 karakterli INITIAL_ADMIN_PASSWORD birlikte ayarlanmalı."
      );
    }
    const existing = await pool.query(
      "SELECT id, role FROM users WHERE email = $1",
      [email]
    );
    if (existing.rows[0]) {
      if (existing.rows[0].role !== "admin") {
        throw new Error(
          "INITIAL_ADMIN_EMAIL zaten hasta hesabı olarak kayıtlı; otomatik rol yükseltmesi yapılmadı."
        );
      }
      return { configured: true, created: false };
    }
    const passwordHash = await passwordHasher(password);
    await pool.query(
      `INSERT INTO users (email, password_hash, full_name, role, terms_accepted_at)
       VALUES ($1, $2, 'Yönetici', 'admin', NOW())`,
      [email, passwordHash]
    );
    return { configured: true, created: true };
  }

  return {
    authenticate,
    bootstrapAdmin,
    deleteAnnouncement,
    deleteArticle,
    deleteAccount,
    getAdminContent,
    getActivityProgress,
    getAdminSummary,
    getPublicActivityProgram,
    getPublishedAnnouncements,
    getPublishedArticle,
    getPublishedArticles,
    listUsers,
    login,
    logout,
    register,
    saveActivityProgress,
    saveAnnouncement,
    saveArticle,
    setUserActive,
    updateProgramDay,
    requestPasswordReset: recovery.requestReset,
    resetPassword: recovery.resetPassword,
    updateProfile,
  };
}

function getBearerToken(request) {
  const authorization =
    typeof request.get === "function"
      ? request.get("Authorization")
      : request.headers?.get?.("authorization") ||
        request.headers?.authorization;
  if (authorization?.startsWith("Bearer ")) {
    return authorization.slice("Bearer ".length).trim();
  }
  const cookieHeader =
    typeof request.headers?.get === "function"
      ? request.headers.get("cookie")
      : request.headers?.cookie;
  const cookie = cookieHeader
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("iyi_yasam_session="));
  if (!cookie) return null;
  try {
    return decodeURIComponent(cookie.slice("iyi_yasam_session=".length));
  } catch {
    return null;
  }
}

module.exports = {
  PASSWORD_MIN_LENGTH,
  SESSION_DAYS,
  createAuthService,
  getBearerToken,
  hashPassword,
  normalizeEmail,
  validateCredentials,
  verifyPassword,
};
