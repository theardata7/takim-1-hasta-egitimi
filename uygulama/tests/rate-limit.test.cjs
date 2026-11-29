const test = require("node:test");
const assert = require("node:assert/strict");
const { createFixedWindowLimiter } = require("../src/ai/rate-limit.cjs");

test("limits requests per key and resets after the fixed window", () => {
  let now = 1000;
  const consume = createFixedWindowLimiter({
    limit: 2,
    windowMs: 1000,
    now: () => now,
  });

  assert.equal(consume("client-a").allowed, true);
  assert.equal(consume("client-a").allowed, true);
  assert.equal(consume("client-a").allowed, false);
  assert.equal(consume("client-b").allowed, true);
  now += 1000;
  assert.equal(consume("client-a").allowed, true);
});
