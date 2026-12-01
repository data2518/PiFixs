import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const CACHE_TTL_MS = 60_000
const REQUEST_TIMEOUT_MS = 5_000

type ExchangeId = "okx" | "gate" | "bitget" | "mexc"

interface PriceEntry {
  exchange: ExchangeId
  price: number | null
}

interface PricePayload {
  updatedAt: string
  prices: PriceEntry[]
}

let cache: { expiresAt: number; payload: PricePayload } | null = null

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS), cache: "no-store" })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

function toPrice(value: unknown): number | null {
  const n = typeof value === "string" || typeof value === "number" ? Number(value) : NaN
  return Number.isFinite(n) && n > 0 ? n : null
}

const FETCHERS: Record<ExchangeId, () => Promise<number | null>> = {
  okx: async () => {
    const data = (await getJson("https://www.okx.com/api/v5/market/ticker?instId=PI-USDT")) as {
      data?: { last?: string }[]
    }
    return toPrice(data.data?.[0]?.last)
  },
  gate: async () => {
    const data = (await getJson("https://api.gateio.ws/api/v4/spot/tickers?currency_pair=PI_USDT")) as {
      last?: string
    }[]
    return toPrice(data?.[0]?.last)
  },
  bitget: async () => {
    const data = (await getJson("https://api.bitget.com/api/v2/spot/market/tickers?symbol=PIUSDT")) as {
      data?: { lastPr?: string }[]
    }
    return toPrice(data.data?.[0]?.lastPr)
  },
  mexc: async () => {
    const data = (await getJson("https://api.mexc.com/api/v3/ticker/price?symbol=PIUSDT")) as { price?: string }
    return toPrice(data?.price)
  },
}

async function loadPrices(): Promise<PricePayload> {
  const ids = Object.keys(FETCHERS) as ExchangeId[]
  const results = await Promise.allSettled(ids.map((id) => FETCHERS[id]()))
  return {
    updatedAt: new Date().toISOString(),
    prices: ids.map((exchange, index) => {
      const result = results[index]
      return { exchange, price: result.status === "fulfilled" ? result.value : null }
    }),
  }
}

export async function GET() {
  const now = Date.now()
  if (cache && cache.expiresAt > now) {
    return NextResponse.json(cache.payload, { headers: { "Cache-Control": "public, max-age=60" } })
  }

  try {
    const payload = await loadPrices()
    cache = { expiresAt: now + CACHE_TTL_MS, payload }
    return NextResponse.json(payload, { headers: { "Cache-Control": "public, max-age=60" } })
  } catch {
    if (cache) return NextResponse.json(cache.payload)
    return NextResponse.json({ updatedAt: null, prices: [] })
  }
}
