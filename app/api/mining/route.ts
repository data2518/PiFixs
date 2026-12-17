import { NextResponse } from "next/server"
import { getSql, ensureSchema } from "@/lib/db"
import { checkRateLimit, rateLimitResponseHeaders } from "@/lib/rate-limit"
import { bearerToken, verifyPiToken } from "@/lib/pi-identity"

export const dynamic = "force-dynamic"

function isValidUserId(userId: unknown): userId is string {
  return typeof userId === "string" && userId.length > 0 && userId.length <= 128
}

// A verified Pi uid always wins over the client-supplied id, so the same
// Pioneer reaches the same record from every device.
async function resolveUserId(
  request: Request,
  fallback: unknown
): Promise<{ userId: string; identity: "pi" | "device" } | null> {
  const token = bearerToken(request)
  if (token) {
    const pi = await verifyPiToken(token)
    if (pi) return { userId: `pi:${pi.uid}`, identity: "pi" }
  }
  return isValidUserId(fallback) ? { userId: fallback, identity: "device" } : null
}

// All time comparisons run in SQL with the database clock, so a device clock
// can never move mineStart or settle a cycle early.
async function loadLedger(userId: string, start: boolean) {
  const sql = getSql()
  await ensureSchema(sql)

  await sql`INSERT INTO pifix_mining (user_id) VALUES (${userId}) ON CONFLICT (user_id) DO NOTHING`

  // Settle one finished cycle (atomic; a repeat call matches no row).
  await sql`
    UPDATE pifix_mining
    SET balance = balance + 75.5016,
        cycles = cycles + 1,
        last_settled = mine_start + interval '24 hours',
        mine_start = NULL,
        updated_at = now()
    WHERE user_id = ${userId}
      AND mine_start IS NOT NULL
      AND now() - mine_start >= interval '24 hours'
  `

  if (start) {
    await sql`
      UPDATE pifix_mining SET mine_start = now(), updated_at = now()
      WHERE user_id = ${userId} AND mine_start IS NULL
    `
  }

  const rows = await sql`
    SELECT balance::float8 AS balance,
           (extract(epoch FROM mine_start) * 1000)::float8 AS mine_start,
           (extract(epoch FROM last_settled) * 1000)::float8 AS last_settled,
           cycles,
           (extract(epoch FROM now()) * 1000)::float8 AS server_now
    FROM pifix_mining WHERE user_id = ${userId}
  `
  const row = rows[0]
  return {
    totalBalance: Number(row.balance),
    mineStart: row.mine_start === null ? null : Number(row.mine_start),
    lastSettled: row.last_settled === null ? null : Number(row.last_settled),
    sessionCount: Number(row.cycles),
    serverNow: Number(row.server_now),
  }
}

export async function GET(request: Request) {
  const resolved = await resolveUserId(
    request,
    new URL(request.url).searchParams.get("userId")
  )
  if (!resolved) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 })
  }
  const { userId, identity } = resolved
  const rateLimit = checkRateLimit(`mining:get:${userId}`, 60, 60_000)
  if (!rateLimit.success) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: rateLimitResponseHeaders(rateLimit) }
    )
  }
  try {
    return NextResponse.json(
      { ...(await loadLedger(userId, false)), identity },
      { headers: rateLimitResponseHeaders(rateLimit) }
    )
  } catch (error) {
    console.error("[v0] mining GET error:", error)
    return NextResponse.json(
      {
        totalBalance: 0,
        mineStart: null,
        lastSettled: null,
        sessionCount: 0,
        serverNow: Date.now(),
        identity,
        fallback: true,
      },
      { headers: rateLimitResponseHeaders(rateLimit) }
    )
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const resolved = await resolveUserId(request, body?.userId)
  if (!resolved || body?.action !== "start") {
    return NextResponse.json(
      { error: "userId and action 'start' are required" },
      { status: 400 }
    )
  }
  const { userId, identity } = resolved
  const rateLimit = checkRateLimit(`mining:post:${userId}`, 20, 60_000)
  if (!rateLimit.success) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: rateLimitResponseHeaders(rateLimit) }
    )
  }
  try {
    return NextResponse.json(
      { ...(await loadLedger(userId, true)), identity },
      { headers: rateLimitResponseHeaders(rateLimit) }
    )
  } catch (error) {
    console.error("[v0] mining POST error:", error)
    const now = Date.now()
    return NextResponse.json(
      {
        totalBalance: 0,
        mineStart: now,
        lastSettled: null,
        sessionCount: 0,
        serverNow: now,
        identity,
        fallback: true,
      },
      { headers: rateLimitResponseHeaders(rateLimit) }
    )
  }
}
