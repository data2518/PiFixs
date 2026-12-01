"use client"

import {
  MessageCircle,
  User as UserIcon,
  Sparkles,
  ShieldCheck,
  LayoutGrid,
  GraduationCap,
  ClipboardCheck,
  ShieldAlert,
  Star,
  CalendarCheck,
  Check,
  Wrench,
  BadgeCheck,
  Layers,
  Server,
} from "lucide-react"
import type { AppLanguage, Language } from "@/lib/i18n"
import { t } from "@/lib/i18n"
import { APP_CONFIG } from "@/lib/app-config"
import type { Message } from "@/lib/types"
import type { MiningState } from "@/lib/mining"
import { GoodPioneerChecklist } from "@/components/pifix/good-pioneer-checklist"
import { LanguageToggle } from "@/components/pifix/language-toggle"
import { useLearningXp } from "@/hooks/use-learning-xp"

const CHIP_LABELS: Record<"learn" | "chat" | "kyc" | "scam", Record<Language, string>> = {
  learn: { th: "เรียนรู้", en: "Learn", vi: "Học" },
  chat: { th: "ถาม AI", en: "Ask AI", vi: "Hỏi AI" },
  kyc: { th: "KYC", en: "KYC", vi: "KYC" },
  scam: { th: "ป้องกันมิจฉาชีพ", en: "Scam protection", vi: "Chống lừa đảo" },
}

const XP_TEXT = {
  label: { th: "XP การเรียนรู้", en: "Learning XP", vi: "XP học tập" } as Record<Language, string>,
  checkIn: { th: "เช็กอินรายวัน", en: "Daily Check-in", vi: "Điểm danh hằng ngày" } as Record<Language, string>,
  checkedIn: { th: "เช็กอินแล้ววันนี้", en: "Checked in today", vi: "Đã điểm danh hôm nay" } as Record<Language, string>,
}

const TROUBLESHOOT_TITLE: Record<Language, string> = {
  th: "แก้ปัญหาด่วน",
  en: "Quick Troubleshoot",
  vi: "Khắc phục nhanh",
}

const TROUBLESHOOT_ITEMS: {
  id: string
  icon: typeof BadgeCheck
  label: Record<Language, string>
  query: Record<Language, string>
}[] = [
  {
    id: "kyc",
    icon: BadgeCheck,
    label: { th: "KYC", en: "KYC", vi: "KYC" },
    query: {
      th: "KYC ของฉันขึ้นสถานะรอดำเนินการ ควรตรวจสอบอะไรบ้าง",
      en: "My KYC is pending. What should I check?",
      vi: "KYC của tôi đang chờ xử lý, tôi nên kiểm tra gì?",
    },
  },
  {
    id: "mainnet",
    icon: Layers,
    label: { th: "Mainnet", en: "Mainnet", vi: "Mainnet" },
    query: {
      th: "ฉันติดอยู่ที่ขั้นตอนที่ 9 ของ Mainnet checklist ควรทำอย่างไร",
      en: "I'm stuck at step 9 of the Mainnet checklist. What can I do?",
      vi: "Tôi bị kẹt ở bước 9 của Mainnet checklist, tôi nên làm gì?",
    },
  },
  {
    id: "node",
    icon: Server,
    label: { th: "Node ซิงค์", en: "Node Sync", vi: "Node đồng bộ" },
    query: {
      th: "Pi Node ของฉันไม่ซิงค์ ควรตรวจสอบอะไรบ้าง",
      en: "My Pi Node is not syncing. What can I check?",
      vi: "Pi Node của tôi không đồng bộ, tôi nên kiểm tra gì?",
    },
  },
]

const LEARN_CARD_SUBTITLE: Record<Language, string> = {
  th: "บทเรียน แบบทดสอบ และเหรียญตรา",
  en: "Lessons, quizzes and badges",
  vi: "Bài học, câu đố và huy hiệu",
}

