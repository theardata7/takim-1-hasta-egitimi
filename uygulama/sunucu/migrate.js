const path = require("node:path");
const fs = require("node:fs");
const dotenv = require("dotenv");

let currentStage = "environment-loading";

const environmentFiles = [
  {
    name: "project .env.local",
    path: path.resolve(__dirname, "..", "..", ".env.local"),
  },
  { name: "server .env", path: path.join(__dirname, ".env") },
];

function loadEnvironment() {
  for (const file of environmentFiles) {
    if (!fs.existsSync(file.path)) continue;
    const result = dotenv.config({ path: file.path, override: false, quiet: true });
    if (result.error) {
      throw new Error(`Could not load ${file.name}.`);
    }
  }
}

function validateAdminConfiguration() {
  currentStage = "admin-configuration";
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim();
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  if (!email && !password) return;
  if (!email || typeof password !== "string") {
    throw new Error(
      "Set both INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD in sunucu/.env; no database changes were made."
    );
  }
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    password.length < 12 ||
    password.length > 128
  ) {
    throw new Error(
      "Admin configuration is invalid: use a valid email and a 12-128 character password; no database changes were made."
    );
  }
}

function safeMessage(error) {
  let message = String(error?.message || "Unknown error");
  const secrets = [
    process.env.DATABASE_URL,
    process.env.DATABASE_URL_UNPOOLED,
    process.env.INITIAL_ADMIN_PASSWORD,
    process.env.GEMINI_API_KEY,
    process.env.GROQ_API_KEY,
    process.env.OPENAI_API_KEY,
    process.env.INITIAL_ADMIN_EMAIL,
  ].filter((value) => typeof value === "string" && value.length > 0);
  for (const secret of secrets) {
    message = message.split(secret).join("[redacted]");
  }
  for (const connectionString of [
    process.env.DATABASE_URL,
    process.env.DATABASE_URL_UNPOOLED,
  ]) {
    if (!connectionString) continue;
    try {
      const host = new URL(connectionString).hostname;
      if (host) message = message.split(host).join("[redacted database host]");
    } catch {
      // The full connection string is redacted above even if it is malformed.
    }
  }
  return message
    .replace(/postgres(?:ql)?:\/\/[^\s"'<>]+/gi, "[redacted PostgreSQL URL]")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted email]")
    .replace(/((?:password|passwd|secret|token)\s*[=:]\s*)[^\s,;]+/gi, "$1[redacted]");
}

const { createAuthService } = require("../src/ai/auth-service.cjs");
const { createDatabasePool, initializeDatabase } = require("./database.cjs");

async function main() {
  loadEnvironment();
  validateAdminConfiguration();
  console.log(
    "Environment precedence: existing process variables > project .env.local > sunucu/.env (first value wins)."
  );
  console.log(
    `Connection source: ${
      process.env.DATABASE_URL_UNPOOLED ? "DATABASE_URL_UNPOOLED" : "DATABASE_URL"
    }; SSL verification: verify-full.`
  );
  const connectionString =
    process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  currentStage = "database-connection";
  const pool = createDatabasePool({ connectionString, requireTls: true });
  if (!pool) {
    throw new Error("DATABASE_URL ayarlanmadan veritabanı kurulamaz.");
  }
  try {
    await pool.query("SELECT 1");
    const result = await initializeDatabase(pool, createAuthService({ pool }), {
      onStage(nextStage) {
        currentStage = nextStage;
        if (currentStage !== "complete") console.log(`Stage: ${currentStage}`);
      },
    });
    console.log(
      `PostgreSQL şeması hazır. İlk yönetici ${result.adminCreated ? "oluşturuldu" : "oluşturulmadı"}.`
    );
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Veritabanı kurulumu başarısız.");
  console.error(`Stage: ${currentStage}`);
  console.error(`Type: ${error?.name || "Error"}`);
  if (error?.code) console.error(`Code: ${error.code}`);
  if (error?.severity) console.error(`Severity: ${error.severity}`);
  if (error?.table) console.error(`Table: ${error.table}`);
  if (error?.column) console.error(`Column: ${error.column}`);
  if (error?.constraint) console.error(`Constraint: ${error.constraint}`);
  if (error?.position) console.error(`Position: ${error.position}`);
  console.error(`Message: ${safeMessage(error)}`);
  process.exitCode = 1;
});
