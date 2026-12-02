"use client"

import { BookOpen, ExternalLink } from "lucide-react"
import type { Language } from "@/lib/i18n"
import type { CategoryId } from "@/lib/learn-content"

interface Topic {
  id: string
  pattern: RegExp
  official: { label: { th: string; en: string }; href: string }
  guide: { label: { th: string; en: string }; category: CategoryId }
}

const TOPICS: Topic[] = [
  {
    id: "kyc",
    pattern: /kyc|ยืนยันตัวตน|xác minh/i,
    official: { label: { th: "คำถามที่พบบ่อย Pi", en: "Pi official FAQ" }, href: "https://minepi.com/faq" },
    guide: { label: { th: "คู่มือ: KYC อย่างปลอดภัย", en: "Guide: Safe KYC steps" }, category: "security" },
  },
  {
    id: "passphrase",
    pattern: /passphrase|พาสเฟรส|รหัส 24|24[- ]word/i,
    official: { label: { th: "ศูนย์ความปลอดภัย Pi", en: "Pi Safety Center" }, href: "https://minepi.com/safety-center" },
    guide: { label: { th: "คู่มือ: ปกป้อง Passphrase", en: "Guide: Protect your Passphrase" }, category: "security" },
  },
  {
    id: "scam",
    pattern: /scam|phish|มิจฉาชีพ|สแกม|lừa đảo/i,
    official: { label: { th: "ศูนย์ความปลอดภัย Pi", en: "Pi Safety Center" }, href: "https://minepi.com/safety-center" },
    guide: { label: { th: "คู่มือ: รู้ทันมิจฉาชีพ", en: "Guide: Spot scams" }, category: "scams" },
  },
  {
    id: "mainnet",
    pattern: /mainnet|เมนเน็ต|checklist|เช็กลิสต์|node|โหนด/i,
    official: { label: { th: "บล็อก Pi อย่างเป็นทางการ", en: "Official Pi blog" }, href: "https://minepi.com/blog" },
    guide: { label: { th: "คู่มือ: Mainnet ทีละขั้น", en: "Guide: Mainnet step by step" }, category: "mainnet" },
  },
  {
    id: "mining",
    pattern: /mining|mine|ขุด|đào/i,
    official: { label: { th: "คำถามที่พบบ่อย Pi", en: "Pi official FAQ" }, href: "https://minepi.com/faq" },
    guide: { label: { th: "คู่มือ: การขุด Pi", en: "Guide: Mining Pi" }, category: "mining" },
  },
]

interface ResponseLinksProps {
  text: string
  language: Language
  onOpenGuide: (category: CategoryId) => void
}

export function ResponseLinks({ text, language, onOpenGuide }: ResponseLinksProps) {
  const topic = TOPICS.find((candidate) => candidate.pattern.test(text))
  if (!topic) return null
  const th = language === "th"

  return (
    <div className="mt-2.5 flex flex-wrap gap-2 border-t border-[rgb(var(--pifix-primary-rgb)/0.15)] pt-2.5">
      <a
        href={topic.official.href}
        target="_blank"
        rel="noopener noreferrer"
        className="button-modern inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[var(--pifix-primary-surface)] px-3.5 text-sm font-semibold font-prompt text-[var(--pifix-primary)]"
      >
        <ExternalLink className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        {th ? topic.official.label.th : topic.official.label.en}
      </a>
      <button
        type="button"
        onClick={() => onOpenGuide(topic.guide.category)}
        className="button-modern inline-flex min-h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-pink)] px-3.5 text-sm font-semibold font-prompt text-white"
      >
        <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        {th ? topic.guide.label.th : topic.guide.label.en}
      </button>
    </div>
  )
}
