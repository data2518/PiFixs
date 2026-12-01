import { NextResponse } from "next/server"
import { bearerToken, verifyPiToken } from "@/lib/pi-identity"

export async function GET(request: Request) {
  const token = bearerToken(request)
  if (!token) return NextResponse.json({ username: null }, { status: 200 })
  const identity = await verifyPiToken(token)
  return NextResponse.json({ username: identity?.username || null }, { status: 200 })
}
