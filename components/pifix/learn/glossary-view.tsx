"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import type { Language } from "@/lib/i18n"
import { GLOSSARY, pick } from "@/lib/learn-content"

export function GlossaryView({ language }: { language: Language }) {
  const th = language === "th"
  const [query, setQuery] = useState("")
  const needle = query.trim().toLowerCase()
  const results = GLOSSARY.filter((entry) =>
    [entry.term.th, entry.term.en, entry.definition.th, entry.definition.en].some((value) =>
      value.toLowerCase().includes(needle),
    ),
  )

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold font-ui text-[var(--pifix-ink)]">{th ? "พจนานุกรม" : "Glossary"}</h2>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--pifix-ink-faint)]"
          aria-hidden="true"
        />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={th ? "ค้นหาคำศัพท์" : "Search terms"}
          aria-label={th ? "ค้นหาคำศัพท์" : "Search terms"}
          className="rounded-2xl pl-9 font-ui"
        />
      </div>
      <div className="space-y-2">
        {results.map((entry) => (
          <div key={entry.id} className="glass-card neon-glow-shadow rounded-[20px] p-4">
            <p className="text-sm font-semibold font-ui text-[var(--pifix-primary)]">{pick(language, entry.term)}</p>
            <p className="mt-1 text-sm font-ui leading-relaxed text-[var(--pifix-ink)]">{pick(language, entry.definition)}</p>
          </div>
        ))}
        {results.length === 0 && (
          <p className="py-6 text-center text-sm font-ui text-[var(--pifix-ink-faint)]">
            {th ? "ไม่พบคำศัพท์" : "No terms found"}
          </p>
        )}
      </div>
    </div>
  )
}
