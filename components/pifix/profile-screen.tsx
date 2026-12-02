"use client"

import { useEffect, useRef, useState } from "react"
import {
  RotateCcw,
  Trophy,
  MessageSquare,
  Info,
  FileText,
  HelpCircle,
  Users,
  FileCheck,
  Rocket,
  ChevronRight,
  ArrowLeft,
  ExternalLink,
  Sun,
  Moon,
  Monitor,
  Globe,
  Newspaper,
  ShieldCheck,
  Server,
  BadgeCheck,
  Smartphone,
  Sprout,
  GraduationCap,
  Bot,
  Sparkles,
  Pickaxe,
  ClipboardCheck,
  ShieldAlert,
  LineChart,
} from "lucide-react"
import { PiPriceSheet } from "@/components/pifix/pi-price-sheet"
import useSWR from "swr"
import { isLessonPassed, useLearnProgress } from "@/hooks/use-learn-progress"
import { useLearningXp } from "@/hooks/use-learning-xp"
import { LESSONS } from "@/lib/learn-content"
import { LanguageToggle } from "@/components/pifix/language-toggle"
import type { AppLanguage, Language } from "@/lib/i18n"
import { t } from "@/lib/i18n"
import { APP_CONFIG } from "@/lib/app-config"
import { useTheme } from "@/hooks/use-theme"
import type { ThemeMode } from "@/lib/theme"
import { resetStats, useProfileStats } from "@/lib/profile-store"
import { toast } from "@/hooks/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(value)
  const displayRef = useRef(value)

  useEffect(() => {
    const from = displayRef.current
    if (from === value) return
    const start = performance.now()
    const duration = 700
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = Math.round(from + (value - from) * eased)
      displayRef.current = next
      setDisplay(next)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value])

  return <>{display}</>
}

// Primary links — the 6 most-used official destinations, shown as a premium
// 2-column gradient-icon grid.
const PRIMARY_LINKS = [
  {
    key: "linkHome" as const,
    href: "https://minepi.com/",
    icon: Globe,
    gradient: "from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-blue)]",
  },
  {
    key: "linkBlog" as const,
    href: "https://minepi.com/blog/",
    icon: Newspaper,
    gradient: "from-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)]",
  },
  {
    key: "linkWhitepaper" as const,
    href: "https://minepi.com/white-paper/",
    icon: FileText,
    gradient: "from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-pink)]",
  },
  {
    key: "linkKyb" as const,
    href: "https://minepi.com/kyb-list/",
    icon: FileCheck,
    gradient: "from-sky-400 via-blue-500 to-indigo-600",
  },
  {
    key: "linkPiBrowser" as const,
    href: "https://minepi.com/blog/tag/pi-browser/",
    icon: Smartphone,
    gradient: "from-violet-500 via-purple-500 to-fuchsia-600",
  },
  {
    key: "linkSupportFaq" as const,
    href: "https://minepi.com/faq/",
    icon: HelpCircle,
    gradient: "from-emerald-400 via-teal-500 to-cyan-600",
  },
]

// Secondary links — additional official/legal resources, shown as a compact
// list below the primary grid so nothing is lost.
const MORE_LINKS = [
  {
    key: "linkSafetyCenter" as const,
    href: "https://minepi.com/safety-center/",
    icon: ShieldCheck,
    gradient: "from-emerald-400 via-teal-500 to-cyan-600",
  },
  {
    key: "linkNodePortal" as const,
    href: "https://node.minepi.com/",
    icon: Server,
    gradient: "from-pink-500 via-rose-500 to-fuchsia-600",
  },
  {
    key: "linkCodeOfConduct" as const,
    href: "https://minepi.com/code-of-conduct/",
    icon: Users,
    gradient: "from-[var(--pifix-neon-blue)] to-[var(--pifix-neon-purple)]",
  },
  {
    key: "linkTerms" as const,
    href: "https://minepi.com/terms-of-service/",
    icon: FileCheck,
    gradient: "from-[var(--pifix-neon-pink)] to-[var(--pifix-neon-purple)]",
  },
  {
    key: "linkAppStudio" as const,
    href: "https://minepi.com/blog/tag/pi-app-studio/",
    icon: Rocket,
    gradient: "from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)]",
  },
]