const CHIP_CLASS =
  "button-modern neon-border glass-card flex min-h-[48px] min-w-0 items-center gap-2 overflow-hidden whitespace-nowrap rounded-full px-3 py-2.5 text-left transition-transform duration-150 hover:-translate-y-0.5 hover:scale-[1.03] active:translate-y-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pifix-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--pifix-bg)]"

interface DashboardScreenProps {
  onOpenLearn: () => void
  onOpenKyc: () => void
  onOpenScamLearn: () => void
  language: Language
  balance?: number
  miningState?: MiningState
  miningNow?: number
  recentMessages: Message[]
  onQuickAction: (query: string) => void
  onOpenChat: () => void
  onOpenHistory: () => void
  onOpenMine?: () => void
  onSelectLanguage: (language: AppLanguage) => void
  onOpenProfile: () => void
  kycVerified?: boolean
}

export function DashboardScreen({
  language,
  recentMessages,
  onQuickAction,
  onOpenChat,
  onOpenHistory,
  onSelectLanguage,
  onOpenProfile,
  onOpenLearn,
  onOpenKyc,
  onOpenScamLearn,
  kycVerified = false,
}: DashboardScreenProps) {
  const xp = useLearningXp()
  const chips = [
    { id: "learn", icon: GraduationCap, onClick: onOpenLearn },
    { id: "chat", icon: MessageCircle, onClick: onOpenChat },
    { id: "kyc", icon: ClipboardCheck, onClick: onOpenKyc },
    { id: "scam", icon: ShieldAlert, onClick: onOpenScamLearn },
  ] as const

  function openDappsHub() {
    window.open("https://minepi.com/blog/tag/pi-app-studio/", "_blank", "noopener,noreferrer")
  }

  return (
    <div className="h-full flex flex-col">
      <header className="shrink-0 px-4 sm:px-6 pt-6 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/pifix-robot.svg"
            alt={APP_CONFIG.TITLE}
            className="h-11 w-11 shrink-0 rounded-xl"
            draggable={false}
          />
          <div className="min-w-0">
            <p className="text-sm font-prompt text-[var(--pifix-ink-faint)]">{t(language, "greeting")}</p>
            <h1 className="text-2xl font-bold font-prompt text-[var(--pifix-ink)] tracking-tight">
              {APP_CONFIG.NAME}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <LanguageToggle language={language} onSelect={onSelectLanguage} size="compact" />

          <button
            onClick={onOpenProfile}
            aria-label={t(language, "tabProfile")}
            className="button-modern icon-chip-glossy relative h-11 w-11 rounded-2xl bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] flex items-center justify-center"
          >
            <UserIcon className="w-5 h-5 text-white" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      <div className="scrollbar-hide flex-1 min-h-0 overflow-x-hidden overflow-y-auto px-4 sm:px-6 pt-2 pb-24 space-y-4">
        <div className="neon-border glass-card-strong neon-glow-shadow-lg rounded-[24px] p-4 space-y-4 relative overflow-hidden">
          <div className="relative flex items-start gap-3.5">
            <span className="aether-core breathe-slow relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--pifix-bg)]">
              <span className="icon-chip-glossy flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-gold-bright)]">
                <Sparkles className="h-4.5 w-4.5 text-white" strokeWidth={1.75} />
              </span>
            </span>
            <div className="flex-1 min-w-0 pt-0.5">
              <p className="text-[10px] font-ui font-medium uppercase tracking-[0.14em] text-[var(--pifix-ink-faint)]">
                Aether
              </p>
              <p className="text-sm font-ui text-[var(--pifix-ink)] leading-snug text-pretty">
                {t(language, "aiGreetingMessage")}
              </p>
            </div>
          </div>

          <div className="space-y-3 rounded-[20px] bg-[var(--pifix-glass-bg)] p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--pifix-primary-surface)]">
                <Star className="h-7 w-7 text-[var(--pifix-primary)]" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="whitespace-nowrap text-[11px] font-ui font-medium uppercase tracking-[0.12em] text-[var(--pifix-ink-faint)]">
                  {XP_TEXT.label[language]}
                </p>
                <p className="flex items-baseline gap-1.5 whitespace-nowrap font-display font-medium leading-tight text-[var(--pifix-ink)] tabular-nums text-[clamp(24px,7vw,32px)]">
                  <span>{xp.total.toLocaleString("en-US")}</span>
                  <span className="text-[0.5em] font-semibold text-[var(--pifix-primary)]">XP</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={xp.checkIn}
              disabled={xp.checkedInToday}
              className="button-modern flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-pink)] px-4 text-[14px] font-semibold font-prompt text-white transition-all duration-150 active:scale-[0.98] disabled:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pifix-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--pifix-bg)]"
            >
              {xp.checkedInToday ? (
                <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <CalendarCheck className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              )}
              <span>{xp.checkedInToday ? XP_TEXT.checkedIn[language] : XP_TEXT.checkIn[language]}</span>
            </button>
          </div>

          <nav aria-label={t(language, "mainActionsLabel")} className="grid grid-cols-2 gap-2.5">
            {chips.map((chip) => {
              const Icon = chip.icon
              return (
                <button key={chip.id} type="button" onClick={chip.onClick} className={CHIP_CLASS}>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--pifix-primary-surface)]">
                    <Icon className="h-4 w-4 text-[var(--pifix-primary)]" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 overflow-hidden whitespace-nowrap text-[clamp(13px,3.6vw,14px)] font-prompt font-medium leading-[1.4] text-[var(--pifix-ink)]">
                    {CHIP_LABELS[chip.id][language]}
                  </span>
                </button>
              )
            })}
          </nav>
        </div>

        <section className="glass-card neon-glow-shadow space-y-3 rounded-[24px] p-4" aria-labelledby="quick-troubleshoot">
          <div className="flex items-center gap-2.5">
            <span className="icon-chip-glossy flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-pink)]">
              <Wrench className="h-5 w-5 text-white" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h2
              id="quick-troubleshoot"
              className="whitespace-nowrap text-sm font-semibold font-ui text-[var(--pifix-ink)]"
            >
              {TROUBLESHOOT_TITLE[language]}
            </h2>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {TROUBLESHOOT_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onQuickAction(item.query[language])}
                  className="button-modern neon-border flex min-h-[48px] min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-full bg-[var(--pifix-glass-bg)] px-2 py-2.5 transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pifix-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--pifix-bg)]"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[var(--pifix-primary)]" strokeWidth={1.75} aria-hidden="true" />
                  <span className="whitespace-nowrap text-[13px] font-prompt font-medium leading-[1.4] text-[var(--pifix-ink)]">
                    {item.label[language]}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <GoodPioneerChecklist language={language} />

        <section className="space-y-3">
          <p className="text-sm font-semibold font-prompt text-[var(--pifix-ink)]">{t(language, "mainActionsLabel")}</p>
          <div className="grid grid-cols-2 gap-3.5">
            <button
              onClick={onOpenLearn}
              className="button-modern neon-border glass-card-strong neon-glow-shadow-lg group col-span-2 flex items-center gap-3.5 rounded-[24px] p-5 text-left transition-transform duration-200 hover:-translate-y-1"
            >
              <span className="icon-chip-glossy flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)]">
                <GraduationCap className="h-7 w-7 text-white" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-base font-bold font-prompt text-[var(--pifix-ink)]">{t(language, "tabLearn")}</p>
                <p className="text-xs font-prompt text-[var(--pifix-ink-faint)]">{LEARN_CARD_SUBTITLE[language]}</p>
              </div>
            </button>

            <button
              onClick={onOpenProfile}
              className="button-modern glass-card neon-glow-shadow group flex min-h-[132px] flex-col items-start justify-between gap-3 rounded-[22px] p-4 transition-transform duration-200 hover:-translate-y-1"
            >
              <span className="relative flex h-11 w-11 items-center justify-center">
                <span className="icon-chip-glossy flex h-11 w-11 items-center justify-center rounded-[14px] bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600">
                  <ShieldCheck className="w-5 h-5 text-white" strokeWidth={1.75} />
                </span>
                {kycVerified && (
                  <span
                    className="verified-glow absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-emerald-400"
                    aria-hidden="true"
                  />
                )}
              </span>
              <div className="text-left">
                <p className="text-sm font-semibold font-ui text-[var(--pifix-ink)] leading-snug">
                  {t(language, "bentoKycTitle")}
                </p>
                <p
                  className={`text-[11px] font-ui mt-0.5 ${
                    kycVerified ? "text-emerald-400" : "text-[var(--pifix-ink-faint)]"
                  }`}
                >
                  {kycVerified ? t(language, "bentoKycVerified") : t(language, "bentoKycPending")}
                </p>
              </div>
            </button>

            <button
              onClick={openDappsHub}
              className="button-modern glass-card neon-glow-shadow group flex min-h-[132px] flex-col items-start justify-between gap-3 rounded-[22px] p-4 transition-transform duration-200 hover:-translate-y-1"
            >
              <span className="relative flex h-11 w-11 items-center justify-center" aria-hidden="true">
                <span className="absolute h-1.5 w-1.5 rounded-full bg-[var(--pifix-neon-pink)] breathe-gentle" style={{ top: 2, left: 6 }} />
                <span className="absolute h-1 w-1 rounded-full bg-[var(--pifix-neon-blue)] breathe-gentle" style={{ top: 4, right: 2, animationDelay: "0.8s" }} />
                <span className="absolute h-1 w-1 rounded-full bg-[var(--pifix-gold-bright)] breathe-gentle" style={{ bottom: 6, left: 2, animationDelay: "1.6s" }} />
                <LayoutGrid className="w-6 h-6 text-[var(--pifix-neon-pink)]" strokeWidth={1.5} />
              </span>
              <div className="text-left">
                <p className="text-sm font-semibold font-ui text-[var(--pifix-ink)] leading-snug">
                  {t(language, "bentoDappsTitle")}
                </p>
                <p className="text-[11px] font-ui text-[var(--pifix-ink-faint)] mt-0.5">
                  {t(language, "bentoDappsSubtitle")}
                </p>
              </div>
            </button>
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold font-prompt text-[var(--pifix-ink)]">{t(language, "recentActivity")}</p>
            <button onClick={onOpenHistory} className="text-xs font-prompt font-medium text-[var(--pifix-primary)]">
              {t(language, "viewAll")}
            </button>
          </div>
          {recentMessages.length > 0 ? (
            <div className="space-y-2.5">
              {recentMessages.map((message) => (
                <button
                  key={message.id}
                  onClick={onOpenHistory}
                  className="button-modern glass-card w-full text-left rounded-[20px] p-4 flex items-start gap-3"
                >
                  <span className="icon-chip-glossy flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pifix-neon-blue)] to-[var(--pifix-neon-purple)] mt-0.5">
                    <MessageCircle className="w-4 h-4 text-white" strokeWidth={1.75} />
                  </span>
                  <p className="text-sm font-prompt text-[var(--pifix-ink-muted)] line-clamp-2">{message.text}</p>
                </button>
              ))}
            </div>
          ) : (
            <button
              onClick={onOpenChat}
              className="button-modern glass-card w-full rounded-[20px] border border-dashed border-[var(--pifix-glass-border)] p-5 flex flex-col items-center justify-center text-center gap-2"
            >
              <span className="icon-chip-glossy flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-blue)]">
                <MessageCircle className="w-5 h-5 text-white" strokeWidth={1.75} />
              </span>
              <p className="text-sm font-prompt text-[var(--pifix-ink-faint)]">{t(language, "noRecentActivity")}</p>
            </button>
          )}
        </section>
      </div>
    </div>
  )
}
