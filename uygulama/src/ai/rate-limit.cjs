function createFixedWindowLimiter({
  limit = 20,
  windowMs = 15 * 60 * 1000,
  now = Date.now,
  maxEntries = 10_000,
} = {}) {
  const buckets = new Map();

  return function consume(key) {
    const timestamp = now();
    let bucket = buckets.get(key);

    if (!bucket || timestamp >= bucket.expiresAt) {
      if (buckets.size >= maxEntries) {
        for (const [bucketKey, value] of buckets) {
          if (timestamp >= value.expiresAt) buckets.delete(bucketKey);
        }
        if (buckets.size >= maxEntries) {
          buckets.delete(buckets.keys().next().value);
        }
      }

      bucket = { count: 0, expiresAt: timestamp + windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;
    return {
      allowed: bucket.count <= limit,
      remaining: Math.max(0, limit - bucket.count),
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((bucket.expiresAt - timestamp) / 1000)
      ),
    };
  };
}

module.exports = { createFixedWindowLimiter };
