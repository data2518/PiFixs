"use client"

import { useEffect } from "react"
import { ExternalLink, Heart } from "lucide-react"
import type { Language } from "@/lib/i18n"
import { COMMUNITY_LINKS, PIONEER_TIPS, pick } from "@/lib/learn-content"

interface CommunityCornerProps {
  language: Language
  onVisit: () => void
}

export function CommunityCorner({ language, onVisit }: CommunityCornerProps) {
  const th = language === "th"

  useEffect(() => {
    onVisit()
    // Visiting counts once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold font-ui text-[var(--pifix-ink)]">{th ? "มุมชุมชน" : "Community Corner"}</h2>

      <div className="space-y-2">
        <p className="text-sm font-semibold font-ui text-[var(--pifix-primary)]">{th ? "ลิงก์ทางการ" : "Official links"}</p>
        {COMMUNITY_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="button-modern glass-card neon-glow-shadow flex items-center gap-3 rounded-[20px] p-4"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold font-ui text-[var(--pifix-ink)]">{pick(language, link.label)}</p>
              <p className="text-xs font-ui text-[var(--pifix-ink-faint)]">{pick(language, link.note)}</p>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-[var(--pifix-primary)]" aria-hidden="true" />
          </a>
        ))}
      </div>

      <div className="glass-card neon-glow-shadow space-y-3 rounded-[20px] p-4">
        <p className="flex items-center gap-2 text-sm font-semibold font-ui text-[var(--pifix-primary)]">
          <Heart className="h-4 w-4" aria-hidden="true" />
          {th ? "เคล็ดลับจาก Pioneer" : "Pioneer tips"}
        </p>
        <ul className="space-y-2">
          {PIONEER_TIPS.map((tip, i) => (
            <li key={i} className="rounded-2xl bg-[var(--pifix-glass-bg)] px-3 py-2.5 text-sm font-ui leading-relaxed text-[var(--pifix-ink)]">
              {pick(language, tip)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
