"use client"

import { Coins, Pickaxe, ShieldAlert, Users, Zap } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { AppLanguage, Language } from "@/lib/i18n"
import { t } from "@/lib/i18n"
import { DailyTipCard } from "@/components/pifix/learn/daily-tip-card"
import { AnimatedBalance } from "@/components/pifix/animated-balance"
import { LanguagePill } from "@/components/pifix/language-pill"
import { REFERRAL_TEAM, SESSION_DURATION_MS, getEffectiveRate, type MiningState } from "@/lib/mining"

interface MineScreenProps {
  language: Language
  state: MiningState
  now: number
  onStart: () => void
  syncStatus?: "synced" | "reconnecting"
  piConnected?: boolean
  onSelectLanguage: (language: AppLanguage) => void
}

const SYNC_TEXT: Record<Language, { synced: string; reconnecting: string; saved: string }> = {
  th: { synced: "ซิงค์แล้ว", reconnecting: "กำลังเชื่อมต่อใหม่...", saved: "จะบันทึกเมื่อเชื่อมต่อกลับมา" },
  en: { synced: "Synced", reconnecting: "Reconnecting...", saved: "Saved when connection is back" },
  vi: { synced: "Đã đồng bộ", reconnecting: "Đang kết nối lại...", saved: "Sẽ lưu khi có kết nối trở lại" },
}

const SIM_TEXT: Record<
  Language,
  {
    badge: string
    startLine1: string
    startLine2: string
    disclaimer: string
    balanceLabel: string
    unit: string
    perHour: string
    connected: string
    notConnected: string
  }
> = {
  th: {
    badge: "โหมดจำลอง",
    startLine1: "เริ่มขุด",
    startLine2: "(แนะนำขุด Pi เท่านั้น ไม่ใช่เหรียญจริง)",
    disclaimer:
      "นี่คือเครื่องจำลองเพื่อการเรียนรู้ รอบละ 24 ชั่วโมง การขุด Pi จริงทำได้เฉพาะในแอป Pi Network ทางการเท่านั้น",
    balanceLabel: "แต้มจำลองสะสม (ไม่ใช่ Pi จริง)",
    unit: "XP",
    perHour: "XP/ชม.",
    connected: "เชื่อมต่อ Pi Network แล้ว",
    notConnected: "ยังไม่ได้เชื่อมต่อ",
  },
  en: {
    badge: "Simulation",
    startLine1: "Start",
    startLine2: "(Practice only, not real coins)",
    disclaimer:
      "This is a 24-hour educational simulator. Real Pi mining only happens in the official Pi Network app.",
    balanceLabel: "Simulated points (not real Pi)",
    unit: "XP",
    perHour: "XP/h",
    connected: "Connected to Pi Network",
    notConnected: "Not connected",
  },
  vi: {
    badge: "Mô phỏng",
    startLine1: "Bắt đầu",
    startLine2: "(Chỉ để luyện tập, không phải xu thật)",
    disclaimer:
      "Đây là trình mô phỏng học tập 24 giờ. Việc khai thác Pi thật chỉ diễn ra trong ứng dụng Pi Network chính thức.",
    balanceLabel: "Điểm mô phỏng (không phải Pi thật)",
    unit: "XP",
    perHour: "XP/giờ",
    connected: "Đã kết nối Pi Network",
    notConnected: "Chưa kết nối",
  },
}

const RADIUS = 92
const STROKE = 10
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, "0")).join(":")
}

