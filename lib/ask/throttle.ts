// Best-effort, per-instance sliding-window throttle. Serverless instances don't
// share this memory, so it only slows down one client hammering one instance.
// The limits that must hold live outside the app: the Gemini project's spend
// cap and daily request quota.

type ThrottleOptions = {
  windowMs: number;
  max: number;
  /** Clock override for tests. */
  now?: () => number;
};

export function createThrottle({ windowMs, max, now = Date.now }: ThrottleOptions) {
  const recent = new Map<string, number[]>();
  const inWindow = (key: string, t: number) => (recent.get(key) ?? []).filter((at) => t - at < windowMs);

  return {
    /** True when `key` is over the limit. Records nothing, so several limits can be checked before any counts. */
    isFull: (key: string) => inWindow(key, now()).length >= max,
    /** Records a hit for `key`. Returns true when the caller is over the limit
     *  and should be refused; refused hits are not counted. */
    hit(key: string): boolean {
      const t = now();
      const hits = inWindow(key, t);
      if (hits.length >= max) return true;
      // Re-inserting keeps the map ordered by latest hit, so expired callers sit at the front.
      recent.delete(key);
      recent.set(key, [...hits, t]);
      for (const [caller, times] of recent) {
        if (t - times[times.length - 1] < windowMs) break;
        recent.delete(caller);
      }
      return false;
    },
    /** Callers held in memory: only those with a hit inside the window. */
    get size() {
      return recent.size;
    },
  };
}
