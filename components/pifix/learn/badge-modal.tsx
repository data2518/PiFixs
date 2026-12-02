"use client"

import { Award, CheckCircle2, Circle } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { Language } from "@/lib/i18n"
import { BADGES, pick, type Badge } from "@/lib/learn-content"
import { badgeStatus, type LearnProgress } from "@/hooks/use-learn-progress"

interface BadgeModalProps {
  language: Language
  progress: LearnProgress
  badgeId: Badge["id"] | null
  onClose: () => void
}

export function BadgeModal({ language, progress, badgeId, onClose }: BadgeModalProps) {
  const th = language === "th"
  const badge = BADGES.find((item) => item.id === badgeId)
  const status = badge ? badgeStatus(progress, badge.id) : null
  const unlocked = !!status && (status.unlocked || (badge ? progress.badges.includes(badge.id) : false))
  const percent = status && status.total > 0 ? (status.done / status.total) * 100 : 0
  const joiner = status?.mode === "or" ? (th ? "หรือ" : "OR") : th ? "และ" : "AND"

  return (
    <Dialog open={!!badge} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="glass-card max-w-sm rounded-[20px]">
        {badge && status && (
          <>
            <style>{`
              @keyframes pifix-badge-pop {
                0% { transform: scale(0.6) rotate(-12deg); opacity: 0; }
                60% { transform: scale(1.15) rotate(6deg); opacity: 1; }
                100% { transform: scale(1) rotate(0); }
              }
              @media (prefers-reduced-motion: reduce) {
                .pifix-badge-pop { animation: none !important; }
              }
            `}</style>
            <DialogHeader className="items-center text-center">
              <span
                key={unlocked ? "on" : "off"}
                className={`icon-chip-glossy flex h-16 w-16 items-center justify-center rounded-full ${
                  unlocked
                    ? "pifix-badge-pop neon-glow-shadow-lg bg-gradient-to-br from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-pink)]"
                    : "bg-[var(--pifix-glass-border)] grayscale"
                }`}
                style={unlocked ? { animation: "pifix-badge-pop 0.7s ease-out" } : undefined}
              >
                <Award className={`h-8 w-8 ${unlocked ? "text-white" : "text-[var(--pifix-ink-ghost)]"}`} aria-hidden="true" />
              </span>
              <DialogTitle className="font-ui text-[var(--pifix-ink)]">{pick(language, badge.name)}</DialogTitle>
              <DialogDescription className="font-ui text-[var(--pifix-ink-faint)]">
                {unlocked ? (th ? "ปลดล็อกแล้ว" : "Unlocked") : th ? "ยังล็อกอยู่" : "Locked"}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-1">
              <div
                role="progressbar"
                aria-label={pick(language, badge.name)}
                aria-valuemin={0}
                aria-valuemax={status.total}
                aria-valuenow={status.done}
                className="h-2 w-full overflow-hidden rounded-full bg-[var(--pifix-glass-border)]"
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ${
                    unlocked
                      ? "bg-gradient-to-r from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-pink)]"
                      : "bg-[var(--pifix-ink-ghost)]"
                  }`}
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="text-xs font-ui tabular-nums text-[var(--pifix-ink-faint)]">
                {status.done}/{status.total}
              </p>
            </div>

            <ul className="space-y-2">
              {status.requirements.map((req, index) => {
                const complete = req.total > 0 && req.done >= req.total
                return (
                  <li key={index}>
                    {index > 0 && (
                      <p className="pb-2 text-center text-[10px] font-semibold font-ui uppercase text-[var(--pifix-ink-faint)]">{joiner}</p>
                    )}
                    <div className="flex items-center gap-2 rounded-2xl bg-[var(--pifix-glass-bg)] px-3 py-2">
                      {complete ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--pifix-success)]" aria-hidden="true" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-[var(--pifix-ink-ghost)]" aria-hidden="true" />
                      )}
                      <span className="flex-1 text-sm font-ui text-[var(--pifix-ink)]">{pick(language, req.label)}</span>
                      <span className="text-xs font-ui tabular-nums text-[var(--pifix-ink-faint)]">
                        {req.done}/{req.total}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
