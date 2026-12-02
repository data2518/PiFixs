"use client"

import { useState } from "react"
import type { Language } from "@/lib/i18n"
import { GLOSSARY, pick } from "@/lib/learn-content"

const MARKER = /\{\{(\w+)\|([^}]+)\}\}/g

type Part = string | { id: string; label: string }

function parse(text: string): Part[] {
  const parts: Part[] = []
  let last = 0
  for (const match of text.matchAll(MARKER)) {
    const index = match.index ?? 0
    if (index > last) parts.push(text.slice(last, index))
    parts.push({ id: match[1], label: match[2] })
    last = index + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

export function GlossaryText({ text, language }: { text: string; language: Language }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const entry = GLOSSARY.find((term) => term.id === openId)

  return (
    <div className="space-y-2">
      <p className="text-sm font-ui leading-relaxed text-[var(--pifix-ink)]">
        {parse(text).map((part, i) =>
          typeof part === "string" ? (
            <span key={i}>{part}</span>
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => setOpenId((current) => (current === part.id ? null : part.id))}
              aria-expanded={openId === part.id}
              className="font-semibold text-[var(--pifix-primary)] underline decoration-dotted underline-offset-4"
            >
              {part.label}
            </button>
          ),
        )}
      </p>
      {entry && (
        <div
          role="note"
          className="rounded-2xl bg-[var(--pifix-primary-surface-strong)] px-3 py-2.5 text-xs font-ui leading-relaxed text-[var(--pifix-ink)]"
        >
          <span className="font-semibold text-[var(--pifix-primary)]">{pick(language, entry.term)}: </span>
          {pick(language, entry.definition)}
        </div>
      )}
    </div>
  )
}
