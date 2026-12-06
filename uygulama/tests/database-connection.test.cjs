const test = require("node:test");
const assert = require("node:assert/strict");
const { createDatabasePool } = require("../sunucu/database.cjs");

test("Neon migration connections force strict TLS verification", () => {
  let options;
  const PoolImpl = class {
    constructor(value) {
      options = value;
    }
  };

  createDatabasePool({
    connectionString:
      "postgresql://migration:password@db.example.test/app?sslmode=require",
    PoolImpl,
    requireTls: true,
  });

  const connection = new URL(options.connectionString);
  assert.equal(connection.searchParams.get("sslmode"), "verify-full");
  assert.deepEqual(options.ssl, { rejectUnauthorized: true });
});

test("migration connection does not allow SSL to be disabled", () => {
  let options;
  const PoolImpl = class {
    constructor(value) {
      options = value;
    }
  };

  createDatabasePool({
    connectionString:
      "postgresql://migration:password@db.example.test/app?sslmode=disable",
    PoolImpl,
    requireTls: true,
  });

  assert.equal(
    new URL(options.connectionString).searchParams.get("sslmode"),
    "verify-full"
  );
  assert.equal(options.ssl.rejectUnauthorized, true);
});

test("invalid migration connection strings fail without echoing credentials", () => {
  assert.throws(
    () =>
      createDatabasePool({
        connectionString: "not a connection string with private-password",
        PoolImpl: class {},
        requireTls: true,
      }),
    (error) => {
      assert.equal(
        error.message,
        "DATABASE_URL geçerli bir PostgreSQL bağlantı adresi olmalı."
      );
      assert.doesNotMatch(error.message, /private-password/);
      return true;
    }
  );
});

test("non-migration pools keep their configured SSL behavior", () => {
  let options;
  const PoolImpl = class {
    constructor(value) {
      options = value;
    }
  };

  createDatabasePool({
    connectionString:
      "postgresql://user:password@localhost/app?sslmode=require",
    PoolImpl,
    requireTls: false,
  });

  assert.equal(options.connectionString.includes("sslmode=require"), true);
  assert.equal(Object.hasOwn(options, "ssl"), false);
});
