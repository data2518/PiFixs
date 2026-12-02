"use client"

import { ExternalLink } from "lucide-react"
import useSWR from "swr"
import type { Language } from "@/lib/i18n"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"

type ExchangeId = "kraken" | "okx" | "gate" | "bitget" | "mexc"

interface PriceResponse {
  updatedAt: string | null
  prices: { exchange: ExchangeId; price: number | null }[]
}

const EXCHANGES: { id: ExchangeId; name: string; href: string }[] = [
  { id: "kraken", name: "Kraken", href: "https://www.kraken.com/" },
  { id: "okx", name: "OKX", href: "https://www.okx.com/trade-spot/pi-usdt" },
  { id: "gate", name: "Gate.io", href: "https://www.gate.io/trade/PI_USDT" },
  { id: "bitget", name: "Bitget", href: "https://www.bitget.com/spot/PIUSDT" },
  { id: "mexc", name: "MEXC", href: "https://www.mexc.com/exchange/PI_USDT" },
]

const COPY: Record<
  Language,
  { title: string; disclaimer: string; open: string; unavailable: string; loading: string; updated: string }
> = {
  th: {
    title: "ราคา Pi วันนี้ (อ้างอิงตลาดแลกเปลี่ยน)",
    disclaimer: "ข้อมูลอ้างอิงเพื่อการศึกษาแนะนำการขุด Pi เท่านั้น ไม่ใช่คำแนะนำการลงทุน",
    open: "เปิดเว็บไซต์",
    unavailable: "ดูราคาที่ลิงก์",
    loading: "กำลังโหลด...",
    updated: "อัปเดตล่าสุด",
  },
  en: {
    title: "Pi price today (exchange reference)",
    disclaimer: "Reference information for education only. This is not investment advice.",
    open: "Open website",
    unavailable: "See price at link",
    loading: "Loading...",
    updated: "Last updated",
  },
  vi: {
    title: "Giá Pi hôm nay (tham khảo sàn giao dịch)",
    disclaimer: "Thông tin tham khảo chỉ nhằm mục đích giáo dục. Đây không phải lời khuyên đầu tư.",
    open: "Mở trang web",
    unavailable: "Xem giá tại liên kết",
    loading: "Đang tải...",
    updated: "Cập nhật lần cuối",
  },
}

async function fetchPrices(url: string): Promise<PriceResponse> {
  const res = await fetch(url)
  if (!res.ok) throw new Error("price request failed")
  return res.json()
}

interface PiPriceSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  language: Language
}

export function PiPriceSheet({ open, onOpenChange, language }: PiPriceSheetProps) {
  const copy = COPY[language] ?? COPY.en
  const { data, isLoading } = useSWR(open ? "/api/pi-prices" : null, fetchPrices, {
    dedupingInterval: 60_000,
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  })

  const priceFor = (id: ExchangeId) => data?.prices.find((entry) => entry.exchange === id)?.price ?? null
  const updated = data?.updatedAt ? new Date(data.updatedAt).toLocaleTimeString() : null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-[24px] px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <SheetHeader className="p-0 pt-2 text-left">
          <SheetTitle className="text-lg font-bold font-prompt text-[var(--pifix-title)]">{copy.title}</SheetTitle>
          <SheetDescription className="text-sm font-prompt leading-relaxed text-[var(--pifix-secondary)]">
            {copy.disclaimer}
          </SheetDescription>
        </SheetHeader>

        <ul className="mt-4 space-y-2">
          {EXCHANGES.map((exchange) => {
            const price = priceFor(exchange.id)
            return (
              <li key={exchange.id}>
                <a
                  href={exchange.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button-modern neon-border glass-card flex min-h-[52px] items-center justify-between gap-3 rounded-2xl px-4 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pifix-primary)]"
                >
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold font-prompt text-[var(--pifix-ink)]">
                      {exchange.name}
                    </span>
                    <span className="block text-sm font-prompt text-[var(--pifix-secondary)] tabular-nums">
                      {price !== null
                        ? `PI/USDT ${price.toLocaleString(undefined, { maximumFractionDigits: 6 })}`
                        : isLoading
                          ? copy.loading
                          : copy.unavailable}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-sm font-prompt font-medium text-[var(--pifix-primary)]">
                    {copy.open}
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </span>
                </a>
              </li>
            )
          })}
        </ul>

        {updated ? (
          <p className="mt-3 text-sm font-prompt text-[var(--pifix-secondary)]">
            {copy.updated}: {updated}
          </p>
        ) : null}
        <p className="mt-2 text-sm font-prompt font-medium text-[var(--pifix-secondary)]">{copy.disclaimer}</p>
      </SheetContent>
    </Sheet>
  )
}
