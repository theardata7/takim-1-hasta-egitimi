const fs = require("node:fs/promises");
const path = require("node:path");
const { PROGRAM_DAYS } = require("../src/data/activity-program.cjs");

function createDatabasePool({
  connectionString = process.env.DATABASE_URL,
  PoolImpl = require("pg").Pool,
  requireTls = process.env.DATABASE_SSL === "true",
} = {}) {
  if (typeof connectionString !== "string" || !connectionString.trim()) {
    return null;
  }
  let poolOptions = {
    connectionString: connectionString.trim(),
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  };
  if (requireTls) {
    try {
      const url = new URL(connectionString.trim());
      if (!["postgres:", "postgresql:"].includes(url.protocol)) {
        throw new Error("unsupported protocol");
      }
      url.searchParams.set("sslmode", "verify-full");
      poolOptions = {
        ...poolOptions,
        connectionString: url.toString(),
        ssl: { rejectUnauthorized: true },
      };
    } catch {
      throw new Error(
        "DATABASE_URL geçerli bir PostgreSQL bağlantı adresi olmalı."
      );
    }
  }
  return new PoolImpl(poolOptions);
}

async function initializeDatabase(pool, authService, { onStage = () => {} } = {}) {
  if (!pool) return { configured: false, adminCreated: false };
  onStage("schema-migration");
  const migrationPath = path.join(__dirname, "migrations", "001_init.sql");
  const migration = await fs.readFile(migrationPath, "utf8");
  await pool.query(migration);
  onStage("program-catalog");
  const program = await pool.query(
    `INSERT INTO exercise_programs (slug, title, description, duration_days, is_published)
     VALUES ('zinde-60', '60 Günde Zinde Kal – Sağlığına Geri Dön',
       'Başlangıç seviyesine yönelik, uzman incelemesi bekleyen eğitim prototipi.', 60, TRUE)
     ON CONFLICT (slug) DO NOTHING
     RETURNING id`
  );
  const existingProgram = program.rows[0]
    ? program
    : await pool.query(
        "SELECT id FROM exercise_programs WHERE slug = 'zinde-60'"
      );
  const programId = existingProgram.rows[0].id;
  onStage("program-days");
  await pool.query(
    `INSERT INTO program_days (program_id, day_number, title, content)
     SELECT $1, day_number, title, content
     FROM jsonb_to_recordset($2::jsonb)
       AS seeded(day_number INTEGER, title TEXT, content JSONB)
     ON CONFLICT (program_id, day_number) DO NOTHING`,
    [
      programId,
      JSON.stringify(
        PROGRAM_DAYS.map(({ day, title, ...content }) => ({
          day_number: day,
          title,
          content,
        }))
      ),
    ]
  );
  onStage("admin-bootstrap");
  const admin = await authService.bootstrapAdmin(
    process.env.INITIAL_ADMIN_EMAIL,
    process.env.INITIAL_ADMIN_PASSWORD
  );
  onStage("complete");
  return { configured: true, adminCreated: admin.created === true };
}

module.exports = {
  createDatabasePool,
  initializeDatabase,
};
