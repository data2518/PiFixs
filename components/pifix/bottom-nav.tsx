"use client"

import { useState } from "react"
import { LayoutGrid, History, User, Wrench, GraduationCap } from "lucide-react"
import { t, type Language } from "@/lib/i18n"

export type Tab = "dashboard" | "chat" | "mine" | "learn" | "history" | "profile"

const NAV_STYLES = `
@keyframes pfnav-bounce {
  0% { transform: translateY(0) scale(1); }
  40% { transform: translateY(-5px) scale(1.18); }
  70% { transform: translateY(1px) scale(0.96); }
  100% { transform: translateY(0) scale(1); }
}
@keyframes pfnav-ripple {
  0% { opacity: 0.55; transform: scale(0.4); }
  100% { opacity: 0; transform: scale(1.6); }
}
.pfnav-bounce { animation: pfnav-bounce 380ms ease-out; }
.pfnav-ripple { animation: pfnav-ripple 450ms ease-out forwards; }
@media (prefers-reduced-motion: reduce) {
  .pfnav-bounce, .pfnav-ripple { animation: none; }
}
`

const QUICK_FIX_LABELS: Record<string, string> = {
  th: "แก้ด่วน",
  en: "Quick Fix",
  vi: "Sửa nhanh",
  zh: "快速修复",
}

interface BottomNavProps {
  active: Tab
  onChange: (tab: Tab) => void
  language: Language
}

export function BottomNav({ active, onChange, language }: BottomNavProps) {
  const [tap, setTap] = useState<{ id: Tab; n: number } | null>(null)
  const labels: Record<Tab, string> = {
    dashboard: t(language, "tabDashboard"),
    chat: t(language, "tabChat"),
    mine: t(language, "tabMine"),
    learn: t(language, "tabLearn"),
    history: t(language, "tabHistory"),
    profile: t(language, "tabProfile"),
  }

  const items: { id: Tab; icon: typeof LayoutGrid }[] = [
    { id: "dashboard", icon: LayoutGrid },
    { id: "learn", icon: GraduationCap },
    { id: "chat", icon: Wrench },
    { id: "history", icon: History },
    { id: "profile", icon: User },
  ]

  const handleTap = (id: Tab) => {
    setTap((prev) => ({ id, n: (prev?.n ?? 0) + 1 }))
    onChange(id)
  }

  return (
    <nav
      aria-label="Main"
      className="shrink-0 px-3 pb-[calc(14px+env(safe-area-inset-bottom))] pt-[18px]"
    >
      <style>{NAV_STYLES}</style>
      <div
        className="mx-auto max-w-xl rounded-[28px] p-[1.5px]"
        style={{
          background:
            "linear-gradient(120deg, var(--pifix-neon-purple), var(--pifix-neon-pink))",
          boxShadow: "0 8px 24px -10px rgb(168 85 247 / 0.45), 0 2px 8px -2px rgb(0 0 0 / 0.12)",
        }}
      >
        <div
          className="grid grid-cols-[repeat(2,minmax(0,1fr))_minmax(0,1.1fr)_repeat(2,minmax(0,1fr))] h-[68px] items-stretch rounded-[26.5px] px-1 backdrop-blur-xl"
          style={{ background: "color-mix(in srgb, var(--pifix-bg) 82%, transparent)" }}
        >
          {items.map((item) => {
            const Icon = item.icon
            const isActive = active === item.id
            const isCenter = item.id === "chat"
            const label = isCenter ? (QUICK_FIX_LABELS[language] ?? "Quick Fix") : labels[item.id]
            const justTapped = tap?.id === item.id
            const animKey = justTapped ? tap.n : 0

            if (isCenter) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTap(item.id)}
                  className="relative h-full min-w-0"
                  aria-current={isActive ? "page" : undefined}
                  aria-label={label}
                >
                  <span className="pointer-events-none absolute inset-x-0 -top-[18px] flex justify-center">
                  <span
                    className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] transition-transform duration-200 active:scale-95"
                    style={{
                      transform: isActive ? "scale(1.08)" : undefined,
                      boxShadow:
                        "0 0 0 4px var(--pifix-bg), 0 6px 20px -4px rgb(168 85 247 / 0.65), 0 2px 14px -2px rgb(236 72 153 / 0.5)",
                    }}
                  >
                    {justTapped && (
                      <span
                        key={`r-${animKey}`}
                        className="pfnav-ripple pointer-events-none absolute inset-0 rounded-full bg-white/60"
                        aria-hidden="true"
                      />
                    )}
                    <span key={`i-${animKey}`} className={justTapped ? "pfnav-bounce" : ""}>
                      <Icon className="h-6 w-6 text-white" strokeWidth={2} />
                    </span>
                  </span>
                  </span>
                  <span
                    className={`absolute inset-x-0 bottom-1.5 block whitespace-nowrap px-0.5 text-center text-[clamp(10px,2.8vw,11px)] leading-tight tracking-tight ${
                      isActive
                        ? "font-bold text-[var(--pifix-primary)]"
                        : "font-medium text-[var(--pifix-ink-ghost)]"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              )
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTap(item.id)}
                className="flex h-full min-w-0 items-center justify-center px-0.5"
                aria-current={isActive ? "page" : undefined}
                aria-label={label}
              >
                <span
                  className={`relative flex w-full min-w-0 flex-col items-center justify-center gap-0.5 overflow-hidden rounded-2xl px-0.5 py-1.5 transition-all duration-200 ${
                    isActive ? "scale-[1.08]" : "scale-100"
                  }`}
                  style={
                    isActive
                      ? {
                          background:
                            "linear-gradient(135deg, color-mix(in srgb, var(--pifix-neon-purple) 22%, transparent), color-mix(in srgb, var(--pifix-neon-pink) 22%, transparent))",
                        }
                      : undefined
                  }
                >
                  {justTapped && (
                    <span
                      key={`r-${animKey}`}
                      className="pfnav-ripple pointer-events-none absolute inset-0 rounded-2xl"
                      style={{
                        background:
                          "radial-gradient(circle, color-mix(in srgb, var(--pifix-neon-purple) 45%, transparent), transparent 70%)",
                      }}
                      aria-hidden="true"
                    />
                  )}
                  <span key={`i-${animKey}`} className={justTapped ? "pfnav-bounce" : ""}>
                    <Icon
                      className={`h-[22px] w-[22px] shrink-0 transition-colors duration-150 ${
                        isActive ? "text-[var(--pifix-primary)]" : "text-[var(--pifix-ink-ghost)]"
                      }`}
                      strokeWidth={isActive ? 2.5 : 1.75}
                    />
                  </span>
                  <span
                    className={`block w-full whitespace-nowrap px-0 text-center text-[clamp(10px,2.8vw,11px)] leading-tight tracking-tight transition-colors duration-150 ${
                      isActive
                        ? "font-bold text-[var(--pifix-primary)]"
                        : "font-medium text-[var(--pifix-ink-ghost)]"
                    }`}
                  >
                    {label}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
