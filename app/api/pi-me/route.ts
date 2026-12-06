import { NextResponse } from "next/server"
import { getSql, ensureSchema } from "@/lib/db"
import { checkRateLimit, rateLimitResponseHeaders } from "@/lib/rate-limit"
import { bearerToken, verifyPiToken } from "@/lib/pi-identity"
import { MINING_COOLDOWN_MINUTES, MINING_TEST_USERNAME } from "@/lib/mining-config"

export const dynamic = "force-dynamic"

function isValidUserId(userId: unknown): userId is string {
  return typeof userId === "string" && userId.length > 0 && userId.length <= 128
}

// A verified Pi uid always wins over the client-supplied id, so the same
// Pioneer reaches the same record from every device.
async function resolveUserId(
  request: Request,
  fallback: unknown,
): Promise<{ userId: string; identity: "pi" | "device" } | null> {
  const token = bearerToken(request)
  if (token) {
    const pi = await verifyPiToken(token)
    if (pi) return { userId: `pi:${pi.uid}`, identity: "pi" }
  }
  return isValidUserId(fallback) ? { userId: fallback, identity: "device" } : null
}

// The 24-hour rule is evaluated in SQL with the database clock. The UPDATE is
// a single atomic statement, so two taps can never both be credited.
async function loadState(userId: string, mine: boolean) {
  const sql = getSql()
  await ensureSchema(sql)

  await sql`INSERT INTO pifix_pfx_mining (user_id) VALUES (${userId}) ON CONFLICT (user_id) DO NOTHING`

  let mined = false
  let reward = 0
  if (mine) {
    const rows = await sql`
      UPDATE pifix_pfx_mining
      SET total_pfx = total_pfx + mining_power,
          last_mined_at = now(),
          updated_at = now()
      WHERE user_id = ${userId}
        AND (last_mined_at IS NULL OR now() - last_mined_at >= make_interval(mins => ${MINING_COOLDOWN_MINUTES}::int))
      RETURNING mining_power::float8 AS reward
    `
    if (rows.length > 0) {
      mined = true
      reward = Number(rows[0].reward)
    }
  }

  const rows = await sql`
    SELECT total_pfx::float8 AS total_pfx,
           mining_power::float8 AS mining_power,
           (extract(epoch FROM last_mined_at) * 1000)::float8 AS last_mined_at,
           (extract(epoch FROM now()) * 1000)::float8 AS server_now
    FROM pifix_pfx_mining WHERE user_id = ${userId}
  `
  const row = rows[0]
  return {
    totalPfx: Number(row.total_pfx),
    miningPower: Number(row.mining_power),
    lastMinedAt: row.last_mined_at === null ? null : Number(row.last_mined_at),
    serverNow: Number(row.server_now),
    mined,
    reward,
  }
}

export async function GET(request: Request) {
  const resolved = await resolveUserId(request, new URL(request.url).searchParams.get("userId"))
  if (!resolved) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 })
  }
  const { userId, identity } = resolved
  const rateLimit = checkRateLimit(`pfx-mining:get:${userId}`, 60, 60_000)
  if (!rateLimit.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: rateLimitResponseHeaders(rateLimit) })
  }
  try {
    return NextResponse.json({ ...(await loadState(userId, false)), identity }, { headers: rateLimitResponseHeaders(rateLimit) })
  } catch (error) {
    console.error("[v0] pfx-mining GET error:", error)
    return NextResponse.json({ error: "Failed to load PFX mining state" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const resolved = await resolveUserId(request, body?.userId)
  const action = body?.action
  if (!resolved || (action !== "mine" && action !== "reset-timer")) {
    return NextResponse.json({ error: "userId and a valid action are required" }, { status: 400 })
  }
  const { userId, identity } = resolved

  // TEST MODE: Remove test mode before release.
  if (action === "reset-timer") {
    const token = bearerToken(request)
    const pi = token ? await verifyPiToken(token) : null
    if (!pi || pi.username !== MINING_TEST_USERNAME) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    try {
      const sql = getSql()
      await ensureSchema(sql)
      await sql`UPDATE pifix_pfx_mining SET last_mined_at = NULL, updated_at = now() WHERE user_id = ${userId}`
      return NextResponse.json({ ...(await loadState(userId, false)), identity })
    } catch (error) {
      console.error("[v0] pfx-mining reset-timer error:", error)
      return NextResponse.json({ error: "Failed to reset timer" }, { status: 500 })
    }
  }

  const rateLimit = checkRateLimit(`pfx-mining:post:${userId}`, 20, 60_000)
  if (!rateLimit.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: rateLimitResponseHeaders(rateLimit) })
  }
  try {
    return NextResponse.json({ ...(await loadState(userId, true)), identity }, { headers: rateLimitResponseHeaders(rateLimit) })
  } catch (error) {
    console.error("[v0] pfx-mining POST error:", error)
    return NextResponse.json({ error: "Failed to mine PFX" }, { status: 500 })
  }
}
