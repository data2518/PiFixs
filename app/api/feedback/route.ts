import { NextResponse } from "next/server"
import { getSql, ensureSchema } from "@/lib/db"
import { checkRateLimit, rateLimitResponseHeaders } from "@/lib/rate-limit"

export const dynamic = "force-dynamic"

const KINDS = ["up", "down", "unanswered"] as const

function isValidUserId(userId: unknown): userId is string {
  return typeof userId === "string" && userId.length > 0 && userId.length <= 128
}

// Stores 👍/👎 ratings and questions the assistant could not answer, so the
// knowledge base can be improved later. Text arrives already redacted by the
// client and is truncated again here.
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const userId = body?.userId
    const kind = body?.kind
    const question = typeof body?.question === "string" ? body.question.trim().slice(0, 500) : ""
    const answer = typeof body?.answer === "string" ? body.answer.trim().slice(0, 1500) : ""

    if (!isValidUserId(userId)) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 })
    }
    if (!KINDS.includes(kind)) {
      return NextResponse.json({ error: "Invalid feedback kind" }, { status: 400 })
    }
    if (!question) {
      return NextResponse.json({ error: "question is required" }, { status: 400 })
    }

    const rateLimit = checkRateLimit(`feedback:post:${userId}`, 30, 60_000)
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: "Too many requests, please try again in a minute" },
        { status: 429, headers: rateLimitResponseHeaders(rateLimit) },
      )
    }

    const sql = getSql()
    await ensureSchema(sql)

    await sql`
      INSERT INTO pifix_feedback (profile_id, kind, question, answer)
      VALUES (${userId}, ${kind}, ${question}, ${answer})
    `

    return NextResponse.json({ ok: true }, { headers: rateLimitResponseHeaders(rateLimit) })
  } catch (error) {
    console.error("[v0] feedback POST error:", error)
    return NextResponse.json({ error: "Failed to save feedback" }, { status: 500 })
  }
}
