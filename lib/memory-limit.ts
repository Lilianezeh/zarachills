/**
 * Attempt counter held in this server process (pure, unit-tested). Same rule as the SQL function:
 * a blocked attempt is not recorded. On serverless each instance counts on its own, so this is a
 * backstop for the database count, not a replacement. It uses the monotonic clock, so a system
 * clock correction cannot expire the attempts early.
 */
export function createMemoryLimiter() {
  const attempts = new Map<string, { times: number[]; expires: number }>();
  return (key: string, max: number, windowSeconds: number, now = performance.now()): boolean => {
    // Keeps memory bounded when many different visitors come through one long-lived process.
    if (attempts.size > 5000) for (const [k, v] of attempts) if (v.expires <= now) attempts.delete(k);
    const window = windowSeconds * 1000;
    const times = (attempts.get(key)?.times ?? []).filter((t) => t > now - window);
    const allowed = times.length < max;
    if (allowed) times.push(now);
    attempts.set(key, { times, expires: (times.at(-1) ?? now) + window });
    return allowed;
  };
}
