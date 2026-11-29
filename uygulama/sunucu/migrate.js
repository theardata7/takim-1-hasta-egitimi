require("dotenv").config({
  path: require("node:path").join(__dirname, ".env"),
});

const { createAuthService } = require("../src/ai/auth-service.cjs");
const { createDatabasePool, initializeDatabase } = require("./database.cjs");

async function main() {
  const pool = createDatabasePool();
  if (!pool) {
    throw new Error("DATABASE_URL ayarlanmadan veritabanı kurulamaz.");
  }
  try {
    const result = await initializeDatabase(pool, createAuthService({ pool }));
    console.log(
      `PostgreSQL şeması hazır. İlk yönetici ${result.adminCreated ? "oluşturuldu" : "oluşturulmadı"}.`
    );
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(
    "Veritabanı kurulumu başarısız:",
    error?.code || error?.name || "bilinmeyen hata"
  );
  process.exitCode = 1;
});