const MENU_LINKS = [...PRIMARY_LINKS, ...MORE_LINKS]

const BANNER_CHIP_LABELS: Record<"learn" | "mine" | "kyc" | "scam" | "price", Record<Language, string>> = {
  price: { th: "ราคา Pi วันนี้", en: "Pi price today", vi: "Giá Pi hôm nay" },
  learn: { th: "เรียนรู้", en: "Learn", vi: "Học" },
  mine: { th: "ขุด Pi", en: "Mine Pi", vi: "Đào Pi" },
  kyc: { th: "KYC", en: "KYC", vi: "KYC" },
  scam: { th: "ป้องกันมิจฉาชีพ", en: "Scam protection", vi: "Chống lừa đảo" },
}

const BANNER_CHIP_CLASS =
  "button-modern glass-card inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs font-prompt font-semibold text-[var(--pifix-ink)] transition-transform duration-200 hover:-translate-y-0.5 active:scale-95 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pifix-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"

const BADGE_TAG_LABELS = {
  builder: "Community Builder",
  guardian: "Security Guardian",
  newbie: "Newbie",
} as const

interface ProfileScreenProps {
  language: Language
  onOpenChatHistory: () => void
  onSelectLanguage: (language: AppLanguage) => void
  experienceLevel: "beginner" | "advanced"
  onSetExperienceLevel: (level: "beginner" | "advanced") => void
  onOpenLearn?: () => void
  onOpenMine?: () => void
  onOpenKyc?: () => void
  onOpenScamLearn?: () => void
  isAuthenticated?: boolean
  piAccessToken?: string | null
}

const PROFILE_COPY: Record<
  Language,
  { guest: string; connected: string; notConnected: string; progress: string; lessons: string; xp: string; avatar: string }
> = {
  th: {
    guest: "Guest Pioneer",
    connected: "เชื่อมต่อกับ Pi Network แล้ว",
    notConnected: "ยังไม่ได้เชื่อมต่อ",
    progress: "ความก้าวหน้าการเรียนรู้",
    lessons: "เรียนจบ",
    xp: "XP",
    avatar: "รูปโปรไฟล์ Pioneer",
  },
  en: {
    guest: "Guest Pioneer",
    connected: "Connected to Pi Network",
    notConnected: "Not connected",
    progress: "Learning Progress",
    lessons: "Completed",
    xp: "XP",
    avatar: "Pioneer avatar",
  },
  vi: {
    guest: "Guest Pioneer",
    connected: "Đã kết nối với Pi Network",
    notConnected: "Chưa kết nối",
    progress: "Tiến độ học tập",
    lessons: "Đã hoàn thành",
    xp: "XP",
    avatar: "Ảnh đại diện Pioneer",
  },
}

async function fetchPiUsername([, token]: [string, string]): Promise<string | null> {
  const res = await fetch("/api/pi-me", { headers: { Authorization: `Bearer ${token}` } })
  if (!res.ok) return null
  const data = (await res.json()) as { username?: string | null }
  return data.username ?? null
}

