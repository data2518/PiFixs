// Lightweight in-memory fixed-window rate limiter for API routes.
//
// This is intentionally dependency-free (no Redis) since PiFix's write
// volume per user is low (chat/profile/report actions). It limits abuse per
// identifier (userId or IP) within a single server instance. If the app
// scales to multiple instances behind a load balancer, swap this for a
// shared store (e.g. Redis/Upstash) — the call sites won't need to change.
const buckets = new Map<string, { count: number; resetAt: number }>()

// Periodically drop expired buckets so this map can't grow unbounded.
const MAX_BUCKETS = 50_000

export interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  resetAt: number
}

export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now()
  const existing = buckets.get(key)

  if (!existing || existing.resetAt <= now) {
    if (buckets.size >= MAX_BUCKETS) {
      for (const [bucketKey, bucket] of buckets) {
        if (bucket.resetAt <= now) buckets.delete(bucketKey)
      }
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { success: true, limit, remaining: limit - 1, resetAt: now + windowMs }
  }

  if (existing.count >= limit) {
    return { success: false, limit, remaining: 0, resetAt: existing.resetAt }
  }

  existing.count += 1
  return { success: true, limit, remaining: limit - existing.count, resetAt: existing.resetAt }
}

// Best-effort client identifier: prefers the authenticated userId (passed by
// the caller) and falls back to the request IP so unauthenticated abuse is
// still throttled.
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for")
  if (forwardedFor) return forwardedFor.split(",")[0].trim()
  return request.headers.get("x-real-ip") || "unknown"
}

export function rateLimitResponseHeaders(result: RateLimitResult): HeadersInit {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.resetAt),
  }
}
