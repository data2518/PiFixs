import { NextResponse } from "next/server";
import { getSql, ensureSchema } from "../../../lib/db";
import { checkRateLimit, rateLimitResponseHeaders } from "../../../lib/rate-limit";

export const dynamic = "force-dynamic"

function isValidUserId(userId: unknown): userId is string {
  return typeof userId === "string" && userId.length > 0 && userId.length <= 128
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")

  if (!isValidUserId(userId)) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 })
  }

  const rateLimit = checkRateLimit(`history:get:${userId}`, 60, 60_000)
  if (!rateLimit.success) {
    return NextResponse.json(
      { error: "Too many requests, please slow down" },
      { status: 429, headers: rateLimitResponseHeaders(rateLimit) },
    )
  }

  try {
    const sql = getSql()
    await ensureSchema(sql)

    const rows = await sql`
      SELECT id, sender, text, citations, created_at
      FROM pifix_messages
      WHERE profile_id = ${userId}
      ORDER BY created_at ASC
      LIMIT 200
    `

    return NextResponse.json({ messages: rows }, { headers: rateLimitResponseHeaders(rateLimit) })
  } catch (error) {
    console.error("[v0] history GET error:", error)
    return NextResponse.json({ error: "Failed to load history" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const userId = body?.userId
    const sender = body?.sender
    const text = typeof body?.text === "string" ? body.text.slice(0, 8000) : ""
    const citations = body?.citations

    if (!isValidUserId(userId) || (sender !== "user" && sender !== "ai") || !text) {
      return NextResponse.json({ error: "userId, sender, and text are required" }, { status: 400 })
    }

    const rateLimit = checkRateLimit(`history:post:${userId}`, 60, 60_000)
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: "Too many requests, please slow down" },
        { status: 429, headers: rateLimitResponseHeaders(rateLimit) },
      )
    }

    const sql = getSql()
    await ensureSchema(sql)

    await sql`
      INSERT INTO pifix_profiles (id)
      VALUES (${userId})
      ON CONFLICT (id) DO NOTHING
    `

    const inserted = await sql`
      INSERT INTO pifix_messages (profile_id, sender, text, citations)
      VALUES (${userId}, ${sender}, ${text}, ${citations ? JSON.stringify(citations) : null})
      RETURNING id, sender, text, citations, created_at
    `

    let points: number | null = null
    if (sender === "user") {
      const updated = await sql`
        UPDATE pifix_profiles
        SET points = points + 1, updated_at = now()
        WHERE id = ${userId}
        RETURNING points
      `
      points = updated[0]?.points ?? null
    }

    return NextResponse.json({ message: inserted[0], points }, { headers: rateLimitResponseHeaders(rateLimit) })
  } catch (error) {
    console.error("[v0] history POST error:", error)
    return NextResponse.json({ error: "Failed to save message" }, { status: 500 })
  }
}
