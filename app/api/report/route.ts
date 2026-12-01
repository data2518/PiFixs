import { NextResponse } from "next/server"
import { getSql, ensureSchema } from "@/lib/db"
import { checkRateLimit, rateLimitResponseHeaders } from "@/lib/rate-limit"

export const dynamic = "force-dynamic"

function isValidUserId(userId: unknown): userId is string {
  return typeof userId === "string" && userId.length > 0 && userId.length <= 128
}

// Powers the /report command: saves a Pioneer-submitted issue report to
// the database so it can be triaged later, and hands back a ticket id the
// chat UI can show as a confirmation.
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const userId = body?.userId
    const message = typeof body?.message === "string" ? body.message.trim().slice(0, 2000) : ""

    if (!isValidUserId(userId)) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 })
    }
    if (!message) {
      return NextResponse.json({ error: "Report message is required" }, { status: 400 })
    }

    // Reports are lower-frequency and more abuse-sensitive (free text,
    // persisted indefinitely) than profile/history reads, so this gets a
    // tighter window than the other routes.
    const rateLimit = checkRateLimit(`report:post:${userId}`, 5, 60_000)
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: "Too many reports submitted, please try again in a minute" },
        { status: 429, headers: rateLimitResponseHeaders(rateLimit) },
      )
    }

    const sql = getSql()
    await ensureSchema(sql)

    const inserted = await sql`
      INSERT INTO pifix_reports (profile_id, message)
      VALUES (${userId}, ${message})
      RETURNING id, created_at
    `

    return NextResponse.json(
      { ticketId: String(inserted[0].id), createdAt: inserted[0].created_at },
      { headers: rateLimitResponseHeaders(rateLimit) },
    )
  } catch (error) {
    console.error("[v0] report POST error:", error)
    return NextResponse.json({ error: "Failed to save report" }, { status: 500 })
  }
}
