const PI_ME_URL = "https://api.minepi.com/v2/me"
const CACHE_TTL_MS = 5 * 60_000

export interface PiIdentity {
  uid: string
  username: string
}

const cache = new Map<string, { identity: PiIdentity; expires: number }>()

// Asks the Pi platform who owns this access token, so the uid is never taken
// from the client. Returns null when the token cannot be verified.
export async function verifyPiToken(token: string): Promise<PiIdentity | null> {
  if (!token || token.length > 4096) return null
  const hit = cache.get(token)
  if (hit && hit.expires > Date.now()) return hit.identity
  try {
    const res = await fetch(PI_ME_URL, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return null
    const data = (await res.json()) as { uid?: unknown; username?: unknown }
    if (typeof data.uid !== "string" || data.uid.length === 0) return null
    const identity: PiIdentity = {
      uid: data.uid,
      username: typeof data.username === "string" ? data.username : "",
    }
    if (cache.size > 500) cache.clear()
    cache.set(token, { identity, expires: Date.now() + CACHE_TTL_MS })
    return identity
  } catch {
    return null
  }
}

export function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization")
  if (!header || !header.toLowerCase().startsWith("bearer ")) return null
  return header.slice(7).trim() || null
}
