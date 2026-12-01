import { NextResponse } from "next/server"
import { getSql, ensureSchema } from "@/lib/db"
import { checkRateLimit, getClientIp, rateLimitResponseHeaders } from "@/lib/rate-limit"

export const dynamic = "force-dynamic"

function isValidUserId(userId: unknown): userId is string {
  return typeof userId === "string" && userId.length > 0 && userId.length <= 128
}

function isValidExperienceLevel(level: unknown): level is "beginner" | "advanced" {
  return level === "beginner" || level === "advanced"
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")

  if (!isValidUserId(userId)) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 })
  }

  const rateLimit = checkRateLimit(`profile:get:${userId}`, 60, 60_000)
  if (!rateLimit.success) {
    return NextResponse.json(
      { error: "Too many requests, please slow down" },
      { status: 429, headers: rateLimitResponseHeaders(rateLimit) },
    )
  }

  try {
    const sql = getSql()
    await ensureSchema(sql)

    await sql`
      INSERT INTO pifix_profiles (id)
      VALUES (${userId})
      ON CONFLICT (id) DO NOTHING
    `

    const rows = await sql`
      SELECT id, points, language, experience_level FROM pifix_profiles WHERE id = ${userId}
    `

    return NextResponse.json({ profile: rows[0] ?? null }, { headers: rateLimitResponseHeaders(rateLimit) })
  } catch (error) {
    console.error("[v0] profile GET error:", error)
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const userId = body?.userId
    const language = ["th", "en", "zh", "vi", "fil", "id", "ar", "hi", "ru"].includes(body?.language)
      ? (body.language as string)
      : undefined
    const experienceLevel = isValidExperienceLevel(body?.experienceLevel) ? body.experienceLevel : undefined

    if (!isValidUserId(userId)) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 })
    }

    const rateLimit = checkRateLimit(`profile:post:${userId}`, 20, 60_000)
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: "Too many requests, please slow down" },
        { status: 429, headers: rateLimitResponseHeaders(rateLimit) },
      )
    }

    const sql = getSql()
    await ensureSchema(sql)

    await sql`
      INSERT INTO pifix_profiles (id, language, experience_level)
      VALUES (${userId}, ${language ?? "th"}, ${experienceLevel ?? "beginner"})
      ON CONFLICT (id) DO UPDATE SET
        language = COALESCE(${language}, pifix_profiles.language),
        experience_level = COALESCE(${experienceLevel}, pifix_profiles.experience_level),
        updated_at = now()
    `

    const rows = await sql`
      SELECT id, points, language, experience_level FROM pifix_profiles WHERE id = ${userId}
    `

    return NextResponse.json({ profile: rows[0] ?? null }, { headers: rateLimitResponseHeaders(rateLimit) })
  } catch (error) {
    console.error("[v0] profile POST error:", error)
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 })
  }
}