export function MineScreen({ language, state, now, onStart, piConnected = false, onSelectLanguage }: MineScreenProps) {
  const sim = SIM_TEXT[language]
  const { toast } = useToast()
  const isActive = state.active && state.endsAt !== null && state.startedAt !== null
  const remainingMs = isActive ? Math.max(0, state.endsAt! - now) : 0
  const elapsedFraction = isActive
    ? Math.min(1, Math.max(0, (now - state.startedAt!) / (state.endsAt! - state.startedAt!)))
    : 0
  const dashOffset = CIRCUMFERENCE * elapsedFraction
  const rate = getEffectiveRate(state, now)
  const isBoosted = isActive && state.boostMultiplier > 1
  const hasEndedSession = !state.active && state.startedAt !== null

  const handleMineClick = () => {
    if (isActive) {
      toast({ title: t(language, "mineInProgress") })
      return
    }
    onStart()
  }

  return (
    <div className="h-full flex flex-col">
      <header
        className="flex shrink-0 items-start justify-between gap-3 px-5 sm:px-6 pb-2"
        style={{ paddingTop: "calc(1.5rem + env(safe-area-inset-top))" }}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold font-ui text-[var(--pifix-ink)]">
              <span aria-hidden="true">⛏️ </span>
              {t(language, "mineHeroTitle")}
            </h1>
            <span
              className="whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold font-ui"
              style={{ backgroundColor: "#FEF3C7", color: "#78350F", borderColor: "#F59E0B" }}
            >
              {sim.badge}
            </span>
          </div>
          <p className="text-xs font-ui text-[var(--pifix-ink-faint)]">{t(language, "mineHeroSubtitle")}</p>
        </div>
        <LanguagePill language={language} onSelectLanguage={onSelectLanguage} />
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 pb-8 space-y-6">
        {/* Countdown ring — one of the three light sources, breathing on an
            8s cycle so it reads as ambient, 24h mining rather than a loud
            loading meter */}
        <div className="flex flex-col items-center pt-4">
          <div className="relative w-[220px] h-[220px]">
            {/* Outer ambient glow, ~40px blur, slow breathing */}
            <div
              className="absolute inset-6 rounded-full opacity-40 blur-2xl breathe-slow"
              style={{
                background:
                  "radial-gradient(circle, var(--pifix-neon-purple), var(--pifix-neon-blue) 60%, transparent 100%)",
                animationDuration: "8s",
              }}
              aria-hidden="true"
            />
            <svg viewBox="0 0 220 220" className="w-full h-full -rotate-90" aria-hidden="true">
              <defs>
                <linearGradient id="mineRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--pifix-neon-purple)" />
                  <stop offset="50%" stopColor="var(--pifix-neon-blue)" />
                  <stop offset="100%" stopColor="var(--pifix-neon-pink)" />
                </linearGradient>
              </defs>
              <circle cx="110" cy="110" r={RADIUS} fill="none" stroke="var(--pifix-glass-border)" strokeWidth={STROKE} />
              <circle
                cx="110"
                cy="110"
                r={RADIUS}
                fill="none"
                stroke="url(#mineRingGradient)"
                strokeWidth={STROKE}
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={isActive ? dashOffset : 0}
                className={isActive ? "neon-pulse" : ""}
                style={{ transition: "stroke-dashoffset 1s linear" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5">
              {/* Pickaxe chip: inner highlight (icon-chip-glossy) + outer purple glow ring */}
              <span
                className="icon-chip-glossy neon-glow-shadow-lg flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-blue)] ring-2 ring-[var(--pifix-neon-purple)]/40"
                style={{ boxShadow: "inset 0 1px 2px rgba(255,255,255,0.4), inset 0 -2px 6px rgba(0,0,0,0.25)" }}
              >
                <Pickaxe className="w-6 h-6 text-white" strokeWidth={1.75} aria-hidden="true" />
                <span className="sr-only">{t(language, "mineHeroTitle")}</span>
              </span>
              <span className="font-display text-3xl font-medium text-[var(--pifix-ink)] tabular-nums">
                {isActive
                  ? formatDuration(remainingMs)
                  : hasEndedSession
                    ? formatDuration(0)
                    : formatDuration(SESSION_DURATION_MS)}
              </span>
              <span className="text-xs font-ui text-[var(--pifix-ink-faint)]">{t(language, "mineTimeRemaining")}</span>
            </div>
          </div>

          <div className="neon-border glass-card mt-4 flex items-center gap-1.5 px-4 py-1.5 rounded-full">
            <Zap
              className="w-3.5 h-3.5 text-[var(--pifix-primary)]"
              strokeWidth={2}
              fill={isBoosted ? "var(--pifix-primary)" : "none"}
            />
            <span className="text-sm font-semibold font-ui text-[var(--pifix-primary)] tabular-nums">
              {(isActive ? rate : state.rate).toFixed(4)} {sim.perHour}
            </span>
          </div>

          {hasEndedSession && (
            <p className="mt-2 text-xs font-ui text-[var(--pifix-ink-faint)] text-center">
              {t(language, "mineSessionEnded")}
            </p>
          )}
        </div>

        {/* Primary action — the third light source: a gold breathing glow
            while boost is live */}
        <button
          type="button"
          onClick={handleMineClick}
          disabled={isActive}
          aria-disabled={isActive}
          className={`button-modern icon-chip-glossy w-full rounded-2xl bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] px-3 py-3 text-white font-ui neon-glow-shadow-lg ${
            isActive ? "opacity-70" : ""
          }`}
        >
          {isActive ? (
            <span className="block text-base font-bold">{t(language, "mineInProgress")}</span>
          ) : (
            <>
              <span className="block text-base font-bold leading-snug">{sim.startLine1}</span>
              <span className="block text-balance text-sm font-medium leading-snug">{sim.startLine2}</span>
            </>
          )}
        </button>

        <div
          role="note"
          className="flex items-start gap-2.5 rounded-2xl border p-3"
          style={{ backgroundColor: "#FEF9C3", color: "#713F12", borderColor: "#EAB308" }}
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <p className="text-sm font-medium font-ui leading-relaxed">{sim.disclaimer}</p>
        </div>

        <DailyTipCard language={language} showPassphraseReminder />

        {/* Balance card — the breathing π crystal, reused from Dashboard */}
        <div className="glass-card neon-glow-shadow rounded-[20px] p-4 flex items-center gap-3">
          <span className="crystal-breathe flex h-11 w-11 items-center justify-center flex-shrink-0">
            <Coins className="w-8 h-8 text-[var(--pifix-primary)]" strokeWidth={1.25} />
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-balance text-xs font-ui text-[var(--pifix-ink-faint)]">{sim.balanceLabel}</p>
            </div>
            <p className="font-display text-xl font-medium text-[var(--pifix-ink)] tabular-nums">
              <AnimatedBalance value={state.accumulatedBalance} /> {sim.unit}
            </p>
            <span role="status" className="mt-1 flex items-center gap-1.5 whitespace-nowrap text-xs font-ui text-[var(--pifix-ink-faint)]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: piConnected ? "#16A34A" : "#D97706" }}
                aria-hidden="true"
              />
              {piConnected ? sim.connected : sim.notConnected}
            </span>
          </div>
        </div>

        {/* Referral team */}
        <div className="glass-card neon-glow-shadow rounded-[20px] p-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="icon-chip-glossy w-9 h-9 rounded-[12px] bg-gradient-to-br from-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] flex items-center justify-center flex-shrink-0">
              <Users className="w-4 h-4 text-white" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold font-ui text-[var(--pifix-ink)]">
                {t(language, "mineReferralTitle")}
              </p>
              <p className="text-xs font-ui text-[var(--pifix-ink-faint)]">{t(language, "mineReferralSubtitle")}</p>
            </div>
          </div>
          <div className="space-y-2">
            {REFERRAL_TEAM.map((member) => (
              <div key={member.id} className="flex items-center gap-3 rounded-2xl bg-[var(--pifix-glass-bg)] px-3 py-2.5">
                <span className="w-9 h-9 rounded-full bg-[var(--pifix-primary-surface-strong)] flex items-center justify-center text-xs font-bold font-ui text-[var(--pifix-primary)] flex-shrink-0">
                  {member.initials}
                </span>
                <span className="flex-1 text-sm font-ui text-[var(--pifix-ink)] truncate">{member.name}</span>
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: member.active ? "var(--pifix-success)" : "var(--pifix-ink-subtle)" }}
                  aria-label={member.active ? "active" : "inactive"}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