export function ProfileScreen({
  language,
  onOpenChatHistory,
  onSelectLanguage,
  experienceLevel,
  onSetExperienceLevel,
  onOpenLearn,
  onOpenMine,
  onOpenKyc,
  onOpenScamLearn,
  isAuthenticated = false,
  piAccessToken = null,
}: ProfileScreenProps) {
  const th = language === "th"
  const copy = PROFILE_COPY[language] ?? PROFILE_COPY.en
  const { total: totalXp } = useLearningXp()
  const { data: piUsername } = useSWR(piAccessToken ? ["pi-username", piAccessToken] : null, fetchPiUsername, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  })
  const { points, messages: messageCount, entries } = useProfileStats()
  const { progress: learnProgress } = useLearnProgress()
  const topBadge = (["builder", "guardian", "newbie"] as const).find((id) => learnProgress.badges.includes(id))
  const lessonsDone = LESSONS.filter((lesson) => isLessonPassed(learnProgress, lesson.id)).length
  const lessonsTotal = LESSONS.length
  const lessonPercent = lessonsTotal > 0 ? Math.round((lessonsDone / lessonsTotal) * 100) : 0

  const bannerChips = [
    { id: "learn" as const, icon: GraduationCap, onClick: onOpenLearn },
    { id: "mine" as const, icon: Pickaxe, onClick: onOpenMine },
    { id: "kyc" as const, icon: ClipboardCheck, onClick: onOpenKyc },
    { id: "scam" as const, icon: ShieldAlert, onClick: onOpenScamLearn },
    { id: "price" as const, icon: LineChart, onClick: () => setShowPrices(true) },
  ]
  const [showPrices, setShowPrices] = useState(false)
  const [showPoints, setShowPoints] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  const chooseLevel = (level: "beginner" | "advanced") => {
    onSetExperienceLevel(level)
    const name = level === "beginner" ? (th ? "มือใหม่" : "Beginner") : th ? "ขั้นสูง" : "Advanced"
    toast({ title: th ? `บันทึกระดับ: ${name}` : `Level saved: ${name}` })
  }

  const handleReset = () => {
    resetStats()
    toast({ title: th ? "รีเซ็ตข้อมูลแล้ว" : "Data reset" })
  }

  const [activeLink, setActiveLink] = useState<(typeof PRIMARY_LINKS)[number] | (typeof MORE_LINKS)[number] | null>(
    null,
  )
  const { theme, setTheme } = useTheme()

  const THEME_OPTIONS: { id: ThemeMode; icon: typeof Sun; label: string }[] = [
    { id: "light", icon: Sun, label: t(language, "themeLight") },
    { id: "dark", icon: Moon, label: t(language, "themeDark") },
    { id: "system", icon: Monitor, label: t(language, "themeSystem") },
  ]

  const EXPERIENCE_OPTIONS: {
    id: "beginner" | "advanced"
    icon: typeof Sprout
    label: string
    description: string
  }[] = [
    { id: "beginner", icon: Sprout, label: t(language, "experienceBeginner"), description: t(language, "experienceBeginnerDesc") },
    { id: "advanced", icon: GraduationCap, label: t(language, "experienceAdvanced"), description: t(language, "experienceAdvancedDesc") },
  ]

  return (
    <div className="h-full flex flex-col relative overflow-hidden">
      <PiPriceSheet open={showPrices} onOpenChange={setShowPrices} language={language} />
      <header className="shrink-0 px-5 sm:px-6 pt-6 pb-4 flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold font-prompt text-[var(--pifix-ink)]">{t(language, "profileTitle")}</h1>
        <LanguageToggle
          language={language}
          onSelect={onSelectLanguage}
          ariaLabel={t(language, "languageSectionTitle")}
        />
      </header>

      <div className="scrollbar-hide flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 pb-6 space-y-6">
        <section aria-label={copy.progress} className="glass-card-strong neon-glow-shadow space-y-4 rounded-[20px] p-4">
          <div className="flex items-center gap-3">
            <span
              role="img"
              aria-label={copy.avatar}
              className="icon-chip-glossy flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] text-xl font-bold text-white"
            >
              {piUsername ? piUsername.charAt(0).toUpperCase() : "π"}
            </span>
            <div className="min-w-0 space-y-1">
              <p className="truncate text-base font-bold font-prompt text-[var(--pifix-title)]">
                {piUsername ? `@${piUsername}` : copy.guest}
              </p>
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[var(--pifix-primary-surface)] px-2.5 py-1">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${isAuthenticated ? "bg-emerald-500" : "bg-orange-500"}`}
                />
                <span className="truncate whitespace-nowrap text-xs font-prompt font-semibold text-[var(--pifix-primary)]">
                  {isAuthenticated ? copy.connected : copy.notConnected}
                </span>
              </span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold font-prompt text-[var(--pifix-title)]">{copy.progress}</p>
              <p className="whitespace-nowrap text-xs font-prompt font-medium text-[var(--pifix-secondary)] tabular-nums">
                {copy.lessons} {lessonsDone}/{lessonsTotal} • {totalXp} {copy.xp}
              </p>
            </div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={lessonPercent}
              aria-label={copy.progress}
              className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--pifix-primary-surface)]"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-pink)] transition-[width] duration-300"
                style={{ width: `${lessonPercent}%` }}
              />
            </div>
          </div>
        </section>

        <style>{`
          @keyframes pf-banner-pulse {
            0%, 100% { box-shadow: 0 0 10px 0 color-mix(in srgb, var(--pifix-neon-purple) 35%, transparent); }
            50% { box-shadow: 0 0 26px 3px color-mix(in srgb, var(--pifix-neon-blue) 55%, transparent); }
          }
          @keyframes pf-shimmer {
            0%, 100% { opacity: 0.55; transform: scale(0.9) rotate(0deg); }
            50% { opacity: 1; transform: scale(1.15) rotate(18deg); }
          }
          .pf-banner { animation: pf-banner-pulse 3s ease-in-out infinite; }
          .pf-shimmer { animation: pf-shimmer 2.4s ease-in-out infinite; }
          @media (prefers-reduced-motion: reduce) {
            .pf-banner, .pf-shimmer { animation: none; }
          }
        `}</style>
        <div className="pf-banner neon-border glass-card-strong rounded-[28px] p-5 space-y-4 relative overflow-hidden">
          <div
            className="pointer-events-none absolute -top-14 -right-14 h-36 w-36 rounded-full opacity-30 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, var(--pifix-neon-blue) 0%, var(--pifix-neon-purple) 55%, transparent 75%)",
            }}
          />
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-20 w-24 text-[var(--pifix-neon-blue)] opacity-[0.07]"
            viewBox="0 0 96 80"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M0 20h30l10 10h30l10-10h16" />
            <path d="M20 0v24l12 12v44" />
            <path d="M60 0v16l12 12h24" />
            <path d="M40 80V50l14-14h42" />
            <circle cx="30" cy="20" r="3" />
            <circle cx="70" cy="30" r="3" />
            <circle cx="54" cy="36" r="3" />
            <circle cx="72" cy="28" r="3" />
          </svg>

          <div className="relative flex items-center gap-4">
            <div
              className="relative flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full"
              style={{
                boxShadow:
                  "0 0 0 2px color-mix(in srgb, var(--pifix-neon-blue) 60%, transparent), 0 0 22px 4px color-mix(in srgb, var(--pifix-neon-purple) 55%, transparent)",
              }}
            >
              <span className="icon-chip-glossy flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] text-white">
                <Bot className="h-8 w-8" strokeWidth={1.75} />
              </span>
              <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--pifix-primary)] text-xs font-bold text-white">
                π
              </span>
            </div>
            <div className="min-w-0 space-y-1.5">
              <p className="text-base font-bold font-prompt text-[var(--pifix-ink)] truncate">{APP_CONFIG.NAME}</p>
              <span className="neon-border inline-flex max-w-full items-center gap-1.5 rounded-full bg-[var(--pifix-primary-surface)] px-2.5 py-1">
                <Sparkles className="pf-shimmer h-3.5 w-3.5 flex-shrink-0 text-[var(--pifix-primary)]" strokeWidth={2} />
                <span className="truncate text-[11px] font-prompt font-semibold text-[var(--pifix-primary)]">
                  {t(language, "profileRole")}
                  {topBadge ? ` · ${BADGE_TAG_LABELS[topBadge]}` : ""}
                </span>
              </span>
            </div>
          </div>

          <div className="relative flex flex-wrap gap-2">
            {bannerChips.map((chip) => {
              const Icon = chip.icon
              return (
                <button key={chip.id} type="button" onClick={chip.onClick} className={BANNER_CHIP_CLASS}>
                  <Icon className="h-4 w-4 text-[var(--pifix-primary)]" strokeWidth={1.75} />
                  {BANNER_CHIP_LABELS[chip.id][language]}
                </button>
              )
            })}
          </div>
        </div>

        <section className="space-y-2.5">
          <p className="text-sm font-semibold font-prompt text-[var(--pifix-ink)]">{t(language, "statsSectionTitle")}</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setShowPoints(true)}
              className="button-modern glass-card neon-glow-shadow rounded-2xl p-4 space-y-1.5 text-left"
            >
              <span className="icon-chip-glossy w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--pifix-gold)] to-[var(--pifix-gold-bright)] flex items-center justify-center">
                <Trophy className="w-4 h-4 text-white fill-white" strokeWidth={1.5} />
              </span>
              <p className="text-lg font-bold font-prompt text-[var(--pifix-ink)] tabular-nums">
                <AnimatedNumber value={points} />
              </p>
              <p className="text-[11px] font-prompt text-[var(--pifix-ink-faint)]">{t(language, "statsPoints")}</p>
            </button>
            <button
              type="button"
              onClick={onOpenChatHistory}
              className="button-modern glass-card neon-glow-shadow rounded-2xl p-4 space-y-1.5 text-left"
            >
              <span className="icon-chip-glossy w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-blue)] flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-white" strokeWidth={1.5} />
              </span>
              <p className="text-lg font-bold font-prompt text-[var(--pifix-ink)] tabular-nums">
                <AnimatedNumber value={messageCount} />
              </p>
              <p className="text-[11px] font-prompt text-[var(--pifix-ink-faint)]">{t(language, "statsMessages")}</p>
            </button>
          </div>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="button-modern glass-card w-full flex items-center justify-center gap-2 rounded-2xl py-3 text-xs font-prompt font-semibold text-[var(--pifix-ink-muted)]"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            {th ? "รีเซ็ตข้อมูล" : "Reset data"}
          </button>
        </section>

        <section className="space-y-2.5">
          <p className="text-sm font-semibold font-prompt text-[var(--pifix-ink)]">
            {t(language, "appearanceSectionTitle")}
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon
              const isActive = theme === option.id
              return (
                <button
                  key={option.id}
                  onClick={() => setTheme(option.id)}
                  aria-pressed={isActive}
                  className={`button-modern min-h-[76px] flex flex-col items-center justify-center gap-1.5 rounded-2xl p-3 ${
                    isActive ? "neon-border glass-card-strong neon-glow-shadow" : "glass-card"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${isActive ? "text-[var(--pifix-primary)]" : "text-[var(--pifix-ink-faint)]"}`}
                    strokeWidth={1.75}
                  />
                  <span
                    className={`text-xs font-prompt font-medium ${
                      isActive ? "text-[var(--pifix-primary)]" : "text-[var(--pifix-ink-muted)]"
                    }`}
                  >
                    {option.label}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="space-y-2.5">
          <p className="text-sm font-semibold font-prompt text-[var(--pifix-ink)]">
            {t(language, "experienceSectionTitle")}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {EXPERIENCE_OPTIONS.map((option) => {
              const Icon = option.icon
              const isActive = experienceLevel === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => chooseLevel(option.id)}
                  aria-pressed={isActive}
                  className={`button-modern min-h-[84px] flex flex-col items-center justify-center gap-1.5 rounded-2xl p-3 text-center ${
                    isActive ? "neon-border glass-card-strong neon-glow-shadow" : "glass-card"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${isActive ? "text-[var(--pifix-primary)]" : "text-[var(--pifix-ink-faint)]"}`}
                    strokeWidth={1.75}
                  />
                  <span
                    className={`text-xs font-prompt font-semibold ${
                      isActive ? "text-[var(--pifix-primary)]" : "text-[var(--pifix-ink-muted)]"
                    }`}
                  >
                    {option.label}
                  </span>
                  <span className="text-[10px] font-prompt text-[var(--pifix-ink-faint)] leading-snug text-balance">
                    {option.description}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="space-y-2.5">
          <div>
            <p className="text-sm font-semibold font-prompt text-[var(--pifix-ink)]">
              {t(language, "linksSectionTitle")}
            </p>
            <p className="text-[11px] font-prompt text-[var(--pifix-ink-faint)]">
              {t(language, "linksSectionSubtitle")}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {PRIMARY_LINKS.map((link) => (
              <button
                key={link.key}
                type="button"
                onClick={() => setActiveLink(link)}
                className="button-modern neon-border glass-card-strong neon-glow-shadow-lg group flex min-h-[96px] flex-col items-start justify-between gap-2.5 rounded-2xl p-3.5 text-left transition-transform duration-200 hover:-translate-y-1"
              >
                <span
                  className={`icon-chip-glossy w-9 h-9 rounded-xl bg-gradient-to-br ${link.gradient} flex items-center justify-center flex-shrink-0`}
                >
                  <link.icon className="w-4 h-4 text-white" strokeWidth={1.75} />
                </span>
                <span className="flex w-full items-center justify-between gap-1">
                  <span className="text-xs font-prompt font-semibold text-[var(--pifix-ink)] leading-snug text-balance">
                    {t(language, link.key)}
                  </span>
                  <ChevronRight
                    className="w-3.5 h-3.5 text-[var(--pifix-ink-subtle)] flex-shrink-0"
                    strokeWidth={1.75}
                  />
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-2.5">
          <p className="text-sm font-semibold font-prompt text-[var(--pifix-ink)]">
            {t(language, "moreLinksSectionTitle")}
          </p>
          <div className="glass-card neon-glow-shadow rounded-2xl divide-y divide-[var(--pifix-divider)] overflow-hidden">
            {MORE_LINKS.map((link) => (
              <button
                key={link.key}
                type="button"
                onClick={() => setActiveLink(link)}
                className="button-modern group flex w-full items-center gap-3 p-3.5 text-left"
              >
                <span
                  className={`icon-chip-glossy w-9 h-9 rounded-xl bg-gradient-to-br ${link.gradient} flex items-center justify-center flex-shrink-0`}
                >
                  <link.icon className="w-4 h-4 text-white" strokeWidth={1.75} />
                </span>
                <span className="flex-1 text-xs font-prompt font-semibold text-[var(--pifix-ink)] leading-snug text-balance">
                  {t(language, link.key)}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-[var(--pifix-ink-subtle)] flex-shrink-0" strokeWidth={1.75} />
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-2.5">
          <p className="text-sm font-semibold font-prompt text-[var(--pifix-ink)]">{t(language, "aboutSectionTitle")}</p>
          <div className="glass-card neon-glow-shadow rounded-2xl p-4 flex items-start gap-3">
            <span className="icon-chip-glossy w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-blue)] flex items-center justify-center flex-shrink-0">
              <Info className="w-4 h-4 text-white" strokeWidth={1.75} />
            </span>
            <p className="text-xs font-prompt text-[var(--pifix-ink-muted)] leading-relaxed">
              {APP_CONFIG.DESCRIPTION}
            </p>
          </div>
        </section>
      </div>

      <div
        className={`absolute inset-0 z-10 glass-card-strong transition-transform duration-300 ease-out ${
          showPoints ? "translate-x-0" : "translate-x-full"
        }`}
        aria-hidden={!showPoints}
      >
        {showPoints && (
          <div className="h-full flex flex-col">
            <header className="shrink-0 flex items-center gap-3 px-5 sm:px-6 pt-6 pb-4">
              <button
                type="button"
                onClick={() => setShowPoints(false)}
                className="button-modern glass-card w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                aria-label={t(language, "backButton")}
              >
                <ArrowLeft className="w-4 h-4 text-[var(--pifix-primary)]" strokeWidth={2} />
              </button>
              <h1 className="text-lg font-bold font-prompt text-[var(--pifix-ink)] truncate">
                {th ? "ประวัติแต้ม" : "Points history"}
              </h1>
              <span className="ml-auto text-sm font-bold font-prompt text-[var(--pifix-primary)] tabular-nums">
                {points}
              </span>
            </header>
            <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 pb-6">
              {entries.length === 0 ? (
                <p className="glass-card rounded-2xl p-5 text-center text-xs font-prompt text-[var(--pifix-ink-faint)]">
                  {th ? "ยังไม่มีแต้ม ลองทำแบบทดสอบในหน้าเรียนรู้" : "No points yet. Try a quiz in the Learn tab."}
                </p>
              ) : (
                <ul className="glass-card neon-glow-shadow rounded-2xl divide-y divide-[var(--pifix-divider)] overflow-hidden">
                  {entries.map((entry) => (
                    <li key={entry.id} className="flex items-center gap-3 p-3.5">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-prompt font-semibold text-[var(--pifix-ink)] leading-snug">
                          {th ? entry.reason.th : entry.reason.en}
                        </p>
                        <p className="text-[11px] font-prompt text-[var(--pifix-ink-faint)]">
                          {new Date(entry.ts).toLocaleString(th ? "th-TH" : "en-US", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      <span className="text-sm font-bold font-prompt text-[var(--pifix-primary)] tabular-nums">
                        +{entry.points}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>

      <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{th ? "รีเซ็ตข้อมูล?" : "Reset data?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {th
                ? "แต้ม จำนวนข้อความ และประวัติแต้มจะถูกลบ การกระทำนี้ย้อนกลับไม่ได้"
                : "Your points, message count and points history will be cleared. This cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{th ? "ยกเลิก" : "Cancel"}</AlertDialogCancel>
            <AlertDialogAction onClick={handleReset}>{th ? "รีเซ็ต" : "Reset"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div
        className={`absolute inset-0 glass-card-strong transition-transform duration-300 ease-out ${
          activeLink ? "translate-x-0" : "translate-x-full"
        }`}
        aria-hidden={!activeLink}
      >
        {activeLink && (
          <div className="h-full flex flex-col">
            <header className="shrink-0 flex items-center gap-3 px-5 sm:px-6 pt-6 pb-4">
              <button
                type="button"
                onClick={() => setActiveLink(null)}
                className="button-modern glass-card w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                aria-label={t(language, "backButton")}
              >
                <ArrowLeft className="w-4 h-4 text-[var(--pifix-primary)]" strokeWidth={2} />
              </button>
              <h1 className="text-lg font-bold font-prompt text-[var(--pifix-ink)] truncate">
                {t(language, activeLink.key)}
              </h1>
            </header>

            <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 pb-6 space-y-5">
              <div className="glass-card neon-glow-shadow rounded-2xl p-5 space-y-3">
                <span className="icon-chip-glossy w-11 h-11 rounded-xl bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] flex items-center justify-center">
                  <activeLink.icon className="w-5 h-5 text-white" strokeWidth={1.75} />
                </span>
                <p className="text-base font-bold font-prompt text-[var(--pifix-ink)]">{t(language, activeLink.key)}</p>
                <p className="text-xs font-prompt text-[var(--pifix-ink-faint)] leading-relaxed">
                  {t(language, "mockPageNotice")}
                </p>
              </div>

              <a
                href={activeLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className="button-modern icon-chip-glossy w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] text-white py-3.5 text-sm font-prompt font-semibold neon-glow-shadow-lg"
              >
                {t(language, activeLink.key)}
                <ExternalLink className="w-4 h-4" strokeWidth={2} />
              </a>

              <button
                type="button"
                onClick={() => setActiveLink(null)}
                className="button-modern glass-card w-full flex items-center justify-center gap-2 rounded-2xl text-[var(--pifix-ink)] py-3.5 text-sm font-prompt font-semibold"
              >
                {t(language, "backButton")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
