"use client"

import { useState } from "react"
import { Check, Loader, Send } from "lucide-react"
import type { AppLanguage, Language } from "@/lib/i18n"
import { t, LANGUAGE_LABELS, APP_LANGUAGES, useAppLanguage } from "@/lib/i18n"

const LANGUAGE_OPTIONS: AppLanguage[] = APP_LANGUAGES.map((l) => l.code)

interface LanguagePickerWidgetProps {
  language: Language
  onSelect: (language: AppLanguage) => void
}

// Rendered inline inside a bot bubble by the /settings command — lets a
// Pioneer switch languages without leaving the chat.
export function LanguagePickerWidget({ language, onSelect }: LanguagePickerWidgetProps) {
  const activeLanguage = useAppLanguage()
  return (
    <div className="mt-2.5 space-y-2 border-t border-[rgb(var(--pifix-primary-rgb)/0.15)] pt-2.5">
      <p className="text-xs font-prompt text-[var(--pifix-ink-faint)]">{t(language, "settingsPrompt")}</p>
      <div className="flex flex-wrap gap-2">
        {LANGUAGE_OPTIONS.map((option) => {
          const isActive = option === activeLanguage
          return (
            <button
              key={option}
              type="button"
              onClick={() => onSelect(option)}
              aria-pressed={isActive}
              className={`button-modern flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-prompt font-semibold transition-all ${
                isActive
                  ? "icon-chip-glossy bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] text-white"
                  : "neon-border glass-card text-[var(--pifix-ink)]"
              }`}
            >
              {isActive && <Check className="h-3 w-3" strokeWidth={2.5} />}
              {LANGUAGE_LABELS[option]}
            </button>
          )
        })}
      </div>
    </div>
  )
}

interface ReportFormWidgetProps {
  language: Language
  onSubmit: (message: string) => Promise<void>
}

// Rendered inline inside a bot bubble by the /report command — captures a
// free-text issue description and submits it to /api/report.
export function ReportFormWidget({ language, onSubmit }: ReportFormWidgetProps) {
  const [value, setValue] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    const trimmed = value.trim()
    if (!trimmed || isSubmitting) return
    setIsSubmitting(true)
    try {
      await onSubmit(trimmed)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mt-2.5 space-y-2 border-t border-[rgb(var(--pifix-primary-rgb)/0.15)] pt-2.5">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={t(language, "reportPlaceholder")}
        disabled={isSubmitting}
        rows={3}
        maxLength={2000}
        className="neon-border w-full resize-none rounded-xl bg-[var(--pifix-glass-bg)] px-3 py-2 font-prompt text-sm text-[var(--pifix-ink)] placeholder:text-[var(--pifix-ink-ghost)] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--pifix-primary-rgb)/0.2)] disabled:cursor-not-allowed disabled:opacity-50"
      />
      <button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting || !value.trim()}
        className="button-modern icon-chip-glossy flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] px-4 py-2 text-xs font-prompt font-semibold text-white disabled:opacity-50"
      >
        {isSubmitting ? (
          <Loader className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Send className="h-3.5 w-3.5" strokeWidth={2} />
        )}
        {isSubmitting ? t(language, "reportSubmitting") : t(language, "reportSubmit")}
      </button>
    </div>
  )
}
