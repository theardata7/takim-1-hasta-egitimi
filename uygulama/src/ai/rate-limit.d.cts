export function createFixedWindowLimiter(options?: {
  limit?: number;
  windowMs?: number;
  now?: () => number;
  maxEntries?: number;
}): (key: string) => {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};
