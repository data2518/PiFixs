"use client"

import { X, ChevronRight } from "lucide-react"
import type { Language } from "@/lib/i18n"
import { t } from "@/lib/i18n"
import type { KnowledgeCategory } from "@/lib/knowledge-base"

interface CategorySheetProps {
  language: Language
  category: KnowledgeCategory | null
  onClose: () => void
  onSelectTopic: (query: string) => void
}

// Slide-up panel listing a category's topics. Lives inside the chat screen
// itself (absolutely positioned within it) so the knowledge base stays on
// the same page as the conversation instead of a separate route/tab.
export function CategorySheet({ language, category, onClose, onSelectTopic }: CategorySheetProps) {
  const isOpen = category !== null
  const Icon = category?.icon

  return (
    <div
      className={`absolute inset-0 z-30 flex items-end justify-center transition-opacity duration-200 ${
        isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
      aria-hidden={!isOpen}
    >
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        className={`relative w-full max-h-[75%] overflow-y-auto rounded-t-[24px] bg-[var(--pifix-surface)] px-5 pt-3 shadow-pifix-sheet transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto mb-3 h-1.5 w-9 rounded-full bg-[var(--pifix-border)]" aria-hidden="true" />
        {category && Icon && (
          <>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[14px] bg-[var(--pifix-primary-surface)]">
                  <Icon className="h-5 w-5 text-[var(--pifix-primary)]" strokeWidth={1.75} />
                </span>
                <p className="truncate text-base font-bold font-prompt text-[var(--pifix-ink)]">
                  {category.label[language]}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t(language, "closeLabel")}
                className="button-modern flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[var(--pifix-bg-soft)]"
              >
                <X className="h-4 w-4 text-[var(--pifix-ink-faint)]" strokeWidth={2} />
              </button>
            </div>
            <div className="space-y-2">
              {category.topics.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => onSelectTopic(topic.query[language])}
                  className="button-modern flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border border-[var(--pifix-border)] bg-[var(--pifix-bg-soft)] px-4 py-3 text-left"
                >
                  <span className="text-sm font-prompt font-medium text-[var(--pifix-ink)]">
                    {topic.label[language]}
                  </span>
                  <ChevronRight className="h-4 w-4 flex-shrink-0 text-[var(--pifix-ink-subtle)]" strokeWidth={1.75} />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
