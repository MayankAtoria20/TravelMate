// Tiny in-memory limiter. Fine for one server instance; use a shared store if you scale out.
export function rateLimit({ windowMs, max }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    if (hits.size > 1000) for (const [k, v] of hits) if (now > v.reset) hits.delete(k);

    const rec = hits.get(req.ip);
    if (!rec || now > rec.reset) {
      hits.set(req.ip, { count: 1, reset: now + windowMs });
      return next();
    }
    if (rec.count >= max) {
      res.set("Retry-After", String(Math.ceil((rec.reset - now) / 1000)));
      return res.status(429).json({ error: "Too many requests. Please try again in a few minutes." });
    }
    rec.count++;
    next();
  };
}
