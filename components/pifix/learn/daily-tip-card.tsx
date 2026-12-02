"use client"

import { Lightbulb } from "lucide-react"
import type { Language } from "@/lib/i18n"
import { getTodaysTip, pick } from "@/lib/learn-content"

const TIP_TITLE: Record<Language, string> = {
  th: "เคล็ดลับ Pi ประจำวัน",
  en: "Daily Pi Tip",
  vi: "Mẹo Pi hằng ngày",
}

const PASSPHRASE_REMINDER: Record<Language, string> = {
  th: "เตือนความปลอดภัย: ห้ามแชร์ Passphrase 24 คำของคุณกับใครเด็ดขาด ไม่ว่าจะอ้างว่าเป็นทีมงานหรือฝ่ายสนับสนุนก็ตาม",
  en: "Safety reminder: never share your 24-word Passphrase with anyone, even if they claim to be staff or support.",
  vi: "Nhắc nhở an toàn: không bao giờ chia sẻ Passphrase 24 từ của bạn với bất kỳ ai, kể cả người tự nhận là nhân viên hay hỗ trợ.",
}

export function DailyTipCard({
  language,
  showPassphraseReminder = false,
}: {
  language: Language
  showPassphraseReminder?: boolean
}) {
  const tip = getTodaysTip()
  return (
    <section className="glass-card neon-glow-shadow flex items-start gap-3 rounded-[20px] p-4" aria-label={TIP_TITLE[language]}>
      <span className="icon-chip-glossy flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-blue)]">
        <Lightbulb className="h-4 w-4 text-white" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold font-ui text-[var(--pifix-ink)]">
          {TIP_TITLE[language]}
        </p>
        <p className="mt-1 text-sm font-ui leading-relaxed text-[var(--pifix-ink-faint)]">{pick(language, tip)}</p>
        {showPassphraseReminder && (
          <p className="mt-2 border-t border-[var(--pifix-glass-border)] pt-2 text-sm font-semibold font-ui leading-relaxed text-[var(--pifix-ink)]">
            {PASSPHRASE_REMINDER[language]}
          </p>
        )}
      </div>
    </section>
  )
}
